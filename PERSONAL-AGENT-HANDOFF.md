# Personal Agent handoff integration contract

## Current state

The LokaChat Scout page has a labelled no-call preview. It does not look up a phone number, query an agent directory, or contact anyone. Local runtime configuration currently contains no telephony provider variables. This document specifies the server-side boundary for a future integration; it is not a claim that a provider or recipient endpoint is connected.

## Product flow

1. The user describes the problem to Twin. Background research agents return named people with evidence, role and contact confidence.
2. The user opens a person and asks to connect. Twin prepares a short purpose statement using the user's request and verified public evidence.
3. The server resolves the person's Personal Agent route. A public phone number alone is not an Agent route. A route must identify its owner, supported protocol and authorization/consent state.
4. Twin shows the recipient, purpose, route type and proposed opening. The user approves this specific handoff.
5. The server places one call through the configured provider to the authorized agent endpoint. The agents exchange the proposed introduction, not hidden profile data. Any human-facing call or message requires its own recipient-side policy and consent.
6. Twin reports a provider receipt or an explicit failure state. A submitted request, queued job, or ring attempt is never displayed as a completed conversation.

## App-owned adapter boundary

This is an internal adapter contract, not a public Personal Agent standard.

- `resolve(personKey)` returns `connected`, `not_found`, `unverified`, or `consent_required`, plus a minimal route descriptor. It must not return or log a raw number to the browser.
- `prepare(personKey, purpose)` creates an expiring preview containing recipient identity, purpose, evidence references, route type, and an idempotency key.
- `approve(previewId, userApproval)` is the only operation allowed to trigger a provider call. Approval is bound to the exact recipient and purpose and expires.
- `status(callId)` returns `queued`, `ringing`, `connected`, `agent_replied`, `completed`, `declined`, `failed`, or `unknown`. Unknown delivery is not retried automatically.

The server owns provider credentials, route verification, rate limits, redaction, audit events, and idempotent retries. Browser local storage must not contain phone numbers, SIP credentials, provider tokens, or call audio.

## Evidence and learning

Record route provenance separately from person-role evidence. Store a call as delivered only after the provider confirms connection to the authorized endpoint. Record an agent reply only after a signed callback or authenticated status response. A user-marked reply stays labelled self-reported. Exclude previews, test fixtures and failed/unknown calls from reply-rate optimization.

## Required configuration before a real call test

- A selected telephony provider and server-side credentials
- A verified outbound caller ID or SIP identity
- A test recipient's authorized Personal Agent endpoint
- A way to verify the recipient's route and consent
- A callback/webhook URL and signature secret for call status
- An explicit user approval UI for recipient and purpose

## Acceptance checks

- With no provider configured, preview and prepare routes never dial and clearly say so.
- Missing, unverified, expired and non-consenting routes fail closed.
- A request cannot call until the user approves the exact recipient and purpose.
- Repeating an approval with the same idempotency key cannot create a second call.
- Provider timeout is shown as unknown and is not retried as if it failed.
- Signed status callbacks update the displayed state once and reject invalid signatures.
- Test fixtures are visibly labelled and excluded from real response-rate statistics.
- The finished demo shows the Twin as the user's counterpart and identifies research agents as background workers.
