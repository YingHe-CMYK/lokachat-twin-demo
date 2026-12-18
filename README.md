# LokaChat Twin

LokaChat Twin is a browser prototype for finding people, managing outreach, and matching projects. The browser workspace includes the Twin conversation, curated lists, Contacts, Memory, and Cash Flow Exchange.

- [Architecture and feature inventory](ARCHITECTURE.md)
- [Exchange founder directory](https://yinghe-cmyk.github.io/lokachat-twin-demo/match.html)
- [Static demo](https://yinghe-cmyk.github.io/lokachat-twin-demo/?demo=workspace)

## Run the full local demo

Install Python 3.10 or later and Node.js 18 or later. From the repository root:

```sh
python3 serve.py --port 18871 --without-local-model
```

Open [the demo workspace](http://127.0.0.1:18871/?demo=workspace). To run scheduled people searches, keep the server process running after closing the browser. When you reopen the workspace in the same browser session, Twin reads completed runs and adds them to the conversation. The SQLite database lives outside the served directory. See `python3 serve.py --help` for configuration.

For the browser-only preview, use `python3 -m http.server 8000`. Static hosts serve the interface. Background schedules, the optional Ollama integration, and server-backed social-channel routes require the separate local server or equivalent hosting. Demo outreach uses sample messages. Browser dictation depends on speech recognition support and microphone access.

## Entry points

- `index.html` and `twin-apps.css` contain the workspace and composer.
- `serve.py` and `scheduled_people.py` serve the local API and durable scheduler.
- `scheduled-people.cjs` matches scheduled requests against the project catalog.
