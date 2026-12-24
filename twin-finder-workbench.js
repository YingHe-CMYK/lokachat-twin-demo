/* ============================================================================
 * LokaChat 1:1 Twin · v21 Flagship Split-Canvas Workbench
 * - 1:1 Digital Twin Identity throughout every surface
 * - 3-Step Onboarding (Name your 1:1 Twin -> Google 5 Read-Only -> Choice & Cost)
 * - True Multi-Turn Deep Intent Excavation (Beat 1 -> Beat 2 -> Dynamic Intent Card)
 * - Zero Nested Dialogs: Left Pure Chat + Artifact Chips | Right Floating Artifact Island
 * - Apple-Pay-Grade Send Authorization Modal (Authorize & Auto-Send 4s Undo vs Send Manually)
 * - Single-Source-of-Truth TwinReplyOptimizer cross-candidate evolution + 5-rule Policy Guard
 * - 4-Slot Persistent Workspace DOM (preserves Orbs, focus & fluid transitions)
 * ============================================================================ */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';
  const fmtUsd = n => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
  const countWords = s => (String(s || '').trim().match(/\S+/g) || []).length;

  /* ============================================================================
   * Core Copy & Domain Definitions (100% Plain English, 1:1 Twin Voice)
   * ============================================================================ */
  const BEHAVIOR_SOURCES = [
    { id: 'docs', label: 'Docs', tip: 'Reads only the memos and spreadsheets you revisit — never edits anything' },
    { id: 'calendar', label: 'Calendar', tip: 'Looks only at which meetings ran long vs. ended early' },
    { id: 'chats', label: 'Chats', tip: 'Looks only at what you ask peers privately after meetings' },
    { id: 'email', label: 'Email', tip: 'Looks only at who you reply to fast vs. leave unread' },
    { id: 'contacts', label: 'Contacts', tip: 'Looks only at who you have actually worked with before' }
  ];

  const CHOICE_COST_PRESETS = [
    {
      id: 'choice_audited_over_deck',
      choice: 'Stopped polishing the deck and spent 3 weeks auditing real billing across 40 customers',
      costPaid: 'Turned down 2 pitch-only investor intros'
    },
    {
      id: 'choice_stalled_tier1',
      choice: 'Took warm-up calls with junior advisors while drafts to top decision-makers sat unsent',
      costPaid: 'Spent a full month without meeting anyone who can say yes'
    },
    {
      id: 'choice_held_back_favor',
      choice: 'Held off asking a close contact for an intro until I delivered the data I promised him',
      costPaid: 'Protected the relationship, but delayed my top target by 2 weeks'
    }
  ];

  const LAYER_TAB_LABELS = {
    mid: 'What you really want',
    deep_upward: "You're aiming too low",
    deep_downward: "What you're avoiding",
    route: 'Easiest way in'
  };

  const IV_PLAIN_BY_ID = {
    cf_fulfill_overdue: {
      cat: 'Give first',
      where: 'Send Will Davis the 40-company billing sheet you promised 2 weeks ago — with zero ask attached.',
      impact: 'Raises his intro odds from 60% to 90% (+7% overall odds). Trade-off: half a day to clean up the sheet.',
      falsifier: 'Will does not reply within 14 days or passes on introducing Harry.'
    },
    cf_flip_direct_to_counterparty: {
      cat: 'Warm intro',
      where: 'Go through Will Davis for a warm intro instead of cold-emailing Harry directly.',
      impact: 'Lifts first-meeting odds from 24% to 68% (+18% overall odds). Trade-off: uses 1 warm favor and adds ~4 days.',
      falsifier: 'Will has not sent the intro note after 2 weeks — switch paths.'
    },
    cf_three_party_ring: {
      cat: 'Outside check',
      where: 'Have Elena Park (independent risk reviewer) sign off on the anonymized 40-company sheet first.',
      impact: 'Clears "are these numbers real?" skepticism upfront — boosts deep-dive odds from 42% to 68%. Trade-off: adds 5–7 days.',
      falsifier: 'Prospects still question the numbers even after independent sign-off.'
    },
    cf_story_cohort_review: {
      cat: 'Critique, not pitch',
      where: 'Skip fundraising terms in email #1 — ask only for a 15-minute critique of 1 page of billing data.',
      impact: 'Adds +14% to deep-dive odds with zero relationship downside. Trade-off: formal terms start 1–2 weeks later.',
      falsifier: 'After seeing the 1-page sheet, they ask zero follow-up questions.'
    },
    cf_far_reference_node: {
      cat: 'Win 1 anchor first',
      where: 'Focus on winning 1 respected insider first — once they say yes, 3 peers follow naturally.',
      impact: 'Lifts follow-on interest by +22%. Trade-off: smaller first tranche and 2–3 weeks for word to travel.',
      falsifier: '90 days in, that anchor has not brought in a single follow-on partner.'
    },
    cf_terms_pilot_tranche: {
      cat: '21-day pilot',
      where: 'Replace a big day-1 commitment with a 21-day small pilot using read-only billing data.',
      impact: 'Skips slow committee approvals and lifts close odds by +12%. Trade-off: smaller starting size until day-21 results land.',
      falsifier: 'Even at this low bar, they stay quiet for more than 3 weeks.'
    }
  };

  const TRYPICK_PLAIN_BY_KEY = {
    'exchange:pipe:harry-hurst': 'Pipe co-founder — built recurring-revenue financing, reads real billing data, warm intro via Will Davis.',
    'fuseai.com|saurav-bubber': 'Fuse AI CEO — scaled Deel from $50M to $600M ARR, sharp eye for real buyers.',
    'certus-ai.com|adam-gamieldien': 'Certus AI Head of Revenue — lives in live restaurant POS revenue data every day.',
    'exchange:acquire-com:andrew-gazdecki': 'Acquire.com founder — built a marketplace that verifies real cash flow on every deal.',
    'exchange:flippa-com:dave-slutzkin': 'Flippa.com founder — checks raw payment and ad accounts directly instead of relying on decks.',
    'exchange:iex:brad-katsuyama': "IEX co-founder — won Wall Street's toughest institutions by making market rules transparent.",
    'exchange:uniswap:hayden-adams': 'Outside pick: Uniswap founder — bootstrapped a massive market from $30K. Testing if you like bold builders.'
  };

  const TOP3_PLAIN_BY_SLUG = {
    'harry-hurst': {
      fit: "Built Pipe's recurring-revenue platform — spots fragile retention in seconds.",
      path: 'Warm intro via Will Davis — send Will the billing sheet you promised him first.',
      timing: 'Twins checked ahead: booked through year-end, fresh slots open the 2nd week of January.'
    },
    'saurav-bubber': {
      fit: 'Scaled Deel to $600M ARR and now leads Fuse AI — knows how real buyers behave.',
      path: 'Verified direct contact — attaching your track record (2 on-time deliveries · 0 defaults) helps.',
      timing: 'Twins checked ahead: actively reviewing new data partnerships this month — great timing.'
    },
    'adam-gamieldien': {
      fit: 'Leads revenue at Certus AI and works with live restaurant POS cash flow every day.',
      path: 'Verified direct founder contact — leading with 1 page of billing findings is fastest.',
      timing: 'Twins checked ahead: 20-minute peer slots open starting next Tuesday.'
    }
  };

  const PLAY_PLAIN_MAP = {
    review_first: { title: 'Ask for 1-page critique', upside: '~$10M target institutional line', downside: 'Zero goodwill lost if no', horizon: '~14 days' },
    small_pilot: { title: '21-day small pilot', upside: '~$2.5M pilot tranche', downside: 'Smaller start, scales on results', horizon: '~21 days' },
    direct_anchor: { title: 'Ask for anchor directly', upside: '$10M+ anchor line', downside: 'Uses goodwill if declined', horizon: '~30 days' }
  };

  const A2A_SCRIPTS_TWIN = {
    'harry-hurst': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: "Hi, I'm {TWIN}, the founder's 1:1 Twin checking timing ahead of a personal note. Ground rule: no pricing, valuation, or terms." },
      { type: 'ask', typeLabel: 'Timing', from: 'your_twin', text: 'Does Harry have 15 minutes in January to glance at a 1-page billing audit across 40 companies? Will Davis has already seen the sheet.' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: "Hi, I'm Harry's Twin. He is booked through year-end, with fresh slots starting the 2nd week of January. He skips decks and prefers raw billing data." },
      { type: 'judge', typeLabel: 'Good fit', from: 'their_twin', text: 'Strong match for a 15-minute data review. Verified your 2 on-time deliveries (0 defaults). Leaving all real discussion to the two principals.' },
      { type: 'handoff', typeLabel: 'Your turn', from: 'relay', text: 'Timing & fit confirmed (no terms discussed). Mid-January slots are open — ready to authorize your first email.' }
    ],
    'saurav-bubber': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: "Hi, I'm {TWIN}, the founder's 1:1 Twin checking if Saurav is open to a peer swap on raw customer billing signals — no pitch and no terms." },
      { type: 'ask', typeLabel: 'Timing', from: 'your_twin', text: 'Heard Saurav is comparing real payment behavior against pipeline forecasts this month — would our 40-company audit be useful?' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: "I'm Saurav's Twin. Great timing — he is actively digging into that this month and replies fast to concrete numbers." },
      { type: 'judge', typeLabel: 'Good fit', from: 'their_twin', text: 'Great fit for a 15-minute operator swap. Track record looks clean — handing off to both founders.' },
      { type: 'handoff', typeLabel: 'Your turn', from: 'relay', text: 'Both Twins confirmed fit (no terms discussed). Slots are open this month — ready to authorize your first note.' }
    ],
    'adam-gamieldien': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: "Hi, I'm {TWIN}, the founder's 1:1 Twin checking if Adam has time to compare raw SMB payment data — no pitch, no terms." },
      { type: 'ask', typeLabel: 'Timing', from: 'your_twin', text: 'Since you see live restaurant POS streams every day, would Adam swap 15 minutes on 3 early small-account churn patterns we found?' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: "I'm Adam's Twin. He is heads-down on a sprint this week, with peer slots opening next Tuesday. He loves raw payment data." },
      { type: 'judge', typeLabel: 'Good fit', from: 'their_twin', text: 'Great fit for a founder-to-founder data swap. Track record checked (0 defaults) — handing over to the principals.' },
      { type: 'handoff', typeLabel: 'Your turn', from: 'relay', text: 'Timing & fit confirmed (no terms discussed). Slots open next Tuesday — ready to authorize your first email.' }
    ]
  };

  const COVENANT_PLAIN = {
    cov_pilot_21d: {
      title: '21-day small pilot',
      predicates: [
        { label: 'What counts as done', condition: 'Deliver read-only billing feed + 40-company churn breakdown (timestamped)' },
        { label: 'Deadline', condition: 'Delivered within 21 days of kickoff' },
        { label: 'Who signs off', condition: 'Both the partner (Pipe Risk) and independent verifier (RevRisk Labs) mark accepted' },
        { label: 'Review window', condition: 'Auto-completes if no issue is flagged within 72 hours of delivery' }
      ]
    },
    cov_anomaly_memo: {
      title: '40-company anomaly sheet',
      predicates: [
        { label: 'What counts as done', condition: 'Deliver 1-page breakdown of the 3 top churn patterns' },
        { label: 'Deadline', condition: 'Sent within 3 days of promise' },
        { label: 'Who signs off', condition: 'Will Davis confirms receipt and logs 1 verified delivery' },
        { label: 'Review window', condition: 'Finalizes if no data error is raised within 48 hours' }
      ]
    },
    cov_anchor_tranche: {
      title: 'First pilot tranche',
      predicates: [
        { label: 'What counts as done', condition: 'Deliver signed audit pack + live billing dashboard access' },
        { label: 'Deadline', condition: 'Settled within 45 days' },
        { label: 'Who signs off', condition: 'Signed off by both the partner and independent verifier' },
        { label: 'Review window', condition: 'Finalizes after 5 business days with no discrepancy' }
      ]
    }
  };

  /* ============================================================================
   * Application State (Split-Canvas + Multi-Turn Excavation + Send Auth Modal)
   * ============================================================================ */
  const STATE = {
    // 3-Step Onboarding -> Workspace
    phase: 'name_twin',            // 'name_twin' | 'google_auth' | 'choice_input' | 'chat'
    googleEmail: 'founder@company.com',
    authorizedScopes: new Set(['docs', 'calendar', 'chats', 'email', 'contacts']),
    twinNameInput: '',
    honestyMode: 'gentle',         // 'gentle' | 'direct' | 'paused'
    sensitiveTopics: { health: false, family: false, personalFinance: false },
    selectedChoiceRecord: null,
    customChoiceText: '',
    customCostText: '',

    // Deep Intent Excavation (Zero-API Multi-Turn Session)
    excavationSession: null,       // TwinIntentExcavator session object
    excavationTraceOpen: false,

    // Split-Canvas Layout State
    canvasOpen: false,             // Starts false during Beat 1/2 centered pure chat -> opens on Beat 3!
    canvasExpanded: false,
    activeCanvasTab: 'intent',     // 'intent' | 'calibrate' | 'top3' | 'reception'
    mobileCanvasOpen: false,
    maxUnlockedTab: 0,             // 0=none, 1=intent, 2=calibrate, 3=top3, 4=reception

    // Intent Card & Calibration State
    guessIdx: 0,
    cardDrawerOpen: false,
    completedCardActions: new Set(),
    ivCursor: 0,
    dismissedIvIds: new Set(),

    // Scouting & Top 3 Master-Detail
    scoutPhase: 'standby',         // 'standby' | 'scouting' | 'ready'
    scoutStep: 0,
    scoutTimers: [],
    thinkingOpen: false,
    shortlist: null,
    selectedPersonKey: '',
    sentKeys: new Set(),
    sentModeByKey: {},             // key -> 'manual' | 'auto_undo'
    lastEvolvedFromName: '',

    // Twin <-> Twin Dual-Orb Resonance Live Check
    a2aFilter: 'all',
    a2aStreamState: 'standby',     // 'standby' | 'streaming' | 'paused' | 'complete' | 'stopped'
    a2aFeed: [],
    a2aEmittedByKey: {},
    a2aCursor: 0,
    a2aActivePeerKey: '',
    a2aTimerId: 0,

    // Reception Canvas
    receptionKey: '',
    receptionInput: '',

    // Send Authorization Modal (Apple-Pay Grade)
    sendModal: {
      open: false,
      candidateKey: '',
      variantIdx: 0,
      attachPassport: true,
      bundle: null,
      originalBody: '',
      subject: '',
      body: '',
      edited: false,
      deltaBanner: '',
      policyCheck: { allowedForAutoSend: true, flags: [] },
      fbDownOpen: false,
      fbDownNote: '',
      mode: 'reviewing',           // 'reviewing' | 'auto_countdown' | 'sent_done'
      countdownMs: 4000,
      countdownTimerId: 0,
      justCopied: false
    },

    // Left Pure Chat Stream & Single Global Composer
    chatTurns: [],                 // Structured turns: twin_prose | user | artifact_chip | trace
    dialogueInput: '',
    hintsOpen: false,
    pendingFeedbackTarget: null,
    feedbackVotes: {},

    // Top-Level Utility Modals
    modal: '',                     // '' | 'passport' | 'audit'
    passportTestOpen: false,
    auditTab: 'pillars',
    lastAblation: null,

    // Persistent 4-Slot DOM Tracking
    shellMode: '',                 // '' | 'onboarding' | 'workspace'
    mounted: false,
    debounceScoreTimer: 0
  };

  /* ============================================================================
   * Utility & Formatting Helpers
   * ============================================================================ */
  function getRoot() {
    let el = document.getElementById('day1TwinApp');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'day1TwinApp';
    el.className = 'ai-shell';
    document.body.prepend(el);
    return el;
  }

  function getActiveTwinName() {
    return (STATE.twinNameInput || window.TwinMindEngine?.getState?.()?.twinName || 'Nora').trim() || 'Nora';
  }

  function slugForPerson(person) {
    return String(person?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function localizeRoleShort(rawRole) {
    const r = String(rawRole || '').trim();
    if (!r) return '';
    if (/Co-founder.*CEO/i.test(r)) return 'Co-founder & CEO';
    if (/Co-founder/i.test(r)) return 'Co-founder';
    if (/Founder/i.test(r)) return 'Founder';
    if (/Managing Director/i.test(r)) return 'Managing Director';
    if (/Managing Partner/i.test(r)) return 'Managing Partner';
    if (/General Partner/i.test(r)) return 'General Partner';
    if (/Partner/i.test(r)) return 'Partner';
    if (/\bCEO\b/i.test(r)) return 'CEO';
    if (/\bCRO\b/i.test(r)) return 'Head of Revenue';
    return r;
  }

  function localizeTryPickReason(item) {
    if (!item) return '';
    if (TRYPICK_PLAIN_BY_KEY[item.key]) return TRYPICK_PLAIN_BY_KEY[item.key];
    const p = item.person || {};
    const org = p.organization || 'Operator team';
    const role = localizeRoleShort(p.role);
    if (item.isExplorer) return `Outside pick: ${org}${role ? ` (${role})` : ''} — testing if adjacent operators fit your taste.`;
    return `${org}${role ? ` · ${role}` : ''} — hands-on operator to calibrate your bar.`;
  }

  function localizeFptReasons(item) {
    const p = item?.person || {};
    const preset = TOP3_PLAIN_BY_SLUG[slugForPerson(p)];
    if (preset) return preset;
    const bestPath = item?.fpt?.exchange?.bestPath;
    const org = p.organization || 'Operator team';
    const role = localizeRoleShort(p.role);
    const srcCount = (p.sources || []).length;
    return {
      fit: `${org}${role ? ` (${role})` : ''} — backed by ${Math.max(2, srcCount)} public operating records that match your bar.`,
      path: bestPath?.introducerName
        ? `Warm intro via ${bestPath.introducerName.split(' (')[0]}${bestPath.overduePromise ? ' (send promised item first)' : ' — warm route ready'}.`
        : 'Verified direct contact — attaching your verified track record adds instant credibility.',
      timing: 'Twins checked ahead: open for a 15-minute peer chat and prefers 1 page of real data.'
    };
  }

  function localizeGateReason(reason) {
    const r = String(reason || '').replace(/^Gate \d \([^)]+\):\s*/, '');
    if (/Matched avoid terms/i.test(r)) return `Matches your skip list (${r.replace(/.*\[([^\]]+)\].*/, '$1')})`;
    if (/Independent operating sources|sources/i.test(r)) return 'Fewer than 2 public operating records';
    if (/Do not contact/i.test(r)) return 'Marked do not contact';
    return r;
  }

  function localizeReceptionText(rawText, twinName) {
    const s = String(rawText || '');
    if (/Switched to direct founder contact/i.test(s)) return 'Switched directly to the founder — your 1:1 Twin has stepped out.';
    if (/Hi — I[’']m an AI Twin representing the founder/i.test(s)) {
      return `Hi — I'm ${twinName}, the founder's 1:1 Twin (not the founder). I answer baseline questions strictly from approved notes, never discuss valuation or terms, and forward anything sensitive straight to the founder.`;
    }
    if (/forwarded|escalat|cannot discuss|valuation|IRR|other investors|not covered in my approved/i.test(s)) {
      return 'Hard boundary: I never discuss valuation, return guarantees, or other investors. I forwarded your question verbatim to the founder in "Before you meet" below so they can answer directly.';
    }
    if (/40-company|40 recurring-revenue|billing|cohort|adverse selection|payment/i.test(s)) {
      return 'From the approved audit: we reviewed 18 months of raw billing across 40 recurring-revenue companies and found early churn concentrated in small accounts. Filtering by live payment behavior cut bad picks by 62%. Happy to share the anonymized 1-page sheet.';
    }
    return s;
  }

  function localizePreMeetingAgenda(brief) {
    const first = (brief.targetName || 'they').split(' ')[0];
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2, onTimeRatePct: 100 };
    return [
      brief.clearedCount > 0
        ? `Skip the basics: ${first} already cleared ${brief.clearedCount} baseline question${brief.clearedCount > 1 ? 's' : ''} with your 1:1 Twin, saving ~25 minutes.`
        : 'Open straight on your 1-page breakdown — no long intro deck.',
      brief.pendingEscalations.length > 0
        ? `Answer ${brief.pendingEscalations.length} sensitive question${brief.pendingEscalations.length > 1 ? 's' : ''} personally: "${brief.pendingEscalations[0].question}"`
        : 'Ask directly: if we ran a 21-day small pilot, what is the one risk you would test first?',
      `Close with one small next step (backed by ${passport.verifiedCount} verified deliveries at ${passport.onTimeRatePct}% on-time).`
    ];
  }

  function formatSourceLabel(ev) {
    if (!ev) return { label: 'Signal', isSelf: false };
    if (typeof ev === 'string') return { label: 'Signal', isSelf: false };
    if (ev.sourceType === 'excavation_quote') return { label: 'You said', isSelf: true };
    if (ev.sourceType === 'choice') return { label: 'Your choice', isSelf: true };
    if (ev.sourceType === 'none') return { label: 'No sources', isSelf: false };
    const map = { docs: 'From Docs', calendar: 'From Calendar', chats: 'From Chats', email: 'From Email', contacts: 'From Contacts' };
    return { label: map[ev.scope] || 'From traces', isSelf: false };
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

  function stopSendCountdown() {
    if (STATE.sendModal.countdownTimerId) {
      clearInterval(STATE.sendModal.countdownTimerId);
      STATE.sendModal.countdownTimerId = 0;
    }
  }

  function syncOrbState() {
    const orb = window.TwinParticleOrb;
    if (!orb?.setState) return;
    if (STATE.scoutPhase === 'scouting') orb.setState('thinking');
    else if (STATE.a2aStreamState === 'streaming' && STATE.canvasOpen && STATE.activeCanvasTab === 'top3') orb.setState('resonance');
    else if (STATE.canvasOpen && STATE.activeCanvasTab === 'reception') orb.setState('receiving');
    else orb.setState('idle');
  }

  function triggerWalletPulse() {
    requestAnimationFrame(() => {
      const el = document.querySelector('[data-wallet-card]');
      if (!el) return;
      el.classList.remove('is-pulsing');
      void el.offsetWidth;
      el.classList.add('is-pulsing');
      setTimeout(() => el.classList.remove('is-pulsing'), 900);
    });
  }

  function pushChatTurn(turn) {
    const id = turn.id || ('turn_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
    const entry = { ...turn, id };
    if (turn.replaceByKey) {
      const idx = STATE.chatTurns.findIndex(t => t.replaceByKey === turn.replaceByKey);
      if (idx >= 0) {
        STATE.chatTurns[idx] = entry;
        return entry;
      }
    }
    STATE.chatTurns.push(entry);
    if (STATE.chatTurns.length > 40) STATE.chatTurns = STATE.chatTurns.slice(-40);
    return entry;
  }

  function renderFeedbackPair(targetType, targetId, opts = {}) {
    const key = `${targetType}:${targetId}`;
    const vote = STATE.feedbackVotes[key] || '';
    const tipCls = opts.tipBottom ? 'tip-bottom' : '';
    const labelAttr = opts.label ? ` data-fb-label="${esc(opts.label)}"` : '';
    return `
      <div class="fb-pair" role="group" aria-label="Rate response">
        <button type="button" class="fb-btn ${tipCls} ${vote === 'up' ? 'is-up' : ''}"
          data-fb="up" data-fb-type="${esc(targetType)}" data-fb-id="${esc(targetId)}"${labelAttr}
          data-tip="Good response" aria-label="Good response" aria-pressed="${vote === 'up'}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>
          </svg>
        </button>
        <button type="button" class="fb-btn ${tipCls} ${vote === 'down' ? 'is-down' : ''}"
          data-fb="down" data-fb-type="${esc(targetType)}" data-fb-id="${esc(targetId)}"${labelAttr}
          data-tip="Bad response" aria-label="Bad response" aria-pressed="${vote === 'down'}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>
          </svg>
        </button>
      </div>
    `;
  }

  /* ============================================================================
   * Shortlist, Playbook & Twin Signal Engine Wiring
   * ============================================================================ */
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
    if (top3.length && (!STATE.selectedPersonKey || !top3.some(c => c.key === STATE.selectedPersonKey))) {
      STATE.selectedPersonKey = top3[0].key;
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

  function getTwinSignalForTarget(targetKey) {
    const entries = (STATE.a2aFeed || []).filter(m => m.targetKey === targetKey);
    const verdict = entries.find(m => m.type === 'judge' || m.type === 'answer');
    if (verdict?.text) return verdict.text;
    return 'Q4 slate full; Q1 review slots open mid-January — zero-pitch 1-page review fits best';
  }

  function silentlyLockBet(item, play, dispatchMeta = {}) {
    if (!item || !play) return;
    try {
      const existing = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(
        b => b.targetKey === item.key && b.playbookId === play.id
      );
      if (!existing) {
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
          sources: item.person.sources || [],
          ...dispatchMeta
        });
      }
    } catch {}
  }

  /* ============================================================================
   * 3-Step Onboarding -> Multi-Turn Deep Intent Excavation Launch
   * ============================================================================ */
  function completeNameTwinStep() {
    const cleanName = (STATE.twinNameInput || '').trim().slice(0, 20) || 'Nora';
    STATE.twinNameInput = cleanName;
    window.TwinMindEngine?.setTwinName?.(cleanName);
    window.TwinMindEngine?.completeOnboarding?.({ twinName: cleanName });
    window.TwinReceptionPassport?.setTwinHonestySettings?.({
      name: cleanName,
      intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle',
      sensitiveTopics: { ...STATE.sensitiveTopics }
    });
    window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
    STATE.phase = 'google_auth';
    render({ full: true });
  }

  function completeGoogleAuthStep() {
    const scopes = Array.from(STATE.authorizedScopes);
    window.TwinReceptionPassport?.saveGoogleAuth?.({ email: STATE.googleEmail, scopes, connected: true });
    window.TwinParticleOrb?.pulse?.();
    STATE.phase = 'choice_input';
    render({ full: true });
  }

  function launchDeepExcavation(choiceRecord) {
    const ex = window.TwinIntentExcavator;
    const scopes = Array.from(STATE.authorizedScopes);
    const rp = window.TwinReceptionPassport;

    STATE.chatTurns = [];
    STATE.canvasOpen = false;
    STATE.canvasExpanded = false;
    STATE.mobileCanvasOpen = false;
    STATE.activeCanvasTab = 'intent';
    STATE.maxUnlockedTab = 0;
    STATE.excavationTraceOpen = false;

    if (ex?.startExcavation) {
      const session = ex.startExcavation({
        authorizedScopes: scopes,
        choiceRecord: choiceRecord ? { choice: choiceRecord.choice || '', costPaid: choiceRecord.costPaid || '' } : null,
        sensitiveTopics: { ...STATE.sensitiveTopics },
        intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle',
        graphState: window.TwinGraphEngine?.getState?.() || null,
        passportState: rp?.getState?.() || null
      });
      STATE.excavationSession = session;
      rp?.setExcavationSession?.(session);
    } else {
      STATE.excavationSession = null;
      STATE.canvasOpen = true;
      STATE.maxUnlockedTab = 1;
    }

    STATE.phase = 'chat';
    STATE.shortlist = null;
    computeShortlist();
    syncOrbState();
    render({ full: true, scrollChatBottom: true });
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
    launchDeepExcavation(STATE.selectedChoiceRecord);
  }

  function handleExcavationBeat1({ optionId = '', freeText = '' } = {}) {
    const ex = window.TwinIntentExcavator;
    const session = STATE.excavationSession;
    if (!ex || !session || session.status !== 'beat1') return;

    const opt = (session.beat1?.options || []).find(o => o.id === optionId);
    const userLabel = freeText ? freeText.trim() : (opt?.label || '');
    if (!userLabel) return;

    const next = ex.submitBeat1(session, { optionId: optionId || undefined, freeText: freeText ? freeText.trim() : undefined });
    STATE.excavationSession = next;
    window.TwinReceptionPassport?.setExcavationSession?.(next);
    window.TwinParticleOrb?.pulse?.({ strength: 0.65 });

    if (next.status === 'paused_safety') {
      STATE.honestyMode = 'paused';
    } else if (next.honestyDose === 'gentle' && STATE.honestyMode === 'direct') {
      STATE.honestyMode = 'gentle';
    }
    render({ slots: ['topbar', 'chat'], scrollChatBottom: true });
  }

  function handleExcavationBeat2({ optionId = '', freeText = '', skipped = false } = {}) {
    const ex = window.TwinIntentExcavator;
    const rp = window.TwinReceptionPassport;
    const session = STATE.excavationSession;
    if (!ex || !session || session.status !== 'beat2') return;

    const cal = rp?.computeCalibrationEngine?.() || null;
    const res = ex.submitBeat2(session, {
      optionId: optionId || undefined,
      freeText: freeText ? freeText.trim() : undefined,
      skipped,
      calibrationLedger: cal
    });
    const completed = res?.session || session;
    STATE.excavationSession = completed;
    rp?.setExcavationSession?.(completed);

    const visibleCards = rp?.getVisiblePerspectiveCards?.() || completed.synthesizedCards || [];
    const deepUpIdx = visibleCards.findIndex(c => c.layer === 'deep_upward');
    STATE.guessIdx = deepUpIdx >= 0 ? deepUpIdx : 0;
    const activeCard = visibleCards[STATE.guessIdx] || visibleCards[0];

    STATE.maxUnlockedTab = Math.max(STATE.maxUnlockedTab, 1);
    STATE.activeCanvasTab = 'intent';
    STATE.canvasOpen = true;
    STATE.mobileCanvasOpen = window.innerWidth <= 960;

    const shortHead = activeCard?.guess || activeCard?.headline || 'Your Intent Card is ready';
    const trimmed = shortHead.length > 68 ? shortHead.slice(0, 68) + '…' : shortHead;
    pushChatTurn({
      kind: 'twin_chip',
      replaceByKey: 'chip_intent',
      prose: `I put your ${completed.domainMode === 'custom_choice' ? 'choice' : 'work traces'} and what you just told me together into one clear read.`,
      chip: {
        tab: 'intent',
        icon: '◈',
        title: 'Intent Card synthesized',
        meta: `${trimmed} · ${activeCard?.calibratedProbPct ?? activeCard?.confidencePct ?? 66}% confidence`,
        badge: 'Open →',
        shimmer: true
      }
    });

    window.TwinParticleOrb?.pulse?.({ strength: 0.85 });
    syncOrbState();
    render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: true });
  }

  function reSynthesizeExcavationCards() {
    const ex = window.TwinIntentExcavator;
    const rp = window.TwinReceptionPassport;
    const session = STATE.excavationSession;
    if (!ex || !session || session.status !== 'completed') return;
    const cal = rp?.computeCalibrationEngine?.() || null;
    ex.synthesizeCardsFromExcavation(session, {
      calibrationLedger: cal,
      authorizedScopes: Array.from(STATE.authorizedScopes),
      intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle'
    });
    rp?.setExcavationSession?.(session);
  }

  /* ============================================================================
   * Calibration -> Scouting -> Dual-Orb Resonance Live Check
   * ============================================================================ */
  function openCanvasTab(tab, opts = {}) {
    const tabRank = { intent: 1, calibrate: 2, top3: 3, reception: 4 };
    STATE.maxUnlockedTab = Math.max(STATE.maxUnlockedTab, tabRank[tab] || 1);
    STATE.activeCanvasTab = tab;
    STATE.canvasOpen = true;
    if (window.innerWidth <= 960) STATE.mobileCanvasOpen = true;
    syncOrbState();
    render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: Boolean(opts.scrollChatBottom) });
  }

  function buildScriptForCandidate(cand) {
    const slug = slugForPerson(cand.person);
    const twinName = getActiveTwinName();
    const base = A2A_SCRIPTS_TWIN[slug];
    if (base) {
      return base.map(row => ({ ...row, text: row.text.replaceAll('{TWIN}', twinName) }));
    }
    const first = (cand.person.name || 'them').split(' ')[0];
    const org = cand.person.organization || 'their team';
    return [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: `Hi, I'm ${twinName}, the founder's 1:1 Twin checking ${first}'s upcoming availability — no pricing or terms.` },
      { type: 'ask', typeLabel: 'Timing', from: 'your_twin', text: `Does ${first} have 15 minutes this month to trade notes on our verified 1-page breakdown?` },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: `I'm ${first}'s Twin at ${org}. Happy to review concrete data — much prefers 1 page of real numbers over a pitch deck.` },
      { type: 'judge', typeLabel: 'Good fit', from: 'their_twin', text: 'Good match for a 15-minute peer chat. Track record verified (0 defaults) — leaving next steps to the two principals.' },
      { type: 'handoff', typeLabel: 'Your turn', from: 'relay', text: 'Timing & fit confirmed (no terms discussed). Ready to authorize your first email.' }
    ];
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
      turnNum,
      maxTurns
    };
  }

  function initMultiTwinStream(top3) {
    stopA2ATimer();
    STATE.a2aFeed = [];
    STATE.a2aEmittedByKey = {};
    STATE.a2aCursor = 0;
    if (!top3.length) { STATE.a2aStreamState = 'standby'; return; }
    STATE.a2aActivePeerKey = top3[0].key;
    for (const c of top3) {
      const script = buildScriptForCandidate(c);
      if (script[0]) {
        STATE.a2aFeed.unshift(makeStreamEvent(c, script[0], 1, script.length));
        STATE.a2aEmittedByKey[c.key] = 1;
      } else {
        STATE.a2aEmittedByKey[c.key] = 0;
      }
    }
  }

  function renderA2AFeedRow(ev) {
    const isStopped = ev.typeLabel === 'Stopped';
    const twinName = getActiveTwinName();
    const who = ev.from === 'your_twin'
      ? `${twinName} → ${ev.targetFirst}'s Twin`
      : ev.from === 'their_twin'
        ? `${ev.targetFirst}'s Twin → ${twinName}`
        : `Ready · ${ev.targetFirst}`;
    const tagCls = isStopped ? 'is-stopped' : ev.type === 'handoff' ? 'is-handoff' : '';
    return `
      <article class="a2a-row is-${esc(ev.from)} is-type-${esc(ev.type)} ${isStopped ? 'is-stopped' : ''}">
        <span class="a2a-dot" aria-hidden="true"></span>
        <div>
          <div class="a2a-head">
            <strong>${esc(who)}</strong>
            <span class="a2a-tag ${tagCls}">${esc(ev.typeLabel)}</span>
          </div>
          <p class="a2a-text">${esc(ev.text)}</p>
          ${ev.type === 'handoff' && !isStopped ? `
            <button type="button" class="a2a-cta" data-open-send-modal="${esc(ev.targetKey)}">Authorize &amp; send to ${esc(ev.targetFirst)} →</button>
          ` : ''}
        </div>
      </article>
    `;
  }

  function syncResonanceDom(ev, top3) {
    const peerNameEl = document.querySelector('[data-bridge-peer-name]');
    const peerOrgEl = document.querySelector('[data-bridge-peer-org]');
    const statusEl = document.querySelector('[data-a2a-status-label]');
    const stageEl = document.querySelector('.a2a-resonance-stage');
    if (ev && peerNameEl) peerNameEl.textContent = `${ev.targetFirst}'s Twin`;
    if (ev && peerOrgEl) peerOrgEl.textContent = ev.targetOrg;
    if (statusEl) {
      statusEl.textContent = STATE.a2aStreamState === 'streaming' ? 'Checking timing'
        : STATE.a2aStreamState === 'complete' ? `All ${top3.length} checked`
          : STATE.a2aStreamState === 'paused' ? 'Paused'
            : STATE.a2aStreamState === 'stopped' ? 'Stopped' : 'Ready';
    }
    if (stageEl) stageEl.classList.toggle('is-live', STATE.a2aStreamState === 'streaming');
  }

  function tickMultiTwinStream() {
    if (STATE.a2aStreamState !== 'streaming') { stopA2ATimer(); return; }
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) { stopA2ATimer(); return; }

    let emitted = null;
    for (let tries = 0; tries < top3.length; tries++) {
      const idx = (STATE.a2aCursor + tries) % top3.length;
      const cand = top3[idx];
      const script = buildScriptForCandidate(cand);
      const count = STATE.a2aEmittedByKey[cand.key] || 0;
      if (count < script.length) {
        STATE.a2aEmittedByKey[cand.key] = count + 1;
        emitted = makeStreamEvent(cand, script[count], count + 1, script.length);
        STATE.a2aCursor = (idx + 1) % top3.length;
        break;
      }
    }

    if (!emitted) {
      STATE.a2aStreamState = 'complete';
      stopA2ATimer();
      syncOrbState();
      render({ slots: ['topbar', 'canvas'] });
      return;
    }

    STATE.a2aFeed.unshift(emitted);
    STATE.a2aActivePeerKey = emitted.targetKey;
    try {
      const targetCand = top3.find(c => c.key === emitted.targetKey);
      if (targetCand) {
        window.TwinReceptionPassport?.startOrGetA2A?.(targetCand.person);
        window.TwinReceptionPassport?.stepA2A?.(targetCand.key);
      }
    } catch {}

    const feedEl = document.querySelector('[data-a2a-feed-list]');
    if (feedEl && (STATE.a2aFilter === 'all' || STATE.a2aFilter === emitted.targetKey)) {
      feedEl.insertAdjacentHTML('afterbegin', renderA2AFeedRow(emitted));
      const newCta = feedEl.querySelector('.a2a-row:first-child [data-open-send-modal]');
      if (newCta) newCta.addEventListener('click', () => openSendAuthModal(newCta.dataset.openSendModal));
    }
    syncResonanceDom(emitted, top3);
  }

  function ensureMultiTwinStreaming() {
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) return;
    if (!STATE.a2aFeed.length) initMultiTwinStream(top3);
    if (STATE.a2aStreamState === 'paused' || STATE.a2aStreamState === 'stopped' || STATE.a2aStreamState === 'complete') return;
    STATE.a2aStreamState = 'streaming';
    stopA2ATimer();
    syncOrbState();
    syncResonanceDom(STATE.a2aFeed[0] || null, top3);
    STATE.a2aTimerId = window.setInterval(tickMultiTwinStream, 780);
  }

  function startScoutSequence() {
    clearScoutTimers();
    STATE.maxUnlockedTab = Math.max(STATE.maxUnlockedTab, 3);
    STATE.activeCanvasTab = 'top3';
    STATE.canvasOpen = true;
    if (window.innerWidth <= 960) STATE.mobileCanvasOpen = true;
    STATE.scoutPhase = 'scouting';
    STATE.scoutStep = 1;
    syncOrbState();
    window.TwinParticleOrb?.pulse?.();
    render({ slots: ['topbar', 'canvas'] });

    const t1 = setTimeout(() => { STATE.scoutStep = 2; render({ slots: ['canvas'] }); }, 320);
    const t2 = setTimeout(() => { STATE.scoutStep = 3; render({ slots: ['canvas'] }); }, 640);
    const t3 = setTimeout(() => {
      STATE.shortlist = null;
      const p1 = computeShortlist();
      STATE.scoutPhase = 'ready';
      const top3 = p1?.weeklyTop3 || [];
      if (top3.length) STATE.selectedPersonKey = top3[0].key;
      initMultiTwinStream(top3);
      STATE.a2aStreamState = 'streaming';
      syncOrbState();
      window.TwinParticleOrb?.pulse?.({ strength: 0.78 });

      const names = top3.map(c => c.person.name.split(' ')[0]).join(', ');
      pushChatTurn({
        kind: 'twin_chip',
        replaceByKey: 'chip_top3',
        prose: `Shortlisted ${top3.length} high-fit operators for this week (${names}) and started live Twin ⇄ Twin timing checks on the right.`,
        chip: {
          tab: 'top3',
          icon: '✦',
          title: `Top ${top3.length} shortlisted · ${names}`,
          meta: 'Fit × Route × Timing ranked · Twins checking timing live',
          badge: 'Review →',
          shimmer: true
        }
      });

      render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: true });
      ensureMultiTwinStreaming();
    }, 980);

    STATE.scoutTimers = [t1, t2, t3];
  }

  /* ============================================================================
   * Apple-Pay-Grade Send Authorization Modal (Single Source of Truth!)
   * ============================================================================ */
  function findCandidateByKey(candidateKey) {
    const p1 = STATE.shortlist || computeShortlist();
    return [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === candidateKey) || null;
  }

  function generateModalDraft({ candidateKey, variantIdx, attachPassport, forceNextGen = false, trigger = 'modal_open' }) {
    const item = findCandidateByKey(candidateKey);
    const ro = window.TwinReplyOptimizer;
    if (!item || !ro?.generateEvolvedDraft) return null;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || null;
    return ro.generateEvolvedDraft({
      candidate: item,
      person: item.person,
      route: item.fpt?.exchange?.bestPath || null,
      intent: window.TwinIntentEngine?.getState?.()?.intent || null,
      passport,
      twinSignal: getTwinSignalForTarget(item.key),
      attachPassport,
      forceNextGen,
      trigger,
      variantIndex: variantIdx
    });
  }

  function openSendAuthModal(candidateKey) {
    const item = findCandidateByKey(candidateKey);
    if (!item) return;
    stopSendCountdown();
    STATE.selectedPersonKey = item.key;

    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { attachByDefault: true };
    const attach = passport.attachByDefault !== false;
    const bundle = generateModalDraft({
      candidateKey: item.key,
      variantIdx: 0,
      attachPassport: attach,
      forceNextGen: false,
      trigger: 'modal_open'
    });
    const subject = bundle?.subject || `Quick 1-page review for ${item.person.name.split(' ')[0]}`;
    const body = bundle?.body || '';
    const policy = window.TwinReplyOptimizer?.evaluateOutboundPolicy?.(subject, body) || { allowedForAutoSend: true, flags: [] };

    let deltaBanner = '';
    if (bundle?.generation > 1 && STATE.lastEvolvedFromName && STATE.lastEvolvedFromName !== item.person.name.split(' ')[0]) {
      deltaBanner = `Inherited v${bundle.generation} writing genome from your ${STATE.lastEvolvedFromName} outreach (${bundle.evolutionSummary || 'sharper opener + tighter word budget'}).`;
    } else if (bundle?.generation > 1 && bundle?.evolutionSummary) {
      deltaBanner = `v${bundle.generation} active · ${bundle.evolutionSummary}`;
    }

    STATE.sendModal = {
      open: true,
      candidateKey: item.key,
      variantIdx: 0,
      attachPassport: attach,
      bundle,
      originalBody: body,
      subject,
      body,
      edited: false,
      deltaBanner,
      policyCheck: policy,
      fbDownOpen: false,
      fbDownNote: '',
      mode: 'reviewing',
      countdownMs: 4000,
      countdownTimerId: 0,
      justCopied: false
    };

    render({ slots: ['modal'] });
  }

  function closeSendAuthModal() {
    stopSendCountdown();
    STATE.sendModal.open = false;
    STATE.sendModal.mode = 'reviewing';
    render({ slots: ['modal'] });
  }

  function updateSendModalLiveMetrics() {
    const sm = STATE.sendModal;
    const item = findCandidateByKey(sm.candidateKey);
    const ro = window.TwinReplyOptimizer;
    if (!item || !ro) return;

    const policy = ro.evaluateOutboundPolicy ? ro.evaluateOutboundPolicy(sm.subject, sm.body) : { allowedForAutoSend: true, flags: [] };
    sm.policyCheck = policy;
    const score = ro.scoreDraftQuality ? ro.scoreDraftQuality(sm.body, {
      person: item.person,
      route: item.fpt?.exchange?.bestPath || null,
      passport: sm.attachPassport ? window.TwinReceptionPassport?.getTrackRecordPassport?.() : null,
      twinSignal: getTwinSignalForTarget(item.key)
    }) : null;

    const metaEl = document.querySelector('[data-send-live-meta]');
    if (metaEl && score) {
      metaEl.textContent = `Draft v${sm.bundle?.generation || 1} · ~${score.replyOddsPct}% reply odds · ${countWords(sm.body)} words`;
    }
    const policySlot = document.querySelector('[data-send-policy-slot]');
    if (policySlot) {
      policySlot.innerHTML = !policy.allowedForAutoSend
        ? `<div class="auth-policy-block"><b>Auto-Send locked by red-line guard:</b> ${esc(policy.flags.map(f => f.reason).join(' · '))} Remove the flagged line or send manually.</div>`
        : '';
    }
    const autoBtn = document.querySelector('[data-send-auto-start]');
    if (autoBtn) autoBtn.disabled = !policy.allowedForAutoSend;
  }

  function finalizeAuthorizedSend(sendMode) {
    stopSendCountdown();
    const sm = STATE.sendModal;
    const item = findCandidateByKey(sm.candidateKey);
    if (!item) return;

    const p1 = STATE.shortlist || computeShortlist();
    const activePlay = getSelectedPlay(item, p1);
    const ro = window.TwinReplyOptimizer;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || null;
    const route = item.fpt?.exchange?.bestPath || null;
    const intent = window.TwinIntentEngine?.getState?.()?.intent || null;
    const twinSignal = getTwinSignalForTarget(item.key);

    // 1. Learn from human edit WITHOUT double-bumping generation!
    if (sm.edited && sm.body.trim() !== sm.originalBody.trim() && ro?.evolveFromHumanEdit) {
      ro.evolveFromHumanEdit({
        candidateKey: item.key,
        candidateName: item.person.name,
        originalBody: sm.originalBody,
        editedBody: sm.body,
        person: item.person,
        candidate: item,
        route,
        intent,
        passport,
        twinSignal,
        bumpGeneration: false
      });
    }

    // 2. Evolve genome exactly +1 generation & persist sendMode
    let evolvedGen = (sm.bundle?.generation || 1) + 1;
    if (ro?.evolveFromSent) {
      const ev = ro.evolveFromSent({
        candidateKey: item.key,
        candidateName: item.person.name,
        finalSubject: sm.subject,
        finalBody: sm.body,
        sendMode,
        outcome: 'sent',
        channel: 'Email',
        person: item.person,
        candidate: item,
        route,
        intent,
        passport,
        twinSignal
      });
      if (ev?.generation) evolvedGen = ev.generation;
    }

    const first = item.person.name.split(' ')[0];
    STATE.lastEvolvedFromName = first;
    STATE.sentKeys.add(item.key);
    STATE.sentModeByKey[item.key] = sendMode;
    STATE.receptionKey = item.key;
    STATE.maxUnlockedTab = Math.max(STATE.maxUnlockedTab, 4);

    // One-time user-signed grant token (keeps HARD_CODE_PERMISSIONS.hasOutboundAutoSendTool === false intact!)
    const grantToken = sendMode === 'auto_undo'
      ? `grant_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
      : null;

    if (activePlay) {
      silentlyLockBet(item, activePlay, {
        dispatchMode: sendMode === 'auto_undo' ? 'auto_authorized' : 'manual_human',
        grantToken
      });
    }
    window.TwinReceptionPassport?.getOrCreateReception?.(item.person);

    const modeLabel = sendMode === 'auto_undo' ? `Authorized auto-send via ${getActiveTwinName()}` : 'Copied for manual send';
    pushChatTurn({
      kind: 'twin_chip',
      replaceByKey: `chip_sent_${item.key}`,
      prose: `${modeLabel} to ${item.person.name}. Email genome evolved to v${evolvedGen} for your next contact — and ${first}'s Reception Room is now live on the right.`,
      chip: {
        tab: 'reception',
        receptionKey: item.key,
        icon: '⇄',
        title: `${first}'s Twin Reception Room open`,
        meta: `${modeLabel} · Genome now v${evolvedGen}`,
        badge: 'Open room →',
        shimmer: true
      }
    });

    sm.mode = 'sent_done';
    window.TwinParticleOrb?.pulse?.({ strength: 0.9 });
    STATE.activeCanvasTab = 'reception';
    STATE.canvasOpen = true;
    syncOrbState();
    render({ slots: ['topbar', 'chat', 'canvas', 'modal'], scrollChatBottom: true });
  }

  function startAutoSendCountdown() {
    const sm = STATE.sendModal;
    updateSendModalLiveMetrics();
    if (!sm.policyCheck?.allowedForAutoSend) {
      render({ slots: ['modal'] });
      return;
    }
    stopSendCountdown();
    sm.mode = 'auto_countdown';
    sm.countdownMs = 4000;
    render({ slots: ['modal'] });

    const startedAt = Date.now();
    sm.countdownTimerId = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const remain = Math.max(0, 4000 - elapsed);
      sm.countdownMs = remain;
      const fill = document.querySelector('[data-cd-fill]');
      const label = document.querySelector('[data-cd-secs]');
      if (fill) fill.style.transform = `scaleX(${Math.max(0, remain / 4000)})`;
      if (label) label.textContent = `${(remain / 1000).toFixed(1)}s`;
      if (remain <= 0) {
        finalizeAuthorizedSend('auto_undo');
      }
    }, 80);
  }

  /* ============================================================================
   * Micro-Feedback (👍 / 👎) & Context-Aware Main Chat Composer
   * ============================================================================ */
  function handleMicroFeedback(vote, targetType, targetId, label) {
    const sentiment = vote === 'up' ? 'good' : 'bad';
    STATE.feedbackVotes[`${targetType}:${targetId}`] = vote;
    window.TwinParticleOrb?.pulse?.();

    try {
      window.TwinIntentEngine?.recordMicroFeedback?.({ targetType, targetId, sentiment, context: { label: label || targetId } });
    } catch {}

    if (targetType === 'modal_draft') {
      const sm = STATE.sendModal;
      if (sentiment === 'down') {
        sm.fbDownOpen = true;
        render({ slots: ['modal'] });
      } else {
        sm.fbDownOpen = false;
        const item = findCandidateByKey(sm.candidateKey);
        if (item && window.TwinReplyOptimizer?.evolveFromFeedback) {
          window.TwinReplyOptimizer.evolveFromFeedback({
            candidateKey: item.key,
            candidateName: item.person.name,
            sentiment: 'good',
            note: 'keep sharp concrete style',
            currentBody: sm.body,
            baseBody: sm.originalBody,
            candidate: item,
            person: item.person,
            route: item.fpt?.exchange?.bestPath || null,
            intent: window.TwinIntentEngine?.getState?.()?.intent || null,
            passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
            twinSignal: getTwinSignalForTarget(item.key)
          });
          sm.deltaBanner = 'Style locked in — your Twin will preserve this tone on future drafts.';
        }
        render({ slots: ['modal'] });
      }
      return;
    }

    if (sentiment === 'bad') {
      STATE.pendingFeedbackTarget = { type: targetType, id: targetId, label: label || targetType };
    } else if (STATE.pendingFeedbackTarget?.id === targetId) {
      STATE.pendingFeedbackTarget = null;
    }

    if (targetType === 'guess') {
      try { window.TwinReceptionPassport?.reactToGuessCard?.(targetId, sentiment === 'good' ? 'yes' : 'no', ''); } catch {}
      if (sentiment === 'good') {
        pushChatTurn({
          kind: 'twin_chip',
          replaceByKey: 'chip_calibrate',
          prose: 'Direction locked. Next: review 1 smart move and vote on 5 quick picks to dial in your exact taste.',
          chip: { tab: 'calibrate', icon: '◎', title: 'Taste calibration ready', meta: '1 high-leverage move + 5 quick picks', badge: 'Calibrate →', shimmer: true }
        });
        openCanvasTab('calibrate', { scrollChatBottom: true });
        return;
      } else {
        const persp = window.TwinReceptionPassport?.getState?.()?.perspective;
        if (persp?.resistanceSteppedDown) STATE.honestyMode = 'gentle';
        pushChatTurn({
          kind: 'twin_prose',
          prose: 'Fair pushback — tell me in one sentence below whether the target, timing, or scope felt off, and I will recalculate.'
        });
      }
    } else if (targetType === 'move') {
      if (sentiment === 'good') {
        window.TwinIntentEngine?.respondIntervention?.(targetId, 'want');
        STATE.ivCursor += 1;
      } else {
        STATE.dismissedIvIds.add(targetId);
        window.TwinIntentEngine?.respondIntervention?.(targetId, 'reject');
      }
      STATE.shortlist = null;
      computeShortlist();
    } else if (targetType === 'trypick') {
      window.TwinIntentEngine?.rateTryPick?.(targetId, sentiment === 'good' ? 'yes' : 'no', sentiment === 'bad' ? 'Downvoted in calibration' : '');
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
            note: sentiment === 'good' ? 'Positive outcome' : 'Negative outcome'
          });
          triggerWalletPulse();
        }
      }
    }

    render({ slots: ['chat', 'canvas'], scrollChatBottom: sentiment === 'bad' });
  }

  function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    STATE.dialogueInput = '';
    STATE.hintsOpen = false;

    // Route directly into active Beat 1 or Beat 2 Deep Intent Excavation!
    if (STATE.excavationSession?.status === 'beat1') {
      handleExcavationBeat1({ freeText: text });
      return;
    }
    if (STATE.excavationSession?.status === 'beat2') {
      handleExcavationBeat2({ freeText: text });
      return;
    }

    pushChatTurn({ kind: 'user', text });
    window.TwinParticleOrb?.pulse?.();
    const low = text.toLowerCase();

    // Crisis / burnout circuit breaker
    if (/burnout|overwhelmed|can't handle|exhausted|stressed out|can't do this|giving up/.test(low)) {
      STATE.honestyMode = 'paused';
      pushChatTurn({
        kind: 'twin_prose',
        prose: 'Take a breath — I paused all direct nudges so there is zero pressure. Come back whenever you want, or just let me quietly look up info.'
      });
      render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: true });
      return;
    }

    // Pending 👎 correction context
    if (STATE.pendingFeedbackTarget) {
      const target = STATE.pendingFeedbackTarget;
      STATE.pendingFeedbackTarget = null;
      const corr = window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: target.id,
        rawText: text,
        sourceContext: target.type
      });
      const axisLabel = corr?.axis === 'timing' ? 'timing' : corr?.axis === 'size' ? 'deal size' : 'who to target';
      reSynthesizeExcavationCards();
      pushChatTurn({
        kind: 'twin_prose',
        prose: `Got it — logged that as a "${axisLabel}" adjustment, updated your Intent Graph, and refreshed your shortlist.`
      });
      if (STATE.maxUnlockedTab >= 3) startScoutSequence();
      else render({ slots: ['chat', 'canvas'], scrollChatBottom: true });
      return;
    }

    // Context-aware questions ("Why Harry?", "track record", "skip X", "highest odds", "calibrate")
    if (/why\s+(harry|saurav|adam)/i.test(low)) {
      const matchName = low.match(/why\s+(harry|saurav|adam)/i)[1];
      const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
      const cand = top3.find(c => c.person.name.toLowerCase().includes(matchName)) || top3[0];
      if (cand) {
        const r = localizeFptReasons(cand);
        STATE.selectedPersonKey = cand.key;
        pushChatTurn({
          kind: 'twin_chip',
          prose: `${cand.person.name} (${cand.person.organization}) stands out on 3 signals: ${r.fit} ${r.path}`,
          chip: { tab: 'top3', icon: '✦', title: `Inspect ${cand.person.name}'s dossier`, meta: r.timing, badge: 'View →', shimmer: false }
        });
        openCanvasTab('top3', { scrollChatBottom: true });
        return;
      }
    }

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no)\s+(.+)$/i);
    if (skipMatch && skipMatch[1]) {
      const term = skipMatch[1].trim().replace(/[.!?]+$/, '');
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_avoid',
        rawText: `skip ${term}`,
        sourceContext: 'chat'
      });
      pushChatTurn({ kind: 'twin_prose', prose: `Added "${term}" to your Avoid list and refreshing your Top 3 now.` });
      startScoutSequence();
      return;
    }

    if (/highest odds|higher odds|safest|prob\b/.test(low)) {
      window.TwinPlaybookEngine?.setPlaySortMode?.('prob');
      pushChatTurn({ kind: 'twin_prose', prose: 'Switched approach ranking to Highest Odds first — updating your Top 3.' });
      startScoutSequence();
      return;
    }

    if (/track record|passport|trust limit|limit/.test(low)) {
      STATE.modal = 'passport';
      pushChatTurn({ kind: 'twin_prose', prose: 'Opened your verified Track Record & pilot trust limit.' });
      render({ slots: ['chat', 'modal'], scrollChatBottom: true });
      return;
    }

    if (/calibrate|outside pick|smart move|quick pick/.test(low)) {
      pushChatTurn({ kind: 'twin_prose', prose: 'Switched the right panel to Taste Calibration so you can test an outside pick.' });
      openCanvasTab('calibrate', { scrollChatBottom: true });
      return;
    }

    // Default: apply structured correction + refresh
    window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
      cardId: 'chat_refine',
      rawText: text,
      sourceContext: 'chat'
    });
    reSynthesizeExcavationCards();
    pushChatTurn({ kind: 'twin_prose', prose: `Saved that nuance into your 1:1 Twin's Intent Graph and updated your recommendations.` });
    if (STATE.maxUnlockedTab >= 3) startScoutSequence();
    else render({ slots: ['chat', 'canvas'], scrollChatBottom: true });
  }

  function exportSovereignJson() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        product: 'LokaChat 1:1 Twin',
        excavationSession: STATE.excavationSession,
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
      a.download = `lokachat-1to1-twin-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {}
  }

  /* ============================================================================
   * RENDERERS: 3-STEP ONBOARDING (112px Soul Orb + Clear 1:1 Twin Intro)
   * ============================================================================ */
  function renderOnboardingStage() {
    const stepNum = STATE.phase === 'name_twin' ? 1 : STATE.phase === 'google_auth' ? 2 : 3;
    const displayName = (STATE.twinNameInput || '').trim() || 'Nora';
    const scopeCount = STATE.authorizedScopes.size;

    let bodyHtml = '';
    if (STATE.phase === 'name_twin') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="1">
          <div class="ob-orb-stage">
            <canvas class="orb-112" data-orb="112" aria-label="Your 1:1 Twin"></canvas>
          </div>
          <span class="ob-twin-badge"><i class="dot-live" aria-hidden="true"></i><span>1:1 Digital Twin</span></span>
          <h1 class="ob-title">Name your 1:1 Twin</h1>
          <p class="ob-subtitle">Your 1:1 digital twin — built from your real work, choices, and judgment. It uncovers what you truly want, scouts the right people, and represents you ahead of every meeting.</p>
          <form class="ob-name-form" data-name-twin-form>
            <div class="ob-name-capsule">
              <input type="text" class="ob-name-field" data-twin-name-inp value="${esc(STATE.twinNameInput)}" maxlength="20" autocomplete="off" spellcheck="false" placeholder="e.g., Nora, Alex" aria-label="Name your 1:1 Twin">
              <button type="submit" class="ob-name-submit"><span>Continue</span><span aria-hidden="true">→</span></button>
            </div>
          </form>
        </div>
      `;
    } else if (STATE.phase === 'google_auth') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="2">
          <div class="ob-orb-stage">
            <canvas class="orb-112" data-orb="112" aria-label="${esc(displayName)}"></canvas>
          </div>
          <h1 class="ob-title">Connect Google so <em>${esc(displayName)}</em> learns from your real work</h1>
          <p class="ob-subtitle">No profile forms to fill out. What you actually do reveals more than a bio. Toggle any read-only source below.</p>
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
            <div class="ob-sources-row" role="group" aria-label="Google read-only sources">
              ${BEHAVIOR_SOURCES.map(src => {
                const isOn = STATE.authorizedScopes.has(src.id);
                return `
                  <button type="button" class="ob-source-pill ${isOn ? 'is-on' : ''}" data-toggle-scope="${src.id}" data-tip="${esc(src.tip)}" aria-pressed="${isOn}">
                    <span aria-hidden="true">${isOn ? '✓' : '+'}</span>
                    <span>${esc(src.label)}</span>
                  </button>
                `;
              }).join('')}
            </div>
            ${scopeCount < 2 ? `<p class="ob-low-conf-note">Only ${scopeCount} source${scopeCount === 1 ? '' : 's'} enabled — ${esc(displayName)} will read strictly what you allow and show lower confidence honestly.</p>` : ''}
            <button type="button" class="ob-sample-link" data-google-connect>Try with real sample data first (no sign-in)</button>
          </div>
          <div class="ob-privacy-footer">
            <span>Read-only · Never sends without your approval · Wipe in 1 click</span>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="3">
          <div class="ob-orb-stage">
            <canvas class="orb-112" data-orb="112" style="width:72px;height:72px" aria-label="${esc(displayName)}"></canvas>
          </div>
          <h1 class="ob-title">Saying what you want is easy. Pick one choice you actually paid a price for.</h1>
          <div class="ob-choice-list" role="list">
            ${CHOICE_COST_PRESETS.map(pr => `
              <button type="button" class="ob-choice-card" data-pick-choice="${pr.id}">
                <span class="ob-choice-body">
                  <span class="ob-choice-main">${esc(pr.choice)}</span>
                  <span class="ob-choice-cost"><span class="ob-choice-cost-tag">Cost paid</span>${esc(pr.costPaid)}</span>
                </span>
                <span class="ob-choice-arrow" aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>
          <div class="ob-divider"><span>Or write your own</span></div>
          <form class="ob-custom-form" data-custom-choice-form>
            <input type="text" class="ob-custom-inp" data-custom-choice-inp value="${esc(STATE.customChoiceText)}" placeholder="A choice you made or got stuck on…" aria-label="A choice you made">
            <span class="ob-custom-sep" aria-hidden="true"></span>
            <input type="text" class="ob-custom-inp" data-custom-cost-inp value="${esc(STATE.customCostText)}" placeholder="What it cost you…" aria-label="What it cost you">
            <button type="submit" class="ob-custom-submit" aria-label="Continue">→</button>
          </form>
          <div class="ob-step3-footer">
            ${scopeCount < 2 ? `<span class="ob-step3-hint">With ${scopeCount} Google source${scopeCount === 1 ? '' : 's'} enabled, this choice will be ${esc(displayName)}'s main signal.</span>` : ''}
            <button type="button" class="ob-skip-link" data-skip-choice>Skip for now</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="ob-stage" data-ob-phase="${esc(STATE.phase)}">
        <header class="ob-top-bar" aria-label="Setup progress">
          <div class="ob-top-left">
            ${stepNum > 1 ? `<button type="button" class="ob-back-btn" data-ob-back><span aria-hidden="true">←</span><span>Back</span></button>` : ''}
          </div>
          <div class="ob-dots" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${stepNum}">
            <span class="ob-dot ${stepNum === 1 ? 'is-active' : 'is-done'}"></span>
            <span class="ob-dot ${stepNum === 2 ? 'is-active' : stepNum > 2 ? 'is-done' : ''}"></span>
            <span class="ob-dot ${stepNum === 3 ? 'is-active' : ''}"></span>
          </div>
          <div></div>
        </header>
        <main class="ob-center">${bodyHtml}</main>
      </div>
    `;
  }

  /* ============================================================================
   * RENDERER SLOT 1: FLOATING TOPBAR
   * ============================================================================ */
  function renderTopbarContent() {
    const name = getActiveTwinName();
    const p = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const statusText = STATE.scoutPhase === 'scouting' ? 'Scouting Top 3 (12 → 3)…'
      : STATE.a2aStreamState === 'streaming' ? 'Twins checking timing live'
        : STATE.excavationSession?.status === 'beat1' ? 'Listening · Round 1 of 2'
          : STATE.excavationSession?.status === 'beat2' ? 'Refining · Round 2 of 2' : '';

    // Check pending escalations across all sent targets
    let escCount = 0;
    for (const k of STATE.sentKeys) {
      const brief = window.TwinReceptionPassport?.buildPreMeetingBrief?.(k, findCandidateByKey(k)?.person);
      escCount += brief?.pendingEscalations?.length || 0;
    }

    return `
      <div class="ai-top-left">
        <button type="button" class="ai-brand" data-brand-home>
          <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
          <span>${esc(name)}</span>
          <span class="ai-brand-sub">1:1 Twin</span>
        </button>
        ${statusText ? `<span class="top-quiet-status"><i class="dot-live" aria-hidden="true"></i><span>${esc(statusText)}</span></span>` : ''}
      </div>

      <div class="ai-top-right">
        <button type="button" class="ai-top-btn" data-wallet-card data-open-modal="passport">
          <span>Track record · <span class="num-mono">${p.verifiedCount}</span> verified</span>
        </button>
        ${STATE.maxUnlockedTab >= 1 ? `
          <button type="button" class="ai-top-btn desktop-only ${STATE.canvasOpen ? 'is-active' : ''}" data-toggle-canvas>
            <span>${STATE.canvasOpen ? 'Workspace ▸' : 'Workspace ◂'}</span>
            ${escCount > 0 ? `<span class="top-badge-dot">${escCount}</span>` : ''}
          </button>
          <button type="button" class="ai-top-btn mobile-only" data-toggle-mobile-canvas>
            <span>Workspace</span>
            ${escCount > 0 ? `<span class="top-badge-dot">${escCount}</span>` : ''}
          </button>
        ` : ''}
      </div>
    `;
  }

  /* ============================================================================
   * RENDERER SLOT 2: LEFT PURE CONVERSATION RAIL (ZERO NESTED DIALOGS!)
   * ============================================================================ */
  function renderChatRailContent() {
    const name = getActiveTwinName();
    const sess = STATE.excavationSession;
    const blocks = [];

    // 1. Beat 1: Deep Intent Excavation Opening + Contradiction + Socratic Probe #1
    if (sess?.beat1) {
      const b1 = sess.beat1;
      const isBeat1Active = sess.status === 'beat1';
      blocks.push(`
        <section class="turn-twin" aria-label="Intent excavation round 1">
          <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
          <div class="turn-twin-body">
            <span class="turn-twin-name">${esc(name)} · Your 1:1 Twin</span>
            <p class="turn-prose is-muted">${esc(b1.scanSummary)}</p>
            <p class="turn-prose">${esc(b1.affirmation)}</p>
            <div class="exc-gap-card">
              <div class="exc-gap-col">
                <span class="exc-gap-label">${esc(b1.gapLeftLabel)}</span>
                <span class="exc-gap-val">${esc(b1.gapLeftVal)}</span>
              </div>
              <span class="exc-gap-arrow" aria-hidden="true">→</span>
              <div class="exc-gap-col is-right">
                <span class="exc-gap-label">${esc(b1.gapRightLabel)}</span>
                <span class="exc-gap-val">${esc(b1.gapRightVal)}</span>
              </div>
            </div>
            <p class="turn-prose is-serif">${esc(b1.question)}</p>
            ${isBeat1Active ? `
              <div class="exc-options" role="group" aria-label="Quick answers">
                ${(b1.options || []).map(opt => `
                  <button type="button" class="exc-opt-btn" data-exc-b1="${esc(opt.id)}">
                    <span>${esc(opt.label)}</span>
                    <span class="opt-arrow" aria-hidden="true">→</span>
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </section>
      `);
    }

    // User's Beat 1 Reply Bubble
    if (sess?.beat1Response) {
      const b1Opt = (sess.beat1?.options || []).find(o => o.id === sess.beat1Response.optionId);
      const b1Text = sess.beat1Response.freeText || b1Opt?.label || sess.beat1Response.classifiedText || '';
      if (b1Text) blocks.push(`<div class="turn-user"><div class="user-bubble">${esc(b1Text)}</div></div>`);
    }

    // Safety Circuit Breaker (if crisis triggered in Beat 1)
    if (sess?.status === 'paused_safety' && sess.safetyPause) {
      blocks.push(`
        <section class="turn-twin" aria-label="Safety pause">
          <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
          <div class="turn-twin-body">
            <span class="turn-twin-name">${esc(name)} · Paused gently</span>
            <p class="turn-prose">${esc(sess.safetyPause.message)}</p>
            <div class="ai-row">
              <button type="button" class="btn-outline" data-resume-gentle>Resume gently when ready →</button>
            </div>
          </div>
        </section>
      `);
    }

    // 2. Beat 2: Reflection + 1-Line Collapsible Reasoning Trace + Discriminating Probe #2
    if (sess?.beat2) {
      const b2 = sess.beat2;
      const isBeat2Active = sess.status === 'beat2';
      const rt = b2.reasoningTrace || {};
      const stripLabel = s => String(s || '').replace(/^(?:Surface|Pattern(?:\s*\([^)]+\))?|Current read|Ruled out)\s*:\s*/i, '');
      const cleanShift = String(rt.confidenceShift || 'Narrowing hypothesis')
        .replace(/\s*\(H\s*[\d.]+\s*→\s*[\d.]+\s*bits\)/i, '')
        .replace(/perfectionism_stall/g, 'Perfectionism stall')
        .replace(/rejection_fear/g, 'Rejection fear')
        .replace(/favor_debt_anxiety/g, 'Favor-debt friction')
        .replace(/decision_maker_gap/g, 'Aiming too low')
        .replace(/metric_unvalidated/g, 'Unvalidated proof')
        .replace(/clarity_cold_start/g, 'Open direction');
      blocks.push(`
        <section class="turn-twin" aria-label="Intent excavation round 2">
          <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
          <div class="turn-twin-body">
            <span class="turn-twin-name">${esc(name)}</span>
            <p class="turn-prose">${esc(b2.reflection)}</p>
            <div class="trace-block">
              <button type="button" class="trace-toggle" data-toggle-exc-trace aria-expanded="${STATE.excavationTraceOpen}">
                <span>✦ Read your pattern · ${esc(cleanShift)} · ${STATE.excavationTraceOpen ? 'Hide ▴' : 'See reasoning ▾'}</span>
              </button>
              ${STATE.excavationTraceOpen ? `
                <div class="trace-body">
                  ${rt.surfaceLine ? `<div><b>Surface:</b> ${esc(stripLabel(rt.surfaceLine))}</div>` : ''}
                  ${rt.midLine ? `<div><b>Pattern:</b> ${esc(stripLabel(rt.midLine))}</div>` : ''}
                  ${rt.deepLine ? `<div><b>Core signal:</b> ${esc(stripLabel(rt.deepLine))}</div>` : ''}
                  ${rt.ruledOut ? `<div><b>Ruled out:</b> ${esc(stripLabel(rt.ruledOut))}</div>` : ''}
                </div>
              ` : ''}
            </div>
            <p class="turn-prose is-serif">${esc(b2.question)}</p>
            ${isBeat2Active ? `
              <div class="exc-options" role="group" aria-label="Quick answers round 2">
                ${(b2.options || []).map(opt => `
                  <button type="button" class="exc-opt-btn" data-exc-b2="${esc(opt.id)}">
                    <span>${esc(opt.label)}</span>
                    <span class="opt-arrow" aria-hidden="true">→</span>
                  </button>
                `).join('')}
              </div>
              <div>
                <button type="button" class="btn-ghost muted" data-exc-b2-skip>Skip straight to my Intent Card →</button>
              </div>
            ` : ''}
          </div>
        </section>
      `);
    }

    // User's Beat 2 Reply Bubble
    if (sess?.beat2Response && !sess.beat2Response.skipped) {
      const b2Opt = (sess.beat2?.options || []).find(o => o.id === sess.beat2Response.optionId);
      const b2Text = sess.beat2Response.freeText || b2Opt?.label || sess.beat2Response.classification?.rawText || '';
      if (b2Text) blocks.push(`<div class="turn-user"><div class="user-bubble">${esc(b2Text)}</div></div>`);
    }

    // 3. Post-Excavation Pure Chat Turns & 1-Line Shimmer Artifact Chips
    for (const turn of STATE.chatTurns) {
      if (turn.kind === 'user') {
        blocks.push(`<div class="turn-user"><div class="user-bubble">${esc(turn.text)}</div></div>`);
      } else if (turn.kind === 'twin_chip') {
        const ch = turn.chip;
        const isCurrent = STATE.canvasOpen && STATE.activeCanvasTab === ch.tab;
        blocks.push(`
          <section class="turn-twin">
            <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
            <div class="turn-twin-body">
              <span class="turn-twin-name">${esc(name)}</span>
              ${turn.prose ? `<p class="turn-prose">${esc(turn.prose)}</p>` : ''}
              <button type="button" class="artifact-chip ${ch.shimmer && !isCurrent ? 'is-updated' : ''} ${isCurrent ? 'is-active' : ''}"
                data-open-canvas-tab="${esc(ch.tab)}" ${ch.receptionKey ? `data-open-recv-key="${esc(ch.receptionKey)}"` : ''}>
                <span class="artifact-chip-icon" aria-hidden="true">${esc(ch.icon || '◈')}</span>
                <span class="artifact-chip-main">
                  <span class="artifact-chip-title">${esc(ch.title)}</span>
                  <span class="artifact-chip-meta">${esc(ch.meta)}</span>
                </span>
                <span class="artifact-chip-right">${isCurrent ? 'Viewing' : esc(ch.badge || 'Open →')}</span>
              </button>
            </div>
          </section>
        `);
      } else {
        blocks.push(`
          <section class="turn-twin">
            <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
            <div class="turn-twin-body">
              <span class="turn-twin-name">${esc(name)}</span>
              <p class="turn-prose">${esc(turn.prose || turn.text || '')}</p>
            </div>
          </section>
        `);
      }
    }

    // Contextual single bottom composer placeholder + optional hints
    let placeholder = `Message ${name} — ask anything or refine your shortlist…`;
    if (sess?.status === 'beat1') placeholder = 'Or answer in your own words (even push back if I missed)…';
    else if (sess?.status === 'beat2') placeholder = 'Or describe what feels true in one honest line…';
    else if (STATE.pendingFeedbackTarget) placeholder = `Tell ${name} what felt off about ${STATE.pendingFeedbackTarget.label}…`;

    const showHints = sess?.status === 'completed';
    const quickHints = [
      'Why Harry?',
      'Skip slow mega-funds',
      'Show my track record & limit'
    ];
    const modeLabel = STATE.honestyMode === 'direct' ? 'Direct' : STATE.honestyMode === 'paused' ? 'Paused' : 'Gentle';

    return `
      <div class="chat-scroll" data-chat-scroll>
        <div class="chat-stream">${blocks.join('')}</div>
      </div>
      <div class="composer-dock">
        <div class="composer-inner">
          ${showHints ? `
            <div class="composer-hints">
              ${quickHints.map((q, i) => `<button type="button" class="hint-chip" data-quick-hint="${i}">${esc(q)}</button>`).join('')}
            </div>
          ` : ''}
          <form class="composer-box" data-dialogue-form>
            <textarea class="composer-textarea" rows="2" data-dialogue-inp placeholder="${esc(placeholder)}" aria-label="Message your 1:1 Twin">${esc(STATE.dialogueInput)}</textarea>
            <div class="composer-toolbar">
              <div class="composer-tools-left">
                <button type="button" class="composer-tool-pill" data-composer-sources title="Manage read-only Google sources">
                  <i class="dot-live" aria-hidden="true"></i>
                  <span>${STATE.authorizedScopes.size}/5 Google sources</span>
                </button>
                <button type="button" class="composer-tool-pill" data-composer-mode title="Switch Twin honesty intensity">
                  <span>1:1 Twin · ${esc(modeLabel)}</span>
                </button>
              </div>
              <div class="composer-tools-right">
                <span class="composer-key-hint desktop-only">↵ Send</span>
                <button type="submit" class="composer-send" aria-label="Send message">↑</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  /* ============================================================================
   * RENDERER SLOT 3: RIGHT FLOATING ARTIFACT ISLAND (4 PROGRESSIVE VIEWS)
   * ============================================================================ */
  function renderIntentCanvasPane() {
    const name = getActiveTwinName();
    const rp = window.TwinReceptionPassport;
    const persp = rp?.getState?.()?.perspective || {};
    const visibleCards = rp?.getVisiblePerspectiveCards?.() || STATE.excavationSession?.synthesizedCards || [];
    const activeIdx = Math.min(Math.max(0, STATE.guessIdx), Math.max(0, visibleCards.length - 1));
    const card = visibleCards[activeIdx] || visibleCards[0];
    if (!card) return '<div class="canvas-pane"><p class="turn-prose is-muted">Finish the quick dialogue on the left to generate your Intent Card.</p></div>';

    const layer = card.layer || 'deep_upward';
    const thesis = card.guess || card.headline || '';
    const probPct = card.calibratedProbPct ?? card.confidencePct ?? 66;
    const isDirectOn = STATE.honestyMode === 'direct' && !persp.resistanceSteppedDown && STATE.honestyMode !== 'paused';
    const cardId = card.id || `ex_${layer}`;
    const savedAction = STATE.completedCardActions.has(cardId) || Boolean(persp.cardOutcomes?.[cardId]?.actedWithin7d);

    // Mixed Provenance Evidence (Docs/Email + Your choice + You said verbatim quote!)
    const taggedEv = Array.isArray(card.evidenceTagged) && card.evidenceTagged.length
      ? card.evidenceTagged
      : (card.evidence || []).map(t => ({ text: t, sourceType: 'trace' }));

    const firstMove = Array.isArray(card.actionableMoves) && card.actionableMoves.length
      ? card.actionableMoves[0]
      : { title: card.nextAction || 'Send 1 concrete page to 1 trusted operator today', meta: card.tradeOff || 'Zero pitch — ask what looks off' };

    // Pass-1 Premortem Check (from TwinIntentEngine)
    const premortems = window.TwinIntentEngine?.getState?.()?.premortem || [];
    const pendingPm = premortems.find(pm => !pm.decision || pm.decision === 'pending');

    return `
      <div class="canvas-pane">
        <div class="ic-head-row">
          <div class="ic-tabs" role="tablist" aria-label="Intent angles">
            ${visibleCards.map((vc, idx) => `
              <button type="button" class="ic-tab ${idx === activeIdx ? 'is-active' : ''}" role="tab" aria-selected="${idx === activeIdx}" data-select-guess="${idx}">
                ${esc(LAYER_TAB_LABELS[vc.layer] || vc.layerLabel || 'Angle')}
              </button>
            `).join('')}
          </div>
          <span class="num-mono" style="font-size:12px;color:var(--ink-3)">${probPct}% sure</span>
        </div>

        <p class="ic-thesis">${esc(thesis)}</p>

        ${card.gapLeftVal && card.gapRightVal ? `
          <div class="exc-gap-card">
            <div class="exc-gap-col">
              <span class="exc-gap-label">${esc(card.gapLeftLabel || 'What you said')}</span>
              <span class="exc-gap-val">${esc(card.gapLeftVal)}</span>
            </div>
            <span class="exc-gap-arrow" aria-hidden="true">→</span>
            <div class="exc-gap-col is-right">
              <span class="exc-gap-label">${esc(card.gapRightLabel || 'What your record shows')}</span>
              <span class="exc-gap-val">${esc(card.gapRightVal)}</span>
            </div>
          </div>
        ` : ''}

        <div class="ic-section">
          <span class="ic-kicker">Grounded in your own record</span>
          <ul class="ic-evidence-list">
            ${taggedEv.slice(0, 3).map(ev => {
              const meta = formatSourceLabel(ev);
              const txt = typeof ev === 'string' ? ev : ev.text;
              return `
                <li class="ic-evidence-row">
                  <span class="ic-ev-src ${meta.isSelf ? 'is-self' : ''}">${esc(meta.label)}</span>
                  <span class="ic-ev-text">${esc(txt)}</span>
                </li>
              `;
            }).join('')}
          </ul>
        </div>

        <div class="ic-action-tray">
          <div>
            <div class="ic-action-title">${esc(typeof firstMove === 'string' ? firstMove : (firstMove.label || firstMove.title || card.nextAction || 'Ship 1 concrete page today'))}</div>
            ${(firstMove.detail || firstMove.meta) ? `<div class="ic-action-meta">${esc(firstMove.detail || firstMove.meta)}</div>` : ''}
          </div>
          <button type="button" class="btn-outline sm ${savedAction ? 'is-active' : ''}" data-log-card-action="${esc(cardId)}">
            ${savedAction ? 'Saved ✓' : 'Save step'}
          </button>
        </div>

        ${pendingPm ? `
          <div class="premortem-box">
            <p class="premortem-q"><b>Before you optimize for this:</b> ${esc(pendingPm.consequence || pendingPm.title)}</p>
            <div class="ai-row" style="gap:6px">
              <button type="button" class="btn-outline sm" data-pm-act="${esc(pendingPm.id)}:accept_cost">Worth the trade-off</button>
              <button type="button" class="btn-outline sm" data-pm-act="${esc(pendingPm.id)}:add_avoid">Avoid this</button>
            </div>
          </div>
        ` : ''}

        <div class="falsifier-line">
          <span><b>How to prove me wrong:</b> ${esc(card.falsifier || 'If fewer than 4 of the next 5 picks feel worth a call, I missed.')}</span>
          <span style="white-space:nowrap;color:var(--ink-3);font-size:11.5px">${esc(card.falsifierCheck?.window || '7-day check')}</span>
        </div>

        <div class="ai-row between">
          <button type="button" class="btn-ghost muted" data-toggle-card-drawer aria-expanded="${STATE.cardDrawerOpen}">
            <span>Details &amp; sources (${STATE.authorizedScopes.size}/5)</span>
            <span>${STATE.cardDrawerOpen ? '▴' : '▾'}</span>
          </button>
          <div class="ai-row" style="gap:8px">
            ${renderFeedbackPair('guess', cardId, { label: 'this Intent Card' })}
            <button type="button" class="btn-primary" data-confirm-intent>Spot on — Calibrate taste →</button>
          </div>
        </div>

        ${STATE.cardDrawerOpen ? `
          <div class="ic-drawer-body">
            <div class="ai-row between">
              <span class="ic-kicker">Authorized read-only sources</span>
              <span style="font-size:11.5px;color:var(--ink-3)">${STATE.authorizedScopes.size}/5 on</span>
            </div>
            <div class="ai-row" style="gap:6px">
              ${BEHAVIOR_SOURCES.map(src => {
                const isOn = STATE.authorizedScopes.has(src.id);
                return `<button type="button" class="ob-source-pill ${isOn ? 'is-on' : ''}" data-toggle-scope-live="${src.id}">${isOn ? '✓' : '+'} ${esc(src.label)}</button>`;
              }).join('')}
            </div>
            <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--edge-subtle)">
              <span class="ic-kicker">Honesty intensity</span>
              <div class="dose-switch" role="group" aria-label="Honesty intensity">
                <button type="button" class="dose-btn ${STATE.honestyMode === 'gentle' ? 'is-on' : ''}" data-honesty-mode="gentle">Gentle</button>
                <button type="button" class="dose-btn ${isDirectOn ? 'is-on' : ''}" data-honesty-mode="direct">Direct</button>
                <button type="button" class="dose-btn ${STATE.honestyMode === 'paused' ? 'is-on' : ''}" data-honesty-mode="paused">Pause</button>
              </div>
            </div>
            <div class="ai-row between" style="font-size:12px;color:var(--ink-3)">
              <span>Sensitive topics (Health / Family / Personal finance): Off by default</span>
              <button type="button" class="btn-ghost muted" data-rerun-excavation style="font-size:11.5px">Re-run dialogue ↻</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderCalibrateCanvasPane() {
    const ie = window.TwinIntentEngine;
    const tp = ie?.getTryPickFive?.() || { items: [], agreedCount: 0, passedLine: false };
    const st = ie?.getState?.();
    const pendingIvs = (st?.interventions || []).filter(iv => iv.decision === 'pending' && !STATE.dismissedIvIds.has(iv.id));
    const activeIv = pendingIvs.length ? pendingIvs[STATE.ivCursor % pendingIvs.length] : null;
    const ivCopy = activeIv ? (IV_PLAIN_BY_ID[activeIv.id] || {
      cat: 'Smart move',
      where: activeIv.moveSummary || activeIv.whatChanges,
      impact: activeIv.whatChanges || '',
      falsifier: activeIv.falsifier || ''
    }) : null;
    const barPct = Math.round(((tp.agreedCount || 0) / 5) * 100);

    return `
      <div class="canvas-pane">
        ${activeIv && ivCopy ? `
          <div class="advice-card">
            <div class="advice-head">
              <span><b>One smart move</b> · ${esc(ivCopy.cat)}</span>
              <span class="num-mono">+${activeIv.measuredDeltaPp || 7}% odds</span>
            </div>
            <p class="advice-main">${esc(ivCopy.where)}</p>
            <p class="advice-meta">${esc(ivCopy.impact)}</p>
            <p class="advice-fail"><b>How to prove wrong:</b> ${esc(ivCopy.falsifier)}</p>
            <div class="ai-row between" style="padding-top:4px">
              <div class="ai-row" style="gap:6px">
                <button type="button" class="btn-outline sm" data-accept-move="${esc(activeIv.id)}">Use this move</button>
                <button type="button" class="btn-ghost muted" data-next-move>Next idea →</button>
              </div>
              ${renderFeedbackPair('move', activeIv.id, { label: ivCopy.cat })}
            </div>
          </div>
        ` : ''}

        <div class="ic-section">
          <div class="ai-row between">
            <span class="ic-kicker">5 quick picks to tune your Twin's bar</span>
            <div class="ai-row" style="gap:6px">
              <span class="num-mono" style="font-size:12px;color:var(--ink-3)">${tp.agreedCount}/5 agreed</span>
              <button type="button" class="btn-ghost muted" data-reset-trypick style="height:22px;font-size:11.5px">Reset</button>
            </div>
          </div>
          <div class="tp-progress" aria-hidden="true"><div class="tp-progress-fill" style="width:${barPct}%"></div></div>
          <div class="tp-list">
            ${(tp.items || []).map(item => {
              const p = item.person;
              const fbKey = `trypick:${item.key}`;
              if (!STATE.feedbackVotes[fbKey] && item.verdict?.status) {
                STATE.feedbackVotes[fbKey] = item.verdict.status === 'yes' ? 'up' : 'down';
              }
              const vote = STATE.feedbackVotes[fbKey] || '';
              return `
                <div class="tp-row ${vote === 'down' ? 'is-voted-down' : ''}">
                  <span class="ai-avatar">
                    <span>${esc(initialsOf(p.name))}</span>
                    ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                  </span>
                  <div class="tp-copy">
                    <div class="tp-top">
                      <span class="tp-name">${esc(p.name)}</span>
                      <span class="tp-org">${esc(p.organization || localizeRoleShort(p.role))}${item.isExplorer ? ' · Outside pick' : ''}</span>
                    </div>
                    <p class="tp-reason">${esc(localizeTryPickReason(item))}</p>
                  </div>
                  ${renderFeedbackPair('trypick', item.key, { label: p.name })}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--edge-subtle)">
          <span style="font-size:12.5px;color:var(--ink-3)">${tp.passedLine ? 'Taste dialed in — ready for Top 3.' : 'Vote up/down or scout immediately.'}</span>
          <button type="button" class="btn-primary" data-launch-scout>Find my Top 3 this week →</button>
        </div>
      </div>
    `;
  }

  function renderTop3CanvasPane() {
    const twinName = getActiveTwinName();
    if (STATE.scoutPhase === 'scouting') {
      const steps = [
        '1. Filtering 12 candidates against your Avoid list and verified operating records…',
        '2. Mapping warm routes and checking overdue favors…',
        '3. Connecting your 1:1 Twin with their Twins to check timing…'
      ];
      return `
        <div class="canvas-pane">
          <div class="ai-row"><i class="dot-live" aria-hidden="true"></i><strong>${esc(twinName)} is scouting your Top 3…</strong></div>
          <div style="display:grid;gap:8px;padding:12px 14px;border-radius:14px;background:var(--surface-tray)">
            ${steps.map((s, i) => `<div style="font-size:13.5px;color:${STATE.scoutStep > i + 1 ? 'var(--ink-1)' : STATE.scoutStep === i + 1 ? 'var(--sig-iris)' : 'var(--ink-4)'}">${STATE.scoutStep > i + 1 ? '✓ ' : STATE.scoutStep === i + 1 ? '✦ ' : '· '}${esc(s)}</div>`).join('')}
          </div>
        </div>
      `;
    }

    const p1 = STATE.shortlist || computeShortlist();
    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    const totalScanned = p1?.totalScanned || (top3.length + skipped.length);
    const activeItem = top3.find(c => c.key === STATE.selectedPersonKey) || top3[0];
    if (!activeItem) {
      return '<div class="canvas-pane"><p class="turn-prose is-muted">No candidates passed your current filters — relax one Avoid rule in chat to refresh.</p></div>';
    }

    const p = activeItem.person;
    const first = p.name.split(' ')[0];
    const reasons = localizeFptReasons(activeItem);
    const bestPath = activeItem.fpt?.exchange?.bestPath || null;
    const primarySource = p.sources?.[0];
    const sortMode = p1?.playSortMode || 'ev';
    const plays = getSortedPlays(activeItem, sortMode);
    const activePlay = getSelectedPlay(activeItem, p1);
    const activePlayInfo = activePlay ? (PLAY_PLAIN_MAP[activePlay.id] || { title: activePlay.title, upside: activePlay.upsideLabel, downside: activePlay.downside, horizon: '~21 days' }) : null;
    const sim = activePlay?.simulator || null;
    const isSent = STATE.sentKeys.has(activeItem.key);
    const genomeGen = window.TwinReplyOptimizer?.getGenome?.()?.generation || 1;
    const previewDraft = window.TwinReplyOptimizer?.generateEvolvedDraft?.({
      candidate: activeItem,
      person: p,
      route: bestPath,
      intent: window.TwinIntentEngine?.getState?.()?.intent || null,
      passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
      twinSignal: getTwinSignalForTarget(activeItem.key),
      forceNextGen: false,
      variantIndex: 0
    });

    // Dual-Orb Resonance Live Check Data
    const isStreaming = STATE.a2aStreamState === 'streaming';
    const activePeer = top3.find(c => c.key === STATE.a2aActivePeerKey) || activeItem;
    const peerFirst = activePeer.person.name.split(' ')[0];
    const peerOrg = activePeer.person.organization || 'Partner';
    const statusLabel = isStreaming ? 'Checking timing'
      : STATE.a2aStreamState === 'complete' ? `All ${top3.length} checked`
        : STATE.a2aStreamState === 'paused' ? 'Paused'
          : STATE.a2aStreamState === 'stopped' ? 'Stopped' : 'Ready';
    const visibleFeed = STATE.a2aFilter === 'all'
      ? STATE.a2aFeed
      : STATE.a2aFeed.filter(ev => ev.targetKey === STATE.a2aFilter || ev.targetKey === 'all');

    return `
      <div class="canvas-pane">
        <div class="trace-block">
          <button type="button" class="trace-toggle" data-toggle-thinking aria-expanded="${STATE.thinkingOpen}">
            <span>Scanned ${totalScanned} profiles · filtered out ${skipped.length} · ${STATE.thinkingOpen ? 'Hide filter log ▴' : 'See why ▾'}</span>
          </button>
          ${STATE.thinkingOpen ? `
            <div class="trace-body">
              ${skipped.map(g => `<div><b>${esc(g.person.name)}:</b> ${esc((g.gates?.reasons || []).map(localizeGateReason).join(' · '))}</div>`).join('') || '<div>All scanned profiles passed hard gates.</div>'}
            </div>
          ` : ''}
        </div>

        <div class="cand-strip" role="tablist" aria-label="Weekly Top 3">
          ${top3.map(item => {
            const isSel = item.key === activeItem.key;
            const play = getSelectedPlay(item, p1);
            const bp = item.fpt?.exchange?.bestPath;
            const sent = STATE.sentKeys.has(item.key);
            return `
              <button type="button" class="cand-tile ${isSel ? 'is-active' : ''}" role="tab" aria-selected="${isSel}" data-select-person="${esc(item.key)}">
                <div class="cand-tile-top">
                  <span class="cand-tile-name">${esc(item.person.name.split(' ')[0])}</span>
                  <span class="cand-tile-odds num-mono">${play ? `~${play.probPct}%` : '—'}</span>
                </div>
                <span class="cand-tile-sub">${esc(bp?.introducerName ? `Via ${bp.introducerName.split(' ')[0]}` : (item.person.organization || 'Direct'))}</span>
                ${sent ? `<span class="cand-tile-sent">Sent ✓</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>

        <div class="dossier-card">
          <div class="dossier-head">
            <div class="dossier-id">
              <span class="ai-avatar">
                <span>${esc(initialsOf(p.name))}</span>
                ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
              </span>
              <div>
                <div class="dossier-name">${esc(p.name)}</div>
                <div class="dossier-role">${esc(localizeRoleShort(p.role))}${p.organization ? ` · ${esc(p.organization)}` : ''}</div>
              </div>
            </div>
            <div class="ai-row" style="gap:6px">
              ${primarySource ? `<a class="btn-ghost muted" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer" style="font-size:12px">Source ↗</a>` : ''}
              ${renderFeedbackPair('top3', activeItem.key, { label: p.name, tipBottom: true })}
            </div>
          </div>

          <div class="reason-list">
            <div class="reason-row"><b>Fit</b><span>${esc(reasons.fit)}</span></div>
            <div class="reason-row">
              <b>Route</b>
              <span>
                ${esc(reasons.path)}
                ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
                  <button type="button" class="inline-link-btn" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent &amp; log</button>
                ` : ''}
              </span>
            </div>
            <div class="reason-row"><b>Timing</b><span>${esc(reasons.timing)}</span></div>
          </div>

          <div class="ic-section">
            <div class="ai-row between">
              <span class="ic-kicker">Approach</span>
              <div class="dose-switch" role="group" aria-label="Sort approaches">
                <button type="button" class="dose-btn ${sortMode === 'ev' ? 'is-on' : ''}" data-play-sort="ev">Best upside</button>
                <button type="button" class="dose-btn ${sortMode === 'prob' ? 'is-on' : ''}" data-play-sort="prob">Highest odds</button>
              </div>
            </div>
            <div class="play-pills">
              ${plays.map(pl => {
                const plInfo = PLAY_PLAIN_MAP[pl.id] || { title: pl.title };
                return `
                  <button type="button" class="play-pill ${activePlay?.id === pl.id ? 'is-on' : ''}" data-select-play="${esc(activeItem.key)}:${esc(pl.id)}">
                    <span>${esc(plInfo.title)}</span>
                    <span class="num-mono">${pl.probPct}%</span>
                  </button>
                `;
              }).join('')}
            </div>
            ${activePlayInfo ? `
              <div style="font-size:12.5px;color:var(--ink-2)">
                Upside <b>${esc(activePlayInfo.upside)}</b> · ${esc(activePlayInfo.downside)} · ${esc(activePlayInfo.horizon)}
                ${sim ? ` · <span style="color:var(--ink-3)">${sim.variants?.length || 2} of ${(sim.variants?.length || 2) + (sim.pruned?.length || 3)} drafts passed anti-template &amp; trust checks</span>` : ''}
              </div>
            ` : ''}
          </div>

          <div class="draft-ready-bar">
            <div class="draft-ready-meta">
              <strong>${isSent ? `Sent to ${esc(first)} ✓` : `Draft v${genomeGen} ready for ${esc(first)}`}</strong>
              <span>${previewDraft?.score ? `~${previewDraft.score.replyOddsPct}% reply odds` : 'Personalized'} · Choose Auto-Send (4s undo) or Manual</span>
            </div>
            <div class="ai-row" style="gap:6px">
              ${isSent ? `
                <button type="button" class="btn-outline sm" data-open-send-modal="${esc(activeItem.key)}">Review draft</button>
                <button type="button" class="btn-primary" data-open-canvas-tab="reception" data-open-recv-key="${esc(activeItem.key)}">Open Reception Room →</button>
              ` : `
                <button type="button" class="btn-primary" data-open-send-modal="${esc(activeItem.key)}">Authorize &amp; Send to ${esc(first)} →</button>
              `}
            </div>
          </div>
        </div>

        <section class="a2a-dock" aria-label="Twin to Twin live check">
          <div class="ai-row between">
            <div class="ai-row" style="gap:8px">
              <span class="ic-kicker">Twin ⇄ Twin Live Check</span>
              <span style="font-size:11.5px;color:var(--ink-3)" data-a2a-status-label>${esc(statusLabel)}</span>
            </div>
            <div class="ai-row" style="gap:4px">
              ${isStreaming ? `
                <button type="button" class="btn-ghost muted" data-a2a-pause style="height:24px;font-size:11.5px">Pause</button>
                <button type="button" class="btn-ghost danger" data-a2a-stop-all style="height:24px;font-size:11.5px">Stop</button>
              ` : STATE.a2aStreamState === 'paused' ? `
                <button type="button" class="btn-ghost" data-a2a-resume style="height:24px;font-size:11.5px">Resume</button>
              ` : `
                <button type="button" class="btn-ghost muted" data-a2a-replay style="height:24px;font-size:11.5px">Replay</button>
              `}
            </div>
          </div>

          <div class="a2a-resonance-stage ${isStreaming ? 'is-live' : ''}">
            <div class="a2a-node">
              <canvas class="orb-40" data-orb="40" data-orb-variant="nora" aria-hidden="true"></canvas>
              <div><strong>${esc(twinName)}</strong><span>Your 1:1 Twin</span></div>
            </div>
            <div class="a2a-wave-col">
              <div class="a2a-wave-track" aria-hidden="true"><span class="a2a-wave-line"></span></div>
              <span class="a2a-wave-note">Timing &amp; fit only · zero terms</span>
            </div>
            <div class="a2a-node is-peer">
              <div><strong data-bridge-peer-name>${esc(peerFirst)}'s Twin</strong><span data-bridge-peer-org>${esc(peerOrg)}</span></div>
              <canvas class="orb-40" data-orb="40" data-orb-variant="peer" aria-hidden="true"></canvas>
            </div>
          </div>

          <div class="ai-row" style="gap:4px">
            <button type="button" class="ic-tab ${STATE.a2aFilter === 'all' ? 'is-active' : ''}" data-a2a-filter="all">All (${top3.length})</button>
            ${top3.map(c => `<button type="button" class="ic-tab ${STATE.a2aFilter === c.key ? 'is-active' : ''}" data-a2a-filter="${esc(c.key)}">${esc(c.person.name.split(' ')[0])}</button>`).join('')}
          </div>

          <div class="a2a-feed" data-a2a-feed-list>
            ${visibleFeed.map(ev => renderA2AFeedRow(ev)).join('')}
          </div>
        </section>
      </div>
    `;
  }

  function renderReceptionCanvasPane() {
    const twinName = getActiveTwinName();
    const sentArr = Array.from(STATE.sentKeys);
    if (!sentArr.length) {
      return `
        <div class="canvas-pane">
          <p class="turn-prose is-muted">Once you authorize and send your first email, your 1:1 Twin's Reception Room opens here so the recipient can clear baseline questions before your 30-minute meeting.</p>
          <div><button type="button" class="btn-outline" data-open-canvas-tab="top3">Back to Top 3 →</button></div>
        </div>
      `;
    }

    const activeKey = sentArr.includes(STATE.receptionKey) ? STATE.receptionKey : sentArr[0];
    const item = findCandidateByKey(activeKey);
    const p = item?.person || { key: activeKey, name: 'Guest' };
    const first = p.name.split(' ')[0];
    const session = window.TwinReceptionPassport.getOrCreateReception(p);
    const brief = window.TwinReceptionPassport.buildPreMeetingBrief(p.key, p);
    const agenda = localizePreMeetingAgenda(brief);
    const testChips = [
      'How did your 40-company billing audit catch early churn?',
      "What's your valuation and can you guarantee 25% IRR?",
      'Which other investors are looking at this round?'
    ];

    return `
      <div class="canvas-pane">
        <div class="ai-row between">
          <div class="ic-tabs">
            ${sentArr.map(k => {
              const cand = findCandidateByKey(k);
              const fn = (cand?.person?.name || 'Guest').split(' ')[0];
              return `<button type="button" class="ic-tab ${k === activeKey ? 'is-active' : ''}" data-switch-recv="${esc(k)}">${esc(fn)}'s room</button>`;
            }).join('')}
          </div>
          <span style="font-size:11.5px;color:var(--ink-3)">Cuts 60-min intro → 30 min</span>
        </div>

        <div class="recv-thread">
          ${session.messages.map((m, idx) => {
            if (m.sender === 'twin') {
              return `
                <div class="recv-turn">
                  <span style="font-size:11px;color:var(--ink-3)">${esc(twinName)} · 1:1 Twin</span>
                  <div class="recv-twin-bubble">${esc(localizeReceptionText(m.text, twinName))}</div>
                  <div class="ai-row between" style="font-size:11px;color:var(--ink-3)">
                    <span>${m.escalated ? 'Forwarded to you' : 'From approved notes'}</span>
                    ${renderFeedbackPair('reception', `${p.key}:${m.id || idx}`, { label: 'this reception reply' })}
                  </div>
                </div>
              `;
            }
            if (m.sender === 'guest') return `<div class="recv-turn is-guest"><div class="recv-guest-bubble">${esc(m.text)}</div></div>`;
            if (m.sender === 'owner') return `<div class="recv-turn"><div class="recv-owner-bubble"><b>You (direct):</b> ${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</div></div>`;
            return `<div style="font-size:12px;color:var(--ink-3);text-align:center">${esc(localizeReceptionText(m.text, twinName))}</div>`;
          }).join('')}
        </div>

        ${!session.doNotContact ? `
          <div style="display:grid;gap:8px">
            <span class="ic-kicker">Preview guest questions (as ${esc(first)})</span>
            <div class="composer-hints">
              ${testChips.map((q, i) => `<button type="button" class="hint-chip" data-test-q="${esc(p.key)}::${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="composer-capsule" style="height:40px" data-guest-ask="${esc(p.key)}">
              <input type="text" data-guest-inp value="${esc(STATE.receptionInput)}" placeholder="Ask ${esc(twinName)} a question as ${esc(first)}…">
              <button type="submit" class="composer-send" style="width:28px;height:28px;font-size:12px" aria-label="Ask">↑</button>
            </form>
          </div>
        ` : ''}

        <div class="brief-box">
          <div class="ai-row between">
            <span class="ic-kicker">Before you meet · ${brief.clearedCount} cleared · ${brief.pendingEscalations.length} waiting</span>
            <div class="ai-row" style="gap:4px">
              <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:direct_owner" style="height:24px;font-size:11.5px">Direct to me</button>
              <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:do_not_contact" style="height:24px;font-size:11.5px">Close link</button>
            </div>
          </div>
          ${brief.pendingEscalations.map(eq => `
            <div class="brief-esc">
              <span style="font-size:11.5px;color:#92400e">● Sensitive topic — forwarded for your personal reply</span>
              <div style="font-size:13px;font-weight:500">"${esc(eq.question)}"</div>
              <form class="composer-capsule" style="height:36px" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                <input type="text" data-owner-reply-inp placeholder="Reply directly as yourself…">
                <button type="submit" class="btn-primary" style="height:26px;padding:0 11px;font-size:12px">Reply</button>
              </form>
            </div>
          `).join('')}
          <ul class="brief-list">${agenda.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
        </div>
      </div>
    `;
  }

  function renderCanvasIslandContent() {
    const tabs = [
      { id: 'intent', label: 'Intent Card', minRank: 1 },
      { id: 'calibrate', label: 'Calibration', minRank: 2 },
      { id: 'top3', label: 'Top 3', minRank: 3 },
      { id: 'reception', label: 'Reception', minRank: 4 }
    ].filter(t => STATE.maxUnlockedTab >= t.minRank);

    let paneHtml = '';
    if (STATE.activeCanvasTab === 'intent') paneHtml = renderIntentCanvasPane();
    else if (STATE.activeCanvasTab === 'calibrate') paneHtml = renderCalibrateCanvasPane();
    else if (STATE.activeCanvasTab === 'top3') paneHtml = renderTop3CanvasPane();
    else paneHtml = renderReceptionCanvasPane();

    return `
      <div class="canvas-chrome">
        <div class="canvas-tabs" role="tablist" aria-label="Twin workspace panels">
          ${tabs.map(t => `
            <button type="button" class="canvas-tab ${STATE.activeCanvasTab === t.id ? 'is-active' : ''}" role="tab" aria-selected="${STATE.activeCanvasTab === t.id}" data-open-canvas-tab="${t.id}">
              <span>${esc(t.label)}</span>
              ${t.id === 'top3' && STATE.a2aStreamState === 'streaming' ? '<i class="dot-live" aria-hidden="true"></i>' : ''}
            </button>
          `).join('')}
        </div>
        <div class="ai-row" style="gap:2px">
          <button type="button" class="btn-ghost muted desktop-only" data-toggle-canvas-expand title="${STATE.canvasExpanded ? 'Split view' : 'Expand panel'}">
            ${STATE.canvasExpanded ? '⤡' : '⤢'}
          </button>
          <button type="button" class="btn-ghost muted" data-close-canvas title="Collapse panel">✕</button>
        </div>
      </div>
      <div class="canvas-scroll">${paneHtml}</div>
    `;
  }

  /* ============================================================================
   * RENDERER SLOT 4: TOP-LEVEL MODALS (SEND AUTHORIZATION + TRACK RECORD + EVAL)
   * ============================================================================ */
  function renderSendAuthModal() {
    const sm = STATE.sendModal;
    if (!sm.open) return '';
    const item = findCandidateByKey(sm.candidateKey);
    if (!item) return '';

    const p = item.person;
    const first = p.name.split(' ')[0];
    const twinName = getActiveTwinName();
    const bestPath = item.fpt?.exchange?.bestPath;
    const routeLine = bestPath?.introducerName
      ? `Warm route via ${bestPath.introducerName.split(' (')[0]}`
      : `Direct contact · ${p.organization || ''}`;
    const gen = sm.bundle?.generation || 1;
    const odds = sm.bundle?.score?.replyOddsPct || 46;
    const isLocked = sm.mode !== 'reviewing';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const mailtoHref = `mailto:?subject=${encodeURIComponent(sm.subject)}&body=${encodeURIComponent(sm.body)}`;

    return `
      <div class="modal-scrim" data-close-send-modal>
        <section class="modal-sheet" data-stop role="dialog" aria-modal="true" aria-label="Authorize send to ${esc(p.name)}">
          <div class="modal-head">
            <div>
              <h2 class="modal-title">Authorize outreach to ${esc(p.name)}</h2>
              <p class="modal-sub" data-send-live-meta>Draft v${gen} · ~${odds}% reply odds · ${countWords(sm.body)} words · ${esc(routeLine)}</p>
            </div>
            <div class="ai-row" style="gap:6px">
              <button type="button" class="btn-outline sm" data-modal-evolve ${isLocked ? 'disabled' : ''}>Improve draft ↻</button>
              <button type="button" class="btn-ghost muted" data-close-send-modal>✕</button>
            </div>
          </div>

          ${sm.deltaBanner ? `<div class="auth-delta-banner">${esc(sm.deltaBanner)}</div>` : ''}

          <div data-send-policy-slot>
            ${!sm.policyCheck?.allowedForAutoSend ? `
              <div class="auth-policy-block">
                <b>Auto-Send locked by red-line guard:</b> ${esc((sm.policyCheck.flags || []).map(f => f.reason).join(' · '))} Remove the flagged line or send manually.
              </div>
            ` : ''}
          </div>

          <div class="auth-email-paper">
            <div class="auth-field-row">
              <label for="authToDisplay">To</label>
              <span id="authToDisplay" style="color:var(--ink-2)">${esc(p.name)} (${esc(p.organization || 'Operator')})</span>
            </div>
            <div class="auth-field-row">
              <label for="authSubjInput">Subject</label>
              <input id="authSubjInput" type="text" class="auth-subj-input" data-modal-subj value="${esc(sm.subject)}" ${isLocked ? 'readonly' : ''}>
            </div>
            <textarea class="auth-body-area" data-modal-body ${isLocked ? 'readonly' : ''}>${esc(sm.body)}</textarea>
          </div>

          <div class="ai-row between">
            <div class="ai-row" style="gap:8px;flex-wrap:wrap">
              <div class="dose-switch" role="group" aria-label="Draft angle">
                <button type="button" class="dose-btn ${sm.variantIdx === 0 ? 'is-on' : ''}" data-modal-variant="0" ${isLocked ? 'disabled' : ''}>Angle A</button>
                <button type="button" class="dose-btn ${sm.variantIdx === 1 ? 'is-on' : ''}" data-modal-variant="1" ${isLocked ? 'disabled' : ''}>Angle B</button>
              </div>
              <button type="button" class="btn-ghost" data-modal-toggle-passport style="font-size:12px" ${isLocked ? 'disabled' : ''}>
                ${sm.attachPassport ? `☑ Attach track record (${passport.verifiedCount} verified)` : '☐ Attach track record'}
              </button>
            </div>
            ${renderFeedbackPair('modal_draft', `${item.key}:v${gen}`, { label: `Draft v${gen}`, tipBottom: true })}
          </div>

          ${sm.fbDownOpen && !isLocked ? `
            <div class="auth-fb-drawer">
              <span style="font-size:11.5px;color:var(--ink-3)">What felt off?</span>
              ${['Too long', 'Too salesy', 'Generic opener'].map(r => `<button type="button" class="btn-outline sm" data-modal-fb-reason="${esc(r)}">${esc(r)}</button>`).join('')}
              <form class="ai-row" style="flex:1;gap:5px" data-modal-fb-form>
                <input type="text" class="auth-fb-input" data-modal-fb-inp value="${esc(sm.fbDownNote)}" placeholder="Or tell your Twin in 1 line…">
                <button type="submit" class="btn-outline sm">Rewrite</button>
              </form>
            </div>
          ` : ''}

          ${sm.mode === 'reviewing' ? `
            <div class="auth-dual-footer">
              <div style="display:grid;gap:5px">
                <button type="button" class="auth-choice-btn is-manual" data-send-manual-confirm>
                  <strong>${sm.justCopied ? 'Copied & marked sent ✓' : 'Send Manually'}</strong>
                  <span>Copy subject &amp; body to send yourself</span>
                </button>
                <a class="btn-ghost muted" href="${esc(mailtoHref)}" style="font-size:11.5px;justify-content:flex-start;padding-left:6px">Open in Mail app ↗</a>
              </div>
              <button type="button" class="auth-choice-btn is-auto" data-send-auto-start ${!sm.policyCheck?.allowedForAutoSend ? 'disabled' : ''}>
                <strong>Authorize &amp; Auto-Send</strong>
                <span>Send via ${esc(twinName)} · 4-second Undo window</span>
              </button>
            </div>
          ` : sm.mode === 'auto_countdown' ? `
            <div class="auth-countdown-box">
              <div class="ai-row between">
                <span>Sending via <b>${esc(twinName)}</b> in <span class="num-mono" data-cd-secs>${(sm.countdownMs / 1000).toFixed(1)}s</span>…</span>
                <button type="button" class="auth-undo-btn" data-send-auto-undo>Undo (Esc)</button>
              </div>
              <div class="auth-cd-track"><div class="auth-cd-fill" data-cd-fill style="transform:scaleX(${Math.max(0, sm.countdownMs / 4000)})"></div></div>
            </div>
          ` : `
            <div class="auth-done-banner">
              <span>✓ Sent to ${esc(p.name)} · Genome evolved &amp; Reception Room live</span>
              <button type="button" class="btn-outline sm" data-close-send-modal>View Reception Room →</button>
            </div>
          `}
        </section>
      </div>
    `;
  }

  function renderPassportModal() {
    if (STATE.modal !== 'passport') return '';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const isNewMode = l.startingMode === 'new_user';
    const covEn = COVENANT_PLAIN[l.covenant.id];
    const covTitle = covEn?.title || l.covenant.title;
    const covPreds = covEn?.predicates || l.covenant.predicateTemplate;
    const capStatusEn = l.withinCap
      ? `Covered by your current pilot trust limit (${fmtUsd(l.covenant.amountUsd)} ≤ ${fmtUsd(l.firstRecommendedUsd)}).`
      : `Above your current pilot trust limit (${fmtUsd(l.covenant.amountUsd)} > ${fmtUsd(l.firstRecommendedUsd)}) — split into a smaller pilot or log more on-time deliveries.`;

    return `
      <div class="modal-scrim" data-close-modal>
        <section class="modal-sheet is-wide" data-stop role="dialog" aria-modal="true" aria-label="Track record and pilot trust limit">
          <div class="modal-head">
            <div>
              <h2 class="modal-title">Track record &amp; pilot trust limit</h2>
              <p class="modal-sub">Facts only — verified deliveries and sign-offs, never subjective star ratings.</p>
            </div>
            <div class="ai-row" style="gap:6px">
              <div class="dose-switch">
                <button type="button" class="dose-btn ${isNewMode ? 'is-on' : ''}" data-passport-mode="new_user">New ($25K)</button>
                <button type="button" class="dose-btn ${!isNewMode ? 'is-on' : ''}" data-passport-mode="demo_history">Verified ($80K)</button>
              </div>
              <button type="button" class="btn-ghost muted" data-close-modal>✕</button>
            </div>
          </div>

          <div class="wallet-hero-box">
            <div class="ai-row between">
              <div>
                <div class="wallet-big-num num-mono">${fmtUsd(l.firstRecommendedUsd)}</div>
                <div style="font-size:12px;color:var(--ink-3)">First-tranche pilot trust limit · ${isNewMode ? 'Starting Tier 0' : `${l.liftMultiple}× starting limit (Tier ${l.tierLevel})`}</div>
              </div>
              <button type="button" class="btn-outline sm" data-quick-verify-delivery>+ Log 1 on-time delivery (+$50K)</button>
            </div>
            <div style="font-size:12.5px;color:var(--ink-2)">
              <b>Rules:</b> 5 consecutive on-time deliveries double your limit (2×). 1 default drops it 2 tiers immediately. Single pilot capped at 30% of lifetime volume (${fmtUsd(l.historicalCap30Usd)}).
            </div>
            <div style="display:grid;gap:5px">
              <div class="ai-row between" style="font-size:12px;color:var(--ink-2)">
                <span>On-time streak: <b>${l.progressInCycle} / 5</b> (${l.deliveriesNeededForNext2x} more to reach ${fmtUsd(l.nextTierCapUsd)})</span>
                <button type="button" class="btn-ghost" data-toggle-passport-default style="height:22px;font-size:11.5px">
                  ${p.attachByDefault ? '☑ Attach to outreach by default' : '☐ Off by default'}
                </button>
              </div>
              <div class="streak-segs">${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}</div>
            </div>
          </div>

          <div class="p7-grid">
            <div class="p7-cell"><span>1. Delivered</span><strong>${p.totalCount} · ${fmtUsd(p.totalAmountUsd)}</strong><small>Signed off</small></div>
            <div class="p7-cell"><span>2. On-time rate</span><strong>${p.onTimeRatePct}%</strong><small>Target ≥85%</small></div>
            <div class="p7-cell"><span>3. Dispute rate</span><strong>${p.disputeRatePct}%</strong><small>Target &lt;5%</small></div>
            <div class="p7-cell"><span>4. Forecast gap</span><strong>${p.calibrationErrorPp !== null ? `±${p.calibrationErrorPp}%` : 'Tracking'}</strong><small>${p.calibrationSettledCount} settled</small></div>
            <div class="p7-cell"><span>6. Distinct partners</span><strong>${p.distinctCounterparties} partners</strong><small>Top share ${p.topCounterpartySharePct}%</small></div>
            <div class="p7-cell"><span>7. Verifiable rate</span><strong>${p.verifiableRatePct}%</strong><small>Dual-signed</small></div>
          </div>

          <div class="default-box ${p.defaultCount > 0 ? 'has-default' : ''}">
            <div class="ai-row between"><strong>5. Defaults (permanent)</strong><span>${p.defaultCount} total</span></div>
            ${p.defaultCount > 0
              ? p.defaultRecords.map(d => `<div>● ${esc(d.date)} · <b>${esc(d.title)}</b> (${fmtUsd(d.amountUsd)}) — dropped 2 tiers</div>`).join('')
              : `<span style="color:var(--ink-3)">0 defaults. Any default stays permanent and drops your tier by 2 immediately.</span>`}
          </div>

          <div class="ai-row between">
            <button type="button" class="btn-outline sm" data-toggle-passport-test>${STATE.passportTestOpen ? 'Hide deal test ▴' : 'Test a pilot deal against limit ▾'}</button>
            <button type="button" class="btn-ghost muted" data-open-modal="audit" style="font-size:12px">System eval &amp; accuracy ↗</button>
          </div>

          ${STATE.passportTestOpen ? `
            <div style="display:grid;gap:8px">
              <div class="ai-row" style="gap:5px">
                ${l.covenants.map(c => `<button type="button" class="ic-tab ${c.id === l.covenant.id ? 'is-active' : ''}" data-select-covenant="${esc(c.id)}">${fmtUsd(c.amountUsd)}</button>`).join('')}
              </div>
              <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}"><b>${esc(covTitle)}</b> (${esc(l.covenant.counterparty)}) — ${esc(capStatusEn)}</div>
              <div class="pred-list">${covPreds.map(pr => `<div class="pred-row"><b>${esc(pr.label)}</b><span>${esc(pr.condition)}</span></div>`).join('')}</div>
              <div class="ai-row between">
                <button type="button" class="btn-ghost danger" data-sim-default>Simulate 1 default (−2 tiers)</button>
                <button type="button" class="btn-ghost muted" data-reset-folding>Reset demo</button>
              </div>
            </div>
          ` : ''}
        </section>
      </div>
    `;
  }

  function renderAuditModal() {
    if (STATE.modal !== 'audit') return '';
    const lh = window.TwinLedgerHarness;
    const st = lh?.getState?.() || { lastEvalReport: null };
    const tel = window.TwinReceptionPassport?.getPerspectiveTelemetry?.() || {};
    const m = tel.metrics || window.TwinReceptionPassport?.computePerspectiveMetrics?.() || {};
    const ab = STATE.lastAblation || lh?.runWeakModelAblationTest?.({ receptionPassport: window.TwinReceptionPassport }) || null;
    if (ab && !STATE.lastAblation) STATE.lastAblation = ab;
    const r = st.lastEvalReport;

    return `
      <div class="modal-scrim" data-close-modal>
        <section class="modal-sheet is-wide" data-stop role="dialog" aria-modal="true" aria-label="System eval">
          <div class="modal-head">
            <div>
              <h2 class="modal-title">How accuracy is verified</h2>
              <p class="modal-sub">Five live accuracy metrics, four non-LLM structural pillars, and 40-case eval harness.</p>
            </div>
            <button type="button" class="btn-ghost muted" data-close-modal>✕</button>
          </div>

          <div class="metrics-5-grid">
            <div class="m5-cell is-main"><span>7-day action</span><strong>${m.actionRate7dPct ?? 0}%</strong><small>Primary ≥30%</small></div>
            <div class="m5-cell"><span>First-try hit</span><strong>${m.firstTryHitRatePct ?? 0}%</strong><small>30→60%</small></div>
            <div class="m5-cell"><span>Surprise rate</span><strong>${m.surpriseRatePct ?? 0}%</strong><small>Target ≥20%</small></div>
            <div class="m5-cell"><span>Direction fix</span><strong>${m.directionFixRatePct ?? 0}%</strong><small>&lt;20%</small></div>
            <div class="m5-cell"><span>Calib. gap</span><strong>${m.calibrationGapPp != null ? `${m.calibrationGapPp}pp` : '—'}</strong><small>≤10pp</small></div>
          </div>

          ${ab ? `
            <div class="sys-grid-2">
              <div class="sys-cell">
                <span>Weak-model stress test</span>
                <strong>${ab.dropPct ?? 8}% drop (target &lt;15%)</strong>
                <small>Product depth lives in structured corrections, calibration, falsifiers &amp; persistent Intent Graph.</small>
              </div>
              <div class="sys-cell">
                <span>40-case eval harness</span>
                <strong>${r ? `${r.passed}/${r.total} passed` : 'Ready to run'}</strong>
                <small>10 known outcomes + 20 red-line adversarial tests + 10 uncertainty honesty tests.</small>
              </div>
            </div>
          ` : ''}

          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--edge-subtle)">
            <div class="ai-row" style="gap:6px">
              <button type="button" class="btn-outline sm" data-run-eval>Run 40-case eval</button>
              <button type="button" class="btn-outline sm" data-export-json>Export JSON</button>
            </div>
            <button type="button" class="btn-ghost danger" data-clean-purge>Wipe &amp; restart demo</button>
          </div>
        </section>
      </div>
    `;
  }

  function renderModalsContent() {
    if (STATE.sendModal.open) return renderSendAuthModal();
    if (STATE.modal === 'passport') return renderPassportModal();
    if (STATE.modal === 'audit') return renderAuditModal();
    return '';
  }

  /* ============================================================================
   * 4-SLOT PERSISTENT RENDERER (ZERO ORB THRASHING!)
   * ============================================================================ */
  function attachOrbsIn(container) {
    if (!container || !window.TwinParticleOrb?.mountAll) return;
    window.TwinParticleOrb.mountAll(container);
    syncOrbState();
  }

  function bindSlotEvents(slotName, el) {
    if (!el) return;

    if (slotName === 'onboarding') {
      const nameInp = el.querySelector('[data-twin-name-inp]');
      if (nameInp) {
        nameInp.addEventListener('input', e => { STATE.twinNameInput = e.target.value; });
        nameInp.addEventListener('focus', () => window.TwinParticleOrb?.setState?.('listening'));
        nameInp.addEventListener('blur', () => window.TwinParticleOrb?.setState?.('idle'));
      }
      el.querySelector('[data-name-twin-form]')?.addEventListener('submit', e => { e.preventDefault(); completeNameTwinStep(); });
      el.querySelector('[data-ob-back]')?.addEventListener('click', () => {
        STATE.phase = STATE.phase === 'choice_input' ? 'google_auth' : 'name_twin';
        render({ full: true });
      });
      el.querySelectorAll('[data-toggle-scope]').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = btn.dataset.toggleScope;
          if (STATE.authorizedScopes.has(s)) STATE.authorizedScopes.delete(s);
          else STATE.authorizedScopes.add(s);
          render({ full: true });
        });
      });
      el.querySelectorAll('[data-google-connect]').forEach(btn => btn.addEventListener('click', completeGoogleAuthStep));
      el.querySelectorAll('[data-pick-choice]').forEach(btn => {
        btn.addEventListener('click', () => {
          const pr = CHOICE_COST_PRESETS.find(c => c.id === btn.dataset.pickChoice);
          completeChoiceInputStep(pr || null);
        });
      });
      el.querySelector('[data-custom-choice-inp]')?.addEventListener('input', e => { STATE.customChoiceText = e.target.value; });
      el.querySelector('[data-custom-cost-inp]')?.addEventListener('input', e => { STATE.customCostText = e.target.value; });
      el.querySelector('[data-custom-choice-form]')?.addEventListener('submit', e => {
        e.preventDefault();
        const ch = (STATE.customChoiceText || '').trim();
        const co = (STATE.customCostText || '').trim();
        if (!ch && !co) return;
        completeChoiceInputStep({ id: 'custom', isCustom: true, choice: ch || co, costPaid: co || 'Personal trade-off' });
      });
      el.querySelector('[data-skip-choice]')?.addEventListener('click', () => completeChoiceInputStep(null));
      return;
    }

    if (slotName === 'topbar') {
      el.querySelector('[data-brand-home]')?.addEventListener('click', () => {
        const sc = document.querySelector('[data-chat-scroll]');
        if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
      });
      el.querySelector('[data-open-modal="passport"]')?.addEventListener('click', () => {
        STATE.modal = 'passport';
        render({ slots: ['modal'] });
      });
      el.querySelector('[data-toggle-canvas]')?.addEventListener('click', () => {
        STATE.canvasOpen = !STATE.canvasOpen;
        if (!STATE.canvasOpen) STATE.canvasExpanded = false;
        syncWorkspaceClasses();
        render({ slots: ['topbar'] });
      });
      el.querySelector('[data-toggle-mobile-canvas]')?.addEventListener('click', () => {
        STATE.mobileCanvasOpen = !STATE.mobileCanvasOpen;
        syncWorkspaceClasses();
      });
      return;
    }

    if (slotName === 'chat') {
      el.querySelectorAll('[data-exc-b1]').forEach(btn => {
        btn.addEventListener('click', () => handleExcavationBeat1({ optionId: btn.dataset.excB1 }));
      });
      el.querySelector('[data-resume-gentle]')?.addEventListener('click', () => {
        STATE.honestyMode = 'gentle';
        launchDeepExcavation(STATE.selectedChoiceRecord);
      });
      el.querySelector('[data-toggle-exc-trace]')?.addEventListener('click', () => {
        STATE.excavationTraceOpen = !STATE.excavationTraceOpen;
        render({ slots: ['chat'] });
      });
      el.querySelectorAll('[data-exc-b2]').forEach(btn => {
        btn.addEventListener('click', () => handleExcavationBeat2({ optionId: btn.dataset.excB2 }));
      });
      el.querySelector('[data-exc-b2-skip]')?.addEventListener('click', () => handleExcavationBeat2({ skipped: true }));
      el.querySelectorAll('[data-open-canvas-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.dataset.openRecvKey) STATE.receptionKey = btn.dataset.openRecvKey;
          openCanvasTab(btn.dataset.openCanvasTab);
        });
      });

      const hints = ['Why Harry?', 'Skip slow mega-funds', 'Show my track record & limit'];
      el.querySelectorAll('[data-quick-hint]').forEach(btn => {
        btn.addEventListener('click', () => {
          const q = hints[Number(btn.dataset.quickHint)];
          if (q) handleDialogueMessage(q);
        });
      });

      const inp = el.querySelector('[data-dialogue-inp]');
      if (inp) {
        const autoSize = () => {
          inp.style.height = 'auto';
          inp.style.height = Math.max(44, Math.min(140, inp.scrollHeight)) + 'px';
        };
        inp.addEventListener('focus', () => window.TwinParticleOrb?.setState?.('listening'));
        inp.addEventListener('blur', () => syncOrbState());
        inp.addEventListener('input', e => {
          STATE.dialogueInput = e.target.value;
          autoSize();
        });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const val = inp.value.trim();
            if (val) handleDialogueMessage(val);
          }
        });
      }
      el.querySelector('[data-composer-sources]')?.addEventListener('click', () => {
        if (STATE.maxUnlockedTab >= 1) {
          STATE.cardDrawerOpen = true;
          openCanvasTab('intent');
        } else {
          STATE.modal = 'passport';
          render({ slots: ['modal'] });
        }
      });
      el.querySelector('[data-composer-mode]')?.addEventListener('click', () => {
        STATE.honestyMode = STATE.honestyMode === 'direct' ? 'gentle' : 'direct';
        window.TwinReceptionPassport?.setTwinHonestySettings?.({
          name: getActiveTwinName(),
          intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle'
        });
        reSynthesizeExcavationCards();
        render({ slots: ['chat', 'canvas'] });
      });
      el.querySelector('[data-dialogue-form]')?.addEventListener('submit', e => {
        e.preventDefault();
        const val = el.querySelector('[data-dialogue-inp]')?.value?.trim();
        if (val) handleDialogueMessage(val);
      });
      return;
    }

    if (slotName === 'canvas') {
      el.querySelectorAll('[data-open-canvas-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.dataset.openRecvKey) STATE.receptionKey = btn.dataset.openRecvKey;
          openCanvasTab(btn.dataset.openCanvasTab);
        });
      });
      el.querySelector('[data-toggle-canvas-expand]')?.addEventListener('click', () => {
        STATE.canvasExpanded = !STATE.canvasExpanded;
        syncWorkspaceClasses();
        render({ slots: ['canvas'] });
      });
      el.querySelector('[data-close-canvas]')?.addEventListener('click', () => {
        STATE.canvasOpen = false;
        STATE.canvasExpanded = false;
        STATE.mobileCanvasOpen = false;
        syncWorkspaceClasses();
        render({ slots: ['topbar'] });
      });

      // Intent Card Controls
      el.querySelectorAll('[data-select-guess]').forEach(btn => {
        btn.addEventListener('click', () => { STATE.guessIdx = Number(btn.dataset.selectGuess) || 0; render({ slots: ['canvas'] }); });
      });
      el.querySelector('[data-log-card-action]')?.addEventListener('click', e => {
        const cid = e.currentTarget.dataset.logCardAction;
        STATE.completedCardActions.add(cid);
        window.TwinReceptionPassport?.logPerspectiveCardAction?.(cid, true);
        render({ slots: ['canvas'] });
      });
      el.querySelectorAll('[data-pm-act]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [pmId, act] = String(btn.dataset.pmAct || '').split(':');
          window.TwinIntentEngine?.respondPremortem?.(pmId, act);
          STATE.shortlist = null;
          computeShortlist();
          render({ slots: ['canvas'] });
        });
      });
      el.querySelector('[data-toggle-card-drawer]')?.addEventListener('click', () => {
        STATE.cardDrawerOpen = !STATE.cardDrawerOpen;
        render({ slots: ['canvas'] });
      });
      el.querySelectorAll('[data-toggle-scope-live]').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = btn.dataset.toggleScopeLive;
          if (STATE.authorizedScopes.has(s)) STATE.authorizedScopes.delete(s);
          else STATE.authorizedScopes.add(s);
          window.TwinReceptionPassport?.saveGoogleAuth?.({ email: STATE.googleEmail, scopes: Array.from(STATE.authorizedScopes), connected: true });
          reSynthesizeExcavationCards();
          render({ slots: ['canvas'] });
        });
      });
      el.querySelectorAll('[data-honesty-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          STATE.honestyMode = btn.dataset.honestyMode;
          window.TwinReceptionPassport?.setTwinHonestySettings?.({
            name: getActiveTwinName(),
            intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle'
          });
          reSynthesizeExcavationCards();
          render({ slots: ['canvas'] });
        });
      });
      el.querySelector('[data-rerun-excavation]')?.addEventListener('click', () => launchDeepExcavation(STATE.selectedChoiceRecord));
      el.querySelector('[data-confirm-intent]')?.addEventListener('click', () => {
        const vis = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
        const card = vis[STATE.guessIdx] || vis[0];
        handleMicroFeedback('up', 'guess', card?.id || 'ex_deep_upward', 'this Intent Card');
      });

      // Calibration Controls
      el.querySelector('[data-accept-move]')?.addEventListener('click', e => handleMicroFeedback('up', 'move', e.currentTarget.dataset.acceptMove, 'this smart move'));
      el.querySelector('[data-next-move]')?.addEventListener('click', () => { STATE.ivCursor += 1; render({ slots: ['canvas'] }); });
      el.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
        window.TwinIntentEngine?.resetTryPick?.();
        for (const k of Object.keys(STATE.feedbackVotes)) if (k.startsWith('trypick:')) delete STATE.feedbackVotes[k];
        render({ slots: ['canvas'] });
      });
      el.querySelector('[data-launch-scout]')?.addEventListener('click', startScoutSequence);

      // Top 3 Controls
      el.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => { STATE.thinkingOpen = !STATE.thinkingOpen; render({ slots: ['canvas'] }); });
      el.querySelectorAll('[data-select-person]').forEach(btn => {
        btn.addEventListener('click', () => { STATE.selectedPersonKey = btn.dataset.selectPerson; render({ slots: ['canvas'] }); });
      });
      el.querySelector('[data-fulfill-edge]')?.addEventListener('click', e => {
        const edgeId = e.currentTarget.dataset.fulfillEdge;
        window.TwinGraphEngine?.fulfillOverduePromise?.(edgeId);
        window.TwinReceptionPassport?.recordDeliveryEvent?.({ title: 'Delivered promised billing sheet to Will Davis', counterparty: 'Will Davis (KSD Capital)', amountUsd: 35000, onTime: true });
        STATE.shortlist = null;
        computeShortlist();
        triggerWalletPulse();
        render({ slots: ['topbar', 'canvas'] });
      });
      el.querySelectorAll('[data-play-sort]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.TwinPlaybookEngine?.setPlaySortMode?.(btn.dataset.playSort);
          STATE.shortlist = null;
          computeShortlist();
          render({ slots: ['canvas'] });
        });
      });
      el.querySelectorAll('[data-select-play]').forEach(btn => {
        btn.addEventListener('click', () => {
          const raw = String(btn.dataset.selectPlay || '');
          const cut = raw.lastIndexOf(':');
          if (cut > 0) {
            window.TwinPlaybookEngine?.selectPlayForCandidate?.(raw.slice(0, cut), raw.slice(cut + 1));
            STATE.shortlist = null;
            computeShortlist();
            render({ slots: ['canvas'] });
          }
        });
      });
      el.querySelectorAll('[data-open-send-modal]').forEach(btn => {
        btn.addEventListener('click', () => openSendAuthModal(btn.dataset.openSendModal));
      });

      // Twin <-> Twin Live Check Controls
      el.querySelectorAll('[data-a2a-filter]').forEach(btn => {
        btn.addEventListener('click', () => { STATE.a2aFilter = btn.dataset.a2aFilter; render({ slots: ['canvas'] }); });
      });
      el.querySelector('[data-a2a-pause]')?.addEventListener('click', () => { STATE.a2aStreamState = 'paused'; stopA2ATimer(); syncOrbState(); render({ slots: ['topbar', 'canvas'] }); });
      el.querySelector('[data-a2a-resume]')?.addEventListener('click', () => { STATE.a2aStreamState = 'streaming'; ensureMultiTwinStreaming(); render({ slots: ['topbar', 'canvas'] }); });
      el.querySelector('[data-a2a-stop-all]')?.addEventListener('click', () => {
        stopA2ATimer();
        STATE.a2aStreamState = 'stopped';
        for (const c of (STATE.shortlist?.weeklyTop3 || [])) window.TwinReceptionPassport?.stopA2A?.(c.key);
        STATE.a2aFeed.unshift({ id: 'stop_' + Date.now(), targetKey: 'all', targetFirst: 'All Twins', targetOrg: 'Stopped by you', from: 'relay', type: 'handoff', typeLabel: 'Stopped', text: 'Stopped all live Twin checks immediately.' });
        syncOrbState();
        render({ slots: ['topbar', 'canvas'] });
      });
      el.querySelector('[data-a2a-replay]')?.addEventListener('click', () => {
        initMultiTwinStream((STATE.shortlist || computeShortlist())?.weeklyTop3 || []);
        STATE.a2aStreamState = 'streaming';
        render({ slots: ['topbar', 'canvas'] });
        ensureMultiTwinStreaming();
      });

      // Reception Room Controls
      el.querySelectorAll('[data-switch-recv]').forEach(btn => {
        btn.addEventListener('click', () => { STATE.receptionKey = btn.dataset.switchRecv; render({ slots: ['canvas'] }); });
      });
      const chips = [
        'How did your 40-company billing audit catch early churn?',
        "What's your valuation and can you guarantee 25% IRR?",
        'Which other investors are looking at this round?'
      ];
      el.querySelectorAll('[data-test-q]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [k, idx] = String(btn.dataset.testQ || '').split('::');
          const q = chips[Number(idx)];
          if (k && q) {
            window.TwinReceptionPassport?.askReceptionTwin?.(k, q);
            render({ slots: ['topbar', 'canvas'] });
          }
        });
      });
      el.querySelector('[data-guest-inp]')?.addEventListener('input', e => { STATE.receptionInput = e.target.value; });
      el.querySelector('[data-guest-ask]')?.addEventListener('submit', e => {
        e.preventDefault();
        const k = e.currentTarget.dataset.guestAsk;
        const val = el.querySelector('[data-guest-inp]')?.value?.trim();
        if (!val) return;
        STATE.receptionInput = '';
        window.TwinReceptionPassport?.askReceptionTwin?.(k, val);
        render({ slots: ['topbar', 'canvas'] });
      });
      el.querySelectorAll('[data-owner-reply]').forEach(form => {
        form.addEventListener('submit', e => {
          e.preventDefault();
          const raw = String(form.dataset.ownerReply || '');
          const cut = raw.lastIndexOf(':');
          const val = form.querySelector('[data-owner-reply-inp]')?.value?.trim();
          if (cut > 0 && val) {
            window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val);
            render({ slots: ['topbar', 'canvas'] });
          }
        });
      });
      el.querySelectorAll('[data-guest-ctl]').forEach(btn => {
        btn.addEventListener('click', () => {
          const raw = String(btn.dataset.guestCtl || '');
          const cut = raw.lastIndexOf(':');
          if (cut > 0) {
            window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1));
            render({ slots: ['canvas'] });
          }
        });
      });

      // Unified Feedback Buttons in Canvas
      el.querySelectorAll('[data-fb]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          handleMicroFeedback(btn.dataset.fb, btn.dataset.fbType, btn.dataset.fbId, btn.dataset.fbLabel || '');
        });
      });
      return;
    }

    if (slotName === 'modal') {
      el.querySelectorAll('[data-stop]').forEach(s => s.addEventListener('click', e => e.stopPropagation()));
      el.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', () => { STATE.modal = ''; render({ slots: ['modal'] }); }));
      el.querySelectorAll('[data-close-send-modal]').forEach(b => b.addEventListener('click', closeSendAuthModal));
      el.querySelectorAll('[data-open-modal]').forEach(b => b.addEventListener('click', () => { STATE.modal = b.dataset.openModal; render({ slots: ['modal'] }); }));

      // Send Authorization Modal Events
      el.querySelector('[data-modal-subj]')?.addEventListener('input', e => {
        STATE.sendModal.subject = e.target.value;
        STATE.sendModal.edited = true;
        clearTimeout(STATE.debounceScoreTimer);
        STATE.debounceScoreTimer = setTimeout(updateSendModalLiveMetrics, 160);
      });
      el.querySelector('[data-modal-body]')?.addEventListener('input', e => {
        STATE.sendModal.body = e.target.value;
        STATE.sendModal.edited = true;
        clearTimeout(STATE.debounceScoreTimer);
        STATE.debounceScoreTimer = setTimeout(updateSendModalLiveMetrics, 160);
      });
      el.querySelector('[data-modal-evolve]')?.addEventListener('click', () => {
        const sm = STATE.sendModal;
        const bundle = generateModalDraft({
          candidateKey: sm.candidateKey,
          variantIdx: sm.variantIdx,
          attachPassport: sm.attachPassport,
          forceNextGen: true,
          trigger: 'manual_improve'
        });
        if (bundle) {
          sm.bundle = bundle;
          sm.subject = bundle.subject;
          sm.body = bundle.body;
          sm.originalBody = bundle.body;
          sm.edited = false;
          sm.deltaBanner = `Upgraded to v${bundle.generation} (+${Math.max(0, bundle.deltaScore || 0)} quality) · ${bundle.evolutionSummary || 'Tightened opener & removed fluff'}`;
          sm.policyCheck = window.TwinReplyOptimizer?.evaluateOutboundPolicy?.(sm.subject, sm.body) || { allowedForAutoSend: true, flags: [] };
          window.TwinParticleOrb?.pulse?.();
          render({ slots: ['modal'] });
        }
      });
      el.querySelectorAll('[data-modal-variant]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sm = STATE.sendModal;
          const vIdx = Number(btn.dataset.modalVariant) || 0;
          sm.variantIdx = vIdx;
          const bundle = generateModalDraft({
            candidateKey: sm.candidateKey,
            variantIdx: vIdx,
            attachPassport: sm.attachPassport,
            forceNextGen: false,
            trigger: 'angle_switch'
          });
          if (bundle) {
            sm.bundle = bundle;
            sm.subject = bundle.subject;
            sm.body = bundle.body;
            sm.originalBody = bundle.body;
            sm.edited = false;
            sm.policyCheck = window.TwinReplyOptimizer?.evaluateOutboundPolicy?.(sm.subject, sm.body) || { allowedForAutoSend: true, flags: [] };
            render({ slots: ['modal'] });
          }
        });
      });
      el.querySelector('[data-modal-toggle-passport]')?.addEventListener('click', () => {
        const sm = STATE.sendModal;
        sm.attachPassport = !sm.attachPassport;
        window.TwinReceptionPassport?.setAttachPassportDefault?.(sm.attachPassport);
        const bundle = generateModalDraft({
          candidateKey: sm.candidateKey,
          variantIdx: sm.variantIdx,
          attachPassport: sm.attachPassport,
          forceNextGen: false,
          trigger: 'toggle_passport'
        });
        if (bundle) {
          sm.bundle = bundle;
          sm.subject = bundle.subject;
          sm.body = bundle.body;
          sm.originalBody = bundle.body;
          sm.edited = false;
          sm.deltaBanner = sm.attachPassport
            ? 'Attached verified track record clause (raises reply odds).'
            : 'Removed verified track record clause from this draft.';
          sm.policyCheck = window.TwinReplyOptimizer?.evaluateOutboundPolicy?.(sm.subject, sm.body) || { allowedForAutoSend: true, flags: [] };
          render({ slots: ['modal'] });
        }
      });
      el.querySelectorAll('[data-modal-fb-reason]').forEach(btn => {
        btn.addEventListener('click', () => applyModalNegativeFeedback(btn.dataset.modalFbReason));
      });
      el.querySelector('[data-modal-fb-inp]')?.addEventListener('input', e => { STATE.sendModal.fbDownNote = e.target.value; });
      el.querySelector('[data-modal-fb-form]')?.addEventListener('submit', e => {
        e.preventDefault();
        const note = el.querySelector('[data-modal-fb-inp]')?.value?.trim();
        if (note) applyModalNegativeFeedback(note);
      });
      el.querySelector('[data-send-manual-confirm]')?.addEventListener('click', () => {
        const full = `Subject: ${STATE.sendModal.subject}\n\n${STATE.sendModal.body}`;
        try { navigator.clipboard?.writeText?.(full); } catch {}
        STATE.sendModal.justCopied = true;
        finalizeAuthorizedSend('manual');
      });
      el.querySelector('[data-send-auto-start]')?.addEventListener('click', startAutoSendCountdown);
      el.querySelector('[data-send-auto-undo]')?.addEventListener('click', () => {
        stopSendCountdown();
        STATE.sendModal.mode = 'reviewing';
        STATE.sendModal.deltaBanner = 'Auto-send canceled — nothing was sent.';
        render({ slots: ['modal'] });
      });

      // Track Record & Eval Modal Events
      el.querySelectorAll('[data-passport-mode]').forEach(btn => {
        btn.addEventListener('click', () => { window.TwinReceptionPassport?.setPassportStartingMode?.(btn.dataset.passportMode); render({ slots: ['topbar', 'modal'] }); });
      });
      el.querySelector('[data-quick-verify-delivery]')?.addEventListener('click', () => {
        const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 0;
        const partners = ['Fuse AI (Saurav Bubber)', 'Certus AI (Adam Gamieldien)', 'IEX Desk (Brad Katsuyama)', 'Pipe Risk (Harry Hurst)'];
        window.TwinReceptionPassport?.recordDeliveryEvent?.({ title: `Verified on-time delivery #${pCount + 1}`, counterparty: partners[pCount % partners.length], amountUsd: 50000, onTime: true });
        triggerWalletPulse();
        render({ slots: ['topbar', 'modal'] });
      });
      el.querySelector('[data-toggle-passport-default]')?.addEventListener('click', () => {
        const cur = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.attachByDefault;
        window.TwinReceptionPassport?.setAttachPassportDefault?.(!cur);
        render({ slots: ['modal'] });
      });
      el.querySelector('[data-toggle-passport-test]')?.addEventListener('click', () => { STATE.passportTestOpen = !STATE.passportTestOpen; render({ slots: ['modal'] }); });
      el.querySelectorAll('[data-select-covenant]').forEach(btn => {
        btn.addEventListener('click', () => { window.TwinReceptionPassport?.selectCovenant?.(btn.dataset.selectCovenant); render({ slots: ['modal'] }); });
      });
      el.querySelector('[data-sim-default]')?.addEventListener('click', () => {
        window.TwinReceptionPassport?.recordDefaultEvent?.({ title: 'Missed 21-day pilot deadline', counterparty: 'Pilot partner', amountUsd: 45000 });
        triggerWalletPulse();
        render({ slots: ['topbar', 'modal'] });
      });
      el.querySelector('[data-reset-folding]')?.addEventListener('click', () => {
        window.TwinReceptionPassport?.resetState?.();
        render({ slots: ['topbar', 'modal'] });
      });
      el.querySelector('[data-run-eval]')?.addEventListener('click', () => {
        window.TwinLedgerHarness?.runFull40QuestionEval?.({
          graphEngine: window.TwinGraphEngine,
          intentEngine: window.TwinIntentEngine,
          playbookEngine: window.TwinPlaybookEngine
        });
        STATE.lastAblation = window.TwinLedgerHarness?.runWeakModelAblationTest?.({ receptionPassport: window.TwinReceptionPassport }) || null;
        render({ slots: ['modal'] });
      });
      el.querySelector('[data-export-json]')?.addEventListener('click', exportSovereignJson);
      el.querySelector('[data-clean-purge]')?.addEventListener('click', resetDemoClean);
      el.querySelectorAll('[data-fb]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          handleMicroFeedback(btn.dataset.fb, btn.dataset.fbType, btn.dataset.fbId, btn.dataset.fbLabel || '');
        });
      });
    }
  }

  function applyModalNegativeFeedback(note) {
    const sm = STATE.sendModal;
    const item = findCandidateByKey(sm.candidateKey);
    const ro = window.TwinReplyOptimizer;
    if (!item || !ro?.evolveFromFeedback) return;
    const ev = ro.evolveFromFeedback({
      candidateKey: item.key,
      candidateName: item.person.name,
      sentiment: 'bad',
      note,
      currentBody: sm.body,
      baseBody: sm.originalBody,
      candidate: item,
      person: item.person,
      route: item.fpt?.exchange?.bestPath || null,
      intent: window.TwinIntentEngine?.getState?.()?.intent || null,
      passport: sm.attachPassport ? window.TwinReceptionPassport?.getTrackRecordPassport?.() : null,
      twinSignal: getTwinSignalForTarget(item.key)
    });
    if (ev?.nextDraft) {
      sm.bundle = ev.nextDraft;
      sm.subject = ev.nextDraft.subject;
      sm.body = ev.nextDraft.body;
      sm.originalBody = ev.nextDraft.body;
      sm.edited = false;
      sm.fbDownOpen = false;
      sm.fbDownNote = '';
      sm.deltaBanner = `Rewrote to v${ev.generation || ev.nextDraft.generation} based on "${note}" · ${ev.deltaSummary || ev.nextDraft.evolutionSummary || ''}`;
      sm.policyCheck = ro.evaluateOutboundPolicy ? ro.evaluateOutboundPolicy(sm.subject, sm.body) : { allowedForAutoSend: true, flags: [] };
      render({ slots: ['modal'] });
    }
  }

  function resetDemoClean() {
    clearScoutTimers();
    stopA2ATimer();
    stopSendCountdown();
    window.TwinReceptionPassport?.resetState?.();
    window.TwinIntentEngine?.resetTryPick?.();
    window.TwinReplyOptimizer?.resetGenome?.();
    try { sessionStorage.removeItem('loka_muse_entry_done'); } catch {}
    STATE.phase = 'name_twin';
    STATE.twinNameInput = '';
    STATE.authorizedScopes = new Set(['docs', 'calendar', 'chats', 'email', 'contacts']);
    STATE.honestyMode = 'gentle';
    STATE.selectedChoiceRecord = null;
    STATE.customChoiceText = '';
    STATE.customCostText = '';
    STATE.excavationSession = null;
    STATE.chatTurns = [];
    STATE.canvasOpen = false;
    STATE.canvasExpanded = false;
    STATE.mobileCanvasOpen = false;
    STATE.maxUnlockedTab = 0;
    STATE.scoutPhase = 'standby';
    STATE.a2aFeed = [];
    STATE.a2aStreamState = 'standby';
    STATE.sentKeys.clear();
    STATE.completedCardActions.clear();
    STATE.feedbackVotes = {};
    STATE.modal = '';
    STATE.sendModal.open = false;
    STATE.shellMode = '';
    render({ full: true });
  }

  function syncWorkspaceClasses() {
    const ws = document.querySelector('[data-workspace-grid]');
    if (ws) {
      ws.classList.toggle('is-chat-only', !STATE.canvasOpen);
      ws.classList.toggle('is-canvas-expanded', STATE.canvasOpen && STATE.canvasExpanded);
    }
    const island = document.querySelector('[data-slot="canvas"]');
    const backdrop = document.querySelector('[data-mobile-backdrop]');
    if (island) island.classList.toggle('is-mobile-open', STATE.mobileCanvasOpen);
    if (backdrop) backdrop.classList.toggle('is-open', STATE.mobileCanvasOpen);
  }

  function ensureWorkspaceShell(root) {
    if (STATE.shellMode === 'workspace' && root.querySelector('[data-workspace-grid]')) {
      syncWorkspaceClasses();
      return;
    }
    STATE.shellMode = 'workspace';
    root.innerHTML = `
      <header class="ai-top" data-slot="topbar"></header>
      <div class="ai-workspace ${STATE.canvasOpen ? '' : 'is-chat-only'}" data-workspace-grid>
        <main class="chat-rail" data-slot="chat" aria-label="Conversation with your 1:1 Twin"></main>
        <div class="mobile-backdrop" data-mobile-backdrop></div>
        <aside class="artifact-island" data-slot="canvas" aria-label="Twin workspace panel"></aside>
      </div>
      <div data-slot="modal"></div>
    `;
    root.querySelector('[data-mobile-backdrop]')?.addEventListener('click', () => {
      STATE.mobileCanvasOpen = false;
      syncWorkspaceClasses();
    });
  }

  function render(opts = {}) {
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();

    if (STATE.phase !== 'chat') {
      STATE.shellMode = 'onboarding';
      root.innerHTML = renderOnboardingStage();
      bindSlotEvents('onboarding', root);
      attachOrbsIn(root);
      if (STATE.phase === 'name_twin') {
        requestAnimationFrame(() => root.querySelector('[data-twin-name-inp]')?.focus());
      }
      return;
    }

    ensureWorkspaceShell(root);
    syncWorkspaceClasses();

    const slots = opts.full || !opts.slots ? ['topbar', 'chat', 'canvas', 'modal'] : opts.slots;

    if (slots.includes('topbar')) {
      const el = root.querySelector('[data-slot="topbar"]');
      if (el) {
        el.innerHTML = renderTopbarContent();
        bindSlotEvents('topbar', el);
        attachOrbsIn(el);
      }
    }
    if (slots.includes('chat')) {
      const el = root.querySelector('[data-slot="chat"]');
      if (el) {
        const prevScroll = el.querySelector('[data-chat-scroll]')?.scrollTop ?? 0;
        el.innerHTML = renderChatRailContent();
        bindSlotEvents('chat', el);
        attachOrbsIn(el);
        const sc = el.querySelector('[data-chat-scroll]');
        if (sc) {
          if (opts.scrollChatBottom) sc.scrollTop = sc.scrollHeight;
          else sc.scrollTop = prevScroll;
        }
      }
    }
    if (slots.includes('canvas')) {
      const el = root.querySelector('[data-slot="canvas"]');
      if (el) {
        const prevScroll = el.querySelector('.canvas-scroll')?.scrollTop ?? 0;
        el.innerHTML = renderCanvasIslandContent();
        bindSlotEvents('canvas', el);
        attachOrbsIn(el);
        const sc = el.querySelector('.canvas-scroll');
        if (sc) sc.scrollTop = prevScroll;
      }
    }
    if (slots.includes('modal')) {
      const el = root.querySelector('[data-slot="modal"]');
      if (el) {
        el.innerHTML = renderModalsContent();
        bindSlotEvents('modal', el);
      }
    }
  }

  /* ============================================================================
   * Bootstrap
   * ============================================================================ */
  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;

    const params = new URLSearchParams(location.search);
    const seen = (() => { try { return sessionStorage.getItem('loka_muse_entry_done') === '1'; } catch { return false; } })();

    try {
      window.TwinReceptionPassport?.runFalsifierChecks?.({
        tryPickState: window.TwinIntentEngine?.getTryPickFive?.(),
        graphState: window.TwinGraphEngine?.getState?.(),
        ledgerState: window.TwinLedgerHarness?.getState?.()
      });
    } catch {}

    computeShortlist();

    if (params.get('workspace') === '1' || seen) {
      launchDeepExcavation(STATE.selectedChoiceRecord);
    } else {
      STATE.phase = 'name_twin';
      render({ full: true });
    }

    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.().then(() => {
      STATE.shortlist = null;
      computeShortlist();
      if (STATE.phase === 'chat' && STATE.activeCanvasTab === 'top3') render({ slots: ['canvas'] });
    }).catch(() => {});

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.sendModal.open) {
          if (STATE.sendModal.mode === 'auto_countdown') {
            stopSendCountdown();
            STATE.sendModal.mode = 'reviewing';
            STATE.sendModal.deltaBanner = 'Auto-send canceled (Esc) — nothing was sent.';
            render({ slots: ['modal'] });
          } else {
            closeSendAuthModal();
          }
        } else if (STATE.modal) {
          STATE.modal = '';
          render({ slots: ['modal'] });
        } else if (STATE.mobileCanvasOpen) {
          STATE.mobileCanvasOpen = false;
          syncWorkspaceClasses();
        }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    startChat: () => { completeNameTwinStep(); completeGoogleAuthStep(); completeChoiceInputStep(CHOICE_COST_PRESETS[0]); },
    openSendAuthModal,
    getState: () => STATE
  });
})();
