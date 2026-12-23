/* Clean 5-dimension cross-verified scoring engine aligned with Twin judgment lenses. */
(() => {
  const DIMENSIONS = [
    { key: 'businessFit', label: 'Business fit', shortLabel: 'Business fit', defaultWeight: 0.30, description: 'How closely their product, market, or asset model matches the problem you are solving.' },
    { key: 'contribution', label: 'Personal contribution', shortLabel: 'Contribution', defaultWeight: 0.20, description: 'Evidence that they personally owned or executed the work rather than just working at the firm.' },
    { key: 'outcomes', label: 'Proven outcomes', shortLabel: 'Outcomes', defaultWeight: 0.20, description: 'Concrete operating history, named deals, shipped products, or measurable results on record.' },
    { key: 'crossVerify', label: 'Cross-verification', shortLabel: 'Cross-verified', defaultWeight: 0.15, description: 'Agreement across independent public sources — interviews, press, official pages, and counterparties.' },
    { key: 'contactability', label: 'Contactability', shortLabel: 'Direct contact', defaultWeight: 0.15, description: 'Verified direct contact path from the cascading email & channel waterfall.' }
  ];

  // Directly tied to 1:1 Twin's natural judgment lenses
  const LENS_WEIGHTS = {
    evidence: { businessFit: 0.24, contribution: 0.20, outcomes: 0.26, crossVerify: 0.20, contactability: 0.10 },
    demand: { businessFit: 0.28, contribution: 0.14, outcomes: 0.16, crossVerify: 0.12, contactability: 0.30 },
    owner: { businessFit: 0.26, contribution: 0.32, outcomes: 0.20, crossVerify: 0.12, contactability: 0.10 },
    balanced: { businessFit: 0.30, contribution: 0.20, outcomes: 0.20, crossVerify: 0.15, contactability: 0.15 }
  };

  const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));

  function normalizeWeights(raw) {
    const merged = {};
    let sum = 0;
    for (const dim of DIMENSIONS) {
      const val = Number(raw?.[dim.key]);
      const safe = Number.isFinite(val) && val > 0 ? val : dim.defaultWeight;
      merged[dim.key] = safe;
      sum += safe;
    }
    if (!sum) sum = 1;
    const out = {};
    for (const dim of DIMENSIONS) {
      out[dim.key] = Number((merged[dim.key] / sum).toFixed(4));
    }
    return out;
  }

  function weightsForFocus(baseWeights, focusDimKey) {
    if (!focusDimKey || !DIMENSIONS.some(d => d.key === focusDimKey)) {
      return normalizeWeights(baseWeights);
    }
    const next = { ...normalizeWeights(baseWeights) };
    const focusShare = focusDimKey === 'contactability' ? 0.56 : 0.46;
    next[focusDimKey] = focusShare;
    const rest = DIMENSIONS.filter(d => d.key !== focusDimKey);
    const restSum = rest.reduce((acc, d) => acc + next[d.key], 0) || 1;
    for (const d of rest) {
      next[d.key] = (next[d.key] / restSum) * (1 - focusShare);
    }
    return normalizeWeights(next);
  }

  function scoreBusinessFit(match, intent, preferences = {}) {
    const { person, directHits = [], expandedHits = 0, roleAligned, anchorSim = 0, isRelatedFallback } = match;
    const tokenCount = Math.max(1, (intent.tokens || []).length);
    const directRatio = Math.min(1, directHits.length / Math.min(tokenCount, 4));
    const semanticRatio = Math.min(1, expandedHits / 6);
    const orgMatch = intent.targetOrg && person.organization.toLowerCase().includes(intent.targetOrg.toLowerCase());

    let base = 38 + directRatio * 38 + semanticRatio * 14 + (roleAligned ? 8 : 0) + (orgMatch ? 12 : 0);
    if (anchorSim > 0) base = Math.max(base, 46 + anchorSim * 0.5);
    if (isRelatedFallback) base = Math.min(base, 54);

    const tags = [...new Set([...(person.tags || []), person.roleCategory, person.organization].filter(Boolean))];
    let prefDelta = 0;
    for (const tag of tags) {
      const rec = preferences?.[tag];
      if (!rec) continue;
      const total = (rec.good || 0) + (rec.bad || 0);
      if (total >= 1) {
        prefDelta += ((rec.good || 0) - (rec.bad || 0)) / total * 10 * Math.min(1, total / 2);
      }
    }
    prefDelta = Math.max(-12, Math.min(12, Math.round(prefDelta)));
    const score = clamp(base + prefDelta);

    const summary = orgMatch
      ? `Direct organization match (${person.organization})`
      : directHits.length
        ? `Matched ${directHits.slice(0, 4).join(', ')} in public record`
        : anchorSim > 0
          ? `${anchorSim}% domain overlap with your reference profile`
          : `Adjacent ${(person.tags || []).slice(0, 2).join(' · ') || person.roleCategory} experience`;

    const gap = directHits.length < Math.min(2, tokenCount) && !orgMatch
      ? 'Confirm exact problem overlap in your first message.'
      : '';

    return { score, prefDelta, summary, gap };
  }

  function scoreContribution(match, intent) {
    const { person, roleAligned } = match;
    const roleText = (person.role || '').toLowerCase();
    const isHandsOnOwner = /\b(?:co-founder|founder|ceo|cto|general partner|managing partner|managing director|head of|principal|partner)\b/.test(roleText);
    const actionMatch = (person.bio || '').match(/\b(?:co-founded|founded|built|led|created|launched|financed|scaled|shipped|bought)\b/gi) || [];

    let score = 46;
    if (isHandsOnOwner) score += 22;
    if (person.directContribution) score += 10;
    if (actionMatch.length) score += Math.min(14, actionMatch.length * 7);
    if (roleAligned) score += 6;
    score = clamp(score);

    const summary = isHandsOnOwner
      ? `${person.role} at ${person.organization} with first-person ownership signals`
      : `${person.role} at ${person.organization} — confirm direct ownership`;
    const gap = !actionMatch.length ? 'Public bio lists title; verify specific personal duties.' : '';
    return { score, summary, gap };
  }

  function scoreOutcomes(match) {
    const { person } = match;
    const text = [person.bio, person.companyDescription, person.evidence].filter(Boolean).join(' ');
    const metrics = text.match(/\b(?:\$[\d,.]+[kmb]?|\d{2,}[+%kmb]?|\d+,\d+|acquired|acquisition|portfolio|lovi|cursor|openai|sierra|receivables|bids|5,000|80,000|700,000)\b/gi) || [];

    let score = 42;
    if (person.hasQuantifiedOutcome) score += 18;
    score += Math.min(28, metrics.length * 9);
    if (person.dataOrigin === 'public-cross-verified') score += 8;
    score = clamp(score);

    const summary = metrics.length
      ? `Documented record references ${[...new Set(metrics)].slice(0, 3).join(', ')}`
      : (person.bio || '').slice(0, 90) || 'Public operating background on record';
    const gap = person.caveats?.[0] || (!metrics.length ? 'No quantified outcome in snippet — good first question.' : '');
    return { score, summary, gap };
  }

  function scoreCrossVerify(match) {
    const { person } = match;
    const domains = [...new Set((person.sources || []).map(s => s.domain).filter(Boolean))];
    const buckets = person.evidenceBuckets || { interviews: [], press: [], official: [] };
    const bucketDiversity = [buckets.interviews.length > 0, buckets.press.length > 0, buckets.official.length > 0].filter(Boolean).length;

    let score = domains.length >= 3 ? 82 : domains.length === 2 ? 70 : domains.length === 1 ? 52 : 30;
    if (bucketDiversity >= 2) score += 10;
    if (person.counterparty) score += 8;
    score = clamp(score);

    const parts = [];
    if (buckets.interviews.length) parts.push(`${buckets.interviews.length} interview`);
    if (buckets.press.length) parts.push(`${buckets.press.length} press`);
    if (buckets.official.length) parts.push(`${buckets.official.length} official`);
    if (person.counterparty) parts.push(`buyer counterparty (${person.counterparty.name})`);

    const summary = parts.length
      ? `Corroborated across ${domains.length} domain${domains.length === 1 ? '' : 's'} (${parts.join(' · ')})`
      : 'Single public profile record';
    const gap = domains.length < 2 ? 'Single-source record — independent second reference pending.' : '';
    return { score, summary, gap };
  }

  function scoreContactability(match) {
    const { person } = match;
    const wf = person.contactWaterfall || { verificationTier: 'fallback', selectedChannel: 'LokaChat', summaryLine: 'LokaChat Message ready' };
    const tierScores = {
      'verified-direct': 98,
      'pattern-checked': 84,
      'social-verified': 72,
      'team-route': 58,
      fallback: 40
    };
    let score = tierScores[wf.verificationTier] || 56;
    // Slight subtle boost from reply optimizer if channel leads in replies
    if (window.TwinReplyOptimizer?.getChannelBoost) {
      score += window.TwinReplyOptimizer.getChannelBoost(wf.selectedChannel);
    }
    score = clamp(score);
    const gap = wf.verificationTier !== 'verified-direct'
      ? 'Personal direct email unverified; using verified fallback route or LokaChat Message.'
      : '';
    return { score, summary: wf.summaryLine, gap };
  }

  function scoreCandidates(searchResult, { weights, focusDimension = '', preferences = {}, previousSnapshot = null } = {}) {
    const w = weightsForFocus(weights || LENS_WEIGHTS.balanced, focusDimension);
    const prevMap = new Map((previousSnapshot?.ranking || []).map(item => [item.key, item]));

    const scored = (searchResult.matches || []).map(match => {
      const businessFit = scoreBusinessFit(match, searchResult.intent, preferences);
      const contribution = scoreContribution(match, searchResult.intent);
      const outcomes = scoreOutcomes(match);
      const crossVerify = scoreCrossVerify(match);
      const contactability = scoreContactability(match);

      const map = { businessFit, contribution, outcomes, crossVerify, contactability };
      let total = 0;
      const dimensions = DIMENSIONS.map(meta => {
        const d = map[meta.key];
        const contrib = w[meta.key] * d.score;
        total += contrib;
        return {
          key: meta.key,
          label: meta.label,
          shortLabel: meta.shortLabel,
          description: meta.description,
          weight: w[meta.key],
          score: d.score,
          summary: d.summary,
          gap: d.gap
        };
      });

      const composite = clamp(total);
      const isStrongMatch = !match.isRelatedFallback && businessFit.score >= 66 && contribution.score >= 62;

      return {
        person: match.person,
        key: match.person.key,
        isStrongMatch,
        tier: isStrongMatch ? 'verified' : 'related',
        total: composite,
        dimensions,
        scoresMap: Object.fromEntries(dimensions.map(d => [d.key, d.score])),
        recommendedChannel: match.person.contactWaterfall?.selectedChannel || 'LokaChat',
        directHits: match.directHits || []
      };
    });

    // Sort by composite score (strong matches first when balanced; pure composite when focusing a specific dimension so direct-email leads can rise to top)
    scored.sort((a, b) =>
      (!focusDimension ? (a.isStrongMatch ? 0 : 1) - (b.isStrongMatch ? 0 : 1) : 0) ||
      b.total - a.total ||
      b.scoresMap.crossVerify - a.scoresMap.crossVerify ||
      a.person.name.localeCompare(b.person.name)
    );

    // Ensure clear distinction between top Verified matches and Related people when >= 8 results exist
    const maxVerified = scored.length >= 8 ? Math.min(6, Math.max(4, scored.filter(s => s.isStrongMatch).length - 3)) : scored.length;
    let verifiedAssigned = 0;
    for (const item of scored) {
      if (item.isStrongMatch && verifiedAssigned < maxVerified) {
        item.tier = 'verified';
        verifiedAssigned++;
      } else {
        item.tier = 'related';
      }
    }

    return {
      weights: w,
      focusDimension,
      candidates: scored.map((item, idx) => {
        const rank = idx + 1;
        const prev = prevMap.get(item.key);
        return {
          ...item,
          rank,
          totalDelta: prev ? item.total - prev.total : 0,
          rankDelta: prev ? prev.rank - rank : 0
        };
      })
    };
  }

  window.TwinScoringEngine = Object.freeze({
    DIMENSIONS,
    LENS_WEIGHTS,
    normalizeWeights,
    weightsForFocus,
    scoreCandidates
  });
})();
