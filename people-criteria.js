/* Explainable checks against evidence already available to the Twin demo. */
(() => {
  const evidenceFields = ['role', 'specialty', 'organization', 'category', 'evidence', 'background', 'bio', 'companyDescription', 'summary', 'description'];
  const normalize = value => String(value ?? '').normalize('NFKC').trim();
  const first = (values, pattern) => values.find(value => pattern.test(value));
  const followerLimit = /\b(?:(at least|at most|more than|less than|over|under|exactly)\s+)?(\d[\d,.]*)\s*([km]?)\s+(?:tiktok )?followers\b/i;
  const locatedIn = /\b(?:registered|headquartered|based|located|operates|offices?)\s+(?:in|at|out of)\b/i;
  const locationNames = {
    Ohio: /\bohio\b|俄亥俄/i,
    'United States': /\b(?:united states(?: of america)?|u\.?s\.?(?:a\.?)?|american)\b|美国/i,
    'United Kingdom': /\b(?:united kingdom|u\.?k\.?|britain)\b|英国/i,
    Canada: /\bcanada\b|加拿大/i,
    Singapore: /\bsingapore\b|新加坡/i,
    China: /\bchina\b|中国/i,
    Europe: /\beurope\b|欧洲/i
  };
  const negativeEvidence = /(?:^\s*no\s+|\b(?:does|do|did|is|are|was|were|has|have|had|will|would|can|could)\s+(?:not|never)\b|\b(?:doesn['’]t|don['’]t|didn['’]t|isn['’]t|aren['’]t|wasn['’]t|hasn['’]t|haven['’]t|hadn['’]t|won['’]t|wouldn['’]t|can['’]t|cannot|couldn['’]t|no longer|never)\b|(?:未曾|没有|不再|并不|从未|不提供|不接受|不支持))/i;

  function statements(value) {
    if (typeof value !== 'string') return [];
    return value.split(/\.(?=\s|$)|[!?。！？;；\n]+/u)
      .map(item => item.trim()).filter(item => item && !negativeEvidence.test(item));
  }

  function sourceText(record) {
    if (typeof record === 'string') {
      const facts = statements(record);
      return { snippets: facts, role: facts, location: [] };
    }
    const location = ['location', 'city', 'region', 'country', 'headquarters', 'registeredLocation']
      .flatMap(key => statements(record[key]));
    return {
      snippets: [...evidenceFields.map(key => record[key]), ...(Array.isArray(record.tags) ? record.tags : [])]
        .flatMap(statements).concat(location),
      role: [record.role, record.specialty].flatMap(statements),
      location
    };
  }

  function safeProfile(record, host) {
    try {
      const profile = new URL(record.profile);
      return profile.protocol === 'https:' && !profile.username && !profile.password &&
        host.test(profile.hostname) && profile.pathname !== '/' ? profile.href : '';
    } catch { return ''; }
  }

  function locationEvidence(evidence, name) {
    const pattern = locationNames[name];
    return first(evidence.location, pattern) || evidence.snippets.find(value => {
      const relation = value.match(locatedIn);
      if (relation && !/\bnot\s*$/i.test(value.slice(0, relation.index))) {
        const location = value.slice(relation.index + relation[0].length)
          .split(/[;\n]|\b(?:and|but)\b|[.!?](?: |$)/i, 1)[0].slice(0, 50);
        if (pattern.test(location)) return true;
      }
      const qualifier = new RegExp('(?:' + pattern.source + ')[- ]based\\b', 'i');
      return qualifier.test(value);
    });
  }

  const lexicalRules = [
    [/\bpublic(?:ly available)? (?:business )?registr(?:y|ies) (?:listing|contact information|contact details)\b|\b(?:public(?:ly available)? )?contact (?:information|details)(?: listed)? (?:on|in|from) (?:public )?business registr(?:y|ies)\b|企业登记.{0,12}(?:联系方式|公开信息)/i,
      'Public contact details listed in a business registry', (_evidence, record) =>
        normalize(record.registryContact) && safeProfile({ profile: record.registrySource }, /\.gov$/i)],
    [/\b(?:linked\s?in (?:profile )?or (?:a public )?(?:email(?: address)?))\b|LinkedIn或邮箱/i, 'A LinkedIn profile or public email address',
      (_evidence, record) => safeProfile(record, /^(?:[a-z]{2}\.|www\.)?linkedin\.com$/i) ||
        (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalize(record.publicEmail)) ? normalize(record.publicEmail) : '')],
    [/\b(?:registered|headquartered|based|located) (?:or (?:registered|headquartered|based|located) )?(?:in|at) ohio(?: state)?\b|\bin (?:the state of )?ohio\b|\bohio[- ]based\b|^ohio$|俄亥俄(?:州)?/i,
      'Company registered or headquartered in Ohio', evidence => locationEvidence(evidence, 'Ohio')],
    [/\b(?:u\.?s\.?(?:a\.?)?|united states(?: of america)?|american)[- ]based\b|\b(?:in|from) (?:the )?(?:united states(?: of america)?|u\.?s\.?(?:a\.?)?)\b|\b(?:u\.?s\.?|american) (?=small businesses?|small business owners?|founders?|companies|startups)\b|美国/i,
      'Based in the United States', evidence => locationEvidence(evidence, 'United States')],
    ...Object.keys(locationNames).filter(name => !['Ohio', 'United States'].includes(name)).map(name => [
      new RegExp('(?:\\bbased in |\\blocated in |\\bfrom |\\bin )?(?:' + locationNames[name].source + ')(?:[- ]based\\b)?', 'i'),
      'Based in ' + name, evidence => locationEvidence(evidence, name)
    ]),
    [/\b(?:founder,?\s+(?:owner(?:-operator)?),?\s+(?:or )?(?:a )?(?:chief executive|ceo)s?|founders?|co-founders?|owner-operators?)\b|创始人|联合创始人/i,
      'Founder, owner, or CEO', (evidence, _record, phrase) => {
        if (/^co-founders?$/i.test(phrase) || /联合创始人/.test(phrase)) return first(evidence.role, /\bco-founder\b|联合创始人/i);
        if (/^founders?$/i.test(phrase) || /创始人/.test(phrase)) return first(evidence.role, /\bfounder\b|创始人/i);
        if (/^owner-operators?$/i.test(phrase)) return first(evidence.role, /\bowner-operator\b/i);
        return first(evidence.role, /\bfounder\b|\bowner(?:-operator)?\b|\bceo\b|\bchief executive\b|创始人/i);
      }],
    [/\bsmall[ -]business owners?\b|中小企业主/i, 'Small-business owner',
      evidence => first(evidence.role, /\bsmall(?:-| )business own(?:er|s)\b|\bsmall studio owner\b|中小企业主/i)],
    [/\b(?:construction\s+(?:or|and)\s+contracting|construction\s*\/\s*contracting|construction|contracting)\s+(?:firm|company|compan(?:ies)|business|businesses|industry|sector)s?\b|建筑(?:公司|承包)/i,
      'Construction or contracting company', evidence => first(evidence.snippets, /\bconstruction\b|\bconstruction contractors?\b|\bgeneral contractors?\b|\bbuilding contractors?\b|建筑公司|建筑承包/i)],
    [/\b(?:institutional|prime) financing\b|机构融资/i, 'Institutional financing',
      evidence => first(evidence.role, /\bprime financing\b/i) || first(evidence.snippets, /\binstitutional financing\b|financing for institutions|机构融资/i)],
    [/\bstructured lending\b|结构化借贷/i, 'Structured lending',
      evidence => first(evidence.snippets, /\bstructured lending\b|结构化借贷/i)],
    [/\b(?:fund(?:ing)?|financ(?:e|ing)|capital (?:for|to fund))\s+(?:the )?(?:user|customer) acquisition\b|为(?:拉新|获客)融资/i,
      'Funds customer acquisition', evidence => first(evidence.snippets, /\b(?:fund\w*|financ\w*)\b.{0,55}\b(?:user|customer|app) acquisition\b|\bcohort financing\b|获客融资/i)],
    [/\b(?:be )?repaid?\s+from\s+(?:the )?subscriptions(?:\s+that campaign brings in)?\b|\b(?:revenue-linked repayment|repayment tied to (?:subscription|new-user) revenue)\b|订阅回款|获客回款/i,
      'Repayment linked to acquisition revenue', evidence => first(evidence.snippets, /\brepay\w*\b.{0,60}\b(?:revenue|performance|subscriptions?)\b|\b(?:revenue|value|performance)\b.{0,55}\b(?:recover\w*|repay\w*)\b|\brevenue-linked repayment\b|回款/i)],
    [/\bai subscription apps?\b|AI订阅应用/i, 'An AI subscription-app financing case',
      (evidence, record) => record.hasAiAppCase && first(evidence.snippets, /\b(?:subscription|lovi)\b/i)],
    [/\b(?:investment leads?|investors?|capital providers?|funders?)\b|投资人|投资机构/i, 'Investor or funding decision-maker',
      evidence => first(evidence.role, /\b(?:investors?|investment leads?|head of origination|managing director)\b|投资人|投资负责人/i) ||
        first(evidence.snippets, /\b(?:financ\w*|fund\w*)\b.{0,50}\b(?:user|customer) acquisition\b|获客融资/i)],
    [/\b(?:project teams?|project leads?)\b|项目团队|项目负责人/i, 'Project team or lead',
      evidence => first(evidence.role, /\b(?:project|studio)\s+(?:team|lead|founder)\b|项目负责人/i)],
    [/\b(?:technical partners?|potential partners?|collaborators?)\b|技术合伙人|合作伙伴/i, 'Project partner or collaborator',
      evidence => first(evidence.role, /\b(?:co-founder|partner|collaborator)\b|合伙人/i) ||
        first(evidence.snippets, /\bpartners with\b|\bworks with new partners\b|合作伙伴/i)],
    [/\b(?:product )?(?:users|testers|beta participants)\b|(?:产品)?用户|产品测试者/i, 'Product user or tester',
      evidence => first(evidence.role, /\b(?:tester|beta participant)\b|测试者/i) ||
        first(evidence.snippets, /\b(?:test|takes part in).{0,30}(?:tools|product trials?)\b|\bproduct trials?\b|产品测试/i)],
    [/\b(?:led|has|experience)?\s*onboard(?:ed|ing)\s+(?:large |enterprise )customers\b|企业客户.{0,8}(?:引导|上手)/i,
      'Experience onboarding enterprise customers', evidence => first(evidence.snippets, /\bonboard(?:ed|ing)\s+(?:for )?enterprise customers\b|企业客户上手/i)],
    [/\b(?:review(?:ing)?|test(?:ing)?|improv(?:e|ing))\s+(?:our |a |the )?first[- ]run flows?\b|首轮流程/i,
      'Review a first-run flow', evidence => first(evidence.snippets, /\b(?:review\w*|test\w*|onboard\w*)\b.{0,45}\b(?:first[- ]run|onboarding) flows?\b|首轮流程/i)],
    [/\b(?:seeking|looking for|need(?:ing)?|want(?:ing)?) (?:a )?website (?:design(?: or upgrade)?|upgrade|redesign)\b|需要.{0,12}网站(?:设计|升级)/i,
      'Seeking a website design or upgrade', evidence => first(evidence.snippets, /\b(?:seeking|looking for|need\w*|want\w*)\b.{0,32}\b(?:website|web design)\b|需要网站设计/i)],
    [/\btiktok (?:makeup |beauty )?(?:influencers?|creators?)\b|tiktok博主/i, 'TikTok creator or influencer',
      (evidence, record) => safeProfile(record, /^(?:www\.)?tiktok\.com$/i) ||
        first(evidence.snippets, /\btiktok\b.{0,24}\b(?:creator|influencer)\b|tiktok博主/i)],
    [/\b(?:makeup|beauty)(?: (?:content|creators?|influencers?))?\b|美妆/i, 'Makeup or beauty content',
      evidence => first(evidence.snippets, /\b(?:makeup|beauty)\b|美妆/i)],
    [/\b(?:newly|recently)\s*(?:open to|accepting|looking for|seeking)\s+(?:new )?brand (?:deals|partnerships)\b|(?:新近|刚开始).{0,10}品牌合作/i,
      'Recently opened to brand partnerships', evidence => first(evidence.snippets, /\b(?:recently|newly|just)\b.{0,28}\b(?:open to|accepting|seeking|opened to)\b.{0,24}\bbrand (?:deals|partnerships)\b|(?:新近|刚开始).{0,10}品牌合作/i)],
    [/\b(?:open to|accepting|looking for|seeking)\s+(?:new )?brand (?:deals|partnerships)\b|开放品牌合作/i,
      'Publicly open to brand partnerships', evidence => first(evidence.snippets, /\b(?:open to|accepting|seeking)\b.{0,24}\bbrand (?:deals|partnerships)\b|开放品牌合作/i)],
    [/\b(?:ai|machine learning) researchers?\b|人工智能研究员/i, 'AI researcher',
      evidence => first(evidence.role, /\b(?:ai|ml|machine learning) research(?:er| scientist)\b|人工智能研究员/i)],
    [/\b(?:gpu (?:compute )?demand|needs? (?:gpu|graphics) compute|needs? gpu capacity)\b|GPU算力需求/i,
      'GPU compute demand', evidence => first(evidence.snippets, /\b(?:gpu demand|demand for gpu|needs? (?:gpu|graphics)|capacity shortage|GPU compute demand)\b|GPU算力需求/i)],
    [/\b(?:hiring (?:for )?(?:ai|ml) infrastructure|(?:ai|ml) infrastructure hiring)\b|招聘.{0,8}(?:AI|ML)基础设施/i,
      'Hiring for ML infrastructure', evidence => first(evidence.snippets,
        /\b(?:hiring|open roles?)\b.{0,30}\b(?:ai|ml|machine learning) infrastructure\b|招聘.{0,8}(?:AI|ML)基础设施/i)],
    [/\bgpu (?:software|tooling|tools?|optimization|optimisation)\b|GPU(?:软件|工具|优化)/i,
      'GPU software or tooling', evidence => first(evidence.snippets,
        /\bgpu (?:software|tooling|tools?|kernels?|compilers?|optimization|optimisation)\b|GPU(?:软件|工具|优化)/i)],
    [/\b(?:cloud )?gpu (?:compute capacity|compute|capacity)\b|GPU算力/i,
      'GPU compute capacity', evidence => first(evidence.snippets,
        /\b(?:cloud gpus?|gpu (?:rentals?|hosting|instances|capacity))\b|\b(?:provides?|offers?|rents?|supplies?|sells?)\b.{0,35}\bgpu (?:compute|capacity|clusters?)\b|提供GPU算力/i)],
    [/\b(?:ai|ml) infrastructure(?: (?:startups?|companies))?\b|AI基础设施/i, 'AI infrastructure',
      evidence => first(evidence.snippets, /\b(?:ai|ml) infrastructure\b|\bgpu\b.{0,24}\b(?:compute|capacity)\b|\bcloud gpu\b|AI基础设施/i)],
    [/\b(?:for )?model training\b|模型训练/i, 'Supports model training',
      evidence => first(evidence.snippets, /\b(?:model training|training (?:ai |ml |large language )?models|training workloads?)\b|模型训练/i)],
    [/\bai startups?\b|AI初创(?:公司|企业)/i, 'AI startup', evidence => first(evidence.snippets, /\bai startups?\b|AI初创(?:公司|企业)/i)],
    [/\b(?:back\w*|fund\w*|invest\w* in) b2b ai\b|企业级AI投资/i, 'Backs B2B AI',
      evidence => first(evidence.snippets, /\b(?:back\w*|fund\w*|invest\w* in)\b.{0,35}\b(?:b2b ai|enterprise ai)\b|企业级AI投资/i)],
    [/\b(?:understand\w*|experience (?:with|in)|experience working with) subscription revenue\b|熟悉订阅收入/i, 'Experience with subscription revenue',
      evidence => first(evidence.snippets, /\bsubscription revenue\b|\bsubscription financ\w*\b|订阅收入/i)],
    [/\b(?:building|develop\w*|shipping) voice ai tools?\b|开发语音AI/i, 'Builds voice AI tools',
      evidence => first(evidence.snippets, /\b(?:build\w*|develop\w*|shipp\w*|offers?|provides?)\b.{0,30}\b(?:voice ai|speech agents?)\b|开发语音AI/i)],
    [/\bseries\s+a\s*[/&-]\s*b\b|\bseries\s+(?:a|b)\b|[AB]轮/i, value => normalize(value),
      (evidence, _record, value) => {
        const stage = value.match(/\bseries\s+([ab])\b/i)?.[1];
        return first(evidence.snippets, /\bseries\s+a\s*[/&-]\s*b\b/i.test(value)
          ? /\bseries\s+(?:a|b)\b/i : stage ? new RegExp('\\bseries\\s+' + stage + '\\b', 'i') : /[AB]轮/);
      }]
  ];

  const prefix = /^(?:(?:can you |could you |please |help me )?find(?: me)?|(?:i['’]m |i am )?looking for|i need to find|i need)\s+|^(?:我想找|我需要找|帮我找|帮我搜|找一下)/i;
  const auxiliary = new Set(('a an the of and or in at to with from that who has have having can could would for by on someone ' +
    'person people firm firms company companies local business businesses tool tools founders looking need wants other ' +
    'up into while currently relevant relevantly supporting supports use using used provide provides offers offering ' +
    'building build be been that works work working team something help should please show me our this these experience').split(' '));
  function tokens(value) {
    return (value.match(/[\p{L}\p{N}]+/gu) || [])
      .map(word => word.toLowerCase()).filter(word => !auxiliary.has(word));
  }

  function sentence(value) {
    const clean = normalize(value).replace(/^[,;，；:：. ]+|[,;，；:：. ]+$/g, '');
    return clean ? clean[0].toUpperCase() + clean.slice(1) : '';
  }

  function affiliationCriterion(value) {
    const text = sentence(normalize(value).replace(prefix, '').replace(/^(?:(?:a|an|the)\s+)?(?:current\s+)?/i, ''));
    const match = text.match(/^(.+?)\s+at\s+(.+?)(?:\s+(?:(?:who|whose|that)\s+|with\s+(?=(?:experience|expertise|a background|a track record)\b))(.+))?$/i);
    if (!match) return null;
    const [, subject, organization, qualification] = match;
    const title = /\b(?:directors?|founders?|partners?|principals?|presidents?|investors?|managers?|leads?|engineers?|researchers?|scientists?|officers?|analysts?|associates?|consultants?|developers?|designers?|specialists?|executives?|ceo|cto|cfo|coo|head of .+)$/i;
    if (title.test(subject)) return { role: subject, organization, qualification };
    if (!/^[\p{L}][\p{L}'’.-]*(?:\s+[\p{L}][\p{L}'’.-]*){1,4}$/u.test(subject)) return null;
    return { name: subject, organization, qualification };
  }

  function employmentText(value) {
    return normalize(value).replace(/\s+/g, ' ').replace(/[.!?]$/, '').toLowerCase();
  }

  function employmentRoleMatches(role, evidence, record) {
    const title = value => employmentText(value).replace(/\b(director|founder|partner|principal|president|investor|manager|lead|engineer|researcher|scientist|officer)s$/i, '$1');
    if (title(role) === title(record.role)) return true;
    if (/\b(?:former(?:ly)?|previous(?:ly)?)\b|\bex-|前任/i.test(record.role)) return false;
    const verify = verificationFor(role);
    if (!verify?.({ ...evidence, role: statements(record.role), snippets: [] }, record)) return false;
    if (!/^(?:managing director|head of origination)$/i.test(title(record.role))) return true;
    return Boolean(verify({ ...evidence, role: [] }, record));
  }

  function findPattern(pattern, text) {
    const expression = new RegExp(pattern.source, pattern.flags.replace('g', ''));
    return expression.exec(text)?.[0] || '';
  }

  function takeRule(rules, match, text, output) {
    const part = findPattern(match, text);
    if (!part) return text;
    output.push(typeof rules === 'function' ? rules(part) : rules);
    return text.replace(new RegExp(match.source, match.flags.replace('g', '') + 'g'), ' ');
  }

  function clauses(text, { entity } = {}) {
    let pending = normalize(text).replace(prefix, '');
    const affiliation = entity !== 'company' && affiliationCriterion(pending);
    if (affiliation) {
      const identity = sentence((affiliation.role || affiliation.name) + ' at ' + affiliation.organization);
      return affiliation.qualification ? [identity, ...clauses(affiliation.qualification, { entity })] : [identity];
    }
    const output = [];
    if (/\bpublication\b|\bpublish(?:ed|ing)?\b|发表/i.test(pending) && /\bneurips\b|\bicml\b|\bllm reasoning\b/i.test(pending)) {
      const award = pending.match(/(?:publications?|(?:who\s+)?publish(?:ed|ing)?)\b.*$/i)?.[0];
      if (award) {
        output.push(sentence(award.replace(/^who\s+/i, '')));
        pending = pending.slice(0, pending.indexOf(award));
      }
    }
    for (const [pattern, label] of lexicalRules) {
      if (entity === 'company' && label === 'Founder, owner, or CEO') continue;
      if (label === 'Makeup or beauty content' && /\btiktok\s+(?:makeup|beauty)\s+(?:influencers?|creators?)\b/i.test(text)) {
        output.push(label);
        continue;
      }
      pending = takeRule(label, pattern, pending, output);
    }
    const followers = pending.match(followerLimit);
    if (followers) {
      const [, comparison, amount, unit] = followers;
      const target = Number(amount.replaceAll(',', '')) * ({ k: 1e3, m: 1e6 }[unit.toLowerCase()] || 1);
      if (Number.isFinite(target)) {
        output.push(sentence((comparison || 'at least') + ' ' + target.toLocaleString('en-US') + ' followers'));
        pending = pending.replace(followers[0], ' ');
      }
    }
    const remainder = sentence(pending.replace(/\s+/g, ' ').trim()
      .replace(/\b(?:that |who )?i could work with\b|\bfor an ai product\b/gi, '')
      .replace(/^(?:(?:a|an|and|with|or|who|that|in|for|to)\b[ ,]*|[, ]+)+/i, '')
      .replace(/(?:\b(?:a|an|and|with|or|who|that|in|for|to)\b[ ,]*|[, ]+)+$/i, ''));
    if (tokens(remainder).length || !output.length) output.push(remainder || sentence(text));
    return [...new Set(output.filter(Boolean))];
  }

  function create(request, options = {}) {
    const preferred = /(?:[,;，；]\s*)?(?:\b(?:preferably|ideally|nice to have|a bonus if|bonus if|preferred)\b|最好|优先|加分项)\s*[:：]?\s*/i;
    const requiredMarker = /^(?:(?:(?:and|but)\s+)?(?:(?:they|candidates?)\s+)?(?:must|only)\s+|(?:required|hard requirement)\s*:\s*|(?:但[是也]?)?(?:必须|务必|硬性要求|仅限|只考虑)\s*[:：]?\s*)/i;
    const newClause = /\r?\n|[;；。！？]|[.!?](?=\s+[A-Z])|\s+(?=(?:[Aa]nd|[Bb]ut)\s+(?:(?:they|candidates?)\s+)?must\b)|[，,]\s*(?=(?:但[是也]?)?(?:必须|务必|硬性要求|仅限|只考虑))/;
    const parts = normalize(request).split(preferred);
    const conditions = new Map();
    parts.forEach((part, i) => {
      for (const value of part.split(newClause)) {
        const fragment = normalize(value);
        if (!fragment) continue;
        const preserveExact = /\b(?:exclude|avoid|must not|without|no)\s+|排除|不要|不能/i.test(fragment);
        const required = i === 0 || requiredMarker.test(fragment);
        const content = preserveExact ? fragment : fragment.replace(requiredMarker, '');
        for (const text of preserveExact ? [sentence(content.replace(prefix, ''))] : clauses(content, options)) {
          const key = text.toLowerCase();
          if (text && (!conditions.has(key) || required)) conditions.set(key, { text, required });
        }
      }
    });
    return [...conditions.values()].map((row, i) => ({ id: 'criterion-' + (i + 1), ...row }));
  }

  function publicationEvidence(text, record) {
    const requested = /\bneurips\b|\bicml\b|\bllm reasoning\b/i;
    if (!requested.test(text) || !Array.isArray(record.publications)) return '';
    const hasVenue = /\bneurips\b|\bicml\b/i.test(text);
    const allowedVenues = text.match(/\b(?:neurips|icml)\b/gi)?.map(venue => venue.toLowerCase()) || [];
    const paper = record.publications.find(candidate => {
      if (!candidate || typeof candidate !== 'object') return false;
      if (hasVenue && !allowedVenues.includes(normalize(candidate.venue).toLowerCase())) return false;
      if (/\bllm reasoning\b/i.test(text) && !/\b(?:llm|large language model)\b.*\breasoning\b|\breasoning\b.*\b(?:llm|large language model)\b/i.test([candidate.title, candidate.topic].join(' '))) return false;
      if (/\b(?:past|last) year\b/i.test(text)) {
        const date = new Date(candidate.date).valueOf();
        const yearAgo = new Date();
        yearAgo.setFullYear(yearAgo.getFullYear() - 1);
        if (!Number.isFinite(date) || date < yearAgo.valueOf() || date > Date.now()) return false;
      }
      return Boolean(candidate.title);
    });
    return paper ? [paper.title, paper.venue, paper.date].filter(Boolean).join(' · ') : '';
  }

  function normalizedLiteral(text) {
    return normalize(text).toLowerCase().replace(/\bonboard(?:ed|ing)\b/g, 'onboard')
      .replace(/\b(customer|user|app|test|idea|tool)s\b/g, '$1');
  }

  function literalEvidence(text, evidence, record) {
    if (/\bpublication\b|\bpublish(?:ed|ing)?\b|发表/i.test(text) && /\bneurips\b|\bicml\b|\bllm reasoning\b/i.test(text)) {
      return publicationEvidence(text, record);
    }
    const count = text.match(followerLimit);
    if (count) {
      const [, comparison, amount, unit] = count;
      const target = Number(amount.replaceAll(',', '')) * ({ k: 1e3, m: 1e6 }[unit.toLowerCase()] || 1);
      if (!Number.isFinite(record.followers) || !Number.isFinite(target)) return '';
      const passes = {
        'at most': record.followers <= target,
        'less than': record.followers < target,
        under: record.followers < target,
        'more than': record.followers > target,
        over: record.followers > target,
        exactly: record.followers === target
      }[comparison?.toLowerCase()] ?? record.followers >= target;
      if (!passes) return '';
      const remainder = text.replace(count[0], '');
      return tokens(remainder).length && !literalEvidence(remainder, evidence, record) ? '' : record.followers + ' followers recorded';
    }
    if (/\b(?:exclude|avoid|must not|without|no)\s+|排除|不要|不能/i.test(text)) return '';
    const alternatives = normalizedLiteral(text).split(/\bor\b|或者|或/);
    for (const alternative of alternatives) {
      const expected = tokens(alternative);
      if (!expected.length) continue;
      const match = evidence.snippets.find(value => {
        const available = new Set(tokens(normalizedLiteral(value)));
        return expected.every(term => available.has(term));
      });
      if (match) return match;
    }
    return '';
  }

  function verificationFor(text) {
    for (const [pattern, label, verify] of lexicalRules) {
      const match = findPattern(pattern, text);
      if ((match && normalizedLiteral(match) === normalizedLiteral(text)) ||
          (typeof label === 'string' && normalizedLiteral(label) === normalizedLiteral(text))) {
        return (evidence, record) => verify(evidence, record, match || text);
      }
    }
    return null;
  }

  function checkText(text, evidence, record) {
    if (/\b(?:exclude|avoid|must not|without|no)\s+|排除|不要|不能/i.test(text)) return '';
    const affiliation = record.kind !== 'company' && affiliationCriterion(text);
    if (affiliation) {
      const subject = affiliation.name ? record.name : record.role;
      if (employmentText(affiliation.organization) !== employmentText(record.organization) ||
          (affiliation.name ? employmentText(affiliation.name) !== employmentText(subject)
            : !employmentRoleMatches(affiliation.role, evidence, record))) return '';
      const fact = subject + ' at ' + record.organization;
      if (!affiliation.qualification) return fact;
      const qualification = checkText(affiliation.qualification, evidence, record);
      return qualification ? fact + ' · ' + qualification : '';
    }
    if (record.kind !== 'company' && record.name && employmentText(text) === employmentText(record.name)) return record.name;
    const direct = verificationFor(text);
    if (direct) return direct(evidence, record);
    const parts = clauses(text, { entity: record.kind });
    const matches = parts.map(part => {
      const verify = verificationFor(part);
      return verify ? verify(evidence, record) : literalEvidence(part, evidence, record);
    });
    return matches.length && matches.every(Boolean) ? [...new Set(matches)].join(' · ') : '';
  }

  function evaluate(criteria, recordEvidence) {
    const record = recordEvidence ?? {};
    const evidence = sourceText(record);
    const checks = (criteria || []).map(row => {
      const role = normalize(record.role);
      const requestedTeam = employmentText(row.text);
      const directTeam = requestedTeam && (' ' + employmentText(role) + ' ').includes(' ' + requestedTeam + ' ');
      const snippet = row.id === 'team-scope' ? (directTeam ? role : '') : checkText(row.text, evidence, record);
      const state = snippet ? 'supported' : 'unverified';
      return snippet ? { ...row, state, evidence: snippet } : { ...row, state };
    });
    const supported = checks.filter(check => check.state === 'supported');
    return {
      matches: checks.length > 0 && checks.every(check => !check.required || check.state === 'supported'),
      checks,
      score: supported.length
    };
  }

  window.TwinPeopleCriteria = Object.freeze({ create, evaluate });
})();
