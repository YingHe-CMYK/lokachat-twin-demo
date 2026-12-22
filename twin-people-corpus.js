/* Unified local public-record corpus for Twin-first people discovery. */
(() => {
  const CORPUS_STATE = {
    asyncLoaded: false,
    asyncPromise: null,
    directoryRecords: []
  };

  const STOP_WORDS = new Set((
    'i a an is are was were be been being can could do does did who whom whose the to for of my our we me us ' +
    'with has have had need want someone somebody anyone person people find looking search meet reach contact ' +
    'talk speak ask help should would will from and or in on at by as into about over under through that this ' +
    'these those their them they your you it its right good best great please give show list get make build ' +
    'like similar also more very much really just only'
  ).split(' '));

  const CONCEPT_SYNONYMS = {
    investor: ['investor', 'investors', 'vc', 'fund', 'partner', 'angel', 'capital', 'seed', 'pre-seed', 'series', 'fundraising', 'funder', 'ventures', 'back', 'backed', 'investing', 'investment', '融资', '投资人', '种子轮'],
    financing: ['financing', 'finance', 'credit', 'lending', 'loan', 'repayment', 'revenue', 'subscription', 'acquisition', 'cohort', 'capital', 'receivables', 'cashflow', 'cash', 'braavo', 'pvx', 'coinbase', 'structured', '获客', '回款'],
    ai: ['ai', 'llm', 'agent', 'agents', 'model', 'models', 'ml', 'machine', 'learning', 'rag', 'inference', 'gateway', 'routing', 'neural', 'copilot', 'infrastructure', 'infra', 'gpu', '人工智能', '大模型'],
    voice: ['voice', 'speech', 'phone', 'call', 'calls', 'audio', 'receptionist', 'restaurant', 'booking', 'reservation', 'telephony', 'diarization', '语音', '电话', '预约'],
    marketplace: ['marketplace', 'marketplaces', 'buyers', 'sellers', 'liquidity', 'two-sided', 'supply', 'demand', 'exchange', 'broker', 'transactions', 'matching', 'platform', '交易平台', '冷启动'],
    developer: ['developer', 'developers', 'dev', 'devtools', 'engineer', 'engineering', 'github', 'open-source', 'opensource', 'api', 'sdk', 'cli', 'framework', 'code', 'infra', 'backend', 'frontend', '开发者', '开源'],
    founder: ['founder', 'founders', 'co-founder', 'cofounder', 'ceo', 'cto', 'startup', 'built', 'launched', 'project', 'team', 'builder', '创始人', '项目'],
    growth: ['growth', 'acquisition', 'marketing', 'distribution', 'sales', 'outbound', 'gtm', 'onboarding', 'retention', 'conversion', 'referral', 'paywall', 'saas', '增长', '获客', '合作'],
    partner: ['partner', 'partners', 'partnership', 'partnerships', 'collaborator', 'co-founder', 'cofounder', 'distribution', 'technical', 'agency', 'studio', '合作', '合伙人'],
    user: ['user', 'users', 'customer', 'customers', 'pilot', 'beta', 'tester', 'testers', 'feedback', 'small', 'business', 'smb', 'workflow', 'research', '用户', '试用'],
    research: ['research', 'researcher', 'researchers', 'paper', 'papers', 'scientist', 'phd', 'professor', 'lab', 'benchmark', 'evaluation', '学术', '论文'],
    enterprise: ['enterprise', 'b2b', 'saas', 'workflow', 'automation', 'compliance', 'security', 'legal', 'finance', 'healthcare', 'fintech', 'procurement', 'operations', '企业']
  };

  function safeUrl(value) {
    try {
      const parsed = new URL(String(value || '').trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
      if (parsed.protocol === 'mailto:' && parsed.pathname.includes('@')) return parsed.href;
      return '';
    } catch {
      return '';
    }
  }

  function domainOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    } catch {
      return '';
    }
  }

  function normalizeText(value) {
    return String(value ?? '').normalize('NFKC').trim();
  }

  function tokenize(text) {
    const clean = normalizeText(text).toLowerCase()
      .replace(/[-_/]+/g, ' ')
      .replace(/\b(founders?|co-founders?)\b/g, 'founder')
      .replace(/\b(investors?|funders?)\b/g, 'investor')
      .replace(/\b(developers?|engineers?)\b/g, 'developer')
      .replace(/\b(marketplaces?)\b/g, 'marketplace')
      .replace(/\b(subscriptions?)\b/g, 'subscription')
      .replace(/\b(partnerships?|partners?)\b/g, 'partner')
      .replace(/\b(customers?|users?)\b/g, 'user')
      .replace(/\b(applications?|apps?)\b/g, 'app');
    const enWords = (clean.match(/[a-z0-9]{2,}/g) || []).filter(w => !STOP_WORDS.has(w));
    const zhTokens = [];
    for (const [concept, list] of Object.entries(CONCEPT_SYNONYMS)) {
      if (list.some(item => /[\u4e00-\u9fff]/.test(item) && clean.includes(item))) {
        zhTokens.push(concept);
      }
    }
    return [...new Set([...enWords, ...zhTokens])];
  }

  function expandQueryConcepts(tokens) {
    const concepts = new Set();
    const expanded = new Set(tokens);
    for (const token of tokens) {
      for (const [concept, words] of Object.entries(CONCEPT_SYNONYMS)) {
        if (words.includes(token)) {
          concepts.add(concept);
          words.slice(0, 6).forEach(w => {
            if (!/[\u4e00-\u9fff]/.test(w)) expanded.add(w);
          });
        }
      }
    }
    return { concepts: [...concepts], expanded: [...expanded] };
  }

  function inferRoleCategory(roleText = '', tags = [], fallback = 'founder') {
    const text = (roleText + ' ' + tags.join(' ')).toLowerCase();
    if (/\b(?:investor|general partner|managing partner|principal|angel|venture|capital|fund|origination|managing director|head of origination)\b/.test(text)) return 'investor';
    if (/\b(?:researcher|scientist|professor|phd|postdoc|fellow)\b/.test(text)) return 'researcher';
    if (/\b(?:engineer|developer|architect|cto|maintainer|programmer)\b/.test(text)) return 'engineer';
    if (/\b(?:founder|co-founder|ceo|owner|entrepreneur)\b/.test(text)) return 'founder';
    if (/\b(?:operations|operator|growth|marketing|sales|product|program|head of|vp|director|lead|broker)\b/.test(text)) return 'operator';
    return fallback;
  }

  function inferQueryIntent(query) {
    const q = normalizeText(query);
    const lower = q.toLowerCase();
    const tokens = tokenize(q);
    const { concepts, expanded } = expandQueryConcepts(tokens);
    const targetRoles = [];
    if (/\b(?:investor|investors|vc|fund|partner|seed round|raising|fundrais|funder|capital|financing|lending|credit)\b|投资人|融资|种子轮/i.test(lower)) targetRoles.push('investor');
    if (/\b(?:founder|founders|co-founder|project team|startup|built|ceo|cto)\b|创始人|项目/i.test(lower)) targetRoles.push('founder');
    if (/\b(?:developer|engineer|open source|github|api|gateway|maintainer|technical)\b|开发者|开源|技术/i.test(lower)) targetRoles.push('engineer');
    if (/\b(?:operator|growth|sales|marketing|broker|operations|head of|onboarding|product)\b|运营|增长|产品/i.test(lower)) targetRoles.push('operator');
    if (/\b(?:researcher|paper|academic|scientist|study|professor)\b|论文|研究/i.test(lower)) targetRoles.push('researcher');

    const requireDirectEmail = /\b(?:public email|direct email|email address|with email)\b|公开邮箱/i.test(lower);
    const requireX = /\b(?:personal x|x account|twitter)\b/i.test(lower);
    const requireLinkedIn = /\blinked\s?in\b/i.test(lower);

    // Detect named anchor person for "Find similar" queries
    const similarMatch = q.match(/(?:similar to|like)\s+([A-Z][a-zA-Z'’-]+(?:\s+[A-Z][a-zA-Z'’-]+){1,2})/);
    const anchorName = similarMatch ? similarMatch[1].trim() : '';

    // Detect specific organization mention
    const atMatch = q.match(/\b(?:at|from)\s+([A-Z][A-Za-z0-9&'’.-]+(?:\s+[A-Z][A-Za-z0-9&'’.-]+){0,3})/);
    const targetOrg = atMatch ? atMatch[1].trim() : '';

    return {
      query: q,
      tokens,
      concepts,
      expanded,
      targetRoles: targetRoles.length ? targetRoles : (concepts.includes('investor') || concepts.includes('financing') ? ['investor'] : ['founder', 'operator', 'engineer']),
      requireDirectEmail,
      requireX,
      requireLinkedIn,
      anchorName,
      targetOrg
    };
  }

  function dedupeSources(list) {
    const byUrl = new Map();
    for (const item of list) {
      const url = safeUrl(item?.url);
      if (!url) continue;
      if (!byUrl.has(url)) {
        byUrl.set(url, {
          type: item.type || 'record',
          label: item.label || domainOf(url) || 'Public record',
          url,
          domain: domainOf(url)
        });
      }
    }
    return [...byUrl.values()];
  }

  function buildSeedInvestors() {
    const collection = (window.TwinPeopleCollections || []).find(item => item.id === 'seed-investors');
    const directory = window.TwinInvestorContacts || {};
    const entries = collection?.entries || [];
    const out = [];
    for (const entry of entries) {
      const research = directory[String(entry.rank)];
      const person = research?.person;
      if (!person?.name) continue;
      const focusTags = (entry.focus || []).map(f => f.label).filter(Boolean);
      const channels = [];
      const teamChannels = [];
      const emailAddr = research.email?.address || '';
      if (emailAddr && research.email?.kind === 'direct') {
        channels.push({ name: 'Email', value: emailAddr, url: 'mailto:' + emailAddr, direct: true, verified: true, sourceUrl: safeUrl(research.email.source) });
      } else if (emailAddr) {
        teamChannels.push({ name: 'Team email', value: emailAddr, url: 'mailto:' + emailAddr, direct: false, verified: true, sourceUrl: safeUrl(research.email.source) });
      }
      if (safeUrl(person.linkedin)) {
        channels.push({ name: 'LinkedIn', value: person.linkedin, url: person.linkedin, direct: true, verified: true, sourceUrl: safeUrl(person.profile) || safeUrl(research.site) });
      }
      if (safeUrl(research.apply)) {
        teamChannels.push({ name: 'Pitch form', value: research.applyLabel || 'Submission page', url: safeUrl(research.apply), direct: false, verified: true, sourceUrl: safeUrl(research.site) });
      }
      const sources = dedupeSources([
        { type: 'role', label: entry.name + ' official profile', url: person.profile },
        { type: 'work', label: 'Investment evidence', url: person.evidence },
        { type: 'org', label: entry.name + ' website', url: research.site },
        { type: 'contact', label: 'Public contact source', url: research.email?.source }
      ]);
      const notes = [person.reason, research.note].filter(Boolean).join(' ');
      out.push({
        key: 'seed-investor:' + entry.rank + ':' + person.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: person.name,
        role: person.role || 'Seed Investor',
        roleCategory: 'investor',
        organization: entry.name,
        domain: domainOf(research.site),
        bio: person.reason || `${person.role || 'Partner'} at ${entry.name}, focusing on ${focusTags.join(', ') || 'early-stage startups'}.`,
        companyDescription: [
          `${entry.name} is an active seed investor (${entry.deals || ''} recent rounds on public record).`,
          focusTags.length ? `Focus areas: ${focusTags.join(', ')}.` : '',
          research.note || ''
        ].filter(Boolean).join(' '),
        evidence: notes,
        tags: [...new Set(['Seed investor', 'Early stage', ...focusTags])],
        location: /U\.S\.|United States|San Francisco|New York/i.test(person.role + ' ' + notes) ? 'United States' : '',
        avatarUrl: safeUrl(person.avatar),
        avatarCrop: person.avatarCrop || '',
        sources,
        channels,
        teamChannels,
        email: research.email?.kind === 'direct' ? emailAddr : '',
        teamEmail: research.email?.kind === 'team' ? emailAddr : '',
        linkedin: safeUrl(person.linkedin),
        x: '',
        website: safeUrl(research.site),
        knownContact: false,
        introVia: '',
        seedRank: entry.rank,
        dataOrigin: 'public-curated',
        isSimulatedProfile: false
      });
    }
    return out;
  }

  function buildFinancingContacts() {
    const list = window.peopleOutreach?.catalogCandidates?.() || [];
    const out = [];
    for (const item of list) {
      if (String(item.id || item.key || '').startsWith('seed-investor:')) continue;
      const channels = [];
      const teamChannels = [];
      if (item.publicEmail || item.email) {
        const addr = item.publicEmail || item.email;
        channels.push({ name: 'Email', value: addr, url: 'mailto:' + addr, direct: true, verified: true, sourceUrl: safeUrl(item.source) });
      }
      if (safeUrl(item.profile)) {
        channels.push({ name: 'LinkedIn', value: item.profile, url: safeUrl(item.profile), direct: true, verified: true, sourceUrl: safeUrl(item.roleSource || item.source) });
      }
      for (const ch of item.teamChannels || []) {
        if (safeUrl(ch.url)) teamChannels.push({ name: ch.label || ch.name, value: ch.url, url: safeUrl(ch.url), direct: false, verified: true, sourceUrl: safeUrl(ch.source) });
      }
      const sources = dedupeSources([
        { type: 'work', label: item.sourceLabel || 'Published case', url: item.source },
        { type: 'role', label: 'Role record', url: item.roleSource },
        ...(item.links || []).map(([label, url]) => ({ type: 'record', label, url }))
      ]);
      const facts = (window.TwinCollectionFacts?.[item.name] || []).map(([k, v]) => `${k}: ${v}`).join('. ');
      out.push({
        key: 'curated:' + (item.id || item.key || item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
        name: item.name,
        role: item.role || 'Executive',
        roleCategory: inferRoleCategory(item.role, [item.specialty || '', item.purpose || ''], 'investor'),
        organization: item.organization || '',
        domain: domainOf(item.source),
        bio: item.evidence || item.reason || item.background || '',
        companyDescription: [item.specialty, facts].filter(Boolean).join('. '),
        evidence: [item.evidence, item.background, facts].filter(Boolean).join(' '),
        tags: [...new Set([item.specialty, 'Customer acquisition financing', 'Revenue-linked repayment', 'AI subscription apps', 'Structured lending'].filter(Boolean))],
        location: item.location || 'United States',
        avatarUrl: safeUrl(item.avatarUrl),
        avatarCrop: item.avatarCrop || '',
        sources,
        channels,
        teamChannels,
        email: item.publicEmail || item.email || '',
        teamEmail: '',
        linkedin: safeUrl(item.profile),
        x: '',
        website: safeUrl(item.source),
        knownContact: false,
        introVia: '',
        dataOrigin: 'public-curated',
        isSimulatedProfile: false
      });
    }
    return out;
  }

  function buildRosterPeople() {
    const groups = Array.isArray(window.ScoutRoster) ? window.ScoutRoster : [];
    const out = [];
    for (const group of groups) {
      const category = group.title || 'Builders';
      for (const person of group.people || []) {
        if (!person?.name) continue;
        const channels = [];
        if (safeUrl(person.x)) {
          channels.push({ name: 'X', value: person.x, url: safeUrl(person.x), direct: true, verified: true, sourceUrl: safeUrl(person.source) });
        }
        if (safeUrl(person.linkedin)) {
          channels.push({ name: 'LinkedIn', value: person.linkedin, url: safeUrl(person.linkedin), direct: true, verified: true, sourceUrl: safeUrl(person.source) });
        }
        if (safeUrl(person.website)) {
          channels.push({ name: 'Website', value: domainOf(person.website), url: safeUrl(person.website), direct: false, verified: true, sourceUrl: safeUrl(person.website) });
        }
        const sources = dedupeSources([
          { type: 'role', label: 'YC & founder record', url: person.source },
          { type: 'work', label: (person.company || 'Company') + ' site', url: person.website },
          { type: 'social', label: 'LinkedIn profile', url: person.linkedin },
          { type: 'social', label: 'X profile', url: person.x }
        ]);
        const roleCat = inferRoleCategory(person.role, [category], 'founder');
        out.push({
          key: 'roster:' + (person.company || 'org').toLowerCase().replace(/[^a-z0-9]+/g, '-') + ':' + person.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: person.name,
          role: person.role || 'Founder',
          roleCategory: roleCat,
          organization: person.company || '',
          domain: domainOf(person.website),
          bio: person.description || '',
          companyDescription: [
            category,
            person.prior ? `Previously built ${person.prior}.` : '',
            person.company ? `Currently ${person.role || 'Founder'} at ${person.company}.` : ''
          ].filter(Boolean).join(' '),
          evidence: person.description || '',
          tags: [...new Set([category, person.prior ? 'Repeat founder' : '', roleCat === 'founder' ? 'Founder' : 'Builder'].filter(Boolean))],
          location: '',
          avatarUrl: person.photo || '',
          avatarCrop: '',
          sources,
          channels,
          teamChannels: [],
          email: '',
          teamEmail: '',
          linkedin: safeUrl(person.linkedin),
          x: safeUrl(person.x),
          website: safeUrl(person.website),
          knownContact: false,
          introVia: '',
          dataOrigin: 'public-curated',
          isSimulatedProfile: false
        });
      }
    }
    return out;
  }

  function buildSyncCorpus() {
    const combined = [
      ...buildFinancingContacts(),
      ...buildSeedInvestors(),
      ...buildRosterPeople()
    ];
    const seen = new Set();
    return combined.filter(person => {
      const id = (person.name + '|' + person.organization).toLowerCase().replace(/\s+/g, ' ').trim();
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }

  async function ensureDirectoryLoaded() {
    if (CORPUS_STATE.asyncLoaded) return CORPUS_STATE.directoryRecords;
    if (CORPUS_STATE.asyncPromise) return CORPUS_STATE.asyncPromise;
    CORPUS_STATE.asyncPromise = (async () => {
      try {
        const [profilesRes, dirRes] = await Promise.all([
          fetch('profiles.json').then(r => r.ok ? r.json() : null).catch(() => null),
          fetch('directory.json').then(r => r.ok ? r.json() : null).catch(() => null)
        ]);
        const projectMap = new Map();
        for (const proj of dirRes?.projects || []) {
          if (proj?.domain) projectMap.set(proj.domain.toLowerCase(), proj);
        }
        const records = [];
        if (profilesRes && typeof profilesRes === 'object') {
          for (const [compoundKey, profile] of Object.entries(profilesRes)) {
            const [domainRaw, nameRaw] = compoundKey.split('|');
            const domain = (domainRaw || '').toLowerCase().trim();
            const name = (nameRaw || '').trim();
            if (!name || !profile) continue;
            const proj = projectMap.get(domain);
            const orgName = proj?.name || domain.replace(/\.[a-z]+$/i, '');
            const channels = [];
            if (safeUrl(profile.twitter_url)) {
              channels.push({ name: 'X', value: profile.twitter_url, url: safeUrl(profile.twitter_url), direct: true, verified: true, sourceUrl: safeUrl(proj?.founder_source || proj?.url) });
            }
            if (safeUrl(profile.linkedin_url)) {
              channels.push({ name: 'LinkedIn', value: profile.linkedin_url, url: safeUrl(profile.linkedin_url), direct: true, verified: true, sourceUrl: safeUrl(proj?.founder_source || proj?.url) });
            }
            if (safeUrl(proj?.url)) {
              channels.push({ name: 'Website', value: domain, url: safeUrl(proj.url), direct: false, verified: true, sourceUrl: safeUrl(proj.url) });
            }
            const sources = dedupeSources([
              { type: 'work', label: orgName + ' product site', url: proj?.url },
              { type: 'role', label: 'Founder directory record', url: proj?.founder_source },
              { type: 'social', label: 'LinkedIn profile', url: profile.linkedin_url },
              { type: 'social', label: 'X profile', url: profile.twitter_url }
            ]);
            const tags = [proj?.category, 'AI & Software'].filter(Boolean);
            const roleText = profile.title || 'Founder';
            records.push({
              key: 'dir:' + domain + ':' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              name,
              role: roleText,
              roleCategory: inferRoleCategory(roleText, tags, 'founder'),
              organization: orgName,
              domain,
              bio: profile.founder_bio || proj?.description || '',
              companyDescription: proj?.description || '',
              evidence: [profile.founder_bio, proj?.description].filter(Boolean).join(' '),
              tags: [...new Set(tags)],
              location: proj?.location_label || '',
              avatarUrl: profile.photo ? `portraits/${profile.photo}.jpg` : '',
              avatarCrop: '',
              sources,
              channels,
              teamChannels: [],
              email: '',
              teamEmail: '',
              linkedin: safeUrl(profile.linkedin_url),
              x: safeUrl(profile.twitter_url),
              website: safeUrl(proj?.url || (domain ? 'https://' + domain : '')),
              knownContact: false,
              introVia: '',
              dataOrigin: 'public-directory',
              isSimulatedProfile: false
            });
          }
        }
        CORPUS_STATE.directoryRecords = records;
      } catch {
        CORPUS_STATE.directoryRecords = [];
      }
      CORPUS_STATE.asyncLoaded = true;
      return CORPUS_STATE.directoryRecords;
    })();
    return CORPUS_STATE.asyncPromise;
  }

  function allPeople() {
    const syncList = buildSyncCorpus();
    if (!CORPUS_STATE.directoryRecords.length) return syncList;
    const seen = new Set(syncList.map(p => (p.name + '|' + p.organization).toLowerCase().replace(/\s+/g, ' ').trim()));
    const merged = [...syncList];
    for (const p of CORPUS_STATE.directoryRecords) {
      const id = (p.name + '|' + p.organization).toLowerCase().replace(/\s+/g, ' ').trim();
      if (!seen.has(id)) {
        seen.add(id);
        merged.push(p);
      }
    }
    return merged;
  }

  function getFeaturedDirectory(limit = 9) {
    const investors = buildSeedInvestors().slice(0, 6);
    const roster = buildRosterPeople().slice(0, 3);
    const curated = buildFinancingContacts().slice(0, 2);
    // Keep 9 public profiles with crisp diversity while honoring seed investors
    const seedNine = buildSeedInvestors().slice(0, limit);
    return {
      seedInvestors: seedNine,
      builders: buildRosterPeople().slice(0, limit),
      financing: [...curated, ...investors.slice(0, 7)],
      all: [...seedNine.slice(0, 5), ...roster.slice(0, 2), ...curated.slice(0, 2)].slice(0, limit)
    };
  }

  function search(query, { limit = 15, anchorKey = '', excludeKeys = [] } = {}) {
    const intent = inferQueryIntent(query);
    const pool = allPeople();
    const excluded = new Set(excludeKeys || []);
    const anchorPerson = anchorKey
      ? pool.find(p => p.key === anchorKey)
      : intent.anchorName
        ? pool.find(p => p.name.toLowerCase() === intent.anchorName.toLowerCase())
        : null;

    const anchorTokens = anchorPerson
      ? new Set(tokenize([anchorPerson.role, anchorPerson.organization, anchorPerson.bio, anchorPerson.companyDescription, ...anchorPerson.tags].join(' ')))
      : null;

    const scored = [];
    for (const person of pool) {
      if (excluded.has(person.key)) continue;
      if (anchorPerson && person.key === anchorPerson.key) continue;

      const haystack = [
        person.name,
        person.role,
        person.organization,
        person.bio,
        person.companyDescription,
        person.evidence,
        person.location,
        ...(person.tags || [])
      ].join(' ').toLowerCase();
      const personTokens = new Set(tokenize(haystack));

      let directHits = [];
      for (const token of intent.tokens) {
        if (personTokens.has(token) || (token.length >= 4 && haystack.includes(token))) {
          directHits.push(token);
        }
      }

      let expandedHits = 0;
      for (const token of intent.expanded) {
        if (personTokens.has(token) || (token.length >= 4 && haystack.includes(token))) {
          expandedHits++;
        }
      }

      let orgBonus = 0;
      if (intent.targetOrg && person.organization.toLowerCase().includes(intent.targetOrg.toLowerCase())) {
        orgBonus = 45;
      }

      const roleAligned = intent.targetRoles.includes(person.roleCategory);
      const roleBonus = roleAligned ? 14 : 0;

      let anchorSim = 0;
      if (anchorTokens && anchorTokens.size) {
        let overlap = 0;
        for (const t of anchorTokens) {
          if (personTokens.has(t)) overlap++;
        }
        const union = anchorTokens.size + personTokens.size - overlap || 1;
        anchorSim = Math.round((overlap / union) * 100);
        if (person.roleCategory === anchorPerson.roleCategory) anchorSim += 18;
      }

      const directRatio = intent.tokens.length ? directHits.length / intent.tokens.length : 0.4;
      const expandedRatio = intent.expanded.length ? expandedHits / Math.min(intent.expanded.length, 10) : 0;
      const rawRelevance = orgBonus + roleBonus + directRatio * 46 + Math.min(24, expandedRatio * 24) + anchorSim * 0.45 + (person.dataOrigin === 'public-curated' ? 5 : 0);

      if (rawRelevance > 10 || directHits.length > 0 || anchorSim > 15) {
        scored.push({
          person,
          rawRelevance,
          directHits: [...new Set(directHits)],
          expandedHits,
          roleAligned,
          anchorSim
        });
      }
    }

    scored.sort((a, b) => b.rawRelevance - a.rawRelevance || b.person.sources.length - a.person.sources.length);

    // Guarantee at least 9 useful candidates when corpus supports it
    let selected = scored.slice(0, Math.max(limit, 12));
    if (selected.length < 9) {
      const used = new Set(selected.map(s => s.person.key));
      const fallbackPool = pool
        .filter(p => !excluded.has(p.key) && !used.has(p.key))
        .sort((a, b) => Number(intent.targetRoles.includes(b.roleCategory)) - Number(intent.targetRoles.includes(a.roleCategory)) || b.sources.length - a.sources.length);
      for (const person of fallbackPool.slice(0, 10 - selected.length)) {
        selected.push({
          person,
          rawRelevance: 18,
          directHits: [],
          expandedHits: 0,
          roleAligned: intent.targetRoles.includes(person.roleCategory),
          anchorSim: 0,
          isRelatedFallback: true
        });
      }
    }

    return {
      intent,
      anchorPerson,
      totalPoolSize: pool.length,
      asyncLoaded: CORPUS_STATE.asyncLoaded,
      matches: selected
    };
  }

  // Kick off background loading of profiles.json + directory.json cleanly
  if (typeof window !== 'undefined' && typeof fetch === 'function') {
    setTimeout(() => { void ensureDirectoryLoaded(); }, 250);
  }

  window.TwinPeopleCorpus = Object.freeze({
    tokenize,
    inferQueryIntent,
    ensureDirectoryLoaded,
    allPeople,
    getFeaturedDirectory,
    search,
    domainOf
  });
})();
