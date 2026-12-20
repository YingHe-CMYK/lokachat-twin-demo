"""Offline checks for the loopback demo inbox. No network or OAuth requests."""
from concurrent.futures import ThreadPoolExecutor
from email.message import Message
from io import BytesIO
import json
from pathlib import Path
import runpy
from types import SimpleNamespace
from uuid import uuid4

preview = runpy.run_path(str(Path(__file__).with_name('local-preview.py')))
Preview, DemoInbox = preview['Preview'], preview['DemoInbox']
server = SimpleNamespace(server_port=8996, gmail_client_id='', demo_inbox=DemoInbox())
host = '127.0.0.1:8996'


def request(path, payload=None, origin='http://' + host):
    data = json.dumps(payload).encode() if payload is not None else b''
    handler = Preview.__new__(Preview)
    handler.server = server
    handler.command = 'POST' if payload is not None else 'GET'
    handler.path = path
    handler.requestline = f'{handler.command} {path} HTTP/1.1'
    handler.rfile = BytesIO(data)
    handler.headers = Message()
    handler.headers['Host'] = host
    handler.headers['Origin'] = origin
    handler.headers['Content-Type'] = 'application/json'
    handler.headers['Content-Length'] = str(len(data))
    received = []
    handler.reply = lambda code, body=b'', *args: received.append((code, body))
    if payload is None:
        handler.do_GET()
        return received[0]
    handler.do_POST()
    status, response = received[0]
    return status, json.loads(response)


route = preview['DEMO']
item = dict(id=str(uuid4()), name='Example', text='Hello\nWorld', subject='Intro', route='')
assert request(route)[0] == 404
assert request('/scout-service/demo_inbox.py')[0] == 404
assert request(route, item, 'https://example.org') == (403, {})
assert not server.demo_inbox._messages
success = 200, {'id': item['id'], 'mode': 'demo', 'received': True}
assert request(route, item) == success
assert request(route, dict(item, text='Conflict')) == (409, {})
with ThreadPoolExecutor(max_workers=4) as pool:
    assert all(v == success for v in pool.map(server.demo_inbox.receive, [item] * 20))
assert len(server.demo_inbox._messages) == 1
for url in ('https://uk.linkedin.com/in/test', 'test@example.org'):
    assert request(route, dict(item, id=str(uuid4()), route=url))[0] == 200
for change in (dict(id='fake'), dict(name=' '), dict(text=None), dict(extra='x'),
               dict(subject='Invalid\rline'), dict(route='https://linkedin.com.evil.org/in/test')):
    assert request(route, dict(item, **change)) == (400, {})
assert request(route, dict(item, text='a' * 8001)) == (413, {})
for _ in range(100):
    server.demo_inbox.receive(dict(item, id=str(uuid4())))
assert len(server.demo_inbox._messages) == 100 and item['id'] not in server.demo_inbox._messages
assert not DemoInbox()._messages
html = request('/scout.html')[1]
assert b'scout-demo-inbox' in html and b'scout-local-profile' in html and b'scout-local-market' in html
assert b'twin-gmail-client-id' not in html
server.gmail_client_id = 'test.apps.googleusercontent.com'
assert b'<meta name="twin-gmail-client-id" content="test.apps.googleusercontent.com">' in request('/scout.html')[1]
assert b'test.apps.googleusercontent.com' not in request('/index.html')[1]
print('Local receipt, deduplication, limits, isolation, same origin, metadata and no read API passed.')
