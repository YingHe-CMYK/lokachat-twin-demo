# Antigravity handoff: LokaChat Twin people search iteration

## Workspace and release

- Current working folder: `deliverables/twin-scout-open/release/`
- Relevant entry: `scout.html`
- Parent Git worktree: `/Users/apple/Documents/ChatGPT/New project`, branch `codex/AILive`
- This directory is currently untracked in the parent worktree. Do not assume there is a clean branch, commit, or deployable remote state. The parent repository has many unrelated local changes.
- Current work is local only. Nothing in this iteration has been pushed or deployed.

## Product goal

Twin stays the primary user-facing counterpart. The user describes the problem in plain language; Twin infers the goal and only asks for clarification when it changes the search. Background research lanes check identity, work fit, and role evidence in parallel. Twin presents evidence-backed people, explains fit, and helps the user make contact.

Agents are background task workers. They must remain clearly distinct from the user's Twin. Current work should prioritize people search, match quality, learning from feedback, and contact success. Real Personal Agent phone calls were explicitly moved to a later phase by the user.

## Changes currently in the local release folder

- `scout-learning.js`
  - Five evidence dimensions: request fit, role proof, work proof, source breadth, contact route.
  - One-click useful / not useful feedback persists locally in the browser and can alter later similar-match fit scores and confirmed-result ordering, capped at 12 points.
  - Confirmed non-simulated deliveries and replies are recorded for local reply-rate learning. Incoming LokaChat replies are deduplicated. Gmail replies remain user-marked because Gmail reply-read permission is not connected here.
  - After at least five delivered sends in each of two message-pattern groups, if the smoothed reply-rate gap is over ten percentage points, one of two bounded changes may be applied to future editable drafts: add a work-at-organization opening (only using the known organization), or reduce a multi-question draft to one question. The UI reports the adjustment. Sending still requires user action.
  - Phone UI is explicitly a no-call workflow preview only.
- `scout-people-ui.js`
  - Renders the match evidence card and match feedback. Confirmed people can be reordered by the saved preference adjustment without changing confirmation status.
  - Passes the person’s visible fit tags to scoring and provides the known organization to draft optimization.
- `scout-send.js`
  - Applies qualified message-pattern adjustment to the editable draft and shows why. The provider route remains user-confirmed; no silent route switching.
- `scout-inbox.js`
  - Only treats a LokaChat invitation as delivered after the invited person has joined and the message is accessible. Incoming messages are used to record a reply once.
- `scout.html`
  - Loads `scout-learning.js` after send/inbox utilities and before `scout-people-ui.js`; updated cache tag `people34`.
  - Restored missing `research-engine.js` from `deliverables/twin-scout-live/site/`; it implements identity, fit and role lanes used by the parallel Web Worker flow.
  - Restored shared dependencies needed by the scout page: `investor-contacts.js`, `people-collections-data.js`, `gmail-outreach.js`, `exchange-contact.js`, `discovery.css`, and `scout.css`.
- `TWIN-PEOPLE-LEARNING.md`
  - Scoring semantics, evidence limitations, local feedback and response-rate rules, acceptance status.
- `PERSONAL-AGENT-HANDOFF.md`
  - Future integration contract only. No provider is selected/configured; no Personal Agent route is connected. The user said phone integration belongs in a later phase.
- `README.md`
  - Describes the local iteration and links the two specifications. Existing public URLs point to an older public build and do not represent the current local files.

## Checks already run

Passed:

1. `node --check` on `research-engine.js`, `scout-learning.js`, `scout-people-ui.js`, `scout-send.js`, `scout-inbox.js`, `gmail-outreach.js`.
2. `git diff --check` over changed and restored files.
3. Research engine contract test: identity, fit, and role lanes; combine result; Worker message response all passed.
4. All local `src` and stylesheet references across all five release HTML pages resolve: 96 scripts and 6 stylesheets on `scout.html`, zero unresolved references across `comparison.html`, `index.html`, `match.html`, `scout.html`, and `workflow.html`.
5. Restored missing Twin homepage dependencies from `deliverables/loka-authority-twin/` and `sites/lokachat-twin-demo/dist/`, restored the missing source icon directory, and restored `profiles.json` from `deliverables/twin-scout-live/site/`. Removed stale `guide.css`, `pulse.js` and `loop.js` tags because no corresponding files exist anywhere in the workspace; equivalent guide/pulse behavior is inline in the current homepage.
6. Syntax-checked all 22 local scripts referenced by the Twin homepage and parsed all 42 local JSON files.
7. Learning behavior checks: feedback adjustment, phone preview wording (no lookup/no call), simulated delivery exclusion, confirmed delivery, deduplicated incoming LokaChat reply, two-pattern threshold and draft changes, no adjustment below threshold.

Not verified:

- Browser rendering and full click-through. Local browser automation is unavailable in the current session. A previous attempt to start a local UI server was blocked by sandbox bind permissions.
- Full public web retrieval and result quality end-to-end.
- Actual Gmail send/receive OAuth in this runtime.
- Shared/cross-device learning.
- Any real telephone call. Do not implement or claim it in the current phase.
- Public deployment or GitHub update.

## Current remaining audit issues

The missing local static assets found in the previous audit have been restored. Static resolution is now clean across all five HTML pages, and all 22 local scripts referenced by the main homepage parse. This still does not prove visual rendering or runtime compatibility. Many restored scripts came from the closest complete local source (`deliverables/loka-authority-twin/`) or an older build (`sites/lokachat-twin-demo/dist/`), so Antigravity should inspect behavior/version compatibility before any deployment. The local browser and HTTP server could not be started because browser access is unavailable and socket binding is denied by the sandbox. Never copy `.env` or credentials.

## Recommended next work

1. Review compatibility/version differences in restored homepage scripts and styles before deploying; static file existence and syntax are not runtime proof. Confirm shared APIs and selectors against the Dec 20 root `index.html`, since several restored sources are Dec 13 or earlier.
2. Fix any stale cache versions for changed scripts/CSS and verify order in `scout.html`.
3. Run core browser flows when browser access works: initial Twin/search home, short problem search, ambiguous intent clarification, multi-source result, scorecard, feedback and reordered results, draft adjustment at/under threshold, message send/receipt, incoming reply, mobile layout.
4. Keep telephony in the later-phase doc until provider selection, server-side credentials, and an authorized test Personal Agent endpoint are provided.
5. Do not publish or deploy without a clean, reviewable change set and explicit current authorization. This parent worktree contains unrelated changes.

## Useful commands

From the release folder:

```sh
node --check research-engine.js
node --check scout-learning.js
node --check scout-people-ui.js
node --check scout-send.js
node --check scout-inbox.js
```

Run focused Node tests with `vm` to stub `document`, `localStorage`, and event listeners. Browser automation was unavailable in the preceding session.
