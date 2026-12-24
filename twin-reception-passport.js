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
      // Folding (折叠 1.0) portable track record entries (objective deeds & fulfillments only — zero star inflation!)
      passport: {
        attachByDefault: true,
        entries: [
          {
            id: 'pass_01',
            title: '40-company recurring-revenue cohort anomaly audit',
            counterparty: 'RevRisk Labs (Elena Park)',
            status: 'verified',
            onTime: true,
            date: '2026-12-02',
            signature: 'Counterparty confirmed · seg_03'
          },
          {
            id: 'pass_02',
            title: 'SaaS subscription payback benchmark summary',
            counterparty: 'KSD Capital (Will Davis)',
            status: 'verified',
            onTime: true,
            date: '2026-11-18',
            signature: 'Counterparty confirmed · seg_01'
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
      // Seamless upgrade if older cached cards lacked Muse headline/observation copy
      if (!saved.perspective.cards?.[0]?.headline) {
        const intent = globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
        saved.perspective.cards = buildPerspectiveCards(
          saved.perspective.round || 1,
          saved.perspective.intensity || 'gentle',
          saved.perspective.corrections || [],
          intent
        );
        safeStorageSet(STORAGE_KEY, saved);
      }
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

  /* Folding (折叠 1.0): Compute Live Verifiable Track Record Passport from real actions + graph fulfillments + ledger calibration */
  function getTrackRecordPassport() {
    const state = readState();
    const graphState = globalScope?.TwinGraphEngine?.getState?.() || { relationships: [], segments: [] };
    const intentState = globalScope?.TwinIntentEngine?.getState?.() || { intent: { moves: [] } };
    const cal = globalScope?.TwinLedgerHarness?.getCalibrationSummary?.() || { settledCount: 0, avgPredictedPct: null, actualSuccessPct: null };

    const entries = [...(state.passport.entries || [])];

    // Pull any newly fulfilled promises from Graph segments
    for (const seg of (graphState.segments || [])) {
      if (seg.id.startsWith('seg_fulfill_') && !entries.some(e => e.id === seg.id)) {
        entries.unshift({
          id: seg.id,
          title: seg.gave || 'Fulfilled promised delivery',
          counterparty: 'Introducer verified',
          status: 'verified',
          onTime: true,
          date: seg.date || new Date().toISOString().slice(0, 10),
          signature: 'Graph fulfillment · verified'
        });
      }
    }

    // Pull acted moves from Perspective/Intent
    for (const m of (intentState.intent?.moves || [])) {
      if (m.acted && !entries.some(e => e.id === `move_${m.id}`)) {
        entries.unshift({
          id: `move_${m.id}`,
          title: m.text,
          counterparty: 'Self-executed action',
          status: 'verified',
          onTime: true,
          date: new Date().toISOString().slice(0, 10),
          signature: 'Action logged · verifiable'
        });
      }
    }

    const overdueCount = (graphState.relationships || []).filter(r => Boolean(r.overduePromise)).length;
    const verifiedCount = entries.length;
    const totalTracked = verifiedCount + overdueCount;
    const onTimeRatePct = totalTracked > 0 ? Math.round((verifiedCount / totalTracked) * 100) : 100;
    const counterparties = new Set(entries.map(e => e.counterparty)).size;

    // Suggested trust ladder tier (《折叠 1.0》额度阶梯 — 每累积兑现升级，绝无虚假五星)
    const trustTier = verifiedCount >= 5 ? 'Tier 2 · Verified Repeat Operator'
      : verifiedCount >= 2 ? 'Tier 1 · Starter Verified Record'
        : 'Tier 0 · Cold Start (build first 2 deliveries)';

    const calibrationLine = cal.settledCount > 0 && cal.avgPredictedPct !== null
      ? `Predicted ${cal.avgPredictedPct}% vs Actual ${cal.actualSuccessPct}% (${cal.settledCount} settled)`
      : 'First bets tracking live';

    return {
      attachByDefault: Boolean(state.passport.attachByDefault),
      verifiedCount,
      overdueCount,
      onTimeRatePct,
      counterparties,
      disputeCount: 0,
      trustTier,
      calibrationLine,
      entries: entries.slice(0, 8)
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
    getState: readState,
    resetState,
    setIntensity,
    reactToGuessCard,
    nextGuessRound,
    getTrackRecordPassport,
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
