/* Private, session-local People Finder for the static Twin demo. */
(() => {
  const examplePurpose = 'I need someone who has onboarded enterprise customers to review our first-run flow.';
  const departments = ['Product', 'Engineering', 'Design', 'Growth', 'Operations', 'People', 'Investment', 'Partnerships', 'User research'];
  const priorities = [
    { id: 'direct', title: 'Reach someone directly', detail: 'Start with someone I already know.' },
    { id: 'experience', title: 'Find the closest experience', detail: 'Take an extra introduction if the person has done this before.' },
    { id: 'warm', title: 'Go through someone I trust', detail: 'Ask a mutual contact for context and an introduction.' }
  ];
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
    ['Robin Patel', 'Early-stage investor', 'Investment', 'Backs seed-stage software and AI teams and reviews first fundraising rounds.', 'Jordan Lee', 'LinkedIn'],
    ['Jamie Park', 'Studio project lead', 'Partnerships', 'Runs new product pilots and looks for partner teams to build them with.', '', 'LinkedIn'],
    ['Riley Chen', 'Independent product builder', 'Partnerships', 'Partners with founders on product strategy and early launches.', 'Alex Kim', 'X'],
    ['Drew Reyes', 'Small studio owner', 'User research', 'Takes part in early product trials and gives feedback on team workflows.', '', 'X']
  ].map(([name, role, team, evidence, via, platform]) => ({ name, role, team, evidence, via, platform }));
  const stopWords = new Set('i a an is can do who the to for of my we on our me with has have need want someone find help could should person people from and or will first run how what their this that about into through'.split(' '));
  const teamPatterns = [
    ['User research', /\b(?:find users|beta users|research participants)\b|找用户|试用用户/i],
    ['Investment', /\b(?:investors?|fundrais\w*|venture capital)\b|投资人|募资/i],
    ['Partnerships', /\b(?:potential partner|project team|co-founder|partnerships?)\b|项目方|合伙人|合作伙伴/i],
    ['Engineering', /\b(engineer(?:ing)?|developer|technical|infrastructure|devops|backend|frontend|api)\b|工程|研发|技术|开发|前端|后端/i],
    ['Design', /\b(design(?:er)?|ux|ui|usability|creative)\b|设计|体验/i],
    ['Growth', /\b(growth|market(?:ing|er)|sales|acquisition|distribution|referral|gtm)\b|增长|市场|销售|分发/i],
    ['Operations', /\b(operations?|coordinat\w*|procurement|community|organize)\b|运营|统筹|采购|组织/i],
    ['People', /\b(talent|recruit\w*|hir(?:e|ing)|hr|people ops)\b|人力|招聘|招人/i],
    ['Product', /\b(product|onboard\w*|activation|pm)\b|产品|引导/i]
  ];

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
    const requested = terms(flow.purpose).filter(term => !terms(flow.team).includes(term));
    const choice = flow.priority;
    return (flow.mode === 'sample' ? samplePeople : flow.people)
      .filter(person => person.team.toLowerCase() === flow.team.toLowerCase())
      .map(person => {
        const evidence = terms([person.name, person.role, person.organization, person.evidence].join(' '));
        const signals = requested.filter(term => evidence.includes(term));
        const preferredPath = Number((choice === 'direct' && !person.via) || (choice === 'warm' && Boolean(person.via)));
        return { ...person, score: signals.length, signals, preferredPath };
      })
      .sort((a, b) => b.preferredPath - a.preferredPath || b.score - a.score || a.name.localeCompare(b.name));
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

  function field(label, input) {
    const wrapper = el('label', '', 'people-field');
    wrapper.append(el('span', label), input);
    return wrapper;
  }

  function profileUrl(value, platform) {
    try {
      const url = new URL(value.trim());
      if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
      if (platform === 'LinkedIn' && /^(?:[a-z]{2}\.|www\.)?linkedin\.com$/i.test(url.hostname)
        && /^\/in\/[\p{L}\d%_-]+\/?$/u.test(url.pathname)) return url.origin + url.pathname;
      if (platform === 'X' && /^(?:www\.)?(?:x|twitter)\.com$/i.test(url.hostname)
        && /^\/[a-z0-9_]{1,15}\/?$/i.test(url.pathname)
        && !/^\/(?:home|explore|search|account|settings|notifications|messages|i|intent|compose|login|signup)\/?$/i.test(url.pathname)) return url.origin + url.pathname;
    } catch {}
    return '';
  }

  function route(person) {
    const list = el('ol', '', 'people-route');
    const people = [{ name: 'You', role: 'Start here' }];
    if (person.via) people.push({ name: person.via, role: 'Could introduce you' });
    people.push({ name: person.name, role: person.via ? 'Person to meet' : 'Direct contact' });
    for (const item of people) {
      const row = el('li');
      row.append(el('span', item.name.split(/\s+/).slice(0, 2).map(part => [...part][0]).join('').toUpperCase(), 'people-monogram'),
        el('strong', item.name), el('span', item.role, 'people-quiet'));
      list.append(row);
    }
    list.setAttribute('aria-label', 'Introduction path');
    return list;
  }

  function addProfile(platform, flow, onSave) {
    const dialog = el('dialog', '', 'people-permission');
    dialog.setAttribute('aria-labelledby', 'people-permission-title');
    const title = el('h2', 'Add a profile from ' + platform);
    title.id = 'people-permission-title';
    dialog.append(title, el('p', 'Live account access is unavailable in this demo. Share a person you already know or someone a mutual contact could introduce.'));
    const form = el('form');
    const details = [
      ['name', 'Name', 'e.g. Maya Chen', 65, true],
      ['role', 'Role', 'e.g. Head of Product', 100, true],
      ['organization', 'Company (optional)', 'e.g. Acme', 100, false],
      ['url', 'Public profile link', platform === 'LinkedIn' ? 'https://www.linkedin.com/in/…' : 'https://x.com/…', 300, true],
      ['evidence', 'Relevant experience (optional)', 'What do you know they’ve worked on?', 300, false],
      ['via', 'Who could introduce you? (optional)', 'Leave blank if you know them directly', 65, false]
    ];
    for (const [key, label, placeholder, limit, required] of details) {
      const input = el('input');
      input.name = key;
      input.type = key === 'url' ? 'url' : 'text';
      input.placeholder = placeholder;
      input.maxLength = limit;
      input.required = required;
      form.append(field(label, input));
    }
    const team = el('select');
    team.name = 'team';
    for (const item of [...new Set([flow.team, ...departments])]) team.append(new Option(item));
    form.append(field('Department', team), el('p', 'Twin will use only these details in this tab.', 'people-quiet'));
    const error = el('p', '', 'people-error');
    error.setAttribute('role', 'alert');
    const save = el('button', 'Allow and add profile', 'people-button primary');
    save.type = 'submit';
    const actions = el('div', '', 'people-actions');
    actions.append(action('Cancel', () => dialog.close()), save);
    form.append(error, actions);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const person = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
      person.url = profileUrl(person.url, platform);
      if (!person.url) { error.textContent = 'Enter a public ' + platform + ' profile link.'; return; }
      if (!person.name || !person.role) { error.textContent = 'Add the person’s name and role.'; return; }
      person.platform = platform;
      const index = flow.people.findIndex(previous => previous.url.toLowerCase() === person.url.toLowerCase());
      if (index < 0) flow.people.push(person);
      else flow.people[index] = person;
      flow.mode = 'profiles';
      dialog.close();
      onSave();
    });
    dialog.append(form);
    dialog.addEventListener('close', () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
  }

  function beginRequest(flow, purpose) {
    flow.purpose = purpose;
    flow.team = '';
    flow.priority = '';
    flow.resultPerson = null;
    flow.resultDrafts.clear();
    flow.detailsOpen = window.peopleOutreach.beginSearch(flow.outreach, purpose);
    flow.step = flow.detailsOpen ? 4 : 1;
  }

  function renderPurpose(body, flow, next, redraw) {
    const form = el('form', '', 'people-form');
    const input = el('textarea');
    input.rows = 2;
    input.required = true;
    input.maxLength = 360;
    input.value = flow.purpose;
    input.placeholder = 'A role, a company, or what you need their help with';
    input.addEventListener('input', () => { flow.purpose = input.value; });
    const submit = el('button', 'Find a person', 'people-button primary');
    submit.type = 'submit';
    const actions = el('div', '', 'people-actions');
    const scenario = action('', () => {
      input.value = flow.purpose = window.peopleOutreach.verifiedRequest;
      input.focus();
    }, 'people-scenario-example');
    scenario.append(el('strong', 'Cash Flow Exchange'), el('span', 'Find a financing partner for an AI subscription app.', 'people-quiet'));
    actions.append(submit, action('Try a product example', () => {
      flow.purpose = examplePurpose;
      flow.team = 'Product';
      next(1);
    }));
    form.append(field('Your search', input), scenario, actions);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const purpose = input.value.trim();
      if (!purpose) { input.focus(); return; }
      beginRequest(flow, purpose);
      redraw();
    });
    body.append(form);
  }

  function renderDepartment(body, flow, next) {
    const suggested = teamPatterns.find(([, pattern]) => pattern.test(flow.purpose))?.[0];
    const select = el('div', '', 'people-teams');
    for (const team of departments) {
      const choice = action(team, () => { flow.team = team; next(2); });
      if (team === suggested) {
        choice.classList.add('suggested');
        choice.append(el('small', 'Suggested'));
      }
      if (team === flow.team) choice.setAttribute('aria-current', 'true');
      select.append(choice);
    }
    const custom = el('form', '', 'people-custom');
    const name = el('input');
    name.placeholder = 'e.g. Partnerships';
    name.maxLength = 55;
    name.required = true;
    if (flow.team && !departments.includes(flow.team)) name.value = flow.team;
    const submit = el('button', 'Use department', 'people-button');
    custom.append(field('Another department', name), submit);
    custom.addEventListener('submit', event => {
      event.preventDefault();
      const department = name.value.trim();
      if (!department) return;
      flow.team = departments.find(team => team.toLowerCase() === department.toLowerCase()) || department;
      next(2);
    });
    body.append(select, custom);
  }

  function renderSources(body, flow, next, redraw) {
    const choices = el('div', '', 'people-sources');
    for (const platform of ['LinkedIn', 'X']) {
      const box = el('div', '', 'people-source');
      const mark = el('span', platform === 'LinkedIn' ? 'in' : '𝕏', 'people-source-mark');
      mark.setAttribute('aria-hidden', 'true');
      const info = el('div');
      const count = flow.people.filter(person => person.platform === platform).length;
      info.append(el('strong', platform), el('span', count ? count + (count === 1 ? ' profile added' : ' profiles added') : 'Account access unavailable in demo', 'people-quiet'));
      box.append(mark, info, action('Add profile', () => addProfile(platform, flow, redraw)));
      choices.append(box);
    }
    body.append(choices);
    if (flow.people.length) {
      const list = el('ul', '', 'people-added');
      for (const person of flow.people) {
        const item = el('li');
        const remove = action('Remove', () => {
          flow.people.splice(flow.people.indexOf(person), 1);
          redraw();
        });
        remove.setAttribute('aria-label', 'Remove ' + person.name);
        item.append(el('span', person.name + ' · ' + person.team), remove);
        list.append(item);
      }
      body.append(list);
    }
    const actions = el('div', '', 'people-actions');
    if (flow.people.length) actions.append(action('Use my profiles', () => { flow.mode = 'profiles'; next(3); }, 'primary'));
    actions.append(action('Try an example network', () => { flow.mode = 'sample'; next(3); }, flow.people.length ? '' : 'primary'),
      action('Skip for now', () => { flow.mode = 'none'; next(3); }, 'quiet'));
    body.append(actions);
  }

  function renderScenario(body, flow, next) {
    const list = el('div', '', 'people-options');
    for (const priority of priorities) {
      const choice = action('', () => { flow.priority = priority.id; next(4); }, 'people-option');
      if (priority.id === flow.priority) choice.setAttribute('aria-current', 'true');
      choice.append(el('strong', priority.title), el('span', priority.detail, 'people-quiet'));
      list.append(choice);
    }
    body.append(list);
  }

  function makeDraft(flow, person, result) {
    const draft = el('div', '', 'people-draft');
    const message = el('textarea');
    message.rows = 5;
    const draftKey = person.url || person.name;
    const starter = person.via
      ? 'Hi ' + person.via + ', would you be comfortable introducing me to ' + person.name + '? Here’s what I’m working on: ' + flow.purpose + '\n\nI’d value their perspective if they’re open to a short conversation. Thanks!'
      : 'Hi ' + person.name + ', could I get your perspective on something? ' + flow.purpose + '\n\nWould you be open to a short conversation?';
    message.value = flow.resultDrafts.get(draftKey) ?? starter;
    message.addEventListener('input', () => { flow.resultDrafts.set(draftKey, message.value); });
    const status = el('p', '', 'people-quiet');
    status.setAttribute('role', 'status');
    const copy = action('Copy draft', async () => {
      try { await navigator.clipboard.writeText(message.value); status.textContent = 'Copied.'; }
      catch { message.select(); status.textContent = 'The draft is selected. Copy it from here.'; }
    }, 'primary');
    const close = action('Close draft', () => {
      draft.remove();
      result.querySelector('.people-draft-trigger')?.focus();
    });
    const actions = el('div', '', 'people-actions');
    actions.append(copy, close);
    draft.append(field('Your draft', message), actions, status);
    result.append(draft);
    message.focus();
  }

  function renderSearchCriteria(body, session, count, redraw) {
    const search = session.search;
    const criteria = window.peopleOutreach.criteriaFor(session);
    const filters = search.filters ||= window.peopleOutreach.requestedFilters(search.goal);
    const options = window.peopleOutreach.allCandidates(session);
    const purpose = window.peopleWorkbench.purposeFor(search.goal);
    const active = Number(Boolean(filters.company)) + Number(Boolean(filters.role)) + Number(Boolean(filters.exactCase));
    const toolbar = el('div', '', 'people-search-toolbar');
    const scope = el('div', '', 'people-search-scope');
    scope.append(el('strong', count + (count === 1 ? ' person' : ' people')),
      el('span', window.peopleWorkbench.purposeLabel(purpose), 'people-search-purpose'));
    const refine = el('section', '', 'people-search-refine');
    refine.id = 'people-search-filters';
    refine.hidden = !search.refineOpen;
    const toggle = action(active ? 'Filters ' + active : 'Filters', () => {
      search.refineOpen = refine.hidden;
      refine.hidden = !search.refineOpen;
      toggle.setAttribute('aria-expanded', String(search.refineOpen));
      window.peopleOutreach.remember(session);
    }, 'people-filters-toggle');
    toggle.setAttribute('aria-label', 'Refine search');
    toggle.setAttribute('aria-expanded', String(!refine.hidden));
    toggle.setAttribute('aria-controls', refine.id);
    toolbar.append(scope, toggle);
    const conditions = el('div', '', 'people-search-conditions');
    for (const label of [criteria.goal, ...criteria.conditions]) conditions.append(el('span', label));
    const fields = el('div', '', 'people-refine-fields');
    function criterion(label, key, initial, pairs) {
      const select = el('select');
      select.setAttribute('aria-label', label);
      select.append(new Option(initial, ''));
      for (const [value, text] of new Map(pairs)) select.append(new Option(text, value));
      select.value = filters[key];
      select.addEventListener('change', () => {
        filters[key] = select.value;
        search.refineOpen = true;
        window.peopleOutreach.remember(session);
        redraw();
      });
      return field(label, select);
    }
    const roles = {
      'chief-executive': 'Executive',
      origination: 'Origination',
      investment: 'Investment',
      financing: 'Prime financing'
    };
    fields.append(criterion('Company', 'company', 'Any company', options.map(person => [person.organization, person.organization])),
      criterion('Role', 'role', 'Any role', options.map(person => [person.roleGroup, roles[person.roleGroup]])));
    if (options.some(person => person.hasAiAppCase)) {
      const exact = el('label', '', 'people-refine-exact');
      const check = el('input');
      check.type = 'checkbox';
      check.checked = filters.exactCase;
      check.addEventListener('change', () => {
        filters.exactCase = check.checked;
        search.refineOpen = true;
        window.peopleOutreach.remember(session);
        redraw();
      });
      exact.append(check, el('span', 'Documented AI app deal only'));
      fields.append(exact);
    }
    refine.append(conditions, fields, el('p', criteria.unverified, 'people-quiet people-filter-note'));
    body.append(toolbar, refine);
  }

  function renderListing(root, rows, label, select) {
    const summary = el('div', '', 'people-list-summary');
    summary.append(el('strong', rows.length + (rows.length === 1 ? ' person' : ' people')), el('span', label, 'people-quiet'));
    if (!rows.length) {
      if (label) root.append(summary);
      root.append(el('p', 'No people match these filters.', 'people-search-empty'));
      return;
    }
    const list = el('ul', '', 'people-results-list');
    list.setAttribute('aria-label', 'People found');
    for (const [index, row] of rows.entries()) {
      const item = el('li');
      const open = action('', () => select(index), 'people-result-person');
      open.setAttribute('aria-label', 'View ' + row.name);
      const avatar = el('span', row.name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0]).join(''), 'people-result-avatar');
      avatar.setAttribute('aria-hidden', 'true');
      const identity = el('span', '', 'people-result-identity');
      const position = [row.role, row.organization].filter(Boolean).join(' · ');
      identity.append(el('strong', row.name), el('span', position, 'people-quiet'));
      if (row.reason) {
        const evidence = el('span', row.reason, 'people-row-reason');
        evidence.title = row.reason;
        identity.append(evidence);
      }
      const match = el('span', row.fit === 'Related fit' ? 'Related' : row.fit, 'people-list-fit');
      if (row.hasAiAppCase) match.classList.add('people-exact-fit');
      open.append(avatar, identity, match);
      item.append(open);
      if (row.profile) {
        const platform = row.platform === 'X' ? 'X' : 'LinkedIn';
        const link = el('a', platform === 'X' ? '𝕏' : 'in', 'people-profile-link');
        link.href = row.profile;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', 'Open ' + row.name + ' on ' + platform);
        item.append(link);
      }
      list.append(item);
    }
    if (label) root.append(summary);
    root.append(list);
  }

  function renderResults(body, flow, next, redraw, workbench, openConversation) {
    const matches = matchPeople(flow);
    const priority = priorities.find(item => item.id === flow.priority);
    const context = el('div', '', 'people-result-meta');
    context.append(el('span', flow.team), el('span', priority.title), el('span', flow.mode === 'sample' ? 'Fictional example network' : 'Session profiles'));
    if (!matches.length) {
      body.append(el('p', flow.mode === 'none'
        ? 'Add a profile before I can suggest a real person or an introduction.'
        : 'There’s nobody in ' + flow.team + ' in this network.'));
      const actions = el('div', '', 'people-actions');
      actions.append(action('Choose sources', () => next(2), 'primary'), action('Change department', () => next(1)));
      body.append(actions);
      return;
    }
    body.append(context);
    const addMatch = person => {
      const card = el('article', '', 'people-match');
      const title = el('h4', person.name);
      card.append(title, el('p', person.role + ' · ' + person.platform, 'people-quiet'));
      const reason = flow.priority === 'direct' && !person.via ? 'You can contact them directly.'
        : flow.priority === 'warm' && person.via ? 'Start with ' + person.via + ' for an introduction.'
        : '';
      if (reason) card.append(el('p', reason, 'people-match-reason'));
      if (person.evidence) card.append(el('p', person.evidence));
      if (!person.score) card.append(el('p', 'Department match. Check their experience for this request.', 'people-quiet'));
      card.append(route(person));
      const actions = el('div', '', 'people-actions');
      const draft = action(person.via ? 'Draft intro request' : 'Draft a message', () => {
        const existing = card.querySelector('.people-draft textarea');
        if (existing) existing.focus();
        else makeDraft(flow, person, card);
      }, 'primary people-draft-trigger');
      actions.append(draft, action('View conversation', () => {
        const key = person.url ? person.platform.toLowerCase() + ':' + person.url.replace(/\/$/, '') : 'sample:' + person.name;
        const thread = workbench.ensure({ key, name: person.name, role: person.role, organization: person.organization, platform: person.platform, profile: person.url, goal: flow.purpose, sample: !person.url });
        openConversation(thread.key);
      }));
      if (person.url) {
        const link = el('a', 'Open profile', 'people-button');
        link.href = person.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        actions.append(link);
      }
      card.append(actions);
      return card;
    };
    const selected = flow.resultPerson === null ? null : matches[flow.resultPerson];
    if (selected) {
      body.append(action('Back to results', () => {
        flow.resultPerson = null;
        redraw();
      }, 'people-back-link'), addMatch(selected));
      return;
    }
    const rows = matches.map(person => ({
      ...person,
      fit: person.score ? 'Relevant experience' : 'Department match',
      profile: person.url,
      reason: person.signals?.length ? person.signals.slice(0, 3).join(' · ') : ''
    }));
    renderListing(body, rows, flow.mode === 'sample' ? 'Example network' : 'Your profiles', index => {
      flow.resultPerson = index;
      redraw();
    });
    const actions = el('div', '', 'people-actions people-result-actions');
    actions.append(action('Change priority', () => next(3)), action('Start another search', () => {
      flow.purpose = '';
      flow.team = '';
      flow.priority = '';
      next(0);
    }));
    body.append(actions);
  }

  function mount(flow, { details, syncDetails, activateDetails, workbench, openConversation }) {
    const panel = el('section', '', 'people-finder');
    const titles = ['What kind of person are you looking for?', 'Which department should I look in?', 'Which profiles can I use?', 'Who would you reach out to first?', 'I’ve checked your results'];
    const captions = [
      'Tell me who you need to reach and what you want to get done.',
      'Pick the team that’s most likely to help.',
      'Add people from places you already know. You decide what I can use.',
      'Say I find one person you know and another who has done the exact work. What matters most for this search?'
    ];

    function openDetails() {
      flow.detailsOpen = true;
      activateDetails();
      document.getElementById('peopleWorkspaceTitle').focus({ preventScroll: true });
    }

    function draw(moveFocus = false, focusStage = false) {
      const attempt = flow.outreach.active;
      const publicSearch = Boolean(flow.outreach.search);
      const publicRows = window.peopleOutreach.candidates(flow.outreach);
      const matches = !publicSearch && flow.step === 4 ? matchPeople(flow) : [];
      const hasDetails = publicSearch || flow.step === 4;
      const count = publicRows.length || matches.length;
      const head = el('div', '', 'people-header');
      head.append(el('span', 'Find people', 'people-plugin-tag'));
      if (publicSearch) head.append(el('span', 'Public-source demo', 'people-quiet'));
      const body = el('div', '', 'people-body');
      const resultTitle = count ? (count === 1 ? 'I found 1 person' : 'I found ' + count + ' people') : 'No people found';
      const heading = el('h3', hasDetails ? resultTitle : titles[flow.step]);
      heading.id = 'people-finder-title';
      heading.tabIndex = -1;
      body.append(heading);
      const next = step => {
        flow.step = step;
        flow.resultPerson = null;
        flow.detailsOpen = step === 4;
        draw(true);
      };
      let detailBody;
      if (hasDetails) {
        detailBody = el('div', '', 'people-body');
        if (publicSearch) {
          const editSearch = () => {
            flow.purpose = flow.outreach.search.goal;
            window.peopleOutreach.beginSearch(flow.outreach, '');
            next(0);
          };
          const restart = () => {
            window.peopleOutreach.beginSearch(flow.outreach, '');
            flow.purpose = '';
            next(0);
          };
          if (attempt) {
            detailBody.append(action('Back to results', () => {
              flow.outreach.active = null;
              window.peopleOutreach.remember(flow.outreach);
              draw(true);
            }, 'people-back-link'));
            window.peopleOutreach.draw(detailBody, flow.outreach, attempt, () => draw(true, true), restart, workbench, openConversation);
          } else {
            detailBody.classList.add('people-search-results');
            renderSearchCriteria(detailBody, flow.outreach, publicRows.length, () => draw(true));
            renderListing(detailBody, publicRows, '', index => {
              window.peopleOutreach.selectContact(flow.outreach, publicRows[index].id);
              draw(true);
            });
            const actions = el('div', '', 'people-actions people-result-actions');
            actions.append(action('Edit search', editSearch), action('New search', restart));
            detailBody.append(actions);
          }
        } else {
          if (!matches.length) body.append(el('p', 'No matches in the sources you chose.', 'people-description'));
          renderResults(detailBody, flow, next, () => draw(true), workbench, openConversation);
        }
        if (publicSearch) body.append(el('p', flow.outreach.search.goal, 'people-description people-result-request'));
        const open = action('Open results', () => {
          flow.outreach.active = null;
          flow.resultPerson = null;
          window.peopleOutreach.remember(flow.outreach);
          draw();
          openDetails();
        }, 'primary people-result-open');
        open.dataset.peopleDetails = '';
        open.setAttribute('aria-controls', 'peopleWorkspace');
        body.append(open);
        details.replaceChildren(detailBody);
      } else {
        details.replaceChildren();
        if (captions[flow.step]) body.append(el('p', captions[flow.step], 'people-description'));
        if (flow.step === 0) {
          renderPurpose(body, flow, next, () => draw(true));
          window.peopleOutreach.renderHistory(body, flow.outreach, () => {
            flow.detailsOpen = true;
            draw(true);
          });
        }
        if (flow.step === 1) renderDepartment(body, flow, next);
        if (flow.step === 2) renderSources(body, flow, next, () => draw(true));
        if (flow.step === 3) renderScenario(body, flow, next);
        if (flow.step > 0) {
          const footer = el('div', '', 'people-footer');
          footer.append(action('Back', () => next(flow.step - 1), 'quiet'),
            el('span', flow.step === 1 ? flow.purpose : flow.team, 'people-quiet'));
          body.append(footer);
        }
      }
      panel.replaceChildren(head, body);
      if (moveFocus && hasDetails && flow.detailsOpen) activateDetails();
      else syncDetails();
      if (moveFocus) {
        const stage = focusStage && flow.detailsOpen ? detailBody?.querySelector('[data-outreach-stage=reply]') : null;
        const detailHeading = hasDetails && flow.detailsOpen ? document.getElementById('peopleWorkspaceTitle') : null;
        const target = stage?.querySelector('h4') || detailHeading || heading;
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        if (stage) {
          details.scrollTop += stage.getBoundingClientRect().top - details.getBoundingClientRect().top - 8;
        }
        else if (detailHeading) details.scrollTop = 0;
        else panel.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    panel.setAttribute('aria-labelledby', 'people-finder-title');
    draw();
    return panel;
  }

  window.peopleFinder = Object.freeze({
    create: owner => {
      const outreach = window.peopleOutreach.create(owner);
      return { step: outreach.search ? 4 : 0, purpose: outreach.search?.goal || '', team: '', mode: 'none', priority: '', people: [], outreach, detailsOpen: Boolean(outreach.search), resultPerson: null, resultDrafts: new Map() };
    },
    mount,
    beginRequest,
    isRequest: text => {
      const request = text.normalize('NFKC').trim();
      if (/^(?:帮我找|我想找|我需要找|找一个|找个人)/.test(request)) {
        return !/^(?:帮我找|我想找|我需要找)(?:一下|一个|个|到)*(?:文件|文档|资料|原因|答案)/.test(request);
      }
      const ask = request.split(/\r?\n/, 1)[0].match(/^(?:(?:(?:can you|could you|please|help me) )?find (?:me )?|(?:i(?:’|'| a)m looking for|looking for|i need) (?:to find |to meet )?)(.*)$/i);
      if (!ask) return /^who (?:can|could) (?:introduce|connect)\b/i.test(request);
      return /^(?:people|someone|anyone|contacts?|investors|users|customers|project teams|partners|(?:a|an|the) (?:[\w-]+ ){0,4}(?:person|contact|founder|investor|operator|advisor|designer|engineer|recruiter|partner|manager|developer|director|officer|specialist|expert|researcher|lead|head|ceo|cto|cfo|vp|consultant|team|user|customer))\b/i.test(ask[1]);
    }
  });
})();
