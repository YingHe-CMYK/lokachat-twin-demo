# LokaChat Twin

LokaChat Twin is a browser prototype for finding people, managing outreach, and matching projects. The browser workspace includes the Twin conversation, curated lists, Contacts, Memory, and Cash Flow Exchange.

- [Find people on LinkedIn](https://yinghe-cmyk.github.io/lokachat-twin-demo/scout.html?lang=zh)
- [Workflow and reproducible results](https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html)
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

## Public profile discovery

Open `scout.html` from GitHub Pages or serve the repository root with `python3 -m http.server 8994 --bind 127.0.0.1`. Use `http://127.0.0.1:8994/scout.html` for the local demo. The search page does not require the Exchange dataset. The original directory and publication search are available at `scout.html?mode=web`.

The browser sends public search terms to the Exa MCP search index. Compact intent and indexed snippets go to the separate Cloudflare Worker in `scout-service`. Its criteria and vet agents use the same model with different roles. The service allowlists the production and local origins, limits calls per minute and caps model calls at 125 per UTC day. A failed check can lead to no recommendation. No LinkedIn account, session cookie, or official member-search API is used. Indexed records may be stale and the destination site can require sign-in. Drafts stay editable in the tab. Nothing is sent to a person.

`scout-linkedin.js` canonicalizes public profile URLs and checks role and employer evidence. `scout-net.js` runs the underlying searches. In the separate research view it can also use OpenAlex, Europe PMC and public GitHub Pages. Enter only public clues. The invitation parser reduces recognizable pasted messages to search fragments but cannot guarantee removal of every confidential detail.

To replay with Playwright installed, run `node scout-service/replay.cjs`. Set `CHROME=1` for installed Chrome and `SCOUT_URL` for a deployed page. This uses live services and consumes quota. The regression data in `scout-service/benchmark.json` is loaded only by the report and test runner. The last three prompts are from [PeopleSearchBench](https://github.com/LessieAI/people-search-bench/tree/f1afbb928e7eb6104e8255d5a882fc1820682cb7). The report uses only this sample and does not reproduce the full benchmark or compare against signed-in LinkedIn search.
