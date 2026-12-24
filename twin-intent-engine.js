/* P0 Core Engine: 11 Engineering Objects + AI-First 6+1 Intent Card + 7-Class Intervention Flow (4-Sentence Falsifier & 5 Anti-Bias Rules) + Step 2 Try-Pick 5 Calibration. */
(() => {
  const STORAGE_KEY = 'loka-twin-objects-v1';

  const PERSON_STATUSES = [
    'candidate',
    'recommendable',
    'owner_approved',
    'intro_in_progress',
    'target_accepted',
    'reception_active',
    'met',
    'outcome_logged',
    'not_fit',
    'unsure',
    'do_not_contact'
  ];

  const INTERVENTION_CATEGORIES = [
    { id: 'switch_person', label: 'Switch route', cn: '换人' },
    { id: 'switch_order', label: 'Switch order', cn: '换顺序' },
    { id: 'switch_terms', label: 'Switch terms', cn: '换条件' },
    { id: 'switch_story', label: 'Switch story', cn: '换故事' },
    { id: 'switch_goal', label: 'Switch goal', cn: '换目标' },
    { id: 'switch_timing', label: 'Switch timing', cn: '换时机' },
    { id: 'give_first', label: 'Give first', cn: '先给' }
  ];

  function createSeedInterventions() {
    return [
      {
        id: 'iv_01',
        category: 'switch_person',
        categoryLabel: 'Switch route',
        where: 'Start with a verified counterparty buyer (Will Davis, KSD Capital) before cold-approaching the exchange founder.',
        impact: 'Meeting acceptance shifts from ~35% to ~62% because you arrive with live underwriting questions.',
        cost: 'Uses one warm-intro favor and adds ~4 days before the founder meeting.',
        falsifier: 'Counterparty does not reply or open an intro within 14 days.',
        basis: 'Derived from your 6-week underwriting traces and 2 paused profiles.',
        moveSummary: 'Approach buyer counterparty before founder',
        isFarDirection: false,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_02',
        category: 'switch_story',
        categoryLabel: 'Switch story',
        where: 'Do not pitch the exchange upfront — ask to stress-test 1 recurring-revenue cohort underwriting sheet together.',
        impact: 'Target sees your judgment first, raising 2nd-meeting conversion while cutting defensive skepticism.',
        cost: 'Adds 1–2 weeks and requires sharing one real anonymized cohort breakdown.',
        falsifier: 'After reviewing the cohort together, they never ask about your own exchange.',
        basis: 'Your Theory of Mind shows you distrust hype decks and filter for firsthand operators.',
        moveSummary: 'Lead with a 1-page cohort stress-test instead of a pitch',
        isFarDirection: false,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_03',
        category: 'switch_order',
        categoryLabel: 'Switch order',
        where: 'Lock one smaller specialist buyer commitment first, then approach institutional anchor leads.',
        impact: 'Anchor leads see an existing real bidder instead of an unverified theoretical marketplace.',
        cost: 'Early terms or fee structure may anchor lower than institutional targets.',
        falsifier: 'Small buyer signs on, yet anchor institutional leads show zero change in responsiveness.',
        basis: 'Common bottleneck in two-sided liquidity marketplaces before first settlement.',
        moveSummary: 'Sequence a specialist early bidder ahead of anchor leads',
        isFarDirection: false,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_04',
        category: 'give_first',
        categoryLabel: 'Give first',
        where: 'Send a concise 40-company billing-data benchmark note with zero ask attached.',
        impact: 'Builds trust at the "Say" level first — reciprocation consistently lifts willingness to open real criteria.',
        cost: '3 days of research effort with no guaranteed immediate reply.',
        falsifier: 'After two tailored notes, the recipient never initiates or asks a follow-up question.',
        basis: 'Unconditional first value builds stronger bilateral trust than transactional swaps.',
        moveSummary: 'Share a clean 40-company billing benchmark note before asking',
        isFarDirection: false,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_05',
        category: 'switch_goal',
        categoryLabel: 'Switch goal',
        where: 'Shift the goal from "1 lead investor/buyer" to "1 reference operator whose endorsement unlocks the next 3 bids."',
        impact: 'Rewrites candidate ranking completely — prioritizes network-central operators over largest check size.',
        cost: 'First check or first trade volume may be smaller and slower to close.',
        falsifier: 'Within 90 days of engaging, this operator introduces zero follow-on counterparties.',
        basis: 'Far-direction anti-echo-chamber probe (every 5th point tests a wider frame).',
        moveSummary: 'Target a reference operator who unlocks 3 follow-on bids',
        newWantText: 'A reference operator or institutional buyer whose underwriting unlocks the next 3 follow-on bids',
        isFarDirection: true,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_06',
        category: 'switch_terms',
        categoryLabel: 'Switch terms',
        where: 'Cut the initial pilot tranche size by 50% in exchange for a 21-day credit-committee decision.',
        impact: 'Bypasses one internal approval layer on the buyer side, cutting cycle time roughly in half.',
        cost: 'Half the initial volume; requires lining up one extra partner to hit full target.',
        falsifier: 'Day 21 passes with no clear yes/no decision from their committee.',
        basis: 'Institutional underwriting cycles stall mostly above internal delegation thresholds.',
        moveSummary: 'Halve initial pilot size for a 21-day committee decision',
        isFarDirection: false,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_07',
        category: 'switch_timing',
        categoryLabel: 'Switch timing',
        where: 'Hold outreach until January fresh annual allocation windows open instead of pushing at quarter-end.',
        impact: 'Avoids burning warm intros on "fully allocated for this year" rejections.',
        cost: 'Adds 3 weeks of calendar wait before first formal pitch.',
        falsifier: 'Fresh January allocation opens and target still reports zero appetite for recurring cash flows.',
        basis: 'Year-end budget lock is a top false-negative cause on high-fit institutional profiles.',
        moveSummary: 'Time formal ask for fresh January allocation window',
        isFarDirection: false,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_08',
        category: 'switch_person',
        categoryLabel: 'Switch route',
        where: 'Verify the risk/underwriting lead rather than the headline GP or CEO.',
        impact: 'Surfaces real veto reasons before you spend a warm intro on the partner.',
        cost: 'Risk leads cannot single-handedly say yes, only remove blockers.',
        falsifier: 'Underwriting lead clears the cohort logic, yet partner still declines without substantive reason.',
        basis: 'Inside institutional buyers, risk teams hold hidden veto power on new asset classes.',
        moveSummary: 'Pre-clear underwriting logic with the risk lead first',
        isFarDirection: false,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_09',
        category: 'switch_story',
        categoryLabel: 'Switch story',
        where: 'Lead explicitly with the 1 failure mode you have NOT solved yet (adverse selection on small cohorts).',
        impact: 'Signals insider honesty; experienced underwriters lean in to diagnose real failure modes.',
        cost: 'Immediately filters out generalist investors who expect polished growth narratives.',
        falsifier: 'Target treats the candid risk note as disqualifying rather than opening a technical discussion.',
        basis: 'High-trust operators distinguish real builders from hype by how they frame risks.',
        moveSummary: 'Open with the 1 unsolved underwriting risk (adverse selection)',
        isFarDirection: false,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      },
      {
        id: 'iv_10',
        category: 'switch_goal',
        categoryLabel: 'Switch goal',
        where: 'Explore adjacent AI-infra & fintech settlement builders who solved real-time data verification, not just SaaS lenders.',
        impact: 'Expands candidate pool beyond obvious revenue-finance founders to technical data-rail architects.',
        cost: 'Requires translating their settlement architecture back to recurring-revenue underwriting.',
        falsifier: 'None of the adjacent data-rail builders have transferable experience with institutional buyers.',
        basis: 'Far-direction anti-echo-chamber probe (every 5th point tests a wider frame).',
        moveSummary: 'Include real-time financial data-rail architects alongside exchange founders',
        newWantText: 'Operators who built institutional recurring-revenue markets or real-time financial data verification rails',
        isFarDirection: true,
        decision: 'pending',
        editedText: '',
        decidedAt: null,
        actedWithin14d: false
      }
    ];
  }

  function createSeedState() {
    const now = Date.now();
    const mind = window.TwinMindEngine?.getState?.();
    const goal = mind?.currentGoal || 'Building a recurring-revenue exchange and verifying how institutional buyers underwrite bids';
    const role = mind?.role || 'Founder';

    return {
      version: 1,
      updatedAt: now,
      // Object 1: Intent (6+1 fields per spec)
      intent: {
        id: 'intent_active_1',
        want: '1 operator or institutional buyer who actually underwrote recurring-revenue bids from day one',
        forWho: `${role} · Cash-flow exchange`,
        successLook: 'Verified live meeting with clear underwriting criteria & buyer path',
        avoid: ['Pure pitch-deck advisors without real transaction volume', 'Generic warm intros with zero proof'],
        dealOriented: true,
        timeframe: '90 days',
        budgetTier: 'Focused (max 3 intros/week)',
        moves: [],
        guessedBecause: 'Based on 6 weeks of recurring-revenue underwriting traces and 2 paused profiles with 0 messages sent.',
        baseQuery: goal,
        version: 1,
        updatedAt: now
      },
      // Object 2: Intervention Points (7 categories, 4 sentences each, 5 anti-bias rules)
      interventions: createSeedInterventions(),
      shownOrder: ['iv_01'],
      currentInterventionId: 'iv_01',
      deprioritizedCategories: {},
      // Step 2: Try-Pick 5 Calibration state
      tryPick: {
        round: 1,
        verdicts: {}, // { [personKey]: { status: 'yes' | 'no', reason: string, at: number } }
        explorerKey: '',
        completed: false
      },
      // Objects 3–11: Clean engineering containers ready for P1–P4
      people: {},          // { [key]: { key, name, org, region, status, doNotContact } }
      attributes: [],      // { id, personKey, kind: 'has'|'wants'|'avoids'|'trust_basis', text, sourceUrl, date, visibility, independent }
      relationships: [],   // { id, fromKey, toKey, context, topic, trustLevel: 'none'|'say'|'lend'|'give', fulfilledCount, promisedCount, quoteRef, updatedAt }
      segments: [],        // { id, actors, gave, took, promised, rawQuote, speaker, date, presentKeys, isSimulated: false }
      paths: [],           // { id, targetKey, viaKeys, strength, lastInteraction }
      playbooks: [],       // { id, targetKey, title, probPct, probLow, probHigh, sampleCount, upsideValue, expectedValue, downside, openingSkeleton, levers[], settleDate, chosen }
      bets: [],            // { id, targetKey, event, probPct, confidence, reason, lockedAt }
      receptions: [],      // { id, targetKey, inviteToken, messages[], escalatedQuestions[], active }
      outcomes: [],        // { id, targetKey, stageReached, actorType: 'human'|'ai', reasonCategory: 'price'|'trust'|'timing'|'other', auditedBy, settledAt }
      // Three-10x Input Telemetry (Day 1 baseline tracking)
      metrics: {
        sessionStartedAt: now,
        intentClicks: 0,
        interventionsShown: 1,
        interventionsAccepted: 0,
        interventionsRejected: 0,
        tryPickAgreed: 0,
        tryPickTotal: 0
      }
    };
  }

  function readState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && raw.version === 1 && raw.intent && Array.isArray(raw.interventions)) {
        return raw;
      }
    } catch {}
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }

  function saveState(state) {
    state.updatedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    window.dispatchEvent(new CustomEvent('twin:intent-updated', { detail: state }));
    return state;
  }

  function pickNextIntervention(state, { avoidCategory = '' } = {}) {
    const pending = state.interventions.filter(iv => iv.decision === 'pending' && iv.id !== state.currentInterventionId);
    if (!pending.length) {
      // Check if current is still pending
      const cur = state.interventions.find(iv => iv.id === state.currentInterventionId && iv.decision === 'pending');
      return cur ? cur.id : null;
    }

    const nextSlotNum = state.shownOrder.length + 1;
    // Anti-bias Rule #2: Every 5th shown point is reserved for a far-direction card
    if (nextSlotNum % 5 === 0) {
      const far = pending.find(iv => iv.isFarDirection && (!avoidCategory || iv.category !== avoidCategory));
      if (far) return far.id;
    }

    const dep = state.deprioritizedCategories || {};
    const scored = pending.map(iv => {
      let score = 100;
      if (avoidCategory && iv.category === avoidCategory) score -= 50;
      score -= (dep[iv.category] || 0) * 20;
      if (iv.isFarDirection && nextSlotNum % 5 !== 0) score -= 12;
      return { iv, score };
    }).sort((a, b) => b.score - a.score);

    return scored[0]?.iv?.id || null;
  }

  function getCurrentIntervention(state = readState()) {
    let cur = state.interventions.find(iv => iv.id === state.currentInterventionId && iv.decision === 'pending');
    if (!cur) cur = state.interventions.find(iv => iv.decision === 'pending') || null;
    return cur;
  }

  function respondIntervention(id, action, { editedText = '' } = {}) {
    const state = readState();
    const iv = state.interventions.find(item => item.id === id);
    if (!iv) return state;

    const now = Date.now();
    state.metrics.intentClicks += 1;

    if (action === 'want') {
      iv.decision = 'accepted';
      iv.editedText = String(editedText || '').trim();
      iv.decidedAt = now;
      state.metrics.interventionsAccepted += 1;

      const label = iv.editedText || iv.moveSummary;
      if (iv.category === 'switch_goal') {
        state.intent.want = iv.editedText || iv.newWantText || label;
      } else {
        if (!state.intent.moves.some(m => m.id === iv.id)) {
          state.intent.moves.push({
            id: iv.id,
            categoryLabel: iv.categoryLabel,
            text: label,
            falsifier: iv.falsifier,
            addedAt: now,
            acted: false
          });
        }
      }
      state.intent.version += 1;
      state.intent.updatedAt = now;

      // Also notify TwinMindEngine so similarity & traces stay synced
      window.TwinMindEngine?.ingestEvent?.({
        type: 'intent_intervention_accepted',
        label
      });
    } else if (action === 'reject') {
      iv.decision = 'rejected';
      iv.decidedAt = now;
      state.metrics.interventionsRejected += 1;
      state.deprioritizedCategories[iv.category] = (state.deprioritizedCategories[iv.category] || 0) + 1;
      const avoidNote = `Not: ${iv.moveSummary}`;
      if (!state.intent.avoid.includes(avoidNote)) {
        state.intent.avoid = [...state.intent.avoid, avoidNote].slice(0, 6);
      }
      state.intent.version += 1;
    } else if (action === 'switch_angle') {
      // Keep pending in archive, rotate to a different category
      const nextId = pickNextIntervention(state, { avoidCategory: iv.category });
      if (nextId) {
        state.currentInterventionId = nextId;
        if (!state.shownOrder.includes(nextId)) {
          state.shownOrder.push(nextId);
          state.metrics.interventionsShown = state.shownOrder.length;
        }
      }
      return saveState(state);
    }

    const nextId = pickNextIntervention(state);
    state.currentInterventionId = nextId;
    if (nextId && !state.shownOrder.includes(nextId)) {
      state.shownOrder.push(nextId);
      state.metrics.interventionsShown = state.shownOrder.length;
    }

    return saveState(state);
  }

  function updateIntentFields(patch = {}) {
    const state = readState();
    if (patch.want !== undefined && String(patch.want).trim()) state.intent.want = String(patch.want).trim();
    if (patch.forWho !== undefined && String(patch.forWho).trim()) state.intent.forWho = String(patch.forWho).trim();
    if (patch.successLook !== undefined && String(patch.successLook).trim()) state.intent.successLook = String(patch.successLook).trim();
    if (patch.timeframe !== undefined && String(patch.timeframe).trim()) state.intent.timeframe = String(patch.timeframe).trim();
    if (patch.dealOriented !== undefined) state.intent.dealOriented = Boolean(patch.dealOriented);
    if (patch.avoidText !== undefined) {
      state.intent.avoid = String(patch.avoidText)
        .split(/\n|;|·/)
        .map(s => s.trim())
        .filter(Boolean)
        .slice(0, 6);
    }
    state.intent.version += 1;
    state.intent.updatedAt = Date.now();
    return saveState(state);
  }

  function removeMove(moveId) {
    const state = readState();
    state.intent.moves = (state.intent.moves || []).filter(m => m.id !== moveId);
    const iv = state.interventions.find(i => i.id === moveId);
    if (iv) iv.decision = 'pending';
    state.intent.version += 1;
    return saveState(state);
  }

  function buildSearchQueryFromIntent(state = readState()) {
    const parts = [state.intent.want];
    if (state.intent.moves?.length) {
      parts.push('Moves: ' + state.intent.moves.map(m => m.text).slice(0, 2).join('; '));
    }
    return parts.filter(Boolean).join(' — ');
  }

  /* Step 2: Try-Pick 5 Calibration (4 aligned + 1 explicit Explorer Pick per spec) */
  function getTryPickFive(state = readState()) {
    const corpus = window.TwinPeopleCorpus;
    if (!corpus) return { items: [], agreedCount: 0, decidedCount: 0, passedLine: false, round: state.tryPick.round };

    const q = buildSearchQueryFromIntent(state);
    const rejectedKeys = Object.entries(state.tryPick.verdicts || {})
      .filter(([, v]) => v.status === 'no')
      .map(([k]) => k);

    const searchRes = corpus.search(q, { limit: 12, excludeKeys: [] });
    const pool = (searchRes?.candidates || []).length ? searchRes.candidates : corpus.getDay1Directory();

    const activePool = pool.filter(p => !rejectedKeys.includes(p.key));
    const core = activePool.slice(0, 4);

    // Pick 1 Explorer candidate (further down the list or outside immediate obvious cluster)
    const explorer = activePool.find((p, idx) => idx >= 4 && !core.some(c => c.key === p.key))
      || pool.find(p => !core.some(c => c.key === p.key))
      || activePool[4];

    const five = [...core, ...(explorer ? [explorer] : [])].slice(0, 5).map((person, idx) => {
      const isExplorer = idx === 4 || (explorer && person.key === explorer.key);
      const verdict = state.tryPick.verdicts?.[person.key] || null;
      const snippet = (person.bio || person.companyDescription || person.askFirst || '').split(/[.!?]/)[0].trim();
      const whyOneLine = isExplorer
        ? `Explorer pick (Twin isn’t sure yet): ${person.role} at ${person.organization} — tests whether adjacent proof fits your frame.`
        : person.counterparty
          ? `${person.role} at ${person.organization} — verified operating record + counterparty cross-check (${person.counterparty.name}, ${person.counterparty.org}).`
          : snippet
            ? `${person.role} at ${person.organization} — ${snippet}.`
            : `${person.role} at ${person.organization} — matched on operating track record and verified public sources.`;

      return {
        key: person.key,
        person,
        isExplorer,
        whyOneLine,
        verdict
      };
    });

    const agreedCount = five.filter(item => item.verdict?.status === 'yes').length;
    const decidedCount = five.filter(item => item.verdict).length;
    return {
      items: five,
      agreedCount,
      decidedCount,
      passedLine: agreedCount >= 4,
      round: state.tryPick.round || 1,
      rejectedCount: rejectedKeys.length
    };
  }

  function rateTryPick(personKey, status, reason = '') {
    const state = readState();
    state.tryPick.verdicts[personKey] = {
      status,
      reason: String(reason || '').trim(),
      at: Date.now()
    };

    if (status === 'no' && String(reason || '').trim()) {
      const rule = String(reason).trim();
      if (!state.intent.avoid.includes(rule)) {
        state.intent.avoid = [rule, ...state.intent.avoid].slice(0, 6);
        state.intent.version += 1;
      }
      state.tryPick.round = Math.max(state.tryPick.round || 1, 2);
    }

    const summary = getTryPickFive(state);
    state.metrics.tryPickAgreed = summary.agreedCount;
    state.metrics.tryPickTotal = summary.decidedCount;
    if (summary.passedLine) {
      state.tryPick.completed = true;
      window.TwinMindEngine?.completeTrainingTask?.('t_tom');
    }

    return saveState(state);
  }

  function resetTryPick() {
    const state = readState();
    state.tryPick = { round: 1, verdicts: {}, explorerKey: '', completed: false };
    return saveState(state);
  }

  function resetAll() {
    const seed = createSeedState();
    return saveState(seed);
  }

  window.TwinIntentEngine = Object.freeze({
    PERSON_STATUSES,
    INTERVENTION_CATEGORIES,
    getState: readState,
    getCurrentIntervention,
    respondIntervention,
    updateIntentFields,
    removeMove,
    buildSearchQueryFromIntent,
    getTryPickFive,
    rateTryPick,
    resetTryPick,
    resetAll
  });
})();
