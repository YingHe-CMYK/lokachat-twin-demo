# LokaChat Twin Demo

Create a personal Twin, talk with it, connect the sources you choose and inspect its 3D memory map. Open Find people from the conversation or sidebar to turn a request into a shortlist, review the evidence and prepare outreach.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). Sign-in uses the demo flow. The folder connector reads notes you approve in the browser session. Online services require their own configuration.

Find people uses a curated set of public-source records for financing examples, and manually added profiles or a labeled fictional network for other requests. Searches and drafts stay in the current tab. LinkedIn and X account connections and automatic sending are unavailable.

My Twin opens by default. In Find people, choose Cash Flow Exchange to prefill a request for financing user acquisition for an AI subscription app. The right-hand list shows each person’s role, evidence and level of fit. Refine by company, role or a documented AI app financing case. Choose a person to review sources and prepare or resume their draft. Mark a message sent only after sending it on LinkedIn, then paste the reply to review the suggested handoff. Approving the draft stops the timer, and confirming a recorded reply updates the outreach metrics. Simulated replies are excluded.
