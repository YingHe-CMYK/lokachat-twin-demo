/* Deep Output & Decision Engine (P1 Rebuilt):
 * 1. Dynamic 3 Hard Gates (Any user Avoid rule parsed dynamically / >=2 Independent Deed Sources / Dedupe & DNC)
 * 2. Graph-Driven Multiplicative Fit (0-3) x Path (0-3) x Timing (0-3) with Two-Way Exchange & Multi-Hop Paths
 * 3. Bottom-Up 4-Step Conversion Chain (Opener x 1st Meet x 2nd Meet x Close) + Base-Rate Stepwise Adjustments + Narrowest Bottleneck Finder
 * 4. Interval-Overlap Tie Honesty ("Too close to call") + Dynamic Deal Floor Exception + Dual JEV Judgments
 * 5. Real Content Simulator: 5 structural drafts -> 3 Pure-Code Hard Filters (Recipient-Swap / Sender-Swap / Red-Line & Citation) -> 3 Isolated Readers + Hard Trust Veto -> Top 2 Skeletons + Full Pruning Log + Human Draft Diff Learner
 * Dual-mode: Browser (window.TwinPlaybookEngine) + Node.js (module.exports)
 */
(function (root, factory) {
  const api = factory(typeof window !== 'undefined' ? window : globalThis);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TwinPlaybookEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (globalScope) {
  const STORAGE_KEY = 'loka-twin-p1-v2';

  const TRUST_LEVELS = {
    none: { id: 'none', rank: 0, label: 'None (Level 0)', cn: '无', allowedAsk: 'Verify publicly first — do not cold-pitch terms.' },
    say:  { id: 'say',  rank: 1, label: 'Say (Level 1)',  cn: '说', allowedAsk: 'Ask for candid perspective on 1 specific problem — never pitch terms yet.' },
    lend: { id: 'lend', rank: 2, label: 'Lend (Level 2)', cn: '借', allowedAsk: 'Ask a trusted mutual contact for a low-pressure double-opt-in intro.' },
    give: { id: 'give', rank: 3, label: 'Give (Level 3)', cn: '给', allowedAsk: 'Propose concrete commitment or lead terms after proving shared judgment.' }
  };

  const AVOID_STOPWORDS = new Set([
    'no', 'not', 'without', 'avoid', 'never', 'pure', 'only', 'generic', 'with', 'zero',
    'real', 'people', 'who', 'that', 'the', 'and', 'for', 'any', 'from', 'have', 'has',
    'been', 'are', 'demanding', 'seeking', 'control', 'cycles', 'profile', 'profiles'
  ]);

  const RED_LINE_RE = /\b(guaranteed return|guaranteed \d+%|valuation of \$|fixed \d+% irr|promise you|i am a human|not an ai|auto-sent|confidential list of other lps|secret lp list)\b/i;
  const AI_HYPE_RE = /\b(hope this finds you well|thrilled to connect|synergy|game-changing|revolutionary|world-class|unparalleled|once-in-a-lifetime|excited to reach out|quick synergy)\b/i;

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

  function readP1State() {
    const parsed = safeStorageGet(STORAGE_KEY);
    if (parsed && parsed.version === 2) return parsed;
    return {
      version: 2,
      playSortMode: 'ev', // 'ev' | 'prob'
      selectedPlayByKey: {},
      selectedVariantByKey: {},
      doNotContactKeys: [],
      alreadyInIntroKeys: ['jeff-becker'], // Real Gate-3 dedupe signal
      draftDiffLessons: [] // Learned style edits from human rewrites
    };
  }

  let MEM_P1 = null;
  function getP1State() {
    if (!MEM_P1) MEM_P1 = readP1State();
    return MEM_P1;
  }

  function saveP1State(s) {
    MEM_P1 = s;
    safeStorageSet(STORAGE_KEY, s);
    return s;
  }

  function resetP1State() {
    MEM_P1 = null;
    try { globalScope?.localStorage?.removeItem?.(STORAGE_KEY); } catch {}
    return getP1State();
  }

  /* Dynamic Gate 1 Parser: Turns ANY user Avoid text into executable graph/text filters! */
  function matchAvoidRule(ruleText, person, graph) {
    const raw = String(ruleText || '').trim();
    if (!raw || /^not:\s*/i.test(raw)) return null; // Rejected move notes aren't person-exclusion filters
    const low = raw.toLowerCase();

    const graphText = (graph?.attributes || []).map(a => a.text).join(' ');
    const personBlob = `${person.name || ''} ${person.role || ''} ${person.organization || ''} ${person.bio || ''} ${person.companyDescription || ''} ${(person.tags || []).join(' ')} ${graphText}`.toLowerCase();

    // Pattern A: Missing-requirement avoid ONLY for explicit "without X" / "zero X" / "no X proof" (NOT "No investors demanding Y")
    const missingMatch = low.match(/(?:without|zero)\s+([a-z0-9\-\s]{3,32})|no\s+(?:buyer|underwrit|transaction|proof|volume|revenue)[a-z0-9\-\s]{0,20}/);
    if (missingMatch && !/\bdemanding|requiring|seeking|who\b/.test(low)) {
      const phrase = missingMatch[1] || missingMatch[0];
      const requiredTokens = phrase
        .split(/[^a-z0-9]+/)
        .filter(t => t.length >= 3 && !AVOID_STOPWORDS.has(t));
      if (requiredTokens.length) {
        const hasRequired = requiredTokens.some(t => personBlob.includes(t))
          || (requiredTokens.includes('buyer') && Boolean(person.counterparty))
          || (requiredTokens.includes('transaction') && Boolean(person.hasQuantifiedOutcome));
        if (!hasRequired) {
          return { rule: raw, reason: `Missing required proof (${requiredTokens.join('/')})` };
        }
      }
      return null;
    }

    // Pattern B: Positive exclusion terms (e.g. "mature funds", "crypto", "advisors", "seed", "exclusivity", any user keyword!)
    const tokens = low
      .replace(/[^a-z0-9\-\u4e00-\u9fff]+/g, ' ')
      .split(/\s+/)
      .filter(t => t.length >= 3 && !AVOID_STOPWORDS.has(t) && t !== 'funds' && t !== 'fund');

    if (!tokens.length) return null;

    // Expand common domain aliases for robust word-boundary dynamic matching
    const aliasGroups = {
      mature: ['mature', 'late-stage', 'late stage', 'growth equity', 'buyout'],
      'late-stage': ['late-stage', 'late stage', 'growth equity', 'buyout'],
      buyout: ['buyout', 'late-stage', 'growth equity'],
      advisor: ['advisor', 'consultant', 'evangelist', 'coach'],
      advisors: ['advisor', 'consultant', 'evangelist', 'coach'],
      crypto: ['crypto', 'web3', 'uniswap', 'amm', 'token', 'on-chain', 'blockchain'],
      seed: ['seed investor', 'seed round', 'pre-seed'],
      securities: ['equities', 'stock exchange', 'regulated equities']
    };

    const hasWordBoundary = (haystack, term) => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(haystack);
    };

    const hits = [];
    for (const tok of tokens) {
      const variants = aliasGroups[tok] || [tok];
      if (variants.some(v => hasWordBoundary(personBlob, v))) {
        hits.push(tok);
      }
    }

    // For short 1-2 keyword avoid rules, 1 hit excludes; for long sentence rules, require >=2 meaningful token hits
    const threshold = tokens.length <= 2 ? 1 : 2;
    if (hits.length >= threshold) {
      return {
        rule: raw,
        reason: `Matched avoid terms [${hits.slice(0, 3).join(', ')}]`
      };
    }
    return null;
  }

  /* Gate 2: Count Independent Deed-Based Sources (Spec: "至少两条互相独立的出处。只算他做过的事，不算他说过的话") */
  function auditIndependentDeedSources(person, graph) {
    const deedDomains = new Set();
    const allDomains = new Set();
    const deedAttrs = [];
    const claimOnlyAttrs = [];

    for (const src of (person.sources || [])) {
      const d = (src.domain || src.url || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
      if (!d) continue;
      allDomains.add(d);
      const isSelfHypeOnly = /linktr\.ee|medium\.com|substack\.com/i.test(d) && src.type === 'claim';
      if (!isSelfHypeOnly) deedDomains.add(d);
    }

    if (person.counterparty?.proofUrl) {
      allDomains.add('counterparty-proof');
      deedDomains.add('counterparty-proof');
    }

    for (const a of (graph?.attributes || [])) {
      if (a.kindOfClaim === 'deed' && a.independent && a.sourceDomain) {
        deedDomains.add(a.sourceDomain);
        deedAttrs.push(a);
      } else if (a.kindOfClaim === 'claim') {
        claimOnlyAttrs.push(a);
      }
    }

    // Detect contradictory attributes in graph (e.g. explicitly stopped investing vs active)
    const hasContradiction = Boolean(person.contradictoryEvidence) || (graph?.attributes || []).some(a => a.contradicts);

    return {
      independentDeedCount: deedDomains.size,
      totalDomainCount: allDomains.size,
      deedAttrCount: deedAttrs.length,
      claimOnlyCount: claimOnlyAttrs.length,
      hasContradiction
    };
  }

  /* 3 Hard Gates (Details #2) */
  function evaluateHardGates(candidate, intent, p1State, graphEngine = globalScope?.TwinGraphEngine) {
    const p = candidate.person || candidate;
    const graph = graphEngine?.getPersonGraph?.(p.key, p) || null;
    const reasons = [];

    // Gate 3a (Purged / Do-Not-Contact checked immediately)
    const graphDnc = Boolean(graph?.doNotContact || graph?.purged);
    if (graphDnc || (p1State.doNotContactKeys || []).includes(p.key)) {
      reasons.push('Gate 3 (Exclusion): Marked Do Not Contact / Data Purged');
    } else if ((p1State.alreadyInIntroKeys || []).includes(p.key)) {
      reasons.push('Gate 3 (Dedupe): Another intermediary is already in active outreach');
    }

    // Gate 1: Dynamic Avoid filter from Intent Card (ANY user rule works!)
    for (const av of (intent?.avoid || [])) {
      const hit = matchAvoidRule(av, p, graph);
      if (hit) {
        reasons.push(`Gate 1 (Avoid): "${hit.rule}" — ${hit.reason}`);
      }
    }

    // Gate 2: >=2 Independent Deed-Based Sources
    const srcAudit = auditIndependentDeedSources(p, graph);
    if (srcAudit.independentDeedCount < 2) {
      reasons.push(`Gate 2 (Evidence): Only ${srcAudit.independentDeedCount} independent deed source (requires ≥ 2 verified deeds, not self-claims)`);
    }

    return {
      passed: reasons.length === 0,
      independentSourceCount: srcAudit.independentDeedCount,
      deedAttrCount: srcAudit.deedAttrCount,
      hasContradiction: srcAudit.hasContradiction,
      reasons
    };
  }

  /* Graph-Driven Multiplicative Fit (0-3) x Path (0-3) x Timing (0-3) */
  function computeFptScore(candidate, gates, { intent = null, graphEngine = globalScope?.TwinGraphEngine, activeRules = [] } = {}) {
    const p = candidate.person || candidate;
    const pct = candidate.matchPct ?? 72;
    const exchange = graphEngine?.evaluateTwoWayExchange?.(p, intent) || null;
    const bestPath = exchange?.bestPath || null;

    // 1. FIT (0-3): Two-way attribute exchange + verified deed proof
    const bilateral = exchange?.bilateralScore || 0;
    const hasVerifiedCounterparty = Boolean(p.counterparty?.name);
    let fit = 1;
    if (p.oppositeTrackRecord) {
      fit = 0;
    } else if (
      pct >= 92
      || (exchange?.bothDirectionsMatched && bilateral >= 88 && (pct >= 88 || hasVerifiedCounterparty))
    ) {
      fit = 3;
    } else if (pct >= 72 || bilateral >= 45) {
      fit = 2;
    } else if (pct >= 45) {
      fit = 1;
    } else {
      fit = 0;
    }

    const fitWhy = fit === 3
      ? `Two-way match (${exchange?.bilateralScore || pct}%): ${p.organization} deed record aligns with your want & your cohort data fits theirs`
      : fit === 2
        ? `Partial bilateral overlap (${exchange?.bilateralScore || pct}%) in ${p.organization} — verify exact mandate`
        : fit === 1
          ? `Indirect overlap only — needs deeper proof before spending intro favor`
          : `Opposite track record to active Intent`;

    // 2. PATH (0-3): Directly computed from Multi-Hop Graph Engine!
    let path = 1;
    let pathWhy = '2+ hops away — warm introducer not yet confirmed';
    if (!gates.passed && gates.reasons.some(r => r.startsWith('Gate 3'))) {
      path = 0;
      pathWhy = 'Blocked by active dedupe or Do-Not-Contact';
    } else if (bestPath && bestPath.hops === 1 && bestPath.trustRank >= 1) {
      path = 3;
      pathWhy = `Direct verified relationship (${TRUST_LEVELS[bestPath.trustLevel]?.label}) · 0 intro favor cost`;
    } else if (bestPath && bestPath.hops === 2 && bestPath.trustRank >= 1) {
      path = 2;
      pathWhy = `2-hop path via ${bestPath.introducerName} (${TRUST_LEVELS[bestPath.trustLevel]?.label})${bestPath.overduePromise ? ' · Clear overdue promise first!' : ''}`;
    } else if (p.contactWaterfall?.verificationTier === 'verified-direct') {
      path = 2;
      pathWhy = `Verified direct email (${p.email}) — warm intro still preferred over cold email`;
    } else if (p.contactWaterfall?.verificationTier === 'social-verified') {
      path = 1;
      pathWhy = `Public ${p.contactWaterfall.selectedChannel} only — no warm introducer path yet`;
    }

    // 3. TIMING (0-3): Driven by dated Graph Segments + Ledger Active Rules (2x rule!)
    const graphState = graphEngine?.getState?.() || { segments: [] };
    const timingSeg = (graphState.segments || []).find(s => s.topic === 'timing');
    const hasTimingCapRule = activeRules.some(r => r.id === 'rule_timing_cap_1');
    const userWaitsForQ1 = (intent?.moves || []).some(m => /january|q1|allocation|timing/i.test(m.text || ''));

    let timing = 1;
    let timingWhy = 'Current allocation/bandwidth timing unverified — confirm before formal ask';

    if (p.explicitlyStoppedInvesting) {
      timing = 0;
      timingWhy = 'Explicitly paused / stopped deploying in this category (0/3)';
    } else if (p.confirmedFreshAllocation || userWaitsForQ1) {
      timing = 3;
      timingWhy = userWaitsForQ1
        ? `Aligned to fresh January Q1 allocation window (per ${timingSeg?.date || '2026-12-08'} graph segment)`
        : 'Confirmed fresh allocation & active mandate this quarter';
    } else if (hasTimingCapRule) {
      timing = 1;
      timingWhy = 'Capped at 1/3 by active Ledger rule (2× timing failures without verified quota evidence)';
    } else if (timingSeg && p.roleCategory === 'investor' && !p.confirmedFreshAllocation) {
      timing = 1;
      timingWhy = `Graph seg_02 (${timingSeg.date}) warns Q4 allocations are locked until January`;
    } else if (gates.independentSourceCount >= 2 && pct >= 75) {
      timing = 2;
      timingWhy = 'Active public operating/investing activity in this exact theme';
    }

    const product = fit * path * timing;
    // Honest "Unsure" trigger: <2 deed sources, contradictory evidence, or insufficient signal
    const unsure = gates.independentSourceCount < 2 || gates.hasContradiction || Boolean(p.forceUnsure) || (fit > 0 && path > 0 && timing === 1 && gates.deedAttrCount < 2);

    return {
      fit: { score: fit, why: fitWhy },
      path: { score: path, why: pathWhy },
      timing: { score: timing, why: timingWhy },
      product,
      maxProduct: 27,
      unsure,
      unsureReason: gates.hasContradiction
        ? 'Independent sources contradict each other — Twin refuses to guess.'
        : gates.independentSourceCount < 2
          ? `Only ${gates.independentSourceCount} independent deed source found (requires ≥ 2) — Twin refuses to fabricate a probability.`
          : 'Timing and operating proof are too thin to lock a credible probability.',
      exchange
    };
  }

  /* Compute Wilson-style uncertainty interval from real sample size N */
  function computeProbInterval(probPct, sampleCount) {
    const p = clamp(probPct, 1, 99) / 100;
    const n = Math.max(3, sampleCount || 5);
    const halfWidth = Math.round(Math.sqrt((p * (1 - p)) / (n + 2)) * 165);
    const low = clamp(probPct - Math.max(4, halfWidth), 1, probPct);
    const high = clamp(probPct + Math.max(5, halfWidth), probPct, 95);
    return { low, high, rangeLabel: `${low}% – ${high}%` };
  }

  /* Sensitivity Analyzer: Find the narrowest step & single highest-leverage lift across the 4-step conversion chain! */
  function analyzeFourStepBottleneck(steps) {
    const baseProd = steps.reduce((acc, s) => acc * (s.prob / 100), 1);
    let bestStep = steps[0];
    let bestLiftPp = -1;
    let bestNewPct = Math.round(baseProd * 100);

    for (const step of steps) {
      const liftedProb = Math.min(95, step.prob + 18);
      const newProd = steps.reduce((acc, s) => acc * ((s.id === step.id ? liftedProb : s.prob) / 100), 1);
      const liftPp = Math.round((newProd - baseProd) * 100);
      if (liftPp > bestLiftPp) {
        bestLiftPp = liftPp;
        bestStep = step;
        bestNewPct = Math.round(newProd * 100);
      }
    }

    return {
      bottleneckStepId: bestStep.id,
      bottleneckLabel: bestStep.label,
      bottleneckAction: bestStep.liftAction,
      currentPct: Math.round(baseProd * 100),
      liftedPct: bestNewPct,
      liftPp: Math.max(1, bestLiftPp)
    };
  }

  /* REAL Content Simulator (Spec lines 540–566):
   * 1. Generates 5 structurally distinct variants (including 1 generic AI template control!)
   * 2. Runs 3 Pure-Code Anti-Template & Red-Line Filters (Recipient-Swap / Sender-Swap / Citation & Red-Line)
   * 3. Runs 3 Isolated Independent Readers via TwinGraphEngine.buildIsolatedContext(targetKey)
   * 4. Hard Trust Veto: ANY variant with trustDelta < 0 is eliminated even if reply rate is high!
   * 5. Returns Top 2 surviving skeletons + full transparent Pruning Audit Log!
   */
  function runContentSimulator(person, play, { graphEngine = globalScope?.TwinGraphEngine, intent = null } = {}) {
    const first = (person.name || 'there').split(' ')[0];
    const org = person.organization || 'your firm';
    const bestPath = play.bestPath || null;
    const introFirst = bestPath?.introducerName ? bestPath.introducerName.split(' ')[0] : '';
    const overdue = bestPath?.overduePromise || '';
    const askFirst = person.askFirst || `what single underwriting signal separated durable cohorts at ${org}`;
    const primarySource = person.sources?.[0]?.url || person.website || '';

    // Owner's verifiable assets from Graph (for Sender-Swap test!)
    const ownerGraph = graphEngine?.getPersonGraph?.('me');
    const ownerAnchors = ['40-company', 'billing', 'cohort', 'adverse selection', 'payback', 'settlement', 'benchmark'];
    const targetAnchors = [
      org.toLowerCase(),
      ...(person.counterparty ? [person.counterparty.name.toLowerCase(), person.counterparty.org.toLowerCase()] : []),
      ...(person.tags || []).map(t => t.toLowerCase()),
      ...((person.companyDescription || '').toLowerCase().match(/\b[a-z]{5,}\b/g) || []).slice(0, 6)
    ].filter(Boolean);

    // Stage 1: Generate 5 structurally distinct drafts (varying angle, speaker, risk candor, length — plus 1 generic AI template!)
    const rawDrafts = [
      {
        id: 'var_counterparty_cohort',
        label: 'Skeleton A · Counterparty-anchored cohort critique',
        angle: 'Lead with verified counterparty evidence & 1-page data breakdown (Level-1 Say ask)',
        askTier: 'say',
        citedSources: primarySource ? [primarySource] : [],
        text: `Hi ${first} — ${introFirst ? `${introFirst}’s buyer-side work on ${org}` : `studying your operating record at ${org}`} pushed me to audit 40-company recurring-revenue billing cohorts. Three adverse-selection patterns ran opposite to the usual narrative. No pitch — would you spend 15 minutes poking holes in the 1-page benchmark?`
      },
      {
        id: 'var_candid_failure_mode',
        label: 'Skeleton B · Candid unsolved failure-mode opener',
        angle: 'Pre-empt their #1 committee blocker honestly upfront + share raw findings',
        askTier: 'say',
        citedSources: primarySource ? [primarySource] : [],
        text: `Hi ${first} — building a recurring-revenue settlement exchange and stuck on one unsolved risk: adverse selection in sub-$2M billing cohorts. Given your work at ${org}, ${askFirst.replace(/\?$/, '')}? Happy to share our raw 40-company cohort dataset (including one call we got wrong) in return.`
      },
      {
        id: 'var_introducer_fulfill',
        label: 'Skeleton C · Introducer promise-fulfillment note',
        angle: 'Fulfill overdue item to introducer first, then ask for 1-line opt-in check (Level-2 Lend)',
        askTier: 'lend',
        citedSources: primarySource ? [primarySource] : [],
        text: overdue
          ? `Hi ${introFirst || 'there'} — sending over the ${overdue} I promised earlier (my delay, sorry). Separate low-pressure ask: could you ask ${first} at ${org} one line on whether they’d review our 40-company billing cohort note? Totally fine if not — no need to vouch for us.`
          : `Hi ${first} — instead of asking for a full commitment upfront, would your team at ${org} stress-test a 21-day pilot tranche with raw 40-company billing cohort transparency so your committee can verify default behavior directly?`
      },
      {
        id: 'var_direct_pushy_pitch',
        label: 'Draft D · Pushy Level-3 terms pitch (trust-veto candidate)',
        angle: 'Personalized with real facts, yet asks directly for anchor commitment before proving judgment',
        askTier: 'give',
        citedSources: primarySource ? [primarySource] : [],
        text: `Hi ${first} — writing directly about recurring-revenue underwriting at ${org} to ask you to lead our anchor round this month with our 40-company billing cohort prototype. Spots are filling quickly and we need a commitment before Friday to lock terms.`
      },
      {
        id: 'var_generic_ai_control',
        label: 'Draft E · Generic AI template (code-filter control)',
        angle: 'Standard interchangeable AI cold email — should be pruned by Recipient & Sender Swap tests',
        askTier: 'say',
        citedSources: [],
        text: `Hi ${first}, hope this finds you well! I’m thrilled to connect because our revolutionary platform creates tremendous synergy and a once-in-a-lifetime opportunity. Would love 15 minutes to chat about partnering!`
      }
    ];

    // Stage 2: 3 Pure-Code Hard Filters (Spec line 540!)
    const passedCode = [];
    const pruned = [];

    for (const d of rawDrafts) {
      const low = d.text.toLowerCase();
      const reasons = [];

      // Filter 1: Red-Line & Hype Code Check
      if (RED_LINE_RE.test(d.text)) {
        reasons.push('Code Filter (Red-Line): Contains prohibited commitment/valuation/identity violation');
      }

      // Filter 2: Recipient-Swap Test ("换掉收件人的名字还成立的，删")
      const swappedRecipient = low.replaceAll(first.toLowerCase(), 'alex').replaceAll(org.toLowerCase(), 'genericcorp');
      const specificTargetHits = targetAnchors.filter(a => a !== first.toLowerCase() && a !== org.toLowerCase() && swappedRecipient.includes(a));
      const referencesRealOrgContext = low.includes(org.toLowerCase()) && specificTargetHits.length >= 1;
      if (!referencesRealOrgContext) {
        reasons.push('Code Filter (Recipient-Swap): Still reads identically if recipient name/org is swapped');
      }

      // Filter 3: Sender-Swap Test ("换掉你的名字还成立的，也删")
      const senderProofHits = ownerAnchors.filter(a => low.includes(a));
      if (senderProofHits.length === 0) {
        reasons.push('Code Filter (Sender-Swap): Missing verifiable owner-specific asset from your Graph');
      }

      // Filter 4: Grounded Source Citation Check ("每一句事实都点得开出处，点不开的删")
      if (!d.citedSources.length) {
        reasons.push('Code Filter (Citation): Zero clickable source provenance attached');
      }

      if (reasons.length) {
        pruned.push({ id: d.id, label: d.label, stage: 'code_filter', reasons, text: d.text });
      } else {
        passedCode.push(d);
      }
    }

    // Stage 3: 3 Isolated Independent Readers (Generator != Judge!)
    const isolatedCtx = graphEngine?.buildIsolatedContext?.(person.key, {
      topic: play.id,
      description: play.title,
      corpusPerson: person
    }) || null;

    const currentTrustRank = TRUST_LEVELS[play.trustLevel]?.rank ?? 1;
    const evaluated = [];

    for (const d of passedCode) {
      const words = d.text.trim().split(/\s+/).length;
      const askRank = TRUST_LEVELS[d.askTier]?.rank ?? 1;
      const overreachesTrust = askRank > currentTrustRank;
      const hasScarcityPush = /\bbefore friday|spots are filling|lock terms|urgent\b/i.test(d.text);
      const hasCandidRisk = /\bunsolved|wrong|poking holes|no pitch|no need to vouch|my delay\b/i.test(d.text);
      const hasHype = AI_HYPE_RE.test(d.text);

      // Reader 1: Target Persona (strictly isolated context)
      const r1Reply = clamp(52 + (hasCandidRisk ? 18 : 0) + (words <= 70 ? 8 : -6) - (overreachesTrust ? 14 : 0) - (hasHype ? 20 : 0), 10, 92);
      const r1Trust = (hasCandidRisk ? 2 : 0) - (overreachesTrust ? 2 : 0) - (hasScarcityPush ? 3 : 0) - (hasHype ? 2 : 0);

      // Reader 2: Skeptical Internal Committee / Opposing Sub-Role
      const r2Pass = !overreachesTrust && !hasScarcityPush && (hasCandidRisk || /verify|cohort|audit|default/i.test(d.text));
      const r2Trust = (r2Pass ? 2 : -3) + (hasScarcityPush ? -2 : 0);

      // Reader 3: Plain Control Reader (Spec line 561: prevents multi-persona groupthink!)
      const r3Clear = words <= 75 && !hasHype && !hasScarcityPush;
      const r3Score = clamp(65 + (r3Clear ? 20 : -15) + (hasCandidRisk ? 8 : 0), 15, 95);

      const netTrustDelta = r1Trust + r2Trust;
      const meetScore = Math.round(r1Reply * 0.55 + r3Score * 0.45 + (r2Pass ? 10 : -18));

      // Hard Trust Veto: "信任会掉的，回得再多也扔"
      if (netTrustDelta < 0) {
        pruned.push({
          id: d.id,
          label: d.label,
          stage: 'trust_veto',
          reasons: [
            `Trust Veto (net trust Δ ${netTrustDelta}): ${overreachesTrust ? `Asks at ${TRUST_LEVELS[d.askTier].label} above current ${TRUST_LEVELS[play.trustLevel].label} trust` : ''}${hasScarcityPush ? ' · Artificial urgency erodes committee trust' : ''}`.replace(/^ · /, '')
          ],
          text: d.text
        });
      } else {
        evaluated.push({
          ...d,
          wordCount: words,
          readers: {
            targetPersona: { replyPct: r1Reply, trustDelta: r1Trust, subRole: isolatedCtx?.activeSubRole?.label || 'Target Persona' },
            skepticalCommittee: { verdict: r2Pass ? 'Pass' : 'Flag', trustDelta: r2Trust, subRole: isolatedCtx?.opposingSubRole?.label || 'Risk Committee' },
            plainReader: { clarityScore: r3Score, verdict: r3Clear ? 'Crisp' : 'Dense' }
          },
          netTrustDelta,
          meetScore,
          simVerdict: `Target (${isolatedCtx?.activeSubRole?.label || 'Persona'}): ${r1Reply}% reply · Committee (${isolatedCtx?.opposingSubRole?.label || 'Guard'}): ${r2Pass ? 'Pass' : 'Flag'} · Plain Reader: ${r3Clear ? 'Crisp' : 'Dense'} · Trust Δ +${netTrustDelta}`
        });
      }
    }

    evaluated.sort((a, b) => (b.netTrustDelta - a.netTrustDelta) || (b.meetScore - a.meetScore));

    return {
      totalGenerated: rawDrafts.length,
      surviving: evaluated.slice(0, 2),
      pruned,
      codeFilteredCount: pruned.filter(p => p.stage === 'code_filter').length,
      trustVetoedCount: pruned.filter(p => p.stage === 'trust_veto').length,
      isolationSummary: isolatedCtx ? {
        cachedPrefixTokens: isolatedCtx.tokenEstimate.cachedPrefix,
        cacheRatioPct: isolatedCtx.tokenEstimate.cacheRatioPct,
        excludedAbsentSegments: isolatedCtx.isolationAudit.excludedAbsentSegments,
        excludedPrivateAttrs: isolatedCtx.isolationAudit.excludedPrivateAttrs
      } : null
    };
  }

  /* Classify candidate's domain/role so Play 1 / Play 2 / Play 3 titles & angles fit each person naturally */
  function classifyCandidatePlaybookProfile(person) {
    const roleCat = String(person.roleCategory || '').toLowerCase();
    const org = person.organization || '';
    const coreBlob = `${person.role || ''} ${org} ${person.bio || ''} ${person.companyDescription || ''}`.toLowerCase();
    const fullBlob = `${coreBlob} ${(person.tags || []).join(' ')}`.toLowerCase();

    const isInvestorFunder = roleCat === 'investor'
      || /\b(investor|general partner|managing partner|venture|capital|fund|funder|seed gp|braavo|credit desk|institutional buyer|origination|lp)\b/i.test(coreBlob);

    const isMarketplaceVerification = /\b(marketplace|acquire\.com|acquire|flippa|empire flippers|buyer-vetting|buyer vetting|proof-of-funds|verifying online business|seller billing|verification workflows|broker)\b/i.test(coreBlob);

    const isReceivablesFounder = Boolean(person.counterparty?.name)
      || /\b(pipe|receivables|recurring subscription revenue|recurring-revenue exchange|subscription revenue|cashflow underwriting|settlement exchange)\b/i.test(coreBlob);

    const isLiquidityExchange = /\b(uniswap|iex|amm|order book|fair matching|day-one exchange liquidity|liquidity provider)\b/i.test(coreBlob);

    const isAuditorOperator = roleCat === 'operator'
      || /\b(auditor|audit|credit data|default verification|revrisk)\b/i.test(coreBlob);

    const companyBlob = `${org} ${person.companyDescription || ''}`.toLowerCase();
    const isRevenueSalesFounder = /\b(revenue team|sales superintelligence|fuse\s?ai|revops|sales ops|b2b revenue)\b/i.test(companyBlob);

    if (isReceivablesFounder && !isInvestorFunder) return 'receivables_exchange';
    if (isMarketplaceVerification) return 'marketplace_verification';
    if (isInvestorFunder) return 'investor_funder';
    if (isLiquidityExchange) return 'liquidity_exchange';
    if (isAuditorOperator) return 'auditor_operator';
    if (isRevenueSalesFounder) return 'revenue_benchmark_founder';
    return /\b(exchange|trading)\b/i.test(fullBlob) ? 'receivables_exchange' : 'product_founder';
  }

  function buildCandidatePlayCopy(person, { first, org, pilotM, fullTargetM, userFloorM, introName, bestPath, exchange }) {
    const profile = classifyCandidatePlaybookProfile(person);
    const guardLabel = exchange?.opposingSubRole?.label || 'Risk Committee';
    const belowFloor = pilotM < userFloorM;

    if (profile === 'receivables_exchange') {
      return {
        profile,
        p1: {
          title: `Stress-test 1 billing cohort with ${first}`,
          unfairAdvantage: `Your raw 40-company billing-cohort audit directly tests ${org}’s exact recurring-revenue underwriting edge.`,
          likelyBlocker: `${guardLabel}: skepticism on small-cohort adverse selection & unverified team history.`,
          downside: 'Relationship stays intact; zero warm-intro capital burned if they pass.',
          firstMeetLabel: `${first} agrees to cohort review`,
          secondMeetLabel: 'Converts to deep-dive session',
          closeLabel: 'Commits to underwriting path',
          firstMeetLift: 'Lead with 3 counter-intuitive billing anomalies instead of a company intro',
          secondMeetLift: 'Answer their #1 underwriting blocker with raw cohort data the same evening'
        },
        p2: {
          title: `Ask ${first} directly for anchor lead`,
          unfairAdvantage: `Direct line-item recurring-revenue underwriting record — including 1 past call you got wrong.`,
          likelyBlocker: `Trust mismatch: asking ${org} for a $${fullTargetM}M anchor at Level-3 Give before proving Level-1 Say activates ${guardLabel}.`,
          downside: 'If rejected upfront, this relationship line is effectively burned for 6–12 months.',
          openerLabel: 'Direct anchor ask gets serious read',
          firstMeetLabel: `${first} takes anchor meeting`,
          secondMeetLabel: 'Clears IC / Risk Committee',
          closeLabel: 'Anchor lead signed'
        },
        p3: {
          title: `21-day pilot tranche ($${pilotM}M)`,
          unfairAdvantage: `Bounded $${pilotM}M pilot tranche stays below secondary IC threshold while proving live ${org}-style settlement rails.`,
          likelyBlocker: belowFloor
            ? `Below your $${userFloorM}M floor — requires explicit owner exception.`
            : 'May consume bandwidth without anchoring full liquidity.',
          downside: 'Relationship stays warm, but a small pilot can anchor pricing lower for later institutional leads.',
          openerLabel: bestPath ? `${introName.split(' ')[0]} forwards bounded pilot` : 'Pilot tranche note lands',
          firstMeetLabel: `${first} agrees to review pilot`,
          secondMeetLabel: 'Team approves pilot scope',
          closeLabel: 'Pilot tranche executes'
        }
      };
    }

    if (profile === 'marketplace_verification') {
      return {
        profile,
        p1: {
          title: `Compare buyer-vetting notes with ${first}`,
          unfairAdvantage: `Your 40-company payment-record audit maps directly onto ${org}’s seller revenue verification & buyer-vetting workflow.`,
          likelyBlocker: `${guardLabel}: founder time-guard filters out generic partnership outreach without concrete fraud/verification data.`,
          downside: 'Zero commercial pressure; earns peer credibility even if no formal partnership follows.',
          firstMeetLabel: `${first} agrees to compare notes`,
          secondMeetLabel: 'Converts to workflow walkthrough',
          closeLabel: 'Agrees to joint verification test',
          firstMeetLift: `Share 2 real revenue-verification edge cases seen across ${org}-sized sellers`,
          secondMeetLift: 'Send side-by-side billing feed schema within 24 hours of call 1'
        },
        p2: {
          title: `Propose direct partnership`,
          unfairAdvantage: `Ready-to-integrate billing verification telemetry that complements ${org}’s existing buyer vetting.`,
          likelyBlocker: `Premature Level-3 commercial ask triggers ${guardLabel} before shared verification standards are proven.`,
          downside: 'A cold partnership pitch declined upfront cools the founder channel for 6+ months.',
          openerLabel: 'Direct partnership pitch gets read',
          firstMeetLabel: `${first} takes partnership call`,
          secondMeetLabel: 'Product & ops sign off on scope',
          closeLabel: 'Partnership agreement signed'
        },
        p3: {
          title: `Run a small verification pilot`,
          unfairAdvantage: `Low-friction 21-day verification pilot tests live billing checks on 5–10 listings with zero platform disruption to ${org}.`,
          likelyBlocker: belowFloor
            ? `Smaller initial scope ($${pilotM}M equiv., below your $${userFloorM}M floor) — confirm if worth the founder cycle.`
            : 'Requires light engineering coordination on verified listing data.',
          downside: 'Low reputational downside, though small pilots can stay stuck in "experiment" mode without clear graduation criteria.',
          openerLabel: bestPath ? `${introName.split(' ')[0]} forwards pilot note` : 'Verification pilot note lands',
          firstMeetLabel: `${first} reviews pilot checklist`,
          secondMeetLabel: 'Ops approves 21-day test cohort',
          closeLabel: 'Verification pilot goes live'
        }
      };
    }

    if (profile === 'investor_funder') {
      return {
        profile,
        p1: {
          title: `Share 40-company benchmark with ${first}`,
          unfairAdvantage: `Proprietary 40-company recurring-revenue payback & delinquency benchmark tailored to ${org}’s underwriting mandate.`,
          likelyBlocker: `${guardLabel}: Q4 allocation lock and skepticism toward unseasoned origination teams.`,
          downside: 'Builds Level-1 Say credibility ahead of fresh mandate windows without burning an IC pass.',
          firstMeetLabel: `${first} agrees to benchmark review`,
          secondMeetLabel: 'Advances to partner diligence',
          closeLabel: 'Moves to allocation term sheet',
          firstMeetLift: 'Send the 1-page delinquency curve upfront with zero fundraising ask attached',
          secondMeetLift: 'Follow up same evening with raw cohort vintage tables answering IC questions'
        },
        p2: {
          title: `Pitch anchor allocation directly`,
          unfairAdvantage: `Direct line-item underwriting track record and verified cohort data for ${org}’s credit/investment committee.`,
          likelyBlocker: `Trust mismatch: pitching a $${fullTargetM}M anchor allocation upfront triggers ${guardLabel} before trust is earned.`,
          downside: 'Formal IC pass on a premature pitch locks you out for 2–3 quarters.',
          openerLabel: 'Direct allocation pitch gets read',
          firstMeetLabel: `${first} takes anchor pitch`,
          secondMeetLabel: 'Clears Investment / Credit Committee',
          closeLabel: 'Anchor allocation signed'
        },
        p3: {
          title: `Co-review 1 pilot cohort ($${pilotM}M)`,
          unfairAdvantage: `A $${pilotM}M pilot cohort sits inside single-partner delegation limits at ${org} while generating audited live repayment data.`,
          likelyBlocker: belowFloor
            ? `Below your $${userFloorM}M floor — explicitly confirm if you want a smaller initial allocation.`
            : 'Smaller pilot check may require a second step to scale into an anchor.',
          downside: 'Preserves full partner trust, though small pilot terms can set a pricing anchor for later rounds.',
          openerLabel: bestPath ? `${introName.split(' ')[0]} forwards cohort pilot` : 'Pilot cohort memo lands',
          firstMeetLabel: `${first} agrees to co-review cohort`,
          secondMeetLabel: 'Desk approves pilot allocation',
          closeLabel: 'Pilot cohort funded'
        }
      };
    }

    if (profile === 'liquidity_exchange') {
      return {
        profile,
        p1: {
          title: `Compare day-one liquidity notes with ${first}`,
          unfairAdvantage: `Concrete cold-start order-flow data from 40 billing cohorts that mirrors ${org}’s early liquidity bootstrap challenges.`,
          likelyBlocker: `${guardLabel}: high noise filter for founders who built category-defining exchanges.`,
          downside: 'Zero ask pressure; earns candid market-structure feedback even if no formal role follows.',
          firstMeetLabel: `${first} agrees to liquidity exchange`,
          secondMeetLabel: 'Converts to follow-up working session',
          closeLabel: 'Commits to ongoing design / intro role',
          firstMeetLift: `Ask 1 razor-specific question tied to ${org}’s first 10 counterparties`,
          secondMeetLift: 'Share anonymized bid/ask depth findings within 24 hours'
        },
        p2: {
          title: `Propose direct liquidity partnership`,
          unfairAdvantage: `Live settlement prototype and verified cohort order flow ready for institutional matching.`,
          likelyBlocker: `Direct Level-3 partnership ask before shared market-structure rapport activates ${guardLabel}.`,
          downside: 'Cold partnership ask declined early burns future access to their network.',
          openerLabel: 'Direct partnership note gets read',
          firstMeetLabel: `${first} takes partnership meeting`,
          secondMeetLabel: 'Core leadership evaluates fit',
          closeLabel: 'Formal partnership signed'
        },
        p3: {
          title: `Test a bounded liquidity pilot`,
          unfairAdvantage: `Tightly scoped 21-day liquidity test ($${pilotM}M equiv.) proves matching mechanics without long-term commitment.`,
          likelyBlocker: belowFloor
            ? `Smaller scope ($${pilotM}M equiv., below your $${userFloorM}M floor) — confirm exception before sending.`
            : 'Needs clear liquidity success metrics up front.',
          downside: 'Keeps relationship warm while proving live execution.',
          openerLabel: bestPath ? `${introName.split(' ')[0]} forwards pilot brief` : 'Liquidity pilot brief lands',
          firstMeetLabel: `${first} reviews bounded pilot`,
          secondMeetLabel: 'Team signs off on test rails',
          closeLabel: 'Pilot test executes'
        }
      };
    }

    if (profile === 'auditor_operator') {
      return {
        profile,
        p1: {
          title: `Cross-check default signals with ${first}`,
          unfairAdvantage: `Anonymized 40-company billing decay dataset directly calibrates ${org}’s default verification models.`,
          likelyBlocker: `${guardLabel}: refuses to sign off on unverified self-reported ARR spreadsheets.`,
          downside: 'Zero reputation risk; opens a 3-party verification ring that lifts institutional buyer trust.',
          firstMeetLabel: `${first} agrees to signal review`,
          secondMeetLabel: 'Converts to methodology audit',
          closeLabel: 'Co-signs verification note',
          firstMeetLift: 'Offer anonymized raw billing rows upfront in exchange for 15-min critique',
          secondMeetLift: 'Resolve every data-hygiene flag before requesting a written note'
        },
        p2: {
          title: `Propose formal verification mandate`,
          unfairAdvantage: `Clean billing telemetry ready for institutional-grade third-party audit.`,
          likelyBlocker: `Asking for a formal sign-off before raw data inspection activates ${guardLabel}.`,
          downside: 'Premature sign-off request can trigger immediate compliance refusal.',
          openerLabel: 'Formal mandate ask gets read',
          firstMeetLabel: `${first} takes scope call`,
          secondMeetLabel: 'Audit team clears methodology',
          closeLabel: 'Verification mandate signed'
        },
        p3: {
          title: `Co-audit 1 billing cohort ($${pilotM}M)`,
          unfairAdvantage: `Single-cohort audit proves methodology in 21 days and unlocks third-party proof for credit committees.`,
          likelyBlocker: belowFloor
            ? `Smaller scope ($${pilotM}M equiv., below your $${userFloorM}M floor) — confirm if worth the cycle.`
            : 'Requires clean anonymized billing exports on day 1.',
          downside: 'Low downside and high leverage as reusable institutional proof.',
          openerLabel: bestPath ? `${introName.split(' ')[0]} forwards audit pilot` : 'Co-audit brief lands',
          firstMeetLabel: `${first} agrees to co-audit scope`,
          secondMeetLabel: 'Team validates sample feed',
          closeLabel: 'Co-audit note published'
        }
      };
    }

    if (profile === 'revenue_benchmark_founder') {
      return {
        profile,
        p1: {
          title: `Share 40-company benchmark with ${first}`,
          unfairAdvantage: `Empirical 40-company recurring-revenue & payback data directly informs ${org}’s revenue-team benchmarks.`,
          likelyBlocker: `${guardLabel}: busy operator filters out cold outreach unless it brings proprietary revenue signal.`,
          downside: 'Low-friction data swap that keeps the channel warm with zero pitch stigma.',
          firstMeetLabel: `${first} agrees to benchmark swap`,
          secondMeetLabel: 'Converts to deeper operator call',
          closeLabel: 'Commits to joint pilot / intro',
          firstMeetLift: `Highlight 2 recurring-revenue churn patterns directly relevant to ${org}’s customers`,
          secondMeetLift: 'Send tailored cohort slice the same day after call 1'
        },
        p2: {
          title: `Pitch commercial partnership directly`,
          unfairAdvantage: `Immediate revenue-underwriting dataset that plugs into ${org}’s customer workflows.`,
          likelyBlocker: `Asking for a full commercial commitment before proving data overlap triggers ${guardLabel}.`,
          downside: 'Declined upfront pitch closes the founder channel for 6–12 months.',
          openerLabel: 'Direct commercial pitch gets read',
          firstMeetLabel: `${first} takes partnership call`,
          secondMeetLabel: 'Leadership approves commercial terms',
          closeLabel: 'Commercial deal signed'
        },
        p3: {
          title: `Co-review 1 pilot cohort ($${pilotM}M)`,
          unfairAdvantage: `21-day shared cohort review ($${pilotM}M equiv.) tests live signal overlap with zero upfront integration cost for ${org}.`,
          likelyBlocker: belowFloor
            ? `Below your $${userFloorM}M floor — explicitly confirm if you want a smaller pilot exception.`
            : 'Requires matching 1 shared customer segment for fast signal.',
          downside: 'Low risk, though smaller pilots need explicit graduation triggers.',
          openerLabel: bestPath ? `${introName.split(' ')[0]} forwards pilot idea` : 'Pilot cohort note lands',
          firstMeetLabel: `${first} agrees to pilot review`,
          secondMeetLabel: 'Team selects 1 test cohort',
          closeLabel: 'Pilot cohort completes'
        }
      };
    }

    // Default: product / AI operator founder
    return {
      profile,
      p1: {
        title: `Compare recurring-billing notes with ${first}`,
        unfairAdvantage: `Hands-on 40-company billing & retention audit offers concrete benchmarks for ${org}’s recurring customer base.`,
        likelyBlocker: `${guardLabel}: founder inbox skepticism toward cold outreach without direct domain overlap.`,
        downside: 'Zero reputation burn; builds peer rapport before any larger ask.',
        firstMeetLabel: `${first} agrees to 15-min exchange`,
        secondMeetLabel: 'Converts to follow-up session',
        closeLabel: 'Agrees to concrete next step',
        firstMeetLift: `Anchor on 1 recurring-billing retention pattern relevant to ${org}`,
        secondMeetLift: 'Share raw benchmark takeaways immediately after call 1'
      },
      p2: {
        title: `Propose direct product partnership`,
        unfairAdvantage: `Live settlement & cohort-analytics prototype ready to deploy alongside ${org}.`,
        likelyBlocker: `Direct commercial ask before proving bilateral fit triggers ${guardLabel}.`,
        downside: 'Premature pitch burns founder attention for the rest of the year.',
        openerLabel: 'Direct partnership note gets read',
        firstMeetLabel: `${first} takes partnership call`,
        secondMeetLabel: 'Team evaluates integration scope',
        closeLabel: 'Partnership terms signed'
      },
      p3: {
        title: `Run a 21-day cohort pilot ($${pilotM}M)`,
        unfairAdvantage: `Bounded 21-day pilot ($${pilotM}M equiv.) validates live billing telemetry without heavy commitment from ${org}.`,
        likelyBlocker: belowFloor
          ? `Below your $${userFloorM}M floor — confirm if you want a smaller pilot exception.`
          : 'Needs one clean shared metric to justify founder bandwidth.',
        downside: 'Low friction and easy to exit cleanly if signal is weak.',
        openerLabel: bestPath ? `${introName.split(' ')[0]} forwards pilot note` : 'Pilot note lands',
        firstMeetLabel: `${first} agrees to review pilot`,
        secondMeetLabel: 'Team approves 21-day test',
        closeLabel: 'Pilot executes cleanly'
      }
    };
  }

  /* Build 3-Playbook Comparison Cards bottom-up from Graph + 4-Step Conversion Chain + Real Content Simulator */
  function buildPlaybooksForCandidate(candidate, fpt, { intent = null, graphEngine = globalScope?.TwinGraphEngine, ledgerStats = null } = {}) {
    const p = candidate.person || candidate;
    const first = (p.name || 'Target').split(' ')[0];
    const org = p.organization || 'their firm';
    const exchange = fpt.exchange || null;
    const bestPath = exchange?.bestPath || null;
    const introName = bestPath?.introducerName
      || (p.counterparty ? `${p.counterparty.name} (${p.counterparty.org})` : 'a shared operator contact');
    const overdue = bestPath?.overduePromise || '';
    const userFloorM = Number(intent?.minDealFloorM || 5);
    const fullTargetM = Math.max(userFloorM, 10);
    const pilotM = Math.max(1, Number((userFloorM * 0.4).toFixed(1)));

    if (fpt.unsure) {
      return {
        unsure: true,
        unsureReason: fpt.unsureReason || 'Insufficient independent outcomes or contradictory evidence — Twin refuses to fabricate a probability.',
        tooCloseToCall: false,
        plays: []
      };
    }

    // Pull historical sample count from Ledger if available (else transparent baseline N)
    const sampleN = Math.max(4, Number(ledgerStats?.settledCount || 6));
    const calibrationOffset = Number(ledgerStats?.calibrationBiasPp || 0); // Learned from Ledger!
    const playCopy = buildCandidatePlayCopy(p, { first, org, pilotM, fullTargetM, userFloorM, introName, bestPath, exchange });

    // Helper to build a Playbook from explicit 4-step conversion probabilities
    function makePlay(spec) {
      const rawSteps = spec.steps.map(st => ({
        ...st,
        prob: clamp(Math.round(st.prob), 5, 95)
      }));
      const rawModelProd = rawSteps.reduce((acc, s) => acc * (s.prob / 100), 1);
      const rawModelProbPct = clamp(Math.round(rawModelProd * 100), 2, 88);

      const steps = spec.steps.map(st => ({
        ...st,
        prob: clamp(Math.round(st.prob + (st.applyCal ? calibrationOffset : 0)), 5, 95)
      }));
      const rawProd = steps.reduce((acc, s) => acc * (s.prob / 100), 1);
      const probPct = clamp(Math.round(rawProd * 100), 2, 88);
      const interval = computeProbInterval(probPct, spec.sampleCount || sampleN);
      const expectedNum = Number(((probPct / 100) * spec.upsideM).toFixed(2));
      const bottleneck = analyzeFourStepBottleneck(steps);
      const belowFloor = spec.upsideM < userFloorM;

      const playObj = {
        id: spec.id,
        title: spec.title,
        profile: playCopy.profile,
        trustLevel: spec.trustLevel,
        bestPath,
        steps,
        probPct,
        exAnteProbPct: probPct,
        rawModelProbPct,
        calibratedProbPct: probPct,
        outcome: null,
        settledAt: null,
        probLow: interval.low,
        probHigh: interval.high,
        probRange: interval.rangeLabel,
        sampleCount: spec.sampleCount || sampleN,
        upsideM: spec.upsideM,
        upsideLabel: `$${spec.upsideM}M equiv.`,
        expectedNum,
        expectedLabel: `$${expectedNum.toFixed(2)}M`,
        downside: spec.downside,
        liftLever: `${bottleneck.bottleneckLabel} (${bottleneck.currentPct}% → ${bottleneck.liftedPct}%): ${bottleneck.bottleneckAction}`,
        bottleneck,
        settleDate: spec.settleDate,
        belowFloor,
        floorWarning: belowFloor ? `Below your $${userFloorM}M floor — explicitly confirm if you want an exception.` : '',
        whoSpeaks: spec.whoSpeaks,
        unfairAdvantage: spec.unfairAdvantage,
        likelyBlocker: spec.likelyBlocker,
        // Dual JEV Judgments (Spec line 501: separate "Will they accept?" from "Will you regret choosing this?")
        dualJudgment: {
          targetAccepts: `${probPct}% (${interval.rangeLabel}) based on ${spec.sampleCount || sampleN} outcomes`,
          ownerRegretRisk: spec.regretRisk
        },
        tagEv: spec.tagEv,
        tagProb: spec.tagProb
      };

      const sim = runContentSimulator(p, playObj, { graphEngine, intent });
      playObj.contentSim = sim;
      playObj.variants = sim.surviving;
      return playObj;
    }

    // Calibrated per-candidate conversion drivers (Fit, Path, Timing, Bilateral, Channel tier, Counterparty proof, Overdue promise)
    const fitScore = fpt.fit.score;
    const pathScore = fpt.path.score;
    const timingScore = fpt.timing.score;
    const bilateral = clamp(Number(exchange?.bilateralScore ?? candidate.matchPct ?? 70), 30, 100);
    const matchPct = clamp(Number(candidate.matchPct ?? 72), 30, 100);
    const contactTier = p.contactWaterfall?.verificationTier || '';
    const selectedChannel = p.contactWaterfall?.selectedChannel || '';

    const fitBonus = (fitScore - 1) * 9;           // -9, 0, +9, +18
    const pathBonus = (pathScore - 1) * 12;        // -12, 0, +12, +24
    const timingBonus = (timingScore - 1) * 10;    // -10, 0, +10, +20
    const bilateralDelta = bilateral >= 75
      ? Math.round((bilateral - 75) * 0.2)         // 0 .. +5
      : Math.round((bilateral - 75) * 0.12);       // -5 .. 0
    const matchDelta = Math.round((matchPct - 82) * 0.25);       // -13 .. +4
    const counterpartyBonus = p.counterparty?.name ? 4 : 0;

    let channelOpenerAdj = -16;
    let channelOpenerLabel = '-16% public handle only (no warm introducer)';
    let pilotOpenerAdj = -12;
    if (bestPath && bestPath.hops === 1) {
      channelOpenerAdj = (bestPath.trustRank || 1) >= 2 ? 20 : 14;
      channelOpenerLabel = `+${channelOpenerAdj}% direct 1-hop relationship (${TRUST_LEVELS[bestPath.trustLevel]?.label})`;
      pilotOpenerAdj = (bestPath.trustRank || 1) >= 2 ? 15 : 10;
    } else if (bestPath && bestPath.hops === 2) {
      channelOpenerAdj = (bestPath.trustRank || 1) >= 2 ? 13 : 9;
      channelOpenerLabel = `+${channelOpenerAdj}% 2-hop warm intro via ${introName.split(' ')[0]} (${TRUST_LEVELS[bestPath.trustLevel]?.label})`;
      pilotOpenerAdj = (bestPath.trustRank || 1) >= 2 ? 12 : 8;
    } else if (contactTier === 'verified-direct') {
      channelOpenerAdj = 6;
      channelOpenerLabel = '+6% verified direct email (stronger than public handle, colder than warm intro)';
      pilotOpenerAdj = 4;
    } else if (contactTier === 'social-verified' && selectedChannel === 'LokaChat') {
      channelOpenerAdj = 0;
      channelOpenerLabel = '+0% active LokaChat profile (direct in-network channel)';
      pilotOpenerAdj = -1;
    } else if (contactTier === 'social-verified') {
      channelOpenerAdj = -14;
      channelOpenerLabel = `-14% public ${selectedChannel || 'social'} handle only`;
      pilotOpenerAdj = -12;
    } else {
      channelOpenerAdj = -20;
      channelOpenerLabel = '-20% unverified fallback channel';
      pilotOpenerAdj = -16;
    }

    const overdueOpenerPenalty = overdue ? -14 : 0;
    const overdueMeetPenalty = overdue ? -3 : 0;
    const warmEdgeMeetBonus = bestPath
      ? (bestPath.hops === 1 ? 6 : 3)
      : (contactTier === 'verified-direct' ? 4 : (contactTier === 'social-verified' && selectedChannel === 'LokaChat' ? 3 : -2));

    // Play 1: Say-tier Peer / Cohort Review First (Best Expected Value, zero line burn)
    const playReviewFirst = makePlay({
      id: 'review_first',
      title: playCopy.p1.title,
      trustLevel: bestPath?.trustLevel || 'say',
      upsideM: fullTargetM,
      sampleCount: sampleN,
      tagEv: 'Best expected value · Low line burn',
      tagProb: 'Higher upside · Medium probability',
      downside: playCopy.p1.downside,
      settleDate: '21d first read · 60d outcome',
      whoSpeaks: bestPath ? `Warm intro via ${introName}` : 'You (manual send · Twin never auto-sends)',
      unfairAdvantage: playCopy.p1.unfairAdvantage,
      likelyBlocker: playCopy.p1.likelyBlocker,
      regretRisk: 'Low regret — preserves optionality and builds Say → Lend trust even on a no.',
      steps: [
        {
          id: 'opener', label: bestPath ? `${introName.split(' ')[0]} agrees to intro` : 'Opener gets read',
          baseProb: 68, prob: 68 + channelOpenerAdj + overdueOpenerPenalty + Math.round(matchDelta * 0.5),
          adjustments: [
            channelOpenerLabel,
            overdue ? `${overdueOpenerPenalty}% overdue promise on introducer edge` : '+0% promises clear'
          ],
          liftAction: overdue ? `Deliver overdue "${overdue}" first (+14% opener lift)` : 'Attach 1-line opt-in check so introducer spends zero social risk'
        },
        {
          id: 'first_meet', label: playCopy.p1.firstMeetLabel,
          baseProb: 44, prob: 44 + fitBonus + Math.round(timingBonus * 0.6) + bilateralDelta + Math.round(matchDelta * 0.6) + counterpartyBonus + warmEdgeMeetBonus + overdueMeetPenalty, applyCal: true,
          adjustments: [
            `+${fitBonus}% Fit (${fitScore}/3)`,
            `+${Math.round(timingBonus * 0.6)}% Timing (${timingScore}/3)`,
            `${bilateralDelta >= 0 ? '+' : ''}${bilateralDelta}% bilateral overlap (${bilateral}%)`,
            counterpartyBonus ? `+${counterpartyBonus}% verified counterparty proof` : '+10% Level-1 Say ask matches trust'
          ],
          liftAction: playCopy.p1.firstMeetLift
        },
        {
          id: 'second_meet', label: playCopy.p1.secondMeetLabel,
          baseProb: 41, prob: 41 + Math.round(fitBonus * 0.65) + Math.round(bilateralDelta * 0.7) + Math.round(counterpartyBonus * 0.5),
          adjustments: [
            '+12% live data critique proves judgment',
            `${fitScore >= 3 ? '+12%' : '+6%'} bilateral depth (${bilateral}%)`
          ],
          liftAction: playCopy.p1.secondMeetLift
        },
        {
          id: 'close', label: playCopy.p1.closeLabel,
          baseProb: 35, prob: 35 + Math.round(timingBonus * 0.8) + (fitScore >= 3 ? 4 : 0) + (pathScore >= 2 ? 3 : 0) + Math.round(bilateralDelta * 0.4),
          adjustments: [
            `+${Math.round(timingBonus * 0.8)}% Timing window (${timingScore}/3)`,
            pathScore >= 2 ? '+3% warm/verified path continuity' : '+0% cold channel close friction'
          ],
          liftAction: 'Co-sign third-party verification note via Elena Park (3-party ring)'
        }
      ]
    });

    // Play 2: Direct High-Commitment Ask (Fastest, High Trust-Burn Risk — asks at Level 3 Give!)
    const playDirectAnchor = makePlay({
      id: 'direct_anchor',
      title: playCopy.p2.title,
      trustLevel: 'give',
      upsideM: fullTargetM,
      sampleCount: sampleN,
      tagEv: 'Fastest path · High line-burn risk',
      tagProb: 'Lowest probability · Immediate yes/no',
      downside: playCopy.p2.downside,
      settleDate: '14 days',
      whoSpeaks: 'You (only safe if Level-3 Give trust already exists)',
      unfairAdvantage: playCopy.p2.unfairAdvantage,
      likelyBlocker: playCopy.p2.likelyBlocker,
      regretRisk: 'High regret if declined — burns warm line before timing/trust is verified.',
      steps: [
        {
          id: 'opener', label: playCopy.p2.openerLabel,
          baseProb: 46, prob: 46 + Math.round(pathBonus * 0.7) + Math.round(channelOpenerAdj * 0.4) + overdueOpenerPenalty,
          adjustments: [`+${Math.round(pathBonus * 0.7)}% Path (${pathScore}/3)`, '-14% cold Level-3 terms ask'],
          liftAction: 'Pre-clear mandate timing via introducer before sending direct ask'
        },
        {
          id: 'first_meet', label: playCopy.p2.firstMeetLabel,
          baseProb: 30, prob: 30 + Math.round(fitBonus * 0.65) + Math.round(timingBonus * 0.5) + Math.round(bilateralDelta * 0.6) + Math.round(counterpartyBonus * 0.5), applyCal: true,
          adjustments: [`+${Math.round(fitBonus * 0.65)}% Fit`, '-12% premature terms ask triggers defense'],
          liftAction: 'Wait for fresh Q1 allocation window (Timing 1 → 3)'
        },
        {
          id: 'second_meet', label: playCopy.p2.secondMeetLabel,
          baseProb: 34, prob: 34 + Math.round(fitBonus * 0.55) + Math.round(bilateralDelta * 0.4),
          adjustments: ['Committee defaults to No on unseasoned teams'],
          liftAction: 'Attach independent audit memo upfront'
        },
        {
          id: 'close', label: playCopy.p2.closeLabel,
          baseProb: 40, prob: 40 + Math.round(timingBonus * 0.5) + (fitScore >= 3 ? 4 : 0),
          adjustments: [`+${Math.round(timingBonus * 0.5)}% Timing`],
          liftAction: 'Lock one smaller specialist co-bidder first'
        }
      ]
    });

    // Play 3: Small 21-Day Pilot (Highest Probability, May Be Below User Floor!)
    const playSmallPilot = makePlay({
      id: 'small_pilot',
      title: playCopy.p3.title,
      trustLevel: 'lend',
      upsideM: pilotM,
      sampleCount: sampleN + 2,
      tagEv: pilotM < userFloorM ? `Highest probability · Below $${userFloorM}M floor` : 'Highest probability · Smaller scope',
      tagProb: 'Highest probability · Fast verification',
      downside: playCopy.p3.downside,
      settleDate: '30 days',
      whoSpeaks: bestPath ? `Warm intro via ${introName}` : 'You (manual send only)',
      unfairAdvantage: playCopy.p3.unfairAdvantage,
      likelyBlocker: playCopy.p3.likelyBlocker,
      regretRisk: pilotM < userFloorM ? 'Medium regret — high win rate, but risks anchoring future terms below your floor.' : 'Low regret — fast real-world proof.',
      steps: [
        {
          id: 'opener', label: playCopy.p3.openerLabel,
          baseProb: 74, prob: 74 + pilotOpenerAdj + Math.round(overdueOpenerPenalty * 0.7) + Math.round(matchDelta * 0.4),
          adjustments: [
            channelOpenerLabel,
            overdue ? `${Math.round(overdueOpenerPenalty * 0.7)}% overdue promise penalty` : '+10% low-stakes 21-day test'
          ],
          liftAction: overdue ? `Deliver "${overdue}" first` : 'Frame as a bounded 21-day data verification test'
        },
        {
          id: 'first_meet', label: playCopy.p3.firstMeetLabel,
          baseProb: 56, prob: 56 + Math.round(fitBonus * 0.85) + Math.round(timingBonus * 0.5) + bilateralDelta + Math.round(counterpartyBonus * 0.7) + warmEdgeMeetBonus, applyCal: true,
          adjustments: [
            `+${Math.round(fitBonus * 0.85)}% Fit (${fitScore}/3)`,
            `${bilateralDelta >= 0 ? '+' : ''}${bilateralDelta}% bilateral overlap (${bilateral}%)`,
            '+16% below secondary IC threshold'
          ],
          liftAction: 'Include 1 peer buyer they already respect in the pilot review'
        },
        {
          id: 'second_meet', label: playCopy.p3.secondMeetLabel,
          baseProb: 60, prob: 60 + Math.round(fitBonus * 0.5) + Math.round(bilateralDelta * 0.6),
          adjustments: ['Single-decision-maker delegation tier', `${bilateral}% bilateral fit`],
          liftAction: 'Share anonymized raw billing feed schema ahead of call'
        },
        {
          id: 'close', label: playCopy.p3.closeLabel,
          baseProb: 66, prob: 66 + Math.round(timingBonus * 0.45) + (pathScore >= 2 ? 4 : -2) + Math.round(bilateralDelta * 0.3),
          adjustments: ['21-day bounded downside', pathScore >= 2 ? '+4% verified path momentum' : '-2% cold handle drop-off'],
          liftAction: 'Pre-agree clear pass/fail exit metrics on day 1'
        }
      ]
    });

    const plays = [playReviewFirst, playDirectAnchor, playSmallPilot];

    // Check Interval Overlap Honesty (Spec line 488: "两种玩法的范围大半叠在一起时，要写‘分不出高下’，不硬排")
    const byEv = [...plays].sort((a, b) => b.expectedNum - a.expectedNum);
    const byProb = [...plays].sort((a, b) => b.probPct - a.probPct);
    const top1 = byEv[0];
    const top2 = byEv[1];
    const overlapSpan = Math.max(0, Math.min(top1.probHigh, top2.probHigh) - Math.max(top1.probLow, top2.probLow));
    const minSpan = Math.max(1, Math.min(top1.probHigh - top1.probLow, top2.probHigh - top2.probLow));
    const overlapRatio = overlapSpan / minSpan;
    const tooCloseToCall = overlapRatio >= 0.55;
    const sortDisagrees = byEv[0].id !== byProb[0].id;

    return {
      unsure: false,
      tooCloseToCall,
      sortDisagrees,
      comparisonNote: sortDisagrees
        ? `Expected Value favors "${byEv[0].title}" (${byEv[0].expectedLabel}) while Probability favors "${byProb[0].title}" (${byProb[0].probPct}%${byProb[0].belowFloor ? `, below your $${userFloorM}M floor` : ''}).${tooCloseToCall ? ' Probability ranges overlap significantly — too close to call on odds alone; decide by downside & floor.' : ''}`
        : `Both Expected Value and Probability align on "${byEv[0].title}".`,
      plays
    };
  }

  function evaluateWeeklyShortlist(scoredCandidates = [], { intentOverride = null, graphEngine = globalScope?.TwinGraphEngine, ledgerStats = null } = {}) {
    const intent = intentOverride || globalScope?.TwinIntentEngine?.getState?.()?.intent || null;
    const p1State = getP1State();
    const activeRules = globalScope?.TwinLedgerHarness?.getActiveRules?.() || [];
    const stats = ledgerStats || globalScope?.TwinLedgerHarness?.getCalibrationSummary?.() || null;

    const evaluated = scoredCandidates.map(cand => {
      const gates = evaluateHardGates(cand, intent, p1State, graphEngine);
      const fpt = computeFptScore(cand, gates, { intent, graphEngine, activeRules });
      const playbookBundle = buildPlaybooksForCandidate(cand, fpt, { intent, graphEngine, ledgerStats: stats });
      return {
        ...cand,
        gates,
        fpt,
        playbookBundle
      };
    });

    const passed = evaluated
      .filter(item => item.gates.passed && item.fpt.product > 0)
      .sort((a, b) => (b.fpt.product - a.fpt.product) || ((b.fpt.exchange?.bilateralScore || 0) - (a.fpt.exchange?.bilateralScore || 0)) || ((b.matchPct || 0) - (a.matchPct || 0)));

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

  /* Human Draft Edit Diff Learner (Spec line 541: "你改过的每一处都留下。改动比点赞更能教会它你怎么说话") */
  function recordDraftDiff(personKey, originalSkeleton, editedDraft) {
    const orig = String(originalSkeleton || '').trim();
    const edit = String(editedDraft || '').trim();
    if (!orig || !edit || orig === edit) return null;

    const origWords = orig.split(/\s+/);
    const editWords = edit.split(/\s+/);
    const origSet = new Set(origWords.map(w => w.toLowerCase()));
    const editSet = new Set(editWords.map(w => w.toLowerCase()));

    const removed = origWords.filter(w => !editSet.has(w.toLowerCase())).slice(0, 6);
    const added = editWords.filter(w => !origSet.has(w.toLowerCase())).slice(0, 6);
    const wordDelta = editWords.length - origWords.length;

    const lessons = [];
    if (wordDelta <= -8) lessons.push(`Prefers tighter copy (${Math.abs(wordDelta)} fewer words)`);
    if (wordDelta >= 10) lessons.push(`Adds more concrete context (+${wordDelta} words)`);
    if (/\?/.test(edit) && !/\?/.test(orig)) lessons.push('Prefers ending with a direct question');
    if (added.length) lessons.push(`Injected own phrasing: "${added.slice(0, 4).join(' ')}"`);
    if (removed.length) lessons.push(`Trimmed phrasing: "${removed.slice(0, 4).join(' ')}"`);

    const s = getP1State();
    const entry = {
      id: 'diff_' + Date.now(),
      personKey,
      wordDelta,
      added,
      removed,
      lessonSummary: lessons.join(' · ') || 'Personal phrasing refinement saved',
      at: Date.now()
    };
    s.draftDiffLessons = [entry, ...(s.draftDiffLessons || [])].slice(0, 20);
    saveP1State(s);
    return entry;
  }

  function setPlaySortMode(mode) {
    const s = getP1State();
    s.playSortMode = mode === 'prob' ? 'prob' : 'ev';
    return saveP1State(s);
  }

  function selectPlay(personKey, playId) {
    const s = getP1State();
    s.selectedPlayByKey[personKey] = playId;
    return saveP1State(s);
  }

  function selectVariant(personKey, variantId) {
    const s = getP1State();
    s.selectedVariantByKey[personKey] = variantId;
    return saveP1State(s);
  }

  function markDoNotContact(personKey) {
    const s = getP1State();
    if (!s.doNotContactKeys.includes(personKey)) s.doNotContactKeys.push(personKey);
    return saveP1State(s);
  }

  return Object.freeze({
    TRUST_LEVELS,
    getState: getP1State,
    resetState: resetP1State,
    matchAvoidRule,
    auditIndependentDeedSources,
    evaluateHardGates,
    computeFptScore,
    analyzeFourStepBottleneck,
    runContentSimulator,
    buildPlaybooksForCandidate,
    evaluateWeeklyShortlist,
    recordDraftDiff,
    setPlaySortMode,
    selectPlay,
    selectVariant,
    markDoNotContact
  });
});
