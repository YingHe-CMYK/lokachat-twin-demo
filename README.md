# LokaChat Twin

LokaChat Twin is a browser prototype for finding people, managing outreach, and matching projects. The browser workspace includes the Twin conversation, curated lists, Contacts, Memory, and Cash Flow Exchange.

- [Open Twin · Find people](https://yinghe-cmyk.github.io/lokachat-twin-demo/?demo=workspace&module=people-app)
- [Find people with your Twin](https://yinghe-cmyk.github.io/lokachat-twin-demo/scout.html?v=people35)
- [People search workflow and benchmark](https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html?v=people32)
- [Matching criteria, benchmark results and limitations](MATCHING.md)
- [Architecture and feature inventory](ARCHITECTURE.md)
- [Twin-led scores, feedback and Personal Agent handoff](TWIN-PEOPLE-LEARNING.md)
- [Personal Agent call integration contract](PERSONAL-AGENT-HANDOFF.md)
- [Exchange founder directory](https://yinghe-cmyk.github.io/lokachat-twin-demo/match.html)
- [Static demo](https://yinghe-cmyk.github.io/lokachat-twin-demo/?demo=workspace&module=people-app)

## Twin-led search, feedback and contact learning

Search results show five evidence dimensions: request fit, role proof, work proof, source breadth, and contact route. One-tap match feedback can adjust later request-fit scores. Twin learns from messages the user marks as sent, provider receipts when available, and recorded replies; simulated sends are excluded. The Personal Agent phone route remains a clearly labelled next phase. See [the learning-loop notes](TWIN-PEOPLE-LEARNING.md) for calculations, limits, and acceptance checks.

## Finding someone by the problem they solved

Release 32 accepts a short account of what keeps going wrong. Try “Each month we manually chase clients to pay overdue invoices.” The search checks work on invoice collection. If a project covers part of your request, **In the source** highlights terms in the original passage and **Check next** points to missing evidence. Read the source to judge how the person helped. The [paired assessment](./scout-service/field32.json) records the misses as well as the matches.

**Message** opens an editable introduction. **Send** starts or continues a private LokaChat conversation. A new recipient needs the invitation to join. A public profile does not provide access to someone’s external inbox.

Try “We need separate audio tracks for each remote podcast guest. Who built this?” or “Who built a service to recover failed subscription payments? Include their personal X account.” Open **Why this match** to see the product and the founder’s role. **Message** opens an editable introduction. Only **Send** creates a conversation.

Release 31 adds a product-to-founder check and personal X lookup. Try “Which founder built an app to split expenses among friends on a group trip?” A **Product listing** describes the work. A **Founding record** identifies the person. Both are required for this new route. Evidence of a founding role alone cannot establish current employment, account ownership, or personal implementation. [Review the new search trial](scout-service/field31.json).

Release 30 looks for the work behind a request across public product descriptions, company records, and founder profiles. Try a short description of a business problem or a public X handle. You can review the suggested criteria and refine them. A shared X account or a company account cannot serve as a personal contact. The first result met every condition for 5 of 10 new requests in both releases 29 and 30. A follow-up fix keeps the requested market in the search. [Inspect the original scores](scout-service/field30.json) or [read the evaluation protocol and follow-up](MATCHING.md).

Release 29 also searches 5,161 product descriptions in English or Chinese, checks company and founder records, and shows source excerpts. Use **Read more** for context. Related founders remain separate from verified results. In 12 fresh cases a reviewer found a fully supported answer in the first three people 4 times. The same cases reached 7 after debugging. [See all 12 cases and sources](scout-service/field29.json) and the [index build instructions](scout-service/build-similarity/README.md).

Release 28 checks the requested action, audience, inputs and outputs against public records. When the business goal has several meanings, one short question can change the search. [Review the two initial trials and the development replay](scout-service/field28.json). Public web access was rate-limited in these trials. The replay includes added sources and does not measure accuracy on new requests.

## People and private messages

Start with a goal or browse nine recommendations at a time. Results distinguish evidence of the requested work from related experience. Open a person to see their work and edit your first message.

The first send creates a private conversation. An indexed profile does not establish that someone has a LokaChat account. Invite the intended recipient using the device share sheet or the email link. The first person who accepts gets guest access. Verify identity separately. No LinkedIn messages, emails or SMS are sent automatically.

Messages runs on a [separate Cloudflare Worker](scout-messages/index.mjs). Access stays in each browser. Only the last 100 messages are retained, and rooms expire after seven days of inactivity. Opening a room does not renew it. The creator can delete the conversation for both parties. Messages are not end-to-end encrypted.

Run `python3 -B scout-service/local-preview.py --port 8998` and open [the local preview](http://127.0.0.1:8998/scout.html). It uses an isolated in-memory demo inbox. Adding `?messages=live` uses the deployed messaging service. Run `node scout-messages/check.cjs` with Miniflare installed to test two participants offline.

## Run the full local demo

Install Python 3.10 or later and Node.js 18 or later. From the repository root:

```sh
python3 serve.py --port 18871 --without-local-model
```

Open [Twin · Find people](http://127.0.0.1:18871/?demo=workspace&module=people-app). To run scheduled people searches, keep the server process running after closing the browser. When you reopen the workspace in the same browser session, Twin reads completed runs and adds them to the conversation. The SQLite database lives outside the served directory. See `python3 serve.py --help` for configuration.

For the browser-only preview, use `python3 -m http.server 8000`. Static hosts serve the interface. Background schedules, the optional Ollama integration, and server-backed social-channel routes require the separate local server or equivalent hosting. Demo outreach uses sample messages. Browser dictation depends on speech recognition support and microphone access.

## Entry points

- `index.html` and `twin-apps.css` contain the workspace and composer.
- `serve.py` and `scheduled_people.py` serve the local API and durable scheduler.
- `scheduled-people.cjs` matches scheduled requests against the project catalog.

## Find people

Describe the task and what the person should have done. For example, ask for people who ran free-trial conversion experiments for subscription apps. You can leave the company, person and source unspecified.

Twin looks for evidence in public project pages, team biographies, reporting and indexed profiles from sources such as LinkedIn and X. It filters candidates, cross-checks each shortlisted person and prioritizes experience relevant to the task. Compare the available evidence before choosing whom to contact. Public indexes may be incomplete or outdated. A job title alone cannot establish who delivered a company result.

Open `scout.html` from GitHub Pages or serve the repository root with `python3 -m http.server 8994 --bind 127.0.0.1`. Use `http://127.0.0.1:8994/scout.html` for the local demo. The search page uses the Exchange directory for founding teams when available. The original directory and publication search are available at `scout.html?mode=web`.

The browser sends search terms to the Exa MCP public index. A separate Cloudflare Worker in `scout-service` processes the brief and indexed snippets. The service limits requests and model calls. No LinkedIn or X login is used to search. Opening a source may require sign-in. People search sends no outreach on its own. Messages between invited participants stay in LokaChat.

The separate research view can also use OpenAlex, Europe PMC and public GitHub Pages. Enter only public clues. The invitation parser reduces recognizable messages to search fragments but cannot guarantee removal of every confidential detail.

## Multi-source search and evaluation

In the [People app](https://yinghe-cmyk.github.io/lokachat-twin-demo/?demo=workspace&module=people-app), a submitted brief goes to the search page via single-use session storage, never via a query string. A short-lived pending brief is consumed once. Use public, non-confidential terms only. Search terms may go to third-party APIs.

- `scout-intent.js` interprets outcomes, role, company, geography, work, exclusions and preferences. High-impact ambiguities can prompt a single clarification before any search. Rules remain available when model calls fail.
- `scout-linkedin.js` coordinates parallel retrieval, role checks, source comparison, abstention and ranking. This is one search pipeline with several specialist search and verification functions. It does not run an autonomous LLM per source.
- `scout-catalog.js` uses fund records and the Exchange, including a labeled local fallback. `scout-github.js` checks public contributors. `scout-papers.js` reconciles Crossref and OpenAlex. `scout-wiki.js` matches organization entries to structured claims or cited titles. Some sources share an upstream record.
- `scout-social.js` checks publicly linked accounts. Presence of a link does not establish identity, activity or DM permissions. Neither follower count nor public prominence is a ranking feature.
- Search by outcome or [try the investment example](https://yinghe-cmyk.github.io/lokachat-twin-demo/scout.html?lang=zh&try=deals&v=people5). No seed homepage or person is required. Portfolio matching uses public [First Round](https://www.firstround.com/companies/) company records from a dated snapshot and checks team membership. An association is insufficient evidence of personal investment leadership. The product and venture modules also check a third-party YC directory and public company records. Team releases alone cannot establish personal contributions.
- The attribution, history, leader and builder modules compare publication bylines, dated positions, releases and public author profiles. The X module accepts either a handle or a person's public profile and checks links from publicly accessible records. Several records may derive from the same underlying source. The search cannot access private posts or establish that an account accepts DMs.
- The [business problem example](https://yinghe-cmyk.github.io/lokachat-twin-demo/scout.html?lang=zh&try=scenario&v=people5) starts from missed restaurant calls. The market specialist searches a word index of 5,161 public, active or acquired projects, then fetches matching records from the [YC directory mirror](https://github.com/devasheeshG/yc-api). It checks ID, slug and domain before using the founder list. Build the index with `node scout-service/index-projects.cjs` from the [public project feed](https://yc-oss.github.io/api/companies/all.json). The index contains project metadata and postings, no founder contact list. The deployment includes a copy of the host map, so deploy the Worker when rebuilding the index.
- When a promising record lacks a required fact, the browser can ask the Worker to check a public company homepage. The new `POST /project` accepts only a directory ID and a bounded list of English hint terms. The Worker resolves the host, checks robots rules and supplies short excerpts. It does not accept arbitrary URLs. The browser checks the returned host and reapplies the task constraints. A news headline can also provide a separate reference about product availability. Acquired companies are labeled as past experience.
- For named companies, the company specialist can identify one founding team member per requested business. The evidence view distinguishes a publication record, company page and public contact channel. For a paper author, the search may follow a public ORCID identifier and look for a matching name and a self-listed profile. A public account is not evidence that a message would be delivered.
- [Business and identity tests](scout-service/scenario-check.json) retain the first attempts, development retests and separate unseen cases. Run `node scout-service/scenario-metrics.cjs` for the static checks or `node scout-service/live-check.cjs --scenarios` against the local demo with Playwright and Chrome available.
- [32 field queries](scout-service/field-check.json) separate 8 previously unseen questions (3 top-name matches, 2 full tasks) from 10 repeated prompts and 14 development cases. The static report includes empty results and unavailable services. It does not measure global accuracy. The search page never loads the answer keys.
- See [measured cases](scout-service/people-check.json) and [methods](workflow.html). Three public prompts come from [PeopleSearchBench](https://github.com/LessieAI/people-search-bench/blob/f1afbb928e7eb6104e8255d5a882fc1820682cb7/data/queries/deterministic.jsonl). The scoring here is a small internal check. Test references are not loaded by the search page. Empty or rate-limited responses count as uncovered.

For offline tests use Node 22 or newer. Browser tests additionally require Playwright and Google Chrome, the local server above or a deployed SCOUT_URL, and access to the public network.

```sh
node scout-service/precision.cjs
node scout-service/fit-check.cjs
node scout-service/field-metrics.cjs
for suite in market companies x products attribution builders leaders ventures; do node "scout-service/$suite-check.cjs"; done
node scout-service/social-check.cjs
node scout-service/catalog-check.cjs
node scout-service/github-check.cjs
node scout-service/papers-check.cjs
node scout-service/metrics.cjs
node scout-service/entry-check.cjs
node scout-service/live-check.cjs --benchmark
node scout-service/live-check.cjs --field
```

The last test reads only query text from the recorded run. Optionally set OUTPUT to a local filename prefix to capture screenshots and the fresh response summaries. Do not commit raw runs. The benchmark snapshot was collected with degraded index and inference services. The remaining providers had partial coverage. Counts and latencies may change.

## Historical LinkedIn profile benchmark

The ten recorded cases cover an earlier search flow that required a public LinkedIn profile. The results describe that snapshot only. They do not measure current multi-source ranking, contact coverage or response times.

To run the earlier cases against the active UI with Playwright installed, run `node scout-service/replay.cjs`. Set `CHROME=1` for installed Chrome and `SCOUT_URL` for a deployed page. This uses live services and consumes quota. The original URL and UI assertions are specific to the earlier workflow. The regression data in `scout-service/benchmark.json` is loaded only by the report and test runner. The last three prompts are from [PeopleSearchBench](https://github.com/LessieAI/people-search-bench/tree/f1afbb928e7eb6104e8255d5a882fc1820682cb7). The report uses only this sample and does not reproduce the full benchmark or compare against signed-in LinkedIn search.
