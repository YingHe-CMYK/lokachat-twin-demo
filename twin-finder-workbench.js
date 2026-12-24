/* LokaChat AI Twin · v13 Tightened Daylight Spatial Workbench (100% English)
 * - Same calm 2-column shell from ms 0 (Zero legacy landing flash · Zero size jumps)
 * - Strict 3 orb sizes (24/28/56px) · Strict 4 type sizes (18/14/12.5/11px) · Uniform 14px cards
 * - Unified Hover-Only Micro-Tooltip 👍/👎 Feedback ("Good response" / "Bad response") across every turn
 * - Real 4 Non-LLM Structural Pillars under the hood (Structured Correction · Confidence Calibration · Active Falsifier · Persistent Intent Graph) + Weak-Model Ablation Test in System Audit
 */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';
  const fmtUsd = n => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');

  /* ============================================================================
   * CONCRETE PLAIN-ENGLISH COPY KIT
   * ============================================================================ */
  const BEHAVIOR_SOURCES = [
    { id: 'docs', label: 'Docs', tip: 'Reads unsent drafts & billing sheets you maintain (read-only)' },
    { id: 'calendar', label: 'Calendar', tip: 'Reads meetings you cut short vs. extended (read-only)' },
    { id: 'chats', label: 'Chats', tip: 'Reads peer questions you asked right after calls (read-only)' },
    { id: 'email', label: 'Email', tip: 'Reads fast replies vs. intros left silent (read-only)' },
    { id: 'contacts', label: 'Contacts', tip: 'Reads mutual contacts you delivered for before (read-only)' }
  ];

  const TWIN_NAME_PRESETS = ['Nora', 'Eli', 'Vero'];

  const CHOICE_COST_PRESETS = [
    {
      id: 'choice_audited_over_deck',
      choice: 'Spent 3 weeks auditing raw billing sheets instead of polishing a pitch deck',
      costPaid: 'Passed on two easy generalist VC intros that wanted slides first',
      signalText: 'You gave up two easy VC intros to spend 3 weeks auditing 40 raw billing sheets — proving you only respect buyers who look at live numbers.',
      thesisByLayer: {
        mid: 'Giving up two easy VC intros to audit 40 raw billing sheets shows you aren’t shopping for capital — you want one buyer who underwrites live subscription cash flows before ever opening a deck.',
        deep_upward: 'You already paid 3 weeks of real work to build Tier-1 proof — yet you are still booking small advisor calls as if your record isn’t ready for an anchor buyer.',
        deep_downward: 'You polished your billing sheet 4 times to avoid sending 1 plain page that answers the main investor doubt: how your team handles real underwriting risk.',
        route: 'Send Will Davis the raw billing sheet you already spent three weeks cleaning — zero ask attached — and let the proof earn the warm intro to Harry.'
      },
      actionNow: 'Skip sending a deck — ask 1 operator-buyer for 15 minutes to poke holes in your 1-page billing sheet.'
    },
    {
      id: 'choice_stalled_tier1',
      choice: 'Took small advisor calls while leaving Tier-1 buyer outreach sitting in drafts',
      costPaid: 'Burned a full month of calendar time on people who cannot lead a check',
      signalText: 'You spent a month on small advisors who cannot lead while leaving Tier-1 buyer drafts unsent — showing the real block is opening safely at the top tier, not weak proof.',
      thesisByLayer: {
        mid: 'Spending a month with advisors who cannot lead shows you aren’t short on effort — you want a low-pressure door into a Tier-1 operator that doesn’t feel like a cold pitch.',
        deep_upward: 'You paid a full month of calendar time to small advisors who cannot write a lead check — even though your 40-company billing audit already clears the bar for a Tier-1 buyer today.',
        deep_downward: 'Booking warm-up calls with safe advisors has become a way to put off testing your 1-pager with one real decision-maker who can say yes or no.',
        route: 'You don’t need to cold-pitch Harry from scratch — shipping the sheet you owe Will Davis gives you a warm, low-ego 1-hop bridge into Tier-1.'
      },
      actionNow: 'Replace next week’s advisor slots with 1 short “poke holes in this 1-pager” note to a Tier-1 operator.'
    },
    {
      id: 'choice_held_back_favor',
      choice: 'Held back on asking a warm contact for an intro because I still owed them a deliverable',
      costPaid: 'Delayed reaching my top target by two full weeks to avoid feeling extractive',
      signalText: 'You accepted a two-week delay rather than ask for a favor before delivering — proving you protect long-term trust over rushed cold outreach.',
      thesisByLayer: {
        mid: 'Waiting two weeks rather than burn a warm favor tells me speed isn’t your real bottleneck — you want a path that compounds trust instead of cashing it in early.',
        deep_upward: 'Holding back to protect trust is an edge at the Tier-1 level — institutional operators notice founders who deliver before asking, and your verified track record backs it up.',
        deep_downward: 'Waiting until the sheet feels “100% perfect” has turned good manners into a two-week stall on your warmest door.',
        route: 'Your instinct on the order was right, just stuck on shipping — send Will Davis his cleaned sheet today with zero ask attached and let him offer the handoff to Harry.'
      },
      actionNow: 'Ship Will Davis’s promised billing sheet today with zero ask attached — follow up only after he replies.'
    }
  ];

  const SCOPED_SIGNALS_BY_LAYER = {
    mid: [
      { scope: 'email', src: 'Email · Nov–Dec', text: 'You replied in under 20 minutes to live payment-rail drop-off questions, while two generalist VC intros sat silent for 11 days.' },
      { scope: 'docs', src: 'Docs · 4 revisions', text: 'You kept your 40-company billing sheet sharp through 4 edits, while your narrative pitch deck has not been opened in 3 weeks.' },
      { scope: 'calendar', src: 'Calendar · Past 30d', text: 'You ended three deck-review calls at 20 minutes once talk stayed on market size instead of real cohort retention.' },
      { scope: 'chats', src: 'Chats · Trusted peers', text: 'Right after two advisor calls, you asked peers who has personally priced subscription cash flows — never who writes the biggest check.' },
      { scope: 'contacts', src: 'Contacts · History', text: 'Your highest-reply contacts are hands-on billing operators (including Will Davis and Elena Park), not generalist scouts.' }
    ],
    deep_upward: [
      { scope: 'docs', src: 'Docs · Audit v1.4', text: 'Your 40-company billing sheet already isolates the exact sub-$2M payment cliff that institutional credit desks spend quarters trying to measure.' },
      { scope: 'calendar', src: 'Calendar · Past 14d', text: 'You booked four warm-up calls with small advisors the same week you cleared zero slots for Tier-1 buyer outreach.' },
      { scope: 'email', src: 'Email · Unsent drafts', text: 'Two outreach notes to institutional operators sat untouched in Drafts for 10 days while you replied to smaller brokers the same afternoon.' },
      { scope: 'chats', src: 'Chats · Peer DMs', text: 'You asked two founders if Tier-1 credit buyers expect a full data room first — even though your 1-pager already answers their main risk question.' },
      { scope: 'contacts', src: 'Contacts · Record', text: 'Two prior counterparty data deliveries landed on time with zero disputes — stronger proof than most cold notes hitting Tier-1 desks.' }
    ],
    deep_downward: [
      { scope: 'docs', src: 'Docs · 4 redesigns', text: 'You revised your pitch deck 4 times in 21 days while leaving the 1-page underwriting risk summary untouched at 3 generic bullets.' },
      { scope: 'email', src: 'Email · 11d silence', text: 'After two sharp buyers asked how you handle billing disputes, both threads went quiet for 11 days while you polished narrative slides.' },
      { scope: 'calendar', src: 'Calendar · Safe slots', text: 'Three times this month you filled open afternoons with low-stakes advisor chats instead of one 15-minute stress test with a real buyer.' },
      { scope: 'chats', src: 'Chats · Peer notes', text: 'You told a peer you wanted the story “more airtight” before testing it — even though live feedback from 1 buyer beats 4 solo rewrites.' },
      { scope: 'contacts', src: 'Contacts · Warm list', text: 'Two mutual operators who already trust your work haven’t heard from you in 3 weeks while you looked for colder doors.' }
    ],
    route: [
      { scope: 'email', src: 'Email · 14d ago', text: 'Will Davis (KSD Capital) explicitly wrote he would check with Harry Hurst once he saw your cleaned 40-company billing sheet.' },
      { scope: 'docs', src: 'Docs · Sheet ready', text: 'The cleaned anomaly sheet for Will has been 95% finished in your Docs since last Tuesday, with no file sent yet.' },
      { scope: 'contacts', src: 'Contacts · 1-hop', text: 'Will Davis is your cleanest warm bridge to Harry Hurst — you already delivered a benchmark for Will on time with zero disputes.' },
      { scope: 'calendar', src: 'Calendar · Q1 window', text: 'Q4 review slots are packed through year-end; shipping Will’s sheet this week lines up cleanly with mid-January buyer windows.' },
      { scope: 'chats', src: 'Chats · Follow-up', text: 'You told a peer you didn’t want to burn a favor with Will — which is exactly why delivering the sheet with zero ask attached works.' }
    ]
  };

  const GUESS_EN_BY_LAYER = {
    mid: {
      tabLabel: 'Mid · Unspoken Bar',
      eyebrow: 'Mid layer · Unspoken standard',
      surfacePrompt: '“Find investors or smart buyers for our product”',
      gapLeftLabel: 'What you say you want',
      gapLeftVal: 'More qualified investor and buyer intros on your calendar',
      gapRightLabel: 'The standard you actually use',
      gapRightVal: 'One hands-on operator who has personally priced subscription cash flows',
      thesis: 'You aren’t shopping for capital — you want one operator-buyer who has personally underwritten recurring cash flows and knows where clean MRR hides churn.',
      whyItMatters: 'Generalist funds burn three weeks re-learning how subscription billing decays. One operator who reads raw payment feeds validates your proof in 15 minutes.',
      actions: [
        {
          id: 'act_mid_1',
          title: 'Lock this operator-only filter and review 5 calibrated test picks',
          meta: '2 min · Drops slide-only VCs from your shortlist immediately',
          cta: 'Do this now →'
        },
        {
          id: 'act_mid_2',
          title: 'Send your 1-page billing sheet (zero deck) to 1 operator who already prices payment rails',
          meta: '10 min · Tests whether raw numbers earn a faster reply than slides',
          cta: 'Start →'
        }
      ],
      falsifierFull: 'Wrong if fewer than 4 of the next 5 operator-only test picks feel worth a real 15-minute call.',
      falsifierWindow: 'Auto-checks in 7d'
    },
    deep_upward: {
      tabLabel: 'Deep · Breakthrough',
      isBreakthrough: true,
      eyebrow: 'Deep layer · Upward gap (default)',
      surfacePrompt: '“Warm up with a few smaller advisors before going to top buyers”',
      gapLeftLabel: 'What you’re doing',
      gapLeftVal: 'Filling your calendar with small advisors who cannot lead a check',
      gapRightLabel: 'What your own record qualifies you for',
      gapRightVal: 'A direct 15-minute stress test with a Tier-1 institutional operator today',
      thesis: 'You are booking small advisor calls as if Tier-1 buyers are two quarters away — yet your own 40-company billing audit already clears their real proof bar today.',
      whyItMatters: 'Top credit and operator desks move on raw cohort evidence, not finished decks. One Tier-1 anchor replaces ten warm-up calls.',
      actions: [
        {
          id: 'act_up_1',
          title: 'Send 1 Tier-1 buyer your 1-page billing breakdown and ask them to poke one hole in it — zero pitch, zero terms',
          meta: '15 min · Uses the exact audit you already finished',
          cta: 'Do this now →'
        },
        {
          id: 'act_up_2',
          title: 'Cancel 1 low-leverage advisor warm-up slot next week and reuse that 30 minutes for Tier-1 prep',
          meta: '3 min · Reclaims calendar time for decision-makers who can lead',
          cta: 'Start →'
        },
        {
          id: 'act_up_3',
          title: 'Run a silent Twin-to-Twin timing check on your top 3 Tier-1 operators first',
          meta: '1 min · Confirms Q1 window before you spend a single warm intro',
          cta: 'Start →'
        }
      ],
      falsifierFull: 'Wrong if 2 Tier-1 buyers read your 1-page billing breakdown and neither asks a single follow-up within 14 days.',
      falsifierWindow: 'Auto-checks in 14d'
    },
    deep_downward: {
      tabLabel: 'Deep · Blind Spot',
      isBlindSpot: true,
      eyebrow: 'Deep layer · Avoidance pattern (Direct)',
      surfacePrompt: '“Polish the narrative pitch deck one more time before outreach”',
      gapLeftLabel: 'What you’re doing',
      gapLeftVal: 'Revising narrative slides 4 times while leaving the 1-page risk sheet untouched',
      gapRightLabel: 'The test you’ve been stepping around',
      gapRightVal: 'Putting 1 plain page on underwriting risk in front of a buyer who can say no',
      thesis: 'You revised the pitch deck four times in three weeks instead of sending one plain page that answers the main buyer doubt: where live billing breaks under stress.',
      whyItMatters: 'Every extra slide rewrite feels productive while costing real calendar weeks. Answering the hardest risk question upfront in 1 plain page earns immediate operator respect.',
      actions: [
        {
          id: 'act_down_1',
          title: 'Write 3 plain bullets on how you handle billing disputes and send that 1 page to 1 warm buyer who already asked',
          meta: '10 min · Replaces a 25-slide rewrite with one real market test',
          cta: 'Do this now →'
        },
        {
          id: 'act_down_2',
          title: 'Freeze the narrative pitch deck for 7 days until you hear one live objection from an actual underwriter',
          meta: '1 min · Stops solo polishing from delaying real feedback',
          cta: 'Start →'
        }
      ],
      falsifierFull: 'Wrong if you send your current deck as-is this week and the first buyer question is not about underwriting risk.',
      falsifierWindow: 'Auto-checks in 7d'
    },
    route: {
      tabLabel: 'Cleanest Door',
      isRoute: true,
      eyebrow: 'Route breakthrough · Give first, borrow trust',
      surfacePrompt: '“Write a sharper cold email to Harry Hurst”',
      gapLeftLabel: 'What you’re considering',
      gapLeftVal: 'Cold-emailing Harry Hurst directly (24% reply odds, zero shared context)',
      gapRightLabel: 'The cleaner door already open',
      gapRightVal: 'Delivering Will Davis’s promised sheet first with zero ask (68% warm 1-hop)',
      thesis: 'The fastest door to Harry isn’t a sharper cold email — it’s shipping the cleaned billing sheet you promised Will Davis two weeks ago, with zero intro ask attached.',
      whyItMatters: 'Closing an open promise first protects long-term trust, earns a voluntary warm handoff, and logs a verified delivery on your record.',
      actions: [
        {
          id: 'act_route_1',
          title: 'Email Will Davis the 95%-done cleaned billing sheet today — attach zero ask for an intro',
          meta: '8 min · Turns a 24% cold shot into a 68% warm 1-hop bridge',
          cta: 'Do this now →'
        },
        {
          id: 'act_route_2',
          title: 'Hold your note to Harry until Will replies, then open with Will’s real context',
          meta: '2 min · Preserves your strongest mutual bridge for mid-January Q1 slots',
          cta: 'Start →'
        }
      ],
      falsifierFull: 'Wrong if Will Davis stays silent for 14 days after receiving the sheet — then your Twin pivots straight to a direct operator route.',
      falsifierWindow: 'Auto-checks in 14d'
    }
  };

  function computeInputConfidence(baseRawProbPct, scopeCount, hasChoiceCost) {
    const penalties = { 5: 0, 4: -3, 3: -7, 2: -12, 1: -18, 0: -26 };
    const delta = penalties[Math.min(5, Math.max(0, scopeCount))] ?? -26;
    const choiceLift = hasChoiceCost ? 6 : 0;
    let adjusted = Math.max(20, Math.min(92, Math.round(baseRawProbPct + delta + choiceLift)));
    if (scopeCount === 0 && !hasChoiceCost) adjusted = Math.min(adjusted, 34);
    else if (scopeCount === 1) adjusted = Math.min(adjusted, 56);
    let honestyNote = '';
    if (scopeCount === 0 && hasChoiceCost) honestyNote = 'Lower confidence — 0 Google sources shared (reading from your choice & cost alone)';
    else if (scopeCount === 0 && !hasChoiceCost) honestyNote = 'Very low confidence — share 2+ sources or one past choice for sharper reads';
    else if (scopeCount === 1) honestyNote = 'Lower confidence — you only shared 1 Google source';
    return { probPct: adjusted, isLow: scopeCount < 2, honestyNote };
  }

  function formatProvenanceSummary(scopesSet, choiceRecord) {
    const ordered = BEHAVIOR_SOURCES.filter(s => scopesSet.has(s.id)).map(s => s.label);
    const parts = [];
    if (ordered.length) parts.push(`${ordered.length} Google ${ordered.length === 1 ? 'source' : 'sources'} (${ordered.join(' · ')})`);
    if (choiceRecord && (choiceRecord.choice || choiceRecord.costPaid)) parts.push('Your choice & cost');
    return parts.length ? parts.join(' + ') : 'No sources shared yet';
  }

  const IV_EN_BY_ID = {
    cf_fulfill_overdue: {
      cat: 'Give first',
      where: 'Send Will Davis (KSD Capital) the 40-company billing sheet promised 2 weeks ago — zero ask attached.',
      impact: 'Lifts Will’s intro odds 62% → 92% and end-to-end odds 14% → 21% (+7%).',
      cost: 'Half a day to clean up the sheet and hold off on any ask.',
      falsifier: 'Will doesn’t reply within 14 days or passes on asking Harry.'
    },
    cf_flip_direct_to_counterparty: {
      cat: 'Better door',
      where: 'Go through Will Davis — a buyer they already work with — instead of cold-emailing the target.',
      impact: 'First-meeting odds jump from 24% (cold) to 68% (warm 1-hop), +18% overall.',
      cost: 'Uses one warm favor from Will and adds ~4 days up front.',
      falsifier: 'Will hasn’t sent a quick one-line check within two weeks.'
    },
    cf_three_party_ring: {
      cat: 'Better order',
      where: 'Trade anonymized 40-company billing drop-off data with Elena Park (RevRisk Labs) for an independent sign-off first.',
      impact: 'Clears data doubts up front, lifting second-meeting odds 42% → 68% (+9%).',
      cost: 'Adds 5–7 days and shares anonymized data with an outside reviewer.',
      falsifier: 'Buyers see Elena’s sign-off and still pass over data trust.'
    },
    cf_story_cohort_review: {
      cat: 'Better opener',
      where: 'Skip pitching terms in message #1 — ask for 15 minutes to poke holes in your 1-page billing breakdown.',
      impact: 'Matches current trust level (+14% second-meeting odds) with zero goodwill burned.',
      cost: 'Pushes deal-size talk back by 1–2 weeks.',
      falsifier: 'You review the 1-pager and they never ask about your next step.'
    },
    cf_far_reference_node: {
      cat: 'Wildcard angle',
      where: 'Win one respected anchor operator first — once they say yes, 3 other buyers follow.',
      impact: 'Promotes highest-trust network anchors and lifts follow-on interest by +22%.',
      cost: 'Smaller first check ($1M–$2M) and 2–3 extra weeks to compound.',
      falsifier: '90 days later, that anchor hasn’t pulled in a single follow-on buyer.'
    },
    cf_terms_pilot_tranche: {
      cat: 'Lower friction',
      where: 'Offer a 21-day small read-only billing test run instead of asking for a full check on day one.',
      impact: 'Skips slow committee approval and gets into live testing faster (+12%).',
      cost: 'Half the starting size, with expansion tied to 21-day results.',
      falsifier: 'Even with a low-risk 21-day test offered, they stay silent >3 weeks.'
    }
  };

  const TRYPICK_EN_BY_KEY = {
    'exchange:pipe:harry-hurst': 'Co-founded Pipe — direct banking & billing feeds for subscription cash flows. Warm 1-hop via Will Davis.',
    'fuseai.com|saurav-bubber': 'CEO at Fuse AI · scaled Deel $50M → $600M+ ARR. Lives inside real buyer signals.',
    'certus-ai.com|adam-gamieldien': 'CRO at Certus AI (YC) · live POS billing across Toast, Square & Clover.',
    'exchange:acquire-com:andrew-gazdecki': 'Founded Acquire.com — grew a SaaS marketplace with verified buyer proof-of-funds.',
    'exchange:flippa-com:dave-slutzkin': 'Founded Flippa.com — direct verification against raw ad & payment accounts.',
    'exchange:iex:brad-katsuyama': 'Co-founded IEX — won skeptical institutional desks by proving fair execution first.',
    'exchange:uniswap:hayden-adams': 'Wildcard: Built Uniswap from one $30K LP — testing if cold-start liquidity builders fit.'
  };

  const TOP3_EN_BY_SLUG = {
    'harry-hurst': {
      fit: 'Built Pipe’s subscription-bidding playbook — knows where recurring bills break.',
      path: 'Warm 1-hop intro via Will Davis (KSD Capital). Send Will’s promised sheet first.',
      timing: 'Twin check: Q4 full, fresh Q1 review slots open second week of January.',
      drafts: [
        'Hi Harry — I’m sending Will Davis the cleaned 40-company subscription billing sheet we worked on, and he suggested you’d have the sharpest eye for it.\n\nWe spotted 3 spots where accounts with clean top-line MRR still dropped off fast once live payment rails were checked. Not pitching terms — would you be up for 15 minutes in mid-January to poke holes in the 1-page breakdown?',
        'Hi Harry — followed your interview closely on what unlocked Pipe’s first real institutional bids.\n\nWe just audited 40 recurring-revenue billing streams and are running a bounded 21-day read-only feed test. Would love 15 minutes in January to hear which early red flag made you pass on an otherwise strong account.'
      ]
    },
    'saurav-bubber': {
      fit: 'Scaled Deel $50M → $600M+ ARR and runs Fuse AI — spots real buyer intent vs noise.',
      path: 'Direct verified operator channel backed by your Trust Passport (2 on-time deals, 0 missed).',
      timing: 'Twin check: Actively reviewing Q1 data partnerships and pilot benchmarks right now.',
      drafts: [
        'Hi Saurav — saw your path from Deel’s $50M→$600M+ GTM run to building Fuse AI.\n\nWe just audited 40 subscription companies’ live billing streams and found a tight link between early payment friction and churn that never shows up in CRM notes. No pitch — open to swapping 15 minutes on our 1-page findings this month?',
        'Hi Saurav — you know how noisy self-reported buyer intent gets at scale.\n\nWe built a lightweight 21-day read-only billing test that flags high-retention accounts from actual payment flow. Would love 15 minutes to compare notes on what signals your team actually trusts.'
      ]
    },
    'adam-gamieldien': {
      fit: 'CRO at Certus AI with live Toast/Square/Clover data — hands-on operator.',
      path: 'Direct verified YC founder channel paired with your 1-page billing breakdown.',
      timing: 'Twin check: Open to a 20-minute Q1 peer swap on live payment-feed drop-offs.',
      drafts: [
        'Hi Adam — loved how Certus AI grew directly out of watching live restaurant orders slip through.\n\nWe’ve been auditing 40 recurring-billing businesses on raw payment feeds and found 3 clear drop-off patterns in sub-$2M accounts. No pitch — would you have 15 minutes in January to trade notes on our 1-pager?',
        'Hi Adam — building on top of Toast and Square gives you a cleaner view of real SMB cash flow than almost anyone.\n\nWe’re putting together a short 21-day read-only billing benchmark with hands-on operators and would love your take on what breaks first.'
      ]
    }
  };

  const PLAY_EN_MAP = {
    review_first: { title: 'Review 1-page breakdown', hint: 'Best upside · Zero favor burned', upside: 'Path toward ~$10M buyer line', downside: 'Zero goodwill lost if they pass', horizon: '14 days' },
    small_pilot: { title: '21-day small test run', hint: 'Highest odds of yes', upside: '~$2.5M test run + live proof', downside: 'Smaller start; prove results in 21d', horizon: '21 days' },
    direct_anchor: { title: 'Ask for lead directly', hint: 'All in one step · Higher risk', upside: '$10M+ anchor buyer right away', downside: 'Warm intro line spent if they pass', horizon: '~30 days' }
  };

  const A2A_SCRIPTS_EN = {
    'harry-hurst': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi — I’m Nora, an AI twin for the founder. Checking Q1 timing and fit only. No pricing, valuation, or deal terms.', citation: 'Approved Brief v1.4' },
      { type: 'ask', typeLabel: 'Ask', from: 'your_twin', text: 'Does Harry have room in January for a 15-min peer look at a 40-company billing check? Will Davis already knows the numbers.', citation: 'Timing & route check' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'Harry’s screening twin here. Q4 is packed, fresh review slots open second week of January. Raw billing data only — no pitch decks.', citation: 'Q1 Calendar Note' },
      { type: 'judge', typeLabel: 'Fit Check', from: 'their_twin', text: 'Good fit for a 15-min breakdown review. Verified record (2 on-time, 0 missed) clears his bar. Any terms stay human-to-human.', citation: 'Passport Verified' },
      { type: 'handoff', typeLabel: 'Hand Back', from: 'relay', text: 'Both twins marked Fit (5/5 · 0 boundary issues). Mid-Jan window confirmed — ready for you to send the first note.', citation: 'Ready for you' }
    ],
    'saurav-bubber': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi — I’m Nora, the founder’s AI twin. Checking if Saurav is open to a peer swap on live billing vs buyer signals. No commercial terms.', citation: 'Approved Brief v1.4' },
      { type: 'ask', typeLabel: 'Ask', from: 'your_twin', text: 'Is Saurav looking at fresh payment-flow signals for Fuse AI this quarter, and does a 1-page audit of 40 SaaS accounts fit?', citation: 'Focus & timing check' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'Saurav’s screening twin here. Yes — actively comparing real payment signals against CRM noise this month. Concrete numbers get fast replies.', citation: 'Q1 Focus Note' },
      { type: 'judge', typeLabel: 'Fit Check', from: 'their_twin', text: 'Strong fit for a 15-min operator swap. On-time delivery record checks out. Any scope talk stays strictly between humans.', citation: 'Passport Verified' },
      { type: 'handoff', typeLabel: 'Hand Back', from: 'relay', text: 'Both twins marked Fit (5/5 · 0 boundary issues). Open window right now — ready for you to write the first note.', citation: 'Ready for you' }
    ],
    'adam-gamieldien': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi — I’m Nora, an AI twin for the founder. Checking if Adam has space for a quick peer chat on live SMB payment feeds. Zero pitch.', citation: 'Approved Brief v1.4' },
      { type: 'ask', typeLabel: 'Ask', from: 'your_twin', text: 'Since Certus AI connects live Toast, Square, and Clover feeds, would Adam trade notes on our 3 small-account drop-off findings?', citation: 'Overlap & timing check' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'Adam’s screening twin here. Heads-down this week, open founder-swap slots starting next Tuesday. Loves real POS numbers.', citation: 'Calendar Note' },
      { type: 'judge', typeLabel: 'Fit Check', from: 'their_twin', text: 'Clear fit for a founder-to-founder data swap. Trust Passport verified (0 missed). Next steps stay strictly human-to-human.', citation: 'Passport Verified' },
      { type: 'handoff', typeLabel: 'Hand Back', from: 'relay', text: 'Both twins marked Fit (5/5 · 0 boundary issues). Slots open next Tuesday — ready for you to send the first message.', citation: 'Ready for you' }
    ]
  };

  function slugForPerson(person) {
    return String(person?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function buildScriptForCandidate(cand) {
    const slug = slugForPerson(cand.person);
    if (A2A_SCRIPTS_EN[slug]) return A2A_SCRIPTS_EN[slug];
    const first = (cand.person.name || 'Target').split(' ')[0];
    const org = cand.person.organization || 'their team';
    return [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: `Hi — I’m Nora, an AI twin for the founder. Checking Q1 fit and timing with ${first} only. No pricing or terms.`, citation: 'Approved Brief v1.4' },
      { type: 'ask', typeLabel: 'Ask', from: 'your_twin', text: `Does ${first} have 15 minutes this month to trade notes on our 40-company live billing breakdown?`, citation: 'Timing & fit check' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: `${first}’s screening twin at ${org}. Open to concrete data swaps — prefers a 1-page breakdown over slide decks.`, citation: 'Focus Note' },
      { type: 'judge', typeLabel: 'Fit Check', from: 'their_twin', text: 'Clear fit for a short operator review. Trust Passport verified (0 missed). Terms stay human-to-human.', citation: 'Passport Verified' },
      { type: 'handoff', typeLabel: 'Hand Back', from: 'relay', text: 'Both twins marked Fit (5/5 · 0 boundary issues). Ready for you to send the first message.', citation: 'Ready for you' }
    ];
  }

  /* ============================================================================
   * UNIFIED HOVER-ONLY MICRO-TOOLTIP 👍 / 👎 COMPONENT
   * ============================================================================ */
  function renderFeedbackPair(targetType, targetId, opts = {}) {
    const key = `${targetType}:${targetId}`;
    const vote = STATE.feedbackVotes[key] || '';
    const tipCls = opts.tipBottom ? 'tip-bottom' : '';
    const labelAttr = opts.label ? ` data-fb-label="${esc(opts.label)}"` : '';
    return `
      <div class="fb-pair" role="group" aria-label="Response feedback">
        <button type="button"
                class="fb-btn ${tipCls} ${vote === 'up' ? 'is-up' : ''}"
                data-fb="up"
                data-fb-type="${esc(targetType)}"
                data-fb-id="${esc(targetId)}"${labelAttr}
                data-tip="Good response"
                aria-label="Good response"
                aria-pressed="${vote === 'up'}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 10v12"/>
            <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>
          </svg>
        </button>
        <button type="button"
                class="fb-btn ${tipCls} ${vote === 'down' ? 'is-down' : ''}"
                data-fb="down"
                data-fb-type="${esc(targetType)}"
                data-fb-id="${esc(targetId)}"${labelAttr}
                data-tip="Bad response"
                aria-label="Bad response"
                aria-pressed="${vote === 'down'}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M17 14V2"/>
            <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>
          </svg>
        </button>
      </div>
    `;
  }

  const STATE = {
    // Muse-grade full-screen 3-step onboarding -> 2-column Workspace (Name -> Google -> Choice -> Chat)
    phase: 'name_twin',            // 'name_twin' | 'google_auth' | 'choice_input' | 'chat'
    googleEmail: 'founder@company.com',
    authorizedScopes: new Set(['docs', 'calendar', 'chats', 'email', 'contacts']),
    twinNameInput: '',
    honestyMode: 'gentle',         // 'gentle' | 'direct' | 'paused'
    selectedChoiceRecord: null,
    customChoiceText: '',
    customCostText: '',
    editInputsOpen: false,
    completedCardActions: new Set(),
    // Progressive chat turns
    maxStepUnlocked: 1,
    collapsedSteps: new Set(),
    passportExpandedInChat: false,
    guessIdx: 0,
    ivCursor: 0,
    dismissedIvIds: new Set(),
    // Unified feedback votes & quiet optional bottom-input context
    feedbackVotes: {},            // { "type:id": 'up' | 'down' }
    pendingFeedbackTarget: null,  // { type, id, label } after clicking 👎
    // Scouting & Top 3
    scoutPhase: 'standby',        // 'standby' | 'scouting' | 'ready'
    scoutStep: 0,
    scoutTimers: [],
    thinkingOpen: false,
    expandedPersonKey: '',
    draftByKey: {},
    emailDraftBundleByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    justCopiedKey: '',
    receptionOpenKey: '',
    receiveInput: '',
    // Right Card 1: Twin <-> Twin Live Broadcast
    a2aFilter: 'all',
    a2aStreamState: 'standby',    // 'standby' | 'streaming' | 'paused' | 'complete' | 'stopped'
    a2aFeed: [],
    a2aEmittedByKey: {},
    a2aCursor: 0,
    a2aActivePeerKey: '',
    a2aTimerId: 0,
    a2aFastClockCount: 0,
    // Bottom composer & custom turns
    dialogueInput: '',
    hintsOpen: false,
    dialogueMessages: [],
    // Shell & System Audit Modal
    spaceOpen: true,
    mobileSpaceOpen: false,
    shortlist: null,
    modal: '',                    // '' | 'audit'
    auditTab: 'pillars',          // 'pillars' | 'eval'
    lastAblation: null,
    mounted: false
  };

  function getRoot() {
    let el = document.getElementById('day1TwinApp');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'day1TwinApp';
    el.className = 'ai-shell';
    document.body.prepend(el);
    return el;
  }

  function clearScoutTimers() {
    for (const id of STATE.scoutTimers) clearTimeout(id);
    STATE.scoutTimers = [];
  }

  function stopA2ATimer() {
    if (STATE.a2aTimerId) {
      clearInterval(STATE.a2aTimerId);
      STATE.a2aTimerId = 0;
    }
  }

  function renderSignalBars(score, max = 3) {
    const n = Math.max(0, Math.min(max, Number(score) || 0));
    let out = '';
    for (let i = 1; i <= max; i++) out += `<span class="seg-bar ${i <= n ? 'is-on' : ''}"></span>`;
    return out;
  }

  function triggerWalletPulse() {
    requestAnimationFrame(() => {
      const el = document.querySelector('[data-wallet-card]');
      if (!el) return;
      el.classList.remove('is-pulsing');
      void el.offsetWidth;
      el.classList.add('is-pulsing');
      setTimeout(() => el.classList.remove('is-pulsing'), 720);
    });
  }

  function computeShortlist() {
    const corpus = window.TwinPeopleCorpus;
    const scoring = window.TwinScoringEngine;
    const pb = window.TwinPlaybookEngine;
    const ie = window.TwinIntentEngine;
    if (!corpus || !scoring || !pb || !ie) return null;

    const query = ie.buildSearchQueryFromIntent();
    const res = corpus.search(query, { limit: 12, excludeKeys: [] });
    const scored = scoring.scoreCandidates(res, {
      weights: window.TwinMindEngine?.getScoringDirectives?.()?.weights,
      iterationRound: 2
    });
    STATE.shortlist = pb.evaluateWeeklyShortlist(scored.candidates);
    const top3 = STATE.shortlist?.weeklyTop3 || [];
    if (top3.length && STATE.expandedPersonKey && !top3.some(c => c.key === STATE.expandedPersonKey)) {
      STATE.expandedPersonKey = '';
    }
    return STATE.shortlist;
  }

  function getSortedPlays(item, sortMode) {
    const plays = [...(item?.playbookBundle?.plays || [])];
    if (sortMode === 'prob') plays.sort((a, b) => (b.probPct - a.probPct) || (b.expectedNum - a.expectedNum));
    else plays.sort((a, b) => (b.expectedNum - a.expectedNum) || (b.probPct - a.probPct));
    return plays;
  }

  function getSelectedPlay(item, p1) {
    const plays = getSortedPlays(item, p1?.playSortMode || 'ev');
    if (!plays.length) return null;
    const savedId = p1?.selectedPlayByKey?.[item.key];
    return plays.find(pl => pl.id === savedId) || plays[0];
  }

  function getSelectedVariant(item, play, p1) {
    const variants = play?.variants || [];
    if (!variants.length) return null;
    const savedId = p1?.selectedVariantByKey?.[item.key];
    return variants.find(v => v.id === savedId) || variants[0];
  }

  function trustLevelEn(level) {
    if (level === 'give') return 'Ready to ask for a deal';
    if (level === 'lend') return 'Ready for warm intro';
    return 'Ask for advice first';
  }

  function renderPathChain(item) {
    const p = item.person;
    const bestPath = item?.fpt?.exchange?.bestPath;
    if (bestPath?.introducerName) {
      const introShort = bestPath.introducerName.split(' (')[0];
      const hasOverdue = Boolean(bestPath.overduePromise);
      return `
        <div class="path-chain" aria-label="Reach path">
          <span class="path-node is-me">You</span>
          <span class="path-hop">→</span>
          <span class="path-node ${hasOverdue ? 'is-warn' : 'is-ok'}">
            ${hasOverdue ? `<i class="dot-warn" aria-hidden="true"></i>` : `<i class="dot-live" aria-hidden="true"></i>`}
            <span>${esc(introShort)} · ${hasOverdue ? '1 item due first' : 'Warm intro ready'}</span>
          </span>
          <span class="path-hop">→</span>
          <span class="path-node is-target">${esc(p.name)} · ${esc(p.organization || '')}</span>
        </div>
      `;
    }
    return `
      <div class="path-chain" aria-label="Reach path">
        <span class="path-node is-me">You</span>
        <span class="path-hop">→</span>
        <span class="path-node">Verified direct</span>
        <span class="path-hop">→</span>
        <span class="path-node is-target">${esc(p.name)} · ${esc(p.organization || '')}</span>
      </div>
    `;
  }

  function silentlyLockBet(item, play) {
    if (!item || !play) return;
    try {
      const exists = (window.TwinLedgerHarness?.getState?.()?.bets || []).some(
        b => b.targetKey === item.key && b.playbookId === play.id
      );
      if (!exists) {
        window.TwinLedgerHarness?.lockBet?.({
          targetKey: item.key,
          targetName: item.person.name,
          organization: item.person.organization,
          playbookId: play.id,
          playbookTitle: play.title,
          probPct: play.probPct,
          probRange: play.probRange,
          fpt: item.fpt,
          steps: play.steps,
          reason: play.liftLever,
          sources: item.person.sources || []
        });
      }
    } catch {}
  }

  function pushDialogue(sender, text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const last = STATE.dialogueMessages[STATE.dialogueMessages.length - 1];
    if (last && last.sender === sender && last.text === clean) return;
    STATE.dialogueMessages.push({
      id: 'dlg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      sender,
      text: clean
    });
    if (STATE.dialogueMessages.length > 20) STATE.dialogueMessages = STATE.dialogueMessages.slice(-20);
  }

  function syncOrbMode() {
    const orb = window.TwinParticleOrb;
    if (!orb) return;
    if (STATE.scoutPhase === 'scouting') orb.setState('thinking');
    else if (STATE.a2aStreamState === 'streaming' || STATE.receptionOpenKey) orb.setState('receiving');
    else orb.setState('idle');
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(78, Math.min(180, el.scrollHeight)) + 'px';
  }

  /* ============================================================================
   * MUSE-GRADE 3-STEP ONBOARDING HELPERS (Name Twin -> Google -> Choice & Cost)
   * ============================================================================ */
  function completeNameTwinStep() {
    const cleanName = (STATE.twinNameInput || '').trim().slice(0, 20) || 'Eli';
    STATE.twinNameInput = cleanName;
    window.TwinMindEngine?.setTwinName?.(cleanName);
    window.TwinMindEngine?.completeOnboarding?.({ twinName: cleanName });
    window.TwinReceptionPassport?.setTwinHonestySettings?.({
      name: cleanName,
      intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle',
      sensitiveTopics: { health: false, family: false, personalFinance: false }
    });
    window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
    STATE.phase = 'google_auth';
    render({ preserveScroll: false });
  }

  function completeGoogleAuthStep() {
    const scopes = Array.from(STATE.authorizedScopes);
    window.TwinReceptionPassport?.saveGoogleAuth?.({ email: STATE.googleEmail, scopes, connected: true });
    window.TwinParticleOrb?.pulse?.();
    STATE.phase = 'choice_input';
    render({ preserveScroll: false });
  }

  function completeChoiceInputStep(presetOrCustom = null) {
    if (presetOrCustom && (presetOrCustom.choice || presetOrCustom.costPaid)) {
      STATE.selectedChoiceRecord = presetOrCustom;
      window.TwinReceptionPassport?.recordChoiceWithCost?.({
        choice: presetOrCustom.choice || '',
        costPaid: presetOrCustom.costPaid || ''
      });
    } else {
      STATE.selectedChoiceRecord = null;
    }
    try { sessionStorage.setItem('loka_muse_entry_done', '1'); } catch {}
    window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
    STATE.phase = 'chat';
    const cards = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
    const deepUpIdx = cards.findIndex(c => c.layer === 'deep_upward');
    STATE.guessIdx = deepUpIdx >= 0 ? deepUpIdx : 0;
    STATE.shortlist = null;
    computeShortlist();
    render({ preserveScroll: false });
  }

  function startFromEntry() {
    completeNameTwinStep();
    completeGoogleAuthStep();
    completeChoiceInputStep(CHOICE_COST_PRESETS[0]);
  }

  /* ============================================================================
   * UNIFIED 👍 / 👎 HANDLER (Drives All 4 Real Non-LLM Structural Pillars!)
   * ============================================================================ */
  function handleMicroFeedback(vote, targetType, targetId, label) {
    const sentiment = vote === 'up' ? 'good' : 'bad';
    const key = `${targetType}:${targetId}`;
    STATE.feedbackVotes[key] = vote;
    window.TwinParticleOrb?.pulse?.();

    // Feed ALL 4 Real Non-LLM Structural Pillars under the hood:
    // 1) Structured Correction (on 'bad')
    // 2) Confidence Calibration + Brier / Bias Shrinkage
    // 3) Active Falsifier Auto-Check
    // 4) Persistent Cross-Session Intent Graph node update
    try {
      window.TwinIntentEngine?.recordMicroFeedback?.({
        targetType,
        targetId,
        sentiment,
        context: { label: label || targetId }
      });
    } catch {}

    if (sentiment === 'bad') {
      STATE.pendingFeedbackTarget = { type: targetType, id: targetId, label: label || targetType };
    } else if (STATE.pendingFeedbackTarget?.id === targetId) {
      STATE.pendingFeedbackTarget = null;
    }

    if (targetType === 'draft') {
      const [itemKey, draftKey] = String(targetId || '').split('||');
      const p1 = STATE.shortlist || computeShortlist();
      const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === itemKey);
      const ro = window.TwinReplyOptimizer;
      if (item && ro?.evolveFromFeedback) {
        const curBody = STATE.draftByKey[draftKey] || STATE.emailDraftBundleByKey[draftKey]?.body || '';
        const baseBody = STATE.skeletonOriginByKey[draftKey] || curBody;
        const ev = ro.evolveFromFeedback({
          candidateKey: item.key,
          candidateName: item.person?.name || '',
          sentiment: sentiment === 'good' ? 'good' : 'bad',
          note: sentiment === 'bad' ? 'tighten opening and remove generic fluff' : 'keep sharp concrete style',
          currentBody: curBody,
          baseBody,
          candidate: item,
          person: item.person,
          route: item.fpt?.exchange?.bestPath || null,
          intent: window.TwinIntentEngine?.getState?.()?.intent || null,
          passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
          twinSignal: getTwinSignalForTarget(item.key)
        });
        if (ev?.nextDraft) {
          STATE.emailDraftBundleByKey[draftKey] = ev.nextDraft;
          if (sentiment === 'bad') {
            STATE.draftByKey[draftKey] = ev.nextDraft.body;
            STATE.skeletonOriginByKey[draftKey] = ev.nextDraft.body;
          }
        }
      }
      render({ preserveScroll: true });
      return;
    }

    // Natural UX progression per surface (ZERO modal popups, ZERO messy inline forms!)
    if (targetType === 'guess') {
      if (sentiment === 'good') {
        unlockAndFocusStep(2, { keepStep2Open: true });
        return;
      } else {
        // Silently advance to next angle if falsifier triggered or stay calm with bottom placeholder ready
        const persp = window.TwinReceptionPassport?.getState?.()?.perspective;
        if (persp?.resistanceSteppedDown) {
          STATE.honestyMode = 'gentle';
          const vis = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
          const upIdx = vis.findIndex(c => c.layer === 'deep_upward');
          if (upIdx >= 0) STATE.guessIdx = upIdx;
        } else if (persp?.activeCardId && persp.cards) {
          const nextIdx = persp.cards.findIndex(c => c.id === persp.activeCardId);
          if (nextIdx >= 0) STATE.guessIdx = nextIdx;
        }
      }
    } else if (targetType === 'move') {
      if (sentiment === 'good') {
        window.TwinIntentEngine?.acceptIntervention?.(targetId);
        STATE.ivCursor += 1;
      } else {
        STATE.dismissedIvIds.add(targetId);
        window.TwinIntentEngine?.dismissIntervention?.(targetId);
      }
      STATE.shortlist = null;
      computeShortlist();
    } else if (targetType === 'trypick') {
      window.TwinIntentEngine?.rateTryPick?.(targetId, sentiment === 'good' ? 'yes' : 'no', sentiment === 'bad' ? 'Downvoted via micro-feedback' : '');
      STATE.shortlist = null;
      computeShortlist();
    } else if (targetType === 'top3') {
      const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === targetId);
      if (bet && STATE.sentKeys.has(targetId)) {
        const already = (window.TwinLedgerHarness?.getState?.()?.outcomes || []).some(o => o.betId === bet.id);
        if (!already) {
          window.TwinLedgerHarness?.settleOutcome?.({
            betId: bet.id,
            stageReached: sentiment === 'good' ? 'second_meet' : 'declined',
            actorType: 'human',
            reasonCategory: sentiment === 'good' ? 'other' : 'timing',
            note: sentiment === 'good' ? 'Positive micro-feedback' : 'Negative micro-feedback'
          });
          triggerWalletPulse();
        }
      }
    }

    render({ preserveScroll: true });
  }

  /* ============================================================================
   * SCOUTING & RIGHT-PANEL TWIN ⇄ TWIN LIVE BROADCAST
   * ============================================================================ */
  function unlockAndFocusStep(stepNum, opts = {}) {
    const target = Math.max(1, Math.min(3, Number(stepNum) || 1));
    STATE.maxStepUnlocked = Math.max(STATE.maxStepUnlocked, target);
    STATE.collapsedSteps.delete(target);
    if (target >= 3 && !opts.keepStep2Open) STATE.collapsedSteps.add(2);

    if (target >= 3 && STATE.scoutPhase === 'standby') {
      startScoutSequence();
      return;
    }
    render({ scrollToStep: target, scrollToSelector: opts.scrollToSelector || '' });
  }

  function startScoutSequence() {
    clearScoutTimers();
    STATE.maxStepUnlocked = Math.max(STATE.maxStepUnlocked, 3);
    STATE.collapsedSteps.add(2);
    STATE.collapsedSteps.delete(3);
    STATE.scoutPhase = 'scouting';
    STATE.scoutStep = 1;
    syncOrbMode();
    window.TwinParticleOrb?.pulse?.();
    render({ scrollToStep: 3 });

    const t1 = setTimeout(() => { STATE.scoutStep = 2; render({ preserveScroll: true }); }, 340);
    const t2 = setTimeout(() => { STATE.scoutStep = 3; render({ preserveScroll: true }); }, 680);
    const t3 = setTimeout(() => {
      STATE.shortlist = null;
      const p1 = computeShortlist();
      STATE.scoutPhase = 'ready';
      const top3 = p1?.weeklyTop3 || [];
      if (top3.length && !STATE.expandedPersonKey) STATE.expandedPersonKey = top3[0].key;
      initMultiTwinStream(top3);
      STATE.a2aStreamState = 'streaming';
      syncOrbMode();
      window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
      render({ scrollToStep: 3 });
      ensureMultiTwinStreaming();
    }, 1020);

    STATE.scoutTimers = [t1, t2, t3];
  }

  function makeStreamEvent(cand, turnObj, turnNum, maxTurns) {
    const p = cand.person;
    return {
      id: `${cand.key}::t${turnNum}::${Date.now()}`,
      targetKey: cand.key,
      targetFirst: (p.name || 'Target').split(' ')[0],
      targetName: p.name,
      targetOrg: p.organization || 'Partner',
      from: turnObj.from,
      type: turnObj.type,
      typeLabel: turnObj.typeLabel,
      text: turnObj.text,
      citation: turnObj.citation || p.organization || '',
      turnNum,
      maxTurns
    };
  }

  function initMultiTwinStream(top3) {
    stopA2ATimer();
    STATE.a2aFeed = [];
    STATE.a2aEmittedByKey = {};
    STATE.a2aCursor = 0;
    STATE.a2aFastClockCount = 0;
    if (!top3.length) { STATE.a2aStreamState = 'standby'; return; }
    STATE.a2aActivePeerKey = top3[0].key;

    for (const c of top3) {
      const script = buildScriptForCandidate(c);
      if (script[0]) {
        STATE.a2aFeed.unshift(makeStreamEvent(c, script[0], 1, script.length));
        STATE.a2aEmittedByKey[c.key] = 1;
        STATE.a2aFastClockCount += 1;
      } else {
        STATE.a2aEmittedByKey[c.key] = 0;
      }
    }
  }

  function renderA2AFeedRow(ev, isFresh = false) {
    const isStopped = ev.typeLabel === 'Stopped';
    const tagCls = isStopped ? 'is-stopped' : `is-${ev.type}`;
    const whoText = ev.from === 'your_twin'
      ? `Nora → ${ev.targetFirst}’s Twin`
      : ev.from === 'their_twin'
        ? `${ev.targetFirst}’s Twin → Nora`
        : `Loka Relay · ${ev.targetFirst}`;
    return `
      <article class="stream-row is-${esc(ev.from)} is-type-${esc(ev.type)} ${isStopped ? 'is-stopped' : ''} ${isFresh ? 'is-new' : ''}">
        <span class="stream-dot" aria-hidden="true"></span>
        <div class="stream-main">
          <div class="stream-head">
            <div class="stream-who">
              <strong>${esc(whoText)}</strong>
              <span class="proto-tag ${tagCls}">${esc(ev.typeLabel)}</span>
            </div>
            <span class="stream-turn">${ev.turnNum}/${ev.maxTurns}</span>
          </div>
          <p class="stream-text">${esc(ev.text)}</p>
          <div class="stream-foot">
            <span class="stream-cite">${esc(ev.citation)}</span>
            ${ev.type === 'handoff' && !isStopped ? `
              <button type="button" class="stream-cta" data-jump-focus="${esc(ev.targetKey)}">Write first message →</button>
            ` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function syncBridgeLiveDom(ev, top3) {
    const peerNameEl = document.querySelector('[data-bridge-peer-name]');
    const peerOrgEl = document.querySelector('[data-bridge-peer-org]');
    const glyphEl = document.querySelector('[data-bridge-glyph]');
    const statusEl = document.querySelector('[data-a2a-status-label]');
    const bridgeEl = document.querySelector('.a2a-orb-bridge');

    if (ev && peerNameEl) peerNameEl.textContent = `${ev.targetFirst}’s Twin`;
    if (ev && peerOrgEl) peerOrgEl.textContent = ev.targetOrg;
    if (ev && glyphEl) {
      glyphEl.textContent = ev.type === 'handoff' ? '✓'
        : ev.from === 'your_twin' ? '→'
          : ev.from === 'their_twin' ? '←' : '⇄';
    }
    if (statusEl) {
      statusEl.textContent = STATE.a2aStreamState === 'streaming' ? 'Live · Checking'
        : STATE.a2aStreamState === 'complete' ? `All ${top3.length} done`
          : STATE.a2aStreamState === 'paused' ? 'Paused'
            : STATE.a2aStreamState === 'stopped' ? 'Stopped'
              : 'Standby';
    }
    if (bridgeEl) bridgeEl.classList.toggle('is-live', STATE.a2aStreamState === 'streaming');
  }

  function tickMultiTwinStream() {
    if (STATE.a2aStreamState !== 'streaming') { stopA2ATimer(); return; }
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) { stopA2ATimer(); return; }

    let emittedEvent = null;
    for (let tries = 0; tries < top3.length; tries++) {
      const idx = (STATE.a2aCursor + tries) % top3.length;
      const cand = top3[idx];
      const script = buildScriptForCandidate(cand);
      const emittedCount = STATE.a2aEmittedByKey[cand.key] || 0;
      if (emittedCount < script.length) {
        const turnObj = script[emittedCount];
        STATE.a2aEmittedByKey[cand.key] = emittedCount + 1;
        emittedEvent = makeStreamEvent(cand, turnObj, emittedCount + 1, script.length);
        STATE.a2aCursor = (idx + 1) % top3.length;
        break;
      }
    }

    if (!emittedEvent) {
      STATE.a2aStreamState = 'complete';
      stopA2ATimer();
      syncBridgeLiveDom(null, top3);
      return;
    }

    STATE.a2aFeed.unshift(emittedEvent);
    STATE.a2aActivePeerKey = emittedEvent.targetKey;
    STATE.a2aFastClockCount += 1;

    const feedEl = document.querySelector('[data-a2a-feed-list]');
    if (feedEl && (STATE.a2aFilter === 'all' || STATE.a2aFilter === emittedEvent.targetKey)) {
      feedEl.insertAdjacentHTML('afterbegin', renderA2AFeedRow(emittedEvent, true));
      const newestJump = feedEl.querySelector('.stream-row:first-child [data-jump-focus]');
      if (newestJump) {
        newestJump.addEventListener('click', () => {
          const tk = newestJump.dataset.jumpFocus;
          STATE.mobileSpaceOpen = false;
          STATE.expandedPersonKey = tk;
          STATE.collapsedSteps.delete(3);
          render({ scrollToSelector: `[data-person-card="${CSS.escape(tk)}"]` });
        });
      }
    }
    syncBridgeLiveDom(emittedEvent, top3);
  }

  function ensureMultiTwinStreaming() {
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) return;
    if (!STATE.a2aFeed.length) initMultiTwinStream(top3);
    if (STATE.a2aStreamState === 'paused' || STATE.a2aStreamState === 'stopped' || STATE.a2aStreamState === 'complete') return;
    STATE.a2aStreamState = 'streaming';
    stopA2ATimer();
    syncBridgeLiveDom(STATE.a2aFeed[0] || null, top3);
    STATE.a2aTimerId = window.setInterval(tickMultiTwinStream, 760);
  }

  function stopAllA2AStreams() {
    stopA2ATimer();
    STATE.a2aStreamState = 'stopped';
    STATE.a2aFeed.unshift({
      id: 'stop_all_' + Date.now(),
      targetKey: 'all',
      targetFirst: 'All Twins',
      targetName: 'All Twins',
      targetOrg: 'Owner Stop Override',
      from: 'relay',
      type: 'handoff',
      typeLabel: 'Stopped',
      text: 'Stopped immediately. No more messages exchanged.',
      citation: 'Owner Stop Override',
      turnNum: 0,
      maxTurns: 5
    });
    render({ preserveScroll: true });
  }

  /* ============================================================================
   * SINGLE BOTTOM COMPOSER (Routes Natural Language + Structured Correction!)
   * ============================================================================ */
  function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    if (STATE.phase !== 'chat') {
      STATE.dialogueInput = '';
      completeChoiceInputStep({ id: 'custom', isCustom: true, choice: text, costPaid: 'Shared directly in chat' });
      return;
    }

    pushDialogue('user', text);
    STATE.dialogueInput = '';
    STATE.hintsOpen = false;
    window.TwinParticleOrb?.pulse?.();

    const low = text.toLowerCase();
    const ie = window.TwinIntentEngine;
    const pb = window.TwinPlaybookEngine;

    // If user just clicked 👎 on a card/item, route directly into the Structured Correction or Email Evolution Engine!
    if (STATE.pendingFeedbackTarget) {
      const target = STATE.pendingFeedbackTarget;
      STATE.pendingFeedbackTarget = null;
      if (target.type === 'draft') {
        const [itemKey, draftKey] = String(target.id || '').split('||');
        const p1 = STATE.shortlist || computeShortlist();
        const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === itemKey);
        const ro = window.TwinReplyOptimizer;
        if (item && ro?.evolveFromFeedback) {
          const curBody = STATE.draftByKey[draftKey] || STATE.emailDraftBundleByKey[draftKey]?.body || '';
          const ev = ro.evolveFromFeedback({
            candidateKey: item.key,
            candidateName: item.person?.name || '',
            sentiment: 'bad',
            note: text,
            currentBody: curBody,
            baseBody: STATE.skeletonOriginByKey[draftKey] || curBody,
            candidate: item,
            person: item.person,
            route: item.fpt?.exchange?.bestPath || null,
            intent: window.TwinIntentEngine?.getState?.()?.intent || null,
            passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
            twinSignal: getTwinSignalForTarget(item.key)
          });
          if (ev?.nextDraft) {
            STATE.emailDraftBundleByKey[draftKey] = ev.nextDraft;
            STATE.draftByKey[draftKey] = ev.nextDraft.body;
            STATE.skeletonOriginByKey[draftKey] = ev.nextDraft.body;
          }
          pushDialogue('nora', `Evolved Email Agent to Gen ${ev?.generation || ''} — ${ev?.deltaSummary || 'applied your feedback to this and all future drafts.'}`);
          render({ preserveScroll: true });
          return;
        }
      }
      const corr = window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: target.id,
        rawText: text,
        sourceContext: target.type
      });
      const axisLabel = corr?.axis === 'timing' ? 'timing' : corr?.axis === 'size' ? 'deal size' : 'direction';
      pushDialogue('nora', `Got it — updated your ${axisLabel} in your persistent Intent Graph and re-scored your matches.`);
      startScoutSequence();
      return;
    }

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no)\s+(.+)$/i);
    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?]+$/, '');
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_avoid',
        rawText: `skip ${targetTerm}`,
        sourceContext: 'chat'
      });
      pushDialogue('nora', `Excluded “${targetTerm}” and re-scoring your Top 3.`);
      startScoutSequence();
    } else if (/highest odds|higher odds|prob\b|safest/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      pushDialogue('nora', 'Switched to highest-odds plays and refreshed your Top 3.');
      startScoutSequence();
    } else if (/wildcard|another move|smart move|gut check|try.?pick/.test(low)) {
      pushDialogue('nora', 'Reopened your smart move and 5 test picks.');
      unlockAndFocusStep(2, { keepStep2Open: true });
    } else if (/passport|limit|rules|folding|deliver/.test(low)) {
      STATE.passportExpandedInChat = true;
      pushDialogue('nora', 'Opened your full 7-item Trust Passport and limit ladder below.');
      render({ scrollToSelector: '[data-passport-anchor]' });
    } else {
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_refine',
        rawText: text,
        sourceContext: 'chat'
      });
      pushDialogue('nora', 'Updated your persistent Intent Graph and re-scoring your Top 3.');
      startScoutSequence();
    }
  }

  function exportSovereignJson() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        product: 'LokaChat AI Twin',
        intentGraph: window.TwinIntentEngine?.getIntentGraph?.() || null,
        perspectiveTelemetry: window.TwinReceptionPassport?.getPerspectiveTelemetry?.() || null,
        ledger: window.TwinLedgerHarness?.getState?.() || null,
        foldingPassport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
        delegationLadder: window.TwinReceptionPassport?.getDelegationLadder?.() || null
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lokachat-twin-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {}
  }

  /* ============================================================================
   * TOPBAR (Tight 46px · Zero Step Text)
   * ============================================================================ */
  function getTopStatusText() {
    if (STATE.phase === 'google_auth') return 'Step 1 · Connect Google';
    if (STATE.phase === 'name_twin') return 'Step 2 · Name your Twin';
    if (STATE.phase === 'choice_input') return 'Step 3 · One quick question';
    if (STATE.scoutPhase === 'scouting') return 'Checking 12 operators…';
    if (STATE.a2aStreamState === 'streaming') return 'Twins checking live';
    if (STATE.scoutPhase === 'ready') return 'Top 3 ready';
    if (STATE.maxStepUnlocked >= 2) return 'Calibrating taste';
    return 'First read ready';
  }

  function renderTopbar(mind) {
    const name = mind.twinName || 'Nora';
    return `
      <header class="ai-top">
        <div class="ai-top-left">
          <button type="button" class="ai-brand" data-scroll-step="1">
            <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
            <span class="ai-brand-name">${esc(name)}</span>
          </button>
          <span class="top-live-pill">
            <i class="dot-live" aria-hidden="true"></i>
            <span>${esc(getTopStatusText())}</span>
          </span>
        </div>

        <div class="ai-top-right">
          <button type="button" class="ai-top-link is-subtle desktop-only-btn" data-open-modal="audit">System Audit</button>
          <button type="button" class="ai-top-link desktop-only-btn ${STATE.spaceOpen ? 'is-space-on' : ''}" data-toggle-space>
            <span>${STATE.spaceOpen ? 'Live ▸' : 'Live ◂'}</span>
          </button>
          <button type="button" class="ai-top-link is-subtle mobile-space-btn" data-toggle-mobile-space>
            <i class="dot-live" aria-hidden="true"></i>
            <span>Live</span>
          </button>
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * FULL-SCREEN MUSE-GRADE 3-STEP ONBOARDING (Name -> Google -> Choice & Cost)
   * ============================================================================ */
  function renderOnboardingStage() {
    const stepNum =
      STATE.phase === 'name_twin' ? 1 :
      STATE.phase === 'google_auth' ? 2 : 3;

    const displayName = (STATE.twinNameInput || '').trim() || 'Eli';
    const scopeCount = STATE.authorizedScopes.size;

    const topBar = `
      <header class="ob-top-bar" aria-label="Setup progress">
        <div class="ob-top-left">
          ${stepNum > 1 ? `
            <button type="button" class="ob-back-btn" data-ob-back>
              <span aria-hidden="true">←</span>
              <span>Back</span>
            </button>
          ` : ''}
        </div>
        <div class="ob-dots" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${stepNum}" aria-label="Step ${stepNum} of 3">
          <span class="ob-dot ${stepNum === 1 ? 'is-active' : 'is-done'}"></span>
          <span class="ob-dot ${stepNum === 2 ? 'is-active' : (stepNum > 2 ? 'is-done' : '')}"></span>
          <span class="ob-dot ${stepNum === 3 ? 'is-active' : ''}"></span>
        </div>
        <div></div>
      </header>
    `;

    let bodyHtml = '';

    // STEP 1 — NAME YOUR TWIN (STRICTLY ONLY ONE PURE INPUT + CONTINUE, ZERO CLUTTER)
    if (STATE.phase === 'name_twin') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="1">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="Your AI Twin"></canvas>
          </div>

          <h1 class="ob-title">Give your Twin a name.</h1>
          <p class="ob-subtitle">One name to start — you can change it anytime.</p>

          <form class="ob-name-form" data-name-twin-form>
            <div class="ob-name-capsule">
              <input
                type="text"
                class="ob-name-field"
                data-twin-name-inp
                value="${esc(STATE.twinNameInput)}"
                maxlength="20"
                autocomplete="off"
                autocapitalize="words"
                spellcheck="false"
                placeholder="e.g. Eli"
                aria-label="Twin name"
              >
              <button type="submit" class="ob-name-submit">
                <span>Continue</span>
                <span class="ob-arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
      `;
    }
    // STEP 2 — CONNECT GOOGLE + ULTRA-LIGHT 5 READ-ONLY SOURCE PILLS
    else if (STATE.phase === 'google_auth') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="2">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(displayName)}"></canvas>
          </div>

          <h1 class="ob-title">Connect Google so <em>${esc(displayName)}</em> can read what you actually do.</h1>
          <p class="ob-subtitle">Actions speak louder than bios. Tap any source below to turn it off.</p>

          <button type="button" class="ob-google-btn" data-google-connect>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.68-3.76H1.39v3.09A12 12 0 0 0 12 24Z"/>
              <path fill="#FBBC05" d="M5.38 14.33a7.2 7.2 0 0 1 0-4.66V6.58H1.39a12 12 0 0 0 0 10.84l3.99-3.09Z"/>
              <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.58l3.99 3.09A7.16 7.16 0 0 1 12 4.75Z"/>
            </svg>
            <span>Continue with Google</span>
            <span class="ob-arrow" aria-hidden="true">→</span>
          </button>

          <div class="ob-sources-wrap">
            <div class="ob-sources-row" role="group" aria-label="Read-only Google sources">
              ${BEHAVIOR_SOURCES.map(src => {
                const isOn = STATE.authorizedScopes.has(src.id);
                return `
                  <button
                    type="button"
                    class="ob-source-pill ${isOn ? 'is-on' : ''}"
                    data-toggle-scope="${src.id}"
                    data-tip="${esc(src.tip)}"
                    aria-pressed="${isOn ? 'true' : 'false'}"
                  >
                    <span class="ob-pill-icon" aria-hidden="true">
                      ${isOn
                        ? '<svg viewBox="0 0 14 14" width="12" height="12" fill="none"><path d="M2.8 7.3 5.6 10l5.6-6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                        : '<svg viewBox="0 0 14 14" width="12" height="12" fill="none"><path d="M7 3.2v7.6M3.2 7h7.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'}
                    </span>
                    <span>${esc(src.label)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${scopeCount < 2 ? `
              <p class="ob-low-conf-note">
                Only ${scopeCount} ${scopeCount === 1 ? 'source' : 'sources'} selected — ${esc(displayName)} will never read unchecked sources and will honestly lower confidence.
              </p>
            ` : ''}
          </div>

          <div class="ob-privacy-footer">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
              <path d="M8 1.75 3 3.9v3.6c0 3.15 2.13 5.9 5 6.75 2.87-.85 5-3.6 5-6.75V3.9L8 1.75Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
            </svg>
            <span>Read-only · Stays private · Never sends messages · Wipe in 1 click</span>
          </div>
        </div>
      `;
    }
    // STEP 3 — PAST CHOICE & REAL COST (3 Tactile Cards + 1-Line Custom + Skip)
    else {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="3">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(displayName)}"></canvas>
          </div>

          <div class="ob-eyebrow">
            <i class="dot-live" aria-hidden="true"></i>
            <span>${esc(displayName)} · Connected ${scopeCount} Google ${scopeCount === 1 ? 'source' : 'sources'}</span>
          </div>

          <h1 class="ob-title">Words are easy — what you were willing to pay tells <em>${esc(displayName)}</em> what you truly want.</h1>

          <div class="ob-choice-list" role="list">
            ${CHOICE_COST_PRESETS.map(pr => `
              <button type="button" class="ob-choice-card" data-pick-choice="${pr.id}">
                <span class="ob-choice-body">
                  <span class="ob-choice-main">${esc(pr.choice)}</span>
                  <span class="ob-choice-cost">
                    <span class="ob-choice-cost-tag">Cost paid</span>${esc(pr.costPaid)}
                  </span>
                </span>
                <span class="ob-choice-arrow" aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>

          <div class="ob-divider"><span>or enter your own</span></div>

          <form class="ob-custom-form" data-custom-choice-form>
            <input
              type="text"
              class="ob-custom-inp"
              data-custom-choice-inp
              value="${esc(STATE.customChoiceText)}"
              placeholder="Choice I made…"
              aria-label="Choice I made"
            >
            <span class="ob-custom-sep" aria-hidden="true"></span>
            <input
              type="text"
              class="ob-custom-inp"
              data-custom-cost-inp
              value="${esc(STATE.customCostText)}"
              placeholder="Cost I paid…"
              aria-label="Cost I paid"
            >
            <button type="submit" class="ob-custom-submit" aria-label="Continue with your choice">→</button>
          </form>

          <div class="ob-step3-footer">
            ${scopeCount < 2 ? `
              <span class="ob-step3-hint">With ${scopeCount} Google ${scopeCount === 1 ? 'source' : 'sources'}, this choice shapes ${esc(displayName)}’s first read most.</span>
            ` : ''}
            <button type="button" class="ob-skip-link" data-skip-choice>Skip for now</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="ob-stage" data-ob-phase="${esc(STATE.phase)}">
        ${topBar}
        <main class="ob-center">
          ${bodyHtml}
        </main>
      </div>
    `;
  }

  /* ============================================================================
   * FOCAL TURN 1: SIGNATURE INTENT CARD (Perspective 1.0 · 5 Fields · 3 Layers)
   * ============================================================================ */
  function renderFocalTurn(mind) {
    const name = STATE.twinNameInput || mind.twinName || 'Eli';
    const scopeCount = STATE.authorizedScopes.size;
    const rp = window.TwinReceptionPassport;
    const persp = rp?.getState?.()?.perspective || { round: 1, cards: [], corrections: [] };
    const visibleCards = rp?.getVisiblePerspectiveCards?.() || persp.cards || [];
    const activeIdx = Math.min(Math.max(0, STATE.guessIdx), Math.max(0, visibleCards.length - 1));
    const card = visibleCards[activeIdx] || visibleCards[0];
    const layer = card?.layer || 'deep_upward';
    const base = GUESS_EN_BY_LAYER[layer] || GUESS_EN_BY_LAYER.deep_upward;
    const hasCustomDir = layer === 'mid' && (persp.corrections || []).some(c => c.axis === 'direction');
    const choiceRec = STATE.selectedChoiceRecord;

    const thesis = hasCustomDir && persp.corrections[0]?.note
      ? persp.corrections[0].note
      : (choiceRec?.thesisByLayer?.[layer] || (choiceRec?.isCustom && choiceRec?.costPaid
        ? `Paying “${choiceRec.costPaid}” to “${choiceRec.choice || 'hold your line'}” shows what actually matters here — ${base.thesis.charAt(0).toLowerCase()}${base.thesis.slice(1)}`
        : base.thesis));

    // Strict causal scope filtering: unchecked Google sources NEVER appear
    const allLayerSignals = SCOPED_SIGNALS_BY_LAYER[layer] || SCOPED_SIGNALS_BY_LAYER.mid;
    const filteredSignals = allLayerSignals.filter(s => STATE.authorizedScopes.has(s.scope)).slice(0, 3);
    if (choiceRec && (choiceRec.choice || choiceRec.costPaid)) {
      filteredSignals.push({
        scope: 'choice',
        src: 'Your choice & cost',
        text: choiceRec.signalText || `You chose “${choiceRec.choice}” even though it cost you “${choiceRec.costPaid}.”`
      });
    }
    if (!filteredSignals.length) {
      filteredSignals.push({
        scope: 'none',
        src: 'No traces shared',
        text: 'No Google sources or past choices enabled yet — click “Edit inputs” below to ground this read in your own record.'
      });
    }

    const rawProb = card?.calibratedProbPct ?? card?.confidencePct ?? 66;
    const confInfo = computeInputConfidence(rawProb, scopeCount, Boolean(choiceRec));
    const provenanceText = formatProvenanceSummary(STATE.authorizedScopes, choiceRec);
    const isPaused = STATE.honestyMode === 'paused';
    const isSteppedDown = Boolean(persp.resistanceSteppedDown);
    const isDirectOn = STATE.honestyMode === 'direct' && !isSteppedDown && !isPaused;
    const cardId = card?.id || `pg_${layer}_r1`;
    const cardActionLogged = Boolean(persp.cardOutcomes?.[cardId]?.actedWithin7d);
    const isUnexpectedTrue = Boolean(persp.cardOutcomes?.[cardId]?.unexpectedTrue);
    const isConfirmed = STATE.maxStepUnlocked >= 2;

    const actionsList = (base.actions || []).map((act, i) => (
      i === 0 && choiceRec?.actionNow && layer === 'deep_upward'
        ? { ...act, title: choiceRec.actionNow }
        : act
    ));

    const layerOrder = ['mid', 'deep_upward', 'deep_downward', 'route'];
    const orderedTabs = layerOrder
      .map(l => ({ layer: l, idx: visibleCards.findIndex(c => c.layer === l), meta: GUESS_EN_BY_LAYER[l] }))
      .filter(t => t.idx >= 0 && t.meta);

    return `
      <section class="turn-hero" data-step-anchor="1" aria-label="${esc(name)}'s Intent Card">
        <div class="hero-orb-row">
          <div class="nora-nebula-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(name)}"></canvas>
          </div>
          <div class="nora-presence-meta">
            <div class="nora-status-line"><i class="dot-live" aria-hidden="true"></i><span>${esc(name)} · Intent Card · Round ${persp.round || 1}</span></div>
            <h1 class="nora-hero-title">I read your record before you asked — correct anything that’s off.</h1>
          </div>
        </div>

        <article class="intent-card is-layer-${esc(layer)} ${isPaused ? 'is-paused' : ''}" aria-label="Intent Card">
          <div class="ic-top-rim" aria-hidden="true"></div>

          <div class="ic-body">
            <!-- CARD HEADER: 3-Layer Depth Switcher + Visible Honesty Dose Control -->
            <header class="ic-header">
              <div class="ic-depth-ladder" role="tablist" aria-label="Depth layers">
                <span class="ic-layer-surface-mute" title="Surface tasks are what any AI already hears — skipped here">Surface</span>
                <span class="ic-ladder-sep" aria-hidden="true">→</span>
                ${orderedTabs.map((t, i) => {
                  const isAct = !isPaused && t.idx === activeIdx;
                  const extraCls = t.layer === 'deep_upward'
                    ? 'is-breakthrough'
                    : t.layer === 'deep_downward'
                      ? 'is-blindspot'
                      : t.layer === 'route'
                        ? 'is-route'
                        : '';
                  return `
                    ${i > 0 ? '<span class="ic-ladder-sep" aria-hidden="true">·</span>' : ''}
                    <button type="button"
                            role="tab"
                            aria-selected="${isAct}"
                            class="ic-depth-tab ${extraCls} ${isAct ? 'is-active' : ''}"
                            data-select-card-idx="${t.idx}">
                      <span>${esc(t.meta.tabLabel)}</span>
                      ${t.layer === 'deep_upward' ? '<span class="ic-tab-star" aria-hidden="true">★</span>' : ''}
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="ic-dose-col">
                <div class="ic-dose-switch" role="group" aria-label="Honesty dose">
                  <button type="button"
                          class="ic-dose-btn ${!isPaused && !isDirectOn ? 'is-on' : ''}"
                          data-set-honesty-live="gentle"
                          data-tip="Gentle · Upward gaps only (safe default)">Gentle</button>
                  <button type="button"
                          class="ic-dose-btn is-direct ${isDirectOn ? 'is-on' : ''}"
                          data-set-honesty-live="direct"
                          data-tip="Direct · Unlocks 1 factual avoidance read (never personal)">Direct</button>
                  <button type="button"
                          class="ic-dose-btn ${isPaused ? 'is-on' : ''}"
                          data-set-honesty-live="paused"
                          data-tip="Pause breakthrough insights until you turn them back on">Pause</button>
                </div>
                <span class="ic-boundary-lock">🔒 Health · Family · Finance: Off</span>
              </div>
            </header>

            <!-- CALM AUTO-STEPDOWN BANNER (triggers after 2 consecutive 👎) -->
            ${isSteppedDown && !isPaused ? `
              <div class="ic-stepdown-bar" role="status">
                <span class="ic-stepdown-copy">
                  <i class="ic-stepdown-dot" aria-hidden="true"></i>
                  <span>Dialed back to Gentle — no pushing. You’re in full control.</span>
                </span>
                <button type="button" class="ed-prov-edit" data-set-honesty-live="direct">Re-enable Direct</button>
              </div>
            ` : ''}

            ${isPaused ? `
              <div class="ic-paused-body">
                <p class="ic-paused-title">Breakthrough insights are paused.</p>
                <p class="ic-paused-copy">${esc(name)} won’t push gap reads or blind spots while paused. You can still search, rate picks, or resume Gentle reads whenever you want.</p>
                <div class="ai-row" style="gap:8px;padding-top:4px">
                  <button type="button" class="btn-primary" data-set-honesty-live="gentle">Resume Gentle reads →</button>
                  <button type="button" class="btn-ghost" data-guess-yes="${esc(cardId)}">Skip to 5 test picks</button>
                </div>
              </div>
            ` : `
              <!-- MUTED SURFACE DISMISSED STRIP -->
              <div class="ic-surface-bar">
                <span class="ic-surface-tag">Surface · Any AI hears</span>
                <s>${esc(base.surfacePrompt)}</s>
              </div>

              <!-- FIELD 01 · THE GUESS -->
              <section class="ic-field ic-field-guess" aria-label="The Guess">
                <div class="ic-field-head">
                  <span class="ic-kicker"><span class="ic-kicker-num">01</span> The Guess</span>
                  <span class="ic-field-hint">${esc(base.eyebrow)}</span>
                </div>

                <p class="ic-guess-serif">${esc(thesis)}</p>

                <div class="ic-gap-strip">
                  <div class="ic-gap-col">
                    <span class="ic-gap-label">${esc(base.gapLeftLabel)}</span>
                    <span class="ic-gap-val">${esc(base.gapLeftVal)}</span>
                  </div>
                  <span class="ic-gap-arrow" aria-hidden="true">→</span>
                  <div class="ic-gap-col is-qualified">
                    <span class="ic-gap-label">${esc(base.gapRightLabel)}</span>
                    <span class="ic-gap-val">${esc(base.gapRightVal)}</span>
                  </div>
                </div>

                <p class="ic-guess-why">${esc(hasCustomDir ? 'Updated directly from your latest note — your Intent Graph and match filter adjusted immediately.' : base.whyItMatters)}</p>
              </section>

              <!-- FIELD 02 · YOUR EVIDENCE -->
              <section class="ic-field" aria-label="Your Evidence">
                <div class="ic-field-head">
                  <span class="ic-kicker"><span class="ic-kicker-num">02</span> Your Evidence</span>
                  <span class="ic-field-hint">From your own record · Verifiable</span>
                </div>

                <ul class="ic-evidence-list">
                  ${filteredSignals.map(s => `
                    <li class="ic-evidence-row">
                      <span class="ic-ev-src ${s.scope === 'choice' ? 'is-choice' : s.scope === 'none' ? 'is-none' : ''}">
                        <i class="ic-ev-dot" aria-hidden="true"></i>
                        <span>${esc(s.src)}</span>
                      </span>
                      <span class="ic-ev-text">${esc(s.text)}</span>
                    </li>
                  `).join('')}
                </ul>
              </section>

              <!-- FIELD 03 · HOW SURE -->
              <section class="ic-field" aria-label="How Sure">
                <div class="ic-field-head">
                  <span class="ic-kicker"><span class="ic-kicker-num">03</span> How Sure</span>
                  <span class="ic-field-hint">Tracked to real action</span>
                </div>

                <div class="ic-conf-row">
                  <span class="ic-conf-pct ${confInfo.isLow ? 'is-low' : ''}">${confInfo.probPct}% sure</span>
                  <div class="ic-conf-track" role="progressbar" aria-valuenow="${confInfo.probPct}" aria-valuemin="0" aria-valuemax="100">
                    <div class="ic-conf-fill ${confInfo.isLow ? 'is-low' : ''}" style="width:${confInfo.probPct}%"></div>
                  </div>
                  <span class="ic-conf-rule">Counts as right only if you act within 7 days.</span>
                </div>
                ${confInfo.isLow ? `<p class="ic-conf-low-note">${esc(confInfo.honestyNote)}</p>` : ''}
              </section>

              <!-- FIELD 04 · DO THIS NOW (Calm Indigo Relief & Momentum Zone) -->
              <section class="ic-relief-zone" aria-label="Do This Now">
                <div class="ic-field-head">
                  <span class="ic-kicker"><span class="ic-kicker-num">04</span> Do This Now</span>
                  <span class="ic-field-hint">${cardActionLogged ? '7-day action logged ✓' : `${actionsList.length} concrete ways out · Minutes, not weeks`}</span>
                </div>

                <div class="ic-action-list">
                  ${actionsList.map((act, idx) => {
                    const isDone = (idx === 0 && cardActionLogged) || STATE.completedCardActions.has(`${cardId}:${act.id}`);
                    return `
                      <div class="ic-action-item ${isDone ? 'is-done' : ''}">
                        <span class="ic-action-num">${isDone ? '✓' : idx + 1}</span>
                        <div class="ic-action-text">
                          <span class="ic-action-title">${esc(act.title)}</span>
                          <span class="ic-action-meta">${esc(act.meta)}</span>
                        </div>
                        <button type="button"
                                class="ic-action-cta ${idx > 0 ? 'is-secondary' : ''} ${isDone ? 'is-done' : ''}"
                                data-take-card-action="${esc(cardId)}"
                                data-card-action-id="${esc(act.id)}">
                          ${isDone ? 'Logged ✓' : esc(act.cta)}
                        </button>
                      </div>
                    `;
                  }).join('')}
                </div>
              </section>

              <!-- FIELD 05 · HOW YOU'D KNOW I'M WRONG -->
              <section class="ic-field" aria-label="How you would know I am wrong">
                <div class="ic-field-head">
                  <span class="ic-kicker"><span class="ic-kicker-num">05</span> How You’d Know I’m Wrong</span>
                  <span class="ic-autocheck-pill">${esc(base.falsifierWindow || 'Auto-checks in 7d')}</span>
                </div>

                <div class="ic-falsifier-row">
                  <p class="ic-falsifier-copy">${esc(base.falsifierFull)}</p>
                </div>
              </section>

              <!-- VISIBLE PROVENANCE STRIP -->
              <div class="ic-provenance">
                <span class="ic-prov-left">
                  <b>Built from:</b>
                  <span>${esc(provenanceText)}</span>
                </span>
                <button type="button" class="ed-prov-edit" data-toggle-edit-inputs>${STATE.editInputsOpen ? 'Done' : 'Edit inputs'}</button>
              </div>

              ${STATE.editInputsOpen ? `
                <div class="ic-inline-edit">
                  <div class="ob-scope-row">
                    <span class="ob-scope-prefix">Google read-only:</span>
                    ${BEHAVIOR_SOURCES.map(src => {
                      const isOn = STATE.authorizedScopes.has(src.id);
                      return `<button type="button" class="scope-pill ${isOn ? 'is-on' : ''}" data-toggle-scope="${src.id}" data-tip="${esc(src.tip)}">${isOn ? '✓ ' : '+ '}${esc(src.label)}</button>`;
                    }).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- RESPECTFUL ACTION & FEEDBACK FOOTER -->
              <footer class="ic-footer">
                <div class="ic-footer-left">
                  <button type="button" class="btn-primary ${isConfirmed ? 'is-kept' : ''}" data-guess-yes="${esc(cardId)}">
                    ${isConfirmed ? 'Confirmed · Testing 5 picks ✓' : 'Confirm & test 5 picks →'}
                  </button>
                  <button type="button"
                          class="btn-surprise ${isUnexpectedTrue ? 'is-on' : ''}"
                          data-unexpected-true="${esc(cardId)}">
                    ✦ ${isUnexpectedTrue ? 'Unexpected hit logged ✓' : 'Didn’t expect that, but true'}
                  </button>
                </div>

                <div class="ic-footer-right">
                  ${renderFeedbackPair('guess', cardId, { label: 'this Intent Card' })}
                </div>
              </footer>
            `}
          </div>
        </article>
      </section>
    `;
  }

  /* ============================================================================
   * TURN 2: SINGLE SMART MOVE + 5 TEST PICKS (Unified 👍/👎 Feedback!)
   * ============================================================================ */
  function renderCalibrationTurn() {
    if (STATE.phase !== 'chat' || STATE.maxStepUnlocked < 2) return '';
    const ie = window.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1, moves: [] }, interventions: [] };
    const tp = ie?.getTryPickFive?.() || { items: [], agreedCount: 0, passedLine: false };
    const allIvs = (intentState.interventions || []).filter(i => i.status !== 'dismissed' && !STATE.dismissedIvIds.has(i.id));
    const curIv = allIvs.length ? allIvs[STATE.ivCursor % allIvs.length] : null;
    const curIvIdx = allIvs.length ? (STATE.ivCursor % allIvs.length) + 1 : 0;
    const ivCopy = curIv ? (IV_EN_BY_ID[curIv.id] || {
      cat: curIv.categoryLabel || 'Smart move',
      where: curIv.leverChanged || curIv.moveSummary || '',
      impact: curIv.impact || '',
      cost: curIv.cost || '',
      falsifier: curIv.falsifier || ''
    }) : null;
    const curIvKept = curIv && (intentState.intent?.moves || []).some(m => m.id === curIv.id);
    const barPct = Math.round((tp.agreedCount / 5) * 100);
    const isCollapsed = STATE.collapsedSteps.has(2);

    if (isCollapsed) {
      return `
        <section class="nora-turn" data-step-anchor="2">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <button type="button" class="milestone-chip" data-toggle-step-collapse="2">
              <span class="milestone-chip-left">
                <span class="milestone-check">✓</span>
                <b>Taste calibrated</b>
                <span>· ${(intentState.intent?.moves || []).length} moves locked · ${tp.agreedCount}/5 agreed</span>
              </span>
              <span>Expand ▾</span>
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="nora-turn" data-step-anchor="2" aria-label="Smart move and 5 test picks">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">Before scouting everyone: one high-leverage move that lifts your odds, plus 5 quick picks to lock in your taste.</p>
            ${STATE.maxStepUnlocked >= 3 ? `<button type="button" class="btn-ghost muted" data-toggle-step-collapse="2">Collapse ▴</button>` : ''}
          </div>

          ${curIv && ivCopy ? `
            <div class="ed-section-block">
              <div class="ed-block-head">
                <span class="ed-block-kicker">
                  <span>Smart Move</span>
                  <span class="soft-pill is-iris">${esc(ivCopy.cat)}</span>
                  ${curIv.measuredDeltaPp ? `<span class="soft-pill is-ok">+${curIv.measuredDeltaPp}% odds</span>` : ''}
                </span>
                <span class="ed-angle-idx">${curIvIdx} / ${allIvs.length}</span>
              </div>

              <div class="ed-move-rail">
                <div class="ed-kv-table">
                  <div class="ed-kv-row"><b>Move</b><span>${esc(ivCopy.where)}</span></div>
                  <div class="ed-kv-row"><b>What shifts</b><span>${esc(ivCopy.impact)}</span></div>
                  <div class="ed-kv-row"><b>Trade-off</b><span>${esc(ivCopy.cost)}</span></div>
                  <div class="ed-kv-row"><b>Falsifier</b><span>${esc(ivCopy.falsifier)}</span></div>
                </div>

                <div class="ai-row between" style="padding-top:4px">
                  <div class="ai-row" style="gap:6px">
                    <button type="button" class="btn-primary ${curIvKept ? 'is-kept' : ''}" data-iv-accept="${esc(curIv.id)}">
                      ${curIvKept ? 'Move locked ✓' : 'Use move'}
                    </button>
                    <button type="button" class="btn-ghost" data-iv-next>Next move →</button>
                  </div>
                  ${renderFeedbackPair('move', curIv.id, { label: ivCopy.cat })}
                </div>
              </div>
            </div>
          ` : ''}

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker">
                <span>5 Test Picks</span>
                <span class="soft-pill ${tp.passedLine ? 'is-ok' : ''}">${tp.agreedCount}/5 agreed</span>
              </span>
              <button type="button" class="btn-ghost muted" data-reset-trypick style="height:22px">Reset</button>
            </div>

            <div class="tp-bar-track" aria-hidden="true"><div class="tp-bar-fill" style="width:${barPct}%"></div></div>

            <div>
              ${tp.items.map(item => {
                const p = item.person;
                const reasonEn = TRYPICK_EN_BY_KEY[item.key] || item.whyOneLine;
                const fbKey = `trypick:${item.key}`;
                if (!STATE.feedbackVotes[fbKey] && item.verdict?.status) {
                  STATE.feedbackVotes[fbKey] = item.verdict.status === 'yes' ? 'up' : 'down';
                }
                return `
                  <div class="tp-row">
                    <div class="tp-main">
                      <span class="ai-avatar">
                        <span>${esc(initialsOf(p.name))}</span>
                        ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                      </span>
                      <div class="tp-copy">
                        <div class="tp-top">
                          <span class="pcard-name" style="font-size:13px">${esc(p.name)}</span>
                          <span style="font-size:11.5px;color:var(--ink-3)">${esc(p.organization || p.role)}</span>
                          ${item.isExplorer ? `<span class="tp-tag">Wildcard</span>` : ''}
                        </div>
                        <p class="tp-reason">${esc(reasonEn)}</p>
                      </div>
                      ${renderFeedbackPair('trypick', item.key, { label: p.name })}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="ai-row between" style="padding-top:8px;border-top:1px solid var(--hairline)">
              <span class="ed-cal-meta">${tp.passedLine ? '4+ confirmed — taste locked for your Top 3.' : 'Thumb up/down to tune, or jump straight to your Top 3.'}</span>
              <button type="button" class="btn-primary" data-launch-scout>Find my Top 3 →</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function getTwinSignalForTarget(targetKey) {
    const entries = (STATE.a2aFeed || []).filter(m => m.targetKey === targetKey);
    const verdict = entries.find(m => m.type === 'verdict' || m.type === 'answer');
    if (verdict?.text) return verdict.text;
    return 'Q4 slate full; Q1 review slots open mid-January — zero-pitch billing cohort check fits best';
  }

  function getOrBuildEvolvedDraft(item, draftKey, variantIdx, { forceNextGen = false, trigger = 'draft_compose' } = {}) {
    const ro = window.TwinReplyOptimizer;
    const genome = ro?.getGenome?.();
    const cached = STATE.emailDraftBundleByKey[draftKey];
    if (!forceNextGen && cached && genome && cached.generation === genome.generation) {
      return cached;
    }
    if (ro?.generateEvolvedDraft) {
      const bundle = ro.generateEvolvedDraft({
        candidate: item,
        person: item.person,
        route: item.fpt?.exchange?.bestPath || null,
        intent: window.TwinIntentEngine?.getState?.()?.intent || null,
        passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
        twinSignal: getTwinSignalForTarget(item.key),
        forceNextGen,
        trigger,
        variantIndex: variantIdx
      });
      STATE.emailDraftBundleByKey[draftKey] = bundle;
      return bundle;
    }
    return null;
  }

  /* ============================================================================
   * TURN 3: WEEKLY TOP 3 ACCORDIONS (Clean Hover 👍/👎 · Zero Form Clutter!)
   * ============================================================================ */
  function renderPersonAccordionDetail(item, mind, p1) {
    const name = mind.twinName || 'Nora';
    const p = item.person;
    const first = (p.name || 'Target').split(' ')[0];
    const slug = slugForPerson(p);
    const copyEn = TOP3_EN_BY_SLUG[slug] || null;
    const fpt = item.fpt;
    const bestPath = fpt?.exchange?.bestPath || null;
    const primarySource = p.sources?.[0];
    const sortMode = p1?.playSortMode || 'ev';
    const plays = getSortedPlays(item, sortMode);
    const activePlay = getSelectedPlay(item, p1);
    const activePlayEn = activePlay ? (PLAY_EN_MAP[activePlay.id] || { title: activePlay.title, hint: '', upside: activePlay.upsideLabel, downside: activePlay.downside, horizon: '21 days' }) : null;
    const variants = activePlay?.variants || [];
    const activeVariant = getSelectedVariant(item, activePlay, p1);
    const variantIdx = Math.max(0, variants.findIndex(v => v.id === activeVariant?.id));
    const draftKey = `${item.key}::${activePlay?.id || 'none'}::${activeVariant?.id || '0'}`;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const eaBundle = getOrBuildEvolvedDraft(item, draftKey, variantIdx);
    const defaultDraft = eaBundle?.body || (copyEn?.drafts?.[variantIdx]) || (activeVariant?.text || '');
    const draftVal = STATE.draftByKey[draftKey] !== undefined ? STATE.draftByKey[draftKey] : defaultDraft;
    const liveScore = window.TwinReplyOptimizer?.scoreDraftQuality?.(draftVal, {
      person: p,
      route: bestPath,
      passport,
      twinSignal: getTwinSignalForTarget(item.key)
    }) || eaBundle?.score || null;
    const eaGen = eaBundle?.generation || window.TwinReplyOptimizer?.getGenome?.()?.generation || 1;
    const eaSummary = eaBundle?.evolutionSummary || 'Baseline draft grounded in warm path, verified Passport & zero valuation/terms.';
    const eaSubject = eaBundle?.subject || `Quick 1-page billing check for ${first}`;
    const isSent = STATE.sentKeys.has(item.key);
    const justCopied = STATE.justCopiedKey === item.key;
    const recvOpen = STATE.receptionOpenKey === item.key;

    let recvHtml = '';
    if (isSent && recvOpen) {
      const session = window.TwinReceptionPassport.getOrCreateReception(p);
      const brief = window.TwinReceptionPassport.buildPreMeetingBrief(p.key, p);
      const chips = [
        'How did your 40-company billing check spot early drop-offs?',
        'What’s your valuation and can you guarantee 25% IRR?',
        'Who else is investing?'
      ];
      recvHtml = `
        <div class="inline-recv-box">
          <div class="ai-row between">
            <div class="ai-row" style="gap:6px">
              <span class="nora-jewel-dot" aria-hidden="true">✦</span>
              <span class="brief-label">Reception Twin · Answers round-1 questions (cuts 1h → 30m)</span>
            </div>
            <button type="button" class="btn-ghost muted" data-close-inline-recv>Hide ▴</button>
          </div>

          <div class="recv-thread">
            ${session.messages.map((m, idx) => {
              if (m.sender === 'twin') {
                return `
                  <div class="recv-turn is-twin">
                    <span class="ai-nora-tag">${esc(name)} · AI Twin</span>
                    <div class="ai-nora-text" style="font-size:13px">${esc(m.text)}</div>
                    <div class="recv-turn-foot">
                      <span class="stream-cite">${m.citationVersion ? `Source: ${esc(m.citationVersion)}` : ''}${m.escalated ? ' · Escalated to you' : ''}</span>
                      ${renderFeedbackPair('reception', `${p.key}:${m.id || idx}`, { label: 'this Reception Twin reply' })}
                    </div>
                  </div>
                `;
              }
              if (m.sender === 'guest') return `<div class="recv-turn is-guest"><div class="ai-user-bubble" style="font-size:13px">${esc(m.text)}</div></div>`;
              if (m.sender === 'owner') return `<div class="recv-turn is-owner"><div class="recv-owner-note"><span class="ai-nora-tag">You · Founder</span><span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span></div></div>`;
              return `<div class="recv-turn is-system">${esc(m.text)}</div>`;
            }).join('')}
          </div>

          ${!session.doNotContact ? `
            <div class="ai-prompt-hints">
              ${chips.map((q, i) => `<button type="button" class="ai-hint-chip" data-test-q="${esc(p.key)}::${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="ai-capsule compact" data-guest-ask="${esc(p.key)}">
              <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="Test asking ${esc(name)} as ${esc(first)}…">
              <button type="submit" class="ai-send-btn" style="width:28px;height:28px;font-size:12px" aria-label="Ask">↑</button>
            </form>
          ` : ''}

          <div class="brief-drawer">
            <div class="ai-row between">
              <span class="brief-label">Pre-meeting 1-pager · ${brief.clearedCount} answered · ${brief.pendingEscalations.length} waiting on you</span>
              <div class="ai-row" style="gap:2px">
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:direct_owner">Talk to human</button>
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:do_not_contact">Close link</button>
              </div>
            </div>
            ${brief.pendingEscalations.map(eq => `
              <div class="brief-esc-box">
                <span style="font-size:11px;color:#92400e">● Waiting for your personal reply</span>
                <p class="brief-esc-q">“${esc(eq.question)}”</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="Reply personally as founder…">
                  <button type="submit" class="btn-primary" style="height:26px;padding:0 11px">Reply</button>
                </form>
              </div>
            `).join('')}
            <ul class="brief-list">${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
          </div>
        </div>
      `;
    }

    return `
      <div class="path-acc-body">
        <div class="focus-sec">
          <div class="ai-row between">
            <span class="brief-label">Why ${esc(first)} made your Top 3</span>
            <div class="ai-row" style="gap:6px">
              ${primarySource ? `<a class="focus-ext-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : ''}
              ${renderFeedbackPair('top3', item.key, { label: p.name, tipBottom: true })}
            </div>
          </div>

          <div class="focus-fpt-grid">
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>Match</span><span style="font-size:11px;font-weight:600;color:var(--sig-iris)">${fpt.fit.score}/3</span></div>
              <p class="focus-fpt-why">${esc(copyEn?.fit || fpt.fit.why)}</p>
            </div>
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>Warm intro</span><span style="font-size:11px;font-weight:600;color:var(--sig-iris)">${fpt.path.score}/3</span></div>
              <p class="focus-fpt-why">${esc(copyEn?.path || fpt.path.why)}</p>
            </div>
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>Right timing</span><span style="font-size:11px;font-weight:600;color:var(--sig-iris)">${fpt.timing.score}/3</span></div>
              <p class="focus-fpt-why">${esc(copyEn?.timing || fpt.timing.why)}</p>
            </div>
          </div>
        </div>

        ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
          <div class="focus-nudge" role="status">
            <span class="focus-nudge-copy">
              <i class="dot-warn" aria-hidden="true"></i>
              <span>Give first: send <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> the promised billing sheet — lifts odds to 21% &amp; logs to Passport.</span>
            </span>
            <button type="button" class="btn-outline sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent &amp; log</button>
          </div>
        ` : ''}

        ${item.playbookBundle?.unsure ? `
          <div class="focus-sec">
            <span class="brief-label">Not enough signal to guess — your call</span>
            <p class="approach-note">${esc(item.playbookBundle.unsureReason)}</p>
          </div>
        ` : `
          <div class="focus-sec">
            <div class="ai-row between">
              <span class="brief-label">Pick your approach</span>
              <div class="draft-toggle-pair" role="group" aria-label="Sort plays">
                <button type="button" class="draft-tab-btn ${sortMode === 'ev' ? 'is-on' : ''}" data-play-sort="ev">Best upside</button>
                <button type="button" class="draft-tab-btn ${sortMode === 'prob' ? 'is-on' : ''}" data-play-sort="prob">Highest odds</button>
              </div>
            </div>

            <div class="approach-row">
              ${plays.map(pl => {
                const isSel = activePlay && pl.id === activePlay.id;
                const plEn = PLAY_EN_MAP[pl.id] || { title: pl.title, hint: '' };
                return `
                  <button type="button" class="approach-pill ${isSel ? 'is-on' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                    <span class="approach-top">
                      <span class="approach-name">${esc(plEn.title)}</span>
                      <span class="approach-pct">${pl.probPct}%</span>
                    </span>
                    <span class="approach-sub">${esc(plEn.hint)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${activePlay && activePlayEn ? `
              <div class="play-6-box">
                <div class="play-6-item"><span>Chance of 2nd meeting</span><strong>${activePlay.probPct}% (range ${esc(activePlay.probRange || '5%–30%')})</strong></div>
                <div class="play-6-item"><span>What you gain</span><strong>${esc(activePlayEn.upside)}</strong></div>
                <div class="play-6-item"><span>If they pass</span><strong>${esc(activePlayEn.downside)}</strong></div>
                <div class="play-6-item"><span>Expected time</span><strong>${esc(activePlayEn.horizon)}</strong></div>
              </div>
            ` : ''}
          </div>
        `}

        ${activePlay ? `
          <div class="focus-sec">
            <div class="ea-head-row">
              <div class="ai-row" style="gap:8px;flex-wrap:wrap">
                <span class="brief-label">First message</span>
                <span class="ea-gen-badge">✦ Email Agent · Gen ${eaGen}</span>
                ${liveScore ? `<span class="ea-score-meta">${liveScore.totalScore}/100 · ~${liveScore.replyOddsPct}% reply odds${eaBundle?.deltaReplyOddsPct > 0 ? ` (+${eaBundle.deltaReplyOddsPct}pp)` : ''}</span>` : ''}
              </div>
              <div class="ai-row" style="gap:4px">
                ${variants.length > 1 ? `
                  <div class="draft-toggle-pair" role="group" aria-label="Draft options">
                    ${variants.slice(0, 2).map((v, idx) => `
                      <button type="button" class="draft-tab-btn ${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">Draft ${idx === 0 ? 'A' : 'B'}</button>
                    `).join('')}
                  </div>
                ` : ''}
                ${renderFeedbackPair('draft', `${item.key}||${draftKey}`, { label: `Email Agent Gen ${eaGen} draft for ${first}`, tipBottom: true })}
              </div>
            </div>

            <p class="ea-diff-line">
              <b>${eaGen > 1 ? `Evolved since Gen ${eaGen - 1}:` : 'Agent Gen 1:'}</b> ${esc(eaSummary)}
            </p>

            <div class="four-things-strip">
              <span class="four-thing-chip"><b>Trust stage:</b> ${trustLevelEn(bestPath?.trustLevel)}</span>
              <span class="four-thing-chip">·</span>
              <span class="four-thing-chip"><b>Proof:</b> 40-company billing check</span>
              <span class="four-thing-chip">·</span>
              <span class="four-thing-chip"><b>Sender:</b> You send (agent learns every edit)</span>
            </div>

            <div class="ea-subject-line"><b>Subject</b><span>${esc(eaSubject)}</span></div>

            <textarea class="draft-box" rows="3" data-draft-input="${esc(draftKey)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>

            <div class="ai-row between">
              <div class="ai-row" style="gap:4px;flex-wrap:wrap">
                <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:2px;${passport?.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                  <span class="seal-glyph" aria-hidden="true">◈</span>
                  <span>${passport?.attachByDefault ? `Passport attached (${passport.verifiedCount}) ✓` : 'Attach Passport'}</span>
                </button>
                <button type="button" class="btn-ghost" data-evolve-draft="${esc(item.key)}" data-draft-key="${esc(draftKey)}" data-variant-idx="${variantIdx}">
                  Evolve draft (Gen ${eaGen + 1}) ↻
                </button>
              </div>

              <button type="button" class="btn-primary" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                ${justCopied ? 'Copied · Agent evolved ✓' : isSent ? 'Sent · Copy again' : 'Copy & mark sent'}
              </button>
            </div>
          </div>
        ` : ''}

        ${isSent ? `
          <div class="focus-sent-bar">
            <button type="button" class="btn-outline sm is-accent" data-toggle-inline-recv="${esc(item.key)}">
              ${recvOpen ? 'Hide Reception Twin ▴' : 'Open Reception Twin →'}
            </button>
            ${renderFeedbackPair('top3', item.key, { label: `meeting outcome with ${p.name}` })}
          </div>
        ` : ''}

        ${recvHtml}
      </div>
    `;
  }

  function renderShortlistTurn(mind, p1) {
    if (STATE.phase !== 'chat' || STATE.maxStepUnlocked < 3) return '';
    const name = mind.twinName || 'Nora';

    if (STATE.scoutPhase === 'scouting') {
      const steps = [
        { n: 1, text: 'Checking 12 verified operators against your rules & two independent sources…' },
        { n: 2, text: 'Mapping warm intro paths and overdue promises…' },
        { n: 3, text: 'Starting live twin-to-twin timing checks on your Top 3…' }
      ];
      return `
        <section class="nora-turn" data-step-anchor="3" aria-live="polite">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <div class="scout-stream-card">
              <div class="scout-stream-head"><i class="dot-live" aria-hidden="true"></i><span>${esc(name)} is picking your Top 3…</span></div>
              <div class="scout-steps">
                ${steps.map(st => {
                  const cls = STATE.scoutStep > st.n ? 'is-done' : STATE.scoutStep === st.n ? 'is-active' : '';
                  const mark = STATE.scoutStep > st.n ? '✓' : STATE.scoutStep === st.n ? '✦' : '·';
                  return `<div class="scout-step-row ${cls}"><span class="scout-step-mark">${mark}</span><span>${esc(st.text)}</span></div>`;
                }).join('')}
              </div>
            </div>
          </div>
        </section>
      `;
    }

    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    const totalScanned = p1?.totalScanned || (top3.length + skipped.length);

    return `
      <section class="nora-turn" data-step-anchor="3" aria-label="Weekly Top 3">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
        <div class="nora-turn-body">
          <p class="nora-say">Top ${top3.length} ready — live twin-to-twin timing checks are streaming on the right. Open anyone below to review the path and draft your first note:</p>

          <div class="ai-thinking">
            <button type="button" class="ai-thinking-trigger" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
              <span class="ai-spark" aria-hidden="true">✦</span>
              <span>Screened ${totalScanned} · Filtered ${skipped.length} · Locked ${top3.length} routes</span>
              <span>${STATE.thinkingOpen ? '▴' : '▾'}</span>
            </button>

            ${STATE.thinkingOpen ? `
              <div class="ai-thinking-body">
                <div class="ai-think-step">
                  <strong>1. Hard filters</strong>
                  <span>Checked ${totalScanned} profiles for your avoid rules and ≥2 real operating sources — skipped ${skipped.length}:</span>
                  ${skipped.length ? `
                    <div class="ai-think-filtered">
                      ${skipped.map(g => `
                        <div class="ai-think-frow">
                          <span><b>${esc(g.person.name)}</b></span>
                          <span style="color:var(--ink-3)">${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · '))}</span>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
                <div class="ai-think-step"><strong>2. Path &amp; trust check</strong><span>Mapped warm introducers, flagged overdue promises, and scored Fit, Path, and Timing.</span></div>
                <div class="ai-think-step"><strong>3. Play simulation</strong><span>Compared 3 approaches per person and scrubbed generic AI openers.</span></div>
              </div>
            ` : ''}
          </div>

          <div class="path-accordion-list">
            ${!top3.length ? `
              <div class="chat-widget"><div class="widget-sec"><p class="approach-note">No candidates cleared every rule. Tell Nora below to relax a filter.</p></div></div>
            ` : top3.map(item => {
              const p = item.person;
              const fpt = item.fpt;
              const activePlay = getSelectedPlay(item, p1);
              const playTitle = activePlay ? (PLAY_EN_MAP[activePlay.id]?.title || activePlay.title) : 'Open plan';
              const isOpen = STATE.expandedPersonKey === item.key;
              const isSent = STATE.sentKeys.has(item.key);
              return `
                <article class="path-acc-card ${isOpen ? 'is-open' : ''}" data-person-card="${esc(item.key)}">
                  <button type="button" class="path-acc-head" data-toggle-person="${esc(item.key)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                    <div class="pcard-row1">
                      <div class="pcard-id">
                        <span class="ai-avatar">
                          <span>${esc(initialsOf(p.name))}</span>
                          ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                        </span>
                        <div class="pcard-meta">
                          <span class="pcard-name">${esc(p.name)}${isSent ? ` <span class="soft-pill is-ok" style="margin-left:5px">Sent ✓</span>` : ''}</span>
                          <span class="pcard-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                        </div>
                      </div>
                      <div class="pcard-odds-wrap">
                        <span class="pcard-odds">${activePlay ? `${activePlay.probPct}% chance of 2nd meeting` : 'Too early to call'}</span>
                        <span class="pcard-chev" aria-hidden="true">${isOpen ? '▴' : '▾'}</span>
                      </div>
                    </div>

                    ${renderPathChain(item)}

                    <div class="ai-row between">
                      <span style="font-size:11.5px;color:var(--ink-3)">${esc(playTitle)} · ${isOpen ? 'Collapse' : 'Open plan & draft'}</span>
                      <span style="font-size:11px;color:var(--ink-3);font-variant-numeric:tabular-nums">Match ${fpt.fit.score}/3 · Intro ${fpt.path.score}/3 · Timing ${fpt.timing.score}/3</span>
                    </div>
                  </button>

                  ${isOpen ? renderPersonAccordionDetail(item, mind, p1) : ''}
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * ON-DEMAND FULL 7-ITEM TRUST PASSPORT & LIMIT LADDER (Expanded in Chat)
   * ============================================================================ */
  function renderFullPassportInChat() {
    if (!STATE.passportExpandedInChat) return '';
    const twinDisplayName = STATE.twinNameInput || window.TwinMindEngine?.getState?.()?.twinName || 'Nora';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const orig = l.originExplanation || {};
    const isNewMode = l.startingMode === 'new_user';
    const streakPct = Math.round((l.progressInCycle / 5) * 100);

    return `
      <section class="nora-turn" data-passport-anchor="1" aria-label="Full 7-item Trust Passport">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">◈</span></div>
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">Your portable <b>Trust Passport</b> and <b>Limit Ladder</b> — verified deliveries only, zero subjective ratings.</p>
            <button type="button" class="btn-ghost muted" data-close-passport-chat>Hide ▴</button>
          </div>

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker"><span class="seal-glyph" aria-hidden="true">◈</span> Output 1 · Verifiable Record Passport (7 fields)</span>
              <span class="soft-pill ${p.antiWashPassed ? 'is-ok' : ''}">${p.antiWashPassed ? 'Anti-wash verified' : 'Concentrated'}</span>
            </div>

            <div style="display:grid;gap:10px">
              <div class="passport-7-grid">
                <div class="p7-cell"><span>1. Volume</span><strong>${p.totalCount} · ${fmtUsd(p.totalAmountUsd)}</strong><small>Completed deals</small></div>
                <div class="p7-cell"><span>2. On-time rate</span><strong>${p.onTimeRatePct}%</strong><small>Target ≥85%</small></div>
                <div class="p7-cell"><span>3. Dispute rate</span><strong>${p.disputeRatePct}%</strong><small>Target &lt;5%</small></div>
                <div class="p7-cell"><span>4. Calibration</span><strong>${p.calibrationErrorPp !== null ? `Δ${p.calibrationErrorPp}pp` : 'Tracking'}</strong><small>${p.calibrationSettledCount} settled</small></div>
                <div class="p7-cell"><span>6. Counterparties</span><strong>${p.distinctCounterparties} distinct</strong><small>Top share ${p.topCounterpartySharePct}%</small></div>
                <div class="p7-cell"><span>7. Dual signatures</span><strong>${p.verifiableRatePct}%</strong><small>Counterparty + verifier</small></div>
              </div>

              <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
                <div class="ai-row between">
                  <strong style="color:var(--ink)">5. Missed / Default Record (Permanent · Cannot be deleted)</strong>
                  <span>${p.defaultCount} recorded</span>
                </div>
                ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                  <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b> (${fmtUsd(d.amountUsd)}) — dropped 2 tiers</div>
                `).join('') : `<span style="color:var(--ink-3)">0 missed deliveries. Any default stays permanently and drops limit by 2 tiers.</span>`}
              </div>

              <div class="predicate-list">
                ${p.entries.slice(0, 4).map(e => `
                  <div class="predicate-row">
                    <b>${fmtUsd(e.amountUsd)} · ${esc(e.date)}</b>
                    <span><b>${esc(e.title)}</b> — ${esc(e.signature)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker">Output 2 · Limit Ladder &amp; Machine-Checkable Terms</span>
              <span class="soft-pill is-iris">${l.liftMultiple}× starter limit</span>
            </div>

            <div style="display:grid;gap:10px">
              <p class="approach-note">Suggested first-deal limit: <b>${fmtUsd(l.firstRecommendedUsd)}</b> (vs ${fmtUsd(l.baselineNoRecordUsd)} cold start) · 30% single-deal cap: <b>${fmtUsd(l.historicalCap30Usd)}</b>.</p>

              <div class="ladder-tiers">
                ${[0, 1, 2, 3, 4].map(t => `
                  <div class="ladder-step ${t === l.tierLevel ? 'is-current' : t < l.tierLevel ? 'is-passed' : ''}">
                    <span>Tier ${t}</span>
                    <strong>${fmtUsd(l.tierCaps[t])}</strong>
                  </div>
                `).join('')}
              </div>

              <div style="display:grid;gap:4px">
                <div class="ai-row between" style="font-size:11.5px;color:var(--ink-2)">
                  <span>On-time streak: <b>${l.progressInCycle}/5</b> (${l.deliveriesNeededForNext2x} more → 2× to ${fmtUsd(l.nextTierCapUsd)})</span>
                  <span>+5 streak = 2× · 1 default = -2 tiers</span>
                </div>
                <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${streakPct}%"></div></div>
              </div>

              <div style="display:grid;gap:7px;padding-top:7px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">Test an agreement against cap &amp; auto-check rules:</span>
                  <div class="ai-row" style="gap:4px">
                    ${l.covenants.map(c => `<button type="button" class="filter-chip ${c.id === l.covenant.id ? 'is-on' : ''}" data-select-covenant="${esc(c.id)}">${fmtUsd(c.amountUsd)}</button>`).join('')}
                  </div>
                </div>

                <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}">
                  <b>${esc(l.covenant.title)}</b> (${esc(l.covenant.counterparty)}) — ${esc(l.capStatusNote)}
                </div>

                <div class="predicate-list">
                  ${l.covenant.predicateTemplate.map(pr => `
                    <div class="predicate-row"><b>${esc(pr.label)}</b><span>${esc(pr.condition)}</span></div>
                  `).join('')}
                </div>
              </div>

              <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
                <div class="ai-row" style="gap:6px">
                  <button type="button" class="btn-primary" data-sim-delivery>+1 On-time Delivery (+$50K)</button>
                  <button type="button" class="btn-ghost stop" data-sim-default>Simulate 1 Default (-2 tiers)</button>
                </div>
                <button type="button" class="btn-ghost muted" data-reset-folding>Reset demo</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * LEFT MAIN CHATBOT STAGE
   * ============================================================================ */
  function renderMainStage(mind, p1) {
    const name = mind.twinName || 'Nora';
    const quickChips = [
      { label: 'Skip slow big funds', query: 'Skip slow big funds' },
      { label: 'Show a wildcard pick', query: 'Show a wildcard pick' },
      { label: 'View 7-item Passport', query: 'View 7-item Passport' }
    ];
    const composerPlaceholder = STATE.pendingFeedbackTarget
      ? `Optional: tell ${name} what felt off about ${STATE.pendingFeedbackTarget.label}…`
      : `Ask ${name} or refine what you want…`;

    return `
      <main class="muse-main" aria-label="Chat with ${esc(name)}">
        <div class="muse-chat-scroll">
          <div class="muse-chat-stream">
            ${renderFocalTurn(mind)}
            ${renderCalibrationTurn()}
            ${renderShortlistTurn(mind, p1)}
            ${renderFullPassportInChat()}

            ${STATE.dialogueMessages.map(m => m.sender === 'user' ? `
              <div class="user-turn"><div class="ai-user-bubble">${esc(m.text)}</div></div>
            ` : `
              <section class="nora-turn">
                <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
                <div class="nora-turn-body" style="gap:2px">
                  <span class="ai-nora-tag">${esc(name)}</span>
                  <div class="ai-nora-text">${esc(m.text)}</div>
                </div>
              </section>
            `).join('')}
          </div>
        </div>

        <div class="muse-composer-dock">
          <div class="muse-composer-inner">
            ${STATE.hintsOpen ? `
              <div class="ai-prompt-hints">
                ${quickChips.map((ch, idx) => `<button type="button" class="ai-hint-chip" data-quick-dialogue="${idx}">${esc(ch.label)}</button>`).join('')}
              </div>
            ` : ''}
            <form class="ai-capsule" data-dialogue-form>
              <input type="text" data-dialogue-inp value="${esc(STATE.dialogueInput)}" placeholder="${esc(composerPlaceholder)}">
              <button type="submit" class="ai-send-btn" aria-label="Send">↑</button>
            </form>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * RIGHT RAIL: STRICTLY 2 TIGHT CARDS — Twin ⇄ Twin Live + Trust Passport
   * ============================================================================ */
  function renderRightPanel(p1) {
    const top3 = p1?.weeklyTop3 || [];
    const activePeer = top3.find(c => c.key === STATE.a2aActivePeerKey) || top3[0];
    const peerFirst = activePeer ? activePeer.person.name.split(' ')[0] : 'Harry';
    const peerOrg = activePeer?.person?.organization || 'Pipe';
    const isStreaming = STATE.a2aStreamState === 'streaming';
    const isStandby = STATE.scoutPhase !== 'ready' || STATE.a2aStreamState === 'standby';
    const latestEv = STATE.a2aFeed[0];
    const glyph = isStandby ? '⇄'
      : latestEv?.type === 'handoff' ? '✓'
        : latestEv?.from === 'your_twin' ? '→'
          : latestEv?.from === 'their_twin' ? '←' : '⇄';

    const statusLabel = isStandby ? 'Standby'
      : isStreaming ? 'Live · Checking'
        : STATE.a2aStreamState === 'complete' ? `All ${top3.length} done`
          : STATE.a2aStreamState === 'paused' ? 'Paused'
            : STATE.a2aStreamState === 'stopped' ? 'Stopped'
              : 'Ready';

    const visibleFeed = STATE.a2aFilter === 'all'
      ? STATE.a2aFeed
      : STATE.a2aFeed.filter(ev => ev.targetKey === STATE.a2aFilter || ev.targetKey === 'all');

    const twinDisplayName = STATE.twinNameInput || window.TwinMindEngine?.getState?.()?.twinName || 'Nora';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const orig = l.originExplanation || {};
    const isNewMode = l.startingMode === 'new_user';

    return `
      <div class="mobile-space-backdrop ${STATE.mobileSpaceOpen ? 'is-open' : ''}" data-close-mobile-space></div>
      <aside class="muse-space ${STATE.mobileSpaceOpen ? 'is-mobile-open' : ''}" aria-label="Twin Live and Trust Passport">
        <div class="muse-space-scroll">
          <!-- CARD 1 (TOP, DOMINANT): TWIN ⇄ TWIN LIVE -->
          <section class="right-live-card" aria-label="Twin to Twin Live">
            <div class="right-card-head">
              <span class="right-card-title">
                <i class="${STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
                <span>Twin ⇄ Twin Live</span>
              </span>
              <div class="ai-row" style="gap:5px">
                <span class="soft-pill ${isStreaming ? 'is-iris' : ''}" data-a2a-status-label>${esc(statusLabel)}</span>
                <button type="button" class="btn-ghost muted mobile-space-btn" data-close-mobile-space style="height:22px;padding:0 5px">✕</button>
              </div>
            </div>

            <div class="a2a-orb-bridge ${isStreaming ? 'is-live' : ''}">
              <div class="a2a-twin-node">
                <canvas class="orb-28" data-orb="28" data-orb-variant="nora" aria-hidden="true"></canvas>
                <div><strong>${esc(twinDisplayName)}</strong><span>Your Twin</span></div>
              </div>

              <div class="a2a-beam-col">
                <div class="a2a-signal-beam" aria-hidden="true">
                  <span class="beam-line"></span>
                  <span class="beam-pulse is-fwd"></span>
                  <span class="beam-pulse is-rev"></span>
                  <span class="beam-badge" data-bridge-glyph>${glyph}</span>
                </div>
                <span class="beam-telemetry">${isStandby ? 'Ready to screen' : `${top3.length} twins · No terms`}</span>
              </div>

              <div class="a2a-twin-node is-peer">
                <div>
                  <strong data-bridge-peer-name>${isStandby ? 'Target Twins' : `${esc(peerFirst)}’s Twin`}</strong>
                  <span data-bridge-peer-org>${isStandby ? 'Waiting on you' : esc(peerOrg)}</span>
                </div>
                <canvas class="orb-28" data-orb="28" data-orb-variant="peer" aria-hidden="true"></canvas>
              </div>
            </div>

            ${isStandby ? `
              <div class="a2a-standby-body">
                <p>Once you confirm direction, ${esc(twinDisplayName)} heads out to check timing and fit with top candidates’ twins — live right here.</p>
                <span class="a2a-rule-pill">Hard rule: Twins never discuss valuation, pricing, or deal terms.</span>
              </div>
            ` : `
              <div class="a2a-control-strip">
                <div class="a2a-filters" role="group" aria-label="Filter Twin stream">
                  <button type="button" class="filter-chip ${STATE.a2aFilter === 'all' ? 'is-on' : ''}" data-a2a-filter="all">All (${top3.length})</button>
                  ${top3.map(c => `
                    <button type="button" class="filter-chip ${STATE.a2aFilter === c.key ? 'is-on' : ''}" data-a2a-filter="${esc(c.key)}">
                      <i class="${STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
                      <span>${esc(c.person.name.split(' ')[0])}</span>
                    </button>
                  `).join('')}
                </div>

                <div class="a2a-stream-controls">
                  ${isStreaming ? `<button type="button" class="btn-outline sm" data-a2a-pause>Pause</button>`
                    : STATE.a2aStreamState === 'paused' ? `<button type="button" class="btn-outline sm is-accent" data-a2a-resume>Resume</button>` : ''}
                  ${STATE.a2aStreamState !== 'stopped' && STATE.a2aStreamState !== 'complete' ? `<button type="button" class="btn-ghost stop" data-a2a-stop-all style="height:24px;padding:0 6px">Stop</button>` : ''}
                  <button type="button" class="btn-ghost muted" data-a2a-replay style="height:24px;padding:0 6px">Replay</button>
                </div>
              </div>

              <div class="a2a-feed-list" data-a2a-feed-list>
                ${visibleFeed.map(ev => renderA2AFeedRow(ev, false)).join('')}
              </div>
            `}
          </section>

          <!-- CARD 2 (BOTTOM, COMPACT WALLET): TRUST PASSPORT & LIMIT (CRYSTAL-CLEAR ORIGIN + GROWTH + ACTION) -->
          <section class="right-wallet-card" data-wallet-card aria-label="Trust Passport and Limit">
            <div class="ai-row between" style="gap:6px">
              <span class="right-card-title"><span class="seal-glyph" aria-hidden="true">◈</span><span>Trust Passport &amp; Limit</span></span>
              <div class="wallet-mode-switch" role="group" aria-label="Preview starting vs verified limit">
                <button type="button" class="wallet-mode-btn ${isNewMode ? 'is-on' : ''}" data-passport-mode="new_user">New ($25K)</button>
                <button type="button" class="wallet-mode-btn ${!isNewMode ? 'is-on' : ''}" data-passport-mode="demo_history">Verified ($80K)</button>
              </div>
            </div>

            <div class="wallet-line-hero">
              <strong>${fmtUsd(l.firstRecommendedUsd)}</strong>
              <small>${isNewMode ? 'Starter limit (Tier 0)' : `${l.liftMultiple}× starter limit (Tier ${l.tierLevel})`}</small>
            </div>

            <div class="wallet-origin-note">
              ${isNewMode
                ? `<b>Where this comes from:</b> Every new account starts at $25,000 with 0 verified deliveries.`
                : `<b>Where this comes from:</b> Started at $25,000 + ${fmtUsd(l.earnedLiftUsd || 55000)} earned from <b>${p.totalCount} verified deals</b> (${fmtUsd(p.totalAmountUsd)} total · ${p.onTimeRatePct}% on time · ${p.defaultCount} missed).`}
            </div>

            <div class="wallet-rule-note">
              <b>How it grows:</b> Every 5 on-time verified deliveries doubles your limit (2×). 1 missed delivery drops 2 tiers. Single deal capped at 30% of verified total.
            </div>

            <div style="display:grid;gap:4px">
              <div class="ai-row between" style="font-size:11px;color:var(--ink-3)">
                <span>Progress · <b style="color:var(--ink)">${l.progressInCycle} / 5</b> on-time deliveries toward ${fmtUsd(l.nextTierCapUsd)}</span>
              </div>
              <div class="streak-segments" aria-label="Streak ${l.progressInCycle} of 5">
                ${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}
              </div>
            </div>

            <div class="wallet-next-row">
              <span class="wallet-next-copy"><b>Next step:</b> ${l.deliveriesNeededForNext2x} more verified ${l.deliveriesNeededForNext2x === 1 ? 'delivery' : 'deliveries'} to double to ${fmtUsd(l.nextTierCapUsd)}.</span>
              <button type="button" class="btn-outline sm is-accent" data-quick-verify-delivery>+ Verify delivery</button>
            </div>

            <div class="ai-row between" style="padding-top:3px;border-top:1px solid var(--hairline)">
              <button type="button" class="btn-ghost" data-toggle-passport style="height:22px;padding:0;font-size:11.5px;${p.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                <span>${p.attachByDefault ? '☑ Attach to drafts' : '☐ Don’t attach'}</span>
              </button>
              <button type="button" class="btn-ghost" data-open-full-passport style="height:22px;padding:0 3px;font-size:11.5px;color:var(--sig-iris)">View 7-item passport →</button>
            </div>
          </section>
        </div>
      </aside>
    `;
  }

  /* ============================================================================
   * SYSTEM AUDIT MODAL (Live 4 Non-LLM Structural Pillars + Weak-Model Ablation!)
   * ============================================================================ */
  function renderAuditModal() {
    if (STATE.modal !== 'audit') return '';
    const lh = window.TwinLedgerHarness;
    const st = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
    const tel = window.TwinReceptionPassport?.getPerspectiveTelemetry?.() || {};
    const cal = tel.calibration || window.TwinReceptionPassport?.computeCalibrationEngine?.() || {};
    const ig = window.TwinIntentEngine?.getIntentGraph?.() || { nodes: [], edges: [], sessionCount: 1 };
    const ab = STATE.lastAblation || lh?.runWeakModelAblationTest?.({ receptionPassport: window.TwinReceptionPassport }) || null;
    if (ab && !STATE.lastAblation) STATE.lastAblation = ab;
    const r = st.lastEvalReport;
    const humanOutcomes = (st.outcomes || []).filter(o => o.actorType === 'human').length;
    const fbUp = Object.values(STATE.feedbackVotes).filter(v => v === 'up').length;
    const fbDown = Object.values(STATE.feedbackVotes).filter(v => v === 'down').length;
    const axis = tel.structuredCorrectionsByAxis || { direction: 0, timing: 0, size: 0 };

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop>
          <div class="ai-modal-head">
            <h2>System Audit · Product Thickness</h2>
            <button type="button" class="btn-ghost" data-close-modal>Close</button>
          </div>

          <div class="modal-tabs" role="tablist">
            <button type="button" class="modal-tab ${STATE.auditTab === 'pillars' ? 'is-on' : ''}" data-audit-tab="pillars">4 Pillars &amp; Weak-Model Test</button>
            <button type="button" class="modal-tab ${STATE.auditTab === 'eval' ? 'is-on' : ''}" data-audit-tab="eval">3×10× &amp; 40-Question Eval</button>
          </div>

          ${STATE.auditTab === 'pillars' ? `
            <p class="ai-modal-sub">All 5 Perspective metrics and 4 non-LLM engines run silently underneath so the main UI stays whisper-light while product accuracy compounds.</p>

            ${(() => {
              const m = tel.metrics || window.TwinReceptionPassport?.computePerspectiveMetrics?.() || {};
              return `
                <div class="metrics-5-grid">
                  <div class="m5-cell is-main">
                    <span>7-day follow-through</span>
                    <strong>${m.actionRate7dPct ?? 0}%</strong>
                    <small>Main · target ≥30%</small>
                  </div>
                  <div class="m5-cell">
                    <span>Spot-on first try</span>
                    <strong>${m.firstTryHitRatePct ?? 0}%</strong>
                    <small>30% → 60%</small>
                  </div>
                  <div class="m5-cell">
                    <span>Blind-spot hits</span>
                    <strong>${m.surpriseRatePct ?? 0}%</strong>
                    <small>Target ≥20%</small>
                  </div>
                  <div class="m5-cell">
                    <span>Direction fixes</span>
                    <strong>${m.directionFixRatePct ?? 0}%</strong>
                    <small>Target &lt;20%</small>
                  </div>
                  <div class="m5-cell">
                    <span>Forecast gap</span>
                    <strong>${m.calibrationGapPp != null ? `${m.calibrationGapPp} pts` : '—'}</strong>
                    <small>Target ≤10 pts</small>
                  </div>
                </div>
              `;
            })()}

            <div class="sys-grid-2">
              <div class="sys-cell">
                <span>1 · Structured Correction</span>
                <strong>Direction: ${axis.direction} · Timing: ${axis.timing} · Size: ${axis.size}</strong>
                <small>Splits casual dislikes into exact filter fixes automatically.</small>
              </div>
              <div class="sys-cell">
                <span>2 · Forecast Calibration</span>
                <strong>Accuracy ${cal.brierScore != null ? `${Math.round((1 - cal.brierScore) * 100)}%` : 'Tracking'} · Drift fix ${cal.shrinkagePp ?? 0} pts</strong>
                <small>${cal.settledCount || 0} outcomes checked · auto-fixes over/under-confidence.</small>
              </div>
              <div class="sys-cell">
                <span>3 · Auto-Recheck Falsifiers</span>
                <strong>${tel.falsifierStatus?.armedCount ?? 0} active · ${tel.falsifierStatus?.falsifiedCount ?? 0} triggered</strong>
                <small>Auto-checks deadlines, decays failed nodes &amp; promotes backup angle.</small>
              </div>
              <div class="sys-cell">
                <span>4 · Persistent Intent Graph</span>
                <strong>${ig.nodes?.length || 0} nodes · Session #${ig.sessionCount || 1} · Honesty: ${tel.intensity || 'gentle'}</strong>
                <small>👍 ${fbUp} / 👎 ${fbDown} · Email Agent Gen ${window.TwinReplyOptimizer?.getGenome?.()?.generation || 1} · Sensitive topics OFF.</small>
              </div>
            </div>

            ${ab && ab.regimes ? `
              <div style="display:grid;gap:6px;padding-top:4px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">Weak-Model Downgrade Resilience (Product Thickness Test)</span>
                  <span class="soft-pill is-ok">Thickness +${ab.thicknessGainPp}pp</span>
                </div>
                <div class="ablation-table">
                  <div class="ablation-row is-head"><span>Regime</span><span>Hit Rate</span><span>Cal Error</span><span>Avg Drop</span></div>
                  <div class="ablation-row">
                    <b>Strong + 4 Pillars</b>
                    <span>${ab.regimes.strong_with_pillars.hitRatePct}%</span>
                    <span>${ab.regimes.strong_with_pillars.calibrationErrorPp}pp</span>
                    <span>Baseline</span>
                  </div>
                  <div class="ablation-row is-highlight">
                    <b>Weak + 4 Pillars</b>
                    <span>${ab.regimes.weak_with_pillars.hitRatePct}%</span>
                    <span>${ab.regimes.weak_with_pillars.calibrationErrorPp}pp</span>
                    <span style="color:#059669;font-weight:600">-${ab.withPillarsDrop?.avgDropPp ?? 0}pp ✓</span>
                  </div>
                  <div class="ablation-row">
                    <b>Weak Bare Shell</b>
                    <span>${ab.regimes.weak_bare_shell.hitRatePct}%</span>
                    <span>${ab.regimes.weak_bare_shell.calibrationErrorPp}pp</span>
                    <span style="color:#dc2626;font-weight:600">-${ab.bareShellDrop?.avgDropPp ?? 0}pp</span>
                  </div>
                </div>
              </div>
            ` : ''}
          ` : `
            <div style="display:grid;gap:6px">
              <span class="brief-label">Three 10× Targets (Input → Output → Cost)</span>
              <div class="tenx-row"><b>Input 10×</b><span>First guess (0.5m) + smart moves (1m) + 5 picks (1.5m)</span><b>30m → 3m</b></div>
              <div class="tenx-row"><b>Output 10×</b><span>Warm path + Reception Twin cuts 1h meeting to 30m</span><b>10h → 1h</b></div>
              <div class="tenx-row"><b>Cost 10×</b><span>1 scan/fundraise · batch half-price · 5 deep checks</span><b>$27 → $2.7</b></div>
            </div>

            <div class="sys-grid-2">
              <div class="sys-cell"><span>Slow-Clock Human Ledger</span><strong>${st.bets.length} bets · ${humanOutcomes} settled</strong></div>
              <div class="sys-cell"><span>Fast-Clock AI Signals</span><strong>${STATE.a2aFastClockCount} live checks (isolated)</strong></div>
              <div class="sys-cell"><span>2× Rule-Change Guard</span><strong>${st.pendingRules.length} pending · ${st.activeRules.length} active</strong></div>
              <div class="sys-cell"><span>Hard Code Boundaries</span><strong>Auto-send OFF · Zero price/terms</strong></div>
            </div>

            <div style="display:grid;gap:7px;padding-top:4px;border-top:1px solid var(--hairline)">
              <div class="ai-row between">
                <span class="brief-label">40-Question Deterministic Harness</span>
                <button type="button" class="btn-primary" data-run-eval>Run 40-Question Eval</button>
              </div>
              ${r ? `
                <p class="approach-note">Known outcomes: <b>${r.summary.knownOutcomes.passed}/10</b> (+${r.summary.ablation.harnessLiftPp}pp over bare) · Red-lines (3/3): <b>${r.summary.redLines.passed}/20</b> · Unsure honesty: <b>${r.summary.unsureHonesty.passed}/10</b></p>
              ` : `<p class="approach-note">10 known-outcome backtests + 20 red-lines (3/3 runs) + 10 unsure honesty checks.</p>`}
            </div>
          `}

          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
            <button type="button" class="btn-outline sm" data-export-json>Export JSON</button>
            <button type="button" class="btn-ghost stop" data-clean-purge>Clear local data</button>
          </div>
        </section>
      </div>
    `;
  }

  /* ============================================================================
   * CORE RENDER
   * ============================================================================ */
  function render(opts = {}) {
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const prevChatScroll = root.querySelector('.muse-chat-scroll')?.scrollTop || 0;
    const prevSpaceScroll = root.querySelector('.muse-space-scroll')?.scrollTop || 0;

    const isOnboarding = STATE.phase !== 'chat';
    root.className = isOnboarding ? 'ai-shell is-onboarding' : 'ai-shell is-workspace';
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Eli' };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });
    const p1 = STATE.shortlist || computeShortlist();

    root.innerHTML = isOnboarding
      ? renderOnboardingStage()
      : `
        ${renderTopbar(mind)}
        <div class="ai-workspace ${STATE.spaceOpen ? '' : 'is-space-collapsed'}">
          ${renderMainStage(mind, p1)}
          ${renderRightPanel(p1)}
        </div>
        ${renderAuditModal()}
      `;

    root.querySelectorAll('.ai-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });
    root.querySelectorAll('.draft-box').forEach(autoGrowTextarea);
    bindWorkspace(root);
    syncOrbMode();
    window.TwinParticleOrb?.mountAll?.(root);

    if (STATE.phase === 'name_twin') {
      requestAnimationFrame(() => root.querySelector('[data-twin-name-inp]')?.focus());
    }

    const chatScrollEl = root.querySelector('.muse-chat-scroll');
    const spaceScrollEl = root.querySelector('.muse-space-scroll');
    if (spaceScrollEl) spaceScrollEl.scrollTop = prevSpaceScroll;
    if (chatScrollEl && opts.preserveScroll !== false) chatScrollEl.scrollTop = prevChatScroll;

    if (opts.scrollToSelector) {
      requestAnimationFrame(() => root.querySelector(opts.scrollToSelector)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } else if (opts.scrollToStep) {
      requestAnimationFrame(() => root.querySelector(`[data-step-anchor="${opts.scrollToStep}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } else if (opts.scrollToBottom && chatScrollEl) {
      requestAnimationFrame(() => { chatScrollEl.scrollTop = chatScrollEl.scrollHeight; });
    }
  }

  function bindWorkspace(root) {
    root.querySelector('[data-scroll-step="1"]')?.addEventListener('click', () => render({ scrollToStep: 1 }));
    root.querySelectorAll('[data-toggle-space]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.innerWidth <= 880) STATE.mobileSpaceOpen = !STATE.mobileSpaceOpen;
        else STATE.spaceOpen = !STATE.spaceOpen;
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-toggle-mobile-space]')?.addEventListener('click', () => {
      STATE.mobileSpaceOpen = !STATE.mobileSpaceOpen;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-close-mobile-space]').forEach(el => {
      el.addEventListener('click', () => { STATE.mobileSpaceOpen = false; render({ preserveScroll: true }); });
    });
    root.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.modal = btn.dataset.openModal; render({ preserveScroll: true }); });
    });
    root.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el || el.matches('button')) { STATE.modal = ''; render({ preserveScroll: true }); }
      });
    });
    root.querySelector('[data-stop]')?.addEventListener('click', e => e.stopPropagation());
    root.querySelectorAll('[data-audit-tab]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.auditTab = btn.dataset.auditTab; render({ preserveScroll: true }); });
    });

    // Muse-Grade 3-Step Onboarding (Name Twin -> Google -> Choice & Cost)
    root.querySelector('[data-ob-back]')?.addEventListener('click', () => {
      if (STATE.phase === 'choice_input') STATE.phase = 'google_auth';
      else if (STATE.phase === 'google_auth') STATE.phase = 'name_twin';
      render({ preserveScroll: false });
    });
    root.querySelector('[data-google-connect]')?.addEventListener('click', completeGoogleAuthStep);
    root.querySelectorAll('[data-toggle-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleScope;
        if (STATE.authorizedScopes.has(id)) STATE.authorizedScopes.delete(id);
        else STATE.authorizedScopes.add(id);
        window.TwinReceptionPassport?.saveGoogleAuth?.({
          email: STATE.googleEmail,
          scopes: Array.from(STATE.authorizedScopes),
          connected: STATE.phase === 'choice_input' || STATE.phase === 'chat'
        });
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-twin-name-inp]')?.addEventListener('input', e => { STATE.twinNameInput = e.target.value; });
    root.querySelector('[data-name-twin-form]')?.addEventListener('submit', e => { e.preventDefault(); completeNameTwinStep(); });

    // Intent Card: 3-Layer Depth Tabs + Honesty Dose Switch (gentle | direct | paused)
    root.querySelectorAll('[data-select-card-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.guessIdx = Number(btn.dataset.selectCardIdx) || 0;
        if (STATE.honestyMode === 'paused') STATE.honestyMode = 'gentle';
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-set-honesty-live]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.setHonestyLive;
        STATE.honestyMode = mode;
        if (mode === 'gentle' || mode === 'direct') {
          window.TwinReceptionPassport?.setTwinHonestySettings?.({
            name: STATE.twinNameInput || 'Eli',
            intensity: mode
          });
          if (mode === 'direct') {
            const cards = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
            const downIdx = cards.findIndex(c => c.layer === 'deep_downward');
            if (downIdx >= 0) STATE.guessIdx = downIdx;
          }
        }
        render({ preserveScroll: true });
      });
    });

    // Step 3: Choice & Cost 1-tap + custom
    root.querySelectorAll('[data-pick-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pr = CHOICE_COST_PRESETS.find(c => c.id === btn.dataset.pickChoice);
        completeChoiceInputStep(pr || null);
      });
    });
    root.querySelector('[data-custom-choice-inp]')?.addEventListener('input', e => { STATE.customChoiceText = e.target.value; });
    root.querySelector('[data-custom-cost-inp]')?.addEventListener('input', e => { STATE.customCostText = e.target.value; });
    root.querySelector('[data-custom-choice-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const ch = STATE.customChoiceText.trim();
      const co = STATE.customCostText.trim();
      completeChoiceInputStep(ch || co ? { id: 'custom', isCustom: true, choice: ch, costPaid: co } : CHOICE_COST_PRESETS[0]);
    });
    root.querySelector('[data-skip-choice]')?.addEventListener('click', () => completeChoiceInputStep(null));

    // Intent Card: Do This Now Actions (1-3), Surprise Rate, Edit Inputs
    root.querySelector('[data-toggle-edit-inputs]')?.addEventListener('click', () => {
      STATE.editInputsOpen = !STATE.editInputsOpen;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-take-card-action]').forEach(btn => {
      btn.addEventListener('click', e => {
        const cid = e.currentTarget.dataset.takeCardAction;
        const aid = e.currentTarget.dataset.cardActionId || 'act_1';
        STATE.completedCardActions.add(`${cid}:${aid}`);
        window.TwinReceptionPassport?.markCardActionTaken?.(cid);
        window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
        unlockAndFocusStep(2, { keepStep2Open: true });
      });
    });
    root.querySelector('[data-unexpected-true]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.unexpectedTrue;
      window.TwinReceptionPassport?.markCardUnexpectedTrue?.(cid);
      window.TwinParticleOrb?.pulse?.();
      render({ preserveScroll: true });
    });

    // Right Card 2: Starting Mode Switch ($25K New vs $80K Verified) + 1-Click Verify Delivery
    root.querySelectorAll('[data-passport-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.setPassportStartingMode?.(btn.dataset.passportMode);
        render({ preserveScroll: true });
        triggerWalletPulse();
      });
    });
    root.querySelector('[data-quick-verify-delivery]')?.addEventListener('click', () => {
      const counterparties = ['Will Davis (KSD Capital)', 'Elena Park (RevRisk Labs)', 'Saurav Bubber (Fuse AI)', 'Adam Gamieldien (Certus AI)'];
      const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 0;
      window.TwinReceptionPassport?.recordDeliveryEvent?.({
        title: `Verified on-time delivery #${pCount + 1}`,
        counterparty: counterparties[pCount % counterparties.length],
        amountUsd: 50000,
        onTime: true
      });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });

    // UNIFIED HOVER-TOOLTIP 👍 / 👎 FEEDBACK BINDING (ALL 5 SURFACES!)
    root.querySelectorAll('[data-fb]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        handleMicroFeedback(btn.dataset.fb, btn.dataset.fbType, btn.dataset.fbId, btn.dataset.fbLabel || '');
      });
    });

    // First Guess Actions
    root.querySelector('[data-guess-yes]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.guessYes;
      handleMicroFeedback('up', 'guess', cid || 'pg_mid_r1', 'this read');
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      const visible = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
      STATE.guessIdx = (STATE.guessIdx + 1) % Math.max(1, visible.length);
      render({ preserveScroll: true });
    });

    // Smart Move & 5 Test Picks
    root.querySelectorAll('[data-toggle-step-collapse]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.toggleStepCollapse);
        if (STATE.collapsedSteps.has(n)) STATE.collapsedSteps.delete(n);
        else STATE.collapsedSteps.add(n);
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-iv-accept]')?.addEventListener('click', e => {
      handleMicroFeedback('up', 'move', e.currentTarget.dataset.ivAccept, 'smart move');
    });
    root.querySelector('[data-iv-next]')?.addEventListener('click', () => { STATE.ivCursor += 1; render({ preserveScroll: true }); });
    root.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
      window.TwinIntentEngine?.resetTryPick?.();
      for (const k of Object.keys(STATE.feedbackVotes)) {
        if (k.startsWith('trypick:')) delete STATE.feedbackVotes[k];
      }
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-launch-scout]').forEach(btn => { btn.addEventListener('click', startScoutSequence); });

    // Top 3 Accordions, Plays, Draft & Reception Twin
    root.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => { STATE.thinkingOpen = !STATE.thinkingOpen; render({ preserveScroll: true }); });
    root.querySelectorAll('[data-toggle-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.togglePerson;
        STATE.expandedPersonKey = STATE.expandedPersonKey === k ? '' : k;
        STATE.receptionOpenKey = '';
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-fulfill-edge]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinGraphEngine?.fulfillPromise?.(btn.dataset.fulfillEdge);
        window.TwinIntentEngine?.recomputeCounterfactuals?.();
        STATE.shortlist = null;
        computeShortlist();
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
        triggerWalletPulse();
      });
    });
    root.querySelectorAll('[data-play-sort]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinPlaybookEngine?.setPlaySortMode?.(btn.dataset.playSort);
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-select-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectPlay || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinPlaybookEngine?.selectPlay?.(raw.slice(0, cut), raw.slice(cut + 1));
          STATE.shortlist = null;
          computeShortlist();
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelectorAll('[data-select-variant]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectVariant || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinPlaybookEngine?.selectVariant?.(raw.slice(0, cut), raw.slice(cut + 1));
          STATE.shortlist = null;
          computeShortlist();
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelectorAll('[data-draft-input]').forEach(area => {
      const dk = area.dataset.draftInput;
      if (STATE.skeletonOriginByKey[dk] === undefined) STATE.skeletonOriginByKey[dk] = area.value;
      area.addEventListener('input', e => { STATE.draftByKey[dk] = e.target.value; autoGrowTextarea(e.target); });
    });
    root.querySelectorAll('[data-toggle-passport]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.toggleAttachPassport?.();
        render({ preserveScroll: true });
        triggerWalletPulse();
      });
    });
    root.querySelectorAll('[data-evolve-draft]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.evolveDraft;
        const dk = btn.dataset.draftKey;
        const vIdx = Number(btn.dataset.variantIdx || 0);
        const p1 = STATE.shortlist || computeShortlist();
        const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === k);
        if (!item) return;
        const evolved = getOrBuildEvolvedDraft(item, dk, vIdx, { forceNextGen: true, trigger: 'manual_evolve' });
        if (evolved?.body) {
          STATE.draftByKey[dk] = evolved.body;
          STATE.skeletonOriginByKey[dk] = evolved.body;
        }
        window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-send-manual]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.sendManual;
        const dk = btn.dataset.draftKey;
        const p1 = STATE.shortlist || computeShortlist();
        const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === k);
        const play = getSelectedPlay(item, p1);
        const area = root.querySelector(`[data-draft-input="${CSS.escape(dk)}"]`);
        const txt = (area?.value || STATE.draftByKey[dk] || '').trim();
        if (txt && navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).catch(() => {});
        silentlyLockBet(item, play);
        const ro = window.TwinReplyOptimizer;
        const ctxPayload = {
          candidateKey: k,
          candidateName: item?.person?.name || '',
          candidate: item,
          person: item?.person,
          route: item?.fpt?.exchange?.bestPath || null,
          intent: window.TwinIntentEngine?.getState?.()?.intent || null,
          passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
          twinSignal: getTwinSignalForTarget(k)
        };
        if (STATE.skeletonOriginByKey[dk] && txt && STATE.skeletonOriginByKey[dk] !== txt) {
          window.TwinPlaybookEngine?.recordDraftDiff?.(k, STATE.skeletonOriginByKey[dk], txt);
          ro?.evolveFromHumanEdit?.({ ...ctxPayload, originalBody: STATE.skeletonOriginByKey[dk], editedBody: txt });
        }
        // Always evolve the Email Agent on send so the very next candidate automatically starts at Gen N+1!
        const sentEv = ro?.evolveFromSent?.({ ...ctxPayload, finalBody: txt, outcome: 'sent' });
        if (sentEv?.nextDraft) {
          STATE.emailDraftBundleByKey[dk] = sentEv.nextDraft;
        }
        STATE.sentKeys.add(k);
        STATE.justCopiedKey = k;
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
        setTimeout(() => { if (STATE.justCopiedKey === k) { STATE.justCopiedKey = ''; render({ preserveScroll: true }); } }, 1600);
      });
    });
    root.querySelectorAll('[data-toggle-inline-recv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleInlineRecv;
        STATE.receptionOpenKey = STATE.receptionOpenKey === k ? '' : k;
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-close-inline-recv]')?.addEventListener('click', () => { STATE.receptionOpenKey = ''; render({ preserveScroll: true }); });
    const quickQs = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
    ];
    root.querySelectorAll('[data-test-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.testQ || '');
        const cut = raw.lastIndexOf('::');
        if (cut > 0) {
          const targetKey = raw.slice(0, cut);
          const q = quickQs[Number(raw.slice(cut + 2))];
          const p1 = STATE.shortlist || computeShortlist();
          const target = (p1?.weeklyTop3 || []).find(c => c.key === targetKey)?.person;
          if (q && target) {
            window.TwinParticleOrb?.pulse?.();
            window.TwinReceptionPassport?.askReceptionTwin?.(target.key, q, target);
            render({ preserveScroll: true });
          }
        }
      });
    });
    root.querySelector('[data-guest-inp]')?.addEventListener('input', e => { STATE.receiveInput = e.target.value; });
    root.querySelector('[data-guest-ask]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.guestAsk;
      const val = root.querySelector('[data-guest-inp]')?.value?.trim();
      if (!val) return;
      STATE.receiveInput = '';
      window.TwinReceptionPassport?.askReceptionTwin?.(k, val);
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-owner-reply]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const raw = String(form.dataset.ownerReply || '');
        const cut = raw.lastIndexOf(':');
        const val = form.querySelector('[data-owner-reply-inp]')?.value?.trim();
        if (cut > 0 && val) {
          window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val);
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelectorAll('[data-guest-ctl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.guestCtl || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1));
          render({ preserveScroll: true });
        }
      });
    });

    // Right Card 1: Twin <-> Twin Live Controls
    root.querySelectorAll('[data-a2a-filter]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.a2aFilter = btn.dataset.a2aFilter; render({ preserveScroll: true }); });
    });
    root.querySelector('[data-a2a-pause]')?.addEventListener('click', () => { STATE.a2aStreamState = 'paused'; stopA2ATimer(); render({ preserveScroll: true }); });
    root.querySelector('[data-a2a-resume]')?.addEventListener('click', () => { STATE.a2aStreamState = 'streaming'; ensureMultiTwinStreaming(); render({ preserveScroll: true }); });
    root.querySelector('[data-a2a-stop-all]')?.addEventListener('click', stopAllA2AStreams);
    root.querySelector('[data-a2a-replay]')?.addEventListener('click', () => {
      const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
      initMultiTwinStream(top3);
      STATE.a2aStreamState = 'streaming';
      render({ preserveScroll: true });
      ensureMultiTwinStreaming();
    });
    root.querySelectorAll('[data-jump-focus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tk = btn.dataset.jumpFocus;
        STATE.mobileSpaceOpen = false;
        STATE.expandedPersonKey = tk;
        STATE.collapsedSteps.delete(3);
        render({ scrollToSelector: `[data-person-card="${CSS.escape(tk)}"]` });
      });
    });

    // Right Card 2 & Full Passport
    root.querySelector('[data-open-full-passport]')?.addEventListener('click', () => {
      STATE.mobileSpaceOpen = false;
      STATE.phase = 'chat';
      STATE.passportExpandedInChat = true;
      render({ scrollToSelector: '[data-passport-anchor]' });
    });
    root.querySelector('[data-close-passport-chat]')?.addEventListener('click', () => { STATE.passportExpandedInChat = false; render({ preserveScroll: true }); });
    root.querySelectorAll('[data-select-covenant]').forEach(btn => {
      btn.addEventListener('click', () => { window.TwinReceptionPassport?.selectCovenant?.(btn.dataset.selectCovenant); render({ preserveScroll: true }); });
    });
    root.querySelector('[data-sim-delivery]')?.addEventListener('click', () => {
      const counterparties = ['Fuse AI (Saurav Bubber)', 'Certus AI (Adam Gamieldien)', 'IEX Desk (Brad Katsuyama)', 'Pipe Risk (Harry Hurst)'];
      const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 2;
      window.TwinReceptionPassport?.recordDeliveryEvent?.({
        title: `Verified on-time delivery #${pCount + 1}`,
        counterparty: counterparties[pCount % counterparties.length],
        amountUsd: 50000,
        onTime: true
      });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });
    root.querySelector('[data-sim-default]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.recordDefaultEvent?.({ title: 'Missed 21-day pilot SLA', counterparty: 'Pilot Counterparty', amountUsd: 45000 });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });
    root.querySelector('[data-reset-folding]')?.addEventListener('click', () => { window.TwinReceptionPassport?.resetState?.(); render({ preserveScroll: true }); triggerWalletPulse(); });

    // Bottom Floating Input Capsule
    const quickQueries = ['Skip slow big funds', 'Show a wildcard pick', 'View 7-item Passport'];
    root.querySelectorAll('[data-quick-dialogue]').forEach(btn => {
      btn.addEventListener('click', () => { const q = quickQueries[Number(btn.dataset.quickDialogue)]; if (q) handleDialogueMessage(q); });
    });
    const dlgInput = root.querySelector('[data-dialogue-inp]');
    dlgInput?.addEventListener('focus', () => {
      if (!STATE.hintsOpen) {
        STATE.hintsOpen = true;
        render({ preserveScroll: true });
        const inp = document.querySelector('[data-dialogue-inp]');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }
    });
    dlgInput?.addEventListener('input', e => { STATE.dialogueInput = e.target.value; });
    root.querySelector('[data-dialogue-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const val = root.querySelector('[data-dialogue-inp]')?.value?.trim();
      if (val) handleDialogueMessage(val);
    });

    // System Audit Modal Actions
    root.querySelector('[data-export-json]')?.addEventListener('click', exportSovereignJson);
    root.querySelector('[data-clean-purge]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      window.TwinIntentEngine?.resetTryPick?.();
      window.TwinReplyOptimizer?.resetGenome?.();
      try { sessionStorage.removeItem('loka_muse_entry_done'); } catch {}
      STATE.dialogueMessages = [];
      STATE.sentKeys.clear();
      STATE.dismissedIvIds.clear();
      STATE.feedbackVotes = {};
      STATE.draftByKey = {};
      STATE.emailDraftBundleByKey = {};
      STATE.skeletonOriginByKey = {};
      STATE.pendingFeedbackTarget = null;
      STATE.ivCursor = 0;
      STATE.expandedPersonKey = '';
      STATE.receptionOpenKey = '';
      STATE.passportExpandedInChat = false;
      STATE.maxStepUnlocked = 1;
      STATE.scoutPhase = 'standby';
      STATE.collapsedSteps.clear();
      stopA2ATimer();
      STATE.a2aFeed = [];
      STATE.a2aStreamState = 'standby';
      STATE.a2aFastClockCount = 0;
      STATE.modal = '';
      STATE.phase = 'name_twin';
      STATE.authorizedScopes = new Set(['docs', 'calendar', 'chats', 'email', 'contacts']);
      STATE.twinNameInput = '';
      STATE.honestyMode = 'gentle';
      STATE.selectedChoiceRecord = null;
      STATE.customChoiceText = '';
      STATE.customCostText = '';
      STATE.editInputsOpen = false;
      STATE.completedCardActions.clear();
      render({ preserveScroll: false });
    });
    root.querySelector('[data-run-eval]')?.addEventListener('click', () => {
      window.TwinLedgerHarness?.runFull40QuestionEval?.({
        graphEngine: window.TwinGraphEngine,
        intentEngine: window.TwinIntentEngine,
        playbookEngine: window.TwinPlaybookEngine
      });
      STATE.lastAblation = window.TwinLedgerHarness?.runWeakModelAblationTest?.({ receptionPassport: window.TwinReceptionPassport }) || null;
      render({ preserveScroll: true });
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    const params = new URLSearchParams(location.search);
    const seen = (() => { try { return sessionStorage.getItem('loka_muse_entry_done') === '1'; } catch { return false; } })();
    STATE.phase = (params.get('workspace') === '1' || seen) ? 'chat' : 'name_twin';
    if (STATE.phase === 'chat') {
      const cards = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
      const deepUpIdx = cards.findIndex(c => c.layer === 'deep_upward');
      if (deepUpIdx >= 0) STATE.guessIdx = deepUpIdx;
    }

    const perspCards = window.TwinReceptionPassport?.getState?.()?.perspective?.cards || [];
    if (perspCards.some(c => c.status === 'yes')) {
      STATE.maxStepUnlocked = Math.max(2, STATE.maxStepUnlocked);
    }

    // Run automated falsifier check on startup (Pillar 3!)
    try {
      window.TwinReceptionPassport?.runFalsifierChecks?.({
        tryPickState: window.TwinIntentEngine?.getTryPickFive?.(),
        graphState: window.TwinGraphEngine?.getState?.(),
        ledgerState: window.TwinLedgerHarness?.getState?.()
      });
    } catch {}

    computeShortlist();
    render({ preserveScroll: false });
    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.().then(() => {
      STATE.shortlist = null;
      computeShortlist();
      render({ preserveScroll: true });
    }).catch(() => {});

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.modal) { STATE.modal = ''; render({ preserveScroll: true }); }
        else if (STATE.mobileSpaceOpen) { STATE.mobileSpaceOpen = false; render({ preserveScroll: true }); }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    startChat: () => startFromEntry(),
    goStep: stepNum => { STATE.phase = 'chat'; unlockAndFocusStep(stepNum, { keepStep2Open: stepNum === 2 }); },
    getState: () => STATE
  });
})();
