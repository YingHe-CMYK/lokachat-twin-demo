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

  function publishRecommendations(flow, knownRows, syncRecommendations) {
    if (!syncRecommendations) return;
    const publicSearch = flow.step === 4 ? flow.outreach.search : null;
    const people = publicSearch
      ? reviewCandidates(window.peopleOutreach.allCandidates(flow.outreach), flow.criteria)
        .map(person => window.peopleOutreach.conversationPerson(person, publicSearch.goal))
      : [];
    people.push(...knownRows.map(person => resultPerson(person, flow.purpose)));
    const criteria = typeof flow.step === 'number' && flow.step > 0 ? flow.criteria : [];
    syncRecommendations(people, flow.purpose, criteria);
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

  function field(label, input) {
    const wrapper = el('label', '', 'people-field');
    wrapper.append(el('span', label), input);
    return wrapper;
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
    flow.criteria = purpose ? window.TwinPeopleCriteria.create(purpose) : [];
    clearPublicSearch(flow);
    flow.detailsOpen = false;
    flow.step = purpose ? 'review' : 0;
  }

  function clearPublicSearch(flow) {
    flow.outreach.search = null;
    window.peopleOutreach.remember(flow.outreach);
  }

  function editCriteria(flow, goal = flow.purpose) {
    if (!goal) return;
    if (flow.purpose !== goal) flow.criteria = [];
    flow.purpose = goal;
    if (!flow.criteria?.length) flow.criteria = window.TwinPeopleCriteria.create(goal);
    clearPublicSearch(flow);
    flow.detailsOpen = false;
    flow.step = 'review';
  }

  function confirmCriteria(flow, criteria, knownContacts, next) {
    flow.criteria = criteria;
    flow.mode = 'none';
    flow.demoSource = '';
    flow.priority = '';
    const hasPublic = window.peopleOutreach.beginCriteriaSearch(flow.outreach, flow.purpose, criteria);
    if (hasPublic || reviewCandidates(knownContacts(), criteria).length) {
      next(4);
      return;
    }
    const hasDemo = reviewCandidates(samplePeople, criteria).length > 0;
    next(hasDemo ? 1 : 4);
  }

  function renderPurpose(body, flow, redraw, onRequestDraft) {
    const examples = el('div', '', 'people-form');
    if (onRequestDraft) {
      const scenario = action('', () => onRequestDraft(window.peopleOutreach.verifiedRequest), 'people-scenario-example');
      scenario.append(el('strong', 'Cash Flow Exchange'), el('span', 'Find a financing partner for an AI subscription app.', 'people-quiet'));
      examples.append(scenario);
    }
    const actions = el('div', '', 'people-actions');
    actions.append(action('Try a product example', () => {
      beginRequest(flow, examplePurpose);
      flow.targetType = 'other';
      flow.customTarget = 'Product specialist';
      onRequestDraft?.(null);
      redraw();
    }));
    examples.append(actions);
    body.append(examples);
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

  function renderSearchCriteria(body, session, rows, confirmed, actions, redraw, knownRows) {
    const search = session.search;
    const criteria = window.peopleOutreach.criteriaFor(session);
    const filters = search.filters ||= window.peopleOutreach.requestedFilters(search.goal);
    const options = window.peopleOutreach.allCandidates(session);
    const active = Number(Boolean(filters.company)) + Number(Boolean(filters.role)) + Number(Boolean(filters.exactCase));
    const updateFilters = key => {
      search.refineOpen = true;
      window.peopleOutreach.remember(session);
      redraw(key);
    };
    const toolbar = el('div', '', 'people-search-toolbar');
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
    const summary = el('div', '', 'people-search-summary');
    summary.append(el('strong', rows.length + (rows.length === 1 ? ' person' : ' people')),
      el('small', rows.some(person => person.knownContact) ? 'Public profiles and your contacts' : 'Curated public profiles', 'people-quiet'));
    toolbar.append(summary, toggle);
    const fields = el('div', '', 'people-refine-fields');
    function criterion(label, key, initial, pairs) {
      const select = el('select');
      select.setAttribute('aria-label', label);
      select.dataset.peopleFilter = key;
      select.append(new Option(initial, ''));
      for (const [value, text] of new Map(pairs)) select.append(new Option(text, value));
      select.value = filters[key];
      select.addEventListener('change', () => {
        filters[key] = select.value;
        updateFilters(key);
      });
      return field(label, select);
    }
    const roles = {
      'chief-executive': 'Executive',
      origination: 'Origination',
      investment: 'Investment',
      financing: 'Prime financing'
    };
    const organizations = [...options, ...knownRows].map(person => person.organization).filter(Boolean);
    fields.append(criterion('Company', 'company', 'Any company', organizations.map(name => [name, name])),
      criterion('Role', 'role', 'Any role', options.map(person => [person.roleGroup, roles[person.roleGroup]])));
    if (options.some(person => person.hasAiAppCase)) {
      const exact = el('label', '', 'people-refine-exact');
      const check = el('input');
      check.type = 'checkbox';
      check.dataset.peopleFilter = 'exactCase';
      check.checked = filters.exactCase;
      check.addEventListener('change', () => {
        filters.exactCase = check.checked;
        updateFilters('exactCase');
      });
      exact.append(check, el('span', 'Documented AI app deal only'));
      fields.append(exact);
    }
    if (!search.criteria?.length) {
      const conditions = el('div', '', 'people-search-conditions');
      for (const label of [criteria.goal, ...criteria.conditions]) conditions.append(el('span', label));
      refine.append(conditions);
    }
    refine.append(fields, el('p', criteria.unverified, 'people-quiet people-filter-note'));
    renderConfirmedCriteria(refine, confirmed);
    if (active) actions.prepend(action('Clear filters', () => {
      Object.assign(filters, { company: '', role: '', exactCase: false });
      updateFilters('company');
    }));
    refine.append(actions);
    body.append(toolbar, refine);
  }

  function renderConfirmedCriteria(body, criteria) {
    if (!criteria?.length) return;
    const details = el('details', '', 'people-confirmed-criteria');
    const list = el('ul');
    details.append(el('summary', 'Confirmed criteria'));
    for (const criterion of criteria) {
      list.append(el('li', (criterion.required ? 'Required: ' : 'Preferred: ') + criterion.text));
    }
    details.append(list);
    body.append(details);
  }

  function renderListing(root, rows, label, personForRow, { openConversation, saveContact, isContactSaved }) {
    const summary = el('div', '', 'people-list-summary');
    summary.append(el('strong', rows.length + (rows.length === 1 ? ' person' : ' people')), el('span', label, 'people-quiet'));
    if (!rows.length) {
      if (label) root.append(summary);
      root.append(el('p', 'No people match the current criteria and filters.', 'people-search-empty'));
      return;
    }
    const list = el('ul', '', 'people-results-list');
    list.setAttribute('aria-label', 'People found');
    for (const [index, row] of rows.entries()) {
      const person = personForRow(row);
      const item = el('li');
      const open = action('', () => openConversation(person), 'people-result-person');
      open.setAttribute('aria-label', 'View ' + row.name);
      const avatar = window.peopleWorkbench.contactAvatar(person);
      const identity = el('span', '', 'people-result-identity');
      const position = [row.role, row.organization].filter(Boolean).join(' · ');
      identity.append(el('strong', row.name), el('span', position, 'people-quiet'));
      open.append(avatar, identity);
      const match = person.match;
      if (match?.total) {
        const fit = el('span', `${match.supported}/${match.total} criteria`, 'people-list-fit');
        fit.id = 'people-result-fit-' + index;
        open.setAttribute('aria-describedby', fit.id);
        open.append(fit);
      }
      item.append(open);
      const knownChannel = row.knownContact ? row.channels.find(channel => channel.name !== 'Email') : null;
      const profile = row.knownContact ? knownChannel?.url : row.profile;
      if (profile) {
        const platform = knownChannel?.name || (row.platform === 'X' ? 'X' : 'LinkedIn');
        const link = el('a', platform === 'X' ? '𝕏' : '', 'people-profile-link');
        if (platform !== 'X') {
          const icon = el('img');
          icon.src = 'source-icons/channel-' + platform.toLowerCase() + '.svg';
          icon.alt = '';
          link.append(icon);
        }
        link.href = profile;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', 'Open ' + row.name + ' on ' + platform);
        item.append(link);
      }
      if (saveContact && isContactSaved) {
        const save = action('', () => {
          if (isContactSaved(person.key)) return;
          saveContact(person);
          updateSave();
        }, 'people-result-save');
        function updateSave() {
          const saved = isContactSaved(person.key);
          save.textContent = saved ? 'Saved' : 'Save';
          save.setAttribute('aria-label', (saved ? 'Saved ' : 'Save ') + person.name + ' to contacts');
          save.setAttribute('aria-disabled', String(Boolean(saved)));
        }
        updateSave();
        item.append(save);
      }
      list.append(item);
    }
    if (label) root.append(summary);
    root.append(list);
  }

  function renderDemoResults(body, flow, rows, contacts) {
    renderListing(body, rows, flow.demoSource + ' sample profiles', person => sampleContact(person, flow), contacts);
  }

  function mount(flow, { details, syncDetails, activateDetails, syncRecommendations, onRequestDraft, onEditCriterion,
    knownContacts = () => [], ...contacts }) {
    const panel = el('section', '', 'people-finder');
    const titles = ['What kind of person are you looking for?', 'Who should I look for?', 'Where should I look?', 'Who would you reach out to first?'];
    const captions = [
      'Describe who you need to reach in the message box below.',
      'The public catalog has no match for these criteria. Try the labeled sample network.',
      'Choose a sample network for this search.',
      'Say I find one person you know and another who has done the exact work. What matters most for this search?'
    ];

    function draw(moveFocus = false) {
      const hasDetails = flow.step === 4;
      const reviewing = flow.step === 'review';
      const publicSearch = hasDetails && Boolean(flow.outreach.search?.ids?.length);
      const publicRows = publicSearch ? reviewCandidates(window.peopleOutreach.candidates(flow.outreach), flow.criteria) : [];
      const knownRows = hasDetails && flow.criteria.length && flow.mode !== 'sample'
        ? reviewCandidates(knownContacts(), flow.criteria) : [];
      const matches = hasDetails && !publicSearch && !knownRows.length ? matchPeople(flow).map(sampleRow) : [];
      const next = step => {
        flow.step = step;
        flow.detailsOpen = step === 4;
        draw(true);
      };
      panel.className = hasDetails ? 'people-search-receipt' : 'people-finder';
      let heading;
      if (hasDetails) {
        panel.removeAttribute('aria-labelledby');
        const detailBody = el('div', '', 'people-body');
        let count = matches.length;
        const revise = () => {
          editCriteria(flow);
          draw(true);
        };
        const restart = () => {
          beginRequest(flow, '');
          draw(true);
          onRequestDraft?.('');
        };
        const actions = el('div', '', 'people-actions people-result-actions');
        actions.append(action('Edit criteria', revise), action('New search', restart));
        if (publicSearch) {
          detailBody.classList.add('people-search-results');
          const filters = flow.outreach.search.filters;
          const knownVisible = knownRows.filter(person => !filters?.role && !filters?.exactCase
            && (!filters?.company || person.organization === filters.company));
          const rows = [...publicRows, ...knownVisible].sort((a, b) => (b.review?.score || 0) - (a.review?.score || 0));
          count = reviewCandidates(window.peopleOutreach.allCandidates(flow.outreach), flow.criteria).length + knownRows.length;
          renderSearchCriteria(detailBody, flow.outreach, rows, flow.criteria, actions, key => {
            const top = details.scrollTop;
            draw();
            details.scrollTop = top;
            details.querySelector(`[data-people-filter="${key}"]`)?.focus({ preventScroll: true });
          }, knownRows);
          renderListing(detailBody, rows, '', row => resultPerson(row, flow.purpose), contacts);
        } else if (knownRows.length) {
          count = knownRows.length;
          renderListing(detailBody, knownRows, 'Your contacts', row => resultPerson(row, flow.purpose), contacts);
          renderConfirmedCriteria(detailBody, flow.criteria);
          detailBody.append(actions);
        } else if (flow.mode === 'sample') {
          renderDemoResults(detailBody, flow, matches, contacts);
          actions.append(action('Change source', () => next(2)), action('Change priority', () => next(3)));
          const filters = el('details', '', 'people-confirmed-criteria people-result-options');
          filters.append(el('summary', 'Search options'));
          renderConfirmedCriteria(filters, flow.criteria);
          filters.append(actions);
          detailBody.append(filters);
        } else {
          const scope = 'The curated profiles don’t provide enough evidence for a match.';
          detailBody.append(el('p', scope, 'people-search-empty'));
          renderConfirmedCriteria(detailBody, flow.criteria);
          detailBody.append(actions);
        }
        details.replaceChildren(detailBody);
        const noun = flow.mode === 'sample' ? (count === 1 ? 'sample contact' : 'sample contacts')
          : (count === 1 ? 'contact' : 'contacts');
        const receipt = el('p', count ? `Found ${count} ${noun}.` : 'No matches found.');
        const view = action('View results', () => {
          flow.detailsOpen = true;
          activateDetails();
          document.getElementById('peopleWorkspaceTitle')?.focus({ preventScroll: true });
        }, 'people-view-results');
        view.setAttribute('aria-controls', 'peopleWorkspace');
        panel.replaceChildren(receipt, view);
      } else {
        details.replaceChildren();
        const head = el('div', '', 'people-header');
        head.append(el('span', 'Find people', 'people-plugin-tag'));
        const body = el('div', '', 'people-body');
        heading = el('h3', reviewing ? 'Your search plan' : titles[flow.step]);
        heading.id = 'people-finder-title';
        heading.tabIndex = -1;
        panel.setAttribute('aria-labelledby', heading.id);
        body.append(heading);
        if (captions[flow.step]) body.append(el('p', captions[flow.step], 'people-description'));
        if (reviewing) {
          window.TwinPeoplePlan.mount(body, {
            criteria: flow.criteria,
            onChange: criteria => { flow.criteria = criteria; },
            onEditCriterion,
            onSearch: criteria => confirmCriteria(flow, criteria, knownContacts, next)
          });
        }
        if (flow.step === 0) {
          renderPurpose(body, flow, () => draw(true), onRequestDraft);
        }
        if (flow.step === 1) renderPersonTypes(body, flow, next);
        if (flow.step === 2) renderSources(body, flow, next);
        if (flow.step === 3) renderScenario(body, flow, next);
        if (reviewing || flow.step > 0) {
          const footer = el('div', '', 'people-footer');
          const previous = reviewing ? 0 : flow.step === 1 ? 'review' : flow.step - 1;
          footer.append(action(reviewing ? 'Edit request' : 'Back', () => {
            next(previous);
            if (reviewing) onRequestDraft?.(flow.purpose);
          }, 'quiet'));
          if (flow.step > 1) footer.append(el('span', targetLabel(flow), 'people-quiet'));
          body.append(footer);
        }
        panel.replaceChildren(head, body);
      }
      publishRecommendations(flow, knownRows, syncRecommendations);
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
        }
      }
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
        detailsOpen: Boolean(outreach.search)
      };
    },
    mount,
    editCriteria,
    beginRequest,
    isRequest: text => {
      const request = text.normalize('NFKC').trim();
      if (/^(?:帮我找|我想找|我需要找|找一个|找个人)/.test(request)) {
        return !/^(?:帮我找|我想找|我需要找)(?:一下|一个|个|到)*(?:文件|文档|资料|原因|答案)/.test(request);
      }
      const ask = request.split(/\r?\n/, 1)[0].match(/^(?:(?:(?:can you|could you|please|help me) )?find (?:me )?|(?:i(?:’|'| a)m looking for|looking for|i need) (?:to find |to meet )?)(.*)$/i);
      if (!ask) return /^who (?:can|could) (?:introduce|connect)\b/i.test(request);
      return /^(?:(?:a|an|the) )?(?:[\w-]+ ){0,5}(?:people|person|someone|anyone|contacts?|investors?|users?|customers?|clients?|project teams?|partners?|founders?|owners?|influencers?|creators?|candidates?|operators?|advisors?|designers?|engineers?|recruiters?|managers?|developers?|directors?|officers?|specialists?|experts?|researchers?|leads?|heads?|ceos?|ctos?|cfos?|vps?|consultants?)\b/i.test(ask[1]);
    }
  });
})();
