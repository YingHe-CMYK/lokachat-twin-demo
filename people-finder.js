/* Private, session-local People Finder for the static Twin demo. */
(() => {
  const audienceTypes = [
    ['investors', 'Funders and capital providers'],
    ['projects', 'Founders and project leads'],
    ['partners', 'Co-founders and collaborators'],
    ['users', 'Customers and product testers']
  ];
  const typeLabel = id => window.peopleWorkbench.purposeLabel(id);
  const targetLabel = flow => flow.targetType === 'other' ? flow.customTarget : typeLabel(flow.targetType);
  const samplePeople = [
    ['Leah Park', 'Product manager', 'Product', 'Ran activation experiments and reviewed self-serve onboarding flows.', '', 'LinkedIn'],
    ['Maya Chen', 'Product lead', 'Product', 'Led onboarding for enterprise customers and tested the first-run flow with new accounts.', 'Jordan Lee', 'LinkedIn'],
    ['Sam Rivera', 'Platform PM', 'Product', 'Shipped a new billing workflow and interviewed buyers about pricing.', 'Alex Kim', 'X'],
    ['Elena Torres', 'Staff engineer', 'Engineering', 'Led API integrations and scaled backend systems during a migration.', 'Alex Kim', 'LinkedIn'],
    ['Owen Patel', 'Engineering lead', 'Engineering', 'Set up a data pipeline, developer tools, and observability.', '', 'X'],
    ['Nina Rao', 'Product designer', 'Design', 'Designed activation and enterprise onboarding, and ran usability interviews.', 'Jordan Lee', 'LinkedIn'],
    ['Cole Brooks', 'Design lead', 'Design', 'Built a design system and led accessibility reviews for mobile.', '', 'X'],
    ['Avery Brooks', 'Head of growth', 'Growth', 'Built referral programs and ran paid acquisition experiments.', 'Alex Kim', 'LinkedIn'],
    ['Amira Patel', 'Growth marketer', 'Growth', 'Launched lifecycle campaigns and tested activation email sequences.', '', 'X'],
    ['Casey Nguyen', 'Operations lead', 'Operations', 'Set up vendor procurement and organized customer support handoffs.', 'Jordan Lee', 'LinkedIn'],
    ['Jules Carter', 'Program manager', 'Operations', 'Coordinated events, partner launches, and community programs.', '', 'X'],
    ['Taylor Reed', 'Talent lead', 'People', 'Hired early engineers and designed technical interviews.', 'Alex Kim', 'LinkedIn'],
    ['Dakota Morgan', 'People partner', 'People', 'Built employee onboarding and managed recruiting operations.', '', 'X'],
    ['Robin Patel', 'Early-stage investor', 'investors', 'Backs seed-stage software and AI teams and reviews first fundraising rounds.', 'Jordan Lee', 'LinkedIn'],
    ['Jamie Park', 'Studio project lead', 'projects', 'Runs new product pilots and looks for partner teams to build them with.', '', 'LinkedIn'],
    ['Riley Chen', 'Independent product builder', 'partners', 'Partners with founders on product strategy and early launches.', 'Alex Kim', 'X'],
    ['Drew Reyes', 'Small studio owner', 'users', 'Takes part in early product trials and gives feedback on team workflows.', '', 'X'],
    ['Ari Brooks', 'Angel investor', 'investors', 'Reviews early software products and invests in pre-seed founders.', '', 'X'],
    ['Devon Shah', 'Project founder', 'projects', 'Leads a pilot and works with independent product teams.', '', 'X'],
    ['Morgan Liu', 'Early-stage co-founder', 'partners', 'Works with new partners on product research and launches.', '', 'LinkedIn'],
    ['Kai Lin', 'Beta participant', 'users', 'Tests early tools and gives usability feedback.', '', 'LinkedIn']
  ].map(([name, role, specialty, evidence, via, platform]) => ({
    name, role, specialty, evidence, via, platform,
    type: audienceTypes.some(([id]) => id === specialty) ? specialty : 'other'
  }));
  const stopWords = new Set('i a an is can do who the to for of my we on our me with has have need want someone find help could should person people from and or will first run how what their this that about into through'.split(' '));
  const concepts = [
    ['enterprise', /企业级|企业客户|大客户/],
    ['customer', /客户|用户/],
    ['onboard', /上手|入门|新用户引导/],
    ['product', /产品/],
    ['backend', /后端/],
    ['frontend', /前端/],
    ['api', /接口/],
    ['migration', /迁移/],
    ['pipeline', /数据管道|数据流程/],
    ['design', /设计/],
    ['usability', /易用性|可用性测试/],
    ['acquisition', /拉新|获客/],
    ['referral', /推荐计划|转介绍/],
    ['community', /社区|社群/],
    ['procurement', /采购/],
    ['interview', /面试|访谈/]
  ];

  function terms(text) {
    const normalized = text.toLowerCase().replace(/\b(onboard)(ed|ing)\b/g, '$1')
      .replace(/\b(design|launch|review|test|flow|customer|user|team)(ed|ing|s)\b/g, '$1');
    const words = (normalized.match(/[a-z0-9]{2,}/g) || []).filter(term => !stopWords.has(term));
    const translated = concepts.filter(([, pattern]) => pattern.test(text)).map(([word]) => word);
    return [...new Set([...words, ...translated])];
  }

  function matchPeople(flow) {
    const target = terms(targetLabel(flow) || '');
    const broad = new Set(['specialist', 'specialists', 'expert', 'experts', 'professional', 'professionals']);
    const specifics = target.filter(term => !broad.has(term));
    const requested = terms(flow.purpose).filter(term => !target.includes(term));
    const choice = flow.priority;
    const pool = flow.mode === 'sample' ? samplePeople : [];
    const candidates = pool.filter(person => {
        if (person.type !== flow.targetType || person.platform !== flow.demoSource) return false;
        if (flow.targetType !== 'other') return true;
        if (person.specialty?.trim().toLowerCase() === flow.customTarget.toLowerCase()) return true;
        const identity = terms([person.role, person.specialty].join(' '));
        return specifics.length > 0 && specifics.every(term => identity.includes(term));
      })
      .map(person => {
        const evidence = terms([person.name, person.role, person.organization, person.evidence].join(' '));
        const signals = requested.filter(term => evidence.includes(term));
        const preferredPath = Number((choice === 'direct' && !person.via) || (choice === 'warm' && Boolean(person.via)));
        return { ...person, score: signals.length, preferredPath };
      })
      .sort((a, b) => b.preferredPath - a.preferredPath || b.score - a.score || a.name.localeCompare(b.name));
    return reviewCandidates(candidates, flow.criteria);
  }

  function reviewCandidates(rows, criteria) {
    if (!criteria?.length) return rows;
    return rows
      .map(person => ({ ...person, review: window.TwinPeopleCriteria.evaluate(criteria, person) }))
      .filter(person => person.review.matches && person.review.checks.some(check => check.state === 'supported'))
      .sort((a, b) => b.review.score - a.review.score);
  }

  function sampleRow(person) {
    return {
      ...person,
      fit: person.score ? 'Relevant experience' : 'Type match',
      reason: person.evidence?.split(/[.;]/, 1)[0] || ''
    };
  }

  function sampleContact(person, flow) {
    return {
      key: 'sample:' + person.name, name: person.name, role: person.role, platform: person.platform,
      purpose: flow.targetType, goal: flow.purpose, sample: true, evidence: person.evidence,
      introVia: flow.priority === 'warm' ? person.via : '',
      match: window.peopleOutreach.contactMatch(person)
    };
  }

  function resultPerson(person, goal) {
    return person.knownContact ? { ...person, goal, match: window.peopleOutreach.contactMatch(person) }
      : window.peopleOutreach.conversationPerson(person, goal);
  }

  function el(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function action(text, run, style = '') {
    const button = el('button', text, ('people-button ' + style).trim());
    button.type = 'button';
    button.addEventListener('click', run);
    return button;
  }

  const requestStart = /^(?:(?:(?:please|can you|could you|help me) )?find(?: me)?|(?:i[’']m |i am )?looking for|i (?:want|need|would like)(?: to (?:find|meet|reach|contact|(?:speak|talk) (?:to|with)))?)\s+/i;
  const genericPerson = /^(?:people|contacts?|someone|somebody|anyone|a person|the right person)(?: (?:who works?|working))?$/i;

  function queryText(value) {
    return value.normalize('NFKC').trim().replace(/[.!?。！？]+$/u, '').trim();
  }

  function sameOrganization(value, organization) {
    return queryText(value || '').toLowerCase() === queryText(organization).toLowerCase();
  }

  function chineseOrganizationContext(request, catalog) {
    const opening = /^(?:请\s*)?(?:(?:帮我|我想要?|我需要|我要)\s*)?(?:联系|找)(?:一下|一位|一个|到)?\s*(?:在\s*)?/u;
    if (!opening.test(request)) return null;
    const target = request.replace(opening, '');
    const organizations = [...new Set(catalog.map(person => person.organization).filter(Boolean))]
      .sort((a, b) => b.length - a.length);
    for (const organization of organizations) {
      const aliases = organization === 'Coinbase Institutional'
        ? [organization, 'Coinbase Prime', 'Coinbase', '币贝'] : [organization];
      const alias = aliases.find(value => target.toLowerCase().startsWith(value.toLowerCase())
        && !/^[a-z0-9]/i.test(target.slice(value.length)));
      if (!alias) continue;
      const topic = target.slice(alias.length)
        .replace(/^(?:\s|的|负责|一位)+/u, '')
        .replace(/(?:的(?:人|联系人|同事|员工)|团队的负责人|团队|部门|负责人)(?=[，,\s]|$)/gu, ' ')
        .replace(/(?:[，,]\s*)?(?:我?想(?:要)?|请)?(?:聊聊?|讨论|咨询|了解)\s*/gu, ' ')
        .trim();
      if (/^(?:人|联系人|同事|员工|谁)$/u.test(topic)) return { organization, topic: '' };
      return { organization, topic };
    }
    return null;
  }

  function organizationContext(request) {
    const target = request.replace(requestStart, '');
    const suffix = target.match(/^(.+?)[.;；。]\s*((?:based in|located in|preferably|ideally|must|only|exclude|avoid)\b.+)$/i);
    const english = (suffix?.[1] || target).match(/^(.+?)\s+(at|from)\s+(.+?)(?:\s+(?:to (?:discuss|talk about|ask about|help with)|about|regarding|who can help with)\s+(.+))?$/i);
    const chinese = request.match(/^(?:请)?(?:帮我|我想要?|我需要|我要)?找(?:一下)?\s*(?:在\s*)?(.+?)\s*(?:的(?:人|联系人|员工)|工作的人)(?:\s*(?:聊聊?|谈谈?|请教|讨论|咨询|了解)\s*(.+))?$/u);
    const catalog = window.peopleOutreach.catalogCandidates?.() || [];
    const chineseContext = chineseOrganizationContext(request, catalog);
    if (chineseContext) return chineseContext;
    const organization = queryText(chinese?.[1] || (english && genericPerson.test(english[1]) ? english[3] : '') || '');
    if (!organization) return null;
    const match = catalog.find(person => sameOrganization(person.organization, organization));
    const firm = /(?:\b(?:Inc|Ltd|Corp(?:oration)?|LLC|Capital|Ventures|Bank|University|Foundation|Institute|Systems|Institutional)\.?$|(?:公司|集团|银行|大学|基金|研究院)$)/i;
    const properName = /^[A-Z][\p{L}\d&'’.-]*(?:\s+(?:and|of|the|[A-Z][\p{L}\d&'’.-]*))*$/u;
    const placeOnly = /^(?:the )?(?:US|USA|UK|United States|United Kingdom|Ohio|London|Singapore|New York|San Francisco|Hong Kong|Beijing|Shanghai|Canada|Europe|Asia|China|中国|美国|英国|香港|北京|上海)$/i;
    if (match || (!placeOnly.test(organization) && (firm.test(organization)
      || english?.[2].toLowerCase() === 'at' && properName.test(organization)))) {
      const topic = chinese?.[2] || english?.[4] || '';
      const constraints = suffix?.[2] || '';
      return {
        organization: match?.organization || organization,
        topic: topic && constraints ? topic + '; ' + constraints : topic,
        constraints: topic ? '' : constraints
      };
    }
    return null;
  }

  function clarifyRequest(purpose, context) {
    if (context) return context.topic ? null : { organization: context.organization, constraints: context.constraints };
    const request = queryText(purpose);
    const target = request.replace(requestStart, '');
    const lackingPurpose = genericPerson.test(target) || /^someone to talk to$/i.test(target)
      || /^(?:帮我|我想|我需要|我想要|我要)?找(?:一下)?(?:个|一个)?(?:人|联系人|合适的人)$/.test(request);
    return lackingPurpose ? { organization: '' } : null;
  }

  function interpretedContext(request, judgment) {
    const organization = judgment?.organization;
    if (!organization || !judgment.purpose || request.split(organization).length !== 2) return null;
    const [before, after] = request.split(organization);
    const team = before.match(/^who (?:on|in) (?:the )?(.{1,80}?) (?:at|from)\s+$/i)?.[1];
    const indirect = (team || /^who (?:at|from)\s+$/i.test(before))
      ? after.match(/^\s+(?:can|could|should)\s+(?:help (?:me )?with|advise (?:me )?on|talk (?:to me )?about)\s+(.+)$/i)
      : null;
    const topic = indirect?.[1].trim();
    if (!topic) return null;
    const topicText = queryText(topic);
    const purposeText = queryText(judgment.purpose);
    if (!topicText.includes(purposeText) && !purposeText.endsWith(topicText)) return null;
    // Keep every word after the request framing, including any hard constraints.
    return { organization, topic, team: team?.replace(/\s+team$/i, '').trim() };
  }

  function refineRequest(flow, reply) {
    const organization = flow.clarification?.organization;
    const answer = queryText(reply).replace(requestStart, '');
    if (!organization || !answer) return reply;
    const firm = organizationContext(queryText(reply))?.organization;
    if (firm && firm !== organization) return reply;
    const name = organization.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const focus = answer.replace(new RegExp('(?:\\s+(?:at|from|with)\\s+)?' + name + '$', 'i'), '').trim();
    if (!focus) return flow.purpose;
    const constraints = flow.clarification.constraints;
    return `Find someone at ${organization} to discuss ${focus}` + (constraints ? '; ' + constraints : '');
  }

  function clarificationQuestion(flow) {
    const organization = flow.clarification?.organization;
    return flow.clarification?.question || (organization
      ? `Which team at ${organization} should I look for, or what would you like to discuss?`
      : 'What should the person help you with?');
  }

  function runSearch(flow, criteria) {
    flow.criteria = criteria;
    flow.mode = 'none';
    window.peopleOutreach.beginCriteriaSearch(flow.outreach, flow.purpose, criteria);
    if (flow.outreach.search.ids.length && criteria.some(entry => entry.id === 'organization-scope' && entry.required)) {
      flow.outreach.search.ids = window.peopleOutreach.allCandidates(flow.outreach)
        .filter(person => inOrganizationScope(person, criteria)).map(person => person.id);
      window.peopleOutreach.remember(flow.outreach);
    }
    flow.detailsOpen = true;
    flow.step = 4;
    flow.reportResults = true;
  }

  function inOrganizationScope(person, criteria) {
    const scope = criteria.find(entry => entry.id === 'organization-scope' && entry.required);
    return !scope || sameOrganization(person.organization, scope.text);
  }

  function relatedLead(flow, known) {
    const criteria = flow.criteria;
    if (criteria.length < 2 || criteria.some(entry => /\b(?:exclude|avoid|must not|without|no)\s+|排除|不要|不能/i.test(entry.text))) return null;
    const ids = window.peopleOutreach.catalogCandidates?.().map(person => person.id) || [];
    const pool = [...window.peopleOutreach.allCandidates({ search: { ids } }), ...known];
    const affiliations = criteria.filter(entry => entry.required && /\b(?:at|from)\s+[A-Z]/.test(entry.text));
    return pool.filter(person => inOrganizationScope(person, criteria))
      .map(person => ({ ...person, review: window.TwinPeopleCriteria.evaluate(criteria, person) }))
      .filter(person => {
        const supported = person.review.checks.filter(check => check.state === 'supported');
        if (!affiliations.every(entry => supported.some(check => check.id === entry.id))) return false;
        return supported.some(check => check.id !== 'organization-scope'
          && !/^(?:Based in|(?:Company )?(?:Registered|Headquartered)|Public contact details|A LinkedIn profile or public email)/i.test(check.text));
      })
      .sort((a, b) => b.review.score - a.review.score)[0] || null;
  }

  function beginRequest(flow, purpose, { judgment, allowClarification = true, deferSearch = false } = {}) {
    const interpretation = judgment?.intent === 'people' ? judgment : null;
    Object.assign(flow, { purpose, targetType: '', customTarget: '', demoSource: '', mode: 'none', priority: '' });
    const context = purpose && (organizationContext(queryText(purpose)) || interpretedContext(purpose, interpretation));
    const question = interpretation?.clarification;
    flow.clarification = purpose && allowClarification ? clarifyRequest(purpose, context) : null;
    if (purpose && allowClarification && question) {
      flow.clarification = { ...flow.clarification, organization: interpretation.organization, question: question.question };
    }
    flow.criteria = purpose ? window.TwinPeopleCriteria.create(context?.topic || purpose) : [];
    if (context?.topic) flow.criteria.push({ id: 'organization-scope', text: context.organization, required: true });
    if (context?.team) flow.criteria.push({ id: 'team-scope', text: context.team, required: true });
    if (purpose && !flow.clarification) {
      if (deferSearch) {
        flow.step = "checking";
        return;
      }
      runSearch(flow, flow.criteria);
      return;
    }
    flow.outreach.search = null;
    window.peopleOutreach.remember(flow.outreach);
    flow.detailsOpen = false;
    flow.reportResults = false;
    flow.step = purpose ? 'clarify' : 0;
  }

  function resultChannel(platform) {
    const channel = el('span', '', 'people-result-platform');
    const icons = { LinkedIn: 'linkedin', Email: 'email', WhatsApp: 'whatsapp', Instagram: 'instagram' };
    if (Object.hasOwn(icons, platform)) {
      const icon = el('img');
      icon.src = 'source-icons/channel-' + icons[platform] + '.svg';
      icon.alt = '';
      channel.append(icon);
    }
    channel.append(el('span', platform));
    return channel;
  }

  function evidenceScoreInput(row, person, match, profile, platform) {
    const checks = match?.checks || row.review?.checks || [];
    const supported = checks.filter(check => check.state === 'supported').length;
    const urls = [row.source, row.roleSource, profile].filter(Boolean);
    const domains = new Set(urls.flatMap(value => {
      try { return [new URL(value).hostname.replace(/^www\./i, '').toLowerCase()]; } catch { return []; }
    }));
    const hasRole = Boolean(row.role);
    const hasWork = Boolean(row.evidence || row.background);
    const hasPrimarySource = Boolean(row.source);
    const hasRoleSource = Boolean(row.roleSource);
    const contact = row.publicEmail ? 95 : profile ? 82 : person.channels?.length ? 72
      : ['LinkedIn', 'X', 'Email', 'WhatsApp'].includes(platform) ? 68 : 20;
    return {
      name: row.name, org: row.organization || row.org || '',
      twinEvidenceScores: {
        fit: checks.length ? Math.round(100 * supported / checks.length) : null,
        role: hasRoleSource && hasRole ? 90 : hasRole && hasPrimarySource ? 68 : hasRole ? 44 : 20,
        work: hasWork && hasPrimarySource && hasRoleSource ? 86 : hasWork && hasPrimarySource ? 72 : hasWork ? 50 : 18,
        sources: domains.size >= 3 ? 92 : domains.size === 2 ? 76 : domains.size === 1 ? 52 : 0,
        contact
      }
    };
  }

  function renderListing(root, rows, personForRow, { openConversation, saveContact, isContactSaved, activityFor, draftFor, showConversationAction, learningContext }) {
    if (showConversationAction && window.ScoutLearning) root.append(document.createRange().createContextualFragment(window.ScoutLearning.banner()));
    if (!rows.length) {
      root.append(el('p', 'No people match the current criteria and filters.', 'people-search-empty'));
      return;
    }
    const list = el('ul', '', 'people-results-list');
    list.setAttribute('aria-label', 'People found');
    for (const row of rows) {
      const person = personForRow(row);
      const item = el('li', '', 'people-search-result');
      item.dataset.contactKey = person.key;
      const main = el('div', '', 'people-result-main');
      const open = action('', () => openConversation(person), 'people-result-person');
      const avatar = window.peopleWorkbench.contactAvatar(person);
      const identity = el('span', '', 'people-result-identity');
      const position = [row.role, row.organization].filter(Boolean).join(' · ');
      identity.append(el('strong', row.name), el('span', position, 'people-quiet'));
      open.append(avatar, identity);
      const match = person.match;
      const fit = match?.total ? (match.supported === match.total ? 'Full match' : `${match.supported}/${match.total} verified`) : '';
      const knownChannel = row.knownContact ? row.channels.find(channel => channel.name === row.platform) || row.channels[0] : null;
      const platform = knownChannel?.name || row.platform || person.platform;
      const profile = row.knownContact ? knownChannel?.url : row.profile;
      const platforms = new Set((row.knownContact ? row.channels.map(channel => channel.name) : [platform, row.publicEmail ? 'Email' : '']).filter(Boolean));
      const meta = el('span', '', 'people-result-meta');
      const activity = activityFor?.(person.key);
      const hasConversation = showConversationAction && Boolean(activity);
      const hasDraft = showConversationAction && !activity && draftFor?.(person.key);
      open.setAttribute('aria-label', (hasConversation ? 'View conversation with ' : hasDraft ? 'View draft for ' : 'Ask Twin to contact ') + row.name);
      if (activity) meta.append(el('span', activity, 'people-result-activity'));
      if (hasDraft) meta.append(el('span', 'Draft saved'));
      if (fit && !showConversationAction) meta.append(el('span', fit, 'people-list-fit'));
      for (const name of showConversationAction ? [...platforms].slice(0, 1) : platforms) meta.append(resultChannel(name));
      if (meta.childElementCount) identity.append(meta);
      open.append(el('span', hasConversation ? 'View conversation' : hasDraft ? 'View draft' : showConversationAction ? 'Review' : 'Contact', 'people-result-assist'));
      open.setAttribute('aria-description', [position, platform, activity, fit].filter(Boolean).join('. '));
      main.append(open);
      const rowActions = el('div', '', 'people-result-controls');
      if (saveContact && isContactSaved && !showConversationAction) {
        const save = action('', () => {
          if (isContactSaved(person.key)) return;
          saveContact(person);
          updateSave();
        }, 'people-result-save');
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.setAttribute('viewBox', '0 0 16 16');
        icon.setAttribute('class', 'people-result-save-icon');
        icon.setAttribute('aria-hidden', 'true');
        const bookmark = document.createElementNS(icon.namespaceURI, 'path');
        bookmark.setAttribute('d', 'M4 2.8h8v10.5L8 10.7l-4 2.6z');
        icon.append(bookmark);
        save.append(icon);
        function updateSave() {
          const saved = isContactSaved(person.key);
          save.title = saved ? 'Saved to contacts' : 'Save to contacts';
          save.setAttribute('aria-label', (saved ? 'Saved ' : 'Save ') + person.name + ' to contacts');
          save.setAttribute('aria-disabled', String(Boolean(saved)));
        }
        updateSave();
        rowActions.append(save);
      }
      main.append(rowActions);
      item.append(main);
      const supported = match?.checks?.filter(check => check.state === 'supported') || [];
      const relevant = supported.find(check => check.id !== 'organization-scope'
        && check.evidence && check.evidence !== row.role && check.evidence !== row.organization);
      const reason = relevant?.evidence || row.evidence || supported.find(check => check.id !== 'organization-scope')?.text;
      if (reason) {
        const summary = el('p', reason, 'people-result-reason');
        summary.setAttribute('aria-label', 'Match evidence: ' + reason);
        item.append(summary);
      }
      if (showConversationAction && window.ScoutLearning) {
        const learningInput = evidenceScoreInput(row, person, match, profile, platform);
        const tags = (match?.checks || row.review?.checks || []).map(check => check.text).filter(Boolean);
        const context = learningContext || {};
        const range = document.createRange();
        item.append(range.createContextualFragment(window.ScoutLearning.scorecard(learningInput, context, rows.indexOf(row) + 1, tags)));
        item.append(range.createContextualFragment(window.ScoutLearning.feedback(learningInput, tags)));
      }
      if (!showConversationAction && (row.background || row.evidence || match?.checks?.length || row.source || profile)) item.append(matchEvidence(row, match, platform, profile));
      list.append(item);
    }
    root.append(list);
  }

  function renderListSummary(root, count, label) {
    const summary = el('div', '', 'people-list-summary');
    summary.append(el('strong', count + (count === 1 ? ' person' : ' people')), el('span', label, 'people-quiet'));
    root.append(summary);
  }

  function matchEvidence(row, match, platform, profile) {
    const disclosure = el('details', '', 'people-result-evidence');
    disclosure.append(el('summary', 'Why this person'));
    const background = row.background || row.evidence;
    if (background) disclosure.append(el('p', background, 'people-quiet'));
    if (match?.checks?.length) {
      const checks = el('ul', '', 'people-result-checks');
      for (const check of match.checks) {
        const item = el('li');
        item.append(el('span', check.text), el('small', check.state === 'supported' ? 'Supported' : 'Unverified'));
        checks.append(item);
      }
      disclosure.append(checks);
    }
    const sources = el('div', '', 'people-result-sources');
    for (const [label, url] of [
      [row.sourceLabel || 'View source', row.source],
      ['Verify role', row.roleSource === row.source ? '' : row.roleSource],
      [(platform || 'Public') + ' profile', platform !== 'Email' && profile !== row.source && profile !== row.roleSource ? profile : '']
    ]) {
      if (!url) continue;
      const link = el('a', label, 'people-evidence-link');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      sources.append(link);
    }
    if (sources.childElementCount) disclosure.append(sources);
    return disclosure;
  }

  function searchCriteriaList(criteria) {
    const list = el('ul', '', 'people-search-preview');
    for (const check of criteria) list.append(el('li', check.text + (check.required === false ? ' (preferred)' : '')));
    return list;
  }

  function mount(flow, { details, syncDetails, activateDetails, syncRecommendations, onRequestDraft, onResults, onNewSearch, onContinueSearch, onViewContacts, canOfferEmail, onStartEmail,
    knownContacts = () => [], showSearchBrief = false, ...contacts }) {
    const panel = el('section', '', 'people-finder');

    function draw(moveFocus = false) {
      const hasDetails = flow.step === 4;
      const reporting = Boolean(flow.reportResults);
      flow.reportResults = false;
      panel.className = hasDetails ? 'people-search-receipt' : 'people-finder';
      let heading;
      let resultCount;
      let matches = [];
      if (hasDetails) {
        panel.removeAttribute('aria-labelledby');
        const detailBody = el('div', '', 'people-body people-search-results');
        const isSample = flow.mode === 'sample';
        const known = isSample ? [] : knownContacts();
        const allPublic = isSample ? [] : reviewCandidates(window.peopleOutreach.allCandidates(flow.outreach), flow.criteria);
        const publicKeys = new Set(showSearchBrief ? allPublic.map(row => resultPerson(row, flow.purpose)?.key) : []);
        const knownRows = flow.criteria.length
          ? reviewCandidates(known.filter(person => !publicKeys.has(person.key) && inOrganizationScope(person, flow.criteria)), flow.criteria) : [];
        const publicSearch = allPublic.length > 0;
        const ranked = window.TwinSearchJudgment.rank([...allPublic, ...knownRows], flow.rankingPreference);
        let sampleMatches = [];
        if (isSample && flow.demoSource) sampleMatches = matchPeople(flow);
        else if (isSample || !publicSearch && !knownRows.length) sampleMatches = reviewCandidates(samplePeople, flow.criteria);
        const sampleRows = isSample ? sampleMatches.map(sampleRow) : [];
        resultCount = isSample ? sampleRows.length : allPublic.length + knownRows.length;
        const related = !isSample && !resultCount ? relatedLead(flow, known) : null;
        

        const refine = () => {
          if (onContinueSearch) return onContinueSearch();
          flow.detailsOpen = false;
          syncDetails();
          onRequestDraft?.('');
        };
        const restart = () => {
          if (onNewSearch) return onNewSearch();
          beginRequest(flow, '');
          draw(true);
          onRequestDraft?.('');
        };
        const showSample = () => {
          flow.mode = 'sample';
          flow.demoSource = '';
          flow.detailsOpen = true;
          draw(true);
        };
        const backToPublic = () => {
          flow.mode = 'none';
          draw(true);
        };
        const actions = el('div', '', 'people-actions people-result-actions');
        if (publicSearch) {
          renderListSummary(detailBody, resultCount, knownRows.length ? 'Public profiles and your contacts' : 'Curated public profiles');
          renderListing(detailBody, ranked, row => resultPerson(row, flow.purpose), { ...contacts, learningContext: { dimensions: (flow.criteria || []).map(check => check.text).filter(Boolean) } });
        } else if (knownRows.length) {
          renderListSummary(detailBody, resultCount, knownRows.every(row => row.sample) ? 'Example contacts' : 'Your contacts');
          renderListing(detailBody, ranked, row => resultPerson(row, flow.purpose), { ...contacts, learningContext: { dimensions: (flow.criteria || []).map(check => check.text).filter(Boolean) } });
        } else if (isSample) {
          renderListSummary(detailBody, resultCount, 'Sample people');
          renderListing(detailBody, sampleRows, person => sampleContact(person, flow), { ...contacts, learningContext: { dimensions: (flow.criteria || []).map(check => check.text).filter(Boolean) } });
          actions.append(action('Back to public results', backToPublic));
        } else if (showSearchBrief) {
          const empty = el('section', '', 'people-brief-progress');
          empty.append(el('strong', 'No matches yet'), el('p', 'Try a different team or describe what you want to discuss.'));
          detailBody.append(empty);
          if (onRequestDraft) actions.append(action('Continue search', refine));
        } else {
          renderListSummary(detailBody, 0, 'Public profiles and your contacts');
          detailBody.append(el('p', 'I couldn’t verify a match in the sources I can search.', 'people-search-empty'));
          if (onRequestDraft) actions.append(action('Continue search', refine));
          if (!related && sampleMatches.length) actions.append(action('Preview with sample people', showSample));
        }
        if (related) {
          const alternative = el('section', '', 'people-related-lead');
          alternative.append(el('h3', 'Related lead'));
          const missing = related.review.checks.filter(check => check.state !== 'supported' && check.required !== false);
          if (missing.length) {
            const checks = el('ul');
            for (const check of missing) checks.append(el('li', check.text));
            alternative.append(el('p', 'Still to verify', 'people-quiet'), checks);
          }
          renderListing(alternative, [related], row => resultPerson(row, flow.purpose), { ...contacts, learningContext: { dimensions: (flow.criteria || []).map(check => check.text).filter(Boolean) } });
          detailBody.append(alternative);
        }
        const rankingNote = window.TwinSearchJudgment.explanation(flow.rankingPreference);
        if (!isSample && ranked.length > 1 && rankingNote) detailBody.append(el('p', rankingNote, 'people-quiet'));
        actions.append(action('New search', restart));
        detailBody.append(actions);
        details.replaceChildren(detailBody);

        const first = (isSample ? sampleRows : ranked)[0];
        const resultText = !resultCount ? (related
          ? 'I found a related lead. Some criteria still need verification.'
          : 'I couldn’t verify a match in the available profiles.')
          : isSample ? `I found ${resultCount} sample contacts.`
          : `I found ${resultCount} matching ${resultCount === 1 ? "contact" : "contacts"}.`;
        const summary = el('div', '', 'bubble twin-reply people-search-summary');
        const receipt = el('p', resultText);
        receipt.id = 'people-finder-title';
        receipt.tabIndex = -1;
        if (reporting) receipt.setAttribute('role', 'status');
        summary.append(receipt);

        const rows = isSample ? sampleRows : ranked;
        const personFor = row => isSample ? sampleContact(row, flow) : resultPerson(row, flow.purpose);
        const previewRows = related ? [related] : rows;
        if (previewRows.length) {
          const list = el('ul', '', 'people-search-preview');
          for (const row of previewRows) {
            const name = [row.name, row.role, row.organization].filter(Boolean).join(' · ');
            const item = el('li');
            const profile = action(name, () => onViewContacts?.(personFor(row)), 'people-search-person');
            item.append(profile);
            if (row.evidence) item.append(el('small', row.evidence, 'people-search-evidence'));
            const pending = row.review?.checks?.filter(check => check.required !== false && check.state !== 'supported') || [];
            if (pending.length) item.append(el('small', 'Still to verify: ' + pending.map(check => check.text).join('; '), 'people-search-pending'));
            list.append(item);
          }
          summary.append(list);
        }
        if (flow.criteria.length) {
          const checked = el('details', '', 'people-search-criteria');
          checked.append(el('summary', 'Search criteria'), searchCriteriaList(flow.criteria));
          summary.append(checked);
        }
        const chatActions = el('div', '', 'people-search-chat-actions');
        chatActions.append(action('Continue search', refine), action('View contact info', () =>
          onViewContacts?.(resultCount === 1 ? personFor(first) : related ? personFor(related) : null)));
        panel.replaceChildren(summary, chatActions);
        if (previewRows.length) {
          const emailPrompt = contacts.renderEmailPrompt?.();
          if (emailPrompt) panel.append(emailPrompt);
        }
        if (showSearchBrief && resultCount) {
          const contacted = rows.filter(row => {
            const person = personFor(row);
            return person && contacts.activityFor?.(person.key);
          }).length;
          const progress = el('section', '', 'people-brief-progress');
          progress.classList.add('people-outreach-progress');
          const track = el('progress');
          track.max = resultCount;
          track.value = contacted;
          track.setAttribute('aria-label', 'Outreach progress');
          progress.append(el('span', 'Outreach progress'), el('strong', contacted + ' / ' + resultCount + ' contacted'), track);
          detailBody.prepend(progress);
        }
        const contactOffers = previewRows.map(personFor).filter(person => canOfferEmail?.(person) && !flow.dismissedEmailOffers?.has(person.key));
        if (contactOffers.length) {
          const outreach = el('div', '', 'people-search-chat-actions people-search-outreach');
          const question = contactOffers.length === 1 ? 'Would you like me to contact ' + contactOffers[0].name + '?' : 'Who would you like me to contact?';
          for (const person of contactOffers) outreach.append(action('Contact ' + person.name, () => onStartEmail(person)));
          outreach.append(action('Not now', () => {
            flow.dismissedEmailOffers ??= new Set();
            for (const person of contactOffers) flow.dismissedEmailOffers.add(person.key);
            draw();
          }));
          panel.append(el('p', question), outreach);
        }
        if (!isSample) {
          matches = ranked.map(row => resultPerson(row, flow.purpose)).filter(Boolean);
          syncRecommendations?.(matches, flow.purpose, flow.criteria);
        }
      } else if (['interpreting', 'checking'].includes(flow.step)) {
        const progress = () => {
          const status = el('p', '', 'people-search-progress');
          status.setAttribute('role', 'status');
          const indicator = el('span', '', 'people-search-indicator');
          indicator.setAttribute('aria-hidden', 'true');
          status.append(indicator, flow.step === 'checking' ? 'Checking available profiles…' : 'Reading your request…');
          return status;
        };
        details.replaceChildren(progress());
        panel.className = 'people-search-receipt';
        panel.replaceChildren(progress());
        if (flow.step === 'checking' && flow.criteria.length) {
          const plan = el('div', '', 'bubble twin-reply people-search-summary');
          plan.append(el('p', 'Here’s what I’m checking against the available profiles:'));
          plan.append(searchCriteriaList(flow.criteria));
          panel.prepend(plan);
        }
      } else {
        details.replaceChildren();
        panel.className = 'people-search-question';
        heading = el('p', clarificationQuestion(flow), 'bubble twin-reply');
        heading.id = 'people-finder-title';
        heading.tabIndex = -1;
        panel.setAttribute('aria-labelledby', heading.id);
        panel.replaceChildren(heading);
      }
      if (moveFocus && hasDetails && flow.detailsOpen) activateDetails();
      else syncDetails();
      if (moveFocus) {
        const detailHeading = hasDetails && flow.detailsOpen ? document.getElementById('peopleWorkspaceTitle') : null;
        if (detailHeading) {
          detailHeading.focus({ preventScroll: true });
          details.scrollTop = 0;
        } else if (heading) {
          heading.focus({ preventScroll: true });
          panel.scrollIntoView({ block: 'start', behavior: 'instant' });
        } else panel.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
      if (reporting && hasDetails) onResults?.({ resultCount, matches });
    }
    draw();
    return panel;
  }

  window.peopleFinder = Object.freeze({
    create: owner => {
      const outreach = window.peopleOutreach.create(owner);
      return {
        step: outreach.search ? 4 : 0, purpose: outreach.search?.goal || '', criteria: outreach.search?.criteria || [],
        targetType: '', customTarget: '', demoSource: '', mode: 'none', priority: '', outreach,
        detailsOpen: Boolean(outreach.search?.ids?.length)
      };
    },
    mount,
    beginRequest,
    refineRequest,
    finishSearch: flow => runSearch(flow, flow.criteria),
    clarificationQuestion,
    isRequest: text => {
      const request = text.normalize('NFKC').trim();
      if (/^(?:请\s*)?(?:帮我找|我想找|我需要找|我要找|找一个|找一位|找个人)/u.test(request)) {
        return !/^(?:请\s*)?(?:帮我找|我想找|我需要找|我要找)(?:一下|一个|个|到)*(?:文件|文档|资料|原因|答案)/u.test(request);
      }
      if (/^我(?:该|应该|可以)(?:找|联系).{0,75}谁/u.test(request)
        || /^(?:who (?:(?:on|in) .{1,80} (?:at|from)|at|from) .+ (?:could|can|should) (?:i|help|advise)|who (?:can|could|should) i (?:contact|talk to|speak to|reach))\b/i.test(request)) return true;
      const firstLine = request.split(/\r?\n/, 1)[0];
      const ask = firstLine.match(/^(?:(?:(?:can you|could you|please|help me) )?find (?:me )?|(?:i(?:’|'| a)m looking for|looking for|i need) (?:to find |to meet )?)(.*)$/i);
      const spoken = firstLine.match(/^i (?:want|need|would like) to (?:meet|reach|contact|(?:speak|talk) (?:to|with)) (.+)$/i);
      const target = spoken?.[1] || ask?.[1];
      if (!target) return /^who (?:can|could) (?:introduce|connect)\b/i.test(request);
      return /^(?:(?:a|an|the) )?(?:[\w-]+ ){0,5}(?:people|person|someone|anyone|contacts?|investors?|users?|customers?|clients?|project teams?|partners?|founders?|owners?|influencers?|creators?|candidates?|operators?|advisors?|designers?|engineers?|recruiters?|managers?|developers?|directors?|officers?|specialists?|experts?|researchers?|leads?|heads?|ceos?|ctos?|cfos?|vps?|consultants?)\b/i.test(target);
    }
  });
})();
