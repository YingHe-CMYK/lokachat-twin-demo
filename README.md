# LokaChat Twin Demo

Create a Twin in your browser. Share a note or explain a decision, read Twin’s first impression alongside the source, and correct it in the same message field. You can test the correction in a different situation and inspect the original in the 3D Memory map.

## Try it locally

Run this command from the repository root and open [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000
```

The demo setup works without an account. The optional email flow uses the displayed test code. Supported browsers can read selected notes from an approved local folder. Pasting an excerpt also works. Online connectors require separate configuration. The public demo uses local rules for impressions and decisions. The visitor preview stays in the same browser, and approving a reply does not publish a link.

## Find people and follow up

**Find people** turns a request into editable requirements and preferences. It checks curated public profiles and people you add in this tab. The result list opens automatically beside the chat. The match count shows how many criteria have evidence, and you can open the supporting details. A labeled sample network is available for practice.

Use the sidebar or mobile menu to open **My Twin** chat, **Progress**, **Contacts**, or **Twins**. The **Contacts** cards show people with recorded messages under **Contacted** and matches to the current search under **Recommended**. Open a card or choose **View history** from a search result to see the contact’s match evidence, available channels, original messages, and reply box. **Review message** takes the draft into My Twin chat. Saved contacts and drafts stay in this browser tab.

Use **Record outside message** under **Manage contact** to add an incoming or outgoing message. Twin can draft a reply for review. Use **Not now** to defer it and return to the original later. Valuation and contractual terms ask for your own reply. An explicit opt-out pauses drafting and reminders for that contact.

For a saved email address or WhatsApp number, open the prefilled message in your app. After sending, mark it sent in Twin. LinkedIn, X and Instagram offer profile links and saved drafts. **Progress** counts recorded outreach. Sample conversations stay separate. Confirm a meeting to receive a reminder 15 minutes before it starts while the tab is open.

## Call Twin

Choose **Call Twin** under the orb, then answer to talk with Twin. The browser provides speech recognition and text-to-speech. Browser speech services may process audio. Twin can save the transcript as a private Memory for later replies in the same tab. You can switch off saving before answering or delete a saved transcript from Memory.

The public demo recalls saved text using browser-side matching. The optional local model can also use your saved words as context. Calls do not retrain model weights.

## Cash Flow Exchange

Open **Cash Flow Exchange** from the composer’s add menu to compare the public project catalog with your brief and Twin notes. Reports explain the match, link to the available sources, and list questions to verify. Matching runs in the browser. The public catalog request carries no Twin data. If the directory is unavailable, the panel labels its dated snapshot.

Twin chat, selected sources, and corrections reset on reload. Saved calls, contact records and outreach drafts can survive a reload within the same tab.
