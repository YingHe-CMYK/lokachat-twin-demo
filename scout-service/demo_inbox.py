"""Process-local recipient inbox for the demo. No delivery or persistence."""
from collections import OrderedDict
import re
import threading


_UUID4 = re.compile(r'[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}', re.I)
_ROUTE = re.compile(r'(?:https://(?:www\.|[a-z]{2}\.)?linkedin\.com/[^\s\\]+|[^\s@:<>]+@[^\s@:<>]+\.[^\s@:<>]+)?', re.I)
_LIMITS = {'id': 36, 'name': 200, 'text': 8000, 'subject': 300, 'route': 2048}


class DemoInbox:
    def __init__(self):
        self._messages = OrderedDict()
        self._lock = threading.Lock()

    def receive(self, payload):
        if not isinstance(payload, dict) or payload.keys() != _LIMITS.keys():
            return 400, {}
        for key, limit in _LIMITS.items():
            value = payload[key]
            if not isinstance(value, str) or '\0' in value or (key != 'text' and ('\n' in value or '\r' in value)):
                return 400, {}
            if len(value) > limit:
                return 413, {}
            try:
                value.encode('utf-8')
            except UnicodeError:
                return 400, {}
        if (not _UUID4.fullmatch(payload['id']) or not _ROUTE.fullmatch(payload['route'])
                or not payload['name'].strip() or not payload['text'].strip()):
            return 400, {}

        message_id = payload['id'].lower()
        # Route is inert recipient metadata, never a destination to fetch or send to.
        message = (payload['name'], payload['text'], payload['subject'], payload['route'])
        with self._lock:
            if message_id in self._messages:
                if self._messages[message_id] != message:
                    return 409, {}
            else:
                self._messages[message_id] = message
                if len(self._messages) > 100:
                    self._messages.popitem(last=False)
        return 200, {'id': payload['id'], 'mode': 'demo', 'received': True}
