/* Compare Twin material with the topics supplied by the Exchange catalog. */
(() => {
  const changeOfDirection = /\b(?:but|however|whereas)\b|[;；]|但是|不过|而是/iu;
  const excludeCue = /\b(?:avoid(?:ed|ing)?|exclud(?:e|ed|ing)|skip|without|except|rather than|instead of|no|(?:do not|don['’]t|never)\s+(?:want|include|need|like|invest in|consider|focus on|prioriti[sz]e)|not(?: (?:interested in|looking for))?)\b|不考虑|不包括|不投|不要(?:优先|专注)?|排除|避开|不做/giu;
  const includeCue = /\b(?:prefer|prioriti[sz]e|focus on|look(?:ing)? for|interested in|want|include)\b|优先|专注|想找|偏好|更喜欢/giu;
  const trailingExclusion = /^\s*(?:(?:is|are|would be)\s+)?(?:out of scope|a deal[ -]breaker|off the table|not (?:a fit|an option|a priority)|isn['’]t (?:a fit|an option|a priority))\b|^\s*(?:不考虑|不合适|算了|排除)/iu;
  const topicChecks = {
    'voice AI': 'Which customers guarantee a minimum number of billable calls, and how much depends on variable usage?',
    'creative tools': 'How many paying teams move from one-off generation to recurring production work?',
    'cloud compute': 'How much capacity is contractually committed, for how long, and who pays for idle capacity?',
    'developer tools': 'Which paid developer accounts have reached production, and how have those accounts expanded?',
    'knowledge and memory': 'Do customers renew after initial rollout, and who pays for ongoing document and storage growth?',
    'customer service': 'What share of production ticket volume bills at the contracted rate after credits or service guarantees?',
    'sales and outreach': 'How many paying accounts keep using the product after their first campaign, as tracked by cohort?',
    'business operations': 'Is ongoing billing tied to workflow adoption, and how much cash comes from one-time installations?',
    healthcare: 'How long does a signed clinic contract take to reach steady paid usage after onboarding?',
    education: 'What is the paid renewal rate by learner cohort, and how seasonal are collections?',
    'search visibility': 'Can repeat account renewals be tied to measured results across several months?'
  };

  function textSources(profile) {
    const sources = (profile.notes || []).flatMap(note => {
      if (typeof note?.text !== 'string' || !note.text.trim()) return [];
      const kind = note.kind || 'memory';
      return [{ label: note.label || 'Twin memory', text: note.text.trim(), kind,
        priority: kind === 'correction' ? 3 : 1 }];
    });
    if (typeof profile.brief === 'string' && profile.brief.trim()) {
      sources.push({ label: 'Your search criteria', text: profile.brief.trim(), kind: 'brief', priority: 5 });
    }
    return sources.map(source => ({ ...source, passages: source.text
      .split(/(?:[.!?](?=\s|$)|[。！？\n])/u)
      .flatMap(sentence => sentence.split(changeOfDirection))
      .map(passage => passage.trim())
      .filter(Boolean) }));
  }

  function expression(phrase) {
    const escaped = phrase.trim().split(/[\s_-]+/u)
      .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('[\\s_–—-]+');
    // ASCII boundaries reject “AI” inside “paid” and still allow “做B2B”.
    const left = /^[a-z0-9]/i.test(phrase) ? '(?<![a-z0-9])' : '';
    const right = /[a-z0-9]$/i.test(phrase) ? '(?![a-z0-9])' : '';
    return new RegExp(left + escaped + right, 'giu');
  }

  function isExcluded(passage, index, length) {
    const before = passage.slice(Math.max(0, index - 84), index).replace(/\bnot\s+(?:just|only)\b/giu, '');
    const after = passage.slice(index + length);
    const exclusion = [...before.matchAll(excludeCue)].at(-1);
    const inclusion = [...before.matchAll(includeCue)].at(-1);
    // “Do not want” is one exclusion even though its last word is an inclusion cue.
    return Boolean(exclusion && (!inclusion || inclusion.index < exclusion.index + exclusion[0].length)) ||
      trailingExclusion.test(after);
  }

  function excerpt(passage, index, length) {
    const start = Math.max(0, index - 72);
    const end = Math.min(passage.length, index + length + 78);
    return (start ? '…' : '') + passage.slice(start, end).trim() + (end < passage.length ? '…' : '');
  }

  function signalFor(tag, aliases, sources) {
    const phrases = [tag, ...(Array.isArray(aliases) ? aliases : [])].filter(phrase => typeof phrase === 'string' && phrase.trim());
    const patterns = [...new Set(phrases)].map(expression);
    let selected;
    for (const source of sources) {
      if (selected?.priority > source.priority) continue;
      for (const passage of source.passages) {
        for (const pattern of patterns) {
          for (const match of passage.matchAll(pattern)) {
            const excluded = isExcluded(passage, match.index, match[0].length);
            // Explicit exclusions win if the source strength is the same.
            if (selected?.priority === source.priority && selected.excluded && !excluded) continue;
            selected = { tag, label: source.label, kind: source.kind, priority: source.priority, excluded,
              quote: excerpt(passage, match.index, match[0].length), phrase: match[0].toLowerCase() };
          }
        }
      }
    }
    return selected;
  }

  function evaluate(project, sources) {
    const tags = [...new Set([...(project.tags || []), project.name].filter(tag => typeof tag === 'string' && tag.trim()))];
    const signals = tags.map(tag => signalFor(tag, project.aliases?.[tag], sources)).filter(Boolean);
    if (signals.some(signal => signal.excluded)) return null;
    const distinct = new Map();
    for (const signal of signals.sort((a, b) => b.priority - a.priority)) {
      const key = [signal.label, signal.quote, signal.phrase].join('\n');
      if (!distinct.has(key)) distinct.set(key, signal);
    }
    const counted = [...distinct.values()];
    const matches = counted.map(({ tag, label, kind, quote }) => ({ tag, label, kind, quote }));
    const first = matches[0];
    return { project, matches, matched: Boolean(first),
      score: counted.reduce((total, signal) => total + signal.priority, 0),
      reason: first ? (first.kind === 'brief' ? 'Your criteria mention ' : 'Twin material mentions ') + first.tag + '.' :
        'Catalog preview. Add criteria to see a match.' };
  }

  function rank(catalog, profile = {}) {
    const sources = textSources(profile);
    const evaluated = catalog.map(project => evaluate(project, sources)).filter(Boolean);
    const matches = evaluated.filter(result => result.matched).sort((a, b) => {
      const briefFirst = Number(b.matches[0].kind === 'brief') - Number(a.matches[0].kind === 'brief');
      return briefFirst || b.score - a.score;
    });
    return {
      status: matches.length ? 'matched' : sources.length ? 'unmatched' : 'insufficient',
      results: matches.length ? matches.slice(0, 6) : evaluated.slice(0, 3),
      excludedCount: catalog.length - evaluated.length
    };
  }

  function buildReport(result) {
    const { project, matches, matched } = result;
    const topics = matches.slice(0, 3).map(match => match.tag).join(', ');
    const snippets = new Map();
    for (const match of matches) {
      const key = match.label + '\n' + match.quote;
      const existing = snippets.get(key);
      snippets.set(key, existing ? { ...existing, tag: existing.tag + ', ' + match.tag } : match);
    }
    const topic = [...matches.map(match => match.tag), ...(project.tags || [])].find(tag => topicChecks[tag]);
    const checks = project.checks?.length ? project.checks : ['What records support the project’s recurring cash flow?',
      'What financial terms, obligations, and current availability can the project confirm?'];
    return {
      title: project.name + ' project report',
      projectName: project.name,
      fit: matched ? 'Your criteria or Twin material overlap with the catalog on ' + topics + '.' :
        'This overview is based on the catalog. Your current material gives us too little to establish a specific fit.',
      evidence: [...snippets.values()].slice(0, 3),
      overview: project.summary || 'Open the catalog entry for the project overview.',
      businessModel: project.revenueModel || 'Revenue model awaiting project disclosure.',
      checks: topic && project.sourceKind !== 'demo' ? [topicChecks[topic], ...checks].slice(0, 3) : checks,
      nextStep: matched ? 'Open the catalog entry. Use these questions to review the project before deciding whether to request materials.' :
        'Add a sector, revenue model, or project type to your criteria and run the search again.',
      limitations: (project.sourceKind === 'demo' ? 'This catalog entry is a fictional example. ' : '') +
        'The report compares stated criteria with catalog descriptions. Cash flow, terms, and eligibility require independent verification.',
      sourceUrl: project.sourceUrl,
      disclosureUrl: project.disclosureUrl,
      disclosureDate: project.disclosureDate,
      officialUrl: project.officialUrl
    };
  }

  window.TwinCashflowMatching = { rank, buildReport };
})();
