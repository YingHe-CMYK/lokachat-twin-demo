"""Serve the static demo and the optional local classifiers on loopback only."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
import re
import sys

sys.dont_write_bytecode = True

from demo_inbox import DemoInbox

ROOT = Path(__file__).resolve().parent.parent
ADDRESS = '127.0.0.1'
API = '/api/scout/market'
PROFILE = '/api/scout/profile'
DEMO = '/api/scout/demo-message'
META = (b'<meta name="scout-local-market" content="/api/scout/market">'
        b'<meta name="scout-local-profile" content="/api/scout/profile">'
        b'<meta name="scout-demo-inbox" content="/api/scout/demo-message">')
# All browser assets have plain ASCII filenames. Never decode a second path
# or expose a filesystem directory through a generic static-file handler.
PUBLIC = re.compile(
    r'(?:[A-Za-z0-9_-]+\.(?:html|js|css)'
    r'|(?:directory|profiles|scout-(?:examples|exchange-sources|language|market-index|track-records|pair-archive|portfolio|projects|capabilities|work-sources))\.json'
    r'|scout-vectors\.bin'
    r'|(?:portraits|contact-portraits)/[A-Za-z0-9_.-]+\.(?:jpg|png)'
    r'|source-icons/[A-Za-z0-9_-]+\.svg'
    r'|rive-face/(?:chat-face\.riv|chat-(?:face|orb)\.js|runtime/(?:canvas_advanced\.mjs|rive(?:_fallback)?\.wasm))'
    r'|scout-service/(?:benchmark|(?:field|people|scenario)-check|field(?:[6-9]|1[0-7]|26|27|28|29|30|31|32(?:-final|-review|-replay)?)'
    r'|interview-topics|merged-evidence|proceedings(?:-modern)?|public-evidence)\.json)'
)


class Preview(BaseHTTPRequestHandler):
    timeout = 15

    def log_message(self, *args):
        pass

    def reply(self, status, data=b'', content_type='text/plain; charset=utf-8'):
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(data)

    def allowed(self, post=False):
        port = self.server.server_port
        host = ADDRESS if port == 80 else '{}:{}'.format(ADDRESS, port)
        origins = self.headers.get_all('Origin', [])
        if self.headers.get_all('Host') != [host]:
            return False
        if (post or origins) and origins != ['http://' + host]:
            return False
        if post and self.headers.get('Sec-Fetch-Site', 'same-origin') != 'same-origin':
            return False
        # BaseHTTPRequestHandler collapses a leading double slash.
        return self.requestline.split()[1].startswith('/') and not self.requestline.split()[1].startswith('//')

    def do_GET(self):
        if not self.allowed():
            return self.reply(403)
        name = self.path.partition('?')[0][1:] or 'index.html'
        if not PUBLIC.fullmatch(name) or any(p.startswith('.') for p in name.split('/')):
            return self.reply(404)
        path = ROOT / name
        try:
            if path.resolve(strict=True) != path or not path.is_file():
                return self.reply(404)
            data = path.read_bytes()
        except (OSError, RuntimeError):
            return self.reply(404)
        if name == 'scout.html':
            meta = META
            if self.server.gmail_client_id:
                meta += f'<meta name="twin-gmail-client-id" content="{self.server.gmail_client_id}">'.encode('ascii')
            data = data.replace(b'<title>', meta + b'\n<title>', 1)
        mime = {'.mjs': 'text/javascript', '.wasm': 'application/wasm'}.get(path.suffix)
        self.reply(200, data, mime or mimetypes.guess_type(name)[0] or 'application/octet-stream')

    do_HEAD = do_GET

    def do_OPTIONS(self):
        self.reply(405)

    def do_POST(self):
        def result(code, data=b'{}'):
            self.reply(code, data, 'application/json; charset=utf-8')

        if not self.allowed(post=True):
            return result(403)
        if self.path not in (API, PROFILE, DEMO):
            return result(404)
        if len(self.headers.get_all('Content-Type', [])) != 1 or self.headers.get_content_type() != 'application/json':
            return result(415)
        lengths = self.headers.get_all('Content-Length', [])
        if 'Transfer-Encoding' in self.headers or len(lengths) != 1 or not re.fullmatch(r'[0-9]{1,6}', lengths[0]):
            return result(400)
        size = int(lengths[0])
        if size > 16384:  # Includes up to two JSON Unicode escapes per code point.
            return result(413)
        try:
            payload = json.loads(self.rfile.read(size).decode('utf-8'))
            if self.path == DEMO:
                status, receipt = self.server.demo_inbox.receive(payload)
                return result(status, json.dumps(receipt).encode('utf-8'))
            if not isinstance(payload, dict) or set(payload) != {'input'}:
                return result(400)
            text = payload['input']
            if not isinstance(text, str) or not text.strip():
                return result(400)
            if len(text) > 1000:
                return result(413)
            text.encode('utf-8')
        except (ValueError, OSError, RecursionError):
            return result(400)
        try:
            if self.path == PROFILE:
                from local_market import classify_profile as classify
            else:
                from local_market import classify
            answer = classify(text)
            data = json.dumps(answer if isinstance(answer, dict) else {}, allow_nan=False).encode('utf-8')
        except Exception:
            data = b'{}'
        return result(200, data)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8998)
    parser.add_argument('--gmail-client-id', default='', help='Optional public Google OAuth web client ID')
    args = parser.parse_args()
    if args.gmail_client_id and not re.fullmatch(r'[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com', args.gmail_client_id):
        parser.error('--gmail-client-id must be a Google OAuth web client ID')
    if not 1 <= args.port <= 65535:
        parser.error('Port must be between 1 and 65535.')
    with ThreadingHTTPServer((ADDRESS, args.port), Preview) as server:
        server.gmail_client_id = args.gmail_client_id
        server.demo_inbox = DemoInbox()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
