# LokaChat Twin Demo

A browser-based demo for creating a personal Twin. Its in-chat Find people plugin takes a purpose, department, selected social profiles and a priority, then shows a shortlist, introduction paths and editable outreach drafts. The original source Task and 3D memory map are still available.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). Sign-in uses the demo flow. The folder connector reads notes you approve in the browser session. Online services require their own configuration.

LinkedIn and X use explicitly added profile details or a fictional example network. Profile details and searches stay in the current tab. Ranking is local, live OAuth is unavailable, and drafts are never sent by the demo.

Find people opens by default and starts with Cash Flow Exchange. Choose the scenario to fill a query about financing user acquisition for an AI subscription app. The right-hand workspace opens on a compact list of candidates. Choose a person to review sources and prepare or resume their draft. Mark a message sent only after sending it on LinkedIn, then paste the reply to review the suggested handoff. Approving the draft stops the timer, and confirming a recorded reply updates the outreach metrics. Simulated replies are excluded.
