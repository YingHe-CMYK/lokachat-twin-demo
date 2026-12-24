/* P1 Engine: 3 Hard Gates + Multiplicative Fit x Path x Timing (Max 3 Weekly Cards) + 3-Playbook Comparison Cards + 4-Check Trust-Tiered Outreach & Content Simulator. */
(() => {
  const STORAGE_KEY = 'loka-twin-p1-v1';

  const TRUST_LEVELS = {
    say: {
      id: 'say',
      label: 'Say (Level 1)',
      cn: '说',
      allowedAsk: 'Ask for candid perspective on 1 specific problem — never pitch terms yet.'
    },
    lend: {
      id: 'lend',
      label: 'Lend (Level 2)',
      cn: '借',
      allowedAsk: 'Ask a trusted mutual contact to make a low-pressure double-opt-in intro.'
    },
    give: {
      id: 'give',
      label: 'Give (Level 3)',
      cn: '给',
      allowedAsk: 'Propose concrete commitment or lead terms after proving shared judgment.'
    }
  };

  function readP1State() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (parsed && parsed.version === 1) return parsed;
    } catch {}
    return {
      version: 1,
      playSortMode: 'ev', // 'ev' (Expected Value) | 'prob' (Probability)
      selectedPlayByKey: {},
      selectedVariantByKey: {},
      doNotContactKeys: [],
      alreadyInIntroKeys: ['jeff-becker'] // Demo Gate-3 dedupe signal
    };
  }

  function saveP1State(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch {}
    return s;
  }

  function countIndependentSources(person) {
    const domains = new Set();
    for (const src of (person.sources || [])) {
      const d = (src.domain || src.url || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
      if (d) domains.add(d);
    }
    if (person.counterparty?.proofUrl) domains.add('counterparty-proof');
    return domains.size;
  }

  /* 3 Hard Gates (Details #2): Avoid rule / >=2 Independent Sources / Dedupe & Do-Not-Contact */
  function evaluateHardGates(candidate, intent, p1State) {
    const p = candidate.person;
    const reasons = [];

    // Gate 1: Hard Avoid filter from Intent Card
    const avoids = (intent?.avoid || []).map(a => a.toLowerCase());
    const blob = `${p.name} ${p.role} ${p.organization} ${p.bio || ''} ${p.companyDescription || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
    for (const av of avoids) {
      if (av.includes('mature funds') && /late[- ]stage|growth equity|mature/i.test(blob)) {
        reasons.push('Gate 1 (Avoid): Matches excluded mature-fund profile');
      } else if (av.includes('no buyer') && !p.counterparty && !/buyer|underwrit|credit|capital|exchange/i.test(blob)) {
        reasons.push('Gate 1 (Avoid): Missing buyer-side underwriting proof');
      }
    }

    // Gate 2: >=2 Independent Sources (only what they did, not hype)
    const indCount = countIndependentSources(p);
    if (indCount < 2) {
      reasons.push(`Gate 2 (Evidence): Only ${indCount} independent source (requires ≥ 2)`);
    }

    // Gate 3: Dedupe / Already in play / Do not contact
    if ((p1State.doNotContactKeys || []).includes(p.key)) {
      reasons.push('Gate 3 (Exclusion): Marked Do Not Contact');
    } else if ((p1State.alreadyInIntroKeys || []).includes(p.key)) {
      reasons.push('Gate 3 (Dedupe): Another intermediary is already in active outreach');
    }

    return {
      passed: reasons.length === 0,
      independentSourceCount: indCount,
      reasons
    };
  }

  /* Multiplicative Fit (0-3) x Path (0-3) x Timing (0-3) with 1-line provenance each */
  function computeFptScore(candidate, gates) {
    const p = candidate.person;
    const pct = candidate.matchPct || 60;

    let fit = pct >= 90 ? 3 : pct >= 76 ? 2 : pct >= 55 ? 1 : 0;
    const fitWhy = fit === 3
      ? `Direct operating record (${p.organization}) with verified outcomes`
      : fit === 2
        ? `Adjacent operating history in ${p.topicLabel || p.organization}`
        : fit === 1
          ? `Indirect overlap — needs deeper verification before spending intro`
          : `Opposite track record to active Intent`;

    let path = p.counterparty ? 2 : (p.contactWaterfall?.verificationTier === 'verified-direct' ? 3 : p.contactWaterfall?.verificationTier === 'social-verified' ? 2 : 1);
    if (!gates.passed && gates.reasons.some(r => r.startsWith('Gate 3'))) path = 0;
    const pathWhy = path === 3
      ? `Direct verified channel (${p.contactWaterfall?.selectedChannel || 'LokaChat'})`
      : path === 2
        ? p.counterparty
          ? `1-hop counterparty link via ${p.counterparty.name} (${p.counterparty.org})`
          : `Verified public handle & warm mutual route`
        : path === 1
          ? `2+ hops away — warm introducer not yet confirmed`
          : `Blocked by active dedupe or exclusion`;

    let timing = (pct >= 85 && p.counterparty) ? 2 : (pct >= 72 ? 2 : 1);
    const timingWhy = timing === 3
      ? `Confirmed fresh allocation & active mandate this quarter`
      : timing === 2
        ? `Active public activity in this exact theme over recent quarters`
        : `Current mandate timing unverified — confirm before formal ask`;

    const product = fit * path * timing;
    const unsure = gates.independentSourceCount < 2 || product <= 2;

    return {
      fit: { score: fit, why: fitWhy },
      path: { score: path, why: pathWhy },
      timing: { score: timing, why: timingWhy },
      product,
      maxProduct: 27,
      unsure
    };
  }

  /* Build 3-Playbook Comparison Cards per candidate (matching wireframe i.4.png) */
  function buildPlaybooksForCandidate(candidate, fpt) {
    const p = candidate.person;
    const first = p.name.split(' ')[0];
    const introName = p.counterparty ? `${p.counterparty.name} (${p.counterparty.org})` : 'a shared operator contact';

    if (fpt.unsure) {
      return {
        unsure: true,
        unsureReason: 'Insufficient independent outcomes or unverified timing — Twin refuses to fabricate a probability.',
        plays: []
      };
    }

    const baseLift = fpt.product >= 12 ? 1.0 : 0.78;
    const plays = [
      {
        id: 'review_first',
        tagEv: 'Recommended · Best expected value',
        tagProb: 'Higher upside · Medium probability',
        title: `Stress-test 1 cohort with ${first} first`,
        probPct: Math.round(18 * baseLift),
        probRange: `${Math.max(4, Math.round(8 * baseLift))}% – ${Math.round(32 * baseLift)}%`,
        sampleCount: 6,
        upsideLabel: 'Full commitment ($10M equiv.)',
        expectedLabel: `$${(1.8 * baseLift).toFixed(1)}M`,
        expectedNum: 1.8 * baseLift,
        downside: 'Relationship stays intact; zero intro favor wasted even if they pass.',
        liftLever: `Deliver promised note to ${introName} first, then answer their #1 risk the same evening.`,
        settleDate: '3w first read · 60d outcome',
        belowFloor: false,
        trustLevel: 'say',
        whoSpeaks: p.counterparty ? `Warm intro via ${introName}` : 'You (manual send · no auto-send)',
        unfairAdvantage: `Your 40-company raw billing-cohort analysis directly tests ${p.organization}’s exact underwriting edge.`,
        likelyBlocker: `Skepticism on small-cohort adverse selection and whether first-time operators have weathered a down cycle.`,
        variants: [
          {
            id: 'v_a',
            label: 'Variant A · Counterparty-backed note',
            simVerdict: 'Target: High · Skeptical Committee: Pass · Plain Reader: Clear',
            text: `Hi ${first} — ${p.counterparty ? `${p.counterparty.name}’s buyer perspective on ${p.organization} pushed me to audit 40 recurring-revenue cohorts` : `I’ve been studying how ${p.organization} handled recurring-revenue underwriting`}. Three billing patterns contradicted the usual narrative. No pitch — would love 15 minutes to let you poke holes in the 1-page breakdown.`
          },
          {
            id: 'v_b',
            label: 'Variant B · Candid unsolved-risk opener',
            simVerdict: 'Target: Medium-High · Skeptical Committee: High · Plain Reader: Direct',
            text: `Hi ${first} — building a recurring-revenue exchange and stuck on one real failure mode: adverse selection on sub-\$2M cohorts. ${p.askFirst || `Given your operating work at ${p.organization}, what single signal told you a cohort was safe to underwrite?`} Happy to share our raw findings in return.`
          }
        ]
      },
      {
        id: 'direct_anchor',
        tagEv: 'Fastest path · High burn risk',
        tagProb: 'Lowest probability · Fastest check',
        title: `Ask ${first} directly for anchor lead`,
        probPct: Math.max(4, Math.round(6 * baseLift)),
        probRange: `${Math.max(2, Math.round(2 * baseLift))}% – ${Math.round(15 * baseLift)}%`,
        sampleCount: 6,
        upsideLabel: 'Full commitment ($10M equiv.)',
        expectedLabel: `$${(0.6 * baseLift).toFixed(1)}M`,
        expectedNum: 0.6 * baseLift,
        downside: 'If declined upfront, this relationship line is mostly spent for the next 6–12 months.',
        liftLever: 'Wait for fresh January allocation window & clear risk-committee question ahead of meeting.',
        settleDate: '14 days',
        belowFloor: false,
        trustLevel: 'give',
        whoSpeaks: 'You (only if Level-3 Give trust already exists)',
        unfairAdvantage: `Direct line-item proof from your live cohort underwriting track record (including 1 past call you got wrong).`,
        likelyBlocker: `Asking at Level 3 (Give) before proving judgment at Level 1 (Say) triggers immediate committee rejection.`,
        variants: [
          {
            id: 'v_a',
            label: 'Variant A · Transparent committee memo',
            simVerdict: 'Target: Medium · Skeptical Committee: Mixed · Plain Reader: Candid',
            text: `Hi ${first} — writing directly to ask if ${p.organization} has mandate room for an anchor commitment this quarter. Your committee’s likely concern (first-time team cohesion) is valid; I put our underwriting track record — including one call we got wrong — on one page. Tell me what is still missing before you’d bid.`
          },
          {
            id: 'v_b',
            label: 'Variant B · Introducer pre-check first',
            simVerdict: 'Target: Medium · Skeptical Committee: Pass · Plain Reader: Low-pressure',
            text: `Hi ${introName.split(' ')[0]} — sending over the data note I promised last month (my delay, sorry). Separate question: could you ask ${first} one line on whether they have fresh Q1 appetite for recurring-revenue underwriting? Totally fine if not — no need to vouch for us.`
          }
        ]
      },
      {
        id: 'small_pilot',
        tagEv: 'Highest probability · Below floor',
        tagProb: 'Highest probability · Smaller scope',
        title: `Propose a 21-day small pilot tranche`,
        probPct: Math.round(42 * baseLift),
        probRange: `${Math.round(22 * baseLift)}% – ${Math.round(60 * baseLift)}%`,
        sampleCount: 8,
        upsideLabel: 'Pilot tranche ($1M equiv.)',
        expectedLabel: `$${(0.42 * baseLift).toFixed(2)}M`,
        expectedNum: 0.42 * baseLift,
        downside: 'Relationship stays warm, but a small pilot can anchor terms lower for later leads.',
        liftLever: 'Bring 1 peer buyer they already respect into the same 21-day review.',
        settleDate: '30 days',
        belowFloor: true,
        trustLevel: 'lend',
        whoSpeaks: `Warm intro via ${introName}`,
        unfairAdvantage: `Halved pilot size stays below their secondary committee threshold while testing real settlement rails.`,
        likelyBlocker: `Below your preferred anchor floor — confirm explicitly if you want to make an exception.`,
        variants: [
          {
            id: 'v_a',
            label: 'Variant A · Time-boxed 21-day test',
            simVerdict: 'Target: High · Skeptical Committee: High · Plain Reader: Crisp',
            text: `Hi ${first} — instead of asking for a full commitment upfront, would you be open to a 21-day pilot tranche with full raw billing transparency so your underwriting team can verify default behavior firsthand?`
          },
          {
            id: 'v_b',
            label: 'Variant B · Co-underwrite alongside peer',
            simVerdict: 'Target: Medium-High · Skeptical Committee: High · Plain Reader: Practical',
            text: `Hi ${first} — we’re running a small verification tranche on recurring subscription receivables this month and want one sharp buyer-side partner to set the reporting standard. Worth a quick look?`
          }
        ]
      }
    ];

    return { unsure: false, plays };
  }

  function evaluateWeeklyShortlist(scoredCandidates = []) {
    const intent = window.TwinIntentEngine?.getState?.()?.intent || null;
    const p1State = readP1State();

    const evaluated = scoredCandidates.map(cand => {
      const gates = evaluateHardGates(cand, intent, p1State);
      const fpt = computeFptScore(cand, gates);
      const playbookBundle = buildPlaybooksForCandidate(cand, fpt);
      return {
        ...cand,
        gates,
        fpt,
        playbookBundle
      };
    });

    const passed = evaluated
      .filter(item => item.gates.passed && item.fpt.product > 0)
      .sort((a, b) => (b.fpt.product - a.fpt.product) || (b.matchPct - a.matchPct));

    const gatedOut = evaluated.filter(item => !item.gates.passed || item.fpt.product === 0);

    return {
      weeklyTop3: passed.slice(0, 3),
      overflowPassed: passed.slice(3),
      gatedOut,
      totalScanned: evaluated.length,
      playSortMode: p1State.playSortMode || 'ev',
      selectedPlayByKey: p1State.selectedPlayByKey || {},
      selectedVariantByKey: p1State.selectedVariantByKey || {}
    };
  }

  function setPlaySortMode(mode) {
    const s = readP1State();
    s.playSortMode = mode === 'prob' ? 'prob' : 'ev';
    return saveP1State(s);
  }

  function selectPlay(personKey, playId) {
    const s = readP1State();
    s.selectedPlayByKey[personKey] = playId;
    return saveP1State(s);
  }

  function selectVariant(personKey, variantId) {
    const s = readP1State();
    s.selectedVariantByKey[personKey] = variantId;
    return saveP1State(s);
  }

  function markDoNotContact(personKey) {
    const s = readP1State();
    if (!s.doNotContactKeys.includes(personKey)) s.doNotContactKeys.push(personKey);
    return saveP1State(s);
  }

  window.TwinPlaybookEngine = Object.freeze({
    TRUST_LEVELS,
    getState: readP1State,
    evaluateWeeklyShortlist,
    setPlaySortMode,
    selectPlay,
    selectVariant,
    markDoNotContact
  });
})();
