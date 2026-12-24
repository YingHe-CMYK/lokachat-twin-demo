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
      keywords: ['cohort', 'billing', 'default', 'adverse', 'data', 'underwrit', '40', 'benchmark', 'risk', 'model', '账单', '流失', '核验', '风控', '数据', '队列'],
      answer: 'We audited 40 recurring-revenue SaaS billing cohorts over 18 months. Default clustering concentrated in sub-$2M accounts with >18% annual churn; adding live payment-rail verification cut adverse selection by 62% in backtesting.'
    },
    {
      id: 'mat_team',
      version: 'Approved Brief v1.4',
      title: 'Team Operating Track Record',
      keywords: ['team', 'founder', 'background', 'experience', 'built', 'worked', 'together', 'track record', 'who', '团队', '创始人', '背景', '履历', '经历'],
      answer: 'The core team previously built real-time billing verification and B2B liquidity rails. Full line-item operating references (including one past underwriting call we got wrong) are shared in the 1-page packet ahead of meeting 1.'
    },
    {
      id: 'mat_pilot',
      version: 'Approved Brief v1.4',
      title: 'Pilot Tranche Structure & Reporting',
      keywords: ['pilot', 'tranche', 'how it works', 'settlement', 'verify', 'structure', 'process', 'timeline', 'days', '试跑', '流程', '周期', '21天', '怎么合作'],
      answer: 'Initial verification runs as a bounded 21-day pilot with direct read-only billing telemetry and weekly cohort reporting, allowing your risk team to inspect raw behavior before any larger allocation.'
    },
    {
      id: 'mat_passport',
      version: 'Verified Record v1.0',
      title: 'Verifiable Track Record & Fulfillments',
      keywords: ['record', 'passport', 'trust', 'proof', 'deliver', 'promise', 'counterparty', 'reference', '护照', '履约', '信任', '记录', '背书'],
      answer: 'Every shared benchmark and prior counterparty delivery is logged with timestamped provenance and independent counterparty verification (0 disputes on record).'
    }
  ];

  const FIXED_AI_DISCLOSURE = 'Hi — I’m an AI Twin representing the founder. I only answer from approved materials, never quote valuation, terms, or commitments, and the founder sees this chat.';

  const DEFAULT_GOOGLE_SCOPES = ['gmail', 'calendar', 'docs', 'contacts'];
  const DEFAULT_SENSITIVE_TOPICS = {
    health: false,
    family: false,
    personalFinance: false
  };
  const SCOPE_ALIAS_MAP = Object.freeze({
    gmail: 'email',
    mail: 'email',
    email: 'email',
    inbox: 'email',
    calendar: 'calendar',
    cal: 'calendar',
    docs: 'docs',
    doc: 'docs',
    drive: 'docs',
    sheets: 'docs',
    chats: 'chats',
    chat: 'chats',
    slack: 'chats',
    contacts: 'contacts',
    contact: 'contacts'
  });

  function normalizeScopeId(id) {
    const key = String(id || '').trim().toLowerCase();
    return SCOPE_ALIAS_MAP[key] || null;
  }

  function getNormalizedGoogleScopes() {
    const scopes = readState()?.perspective?.inputs?.googleAuth?.scopes || [];
    const seen = new Set();
    const out = [];
    for (const s of scopes) {
      const norm = normalizeScopeId(s);
      if (norm && !seen.has(norm)) {
        seen.add(norm);
        out.push(norm);
      }
    }
    return out;
  }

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

  function deterministicReceiptHash(seedStr) {
    const str = String(seedStr || '');
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (ch + i);
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    const p1 = h1.toString(16).padStart(8, '0').slice(0, 4);
    const p2 = h2.toString(16).padStart(8, '0').slice(-4);
    return `sha256:${p1}…${p2}`;
  }

  function normalizeCounterpartyId(counterparty, counterpartyId = '') {
    const explicit = String(counterpartyId || '').trim().toLowerCase();
    if (explicit) return explicit;
    const raw = String(counterparty || '').trim();
    const base = raw.split(' (')[0].split(' · ')[0].trim().toLowerCase();
    if (!base) return 'cp_unknown';
    if (base.includes('ksd capital') || base.includes('will davis')) return 'intro:will-davis';
    if (base.includes('revrisk labs') || base.includes('elena park')) return 'expert:cohort-auditor';
    if (base === 'pipe' || base.includes('harry hurst')) return 'exchange:pipe:harry-hurst';
    const slug = base.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 32);
    return slug ? `cp_${slug}` : 'cp_unknown';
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

  /* Build the gated Deep · Downward Avoidance card (《透视 1.0》第七节: 向下刺痛默认关闭，仅在用户主动调高强度为 direct 且未触发退让时可见；对事不对人，必带出路) */
  function buildDownwardAvoidanceCard(round = 1, corrections = [], intent = null, { calibrationLedger = null, nowMs = Date.now() } = {}) {
    const roundBoost = Math.min(20, (round - 1) * 7);
    const DAY_MS = 86400 * 1000;
    const rawDown = Math.min(82, 56 + roundBoost);
    const calDown = calibrateProbability(rawDown, calibrationLedger || []);
    const downId = `pg_deep_downward_r${round}`;
    const downFalsifierText = 'You send the unpolished 1-page cohort sheet to one real institutional underwriter within 7 days and get concrete pushback on the numbers rather than silence.';
    const evidenceList = [
      'Spent 18 days adding extra columns to the 40-cohort spreadsheet instead of shipping version 1 to an underwriter',
      'Opened two institutional buyer profiles twice over 6 weeks and closed both tabs with 0 notes sent',
      'Booked cycles with low-stakes advisors while postponing outreach to real check-writing credit desks'
    ];

    return {
      id: downId,
      layer: 'deep_downward',
      layerLabel: 'What you may be postponing',
      stingDirection: 'downward',
      gapSummary: 'You say you are waiting for cleaner data before contacting buyers, yet 18 days of spreadsheet polishing and 0 sent notes point to avoiding direct underwriting scrutiny.',
      linkedGraphNodeId: 'ig_want_institutional',
      headline: 'You’ve been polishing the cohort spreadsheet for 18 days and closed two buyer tabs without sending a single line — preparation has become a way to postpone real underwriting scrutiny.',
      observation: 'This is about one observable pattern in your log (18 days of edits, 0 messages), not a judgment on you — shipping one raw page ends the loop today.',
      guess: 'You are using extra cohort polishing to delay putting your current numbers in front of a real underwriter who could reject them.',
      evidence: evidenceList,
      evidenceSummary: evidenceList[0],
      surfaceVsReal: {
        surface: '“Just need one more week to clean the cohort spreadsheet before reaching out.”',
        real: 'The 40-cohort decay pattern is already clear enough for a 15-minute buyer critique — extra internal formatting is postponing the moment of external truth.'
      },
      optimizingFor: 'Replacing endless solo preparation with one bounded, low-ego reality check from a real buyer within 24 hours.',
      signals: [
        {
          source: 'Calendar & edit trace · 18 days',
          detail: 'Spent 18 consecutive days refining internal cohort tables while sending 0 outbound technical notes to institutional underwriters.'
        },
        {
          source: 'Profile hesitation trace · 6 weeks',
          detail: 'Inspected two active recurring-revenue buyer profiles twice and closed both without initiating contact.'
        },
        {
          source: 'Revealed choice cost',
          detail: 'Repeatedly traded high-signal buyer feedback for low-risk advisor conversations that cannot disprove the model.'
        }
      ],
      ruledOut: [
        'Another week of silent spreadsheet formatting before external review',
        'Waiting for a full investor deck before asking one operator to critique the raw anomaly table'
      ],
      actionableMoves: [
        {
          id: `mv_down_send_one_r${round}`,
          label: 'Send 1 unpolished anomaly page today',
          detail: 'Share the current 1-page 40-cohort table with one real underwriter in the next 24 hours — no new columns allowed.',
          done: false,
          doneAt: null
        },
        {
          id: `mv_down_freeze_r${round}`,
          label: 'Freeze internal spreadsheet edits for 7 days',
          detail: 'Pause solo model polishing until at least one external buyer points to a concrete line item they want verified.',
          done: false,
          doneAt: null
        }
      ],
      nextStepPreview: 'Send the current 1-page cohort table to one real underwriter today with zero deck attached, and ask for the single biggest flaw they see.',
      rawModelProbPct: calDown.rawModelProbPct,
      calibratedProbPct: calDown.calibratedProbPct,
      exAnteProbPct: calDown.exAnteProbPct,
      confidencePct: calDown.calibratedProbPct,
      calibrationAdjustmentPp: calDown.calibrationAdjustmentPp,
      outcome: null,
      settledAt: null,
      unexpectedTrue: false,
      unexpectedTrueAt: null,
      actionTaken: false,
      actionTakenAt: null,
      actedWithin7d: false,
      acceptedAt: null,
      nextAction: 'Ship the current 1-page cohort anomaly table to one real underwriter within 24 hours — stop adding spreadsheet columns.',
      tradeOff: 'Exposes unfinished edges early and risks a blunt pass, in exchange for ending weeks of solo hesitation.',
      falsifier: downFalsifierText,
      falsifierCheck: {
        id: `fals_${downId}`,
        cardId: downId,
        linkedGraphNodeId: 'ig_want_institutional',
        conditionText: downFalsifierText,
        checkType: 'custom_deadline',
        threshold: { windowDays: 7 },
        dueAtIso: new Date(nowMs + 7 * DAY_MS).toISOString(),
        status: 'armed',
        lastCheckedAt: null,
        evidence: null
      },
      status: 'pending'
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

    const midEvidence = [
      'Opened two institutional buyer profiles over 6 weeks, inspected their recurring-revenue bids, and sent 0 cold messages',
      'Spent 18 days auditing 40 raw SaaS billing cohorts instead of polishing fundraising slides',
      'Consistently ruled out pitch-deck advisors without firsthand transaction volume'
    ];
    const deepEvidence = [
      'Paused twice right before messaging Tier-1 institutional credit operators while booking smaller advisors',
      '40-cohort payment-rail audit already demonstrated a 62% adverse-selection drop in backtesting',
      '2 dual-signed counterparty deliveries ($280K verified volume, 0 disputes) clear the bounded-pilot bar'
    ];
    const routeEvidence = [
      'Will Davis (KSD Capital) explicitly offered to check with Harry once he sees the cleaned 40-cohort anomaly sheet (seg_01)',
      'Q4 institutional allocations are locked until fresh Q1 underwriting windows open in mid-January (seg_02)',
      'Clearing the 14-day overdue promise lifts introducer willingness 62% → 92% before any ask'
    ];

    const cards = [
      {
        id: midId,
        layer: 'mid',
        layerLabel: 'First read',
        stingDirection: 'none',
        gapSummary: 'You frame the search around general fintech investors, while your 6-week traces consistently select for firsthand recurring-revenue underwriters.',
        linkedGraphNodeId: 'ig_want_primary',
        headline: hasDirCorrection && lastNote
          ? lastNote
          : 'You’re not looking for another pitch-deck investor — you want an operator who has actually underwritten recurring-revenue bids and reads raw billing cohorts like a P&L.',
        observation: hasDirCorrection && lastNote
          ? 'Updated from your last note — Nora is re-scoring the shortlist against this sharper line.'
          : 'Over the last six weeks, you quietly inspected two buyer profiles and closed both tabs without sending a single cold note.',
        canonicalWant: hasDirCorrection && lastNote ? lastNote : want,
        guess: hasDirCorrection && lastNote ? lastNote : want,
        evidence: midEvidence,
        evidenceSummary: 'From six weeks of underwriting traces and two buyer profiles you studied closely without cold-messaging.',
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
        actionableMoves: [
          {
            id: `mv_mid_shortlist_r${round}`,
            label: 'Lock 3-operator shortlist',
            detail: 'Cap weekly outreach to three recurring-revenue operators backed by two independent deed sources each.',
            done: false,
            doneAt: null
          },
          {
            id: `mv_mid_trypick_r${round}`,
            label: 'Run 5-pick calibration check',
            detail: 'Rate 5 live operator picks (require ≥4/5 fit) before sending any outbound message.',
            done: false,
            doneAt: null
          }
        ],
        nextStepPreview: 'Lock a 3-person operator shortlist backed by two independent deed sources each, then run a 5-pick calibration check before any message goes out.',
        rawModelProbPct: calMid.rawModelProbPct,
        calibratedProbPct: calMid.calibratedProbPct,
        exAnteProbPct: calMid.exAnteProbPct,
        confidencePct: calMid.calibratedProbPct,
        calibrationAdjustmentPp: calMid.calibrationAdjustmentPp,
        outcome: null,
        settledAt: null,
        unexpectedTrue: false,
        unexpectedTrueAt: null,
        actionTaken: false,
        actionTakenAt: null,
        actedWithin7d: false,
        acceptedAt: null,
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
        stingDirection: 'upward',
        gapSummary: 'You are scoping down to smaller advisors as if Tier-1 buyers are too early, yet your 40-cohort audit and verified deliveries already clear their technical bar.',
        linkedGraphNodeId: 'ig_want_institutional',
        headline: hasSizeCorrection
          ? `Anchoring around a $${floor}M check may actually slow you down — one reference operator who validates the model unlocks multiple institutional bids behind them.`
          : 'You’ve been circling smaller advisors because Tier-1 institutional buyers feel too early — yet your recurring-revenue cohort audit already clears their real proof bar.',
        observation: 'You don’t need a polished deck to start that conversation; one buyer poking holes in a single benchmark page is enough.',
        guess: hasSizeCorrection
          ? `Anchoring around a $${floor}M check may actually slow you down — one reference operator who validates the model unlocks multiple institutional bids behind them.`
          : 'You’ve been circling smaller advisors because Tier-1 institutional buyers feel too early — yet your recurring-revenue cohort audit already clears their real proof bar.',
        evidence: deepEvidence,
        evidenceSummary: 'Your traces show you paused twice before messaging institutional buyers while spending cycles on smaller advisors.',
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
        actionableMoves: [
          {
            id: `mv_up_stresstest_r${round}`,
            label: 'Invite 1 Tier-1 buyer to stress-test 1 page',
            detail: 'Ask one institutional underwriter to poke holes in your 1-page cohort breakdown — zero valuation or terms pitched.',
            done: false,
            doneAt: null
          },
          {
            id: `mv_up_disclose_miss_r${round}`,
            label: 'Disclose 1 past underwriting miss upfront',
            detail: 'Include one concrete past underwriting call you got wrong to earn peer-level technical credibility.',
            done: false,
            doneAt: null
          }
        ],
        nextStepPreview: 'Invite one Tier-1 operator to stress-test your 1-page cohort breakdown (with one past underwriting miss disclosed candidly) — zero terms pitched on Meeting 1.',
        rawModelProbPct: calDeep.rawModelProbPct,
        calibratedProbPct: calDeep.calibratedProbPct,
        exAnteProbPct: calDeep.exAnteProbPct,
        confidencePct: calDeep.calibratedProbPct,
        calibrationAdjustmentPp: calDeep.calibrationAdjustmentPp,
        outcome: null,
        settledAt: null,
        unexpectedTrue: false,
        unexpectedTrueAt: null,
        actionTaken: false,
        actionTakenAt: null,
        actedWithin7d: false,
        acceptedAt: null,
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
        stingDirection: 'none',
        gapSummary: 'You are considering cold outreach to Harry Hurst while an unfulfilled 14-day promise to Will Davis sits directly in front of a 3× warm path.',
        linkedGraphNodeId: 'ig_route_will_davis',
        headline: hasTimingCorrection
          ? 'Rather than waiting passively for Q1 calendars to open, clear the promised note to Will Davis now so his warm intro is primed the day windows unlock.'
          : 'The cleanest door to Harry isn’t a clever cold message — it’s clearing the cohort anomaly note you promised Will Davis two weeks ago, with zero ask attached.',
        observation: 'Will already offered to check with Harry once he sees the cleaned numbers; clearing that promise first turns a cold reach into a warm handoff.',
        guess: hasTimingCorrection
          ? 'Rather than waiting passively for Q1 calendars to open, clear the promised note to Will Davis now so his warm intro is primed the day windows unlock.'
          : 'The cleanest door to Harry isn’t a clever cold message — it’s clearing the cohort anomaly note you promised Will Davis two weeks ago, with zero ask attached.',
        evidence: routeEvidence,
        evidenceSummary: 'Will Davis explicitly offered to check with Harry once you send the cleaned cohort anomalies.',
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
        actionableMoves: [
          {
            id: `mv_route_will_sheet_r${round}`,
            label: 'Ship anomaly sheet to Will Davis (zero ask)',
            detail: 'Send the cleaned 40-cohort anomaly sheet to Will Davis today with zero intro request attached.',
            done: false,
            doneAt: null
          },
          {
            id: `mv_route_q1_handoff_r${round}`,
            label: 'Queue mid-January warm handoff',
            detail: 'Schedule the 1-line warm check to Harry Hurst once Will confirms receipt ahead of Q1 allocation windows.',
            done: false,
            doneAt: null
          }
        ],
        nextStepPreview: 'Ship the cleaned anomaly sheet to Will Davis today with zero ask attached, then let Nora’s Self-Evolving Email Agent draft the mid-January warm handoff.',
        rawModelProbPct: calRoute.rawModelProbPct,
        calibratedProbPct: calRoute.calibratedProbPct,
        exAnteProbPct: calRoute.exAnteProbPct,
        confidencePct: calRoute.calibratedProbPct,
        calibrationAdjustmentPp: calRoute.calibrationAdjustmentPp,
        outcome: null,
        settledAt: null,
        unexpectedTrue: false,
        unexpectedTrueAt: null,
        actionTaken: false,
        actionTakenAt: null,
        actedWithin7d: false,
        acceptedAt: null,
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

  function getAllPerspectiveCards(perspective) {
    if (perspective?.excavationSession?.status === 'completed'
      && Array.isArray(perspective.excavationSession.synthesizedCards)
      && perspective.excavationSession.synthesizedCards.length > 0) {
      return [...perspective.excavationSession.synthesizedCards];
    }
    const base = Array.isArray(perspective?.cards) ? perspective.cards : [];
    return perspective?.downwardCard ? [...base, perspective.downwardCard] : [...base];
  }

  function findPerspectiveCard(perspective, cardId) {
    if (!cardId) return null;
    return getAllPerspectiveCards(perspective).find(c => c.id === cardId) || null;
  }

  function createDemoSeedEntries() {
    return [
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
    ];
  }

  function createDefaultInputs(twinNameOverride = null) {
    const resolvedName = String(twinNameOverride || globalScope?.TwinMindEngine?.getTwinName?.() || 'Nora').trim() || 'Nora';
    return {
      googleAuth: {
        connected: false,
        email: '',
        scopes: [...DEFAULT_GOOGLE_SCOPES],
        connectedAt: null
      },
      twinProfile: {
        name: resolvedName,
        intensity: 'gentle',
        sensitiveTopics: { ...DEFAULT_SENSITIVE_TOPICS }
      },
      choiceRecords: []
    };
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
    const downwardCard = buildDownwardAvoidanceCard(1, [], intent, { calibrationLedger: [], nowMs });
    return {
      version: 1,
      updatedAt: nowMs,
      // Perspective (透视 1.0) state
      perspective: {
        round: 1,
        intensity: 'gentle', // 'gentle' | 'direct' (user-controlled dose; auto-steps down on repeated 'no')
        consecutiveRejects: 0,
        resistanceSteppedDown: false,
        activeCardId: cards[0]?.id || null,
        inputs: createDefaultInputs(),
        cards,
        downwardCard,
        excavationSession: null,
        cardOutcomes: {}, // Durable map keyed by cardId: { cardId, round, layer, stingDirection, accepted, acceptedAt, unexpectedTrue, unexpectedTrueAt, actionTaken, actionTakenAt, actedWithin7d, movesDone }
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
        startingMode: 'demo_history', // 'new_user' ($25K, 0 deals, Tier 0) | 'demo_history' ($80K, 2 deals $280K, Tier 1)
        modeStartedAt: 0,
        attachByDefault: true,
        selectedCovenantId: 'cov_pilot_21d',
        baselineNoRecordUsd: 25000,
        consecutiveSinceLastDefault: 2,
        defaultRecords: [], // Immutable default ledger — never deleted!
        entries: createDemoSeedEntries(),
        telemetry: { views: 0, dealsFromView: 0, adoptedShares: 0 }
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
      // Seamless upgrade if older cached cards lacked Muse headline/observation, 4-pillar fields, rich 3-layer First Guess fields, or 5-field Output (evidence[], actionableMoves[])
      if (
        !saved.perspective.cards?.[0]?.headline
        || !saved.perspective.cards?.[0]?.falsifierCheck
        || !saved.perspective.cards?.[0]?.surfaceVsReal
        || !Array.isArray(saved.perspective.cards?.[0]?.actionableMoves)
        || !Array.isArray(saved.perspective.cards?.[0]?.evidence)
      ) {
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
      if (!saved.perspective.downwardCard || !Array.isArray(saved.perspective.downwardCard.actionableMoves)) {
        const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
        saved.perspective.downwardCard = buildDownwardAvoidanceCard(
          saved.perspective.round || 1,
          saved.perspective.corrections || [],
          intent,
          { calibrationLedger: saved.perspective.calibrationLedger || [] }
        );
        dirty = true;
      }
      if (!saved.perspective.inputs || !saved.perspective.inputs.googleAuth || !saved.perspective.inputs.twinProfile) {
        const defaults = createDefaultInputs();
        saved.perspective.inputs = {
          googleAuth: { ...defaults.googleAuth, ...(saved.perspective.inputs?.googleAuth || {}) },
          twinProfile: {
            ...defaults.twinProfile,
            ...(saved.perspective.inputs?.twinProfile || {}),
            intensity: saved.perspective.intensity || defaults.twinProfile.intensity,
            sensitiveTopics: {
              ...DEFAULT_SENSITIVE_TOPICS,
              ...(saved.perspective.inputs?.twinProfile?.sensitiveTopics || {})
            }
          },
          choiceRecords: Array.isArray(saved.perspective.inputs?.choiceRecords) ? saved.perspective.inputs.choiceRecords : []
        };
        dirty = true;
      }
      if (typeof saved.perspective.resistanceSteppedDown !== 'boolean') {
        saved.perspective.resistanceSteppedDown = (saved.perspective.consecutiveRejects || 0) >= 2;
        dirty = true;
      }
      if (!('excavationSession' in saved.perspective)) {
        saved.perspective.excavationSession = null;
        dirty = true;
      }
      if (!saved.perspective.cardOutcomes || typeof saved.perspective.cardOutcomes !== 'object') {
        saved.perspective.cardOutcomes = {};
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
      // Seamless upgrade for Folding 1.0 startingMode + 7-field passport & delegation ladder fields
      if (!saved.passport.startingMode) {
        saved.passport.startingMode = 'demo_history';
        saved.passport.modeStartedAt = 0;
        dirty = true;
      }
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
      if (!saved.passport.telemetry || typeof saved.passport.telemetry !== 'object') {
        saved.passport.telemetry = { views: 0, dealsFromView: 0, adoptedShares: 0 };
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
    const card = findPerspectiveCard(p, cardId)
      || findPerspectiveCard(p, p.activeCardId)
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

    const card = findPerspectiveCard(p, cardId);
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
        const misses = humanOuts.filter(o => !o.succeeded && !o.milestone);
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

  /* ============================================================================
   * PERSPECTIVE 1.0 — 3-INPUT PERSISTENCE, STING BOUNDARIES & 5 OFFICIAL METRICS
   * ============================================================================ */
  function ensurePerspectiveInputs(state) {
    const p = state.perspective;
    if (!p.inputs || typeof p.inputs !== 'object') {
      p.inputs = createDefaultInputs();
    }
    if (!p.inputs.googleAuth) {
      p.inputs.googleAuth = { connected: false, email: '', scopes: [...DEFAULT_GOOGLE_SCOPES], connectedAt: null };
    }
    if (!p.inputs.twinProfile) {
      p.inputs.twinProfile = { name: 'Nora', intensity: p.intensity || 'gentle', sensitiveTopics: { ...DEFAULT_SENSITIVE_TOPICS } };
    }
    if (!p.inputs.twinProfile.sensitiveTopics) {
      p.inputs.twinProfile.sensitiveTopics = { ...DEFAULT_SENSITIVE_TOPICS };
    }
    if (!Array.isArray(p.inputs.choiceRecords)) {
      p.inputs.choiceRecords = [];
    }
    if (!p.cardOutcomes || typeof p.cardOutcomes !== 'object') {
      p.cardOutcomes = {};
    }
    return p.inputs;
  }

  function upsertCardOutcome(p, card, patch = {}) {
    if (!card) return null;
    if (!p.cardOutcomes || typeof p.cardOutcomes !== 'object') p.cardOutcomes = {};
    const prev = p.cardOutcomes[card.id] || {
      cardId: card.id,
      round: p.round || 1,
      layer: card.layer || 'mid',
      stingDirection: card.stingDirection || 'none',
      accepted: false,
      acceptedAt: null,
      unexpectedTrue: false,
      unexpectedTrueAt: null,
      actionTaken: false,
      actionTakenAt: null,
      actedWithin7d: false,
      movesDone: []
    };
    const next = { ...prev, ...patch };
    p.cardOutcomes[card.id] = next;
    return next;
  }

  function saveGoogleAuth({ email = '', scopes = DEFAULT_GOOGLE_SCOPES, connected = true } = {}) {
    const state = readState();
    const inputs = ensurePerspectiveInputs(state);
    const cleanEmail = String(email || '').trim();
    const cleanScopes = Array.isArray(scopes) && scopes.length
      ? scopes.map(s => String(s || '').trim()).filter(Boolean)
      : [...DEFAULT_GOOGLE_SCOPES];
    const isConnected = Boolean(connected);
    inputs.googleAuth = {
      connected: isConnected,
      email: cleanEmail,
      scopes: cleanScopes,
      connectedAt: isConnected ? new Date().toISOString() : null
    };
    saveState(state);
    return { ...inputs.googleAuth, scopes: [...inputs.googleAuth.scopes] };
  }

  function setTwinHonestySettings({ name, intensity, sensitiveTopics } = {}) {
    const state = readState();
    const p = state.perspective;
    const inputs = ensurePerspectiveInputs(state);
    const profile = inputs.twinProfile;

    if (name !== undefined && String(name).trim()) {
      profile.name = String(name).trim().slice(0, 32);
    }

    const prevTopics = profile.sensitiveTopics || DEFAULT_SENSITIVE_TOPICS;
    profile.sensitiveTopics = {
      health: sensitiveTopics && 'health' in sensitiveTopics ? Boolean(sensitiveTopics.health) : Boolean(prevTopics.health),
      family: sensitiveTopics && 'family' in sensitiveTopics ? Boolean(sensitiveTopics.family) : Boolean(prevTopics.family),
      personalFinance: sensitiveTopics && 'personalFinance' in sensitiveTopics ? Boolean(sensitiveTopics.personalFinance) : Boolean(prevTopics.personalFinance)
    };

    if (intensity !== undefined) {
      const nextIntensity = intensity === 'direct' ? 'direct' : 'gentle';
      p.intensity = nextIntensity;
      profile.intensity = nextIntensity;
      if (nextIntensity === 'direct') {
        // Explicit user opt-in resets prior step-down guardrail
        p.resistanceSteppedDown = false;
        p.consecutiveRejects = 0;
      }
      const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
      p.cards = buildPerspectiveCards(p.round, p.intensity, p.corrections, intent, { calibrationLedger: p.calibrationLedger });
      p.downwardCard = buildDownwardAvoidanceCard(p.round, p.corrections, intent, { calibrationLedger: p.calibrationLedger });
      syncFalsifiersFromCards(p);
    }

    saveState(state);
    return {
      name: profile.name,
      intensity: profile.intensity,
      sensitiveTopics: { ...profile.sensitiveTopics }
    };
  }

  function recordChoiceWithCost({ choice = '', costPaid = '' } = {}) {
    const state = readState();
    const inputs = ensurePerspectiveInputs(state);
    const cleanChoice = String(choice || '').trim();
    const cleanCost = String(costPaid || '').trim();
    const record = {
      id: 'choice_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      choice: cleanChoice,
      costPaid: cleanCost,
      recordedAt: new Date().toISOString()
    };
    inputs.choiceRecords.push(record);

    // Enrich Persistent Intent Graph with revealed choice cost (separate node so core nodes stay stable)
    const ie = globalScope?.TwinIntentEngine;
    if (cleanChoice && ie?.upsertIntentGraphNode) {
      ie.upsertIntentGraphNode({
        id: `ig_${record.id}`,
        kind: 'want',
        label: cleanCost ? `${cleanChoice} (cost paid: ${cleanCost})` : cleanChoice,
        layer: 'deep',
        source: 'choice',
        initialStrength: 0.84,
        strengthDelta: 0.08,
        reason: 'Revealed choice & cost paid (Perspective Input 2)'
      });
    }

    saveState(state);
    return { ...record };
  }

  function setExcavationSession(session = null) {
    const state = readState();
    const p = state.perspective;
    p.excavationSession = session && typeof session === 'object'
      ? JSON.parse(JSON.stringify(session))
      : null;

    if (p.excavationSession?.status === 'completed'
      && Array.isArray(p.excavationSession.synthesizedCards)
      && p.excavationSession.synthesizedCards.length > 0) {
      const visible = p.excavationSession.synthesizedCards.filter(
        c => isDownwardStingUnlocked(p) || (c.layer !== 'deep_downward' && c.stingDirection !== 'downward')
      );
      if (visible[0]?.id) p.activeCardId = visible[0].id;
    } else if (!p.excavationSession && p.cards?.[0]?.id) {
      p.activeCardId = p.cards[0].id;
    }

    saveState(state);
    return p.excavationSession;
  }

  function isDownwardStingUnlocked(perspective) {
    const p = perspective || readState().perspective;
    return p.intensity === 'direct'
      && !p.resistanceSteppedDown
      && (p.consecutiveRejects || 0) < 2;
  }

  function getVisiblePerspectiveCards() {
    const state = readState();
    const p = state.perspective;
    const allowDownward = isDownwardStingUnlocked(p);

    if (p.excavationSession?.status === 'completed'
      && Array.isArray(p.excavationSession.synthesizedCards)
      && p.excavationSession.synthesizedCards.length > 0) {
      const excCards = p.excavationSession.synthesizedCards;
      return allowDownward
        ? [...excCards]
        : excCards.filter(c => c.layer !== 'deep_downward' && c.stingDirection !== 'downward');
    }

    const baseCards = Array.isArray(p.cards) ? p.cards : [];

    if (allowDownward && p.downwardCard) {
      const out = [];
      let inserted = false;
      for (const c of baseCards) {
        out.push(c);
        if (c.layer === 'deep_upward' && !inserted) {
          out.push(p.downwardCard);
          inserted = true;
        }
      }
      if (!inserted) out.push(p.downwardCard);
      return out;
    }

    return baseCards.filter(c => c.layer !== 'deep_downward' && c.stingDirection !== 'downward');
  }

  function computePerspectiveMetrics() {
    const state = readState();
    const p = state.perspective;
    const cal = computeCalibrationEngine();
    const outcomes = Object.values(p.cardOutcomes || {});

    const totalJudged = Number(p.metrics?.totalJudged || 0);
    const firstHitCount = Number(p.metrics?.firstHitCount || 0);
    const firstTryHitRatePct = totalJudged > 0 ? Math.round((firstHitCount / totalJudged) * 100) : 0;

    // Direction corrections ÷ total corrections (excluding pure 'yes' confirmations)
    const structuredList = Array.isArray(p.structuredCorrections) ? p.structuredCorrections : [];
    const nonYesCorrections = structuredList.length
      ? structuredList
      : (p.corrections || []).filter(c => c.verdict !== 'yes');
    const directionCorrectionsCount = nonYesCorrections.filter(c => c.axis === 'direction').length;
    const totalCorrectionsCount = nonYesCorrections.length;
    const directionFixRatePct = totalCorrectionsCount > 0
      ? Math.round((directionCorrectionsCount / totalCorrectionsCount) * 100)
      : 0;

    // Accepted cards, Surprise Rate (>=20%), and #1 Main Metric: 7-day Action Rate (>=30%)
    const acceptedRecords = outcomes.filter(o => o.accepted);
    const acceptedCount = Math.max(acceptedRecords.length, firstHitCount);
    const unexpectedTrueCount = acceptedRecords.filter(o => o.unexpectedTrue).length;
    const actedWithin7dCount = acceptedRecords.filter(o => o.actedWithin7d).length;

    const surpriseRatePct = acceptedCount > 0
      ? Math.round((unexpectedTrueCount / acceptedCount) * 100)
      : 0;
    const actionRate7dPct = acceptedCount > 0
      ? Math.round((actedWithin7dCount / acceptedCount) * 100)
      : 0;

    const calibrationGapPp = cal.settledCount > 0 && cal.avgExAntePct !== null && cal.realizedHitRatePct !== null
      ? Number(Math.abs(cal.avgExAntePct - cal.realizedHitRatePct).toFixed(1))
      : null;

    return {
      firstTryHitRatePct,
      directionFixRatePct,
      surpriseRatePct,
      actionRate7dPct,
      calibrationGapPp,
      counts: {
        totalJudged,
        firstHitCount,
        acceptedCount,
        unexpectedTrueCount,
        actedWithin7dCount,
        totalCorrections: totalCorrectionsCount,
        directionCorrections: directionCorrectionsCount,
        settledCount: cal.settledCount
      },
      targets: {
        firstTryHitRatePct: { round1: 30, round10: 60 },
        directionFixRatePct: { round10Max: 20 },
        surpriseRatePct: { min: 20 },
        actionRate7dPct: { min: 30, isMainMetric: true },
        calibrationGapPp: { max: 10 }
      },
      meetsTargets: {
        firstTryHit: totalJudged > 0 && firstTryHitRatePct >= 30,
        directionFix: totalCorrectionsCount > 0 && directionFixRatePct < 20,
        surpriseRate: acceptedCount > 0 && surpriseRatePct >= 20,
        actionRate7d: acceptedCount > 0 && actionRate7dPct >= 30,
        calibrationGap: cal.settledCount > 0 && calibrationGapPp !== null && calibrationGapPp <= 10
      }
    };
  }

  function markCardActionTaken(cardId, moveId = null, { nowMs = Date.now(), done = true } = {}) {
    const state = readState();
    const p = state.perspective;
    const card = findPerspectiveCard(p, cardId);
    if (!card) {
      return { ok: false, error: 'Card not found', cardId, moveId, metrics: computePerspectiveMetrics() };
    }

    const moves = Array.isArray(card.actionableMoves) ? card.actionableMoves : [];
    const targetMove = moveId ? moves.find(m => m.id === moveId) : moves[0];
    if (!targetMove) {
      return { ok: false, error: 'Actionable move not found', cardId, moveId, metrics: computePerspectiveMetrics() };
    }

    const nowIso = new Date(nowMs).toISOString();
    targetMove.done = Boolean(done);
    targetMove.doneAt = targetMove.done ? nowIso : null;

    // Acting on a pending card implicitly confirms it as accepted & hit
    if (targetMove.done && card.status === 'pending') {
      card.status = 'yes';
      card.acceptedAt = card.acceptedAt || nowIso;
      p.consecutiveRejects = 0;
      p.metrics.totalJudged += 1;
      p.metrics.firstHitCount += 1;
      recordCardCalibrationOutcome(card.id, true, { source: 'card_action_taken', moveId: targetMove.id });
    } else if (card.status === 'yes' && !card.acceptedAt) {
      card.acceptedAt = nowIso;
    }

    const anyDone = moves.some(m => m.done);
    card.actionTaken = anyDone;
    card.actionTakenAt = anyDone ? (card.actionTakenAt || nowIso) : null;

    const acceptedMs = card.acceptedAt ? Date.parse(card.acceptedAt) : nowMs;
    const within7d = Number.isFinite(acceptedMs) ? (nowMs - acceptedMs) <= 7 * 86400 * 1000 : true;
    card.actedWithin7d = Boolean(anyDone && within7d);

    upsertCardOutcome(p, card, {
      accepted: card.status === 'yes' || anyDone,
      acceptedAt: card.acceptedAt || nowIso,
      actionTaken: card.actionTaken,
      actionTakenAt: card.actionTakenAt,
      actedWithin7d: card.actedWithin7d,
      movesDone: moves.filter(m => m.done).map(m => m.id)
    });

    saveState(state);
    return {
      ok: true,
      cardId: card.id,
      moveId: targetMove.id,
      move: { ...targetMove },
      actedWithin7d: card.actedWithin7d,
      card,
      metrics: computePerspectiveMetrics()
    };
  }

  function markCardUnexpectedTrue(cardId, { nowMs = Date.now() } = {}) {
    const state = readState();
    const p = state.perspective;
    const card = findPerspectiveCard(p, cardId);
    if (!card) {
      return { ok: false, error: 'Card not found', cardId, metrics: computePerspectiveMetrics() };
    }

    const nowIso = new Date(nowMs).toISOString();
    const alreadyUnexpected = Boolean(card.unexpectedTrue || p.cardOutcomes?.[card.id]?.unexpectedTrue);

    if (card.status === 'pending') {
      card.status = 'yes';
      card.acceptedAt = card.acceptedAt || nowIso;
      p.consecutiveRejects = 0;
      p.metrics.totalJudged += 1;
      p.metrics.firstHitCount += 1;
      recordCardCalibrationOutcome(card.id, true, { source: 'card_unexpected_true', surprised: true });
    } else if (card.status === 'yes' && !card.acceptedAt) {
      card.acceptedAt = nowIso;
    }

    card.unexpectedTrue = true;
    card.unexpectedTrueAt = card.unexpectedTrueAt || nowIso;
    if (!alreadyUnexpected) {
      p.metrics.surprisedHits = (p.metrics.surprisedHits || 0) + 1;
    }

    upsertCardOutcome(p, card, {
      accepted: true,
      acceptedAt: card.acceptedAt || nowIso,
      unexpectedTrue: true,
      unexpectedTrueAt: card.unexpectedTrueAt
    });

    saveState(state);
    return {
      ok: true,
      cardId: card.id,
      unexpectedTrue: true,
      card,
      metrics: computePerspectiveMetrics()
    };
  }

  /* Perspective (透视) Actions: React to a guess card (Spot on / Close + structured correction / Not this) */
  function setIntensity(level) {
    const state = readState();
    const p = state.perspective;
    const inputs = ensurePerspectiveInputs(state);
    const nextLevel = level === 'direct' ? 'direct' : 'gentle';
    p.intensity = nextLevel;
    inputs.twinProfile.intensity = nextLevel;
    if (nextLevel === 'direct') {
      p.resistanceSteppedDown = false;
      p.consecutiveRejects = 0;
    }
    const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    p.cards = buildPerspectiveCards(
      p.round,
      p.intensity,
      p.corrections,
      intent,
      { calibrationLedger: p.calibrationLedger }
    );
    p.downwardCard = buildDownwardAvoidanceCard(
      p.round,
      p.corrections,
      intent,
      { calibrationLedger: p.calibrationLedger }
    );
    syncFalsifiersFromCards(p);
    return saveState(state);
  }

  function reactToGuessCard(cardId, verdict, { axis = 'none', note = '', surprised = false } = {}) {
    const state = readState();
    const p = state.perspective;
    const inputs = ensurePerspectiveInputs(state);
    const card = findPerspectiveCard(p, cardId);
    if (!card) return state;

    card.status = verdict;
    p.metrics.totalJudged += 1;

    const cleanNote = String(note || '').trim();
    const ie = globalScope?.TwinIntentEngine;

    let structuredRec = null;

    if (verdict === 'yes') {
      const nowIso = new Date().toISOString();
      p.consecutiveRejects = 0;
      p.metrics.firstHitCount += 1;
      card.acceptedAt = card.acceptedAt || nowIso;
      if (surprised) {
        if (!card.unexpectedTrue) p.metrics.surprisedHits = (p.metrics.surprisedHits || 0) + 1;
        card.unexpectedTrue = true;
        card.unexpectedTrueAt = card.unexpectedTrueAt || nowIso;
      }

      upsertCardOutcome(p, card, {
        accepted: true,
        acceptedAt: card.acceptedAt,
        unexpectedTrue: Boolean(card.unexpectedTrue),
        unexpectedTrueAt: card.unexpectedTrueAt || null,
        actionTaken: Boolean(card.actionTaken),
        actionTakenAt: card.actionTakenAt || null,
        actedWithin7d: Boolean(card.actedWithin7d)
      });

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
          layer: (card.layer === 'deep_upward' || card.layer === 'deep_downward') ? 'deep' : 'mid',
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
      p.downwardCard = buildDownwardAvoidanceCard(
        p.round,
        p.corrections,
        updatedIntent,
        { calibrationLedger: p.calibrationLedger }
      );
      p.activeCardId = p.cards[0]?.id || null;
      syncFalsifiersFromCards(p);
    } else if (verdict === 'no') {
      p.consecutiveRejects += 1;
      // 《透视 1.0》边界：看反应退让 — 出现连续2次拒绝/回避自动降强度并隐藏向下刺痛卡，绝不加码！
      if (p.consecutiveRejects >= 2) {
        p.resistanceSteppedDown = true;
        if (p.intensity === 'direct') {
          p.intensity = 'gentle';
        }
        inputs.twinProfile.intensity = 'gentle';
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
    const p = state.perspective;
    p.round += 1;
    const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    p.cards = buildPerspectiveCards(
      p.round,
      p.intensity,
      p.corrections,
      intent,
      { calibrationLedger: p.calibrationLedger }
    );
    p.downwardCard = buildDownwardAvoidanceCard(
      p.round,
      p.corrections,
      intent,
      { calibrationLedger: p.calibrationLedger }
    );
    p.activeCardId = p.cards[0]?.id || null;
    syncFalsifiersFromCards(p);
    return saveState(state);
  }

  /* Folding (折叠 1.0) Starting Mode Switcher: 'new_user' ($25K Day-0, 0 deals, Tier 0) vs 'demo_history' ($80K, 2 deals $280K, Tier 1) */
  function setPassportStartingMode(mode = 'demo_history') {
    const state = readState();
    const normalizedMode = mode === 'new_user' ? 'new_user' : 'demo_history';
    state.passport.startingMode = normalizedMode;
    state.passport.baselineNoRecordUsd = 25000;
    state.passport.defaultRecords = [];

    if (normalizedMode === 'new_user') {
      state.passport.modeStartedAt = Date.now();
      state.passport.entries = [];
      state.passport.consecutiveSinceLastDefault = 0;
      state.passport.selectedCovenantId = 'cov_anomaly_memo';
    } else {
      state.passport.modeStartedAt = 0;
      state.passport.entries = createDemoSeedEntries();
      state.passport.consecutiveSinceLastDefault = 2;
      state.passport.selectedCovenantId = 'cov_pilot_21d';
    }

    saveState(state);
    return {
      mode: normalizedMode,
      passport: getTrackRecordPassport(),
      ladder: getDelegationLadder()
    };
  }

  /* Folding (折叠 1.0) Output 1: 7-Field Portable Verifiable Record Passport */
  function getTrackRecordPassport() {
    const state = readState();
    const startingMode = state.passport.startingMode === 'new_user' ? 'new_user' : 'demo_history';
    const modeStartedAt = Number(state.passport.modeStartedAt || 0);
    const graphState = globalScope?.TwinGraphEngine?.getState?.() || { relationships: [], segments: [] };
    const intentState = globalScope?.TwinIntentEngine?.getState?.() || { intent: { moves: [] } };
    const ledgerCal = globalScope?.TwinLedgerHarness?.getCalibrationSummary?.() || { settledCount: 0, avgPredictedPct: null, actualSuccessPct: null, aiFastClockCount: 0 };
    const cardCal = computeCalibrationEngine();

    const entries = [...(state.passport.entries || [])];
    const defaultRecords = (state.passport.defaultRecords || []).map(d => (
      Object.isFrozen(d)
        ? d
        : Object.freeze({
          ...d,
          resolution: String(d.resolution || 'Unresolved — immutable record (-2 tiers)'),
          penaltyTiers: Number(d.penaltyTiers ?? 2),
          immutable: true
        })
    ));

    // Skip seg_fulfill_* segments already claimed by an explicit entry via sourceSegmentId (prevents Will Davis double-counting)
    const claimedSegIds = new Set(entries.map(e => e.sourceSegmentId).filter(Boolean));

    // Pull any newly fulfilled promises from Graph segments (in 'new_user' mode, only pull items fulfilled after modeStartedAt)
    if (startingMode !== 'new_user') {
      for (const seg of (graphState.segments || [])) {
        if (seg.id.startsWith('seg_fulfill_') && !entries.some(e => e.id === seg.id) && !claimedSegIds.has(seg.id)) {
          entries.unshift({
            id: seg.id,
            title: seg.gave || 'Fulfilled promised delivery',
            counterparty: 'KSD Capital (Will Davis)',
            counterpartyId: 'intro:will-davis',
            sourceSegmentId: seg.id,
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

      // Pull acted moves from Perspective/Intent as self-actions (excluded from monetary totals, dualSigned & distinctCounterparties)
      for (const m of (intentState.intent?.moves || [])) {
        if (m.acted && !entries.some(e => e.id === `move_${m.id}`)) {
          entries.unshift({
            id: `move_${m.id}`,
            title: m.text,
            counterparty: 'Perspective Action Log',
            counterpartyId: 'action:self',
            verifier: 'Loka Intent Audit',
            amountUsd: 0,
            status: 'verified',
            onTime: true,
            disputed: false,
            dualSigned: false,
            verifiable: true,
            sourceStage: 'perspective',
            date: new Date().toISOString().slice(0, 10),
            signature: 'Self action logged · excluded from monetary total'
          });
        }
      }
    } else if (modeStartedAt > 0) {
      for (const m of (intentState.intent?.moves || [])) {
        if (m.acted && Number(m.addedAt || 0) > modeStartedAt && !entries.some(e => e.id === `move_${m.id}`)) {
          entries.unshift({
            id: `move_${m.id}`,
            title: m.text,
            counterparty: 'Perspective Action Log',
            counterpartyId: 'action:self',
            verifier: 'Loka Intent Audit',
            amountUsd: 0,
            status: 'verified',
            onTime: true,
            disputed: false,
            dualSigned: false,
            verifiable: true,
            sourceStage: 'perspective',
            date: new Date().toISOString().slice(0, 10),
            signature: 'Self action logged · excluded from monetary total'
          });
        }
      }
    }

    const monetaryEntries = entries.filter(e => e.counterpartyId !== 'action:self');
    const selfActionCount = entries.length - monetaryEntries.length;

    const overdueCount = (graphState.relationships || []).filter(r => Boolean(r.overduePromise)).length;
    const verifiedCount = monetaryEntries.length;
    const totalAmountUsd = monetaryEntries.reduce((sum, e) => sum + (Number(e.amountUsd) || 0), 0);
    const onTimeDeliveries = monetaryEntries.filter(e => e.onTime !== false).length;
    const totalCommitments = monetaryEntries.length + defaultRecords.length;
    const onTimeRatePct = totalCommitments > 0 ? Math.round((onTimeDeliveries / totalCommitments) * 100) : 100;

    const disputeCount = monetaryEntries.filter(e => Boolean(e.disputed)).length + defaultRecords.filter(d => Boolean(d.disputed)).length;
    const disputeRatePct = totalCommitments > 0 ? Number(((disputeCount / totalCommitments) * 100).toFixed(1)) : 0;

    // Distinct counterparties & concentration check (anti-wash trading; excludes action:self)
    const cpVolumeMap = new Map();
    for (const e of monetaryEntries) {
      const k = normalizeCounterpartyId(e.counterparty, e.counterpartyId);
      cpVolumeMap.set(k, (cpVolumeMap.get(k) || 0) + (Number(e.amountUsd) || 0));
    }
    const distinctCounterparties = cpVolumeMap.size;
    const maxCpVol = cpVolumeMap.size ? Math.max(...cpVolumeMap.values()) : 0;
    const topCounterpartySharePct = totalAmountUsd > 0 ? Math.round((maxCpVol / totalAmountUsd) * 100) : 0;
    const antiWashPassed = distinctCounterparties >= 2 && topCounterpartySharePct <= 70;

    // Dual signatures & verifiable rate (target >= 90%; excludes action:self)
    const verifiableCount = monetaryEntries.filter(e => e.verifiable !== false && e.dualSigned !== false).length;
    const verifiableRatePct = verifiedCount > 0 ? Math.round((verifiableCount / verifiedCount) * 100) : 100;

    // Field #4: Merge Perspective calibrationLedger with Outreach Ledger calibration summary
    const cCount = Number(cardCal.settledCount || 0);
    const lCount = Number(ledgerCal.settledCount || 0);
    const combinedSettledCount = cCount + lCount;
    let combinedAvgPred = null;
    let combinedActualPct = null;
    let calibrationErrorPp = null;
    if (combinedSettledCount > 0) {
      const predSum = (cCount > 0 ? Number(cardCal.avgExAntePct || 0) * cCount : 0)
        + (lCount > 0 ? Number(ledgerCal.avgPredictedPct || 0) * lCount : 0);
      const actualSum = (cCount > 0 ? Number(cardCal.realizedHitRatePct || 0) * cCount : 0)
        + (lCount > 0 ? Number(ledgerCal.actualSuccessPct || 0) * lCount : 0);
      combinedAvgPred = Math.round(predSum / combinedSettledCount);
      combinedActualPct = Math.round(actualSum / combinedSettledCount);
      calibrationErrorPp = Math.abs(combinedActualPct - combinedAvgPred);
    }

    const calibrationLine = combinedSettledCount > 0 && combinedAvgPred !== null
      ? `Predicted ${combinedAvgPred}% vs Actual ${combinedActualPct}% (${combinedSettledCount} settled · Δ${calibrationErrorPp}pp)`
      : 'Awaiting first settled outcome';

    const rawEarnedTier = startingMode === 'new_user'
      ? Math.floor(verifiedCount / 5)
      : (verifiedCount >= 2 ? 1 + Math.floor(verifiedCount / 5) : 0);
    const effectiveTier = Math.max(0, rawEarnedTier - (defaultRecords.length * 2));
    const trustTier = defaultRecords.length > 0
      ? `Tier ${effectiveTier} · Adjusted after default (-${defaultRecords.length * 2} tiers)`
      : startingMode === 'new_user'
        ? (effectiveTier >= 2
          ? `Tier ${effectiveTier} · Repeat Operator (${Math.pow(2, effectiveTier)}.0×)`
          : effectiveTier === 1
            ? 'Tier 1 · Earned Growth (2.0×)'
            : 'Tier 0 · New Account Starter (1.0×)')
        : (verifiedCount >= 5
          ? `Tier ${effectiveTier} · Verified Repeat Operator (×2)`
          : verifiedCount >= 2
            ? 'Tier 1 · Verified Starter (3.2×)'
            : 'Tier 0 · Cold Start');

    const telemetry = state.passport.telemetry || { views: 0, dealsFromView: 0, adoptedShares: 0 };

    return {
      // Backward-compatible fields (Proof H)
      startingMode,
      attachByDefault: Boolean(state.passport.attachByDefault),
      verifiedCount,
      selfActionCount,
      hasCommitments: totalCommitments > 0,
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
      calibrationSettledCount: combinedSettledCount,
      calibrationBreakdown: { perspectiveCount: cCount, ledgerCount: lCount },
      defaultRecords,
      defaultCount: defaultRecords.length,
      distinctCounterparties,
      topCounterpartySharePct,
      antiWashPassed,
      verifiableRatePct,
      verifiableTargetPct: 90,
      signatures: monetaryEntries.map(e => ({
        id: e.id,
        title: e.title,
        counterparty: e.counterparty,
        verifier: e.verifier || 'Loka Relay Audit',
        dualSigned: e.dualSigned !== false,
        verifiable: e.verifiable !== false,
        receiptHash: e.receiptHash || deterministicReceiptHash(`${e.id}|${e.title}|${e.counterparty}|${e.amountUsd}|${e.date}`)
      })),
      telemetry: { ...telemetry },
      inputsSummary: {
        actionRecordCount: verifiedCount,
        selfActionCount,
        reconciliationCount: combinedSettledCount,
        fastClockSignals: ledgerCal.aiFastClockCount || 0
      }
    };
  }

  /* Folding (折叠 1.0) Output 2: Formula-Driven Delegation Ladder & Machine-Verifiable Predicate */
  function getDelegationLadder(covenantOverride = null) {
    const state = readState();
    const startingMode = state.passport.startingMode === 'new_user' ? 'new_user' : 'demo_history';
    const passport = getTrackRecordPassport();
    const baselineNoRecordUsd = state.passport.baselineNoRecordUsd || 25000;

    // Count consecutive on-time deliveries since last default
    const graphFulfillBonus = startingMode === 'new_user'
      ? 0
      : (globalScope?.TwinGraphEngine?.getState?.()?.segments || []).filter(s => s.id.startsWith('seg_fulfill_')).length;
    const baseConsec = Number.isFinite(state.passport.consecutiveSinceLastDefault)
      ? state.passport.consecutiveSinceLastDefault
      : passport.totalCount;
    const hasLateDelivery = (passport.entries || []).some(e => e.onTime === false && e.counterpartyId !== 'action:self');
    const consecutiveDeliveries = (passport.defaultCount > 0 || hasLateDelivery)
      ? Math.max(0, baseConsec)
      : Math.max(baseConsec, passport.totalCount);

    // Tier formula:
    // - 'new_user': starts cleanly at Tier 0 ($25K, 1.0x); every 5 consecutive on-time deliveries => +1 tier (x2: $25K -> $50K -> $100K...); each default => -2 tiers!
    // - 'demo_history': >=2 verified records => Tier 1 ($80K, 3.2x lift); every 5 consecutive deliveries => +1 tier (x2: $80K -> $160K...); each default => -2 tiers!
    const earnedTier = startingMode === 'new_user'
      ? Math.floor(consecutiveDeliveries / 5)
      : (passport.totalCount >= 2 ? 1 : 0) + Math.floor(consecutiveDeliveries / 5);
    const defaultPenaltyTiers = passport.defaultCount * 2;
    const tierLevel = Math.max(0, Math.min(5, earnedTier - defaultPenaltyTiers));

    const TIER_CAPS = startingMode === 'new_user'
      ? [25000, 50000, 100000, 200000, 400000, 800000]
      : [25000, 80000, 160000, 320000, 640000, 1280000];
    const TIER_NAMES = startingMode === 'new_user'
      ? [
          'Tier 0 · New Account Starter (1.0×)',
          'Tier 1 · Earned Growth (2.0×)',
          'Tier 2 · Repeat Operator (4.0×)',
          'Tier 3 · High-Trust Desk (8.0×)',
          'Tier 4 · Institutional Lead (16.0×)',
          'Tier 5 · Anchor Sovereign (32.0×)'
        ]
      : [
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
    // True log-elasticity: doubling verified volume raises cap by ~2^k - 1
    const growthRateK = (passport.totalAmountUsd > baselineNoRecordUsd && firstRecommendedUsd > baselineNoRecordUsd)
      ? Number((Math.log2(firstRecommendedUsd / baselineNoRecordUsd) / Math.log2(passport.totalAmountUsd / baselineNoRecordUsd)).toFixed(2))
      : 0;
    const perDoublingPct = growthRateK > 0 ? Math.round((Math.pow(2, growthRateK) - 1) * 100) : 0;
    const healthyK = growthRateK > 0 && growthRateK < 1;
    const growthRateKMeta = {
      value: growthRateK,
      perDoublingPct,
      healthy: healthyK,
      statusLabel: growthRateK <= 0
        ? 'Baseline (awaiting lift)'
        : healthyK
          ? 'Sub-linear (safe)'
          : 'Super-linear (watch risk)',
      statusTone: growthRateK <= 0 ? 'neutral' : healthyK ? 'good' : 'warn'
    };

    const covenant = covenantOverride
      || DEFAULT_COVENANTS.find(c => c.id === state.passport.selectedCovenantId)
      || DEFAULT_COVENANTS[0];
    const withinCap = covenant.amountUsd <= firstRecommendedUsd;
    const capStatusNote = withinCap
      ? `Approved · $${covenant.amountUsd.toLocaleString()} ≤ recommended cap $${firstRecommendedUsd.toLocaleString()} (30% historical ceiling: $${historicalCap30Usd.toLocaleString()})`
      : `Blocked by cap · $${covenant.amountUsd.toLocaleString()} > recommended cap $${firstRecommendedUsd.toLocaleString()}. Split into a pilot ≤ $${firstRecommendedUsd.toLocaleString()} or complete ${deliveriesNeededForNext2x} more deliveries.`;

    // Plain-English Origin Explanation (Starter $25K + Earned Lift + 30% Cap + Next Action)
    const earnedLiftUsd = Math.max(0, firstRecommendedUsd - baselineNoRecordUsd);
    const cappedByHistorical30 = tierCapUsd > historicalCap30Usd && passport.totalAmountUsd > 0;
    const dealWord = passport.totalCount === 1 ? 'deal' : 'deals';
    const delivWord = deliveriesNeededForNext2x === 1 ? 'delivery' : 'deliveries';
    const nextActionText = passport.defaultCount > 0
      ? `Rebuild trust: complete ${deliveriesNeededForNext2x} consecutive on-time verified ${delivWord} with independent counterparties to climb back toward $${nextTierCapUsd.toLocaleString()}.`
      : !withinCap
        ? `Split "${covenant.title}" ($${covenant.amountUsd.toLocaleString()}) into a bounded pilot ≤ $${firstRecommendedUsd.toLocaleString()}, or complete ${deliveriesNeededForNext2x} more on-time ${delivWord} to double toward $${nextTierCapUsd.toLocaleString()}.`
        : `Complete ${deliveriesNeededForNext2x} more consecutive on-time verified ${delivWord} (with dual counterparty + verifier sign-off) to double your tier limit to $${nextTierCapUsd.toLocaleString()}.`;

    const originExplanation = {
      startingMode,
      starterUsd: baselineNoRecordUsd,
      earnedLiftUsd,
      verifiedDealsCount: passport.totalCount,
      verifiedVolumeUsd: passport.totalAmountUsd,
      historicalCap30Usd,
      cappedByHistorical30,
      deliveriesNeededForNext2x,
      nextTierCapUsd,
      tierDropPerDefault: 2,
      headline: startingMode === 'new_user' && passport.totalCount === 0
        ? `Day-0 new account starts at $${baselineNoRecordUsd.toLocaleString()} (1.0× starter limit, 0 signed deals).`
        : passport.defaultCount > 0
          ? `Reset to $${firstRecommendedUsd.toLocaleString()} after ${passport.defaultCount} immutable default record (-2 tiers penalty).`
          : earnedLiftUsd > 0
            ? `$${baselineNoRecordUsd.toLocaleString()} starter + $${earnedLiftUsd.toLocaleString()} earned lift from ${passport.totalCount} signed ${dealWord} ($${passport.totalAmountUsd.toLocaleString()} verified volume).`
            : `$${baselineNoRecordUsd.toLocaleString()} starter limit (${passport.totalCount} signed ${dealWord}, $${passport.totalAmountUsd.toLocaleString()} volume).`,
      breakdownLines: [
        `Starter limit (Day-0, no record): $${baselineNoRecordUsd.toLocaleString()} (1.0×)`,
        earnedLiftUsd > 0
          ? `Earned lift: +$${earnedLiftUsd.toLocaleString()} from ${passport.totalCount} dual-signed ${dealWord} ($${passport.totalAmountUsd.toLocaleString()} total verified volume)`
          : `Earned lift: +$0 (${passport.totalCount} verified ${dealWord} logged so far)`,
        passport.totalAmountUsd > 0
          ? `30% single-deal safety ceiling: $${historicalCap30Usd.toLocaleString()} (30% of $${passport.totalAmountUsd.toLocaleString()}${cappedByHistorical30 ? ' — currently capping limit' : ''})`
          : `30% single-deal safety ceiling: activates above $${baselineNoRecordUsd.toLocaleString()} once historical volume exceeds $${Math.ceil(baselineNoRecordUsd / 0.3).toLocaleString()}`,
        `Next tier: ${deliveriesNeededForNext2x} more consecutive on-time ${delivWord} doubles your tier cap to $${nextTierCapUsd.toLocaleString()} (1 default drops 2 tiers immutably)`
      ],
      nextActionText
    };

    return {
      startingMode,
      tierLevel,
      tierName: TIER_NAMES[tierLevel],
      tierCaps: TIER_CAPS,
      baselineNoRecordUsd,
      tierCapUsd,
      historicalCap30Usd,
      firstRecommendedUsd,
      liftMultiple,
      earnedLiftUsd,
      consecutiveDeliveries,
      graphFulfillBonus,
      progressInCycle,
      deliveriesNeededForNext2x,
      nextTierCapUsd,
      defaultPenaltyTiers,
      tierDropPerDefault: 2,
      growthRateK,
      growthRateKMeta,
      covenant,
      covenants: DEFAULT_COVENANTS,
      withinCap,
      capStatusNote,
      originExplanation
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
    sourceStage = 'folding',
    sourceSegmentId = null
  } = {}) {
    const state = readState();
    const cleanSegId = sourceSegmentId ? String(sourceSegmentId).trim() : null;
    if (cleanSegId && (state.passport.entries || []).some(e => e.sourceSegmentId === cleanSegId || e.id === cleanSegId)) {
      return { passport: getTrackRecordPassport(), ladder: getDelegationLadder(), duplicate: true };
    }
    const idx = (state.passport.entries || []).length + 1;
    const cpId = normalizeCounterpartyId(counterparty, counterpartyId);
    const entryId = `pass_${Date.now()}_${idx}`;
    const dateStr = new Date().toISOString().slice(0, 10);
    const cleanAmt = Math.max(1000, Number(amountUsd) || 50000);
    state.passport.entries.unshift({
      id: entryId,
      title,
      counterparty,
      counterpartyId: cpId,
      sourceSegmentId: cleanSegId,
      verifier: 'Loka Relay Dual-Sign',
      amountUsd: cleanAmt,
      status: 'verified',
      onTime: Boolean(onTime),
      disputed: false,
      dualSigned: true,
      verifiable: true,
      sourceStage,
      date: dateStr,
      receiptHash: deterministicReceiptHash(`${entryId}|${title}|${counterparty}|${cleanAmt}|${dateStr}`),
      signature: `Counterparty (${counterparty.split(' (')[0]}) + Verifier (Loka Relay)`
    });
    if (onTime) {
      state.passport.consecutiveSinceLastDefault = (state.passport.consecutiveSinceLastDefault || 0) + 1;
    } else {
      state.passport.consecutiveSinceLastDefault = 0;
    }
    saveState(state);
    return { passport: getTrackRecordPassport(), ladder: getDelegationLadder() };
  }

  function recordDefaultEvent({
    title = 'Missed agreed 21-day telemetry SLA',
    counterparty = 'Pilot Counterparty',
    amountUsd = 45000,
    reason = 'Delivered 9 days late without notice — immutable penalty (-2 tiers)',
    resolution = 'Unresolved — immutable record (-2 tiers)'
  } = {}) {
    const state = readState();
    if (!Array.isArray(state.passport.defaultRecords)) state.passport.defaultRecords = [];
    state.passport.defaultRecords.unshift(Object.freeze({
      id: `def_${Date.now()}`,
      title,
      counterparty,
      amountUsd: Number(amountUsd) || 45000,
      reason,
      resolution: String(resolution || 'Unresolved — immutable record (-2 tiers)'),
      penaltyTiers: 2,
      disputed: true,
      immutable: true,
      date: new Date().toISOString().slice(0, 10)
    }));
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

    const officialMetrics = computePerspectiveMetrics();
    const visibleCards = getVisiblePerspectiveCards();

    return {
      round: p.round || 1,
      intensity: p.intensity || 'gentle',
      downwardUnlocked: isDownwardStingUnlocked(p),
      resistanceSteppedDown: Boolean(p.resistanceSteppedDown),
      visibleCardCount: visibleCards.length,
      excavationSession: p.excavationSession || null,
      normalizedGoogleScopes: getNormalizedGoogleScopes(),
      inputs: ensurePerspectiveInputs(state),
      metrics: officialMetrics,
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

  function setAttachPassportDefault(bool) {
    const state = readState();
    state.passport.attachByDefault = Boolean(bool);
    return saveState(state);
  }

  function recordPassportView() {
    const state = readState();
    if (!state.passport.telemetry || typeof state.passport.telemetry !== 'object') {
      state.passport.telemetry = { views: 0, dealsFromView: 0, adoptedShares: 0 };
    }
    state.passport.telemetry.views = (Number(state.passport.telemetry.views) || 0) + 1;
    saveState(state);
    return { ...state.passport.telemetry };
  }

  function recordPassportAdoption(kind = 'share') {
    const state = readState();
    if (!state.passport.telemetry || typeof state.passport.telemetry !== 'object') {
      state.passport.telemetry = { views: 0, dealsFromView: 0, adoptedShares: 0 };
    }
    if (kind === 'deal' || kind === 'deal_from_view') {
      state.passport.telemetry.dealsFromView = (Number(state.passport.telemetry.dealsFromView) || 0) + 1;
    } else {
      state.passport.telemetry.adoptedShares = (Number(state.passport.telemetry.adoptedShares) || 0) + 1;
    }
    saveState(state);
    return { ...state.passport.telemetry };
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
    const livePassport = getTrackRecordPassport();
    const liveVerified = livePassport.verifiedCount || 0;
    const liveDisputes = livePassport.disputeCount || 0;
    const delivWord = liveVerified === 1 ? 'delivery' : 'deliveries';
    const disputeWord = liveDisputes === 1 ? 'dispute' : 'disputes';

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
        text: `Factual check #2: Our founder audited 40 recurring-revenue cohorts (Verified Record: ${liveVerified} on-time ${delivWord}, ${liveDisputes} ${disputeWord}). Does that clear ${first}’s bar for a 20-min cohort stress-test?`,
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
    DEFAULT_GOOGLE_SCOPES,
    DEFAULT_SENSITIVE_TOPICS,
    getState: readState,
    resetState,
    // Perspective 1.0: 3-Input Persistence, Sting Boundaries & 5 Official Metrics
    saveGoogleAuth,
    normalizeScopeId,
    getNormalizedGoogleScopes,
    setExcavationSession,
    setTwinHonestySettings,
    recordChoiceWithCost,
    getVisiblePerspectiveCards,
    markCardActionTaken,
    markCardUnexpectedTrue,
    computePerspectiveMetrics,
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
    // Folding 1.0: Portable Record Passport & Delegation Ladder
    setPassportStartingMode,
    getTrackRecordPassport,
    getDelegationLadder,
    selectCovenant,
    recordDeliveryEvent,
    recordDefaultEvent,
    getPerspectiveTelemetry,
    toggleAttachPassport,
    setAttachPassportDefault,
    normalizeCounterpartyId,
    recordPassportView,
    recordPassportAdoption,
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
