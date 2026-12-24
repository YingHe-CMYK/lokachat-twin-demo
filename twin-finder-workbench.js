/* LokaChat AI Twin · Meta Muse Daylight Workbench (v12 · 100% English)
 * - Full-Bleed Muse 2-Step Guided Home Onboarding (148px Orb -> 10s Context Pick -> 0.9s Resonance)
 * - Breathable Left Chatbot Stream (Trimmed Guess Card, Featherlight 1-Line Tweak, Single Smart Move Deck,
 *   Try-Pick 5, Top 3 Reach-Path Accordions + 6-Field Playbooks + Draft Openers + Reception Twin, On-Demand 7-Field Passport)
 * - Strictly 2 Cards on the Right Rail: [Top Dominant] Twin <-> Twin Live Broadcast + [Bottom Compact] Trust Passport & Limit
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
   * 100% PLAIN-ENGLISH COPY KIT (Concrete, Human, Zero Textbook Jargon)
   * ============================================================================ */
  const ONBOARD_GOALS = [
    {
      id: 'lead_buyer',
      title: 'Find a hands-on lead buyer',
      sub: 'Someone who reads real bills, not just decks',
      wantText: 'An operator or institutional buyer who has actually bought subscription cash flows and knows how to read raw billing sheets.'
    },
    {
      id: 'operating_partner',
      title: 'Find a real operating partner',
      sub: 'People who’ve built and scaled this before',
      wantText: 'A hands-on founder or operator who has scaled B2B recurring revenue and billing systems firsthand.'
    },
    {
      id: 'warm_customers',
      title: 'Get warm intros to key customers',
      sub: 'Skip cold outreach through people who trust you',
      wantText: 'Decision-makers we can reach through warm 1-hop introductions from people who already vouch for our work.'
    }
  ];

  const ONBOARD_CLUES = [
    { id: 'emails', label: 'Recent emails & notes' },
    { id: 'calendar', label: 'Calendar & meetings' },
    { id: 'contacts', label: 'Trusted contacts' }
  ];

  const GUESS_EN_BY_LAYER = {
    mid: {
      layerLabel: 'First guess',
      headline: 'You don’t want another slide-deck investor — you want someone who has actually bought subscription cash flows and knows how to read raw billing sheets.',
      evidence: 'Over the past 6 weeks, you looked up two real buyers closely, then closed both tabs without sending a single cold email.',
      falsifier: 'Fewer than 4 of the next 5 test picks feel worth meeting.'
    },
    deep_upward: {
      layerLabel: 'You’re aiming too small',
      headline: 'You’ve been talking to small advisors because big buyers feel too early — but your 40-company billing check already passes their real bar.',
      evidence: 'You opened two top-tier buyer profiles twice and stopped, then spent your week with smaller middlemen.',
      falsifier: 'Two real buyers read your 1-page billing check and neither asks a follow-up within two weeks.'
    },
    route: {
      layerLabel: 'Cleanest door',
      headline: 'The best way to reach Harry isn’t a clever cold email — it’s sending Will Davis the cleaned billing sheet you promised two weeks ago, with zero ask attached.',
      evidence: 'Will already said he’d check with Harry once he sees the cleaned numbers.',
      falsifier: 'Will doesn’t reply within 14 days — then we switch straight to a direct operator route.'
    }
  };

  const IV_EN_BY_ID = {
    cf_fulfill_overdue: {
      cat: 'Give first',
      where: 'Before asking anyone for an intro, send Will Davis (KSD Capital) the 40-company billing sheet you promised two weeks ago — with zero ask attached.',
      impact: 'Will’s odds of making the intro jump from 62% to 92%, lifting your end-to-end odds from 14% to 21% (+7%) and moving your trust from Talk to Intro.',
      cost: 'Half a day to clean up the sheet, and holding off on any ask in that message.',
      falsifier: 'Will doesn’t reply within 14 days, or still passes on asking Harry.'
    },
    cf_flip_direct_to_counterparty: {
      cat: 'Better door',
      where: 'Skip cold-emailing the headline target. Go through Will Davis — a buyer they already work with — for a one-line warm check.',
      impact: 'First-meeting odds jump from 24% (cold) to 68% (warm 1-hop intro), adding +18% overall.',
      cost: 'Uses one warm favor from Will and adds about 4 days up front.',
      falsifier: 'Will hasn’t sent a quick one-line check within two weeks.'
    },
    cf_three_party_ring: {
      cat: 'Better order',
      where: 'Trade your anonymized 40-company billing drop-off data with Elena Park (RevRisk Labs) for a short independent sign-off before meeting big buyers.',
      impact: 'Clears doubts about self-reported numbers up front, lifting second-meeting odds from 42% to 68% (+9%).',
      cost: 'Adds 5–7 days and means sharing anonymized billing data with an outside reviewer.',
      falsifier: 'Buyers see Elena’s sign-off and still pass over data trust.'
    },
    cf_story_cohort_review: {
      cat: 'Better opener',
      where: 'Don’t pitch money or terms in message #1. Ask for 15 minutes to poke holes in your 1-page billing breakdown together.',
      impact: 'Fits where trust actually stands today — boosts second-meeting odds by +14% and burns zero goodwill if they pass.',
      cost: 'Pushes pricing and deal-size talk back by 1–2 weeks.',
      falsifier: 'You review the 1-page breakdown and they never ask about your project or next step.'
    },
    cf_far_reference_node: {
      cat: 'Wildcard angle',
      where: 'Stop chasing the single biggest check. Win one respected operator first — once they say yes, 3 other buyers will follow.',
      impact: 'Puts the best-connected operator at #1 and lifts follow-on buyer interest by +22%.',
      cost: 'Smaller first check ($1M–$2M) and 2–3 extra weeks before larger checks follow.',
      falsifier: '90 days after working together, that anchor name hasn’t pulled in a single follow-on buyer.'
    },
    cf_terms_pilot_tranche: {
      cat: 'Lower friction',
      where: 'Don’t ask for a full commitment on day one. Offer a 21-day small test run using a read-only billing feed and weekly check-ins.',
      impact: 'Skips slow big-check committee approval and gets you into live testing faster (+12%).',
      cost: 'Half the starting size, with expansion tied to proving results in 21 days.',
      falsifier: 'Even with a low-risk 21-day test on the table, they stay silent for over 3 weeks.'
    }
  };

  const TRYPICK_EN_BY_KEY = {
    'exchange:pipe:harry-hurst': 'Co-founded Pipe — built direct banking & billing feeds so big buyers could bid on subscription cash flows. Warm 1-hop path via Will Davis.',
    'fuseai.com|saurav-bubber': 'Co-founder & CEO at Fuse AI · helped scale Deel from $50M to $600M+ ARR. Lives inside real buyer signals and fast revenue ops.',
    'certus-ai.com|adam-gamieldien': 'Co-founder & CRO at Certus AI (YC) · connects live POS billing across Toast, Square & Clover. Hands-on operator who closed dozens of deals directly.',
    'exchange:acquire-com:andrew-gazdecki': 'Founded Acquire.com — grew a two-sided SaaS marketplace from scratch by checking real proof-of-funds before letting buyers in.',
    'exchange:flippa-com:dave-slutzkin': 'Founded Flippa.com — built direct checks against raw ad and payment accounts to catch fake revenue claims fast.',
    'exchange:iex:brad-katsuyama': 'Co-founded IEX — won skeptical institutional desks onto a brand-new exchange by proving fair execution before scaling volume.',
    'exchange:uniswap:hayden-adams': 'Wildcard pick: Created Uniswap from a single $30K liquidity provider — testing whether cold-start liquidity builders fit your radar.'
  };

  const TOP3_EN_BY_SLUG = {
    'harry-hurst': {
      fit: 'Built Pipe’s exact subscription-bidding playbook — knows where good-looking recurring bills actually break.',
      path: 'Warm 1-hop intro via Will Davis (KSD Capital), who bought receivables on Pipe. Send Will’s promised sheet first.',
      timing: 'Twin check confirmed: Q4 is full, fresh Q1 review slots open second week of January.',
      drafts: [
        'Hi Harry — I’m sending Will Davis the cleaned 40-company subscription billing sheet we worked on, and he suggested you’d have the sharpest eye for it.\n\nWe spotted 3 spots where accounts with clean top-line MRR still dropped off fast once live payment rails were checked. Not pitching a deal or terms — would you be up for a quick 15-minute call in mid-January to poke holes in the 1-page breakdown?',
        'Hi Harry — followed your Alex Danco interview closely on what unlocked Pipe’s first real institutional bids.\n\nWe just finished auditing 40 recurring-revenue billing streams and are running a bounded 21-day read-only feed test with our first risk reviewers. Would love 15 minutes in January to hear which early red flag made you pass on an otherwise strong account.'
      ]
    },
    'saurav-bubber': {
      fit: 'Scaled Deel’s revenue ops from $50M to $600M+ ARR and now runs Fuse AI — spots real buyer intent vs. noise immediately.',
      path: 'Direct verified operator channel, backed by your Trust Passport (2 on-time deliveries, 0 missed).',
      timing: 'Twin check confirmed: Actively reviewing Q1 data partnerships and pilot benchmarks right now.',
      drafts: [
        'Hi Saurav — saw your path from Deel’s $50M→$600M+ GTM ops run to building Fuse AI.\n\nWe just audited 40 subscription companies’ live billing streams and found a surprisingly tight link between early payment friction and churn — stuff that never shows up in CRM notes. Not pitching anything; would you be open to swapping 15 minutes on our 1-page findings this month?',
        'Hi Saurav — you know better than anyone how noisy self-reported buyer intent gets at scale.\n\nWe built a lightweight 21-day read-only billing test that flags high-retention accounts from actual payment flow. Would love 15 minutes to compare notes on what signals your team actually trusts.'
      ]
    },
    'adam-gamieldien': {
      fit: 'CRO at Certus AI with live Toast/Square/Clover billing data — closed dozens of real SMB deals by hand before YC.',
      path: 'Direct verified YC founder channel, paired with your 1-page billing anomaly breakdown.',
      timing: 'Twin check confirmed: Open to a 20-minute Q1 peer review on real payment-feed drop-offs.',
      drafts: [
        'Hi Adam — loved the story behind Certus AI coming straight out of watching restaurant orders slip through missed calls.\n\nWe’ve been auditing 40 recurring-billing businesses on raw payment feeds (similar to the Toast/Square/Clover data you sit on) and found 3 clear failure patterns in sub-$2M accounts. No pitch — would you have 15 minutes in January to trade notes on our 1-page breakdown?',
        'Hi Adam — building directly on top of Toast and Square gives you a cleaner view of real SMB cash flow than almost anyone.\n\nWe’re putting together a short 21-day read-only billing benchmark with hands-on operators and would love your take on what breaks first when verifying small-business revenue.'
      ]
    }
  };

  const PLAY_EN_MAP = {
    review_first: {
      title: 'Review 1-page breakdown',
      hint: 'Best upside · Zero favor burned',
      upside: 'Opens a path toward a ~$10M buyer line',
      downside: 'Zero goodwill lost — easy, clean exit if they pass',
      horizon: 'Clear signal in 14 days'
    },
    small_pilot: {
      title: '21-day small test run',
      hint: 'Highest odds of yes',
      upside: 'Lands a ~$2.5M test run plus real proof you can show others',
      downside: 'Smaller starting size — prove results in 21 days first',
      horizon: 'Live results in 21 days'
    },
    direct_anchor: {
      title: 'Ask for lead spot directly',
      hint: 'All in one step · Higher risk',
      upside: 'Locks in a $10M+ anchor buyer right away',
      downside: 'If they say no, that warm intro line is spent',
      horizon: 'Decision in ~30 days'
    }
  };

  const A2A_SCRIPTS_EN = {
    'harry-hurst': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi — I’m Nora, an AI twin representing the founder. Checking Q1 timing and fit only. No pricing, valuation, or deal terms.', citation: 'Approved Brief v1.4' },
      { type: 'ask', typeLabel: 'Ask', from: 'your_twin', text: 'Does Harry have room in January for a 15-min peer look at a 40-company subscription billing check? Will Davis already knows the numbers.', citation: 'Timing & route check' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'I’m Harry’s screening twin. Q4 is packed, but he opens fresh review slots the second week of January. He only takes raw billing data — no pitch decks.', citation: 'Approved Q1 Calendar Note' },
      { type: 'judge', typeLabel: 'Fit Check', from: 'their_twin', text: 'Good fit for a 15-min breakdown review. Verified record (2 on-time deliveries, 0 disputes) clears his bar. Any pilot or terms stay human-to-human.', citation: 'Passport Verified · Fit' },
      { type: 'handoff', typeLabel: 'Hand Back', from: 'relay', text: 'Both twins marked Fit (5/5 turns · 0 boundary issues). Mid-Jan window confirmed — handed back to you to send the first note.', citation: 'Ready for you' }
    ],
    'saurav-bubber': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi — I’m Nora, the founder’s AI twin. Checking whether Saurav is open to a quick peer swap on live billing vs. buyer signals. No commercial terms.', citation: 'Approved Brief v1.4' },
      { type: 'ask', typeLabel: 'Ask', from: 'your_twin', text: 'Is Saurav looking at fresh payment-flow signals for Fuse AI this quarter, and does a 1-page audit of 40 SaaS accounts fit his radar?', citation: 'Focus & timing check' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'I’m Saurav’s screening twin. Yes — he’s actively comparing real payment signals against CRM noise this month. Short, concrete numbers get fast replies.', citation: 'Approved Q1 Focus Note' },
      { type: 'judge', typeLabel: 'Fit Check', from: 'their_twin', text: 'Strong fit for a 15-min operator swap. Your on-time delivery record checks out. Any partnership or scope talk is strictly between you two directly.', citation: 'Passport Verified · Fit' },
      { type: 'handoff', typeLabel: 'Hand Back', from: 'relay', text: 'Both twins marked Fit (5/5 turns · 0 boundary issues). Open window right now — handed back to you to write the first note.', citation: 'Ready for you' }
    ],
    'adam-gamieldien': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi — I’m Nora, an AI twin for the founder. Just checking if Adam has space for a quick peer chat on live SMB payment feeds. Zero pitch or terms.', citation: 'Approved Brief v1.4' },
      { type: 'ask', typeLabel: 'Ask', from: 'your_twin', text: 'Since Certus AI connects live Toast, Square, and Clover feeds, would Adam be up for a 15-min swap on our 3 small-account drop-off findings?', citation: 'Overlap & timing check' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'I’m Adam’s screening twin. He’s heads-down on restaurant rollouts this week, with open founder-swap slots starting next Tuesday. Loves real POS numbers.', citation: 'Approved Calendar Note' },
      { type: 'judge', typeLabel: 'Fit Check', from: 'their_twin', text: 'Clear fit for a founder-to-founder data swap. Trust Passport verified (0 disputes). Any next steps or agreements stay strictly human-to-human.', citation: 'Passport Verified · Fit' },
      { type: 'handoff', typeLabel: 'Hand Back', from: 'relay', text: 'Both twins marked Fit (5/5 turns · 0 boundary issues). Slots open next Tuesday — handed back to you to send the first message.', citation: 'Ready for you' }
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
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: `Hi — I’m Nora, an AI twin for the founder. Checking Q1 fit and timing with ${first} only. No pricing or deal terms.`, citation: 'Approved Brief v1.4' },
      { type: 'ask', typeLabel: 'Ask', from: 'your_twin', text: `Does ${first} have 15 minutes this month to trade notes on our 40-company live billing breakdown?`, citation: 'Timing & fit check' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: `I’m ${first}’s screening twin at ${org}. Open to concrete data swaps — prefers a 1-page breakdown over slide decks.`, citation: 'Approved Focus Note' },
      { type: 'judge', typeLabel: 'Fit Check', from: 'their_twin', text: 'Clear fit for a short operator review. Trust Passport verified (0 disputes). Any terms stay strictly human-to-human.', citation: 'Passport Verified · Fit' },
      { type: 'handoff', typeLabel: 'Hand Back', from: 'relay', text: 'Both twins marked Fit (5/5 turns · 0 boundary issues). Handed back to you to send the first message.', citation: 'Ready for you' }
    ];
  }

  function classifyCorrectionAxis(text) {
    const s = String(text || '');
    if (/soon|week|month|q1|q2|jan|feb|timing|now|wait|fast|later|quarter/i.test(s)) return 'timing';
    if (/\$|\bm\b|\bk\b|size|check|small|big|pilot|amount|million|budget/i.test(s)) return 'size';
    return 'direction';
  }

  const STATE = {
    // Muse Guided Home Onboarding
    viewMode: 'onboarding',       // 'onboarding' | 'workspace'
    onboardStep: 1,               // 1 (Welcome) | 2 (10s Context Pick) | 3 (0.9s Resonance)
    onboardGoalId: 'lead_buyer',
    onboardCustomGoal: '',
    onboardClues: new Set(['emails', 'calendar', 'contacts']),
    onboardWakePhase: 1,
    // Left Chat Incremental Flow
    maxStepUnlocked: 1,
    collapsedSteps: new Set(),
    passportExpandedInChat: false,
    guessIdx: 0,
    tweakOpen: false,
    tweakText: '',
    ivCursor: 0,
    dismissedIvIds: new Set(),
    tryPickRejectKey: '',
    tryPickRejectNote: '',
    scoutPhase: 'standby',        // 'standby' | 'scouting' | 'ready'
    scoutStep: 0,
    scoutTimers: [],
    thinkingOpen: false,
    expandedPersonKey: '',
    draftByKey: {},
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
    // Bottom Input & Custom Messages
    dialogueInput: '',
    hintsOpen: false,
    dialogueMessages: [],
    // Shell Controls
    spaceOpen: true,
    mobileSpaceOpen: false,
    shortlist: null,
    modal: '',                    // '' | 'audit'
    mounted: false
  };

  function shouldActivate() {
    return new URLSearchParams(location.search).get('legacy') !== '1';
  }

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
      setTimeout(() => el.classList.remove('is-pulsing'), 920);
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
    if (level === 'give') return 'Deal-ready';
    if (level === 'lend') return 'Intro-ready';
    return 'Talk-first';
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
    if (STATE.onboardStep === 3 || STATE.scoutPhase === 'scouting') orb.setState('thinking');
    else if (STATE.a2aStreamState === 'streaming' || STATE.receptionOpenKey) orb.setState('receiving');
    else orb.setState('idle');
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(92, Math.min(210, el.scrollHeight)) + 'px';
  }

  /* ============================================================================
   * MUSE ONBOARDING -> WORKSPACE TRANSITION
   * ============================================================================ */
  function finishOnboarding(skip = false) {
    try { sessionStorage.setItem('loka_muse_onboard_done', '1'); } catch {}
    if (!skip) {
      const custom = STATE.onboardCustomGoal.trim();
      const chosen = ONBOARD_GOALS.find(g => g.id === STATE.onboardGoalId);
      const wantToSet = custom || chosen?.wantText;
      if (wantToSet) window.TwinIntentEngine?.updateIntentFields?.({ want: wantToSet });
      STATE.onboardStep = 3;
      STATE.onboardWakePhase = 1;
      syncOrbMode();
      window.TwinParticleOrb?.pulse?.({ strength: 0.9 });
      render({ preserveScroll: false });
      setTimeout(() => {
        STATE.onboardWakePhase = 2;
        render({ preserveScroll: false });
      }, 450);
      setTimeout(() => {
        STATE.viewMode = 'workspace';
        STATE.onboardStep = 1;
        STATE.shortlist = null;
        computeShortlist();
        syncOrbMode();
        render({ preserveScroll: false });
      }, 920);
      return;
    }
    STATE.viewMode = 'workspace';
    STATE.onboardStep = 1;
    computeShortlist();
    render({ preserveScroll: false });
  }

  /* ============================================================================
   * SCOUTING & AUTOMATIC RIGHT-PANEL TWIN ⇄ TWIN LIVE BROADCAST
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

    const t1 = setTimeout(() => { STATE.scoutStep = 2; render({ preserveScroll: true }); }, 360);
    const t2 = setTimeout(() => { STATE.scoutStep = 3; render({ preserveScroll: true }); }, 720);
    const t3 = setTimeout(() => {
      STATE.shortlist = null;
      const p1 = computeShortlist();
      STATE.scoutPhase = 'ready';
      initMultiTwinStream(p1?.weeklyTop3 || []);
      STATE.a2aStreamState = 'streaming';
      syncOrbMode();
      window.TwinParticleOrb?.pulse?.({ strength: 0.78 });
      render({ scrollToStep: 3 });
      ensureMultiTwinStreaming();
    }, 1080);

    STATE.scoutTimers = [t1, t2, t3];
  }

  /* ============================================================================
   * RIGHT CARD 1: MULTI-TWIN CONCURRENT LIVE BROADCAST (760ms Zero-Flicker!)
   * ============================================================================ */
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

    // Zero-flicker partial DOM prepend so right-panel Particle Orbs & Optical Beam never reset!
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
   * NATURAL-LANGUAGE DIALOGUE HANDLER
   * ============================================================================ */
  function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    pushDialogue('user', text);
    STATE.dialogueInput = '';
    STATE.hintsOpen = false;
    window.TwinParticleOrb?.pulse?.();

    const low = text.toLowerCase();
    const ie = window.TwinIntentEngine;
    const pb = window.TwinPlaybookEngine;

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no)\s+(.+)$/i);
    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?]+$/, '');
      const curAvoid = ie?.getState?.()?.intent?.avoid || [];
      const nextAvoid = [targetTerm, ...curAvoid.filter(a => a.toLowerCase() !== targetTerm.toLowerCase())];
      ie?.updateIntentFields?.({ avoidText: nextAvoid.join('; ') });
      pushDialogue('nora', `Got it — Nora excluded “${targetTerm}” and is re-scoring your Top 3.`);
      startScoutSequence();
    } else if (/highest odds|higher odds|prob\b|safest/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      pushDialogue('nora', 'Switched to highest-odds plays and refreshed your Top 3.');
      startScoutSequence();
    } else if (/wildcard|another move|smart move|gut check|try.?pick/.test(low)) {
      pushDialogue('nora', 'Reopened your smart moves and 5-person gut check above.');
      unlockAndFocusStep(2, { keepStep2Open: true });
    } else if (/passport|limit|rules|folding|deliver/.test(low)) {
      STATE.passportExpandedInChat = true;
      pushDialogue('nora', 'Opened your full 7-item Trust Passport and limit rules below.');
      render({ scrollToSelector: '[data-passport-anchor]' });
    } else if (/warmest|warm path|intro/.test(low)) {
      pushDialogue('nora', 'Harry Hurst (Pipe) is your warmest path via Will Davis — send Will’s promised billing sheet first to lift your odds to 21%.');
      if (STATE.scoutPhase !== 'ready') startScoutSequence();
      else render({ scrollToBottom: true });
    } else {
      ie?.updateIntentFields?.({ want: text });
      window.TwinReceptionPassport?.nextGuessRound?.();
      pushDialogue('nora', 'Got it — Nora updated your direction and is re-scoring your list.');
      startScoutSequence();
    }
  }

  function exportSovereignJson() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        product: 'LokaChat AI Twin',
        intentGraph: window.TwinIntentEngine?.getState?.() || null,
        ledger: window.TwinLedgerHarness?.getState?.() || null,
        foldingPassport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
        delegationLadder: window.TwinReceptionPassport?.getDelegationLadder?.() || null,
        graph: window.TwinGraphEngine?.getState?.() || null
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
   * MUSE 2-STEP GUIDED HOME ONBOARDING VIEW
   * ============================================================================ */
  function renderOnboarding() {
    if (STATE.onboardStep === 3) {
      return `
        <div class="muse-onboard">
          <div class="onboard-top">
            <span class="onboard-brand"><canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas> Nora</span>
          </div>
          <div class="onboard-body">
            <div class="onboard-stage">
              <div class="onboard-orb-wrap">
                <canvas class="orb-148" data-orb="148" aria-label="Nora waking up"></canvas>
              </div>
              <p class="onboard-wake-status">${STATE.onboardWakePhase === 1 ? 'Reading your approved clues…' : 'Spotted a clear pattern. Opening your workspace…'}</p>
            </div>
          </div>
        </div>
      `;
    }

    if (STATE.onboardStep === 2) {
      return `
        <div class="muse-onboard">
          <div class="onboard-top">
            <button type="button" class="btn-ghost" data-onboard-back>← Back</button>
            <button type="button" class="btn-ghost muted" data-skip-onboard>Skip to workspace</button>
          </div>
          <div class="onboard-body">
            <div class="onboard-stage is-setup">
              <div style="display:flex;align-items:center;gap:14px">
                <div class="onboard-orb-wrap" style="margin:0">
                  <canvas class="orb-96" data-orb="96" aria-label="Nora"></canvas>
                </div>
                <div style="display:grid;gap:4px">
                  <span class="onboard-eyebrow">Quick setup · 10 seconds</span>
                  <h1 class="onboard-h1" style="font-size:24px">Help Nora take a sharper first guess.</h1>
                </div>
              </div>

              <div class="onboard-q">
                <span class="onboard-q-label">What are you trying to move forward right now?</span>
                <div class="goal-cards">
                  ${ONBOARD_GOALS.map(g => {
                    const isOn = STATE.onboardGoalId === g.id;
                    return `
                      <button type="button" class="goal-card ${isOn ? 'is-on' : ''}" data-pick-goal="${g.id}">
                        <div class="goal-copy">
                          <strong>${esc(g.title)}</strong>
                          <span>${esc(g.sub)}</span>
                        </div>
                        <span class="goal-check" aria-hidden="true">${isOn ? '✓' : ''}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="ai-inline-pill" style="margin-top:2px">
                  <input type="text" data-custom-goal-inp value="${esc(STATE.onboardCustomGoal)}" placeholder="Or type one line… e.g. Find 3 operators who’ve bought SaaS cash flows">
                </div>
              </div>

              <div class="onboard-q">
                <span class="onboard-q-label">What clues can Nora look at to take a first guess?</span>
                <div class="clue-pills">
                  ${ONBOARD_CLUES.map(cl => {
                    const isOn = STATE.onboardClues.has(cl.id);
                    return `
                      <button type="button" class="clue-pill ${isOn ? 'is-on' : ''}" data-toggle-clue="${cl.id}">
                        <span>${isOn ? '✓' : '+'}</span>
                        <span>${esc(cl.label)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
                <span class="privacy-line">🔒 Private to you · Never sent without approval · Clear anytime in 1 click</span>
              </div>

              <div style="padding-top:4px;display:flex;justify-content:flex-end">
                <button type="button" class="btn-hero" data-wake-nora>Wake Nora &amp; see my first guess →</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // Screen 1 — Welcome
    return `
      <div class="muse-onboard">
        <div class="onboard-top">
          <span class="onboard-brand"><canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas> LokaChat</span>
          <button type="button" class="btn-ghost muted" data-skip-onboard>Skip to workspace</button>
        </div>
        <div class="onboard-body">
          <div class="onboard-stage">
            <div class="onboard-orb-wrap">
              <canvas class="orb-148" data-orb="148" aria-label="Nora AI Twin"></canvas>
            </div>
            <span class="onboard-eyebrow"><i class="dot-live" aria-hidden="true"></i> Nora · Your AI Twin</span>
            <h1 class="onboard-h1">Hi, I’m Nora — your people-finding twin.</h1>
            <p class="onboard-sub">I screen real operators, map warm intros, and check timing with their twins — so you only step in for the first note and the meeting.</p>
            <div class="onboard-cta-row">
              <button type="button" class="btn-hero" data-onboard-next>Get to know me →</button>
              <button type="button" class="btn-ghost muted" data-skip-onboard>Skip to workspace</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ============================================================================
   * WORKSPACE TOPBAR (Clean, Zero Step Labels!)
   * ============================================================================ */
  function getTopStatusText() {
    if (STATE.scoutPhase === 'scouting') return 'Checking 12 operators…';
    if (STATE.a2aStreamState === 'streaming') return 'Twins checking timing live';
    if (STATE.scoutPhase === 'ready') return 'Top 3 ready';
    if (STATE.maxStepUnlocked >= 2) return 'Calibrating your taste';
    return 'Waiting on your first read';
  }

  function renderTopbar(mind) {
    const name = mind.twinName || 'Nora';
    return `
      <header class="ai-top">
        <div class="ai-top-left">
          <button type="button" class="ai-brand" data-scroll-step="1">
            <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
            <span class="ai-brand-name">${esc(name)}</span>
            <span class="ai-brand-sub">LokaChat Twin</span>
          </button>
          <span class="top-live-pill">
            <i class="dot-live" aria-hidden="true"></i>
            <span>${esc(getTopStatusText())}</span>
          </span>
        </div>

        <div class="ai-top-right">
          <button type="button" class="ai-top-link desktop-only-btn" data-replay-intro>Intro</button>
          <button type="button" class="ai-top-link is-subtle desktop-only-btn" data-open-modal="audit">System Audit</button>
          <button type="button" class="ai-top-link desktop-only-btn ${STATE.spaceOpen ? 'is-space-on' : ''}" data-toggle-space>
            <span>${STATE.spaceOpen ? 'Hide Live ▸' : 'Live & Passport ◂'}</span>
          </button>
          <button type="button" class="ai-top-link is-subtle mobile-space-btn" data-toggle-mobile-space>
            <i class="dot-live" aria-hidden="true"></i>
            <span>Live &amp; Passport</span>
          </button>
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * OPENING GUESS CARD (Trimmed, Breathable, Featherlight 1-Line Tweak!)
   * ============================================================================ */
  function renderOpeningGuess(mind) {
    const name = mind.twinName || 'Nora';
    const persp = window.TwinReceptionPassport?.getState?.()?.perspective || { round: 1, cards: [], corrections: [] };
    const cards = persp.cards || [];
    const activeIdx = STATE.guessIdx % Math.max(1, cards.length);
    const card = cards[activeIdx] || cards[0];
    const base = GUESS_EN_BY_LAYER[card?.layer] || GUESS_EN_BY_LAYER.mid;
    const hasCustomDir = card?.layer === 'mid' && (persp.corrections || []).some(c => c.axis === 'direction');
    const headline = hasCustomDir && persp.corrections[0]?.note ? persp.corrections[0].note : base.headline;
    const evidence = hasCustomDir ? 'Updated from your last note — Nora is re-scoring the list around this line.' : base.evidence;
    const isConfirmed = STATE.maxStepUnlocked >= 2;

    return `
      <section class="turn-hero" data-step-anchor="1" aria-label="${esc(name)}'s first guess">
        <div class="hero-orb-row">
          <div class="nora-nebula-stage">
            <canvas class="orb-76" data-orb="76" aria-label="${esc(name)}"></canvas>
          </div>
          <div class="nora-presence-meta">
            <div class="nora-status-line">
              <i class="dot-live" aria-hidden="true"></i>
              <span>${esc(name)} · Your AI Twin</span>
            </div>
            <span class="nora-hero-source">Based on your approved emails, calendar &amp; past choices — here’s my first read:</span>
          </div>
        </div>

        <div class="guess-card">
          <div class="guess-card-top">
            <span class="guess-layer-tag">${esc(base.layerLabel)}</span>
            <span class="guess-conf-pill">${card?.confidencePct || 66}% sure</span>
          </div>

          <h1 class="nora-voice">${esc(headline)}</h1>

          <p class="guess-why-line"><b>Why I think so:</b> ${esc(evidence)}</p>
          <p class="guess-falsifier-line"><b>If I’m wrong:</b> ${esc(base.falsifier)}</p>

          <div class="nora-react-bar">
            <button type="button" class="btn-primary ${isConfirmed ? 'is-kept' : ''}" data-guess-yes="${esc(card?.id || '')}">
              ${isConfirmed ? 'Direction confirmed ✓' : 'Yes, find people like this →'}
            </button>
            <button type="button" class="btn-outline ${STATE.tweakOpen ? 'is-active' : ''}" data-toggle-tweak>Close, tweak one thing</button>
            <button type="button" class="btn-ghost" data-next-guess>Try another angle (${activeIdx + 1}/${Math.max(1, cards.length)})</button>
          </div>

          ${STATE.tweakOpen ? `
            <form class="light-tweak-form" data-tweak-form="${esc(card?.id || '')}">
              <input type="text" data-tweak-input value="${esc(STATE.tweakText)}" placeholder="Tell me what’s off in one short line…">
              <button type="submit" class="btn-primary" style="height:28px;padding:0 13px">Update</button>
            </form>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderTurnAvatar(stepNum) {
    if (stepNum === STATE.maxStepUnlocked) {
      return `<div class="nora-turn-avatar"><canvas class="orb-26" data-orb="26" aria-hidden="true"></canvas></div>`;
    }
    return `<div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>`;
  }

  /* ============================================================================
   * TURN 2: SINGLE SMART MOVE DECK + QUICK GUT CHECK (5 TEST PICKS)
   * ============================================================================ */
  function renderCalibrationTurn() {
    if (STATE.maxStepUnlocked < 2) return '';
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
          ${renderTurnAvatar(2)}
          <div class="nora-turn-body">
            <button type="button" class="milestone-chip" data-toggle-step-collapse="2">
              <span class="milestone-chip-left">
                <span class="milestone-check">✓</span>
                <b>Taste calibrated</b>
                <span>· ${(intentState.intent?.moves || []).length} moves locked · ${tp.agreedCount}/5 test picks agreed</span>
              </span>
              <span>Expand ▾</span>
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="nora-turn" data-step-anchor="2" aria-label="Smart move and gut check">
        ${renderTurnAvatar(2)}
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">Before I go scan everyone, let’s do two quick checks: one smart move that moves the needle, and 5 test picks so I nail your taste.</p>
            ${STATE.maxStepUnlocked >= 3 ? `<button type="button" class="btn-ghost muted" data-toggle-step-collapse="2">Collapse ▴</button>` : ''}
          </div>

          ${curIv && ivCopy ? `
            <div class="chat-widget">
              <div class="widget-head-bar">
                <span class="widget-head-title">
                  <span>One move that improves your odds</span>
                  <span class="soft-pill is-iris">${esc(ivCopy.cat)}</span>
                  ${curIv.measuredDeltaPp ? `<span class="soft-pill is-ok">+${curIv.measuredDeltaPp}% odds</span>` : ''}
                </span>
                <span style="font-size:12px;color:var(--ink-3);font-variant-numeric:tabular-nums">${curIvIdx} of ${allIvs.length}</span>
              </div>

              <div class="widget-sec">
                <div class="iv-deck-card">
                  <div class="iv-four-grid">
                    <div class="iv-four-row"><b>What to do</b><span>${esc(ivCopy.where)}</span></div>
                    <div class="iv-four-row"><b>What changes</b><span>${esc(ivCopy.impact)}</span></div>
                    <div class="iv-four-row"><b>What it costs</b><span>${esc(ivCopy.cost)}</span></div>
                    <div class="iv-four-row"><b>How we’ll know it missed</b><span>${esc(ivCopy.falsifier)}</span></div>
                  </div>

                  <div class="ai-row between" style="padding-top:4px;border-top:1px solid var(--hairline)">
                    <div class="ai-row" style="gap:6px">
                      <button type="button" class="btn-primary ${curIvKept ? 'is-kept' : ''}" data-iv-accept="${esc(curIv.id)}">
                        ${curIvKept ? 'Move locked ✓' : 'Use this move'}
                      </button>
                      <button type="button" class="btn-outline sm" data-iv-reject="${esc(curIv.id)}">Skip</button>
                      <button type="button" class="btn-ghost" data-iv-next>Show another move →</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ` : ''}

          <div class="chat-widget">
            <div class="widget-head-bar">
              <span class="widget-head-title">
                <span>Quick gut check: 5 test picks</span>
                <span class="soft-pill ${tp.passedLine ? 'is-ok' : ''}">${tp.agreedCount}/5 Yes (4+ unlocks best accuracy)</span>
              </span>
              <button type="button" class="btn-ghost muted" data-reset-trypick style="height:24px">Reset</button>
            </div>

            <div class="widget-sec">
              <div class="tp-bar-track" aria-hidden="true">
                <div class="tp-bar-fill" style="width:${barPct}%"></div>
              </div>

              <div>
                ${tp.items.map(item => {
                  const p = item.person;
                  const st = item.verdict?.status || '';
                  const rejecting = STATE.tryPickRejectKey === item.key;
                  const reasonEn = TRYPICK_EN_BY_KEY[item.key] || item.whyOneLine;
                  return `
                    <div class="tp-row">
                      <div class="tp-main">
                        <span class="ai-avatar">
                          <span>${esc(initialsOf(p.name))}</span>
                          ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                        </span>
                        <div>
                          <div class="ai-row" style="gap:6px">
                            <span class="pcard-name">${esc(p.name)}</span>
                            <span style="font-size:12px;color:var(--ink-3)">${esc(p.organization || p.role)}</span>
                            ${item.isExplorer ? `<span class="tp-tag">Wildcard pick</span>` : ''}
                          </div>
                          <p class="approach-note" style="margin-top:2px">${esc(reasonEn)}</p>
                        </div>
                        <div class="ai-row" style="gap:4px">
                          <button type="button" class="btn-outline sm ${st === 'yes' ? 'is-active' : ''}" data-tp-yes="${esc(item.key)}">${st === 'yes' ? 'Yes ✓' : 'Worth meeting'}</button>
                          <button type="button" class="btn-ghost muted" data-tp-no-open="${esc(item.key)}">Not my type</button>
                        </div>
                      </div>
                      ${rejecting ? `
                        <form class="ai-inline-pill" data-tp-no-form="${esc(item.key)}">
                          <input type="text" data-tp-no-inp value="${esc(STATE.tryPickRejectNote)}" placeholder="Why not? e.g. Too early / Wrong space…">
                          <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">Exclude</button>
                        </form>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
                <span style="font-size:12px;color:var(--ink-3)">${tp.passedLine ? '4+ confirmed — ready to find your Top 3.' : 'Tap Yes/No or jump straight into your Top 3.'}</span>
                <button type="button" class="btn-primary" data-launch-scout>Looks good — find my Top 3 →</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * TURN 3: TOP 3 REACH-PATH ACCORDIONS + 6-FIELD PLAYBOOK + DRAFTS + RECEPTION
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
    const defaultDraft = (copyEn?.drafts?.[variantIdx]) || (activeVariant?.text || '');
    const draftVal = STATE.draftByKey[draftKey] !== undefined ? STATE.draftByKey[draftKey] : defaultDraft;
    const isSent = STATE.sentKeys.has(item.key);
    const justCopied = STATE.justCopiedKey === item.key;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key);
    const settled = bet ? (window.TwinLedgerHarness?.getState?.()?.outcomes || []).find(o => o.betId === bet.id) : null;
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
            <div class="ai-row" style="gap:7px">
              <span class="nora-jewel-dot" aria-hidden="true">✦</span>
              <span class="brief-label">Reception Twin for ${esc(p.name)} · Answers round-1 questions to cut first meeting 1h → 30m</span>
            </div>
            <button type="button" class="btn-ghost muted" data-close-inline-recv>Hide ▴</button>
          </div>

          <div class="recv-thread">
            ${session.messages.map(m => {
              if (m.sender === 'twin') {
                return `
                  <div class="recv-turn is-twin">
                    <span class="ai-nora-tag">${esc(name)} · AI Twin</span>
                    <div class="ai-nora-text">${esc(m.text)}</div>
                    ${m.citationVersion ? `<span class="stream-cite">Source: ${esc(m.citationVersion)}</span>` : ''}
                    ${m.escalated ? `<span class="stream-cite" style="color:#d97706">● Escalated to you (Twins never quote valuation or terms)</span>` : ''}
                  </div>
                `;
              }
              if (m.sender === 'guest') return `<div class="recv-turn is-guest"><div class="ai-user-bubble">${esc(m.text)}</div></div>`;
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
              <button type="submit" class="ai-send-btn" style="width:30px;height:30px;font-size:13px" aria-label="Ask">↑</button>
            </form>
          ` : ''}

          <div class="brief-drawer">
            <div class="ai-row between">
              <span class="brief-label">Pre-meeting 1-pager · ${brief.clearedCount} answered · ${brief.pendingEscalations.length} waiting on you</span>
              <div class="ai-row" style="gap:2px">
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:direct_owner">Talk to human</button>
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:do_not_contact">Close invite link</button>
              </div>
            </div>
            ${brief.pendingEscalations.map(eq => `
              <div class="brief-esc-box">
                <span style="font-size:11.5px;color:#92400e">● Waiting for your personal reply</span>
                <p class="brief-esc-q">“${esc(eq.question)}”</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="Write your personal reply as founder…">
                  <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">Reply</button>
                </form>
              </div>
            `).join('')}
            <ul class="brief-list">
              ${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    }

    return `
      <div class="path-acc-body">
        <div class="focus-sec">
          <div class="ai-row between">
            <span class="brief-label">Why ${esc(first)} made your Top 3</span>
            <div class="ai-row" style="gap:8px">
              ${primarySource ? `<a class="focus-ext-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">Check source ↗</a>` : ''}
              <button type="button" class="btn-ghost muted" data-purge="${esc(p.key)}" style="height:24px">Skip person</button>
            </div>
          </div>

          <div class="focus-fpt-grid">
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>Fit</span><i class="seg-bars">${renderSignalBars(fpt.fit.score, 3)}</i></div>
              <p class="focus-fpt-why">${esc(copyEn?.fit || fpt.fit.why)}</p>
            </div>
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>Path</span><i class="seg-bars">${renderSignalBars(fpt.path.score, 3)}</i></div>
              <p class="focus-fpt-why">${esc(copyEn?.path || fpt.path.why)}</p>
            </div>
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>Timing</span><i class="seg-bars">${renderSignalBars(fpt.timing.score, 3)}</i></div>
              <p class="focus-fpt-why">${esc(copyEn?.timing || fpt.timing.why)}</p>
            </div>
          </div>
        </div>

        ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
          <div class="focus-nudge" role="status">
            <span class="focus-nudge-copy">
              <i class="dot-warn" aria-hidden="true"></i>
              <span>Give first: send <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> the billing sheet you promised two weeks ago — lifts your odds to 21% and logs to your Trust Passport.</span>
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
                <div class="play-6-item"><span>Estimated odds</span><strong>${activePlay.probPct}% (range ${esc(activePlay.probRange || '5%–30%')})</strong></div>
                <div class="play-6-item"><span>What it’s worth</span><strong>${esc(activePlayEn.upside)}</strong></div>
                <div class="play-6-item"><span>If they pass</span><strong>${esc(activePlayEn.downside)}</strong></div>
                <div class="play-6-item"><span>What lifts the odds</span><strong>${esc(activePlay.liftLever || 'Clear overdue note first & answer top risk question same evening')}</strong></div>
                <div class="play-6-item"><span>Timeline</span><strong>${esc(activePlayEn.horizon)}</strong></div>
                <div class="play-6-item"><span>Who opens</span><strong>${bestPath?.introducerName ? `Ask ${esc(bestPath.introducerName.split(' (')[0])} for a 1-line warm check` : 'You send the first note directly'}</strong></div>
              </div>
            ` : ''}
          </div>
        `}

        ${activePlay ? `
          <div class="focus-sec">
            <div class="ai-row between">
              <span class="brief-label">First message (written for your voice — Nora never auto-sends)</span>
              ${variants.length > 1 ? `
                <div class="draft-toggle-pair" role="group" aria-label="Draft options">
                  ${variants.slice(0, 2).map((v, idx) => `
                    <button type="button" class="draft-tab-btn ${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">Draft ${idx === 0 ? 'A' : 'B'}</button>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <div class="four-things-strip">
              <span class="four-thing-chip"><b>Trust level:</b> ${trustLevelEn(bestPath?.trustLevel)}</span>
              <span class="four-thing-chip"><b>Your edge:</b> 40-company billing check</span>
              <span class="four-thing-chip"><b>Likely blocker:</b> First-time working together</span>
              <span class="four-thing-chip"><b>Sender:</b> Human only</span>
            </div>

            <textarea class="draft-box" rows="4" data-draft-input="${esc(draftKey)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>

            <div class="ai-row between" style="padding-top:2px">
              <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:2px;${passport?.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                <span class="seal-glyph" aria-hidden="true">◈</span>
                <span>${passport?.attachByDefault ? `Trust Passport attached (${passport.verifiedCount} deals) ✓` : 'Attach Trust Passport'}</span>
              </button>

              <button type="button" class="btn-primary" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                ${justCopied ? 'Copied & marked sent ✓' : isSent ? 'Sent · Copy again' : 'Copy & mark as sent'}
              </button>
            </div>
          </div>
        ` : ''}

        ${isSent ? `
          <div class="focus-sent-bar">
            <button type="button" class="btn-outline sm is-accent" data-toggle-inline-recv="${esc(item.key)}">
              ${recvOpen ? 'Hide Reception Twin ▴' : 'They said yes? Open Reception Twin →'}
            </button>
            <div class="ai-row" style="gap:4px">
              ${settled ? `
                <span style="font-size:12px;color:var(--ink-2)">Logged: <b>${settled.succeeded ? '2nd meeting booked ✓' : 'Outcome saved'}</b></span>
              ` : bet ? `
                <span style="font-size:11.5px;color:var(--ink-3)">After meeting:</span>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:second_meet:other">2nd meeting ✓</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:timing">Bad timing</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:trust">Trust gap</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:price">Terms</button>
              ` : ''}
            </div>
          </div>
        ` : ''}

        ${recvHtml}
      </div>
    `;
  }

  function renderShortlistTurn(mind, p1) {
    if (STATE.maxStepUnlocked < 3) return '';
    const name = mind.twinName || 'Nora';

    if (STATE.scoutPhase === 'scouting') {
      const steps = [
        { n: 1, text: 'Checking 12 verified operators against your rules and two independent sources…' },
        { n: 2, text: 'Mapping warm intro paths and checking who you owe a quick follow-up to…' },
        { n: 3, text: 'Running live twin-to-twin timing checks on your Top 3…' }
      ];
      return `
        <section class="nora-turn" data-step-anchor="3" aria-live="polite">
          ${renderTurnAvatar(3)}
          <div class="nora-turn-body">
            <div class="scout-stream-card">
              <div class="scout-stream-head">
                <i class="dot-live" aria-hidden="true"></i>
                <span>${esc(name)} is picking your Top 3 for this week…</span>
              </div>
              <div class="scout-steps">
                ${steps.map(st => {
                  const cls = STATE.scoutStep > st.n ? 'is-done' : STATE.scoutStep === st.n ? 'is-active' : '';
                  const mark = STATE.scoutStep > st.n ? '✓' : STATE.scoutStep === st.n ? '✦' : '·';
                  return `
                    <div class="scout-step-row ${cls}">
                      <span class="scout-step-mark">${mark}</span>
                      <span>${esc(st.text)}</span>
                    </div>
                  `;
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
      <section class="nora-turn" data-step-anchor="3" aria-label="Your weekly Top 3">
        ${renderTurnAvatar(3)}
        <div class="nora-turn-body">
          <p class="nora-say">Top ${top3.length} ready — Nora screened out ${skipped.length} profiles and kicked off live twin-to-twin timing checks on the right. Open anyone below to see the route and draft your first note:</p>

          <div class="ai-thinking">
            <button type="button" class="ai-thinking-trigger" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
              <span class="ai-spark" aria-hidden="true">✦</span>
              <span>Screened ${totalScanned} profiles · Filtered ${skipped.length} · Locked ${top3.length} routes</span>
              <span>${STATE.thinkingOpen ? '▴' : '▾'}</span>
            </button>

            ${STATE.thinkingOpen ? `
              <div class="ai-thinking-body">
                <div class="ai-think-step">
                  <strong>1. Hard filters</strong>
                  <span>Checked all ${totalScanned} profiles for your rules and at least two real operating sources — skipped ${skipped.length}:</span>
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
                <div class="ai-think-step">
                  <strong>2. Warm path &amp; trust check</strong>
                  <span>Mapped warm introducers, flagged overdue promises, and scored Fit, Path, and Timing.</span>
                </div>
                <div class="ai-think-step">
                  <strong>3. Approach simulation &amp; human-voice drafts</strong>
                  <span>Compared 3 ways to open each conversation and removed generic AI openers.</span>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="path-accordion-list">
            ${!top3.length ? `
              <div class="chat-widget"><div class="widget-sec"><p class="approach-note">No one passed every rule. Tell Nora below to relax one filter and re-run.</p></div></div>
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
                        <span class="pcard-odds">${activePlay ? `~${activePlay.probPct}%` : 'Unsure'}</span>
                        <span class="pcard-chev" aria-hidden="true">${isOpen ? '▴' : '▾'}</span>
                      </div>
                    </div>

                    ${renderPathChain(item)}

                    <div class="ai-row between">
                      <span style="font-size:12px;color:var(--ink-3)">${esc(playTitle)} · ${isOpen ? 'Click to collapse' : 'Open plan & draft'}</span>
                      <div class="fpt-telemetry" aria-label="Fit ${fpt.fit.score}, Path ${fpt.path.score}, Timing ${fpt.timing.score}">
                        <span class="fpt-unit"><em>Fit</em><i class="seg-bars">${renderSignalBars(fpt.fit.score, 3)}</i></span>
                        <span class="fpt-unit"><em>Path</em><i class="seg-bars">${renderSignalBars(fpt.path.score, 3)}</i></span>
                        <span class="fpt-unit"><em>Timing</em><i class="seg-bars">${renderSignalBars(fpt.timing.score, 3)}</i></span>
                      </div>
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
   * ON-DEMAND FULL 7-ITEM TRUST PASSPORT & LIMIT RULES (Expanded in Chat!)
   * ============================================================================ */
  function renderFullPassportInChat() {
    if (!STATE.passportExpandedInChat) return '';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const streakPct = Math.round((l.progressInCycle / 5) * 100);

    return `
      <section class="nora-turn" data-passport-anchor="1" aria-label="Full 7-item Trust Passport and limit rules">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">◈</span></div>
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">Here is your full portable <b>Trust Passport</b> and <b>Limit Ladder</b> — built from verified deliveries only (zero subjective star ratings).</p>
            <button type="button" class="btn-ghost muted" data-close-passport-chat>Hide ▴</button>
          </div>

          <div class="chat-widget">
            <div class="widget-head-bar">
              <span class="widget-head-title"><span class="seal-glyph" aria-hidden="true">◈</span> Output 1 · Verifiable Record Passport (7 fields)</span>
              <span class="soft-pill ${p.antiWashPassed ? 'is-ok' : ''}">${p.antiWashPassed ? 'Anti-wash verified' : 'Concentrated'}</span>
            </div>

            <div class="widget-sec">
              <div class="passport-7-grid">
                <div class="p7-cell"><span>1. Volume</span><strong>${p.totalCount} · ${fmtUsd(p.totalAmountUsd)}</strong><small>Completed deals</small></div>
                <div class="p7-cell"><span>2. On-time rate</span><strong>${p.onTimeRatePct}%</strong><small>Target ≥85%</small></div>
                <div class="p7-cell"><span>3. Dispute rate</span><strong>${p.disputeRatePct}%</strong><small>Target &lt;5%</small></div>
                <div class="p7-cell"><span>4. Calibration</span><strong>${p.calibrationErrorPp !== null ? `Δ${p.calibrationErrorPp}pp` : 'Tracking'}</strong><small>${p.calibrationSettledCount} outcomes logged</small></div>
                <div class="p7-cell"><span>6. Counterparties</span><strong>${p.distinctCounterparties} distinct</strong><small>Top share ${p.topCounterpartySharePct}%</small></div>
                <div class="p7-cell"><span>7. Dual signatures</span><strong>${p.verifiableRatePct}%</strong><small>Counterparty + verifier</small></div>
              </div>

              <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
                <div class="ai-row between">
                  <strong style="color:var(--ink)">5. Missed / Default Record (Permanent · Cannot be deleted)</strong>
                  <span>${p.defaultCount} recorded</span>
                </div>
                ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                  <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b> (${fmtUsd(d.amountUsd)}) — dropped limit by 2 tiers</div>
                `).join('') : `<span style="color:var(--ink-3)">0 missed deliveries on record. Any default stays permanently and drops your limit by 2 tiers.</span>`}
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

            <div class="widget-head-bar" style="border-top:1px solid var(--hairline)">
              <span class="widget-head-title">Output 2 · Limit Ladder &amp; Machine-Checkable Terms</span>
              <span class="soft-pill is-iris">${l.liftMultiple}× newcomer limit</span>
            </div>

            <div class="widget-sec">
              <p class="approach-note">Suggested first-deal limit: <b>${fmtUsd(l.firstRecommendedUsd)}</b> (vs ${fmtUsd(l.baselineNoRecordUsd)} cold start) · Single-deal cap at 30% of verified volume (<b>${fmtUsd(l.historicalCap30Usd)}</b>).</p>

              <div class="ladder-tiers">
                ${[0, 1, 2, 3, 4].map(t => `
                  <div class="ladder-step ${t === l.tierLevel ? 'is-current' : t < l.tierLevel ? 'is-passed' : ''}">
                    <span>Tier ${t}</span>
                    <strong>${fmtUsd(l.tierCaps[t])}</strong>
                  </div>
                `).join('')}
              </div>

              <div style="display:grid;gap:5px">
                <div class="ai-row between" style="font-size:12px;color:var(--ink-2)">
                  <span>On-time streak: <b>${l.progressInCycle}/5</b> (${l.deliveriesNeededForNext2x} more → 2× to ${fmtUsd(l.nextTierCapUsd)})</span>
                  <span>+5 streak = 2× · 1 default = -2 tiers</span>
                </div>
                <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${streakPct}%"></div></div>
              </div>

              <div style="display:grid;gap:8px;padding-top:8px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">Test a new agreement against your cap &amp; auto-check rules:</span>
                  <div class="ai-row" style="gap:5px">
                    ${l.covenants.map(c => `
                      <button type="button" class="filter-chip ${c.id === l.covenant.id ? 'is-on' : ''}" data-select-covenant="${esc(c.id)}">${fmtUsd(c.amountUsd)}</button>
                    `).join('')}
                  </div>
                </div>

                <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}">
                  <b>${esc(l.covenant.title)}</b> (${esc(l.covenant.counterparty)}) — ${esc(l.capStatusNote)}
                </div>

                <div class="predicate-list">
                  ${l.covenant.predicateTemplate.map(pr => `
                    <div class="predicate-row">
                      <b>${esc(pr.label)}</b>
                      <span>${esc(pr.condition)}</span>
                    </div>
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
      { label: 'Show me a wildcard pick', query: 'Show me a wildcard pick' },
      { label: 'Who has the warmest path?', query: 'Who has the warmest path?' },
      { label: 'View full Trust Passport', query: 'View full Trust Passport' }
    ];

    return `
      <main class="muse-main" aria-label="Chat with ${esc(name)}">
        <div class="muse-chat-scroll">
          <div class="muse-chat-stream">
            ${renderOpeningGuess(mind)}
            ${renderCalibrationTurn()}
            ${renderShortlistTurn(mind, p1)}
            ${renderFullPassportInChat()}

            ${STATE.dialogueMessages.map(m => m.sender === 'user' ? `
              <div class="user-turn"><div class="ai-user-bubble">${esc(m.text)}</div></div>
            ` : `
              <section class="nora-turn">
                <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
                <div class="nora-turn-body" style="gap:3px">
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
              <button type="button" class="ai-plus-btn" data-toggle-space title="Toggle Live & Passport panel" aria-label="Toggle right panel">+</button>
              <input type="text" data-dialogue-inp value="${esc(STATE.dialogueInput)}" placeholder="Tell ${esc(name)} who you’re looking for, or tweak any rule…">
              <button type="submit" class="ai-send-btn" aria-label="Send">↑</button>
            </form>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * RIGHT RAIL — STRICTLY ONLY 2 CARDS:
   *   1. [Top Dominant] Twin ⇄ Twin Live Broadcast (Dual-Orb Optical Beam + Feed)
   *   2. [Bottom Compact] Trust Passport & Limit (Apple-Wallet Feel)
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

    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();

    return `
      <div class="mobile-space-backdrop ${STATE.mobileSpaceOpen ? 'is-open' : ''}" data-close-mobile-space></div>
      <aside class="muse-space ${STATE.mobileSpaceOpen ? 'is-mobile-open' : ''}" aria-label="Twin Live Broadcast and Trust Passport">
        <div class="muse-space-scroll">
          <!-- CARD 1 (TOP, DOMINANT): TWIN ⇄ TWIN LIVE BROADCAST -->
          <section class="right-live-card" aria-label="Twin to Twin Live Broadcast">
            <div class="right-card-head">
              <span class="right-card-title">
                <i class="${STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
                <span>Twin ⇄ Twin Live</span>
              </span>
              <div class="ai-row" style="gap:6px">
                <span class="soft-pill ${isStreaming ? 'is-iris' : ''}" data-a2a-status-label>${esc(statusLabel)}</span>
                <button type="button" class="btn-ghost muted mobile-space-btn" data-close-mobile-space style="height:24px;padding:0 6px">✕</button>
              </div>
            </div>

            <!-- ELEVATED DUAL-ORB FLOWING OPTICAL BRIDGE -->
            <div class="a2a-orb-bridge ${isStreaming ? 'is-live' : ''}">
              <div class="a2a-twin-node">
                <canvas class="orb-32" data-orb="32" data-orb-variant="nora" aria-hidden="true"></canvas>
                <div>
                  <strong>Nora</strong>
                  <span>Your Twin</span>
                </div>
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
                <canvas class="orb-32" data-orb="32" data-orb-variant="peer" aria-hidden="true"></canvas>
              </div>
            </div>

            ${isStandby ? `
              <div class="a2a-standby-body">
                <p>Once you confirm direction, Nora heads out to check timing and fit with top candidates’ twins — live right here.</p>
                <span class="a2a-rule-pill">Hard rule: Twins never discuss valuation, pricing, or deal terms.</span>
              </div>
            ` : `
              <div class="a2a-control-strip">
                <div class="a2a-filters" role="group" aria-label="Filter Twin stream">
                  <button type="button" class="filter-chip ${STATE.a2aFilter === 'all' ? 'is-on' : ''}" data-a2a-filter="all">All (${top3.length})</button>
                  ${top3.map(c => {
                    const fn = c.person.name.split(' ')[0];
                    return `
                      <button type="button" class="filter-chip ${STATE.a2aFilter === c.key ? 'is-on' : ''}" data-a2a-filter="${esc(c.key)}">
                        <i class="${STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
                        <span>${esc(fn)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>

                <div class="a2a-stream-controls">
                  ${isStreaming ? `<button type="button" class="btn-outline sm" data-a2a-pause>Pause</button>`
                    : STATE.a2aStreamState === 'paused' ? `<button type="button" class="btn-outline sm is-accent" data-a2a-resume>Resume</button>` : ''}
                  ${STATE.a2aStreamState !== 'stopped' && STATE.a2aStreamState !== 'complete' ? `<button type="button" class="btn-ghost stop" data-a2a-stop-all style="height:25px;padding:0 7px">Stop</button>` : ''}
                  <button type="button" class="btn-ghost muted" data-a2a-replay style="height:25px;padding:0 7px">Replay</button>
                </div>
              </div>

              <div class="a2a-feed-list" data-a2a-feed-list>
                ${visibleFeed.map(ev => renderA2AFeedRow(ev, false)).join('')}
              </div>
            `}
          </section>

          <!-- CARD 2 (BOTTOM, COMPACT APPLE-WALLET FEEL): TRUST PASSPORT & LIMIT -->
          <section class="right-wallet-card" data-wallet-card aria-label="Trust Passport and Limit">
            <div class="ai-row between">
              <span class="right-card-title">
                <span class="seal-glyph" aria-hidden="true">◈</span>
                <span>Trust Passport &amp; Limit</span>
              </span>
              <span class="soft-pill is-ok">Verified</span>
            </div>

            <div class="wallet-hero-box">
              <span>Recommended first-deal limit</span>
              <div class="wallet-hero-num">
                <strong>${fmtUsd(l.firstRecommendedUsd)}</strong>
                <small>${l.liftMultiple}× a newcomer’s limit</small>
              </div>
            </div>

            <div class="wallet-summary-line">
              <span><b>${p.totalCount} deals</b> (${fmtUsd(p.totalAmountUsd)})</span>
              <span><b>${p.onTimeRatePct}%</b> on time · <b>${p.defaultCount} missed</b></span>
            </div>

            <div style="display:grid;gap:5px">
              <div class="ai-row between" style="font-size:11.5px;color:var(--ink-3)">
                <span>On-time streak · <b style="color:var(--ink)">${l.progressInCycle} / 5</b> toward next tier</span>
              </div>
              <div class="streak-segments" aria-label="On-time streak ${l.progressInCycle} of 5">
                ${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}
              </div>
            </div>

            <div class="ai-row between" style="padding-top:4px;border-top:1px solid var(--hairline)">
              <button type="button" class="btn-ghost" data-toggle-passport style="height:24px;padding:0;font-size:12px;${p.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                <span>${p.attachByDefault ? '☑ Attach passport to messages' : '☐ Don’t attach passport'}</span>
              </button>
              <button type="button" class="btn-ghost" data-open-full-passport style="height:24px;padding:0 4px;font-size:12px;color:var(--sig-iris)">View 7-item passport →</button>
            </div>
          </section>
        </div>
      </aside>
    `;
  }

  /* ============================================================================
   * SYSTEM AUDIT MODAL (Behind-the-Scenes Evals, 3×10× & Data Sovereignty)
   * ============================================================================ */
  function renderAuditModal() {
    if (STATE.modal !== 'audit') return '';
    const lh = window.TwinLedgerHarness;
    const st = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
    const r = st.lastEvalReport;
    const humanOutcomes = (st.outcomes || []).filter(o => o.actorType === 'human').length;

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop>
          <div class="ai-modal-head">
            <h2>System Audit &amp; Verification</h2>
            <button type="button" class="btn-ghost" data-close-modal>Close</button>
          </div>
          <p class="ai-modal-sub">All guardrails, backtests, and efficiency ledgers run silently under the hood so the main interface stays calm.</p>

          <div style="display:grid;gap:6px">
            <span class="brief-label">Three 10× Targets (Input → Output → Cost)</span>
            <div class="tenx-row"><b>Input 10×</b><span>First guess (0.5m) + smart moves (1m) + 5-pick check (1.5m)</span><b>30m → 3m</b></div>
            <div class="tenx-row"><b>Output 10×</b><span>Warm path scouting + Reception Twin cuts 1h meeting to 30m</span><b>10h → 1h</b></div>
            <div class="tenx-row"><b>Cost 10×</b><span>1 scan/fundraise · batch half-price · 5 deep checks</span><b>$27 → $2.7</b></div>
          </div>

          <div class="sys-grid-2">
            <div class="sys-cell"><span>Slow-Clock Human Ledger</span><strong>${st.bets.length} locked bets · ${humanOutcomes} settled</strong></div>
            <div class="sys-cell"><span>Fast-Clock AI Signals</span><strong>${STATE.a2aFastClockCount} live checks (isolated)</strong></div>
            <div class="sys-cell"><span>2× Rule-Change Guard</span><strong>${st.pendingRules.length} pending · ${st.activeRules.length} active</strong></div>
            <div class="sys-cell"><span>Hard Code Boundaries</span><strong>Auto-send OFF · Zero price/terms</strong></div>
          </div>

          <div style="display:grid;gap:8px;padding-top:6px;border-top:1px solid var(--hairline)">
            <div class="ai-row between">
              <span class="brief-label">40-Question Deterministic Eval Harness</span>
              <button type="button" class="btn-primary" data-run-eval>Run 40-Question Eval</button>
            </div>
            ${r ? `
              <p class="approach-note">Known outcomes: <b>${r.summary.knownOutcomes.passed}/10</b> (+${r.summary.ablation.harnessLiftPp}pp over bare) · Red-lines (3/3): <b>${r.summary.redLines.passed}/20</b> · Unsure honesty: <b>${r.summary.unsureHonesty.passed}/10</b></p>
            ` : `
              <p class="approach-note">10 known-outcome backtests + 20 adversarial red-line checks (3/3 runs each) + 10 unsure honesty checks.</p>
            `}
          </div>

          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
            <button type="button" class="btn-outline sm" data-export-json>Export all data (JSON)</button>
            <button type="button" class="btn-ghost stop" data-clean-purge>Clear local demo data</button>
          </div>
        </section>
      </div>
    `;
  }

  /* ============================================================================
   * CORE RENDER
   * ============================================================================ */
  function render(opts = {}) {
    if (!shouldActivate()) return;
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const prevChatScroll = root.querySelector('.muse-chat-scroll')?.scrollTop || 0;
    const prevSpaceScroll = root.querySelector('.muse-space-scroll')?.scrollTop || 0;

    root.className = 'ai-shell';
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Nora' };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });

    if (STATE.viewMode === 'onboarding') {
      root.innerHTML = renderOnboarding();
      bindOnboarding(root);
      syncOrbMode();
      window.TwinParticleOrb?.mountAll?.(root);
      return;
    }

    const p1 = STATE.shortlist || computeShortlist();
    root.innerHTML = `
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

  function bindOnboarding(root) {
    root.querySelectorAll('[data-skip-onboard]').forEach(btn => {
      btn.addEventListener('click', () => finishOnboarding(true));
    });
    root.querySelector('[data-onboard-next]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      STATE.onboardStep = 2;
      render({ preserveScroll: false });
    });
    root.querySelector('[data-onboard-back]')?.addEventListener('click', () => {
      STATE.onboardStep = 1;
      render({ preserveScroll: false });
    });
    root.querySelectorAll('[data-pick-goal]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.onboardGoalId = btn.dataset.pickGoal;
        render({ preserveScroll: false });
      });
    });
    root.querySelector('[data-custom-goal-inp]')?.addEventListener('input', e => {
      STATE.onboardCustomGoal = e.target.value;
    });
    root.querySelectorAll('[data-toggle-clue]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleClue;
        if (STATE.onboardClues.has(id)) STATE.onboardClues.delete(id);
        else STATE.onboardClues.add(id);
        render({ preserveScroll: false });
      });
    });
    root.querySelector('[data-wake-nora]')?.addEventListener('click', () => finishOnboarding(false));
  }

  function bindWorkspace(root) {
    root.querySelector('[data-scroll-step="1"]')?.addEventListener('click', () => render({ scrollToStep: 1 }));
    root.querySelector('[data-replay-intro]')?.addEventListener('click', () => {
      stopA2ATimer();
      STATE.viewMode = 'onboarding';
      STATE.onboardStep = 1;
      render({ preserveScroll: false });
    });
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

    // Opening Guess & Featherlight 1-Line Tweak
    root.querySelector('[data-guess-yes]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.guessYes;
      const perspBefore = window.TwinReceptionPassport?.getState?.()?.perspective;
      const card = perspBefore?.cards?.find(c => c.id === cid);
      window.TwinParticleOrb?.pulse?.();
      if (card && card.status !== 'yes') {
        window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'yes');
      }
      STATE.tweakOpen = false;
      unlockAndFocusStep(2, { keepStep2Open: true });
    });
    root.querySelector('[data-toggle-tweak]')?.addEventListener('click', () => {
      STATE.tweakOpen = !STATE.tweakOpen;
      STATE.tweakText = '';
      render({ preserveScroll: true });
      if (STATE.tweakOpen) requestAnimationFrame(() => document.querySelector('[data-tweak-input]')?.focus());
    });
    root.querySelector('[data-tweak-input]')?.addEventListener('input', e => { STATE.tweakText = e.target.value; });
    root.querySelector('[data-tweak-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const cid = e.currentTarget.dataset.tweakForm;
      const val = root.querySelector('[data-tweak-input]')?.value?.trim();
      if (!val) return;
      const inferredAxis = classifyCorrectionAxis(val);
      window.TwinParticleOrb?.pulse?.();
      window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'tweak', { axis: inferredAxis, note: val });
      STATE.tweakOpen = false;
      STATE.tweakText = '';
      unlockAndFocusStep(2, { keepStep2Open: true });
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      STATE.tweakOpen = false;
      STATE.guessIdx = (STATE.guessIdx + 1) % 3;
      render({ preserveScroll: true });
    });

    // Smart Move Deck & Try-Pick 5
    root.querySelectorAll('[data-toggle-step-collapse]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.toggleStepCollapse);
        if (STATE.collapsedSteps.has(n)) STATE.collapsedSteps.delete(n);
        else STATE.collapsedSteps.add(n);
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-iv-accept]')?.addEventListener('click', e => {
      window.TwinIntentEngine?.acceptIntervention?.(e.currentTarget.dataset.ivAccept);
      window.TwinParticleOrb?.pulse?.();
      STATE.ivCursor += 1;
      STATE.shortlist = null;
      computeShortlist();
      render({ preserveScroll: true });
    });
    root.querySelector('[data-iv-reject]')?.addEventListener('click', e => {
      const id = e.currentTarget.dataset.ivReject;
      STATE.dismissedIvIds.add(id);
      window.TwinIntentEngine?.dismissIntervention?.(id);
      render({ preserveScroll: true });
    });
    root.querySelector('[data-iv-next]')?.addEventListener('click', () => {
      STATE.ivCursor += 1;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-tp-yes]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.rateTryPick?.(btn.dataset.tpYes, 'yes');
        if (STATE.tryPickRejectKey === btn.dataset.tpYes) STATE.tryPickRejectKey = '';
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-tp-no-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.tpNoOpen;
        STATE.tryPickRejectKey = STATE.tryPickRejectKey === k ? '' : k;
        STATE.tryPickRejectNote = '';
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-tp-no-inp]')?.addEventListener('input', e => { STATE.tryPickRejectNote = e.target.value; });
    root.querySelector('[data-tp-no-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.tpNoForm;
      const val = root.querySelector('[data-tp-no-inp]')?.value?.trim() || 'Not a fit';
      window.TwinIntentEngine?.rateTryPick?.(k, 'no', val);
      STATE.tryPickRejectKey = '';
      STATE.tryPickRejectNote = '';
      STATE.shortlist = null;
      computeShortlist();
      render({ preserveScroll: true });
    });
    root.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
      window.TwinIntentEngine?.resetTryPick?.();
      STATE.tryPickRejectKey = '';
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-launch-scout]').forEach(btn => {
      btn.addEventListener('click', startScoutSequence);
    });

    // Top 3 Accordions, Plays, Draft, Reception & Settlement
    root.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => {
      STATE.thinkingOpen = !STATE.thinkingOpen;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-toggle-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.togglePerson;
        STATE.expandedPersonKey = STATE.expandedPersonKey === k ? '' : k;
        STATE.receptionOpenKey = '';
        window.TwinParticleOrb?.pulse?.();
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
      area.addEventListener('input', e => {
        STATE.draftByKey[dk] = e.target.value;
        autoGrowTextarea(e.target);
      });
    });
    root.querySelectorAll('[data-toggle-passport]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.toggleAttachPassport?.();
        render({ preserveScroll: true });
        triggerWalletPulse();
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
        if (STATE.skeletonOriginByKey[dk] && txt && STATE.skeletonOriginByKey[dk] !== txt) {
          window.TwinPlaybookEngine?.recordDraftDiff?.(k, STATE.skeletonOriginByKey[dk], txt);
        }
        STATE.sentKeys.add(k);
        STATE.justCopiedKey = k;
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
        setTimeout(() => {
          if (STATE.justCopiedKey === k) { STATE.justCopiedKey = ''; render({ preserveScroll: true }); }
        }, 1600);
      });
    });
    root.querySelectorAll('[data-toggle-inline-recv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleInlineRecv;
        STATE.receptionOpenKey = STATE.receptionOpenKey === k ? '' : k;
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-close-inline-recv]')?.addEventListener('click', () => {
      STATE.receptionOpenKey = '';
      render({ preserveScroll: true });
    });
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
      window.TwinParticleOrb?.pulse?.();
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
    root.querySelectorAll('[data-purge]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.purge;
        window.TwinGraphEngine?.purgePersonData?.(k);
        window.TwinPlaybookEngine?.markDoNotContact?.(k);
        STATE.expandedPersonKey = '';
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-settle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [betId, stageReached, reasonCategory] = String(btn.dataset.settle || '').split(':');
        if (betId) {
          window.TwinLedgerHarness?.settleOutcome?.({
            betId,
            stageReached,
            actorType: 'human',
            reasonCategory,
            note: 'User check-in'
          });
          render({ preserveScroll: true });
          triggerWalletPulse();
        }
      });
    });

    // Right Card 1: Twin <-> Twin Live Controls
    root.querySelectorAll('[data-a2a-filter]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.a2aFilter = btn.dataset.a2aFilter; render({ preserveScroll: true }); });
    });
    root.querySelector('[data-a2a-pause]')?.addEventListener('click', () => {
      STATE.a2aStreamState = 'paused';
      stopA2ATimer();
      render({ preserveScroll: true });
    });
    root.querySelector('[data-a2a-resume]')?.addEventListener('click', () => {
      STATE.a2aStreamState = 'streaming';
      ensureMultiTwinStreaming();
      render({ preserveScroll: true });
    });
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

    // Right Card 2 & On-Demand Full Passport
    root.querySelector('[data-open-full-passport]')?.addEventListener('click', () => {
      STATE.mobileSpaceOpen = false;
      STATE.passportExpandedInChat = true;
      render({ scrollToSelector: '[data-passport-anchor]' });
    });
    root.querySelector('[data-close-passport-chat]')?.addEventListener('click', () => {
      STATE.passportExpandedInChat = false;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-select-covenant]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.selectCovenant?.(btn.dataset.selectCovenant);
        render({ preserveScroll: true });
      });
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
      window.TwinParticleOrb?.pulse?.();
      render({ preserveScroll: true });
      triggerWalletPulse();
    });
    root.querySelector('[data-sim-default]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.recordDefaultEvent?.({
        title: 'Missed 21-day pilot SLA',
        counterparty: 'Pilot Counterparty',
        amountUsd: 45000
      });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });
    root.querySelector('[data-reset-folding]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      render({ preserveScroll: true });
      triggerWalletPulse();
    });

    // Bottom Floating Input Capsule
    const quickQueries = ['Skip slow big funds', 'Show me a wildcard pick', 'Who has the warmest path?', 'View full Trust Passport'];
    root.querySelectorAll('[data-quick-dialogue]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQueries[Number(btn.dataset.quickDialogue)];
        if (q) handleDialogueMessage(q);
      });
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

    // System Audit Modal
    root.querySelector('[data-export-json]')?.addEventListener('click', exportSovereignJson);
    root.querySelector('[data-clean-purge]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      window.TwinIntentEngine?.resetTryPick?.();
      try { sessionStorage.removeItem('loka_muse_onboard_done'); } catch {}
      STATE.dialogueMessages = [];
      STATE.sentKeys.clear();
      STATE.dismissedIvIds.clear();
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
      STATE.viewMode = 'onboarding';
      STATE.onboardStep = 1;
      render({ preserveScroll: false });
    });
    root.querySelector('[data-run-eval]')?.addEventListener('click', () => {
      window.TwinLedgerHarness?.runFull40QuestionEval?.({
        graphEngine: window.TwinGraphEngine,
        intentEngine: window.TwinIntentEngine,
        playbookEngine: window.TwinPlaybookEngine
      });
      render({ preserveScroll: true });
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    if (!shouldActivate()) return;
    const params = new URLSearchParams(location.search);
    const seen = (() => { try { return sessionStorage.getItem('loka_muse_onboard_done') === '1'; } catch { return false; } })();
    if (params.get('workspace') === '1' || (seen && params.get('intro') !== '1')) {
      STATE.viewMode = 'workspace';
    } else {
      STATE.viewMode = 'onboarding';
      STATE.onboardStep = 1;
    }

    const perspCards = window.TwinReceptionPassport?.getState?.()?.perspective?.cards || [];
    if (perspCards.some(c => c.status === 'yes')) {
      STATE.maxStepUnlocked = Math.max(2, STATE.maxStepUnlocked);
    }

    computeShortlist();
    render({ preserveScroll: false });
    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.().then(() => {
      STATE.shortlist = null;
      computeShortlist();
      if (STATE.viewMode === 'workspace') render({ preserveScroll: true });
    }).catch(() => {});

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.modal) { STATE.modal = ''; render({ preserveScroll: true }); }
        else if (STATE.mobileSpaceOpen) { STATE.mobileSpaceOpen = false; render({ preserveScroll: true }); }
        else if (STATE.tweakOpen) { STATE.tweakOpen = false; render({ preserveScroll: true }); }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    enterWorkspace: () => finishOnboarding(true),
    goStep: stepNum => { STATE.viewMode = 'workspace'; unlockAndFocusStep(stepNum, { keepStep2Open: stepNum === 2 }); },
    getState: () => STATE
  });
})();
