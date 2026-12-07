/* Private, session-local People Finder for the static Twin demo. */
(() => {
  const examplePurpose = 'I need someone who has onboarded enterprise customers to review our first-run flow.';
  const audienceTypes = [
    ['investors', 'Funders and capital providers'],
    ['projects', 'Founders and project leads'],
    ['partners', 'Co-founders and collaborators'],
    ['users', 'Customers and product testers']
  ];
  const typeLabel = id => window.peopleWorkbench.purposeLabel(id);
  const targetLabel = flow => flow.targetType === 'other' ? flow.customTarget : typeLabel(flow.targetType);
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
    return pool.filter(person => {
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

  function authorizeSource(platform, done) {
    const dialog = el('dialog', '', 'people-permission people-authorization');
    dialog.setAttribute('aria-labelledby', 'people-permission-title');
    const header = el('div', '', 'people-authorization-header');
    const mark = el('span', platform === 'LinkedIn' ? 'in' : '𝕏', 'people-source-mark');
    mark.setAttribute('aria-hidden', 'true');
    const title = el('h2', 'Authorize ' + platform);
    title.id = 'people-permission-title';
    header.append(mark, title);
    const scope = el('div', '', 'people-authorization-scope');
    scope.append(el('strong', 'Find people from this source'), el('small', 'Read-only · This search'));
    const actions = el('div', '', 'people-actions');
    actions.append(action('Cancel', () => dialog.close()), action('Allow demo access', () => {
      dialog.close();
      done();
    }, 'primary'));
    dialog.append(header, el('p', 'This preview uses sample profiles.', 'people-quiet'), scope, actions);
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.showModal();
  }

  function beginRequest(flow, purpose) {
    flow.purpose = purpose;
    flow.targetType = '';
    flow.customTarget = '';
    flow.demoSource = '';
    flow.mode = 'none';
    flow.priority = '';
    flow.resultPerson = null;
    flow.resultDrafts.clear();
    const targetType = window.peopleWorkbench.purposeFor(purpose);
    const fundingRequest = targetType === 'investors' || targetType === 'other';
    flow.detailsOpen = window.peopleOutreach.beginSearch(flow.outreach, fundingRequest ? purpose : '');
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
      beginRequest(flow, examplePurpose);
      flow.targetType = 'other';
      flow.customTarget = 'Product specialist';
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

  function renderPersonTypes(body, flow, next) {
    const suggested = window.peopleWorkbench.purposeFor(flow.purpose);
    const select = el('div', '', 'people-types');
    select.setAttribute('role', 'group');
    select.setAttribute('aria-label', 'What kind of person');
    for (const [type, detail] of audienceTypes) {
      const choice = action('', () => { flow.targetType = type; next(2); }, 'people-type-option');
      choice.setAttribute('aria-label', typeLabel(type));
      choice.append(el('strong', typeLabel(type)), el('small', detail));
      if (type === suggested) choice.classList.add('suggested');
      if (type === flow.targetType) choice.setAttribute('aria-current', 'true');
      select.append(choice);
    }

    const other = el('details', '', 'people-other-type');
    other.open = flow.targetType === 'other';
    other.append(el('summary', 'Another type of person'));
    const custom = el('form', '', 'people-custom');
    const name = el('input');
    name.placeholder = 'e.g. Product specialist';
    name.maxLength = 55;
    name.required = true;
    name.value = flow.customTarget;
    const submit = el('button', 'Use this type', 'people-button');
    custom.append(field('Who should I look for?', name), submit);
    custom.onsubmit = event => {
      event.preventDefault();
      const value = name.value.trim();
      if (!value) return;
      const exact = audienceTypes.find(([id]) => typeLabel(id).toLowerCase() === value.toLowerCase());
      const type = exact?.[0] || window.peopleWorkbench.purposeFor(value);
      flow.targetType = type;
      flow.customTarget = type === 'other' ? value : '';
      next(2);
    };
    other.append(custom);
    body.append(select, other);
  }

  function renderSources(body, flow, next) {
    const choices = el('div', '', 'people-sources');
    const proceed = platform => {
      flow.demoSource = platform;
      flow.mode = platform ? 'sample' : 'none';
      flow.priority ||= 'experience';
      next(4);
    };
    for (const platform of ['LinkedIn', 'X']) {
      const box = el('div', '', 'people-source people-authorization-source');
      const mark = el('span', platform === 'LinkedIn' ? 'in' : '𝕏', 'people-source-mark');
      mark.setAttribute('aria-hidden', 'true');
      const info = el('div');
      info.append(el('strong', platform), el('small', 'Demo authorization', 'people-quiet'));
      const authorize = action('Authorize', () => authorizeSource(platform, () => proceed(platform)));
      authorize.setAttribute('aria-label', 'Authorize ' + platform);
      box.append(mark, info, authorize);
      choices.append(box);
    }
    const actions = el('div', '', 'people-actions');
    actions.append(action('Skip for now', () => proceed(''), 'quiet'));
    body.append(choices, actions);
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
    const context = el('div', '', 'people-result-meta');
    context.append(el('span', targetLabel(flow)));
    if (!matches.length) {
      body.append(el('p', flow.mode === 'none'
        ? 'Authorize a source to see matches.'
        : 'This network has no matches for this type of person.'));
      const actions = el('div', '', 'people-actions');
      actions.append(action('Choose sources', () => next(2), 'primary'), action('Change person type', () => next(1)));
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
      if (!person.score) card.append(el('p', 'Matches the person type you chose. Check their experience for this request.', 'people-quiet'));
      card.append(route(person));
      const actions = el('div', '', 'people-actions');
      const draft = action(person.via ? 'Draft intro request' : 'Draft a message', () => {
        const existing = card.querySelector('.people-draft textarea');
        if (existing) existing.focus();
        else makeDraft(flow, person, card);
      }, 'primary people-draft-trigger');
      actions.append(draft, action('View conversation', () => {
        const key = person.url ? person.platform.toLowerCase() + ':' + person.url.replace(/\/$/, '') : 'sample:' + person.name;
        const thread = workbench.ensure({ key, name: person.name, role: person.role, organization: person.organization, platform: person.platform, profile: person.url, purpose: flow.targetType, goal: flow.purpose, sample: !person.url });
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
      fit: person.score ? 'Relevant experience' : 'Type match',
      profile: person.url,
      reason: person.evidence?.split(/[.;]/, 1)[0] || ''
    }));
    renderListing(body, rows, flow.demoSource + ' demo', index => {
      flow.resultPerson = index;
      redraw();
    });
    const actions = el('div', '', 'people-actions people-result-actions');
    actions.append(action('Change source', () => next(2)), action('Change priority', () => next(3)), action('Start another search', () => {
      flow.purpose = '';
      flow.targetType = '';
      flow.customTarget = '';
      flow.priority = '';
      next(0);
    }));
    body.append(actions);
  }

  function mount(flow, { details, syncDetails, activateDetails, workbench, openConversation }) {
    const panel = el('section', '', 'people-finder');
    const titles = ['What kind of person are you looking for?', 'Who should I look for?', 'Where should I look?', 'Who would you reach out to first?', 'I’ve checked your results'];
    const captions = [
      'Tell me who you need to reach and what you want to get done.',
      '',
      'Choose a source for this search.',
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
        if (flow.step === 1) renderPersonTypes(body, flow, next);
        if (flow.step === 2) renderSources(body, flow, next);
        if (flow.step === 3) renderScenario(body, flow, next);
        if (flow.step > 0) {
          const footer = el('div', '', 'people-footer');
          footer.append(action('Back', () => next(flow.step - 1), 'quiet'));
          if (flow.step > 1) footer.append(el('span', targetLabel(flow), 'people-quiet'));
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
      return { step: outreach.search ? 4 : 0, purpose: outreach.search?.goal || '', targetType: '', customTarget: '', demoSource: '', mode: 'none', priority: '', outreach, detailsOpen: Boolean(outreach.search), resultPerson: null, resultDrafts: new Map() };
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
