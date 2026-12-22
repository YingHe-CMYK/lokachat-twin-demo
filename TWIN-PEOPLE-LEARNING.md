# Twin-led people search and learning loop

## Product hierarchy

**Twin is the user-facing personal counterpart.** People search is a capability the Twin runs from the user's stated problem and existing context. Research agents are task workers behind the Twin. They search independent public sources, compare the same candidate against the request, and return source-backed findings. They do not speak as the user's Twin or contact people autonomously.

The finder starts with a problem description. The Twin infers likely role, work, constraints, and desired outcome from the sentence and available profile context. It asks one question only when the answer could change the candidate set or order. Candidates are ranked only after the relevant work, person's role, and contact evidence have been examined.

## Evidence scorecard in this demo

Each candidate card shows five separate 0–100 signals. These are explicit rules over currently rendered public records. They are not a calibrated probability of success.

| Dimension | Demo calculation | User interpretation |
| --- | --- | --- |
| Request fit | Supported task criteria divided by supported and missing criteria | How much of the requested work appears in the retrieved evidence |
| Role proof | Stronger score when identity and role are corroborated | How well the person's responsibility is documented |
| Work proof | Stronger score when the card links an attributed action or result | How directly public material shows what the person did |
| Source breadth | Distinct evidence domains, capped at three | Whether evidence spans more than one public source |
| Contact route | Highest score when a person's public email, X, or another direct route is verified | Whether a usable public route is present |

The display explains each score in place. A dash means that the current record has no criteria-level score. A low or high rule-based score does not override a missing role, identity, or source requirement.

### Feedback and ranking

One click records **Useful match? Yes/No** for a person and adds or removes one local preference signal for the visible work tags. The next search can use these signals to adjust the request-fit score by at most 12 points. This is a lightweight preference adaptation, not a trained ranking model.

### Reply-rate learning

A confirmed, non-simulated message delivery records only the person key, delivery channel, message-pattern label, timestamp, and delivery state in this browser's local storage. The message body is not retained by the learning loop. When the contact joins an existing LokaChat invitation and sends a reply, the open conversation can record that incoming message automatically. A Gmail reply must still be marked by the user because this preview has no Gmail reply-reading permission. Gmail one-click sending is available only when a client ID is configured and the user connects a mailbox. A new LokaChat invitation is counted only after the guest joins and the message becomes available in the conversation.

The system waits for at least five delivered messages in a channel or message-pattern group before showing a comparative response-rate recommendation. It uses a Beta(1,1) smoothed rate `(replies + 1) / (sent + 2)` to avoid treating a single reply as a 100% channel rate. If channel rates differ by ten percentage points or less, Twin keeps the alternatives. A channel with a clearer lead is recommended for similar requests when that route is available. For message patterns, Twin adjusts only two low-risk cases after at least two patterns each have five confirmed deliveries and the smoothed reply rates differ by more than ten percentage points. It can reduce a multi-question draft to its first question or add a factual work-at-organization opening when that reference is already in the candidate record. The draft remains editable and the user sends it. It does not fabricate a warm introduction or change delivery routes. Current signals are per browser and are not shared across people or devices.

## Phone handoff

The person card has an interactive **Personal Agent phone handoff · Preview**. It displays three proposed steps: Twin confirms the reason for connecting, a research agent would check for an authorized public agent endpoint, and the handoff would be held if no endpoint exists. No agent directory is connected, so the preview does not check whether this particular person has a route. It does not discover, store, or dial a number and does not send a message.

Real agent-to-agent calls require an authorized calling number, a telephony provider account and credentials, a verified recipient number or agent endpoint, explicit recipient consent, and a way for Twin to present the proposed introduction for approval. None of these service credentials or recipient endpoints are configured in this demo. A provider integration and consent protocol remain an implementation task.

## Workflow acceptance checks

1. A brief practical problem can reach results without selecting LinkedIn, X, or another network as the search category.
2. If the problem leaves the intended role or outcome ambiguous, the Twin asks at most one answerable question that changes retrieval. An optional preference is never required to see initial results.
3. Every displayed person's scorecard shows evidence dimensions and explains its rules. Unverified facts remain unverified in the card.
4. Feedback survives a reload in the same browser and can alter later request-fit scores and ordering without changing confirmation, role, or source evidence.
5. Simulated inbox delivery is excluded from outreach response-rate counts. Real delivery is recorded only after service confirmation. Reply rates remain labelled self-reported until a mailbox reply source is connected. Message-pattern optimization requires at least five delivered messages in each of two patterns and a smoothed gap over ten percentage points; any adjusted draft stays editable.
6. Phone preview clearly distinguishes the Twin, background research agents, and the recipient's Personal Agent. No preview step contacts a real person.

## Evaluation status

Local syntax checks and focused checks for evidence feedback adjustment, the three-step phone preview, delivery logging, and simulated-delivery exclusion passed for the current change. Full end-to-end retrieval, real Gmail reply detection, shared learning across sessions, and real Personal Agent phone calls have not been verified or implemented in this demo.
