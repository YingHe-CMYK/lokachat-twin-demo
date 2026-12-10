"""Human-approved X messages and targeted reply lookup for the loopback server."""

from __future__ import annotations

import hashlib
import http.client
import json
import math
import re
import time
from dataclasses import dataclass
from datetime import datetime
from threading import Lock
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener


X_API = "https://api.x.com/2"
SEND_PATH = "/api/twin/x-message/send"
REPLIES_PATH = "/api/twin/x-message/replies"
HANDLE = re.compile(r"[A-Za-z0-9_]{1,15}")
X_ID = re.compile(r"[1-9][0-9]{0,18}")
CONVERSATION_ID = re.compile(r"(?:[1-9][0-9]{0,18}-[1-9][0-9]{0,18}|[1-9][0-9]{14,18})")
REQUEST_ID = re.compile(r"[A-Za-z0-9_-]{8,128}")
MAX_TEXT = 10_000
MAX_REQUESTS = 2_000
MAX_BODY = 64_000
MAX_PROVIDER_BODY = 2_000_000
REPLY_PAGES = 3


class MessageError(Exception):
    def __init__(self, status, code, message, retry_after=None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.retry_after = retry_after


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def value_matches(pattern, value):
    return isinstance(value, str) and pattern.fullmatch(value) is not None


def handle_name(value):
    if not isinstance(value, str):
        return None
    name = value.removeprefix("@")
    return name.lower() if value_matches(HANDLE, name) else None


def uncertain_delivery():
    return MessageError(502, "delivery_uncertain", "X has not confirmed delivery. Check the conversation before sending again.")


def rate_limited(seconds):
    return MessageError(429, "rate_limited", "X is limiting requests. Wait before starting another attempt.", seconds)


def request_x(method, path, token, body=None):
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/json"}
    data = None
    if body is not None:
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json"
    request = Request(X_API + path, data=data, headers=headers, method=method)
    try:
        with build_opener(NoRedirects()).open(request, timeout=15) as response:
            content = response.read(MAX_PROVIDER_BODY + 1)
            if len(content) > MAX_PROVIDER_BODY:
                raise ValueError("X response exceeded the local read bound")
            result = json.loads(content)
            if not isinstance(result, dict):
                raise ValueError("Expected an X response object")
            return result
    except HTTPError as exc:
        status = exc.code
        if exc.fp is not None:
            exc.close()
        if status == 401:
            raise MessageError(401, "not_connected", "Reconnect X to use direct messages.") from None
        if status == 402:
            raise MessageError(402, "x_billing_required", "X denied this request because the app needs billing or API credits.") from None
        if status == 403:
            raise MessageError(403, "x_permission_denied", "X denied direct message access for this account or recipient.") from None
        if status == 429:
            try:
                retry_after = min(86_400, max(1, int(exc.headers.get("Retry-After", "60"))))
            except (AttributeError, ValueError):
                retry_after = 60
            raise rate_limited(retry_after) from None
        if status == 404:
            raise MessageError(404, "not_found", "X could not find the requested account or conversation.") from None
        if method == "POST" and (status >= 500 or status == 408 or status < 400):
            raise uncertain_delivery() from None
        if 400 <= status < 500:
            raise MessageError(400, "x_rejected", "X rejected the request. Check the account and message.") from None
        raise MessageError(502, "x_unavailable", "X could not complete the request.") from None
    except (URLError, OSError, http.client.HTTPException, ValueError):
        if method == "POST":
            raise uncertain_delivery() from None
        raise MessageError(502, "x_unavailable", "X could not complete the request.") from None


@dataclass
class SendAttempt:
    fingerprint: str
    receipt: dict | None = None
    error: tuple[int, str, str] | None = None


@dataclass(frozen=True)
class Conversation:
    recipient_id: str
    recipient_handle: str
    first_message_id: int


class XDirectMessages:
    """Stores receipts and reply allowlists with the active browser session."""

    def __init__(self, port, social_oauth, *, provider=request_x):
        if social_oauth.origin not in (f"http://127.0.0.1:{port}", f"https://127.0.0.1:{port}"):
            raise ValueError("X authorization origin must match the loopback server")
        self.social = social_oauth
        self.provider = provider
        self.lock = Lock()
        self.attempts = {}
        self.conversations = {}
        self.sending = set()
        self.uncertain = set()
        self.cooldown = {}

    def handle(self, handler):
        parsed = urlsplit(handler.path)
        path = parsed.path
        if path not in (SEND_PATH, REPLIES_PATH):
            return False
        sending = path == SEND_PATH
        expected_method = "POST" if sending else "GET"
        try:
            if handler.command != expected_method:
                raise MessageError(405, "method_not_allowed", f"Use {expected_method} for this action.")
            if not self.social.same_origin(handler, require_origin=sending):
                raise MessageError(403, "invalid_origin", "Open this action in the Twin app.")
            account = self.account(handler)
            if sending:
                if parsed.query:
                    raise MessageError(400, "invalid_request", "Send approvals belong in the request body.")
                result = self.send(handler, account, self.read_body(handler))
            else:
                result = self.replies(handler, account, parsed.query)
        except MessageError as error:
            payload = {"code": error.code, "error": str(error)}
            if error.retry_after is not None:
                payload["retryAfter"] = error.retry_after
            self.respond(handler, error.status, payload)
        else:
            self.respond(handler, 200, result)
        return True

    @staticmethod
    def respond(handler, status, payload):
        body = json.dumps(payload, ensure_ascii=True).encode("utf-8")
        handler.send_response(status)
        handler.send_header("Content-Type", "application/json; charset=utf-8")
        handler.send_header("Cache-Control", "no-store")
        handler.send_header("X-Content-Type-Options", "nosniff")
        handler.send_header("Content-Length", str(len(body)))
        handler.end_headers()
        handler.wfile.write(body)

    @staticmethod
    def read_body(handler):
        media_type = handler.headers.get("Content-Type", "").split(";", 1)[0].strip().lower()
        if media_type != "application/json":
            raise MessageError(415, "invalid_request", "Use a JSON message approval.")
        try:
            length = int(handler.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_BODY:
                raise ValueError("Message request exceeds the allowed length")
            payload = json.loads(handler.rfile.read(length))
        except (OSError, ValueError):
            raise MessageError(400, "invalid_request", "The message approval could not be read.") from None
        if not isinstance(payload, dict):
            raise MessageError(400, "invalid_request", "Review the recipient and message.")
        return payload

    def account(self, handler):
        account = self.social.x_messaging_account(handler)
        if account is None or not value_matches(X_ID, account.profile.get("id")) or not handle_name(account.profile.get("handle")):
            raise MessageError(401, "not_connected", "Connect X and approve direct message access first.")
        return account

    @staticmethod
    def account_key(account):
        return (account.session_id, account.profile["id"])

    def call_x(self, account, action, method, path, body=None):
        key = (account.profile["id"], action)
        with self.lock:
            remaining = self.cooldown.get(key, 0) - time.monotonic()
        if remaining > 0:
            raise rate_limited(math.ceil(remaining))
        try:
            if body is not None:
                return self.provider(method, path, account.access_token, body)
            return self.provider(method, path, account.access_token)
        except MessageError as error:
            if error.code == "rate_limited":
                with self.lock:
                    until = time.monotonic() + (error.retry_after or 60)
                    self.cooldown[key] = max(until, self.cooldown.get(key, 0))
            raise

    def send(self, handler, account, payload):
        recipient = handle_name(payload.get("recipient"))
        text = payload.get("text")
        request_id = payload.get("requestId")
        sender = handle_name(account.profile["handle"])
        expected_sender = payload.get("expectedSender")
        if expected_sender != account.profile["id"] and handle_name(expected_sender) != sender:
            raise MessageError(409, "sender_changed", "The active X account changed. Review the sender and approve the message again.")
        if not recipient or recipient == sender or not value_matches(REQUEST_ID, request_id):
            raise MessageError(400, "invalid_request", "Choose one X recipient and approve the message again.")
        if not isinstance(text, str) or not text.strip() or len(text) > MAX_TEXT:
            raise MessageError(400, "invalid_message", "Enter an X message of up to 10,000 characters.")
        try:
            fingerprint = hashlib.sha256((recipient + "\0" + text).encode("utf-8")).hexdigest()
        except UnicodeError:
            raise MessageError(400, "invalid_message", "The message contains invalid characters.") from None
        scope = self.account_key(account)
        key = (*scope, request_id)
        target = (*scope, "handle", recipient)
        with self.lock:
            previous = self.attempts.get(key)
            if previous:
                if previous.fingerprint != fingerprint:
                    raise MessageError(409, "approval_changed", "The recipient or text changed. Approve the new message.")
                if previous.error:
                    raise MessageError(*previous.error)
                if previous.receipt:
                    return previous.receipt.copy()
                raise MessageError(409, "send_in_progress", "Twin is waiting for X to confirm this send.")
            if target in self.uncertain:
                raise uncertain_delivery()
            if target in self.sending:
                raise MessageError(409, "send_in_progress", "Twin is already sending to this X contact.")
            if len(self.attempts) >= MAX_REQUESTS:
                raise MessageError(503, "local_limit", "The local outreach session has reached its message limit.")
            attempt = SendAttempt(fingerprint)
            self.attempts[key] = attempt
            self.sending.add(target)
        try:
            receipt, recipient_id = self.send_once(handler, scope, account, sender, recipient, text)
        except MessageError as error:
            with self.lock:
                if error.code in ("rate_limited", "x_unavailable", "send_in_progress"):
                    self.attempts.pop(key, None)
                else:
                    attempt.error = (error.status, error.code, str(error))
                if error.code == "delivery_uncertain":
                    self.uncertain.add(target)
            raise
        else:
            with self.lock:
                thread_key = (*scope, receipt["threadId"])
                if thread_key not in self.conversations:
                    self.conversations[thread_key] = Conversation(recipient_id, recipient, int(receipt["id"]))
                attempt.receipt = receipt
            return receipt.copy()
        finally:
            with self.lock:
                self.sending.discard(target)

    def send_once(self, handler, scope, account, sender, recipient, text):
        result = self.call_x(account, "lookup", "GET", f"/users/by/username/{recipient}?user.fields=receives_your_dm")
        person = result.get("data")
        if not isinstance(person, dict) or handle_name(person.get("username")) != recipient:
            raise MessageError(404, "recipient_unavailable", "X could not confirm the selected username.")
        recipient_id = person.get("id")
        if not value_matches(X_ID, recipient_id) or recipient_id == scope[1] or person.get("receives_your_dm") is False:
            raise MessageError(403, "recipient_unavailable", "X indicates you cannot message this recipient.")
        with self.lock:
            for key, previous in self.conversations.items():
                if key[:2] == scope and previous.recipient_handle == recipient and previous.recipient_id != recipient_id:
                    raise MessageError(409, "recipient_changed", "This X username now points to a different account.")
        current = self.account(handler)
        if self.account_key(current) != scope or handle_name(current.profile["handle"]) != sender:
            raise MessageError(409, "sender_changed", "The active X account changed. Review the sender and approve the message again.")
        target = (*scope, "id", recipient_id)
        with self.lock:
            if target in self.uncertain:
                raise uncertain_delivery()
            if target in self.sending:
                raise MessageError(409, "send_in_progress", "Twin is already sending to this X contact.")
            self.sending.add(target)
        try:
            result = self.call_x(current, "send", "POST", f"/dm_conversations/with/{recipient_id}/messages", {"text": text})
            data = result.get("data")
            if not isinstance(data, dict) or not value_matches(X_ID, data.get("dm_event_id")) or not value_matches(
                CONVERSATION_ID, data.get("dm_conversation_id")
            ):
                raise uncertain_delivery()
            thread_id = data["dm_conversation_id"]
            if "-" in thread_id and set(thread_id.split("-")) != {scope[1], recipient_id}:
                raise uncertain_delivery()
            return {"id": data["dm_event_id"], "threadId": thread_id, "from": f"@{sender}", "recipient": f"@{recipient}"}, recipient_id
        except MessageError as error:
            if error.code == "delivery_uncertain":
                with self.lock:
                    self.uncertain.add(target)
            raise
        finally:
            with self.lock:
                self.sending.discard(target)

    def replies(self, handler, account, query):
        try:
            values = parse_qs(query, keep_blank_values=True, max_num_fields=1)
            thread_id, = values["threadId"]
        except (KeyError, ValueError):
            raise MessageError(400, "invalid_request", "Choose one Twin conversation to sync.") from None
        if not value_matches(CONVERSATION_ID, thread_id):
            raise MessageError(400, "invalid_request", "Choose one Twin conversation to sync.")
        scope = self.account_key(account)
        with self.lock:
            conversation = self.conversations.get((*scope, thread_id))
        if conversation is None:
            raise MessageError(404, "unknown_thread", "Twin can sync conversations started through this session.")
        rows = {}
        query = {
            "max_results": 50,
            "event_types": "MessageCreate",
            "dm_event.fields": "id,created_at,dm_conversation_id,event_type,text",
            "expansions": "sender_id",
        }
        tokens = set()
        for _ in range(REPLY_PAGES):
            current = self.account(handler)
            if self.account_key(current) != scope:
                raise MessageError(409, "sender_changed", "The active X account changed. Check its outreach connection.")
            result = self.call_x(current, "replies", "GET", f"/dm_conversations/{thread_id}/dm_events?{urlencode(query)}")
            if self.account_key(self.account(handler)) != scope:
                raise MessageError(409, "sender_changed", "The active X account changed. Check its outreach connection.")
            events = result.get("data", [])
            if not isinstance(events, list) or (not events and result.get("errors")):
                raise MessageError(502, "x_unavailable", "X could not confirm replies for this conversation.")
            reached_start = False
            for event in events:
                if not isinstance(event, dict) or event.get("dm_conversation_id") != thread_id or not value_matches(X_ID, event.get("id")):
                    continue
                event_id = int(event["id"])
                if event_id <= conversation.first_message_id:
                    reached_start = True
                    continue
                reply = self.reply(event, thread_id, conversation)
                if reply:
                    rows[event_id] = reply
            meta = result.get("meta")
            token = meta.get("next_token") if isinstance(meta, dict) else None
            if reached_start or not isinstance(token, str) or not 1 <= len(token) <= 512 or token in tokens:
                return {"replies": [rows[key] for key in sorted(rows)], "more": False}
            tokens.add(token)
            query["pagination_token"] = token
        return {"replies": [rows[key] for key in sorted(rows)], "more": True}

    @staticmethod
    def reply(event, thread_id, conversation):
        text = event.get("text")
        if event.get("event_type") != "MessageCreate" or event.get("sender_id") != conversation.recipient_id:
            return None
        if not isinstance(text, str) or not text.strip():
            return None
        try:
            date = datetime.fromisoformat(event["created_at"].replace("Z", "+00:00"))
            if date.tzinfo is None:
                return None
            at = int(date.timestamp() * 1000)
        except (AttributeError, KeyError, OverflowError, TypeError, ValueError):
            return None
        return {"id": event["id"], "threadId": thread_id, "from": f"@{conversation.recipient_handle}", "text": text[:MAX_TEXT], "at": at}
