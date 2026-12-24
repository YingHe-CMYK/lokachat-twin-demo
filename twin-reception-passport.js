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

  /* Synthesize up to 3 Perspective Guess Cards (《透视 1.0》: 每次不超过3张 · 表层不抢 · 主攻中层与温和向上深层落差 · Muse-level First Read) */
  function buildPerspectiveCards(round = 1, intensity = 'gentle', corrections = [], intent = null) {
    const want = intent?.want || 'An operator or institutional buyer who has actually underwritten recurring-revenue bids firsthand.';
    const floor = Number(intent?.minDealFloorM || 5);
    const hasDirCorrection = corrections.some(c => c.axis === 'direction');
    const hasTimingCorrection = corrections.some(c => c.axis === 'timing');
    const hasSizeCorrection = corrections.some(c => c.axis === 'size');
    const lastNote = corrections[0]?.note || '';

    const roundBoost = Math.min(24, (round - 1) * 9);

    const cards = [
      {
        id: `pg_mid_r${round}`,
        layer: 'mid',
        layerLabel: 'First read',
        headline: hasDirCorrection && lastNote
          ? lastNote
          : 'You’re not looking for another pitch-deck investor — you want an operator who has actually underwritten recurring-revenue bids and reads raw billing cohorts like a P&L.',
        observation: hasDirCorrection && lastNote
          ? 'Updated from your last note — Nora is re-scoring the shortlist against this sharper line.'
          : 'Over the last six weeks, you quietly inspected two buyer profiles and closed both tabs without sending a single cold note.',
        canonicalWant: hasDirCorrection && lastNote ? lastNote : want,
        guess: hasDirCorrection && lastNote ? lastNote : want,
        evidence: 'From six weeks of underwriting traces and two buyer profiles you studied closely without cold-messaging.',
        confidencePct: Math.min(91, 66 + roundBoost),
        nextAction: 'Focuses your weekly shortlist to three verified operators instead of noisy outbound lists.',
        tradeOff: 'Caps outreach at three high-conviction people per week and filters out generic advisors.',
        falsifier: 'Fewer than four of five calibration picks feel worth meeting.',
        status: 'pending'
      },
      {
        id: `pg_deep_upward_r${round}`,
        layer: 'deep_upward',
        layerLabel: intensity === 'direct' ? 'Honest gap' : 'Unspoken edge',
        headline: hasSizeCorrection
          ? `Anchoring around a $${floor}M check may actually slow you down — one reference operator who validates the model unlocks multiple institutional bids behind them.`
          : 'You’ve been circling smaller advisors because Tier-1 institutional buyers feel too early — yet your recurring-revenue cohort audit already clears their real proof bar.',
        observation: 'You don’t need a polished deck to start that conversation; one buyer poking holes in a single benchmark page is enough.',
        guess: hasSizeCorrection
          ? `Anchoring around a $${floor}M check may actually slow you down — one reference operator who validates the model unlocks multiple institutional bids behind them.`
          : 'You’ve been circling smaller advisors because Tier-1 institutional buyers feel too early — yet your recurring-revenue cohort audit already clears their real proof bar.',
        evidence: 'Your traces show you paused twice before messaging institutional buyers while spending cycles on smaller advisors.',
        confidencePct: Math.min(84, 58 + roundBoost),
        nextAction: 'Skip pitching terms — invite one institutional buyer to poke holes in your one-page cohort breakdown first.',
        tradeOff: 'Invites sharper scrutiny on billing anomalies and requires sharing one past underwriting miss candidly.',
        falsifier: 'Two buyers review the one-page audit and neither asks a follow-up question within two weeks.',
        status: 'pending'
      },
      {
        id: `pg_timing_route_r${round}`,
        layer: 'route',
        layerLabel: 'Cleanest door',
        headline: hasTimingCorrection
          ? 'Rather than waiting passively for Q1 calendars to open, clear the promised note to Will Davis now so his warm intro is primed the day windows unlock.'
          : 'The cleanest door to Harry isn’t a clever cold message — it’s clearing the cohort anomaly note you promised Will Davis two weeks ago, with zero ask attached.',
        observation: 'Will already offered to check with Harry once he sees the cleaned numbers; clearing that promise first turns a cold reach into a warm handoff.',
        guess: hasTimingCorrection
          ? 'Rather than waiting passively for Q1 calendars to open, clear the promised note to Will Davis now so his warm intro is primed the day windows unlock.'
          : 'The cleanest door to Harry isn’t a clever cold message — it’s clearing the cohort anomaly note you promised Will Davis two weeks ago, with zero ask attached.',
        evidence: 'Will Davis explicitly offered to check with Harry once you send the cleaned cohort anomalies.',
        confidencePct: Math.min(88, 71 + roundBoost),
        nextAction: 'Send the promised anomaly sheet to Will Davis with zero ask attached, then let him make a one-line check.',
        tradeOff: 'Takes half a day to ship the anomaly sheet with zero ask attached.',
        falsifier: 'Will doesn’t respond within two weeks of receiving the sheet — then switch to a direct operator route.',
        status: 'pending'
      }
    ];

    return cards;
  }

  function createSeedState() {
    const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    const cards = buildPerspectiveCards(1, 'gentle', [], intent);
    return {
      version: 1,
      updatedAt: Date.now(),
      // Perspective (透视 1.0) state
      perspective: {
        round: 1,
        intensity: 'gentle', // 'gentle' | 'direct' (user-controlled dose; auto-steps down on repeated 'no')
        consecutiveRejects: 0,
        cards,
        corrections: [], // { id, cardId, verdict: 'yes'|'tweak'|'no', axis: 'direction'|'timing'|'size'|'none', note, round, at }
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
      // Seamless upgrade if older cached cards lacked Muse headline/observation copy
      if (!saved.perspective.cards?.[0]?.headline) {
        const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
        saved.perspective.cards = buildPerspectiveCards(
          saved.perspective.round || 1,
          saved.perspective.intensity || 'gentle',
          saved.perspective.corrections || [],
          intent
        );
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

  /* Perspective (透视) Actions: React to a guess card (Spot on / Close + structured correction / Not this) */
  function setIntensity(level) {
    const state = readState();
    state.perspective.intensity = level === 'direct' ? 'direct' : 'gentle';
    const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    state.perspective.cards = buildPerspectiveCards(state.perspective.round, state.perspective.intensity, state.perspective.corrections, intent);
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
    p.corrections.unshift({
      id: 'cor_' + Date.now(),
      cardId,
      verdict,
      axis: verdict === 'tweak' ? (axis || 'direction') : 'none',
      note: cleanNote,
      round: p.round,
      at: Date.now()
    });

    const ie = globalScope?.TwinIntentEngine;

    if (verdict === 'yes') {
      p.consecutiveRejects = 0;
      p.metrics.firstHitCount += 1;
      if (surprised) p.metrics.surprisedHits += 1;
      if (ie) {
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
      if (axis === 'direction') p.metrics.directionCorrections += 1;
      if (ie && cleanNote) {
        if (axis === 'direction') {
          ie.updateIntentFields({ want: cleanNote });
        } else if (axis === 'timing') {
          ie.updateIntentFields({ timeframe: cleanNote });
        } else if (axis === 'size') {
          const num = parseFloat(cleanNote.replace(/[^0-9.]/g, ''));
          if (Number.isFinite(num) && num > 0) ie.updateIntentFields({ minDealFloorM: num });
          else ie.updateIntentFields({ want: `${ie.getState().intent.want} (${cleanNote})` });
        }
      }
      // Iterate to next round immediately with sharper guess!
      p.round += 1;
      const updatedIntent = ie?.getState?.()?.intent || null;
      p.cards = buildPerspectiveCards(p.round, p.intensity, p.corrections, updatedIntent);
    } else if (verdict === 'no') {
      p.consecutiveRejects += 1;
      // 《透视 1.0》边界：看反应退让 — 出现连续拒绝自动降强度，绝不加码！
      if (p.consecutiveRejects >= 2 && p.intensity === 'direct') {
        p.intensity = 'gentle';
      }
      if (ie && cleanNote) {
        const curAvoid = ie.getState().intent.avoid || [];
        ie.updateIntentFields({ avoidText: [...curAvoid, cleanNote].join('; ') });
      }
    }

    return saveState(state);
  }

  function nextGuessRound() {
    const state = readState();
    state.perspective.round += 1;
    const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    state.perspective.cards = buildPerspectiveCards(state.perspective.round, state.perspective.intensity, state.perspective.corrections, intent);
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
    const p = state.perspective || { round: 1, cards: [], corrections: [] };
    const ie = globalScope?.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1 } };
    const tp = ie?.getTryPickFive?.() || { decidedCount: 0, agreedCount: 0, passedLine: false };
    const cal = globalScope?.TwinLedgerHarness?.getCalibrationSummary?.() || { settledCount: 0, avgPredictedPct: null, actualSuccessPct: null };
    const overdueCount = (globalScope?.TwinGraphEngine?.getState?.()?.relationships || []).filter(r => Boolean(r.overduePromise)).length;

    const byAxis = { direction: 0, timing: 0, size: 0 };
    for (const c of (p.corrections || [])) {
      if (c.axis === 'direction') byAxis.direction += 1;
      else if (c.axis === 'timing') byAxis.timing += 1;
      else if (c.axis === 'size') byAxis.size += 1;
    }

    const avgExAnteConfidencePct = p.cards?.length
      ? Math.round(p.cards.reduce((s, c) => s + (Number(c.confidencePct) || 65), 0) / p.cards.length)
      : 66;
    const exPostCalibrationErrorPp = (cal.settledCount > 0 && cal.avgPredictedPct !== null && cal.actualSuccessPct !== null)
      ? Math.abs(Math.round(cal.actualSuccessPct - cal.avgPredictedPct))
      : null;

    let falsifierTriggered = false;
    let falsifierMessage = 'Passing · 5-person bar active';
    if (tp.decidedCount >= 3 && tp.agreedCount < Math.min(tp.decidedCount, 4)) {
      falsifierTriggered = true;
      falsifierMessage = `Triggered · Only ${tp.agreedCount}/${tp.decidedCount} agreed (bar: 4/5) — adjust guess`;
    } else if (tp.passedLine) {
      falsifierMessage = `Cleared · ${tp.agreedCount}/5 agreed (4/5 bar met)`;
    } else if (overdueCount > 0) {
      falsifierMessage = `Watching · 1 overdue introducer promise flagged`;
    }

    return {
      round: p.round || 1,
      intensity: p.intensity || 'gentle',
      structuredCorrectionsByAxis: byAxis,
      totalCorrections: (p.corrections || []).length,
      avgExAnteConfidencePct,
      exPostCalibrationErrorPp,
      falsifierStatus: {
        triggered: falsifierTriggered,
        message: falsifierMessage
      },
      intentGraphVersion: intentState.intent?.version || 1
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
