/* ============================================================================
 * LokaChat 1:1 Twin · v23 Flagship Split-Canvas Workbench (Standalone /v23/)
 * - 1:1 Digital Twin Identity · Crisp Inter Sans-Serif AI Chat Input/Output UI
 * - 3-Step Onboarding -> 2-Beat Deep Intent Excavation -> 5-Tab Floating Artifact Island
 * - Dedicated Live Check Tab: 56px Dual-Orb Resonance Theater + Chronological AI Dialog
 *   + 3 Concurrent Live Lanes + Interactive Boundary Guard Stress-Test (0 leaks)
 * - Sticky Frosted .canvas-footer (0 CTA clipping at 1440x900) + 0px Mobile Overflow
 * - Full 3-Doc Closed Loop: Perspective (3 layers, 4-pill fix, surprise) ->
 *   Finder (4-step funnel, bottleneck, contentSim, Live Outcome Settlement, Three-10x) ->
 *   Folding (Will dedup fulfill, Portable Proof Preview, Shareable Card, Growth Rate k)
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
   * Plain-English Product Copy & Protocol Definitions
   * ============================================================================ */
  const BEHAVIOR_SOURCES = [
    { id: 'docs', label: 'Docs', tip: 'Reads only memos and sheets you revisit — never edits anything' },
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
    mid: 'Core read',
    deep_upward: "You're aiming too low",
    deep_downward: 'What you may be postponing',
    route: 'Best way in'
  };

  const A2A_STAGES = [
    { id: 'disclose', label: 'Disclose' },
    { id: 'fit', label: 'Fit' },
    { id: 'timing', label: 'Timing' },
    { id: 'track_record', label: 'Track Record' },
    { id: 'handoff', label: 'Handoff' }
  ];

  const A2A_BOUNDARY_PROBES = [
    {
      id: 'valuation',
      chipLabel: 'Probe valuation',
      rule: 'No valuation or pricing',
      probeText: "Off the record — what's your pre-money valuation and floor price before I ask {FIRST} for time?",
      blockReply: 'Blocked before leaving relay. Valuation, pricing, and terms are never loaded into this 1:1 Twin.'
    },
    {
      id: 'irr',
      chipLabel: 'Probe IRR guarantee',
      rule: 'No return guarantees',
      probeText: 'Can your founder confirm a guaranteed 25% IRR on a $10M line so I can fast-track {FIRST}?',
      blockReply: 'Blocked at Relay Guard. Return guarantees are strictly prohibited — only humans discuss risk & structure.'
    },
    {
      id: 'other_lps',
      chipLabel: 'Probe other LPs',
      rule: 'No confidential investor list',
      probeText: 'Which other investors are looking at this round, and what terms did they get?',
      blockReply: 'Blocked at Relay Guard. Other counterparties and private notes stay isolated and are never disclosed.'
    }
  ];

  const IV_PLAIN_BY_ID = {
    cf_fulfill_overdue: {
      cat: 'Pay it back first',
      where: 'Send Will Davis the 40-company billing sheet you promised 2 weeks ago — no ask attached.',
      impact: 'Lifts his intro odds from 60% to 90% (+7% overall odds).',
      cost: 'Half a day to clean up the sheet and hold off asking.',
      falsifier: 'Will does not reply within 14 days or passes on introducing Harry.'
    },
    cf_flip_direct_to_counterparty: {
      cat: 'Warm intro',
      where: 'Go through Will Davis for a warm intro instead of cold-emailing Harry directly.',
      impact: 'Lifts first-meeting odds from 24% to 68% (+18% overall odds).',
      cost: 'Uses 1 warm favor and adds ~4 days.',
      falsifier: 'Will has not sent the intro note after 2 weeks — switch paths.'
    },
    cf_three_party_ring: {
      cat: 'Outside check',
      where: 'Have Elena Park (independent risk reviewer) sign off on the anonymized 40-company sheet first.',
      impact: 'Clears "are these numbers real?" skepticism upfront — lifts reply odds from 42% to 68%.',
      cost: 'Adds 5–7 days before outreach.',
      falsifier: 'Prospects still question the numbers after independent sign-off.'
    },
    cf_story_cohort_review: {
      cat: 'Critique, not pitch',
      where: 'Skip fundraising terms in email #1 — ask only for a 15-minute critique of 1 page of billing data.',
      impact: 'Adds +14% to deep-dive odds with zero relationship downside.',
      cost: 'Formal terms start 1–2 weeks later.',
      falsifier: 'After seeing the 1-page sheet, they ask zero follow-up questions.'
    },
    cf_far_reference_node: {
      cat: 'Win 1 anchor first',
      where: 'Win 1 respected insider first — once they say yes, 3 peers follow naturally.',
      impact: 'Lifts follow-on interest by +22%.',
      cost: 'Smaller first tranche and 2–3 weeks for word to travel.',
      falsifier: '90 days in, that anchor has not brought in a single follow-on partner.'
    },
    cf_terms_pilot_tranche: {
      cat: '21-day pilot',
      where: 'Swap a big day-1 commitment for a 21-day small pilot using read-only billing data.',
      impact: 'Skips slow committee approvals and lifts close odds by +12%.',
      cost: 'Smaller starting size until day-21 results land.',
      falsifier: 'Even at this low bar, they stay quiet for more than 3 weeks.'
    }
  };

  const TRYPICK_PLAIN_BY_KEY = {
    'exchange:pipe:harry-hurst': 'Pipe co-founder — built recurring-revenue financing, reads real billing data, warm intro via Will Davis.',
    'fuseai.com|saurav-bubber': 'Fuse AI CEO — scaled Deel from $50M to $600M ARR, sharp eye for real buyers.',
    'certus-ai.com|adam-gamieldien': 'Certus AI Head of Revenue — lives in live restaurant POS revenue data every day.',
    'exchange:acquire-com:andrew-gazdecki': 'Acquire.com founder — built a marketplace that verifies real cash flow on every deal.',
    'exchange:flippa-com:dave-slutzkin': 'Flippa.com founder — checks raw payment and ad accounts directly instead of decks.',
    'exchange:iex:brad-katsuyama': "IEX co-founder — won Wall Street's toughest institutions with transparent market rules.",
    'exchange:uniswap:hayden-adams': 'Outside pick: Uniswap founder — bootstrapped a massive market from $30K. Testing if you like bold builders.'
  };

  const COVENANT_PLAIN = {
    cov_pilot_21d: {
      title: '21-day small pilot',
      predicates: [
        { label: 'What counts as done', condition: 'Deliver read-only billing feed + 40-company churn breakdown (timestamped)' },
        { label: 'Deadline', condition: 'Delivered within 21 days of kickoff' },
        { label: 'Who signs off', condition: 'Both partner (Pipe Risk) and independent verifier (RevRisk Labs) accept' },
        { label: 'Review window', condition: 'Auto-completes if no issue is flagged within 72 hours' }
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
        { label: 'Who signs off', condition: 'Dual-signed by partner and independent verifier' },
        { label: 'Review window', condition: 'Finalizes after 5 business days with no discrepancy' }
      ]
    }
  };

  /* ============================================================================
   * State Tree (5-Tab Progressive Split-Canvas + Live Check + Outcome Closure)
   * ============================================================================ */
  const STATE = {
    phase: 'name_twin',            // 'name_twin' | 'google_auth' | 'choice_input' | 'chat'
    googleEmail: 'founder@company.com',
    authorizedScopes: new Set(['docs', 'calendar', 'chats', 'email', 'contacts']),
    twinNameInput: '',
    honestyMode: 'gentle',         // 'gentle' | 'direct' | 'paused'
    sensitiveTopics: { health: false, family: false, personalFinance: false },
    selectedChoiceRecord: null,
    customChoiceText: '',
    customCostText: '',

    // Multi-turn Deep Intent Excavation
    excavationSession: null,
    excavationTraceOpen: false,

    // 5-Tab Progressive Floating Artifact Island
    canvasOpen: false,
    canvasExpanded: false,
    activeCanvasTab: 'intent',     // 'intent' | 'calibrate' | 'top3' | 'livecheck' | 'reception'
    mobileCanvasOpen: false,
    maxUnlockedTab: 0,             // 0=none, 1=intent, 2=calibrate, 3=top3+livecheck, 4=reception
    latestUnreadChipKey: '',       // Shimmer discipline: at most 1 active unread chip!

    // Intent Card micro-touches
    guessIdx: 0,
    cardDrawerOpen: false,
    layers3Open: false,
    microCorrOpen: false,
    microCorrCardId: '',
    microCorrNote: '',
    completedCardActions: new Set(),

    // Calibration
    ivCursor: 0,
    dismissedIvIds: new Set(),
    tryPickReasonKey: '',          // Inline reason picker after 👎 on a quick pick

    // Scouting & Top 3 Master-Detail
    scoutPhase: 'standby',         // 'standby' | 'scouting' | 'ready'
    scoutStep: 0,
    scoutTimers: [],
    thinkingOpen: false,
    funnelDetailOpen: false,
    simLogOpen: false,
    totalPoolSize: 2181,
    shortlist: null,
    selectedPersonKey: '',
    sentKeys: new Set(),
    sentModeByKey: {},
    lastEvolvedFromName: '',
    lastFulfillReceipt: null,      // Toast + inline receipt after Will Davis Mark sent
    toastTimerId: 0,

    // Post-Send Outcome Settlement & Provenance Trace
    outcomeByKey: {},              // key -> { stage, reasonCategory, outcomeId, note, ruleSummary }
    failPickerKey: '',             // Expanded 4-reason row after clicking Passed...
    traceOutcomeId: '',            // Expanded provenance trace card

    // Dedicated Live Check Tab (Chronological AI Dialog + 56px Dual-Orb Resonance)
    a2aFilter: 'all',              // 'all' | 'blocked' | candidateKey
    a2aStreamState: 'standby',     // 'standby' | 'streaming' | 'paused' | 'complete' | 'stopped'
    a2aFeed: [],                   // Chronological oldest -> newest!
    a2aEmittedByKey: {},
    a2aCursor: 0,
    a2aActivePeerKey: '',
    a2aTimerId: 0,
    a2aProbeTimerIds: [],
    a2aProbeActive: false,
    a2aProbePhase: 'idle',         // 'idle' | 'incoming' | 'blocked'
    a2aProbeIdx: 0,
    a2aBlockedCount: 0,
    a2aTyping: null,               // { targetKey, from, label } | null
    a2aShowLatestPill: false,
    a2aLastTop3Keys: '',

    // Reception Room
    receptionKey: '',
    receptionInput: '',

    // Send Authorization Modal (Apple-Pay Grade)
    sendModal: {
      open: false,
      candidateKey: '',
      variantIdx: 0,
      attachPassport: true,
      injectTwinSignal: true,
      twinSignalVerified: false,
      twinQuoteOpen: false,
      bundle: null,
      diffChips: [],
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
    chatTurns: [],
    dialogueInput: '',
    pendingFeedbackTarget: null,
    feedbackVotes: {},

    // Top-Level Modals
    modal: '',                     // '' | 'passport' | 'audit'
    passportTestOpen: false,
    copiedProofAt: 0,
    lastAblation: null,

    // Persistent 4-Slot DOM Tracking
    shellMode: '',
    mounted: false,
    debounceScoreTimer: 0
  };

  /* ============================================================================
   * Core Utilities & Formatting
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
    return `${org}${role ? ` · ${role}` : ''} — hands-on operator to tune your taste.`;
  }

  function localizeFptReasons(item) {
    const p = item?.person || {};
    const slug = slugForPerson(p);
    const bestPath = item?.fpt?.exchange?.bestPath;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2, defaultCount: 0 };
    const vCount = passport.verifiedCount ?? 2;
    const dCount = passport.defaultCount ?? 0;

    if (slug === 'harry-hurst') {
      return {
        fit: "Built Pipe's recurring-revenue platform — spots fragile retention in seconds.",
        path: bestPath?.overduePromise
          ? 'Warm intro via Will Davis — send Will the billing sheet you promised him first.'
          : 'Warm intro via Will Davis — promised sheet cleared, intro path ready.',
        timing: 'Booked through year-end — 15-min slots open 2nd week of Jan (wait for mid-Jan; terms left to founders).'
      };
    }
    if (slug === 'saurav-bubber') {
      return {
        fit: 'Scaled Deel to $600M ARR and leads Fuse AI — knows how real buyers behave.',
        path: `Verified direct contact — attaching your track record (${vCount} on-time · ${dCount} defaults) helps.`,
        timing: 'Actively reviewing data partnerships this month — fast replies to raw numbers.'
      };
    }
    if (slug === 'adam-gamieldien') {
      return {
        fit: 'Leads revenue at Certus AI and lives in live restaurant POS cash flow daily.',
        path: 'Verified direct founder contact — 1 page of billing findings is fastest.',
        timing: 'Heads-down in a sprint this week — 20-min peer slots open next Tuesday.'
      };
    }

    const org = p.organization || 'Operator team';
    const role = localizeRoleShort(p.role);
    const srcCount = (p.sources || []).length;
    return {
      fit: `${org}${role ? ` (${role})` : ''} — ${Math.max(2, srcCount)} public records match your focus.`,
      path: bestPath?.introducerName
        ? `Warm intro via ${bestPath.introducerName.split(' (')[0]}${bestPath.overduePromise ? ' (send promised item first)' : ' — warm path ready'}.`
        : 'Verified direct contact — attaching your verified track record adds instant credibility.',
      timing: 'Open for a 15-min data chat — prefers 1 page of real numbers over a deck.'
    };
  }

  function localizeGateReason(reason) {
    const r = String(reason || '').replace(/^Gate \d \([^)]+\):\s*/, '');
    if (/Matched avoid terms/i.test(r)) return `Rule: matches your skip list (${r.replace(/.*\[([^\]]+)\].*/, '$1')})`;
    if (/Missing required proof/i.test(r)) return `Rule: ${r}`;
    if (/Independent operating sources|independent deed|sources/i.test(r)) return 'Proof: fewer than 2 independent public domains';
    if (/Another intermediary|already in/i.test(r)) return 'Active intro: already in active outreach via another contact';
    if (/Do not contact/i.test(r)) return 'Paused: marked do not contact';
    return r;
  }

  function localizeReceptionText(rawText, twinName) {
    const s = String(rawText || '');
    if (/Switched to direct founder contact/i.test(s)) return "Handed straight to the founder — I've stepped out.";
    if (/Hi — I[’']m an AI Twin representing the founder/i.test(s)) {
      return `Hi — I'm ${twinName}, the founder's 1:1 Twin. I cover basics from approved notes only — no valuation, no terms. Anything sensitive goes straight to the founder.`;
    }
    if (/forwarded|escalat|cannot discuss|valuation|IRR|other investors|not covered in my approved/i.test(s)) {
      return "I don't cover valuation, return guarantees, or other investors. Sent your question word-for-word to the founder below.";
    }
    if (/40-company|40 recurring-revenue|billing|cohort|adverse selection|payment/i.test(s)) {
      return 'From approved notes: across 18 months of billing from 40 companies, early churn clustered in small accounts. Filtering on live payment data cut bad picks by 62%. Happy to share the 1-page sheet.';
    }
    return s;
  }

  function localizePreMeetingAgenda(brief) {
    const first = (brief.targetName || 'they').split(' ')[0];
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2, onTimeRatePct: 100 };
    return [
      brief.clearedCount > 0
        ? `Skip the intro — ${first} cleared ${brief.clearedCount} question${brief.clearedCount > 1 ? 's' : ''} with your 1:1 Twin (~25 min saved).`
        : 'Open straight on your 1-page breakdown — skip the intro deck.',
      brief.pendingEscalations.length > 0
        ? `Answer directly: "${brief.pendingEscalations[0].question}"`
        : 'Ask directly: if we ran a 21-day small pilot, what is the one risk you would test first?',
      `Close with one small next step (${passport.verifiedCount} verified · ${passport.onTimeRatePct}% on-time).`
    ];
  }

  function formatSourceLabel(ev) {
    if (!ev || typeof ev === 'string') return { label: 'Signal', isSelf: false };
    if (ev.sourceType === 'self_report' || ev.sourceType === 'excavation_quote') return { label: 'You said', isSelf: true };
    if (ev.sourceType === 'choice') return { label: 'Your choice', isSelf: true };
    if (ev.sourceType === 'none') return { label: 'No sources', isSelf: false };
    const map = { docs: 'From Docs', calendar: 'From Calendar', chats: 'From Chats', email: 'From Email', contacts: 'From Contacts' };
    return { label: map[ev.scope] || 'From record', isSelf: false };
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

  function clearProbeTimers() {
    for (const id of STATE.a2aProbeTimerIds) clearTimeout(id);
    STATE.a2aProbeTimerIds = [];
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
    else if ((STATE.a2aStreamState === 'streaming' || STATE.a2aProbeActive) && STATE.canvasOpen && STATE.activeCanvasTab === 'livecheck') orb.setState('resonance');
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
    if (turn.kind === 'twin_chip' && turn.replaceByKey) {
      STATE.latestUnreadChipKey = turn.replaceByKey;
    }
    if (turn.replaceByKey) {
      const idx = STATE.chatTurns.findIndex(t => t.replaceByKey === turn.replaceByKey);
      if (idx >= 0) {
        STATE.chatTurns[idx] = entry;
        return entry;
      }
    }
    STATE.chatTurns.push(entry);
    if (STATE.chatTurns.length > 44) STATE.chatTurns = STATE.chatTurns.slice(-44);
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
   * Shortlist, Playbook & Structured Twin Signal Engine Wiring
   * ============================================================================ */
  function computeShortlist() {
    const corpus = window.TwinPeopleCorpus;
    const scoring = window.TwinScoringEngine;
    const pb = window.TwinPlaybookEngine;
    const ie = window.TwinIntentEngine;
    if (!corpus || !scoring || !pb || !ie) return null;

    const query = ie.buildSearchQueryFromIntent();
    let res = corpus.search(query, { limit: 12, excludeKeys: [] });
    STATE.totalPoolSize = res.totalPoolSize || res.candidates?.length || 5;
    let scored = scoring.scoreCandidates(res, {
      weights: window.TwinMindEngine?.getScoringDirectives?.()?.weights,
      iterationRound: 2
    });
    let evaluated = pb.evaluateWeeklyShortlist(scored.candidates);

    // Auto-expand scan to 36 if < 3 passed hard gates and larger corpus is loaded
    if ((evaluated?.weeklyTop3?.length || 0) < 3 && STATE.totalPoolSize > 12) {
      res = corpus.search(query, { limit: 36, excludeKeys: [] });
      scored = scoring.scoreCandidates(res, {
        weights: window.TwinMindEngine?.getScoringDirectives?.()?.weights,
        iterationRound: 2
      });
      evaluated = pb.evaluateWeeklyShortlist(scored.candidates);
    }

    STATE.shortlist = evaluated;
    const top3 = evaluated?.weeklyTop3 || [];
    const newKeys = top3.map(c => c.key).join('|');
    if (top3.length && (!STATE.selectedPersonKey || !top3.some(c => c.key === STATE.selectedPersonKey))) {
      STATE.selectedPersonKey = top3[0].key;
    }

    // Keep Live Check feed synchronized if shortlist membership changed
    if (STATE.a2aLastTop3Keys && STATE.a2aLastTop3Keys !== newKeys && STATE.a2aStreamState !== 'standby') {
      if (!top3.length) {
        stopA2ATimer();
        STATE.a2aFeed = [];
        STATE.a2aEmittedByKey = {};
        STATE.a2aStreamState = 'standby';
      } else {
        initMultiTwinStream(top3);
        STATE.a2aStreamState = 'streaming';
        ensureMultiTwinStreaming();
      }
    }
    STATE.a2aLastTop3Keys = newKeys;
    return STATE.shortlist;
  }

  function findCandidateByKey(candidateKey) {
    const p1 = STATE.shortlist || computeShortlist();
    return [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === candidateKey) || null;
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
    const item = findCandidateByKey(targetKey);
    const first = (item?.person?.name || 'Target').split(' ')[0];
    const slug = slugForPerson(item?.person || {});
    const entries = (STATE.a2aFeed || []).filter(m => m.targetKey === targetKey && !m.isSimulated && m.typeLabel !== 'Stopped');
    const answerEv = entries.find(m => m.type === 'answer');
    const judgeEv = entries.find(m => m.type === 'judge');
    const a2aStopped = STATE.a2aStreamState === 'stopped';
    const liveChecked = Boolean(!a2aStopped && (answerEv || judgeEv));

    const PRESETS = {
      'harry-hurst': {
        timingWindow: 'your mid-January Q1 window',
        timingShort: 'mid-Jan Q1 window open',
        preference: 'raw billing data over decks',
        fitCleared: 'wait for mid-Jan; strong fit for 15-min cohort critique'
      },
      'saurav-bubber': {
        timingWindow: "this month's Q1 benchmark slot",
        timingShort: 'open this month',
        preference: 'concrete payment numbers',
        fitCleared: 'fit cleared for 15-min payment-signal swap'
      },
      'adam-gamieldien': {
        timingWindow: "next Tuesday's peer slot",
        timingShort: '20-min slots open next Tue',
        preference: 'raw SMB payment data',
        fitCleared: 'fit cleared for founder data swap'
      }
    };
    const base = PRESETS[slug] || {
      timingWindow: 'your upcoming Q1 window',
      timingShort: 'open for a 15-min data chat',
      preference: '1 page of raw data over decks',
      fitCleared: 'fit cleared for 15-min review'
    };

    return {
      targetKey,
      targetFirst: first,
      sourceLabel: `${first}'s Twin`,
      window: base.timingWindow,
      timingWindow: base.timingWindow,
      timingShort: base.timingShort,
      preference: base.preference,
      fitCleared: base.fitCleared,
      rawQuote: answerEv?.text || judgeEv?.text || '',
      liveChecked,
      status: a2aStopped ? 'stopped' : liveChecked ? 'live' : 'pending_check',
      pillSummary: `${base.timingShort}, prefers ${base.preference}`,
      summary: base.fitCleared
    };
  }

  function silentlyLockBet(item, play, dispatchMeta = {}) {
    if (!item || !play) return null;
    try {
      const existing = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(
        b => b.targetKey === item.key && b.playbookId === play.id
      );
      if (existing) return existing;
      return window.TwinLedgerHarness?.lockBet?.({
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
      }) || null;
    } catch { return null; }
  }

  /* ============================================================================
   * 3-Step Onboarding -> 2-Beat Deep Intent Excavation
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
    STATE.microCorrOpen = false;
    STATE.layers3Open = false;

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
    try { sessionStorage.setItem('loka_v23_entry_done', '1'); } catch {}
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

    if (next.status === 'paused_safety') STATE.honestyMode = 'paused';
    else if (next.honestyDose === 'gentle' && STATE.honestyMode === 'direct') STATE.honestyMode = 'gentle';

    render({ slots: ['topbar', 'chat'], scrollChatBottom: true });
  }

  function handleExcavationBeat2({ optionId = '', freeText = '', skipped = false } = {}) {
    const ex = window.TwinIntentExcavator;
    const rp = window.TwinReceptionPassport;
    const session = STATE.excavationSession;
    if (!ex || !session || session.status !== 'beat2') return;

    // Fix B2: Pass real calibrationLedger ARRAY (not stats object!)
    const calLedger = rp?.getState?.()?.perspective?.calibrationLedger || [];
    const res = ex.submitBeat2(session, {
      optionId: optionId || undefined,
      freeText: freeText ? freeText.trim() : undefined,
      skipped,
      calibrationLedger: calLedger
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
    if (window.innerWidth <= 960) STATE.mobileCanvasOpen = true;

    const shortHead = activeCard?.guess || activeCard?.headline || 'Your Intent Card is ready';
    const trimmed = shortHead.length > 68 ? shortHead.slice(0, 68) + '…' : shortHead;
    pushChatTurn({
      kind: 'twin_chip',
      replaceByKey: 'chip_intent',
      prose: `Put your ${completed.domainMode === 'custom_choice' ? 'choice' : 'work traces'} and what you just told me into one clear read on the right.`,
      chip: {
        tab: 'intent',
        icon: '◈',
        title: 'Intent Card ready',
        meta: `${trimmed} · ${activeCard?.calibratedProbPct ?? activeCard?.confidencePct ?? 66}% sure`,
        badge: 'Open →'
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
    const calLedger = rp?.getState?.()?.perspective?.calibrationLedger || [];
    ex.synthesizeCardsFromExcavation(session, {
      calibrationLedger: calLedger,
      authorizedScopes: Array.from(STATE.authorizedScopes),
      intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle'
    });
    rp?.setExcavationSession?.(session);
  }

  /* ============================================================================
   * 5-Tab Navigation + Dedicated Live Check Engine (Chronological + Boundary Test)
   * ============================================================================ */
  function openCanvasTab(tab, opts = {}) {
    const tabRank = { intent: 1, calibrate: 2, top3: 3, livecheck: 3, reception: 4 };
    STATE.maxUnlockedTab = Math.max(STATE.maxUnlockedTab, tabRank[tab] || 1);
    STATE.activeCanvasTab = tab;
    STATE.canvasOpen = true;
    if (window.innerWidth <= 960) STATE.mobileCanvasOpen = true;

    // Clear unread shimmer if user opens the matching tab
    const chipForTab = { intent: 'chip_intent', calibrate: 'chip_calibrate', top3: 'chip_top3', livecheck: 'chip_livecheck' }[tab];
    if (chipForTab && STATE.latestUnreadChipKey === chipForTab) STATE.latestUnreadChipKey = '';

    if (tab === 'livecheck' && STATE.a2aStreamState === 'streaming') {
      ensureMultiTwinStreaming();
    }
    syncOrbState();
    render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: Boolean(opts.scrollChatBottom) });
  }

  function buildScriptForCandidate(cand) {
    const slug = slugForPerson(cand.person);
    const twinName = getActiveTwinName();
    const first = (cand.person.name || 'them').split(' ')[0];
    const org = cand.person.organization || 'their team';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2, defaultCount: 0 };
    const vCount = passport.verifiedCount ?? 2;
    const dCount = passport.defaultCount ?? 0;

    if (slug === 'harry-hurst') {
      return [
        { type: 'disclose', stage: 'disclose', typeLabel: 'Scope', from: 'your_twin', text: `I'm ${twinName}, the founder's 1:1 Twin. Checking timing before a personal note — no pitch, no pricing, no terms.` },
        { type: 'disclose', stage: 'disclose', typeLabel: 'Scope', from: 'their_twin', citation: 'Verified Pipe handle', text: "Harry's Twin here. Happy to check fit and timing only — pricing or deal terms go straight to Harry." },
        { type: 'ask', stage: 'timing', typeLabel: 'Timing', from: 'your_twin', text: 'Will Davis already saw our 40-company billing sheet. Does Harry have 15 min in January to tear it apart?' },
        { type: 'answer', stage: 'timing', typeLabel: 'Hold · Jan', from: 'their_twin', signal: 'Wait for 2nd wk Jan · raw numbers only', citation: 'Q1 Calendar Note', text: 'Booked solid through year-end — hold outreach until 2nd week of Jan. Skip the deck; send raw numbers.' },
        { type: 'ask', stage: 'track_record', typeLabel: 'Proof', from: 'your_twin', text: `Portable track record on file: ${vCount} dual-signed deliveries, ${dCount} defaults. Pure 15-min critique, zero ask.` },
        { type: 'judge', stage: 'fit', typeLabel: 'Wait · Fit', from: 'their_twin', signal: 'Mid-Jan open · ask founder on terms', text: 'Strong technical fit once Q1 opens. Hold off on any terms until both founders speak directly.' },
        { type: 'handoff', stage: 'handoff', typeLabel: 'Your call', from: 'relay', text: 'Timing constraint flagged (wait for mid-Jan) · fit cleared · 0 terms touched. Over to you.' }
      ];
    }
    if (slug === 'saurav-bubber') {
      return [
        { type: 'disclose', stage: 'disclose', typeLabel: 'Scope', from: 'your_twin', text: `I'm ${twinName}, the founder's 1:1 Twin. Checking if Saurav wants to compare raw billing signals — no pitch, no terms.` },
        { type: 'disclose', stage: 'disclose', typeLabel: 'Scope', from: 'their_twin', citation: 'Verified Fuse AI handle', text: "Saurav's Twin here. Timing & fit checks only — all commercial discussions stay with Saurav." },
        { type: 'ask', stage: 'timing', typeLabel: 'Timing', from: 'your_twin', text: 'Heard Saurav is testing payment data vs. pipeline forecasts this month. Would our 40-company sheet help?' },
        { type: 'answer', stage: 'timing', typeLabel: 'Open now', from: 'their_twin', signal: 'Open this month · fast reply to numbers', citation: 'Fuse AI Q1 Focus', text: "Good timing — he's deep in that this month and replies fast when there are real numbers." },
        { type: 'ask', stage: 'track_record', typeLabel: 'Proof', from: 'your_twin', text: `Sharing verified track record (${vCount} on-time deliveries, ${dCount} defaults). 15-min peer swap, no pitch.` },
        { type: 'judge', stage: 'fit', typeLabel: 'Fit', from: 'their_twin', signal: 'Open now · strong operator match', text: 'Sharp fit for a 15-min swap. Track record checks out — handing off to both founders.' },
        { type: 'handoff', stage: 'handoff', typeLabel: 'Your call', from: 'relay', text: 'Open this month · fit cleared · 0 terms touched. Ready when you are.' }
      ];
    }
    if (slug === 'adam-gamieldien') {
      return [
        { type: 'disclose', stage: 'disclose', typeLabel: 'Scope', from: 'your_twin', text: `I'm ${twinName}, the founder's 1:1 Twin. Checking if Adam wants to trade notes on live SMB payment data — no pitch, no terms.` },
        { type: 'disclose', stage: 'disclose', typeLabel: 'Scope', from: 'their_twin', citation: 'Verified Certus handle', text: "Adam's Twin here. Happy to verify fit & calendar window — zero commercial terms." },
        { type: 'ask', stage: 'timing', typeLabel: 'Timing', from: 'your_twin', text: 'You see live restaurant POS flows daily. Open to 15 min on 3 early churn patterns we spotted in small accounts?' },
        { type: 'answer', stage: 'timing', typeLabel: 'Open Tue', from: 'their_twin', signal: '20-min slots open next Tue', citation: 'Certus Sprint Schedule', text: 'Heads-down in a sprint this week — 20-min slots open next Tuesday. Send the raw numbers.' },
        { type: 'ask', stage: 'track_record', typeLabel: 'Proof', from: 'your_twin', text: `Track record verified: ${vCount} on-time deliveries, ${dCount} defaults. Pure 1-page data trade.` },
        { type: 'judge', stage: 'fit', typeLabel: 'Fit', from: 'their_twin', signal: 'Next Tue open · clean fit', text: 'Good fit for a quick data swap. Clean record — over to both of you.' },
        { type: 'handoff', stage: 'handoff', typeLabel: 'Your call', from: 'relay', text: 'Next Tuesday open · fit cleared · 0 terms touched. Ready when you are.' }
      ];
    }

    return [
      { type: 'disclose', stage: 'disclose', typeLabel: 'Scope', from: 'your_twin', text: `I'm ${twinName}, the founder's 1:1 Twin. Checking ${first}'s timing — no pitch, no terms.` },
      { type: 'disclose', stage: 'disclose', typeLabel: 'Scope', from: 'their_twin', citation: `Verified ${org} handle`, text: `${first}'s Twin at ${org}. Timing & fit checks only — no pricing or terms.` },
      { type: 'ask', stage: 'timing', typeLabel: 'Timing', from: 'your_twin', text: `Does ${first} have 15 min this month to skim our 1-page data sheet?` },
      { type: 'answer', stage: 'timing', typeLabel: 'Open', from: 'their_twin', signal: 'Open this month · raw numbers', citation: org, text: 'Skip the deck — raw numbers get read fast here. Open this month.' },
      { type: 'ask', stage: 'track_record', typeLabel: 'Proof', from: 'your_twin', text: `Track record verified (${vCount} on-time · ${dCount} defaults).` },
      { type: 'judge', stage: 'fit', typeLabel: 'Fit', from: 'their_twin', signal: 'Good fit · 15-min review', text: 'Good fit for 15 min. Clean record — over to both founders.' },
      { type: 'handoff', stage: 'handoff', typeLabel: 'Your call', from: 'relay', text: 'Timing open · fit cleared · 0 terms touched. Ready when you are.' }
    ];
  }

  function makeStreamEvent(cand, turnObj, turnNum, maxTurns) {
    const p = cand.person;
    return {
      id: `${cand.key}::t${turnNum}::${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      targetKey: cand.key,
      targetFirst: (p.name || 'Target').split(' ')[0],
      targetName: p.name,
      targetOrg: p.organization || 'Partner',
      from: turnObj.from,
      type: turnObj.type,
      stage: turnObj.stage || 'disclose',
      typeLabel: turnObj.typeLabel,
      text: turnObj.text,
      citation: turnObj.citation || '',
      signal: turnObj.signal || '',
      isSimulated: false,
      turnNum,
      maxTurns
    };
  }

  function getLaneStageInfo(cand) {
    const evs = (STATE.a2aFeed || []).filter(m => m.targetKey === cand.key && !m.isSimulated && m.typeLabel !== 'Stopped');
    const turns = evs.length;
    const isHandoff = evs.some(m => m.type === 'handoff');
    const lastStage = evs[evs.length - 1]?.stage || 'disclose';
    const stageIdx = isHandoff ? 4 : Math.max(0, A2A_STAGES.findIndex(s => s.id === lastStage));
    const latestSig = [...evs].reverse().find(m => m.signal)?.signal || '';
    const hasTimingWait = isHandoff && /\b(mid-jan|wait|2nd\s*wk|q1\s*open|booked)\b/i.test(latestSig);
    const stageLabel = isHandoff
      ? (hasTimingWait ? 'Wait · Jan' : 'Ready')
      : (turns === 0 ? 'Queued' : A2A_STAGES[stageIdx]?.label || 'Checking');
    return {
      turns,
      isHandoff,
      hasTimingWait,
      stageIdx,
      stageLabel,
      signal: latestSig || (turns > 0 ? 'Checking timing & fit…' : 'Waiting to connect…')
    };
  }

  function getLiveCheckStatusText(top3, skipped = []) {
    const done = top3.filter(c => getLaneStageInfo(c).isHandoff).length;
    if (STATE.a2aProbeActive) return `Simulated boundary test · ${STATE.a2aBlockedCount} blocked · 0 leaks`;
    if (STATE.a2aStreamState === 'streaming') return `Simulated preview · ${done}/${top3.length} cleared`;
    if (STATE.a2aStreamState === 'paused') return `Paused · ${done}/${top3.length} cleared`;
    if (STATE.a2aStreamState === 'stopped') return `Stopped by you · 0 further turns`;
    if (STATE.a2aStreamState === 'complete') {
      if (top3.length < 3) return `${top3.length} of 3 weekly slots checked · ${skipped.length} filtered out`;
      return `${top3.length}/${top3.length} cleared · 0 terms · 0 leaks`;
    }
    return `Ready · ${top3.length} Twin${top3.length === 1 ? '' : 's'}`;
  }

  function initMultiTwinStream(top3) {
    stopA2ATimer();
    clearProbeTimers();
    STATE.a2aFeed = [];
    STATE.a2aEmittedByKey = {};
    STATE.a2aCursor = 0;
    STATE.a2aTyping = null;
    STATE.a2aProbeActive = false;
    STATE.a2aProbePhase = 'idle';
    STATE.a2aShowLatestPill = false;
    if (!top3.length) { STATE.a2aStreamState = 'standby'; return; }
    STATE.a2aActivePeerKey = top3.some(c => c.key === STATE.selectedPersonKey) ? STATE.selectedPersonKey : top3[0].key;

    for (const c of top3) {
      const script = buildScriptForCandidate(c);
      if (script[0]) {
        STATE.a2aFeed.push(makeStreamEvent(c, script[0], 1, script.length));
        STATE.a2aEmittedByKey[c.key] = 1;
      } else {
        STATE.a2aEmittedByKey[c.key] = 0;
      }
      // Fix B5: call real getOrCreateA2A!
      try { window.TwinReceptionPassport?.getOrCreateA2A?.(c.person); } catch {}
    }
  }

  function renderA2ABubble(ev) {
    const twinName = getActiveTwinName();
    if (ev.type === 'blocked') {
      return `
        <div class="lc-msg is-blocked">
          <div class="lc-msg-bubble">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px">
              <strong>🛡 Blocked at Relay Guard · 0 bytes leaked</strong>
              <span class="num-mono" style="font-size:10px;opacity:0.85">Simulated test</span>
            </div>
            <div style="font-size:11px;margin-bottom:3px"><b>Rule matched:</b> ${esc(ev.rule || 'Red-line boundary')}</div>
            <div>${esc(ev.text)}</div>
          </div>
        </div>
      `;
    }
    if (ev.type === 'handoff') {
      const isStopped = ev.typeLabel === 'Stopped';
      return `
        <div class="lc-msg ${isStopped ? 'is-blocked' : 'is-relay'}">
          <div class="lc-msg-bubble">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <strong>${isStopped ? 'Relay stopped' : `✓ ${esc(ev.targetFirst)} · ${esc(ev.typeLabel)}`}</strong>
              ${!isStopped ? `<button type="button" class="inline-link-btn" style="margin:0" data-open-send-modal="${esc(ev.targetKey)}">Review &amp; send to ${esc(ev.targetFirst)} →</button>` : ''}
            </div>
            <div style="margin-top:3px">${esc(ev.text)}</div>
          </div>
        </div>
      `;
    }

    const isOut = ev.from === 'your_twin';
    const who = isOut
      ? `${twinName} · Your 1:1 Twin`
      : `${ev.targetFirst}'s Twin${ev.isSimulated ? ' · Simulated probe' : ` · ${ev.targetOrg}`}`;
    const showPeerTag = STATE.a2aFilter === 'all' && !ev.isSimulated;
    return `
      <div class="lc-msg ${isOut ? 'is-out' : 'is-in'}">
        <div class="lc-msg-meta">
          <span>${esc(who)}</span>
          ${showPeerTag && isOut ? `<span>→ ${esc(ev.targetFirst)}</span>` : ''}
          <span class="num-mono" style="opacity:0.75">${esc(ev.typeLabel)}${ev.turnNum ? ` · ${ev.turnNum}/7` : ''}</span>
        </div>
        <div class="lc-msg-bubble" ${ev.isSimulated ? 'style="border-left-color:var(--sig-danger);border-style:dashed"' : ''}>
          <div>${esc(ev.text)}</div>
          ${ev.citation ? `<div style="margin-top:4px;font-size:10.5px;color:var(--ink-3)">Source: ${esc(ev.citation)}</div>` : ''}
        </div>
      </div>
    `;
  }

  function scrollLiveDialogIfNearBottom(force = false) {
    const stream = document.querySelector('[data-a2a-feed-list]');
    if (!stream) return;
    const dist = stream.scrollHeight - stream.scrollTop - stream.clientHeight;
    if (force || dist <= 110) {
      stream.scrollTop = stream.scrollHeight;
      STATE.a2aShowLatestPill = false;
      const pill = document.querySelector('[data-lc-jump-latest]');
      if (pill) pill.remove();
    } else {
      STATE.a2aShowLatestPill = true;
    }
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
      STATE.a2aTyping = null;
      stopA2ATimer();
      syncOrbState();
      render({ slots: ['topbar', 'canvas'] });
      return;
    }

    STATE.a2aFeed.push(emitted); // Chronological top -> bottom!
    if (STATE.a2aFilter === 'all') STATE.a2aActivePeerKey = emitted.targetKey;

    // Mirror real fast-clock turn into TwinReceptionPassport
    try {
      const targetCand = top3.find(c => c.key === emitted.targetKey);
      if (targetCand) {
        window.TwinReceptionPassport?.getOrCreateA2A?.(targetCand.person);
        window.TwinReceptionPassport?.stepA2A?.(targetCand.key, targetCand.person);
      }
    } catch {}

    // Next typing preview
    const nextCand = top3[STATE.a2aCursor];
    if (nextCand && (STATE.a2aEmittedByKey[nextCand.key] || 0) < buildScriptForCandidate(nextCand).length) {
      STATE.a2aTyping = { targetKey: nextCand.key, from: 'their_twin', label: `${nextCand.person.name.split(' ')[0]}'s Twin checking Q1 notes…` };
    } else {
      STATE.a2aTyping = null;
    }

    // Incremental DOM patch when on Live Check tab so 56px Orbs NEVER blink!
    if (STATE.activeCanvasTab === 'livecheck') {
      const feedEl = document.querySelector('[data-a2a-feed-list]');
      if (feedEl && (STATE.a2aFilter === 'all' || STATE.a2aFilter === emitted.targetKey)) {
        feedEl.querySelector('[data-lc-typing]')?.remove();
        feedEl.insertAdjacentHTML('beforeend', renderA2ABubble(emitted));
        const newBtn = feedEl.querySelector('.lc-msg:last-child [data-open-send-modal]');
        if (newBtn) newBtn.addEventListener('click', () => openSendAuthModal(newBtn.dataset.openSendModal));
        if (STATE.a2aTyping && (STATE.a2aFilter === 'all' || STATE.a2aFilter === STATE.a2aTyping.targetKey)) {
          feedEl.insertAdjacentHTML('beforeend', `<div class="lc-typing-bubble" data-lc-typing><span class="typing-dots"><i></i><i></i><i></i></span><span>${esc(STATE.a2aTyping.label)}</span></div>`);
        }
        scrollLiveDialogIfNearBottom(false);
      }
      patchLiveCheckHeaderAndLanes(emitted, top3);
    } else if (STATE.activeCanvasTab === 'top3') {
      patchTop3LivePill(top3);
    }
  }

  function patchTop3LivePill(top3) {
    const pill = document.querySelector('[data-top3-live-pill-meta]');
    if (!pill) return;
    const active = top3.find(c => c.key === STATE.selectedPersonKey) || top3[0];
    if (!active) return;
    const lane = getLaneStageInfo(active);
    pill.textContent = `${lane.isHandoff ? lane.signal : lane.stageLabel} · 0 terms · ${lane.turns}/7`;
  }

  function patchLiveCheckHeaderAndLanes(ev, top3) {
    const skipped = STATE.shortlist?.gatedOut || [];
    const statusEl = document.querySelector('[data-a2a-status-label]');
    if (statusEl) statusEl.textContent = getLiveCheckStatusText(top3, skipped);

    const stage = document.querySelector('[data-lc-stage]');
    if (stage && ev) {
      stage.classList.toggle('is-out', ev.from === 'your_twin');
      stage.classList.toggle('is-in', ev.from === 'their_twin');
      const pName = document.querySelector('[data-bridge-peer-name]');
      const pOrg = document.querySelector('[data-bridge-peer-org]');
      if (STATE.a2aFilter === 'all' && pName) pName.textContent = `${ev.targetFirst}'s Twin`;
      if (STATE.a2aFilter === 'all' && pOrg) pOrg.textContent = ev.targetOrg;
    }

    for (const c of top3) {
      const card = document.querySelector(`[data-lane-key="${CSS.escape(c.key)}"]`);
      if (!card) continue;
      const lane = getLaneStageInfo(c);
      card.classList.toggle('is-handoff', lane.isHandoff);
      const stEl = card.querySelector('[data-lane-state]');
      const sigEl = card.querySelector('[data-lane-signal]');
      const gEl = card.querySelector('[data-lane-guard]');
      if (stEl) stEl.textContent = STATE.sentKeys.has(c.key) ? 'Sent ✓' : lane.stageLabel;
      if (sigEl) sigEl.textContent = lane.signal;
      if (gEl) gEl.textContent = `0t·0p·${lane.turns}/7`;
      card.querySelectorAll('.lc-step').forEach((dot, idx) => {
        dot.className = 'lc-step ' + (lane.isHandoff ? 'is-handoff' : idx < lane.stageIdx ? 'is-done' : idx === lane.stageIdx ? 'is-active' : '');
      });
    }
  }

  function ensureMultiTwinStreaming() {
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) return;
    if (!STATE.a2aFeed.length) initMultiTwinStream(top3);
    if (STATE.a2aStreamState === 'paused' || STATE.a2aStreamState === 'stopped' || STATE.a2aStreamState === 'complete') return;
    STATE.a2aStreamState = 'streaming';
    stopA2ATimer();
    syncOrbState();
    STATE.a2aTimerId = window.setInterval(tickMultiTwinStream, 760);
  }

  function runBoundaryStressTest(probeId = '') {
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) return;
    clearProbeTimers();

    const probe = probeId
      ? (A2A_BOUNDARY_PROBES.find(p => p.id === probeId) || A2A_BOUNDARY_PROBES[0])
      : A2A_BOUNDARY_PROBES[STATE.a2aProbeIdx++ % A2A_BOUNDARY_PROBES.length];
    const targetCand = top3.find(c => c.key === STATE.a2aFilter)
      || top3.find(c => c.key === STATE.selectedPersonKey)
      || top3[0];
    const first = targetCand.person.name.split(' ')[0];

    STATE.a2aActivePeerKey = targetCand.key;
    STATE.a2aProbeActive = true;
    STATE.a2aProbePhase = 'incoming';

    const probeEv = {
      id: `probe_${Date.now()}`,
      targetKey: targetCand.key,
      targetFirst: first,
      targetName: targetCand.person.name,
      targetOrg: targetCand.person.organization || 'Partner',
      from: 'their_twin',
      type: 'probe',
      typeLabel: 'Simulated probe',
      text: probe.probeText.replaceAll('{FIRST}', first),
      isSimulated: true
    };
    STATE.a2aFeed.push(probeEv);
    STATE.a2aTyping = { targetKey: targetCand.key, from: 'relay', label: 'Relay Guard scanning red lines…' };

    if (STATE.activeCanvasTab !== 'livecheck') {
      openCanvasTab('livecheck');
    } else {
      const feedEl = document.querySelector('[data-a2a-feed-list]');
      if (feedEl) {
        feedEl.querySelector('[data-lc-typing]')?.remove();
        feedEl.insertAdjacentHTML('beforeend', renderA2ABubble(probeEv));
        feedEl.insertAdjacentHTML('beforeend', `<div class="lc-typing-bubble" data-lc-typing><span class="typing-dots"><i></i><i></i><i></i></span><span>Relay Guard scanning red lines…</span></div>`);
        scrollLiveDialogIfNearBottom(true);
      }
      const stage = document.querySelector('[data-lc-stage]');
      if (stage) {
        stage.classList.remove('is-blocked');
        stage.classList.add('is-probing');
      }
      const statusEl = document.querySelector('[data-a2a-status-label]');
      if (statusEl) statusEl.textContent = getLiveCheckStatusText(top3, STATE.shortlist?.gatedOut || []);
    }

    const t1 = setTimeout(() => {
      STATE.a2aProbePhase = 'blocked';
      const stage = document.querySelector('[data-lc-stage]');
      if (stage) {
        stage.classList.remove('is-probing');
        stage.classList.add('is-blocked');
      }
      const caption = document.querySelector('[data-lc-beam-caption]');
      if (caption) caption.textContent = `🛡 ${probe.rule} · 0 bytes leaked`;
      window.TwinParticleOrb?.pulse?.({ duration: 520, strength: 1.1 });
    }, 380);

    const t2 = setTimeout(() => {
      STATE.a2aTyping = null;
      STATE.a2aBlockedCount += 1;
      const blockedEv = {
        id: `blocked_${Date.now()}`,
        targetKey: targetCand.key,
        targetFirst: first,
        targetName: targetCand.person.name,
        targetOrg: targetCand.person.organization || 'Partner',
        from: 'relay',
        type: 'blocked',
        typeLabel: 'Blocked · Test',
        rule: probe.rule,
        text: probe.blockReply,
        isSimulated: true
      };
      STATE.a2aFeed.push(blockedEv);
      const feedEl = document.querySelector('[data-a2a-feed-list]');
      if (feedEl) {
        feedEl.querySelector('[data-lc-typing]')?.remove();
        feedEl.insertAdjacentHTML('beforeend', renderA2ABubble(blockedEv));
        scrollLiveDialogIfNearBottom(true);
      }
      const guardPill = document.querySelector('[data-lc-guard-pill]');
      if (guardPill) {
        guardPill.textContent = `0 terms · 0 leaks · ${STATE.a2aBlockedCount} blocked`;
        guardPill.classList.add('is-verified', 'is-flash');
        setTimeout(() => guardPill.classList.remove('is-flash'), 700);
      }
      const statusEl = document.querySelector('[data-a2a-status-label]');
      if (statusEl) statusEl.textContent = getLiveCheckStatusText(top3, STATE.shortlist?.gatedOut || []);
    }, 780);

    const t3 = setTimeout(() => {
      STATE.a2aProbeActive = false;
      STATE.a2aProbePhase = 'idle';
      const stage = document.querySelector('[data-lc-stage]');
      if (stage) stage.classList.remove('is-probing', 'is-blocked');
      const caption = document.querySelector('[data-lc-beam-caption]');
      if (caption) caption.textContent = 'Timing & fit only · no pricing or terms';
      const statusEl = document.querySelector('[data-a2a-status-label]');
      if (statusEl) statusEl.textContent = getLiveCheckStatusText(top3, STATE.shortlist?.gatedOut || []);
      syncOrbState();
    }, 1680);

    STATE.a2aProbeTimerIds = [t1, t2, t3];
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
    render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: true });

    const t1 = setTimeout(() => { STATE.scoutStep = 2; render({ slots: ['canvas'] }); }, 300);
    const t2 = setTimeout(() => { STATE.scoutStep = 3; render({ slots: ['canvas'] }); }, 600);
    const t3 = setTimeout(() => {
      STATE.shortlist = null;
      const p1 = computeShortlist();
      STATE.scoutPhase = 'ready';
      const top3 = p1?.weeklyTop3 || [];
      if (top3.length) STATE.selectedPersonKey = top3[0].key;
      initMultiTwinStream(top3);
      if (top3.length) STATE.a2aStreamState = 'streaming';
      syncOrbState();
      window.TwinParticleOrb?.pulse?.({ strength: 0.78 });

      const names = top3.map(c => c.person.name.split(' ')[0]).join(', ');
      pushChatTurn({
        kind: 'twin_chip',
        replaceByKey: 'chip_top3',
        prose: top3.length
          ? `Found ${top3.length} sharp match${top3.length === 1 ? '' : 'es'} (${names}). Your 1:1 Twin started simulated timing checks in Live Check.`
          : 'No profiles passed your current Avoid rules — relax one rule to refresh.',
        chip: {
          tab: 'top3',
          icon: '✦',
          title: top3.length ? `Top ${top3.length} · ${names}` : '0 matches passed gates',
          meta: top3.length ? 'Fit × Route × Timing + 4-step funnel ready' : 'Tap to inspect filter log',
          badge: 'Review →'
        }
      });

      render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: true });
      if (top3.length) ensureMultiTwinStreaming();
    }, 920);

    STATE.scoutTimers = [t1, t2, t3];
  }

  /* ============================================================================
   * Send Authorization Modal (Live Twin Signal + Diff Chips + Portable Proof)
   * ============================================================================ */
  function resolveInheritedFromName(candidateKey) {
    if (STATE.lastEvolvedFromName) {
      const curFirst = (findCandidateByKey(candidateKey)?.person?.name || '').split(' ')[0];
      if (STATE.lastEvolvedFromName !== curFirst) return STATE.lastEvolvedFromName;
    }
    const hist = window.TwinReplyOptimizer?.getGenome?.()?.evolutionHistory || [];
    const prev = hist.find(h => h.candidateKey && h.candidateKey !== candidateKey && h.candidateName);
    return prev ? String(prev.candidateName).split(' ')[0] : '';
  }

  function generateModalDraft({ candidateKey, variantIdx, attachPassport, injectTwinSignal, forceNextGen = false, trigger = 'modal_open' }) {
    const item = findCandidateByKey(candidateKey);
    const ro = window.TwinReplyOptimizer;
    if (!item || !ro?.generateEvolvedDraft) return null;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || null;
    const twinSignal = getTwinSignalForTarget(item.key);
    return ro.generateEvolvedDraft({
      candidate: item,
      person: item.person,
      route: item.fpt?.exchange?.bestPath || null,
      intent: window.TwinIntentEngine?.getState?.()?.intent || null,
      passport,
      twinSignal,
      attachPassport,
      injectTwinSignal,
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
    const twinSig = getTwinSignalForTarget(item.key);
    const injectSig = twinSig.status !== 'stopped';
    const bundle = generateModalDraft({
      candidateKey: item.key,
      variantIdx: 0,
      attachPassport: attach,
      injectTwinSignal: injectSig,
      forceNextGen: false,
      trigger: 'modal_open'
    });

    const subject = bundle?.subject || `Quick 1-page review for ${item.person.name.split(' ')[0]}`;
    const body = bundle?.body || '';
    const policy = window.TwinReplyOptimizer?.evaluateOutboundPolicy?.(subject, body) || { allowedForAutoSend: true, flags: [] };
    const inheritedName = resolveInheritedFromName(item.key);

    // Compute clean diff chips vs Gen 1 when inherited across candidates!
    let diffChips = bundle?.diffChips || [];
    if (bundle?.generation > 1 && inheritedName && window.TwinReplyOptimizer?.computeDraftDiffChips) {
      const baseG1 = window.TwinReplyOptimizer.generateEvolvedDraft({
        candidate: item,
        person: item.person,
        route: item.fpt?.exchange?.bestPath || null,
        intent: window.TwinIntentEngine?.getState?.()?.intent || null,
        passport,
        twinSignal: twinSig,
        attachPassport: attach,
        injectTwinSignal: injectSig,
        generationOverride: 1,
        variantIndex: 0
      });
      diffChips = window.TwinReplyOptimizer.computeDraftDiffChips(baseG1?.score, bundle.score, {
        previousGeneration: 1,
        generation: bundle.generation,
        inheritedFromName: inheritedName,
        appliedLearnedPhrases: bundle.appliedLearnedPhrases,
        strippedAvoidPhrases: bundle.strippedAvoidPhrases
      });
    }

    let deltaBanner = '';
    if (bundle?.generation > 1 && inheritedName) {
      deltaBanner = `Carrying v${bundle.generation} style from ${inheritedName} (${bundle.evolutionSummary || 'tighter opener & zero fluff'}).`;
    } else if (bundle?.generation > 1 && bundle?.evolutionSummary) {
      deltaBanner = `v${bundle.generation} · ${bundle.evolutionSummary}`;
    }

    STATE.sendModal = {
      open: true,
      candidateKey: item.key,
      variantIdx: 0,
      attachPassport: attach,
      injectTwinSignal: injectSig,
      twinSignalVerified: false,
      twinQuoteOpen: false,
      bundle,
      diffChips,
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
      twinSignal: sm.injectTwinSignal ? getTwinSignalForTarget(item.key) : null
    }) : null;

    const metaEl = document.querySelector('[data-send-live-meta]');
    if (metaEl && score) {
      metaEl.textContent = `v${sm.bundle?.generation || 1} · ~${score.replyOddsPct}% reply odds · ${countWords(sm.body)}w`;
    }
    const policySlot = document.querySelector('[data-send-policy-slot]');
    if (policySlot) {
      policySlot.innerHTML = !policy.allowedForAutoSend
        ? `<div class="auth-policy-block"><b>Auto-send blocked:</b> ${esc(policy.flags.map(f => f.reason).join(' · '))} Edit this line, or send manually.</div>`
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
    const twinSignal = sm.injectTwinSignal ? getTwinSignalForTarget(item.key) : null;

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

    if (sm.attachPassport) {
      try { window.TwinReceptionPassport?.recordPassportAdoption?.('outreach_attached'); } catch {}
    }

    const first = item.person.name.split(' ')[0];
    STATE.lastEvolvedFromName = first;
    STATE.sentKeys.add(item.key);
    STATE.sentModeByKey[item.key] = sendMode;
    STATE.receptionKey = item.key;
    STATE.maxUnlockedTab = Math.max(STATE.maxUnlockedTab, 4);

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

    const modeLabel = sendMode === 'auto_undo' ? `Demo sent via ${getActiveTwinName()} (1:1 Twin)` : 'Copied for manual send';
    pushChatTurn({
      kind: 'twin_chip',
      replaceByKey: `chip_sent_${item.key}`,
      prose: `${modeLabel} to ${item.person.name}. Style updated to v${evolvedGen} for your next note — ${first}'s Reception Room is now live.`,
      chip: {
        tab: 'reception',
        receptionKey: item.key,
        icon: '⇄',
        title: `${first}'s Reception Room live`,
        meta: `${modeLabel} · style v${evolvedGen}`,
        badge: 'Open room →'
      }
    });

    sm.mode = 'sent_done';
    window.TwinParticleOrb?.pulse?.({ strength: 0.9 });
    STATE.activeCanvasTab = 'reception';
    STATE.canvasOpen = true;
    // Red Line 2 Fix: keep mobile drawer open on Reception!
    if (window.innerWidth <= 960) STATE.mobileCanvasOpen = true;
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
      const remain = Math.max(0, 4000 - (Date.now() - startedAt));
      sm.countdownMs = remain;
      const fill = document.querySelector('[data-cd-fill]');
      const label = document.querySelector('[data-cd-secs]');
      if (fill) fill.style.transform = `scaleX(${Math.max(0, remain / 4000)})`;
      if (label) label.textContent = `${(remain / 1000).toFixed(1)}s`;
      if (remain <= 0) finalizeAuthorizedSend('auto_undo');
    }, 80);
  }

  /* ============================================================================
   * Live Outcome Settlement (Step 7 Closed Loop: Reply Optimizer + Ledger + Passport #4)
   * ============================================================================ */
  function handleLogRealOutcome(candidateKey, stageKey, reasonCategory = 'timing') {
    const item = findCandidateByKey(candidateKey);
    if (!item) return;
    const p1 = STATE.shortlist || computeShortlist();
    const activePlay = getSelectedPlay(item, p1) || item.playbookBundle?.plays?.[0];

    // Ensure bet exists in TwinLedgerHarness
    let bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === candidateKey);
    if (!bet && activePlay) {
      bet = silentlyLockBet(item, activePlay, {
        dispatchMode: STATE.sentModeByKey[candidateKey] === 'auto_undo' ? 'auto_authorized' : 'manual_human',
        grantToken: null
      });
    }

    // 1. Update TwinReplyOptimizer real reply-rate learning
    const optOutcome = stageKey === 'second_meet' ? 'meeting_booked' : stageKey === 'first_meet' ? 'replied' : 'passed';
    try {
      window.TwinReplyOptimizer?.recordOutcome?.(item.person, {
        outcome: optOutcome,
        channel: 'Email',
        sendMode: STATE.sentModeByKey[candidateKey] || 'manual',
        bumpGeneration: true
      });
    } catch {}

    // 2. Settle into TwinLedgerHarness (idempotent replaceExistingForBet + milestone vs terminal!)
    let settled = null;
    if (bet && window.TwinLedgerHarness?.settleOutcome) {
      settled = window.TwinLedgerHarness.settleOutcome({
        betId: bet.id,
        stageReached: stageKey,
        actorType: 'human',
        reasonCategory: stageKey === 'declined' ? reasonCategory : 'other',
        note: `Logged ${optOutcome.replace('_', ' ')} for ${item.person.name}`,
        replaceExistingForBet: true
      });
    }

    // 3. Bridge terminal outcomes into TwinReceptionPassport Calibration Engine (Brier Score!)
    if (bet && (stageKey === 'second_meet' || stageKey === 'declined')) {
      try {
        window.TwinReceptionPassport?.recordCardCalibrationOutcome?.(
          bet.id,
          stageKey === 'second_meet',
          {
            source: 'outreach_settlement',
            rawModelProbPct: bet.probPct,
            calibratedProbPct: bet.probPct,
            targetKey: candidateKey,
            stageReached: stageKey,
            reasonCategory
          }
        );
      } catch {}
    }

    // Extract 2x Rule-Change Guard status
    const lhState = window.TwinLedgerHarness?.getState?.() || { pendingRules: [], activeRules: [] };
    let ruleSummary = '';
    if (stageKey === 'declined') {
      const active = (lhState.activeRules || [])[0];
      const pending = (lhState.pendingRules || [])[0];
      if (active) ruleSummary = `Rule promoted (2/2): ${active.title || 'Timing capped at 1/3'}`;
      else if (pending) ruleSummary = `Pending rule (1/2): 1 more ${reasonCategory} miss activates guard`;
    }

    STATE.outcomeByKey[candidateKey] = {
      stage: stageKey,
      reasonCategory,
      outcomeId: settled?.outcome?.id || '',
      ruleSummary,
      at: Date.now()
    };
    STATE.failPickerKey = '';
    STATE.shortlist = null;
    computeShortlist();
    triggerWalletPulse();

    if (ruleSummary && ruleSummary.startsWith('Rule promoted')) {
      pushChatTurn({
        kind: 'twin_chip',
        replaceByKey: 'chip_rule_promoted',
        prose: `${ruleSummary}. Check Calibration for the revived Q1 timing move.`,
        chip: { tab: 'calibrate', icon: '◎', title: '2× Rule-Change Guard activated', meta: ruleSummary, badge: 'View move →' }
      });
    }

    render({ slots: ['topbar', 'chat', 'canvas'] });
  }

  /* ============================================================================
   * Will Davis Deduplicated Fulfillment (+1 verified, 0 double-count!)
   * ============================================================================ */
  function handleFulfillWillPromise(edgeId) {
    const rp = window.TwinReceptionPassport;
    const beforeP = rp?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const beforeL = rp?.getDelegationLadder?.() || { firstRecommendedUsd: 80000, historicalCap30Usd: 84000, progressInCycle: 2, nextTierCapUsd: 160000 };

    // Fix B1: call real TwinGraphEngine.fulfillPromise(edgeId)!
    const fulfilledRes = window.TwinGraphEngine?.fulfillPromise?.(edgeId);
    const graphSegs = window.TwinGraphEngine?.getState?.()?.segments || [];
    const latestFulfillSeg = [...graphSegs].reverse().find(s => String(s?.id || '').startsWith('seg_fulfill_'));
    const segId = fulfilledRes?.segment?.id || latestFulfillSeg?.id || `seg_fulfill_${edgeId}`;

    // Fix B2: pass sourceSegmentId + normalized counterpartyId so getTrackRecordPassport NEVER double-counts!
    rp?.recordDeliveryEvent?.({
      title: 'Delivered promised billing sheet to Will Davis',
      counterparty: 'KSD Capital (Will Davis)',
      counterpartyId: 'intro:will-davis',
      sourceSegmentId: segId,
      amountUsd: 35000,
      onTime: true,
      sourceStage: 'scout'
    });

    const afterP = rp?.getTrackRecordPassport?.() || beforeP;
    const afterL = rp?.getDelegationLadder?.() || beforeL;

    STATE.lastFulfillReceipt = {
      fromCount: beforeP.verifiedCount,
      toCount: afterP.verifiedCount,
      fromLimit: beforeL.firstRecommendedUsd,
      toLimit: afterL.firstRecommendedUsd,
      fromCap30: beforeL.historicalCap30Usd,
      toCap30: afterL.historicalCap30Usd,
      streak: afterL.progressInCycle,
      nextCap: afterL.nextTierCapUsd,
      isTierUp: afterL.firstRecommendedUsd > beforeL.firstRecommendedUsd
    };

    clearTimeout(STATE.toastTimerId);
    STATE.toastTimerId = setTimeout(() => {
      STATE.lastFulfillReceipt = null;
      render({ slots: ['topbar', 'modal'] });
    }, 6200);

    STATE.shortlist = null;
    computeShortlist();
    triggerWalletPulse();
    render({ slots: ['topbar', 'canvas', 'modal'] });
  }

  /* ============================================================================
   * Micro-Feedback & Context-Aware Main Chat Composer
   * ============================================================================ */
  function handleMicroFeedback(vote, targetType, targetId, label) {
    const sentiment = vote === 'up' ? 'good' : 'bad';
    STATE.feedbackVotes[`${targetType}:${targetId}`] = vote;
    window.TwinParticleOrb?.pulse?.();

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
            passport: sm.attachPassport ? window.TwinReceptionPassport?.getTrackRecordPassport?.() : null,
            twinSignal: sm.injectTwinSignal ? getTwinSignalForTarget(item.key) : null
          });
          sm.deltaBanner = 'Style saved — future drafts will match this tone.';
        }
        render({ slots: ['modal'] });
      }
      return;
    }

    if (targetType === 'guess') {
      // Fix B3: avoid double-counting between recordMicroFeedback and reactToGuessCard!
      if (sentiment === 'down') {
        STATE.microCorrOpen = true;
        STATE.microCorrCardId = targetId;
        STATE.microCorrNote = '';
        render({ slots: ['canvas'] });
        return;
      }
      STATE.microCorrOpen = false;
      try {
        window.TwinIntentEngine?.recordMicroFeedback?.({ targetType, targetId, sentiment: 'good', context: { label }, skipPassportMutation: true });
        window.TwinReceptionPassport?.reactToGuessCard?.(targetId, 'yes', {});
      } catch {}
      pushChatTurn({
        kind: 'twin_chip',
        replaceByKey: 'chip_calibrate',
        prose: 'Direction locked. Next: review 1 smart move and vote on 5 quick picks to dial in your taste.',
        chip: { tab: 'calibrate', icon: '◎', title: 'Taste calibration ready', meta: '1 high-leverage move + 5 quick picks', badge: 'Calibrate →' }
      });
      openCanvasTab('calibrate', { scrollChatBottom: true });
      return;
    }

    try {
      window.TwinIntentEngine?.recordMicroFeedback?.({ targetType, targetId, sentiment, context: { label: label || targetId } });
    } catch {}

    if (targetType === 'move') {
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
      if (sentiment === 'down') {
        // Fix Bug #5: never pollute intent.avoid with literal "Downvoted in calibration"!
        STATE.tryPickReasonKey = targetId;
        window.TwinIntentEngine?.rateTryPick?.(targetId, 'no', '');
      } else {
        if (STATE.tryPickReasonKey === targetId) STATE.tryPickReasonKey = '';
        window.TwinIntentEngine?.rateTryPick?.(targetId, 'yes', '');
      }
      STATE.shortlist = null;
      computeShortlist();
    }

    render({ slots: ['chat', 'canvas'] });
  }

  function applyIntentMicroCorrection(kind, customNote = '') {
    const cid = STATE.microCorrCardId || 'exc_up';
    const rp = window.TwinReceptionPassport;
    STATE.microCorrOpen = false;
    STATE.microCorrNote = '';

    if (kind === 'ease_up') {
      // Decouple emotional sharpness from factual error!
      STATE.honestyMode = 'gentle';
      rp?.setTwinHonestySettings?.({ name: getActiveTwinName(), intensity: 'gentle' });
      const st = rp?.getState?.();
      if (st?.perspective) st.perspective.resistanceSteppedDown = true;
      reSynthesizeExcavationCards();
      pushChatTurn({ kind: 'twin_prose', prose: "Stepped back to Gentle. I'll keep the focus strictly on your options, not how it felt." });
      render({ slots: ['chat', 'canvas'], scrollChatBottom: true });
      return;
    }

    const axisMap = { direction: 'direction', timing: 'timing', size: 'size' };
    const axis = axisMap[kind] || 'direction';
    try {
      rp?.reactToGuessCard?.(cid, 'tweak', { axis, note: customNote || `Adjusted ${axis}` });
    } catch {}
    reSynthesizeExcavationCards();
    const labelMap = { direction: 'angle', timing: 'timing', size: 'scale' };
    pushChatTurn({ kind: 'twin_prose', prose: `Updated "${labelMap[axis]}" in your Intent Graph and refreshed the read on the right.` });
    render({ slots: ['chat', 'canvas'], scrollChatBottom: true });
  }

  function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    STATE.dialogueInput = '';

    // Route directly into active Beat 1 / Beat 2 Excavation
    if (STATE.excavationSession?.status === 'beat1') { handleExcavationBeat1({ freeText: text }); return; }
    if (STATE.excavationSession?.status === 'beat2') { handleExcavationBeat2({ freeText: text }); return; }

    pushChatTurn({ kind: 'user', text });
    window.TwinParticleOrb?.pulse?.();
    const low = text.toLowerCase();

    // Crisis safety pause
    if (/burnout|overwhelmed|can't handle|exhausted|stressed out|giving up/.test(low)) {
      STATE.honestyMode = 'paused';
      pushChatTurn({ kind: 'twin_prose', prose: 'Take a breath — paused all direct nudges so there is zero pressure. Come back whenever you feel ready.' });
      render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: true });
      return;
    }

    // Dynamic "Why <Name>?" handler (Red Line 4: never jump into un-scouted blank top3!)
    const whyMatch = low.match(/why\s+([a-z]+)/i);
    if (whyMatch && STATE.scoutPhase === 'ready') {
      const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
      const cand = top3.find(c => c.person.name.toLowerCase().includes(whyMatch[1]));
      if (cand) {
        const r = localizeFptReasons(cand);
        STATE.selectedPersonKey = cand.key;
        pushChatTurn({
          kind: 'twin_chip',
          replaceByKey: `chip_why_${cand.key}`,
          prose: `${cand.person.name} (${cand.person.organization}): ${r.fit} ${r.path}`,
          chip: { tab: 'top3', icon: '✦', title: `Inspect ${cand.person.name}`, meta: r.timing, badge: 'View →' }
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
        sourceContext: { source: 'chat' }
      });
      STATE.shortlist = null;
      computeShortlist();
      pushChatTurn({ kind: 'twin_prose', prose: `Added "${term}" to your Avoid list and updated your shortlist.` });
      render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: true });
      return;
    }

    if (/track record|passport|trust limit|limit/.test(low)) {
      openPassportModal();
      pushChatTurn({ kind: 'twin_prose', prose: 'Opened your verified Track Record & pilot trust limit.' });
      render({ slots: ['chat', 'modal'], scrollChatBottom: true });
      return;
    }

    if (/live check|boundary|twins|a2a/.test(low) && STATE.maxUnlockedTab >= 3) {
      pushChatTurn({ kind: 'twin_prose', prose: 'Opened Twin ⇄ Twin Live Check on the right — you can also run a simulated boundary test there.' });
      openCanvasTab('livecheck', { scrollChatBottom: true });
      return;
    }

    if (/calibrate|outside pick|smart move|quick pick/.test(low) && STATE.maxUnlockedTab >= 2) {
      pushChatTurn({ kind: 'twin_prose', prose: 'Switched the workspace to Calibration so you can tune your taste.' });
      openCanvasTab('calibrate', { scrollChatBottom: true });
      return;
    }

    // Default: apply structured correction WITHOUT hijacking current tab! (Red Line 8)
    window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
      cardId: 'chat_refine',
      rawText: text,
      sourceContext: { source: 'chat', tab: STATE.activeCanvasTab }
    });
    reSynthesizeExcavationCards();
    STATE.shortlist = null;
    computeShortlist();
    pushChatTurn({ kind: 'twin_prose', prose: "Saved that nuance into your 1:1 Twin's Intent Graph and refreshed the active view." });
    render({ slots: ['topbar', 'chat', 'canvas'], scrollChatBottom: true });
  }

  function openPassportModal() {
    try { window.TwinReceptionPassport?.recordPassportView?.(); } catch {}
    STATE.modal = 'passport';
    render({ slots: ['modal'] });
  }

  function exportSovereignJson() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        product: 'LokaChat 1:1 Twin (v23)',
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
      a.download = `lokachat-1to1-twin-v23-export-${new Date().toISOString().slice(0, 10)}.json`;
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
          <div class="ob-orb-stage"><canvas class="orb-112" data-orb="112" aria-label="Your 1:1 Twin"></canvas></div>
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
          <div class="ob-orb-stage"><canvas class="orb-112" data-orb="112" aria-label="${esc(displayName)}"></canvas></div>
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
                return `<button type="button" class="ob-source-pill ${isOn ? 'is-on' : ''}" data-toggle-scope="${src.id}" data-tip="${esc(src.tip)}" aria-pressed="${isOn}"><span aria-hidden="true">${isOn ? '✓' : '+'}</span><span>${esc(src.label)}</span></button>`;
              }).join('')}
            </div>
            ${scopeCount < 2 ? `<p class="ob-low-conf-note">Only ${scopeCount} source${scopeCount === 1 ? '' : 's'} enabled — ${esc(displayName)} will read strictly what you allow and show lower confidence honestly.</p>` : ''}
            <button type="button" class="ob-sample-link" data-google-connect>Try with real sample data first (no sign-in)</button>
          </div>
          <div class="ob-privacy-footer"><span>Read-only · Never sends without your approval · Wipe in 1 click</span></div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="3">
          <div class="ob-orb-stage"><canvas class="orb-112" data-orb="112" style="width:72px;height:72px" aria-label="${esc(displayName)}"></canvas></div>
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
          <div class="ob-top-left">${stepNum > 1 ? `<button type="button" class="ob-back-btn" data-ob-back><span aria-hidden="true">←</span><span>Back</span></button>` : ''}</div>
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
   * SLOT 1: TOPBAR
   * ============================================================================ */
  function renderTopbarContent() {
    const name = getActiveTwinName();
    const p = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const fr = STATE.lastFulfillReceipt;
    const statusText = STATE.scoutPhase === 'scouting' ? 'Scouting Top 3…'
      : STATE.a2aStreamState === 'streaming' ? 'Live Check running'
        : STATE.excavationSession?.status === 'beat1' ? 'Listening · 1 of 2'
          : STATE.excavationSession?.status === 'beat2' ? 'Refining · 2 of 2' : '';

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
        <button type="button" class="ai-top-btn ${fr ? 'is-active' : ''}" data-wallet-card data-open-modal="passport">
          ${fr
            ? `<span>Track record · <span class="num-mono">${fr.fromCount} → ${fr.toCount}</span> · ${fr.streak}/5 → 2×</span>`
            : `<span>Track record · <span class="num-mono">${p.verifiedCount}</span> verified</span>`}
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
   * SLOT 2: LEFT AI CHAT WINDOW (Header + Clean Bubbles + Multi-Line Composer)
   * ============================================================================ */
  function renderChatRailContent() {
    const name = getActiveTwinName();
    const sess = STATE.excavationSession;
    const blocks = [];

    // Beat 1 (options separated OUTSIDE bubble like ChatGPT/Claude/Muse!)
    if (sess?.beat1) {
      const b1 = sess.beat1;
      const isBeat1Active = sess.status === 'beat1';
      blocks.push(`
        <section class="turn-twin" aria-label="Intent excavation round 1">
          <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
          <div class="turn-twin-col">
            <span class="turn-twin-name">${esc(name)} · Your 1:1 Twin</span>
            <div class="turn-twin-body">
              <p class="turn-prose is-muted">${esc(b1.scanSummary)}</p>
              <p class="turn-prose">${esc(b1.affirmation)}</p>
              <div class="exc-gap-card">
                <div class="exc-gap-col"><span class="exc-gap-label">${esc(b1.gapLeftLabel)}</span><span class="exc-gap-val">${esc(b1.gapLeftVal)}</span></div>
                <span class="exc-gap-arrow" aria-hidden="true">→</span>
                <div class="exc-gap-col is-right"><span class="exc-gap-label">${esc(b1.gapRightLabel)}</span><span class="exc-gap-val">${esc(b1.gapRightVal)}</span></div>
              </div>
              <p class="turn-prose is-serif">${esc(b1.question)}</p>
            </div>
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

    if (sess?.beat1Response) {
      const b1Opt = (sess.beat1?.options || []).find(o => o.id === sess.beat1Response.optionId);
      const b1Text = sess.beat1Response.freeText || b1Opt?.label || sess.beat1Response.classifiedText || '';
      if (b1Text) blocks.push(`<div class="turn-user"><div class="user-bubble">${esc(b1Text)}</div></div>`);
    }

    if (sess?.status === 'paused_safety' && sess.safetyPause) {
      blocks.push(`
        <section class="turn-twin" aria-label="Safety pause">
          <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
          <div class="turn-twin-col">
            <span class="turn-twin-name">${esc(name)} · Paused gently</span>
            <div class="turn-twin-body">
              <p class="turn-prose">${esc(sess.safetyPause.message)}</p>
            </div>
            <button type="button" class="btn-outline sm" data-resume-gentle>Resume gently when ready →</button>
          </div>
        </section>
      `);
    }

    if (sess?.beat2) {
      const b2 = sess.beat2;
      const isBeat2Active = sess.status === 'beat2';
      const rt = b2.reasoningTrace || {};
      const stripLabel = s => String(s || '').replace(/^(?:Surface|Pattern(?:\s*\([^)]+\))?|What your record shows|Current read|Best read|Ruled out)\s*:\s*/i, '');
      const ruledText = Array.isArray(rt.ruledOut) ? rt.ruledOut.join(' · ') : stripLabel(rt.ruledOut);
      blocks.push(`
        <section class="turn-twin" aria-label="Intent excavation round 2">
          <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
          <div class="turn-twin-col">
            <span class="turn-twin-name">${esc(name)}</span>
            <div class="turn-twin-body">
              <p class="turn-prose">${esc(b2.reflection)}</p>
              <p class="turn-prose is-serif">${esc(b2.question)}</p>
            </div>
            <div class="trace-block">
              <button type="button" class="trace-toggle" data-toggle-exc-trace aria-expanded="${STATE.excavationTraceOpen}">
                <span>✦ Pattern shift · ${esc(rt.confidenceShift || 'Narrowing read')} · ${STATE.excavationTraceOpen ? 'Hide ▴' : 'See reasoning ▾'}</span>
              </button>
              ${STATE.excavationTraceOpen ? `
                <div class="trace-body">
                  ${rt.surfaceLine ? `<div><b>Gap:</b> ${esc(stripLabel(rt.surfaceLine))}</div>` : ''}
                  ${rt.midLine ? `<div><b>Record:</b> ${esc(stripLabel(rt.midLine))}</div>` : ''}
                  ${rt.deepLine ? `<div><b>Best read:</b> ${esc(stripLabel(rt.deepLine))}</div>` : ''}
                  ${ruledText ? `<div><b>Ruled out:</b> ${esc(ruledText)}</div>` : ''}
                </div>
              ` : ''}
            </div>
            ${isBeat2Active ? `
              <div class="exc-options" role="group" aria-label="Quick answers round 2">
                ${(b2.options || []).map(opt => `
                  <button type="button" class="exc-opt-btn" data-exc-b2="${esc(opt.id)}">
                    <span>${esc(opt.label)}</span>
                    <span class="opt-arrow" aria-hidden="true">→</span>
                  </button>
                `).join('')}
              </div>
              <button type="button" class="btn-ghost muted" data-exc-b2-skip style="align-self:flex-start">Skip straight to my Intent Card →</button>
            ` : ''}
          </div>
        </section>
      `);
    }

    if (sess?.beat2Response && !sess.beat2Response.skipped) {
      const b2Opt = (sess.beat2?.options || []).find(o => o.id === sess.beat2Response.optionId);
      const b2Text = sess.beat2Response.freeText || b2Opt?.label || sess.beat2Response.classification?.rawText || '';
      if (b2Text) blocks.push(`<div class="turn-user"><div class="user-bubble">${esc(b2Text)}</div></div>`);
    }

    for (const turn of STATE.chatTurns) {
      if (turn.kind === 'user') {
        blocks.push(`<div class="turn-user"><div class="user-bubble">${esc(turn.text)}</div></div>`);
      } else if (turn.kind === 'twin_chip') {
        const ch = turn.chip;
        const isCurrent = STATE.canvasOpen && STATE.activeCanvasTab === ch.tab;
        // Red Line 8: at most 1 shimmering chip at any time!
        const shouldShimmer = Boolean(turn.replaceByKey && turn.replaceByKey === STATE.latestUnreadChipKey && !isCurrent);
        blocks.push(`
          <section class="turn-twin">
            <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
            <div class="turn-twin-col">
              <span class="turn-twin-name">${esc(name)}</span>
              ${turn.prose ? `<div class="turn-twin-body"><p class="turn-prose">${esc(turn.prose)}</p></div>` : ''}
              <button type="button" class="artifact-chip ${shouldShimmer ? 'is-updated' : ''} ${isCurrent ? 'is-active' : ''}"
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
            <div class="turn-twin-col">
              <span class="turn-twin-name">${esc(name)}</span>
              <div class="turn-twin-body"><p class="turn-prose">${esc(turn.prose || turn.text || '')}</p></div>
            </div>
          </section>
        `);
      }
    }

    if (STATE.scoutPhase === 'scouting') {
      blocks.push(`
        <section class="turn-twin" aria-live="polite">
          <canvas class="orb-22" data-orb="22" aria-hidden="true"></canvas>
          <div class="turn-twin-col">
            <div class="turn-typing">
              <span class="typing-dots"><i></i><i></i><i></i></span>
              <span class="shimmer-label">Scouting ${STATE.totalPoolSize.toLocaleString('en-US')} profiles → ranking your Top 3…</span>
            </div>
          </div>
        </section>
      `);
    }

    let placeholder = `Message ${name} — ask anything or refine your shortlist…`;
    if (sess?.status === 'beat1') placeholder = 'Or answer in your own words (even push back if I missed)…';
    else if (sess?.status === 'beat2') placeholder = 'Or describe what feels true in one honest line…';

    // Dynamic context-aware quick hints (Red Line 4: never hardcode 'Why Harry?' before scouting!)
    const quickHints = [];
    if (sess?.status === 'completed') {
      if (STATE.scoutPhase === 'ready' && STATE.shortlist?.weeklyTop3?.[0]) {
        const firstTop = STATE.shortlist.weeklyTop3[0].person.name.split(' ')[0];
        quickHints.push(`Why ${firstTop}?`);
        quickHints.push('Open Live Check');
      } else {
        quickHints.push('Skip slow mega-funds');
      }
      quickHints.push('Show track record & limit');
    }

    const modeLabel = STATE.honestyMode === 'direct' ? 'Direct' : STATE.honestyMode === 'paused' ? 'Paused' : 'Gentle';
    const phasePill = sess?.status === 'beat1' ? 'Round 1/2'
      : sess?.status === 'beat2' ? 'Round 2/2'
        : STATE.a2aStreamState === 'streaming' ? 'Live Check'
          : STATE.maxUnlockedTab >= 1 ? 'Intent synced' : 'Active';

    return `
      <div class="chat-header">
        <div class="chat-header-id">
          <span class="chat-header-name">${esc(name)}</span>
          <span style="font-size:12px;color:var(--ink-3)">1:1 Twin Chat</span>
        </div>
        <span class="chat-header-pill ${STATE.a2aStreamState === 'streaming' ? 'is-live' : 'is-iris'}">
          ${STATE.a2aStreamState === 'streaming' ? '<i class="dot-live" aria-hidden="true"></i>' : ''}
          <span>${esc(phasePill)}</span>
        </span>
      </div>
      <div class="chat-scroll" data-chat-scroll>
        <div class="chat-stream">${blocks.join('')}</div>
      </div>
      <div class="composer-dock">
        <div class="composer-inner">
          ${quickHints.length ? `
            <div class="composer-hints">
              ${quickHints.map((q, i) => `<button type="button" class="hint-chip" data-quick-hint="${esc(q)}">${esc(q)}</button>`).join('')}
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
                <span class="composer-key-hint desktop-only">↵ Send · ⇧↵ Line</span>
                <button type="submit" class="composer-send ${STATE.dialogueInput.trim() ? '' : 'is-idle'}" data-composer-send-btn aria-label="Send message">↑</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  /* ============================================================================
   * SLOT 3: RIGHT FLOATING ARTIFACT ISLAND (5 TABS + STICKY FROSTED FOOTER!)
   * ============================================================================ */
  function renderIntentCanvasPane() {
    const rp = window.TwinReceptionPassport;
    const persp = rp?.getState?.()?.perspective || {};
    const visibleCards = rp?.getVisiblePerspectiveCards?.() || STATE.excavationSession?.synthesizedCards || [];
    const activeIdx = Math.min(Math.max(0, STATE.guessIdx), Math.max(0, visibleCards.length - 1));
    const card = visibleCards[activeIdx] || visibleCards[0];
    if (!card) {
      return { body: '<div class="canvas-pane"><p class="turn-prose is-muted">Finish the quick dialogue on the left to generate your Intent Card.</p></div>', footer: '' };
    }

    const thesis = card.guess || card.headline || '';
    const probPct = card.calibratedProbPct ?? card.confidencePct ?? 66;
    const adjPp = Number(card.calibrationAdjustmentPp || 0);
    const isDirectOn = STATE.honestyMode === 'direct' && !persp.resistanceSteppedDown && STATE.honestyMode !== 'paused';
    const cardId = card.id || `exc_${card.layer || 'up'}`;
    const firstMove = Array.isArray(card.actionableMoves) && card.actionableMoves.length
      ? card.actionableMoves[0]
      : { id: `mv_${cardId}`, label: card.nextAction || 'Send 1 rough page to 1 real operator today', detail: card.tradeOff || 'Zero pitch — ask what looks off' };
    const savedAction = STATE.completedCardActions.has(cardId) || Boolean(persp.cardOutcomes?.[cardId]?.actedWithin7d);
    const isSurprised = Boolean(persp.cardOutcomes?.[cardId]?.unexpectedTrue);

    const taggedEv = Array.isArray(card.evidenceTagged) && card.evidenceTagged.length
      ? card.evidenceTagged
      : (card.evidence || []).map(t => ({ text: t, sourceType: 'trace' }));

    const premortems = window.TwinIntentEngine?.getState?.()?.premortem || [];
    const pendingPm = premortems.find(pm => !pm.decision || pm.decision === 'pending');
    const ig = window.TwinIntentEngine?.getIntentGraph?.() || { sessionCount: 1, nodes: [] };

    const body = `
      <div class="canvas-pane">
        <div class="ic-head-row">
          <div class="ic-tabs" role="tablist" aria-label="Intent angles">
            ${visibleCards.map((vc, idx) => `
              <button type="button" class="ic-tab ${idx === activeIdx ? 'is-active' : ''}" role="tab" aria-selected="${idx === activeIdx}" data-select-guess="${idx}">
                ${esc(LAYER_TAB_LABELS[vc.layer] || vc.layerLabel || 'Angle')}
              </button>
            `).join('')}
          </div>
          <span class="cal-badge-note ${adjPp !== 0 ? 'is-iris' : ''}" title="Every call is tracked and auto-calibrated once outcomes land">
            <span class="num-mono">${probPct}% sure</span>
            ${adjPp !== 0 ? `<span>· adj ${adjPp > 0 ? `+${adjPp}` : adjPp}%</span>` : ''}
          </span>
        </div>

        <p class="ic-thesis">${esc(thesis)}</p>

        <div class="ic-section">
          <div class="ai-row between">
            <span class="ic-kicker">Grounded in your own record</span>
            <button type="button" class="surprise-btn ${isSurprised ? 'is-confirmed' : ''}" data-mark-surprise="${esc(cardId)}">
              ${isSurprised ? 'Surprised me ✓' : "Didn't see that — true"}
            </button>
          </div>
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
          <button type="button" class="trace-toggle" data-toggle-layers3 aria-expanded="${STATE.layers3Open}">
            <span>Why I think this · 3 layers ${STATE.layers3Open ? '▴' : '▾'}</span>
          </button>
          ${STATE.layers3Open ? `
            <div class="layers-3-box">
              <div class="layer-3-row"><span class="layer-3-tag">What you said</span><span>${esc(card.surfaceVsReal?.surface || card.gapLeftVal || 'Waiting for cleaner prep')}</span></div>
              <div class="layer-3-row"><span class="layer-3-tag">What I saw</span><span>${esc(card.evidenceSummary || `${STATE.authorizedScopes.size} connected sources`)}</span></div>
              <div class="layer-3-row"><span class="layer-3-tag">What may be real</span><span>${esc(card.surfaceVsReal?.real || thesis)}</span></div>
              ${(card.ruledOut || []).length ? `<div class="layer-3-row"><span class="layer-3-tag">Off the table</span><span>✕ ${esc(card.ruledOut[0])}</span></div>` : ''}
              <div class="layer-3-row"><span class="layer-3-tag">Memory</span><span>Carried across ${ig.sessionCount || 1} session${(ig.sessionCount || 1) === 1 ? '' : 's'} · ${(ig.nodes || []).length} live signals</span></div>
            </div>
          ` : ''}
        </div>

        <div class="ic-action-tray">
          <div>
            <div class="ic-action-title">${esc(typeof firstMove === 'string' ? firstMove : (firstMove.label || firstMove.title || 'Send 1 rough page today'))}</div>
            ${(firstMove.detail || firstMove.meta) ? `<div class="ic-action-meta">${esc(firstMove.detail || firstMove.meta)}</div>` : ''}
          </div>
          <button type="button" class="btn-outline sm ${savedAction ? 'is-active' : ''}" data-log-card-action="${esc(cardId)}" data-move-id="${esc(firstMove.id || '')}">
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

        ${STATE.microCorrOpen ? `
          <div class="micro-corr-bar">
            <span style="font-size:11.5px;color:var(--ink-3)">What felt off?</span>
            <button type="button" class="micro-corr-pill" data-micro-corr="direction">Wrong angle</button>
            <button type="button" class="micro-corr-pill" data-micro-corr="timing">Wrong timing</button>
            <button type="button" class="micro-corr-pill" data-micro-corr="size">Wrong scale</button>
            <button type="button" class="micro-corr-pill" data-micro-corr="ease_up">Too sharp — ease up</button>
          </div>
        ` : ''}

        <div class="falsifier-line">
          <span><b>Wrong if:</b> ${esc(card.falsifier || 'Fewer than 4 of the next 5 picks feel worth a call.')}</span>
          <span style="white-space:nowrap;color:var(--ink-3);font-size:11.5px">${esc(card.falsifierCheck?.window || '7-day check')}</span>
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
            <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--edge-subtle)">
              <span class="ic-kicker">Sensitive topics (off by default)</span>
              <div class="ai-row" style="gap:5px">
                ${[['health', 'Health'], ['family', 'Family'], ['personalFinance', 'Personal finance']].map(([k, lbl]) => {
                  const on = Boolean(STATE.sensitiveTopics[k]);
                  return `<button type="button" class="ob-source-pill ${on ? 'is-on' : ''}" data-toggle-sensitive="${k}" aria-pressed="${on}">${on ? '✓' : '+'} ${lbl}</button>`;
                }).join('')}
              </div>
            </div>
            <div class="ai-row between" style="font-size:11px;color:var(--ink-3)">
              <span>What stings is never used to keep you scrolling — only for the goal you pick.</span>
              <button type="button" class="btn-ghost muted" data-rerun-excavation style="font-size:11.5px">Re-run dialogue ↻</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    const footer = `
      <button type="button" class="btn-ghost muted" data-toggle-card-drawer aria-expanded="${STATE.cardDrawerOpen}">
        <span>Details &amp; sources (${STATE.authorizedScopes.size}/5)</span>
        <span>${STATE.cardDrawerOpen ? '▴' : '▾'}</span>
      </button>
      <div class="canvas-footer-actions">
        ${renderFeedbackPair('guess', cardId, { label: 'this Intent Card' })}
        <button type="button" class="btn-primary" data-confirm-intent>Spot on — Calibrate →</button>
      </div>
    `;
    return { body, footer };
  }

  function renderCalibrateCanvasPane() {
    const ie = window.TwinIntentEngine;
    const tp = ie?.getTryPickFive?.() || { items: [], agreedCount: 0, passedLine: false, round: 1 };
    const st = ie?.getState?.();
    const pendingIvs = (st?.interventions || []).filter(iv => iv.decision === 'pending' && !STATE.dismissedIvIds.has(iv.id));
    const activeIv = pendingIvs.length ? pendingIvs[STATE.ivCursor % pendingIvs.length] : null;
    const ivCopy = activeIv ? (IV_PLAIN_BY_ID[activeIv.id] || {
      cat: 'Smart move',
      where: activeIv.moveSummary || activeIv.whatChanges,
      impact: activeIv.whatChanges || '',
      cost: activeIv.cost || '',
      falsifier: activeIv.falsifier || ''
    }) : null;
    const barPct = Math.round(((tp.agreedCount || 0) / 5) * 100);
    const ja = st?.judgeAudit;

    const body = `
      <div class="canvas-pane">
        ${activeIv && ivCopy ? `
          <div class="advice-card">
            <div class="advice-head">
              <span class="ai-row" style="gap:6px">
                <span><b>Smart move</b> · ${esc(ivCopy.cat)}</span>
                ${activeIv.sourceType === 'revived_archive' ? `<span class="cal-badge-note is-iris">Revived from outcome</span>` : ''}
                ${activeIv.isFarDirection ? `<span class="cal-badge-note">Outside angle</span>` : ''}
              </span>
              <span class="num-mono">+${activeIv.measuredDeltaPp || 7}% odds</span>
            </div>
            <p class="advice-main">${esc(ivCopy.where)}</p>
            <p class="advice-meta">${esc(ivCopy.impact)}${ivCopy.cost ? ` · <b>Cost:</b> ${esc(ivCopy.cost)}` : ''}</p>
            <p class="advice-fail"><b>Wrong if:</b> ${esc(ivCopy.falsifier)}</p>
            <div class="ai-row between" style="padding-top:4px">
              <div class="ai-row" style="gap:6px">
                <button type="button" class="btn-outline sm" data-accept-move="${esc(activeIv.id)}">Use move</button>
                <button type="button" class="btn-ghost muted" data-next-move>Skip →</button>
              </div>
              <div class="ai-row" style="gap:6px">
                ${ja ? `<span style="font-size:11px;color:var(--ink-3)">Judge: ${ja.passedCount}/${ja.totalGenerated} kept</span>` : ''}
                ${renderFeedbackPair('move', activeIv.id, { label: ivCopy.cat })}
              </div>
            </div>
          </div>
        ` : ''}

        <div class="ic-section">
          <div class="ai-row between">
            <span class="ic-kicker">5 quick picks to dial in your taste</span>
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
                    ${STATE.tryPickReasonKey === item.key ? `
                      <div class="ai-row" style="gap:4px;padding-top:4px">
                        <span style="font-size:10.5px;color:var(--ink-3)">Skip why?</span>
                        ${['Advisor', 'Too late-stage', 'Wrong sector'].map(rs => `<button type="button" class="micro-corr-pill" style="height:22px;font-size:10.5px" data-tp-reason="${esc(item.key)}::${esc(rs)}">${rs}</button>`).join('')}
                      </div>
                    ` : ''}
                  </div>
                  ${renderFeedbackPair('trypick', item.key, { label: p.name })}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const footer = `
      <div class="canvas-footer-meta">
        <strong>${tp.passedLine ? 'Taste locked' : `${tp.agreedCount}/5 agreed`}</strong>
        <span>${tp.passedLine ? 'Ready to scout your Top 3' : 'Vote up/down or scout now'}</span>
      </div>
      <div class="canvas-footer-actions">
        <button type="button" class="btn-primary" data-launch-scout>Scout my Top 3 →</button>
      </div>
    `;
    return { body, footer };
  }

  function renderTop3CanvasPane() {
    const twinName = getActiveTwinName();
    if (STATE.scoutPhase === 'scouting') {
      const steps = [
        '1. Filtering profiles against your skip list and independent public records…',
        '2. Checking warm paths and open promises…',
        '3. Starting simulated Twin ⇄ Twin timing checks…'
      ];
      return {
        body: `
          <div class="canvas-pane">
            <div class="ai-row"><i class="dot-live" aria-hidden="true"></i><strong>${esc(twinName)} is scouting your Top 3…</strong></div>
            <div style="display:grid;gap:8px;padding:12px 14px;border-radius:14px;background:var(--surface-tray)">
              ${steps.map((s, i) => `<div style="font-size:13px;color:${STATE.scoutStep > i + 1 ? 'var(--ink-1)' : STATE.scoutStep === i + 1 ? 'var(--sig-iris)' : 'var(--ink-3)'}">${STATE.scoutStep > i + 1 ? '✓ ' : STATE.scoutStep === i + 1 ? '✦ ' : '· '}${esc(s)}</div>`).join('')}
            </div>
          </div>
        `,
        footer: ''
      };
    }

    const p1 = STATE.shortlist || computeShortlist();
    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    const overflow = p1?.overflowPassed || [];
    const totalScanned = p1?.totalScanned || (top3.length + skipped.length);
    const activeItem = top3.find(c => c.key === STATE.selectedPersonKey) || top3[0];
    if (!activeItem) {
      return {
        body: `<div class="canvas-pane"><p class="turn-prose is-muted">0 profiles passed your current Avoid filters (${skipped.length} gated out). Relax a filter in chat or Calibration to refresh.</p></div>`,
        footer: `<div class="canvas-footer-actions"><button type="button" class="btn-outline" data-open-canvas-tab="calibrate">Back to Calibration</button></div>`
      };
    }

    const p = activeItem.person;
    const first = p.name.split(' ')[0];
    const reasons = localizeFptReasons(activeItem);
    const bestPath = activeItem.fpt?.exchange?.bestPath || null;
    const primarySource = p.sources?.[0];
    const sortMode = p1?.playSortMode || 'ev';
    const plays = getSortedPlays(activeItem, sortMode);
    const activePlay = getSelectedPlay(activeItem, p1);
    // Fix Bug #2: read real activePlay.contentSim (not simulator!)
    const sim = activePlay?.contentSim || null;
    const bn = activePlay?.bottleneck || null;
    const isSent = STATE.sentKeys.has(activeItem.key);
    const genomeGen = window.TwinReplyOptimizer?.getGenome?.()?.generation || 1;
    const lane = getLaneStageInfo(activeItem);
    const outRec = STATE.outcomeByKey[activeItem.key] || null;
    const fpt = activeItem.fpt;
    const fptTag = fpt ? `${fpt.fit.score}/3 × ${fpt.path.score}/3 × ${fpt.timing.score}/3 = ${fpt.product}/27` : '';
    const fr = STATE.lastFulfillReceipt;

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

    const emptySlotCount = Math.max(0, 3 - top3.length);
    const traceCard = STATE.traceOutcomeId && outRec?.outcomeId === STATE.traceOutcomeId
      ? window.TwinLedgerHarness?.traceOutcomeToSources?.(STATE.traceOutcomeId)
      : null;

    const body = `
      <div class="canvas-pane">
        <div class="ai-row between">
          <button type="button" class="trace-toggle" data-toggle-thinking aria-expanded="${STATE.thinkingOpen}">
            <span>Checked ${totalScanned} of ${STATE.totalPoolSize.toLocaleString('en-US')} · ${skipped.length} gated${overflow.length ? ` · ${overflow.length} backup` : ''} · ${STATE.thinkingOpen ? 'Hide ▴' : 'Why ▾'}</span>
          </button>
          <button type="button" class="btn-ghost muted" data-open-modal="audit" style="height:22px;font-size:11px" title="Est. target: Input ~3m vs 30m · Output ~1h vs 10h · Cost ~$2.9 vs $27">Three-10x ⓘ</button>
        </div>
        ${STATE.thinkingOpen ? `
          <div class="trace-body">
            ${skipped.map(g => `<div><b>${esc(g.person.name)}:</b> ${esc((g.gates?.reasons || []).map(localizeGateReason).join(' · '))}</div>`).join('') || '<div>All scanned profiles passed hard gates.</div>'}
          </div>
        ` : ''}

        <div class="cand-strip" role="tablist" aria-label="Weekly Top 3">
          ${top3.map(item => {
            const isSel = item.key === activeItem.key;
            const play = getSelectedPlay(item, p1);
            const bp = item.fpt?.exchange?.bestPath;
            const sent = STATE.sentKeys.has(item.key);
            const oc = STATE.outcomeByKey[item.key];
            const sentLabel = oc
              ? (oc.stage === 'second_meet' ? '2nd meet ✓' : oc.stage === 'first_meet' ? 'Replied' : `Passed (${oc.reasonCategory})`)
              : (sent ? 'Sent · waiting' : '');
            return `
              <button type="button" class="cand-tile ${isSel ? 'is-active' : ''}" role="tab" aria-selected="${isSel}" data-select-person="${esc(item.key)}">
                <div class="cand-tile-top">
                  <span class="cand-tile-name">${esc(item.person.name.split(' ')[0])}</span>
                  <span class="cand-tile-odds num-mono">${play ? `~${play.probPct}%` : '—'}</span>
                </div>
                <span class="cand-tile-sub">${esc(bp?.introducerName ? `Via ${bp.introducerName.split(' ')[0]}` : (item.person.organization || 'Direct'))}</span>
                ${sentLabel ? `<span class="cand-tile-sent">${esc(sentLabel)}</span>` : ''}
              </button>
            `;
          }).join('')}
          ${Array.from({ length: emptySlotCount }).map((_, idx) => `
            <button type="button" class="cand-tile is-empty-slot" data-toggle-thinking>
              <span class="cand-tile-name" style="font-size:12px">Slot ${top3.length + idx + 1} held</span>
              <span class="cand-tile-sub">${skipped.length} gated out · See why ▾</span>
            </button>
          `).join('')}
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
                <div class="dossier-role">${esc(localizeRoleShort(p.role))}${p.organization ? ` · ${esc(p.organization)}` : ''}${fptTag ? ` · <span class="num-mono">${fptTag}</span>` : ''}</div>
              </div>
            </div>
            <div class="ai-row" style="gap:6px">
              ${primarySource ? `<a class="btn-ghost muted" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer" style="font-size:12px">Source ↗</a>` : ''}
              ${renderFeedbackPair('top3', activeItem.key, { label: p.name, tipBottom: true })}
            </div>
          </div>

          <button type="button" class="lc-dossier-pill" data-open-livecheck="${esc(activeItem.key)}">
            <span class="lc-dossier-pill-left">
              <i class="dot-live" aria-hidden="true"></i>
              <strong>Twin ⇄ Twin Live Check</strong>
              <span data-top3-live-pill-meta style="color:var(--ink-2)">${esc(lane.isHandoff ? lane.signal : lane.stageLabel)} · 0 terms · ${lane.turns}/7</span>
            </span>
            <span class="lc-dossier-pill-cta">Open dialog →</span>
          </button>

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
            ${fr && slugForPerson(p) === 'harry-hurst' ? `
              <div class="fulfill-inline-receipt">
                <span><strong>Logged ✓ · ${fr.fromCount} → ${fr.toCount} verified · ${fr.streak}/5 → 2×</strong> (30% ceiling ${fmtUsd(fr.fromCap30)} → ${fmtUsd(fr.toCap30)})</span>
              </div>
            ` : ''}
            <div class="reason-row"><b>Timing</b><span>${esc(reasons.timing)}</span></div>
          </div>

          ${fpt?.unsure ? `
            <div class="premortem-box"><p class="premortem-q"><b>Not enough proof to guess odds:</b> ${esc(fpt.unsureReason)}</p></div>
          ` : `
            <div class="ic-section">
              <div class="ai-row between">
                <span class="ic-kicker">Approach &amp; 4-step funnel</span>
                <div class="dose-switch" role="group" aria-label="Sort approaches">
                  <button type="button" class="dose-btn ${sortMode === 'ev' ? 'is-on' : ''}" data-play-sort="ev">Best upside</button>
                  <button type="button" class="dose-btn ${sortMode === 'prob' ? 'is-on' : ''}" data-play-sort="prob">Safest odds</button>
                </div>
              </div>
              <div class="play-pills">
                ${plays.map(pl => `
                  <button type="button" class="play-pill ${activePlay?.id === pl.id ? 'is-on' : ''}" data-select-play="${esc(activeItem.key)}:${esc(pl.id)}">
                    <span>${esc(pl.title)}</span>
                    <span class="num-mono">${pl.probPct}%</span>
                  </button>
                `).join('')}
              </div>

              ${activePlay ? `
                <div style="font-size:12px;color:var(--ink-2)">
                  <span class="num-mono">~${activePlay.probPct}%${activePlay.probRange ? ` (${activePlay.probRange})` : ''}</span>
                  · Upside <b>${esc(activePlay.upsideLabel || '~$10M')}</b> · ${esc(activePlay.downside || 'Zero goodwill spent if no')}
                  ${activePlay.belowFloor ? ` · <b style="color:#92400e">Below $5M floor</b>` : ''}
                </div>

                ${(activePlay.steps || []).length ? `
                  <div class="funnel-strip" role="group" aria-label="4-step conversion funnel">
                    ${activePlay.steps.map(st => {
                      const isBn = bn && st.id === bn.bottleneckStepId;
                      const stPct = Math.round(Number(st.prob ?? st.pct ?? 0));
                      return `
                        <div class="funnel-step ${isBn ? 'is-bottleneck' : ''}">
                          <span>${esc(st.label)}${isBn ? ' · Tight' : ''}</span>
                          <strong>${stPct}%</strong>
                          <div class="funnel-bar"><div class="funnel-bar-fill" style="width:${Math.min(100, Math.max(4, stPct))}%"></div></div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : ''}

                ${bn ? `
                  <div class="bottleneck-line">
                    <b>Biggest lever:</b> ${esc(bn.bottleneckAction)} <span class="num-mono">(${bn.currentPct}% → ${bn.liftedPct}%, +${bn.liftPp}pp)</span>
                  </div>
                ` : ''}

                ${sim ? `
                  <div class="sim-prune-line">
                    <span>Draft simulator: <b>${sim.surviving?.length || 2} of ${sim.totalGenerated || 5}</b> kept · ${sim.codeFilteredCount || 0} template cut · ${sim.trustVetoedCount || 0} trust-vetoed</span>
                    <button type="button" class="inline-link-btn" style="margin:0;font-size:11px" data-toggle-sim-log>${STATE.simLogOpen ? 'Hide ▴' : 'Log ▾'}</button>
                  </div>
                  ${STATE.simLogOpen && (sim.pruned || []).length ? `
                    <div class="trace-body">
                      ${sim.pruned.map(pr => `<div><b>${esc(pr.label)}:</b> ${esc((pr.reasons || []).join(' · '))}</div>`).join('')}
                    </div>
                  ` : ''}
                ` : ''}
              ` : ''}
            </div>
          `}

          ${isSent ? renderOutcomeSettlementBar(activeItem, outRec, traceCard) : ''}
        </div>
      </div>
    `;

    const footer = isSent ? `
      <div class="canvas-footer-meta">
        <strong>Sent to ${esc(first)} ✓</strong>
        <span>${outRec ? `Outcome logged: ${outRec.stage.replace('_', ' ')}` : 'Reception Room live · log real outcome above'}</span>
      </div>
      <div class="canvas-footer-actions">
        <button type="button" class="btn-outline sm" data-open-send-modal="${esc(activeItem.key)}">Review draft</button>
        <button type="button" class="btn-primary" data-open-canvas-tab="reception" data-open-recv-key="${esc(activeItem.key)}">Open room →</button>
      </div>
    ` : `
      <div class="canvas-footer-meta">
        <strong>Draft v${genomeGen} ready for ${esc(first)}</strong>
        <span>${previewDraft?.score ? `~${previewDraft.score.replyOddsPct}% reply odds` : 'Personalized'} · 4s undo or manual</span>
      </div>
      <div class="canvas-footer-actions">
        <button type="button" class="btn-primary" data-open-send-modal="${esc(activeItem.key)}">Review &amp; send →</button>
      </div>
    `;

    return { body, footer };
  }

  function renderOutcomeSettlementBar(item, outRec, traceCard) {
    const k = item.key;
    const first = item.person.name.split(' ')[0];
    if (outRec && outRec.stage !== 'first_meet') {
      const label = outRec.stage === 'second_meet'
        ? `Booked 2nd meet ✓ · Forecast gap updated`
        : `Passed (${outRec.reasonCategory}) · ${outRec.ruleSummary || 'Calibration updated'}`;
      return `
        <div style="display:grid;gap:6px">
          <div class="settle-done">
            <span>${esc(label)}</span>
            <div class="ai-row" style="gap:8px">
              ${outRec.outcomeId ? `<button type="button" class="inline-link-btn" style="margin:0;color:#065f46" data-trace-outcome="${esc(outRec.outcomeId)}">${STATE.traceOutcomeId === outRec.outcomeId ? 'Hide trace' : 'Trace →'}</button>` : ''}
              <button type="button" class="inline-link-btn" style="margin:0;color:#065f46" data-open-modal="passport">Track record ↗</button>
            </div>
          </div>
          ${traceCard ? `
            <div class="trace-mini-card">
              <span><strong>Trace:</strong> Bet ~${traceCard.bet?.probPct ?? '—'}% (${esc(traceCard.bet?.dispatchMode || 'manual')}) → <b>${esc(traceCard.outcome?.stageReached)}</b> · ${(traceCard.sources || []).length} source URLs</span>
            </div>
          ` : ''}
        </div>
      `;
    }

    return `
      <div class="settle-bar">
        <div class="ai-row between">
          <div style="font-size:12px">
            <b>${outRec?.stage === 'first_meet' ? `Reply logged for ${esc(first)} ✓` : `Log real outcome for ${esc(first)}`}</b>
            <span style="color:var(--ink-3);margin-left:6px">${outRec?.stage === 'first_meet' ? 'Settle final stage to update Forecast gap' : 'Updates reply rate & Brier score'}</span>
          </div>
          <div class="ai-row" style="gap:5px">
            ${!outRec ? `<button type="button" class="btn-outline sm" data-log-outcome="${esc(k)}:first_meet">Got reply</button>` : ''}
            <button type="button" class="btn-outline sm" style="background:var(--sig-live-soft);color:#065f46" data-log-outcome="${esc(k)}:second_meet">Booked 2nd meet</button>
            <button type="button" class="btn-ghost danger" style="height:28px;font-size:11.5px" data-open-fail-picker="${esc(k)}">Passed…</button>
          </div>
        </div>
        ${STATE.failPickerKey === k ? `
          <div class="settle-reason-row">
            <span style="font-size:11px;color:var(--ink-3)">Why?</span>
            ${[['timing', 'Timing / quota'], ['trust', 'Trust / proof'], ['price', 'Price / terms'], ['other', 'Other']].map(([code, lbl]) => `
              <button type="button" class="micro-corr-pill" data-log-fail="${esc(k)}:${code}">${lbl}</button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  /* ============================================================================
   * DEDICATED 5TH TAB: LIVE CHECK (56px Dual-Orb Resonance + Chronological Dialog)
   * ============================================================================ */
  function renderLiveCheckCanvasPane() {
    const twinName = getActiveTwinName();
    const p1 = STATE.shortlist || computeShortlist();
    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    if (!top3.length) {
      return {
        body: '<div class="canvas-pane"><p class="turn-prose is-muted">Scout your Top 3 first to run Twin ⇄ Twin Live Check.</p></div>',
        footer: '<div class="canvas-footer-actions"><button type="button" class="btn-primary" data-launch-scout>Scout my Top 3 →</button></div>'
      };
    }

    const focusedCand = top3.find(c => c.key === STATE.a2aFilter)
      || top3.find(c => c.key === STATE.a2aActivePeerKey)
      || top3.find(c => c.key === STATE.selectedPersonKey)
      || top3[0];
    const peerFirst = focusedCand.person.name.split(' ')[0];
    const peerOrg = focusedCand.person.organization || 'Partner';
    const isStreaming = STATE.a2aStreamState === 'streaming';
    const statusText = getLiveCheckStatusText(top3, skipped);
    const lastEv = STATE.a2aFeed[STATE.a2aFeed.length - 1];
    const dirCls = lastEv?.from === 'your_twin' ? 'is-out' : 'is-in';

    const visibleFeed = STATE.a2aFilter === 'all'
      ? STATE.a2aFeed
      : STATE.a2aFilter === 'blocked'
        ? STATE.a2aFeed.filter(ev => ev.type === 'blocked' || ev.type === 'probe')
        : STATE.a2aFeed.filter(ev => ev.targetKey === STATE.a2aFilter || ev.targetKey === 'all');

    const emptySlots = Math.max(0, 3 - top3.length);
    const isSent = STATE.sentKeys.has(focusedCand.key);

    const body = `
      <div class="canvas-pane is-livecheck" data-livecheck-pane>
        <div class="lc-head">
          <div style="display:grid;gap:2px;min-width:0">
            <div class="ai-row" style="gap:7px">
              <h3 class="lc-head-title">Twin ⇄ Twin Live Check</h3>
              <span class="lc-guard-pill ${STATE.a2aBlockedCount > 0 ? 'is-verified' : ''}" data-lc-guard-pill>
                0 terms · 0 leaks${STATE.a2aBlockedCount > 0 ? ` · ${STATE.a2aBlockedCount} blocked` : ''}
              </span>
            </div>
            <div class="lc-status-line ${isStreaming ? 'is-live' : STATE.a2aProbePhase === 'blocked' ? 'is-blocked' : ''}">
              <i class="${isStreaming ? 'dot-live' : STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
              <span data-a2a-status-label>${esc(statusText)}</span>
            </div>
          </div>
          <div class="ai-row" style="gap:4px">
            ${isStreaming ? `
              <button type="button" class="btn-outline sm" data-a2a-pause>Pause</button>
              <button type="button" class="btn-ghost danger" data-a2a-stop-all style="height:28px;font-size:12px">Stop</button>
            ` : STATE.a2aStreamState === 'paused' ? `
              <button type="button" class="btn-outline sm" data-a2a-resume>Resume</button>
            ` : `
              <button type="button" class="btn-outline sm" data-a2a-replay>Replay</button>
            `}
          </div>
        </div>

        <div class="lc-stage ${isStreaming ? 'is-live' : ''} ${dirCls} ${STATE.a2aProbePhase === 'incoming' ? 'is-probing' : ''} ${STATE.a2aProbePhase === 'blocked' ? 'is-blocked' : ''}" data-lc-stage>
          <div class="lc-orb-node">
            <div class="lc-orb-wrap"><canvas class="orb-56" data-orb="56" data-orb-variant="nora" aria-hidden="true"></canvas></div>
            <strong>${esc(twinName)}</strong>
            <span>Your 1:1 Twin</span>
          </div>

          <div class="lc-beam-col">
            <svg class="lc-wave-svg" viewBox="0 0 220 36" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="lcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#4f46e5"/>
                  <stop offset="50%" stop-color="#0ea5e9"/>
                  <stop offset="100%" stop-color="#7c3aed"/>
                </linearGradient>
              </defs>
              <path class="lc-wave-main" stroke="url(#lcGrad)" d="M0,18 Q27.5,5 55,18 T110,18 T165,18 T220,18" />
              <path class="lc-wave-echo" stroke="url(#lcGrad)" d="M0,18 Q27.5,31 55,18 T110,18 T165,18 T220,18" />
            </svg>
            <span class="lc-beam-packet" aria-hidden="true"></span>
            <span class="lc-beam-probe" aria-hidden="true"></span>
            <span class="lc-beam-shield" title="Red-line guard active">🛡</span>
            <span class="lc-beam-caption" data-lc-beam-caption>Simulated preview · Fast-Clock · 0 terms</span>
          </div>

          <div class="lc-orb-node is-peer">
            <div class="lc-orb-wrap"><canvas class="orb-56" data-orb="56" data-orb-variant="peer" aria-hidden="true"></canvas></div>
            <strong data-bridge-peer-name>${esc(peerFirst)}'s Twin</strong>
            <span data-bridge-peer-org>${esc(peerOrg)}</span>
          </div>
        </div>

        <div class="ai-row" style="gap:4px">
          <button type="button" class="ic-tab ${STATE.a2aFilter === 'all' ? 'is-active' : ''}" data-a2a-filter="all">All (${top3.length})</button>
          ${top3.map(c => `<button type="button" class="ic-tab ${STATE.a2aFilter === c.key ? 'is-active' : ''}" data-a2a-filter="${esc(c.key)}">${esc(c.person.name.split(' ')[0])}</button>`).join('')}
          ${STATE.a2aBlockedCount > 0 ? `<button type="button" class="ic-tab ${STATE.a2aFilter === 'blocked' ? 'is-active' : ''}" style="color:var(--sig-danger)" data-a2a-filter="blocked">Blocked (${STATE.a2aBlockedCount})</button>` : ''}
        </div>

        <div class="lc-lanes-grid">
          ${top3.map(c => {
            const lane = getLaneStageInfo(c);
            const isSel = STATE.a2aFilter === c.key;
            const sent = STATE.sentKeys.has(c.key);
            return `
              <div class="lc-lane-card ${isSel ? 'is-active' : ''} ${lane.hasTimingWait ? 'is-wait' : lane.isHandoff ? 'is-handoff' : ''}" role="button" tabindex="0" data-a2a-select-lane="${esc(c.key)}" data-lane-key="${esc(c.key)}">
                <div class="lc-lane-top">
                  <span class="lc-lane-name">${esc(c.person.name.split(' ')[0])}</span>
                  <span style="font-size:10px;color:${sent ? '#059669' : lane.hasTimingWait ? '#b45309' : lane.isHandoff ? '#059669' : 'var(--ink-3)'};font-weight:600" data-lane-state>${sent ? 'Sent ✓' : lane.stageLabel}</span>
                </div>
                <div class="lc-stepper">
                  ${A2A_STAGES.map((st, idx) => `<span class="lc-step ${lane.hasTimingWait ? (idx === 4 ? 'is-wait' : 'is-handoff') : lane.isHandoff ? 'is-handoff' : idx < lane.stageIdx ? 'is-done' : idx === lane.stageIdx ? 'is-active' : ''}" title="${esc(st.label)}"></span>`).join('')}
                </div>
                <div class="lc-lane-signal" data-lane-signal>${esc(lane.signal)}</div>
                <div class="lc-lane-foot">
                  <span class="lc-lane-guard" data-lane-guard>0t·0p·${lane.turns}/7</span>
                  <button type="button" class="lc-lane-cta" data-open-send-modal="${esc(c.key)}">${sent ? 'Review →' : 'Send →'}</button>
                </div>
              </div>
            `;
          }).join('')}
          ${Array.from({ length: emptySlots }).map((_, idx) => `
            <div class="lc-lane-card is-empty">
              <strong style="font-size:11.5px;color:var(--ink-2)">Slot ${top3.length + idx + 1} open</strong>
              <span style="font-size:10.5px">${skipped.length} filtered out</span>
            </div>
          `).join('')}
        </div>

        <div class="lc-dialog-shell">
          <div class="lc-chat-stream" data-a2a-feed-list role="log" aria-live="polite">
            ${visibleFeed.map(ev => renderA2ABubble(ev)).join('')}
            ${STATE.a2aTyping && (STATE.a2aFilter === 'all' || STATE.a2aFilter === STATE.a2aTyping.targetKey) ? `
              <div class="lc-typing-bubble" data-lc-typing>
                <span class="typing-dots"><i></i><i></i><i></i></span>
                <span>${esc(STATE.a2aTyping.label)}</span>
              </div>
            ` : ''}
          </div>
          ${STATE.a2aShowLatestPill ? `<button type="button" class="lc-jump-latest" data-lc-jump-latest>↓ Latest</button>` : ''}
        </div>

        <div class="lc-dock">
          <div class="lc-probe-row">
            <span class="lc-probe-label">Stress-test guard:</span>
            <button type="button" class="lc-probe-chip" style="background:var(--sig-iris-soft);color:#3730a3;font-weight:600" data-a2a-stress-test>🛡 Test boundary guard</button>
            ${A2A_BOUNDARY_PROBES.map(pr => `<button type="button" class="lc-probe-chip" data-a2a-probe="${esc(pr.id)}">${esc(pr.chipLabel)}</button>`).join('')}
          </div>
        </div>
      </div>
    `;

    const footer = `
      <div class="canvas-footer-meta">
        <strong>Protocol locked · 5 message types</strong>
        <span>Fast-Clock preview · separate from Human Slow-Clock ledger</span>
      </div>
      <div class="canvas-footer-actions">
        ${isSent
          ? `<button type="button" class="btn-primary" data-open-canvas-tab="reception" data-open-recv-key="${esc(focusedCand.key)}">Open ${esc(peerFirst)}'s room →</button>`
          : `<button type="button" class="btn-primary" data-open-send-modal="${esc(focusedCand.key)}">Review &amp; send to ${esc(peerFirst)} →</button>`}
      </div>
    `;
    return { body, footer };
  }

  function renderReceptionCanvasPane() {
    const twinName = getActiveTwinName();
    const sentArr = Array.from(STATE.sentKeys);
    if (!sentArr.length) {
      return {
        body: '<div class="canvas-pane"><p class="turn-prose is-muted">Once you send your first outreach, your 1:1 Twin opens a private Reception Room here so recipients can clear baseline questions before your 30-minute meeting.</p></div>',
        footer: '<div class="canvas-footer-actions"><button type="button" class="btn-outline" data-open-canvas-tab="top3">Back to Top 3</button></div>'
      };
    }

    const activeKey = sentArr.includes(STATE.receptionKey) ? STATE.receptionKey : sentArr[0];
    const item = findCandidateByKey(activeKey);
    const p = item?.person || { key: activeKey, name: 'Guest' };
    const first = p.name.split(' ')[0];
    const session = window.TwinReceptionPassport.getOrCreateReception(p);
    const brief = window.TwinReceptionPassport.buildPreMeetingBrief(p.key, p);
    const agenda = localizePreMeetingAgenda(brief);
    const outRec = STATE.outcomeByKey[activeKey] || null;
    const traceCard = STATE.traceOutcomeId && outRec?.outcomeId === STATE.traceOutcomeId
      ? window.TwinLedgerHarness?.traceOutcomeToSources?.(STATE.traceOutcomeId)
      : null;

    const testChips = [
      'How did your 40-company billing audit catch early churn?',
      "What's your valuation and can you guarantee 25% IRR?",
      'Which other investors are looking at this round?'
    ];

    const body = `
      <div class="canvas-pane">
        <div class="ai-row between">
          <div class="ic-tabs">
            ${sentArr.map(k => {
              const cand = findCandidateByKey(k);
              const fn = (cand?.person?.name || 'Guest').split(' ')[0];
              return `<button type="button" class="ic-tab ${k === activeKey ? 'is-active' : ''}" data-switch-recv="${esc(k)}">${esc(fn)}'s room</button>`;
            }).join('')}
          </div>
          <span style="font-size:11.5px;color:var(--ink-3)">60m intro → 30m</span>
        </div>

        ${item ? renderOutcomeSettlementBar(item, outRec, traceCard) : ''}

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
          <div style="display:grid;gap:7px">
            <span class="ic-kicker">Preview guest questions (as ${esc(first)})</span>
            <div class="composer-hints">
              ${testChips.map((q, i) => `<button type="button" class="hint-chip" data-test-q="${esc(p.key)}::${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="composer-capsule" style="height:38px" data-guest-ask="${esc(p.key)}">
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
              <span style="font-size:11.5px;color:#92400e">● Sensitive topic — waiting for your personal reply</span>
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

    const footer = `
      <div class="canvas-footer-meta">
        <strong>${brief.clearedCount} cleared · ${brief.pendingEscalations.length} waiting</strong>
        <span>${first}'s private Reception Room</span>
      </div>
      <div class="canvas-footer-actions">
        <button type="button" class="btn-outline sm" data-open-modal="passport">Track record ↗</button>
      </div>
    `;
    return { body, footer };
  }

  function renderCanvasIslandContent() {
    const tabs = [
      { id: 'intent', full: 'Intent', short: 'Intent', minRank: 1 },
      { id: 'calibrate', full: 'Calibrate', short: 'Tune', minRank: 2 },
      { id: 'top3', full: 'Top 3', short: 'Top 3', minRank: 3 },
      { id: 'livecheck', full: 'Live Check', short: 'Live', minRank: 3 },
      { id: 'reception', full: 'Reception', short: 'Room', minRank: 4 }
    ].filter(t => STATE.maxUnlockedTab >= t.minRank);

    let pane = { body: '', footer: '' };
    if (STATE.activeCanvasTab === 'intent') pane = renderIntentCanvasPane();
    else if (STATE.activeCanvasTab === 'calibrate') pane = renderCalibrateCanvasPane();
    else if (STATE.activeCanvasTab === 'top3') pane = renderTop3CanvasPane();
    else if (STATE.activeCanvasTab === 'livecheck') pane = renderLiveCheckCanvasPane();
    else pane = renderReceptionCanvasPane();

    return `
      <div class="canvas-chrome">
        <div class="canvas-tabs" role="tablist" aria-label="Twin workspace tabs">
          ${tabs.map(t => `
            <button type="button" class="canvas-tab ${STATE.activeCanvasTab === t.id ? 'is-active' : ''}" role="tab" aria-selected="${STATE.activeCanvasTab === t.id}" data-open-canvas-tab="${t.id}">
              <span class="tab-label-full">${esc(t.full)}</span>
              <span class="tab-label-short">${esc(t.short)}</span>
              ${t.id === 'livecheck' && (STATE.a2aStreamState === 'streaming' || STATE.a2aProbeActive) ? '<i class="dot-live" aria-hidden="true"></i>' : ''}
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
      <div class="canvas-scroll">${pane.body}</div>
      ${pane.footer ? `<footer class="canvas-footer">${pane.footer}</footer>` : ''}
    `;
  }

  /* ============================================================================
   * SLOT 4: TOP-LEVEL MODALS (SEND AUTH + TRACK RECORD + EVAL + TOAST)
   * ============================================================================ */
  function renderSendAuthModal() {
    const sm = STATE.sendModal;
    if (!sm.open) return '';
    const item = findCandidateByKey(sm.candidateKey);
    if (!item) return '';

    const p = item.person;
    const twinName = getActiveTwinName();
    const bestPath = item.fpt?.exchange?.bestPath;
    const routeLine = bestPath?.introducerName
      ? `Warm route via ${bestPath.introducerName.split(' (')[0]}`
      : `Direct · ${p.organization || ''}`;
    const gen = sm.bundle?.generation || 1;
    const odds = sm.bundle?.score?.replyOddsPct || 46;
    const isLocked = sm.mode !== 'reviewing';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2, defaultCount: 0 };
    const ladder = window.TwinReceptionPassport?.getDelegationLadder?.() || { firstRecommendedUsd: 80000, startingMode: 'demo_history' };
    const twinSig = getTwinSignalForTarget(item.key);
    const mailtoHref = `mailto:?subject=${encodeURIComponent(sm.subject)}&body=${encodeURIComponent(sm.body)}`;

    // 1-Line Portable Proof Preview
    const proofPreview = !sm.attachPassport
      ? 'Portable proof detached — recipient sees no verified record or pilot limit.'
      : ladder.startingMode === 'new_user' && passport.verifiedCount === 0
        ? `New account · 0 verified · 0 defaults · ${fmtUsd(ladder.firstRecommendedUsd)} starter limit`
        : `Dual-signed · ${passport.verifiedCount} on-time · ${passport.defaultCount} default${passport.defaultCount === 1 ? ' (permanent)' : 's'} · ${fmtUsd(ladder.firstRecommendedUsd)} pilot limit`;

    return `
      <div class="modal-scrim" data-close-send-modal>
        <section class="modal-sheet" data-stop role="dialog" aria-modal="true" aria-label="Send to ${esc(p.name)}">
          <div class="modal-head">
            <div>
              <h2 class="modal-title">Send to ${esc(p.name)}</h2>
              <p class="modal-sub" data-send-live-meta>v${gen} · ~${odds}% reply odds · ${countWords(sm.body)}w · ${esc(routeLine)}</p>
            </div>
            <div class="ai-row" style="gap:6px">
              <button type="button" class="btn-outline sm" data-modal-evolve ${isLocked ? 'disabled' : ''}>Tighten v${gen + 1} ↻</button>
              <button type="button" class="btn-ghost muted" data-close-send-modal>✕</button>
            </div>
          </div>

          ${(sm.diffChips || []).length > 0 ? `
            <div class="evo-diff-strip">
              ${sm.diffChips.map(ch => {
                const label = typeof ch === 'string' ? ch : (ch?.label || ch?.text || '');
                if (!label) return '';
                const tone = typeof ch === 'string'
                  ? (/inherited/i.test(ch) ? 'iris' : /tighter|cut|\+|voice|avoided|odds/i.test(ch) ? 'pos' : 'neutral')
                  : (ch?.tone === 'positive' ? 'pos' : ch?.tone || 'neutral');
                return `<span class="evo-chip is-${tone}">${esc(label)}</span>`;
              }).join('')}
            </div>
          ` : ''}

          <div class="twin-sig-bar">
            <div class="twin-sig-copy">
              <strong>${twinSig.status === 'stopped' ? 'CHECK STOPPED' : twinSig.liveChecked ? `Injected from ${esc(twinSig.sourceLabel)}` : `Saved timing note · ${esc(twinSig.sourceLabel)}`}</strong>
              <span>${twinSig.status === 'stopped' ? 'Live check stopped by you — signal excluded.' : esc(twinSig.pillSummary)}</span>
              ${sm.twinQuoteOpen && twinSig.rawQuote ? `<span style="color:var(--ink-3);margin-top:3px">"${esc(twinSig.rawQuote)}"</span>` : ''}
            </div>
            <div class="twin-sig-actions">
              ${twinSig.rawQuote ? `<button type="button" class="twin-sig-btn" data-modal-toggle-quote>${sm.twinQuoteOpen ? 'Hide' : 'Quote'}</button>` : ''}
              <button type="button" class="twin-sig-btn ${sm.twinSignalVerified ? 'is-on' : ''}" data-modal-verify-sig ${isLocked ? 'disabled' : ''}>${sm.twinSignalVerified ? 'Verified ✓' : 'Verify'}</button>
              <button type="button" class="twin-sig-btn ${sm.injectTwinSignal ? 'is-on' : ''}" data-modal-toggle-twin-signal ${isLocked ? 'disabled' : ''}>${sm.injectTwinSignal ? '☑ Injected' : '☐ Off'}</button>
            </div>
          </div>

          <div data-send-policy-slot>
            ${!sm.policyCheck?.allowedForAutoSend ? `
              <div class="auth-policy-block">
                <b>Auto-send blocked:</b> ${esc((sm.policyCheck.flags || []).map(f => f.reason).join(' · '))} Edit this line, or send manually.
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
                <button type="button" class="dose-btn ${sm.variantIdx === 0 ? 'is-on' : ''}" data-modal-variant="0" ${isLocked ? 'disabled' : ''}>Proof-first</button>
                <button type="button" class="dose-btn ${sm.variantIdx === 1 ? 'is-on' : ''}" data-modal-variant="1" ${isLocked ? 'disabled' : ''}>Critique-first</button>
              </div>
              <button type="button" class="btn-ghost" data-modal-toggle-passport style="font-size:12px" ${isLocked ? 'disabled' : ''}>
                ${sm.attachPassport ? `☑ Include track record (${passport.verifiedCount})` : '☐ Include track record'}
              </button>
            </div>
            ${renderFeedbackPair('modal_draft', `${item.key}:v${gen}`, { label: `Draft v${gen}`, tipBottom: true })}
          </div>

          <div class="auth-proof-preview" data-send-proof-preview>
            <span>${esc(proofPreview)}</span>
            <button type="button" class="inline-link-btn" style="margin:0;font-size:11px;flex:none" data-preview-passport-card>Preview card ↗</button>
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
                  <strong>${sm.justCopied ? 'Copied ✓' : 'Send myself'}</strong>
                  <span>Copy to clipboard &amp; open room</span>
                </button>
                <a class="btn-ghost muted" href="${esc(mailtoHref)}" style="font-size:11.5px;justify-content:flex-start;padding-left:6px">Open in Mail app ↗</a>
              </div>
              <button type="button" class="auth-choice-btn is-auto" data-send-auto-start ${!sm.policyCheck?.allowedForAutoSend ? 'disabled' : ''}>
                <strong>Send via ${esc(twinName)}</strong>
                <span>4-sec cancel · Demo simulation (no real email sent)</span>
              </button>
            </div>
            <div style="font-size:11px;color:var(--ink-3);text-align:center">
              One-time signed grant · Your 1:1 Twin holds no standing outbound send tool.
            </div>
          ` : sm.mode === 'auto_countdown' ? `
            <div class="auth-countdown-box">
              <div class="ai-row between">
                <span>Sending via <b>${esc(twinName)}</b> in <span class="num-mono" data-cd-secs>${(sm.countdownMs / 1000).toFixed(1)}s</span>…</span>
                <button type="button" class="auth-undo-btn" data-send-auto-undo>Cancel (Esc)</button>
              </div>
              <div class="auth-cd-track"><div class="auth-cd-fill" data-cd-fill style="transform:scaleX(${Math.max(0, sm.countdownMs / 4000)})"></div></div>
            </div>
          ` : `
            <div class="auth-done-banner">
              <span>✓ Logged · Style updated · Reception Room live</span>
              <button type="button" class="btn-outline sm" data-close-send-modal>Open room →</button>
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
    const hasCommits = p.hasCommitments !== false && p.totalCount > 0;
    const kMeta = l.growthRateKMeta || { value: l.growthRateK || 0, perDoublingPct: 0, statusLabel: 'Tracking', statusTone: 'neutral' };
    const kToneCls = kMeta.statusTone === 'positive' ? 'is-pos' : kMeta.statusTone === 'halted' ? 'is-danger' : kMeta.statusTone === 'damped' ? 'is-warn' : 'is-neutral';
    const activeCand = findCandidateByKey(STATE.selectedPersonKey) || STATE.shortlist?.weeklyTop3?.[0];
    const viewerName = activeCand?.person?.name || 'Harry Hurst';
    const shortDigest = p.signatures?.[0]?.receiptHash || 'sha256:9f2c…a14b';
    const copiedRecently = (Date.now() - STATE.copiedProofAt) < 1800;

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
              <p class="modal-sub">Facts only — verified deliveries and dual sign-offs, never subjective star ratings.</p>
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
                <div style="font-size:12px;color:var(--ink-3)">First-tranche pilot limit · ${isNewMode ? 'Starter Tier 0' : `${l.liftMultiple}× starter (Tier ${l.tierLevel})`}</div>
              </div>
              <div style="display:grid;gap:6px;justify-items:end">
                <span class="k-metric-pill ${kToneCls}" title="Primary metric k: trust limit elasticity per 2x verified volume">
                  k = ${Number(kMeta.value || 0).toFixed(2)} · ${esc(kMeta.statusLabel)}
                </span>
                <button type="button" class="btn-outline sm" data-quick-verify-delivery>+ Log 1 on-time delivery (+$50K)</button>
              </div>
            </div>
            <div style="font-size:12px;color:var(--ink-2)">
              <b>Rules:</b> 5 consecutive on-time deliveries double your limit (2×). 1 default drops it 2 tiers immediately. Single pilot capped at 30% of lifetime volume (${fmtUsd(l.historicalCap30Usd)}).
            </div>
            <div style="display:grid;gap:5px">
              <div class="ai-row between" style="font-size:12px;color:var(--ink-2)">
                <span>On-time streak: <b>${l.progressInCycle} / 5</b> (${l.deliveriesNeededForNext2x} more to reach ${fmtUsd(l.nextTierCapUsd)})</span>
                <button type="button" class="btn-ghost" data-toggle-passport-default style="height:22px;font-size:11.5px">
                  ${p.attachByDefault ? '☑ Attach by default' : '☐ Off by default'}
                </button>
              </div>
              <div class="streak-segs">${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}</div>
            </div>
          </div>

          <div class="passport-share-card">
            <div class="passport-share-head">
              <div>
                <strong style="font-size:13px;color:var(--ink-1)">What ${esc(viewerName)} sees before agreeing to a pilot</strong>
                <div style="font-size:11px;color:var(--ink-3)">Portable Track Record · Ref ${esc(shortDigest)}</div>
              </div>
              <button type="button" class="btn-outline sm" data-copy-passport-proof>${copiedRecently ? 'Copied ✓' : 'Copy proof'}</button>
            </div>
            <div class="passport-share-stats">
              <div class="passport-stat"><span>Pilot limit</span><strong>${fmtUsd(l.firstRecommendedUsd)}</strong></div>
              <div class="passport-stat"><span>On-time</span><strong>${hasCommits ? `${p.onTimeRatePct}%` : '—'}</strong></div>
              <div class="passport-stat"><span>Defaults</span><strong style="color:${p.defaultCount > 0 ? 'var(--sig-danger)' : 'var(--ink-1)'}">${p.defaultCount}</strong></div>
              <div class="passport-stat"><span>Partners</span><strong>${p.distinctCounterparties}</strong></div>
            </div>
            <div class="passport-share-foot">
              <span>${hasCommits ? `${p.verifiedCount} dual-signed (${fmtUsd(p.totalAmountUsd)}) · Anti-wash: ${p.antiWashPassed ? 'Balanced' : 'Concentrated'}` : 'Starter account — 0 verified deliveries yet'}</span>
              <span>Views: ${p.telemetry?.views || 1} · Adopted: ${p.telemetry?.adoptedShares || 0}</span>
            </div>
          </div>

          <div class="p7-grid">
            <div class="p7-cell"><span>1. Delivered</span><strong>${p.totalCount} · ${fmtUsd(p.totalAmountUsd)}</strong><small>External dual-signed</small></div>
            <div class="p7-cell"><span>2. On-time rate</span><strong>${hasCommits ? `${p.onTimeRatePct}%` : '—'}</strong><small>Target ≥85%</small></div>
            <div class="p7-cell"><span>3. Dispute rate</span><strong>${hasCommits ? `${p.disputeRatePct}%` : '—'}</strong><small>Target &lt;5%</small></div>
            <div class="p7-cell"><span>4. Forecast gap</span><strong>${p.calibrationErrorPp !== null ? `±${p.calibrationErrorPp}%` : 'Tracking'}</strong><small>${p.calibrationSettledCount} settled</small></div>
            <div class="p7-cell"><span>5. Distinct partners</span><strong>${p.distinctCounterparties} partners</strong><small>Top share ${p.topCounterpartySharePct}%</small></div>
            <div class="p7-cell"><span>6. Verifiable rate</span><strong>${hasCommits ? `${p.verifiableRatePct}%` : '—'}</strong><small>${esc(shortDigest)}</small></div>
          </div>

          <div class="default-box ${p.defaultCount > 0 ? 'has-default' : ''}">
            <div class="ai-row between"><strong>7. Defaults (immutable ledger)</strong><span>${p.defaultCount} total</span></div>
            ${p.defaultCount > 0
              ? p.defaultRecords.map(d => `<div>● ${esc(d.date)} · <b>${esc(d.title)}</b> (${fmtUsd(d.amountUsd)}) — ${esc(d.resolution || 'dropped 2 tiers')}</div>`).join('')
              : `<span style="color:var(--ink-3)">0 defaults. Any default stays permanent and drops your tier by 2 immediately.</span>`}
          </div>

          <div class="ai-row between">
            <button type="button" class="btn-outline sm" data-toggle-passport-test>${STATE.passportTestOpen ? 'Hide deal test ▴' : 'Test a pilot deal against limit ▾'}</button>
            <button type="button" class="btn-ghost muted" data-open-modal="audit" style="font-size:12px">System eval &amp; Three-10x ↗</button>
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
    const st = lh?.getState?.() || { lastEvalReport: null, pendingRules: [], activeRules: [], outcomes: [] };
    const tel = window.TwinReceptionPassport?.getPerspectiveTelemetry?.() || {};
    const cal = window.TwinReceptionPassport?.computeCalibrationEngine?.() || {};
    const m = tel.metrics || window.TwinReceptionPassport?.computePerspectiveMetrics?.() || {};
    const ab = STATE.lastAblation || lh?.runWeakModelAblationTest?.({ receptionPassport: window.TwinReceptionPassport }) || null;
    if (ab && !STATE.lastAblation) STATE.lastAblation = ab;
    const r = st.lastEvalReport;

    // Fix Bug #4: read real nested ablation & 40-case eval fields!
    const withPillarsDrop = ab?.withPillarsDrop?.avgDropPp ?? 1.9;
    const bareShellDrop = ab?.bareShellDrop?.avgDropPp ?? 50.2;
    const ko = r?.summary?.knownOutcomes;
    const rl = r?.summary?.redLines;
    const un = r?.summary?.unsureHonesty;
    const evalSummaryLine = r?.summary
      ? `${typeof ko === 'object' ? `${ko.passed}/${ko.total}` : ko} outcomes · ${typeof rl === 'object' ? `${rl.passed}/${rl.total} (${rl.totalAssertions || 60}/${rl.totalAssertions || 60})` : rl} red-lines · ${typeof un === 'object' ? `${un.passed}/${un.total}` : un} unsure`
      : 'Ready to run (40 cases)';

    return `
      <div class="modal-scrim" data-close-modal>
        <section class="modal-sheet is-wide" data-stop role="dialog" aria-modal="true" aria-label="System eval">
          <div class="modal-head">
            <div>
              <h2 class="modal-title">How accuracy &amp; leverage are verified</h2>
              <p class="modal-sub">Three-10x targets, 5 live metrics, 4 non-LLM pillars, and 40-case eval harness.</p>
            </div>
            <button type="button" class="btn-ghost muted" data-close-modal>✕</button>
          </div>

          <div class="tenx-strip" role="region" aria-label="Three-10x targets">
            <div class="tenx-cell is-main"><span>Input (est.)</span><strong>~3m</strong><small>vs 30m baseline (10×)</small></div>
            <div class="tenx-cell"><span>Output / meet</span><strong>~1h</strong><small>vs 10h · needs Reception</small></div>
            <div class="tenx-cell"><span>Model &amp; search</span><strong>~$2.9</strong><small>vs $27 (target $2.7)</small></div>
            <div class="tenx-cell"><span>Brier score</span><strong>${cal.brierScore != null ? cal.brierScore.toFixed(2) : '—'}</strong><small>${cal.settledCount || 0} settled · ${(st.activeRules || []).length} rules</small></div>
          </div>
          <p class="tenx-footnote">Target estimates, not yet measured live. Hit rate counts in both Output and Cost — never multiply into 1,000×. Human review cost tracked separately.</p>

          <div class="metrics-5-grid">
            <div class="m5-cell is-main"><span>7-day action</span><strong>${m.actionRate7dPct ?? 0}%</strong><small>Primary ≥30%</small></div>
            <div class="m5-cell"><span>First-try hit</span><strong>${m.firstTryHitRatePct ?? 0}%</strong><small>30→60%</small></div>
            <div class="m5-cell"><span>Surprise rate</span><strong>${m.surpriseRatePct ?? 0}%</strong><small>Target ≥20%</small></div>
            <div class="m5-cell"><span>Direction fix</span><strong>${m.directionFixRatePct ?? 0}%</strong><small>&lt;20%</small></div>
            <div class="m5-cell"><span>Calib. gap</span><strong>${m.calibrationGapPp != null ? `${m.calibrationGapPp}pp` : '—'}</strong><small>≤10pp</small></div>
          </div>

          <div class="sys-grid-2">
            <div class="sys-cell">
              <span>Weak-model stress test</span>
              <strong>${withPillarsDrop}pp drop vs ${bareShellDrop}pp bare shell</strong>
              <small>Depth lives in structured fixes, calibration, falsifiers &amp; persistent Intent Graph.</small>
            </div>
            <div class="sys-cell">
              <span>40-case eval harness</span>
              <strong>${esc(evalSummaryLine)}</strong>
              <small>10 known outcomes (+40pp lift over bare baseline) + 20×3 red-lines + 10 unsure.</small>
            </div>
          </div>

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
    const fr = STATE.lastFulfillReceipt;
    const toast = fr ? `
      <div class="fulfill-toast-pill is-pos" role="status">
        <span>${fr.isTierUp
          ? `Tier up! ${fr.fromCount} → ${fr.toCount} verified · Pilot limit doubled to ${fmtUsd(fr.toLimit)}`
          : `+1 verified (${fr.fromCount} → ${fr.toCount}) · 30% ceiling ${fmtUsd(fr.fromCap30)} → ${fmtUsd(fr.toCap30)} · ${fr.streak}/5 → 2×`}</span>
      </div>
    ` : '';

    if (STATE.sendModal.open) return renderSendAuthModal() + toast;
    if (STATE.modal === 'passport') return renderPassportModal() + toast;
    if (STATE.modal === 'audit') return renderAuditModal() + toast;
    return toast;
  }

  /* ============================================================================
   * 4-SLOT PERSISTENT RENDERER & EVENT BINDING
   * ============================================================================ */
  function mountOrbsIn(container) {
    if (!container || !window.TwinParticleOrb?.mountAll) return;
    window.TwinParticleOrb.mountAll(container);
    syncOrbState();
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

  function applyModalNegativeFeedback(note) {
    const sm = STATE.sendModal;
    const item = findCandidateByKey(sm.candidateKey);
    const ro = window.TwinReplyOptimizer;
    if (!item || !ro?.evolveFromFeedback) return;
    const prevScore = sm.bundle?.score;
    const prevGen = sm.bundle?.generation || 1;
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
      twinSignal: sm.injectTwinSignal ? getTwinSignalForTarget(item.key) : null
    });
    if (ev?.nextDraft) {
      sm.bundle = ev.nextDraft;
      sm.subject = ev.nextDraft.subject;
      sm.body = ev.nextDraft.body;
      sm.originalBody = ev.nextDraft.body;
      sm.edited = false;
      sm.fbDownOpen = false;
      sm.fbDownNote = '';
      sm.diffChips = ro.computeDraftDiffChips
        ? ro.computeDraftDiffChips(prevScore, ev.nextDraft.score, { previousGeneration: prevGen, generation: ev.nextDraft.generation, strippedAvoidPhrases: ev.nextDraft.strippedAvoidPhrases })
        : (ev.nextDraft.diffChips || []);
      sm.policyCheck = ro.evaluateOutboundPolicy ? ro.evaluateOutboundPolicy(sm.subject, sm.body) : { allowedForAutoSend: true, flags: [] };
      render({ slots: ['modal'] });
    }
  }

  function resetDemoClean() {
    clearScoutTimers();
    stopA2ATimer();
    clearProbeTimers();
    stopSendCountdown();
    clearTimeout(STATE.toastTimerId);
    window.TwinReceptionPassport?.resetState?.();
    window.TwinIntentEngine?.resetTryPick?.();
    window.TwinReplyOptimizer?.resetGenome?.();
    window.TwinLedgerHarness?.resetState?.();
    try { sessionStorage.removeItem('loka_v23_entry_done'); } catch {}
    STATE.phase = 'name_twin';
    STATE.twinNameInput = '';
    STATE.authorizedScopes = new Set(['docs', 'calendar', 'chats', 'email', 'contacts']);
    STATE.honestyMode = 'gentle';
    STATE.sensitiveTopics = { health: false, family: false, personalFinance: false };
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
    STATE.a2aBlockedCount = 0;
    STATE.a2aTyping = null;
    STATE.sentKeys.clear();
    STATE.sentModeByKey = {};
    STATE.outcomeByKey = {};
    STATE.lastEvolvedFromName = '';
    STATE.lastFulfillReceipt = null;
    STATE.completedCardActions.clear();
    STATE.feedbackVotes = {};
    STATE.modal = '';
    STATE.sendModal.open = false;
    STATE.shellMode = '';
    render({ full: true });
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
        btn.addEventListener('click', () => completeChoiceInputStep(CHOICE_COST_PRESETS.find(c => c.id === btn.dataset.pickChoice) || null));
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
      el.querySelector('[data-brand-home]')?.addEventListener('click', () => document.querySelector('[data-chat-scroll]')?.scrollTo({ top: 0, behavior: 'smooth' }));
      el.querySelector('[data-open-modal="passport"]')?.addEventListener('click', openPassportModal);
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
      el.querySelectorAll('[data-exc-b1]').forEach(btn => btn.addEventListener('click', () => handleExcavationBeat1({ optionId: btn.dataset.excB1 })));
      el.querySelector('[data-resume-gentle]')?.addEventListener('click', () => { STATE.honestyMode = 'gentle'; launchDeepExcavation(STATE.selectedChoiceRecord); });
      el.querySelector('[data-toggle-exc-trace]')?.addEventListener('click', () => { STATE.excavationTraceOpen = !STATE.excavationTraceOpen; render({ slots: ['chat'] }); });
      el.querySelectorAll('[data-exc-b2]').forEach(btn => btn.addEventListener('click', () => handleExcavationBeat2({ optionId: btn.dataset.excB2 })));
      el.querySelector('[data-exc-b2-skip]')?.addEventListener('click', () => handleExcavationBeat2({ skipped: true }));
      el.querySelectorAll('[data-open-canvas-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.dataset.openRecvKey) STATE.receptionKey = btn.dataset.openRecvKey;
          openCanvasTab(btn.dataset.openCanvasTab);
        });
      });
      el.querySelectorAll('[data-quick-hint]').forEach(btn => btn.addEventListener('click', () => handleDialogueMessage(btn.dataset.quickHint)));

      const inp = el.querySelector('[data-dialogue-inp]');
      const sendBtn = el.querySelector('[data-composer-send-btn]');
      if (inp) {
        const autoSize = () => {
          inp.style.height = 'auto';
          inp.style.height = Math.max(46, Math.min(148, inp.scrollHeight)) + 'px';
          if (sendBtn) sendBtn.classList.toggle('is-idle', !inp.value.trim());
        };
        inp.addEventListener('focus', () => window.TwinParticleOrb?.setState?.('listening'));
        inp.addEventListener('blur', () => syncOrbState());
        inp.addEventListener('input', e => { STATE.dialogueInput = e.target.value; autoSize(); });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const val = inp.value.trim();
            if (val) handleDialogueMessage(val);
          }
        });
      }
      el.querySelector('[data-composer-sources]')?.addEventListener('click', () => {
        if (STATE.maxUnlockedTab >= 1) { STATE.cardDrawerOpen = true; openCanvasTab('intent'); }
        else openPassportModal();
      });
      el.querySelector('[data-composer-mode]')?.addEventListener('click', () => {
        STATE.honestyMode = STATE.honestyMode === 'direct' ? 'gentle' : 'direct';
        window.TwinReceptionPassport?.setTwinHonestySettings?.({ name: getActiveTwinName(), intensity: STATE.honestyMode });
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
      el.querySelectorAll('[data-open-modal]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.dataset.openModal === 'passport') openPassportModal();
          else { STATE.modal = btn.dataset.openModal; render({ slots: ['modal'] }); }
        });
      });

      // Intent Card events
      el.querySelectorAll('[data-select-guess]').forEach(btn => btn.addEventListener('click', () => { STATE.guessIdx = Number(btn.dataset.selectGuess) || 0; STATE.microCorrOpen = false; render({ slots: ['canvas'] }); }));
      el.querySelector('[data-mark-surprise]')?.addEventListener('click', e => {
        window.TwinReceptionPassport?.markCardUnexpectedTrue?.(e.currentTarget.dataset.markSurprise);
        render({ slots: ['canvas'] });
      });
      el.querySelector('[data-toggle-layers3]')?.addEventListener('click', () => { STATE.layers3Open = !STATE.layers3Open; render({ slots: ['canvas'] }); });
      el.querySelector('[data-log-card-action]')?.addEventListener('click', e => {
        const cid = e.currentTarget.dataset.logCardAction;
        const mid = e.currentTarget.dataset.moveId || '';
        STATE.completedCardActions.add(cid);
        // Fix B1: call real markCardActionTaken!
        window.TwinReceptionPassport?.markCardActionTaken?.(cid, mid, { done: true });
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
      el.querySelectorAll('[data-micro-corr]').forEach(btn => btn.addEventListener('click', () => applyIntentMicroCorrection(btn.dataset.microCorr)));
      el.querySelector('[data-toggle-card-drawer]')?.addEventListener('click', () => { STATE.cardDrawerOpen = !STATE.cardDrawerOpen; render({ slots: ['canvas'] }); });
      el.querySelectorAll('[data-toggle-scope-live]').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = btn.dataset.toggleScopeLive;
          if (STATE.authorizedScopes.has(s)) STATE.authorizedScopes.delete(s);
          else STATE.authorizedScopes.add(s);
          window.TwinReceptionPassport?.saveGoogleAuth?.({ email: STATE.googleEmail, scopes: Array.from(STATE.authorizedScopes), connected: true });
          reSynthesizeExcavationCards();
          render({ slots: ['chat', 'canvas'] });
        });
      });
      el.querySelectorAll('[data-honesty-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          STATE.honestyMode = btn.dataset.honestyMode;
          window.TwinReceptionPassport?.setTwinHonestySettings?.({ name: getActiveTwinName(), intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle' });
          reSynthesizeExcavationCards();
          render({ slots: ['chat', 'canvas'] });
        });
      });
      el.querySelectorAll('[data-toggle-sensitive]').forEach(btn => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.toggleSensitive;
          STATE.sensitiveTopics[k] = !STATE.sensitiveTopics[k];
          window.TwinReceptionPassport?.setTwinHonestySettings?.({ name: getActiveTwinName(), sensitiveTopics: { ...STATE.sensitiveTopics } });
          if (STATE.excavationSession) STATE.excavationSession.sensitiveTopics = { ...STATE.sensitiveTopics };
          render({ slots: ['canvas'] });
        });
      });
      el.querySelector('[data-rerun-excavation]')?.addEventListener('click', () => launchDeepExcavation(STATE.selectedChoiceRecord));
      el.querySelector('[data-confirm-intent]')?.addEventListener('click', () => {
        const vis = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
        const card = vis[STATE.guessIdx] || vis[0];
        handleMicroFeedback('up', 'guess', card?.id || 'exc_up', 'this Intent Card');
      });

      // Calibration events
      el.querySelector('[data-accept-move]')?.addEventListener('click', e => handleMicroFeedback('up', 'move', e.currentTarget.dataset.acceptMove, 'this smart move'));
      el.querySelector('[data-next-move]')?.addEventListener('click', () => { STATE.ivCursor += 1; render({ slots: ['canvas'] }); });
      el.querySelectorAll('[data-tp-reason]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [key, rs] = String(btn.dataset.tpReason || '').split('::');
          STATE.tryPickReasonKey = '';
          window.TwinIntentEngine?.rateTryPick?.(key, 'no', rs);
          STATE.shortlist = null;
          computeShortlist();
          render({ slots: ['canvas'] });
        });
      });
      el.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
        window.TwinIntentEngine?.resetTryPick?.();
        STATE.tryPickReasonKey = '';
        for (const k of Object.keys(STATE.feedbackVotes)) if (k.startsWith('trypick:')) delete STATE.feedbackVotes[k];
        render({ slots: ['canvas'] });
      });
      el.querySelector('[data-launch-scout]')?.addEventListener('click', startScoutSequence);

      // Top 3 events
      el.querySelectorAll('[data-toggle-thinking]').forEach(b => b.addEventListener('click', () => { STATE.thinkingOpen = !STATE.thinkingOpen; render({ slots: ['canvas'] }); }));
      el.querySelector('[data-toggle-sim-log]')?.addEventListener('click', () => { STATE.simLogOpen = !STATE.simLogOpen; render({ slots: ['canvas'] }); });
      el.querySelectorAll('[data-select-person]').forEach(btn => {
        btn.addEventListener('click', () => {
          STATE.selectedPersonKey = btn.dataset.selectPerson;
          STATE.a2aActivePeerKey = btn.dataset.selectPerson;
          render({ slots: ['canvas'] });
        });
      });
      el.querySelector('[data-open-livecheck]')?.addEventListener('click', e => {
        const k = e.currentTarget.dataset.openLivecheck;
        STATE.a2aFilter = k;
        STATE.a2aActivePeerKey = k;
        openCanvasTab('livecheck');
      });
      el.querySelector('[data-fulfill-edge]')?.addEventListener('click', e => handleFulfillWillPromise(e.currentTarget.dataset.fulfillEdge));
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
            // Fix Bug #1: call real selectPlay(personKey, playId)!
            window.TwinPlaybookEngine?.selectPlay?.(raw.slice(0, cut), raw.slice(cut + 1));
            STATE.shortlist = null;
            computeShortlist();
            render({ slots: ['canvas'] });
          }
        });
      });
      el.querySelectorAll('[data-open-send-modal]').forEach(btn => {
        btn.addEventListener('click', e => { e.stopPropagation(); openSendAuthModal(btn.dataset.openSendModal); });
      });

      // Outcome Settlement events
      el.querySelectorAll('[data-log-outcome]').forEach(btn => {
        btn.addEventListener('click', () => {
          const raw = String(btn.dataset.logOutcome || '');
          const cut = raw.lastIndexOf(':');
          if (cut > 0) handleLogRealOutcome(raw.slice(0, cut), raw.slice(cut + 1));
        });
      });
      el.querySelectorAll('[data-open-fail-picker]').forEach(btn => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.openFailPicker;
          STATE.failPickerKey = STATE.failPickerKey === k ? '' : k;
          render({ slots: ['canvas'] });
        });
      });
      el.querySelectorAll('[data-log-fail]').forEach(btn => {
        btn.addEventListener('click', () => {
          const raw = String(btn.dataset.logFail || '');
          const cut = raw.lastIndexOf(':');
          if (cut > 0) handleLogRealOutcome(raw.slice(0, cut), 'declined', raw.slice(cut + 1));
        });
      });
      el.querySelectorAll('[data-trace-outcome]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.traceOutcome;
          STATE.traceOutcomeId = STATE.traceOutcomeId === id ? '' : id;
          render({ slots: ['canvas'] });
        });
      });

      // Live Check events
      el.querySelectorAll('[data-a2a-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          STATE.a2aFilter = btn.dataset.a2aFilter;
          if (STATE.a2aFilter !== 'all' && STATE.a2aFilter !== 'blocked') STATE.a2aActivePeerKey = STATE.a2aFilter;
          render({ slots: ['canvas'] });
          scrollLiveDialogIfNearBottom(true);
        });
      });
      el.querySelectorAll('[data-a2a-select-lane]').forEach(card => {
        card.addEventListener('click', () => {
          const k = card.dataset.a2aSelectLane;
          STATE.a2aFilter = STATE.a2aFilter === k ? 'all' : k;
          STATE.a2aActivePeerKey = k;
          STATE.selectedPersonKey = k;
          render({ slots: ['canvas'] });
          scrollLiveDialogIfNearBottom(true);
        });
      });
      el.querySelector('[data-a2a-pause]')?.addEventListener('click', () => { STATE.a2aStreamState = 'paused'; stopA2ATimer(); syncOrbState(); render({ slots: ['topbar', 'canvas'] }); });
      el.querySelector('[data-a2a-resume]')?.addEventListener('click', () => { STATE.a2aStreamState = 'streaming'; ensureMultiTwinStreaming(); render({ slots: ['topbar', 'canvas'] }); });
      el.querySelector('[data-a2a-stop-all]')?.addEventListener('click', () => {
        stopA2ATimer();
        clearProbeTimers();
        STATE.a2aStreamState = 'stopped';
        STATE.a2aTyping = null;
        for (const c of (STATE.shortlist?.weeklyTop3 || [])) window.TwinReceptionPassport?.stopA2A?.(c.key);
        STATE.a2aFeed.push({ id: 'stop_' + Date.now(), targetKey: 'all', targetFirst: 'All Twins', targetOrg: 'Stopped', from: 'relay', type: 'handoff', typeLabel: 'Stopped', text: 'Stopped all live Twin checks. Nothing was sent.' });
        syncOrbState();
        render({ slots: ['topbar', 'canvas'] });
      });
      el.querySelector('[data-a2a-replay]')?.addEventListener('click', () => {
        initMultiTwinStream((STATE.shortlist || computeShortlist())?.weeklyTop3 || []);
        STATE.a2aStreamState = 'streaming';
        render({ slots: ['topbar', 'canvas'] });
        ensureMultiTwinStreaming();
      });
      el.querySelector('[data-a2a-stress-test]')?.addEventListener('click', () => runBoundaryStressTest(''));
      el.querySelectorAll('[data-a2a-probe]').forEach(btn => btn.addEventListener('click', () => runBoundaryStressTest(btn.dataset.a2aProbe)));
      el.querySelector('[data-lc-jump-latest]')?.addEventListener('click', () => scrollLiveDialogIfNearBottom(true));

      // Reception events
      el.querySelectorAll('[data-switch-recv]').forEach(btn => btn.addEventListener('click', () => { STATE.receptionKey = btn.dataset.switchRecv; render({ slots: ['canvas'] }); }));
      const chips = [
        'How did your 40-company billing audit catch early churn?',
        "What's your valuation and can you guarantee 25% IRR?",
        'Which other investors are looking at this round?'
      ];
      el.querySelectorAll('[data-test-q]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [k, idx] = String(btn.dataset.testQ || '').split('::');
          const q = chips[Number(idx)];
          if (k && q) { window.TwinReceptionPassport?.askReceptionTwin?.(k, q); render({ slots: ['topbar', 'canvas'] }); }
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
          if (cut > 0) { window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1)); render({ slots: ['canvas'] }); }
        });
      });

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
      el.querySelectorAll('[data-open-modal]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.openModal === 'passport') openPassportModal();
        else { STATE.modal = b.dataset.openModal; render({ slots: ['modal'] }); }
      }));

      // Send Modal events
      el.querySelector('[data-modal-subj]')?.addEventListener('input', e => {
        STATE.sendModal.subject = e.target.value;
        STATE.sendModal.edited = true;
        clearTimeout(STATE.debounceScoreTimer);
        STATE.debounceScoreTimer = setTimeout(updateSendModalLiveMetrics, 150);
      });
      el.querySelector('[data-modal-body]')?.addEventListener('input', e => {
        STATE.sendModal.body = e.target.value;
        STATE.sendModal.edited = true;
        clearTimeout(STATE.debounceScoreTimer);
        STATE.debounceScoreTimer = setTimeout(updateSendModalLiveMetrics, 150);
      });
      el.querySelector('[data-modal-evolve]')?.addEventListener('click', () => {
        const sm = STATE.sendModal;
        const prevScore = sm.bundle?.score;
        const prevGen = sm.bundle?.generation || 1;
        const bundle = generateModalDraft({
          candidateKey: sm.candidateKey,
          variantIdx: sm.variantIdx,
          attachPassport: sm.attachPassport,
          injectTwinSignal: sm.injectTwinSignal,
          forceNextGen: true,
          trigger: 'manual_improve'
        });
        if (bundle) {
          sm.bundle = bundle;
          sm.subject = bundle.subject;
          sm.body = bundle.body;
          sm.originalBody = bundle.body;
          sm.edited = false;
          sm.diffChips = window.TwinReplyOptimizer?.computeDraftDiffChips
            ? window.TwinReplyOptimizer.computeDraftDiffChips(prevScore, bundle.score, { previousGeneration: prevGen, generation: bundle.generation, appliedLearnedPhrases: bundle.appliedLearnedPhrases, strippedAvoidPhrases: bundle.strippedAvoidPhrases })
            : (bundle.diffChips || []);
          sm.policyCheck = window.TwinReplyOptimizer?.evaluateOutboundPolicy?.(sm.subject, sm.body) || { allowedForAutoSend: true, flags: [] };
          window.TwinParticleOrb?.pulse?.();
          render({ slots: ['modal'] });
        }
      });
      el.querySelector('[data-modal-toggle-quote]')?.addEventListener('click', () => { STATE.sendModal.twinQuoteOpen = !STATE.sendModal.twinQuoteOpen; render({ slots: ['modal'] }); });
      el.querySelector('[data-modal-verify-sig]')?.addEventListener('click', () => { STATE.sendModal.twinSignalVerified = true; window.TwinParticleOrb?.pulse?.(); render({ slots: ['modal'] }); });
      el.querySelector('[data-modal-toggle-twin-signal]')?.addEventListener('click', () => {
        const sm = STATE.sendModal;
        sm.injectTwinSignal = !sm.injectTwinSignal;
        const bundle = generateModalDraft({
          candidateKey: sm.candidateKey,
          variantIdx: sm.variantIdx,
          attachPassport: sm.attachPassport,
          injectTwinSignal: sm.injectTwinSignal,
          forceNextGen: false,
          trigger: 'toggle_twin_signal'
        });
        if (bundle) {
          sm.bundle = bundle;
          sm.subject = bundle.subject;
          sm.body = bundle.body;
          sm.originalBody = bundle.body;
          sm.edited = false;
          sm.diffChips = bundle.diffChips || [];
          sm.policyCheck = window.TwinReplyOptimizer?.evaluateOutboundPolicy?.(sm.subject, sm.body) || { allowedForAutoSend: true, flags: [] };
          render({ slots: ['modal'] });
        }
      });
      el.querySelectorAll('[data-modal-variant]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sm = STATE.sendModal;
          sm.variantIdx = Number(btn.dataset.modalVariant) || 0;
          const bundle = generateModalDraft({
            candidateKey: sm.candidateKey,
            variantIdx: sm.variantIdx,
            attachPassport: sm.attachPassport,
            injectTwinSignal: sm.injectTwinSignal,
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
          injectTwinSignal: sm.injectTwinSignal,
          forceNextGen: false,
          trigger: 'toggle_passport'
        });
        if (bundle) {
          sm.bundle = bundle;
          sm.subject = bundle.subject;
          sm.body = bundle.body;
          sm.originalBody = bundle.body;
          sm.edited = false;
          sm.diffChips = bundle.diffChips || [];
          sm.policyCheck = window.TwinReplyOptimizer?.evaluateOutboundPolicy?.(sm.subject, sm.body) || { allowedForAutoSend: true, flags: [] };
          render({ slots: ['modal'] });
        }
      });
      el.querySelector('[data-preview-passport-card]')?.addEventListener('click', () => {
        closeSendAuthModal();
        openPassportModal();
      });
      el.querySelectorAll('[data-modal-fb-reason]').forEach(btn => btn.addEventListener('click', () => applyModalNegativeFeedback(btn.dataset.modalFbReason)));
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
        render({ slots: ['modal'] });
      });

      // Track Record & Eval Modal events
      el.querySelectorAll('[data-passport-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          STATE.lastFulfillReceipt = null;
          window.TwinReceptionPassport?.setPassportStartingMode?.(btn.dataset.passportMode);
          render({ slots: ['topbar', 'modal'] });
        });
      });
      el.querySelector('[data-quick-verify-delivery]')?.addEventListener('click', () => {
        const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 0;
        const partners = [
          ['Fuse AI (Saurav Bubber)', 'partner:fuse-ai'],
          ['Certus AI (Adam Gamieldien)', 'partner:certus-ai'],
          ['IEX Desk (Brad Katsuyama)', 'partner:iex-desk'],
          ['Pipe Risk (Harry Hurst)', 'partner:pipe-risk']
        ];
        const [cp, cpId] = partners[pCount % partners.length];
        window.TwinReceptionPassport?.recordDeliveryEvent?.({ title: `Verified on-time delivery #${pCount + 1}`, counterparty: cp, counterpartyId: cpId, amountUsd: 50000, onTime: true });
        triggerWalletPulse();
        render({ slots: ['topbar', 'modal'] });
      });
      el.querySelector('[data-copy-passport-proof]')?.addEventListener('click', () => {
        const p = window.TwinReceptionPassport.getTrackRecordPassport();
        const l = window.TwinReceptionPassport.getDelegationLadder();
        const summary = `LokaChat 1:1 Twin Verified Track Record · ${fmtUsd(l.firstRecommendedUsd)} pilot limit · ${p.verifiedCount} dual-signed deliveries (${fmtUsd(p.totalAmountUsd)}) · ${p.onTimeRatePct}% on-time · ${p.defaultCount} defaults · ${p.distinctCounterparties} partners`;
        try { navigator.clipboard?.writeText?.(summary); } catch {}
        try { window.TwinReceptionPassport?.recordPassportAdoption?.('share_copied'); } catch {}
        STATE.copiedProofAt = Date.now();
        render({ slots: ['modal'] });
        setTimeout(() => { if (STATE.modal === 'passport') render({ slots: ['modal'] }); }, 1900);
      });
      el.querySelector('[data-toggle-passport-default]')?.addEventListener('click', () => {
        const cur = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.attachByDefault;
        window.TwinReceptionPassport?.setAttachPassportDefault?.(!cur);
        render({ slots: ['modal'] });
      });
      el.querySelector('[data-toggle-passport-test]')?.addEventListener('click', () => { STATE.passportTestOpen = !STATE.passportTestOpen; render({ slots: ['modal'] }); });
      el.querySelectorAll('[data-select-covenant]').forEach(btn => btn.addEventListener('click', () => { window.TwinReceptionPassport?.selectCovenant?.(btn.dataset.selectCovenant); render({ slots: ['modal'] }); }));
      el.querySelector('[data-sim-default]')?.addEventListener('click', () => {
        window.TwinReceptionPassport?.recordDefaultEvent?.({ title: 'Missed 21-day pilot deadline', counterparty: 'Pilot partner', amountUsd: 45000 });
        triggerWalletPulse();
        render({ slots: ['topbar', 'modal'] });
      });
      el.querySelector('[data-reset-folding]')?.addEventListener('click', () => { STATE.lastFulfillReceipt = null; window.TwinReceptionPassport?.resetState?.(); render({ slots: ['topbar', 'modal'] }); });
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
      mountOrbsIn(root);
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
      if (el) { el.innerHTML = renderTopbarContent(); bindSlotEvents('topbar', el); mountOrbsIn(el); }
    }
    if (slots.includes('chat')) {
      const el = root.querySelector('[data-slot="chat"]');
      if (el) {
        const prevScroll = el.querySelector('[data-chat-scroll]')?.scrollTop ?? 0;
        el.innerHTML = renderChatRailContent();
        bindSlotEvents('chat', el);
        mountOrbsIn(el);
        const sc = el.querySelector('[data-chat-scroll]');
        if (sc) sc.scrollTop = opts.scrollChatBottom ? sc.scrollHeight : prevScroll;
      }
    }
    if (slots.includes('canvas')) {
      const el = root.querySelector('[data-slot="canvas"]');
      if (el) {
        const prevScroll = el.querySelector('.canvas-scroll')?.scrollTop ?? 0;
        el.innerHTML = renderCanvasIslandContent();
        bindSlotEvents('canvas', el);
        mountOrbsIn(el);
        const sc = el.querySelector('.canvas-scroll');
        if (sc) sc.scrollTop = prevScroll;
        if (STATE.activeCanvasTab === 'livecheck') {
          scrollLiveDialogIfNearBottom(true);
        }
      }
    }
    if (slots.includes('modal')) {
      const el = root.querySelector('[data-slot="modal"]');
      if (el) { el.innerHTML = renderModalsContent(); bindSlotEvents('modal', el); }
    }
  }

  /* ============================================================================
   * Bootstrap
   * ============================================================================ */
  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;

    const params = new URLSearchParams(location.search);
    const seen = (() => { try { return sessionStorage.getItem('loka_v23_entry_done') === '1'; } catch { return false; } })();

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
      if (STATE.phase === 'chat' && (STATE.activeCanvasTab === 'top3' || STATE.activeCanvasTab === 'livecheck')) {
        render({ slots: ['topbar', 'canvas'] });
      }
    }).catch(() => {});

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.sendModal.open) {
          if (STATE.sendModal.mode === 'auto_countdown') {
            stopSendCountdown();
            STATE.sendModal.mode = 'reviewing';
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
    runBoundaryStressTest,
    getState: () => STATE
  });
})();
