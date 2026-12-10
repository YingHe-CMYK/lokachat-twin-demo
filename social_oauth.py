"""Loopback-only social account connections for the Twin demo."""

import base64
import hashlib
import json
import re
import secrets
import threading
import time
from dataclasses import dataclass, field
from http.cookies import CookieError, SimpleCookie
from types import MappingProxyType
from typing import Mapping
from urllib.parse import parse_qs, quote, urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener


PREFIX = "/api/twin/social"
COOKIE_PATH = "/api/twin/"
ATTEMPT_TTL = 300
MAX_SESSIONS = 256
LINKEDIN_PROFILE = ("openid", "profile")
X_PROFILE = ("tweet.read", "users.read")
X_MESSAGES = ("dm.read", "dm.write")
PROVIDERS = {
    "linkedin": (
        "https://www.linkedin.com/oauth/v2/authorization",
        "https://www.linkedin.com/oauth/v2/accessToken",
        "https://api.linkedin.com/v2/userinfo",
    ),
    "x": (
        "https://x.com/i/oauth2/authorize",
        "https://api.x.com/2/oauth2/token",
        "https://api.x.com/2/users/me?user.fields=description",
    ),
}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


_opener = build_opener(NoRedirect())


def _request_json(url, *, form=None, authorization=None):
    headers = {"Accept": "application/json"}
    if form is not None:
        headers["Content-Type"] = "application/x-www-form-urlencoded"
    if authorization:
        headers["Authorization"] = authorization
    body = urlencode(form).encode() if form is not None else None
    with _opener.open(Request(url, data=body, headers=headers), timeout=8) as response:
        raw = response.read(65537)
    if len(raw) > 65536:
        raise ValueError("Provider response is too large")
    result = json.loads(raw)
    if not isinstance(result, dict):
        raise ValueError("Invalid provider response")
    return result


def _base64url(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _profile_text(value, limit):
    return value.strip()[:limit] if isinstance(value, str) else ""


@dataclass(frozen=True)
class OAuthAccount:
    session_id: str = field(repr=False)
    access_token: str = field(repr=False)
    profile: Mapping[str, str]
    expires_at: float
    scopes: frozenset[str]


@dataclass
class _Attempt:
    state: str = field(repr=False)
    verifier: str = field(repr=False)
    scopes: tuple[str, ...]
    provider_id: str
    expires_at: float
    used: bool = False


@dataclass
class _Session:
    accounts: dict[str, OAuthAccount] = field(default_factory=dict)
    attempts: dict[str, _Attempt] = field(default_factory=dict)
    notices: dict[str, tuple[str, float]] = field(default_factory=dict)
    last_used: float = field(default_factory=time.monotonic)


class SocialOAuth:
    def __init__(self, port, *, scheme="http", linkedin_client_id="", linkedin_client_secret="",
                 x_client_id="", x_client_secret=""):
        if scheme not in ("http", "https"):
            raise ValueError("Social connections need an HTTP or HTTPS loopback origin")
        self.scheme = scheme
        self.host = f"127.0.0.1:{port}"
        self.origin = f"{scheme}://{self.host}"
        self.cookie_name = f"loka_social_{port}"
        self._clients = {
            "linkedin": (linkedin_client_id, linkedin_client_secret),
            "x": (x_client_id, x_client_secret),
        }
        self._sessions: dict[str, _Session] = {}
        self._lock = threading.Lock()

    def _config_error(self, provider):
        client, secret = self._clients[provider]
        if not client or (provider == "linkedin" and not secret):
            return "This provider is not configured for this Twin instance."
        if provider == "linkedin" and self.scheme != "https":
            return "LinkedIn profile authorization needs an HTTPS callback."
        return ""

    def same_origin(self, handler, require_origin=True):
        origin = handler.headers.get("Origin")
        site = handler.headers.get("Sec-Fetch-Site")
        return (handler.headers.get("Host") == self.host
                and (origin == self.origin or (not require_origin and origin is None))
                and site in (None, "same-origin", "none"))

    def _browser_key(self, handler):
        try:
            cookie = SimpleCookie(handler.headers.get("Cookie", ""))
        except CookieError:
            return ""
        entry = cookie.get(self.cookie_name)
        value = entry.value if entry else ""
        return value if re.fullmatch(r"[A-Za-z0-9_-]{43}", value) else ""

    def _prune(self):
        now = time.monotonic()
        wall = time.time()
        for browser, session in tuple(self._sessions.items()):
            for provider, account in tuple(session.accounts.items()):
                if account.expires_at <= wall:
                    del session.accounts[provider]
            for provider, attempt in tuple(session.attempts.items()):
                if attempt.expires_at <= now:
                    del session.attempts[provider]
            for provider, (_, expires) in tuple(session.notices.items()):
                if expires <= now:
                    del session.notices[provider]
            if not (session.accounts or session.attempts or session.notices):
                if session.last_used + ATTEMPT_TTL <= now:
                    del self._sessions[browser]

    def _status(self, session):
        result = {}
        for provider in PROVIDERS:
            account = session.accounts.get(provider) if session else None
            row = {
                "configured": not self._config_error(provider),
                "profile": dict(account.profile) if account else None,
                "messaging": provider == "x" and bool(account and set(X_MESSAGES) <= account.scopes),
            }
            if session and provider in session.notices:
                row["connectionError"] = session.notices[provider][0]
            result[provider] = row
        return result

    def x_messaging_account(self, handler):
        if not self.same_origin(handler, require_origin=False):
            return None
        with self._lock:
            self._prune()
            session = self._sessions.get(self._browser_key(handler))
            account = session.accounts.get("x") if session else None
            return account if account and set(X_MESSAGES) <= account.scopes else None

    def handle(self, handler):
        path, _, query = handler.path.partition("?")
        if not path.startswith(PREFIX + "/"):
            return False
        callback = path.startswith(PREFIX + "/callback/")
        if callback:
            # BaseHTTPRequestHandler logs requestline when it writes a response.
            handler.requestline = f"{handler.command} {path} {handler.request_version}"
        if handler.headers.get("Host") != self.host:
            self._json(handler, 403, {"error": "Open Twin using its local 127.0.0.1 address."})
        elif callback and handler.command == "GET":
            provider = path.removeprefix(PREFIX + "/callback/")
            if provider in PROVIDERS:
                self._callback(handler, provider, query)
            else:
                self._json(handler, 404, {"error": "This account connection is unavailable."})
        elif path == PREFIX + "/status" and handler.command == "GET":
            if not self.same_origin(handler, require_origin=False):
                self._json(handler, 403, {"error": "Open account settings in Twin."})
                return True
            with self._lock:
                self._prune()
                result = self._status(self._sessions.get(self._browser_key(handler)))
            self._json(handler, 200, result)
        elif path in (PREFIX + "/connect", PREFIX + "/disconnect") and handler.command == "POST":
            if not self.same_origin(handler):
                self._json(handler, 403, {"error": "Open account settings in Twin."})
                return True
            payload = self._json_body(handler)
            provider = payload.get("provider")
            if not isinstance(provider, str) or provider not in PROVIDERS:
                self._json(handler, 400, {"error": "Choose LinkedIn or X."})
            elif path.endswith("/connect"):
                self._connect(handler, provider, payload.get("purpose", "profile"))
            else:
                self._disconnect(handler, provider)
        else:
            self._json(handler, 404, {"error": "This account connection is unavailable."})
        return True

    @staticmethod
    def _json_body(handler):
        if handler.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
            return {}
        try:
            length = int(handler.headers.get("Content-Length", "0"))
            data = json.loads(handler.rfile.read(length)) if 0 < length <= 4096 else {}
        except (ValueError, OSError):
            return {}
        return data if isinstance(data, dict) else {}

    def _connect(self, handler, provider, purpose):
        if purpose not in ("profile", "messaging"):
            self._json(handler, 400, {"error": "Choose profile access or messaging."})
            return
        if purpose == "messaging" and provider != "x":
            self._json(handler, 409, {"error": "LinkedIn messaging requires a separately approved partner integration."})
            return
        configuration_error = self._config_error(provider)
        if configuration_error:
            self._json(handler, 409, {"error": configuration_error})
            return

        browser = self._browser_key(handler)
        verifier = secrets.token_urlsafe(48) if provider == "x" else ""
        scopes = LINKEDIN_PROFILE if provider == "linkedin" else X_PROFILE
        if purpose == "messaging":
            scopes += X_MESSAGES
        with self._lock:
            self._prune()
            session = self._sessions.get(browser)
            prior_account = session.accounts.get(provider) if session else None
            if purpose == "messaging" and not prior_account:
                failure = (409, "Connect your X profile before enabling messaging.")
            elif session is None and len(self._sessions) >= MAX_SESSIONS:
                failure = (503, "Too many temporary account connections. Try again shortly.")
            else:
                failure = None
                if session is None:
                    browser = secrets.token_urlsafe(32)
                    session = self._sessions[browser] = _Session()
                session.last_used = time.monotonic()
                session.notices.pop(provider, None)
                attempt = _Attempt(
                    secrets.token_urlsafe(32), verifier, scopes,
                    prior_account.profile["id"] if prior_account else "",
                    session.last_used + ATTEMPT_TTL,
                )
                session.attempts[provider] = attempt
        if failure:
            self._json(handler, failure[0], {"error": failure[1]})
            return

        query = {
            "response_type": "code",
            "client_id": self._clients[provider][0],
            "redirect_uri": self._redirect_uri(provider),
            "scope": " ".join(scopes),
            "state": attempt.state,
        }
        if verifier:
            query["code_challenge"] = _base64url(hashlib.sha256(verifier.encode("ascii")).digest())
            query["code_challenge_method"] = "S256"
        url = PROVIDERS[provider][0] + "?" + urlencode(query, quote_via=quote)
        cookie = f"{self.cookie_name}={browser}; Path={COOKIE_PATH}; HttpOnly; SameSite=Lax"
        if self.scheme == "https":
            cookie += "; Secure"
        self._json(handler, 200, {"authorizationUrl": url}, {"Set-Cookie": cookie})

    def _disconnect(self, handler, provider):
        with self._lock:
            self._prune()
            session = self._sessions.get(self._browser_key(handler))
            if session:
                session.accounts.pop(provider, None)
                session.attempts.pop(provider, None)
                session.notices.pop(provider, None)
            result = self._status(session)
        self._json(handler, 200, result)

    def _redirect_uri(self, provider):
        return f"{self.origin}{PREFIX}/callback/{provider}"

    def _callback(self, handler, provider, query):
        browser = self._browser_key(handler)
        try:
            params = parse_qs(query, max_num_fields=16) if len(query) < 8192 else {}
        except ValueError:
            params = {}
        state = params.get("state", [])
        with self._lock:
            self._prune()
            session = self._sessions.get(browser)
            attempt = session.attempts.get(provider) if session else None
            valid = (attempt and not attempt.used and len(state) == 1
                     and re.fullmatch(r"[A-Za-z0-9_-]{43}", state[0])
                     and secrets.compare_digest(attempt.state, state[0]))
            if valid:
                attempt.used = True
        if not valid:
            self._callback_page(handler, provider, False, "This authorization has expired. Start again in Twin.", status=400)
            return

        code = params.get("code", [])
        account = None
        failure = ""
        if "error" in params or len(code) != 1 or len(code[0]) > 4096:
            failure = "Authorization was canceled or not granted."
        else:
            try:
                account = self._authorized_account(provider, browser, code[0], attempt)
                if attempt.provider_id and account.profile["id"] != attempt.provider_id:
                    account = None
                    failure = "The selected account changed. Disconnect the old account before linking a different one."
            except (ValueError, TypeError, OSError):
                failure = "The provider could not confirm access. Check the app settings and try again."

        with self._lock:
            if session.attempts.get(provider) is attempt and attempt.expires_at > time.monotonic():
                session.attempts.pop(provider)
                if account:
                    session.accounts[provider] = account
                else:
                    session.notices[provider] = (failure, time.monotonic() + ATTEMPT_TTL)
            else:
                account = None
                failure = "This connection was canceled. Start again in Twin."
        self._callback_page(handler, provider, bool(account), "Account connected." if account else failure)

    def _authorized_account(self, provider, browser, code, attempt):
        client, secret = self._clients[provider]
        form = {"grant_type": "authorization_code", "code": code, "redirect_uri": self._redirect_uri(provider)}
        authorization = None
        if provider == "linkedin":
            form.update(client_id=client, client_secret=secret)
        else:
            form["code_verifier"] = attempt.verifier
            if secret:
                authorization = "Basic " + base64.b64encode(f"{client}:{secret}".encode()).decode("ascii")
            else:
                form["client_id"] = client
        data = _request_json(PROVIDERS[provider][1], form=form, authorization=authorization)
        access = data.get("access_token")
        token_type = data.get("token_type", "Bearer" if provider == "linkedin" else "")
        if (not isinstance(access, str) or not re.fullmatch(r"[\x21-\x7E]{1,8192}", access)
                or not isinstance(token_type, str) or token_type.lower() != "bearer"):
            raise ValueError("Invalid access token")
        expires = float(data.get("expires_in", 0))
        if not 0 < expires < 365 * 86400:
            raise ValueError("Invalid expiry")
        reported_scope = data.get("scope")
        scopes = frozenset(reported_scope.replace(",", " ").split()) if isinstance(reported_scope, str) else frozenset()
        if provider == "x" and not set(attempt.scopes) <= scopes:
            raise ValueError("X did not confirm the requested scopes")
        if provider == "linkedin" and scopes and not set(LINKEDIN_PROFILE) <= scopes:
            raise ValueError("LinkedIn did not confirm profile access")
        scopes = frozenset(attempt.scopes)

        userinfo = _request_json(PROVIDERS[provider][2], authorization="Bearer " + access)
        if provider == "linkedin":
            profile = {"id": _profile_text(userinfo.get("sub"), 256), "name": _profile_text(userinfo.get("name"), 160)}
        else:
            person = userinfo.get("data")
            if not isinstance(person, dict):
                raise ValueError("X returned no profile")
            handle = person.get("username")
            identifier = person.get("id")
            if (not isinstance(handle, str) or not re.fullmatch(r"[A-Za-z0-9_]{1,15}", handle)
                    or not isinstance(identifier, str) or not re.fullmatch(r"[0-9]{1,20}", identifier)):
                raise ValueError("Invalid X profile")
            profile = {"id": identifier, "name": _profile_text(person.get("name"), 160), "handle": handle,
                       "bio": _profile_text(person.get("description"), 500), "profileUrl": "https://x.com/" + handle}
        if not profile["id"] or not profile["name"]:
            raise ValueError("Provider returned an incomplete profile")
        keep_token = provider == "x" and set(X_MESSAGES) <= scopes
        return OAuthAccount(browser, access if keep_token else "", MappingProxyType(profile), time.time() + expires, scopes)

    def _callback_page(self, handler, provider, ok, message, status=200):
        nonce = secrets.token_urlsafe(18)
        event = json.dumps({"type": "twin-social-complete", "provider": provider, "ok": ok})
        origin = json.dumps(self.origin)
        # Message is chosen locally. No callback parameter appears in the page or script.
        html = f"""<!doctype html><html lang="en"><meta charset="utf-8">
<title>Return to Twin</title><p>{message}</p><p>You can close this window.</p>
<script nonce="{nonce}">
history.replaceState(null, "", location.pathname);
if (window.opener) window.opener.postMessage({event}, {origin});
window.close();
</script>"""
        csp = f"default-src 'none'; script-src 'nonce-{nonce}'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
        self._reply(handler, status, "text/html; charset=utf-8", html.encode(),
                    {"Content-Security-Policy": csp})

    @staticmethod
    def _reply(handler, status, content_type, body, headers=None):
        handler.send_response(status)
        handler.send_header("Content-Type", content_type)
        handler.send_header("Content-Length", str(len(body)))
        handler.send_header("Cache-Control", "no-store")
        handler.send_header("Referrer-Policy", "no-referrer")
        handler.send_header("X-Content-Type-Options", "nosniff")
        for name, value in (headers or {}).items():
            handler.send_header(name, value)
        handler.end_headers()
        handler.wfile.write(body)

    def _json(self, handler, status, value, headers=None):
        self._reply(handler, status, "application/json; charset=utf-8", json.dumps(value).encode(), headers)
