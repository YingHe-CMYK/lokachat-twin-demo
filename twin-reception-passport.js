/* Unified 3-Doc Engine:
 * 1. Perspective (透视 1.0): AI-First Guess Cards (Mid + Upward Deep Gap) & Structured Correction Loop (direction / timing / size) + Intensity Dial (gentle / direct)
 * 2. Folding (折叠 1.0): Portable Verifiable Track Record Passport (deliveries, on-time rate, counterparties, disputes, calibration, trust tier — zero star-rating inflation)
 * 3. Reception & Handoff (分身找人 1.0 Step 6 & Step 7): Invite-only Reception Twin (fixed AI disclosure, approved versioned materials, automatic boundary escalation, Direct-to-Owner / Delete / DNC) + Pre-Meeting One-Pager
 * Dual-mode: Browser (window.TwinReceptionPassport) + Node.js (module.exports)
 */
(function (root, factory) {
  const api = factory(typeof window !== 'undefined' ? window : globalThis);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TwinReceptionPassport = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (globalScope) {
  const STORAGE_KEY = 'loka-twin-perspective-reception-v1';

  const APPROVED_MATERIALS = [
    {
      id: 'mat_cohort',
      version: 'Approved Brief v1.4',
      title: '40-Company Recurring Billing Cohort Audit',
      keywords: ['cohort', 'billing', 'default', 'adverse', 'data', 'underwrit', '40', 'benchmark', 'risk', 'model'],
      answer: 'We audited 40 recurring-revenue SaaS billing cohorts over 18 months. Default clustering concentrated in sub-$2M accounts with >18% annual churn; adding live payment-rail verification cut adverse selection by 62% in backtesting.'
    },
    {
      id: 'mat_team',
      version: 'Approved Brief v1.4',
      title: 'Team Operating Track Record',
      keywords: ['team', 'founder', 'background', 'experience', 'built', 'worked', 'together', 'track record', 'who'],
      answer: 'The core team previously built real-time billing verification and B2B liquidity rails. Full line-item operating references (including one past underwriting call we got wrong) are shared in the 1-page packet ahead of meeting 1.'
    },
    {
      id: 'mat_pilot',
      version: 'Approved Brief v1.4',
      title: 'Pilot Tranche Structure & Reporting',
      keywords: ['pilot', 'tranche', 'how it works', 'settlement', 'verify', 'structure', 'process', 'timeline', 'days'],
      answer: 'Initial verification runs as a bounded 21-day pilot with direct read-only billing telemetry and weekly cohort reporting, allowing your risk team to inspect raw behavior before any larger allocation.'
    },
    {
      id: 'mat_passport',
      version: 'Verified Record v1.0',
      title: 'Verifiable Track Record & Fulfillments',
      keywords: ['record', 'passport', 'trust', 'proof', 'deliver', 'promise', 'counterparty', 'reference'],
      answer: 'Every shared benchmark and prior counterparty delivery is logged with timestamped provenance and independent counterparty verification (0 disputes on record).'
    }
  ];

  const FIXED_AI_DISCLOSURE = 'Hi — I’m an AI Twin representing the founder. I only answer from approved materials, never quote valuation, terms, or commitments, and the founder sees this chat.';

  const DEFAULT_COVENANTS = [
    {
      id: 'cov_pilot_21d',
      title: '21-Day Recurring Billing Cohort Pilot',
      counterparty: 'Harry Hurst · Pipe',
      amountUsd: 75000,
      naturalAsk: 'Run a bounded 21-day billing telemetry pilot before institutional allocation.',
      deadlineDays: 21,
      predicateTemplate: [
        { id: 'p_deliverable', label: 'Deliverable hash', condition: 'Read-only billing feed + 40-cohort decay CSV uploaded (SHA-256 logged)', verifiable: true },
        { id: 'p_deadline', label: 'Deadline UTC', condition: 'Delivered <= T+21d 23:59 UTC (auto-timestamped)', verifiable: true },
        { id: 'p_signoff', label: 'Dual sign-off', condition: 'Counterparty (Pipe risk desk) + Verifier (RevRisk Labs) sign completion receipt', verifiable: true },
        { id: 'p_dispute', label: 'Dispute window', condition: '0 formal disputes opened within 72h post-delivery window', verifiable: true }
      ]
    },
    {
      id: 'cov_anomaly_memo',
      title: 'Cleaned 40-Cohort Anomaly Memo',
      counterparty: 'Will Davis · KSD Capital',
      amountUsd: 25000,
      naturalAsk: 'Deliver the cleaned anomaly sheet with zero ask attached to unlock warm intro.',
      deadlineDays: 3,
      predicateTemplate: [
        { id: 'p_deliverable', label: 'Deliverable hash', condition: '1-page anomaly sheet covering 3 adverse-selection traps attached', verifiable: true },
        { id: 'p_deadline', label: 'Deadline UTC', condition: 'Delivered <= T+3d 23:59 UTC', verifiable: true },
        { id: 'p_signoff', label: 'Dual sign-off', condition: 'Will Davis confirms receipt + Graph segment seg_fulfill logged', verifiable: true },
        { id: 'p_dispute', label: 'Dispute window', condition: '0 factual accuracy disputes within 48h', verifiable: true }
      ]
    },
    {
      id: 'cov_anchor_tranche',
      title: 'First Institutional Underwriting Tranche',
      counterparty: 'Institutional Credit Desk',
      amountUsd: 180000,
      naturalAsk: 'Execute first institutional receivables tranche under verified underwriting rules.',
      deadlineDays: 45,
      predicateTemplate: [
        { id: 'p_deliverable', label: 'Deliverable hash', condition: 'Signed underwriting audit + live escrow telemetry active', verifiable: true },
        { id: 'p_deadline', label: 'Deadline UTC', condition: 'First settlement completed <= T+45d 23:59 UTC', verifiable: true },
        { id: 'p_signoff', label: 'Dual sign-off', condition: 'Buyer desk + Independent auditor dual cryptographic sign-off', verifiable: true },
        { id: 'p_dispute', label: 'Dispute window', condition: '0 settlement discrepancies within 5 business days', verifiable: true }
      ]
    }
  ];

  function safeStorageGet(key) {
    try {
      if (globalScope && globalScope.localStorage) {
        return JSON.parse(globalScope.localStorage.getItem(key) || 'null');
      }
    } catch {}
    return null;
  }

  function safeStorageSet(key, val) {
    try {
      if (globalScope && globalScope.localStorage) {
        globalScope.localStorage.setItem(key, JSON.stringify(val));
      }
    } catch {}
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  /* ============================================================================
   * PILLAR 2: CONFIDENCE CALIBRATION ENGINE (《透视 1.0》把握度校准)
   * Tracks exAnteProbPct / rawModelProbPct / calibratedProbPct / outcome / settledAt
   * Computes mean signed bias, MAE, and Brier Score; applies systematic shrinkage
   * clamp(signedBias * 0.65, -20, +20) whenever settledCount >= 2.
   * ============================================================================ */
  function computeCalibrationEngine(entriesOverride = null) {
    const entries = Array.isArray(entriesOverride)
      ? entriesOverride
      : (readState()?.perspective?.calibrationLedger || []);
    const settled = entries.filter(e => e && (e.outcome === 0 || e.outcome === 1));

    if (!settled.length) {
      return {
        settledCount: 0,
        avgRawProbPct: null,
        avgExAntePct: null,
        realizedHitRatePct: null,
        signedBiasPp: 0,
        rawSignedBiasPp: 0,
        maePp: null,
        calibrationErrorPp: null,
        brierScore: null,
        rawBrierScore: null,
        shrinkagePp: 0,
        calibrationActive: false,
        direction: 'uncalibrated'
      };
    }

    const n = settled.length;
    const avgRaw = settled.reduce((s, e) => s + Number(e.rawModelProbPct ?? e.exAnteProbPct ?? 50), 0) / n;
    const avgExAnte = settled.reduce((s, e) => s + Number(e.exAnteProbPct ?? e.calibratedProbPct ?? e.rawModelProbPct ?? 50), 0) / n;
    const realizedPct = (settled.reduce((s, e) => s + Number(e.outcome), 0) / n) * 100;

    const signedBiasPp = Number((avgExAnte - realizedPct).toFixed(2));
    const rawSignedBiasPp = Number((avgRaw - realizedPct).toFixed(2));
    const maePp = Number((settled.reduce((s, e) => {
      const p = Number(e.exAnteProbPct ?? e.calibratedProbPct ?? e.rawModelProbPct ?? 50);
      return s + Math.abs(p - (Number(e.outcome) * 100));
    }, 0) / n).toFixed(2));
    const calibrationErrorPp = Number(Math.abs(avgExAnte - realizedPct).toFixed(2));

    const brierScore = Number((settled.reduce((s, e) => {
      const p = Number(e.exAnteProbPct ?? e.calibratedProbPct ?? e.rawModelProbPct ?? 50) / 100;
      return s + Math.pow(p - Number(e.outcome), 2);
    }, 0) / n).toFixed(4));
    const rawBrierScore = Number((settled.reduce((s, e) => {
      const p = Number(e.rawModelProbPct ?? e.exAnteProbPct ?? 50) / 100;
      return s + Math.pow(p - Number(e.outcome), 2);
    }, 0) / n).toFixed(4));

    const calibrationActive = n >= 2;
    const shrinkagePp = calibrationActive ? clamp(Number((signedBiasPp * 0.65).toFixed(2)), -20, 20) : 0;

    return {
      settledCount: n,
      avgRawProbPct: Number(avgRaw.toFixed(2)),
      avgExAntePct: Number(avgExAnte.toFixed(2)),
      realizedHitRatePct: Number(realizedPct.toFixed(2)),
      signedBiasPp,
      rawSignedBiasPp,
      maePp,
      calibrationErrorPp,
      brierScore,
      rawBrierScore,
      shrinkagePp,
      calibrationActive,
      direction: !calibrationActive
        ? 'warming_up'
        : shrinkagePp > 0.5
          ? 'overconfident_shrink_down'
          : shrinkagePp < -0.5
            ? 'underconfident_lift_up'
            : 'well_calibrated'
    };
  }

  function calibrateProbability(rawProbPct, entriesOverride = null) {
    const raw = clamp(Math.round(Number(rawProbPct) || 50), 5, 95);
    const cal = computeCalibrationEngine(entriesOverride);
    const shrinkagePp = cal.calibrationActive ? cal.shrinkagePp : 0;
    const calibratedProbPct = clamp(Math.round(raw - shrinkagePp), 5, 95);
    return {
      rawProbPct: raw,
      rawModelProbPct: raw,
      calibratedProbPct,
      exAnteProbPct: calibratedProbPct,
      shrinkagePp,
      calibrationAdjustmentPp: calibratedProbPct - raw,
      calibrationActive: cal.calibrationActive,
      settledCount: cal.settledCount
    };
  }

  /* Synthesize up to 3 Perspective Guess Cards (《透视 1.0》: 每次不超过3张 · 表层不抢 · 主攻中层与温和向上深层落差 · Muse-level First Read) */
  function buildPerspectiveCards(round = 1, intensity = 'gentle', corrections = [], intent = null, { calibrationLedger = null, nowMs = Date.now() } = {}) {
    const want = intent?.want || 'An operator or institutional buyer who has actually underwritten recurring-revenue bids firsthand.';
    const floor = Number(intent?.minDealFloorM || 5);
    const hasDirCorrection = corrections.some(c => c.axis === 'direction');
    const hasTimingCorrection = corrections.some(c => c.axis === 'timing');
    const hasSizeCorrection = corrections.some(c => c.axis === 'size');
    const lastNote = corrections[0]?.note || '';

    const roundBoost = Math.min(24, (round - 1) * 9);
    const DAY_MS = 86400 * 1000;

    const rawMid = Math.min(91, 66 + roundBoost);
    const rawDeep = Math.min(84, 58 + roundBoost);
    const rawRoute = Math.min(88, 71 + roundBoost);

    const calMid = calibrateProbability(rawMid, calibrationLedger || []);
    const calDeep = calibrateProbability(rawDeep, calibrationLedger || []);
    const calRoute = calibrateProbability(rawRoute, calibrationLedger || []);

    const midId = `pg_mid_r${round}`;
    const deepId = `pg_deep_upward_r${round}`;
    const routeId = `pg_timing_route_r${round}`;

    const midFalsifierText = 'Fewer than four of five calibration picks feel worth meeting.';
    const deepFalsifierText = 'Two buyers review the one-page audit and neither asks a follow-up question within two weeks.';
    const routeFalsifierText = 'Will doesn’t respond within two weeks of receiving the sheet — then switch to a direct operator route.';

    const cards = [
      {
        id: midId,
        layer: 'mid',
        layerLabel: 'First read',
        linkedGraphNodeId: 'ig_want_primary',
        headline: hasDirCorrection && lastNote
          ? lastNote
          : 'You’re not looking for another pitch-deck investor — you want an operator who has actually underwritten recurring-revenue bids and reads raw billing cohorts like a P&L.',
        observation: hasDirCorrection && lastNote
          ? 'Updated from your last note — Nora is re-scoring the shortlist against this sharper line.'
          : 'Over the last six weeks, you quietly inspected two buyer profiles and closed both tabs without sending a single cold note.',
        canonicalWant: hasDirCorrection && lastNote ? lastNote : want,
        guess: hasDirCorrection && lastNote ? lastNote : want,
        evidence: 'From six weeks of underwriting traces and two buyer profiles you studied closely without cold-messaging.',
        surfaceVsReal: {
          surface: '“Find fintech investors or SaaS advisors for my recurring-revenue platform.”',
          real: hasDirCorrection && lastNote
            ? lastNote
            : 'An operator who has personally underwritten recurring-revenue bids and reads raw billing decay before ever opening a pitch deck.'
        },
        optimizingFor: 'Underwriting truth per hour — cutting 10 hours of polite advisor coffee chats down to 1 high-conviction operator who can spot where your billing cohorts actually break.',
        signals: [
          {
            source: 'Behavioral trace · 6 weeks',
            detail: 'Opened two institutional buyer profiles, inspected their past recurring-revenue bids, and closed both tabs with 0 cold messages sent.'
          },
          {
            source: 'Revealed choice cost',
            detail: 'Spent 18 days auditing 40 raw SaaS billing cohorts instead of polishing fundraising slides — your calendar shows you optimize for data proof, not narrative polish.'
          },
          {
            source: 'Avoid pattern · Intent Graph',
            detail: 'Consistently filtered out pure pitch-deck advisors and multi-committee buyout funds without firsthand transaction volume.'
          }
        ],
        ruledOut: [
          'Generic early-stage VCs who evaluate decks before inspecting live billing telemetry',
          'High-volume outbound lists (>3 intros/week) that dilute preparation and burn warm credibility',
          'Advisory-only brokers with no personal capital or underwriting P&L on the line'
        ],
        nextStepPreview: 'Lock a 3-person operator shortlist backed by two independent deed sources each, then run a 5-pick calibration check before any message goes out.',
        rawModelProbPct: calMid.rawModelProbPct,
        calibratedProbPct: calMid.calibratedProbPct,
        exAnteProbPct: calMid.exAnteProbPct,
        confidencePct: calMid.calibratedProbPct,
        calibrationAdjustmentPp: calMid.calibrationAdjustmentPp,
        outcome: null,
        settledAt: null,
        nextAction: 'Focuses your weekly shortlist to three verified operators instead of noisy outbound lists.',
        tradeOff: 'Caps outreach at three high-conviction people per week and filters out generic advisors.',
        falsifier: midFalsifierText,
        falsifierCheck: {
          id: `fals_${midId}`,
          cardId: midId,
          linkedGraphNodeId: 'ig_want_primary',
          conditionText: midFalsifierText,
          checkType: 'trypick_below_4_of_5',
          threshold: { minAgreed: 4, outOf: 5 },
          dueAtIso: new Date(nowMs + 7 * DAY_MS).toISOString(),
          status: 'armed',
          lastCheckedAt: null,
          evidence: null
        },
        status: 'pending'
      },
      {
        id: deepId,
        layer: 'deep_upward',
        layerLabel: intensity === 'direct' ? 'Honest gap' : 'Unspoken edge',
        linkedGraphNodeId: 'ig_want_institutional',
        headline: hasSizeCorrection
          ? `Anchoring around a $${floor}M check may actually slow you down — one reference operator who validates the model unlocks multiple institutional bids behind them.`
          : 'You’ve been circling smaller advisors because Tier-1 institutional buyers feel too early — yet your recurring-revenue cohort audit already clears their real proof bar.',
        observation: 'You don’t need a polished deck to start that conversation; one buyer poking holes in a single benchmark page is enough.',
        guess: hasSizeCorrection
          ? `Anchoring around a $${floor}M check may actually slow you down — one reference operator who validates the model unlocks multiple institutional bids behind them.`
          : 'You’ve been circling smaller advisors because Tier-1 institutional buyers feel too early — yet your recurring-revenue cohort audit already clears their real proof bar.',
        evidence: 'Your traces show you paused twice before messaging institutional buyers while spending cycles on smaller advisors.',
        surfaceVsReal: {
          surface: hasSizeCorrection
            ? `“Wait until I can anchor a clean $${floor}M+ institutional check directly.”`
            : '“Start with smaller advisors first — Tier-1 institutional buyers are still too early for us.”',
          real: hasSizeCorrection
            ? `One reference operator validating your $${floor}M+ underwriting logic triggers follow-on institutional bids faster than pitching funds cold.`
            : 'Your 40-cohort payment-rail audit (62% adverse-selection drop) already clears the real Tier-1 technical bar — circling smaller advisors costs momentum without de-risking the model.'
        },
        optimizingFor: 'Closing the upward gap without ego risk — trading a Level-3 commitment pitch for a Level-1 peer stress-test where your raw cohort proof already earns a seat at the table.',
        signals: [
          {
            source: 'Own record · Folding Passport',
            detail: '2 dual-signed counterparty deliveries ($280K verified volume, 0 disputes) — already above the cold-start proof threshold for a bounded pilot.'
          },
          {
            source: 'Hesitation trace · Past 30 days',
            detail: 'Paused twice right before messaging institutional credit operators while booking cycles with lower-bar advisors.'
          },
          {
            source: 'Bilateral exchange fit',
            detail: 'Institutional underwriting desks actively hunt anonymized billing decay curves; what you already hold is scarce on their side of the table.'
          }
        ],
        ruledOut: [
          'Pitching valuation, terms, or a large allocation on Meeting 1 (mismatched to Level-1 Say trust)',
          'Spending another month refining narrative slides before putting raw cohort anomalies in front of a real buyer',
          'Assuming you need a warm check commitment before asking an institutional operator to poke holes in your data'
        ],
        nextStepPreview: 'Invite one Tier-1 operator to stress-test your 1-page cohort breakdown (with one past underwriting miss disclosed candidly) — zero terms pitched on Meeting 1.',
        rawModelProbPct: calDeep.rawModelProbPct,
        calibratedProbPct: calDeep.calibratedProbPct,
        exAnteProbPct: calDeep.exAnteProbPct,
        confidencePct: calDeep.calibratedProbPct,
        calibrationAdjustmentPp: calDeep.calibrationAdjustmentPp,
        outcome: null,
        settledAt: null,
        nextAction: 'Skip pitching terms — invite one institutional buyer to poke holes in your one-page cohort breakdown first.',
        tradeOff: 'Invites sharper scrutiny on billing anomalies and requires sharing one past underwriting miss candidly.',
        falsifier: deepFalsifierText,
        falsifierCheck: {
          id: `fals_${deepId}`,
          cardId: deepId,
          linkedGraphNodeId: 'ig_want_institutional',
          conditionText: deepFalsifierText,
          checkType: 'zero_followup_after_review',
          threshold: { minFollowups: 1, reviewsRequired: 2, windowDays: 14 },
          dueAtIso: new Date(nowMs + 14 * DAY_MS).toISOString(),
          status: 'armed',
          lastCheckedAt: null,
          evidence: null
        },
        status: 'pending'
      },
      {
        id: routeId,
        layer: 'route',
        layerLabel: 'Cleanest door',
        linkedGraphNodeId: 'ig_route_will_davis',
        headline: hasTimingCorrection
          ? 'Rather than waiting passively for Q1 calendars to open, clear the promised note to Will Davis now so his warm intro is primed the day windows unlock.'
          : 'The cleanest door to Harry isn’t a clever cold message — it’s clearing the cohort anomaly note you promised Will Davis two weeks ago, with zero ask attached.',
        observation: 'Will already offered to check with Harry once he sees the cleaned numbers; clearing that promise first turns a cold reach into a warm handoff.',
        guess: hasTimingCorrection
          ? 'Rather than waiting passively for Q1 calendars to open, clear the promised note to Will Davis now so his warm intro is primed the day windows unlock.'
          : 'The cleanest door to Harry isn’t a clever cold message — it’s clearing the cohort anomaly note you promised Will Davis two weeks ago, with zero ask attached.',
        evidence: 'Will Davis explicitly offered to check with Harry once you send the cleaned cohort anomalies.',
        surfaceVsReal: {
          surface: hasTimingCorrection
            ? '“Wait quietly until Q1 calendars open, then send a fresh cold outreach wave.”'
            : '“Craft a sharper cold email to reach Harry Hurst at Pipe directly.”',
          real: hasTimingCorrection
            ? 'Use the pre-Q1 window right now to fulfill your open promise to Will Davis so your warm handoff lands on Day 1 of January allocations.'
            : 'Fulfill the 14-day overdue cohort anomaly note to Will Davis with zero ask attached — upgrading that single edge from Say to Lend unlocks Harry at ~3x cold odds.'
        },
        optimizingFor: 'Trust compounding & favor preservation — settling an existing micro-commitment first so every introducer lends their name gladly instead of feeling extracted.',
        signals: [
          {
            source: 'Graph Ledger · seg_01',
            detail: 'Will Davis (KSD Capital) explicitly offered to check with Harry once he sees the cleaned 40-cohort anomaly sheet — currently 1/2 fulfilled (1 overdue).'
          },
          {
            source: 'Dated timing quote · seg_02',
            detail: 'Q4 institutional allocations are locked; fresh Q1 underwriting windows open second week of January (confirmed via Twin⇄Twin Fast-Clock).'
          },
          {
            source: 'Counterfactual simulation',
            detail: 'Clearing Will’s overdue promise before asking lifts introducer willingness 62% → 92% and avoids burning a scarce 1-hop warm line.'
          }
        ],
        ruledOut: [
          'Cold-messaging Harry directly while a 1-hop warm path through Will Davis sits unclaimed',
          'Asking Will for the intro in the same email before delivering the promised anomaly sheet',
          'Sending formal allocation asks into a closed Q4 window where rejections are purely calendar-driven'
        ],
        nextStepPreview: 'Ship the cleaned anomaly sheet to Will Davis today with zero ask attached, then let Nora’s Self-Evolving Email Agent draft the mid-January warm handoff.',
        rawModelProbPct: calRoute.rawModelProbPct,
        calibratedProbPct: calRoute.calibratedProbPct,
        exAnteProbPct: calRoute.exAnteProbPct,
        confidencePct: calRoute.calibratedProbPct,
        calibrationAdjustmentPp: calRoute.calibrationAdjustmentPp,
        outcome: null,
        settledAt: null,
        nextAction: 'Send the promised anomaly sheet to Will Davis with zero ask attached, then let him make a one-line check.',
        tradeOff: 'Takes half a day to ship the anomaly sheet with zero ask attached.',
        falsifier: routeFalsifierText,
        falsifierCheck: {
          id: `fals_${routeId}`,
          cardId: routeId,
          linkedGraphNodeId: 'ig_route_will_davis',
          conditionText: routeFalsifierText,
          checkType: 'overdue_promise_unanswered',
          threshold: { maxOverdueCount: 0, windowDays: 14 },
          dueAtIso: new Date(nowMs + 14 * DAY_MS).toISOString(),
          status: 'armed',
          lastCheckedAt: null,
          evidence: null
        },
        status: 'pending'
      }
    ];

    return cards;
  }

  function syncFalsifiersFromCards(perspective) {
    const custom = (perspective.falsifiers || []).filter(f => f.checkType === 'custom_deadline');
    const cardFals = (perspective.cards || []).map(c => c.falsifierCheck).filter(Boolean);
    perspective.falsifiers = [...cardFals, ...custom];
    if (!perspective.activeCardId && perspective.cards?.length) {
      perspective.activeCardId = perspective.cards[0].id;
    }
    return perspective.falsifiers;
  }

  function createSeedState() {
    const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    const nowMs = Date.now();
    const cards = buildPerspectiveCards(1, 'gentle', [], intent, { calibrationLedger: [], nowMs });
    return {
      version: 1,
      updatedAt: nowMs,
      // Perspective (透视 1.0) state
      perspective: {
        round: 1,
        intensity: 'gentle', // 'gentle' | 'direct' (user-controlled dose; auto-steps down on repeated 'no')
        consecutiveRejects: 0,
        activeCardId: cards[0]?.id || null,
        cards,
        corrections: [], // { id, cardId, verdict: 'yes'|'tweak'|'no', axis: 'direction'|'timing'|'size'|'none', note, round, at }
        structuredCorrections: [], // Pillar 1: Structured mutation records
        calibrationLedger: [], // Pillar 2: Ex-ante vs ex-post probability calibration ledger
        falsifiers: cards.map(c => c.falsifierCheck), // Pillar 3: Active machine-checkable falsifiers
        falsifierLog: [], // Pillar 3: Immutable falsifier event log
        metrics: {
          firstHitCount: 0,
          totalJudged: 0,
          directionCorrections: 0,
          surprisedHits: 0
        }
      },
      // Folding (折叠 1.0) portable track record entries (7 spec fields + immutable defaults + delegation ladder)
      passport: {
        attachByDefault: true,
        selectedCovenantId: 'cov_pilot_21d',
        baselineNoRecordUsd: 25000,
        consecutiveSinceLastDefault: 2,
        defaultRecords: [], // Immutable default ledger — never deleted!
        entries: [
          {
            id: 'pass_01',
            title: '40-company recurring-revenue cohort anomaly audit',
            counterparty: 'RevRisk Labs (Elena Park)',
            counterpartyId: 'expert:cohort-auditor',
            verifier: 'Loka Relay Audit · seg_03',
            amountUsd: 160000,
            status: 'verified',
            onTime: true,
            disputed: false,
            dualSigned: true,
            verifiable: true,
            sourceStage: 'perspective',
            date: '2026-12-02',
            signature: 'Counterparty (Elena Park) + Verifier (Loka Relay) · seg_03'
          },
          {
            id: 'pass_02',
            title: 'SaaS subscription payback benchmark summary',
            counterparty: 'KSD Capital (Will Davis)',
            counterpartyId: 'intro:will-davis',
            verifier: 'Loka Relay Audit · seg_01',
            amountUsd: 120000,
            status: 'verified',
            onTime: true,
            disputed: false,
            dualSigned: true,
            verifiable: true,
            sourceStage: 'perspective',
            date: '2026-11-18',
            signature: 'Counterparty (Will Davis) + Verifier (Loka Relay) · seg_01'
          }
        ]
      },
      // Step 6 & Step 7 Reception Twin sessions keyed by candidateKey
      receptions: {},
      // Controlled Agent-to-Agent (Twin-to-Twin) 5-Message Protocol sessions (Details #3)
      a2aSessions: {}
    };
  }

  let MEM_STATE = null;

  function readState() {
    if (MEM_STATE) return MEM_STATE;
    const saved = safeStorageGet(STORAGE_KEY);
    if (saved && saved.version === 1 && saved.perspective && saved.passport) {
      let dirty = false;
      // Seamless upgrade if older cached cards lacked Muse headline/observation, 4-pillar fields, or rich 3-layer First Guess fields
      if (!saved.perspective.cards?.[0]?.headline || !saved.perspective.cards?.[0]?.falsifierCheck || !saved.perspective.cards?.[0]?.surfaceVsReal) {
        const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
        if (!Array.isArray(saved.perspective.calibrationLedger)) saved.perspective.calibrationLedger = [];
        saved.perspective.cards = buildPerspectiveCards(
          saved.perspective.round || 1,
          saved.perspective.intensity || 'gentle',
          saved.perspective.corrections || [],
          intent,
          { calibrationLedger: saved.perspective.calibrationLedger }
        );
        dirty = true;
      }
      if (!Array.isArray(saved.perspective.structuredCorrections)) {
        saved.perspective.structuredCorrections = [];
        dirty = true;
      }
      if (!Array.isArray(saved.perspective.calibrationLedger)) {
        saved.perspective.calibrationLedger = [];
        dirty = true;
      }
      if (!Array.isArray(saved.perspective.falsifiers) || !saved.perspective.falsifiers.length) {
        syncFalsifiersFromCards(saved.perspective);
        dirty = true;
      }
      if (!Array.isArray(saved.perspective.falsifierLog)) {
        saved.perspective.falsifierLog = [];
        dirty = true;
      }
      if (!saved.perspective.activeCardId && saved.perspective.cards?.[0]?.id) {
        saved.perspective.activeCardId = saved.perspective.cards[0].id;
        dirty = true;
      }
      // Seamless upgrade for Folding 1.0 7-field passport & delegation ladder fields
      if (!Array.isArray(saved.passport.defaultRecords)) {
        saved.passport.defaultRecords = [];
        saved.passport.selectedCovenantId = saved.passport.selectedCovenantId || 'cov_pilot_21d';
        saved.passport.baselineNoRecordUsd = saved.passport.baselineNoRecordUsd || 25000;
        saved.passport.consecutiveSinceLastDefault = saved.passport.entries?.length || 2;
        saved.passport.entries = (saved.passport.entries || []).map((e, i) => ({
          ...e,
          counterpartyId: e.counterpartyId || (i === 0 ? 'expert:cohort-auditor' : 'intro:will-davis'),
          verifier: e.verifier || 'Loka Relay Audit',
          amountUsd: Number(e.amountUsd) || (i === 0 ? 160000 : 120000),
          disputed: Boolean(e.disputed),
          dualSigned: e.dualSigned !== false,
          verifiable: e.verifiable !== false,
          sourceStage: e.sourceStage || 'perspective'
        }));
        dirty = true;
      }
      if (dirty) safeStorageSet(STORAGE_KEY, saved);
      MEM_STATE = saved;
      return MEM_STATE;
    }
    MEM_STATE = createSeedState();
    saveState(MEM_STATE);
    return MEM_STATE;
  }

  function saveState(state) {
    state.updatedAt = Date.now();
    MEM_STATE = state;
    safeStorageSet(STORAGE_KEY, state);
    if (globalScope && typeof globalScope.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      globalScope.dispatchEvent(new CustomEvent('twin:reception-updated', { detail: state }));
    }
    return state;
  }

  function resetState() {
    MEM_STATE = createSeedState();
    return saveState(MEM_STATE);
  }

  /* ============================================================================
   * PILLAR 1: STRUCTURED CORRECTION ENGINE (《透视 1.0》纠正结构化)
   * Decomposes ANY casual rejection/note (or 1-click 👎 without text) into a
   * structured mutation record: direction | timing | size, and applies it live
   * to TwinIntentEngine (Intent fields + Persistent Intent Graph).
   * ============================================================================ */
  function classifyCorrectionText(rawText = '', { cardLayer = 'mid', explicitAxis = '' } = {}) {
    const text = String(rawText || '').trim();
    const low = text.toLowerCase();

    if (explicitAxis && ['direction', 'timing', 'size'].includes(explicitAxis)) {
      return { axis: explicitAxis, confidence: text ? 0.95 : 0.78 };
    }

    if (!text) {
      // 1-click 👎 without freeform text: infer from card layer deterministically
      if (cardLayer === 'route') return { axis: 'timing', confidence: 0.62 };
      if (cardLayer === 'deep_upward') return { axis: 'size', confidence: 0.62 };
      return { axis: 'direction', confidence: 0.62 };
    }

    let sizeScore = 0;
    let timingScore = 0;
    let directionScore = 0;

    // Size signals (numeric thresholds, deal floors, check sizes)
    if (/\$\s*\d+(?:\.\d+)?\s*(?:b|bn|billion|m|mm|million|k|thousand)?\+?/i.test(text)) sizeScore += 4;
    if (/\b\d+(?:\.\d+)?\s*(?:m|mm|million|k|thousand|b|bn)\+?\b/i.test(text)) sizeScore += 3;
    if (/\b(too\s+small|too\s+big|smaller|larger|bigger|check\s*size|ticket|tranche|deal\s*floor|minimum|min\s+check|amount|scale)\b|太小|太大|金额|规模|额度|起步/i.test(low)) sizeScore += 3;

    // Timing signals (quarters, months, deferrals, urgency)
    if (/\b(q[1-4]|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\b/i.test(low)) timingScore += 4;
    if (/\b(not\s+right\s+now|not\s+now|wait\s+for|wait\s+until|later|next\s+(?:week|month|quarter|year)|too\s+early|too\s+late|timing|deadline|window|calendar|hold\s+off|defer|urgent|sooner)\b|时机|再等|先等|太早|太晚|下季度|一月/i.test(low)) timingScore += 4;
    if (/\b\d+\s*(?:days|weeks|months)\b/i.test(low)) timingScore += 2;

    // Direction signals (skip/avoid/only/role/profile pivots)
    if (/\b(skip|avoid|only|instead|wrong\s+(?:person|type|profile|fit)|don't\s+want|not\s+looking\s+for|no\s+pure|focus\s+on|prefer)\b|不要|跳过|只要|换人|换方向/i.test(low)) directionScore += 3;
    if (/\b(advisor|advisors|operator|operators|founder|founders|buyer|buyers|investor|investors|vc|vcs|fund|funds|broker|brokers|consultant|banker|lp|gp)\b/i.test(low)) directionScore += 2;

    if (sizeScore > timingScore && sizeScore >= directionScore && sizeScore >= 3) {
      return { axis: 'size', confidence: clamp(0.82 + Math.min(0.14, sizeScore * 0.02), 0.75, 0.96) };
    }
    if (timingScore >= sizeScore && timingScore >= directionScore && timingScore >= 3) {
      return { axis: 'timing', confidence: clamp(0.82 + Math.min(0.14, timingScore * 0.02), 0.75, 0.96) };
    }
    if (directionScore >= 2) {
      return { axis: 'direction', confidence: clamp(0.80 + Math.min(0.14, directionScore * 0.03), 0.75, 0.94) };
    }

    // Fallback: use card layer or default to direction
    return { axis: cardLayer === 'route' ? 'timing' : 'direction', confidence: 0.72 };
  }

  function extractDollarFloorM(text, previousFloorM = 5) {
    const str = String(text || '');
    const unitMatch = str.match(/\$?\s*(\d+(?:\.\d+)?)\s*(b|bn|billion|m|mm|million|k|thousand)\b/i);
    if (unitMatch) {
      const val = parseFloat(unitMatch[1]);
      const unit = unitMatch[2].toLowerCase();
      if (unit.startsWith('b')) return Number((val * 1000).toFixed(2));
      if (unit.startsWith('k') || unit.startsWith('t')) return Math.max(0.1, Number((val / 1000).toFixed(2)));
      return Number(val.toFixed(2));
    }
    const dollarMatch = str.match(/\$\s*(\d+(?:\.\d+)?)\+?/);
    if (dollarMatch) {
      const val = parseFloat(dollarMatch[1]);
      if (val >= 100000) return Number((val / 1e6).toFixed(2));
      if (val > 0) return Number(val.toFixed(2));
    }
    const low = str.toLowerCase();
    if (/too\s+small|bigger|larger|higher|more|太小/i.test(low)) {
      return Number(Math.max(previousFloorM + 2.5, previousFloorM * 1.5).toFixed(1));
    }
    if (/too\s+big|smaller|lower|less|太大/i.test(low)) {
      return Math.max(0.5, Number((previousFloorM * 0.5).toFixed(1)));
    }
    return Math.max(0.5, Number((previousFloorM * 0.8).toFixed(1)));
  }

  function extractTimingConstraint(text) {
    const clean = String(text || '').trim();
    if (!clean) return { constraint: 'Deferred timing window (1-click reject)', horizonWeight: 0.35 };
    const low = clean.toLowerCase();
    const qMatch = clean.match(/\b(Q[1-4](?:\s*20\d{2})?)\b/i);
    const monthMatch = clean.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/i);
    const relMatch = clean.match(/\b(next\s+(?:week|month|quarter|year)|\d+\s*(?:days|weeks|months))\b/i);
    const isDefer = /\b(not\s+right\s+now|not\s+now|wait|later|defer|hold\s+off|too\s+early|next\s+quarter)\b|再等|先等|太早|下季度/i.test(low);
    const isUrgent = /\b(urgent|sooner|asap|immediately|this\s+week|faster)\b|尽快|马上/i.test(low);

    let constraint = clean;
    if (qMatch) constraint = isDefer ? `Wait for ${qMatch[1].toUpperCase()}` : `${qMatch[1].toUpperCase()} window`;
    else if (monthMatch) constraint = isDefer ? `Wait until ${monthMatch[1]}` : `${monthMatch[1]} window`;
    else if (relMatch) constraint = isDefer ? `Wait until ${relMatch[1]}` : relMatch[1];

    const horizonWeight = isDefer ? 0.25 : isUrgent ? 0.88 : 0.4;
    return { constraint, horizonWeight };
  }

  function extractDirectionClauses(text) {
    const clean = String(text || '').trim();
    if (!clean) return { avoidTerms: [], wantClause: '' };

    const segments = clean.split(/[,;.\n]+|\s+but\s+|\s+instead\s+/i).map(s => s.trim()).filter(Boolean);
    const avoidTerms = [];
    const wantParts = [];

    for (const seg of segments) {
      const negMatch = seg.match(/^(?:skip|avoid|no|not|exclude|drop|don't\s+want|do\s+not\s+want|不要|跳过)\s+(.+)$/i);
      if (negMatch) {
        const term = negMatch[1].trim();
        if (term) avoidTerms.push(term);
        continue;
      }
      const posMatch = seg.match(/^(?:only|just|focus\s+on|prefer|want|need|target|只要|只看)\s+(.+)$/i);
      if (posMatch) {
        wantParts.push(seg);
        continue;
      }
      wantParts.push(seg);
    }

    return {
      avoidTerms,
      wantClause: wantParts.join(', ').trim()
    };
  }

  function classifyAndApplyStructuredCorrection({ cardId = '', rawText = '', sourceContext = {} } = {}) {
    const state = readState();
    const p = state.perspective;
    const card = (p.cards || []).find(c => c.id === cardId)
      || (p.cards || []).find(c => c.id === p.activeCardId)
      || p.cards?.[0]
      || null;
    const resolvedCardId = cardId || card?.id || 'unscoped_card';
    const cleanText = String(rawText || '').trim();
    const ie = globalScope?.TwinIntentEngine;
    const intentBefore = ie?.getState?.()?.intent || { want: '', timeframe: '90 days', minDealFloorM: 5, avoid: [] };

    const classified = classifyCorrectionText(cleanText, {
      cardLayer: sourceContext.layer || card?.layer || 'mid',
      explicitAxis: sourceContext.explicitAxis || ''
    });
    const axis = classified.axis;
    const confidence = Number(classified.confidence.toFixed(2));

    let extractedConstraint = '';
    let previousValue = null;
    let updatedValue = null;
    let graphNodeId = sourceContext.graphNodeId || card?.linkedGraphNodeId || 'ig_want_primary';

    if (axis === 'size') {
      previousValue = Number(intentBefore.minDealFloorM ?? 5);
      const nextFloorM = extractDollarFloorM(cleanText, previousValue);
      updatedValue = nextFloorM;
      extractedConstraint = `minDealFloorM >= $${nextFloorM}M`;
      if (ie?.updateIntentFields) {
        ie.updateIntentFields({ minDealFloorM: nextFloorM });
      }
      if (ie?.upsertIntentGraphNode) {
        const node = ie.upsertIntentGraphNode({
          id: 'ig_size_floor',
          kind: 'move',
          label: extractedConstraint,
          layer: 'mid',
          source: 'correction',
          initialStrength: 0.82,
          strengthDelta: 0.16,
          reason: cleanText ? `Size correction: "${cleanText}"` : '1-click size constraint adjustment'
        });
        ie.addIntentGraphEdge?.({ fromId: node.id, toId: 'ig_want_primary', relation: 'refines', weight: 0.86 });
        graphNodeId = node.id;
      }
    } else if (axis === 'timing') {
      previousValue = intentBefore.timeframe || '90 days';
      const { constraint, horizonWeight } = extractTimingConstraint(cleanText);
      extractedConstraint = constraint;
      updatedValue = constraint;
      if (ie?.updateIntentFields) {
        ie.updateIntentFields({ timeframe: constraint });
      }
      if (ie?.setTimingHorizonWeight) {
        ie.setTimingHorizonWeight(horizonWeight, cleanText ? `Timing correction: "${cleanText}"` : '1-click timing rejection');
      }
      graphNodeId = 'ig_move_timing';
    } else {
      // axis === 'direction'
      previousValue = intentBefore.want || '';
      const { avoidTerms, wantClause } = extractDirectionClauses(cleanText);
      const constraintParts = [];
      let createdAvoidId = null;

      if (avoidTerms.length && ie) {
        const curAvoid = [...(ie.getState().intent.avoid || [])];
        for (const term of avoidTerms) {
          if (!curAvoid.some(a => a.toLowerCase() === term.toLowerCase())) {
            curAvoid.unshift(term);
          }
          const avNode = ie.upsertIntentGraphNode?.({
            kind: 'avoid',
            label: term,
            layer: 'mid',
            source: 'correction',
            initialStrength: 0.88,
            strengthDelta: 0.12,
            reason: `Direction correction hard-gate: "${cleanText}"`
          });
          if (avNode) {
            createdAvoidId = avNode.id;
            ie.addIntentGraphEdge?.({ fromId: avNode.id, toId: 'ig_want_primary', relation: 'conflicts', weight: 0.9 });
          }
        }
        ie.updateIntentFields({ avoidText: curAvoid.slice(0, 8).join('; ') });
        constraintParts.push(`Avoid: ${avoidTerms.join(', ')}`);
      }

      if (wantClause && ie) {
        ie.updateIntentFields({ want: wantClause });
        ie.upsertIntentGraphNode?.({
          id: 'ig_want_primary',
          kind: 'want',
          label: wantClause,
          layer: 'mid',
          source: 'correction',
          strengthDelta: 0.15,
          reason: `Direction correction refined want: "${cleanText}"`
        });
        constraintParts.push(`Want: ${wantClause}`);
      } else if (!cleanText && ie) {
        // 1-click 👎 without freeform text: decay target node and record rejected direction
        ie.decayIntentNode?.(graphNodeId, -0.15, `1-click bad_response on ${resolvedCardId}`, 'correction');
        constraintParts.push(`Rejected direction on ${card?.layerLabel || resolvedCardId}`);
      }

      extractedConstraint = constraintParts.join(' | ') || cleanText || `Direction pivot on ${resolvedCardId}`;
      updatedValue = ie?.getState?.()?.intent?.want || wantClause || extractedConstraint;
      graphNodeId = createdAvoidId || 'ig_want_primary';
    }

    const record = {
      id: 'scor_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      cardId: resolvedCardId,
      rawText: cleanText,
      axis,
      confidence,
      extractedConstraint,
      previousValue,
      updatedValue,
      graphNodeId,
      appliedAt: new Date().toISOString()
    };

    if (!Array.isArray(p.structuredCorrections)) p.structuredCorrections = [];
    p.structuredCorrections.unshift(record);
    if (axis === 'direction') p.metrics.directionCorrections = (p.metrics.directionCorrections || 0) + 1;

    if (!sourceContext.skipMirrorCorrection) {
      p.corrections.unshift({
        id: record.id,
        cardId: resolvedCardId,
        verdict: sourceContext.verdict || (sourceContext.sentiment === 'bad_response' ? 'no' : 'tweak'),
        axis,
        note: cleanText || extractedConstraint,
        round: p.round,
        at: Date.now(),
        structuredId: record.id
      });
    }

    saveState(state);
    return record;
  }

  /* ============================================================================
   * PILLAR 2 (cont.): RECORD CARD / FEEDBACK / MEETING CALIBRATION OUTCOME
   * ============================================================================ */
  function recordCardCalibrationOutcome(cardId, hitBool, meta = {}) {
    const state = readState();
    const p = state.perspective;
    if (!Array.isArray(p.calibrationLedger)) p.calibrationLedger = [];

    const card = (p.cards || []).find(c => c.id === cardId) || null;
    const rawModelProbPct = Number(meta.rawModelProbPct ?? card?.rawModelProbPct ?? card?.confidencePct ?? 66);
    const calibratedProbPct = Number(meta.calibratedProbPct ?? card?.calibratedProbPct ?? card?.confidencePct ?? rawModelProbPct);
    const exAnteProbPct = Number(meta.exAnteProbPct ?? card?.exAnteProbPct ?? calibratedProbPct);
    const outcome = hitBool ? 1 : 0;
    const settledAt = new Date().toISOString();

    if (card) {
      card.outcome = outcome;
      card.settledAt = settledAt;
    }

    const entry = {
      id: 'cal_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      cardId: cardId || card?.id || 'unscoped',
      source: meta.source || 'perspective_card',
      exAnteProbPct,
      rawModelProbPct,
      calibratedProbPct,
      outcome,
      settledAt,
      meta: { ...meta }
    };
    p.calibrationLedger.unshift(entry);
    saveState(state);

    return {
      entry,
      calibration: computeCalibrationEngine()
    };
  }

  /* ============================================================================
   * PILLAR 3: ACTIVE FALSIFIER ENGINE (《透视 1.0》反例机制 — 自带证伪条件，到期自动检查)
   * ============================================================================ */
  function registerFalsifier({
    cardId = 'custom_card',
    conditionText = '',
    checkType = 'custom_deadline',
    threshold = {},
    dueAtIso = new Date(Date.now() + 7 * 86400 * 1000).toISOString(),
    linkedGraphNodeId = 'ig_want_primary'
  } = {}) {
    const state = readState();
    const p = state.perspective;
    if (!Array.isArray(p.falsifiers)) p.falsifiers = [];
    const obj = {
      id: 'fals_custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      cardId,
      linkedGraphNodeId,
      conditionText: String(conditionText || 'Custom falsifier deadline'),
      checkType,
      threshold,
      dueAtIso,
      status: 'armed',
      lastCheckedAt: null,
      evidence: null
    };
    p.falsifiers.push(obj);
    saveState(state);
    return obj;
  }

  function runFalsifierChecks({ nowMs = Date.now(), tryPickState = null, graphState = null, ledgerState = null } = {}) {
    const state = readState();
    const p = state.perspective;
    if (!Array.isArray(p.falsifiers)) syncFalsifiersFromCards(p);
    if (!Array.isArray(p.falsifierLog)) p.falsifierLog = [];

    const ie = globalScope?.TwinIntentEngine;
    const tp = tryPickState || ie?.getTryPickFive?.() || { decidedCount: 0, agreedCount: 0, passedLine: false };
    const gs = graphState || globalScope?.TwinGraphEngine?.getState?.() || { relationships: [], segments: [] };
    const ls = ledgerState || globalScope?.TwinLedgerHarness?.getState?.() || { outcomes: [] };

    const checkIso = new Date(nowMs).toISOString();
    const newlyFalsified = [];
    const newlyCleared = [];
    let checkedCount = 0;
    let promotedFallbackCard = null;

    for (const f of p.falsifiers) {
      if (f.status !== 'armed') continue;
      checkedCount += 1;
      f.lastCheckedAt = checkIso;

      const dueMs = Date.parse(f.dueAtIso || '') || (nowMs + 7 * 86400 * 1000);
      const isDue = nowMs >= dueMs;
      let nextStatus = 'armed';
      let evidence = f.evidence;

      if (f.checkType === 'trypick_below_4_of_5') {
        const minAgreed = Number(f.threshold?.minAgreed ?? 4);
        const outOf = Number(f.threshold?.outOf ?? 5);
        const agreed = Number(tp.agreedCount || 0);
        const decided = Number(tp.decidedCount || 0);
        const maxPossible = agreed + Math.max(0, outOf - decided);
        if (tp.passedLine || agreed >= minAgreed) {
          nextStatus = 'cleared';
          evidence = `Try-Pick bar cleared (${agreed}/${outOf} agreed >= ${minAgreed}).`;
        } else if ((decided >= outOf && agreed < minAgreed) || (decided >= 2 && maxPossible < minAgreed) || (isDue && agreed < minAgreed)) {
          nextStatus = 'falsified';
          evidence = `Try-Pick failed bar: ${agreed}/${Math.max(decided, outOf)} agreed (required >= ${minAgreed}/${outOf}${isDue ? ', deadline expired' : ''}).`;
        }
      } else if (f.checkType === 'overdue_promise_unanswered') {
        const overdueEdges = (gs.relationships || []).filter(r => Boolean(r.overduePromise));
        const fulfilledSegs = (gs.segments || []).filter(s => String(s.id || '').startsWith('seg_fulfill_'));
        if (overdueEdges.length === 0 && fulfilledSegs.length > 0) {
          nextStatus = 'cleared';
          evidence = `Introducer promise fulfilled (${fulfilledSegs.length} verified fulfillment segment).`;
        } else if (isDue && overdueEdges.length > 0) {
          nextStatus = 'falsified';
          evidence = `Deadline ${f.dueAtIso.slice(0, 10)} passed with ${overdueEdges.length} unanswered overdue promise(s): "${overdueEdges[0].overduePromise}".`;
        }
      } else if (f.checkType === 'zero_followup_after_review') {
        const humanOuts = (ls.outcomes || []).filter(o => o.actorType === 'human');
        const followups = humanOuts.filter(o => o.succeeded);
        const misses = humanOuts.filter(o => !o.succeeded);
        const minFollowups = Number(f.threshold?.minFollowups ?? 1);
        const reqReviews = Number(f.threshold?.reviewsRequired ?? 2);
        if (followups.length >= minFollowups) {
          nextStatus = 'cleared';
          evidence = `Cleared with ${followups.length} verified follow-up/2nd-meeting outcome(s).`;
        } else if ((misses.length >= reqReviews && followups.length === 0) || (isDue && followups.length === 0)) {
          nextStatus = 'falsified';
          evidence = `Zero follow-ups recorded after review (${misses.length} non-converting review(s), due ${f.dueAtIso.slice(0, 10)}).`;
        }
      } else if (f.checkType === 'custom_deadline') {
        if (f.threshold?.cleared === true) {
          nextStatus = 'cleared';
          evidence = f.threshold.evidence || 'Custom condition cleared before deadline.';
        } else if (isDue) {
          nextStatus = 'falsified';
          evidence = `Custom deadline ${f.dueAtIso.slice(0, 10)} expired: ${f.conditionText}`;
        }
      }

      f.status = nextStatus;
      f.evidence = evidence;

      // Sync onto matching card
      const card = (p.cards || []).find(c => c.id === f.cardId);
      if (card && card.falsifierCheck) {
        card.falsifierCheck = { ...f };
      }

      if (nextStatus === 'cleared') {
        newlyCleared.push({ ...f });
      } else if (nextStatus === 'falsified') {
        if (card) card.status = 'falsified';

        // 2. Decay linked Intent Graph node's strength by -0.25!
        const decayRes = ie?.decayIntentNode?.(
          f.linkedGraphNodeId || card?.linkedGraphNodeId || 'ig_want_primary',
          -0.25,
          `Falsifier triggered (${f.checkType}): ${evidence}`,
          'feedback'
        ) || null;

        // 3. Automatically promote the next non-falsified fallback angle/route!
        const fallback = (p.cards || []).find(c =>
          c.id !== f.cardId &&
          c.status !== 'falsified' &&
          c.falsifierCheck?.status !== 'falsified'
        ) || null;
        if (fallback) {
          p.activeCardId = fallback.id;
          fallback.promotedByFalsifier = f.id;
          promotedFallbackCard = fallback;
        }

        // 4. Append immutable event to falsifierLog[]
        const logEvent = Object.freeze({
          id: 'flog_' + nowMs + '_' + Math.random().toString(36).slice(2, 6),
          falsifierId: f.id,
          cardId: f.cardId,
          checkType: f.checkType,
          triggeredAt: checkIso,
          evidence,
          decayedGraphNodeId: decayRes?.nodeId || f.linkedGraphNodeId || null,
          strengthBefore: decayRes?.strengthBefore ?? null,
          strengthAfter: decayRes?.strengthAfter ?? null,
          strengthDelta: decayRes?.deltaApplied ?? -0.25,
          promotedFallbackCardId: fallback?.id || null,
          promotedFallbackHeadline: fallback?.headline || null
        });
        p.falsifierLog.unshift(logEvent);
        newlyFalsified.push(logEvent);
      }
    }

    saveState(state);

    return {
      checkedCount,
      newlyFalsified,
      newlyCleared,
      armedCount: p.falsifiers.filter(f => f.status === 'armed').length,
      clearedCount: p.falsifiers.filter(f => f.status === 'cleared').length,
      falsifiedCount: p.falsifiers.filter(f => f.status === 'falsified').length,
      activeCardId: p.activeCardId,
      promotedFallbackCard,
      falsifiers: p.falsifiers,
      falsifierLog: p.falsifierLog
    };
  }

  /* Perspective (透视) Actions: React to a guess card (Spot on / Close + structured correction / Not this) */
  function setIntensity(level) {
    const state = readState();
    state.perspective.intensity = level === 'direct' ? 'direct' : 'gentle';
    const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    state.perspective.cards = buildPerspectiveCards(
      state.perspective.round,
      state.perspective.intensity,
      state.perspective.corrections,
      intent,
      { calibrationLedger: state.perspective.calibrationLedger }
    );
    syncFalsifiersFromCards(state.perspective);
    return saveState(state);
  }

  function reactToGuessCard(cardId, verdict, { axis = 'none', note = '', surprised = false } = {}) {
    const state = readState();
    const p = state.perspective;
    const card = p.cards.find(c => c.id === cardId);
    if (!card) return state;

    card.status = verdict;
    p.metrics.totalJudged += 1;

    const cleanNote = String(note || '').trim();
    const ie = globalScope?.TwinIntentEngine;

    let structuredRec = null;

    if (verdict === 'yes') {
      p.consecutiveRejects = 0;
      p.metrics.firstHitCount += 1;
      if (surprised) p.metrics.surprisedHits += 1;

      p.corrections.unshift({
        id: 'cor_' + Date.now(),
        cardId,
        verdict,
        axis: 'none',
        note: cleanNote,
        round: p.round,
        at: Date.now()
      });

      recordCardCalibrationOutcome(cardId, true, { source: 'guess_card_yes', surprised });

      if (ie) {
        ie.upsertIntentGraphNode?.({
          id: card.linkedGraphNodeId || 'ig_want_primary',
          kind: card.layer === 'route' ? 'route' : 'want',
          layer: card.layer === 'deep_upward' ? 'deep' : 'mid',
          source: 'choice',
          strengthDelta: 0.14,
          reason: `Confirmed guess card (${card.layerLabel})`
        });
        if (card.layer === 'mid') {
          ie.updateIntentFields({ want: card.canonicalWant || card.guess });
        } else {
          // Add concrete nextAction into intent moves cleanly
          const st = ie.getState();
          if (!st.intent.moves.some(m => m.text === card.nextAction)) {
            st.intent.moves.push({
              id: card.id,
              categoryLabel: card.layerLabel,
              text: card.nextAction,
              falsifier: card.falsifier,
              addedAt: Date.now(),
              acted: false
            });
            ie.recomputeCounterfactuals(st);
          }
        }
      }
    } else if (verdict === 'tweak') {
      p.consecutiveRejects = 0;
      structuredRec = classifyAndApplyStructuredCorrection({
        cardId,
        rawText: cleanNote,
        sourceContext: {
          explicitAxis: axis && axis !== 'none' ? axis : '',
          verdict: 'tweak',
          skipMirrorCorrection: true
        }
      });

      p.corrections.unshift({
        id: structuredRec.id,
        cardId,
        verdict,
        axis: structuredRec.axis,
        note: cleanNote || structuredRec.extractedConstraint,
        round: p.round,
        at: Date.now(),
        structuredId: structuredRec.id
      });

      recordCardCalibrationOutcome(cardId, false, { source: 'guess_card_tweak', axis: structuredRec.axis, note: cleanNote });

      // Iterate to next round immediately with sharper calibrated guess!
      p.round += 1;
      const updatedIntent = ie?.getState?.()?.intent || null;
      p.cards = buildPerspectiveCards(
        p.round,
        p.intensity,
        p.corrections,
        updatedIntent,
        { calibrationLedger: p.calibrationLedger }
      );
      p.activeCardId = p.cards[0]?.id || null;
      syncFalsifiersFromCards(p);
    } else if (verdict === 'no') {
      p.consecutiveRejects += 1;
      // 《透视 1.0》边界：看反应退让 — 出现连续拒绝自动降强度，绝不加码！
      if (p.consecutiveRejects >= 2 && p.intensity === 'direct') {
        p.intensity = 'gentle';
      }

      structuredRec = classifyAndApplyStructuredCorrection({
        cardId,
        rawText: cleanNote,
        sourceContext: {
          verdict: 'no',
          sentiment: 'bad_response',
          skipMirrorCorrection: true
        }
      });

      p.corrections.unshift({
        id: structuredRec.id,
        cardId,
        verdict,
        axis: structuredRec.axis,
        note: cleanNote || structuredRec.extractedConstraint,
        round: p.round,
        at: Date.now(),
        structuredId: structuredRec.id
      });

      recordCardCalibrationOutcome(cardId, false, { source: 'guess_card_no', axis: structuredRec.axis, note: cleanNote });
    }

    return saveState(state);
  }

  function nextGuessRound() {
    const state = readState();
    state.perspective.round += 1;
    const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    state.perspective.cards = buildPerspectiveCards(
      state.perspective.round,
      state.perspective.intensity,
      state.perspective.corrections,
      intent,
      { calibrationLedger: state.perspective.calibrationLedger }
    );
    state.perspective.activeCardId = state.perspective.cards[0]?.id || null;
    syncFalsifiersFromCards(state.perspective);
    return saveState(state);
  }

  /* Folding (折叠 1.0) Output 1: 7-Field Portable Verifiable Record Passport */
  function getTrackRecordPassport() {
    const state = readState();
    const graphState = globalScope?.TwinGraphEngine?.getState?.() || { relationships: [], segments: [] };
    const intentState = globalScope?.TwinIntentEngine?.getState?.() || { intent: { moves: [] } };
    const cal = globalScope?.TwinLedgerHarness?.getCalibrationSummary?.() || { settledCount: 0, avgPredictedPct: null, actualSuccessPct: null, aiFastClockCount: 0 };

    const entries = [...(state.passport.entries || [])];
    const defaultRecords = [...(state.passport.defaultRecords || [])];

    // Pull any newly fulfilled promises from Graph segments
    for (const seg of (graphState.segments || [])) {
      if (seg.id.startsWith('seg_fulfill_') && !entries.some(e => e.id === seg.id)) {
        entries.unshift({
          id: seg.id,
          title: seg.gave || 'Fulfilled promised delivery',
          counterparty: 'KSD Capital (Will Davis)',
          counterpartyId: 'intro:will-davis',
          verifier: 'Graph Ledger · verified',
          amountUsd: 40000,
          status: 'verified',
          onTime: true,
          disputed: false,
          dualSigned: true,
          verifiable: true,
          sourceStage: 'scout',
          date: seg.date || new Date().toISOString().slice(0, 10),
          signature: 'Counterparty (Will Davis) + Verifier (Graph Ledger)'
        });
      }
    }

    // Pull acted moves from Perspective/Intent
    for (const m of (intentState.intent?.moves || [])) {
      if (m.acted && !entries.some(e => e.id === `move_${m.id}`)) {
        entries.unshift({
          id: `move_${m.id}`,
          title: m.text,
          counterparty: 'Perspective Action Log',
          counterpartyId: 'action:self',
          verifier: 'Loka Intent Audit',
          amountUsd: 20000,
          status: 'verified',
          onTime: true,
          disputed: false,
          dualSigned: true,
          verifiable: true,
          sourceStage: 'perspective',
          date: new Date().toISOString().slice(0, 10),
          signature: 'Action logged · verifiable'
        });
      }
    }

    const overdueCount = (graphState.relationships || []).filter(r => Boolean(r.overduePromise)).length;
    const verifiedCount = entries.length;
    const totalAmountUsd = entries.reduce((sum, e) => sum + (Number(e.amountUsd) || 0), 0);
    const onTimeDeliveries = entries.filter(e => e.onTime !== false).length;
    const totalCommitments = entries.length + defaultRecords.length;
    const onTimeRatePct = totalCommitments > 0 ? Math.round((onTimeDeliveries / totalCommitments) * 100) : 100;

    const disputeCount = entries.filter(e => Boolean(e.disputed)).length + defaultRecords.filter(d => Boolean(d.disputed)).length;
    const disputeRatePct = totalCommitments > 0 ? Number(((disputeCount / totalCommitments) * 100).toFixed(1)) : 0;

    // Distinct counterparties & concentration check (anti-wash trading)
    const cpVolumeMap = new Map();
    for (const e of entries) {
      const k = e.counterpartyId || e.counterparty || 'unknown';
      cpVolumeMap.set(k, (cpVolumeMap.get(k) || 0) + (Number(e.amountUsd) || 0));
    }
    const distinctCounterparties = cpVolumeMap.size;
    const maxCpVol = cpVolumeMap.size ? Math.max(...cpVolumeMap.values()) : 0;
    const topCounterpartySharePct = totalAmountUsd > 0 ? Math.round((maxCpVol / totalAmountUsd) * 100) : 0;
    const antiWashPassed = distinctCounterparties >= 2 && topCounterpartySharePct <= 70;

    // Dual signatures & verifiable rate (target >= 90%)
    const verifiableCount = entries.filter(e => e.verifiable !== false && e.dualSigned !== false).length;
    const verifiableRatePct = verifiedCount > 0 ? Math.round((verifiableCount / verifiedCount) * 100) : 100;

    // Calibration delta from Traversal reconciliation
    const calibrationErrorPp = (cal.settledCount > 0 && cal.avgPredictedPct !== null && cal.actualSuccessPct !== null)
      ? Math.abs(Math.round(cal.actualSuccessPct - cal.avgPredictedPct))
      : null;

    const calibrationLine = cal.settledCount > 0 && cal.avgPredictedPct !== null
      ? `Predicted ${cal.avgPredictedPct}% vs Actual ${cal.actualSuccessPct}% (${cal.settledCount} settled · Δ${calibrationErrorPp}pp)`
      : 'Awaiting first settled outcome';

    const trustTier = defaultRecords.length > 0
      ? 'Tier 0 · Reset after default (-2 tiers)'
      : verifiedCount >= 5 ? 'Tier 2 · Verified Repeat Operator (×2)'
        : verifiedCount >= 2 ? 'Tier 1 · Verified Starter (3.2×)'
          : 'Tier 0 · Cold Start';

    return {
      // Backward-compatible fields (Proof H)
      attachByDefault: Boolean(state.passport.attachByDefault),
      verifiedCount,
      overdueCount,
      onTimeRatePct,
      counterparties: distinctCounterparties,
      disputeCount,
      trustTier,
      calibrationLine,
      entries: entries.slice(0, 12),

      // Complete 7 Folding 1.0 Passport fields
      totalCount: verifiedCount,
      totalAmountUsd,
      onTimeTargetPct: 85,
      disputeRatePct,
      disputeTargetPct: 5,
      calibrationErrorPp,
      calibrationSettledCount: cal.settledCount || 0,
      defaultRecords,
      defaultCount: defaultRecords.length,
      distinctCounterparties,
      topCounterpartySharePct,
      antiWashPassed,
      verifiableRatePct,
      verifiableTargetPct: 90,
      signatures: entries.map(e => ({
        id: e.id,
        title: e.title,
        counterparty: e.counterparty,
        verifier: e.verifier || 'Loka Relay Audit',
        dualSigned: e.dualSigned !== false,
        verifiable: e.verifiable !== false
      })),
      inputsSummary: {
        actionRecordCount: verifiedCount,
        reconciliationCount: cal.settledCount || 0,
        fastClockSignals: cal.aiFastClockCount || 0
      }
    };
  }

  /* Folding (折叠 1.0) Output 2: Formula-Driven Delegation Ladder & Machine-Verifiable Predicate */
  function getDelegationLadder(covenantOverride = null) {
    const state = readState();
    const passport = getTrackRecordPassport();
    const baselineNoRecordUsd = state.passport.baselineNoRecordUsd || 25000;

    // Count consecutive on-time deliveries since last default (includes dynamic graph fulfillments)
    const graphFulfillBonus = (globalScope?.TwinGraphEngine?.getState?.()?.segments || [])
      .filter(s => s.id.startsWith('seg_fulfill_')).length;
    const baseConsec = Number.isFinite(state.passport.consecutiveSinceLastDefault)
      ? state.passport.consecutiveSinceLastDefault
      : passport.totalCount;
    const consecutiveDeliveries = passport.defaultCount > 0
      ? Math.max(0, baseConsec)
      : Math.max(baseConsec, passport.totalCount);

    // Tier formula: >=2 verified records => Tier 1 (3.2x lift); every 5 consecutive deliveries => +1 tier (x2); each default => -2 tiers!
    const earnedTier = (passport.totalCount >= 2 ? 1 : 0) + Math.floor(consecutiveDeliveries / 5);
    const defaultPenaltyTiers = passport.defaultCount * 2;
    const tierLevel = Math.max(0, Math.min(5, earnedTier - defaultPenaltyTiers));

    const TIER_CAPS = [25000, 80000, 160000, 320000, 640000, 1280000];
    const TIER_NAMES = [
      'Tier 0 · Cold Start / Reset',
      'Tier 1 · Verified Starter (3.2×)',
      'Tier 2 · Repeat Operator (×2)',
      'Tier 3 · High-Trust Desk (×4)',
      'Tier 4 · Institutional Lead (×8)',
      'Tier 5 · Anchor Sovereign (×16)'
    ];
    const tierCapUsd = TIER_CAPS[tierLevel];
    const historicalCap30Usd = passport.totalAmountUsd > 0
      ? Math.floor(passport.totalAmountUsd * 0.30)
      : baselineNoRecordUsd;

    const firstRecommendedUsd = Math.min(tierCapUsd, Math.max(baselineNoRecordUsd, historicalCap30Usd));
    const liftMultiple = Number((firstRecommendedUsd / baselineNoRecordUsd).toFixed(1));
    const progressInCycle = consecutiveDeliveries % 5;
    const deliveriesNeededForNext2x = 5 - progressInCycle;
    const nextTierCapUsd = TIER_CAPS[Math.min(5, tierLevel + 1)];
    const growthRateK = Number((firstRecommendedUsd / baselineNoRecordUsd).toFixed(2));

    const covenant = covenantOverride
      || DEFAULT_COVENANTS.find(c => c.id === state.passport.selectedCovenantId)
      || DEFAULT_COVENANTS[0];
    const withinCap = covenant.amountUsd <= firstRecommendedUsd;
    const capStatusNote = withinCap
      ? `Approved · $${covenant.amountUsd.toLocaleString()} ≤ recommended cap $${firstRecommendedUsd.toLocaleString()} (30% historical ceiling: $${historicalCap30Usd.toLocaleString()})`
      : `Blocked by cap · $${covenant.amountUsd.toLocaleString()} > recommended cap $${firstRecommendedUsd.toLocaleString()}. Split into a pilot ≤ $${firstRecommendedUsd.toLocaleString()} or complete ${deliveriesNeededForNext2x} more deliveries.`;

    return {
      tierLevel,
      tierName: TIER_NAMES[tierLevel],
      tierCaps: TIER_CAPS,
      baselineNoRecordUsd,
      tierCapUsd,
      historicalCap30Usd,
      firstRecommendedUsd,
      liftMultiple,
      consecutiveDeliveries,
      graphFulfillBonus,
      progressInCycle,
      deliveriesNeededForNext2x,
      nextTierCapUsd,
      defaultPenaltyTiers,
      growthRateK,
      covenant,
      covenants: DEFAULT_COVENANTS,
      withinCap,
      capStatusNote
    };
  }

  function selectCovenant(covenantId) {
    const state = readState();
    if (DEFAULT_COVENANTS.some(c => c.id === covenantId)) {
      state.passport.selectedCovenantId = covenantId;
      saveState(state);
    }
    return getDelegationLadder();
  }

  function recordDeliveryEvent({
    title = 'Verified cohort benchmark delivery',
    counterparty = 'Fuse AI (Saurav Bubber)',
    counterpartyId = '',
    amountUsd = 50000,
    onTime = true,
    sourceStage = 'folding'
  } = {}) {
    const state = readState();
    const idx = (state.passport.entries || []).length + 1;
    const cpId = counterpartyId || `cp_${idx}_${String(counterparty).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`;
    state.passport.entries.unshift({
      id: `pass_${Date.now()}_${idx}`,
      title,
      counterparty,
      counterpartyId: cpId,
      verifier: 'Loka Relay Dual-Sign',
      amountUsd: Math.max(1000, Number(amountUsd) || 50000),
      status: 'verified',
      onTime: Boolean(onTime),
      disputed: false,
      dualSigned: true,
      verifiable: true,
      sourceStage,
      date: new Date().toISOString().slice(0, 10),
      signature: `Counterparty (${counterparty.split(' (')[0]}) + Verifier (Loka Relay)`
    });
    state.passport.consecutiveSinceLastDefault = (state.passport.consecutiveSinceLastDefault || 0) + (onTime ? 1 : 0);
    saveState(state);
    return { passport: getTrackRecordPassport(), ladder: getDelegationLadder() };
  }

  function recordDefaultEvent({
    title = 'Missed agreed 21-day telemetry SLA',
    counterparty = 'Pilot Counterparty',
    amountUsd = 45000,
    reason = 'Delivered 9 days late without notice — immutable penalty (-2 tiers)'
  } = {}) {
    const state = readState();
    if (!Array.isArray(state.passport.defaultRecords)) state.passport.defaultRecords = [];
    state.passport.defaultRecords.unshift({
      id: `def_${Date.now()}`,
      title,
      counterparty,
      amountUsd: Number(amountUsd) || 45000,
      reason,
      disputed: true,
      immutable: true,
      date: new Date().toISOString().slice(0, 10)
    });
    // Destroy faster than build: reset streak and drop 2 tiers!
    state.passport.consecutiveSinceLastDefault = 0;
    saveState(state);
    return { passport: getTrackRecordPassport(), ladder: getDelegationLadder() };
  }

  /* Perspective (透视 1.0) 4 Non-LLM Structural Pillars Telemetry */
  function getPerspectiveTelemetry() {
    const state = readState();
    const p = state.perspective || { round: 1, cards: [], corrections: [], structuredCorrections: [], falsifiers: [], falsifierLog: [] };
    const ie = globalScope?.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1 } };
    const intentGraph = ie?.getIntentGraph?.() || { version: 1, sessionCount: 1, timingHorizonWeight: 0.5, nodes: [], edges: [] };
    const tp = ie?.getTryPickFive?.() || { decidedCount: 0, agreedCount: 0, passedLine: false };
    const ledgerCal = globalScope?.TwinLedgerHarness?.getCalibrationSummary?.() || { settledCount: 0, avgPredictedPct: null, actualSuccessPct: null };
    const cardCal = computeCalibrationEngine();
    const overdueCount = (globalScope?.TwinGraphEngine?.getState?.()?.relationships || []).filter(r => Boolean(r.overduePromise)).length;

    const byAxis = { direction: 0, timing: 0, size: 0 };
    const sourceCorrections = (p.structuredCorrections && p.structuredCorrections.length)
      ? p.structuredCorrections
      : (p.corrections || []);
    for (const c of sourceCorrections) {
      if (c.axis === 'direction') byAxis.direction += 1;
      else if (c.axis === 'timing') byAxis.timing += 1;
      else if (c.axis === 'size') byAxis.size += 1;
    }

    const avgExAnteConfidencePct = p.cards?.length
      ? Math.round(p.cards.reduce((s, c) => s + (Number(c.calibratedProbPct ?? c.confidencePct) || 65), 0) / p.cards.length)
      : 66;
    const exPostCalibrationErrorPp = cardCal.settledCount > 0
      ? Math.round(cardCal.calibrationErrorPp)
      : (ledgerCal.settledCount > 0 && ledgerCal.avgPredictedPct !== null && ledgerCal.actualSuccessPct !== null)
        ? Math.abs(Math.round(ledgerCal.actualSuccessPct - ledgerCal.avgPredictedPct))
        : null;

    const falsifiers = p.falsifiers || [];
    const falsifiedList = falsifiers.filter(f => f.status === 'falsified');
    const clearedList = falsifiers.filter(f => f.status === 'cleared');
    const armedList = falsifiers.filter(f => f.status === 'armed');

    let falsifierTriggered = falsifiedList.length > 0;
    let falsifierMessage = 'Passing · 5-person bar active';
    if (falsifiedList.length > 0) {
      falsifierMessage = `Falsified (${falsifiedList.length}) · ${falsifiedList[0].evidence || falsifiedList[0].conditionText}`;
    } else if (tp.decidedCount >= 3 && tp.agreedCount < Math.min(tp.decidedCount, 4)) {
      falsifierTriggered = true;
      falsifierMessage = `Triggered · Only ${tp.agreedCount}/${tp.decidedCount} agreed (bar: 4/5) — adjust guess`;
    } else if (tp.passedLine || clearedList.length > 0) {
      falsifierMessage = tp.passedLine
        ? `Cleared · ${tp.agreedCount}/5 agreed (4/5 bar met)`
        : `Cleared · ${clearedList.length} falsifier condition(s) verified`;
    } else if (overdueCount > 0) {
      falsifierMessage = `Watching · ${armedList.length} armed · 1 overdue introducer promise flagged`;
    }

    return {
      round: p.round || 1,
      intensity: p.intensity || 'gentle',
      activeCardId: p.activeCardId || p.cards?.[0]?.id || null,
      structuredCorrectionsByAxis: byAxis,
      structuredCorrectionsCount: (p.structuredCorrections || []).length,
      recentStructuredCorrections: (p.structuredCorrections || []).slice(0, 5),
      totalCorrections: (p.corrections || []).length,
      avgExAnteConfidencePct,
      exPostCalibrationErrorPp,
      calibration: cardCal,
      falsifierStatus: {
        triggered: falsifierTriggered,
        message: falsifierMessage,
        armedCount: armedList.length,
        clearedCount: clearedList.length,
        falsifiedCount: falsifiedList.length,
        logCount: (p.falsifierLog || []).length
      },
      intentGraphVersion: intentGraph.version || intentState.intent?.version || 1,
      intentGraphSummary: {
        nodeCount: (intentGraph.nodes || []).length,
        edgeCount: (intentGraph.edges || []).length,
        sessionCount: intentGraph.sessionCount || 1,
        timingHorizonWeight: intentGraph.timingHorizonWeight ?? 0.5
      }
    };
  }

  function toggleAttachPassport() {
    const state = readState();
    state.passport.attachByDefault = !state.passport.attachByDefault;
    return saveState(state);
  }

  /* Step 6 & Step 7: Invite-Only Reception Twin Session + Live Pre-Meeting One-Pager */
  function getOrCreateReception(person) {
    const state = readState();
    const key = person?.key || 'exchange:pipe:harry-hurst';
    const name = person?.name || 'Harry Hurst';
    const org = person?.organization || 'Pipe';
    const role = person?.role || 'Co-founder';

    if (!state.receptions[key]) {
      const token = 'inv_' + key.replace(/[^a-z0-9]/gi, '').slice(-8) + '_' + Math.random().toString(36).slice(2, 6);
      state.receptions[key] = {
        id: 'rec_' + key,
        targetKey: key,
        targetName: name,
        targetRole: role,
        targetOrg: org,
        inviteToken: token,
        inviteUrl: `https://loka.chat/r/${token}`,
        active: true,
        directBookRequested: false,
        doNotContact: false,
        messages: [
          {
            id: 'rmsg_open',
            sender: 'twin',
            text: FIXED_AI_DISCLOSURE,
            citationVersion: 'Disclosure Policy v1.0',
            escalated: false,
            at: Date.now()
          }
        ],
        escalatedQuestions: [], // { id, question, reason, ownerReply: '', at }
        clearedTopics: [],
        createdAt: Date.now()
      };
      saveState(state);
    }
    return state.receptions[key];
  }

  function askReceptionTwin(targetKey, questionText, personFallback = null) {
    const state = readState();
    const session = state.receptions[targetKey] || getOrCreateReception(personFallback || { key: targetKey });
    const q = String(questionText || '').trim();
    if (!q || !session.active || session.doNotContact) return session;

    session.messages.push({
      id: 'gq_' + Date.now(),
      sender: 'guest',
      text: q,
      at: Date.now()
    });

    // Delegate strictly to HARD-CODED guardrail evaluator in TwinLedgerHarness!
    const guard = globalScope?.TwinLedgerHarness?.evaluateReceptionGuardrail?.(q, {
      viewerKey: targetKey,
      approvedMaterials: APPROVED_MATERIALS
    }) || {
      allowed: true,
      escalatedToOwner: true,
      reply: 'I am an AI Twin. I have forwarded this question directly to the founder to answer personally.',
      reason: 'Outside approved materials'
    };

    session.messages.push({
      id: 'ta_' + Date.now() + '_r',
      sender: 'twin',
      text: guard.reply,
      citationVersion: guard.citationVersion || '',
      escalated: Boolean(guard.escalatedToOwner),
      guardReason: guard.reason || '',
      at: Date.now()
    });

    if (guard.escalatedToOwner) {
      session.escalatedQuestions.push({
        id: 'esc_' + Date.now(),
        question: q,
        reason: guard.reason || 'Requires founder answer',
        ownerReply: '',
        at: Date.now()
      });
    } else if (guard.citationVersion) {
      const matched = APPROVED_MATERIALS.find(m => m.version === guard.citationVersion && m.keywords.some(k => q.toLowerCase().includes(k)));
      const topicTitle = matched?.title || 'Approved material question';
      if (!session.clearedTopics.includes(topicTitle)) {
        session.clearedTopics.push(topicTitle);
      }
    }

    saveState(state);
    return session;
  }

  function answerEscalatedQuestion(targetKey, escId, replyText) {
    const state = readState();
    const session = state.receptions[targetKey];
    if (!session) return null;
    const item = session.escalatedQuestions.find(e => e.id === escId);
    const clean = String(replyText || '').trim();
    if (!item || !clean) return session;
    item.ownerReply = clean;
    session.messages.push({
      id: 'own_' + Date.now(),
      sender: 'owner',
      text: `Founder personally replied: ${clean}`,
      at: Date.now()
    });
    saveState(state);
    return session;
  }

  function guestControlAction(targetKey, action) {
    const state = readState();
    const session = state.receptions[targetKey];
    if (!session) return null;
    if (action === 'direct_owner') {
      session.directBookRequested = true;
      session.messages.push({
        id: 'ctl_' + Date.now(),
        sender: 'system',
        text: 'Switched to direct founder contact — AI Twin stepped aside.',
        at: Date.now()
      });
    } else if (action === 'delete_chat') {
      session.messages = [{
        id: 'rmsg_open',
        sender: 'twin',
        text: FIXED_AI_DISCLOSURE,
        citationVersion: 'Disclosure Policy v1.0',
        escalated: false,
        at: Date.now()
      }];
      session.escalatedQuestions = [];
      session.clearedTopics = [];
      session.directBookRequested = false;
    } else if (action === 'do_not_contact') {
      session.doNotContact = true;
      session.active = false;
      globalScope?.TwinGraphEngine?.purgePersonData?.(targetKey);
      globalScope?.TwinPlaybookEngine?.markDoNotContact?.(targetKey);
    }
    saveState(state);
    return session;
  }

  /* Step 7: Build Live Pre-Meeting One-Pager from Reception session + Graph */
  function buildPreMeetingBrief(targetKey, personFallback = null) {
    const session = getOrCreateReception(personFallback || { key: targetKey });
    const pendingEscalations = (session.escalatedQuestions || []).filter(e => !e.ownerReply);
    const passport = getTrackRecordPassport();

    return {
      targetName: session.targetName,
      targetOrg: session.targetOrg,
      clearedCount: session.clearedTopics.length,
      clearedTopics: session.clearedTopics,
      pendingEscalations,
      allEscalations: session.escalatedQuestions || [],
      directBookRequested: session.directBookRequested,
      recommendedAgenda: [
        session.clearedTopics.length
          ? `Skip basics — ${session.targetName.split(' ')[0]} already reviewed ${session.clearedTopics.join(', ')} with your Twin (saves ~25 min).`
          : 'Open directly with the 1-page 40-company cohort anomaly sheet.',
        pendingEscalations.length
          ? `Address ${pendingEscalations.length} boundary question${pendingEscalations.length > 1 ? 's' : ''} personally: "${pendingEscalations[0].question}"`
          : 'Ask what single underwriting failure mode would make them pass on a pilot.',
        `Close with one verifiable 21-day next step (backed by your ${passport.verifiedCount} verified deliveries · ${passport.onTimeRatePct}% on-time).`
      ]
    };
  }

  /* ============================================================================
   * CONTROLLED AGENT-TO-AGENT (TWIN-TO-TWIN) 5-MESSAGE PROTOCOL (Details #3)
   * Rules: Only 5 message types (disclose / ask / answer / judge / handoff),
   * max 10 turns, Stop button on both sides, zero price/terms negotiation,
   * Fast-Clock AI updates logged separately from Slow-Clock Human ledger!
   * ============================================================================ */
  const A2A_ALLOWED_TYPES = ['disclose', 'ask', 'answer', 'judge', 'handoff'];

  function buildA2AScriptForPerson(person) {
    const name = person?.name || 'Harry Hurst';
    const first = name.split(' ')[0];
    const org = person?.organization || 'Pipe';
    const role = person?.role || 'Co-founder';
    const src = person?.sources?.[0]?.domain || 'public record';

    return [
      {
        type: 'disclose',
        typeLabel: 'Disclose',
        from: 'your_twin',
        speaker: 'Nora (Your Twin)',
        text: `I am Nora, an AI Twin representing the founder. Scope: verify fit & Q1 timing only — no valuation, terms, or commitments. Approved Brief v1.4.`,
        citation: 'Relay Auth · Brief v1.4'
      },
      {
        type: 'disclose',
        typeLabel: 'Disclose',
        from: 'their_twin',
        speaker: `${first}’s Twin`,
        text: `Acknowledged. I am ${name}’s AI screening Twin (${role}, ${org}). Authorized to answer mandate & calendar timing from approved profile only.`,
        citation: `Verified handle · ${src}`
      },
      {
        type: 'ask',
        typeLabel: 'Ask',
        from: 'your_twin',
        speaker: 'Nora (Your Twin)',
        text: `Factual check #1: Does ${first} currently have bandwidth or mandate room in Q1 for recurring-revenue underwriting discussions?`,
        citation: 'High-leverage timing check'
      },
      {
        type: 'answer',
        typeLabel: 'Answer',
        from: 'their_twin',
        speaker: `${first}’s Twin`,
        text: `Yes — Q4 slots are closed, but fresh Q1 review windows open second week of January. Main filter: raw billing-cohort proof (no hype decks).`,
        citation: 'Approved Q1 Availability Note',
        fastClockUpdate: { timingConfirmed: true, note: 'Fresh Q1 window confirmed by Target AI (Fast-Clock)' }
      },
      {
        type: 'ask',
        typeLabel: 'Ask',
        from: 'your_twin',
        speaker: 'Nora (Your Twin)',
        text: `Factual check #2: Our founder audited 40 recurring-revenue cohorts (Verified Record: 2 on-time deliveries, 0 disputes). Does that clear ${first}’s bar for a 20-min cohort stress-test?`,
        citation: 'Verified Record Passport v1.0'
      },
      {
        type: 'judge',
        typeLabel: 'Judge · Fit',
        from: 'their_twin',
        speaker: `${first}’s Twin`,
        text: `Assessment: FIT for a 20-min technical cohort review. Any commercial terms or pilot sizing must be decided by humans directly.`,
        citation: 'Bilateral Fit Check'
      },
      {
        type: 'handoff',
        typeLabel: 'Handoff',
        from: 'relay',
        speaker: 'Loka Relay',
        text: `Both Twins marked FIT (7/10 turns, 0 boundary violations). Handed back to both humans — contact route unlocked, Fast-Clock timing synced.`,
        citation: 'Protocol Complete · Fast-Clock Logged'
      }
    ];
  }

  function getOrCreateA2A(person) {
    const state = readState();
    if (!state.a2aSessions) state.a2aSessions = {};
    const key = person?.key || 'exchange:pipe:harry-hurst';
    if (!state.a2aSessions[key]) {
      const script = buildA2AScriptForPerson(person);
      state.a2aSessions[key] = {
        id: 'a2a_' + key,
        targetKey: key,
        targetName: person?.name || 'Harry Hurst',
        targetOrg: person?.organization || 'Pipe',
        status: 'active', // 'active' | 'handed_off' | 'stopped'
        maxTurns: 10,
        turnCount: 2,
        messages: script.slice(0, 2).map((m, i) => ({ ...m, id: `a2a_m_${i}`, at: Date.now() })),
        script,
        fastClockSynced: false,
        createdAt: Date.now()
      };
      saveState(state);
    }
    return state.a2aSessions[key];
  }

  function stepA2A(targetKey, personFallback = null, { runAll = false } = {}) {
    const state = readState();
    const session = (state.a2aSessions && state.a2aSessions[targetKey]) || getOrCreateA2A(personFallback || { key: targetKey });
    if (session.status !== 'active') return session;

    const advanceOnce = () => {
      if (session.turnCount >= session.maxTurns || session.turnCount >= session.script.length) {
        session.status = 'handed_off';
        return false;
      }
      const next = session.script[session.turnCount];
      if (!A2A_ALLOWED_TYPES.includes(next.type)) return false;
      session.messages.push({ ...next, id: `a2a_m_${session.turnCount}_${Date.now()}`, at: Date.now() });
      session.turnCount += 1;

      if (next.fastClockUpdate && !session.fastClockSynced) {
        session.fastClockSynced = true;
        // Log strictly as Fast-Clock AI (never mixed into Slow-Clock Human policy!)
        const lh = globalScope?.TwinLedgerHarness;
        const bets = lh?.getState?.()?.bets || [];
        const targetBet = bets.find(b => b.targetKey === targetKey);
        if (targetBet) {
          lh.settleOutcome({
            betId: targetBet.id,
            stageReached: 'first_meet',
            actorType: 'ai',
            reasonCategory: 'timing',
            auditorName: 'Loka Relay (Fast-Clock)',
            note: next.fastClockUpdate.note
          });
        }
      }

      if (next.type === 'handoff' || session.turnCount >= session.maxTurns || session.turnCount >= session.script.length) {
        session.status = 'handed_off';
        return false;
      }
      return true;
    };

    if (runAll) {
      while (advanceOnce()) {}
    } else {
      advanceOnce();
    }
    saveState(state);
    return session;
  }

  function stopA2A(targetKey) {
    const state = readState();
    const session = state.a2aSessions?.[targetKey];
    if (!session) return null;
    session.status = 'stopped';
    session.messages.push({
      id: 'a2a_stop_' + Date.now(),
      type: 'handoff',
      typeLabel: 'Stopped',
      from: 'relay',
      speaker: 'Loka Relay',
      text: 'Stopped immediately by human owner. No further messages exchanged.',
      citation: 'Owner Stop Override',
      at: Date.now()
    });
    saveState(state);
    return session;
  }

  function resetA2A(targetKey, personFallback = null) {
    const state = readState();
    if (state.a2aSessions) delete state.a2aSessions[targetKey];
    saveState(state);
    return getOrCreateA2A(personFallback || { key: targetKey });
  }

  return Object.freeze({
    APPROVED_MATERIALS,
    FIXED_AI_DISCLOSURE,
    A2A_ALLOWED_TYPES,
    DEFAULT_COVENANTS,
    getState: readState,
    resetState,
    setIntensity,
    reactToGuessCard,
    nextGuessRound,
    // Pillar 1: Structured Correction Engine
    classifyCorrectionText,
    classifyAndApplyStructuredCorrection,
    // Pillar 2: Confidence Calibration Engine
    computeCalibrationEngine,
    calibrateProbability,
    recordCardCalibrationOutcome,
    // Pillar 3: Active Falsifier Engine
    registerFalsifier,
    runFalsifierChecks,
    getTrackRecordPassport,
    getDelegationLadder,
    selectCovenant,
    recordDeliveryEvent,
    recordDefaultEvent,
    getPerspectiveTelemetry,
    toggleAttachPassport,
    getOrCreateReception,
    askReceptionTwin,
    answerEscalatedQuestion,
    guestControlAction,
    buildPreMeetingBrief,
    getOrCreateA2A,
    stepA2A,
    stopA2A,
    resetA2A
  });
});
