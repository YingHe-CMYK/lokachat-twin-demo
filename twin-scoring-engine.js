/* Transparent 6-dimension continuous evidence scoring engine for Twin people discovery. */
(() => {
  const DIMENSIONS = [
    { key: 'fit', label: 'Request fit', shortLabel: 'Fit', defaultWeight: 0.28, description: 'How directly the person’s documented work, domain, and focus align with your stated problem and learned preferences.' },
    { key: 'role', label: 'Role proof', shortLabel: 'Role', defaultWeight: 0.18, description: 'Decision authority and independent corroboration of the person’s current or relevant role.' },
    { key: 'work', label: 'Work proof', shortLabel: 'Work', defaultWeight: 0.20, description: 'Specificity of hands-on contributions, named products or deals, and measurable outcomes.' },
    { key: 'sources', label: 'Source breadth', shortLabel: 'Sources', defaultWeight: 0.12, description: 'Number of distinct, independent public domains corroborating this profile.' },
    { key: 'contact', label: 'Contact route', shortLabel: 'Contact', defaultWeight: 0.12, description: 'Availability of a direct verified public route (direct email, X, LinkedIn, or firm inbox).' },
    { key: 'reply', label: 'Reply likelihood', shortLabel: 'Reply', defaultWeight: 0.10, description: 'Bayesian reply-rate estimate combining channel priors and your tracked outreach reply loop.' }
  ];

  const PRESETS = {
    balanced: {
      id: 'balanced',
      label: 'Balanced',
      weights: { fit: 0.28, role: 0.18, work: 0.20, sources: 0.12, contact: 0.12, reply: 0.10 }
    },
    evidence: {
      id: 'evidence',
      label: 'Evidence-first',
      weights: { fit: 0.24, role: 0.18, work: 0.30, sources: 0.16, contact: 0.06, reply: 0.06 }
    },
    fastReply: {
      id: 'fastReply',
      label: 'Fast reply',
      weights: { fit: 0.22, role: 0.12, work: 0.14, sources: 0.08, contact: 0.22, reply: 0.22 }
    },
    decisionMaker: {
      id: 'decisionMaker',
      label: 'Direct owner',
      weights: { fit: 0.26, role: 0.30, work: 0.20, sources: 0.10, contact: 0.08, reply: 0.06 }
    }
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

  function scoreRequestFit(match, intent, preferences = {}) {
    const { person, directHits = [], expandedHits = 0, roleAligned, anchorSim = 0, isRelatedFallback } = match;
    const tokenCount = Math.max(1, (intent.tokens || []).length);
    const directCoverage = Math.min(1, directHits.length / Math.min(tokenCount, 5));
    const semanticCoverage = Math.min(1, expandedHits / 6);
    const orgMatch = intent.targetOrg && person.organization.toLowerCase().includes(intent.targetOrg.toLowerCase());

    let base = 36 + directCoverage * 38 + semanticCoverage * 14 + (roleAligned ? 8 : 0) + (orgMatch ? 12 : 0);
    if (anchorSim > 0) base = Math.max(base, 44 + anchorSim * 0.5);
    if (isRelatedFallback) base = Math.min(base, 54);

    // Learned tag & role preference adjustment (±15)
    const tags = [...new Set([...(person.tags || []), person.roleCategory, person.organization].filter(Boolean))];
    let prefDelta = 0;
    const matchedPrefs = [];
    for (const tag of tags) {
      const rec = preferences?.[tag];
      if (!rec) continue;
      const total = (rec.good || 0) + (rec.bad || 0);
      if (total >= 1) {
        const weight = Math.min(1, total / 3);
        const shift = ((rec.good || 0) - (rec.bad || 0)) / total * 12 * weight;
        prefDelta += shift;
        if (Math.abs(shift) >= 1.5) {
          matchedPrefs.push(`${tag} (${shift > 0 ? '+' : ''}${Math.round(shift)})`);
        }
      }
    }
    prefDelta = Math.max(-15, Math.min(15, Math.round(prefDelta)));
    const score = clamp(base + prefDelta);

    const basis = [];
    if (orgMatch) basis.push(`Directly matches requested organization: ${person.organization}`);
    if (directHits.length) basis.push(`Matched keywords in public record: ${directHits.slice(0, 5).join(', ')}`);
    if (anchorSim > 0) basis.push(`High profile overlap with anchor reference (${anchorSim}% similarity)`);
    if (matchedPrefs.length) basis.push(`Adjusted ${prefDelta >= 0 ? '+' : ''}${prefDelta} pts from your Twin feedback (${matchedPrefs.slice(0, 2).join(', ')})`);
    if (!basis.length) basis.push(`Related domain focus (${(person.tags || []).slice(0, 2).join(', ') || person.roleCategory})`);

    const gaps = [];
    if (directHits.length < Math.min(2, tokenCount) && !orgMatch) {
      gaps.push('Not every term in your brief appears explicitly in the public snippet — verify scope in outreach.');
    }
    const uncertainty = gaps.length ? 11 : 6;

    return {
      score,
      prefDelta,
      confidence: gaps.length ? 0.68 : 0.86,
      uncertainty,
      basis,
      gaps,
      links: (person.sources || []).slice(0, 2)
    };
  }

  function scoreRoleProof(match, intent) {
    const { person, roleAligned } = match;
    const roleText = (person.role || '').toLowerCase();
    const isDecisionMaker = /\b(?:founder|co-founder|ceo|cto|general partner|managing partner|managing director|head of|vp|principal|partner)\b/.test(roleText);
    const hasRoleSource = (person.sources || []).some(s => s.type === 'role' || /linkedin|ycombinator|antler|av\.vc|braavo|pvx/i.test(s.url));
    const distinctDomains = new Set((person.sources || []).map(s => s.domain).filter(Boolean)).size;

    let score = 42;
    if (roleAligned) score += 20;
    if (isDecisionMaker) score += 16;
    if (hasRoleSource) score += 12;
    if (distinctDomains >= 2) score += 6;
    if (!person.role || /inbox/i.test(roleText)) score = Math.min(score, 46);
    score = clamp(score);

    const basis = [
      `Listed as ${person.role || 'Profile contact'} at ${person.organization || 'public org'}.`,
      isDecisionMaker ? 'Senior decision-maker or hands-on founding role.' : 'Specialist or team role.',
      hasRoleSource ? 'Role appears on an official directory or company page.' : 'Role inferred from single public snippet.'
    ];
    const gaps = distinctDomains < 2
      ? ['Current tenure should be double-checked before sending; public records can lag role changes.']
      : [];

    return {
      score,
      confidence: distinctDomains >= 2 ? 0.88 : 0.66,
      uncertainty: distinctDomains >= 2 ? 5 : 12,
      basis,
      gaps,
      links: (person.sources || []).filter(s => s.type === 'role').slice(0, 2)
    };
  }

  function scoreWorkProof(match) {
    const { person } = match;
    const text = [person.bio, person.evidence, person.companyDescription].filter(Boolean).join(' ');
    const actionMatch = text.match(/\b(?:built|co-founded|founded|led|launched|financed|scaled|shipped|designed|published|backed|invested|acquired|managed|created|grew)\b/gi) || [];
    const metricMatch = text.match(/\b(?:\$[\d,.]+[kmb]?|\d{2,}[+%kmb]?|\d+,\d+|acquisition|acquired|portfolio|case|series|seed|enterprise)\b/gi) || [];
    const wordLen = text.split(/\s+/).filter(Boolean).length;

    let score = 38;
    score += Math.min(24, actionMatch.length * 8);
    score += Math.min(18, metricMatch.length * 6);
    score += wordLen >= 25 ? 12 : wordLen >= 12 ? 7 : 2;
    if (person.dataOrigin === 'public-curated') score += 5;
    score = clamp(score);

    const basis = [];
    if (person.bio) basis.push(person.bio.length > 140 ? person.bio.slice(0, 137) + '…' : person.bio);
    if (actionMatch.length) basis.push(`Documented action signals: ${[...new Set(actionMatch.map(w => w.toLowerCase()))].slice(0, 4).join(', ')}`);
    if (metricMatch.length) basis.push(`Concrete scope/outcome references found (${metricMatch.slice(0, 3).join(', ')})`);

    const gaps = [];
    if (!metricMatch.length) gaps.push('No quantified outcome or named case study in this snapshot — good question for your first note.');
    if (wordLen < 12) gaps.push('Public summary is brief; individual contribution depth still needs verification.');

    return {
      score,
      confidence: metricMatch.length ? 0.85 : 0.68,
      uncertainty: metricMatch.length ? 6 : 11,
      basis,
      gaps,
      links: (person.sources || []).filter(s => s.type === 'work' || s.type === 'org').slice(0, 2)
    };
  }

  function scoreSourceBreadth(match) {
    const { person } = match;
    const domains = [...new Set((person.sources || []).map(s => s.domain).filter(Boolean))];
    const count = domains.length;
    const score = count >= 4 ? 95 : count === 3 ? 88 : count === 2 ? 76 : count === 1 ? 52 : 24;

    const basis = count
      ? [`Cross-checked across ${count} distinct public domain${count > 1 ? 's' : ''}: ${domains.slice(0, 4).join(', ')}`]
      : ['No external public domain link captured yet.'];
    const gaps = count < 2
      ? ['Single-source record — independent second source has not been corroborated yet.']
      : [];

    return {
      score,
      confidence: count >= 2 ? 0.9 : 0.58,
      uncertainty: count >= 2 ? 4 : 14,
      basis,
      gaps,
      links: (person.sources || []).slice(0, 3)
    };
  }

  function scoreContactRoute(match, intent) {
    const { person } = match;
    const directChannels = (person.channels || []).filter(c => c.direct);
    const hasEmail = Boolean(person.email) || directChannels.some(c => c.name === 'Email');
    const hasX = Boolean(person.x) || directChannels.some(c => c.name === 'X');
    const hasLinkedIn = Boolean(person.linkedin) || directChannels.some(c => c.name === 'LinkedIn');
    const hasTeam = Boolean(person.teamEmail) || (person.teamChannels || []).length > 0;
    const hasSite = Boolean(person.website);

    let score = 26;
    let bestChannel = 'LokaChat';
    if (hasEmail) { score = 92; bestChannel = 'Email'; }
    else if (hasX) { score = 84; bestChannel = 'X'; }
    else if (hasLinkedIn) { score = 78; bestChannel = 'LinkedIn'; }
    else if (hasTeam) { score = 66; bestChannel = 'Team email'; }
    else if (hasSite) { score = 52; bestChannel = 'Website'; }

    if (directChannels.length >= 2) score += 6;
    if (person.introVia || person.knownContact) score += 8;
    if (intent.requireDirectEmail && !hasEmail) score = Math.min(score, 48);
    if (intent.requireX && !hasX) score = Math.min(score, 52);
    score = clamp(score);

    const available = [
      hasEmail ? 'Direct email' : '',
      hasX ? 'X' : '',
      hasLinkedIn ? 'LinkedIn' : '',
      hasTeam ? 'Team / firm inbox' : '',
      hasSite ? 'Public website' : ''
    ].filter(Boolean);

    const basis = available.length
      ? [`Verified public routes: ${available.join(' · ')}. Best direct path: ${bestChannel}.`]
      : ['No direct public channel verified yet; draft can be prepared for manual outreach.'];
    const gaps = [];
    if (!hasEmail) gaps.push('No personal public email verified; messaging via LinkedIn, X, or firm inbox.');
    if (intent.requireDirectEmail && !hasEmail) gaps.push('Brief requested direct email, which is still unverified.');

    return {
      score,
      bestChannel,
      availableChannels: available,
      confidence: hasEmail || hasX || hasLinkedIn ? 0.88 : 0.55,
      uncertainty: hasEmail ? 4 : 10,
      basis,
      gaps,
      links: (person.sources || []).filter(s => s.type === 'contact' || s.type === 'social').slice(0, 2)
    };
  }

  function scoreReplyLikelihood(match, contactDim) {
    const { person } = match;
    if (window.TwinReplyOptimizer?.predictCandidate) {
      return window.TwinReplyOptimizer.predictCandidate(person, contactDim.bestChannel);
    }
    // Fallback cold-start prior if reply optimizer not yet mounted
    const channelPrior = { Email: 38, X: 31, LinkedIn: 26, 'Team email': 18, Website: 16, LokaChat: 24 }[contactDim.bestChannel] || 24;
    const roleFactor = { founder: 1.15, engineer: 1.12, researcher: 1.18, operator: 1.05, investor: 0.90 }[person.roleCategory] || 1.0;
    const est = clamp(channelPrior * roleFactor * 1.45, 22, 86);
    return {
      score: est,
      predictedRate: Math.round(channelPrior * roleFactor),
      recommendedChannel: contactDim.bestChannel,
      recommendedAngle: 'evidence-cited',
      sampleCount: 0,
      sourceLabel: 'Cold-start prior (0 sends)',
      confidence: 0.45,
      uncertainty: 16,
      basis: [`Baseline prior for ${contactDim.bestChannel} to ${person.roleCategory}s (~${Math.round(channelPrior * roleFactor)}% expected reply).`],
      gaps: ['No recorded outreach outcomes in this loop yet; send & mark replies to calibrate automatically.'],
      links: []
    };
  }

  function scoreCandidates(searchResult, { weights, preferences = {}, previousSnapshot = null } = {}) {
    const w = normalizeWeights(weights);
    const prevMap = new Map((previousSnapshot?.ranking || []).map(item => [item.key, item]));

    const scored = (searchResult.matches || []).map(match => {
      const fit = scoreRequestFit(match, searchResult.intent, preferences);
      const role = scoreRoleProof(match, searchResult.intent);
      const work = scoreWorkProof(match);
      const sources = scoreSourceBreadth(match);
      const contact = scoreContactRoute(match, searchResult.intent);
      const reply = scoreReplyLikelihood(match, contact);

      const dims = { fit, role, work, sources, contact, reply };
      let total = 0;
      const dimensionList = DIMENSIONS.map(meta => {
        const d = dims[meta.key];
        const contribution = Number((w[meta.key] * d.score).toFixed(1));
        total += contribution;
        const prevScore = prevMap.get(match.person.key)?.scores?.[meta.key];
        return {
          key: meta.key,
          label: meta.label,
          shortLabel: meta.shortLabel,
          description: meta.description,
          weight: w[meta.key],
          contribution,
          delta: typeof prevScore === 'number' ? d.score - prevScore : 0,
          ...d
        };
      });

      const composite = clamp(total);
      const tier = !match.isRelatedFallback && fit.score >= 52 && role.score >= 55 ? 'verified' : 'related';

      return {
        person: match.person,
        key: match.person.key,
        tier,
        total: composite,
        recommendedChannel: reply.recommendedChannel || contact.bestChannel,
        recommendedAngle: reply.recommendedAngle || 'evidence-cited',
        predictedReplyRate: reply.predictedRate || Math.round(reply.score * 0.6),
        dimensions: dimensionList,
        scoresMap: Object.fromEntries(dimensionList.map(d => [d.key, d.score])),
        directHits: match.directHits || []
      };
    });

    // Verified matches first, then composite score descending
    scored.sort((a, b) =>
      (a.tier === 'verified' ? 0 : 1) - (b.tier === 'verified' ? 0 : 1) ||
      b.total - a.total ||
      b.scoresMap.work - a.scoresMap.work ||
      a.person.name.localeCompare(b.person.name)
    );

    return {
      weights: w,
      candidates: scored.map((item, idx) => {
        const rank = idx + 1;
        const prev = prevMap.get(item.key);
        return {
          ...item,
          rank,
          totalDelta: prev ? item.total - prev.total : 0,
          rankDelta: prev ? prev.rank - rank : 0, // positive means moved UP
          isNew: Boolean(previousSnapshot && !prev)
        };
      })
    };
  }

  window.TwinScoringEngine = Object.freeze({
    DIMENSIONS,
    PRESETS,
    normalizeWeights,
    scoreCandidates
  });
})();
