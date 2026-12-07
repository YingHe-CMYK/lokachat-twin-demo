# LokaChat Twin Demo

Create a Twin in your browser. Share a note or explain a decision, read Twin’s first impression alongside the source, and correct it in the same message field. You can test the correction in a different situation and inspect the original in the 3D Memory map.

## Try it locally

Run this command from the repository root and open [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000
```

The demo setup works without an account. The optional email flow uses the displayed test code. Supported browsers can read selected notes from an approved local folder. Pasting an excerpt also works. Online connectors require separate configuration. The public demo uses local rules for impressions and decisions. The visitor preview stays in the same browser, and approving a reply does not publish a link.

## Find people and follow up

**Find people** turns a request into editable search criteria. The financing scenario uses a curated set of public profiles. Other requests can use a labeled sample network. The right column lists matches and filters. Opening a contact takes you to **Contacts**, with the conversation list beside one message timeline and one composer. Use **Back to results** to return to the same search.

Incoming messages can prepare a draft in the bottom composer. Use **Not now** to defer it, then select the original message to continue. Valuation and contractual terms ask for your own reply. Explicit opt-outs stop drafting and reminders for that contact. Use **Profile** for contact channels, matching evidence, and recorded outside messages.

Real LinkedIn and X messaging require access that this demo does not have. A sample send stays in the sample conversation. For email, open the draft in your mail app and mark it sent after sending. **Progress** counts recorded outreach separately from sample activity. Confirm a meeting time to receive a reminder 15 minutes before it starts while the tab is open. This build has no live inbox or background notifications.

## Cash Flow Exchange

Open **Cash Flow Exchange** from the composer’s add menu to compare the public project catalog with your brief and Twin notes. Reports explain the match, link to the available sources, and list questions to verify. Matching runs in the browser. The public catalog request carries no Twin data. If the directory is unavailable, the panel labels its dated snapshot.

Twin chat, selected sources, and corrections reset on reload. Contact records and outreach drafts can survive a reload within the same tab.
