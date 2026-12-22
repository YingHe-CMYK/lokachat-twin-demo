/* In-chat outreach review. No account access or sending is performed here. */
(() => {
  const verifiedRequest = 'I’m looking for someone who can fund user acquisition for an AI subscription app and be repaid from the subscriptions that campaign brings in.';
  const contacts = {
    cashflow: {
      name: 'Mark Loranger',
      role: 'CEO',
      organization: 'Braavo Capital',
      profile: 'https://www.linkedin.com/in/markloranger',
      avatarUrl: 'https://www.getbraavo.com/wp-content/images/Mark_Loranger.png',
      avatarSource: 'https://www.getbraavo.com/cc2018/',
      roleSource: 'https://www.prnewswire.com/news-releases/braavo-capital-commits-over-60mm-to-ua-cohort-financing-facilities-302915373.html',
      source: 'https://www.getbraavo.com/blog/how-lovi-used-ua-cohort-financing-to-triple-ad-spend-without-tying-up-equity/',
      sourceLabel: 'Braavo’s Lovi case study',
      teamChannels: [{
        name: 'Email', url: 'mailto:support@getbraavo.com', label: 'Braavo team',
        source: 'https://support.getbraavo.com/en/articles/3901422-how-much-funding-can-i-receive'
      }],
      evidence: 'Braavo financed Lovi’s user acquisition, tying repayment to the revenue from the group of customers each campaign brought in.',
      match: 'Braavo ties acquisition financing to new subscription revenue.',
      fit: 'Exact case',
      reason: 'Financed Lovi’s AI app',
      roleGroup: 'chief-executive',
      hasAiAppCase: true,
      draft: 'Hi Mark, I saw how Braavo financed Lovi’s user acquisition. We’re exploring funding for an AI app, repaid from the subscriptions one campaign brings in. Who on your team should I speak with?',
      previousDraft: 'Hi Mark, I read Braavo’s case study on funding user acquisition for Lovi. At Loka, we’re looking for a financing partner for an AI subscription app. The idea is to fund one acquisition campaign and repay from the subscriptions it generates. Is that a fit for your team, and who should we speak with about the initial criteria?'
    },
    pvx: {
      name: 'Jeff Cohen',
      role: 'Head of Origination',
      organization: 'PvX Partners',
      profile: 'https://www.linkedin.com/in/jeff-cohen-29930455',
      avatarUrl: 'https://esportsta.org/wp-content/uploads/2021/08/1516851660255.jpeg',
      avatarSource: 'https://esportsta.org/esportsnext-2021-fall/speakers/',
      roleSource: 'https://pvxpartners.com/team',
      source: 'https://pvxpartners.com/faq',
      sourceLabel: 'PvX cohort financing',
      teamChannels: [{
        name: 'Email', url: 'mailto:info@pvxpartners.com', label: 'PvX partnerships',
        source: 'https://pvxpartners.com/media'
      }],
      evidence: 'PvX describes funding user acquisition with repayment tied to the performance of the new users acquired during the financing period.',
      match: 'PvX finances consumer app acquisition against new-user revenue.',
      fit: 'Related fit',
      reason: 'New-user cohort financing',
      roleGroup: 'origination',
      draft: 'Hi Jeff, I saw that PvX funds acquisition for consumer apps against new-user revenue. We’re exploring a similar setup for an AI subscription app. Are you the right person to ask about initial eligibility?'
    },
    catalyst: {
      name: 'Pranav Singhvi',
      role: 'Managing Director',
      organization: 'General Catalyst',
      profile: 'https://www.linkedin.com/in/pranavsinghvi',
      avatarUrl: 'https://cdn.prod.website-files.com/69df4e62ff62d7b5568fc591/69df4e62ff62d7b5568fcd7a_Pranav%2520Singvhi4x5-p-500.jpg',
      avatarSource: 'https://www.generalcatalyst.com/team/pranav-singhvi',
      avatarCrop: 'inset(0.9% 11% 43.6% 17%)',
      publicEmail: 'psinghvi@generalcatalyst.com',
      roleSource: 'https://www.generalcatalyst.com/team/pranav-singhvi',
      source: 'https://www.generalcatalyst.com/stories/the-unbundling-of-growth-equity',
      sourceLabel: 'Customer Value financing strategy',
      evidence: 'Singhvi co-authored the description of a strategy that funds customer acquisition and recovers its investment from the resulting customer value.',
      match: 'Written a growth financing strategy linked to the value of newly acquired customers.',
      fit: 'Related fit',
      reason: 'Customer value financing',
      roleGroup: 'investment',
      draft: 'Hi Pranav, I read your piece on funding customer acquisition against the value those customers generate. We’re exploring a similar structure for an AI subscription app. Would your team review this type of opportunity?'
    },
    coinbase: {
      name: 'Matt Boyd',
      role: 'Head of Prime Financing',
      organization: 'Coinbase Institutional',
      profile: 'https://www.linkedin.com/in/matt-boyd-b871b51/',
      avatarUrl: 'https://financialwomensf.org/assets/images/2023-images/Matt-Boyd.jpg',
      avatarSource: 'https://financialwomensf.org/2023-crypto-is-here-to-stay',
      roleSource: 'https://www.coinbase.com/institutional/about',
      source: 'https://www.linkedin.com/posts/matt-boyd-b871b51_the-next-wave-of-institutional-crypto-is-activity-7391190044599906304-71HG',
      sourceLabel: 'Original LinkedIn post',
      teamChannels: [{
        name: 'X', url: 'https://x.com/CoinbaseInsto', label: 'Coinbase Institutional',
        source: 'https://help.coinbase.com/en/coinbase/other-topics/other/is-coinbase-present-on-social-media'
      }],
      evidence: 'He wrote about structured lending and collateral management at Coinbase Prime and invited people exploring institutional financing to message him.',
      match: 'Leads financing for institutions at Coinbase Prime.',
      fit: 'Role match',
      reason: 'Leads institutional financing',
      roleGroup: 'financing',
      draft: 'Hi Matt, I read your post on financing at Coinbase Prime. Would your team be the right place to discuss an institutional financing partnership?',
      previousDraft: 'Hi Matt, I saw your post about structured lending and collateral management at Coinbase Prime. I’m looking for the right person to speak with about an institutional financing partnership. Would your team be the right place to start?'
    }
  };
  function contactMatch(contact) {
    const checks = contact.review?.checks || [];
    const supported = checks.filter(check => check.state === 'supported');
    return {
      supported: supported.length,
      total: checks.length,
      label: checks.length ? supported.length + ' / ' + checks.length + ' criteria' : (contact.fit || ''),
      reason: supported[0]?.text || contact.reason || contact.match || '',
      checks
    };
  }

  function linkedInProfilePath(profile) {
    if (typeof profile !== 'string') return '';
    try {
      const url = new URL(profile);
      const isLinkedIn = url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com');
      if (url.protocol !== 'https:' || !isLinkedIn || !/^\/in\/[^/]+\/?$/i.test(url.pathname)) return '';
      return url.pathname.replace(/\/$/, '').toLowerCase();
    } catch {
      return '';
    }
  }

  function publicCatalogUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password && !url.port ? url.href : '';
    } catch {
      return '';
    }
  }

  function seedInvestorEntries() {
    return window.TwinPeopleCollections?.find(collection => collection.id === 'seed-investors')?.entries || [];
  }

  function seedInvestorPerson(entry, research, target = 'person', goal = '') {
    const direct = target === 'person';
    const person = research?.person;
    if (!entry?.rank || !entry.name || !research || (!direct && target !== 'team') || (direct && !person?.name)) return null;
    const name = direct ? person.name : entry.name + ' team';
    const identity = direct ? name.toLowerCase() : 'team';
    const linkedin = direct && linkedInProfilePath(person.linkedin) ? publicCatalogUrl(person.linkedin) : '';
    const address = typeof research.email?.address === 'string' ? research.email.address.trim() : '';
    const publicAddress = /^[^\s@<>()\[\],;:"\\/?#]+@(?:[\w-]+\.)+[a-z\d-]+$/i.test(address || '') ? address : '';
    const email = (direct ? research.email?.kind === 'direct' : research.email?.kind === 'team') ? publicAddress : '';
    if (!direct && !email) return null;
    const publicMailto = publicAddress ? 'mailto:' + encodeURIComponent(publicAddress).replace('%40', '@') : '';
    const teamChannels = direct && publicMailto && research.email?.kind === 'team'
      ? [{ name: 'Email', url: publicMailto, label: 'Firm inbox', source: publicCatalogUrl(research.email.source) }] : [];
    const roleSource = direct ? publicCatalogUrl(person.profile) : publicCatalogUrl(research.site);
    const avatarSource = direct ? publicCatalogUrl(person.avatarSource) : '';
    const avatarUrl = avatarSource ? publicCatalogUrl(person.avatar) : '';
    const source = direct ? publicCatalogUrl(person.evidence) || roleSource : publicCatalogUrl(research.site);
    const sourceLabel = direct ? 'Investment evidence' : 'Firm website';
    const links = [
      ['Firm website', publicCatalogUrl(research.site)],
      [research.applyLabel || 'Apply for funding', publicCatalogUrl(research.apply)],
      ['Official profile', direct ? roleSource : ''],
      [sourceLabel, source],
      [research.email?.kind === 'team' ? 'Firm inbox source' : 'Public email source',
        publicAddress ? publicCatalogUrl(research.email.source) : ''],
      ['Photo source', avatarUrl && avatarSource !== roleSource ? avatarSource : '']
    ];
    const evidence = direct ? person.reason || '' : 'Public firm inbox for ' + entry.name + '.';
    const draftSeed = direct
      ? `Hi ${name.split(' ')[0]}, I came across your investment work at ${entry.name}. I’d like to see whether our project fits your early-stage investing focus. Would you be open to a short introduction?`
      : `Hi ${name}, could you point me to the right person to share an early-stage project with? I’d like to see whether our project fits your current investment focus.`;
    const channels = [];
    if (linkedin) channels.push({ name: 'LinkedIn', url: linkedin });
    if (email) channels.push({ name: 'Email', url: publicMailto });
    return {
      key: 'seed-investor:' + entry.rank + ':' + identity, name, role: direct ? person.role : 'Firm inbox',
      organization: entry.name, profile: linkedin, platform: email ? 'Email' : linkedin ? 'LinkedIn' : 'Message',
      goal: goal || ('Contact a seed investor at ' + entry.name), purpose: 'investors', draftSeed,
      evidence, source, sourceLabel, roleSource, avatarUrl, avatarSource, avatarCrop: avatarUrl ? person.avatarCrop : '',
      links: [...new Map(links.filter(([, url]) => url).map(link => [link[1], link])).values()],
      channels, teamChannels, ...(email ? { email } : {})
    };
  }

  function publicCatalog() {
    const ranked = seedInvestorEntries().flatMap(entry => {
      const person = seedInvestorPerson(entry, window.TwinInvestorContacts?.[entry.rank]);
      if (!person) return [];
      return [{
        ...person, id: person.key, seedInvestorRank: entry.rank, reason: person.evidence,
        background: person.evidence, evidence: person.evidence,
        platform: person.profile ? 'LinkedIn' : person.platform, publicEmail: person.email || ''
      }];
    });
    return [...Object.entries(contacts).map(([id, contact]) => ({ id, ...contact })), ...ranked];
  }

  function findVerifiedPortrait(profile) {
    const path = linkedInProfilePath(profile);
    if (!path) return null;
    const contact = Object.values(contacts).find(item => linkedInProfilePath(item.profile) === path);
    if (contact?.avatarSource && contact.avatarUrl) return { url: contact.avatarUrl, crop: contact.avatarCrop };
    const firm = Object.values(window.TwinInvestorContacts || {}).find(({ person }) =>
      person?.avatarSource && person.avatar && linkedInProfilePath(person.linkedin) === path
    );
    return firm ? { url: firm.person.avatar, crop: firm.person.avatarCrop } : null;
  }

  function verifiedPortraitFor(profile) {
    return findVerifiedPortrait(profile)?.url || '';
  }

  function verifiedPortraitCropFor(profile) {
    return findVerifiedPortrait(profile)?.crop || '';
  }

  function initialDraftFor(contact, goal) {
    if (contact.id === 'coinbase') {
      if (/\b(?:collateral|margin)\b|抵押|保证金/i.test(goal)) {
        return contact.draft.replace('an institutional financing partnership', 'institutional collateral management');
      }
      return /\b(?:financ\w*|lend\w*|borrow\w*)\b|融资|借贷/i.test(goal) ? contact.draft : '';
    }
    const financing = /\b(?:fund\w*|financ\w*|repay\w*)\b|融资|出资|回款/i.test(goal);
    const acquisition = /\b(?:acquisition|acquir\w*|growth)\b|获客|拉新/i.test(goal);
    const describesApp = /\bAI(?:-powered)?\s+(?:subscription\s+|consumer\s+|mobile\s+)?app(?:lication)?s?\b|(?:AI|人工智能)\s*(?:订阅)?应用/i.test(goal);
    if (financing && acquisition && describesApp) return contact.draft;
    if (!financing || !acquisition) return '';
    const firstName = contact.name.split(' ')[0];
    return `Hi ${firstName}, could I ask about ${contact.organization}’s approach to funding customer acquisition? I’d like to understand what makes a campaign eligible for financing.`;
  }

  function conversationPerson(contact, goal) {
    if (contact.seedInvestorRank) {
      const entry = seedInvestorEntries().find(person => person.rank === contact.seedInvestorRank);
      const person = seedInvestorPerson(entry, window.TwinInvestorContacts?.[contact.seedInvestorRank], 'person', goal);
      return person && { ...person, match: { ...contactMatch(contact), reason: person.evidence } };
    }
    const draftSeed = initialDraftFor(contact, goal);
    const email = contact.publicEmail?.trim();
    const links = [['Verify role', contact.roleSource], [contact.sourceLabel, contact.source]];
    if (contact.avatarSource && contact.avatarSource !== contact.roleSource) links.push(['Photo source', contact.avatarSource]);
    const teamChannels = contact.teamChannels || [];
    for (const route of teamChannels) {
      if (route.source && !links.some(([, url]) => url === route.source)) links.push([route.label + ' contact source', route.source]);
    }
    return {
      key: 'linkedin:' + contact.profile.replace(/\/$/, ''), name: contact.name, role: contact.role,
      organization: contact.organization, profile: contact.profile, platform: 'LinkedIn', goal, draftSeed,
      avatarUrl: contact.avatarUrl || '', evidence: contact.evidence, source: contact.source, links, teamChannels,
      match: contactMatch(contact), ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '') ? { email } : {})
    };
  }

  function importTimeline(session, workbench) {
    for (const attempt of session.attempts) {
      const id = attempt.contactId || 'coinbase';
      if (!contacts[id]) continue;
      const person = conversationPerson({ ...contacts[id], id }, attempt.goal || '');
      const thread = workbench.ensure(person);
      const prefix = attempt.searchId || id + '-' + attempt.startedAt;
      if (attempt.sent && attempt.draft) workbench.log(person, { id: prefix + '-sent', direction: 'sent',
        text: attempt.draft, channel: 'LinkedIn', at: attempt.sentAt }, true);
      const reply = attempt.reply;
      if (reply && !reply.sample) workbench.log(person, { id: reply.id || prefix + '-reply',
        direction: 'received', text: reply.text, channel: 'LinkedIn', at: reply.at, kind: reply.kind }, true);
      if (!attempt.sent && attempt.draft && !thread.records.length && !thread.draft) {
        thread.draft = { text: attempt.draft, approved: attempt.approved, purpose: thread.purposes[0], channel: 'LinkedIn' };
        workbench.save();
      }
    }
  }

  function matchRequest(text) {
    const value = text.normalize('NFKC').toLowerCase();
    const financing = /\b(?:financ\w*|fund\w*|lend\w*|credit|collateral|capital)\b|融资|出资|资金方|借贷|信贷/.test(value);
    if (!financing) return [];
    const excluded = company => new RegExp('(?:not|except|exclud(?:e|ing)|without|avoid|不要|排除|除了)\\s*' + company, 'i').test(value);
    const named = [];
    if (/\bcoinbase\b|币贝/.test(value) && !excluded('coinbase')) named.push('coinbase');
    if (/\bbraavo\b/.test(value) && !excluded('braavo')) named.push('cashflow');
    if (/\bpvx\b/.test(value) && !excluded('pvx')) named.push('pvx');
    if (/\bgeneral catalyst\b/.test(value) && !excluded('general catalyst')) named.push('catalyst');
    if (named.length) return named;
    const app = /\b(?:ai|app\w*|saas|subscription\w*)\b|应用|订阅|产品/.test(value);
    const cashflow = /\b(?:cash[ -]?flow|subscription revenue|recurring revenue|acquisition|cohort)\b|现金流|订阅回款|订阅收入|获客|回款/.test(value);
    const explicitlyNamedCompany = /\b(?:at|with|from)\s+(?!AI\b|SaaS\b)[A-Z][\p{L}\d&]+/u.test(text);
    if (!app || !cashflow || explicitlyNamedCompany) return [];
    return [['cashflow', 'braavo'], ['pvx', 'pvx'], ['catalyst', 'general catalyst']]
      .filter(([, name]) => !excluded(name)).map(([id]) => id);
  }

  function isNamedContactRequest(text, privateContacts = () => []) {
    const target = text.normalize('NFKC').trim().match(/^(?:(?:please |help me )?find(?: me)?|(?:i['’]m |i am )?looking for)\s+(.+)$/i)?.[1]?.toLowerCase();
    if (!target) return false;
    const startsWithName = ({ name }) => {
      if (!name) return false;
      const plain = name.normalize('NFKC').toLowerCase();
      return target === plain || (target.startsWith(plain) && /^[\s.,?!]/u.test(target.slice(plain.length)));
    };
    return Object.values(contacts).some(startsWithName)
      || seedInvestorEntries().some(entry => startsWithName(window.TwinInvestorContacts?.[entry.rank]?.person || {}))
      || privateContacts().some(startsWithName);
  }

  function requestedFilters(goal) {
    const role = /\b(?:head of origination|origination lead)\b|(?:项目拓展|融资获客)负责人/i.test(goal) ? 'origination'
      : /\b(?:chief executive|ceo)\b|首席执行官/i.test(goal) ? 'chief-executive'
      : /\b(?:managing director|investment lead)\b|投资负责人|董事总经理/i.test(goal) ? 'investment'
      : /\b(?:head of prime financing|prime financing lead)\b|机构融资负责人/i.test(goal) ? 'financing' : '';
    const exactCase = /\b(?:only|must|require|need).{0,30}\b(?:prior|previous|verified|documented|direct)\b.{0,35}\b(?:ai (?:app|subscription)|(?:funding|financing) case)\b|(?:只要|必须|仅限|要有).{0,24}(?:AI.{0,20}案例|(?:投过|做过|资助过).{0,12}AI|(?:可核实|公开|已验证).{0,10}案例)/i.test(goal);
    return { role, company: '', exactCase };
  }

  function criteriaFor(session) {
    const search = session.search;
    const institutional = search.ids.every(id => id === 'coinbase');
    const goal = search.goal;
    const conditions = [];
    if (institutional) conditions.push('Prime financing');
    if (/\bai\b|人工智能/i.test(goal) && /\b(?:app|subscription)\b|订阅|应用/i.test(goal)) {
      conditions.push(/subscription|订阅/i.test(goal) ? 'AI subscription app' : 'AI app');
    }
    if (!institutional && /\b(?:repay\w*|repaid|cohort|cash[ -]?flow|revenue)\b|回款|现金流|营收|收入/i.test(goal)) {
      conditions.push('Revenue-linked repayment');
    }
    const checks = [];
    if (/[$€£¥]|\b\d+\s*(?:k|m|mm|million)\b|\d+(?:万|亿)|额度|金额/i.test(goal)) checks.push('amount');
    if (/\b\d+\s*(?:days|weeks)\b|\d+(?:天|周)|到账/i.test(goal)) checks.push('timing');
    if (/\b(?:europe|asia|uk|us only|singapore|canada)\b|地区|地域|欧洲|美国|新加坡/i.test(goal)) checks.push('location');
    if (/\b(?:arr|mrr)\b|最低收入/i.test(goal)) checks.push('revenue threshold');
    return {
      goal: institutional ? 'Institutional financing' : 'Fund customer acquisition',
      conditions,
      unverified: checks.length ? 'Confirm ' + checks.join(', ') + ' and eligibility before outreach.' : 'Eligibility and terms still need confirmation.'
    };
  }

  function allCandidates(session) {
    const ids = session.search?.ids || [];
    if (!ids.length) return [];
    const catalog = new Map(publicCatalog().map(row => [row.id, row]));
    return ids.flatMap(id => catalog.has(id) ? [catalog.get(id)] : []);
  }

  function candidates(session) {
    const search = session.search;
    if (!search) return [];
    const filters = search.filters || requestedFilters(search.goal);
    return allCandidates(session).filter(person =>
      (!filters.role || person.roleGroup === filters.role) &&
      (!filters.company || person.organization === filters.company) &&
      (!filters.exactCase || person.hasAiAppCase));
  }

  function ownerRequest(clauses) {
    const terms = /\b(?:valuations?|term sheets?|(?:investment|deal|financing|payment|equity|contract) terms?|pre[ -]money|post[ -]money|equity stakes?|(?:(?:annual|yearly|monthly|enterprise|subscription|renewal|per-seat)\s+){0,2}(?:prices?|pricing|fees?))\b|估值|条款|合同条件|股权比例|年度报价|年[度]?价格|年费|月费|报价|价格/gi;
    const records = /\b(?:(?:private|confidential|internal|unredacted|unpublished|non[ -]?public)\s+(?:(?:customer|client|employee|financial|company)\s+){0,2}(?:records?|logs?|data|details|exports?|lists?|financials?|financial statements?|cap tables?|payroll|bank statements?|documents?)|(?:raw|customer-level|client-level)\s+(?:customer\s+)?(?:records?|logs?|data|exports?)|(?:bank account|payment card) details|tax returns|payroll records?)\b|(?:内部|机密|保密|私人|非公开|未公开|未披露|未脱敏|原始)(?:的)?(?:客户名单|客户资料|客户数据|个人资料|记录|数据|财务报表|财务数据|股权结构|工资记录|流水)|银行账号|工资记录/gi;
    const request = /[?？]|\b(?:what|which|how much|would you|could you|can you|please|share|confirm|tell (?:me|us)|(?:we|i) (?:need|want|would like))\b|请|能否|麻烦|需要知道|多少|是什么/i;
    const commitment = /\b(?:agree to|commit to|negotiate|confirm|accept)\b.{0,45}\b(?:valuation|terms|price|payment|investment|equity)\b|\b(?:can|could|would) you (?:do|accept|commit to)\s+[$€£¥]\s*\d|(?:确认|谈|确定).{0,8}(?:价格|估值|额度|条款)/i;
    const signature = /\b(?:sign|execute)\b.{0,35}\b(?:nda|agreement|contract|term sheet)\b|签署.{0,10}(?:协议|合同|条款)/i;
    const specificTerms = /\b(?:what|which)\s+(?:[\w-]+\s+){0,2}terms\b.{0,50}\b(?:accept|offer|agree|consider)\b|条款.{0,12}(?:是什么|什么|多少|接受)/gi;
    const publicInfo = /\b(?:public(?:ly available)?|published)\s+(?:official\s+)?(?:pricing (?:page|guide|sheet)|price (?:list|sheet)|terms of service)\b|\b(?:blank|sample) term sheet(?: template)?\b|公开(?:的)?(?:价目表|定价页|定价指南|服务条款)/gi;
    const discussion = /\b(?:discuss(?:ing)?|(?:talk|chat|speak)(?:ing)? about)\b(?:\s+(?:the|our|your|these|those|current|proposed))*\s*$|(?:讨论|聊一下|聊聊|谈谈)(?:一下|你们的|贵司的)?\s*$/i;
    const excluded = /\b(?:no need to|no need for|do not|don['’]t|not asking for|not|except|without|excluding)\b(?:[\s-]+[\p{L}]+){0,5}[\s-]*$|(?:不用|不必|不需要|无需|不要|请勿|不要求)[^,，:：]{0,18}$/iu;
    const unresolved = /^(?:(?:(?:can|could|would) you (?:please )?|please )(?:send|share|provide|confirm)(?: (?:it|this|that|them|these|something|one thing|(?:a few|more) details))?(?: over)?(?: first| before (?:the|our) (?:call|meeting))?|(?:能否|能不能|能|可以|请|麻烦)(?:先)?(?:发|给|提供|确认)(?:我|我们)?(?:一下|一份|份|下|这些|这个)?(?:吗|么)?)[.!?。！？]?$/i;
    const topics = [records, terms, specificTerms];

    for (const [index, original] of clauses.entries()) {
      const clause = original.trim();
      const publicSpans = [...clause.matchAll(publicInfo)];
      const subjects = topics.flatMap(pattern => [...clause.matchAll(pattern)]);
      const asked = subjects.some(match => {
        const prefix = clause.slice(0, match.index);
        const publicTopic = publicSpans.some(span => match.index >= span.index && match.index < span.index + span[0].length);
        return !publicTopic && !discussion.test(prefix) && !excluded.test(prefix);
      });
      const signed = signature.exec(clause);
      if (signed && !excluded.test(clause.slice(0, signed.index))) return clause;
      if ((asked && request.test(clause)) || ((!subjects.length || asked) && commitment.test(clause))) return clause;
      if (!unresolved.test(clause)) continue;
      const next = clauses[index + 1]?.trim() || '';
      const fragment = next.replace(/^(?:(?:specifically[:,]?\s+)?(?:your|the|our)\s+|specifically[:,]?\s+|(?:你们的|贵司的|您的|具体是))/i, '');
      const fragmentOnly = topics.some(pattern => [...fragment.matchAll(pattern)].some(subject =>
        subject.index === 0 && /^(?:\s+(?:for|of|per)\s+[\p{L}\d][\p{L}\d -]{0,44})?[.!?。！？]?$/iu.test(fragment.slice(subject[0].length))));
      if (fragmentOnly) {
        return clause + ' ' + next;
      }
    }
    return '';
  }

  function assessReply(text) {
    const clauses = text.replace(/[,，]\s*(?:but\b|however\b|但是|但)/gi, '. ').match(/[^.!?。！？\n;；]+[.!?。！？]?/g) || [text];
    const stopMessages = /(?:^\s*|[,，]\s*)(?:please\s+|(?:can|could|would) you (?:please\s+)?|i want you to )?(?:stop (?:contacting|messaging|emailing|reaching out to) (?:me|us)|(?:do not|don['’]t) (?:contact|message|email) (?:me|us))\b|(?:别|不要|请勿)再?联系(?:我|我们)/i;
    const removeFromList = /^\s*(?:please\s+)?unsubscribe[.!\s]*$|\b(?:unsubscribe (?:me|us)|remove (?:me|us) from (?:your|the) (?:mailing |contact )?list)\b|(?:退订|把我从.{0,12}名单移除)/i;
    const temporary = /\b(?:before|until)\b|之前|直到/i;
    const optedOut = clauses.find(clause => removeFromList.test(clause) || (stopMessages.test(clause) && !temporary.test(clause)));
    if (optedOut) return { kind: 'closed', excerpt: optedOut.trim(), optOut: true };
    const allowsContact = /^(?:\s*yes[,，]\s*)?\s*(?:(?:you (?:can|may) contact (?:me|us) again|it['’]s okay to contact (?:me|us) again)(?: now)?|(?:你|您)可以再次联系(?:我|我们))[.!。！\s]*$/i;
    const resumed = clauses.some(clause => allowsContact.test(clause));
    const sensitive = ownerRequest(clauses);
    if (sensitive) return { kind: 'owner', excerpt: sensitive, ...(resumed ? { optIn: true } : {}) };
    const rules = [
      ['meeting', /\b(?:happy to|would love to|let(?:'|’)s|can we|could we|would you|available to)\s+(?:have\s+(?:a |an ))?(?:chat|meet|talk|schedule|set up|jump on)\b|\b(?:can|could|would)\s+(?:i|we)\s+speak\s+(?:directly\s+)?(?:with|to)\s+(?:you|the founder)\b|\b(?:book|schedule|set up)\b.{0,45}\b(?:a call|meeting|time)\b|\bdoes .{1,35} work\b|\b(?:see you (?:on|at)|confirm(?:ing|ed)? (?:the |our )?(?:call|meeting)|that time works)\b|约个时间|约时间|约个会|聊一下|什么时候方便|本人聊/i],
      ['referral', /\b(?:i|we)\s+(?:can|could|will|would be happy to|(?:'|’)ll)\s+(?:put you in touch|introduce you|connect you|refer you)\b|\b(?:let me|happy to)\s+(?:connect|introduce|refer)\s+you\b|(?:我|可以|愿意).{0,7}(?:介绍|引荐|推荐|转给|帮你联系)/i],
      ['materials', /\b(?:please|can you|could you|would you|feel free to)\s+(?:please\s+)?(?:share|send|forward|provide)\b|\b(?:what|do you have)\b.{0,35}\b(?:overview|deck|details|one.pager)\b|(?:请|可以|能否|麻烦).{0,10}(?:发|给|分享).{0,15}(?:资料|介绍|简报|材料|方案)/i],
      ['closed', /\b(?:not interested|not a fit|won(?:'|’)t be moving forward|can(?:'|’)t help)\b|暂不考虑|没有兴趣|不感兴趣|不合适/i]
    ];
    const availability = /\b(?:i(?:['’]m| am)|we(?:['’]re| are)|are you|(?:would|could|will) you be)\s+(?:available|free|open)\s+for\s+(?:(?:a|an|the)\s+)?(?:(?:brief|short|quick|introductory|intro|video)\s+)?(?:call|meeting|chat|conversation)\b/i;
    const proposedTime = /\b(?:i(?:['’]m| am)|we(?:['’]re| are)|are you|(?:would|could|will) you be)\s+(?:available|free)\s+(?:(?:on\s+)?(?:(?:next|this)\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tomorrow|\d{4}-\d{2}-\d{2})\b|at\s+\d)|\bwhat (?:day|time) works (?:best )?for you\b/i;
    const positive = clauses.filter(clause => !/\b(?:can(?:'|’)t|cannot|won(?:'|’)t|unable to|not able to|don(?:'|’)t)\s+(?:introduce|connect|refer|meet|schedule|send|share|book)\b|(?:不能|不便|不方便|无法|暂不)(?:引荐|介绍|会议|约|分享|聊)/i.test(clause));
    for (const [kind, pattern] of rules) {
      const evidence = (kind === 'closed' ? clauses : positive).find(clause => pattern.test(clause)
        || (kind === 'meeting' && (availability.test(clause) || proposedTime.test(clause))));
      if (evidence) return { kind, excerpt: evidence.trim(), ...(resumed ? { optIn: true } : {}) };
    }
    return { kind: 'other', excerpt: text, ...(resumed ? { optIn: true } : {}) };
  }

  const storageKey = 'loka-people-outreach';
  const ownerStorageKey = owner => storageKey + ':' + encodeURIComponent(owner);

  function remember(session) {
    try { sessionStorage.setItem(ownerStorageKey(session.owner), JSON.stringify(session)); } catch {}
  }

  function restore(owner) {
    const session = { owner, search: null, attempts: [] };
    try {
      const key = ownerStorageKey(owner);
      const stored = sessionStorage.getItem(key);
      const saved = JSON.parse(stored ?? sessionStorage.getItem(storageKey));
      if (saved?.owner === owner) {
        session.attempts = Array.isArray(saved.attempts) ? saved.attempts : [];
        session.search = saved.search || null;
        const active = session.attempts[saved.activeIndex];
        if (!session.search && active?.goal) {
          const ids = [...new Set([...matchRequest(active.goal), active.contactId || 'coinbase'])];
          session.search = { goal: active.goal, ids, filters: requestedFilters(active.goal) };
        }
        if (stored == null) remember(session);
      }
    } catch {}
    return session;
  }

  function beginSearch(session, goal) {
    const ids = matchRequest(goal);
    session.search = ids.length ? { goal, ids, filters: requestedFilters(goal) } : null;
    remember(session);
    return Boolean(session.search);
  }

  function beginCriteriaSearch(session, goal, criteria) {
    const ids = publicCatalog().filter(contact => {
      const review = window.TwinPeopleCriteria.evaluate(criteria, contact);
      return review.matches && review.checks.some(check => check.state === 'supported');
    }).map(contact => contact.id);
    session.search = { goal, ids, criteria, filters: { role: '', company: '', exactCase: false } };
    remember(session);
    return ids.length > 0;
  }

  function catalogCandidates() {
    return publicCatalog().map(({ id, name, organization, role }) => ({ id, name, organization, role }));
  }

  window.peopleOutreach = Object.freeze({
    verifiedRequest,
    verifiedPortraitFor,
    verifiedPortraitCropFor,
    assessReply,
    importTimeline,
    conversationPerson,
    seedInvestorPerson,
    contactMatch,
    catalogCandidates,
    candidates,
    criteriaFor,
    requestedFilters,
    allCandidates,
    isNamedContactRequest,
    create: restore,
    remember,
    beginSearch,
    beginCriteriaSearch
  });
})();
