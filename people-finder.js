/* Private, session-local People Finder for the static Twin demo. */
(() => {
  const examplePurpose = 'I need someone who has onboarded enterprise customers to review our first-run flow.';
  const departments = ['Product', 'Engineering', 'Design', 'Growth', 'Operations', 'People'];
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
    ['Dakota Morgan', 'People partner', 'People', 'Built employee onboarding and managed recruiting operations.', '', 'X']
  ].map(([name, role, team, evidence, via, platform]) => ({ name, role, team, evidence, via, platform }));
  const stopWords = new Set('i a an is can do who the to for of my we on our me with has have need want someone find help could should person people from and or will first run how what their this that about into through'.split(' '));
  const teamPatterns = [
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
        const evidence = terms([person.name, person.role, person.evidence].join(' '));
        const score = requested.filter(term => evidence.includes(term)).length;
        const preferredPath = Number((choice === 'direct' && !person.via) || (choice === 'warm' && Boolean(person.via)));
        return { ...person, score, preferredPath };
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
    flow.step = 1;
    if (window.peopleOutreach.supports(purpose)) window.peopleOutreach.start(flow.outreach, purpose);
    else {
      flow.outreach.active = null;
      window.peopleOutreach.remember(flow.outreach);
    }
  }

  function renderPurpose(body, flow, next, redraw) {
    const form = el('form', '', 'people-form');
    const input = el('textarea');
    input.rows = 2;
    input.required = true;
    input.maxLength = 360;
    input.value = flow.purpose;
    input.placeholder = 'e.g. Find the person at Coinbase who handles financing.';
    input.addEventListener('input', () => { flow.purpose = input.value; });
    const submit = el('button', 'Find a person', 'people-button primary');
    submit.type = 'submit';
    const actions = el('div', '', 'people-actions');
    actions.append(submit, action('Try a verified contact', () => {
      beginRequest(flow, window.peopleOutreach.verifiedRequest);
      redraw();
    }), action('Try an example', () => {
      flow.purpose = examplePurpose;
      flow.team = 'Product';
      next(1);
    }));
    form.append(field('What do you need their help with?', input), actions);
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
    message.value = person.via
      ? 'Hi ' + person.via + ', would you be comfortable introducing me to ' + person.name + '? Here’s what I’m working on: ' + flow.purpose + '\n\nI’d value their perspective if they’re open to a short conversation. Thanks!'
      : 'Hi ' + person.name + ', could I get your perspective on something? ' + flow.purpose + '\n\nWould you be open to a short conversation?';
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

  function renderResults(body, flow, next) {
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
    const addMatch = (person, best) => {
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
      }, (best ? 'primary ' : '') + 'people-draft-trigger');
      actions.append(draft);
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
    body.append(addMatch(matches[0], true));
    if (matches.length > 1) {
      const rest = el('details', '', 'people-more');
      rest.append(el('summary', 'See ' + (matches.length - 1) + ' other ' + (matches.length === 2 ? 'match' : 'matches')));
      for (const person of matches.slice(1)) rest.append(addMatch(person, false));
      body.append(rest);
    }
    const actions = el('div', '', 'people-actions people-result-actions');
    actions.append(action('Change priority', () => next(3)), action('Start another search', () => {
      flow.purpose = '';
      flow.team = '';
      flow.priority = '';
      next(0);
    }));
    body.append(actions);
  }

  function mount(flow) {
    const panel = el('section', '', 'people-finder');
    const titles = ['Who are you looking for?', 'Which department should I look in?', 'Which profiles can I use?', 'Who would you reach out to first?', 'Who I’d start with'];
    const captions = [
      'Tell me what you want to get done. I’ll help find the right person and a way to reach them.',
      'Pick the team that’s most likely to help.',
      'Add people from places you already know. You decide what I can use.',
      'Say I find one person you know and another who has done the exact work. What matters most for this search?'
    ];
    function draw(moveFocus = false, focusStage = false) {
      const attempt = flow.outreach.active;
      const head = el('div', '', 'people-header');
      const position = attempt ? 'LinkedIn outreach' : (flow.step + 1) + ' of ' + titles.length;
      head.append(el('span', 'Find people', 'people-plugin-tag'), el('span', position, 'people-quiet'));
      const body = el('div', '', 'people-body');
      const heading = el('h3', attempt ? 'A contact for your request' : titles[flow.step]);
      heading.id = 'people-finder-title';
      heading.tabIndex = -1;
      body.append(heading);
      const next = step => { flow.step = step; draw(true); };
      if (attempt) {
        body.append(el('p', attempt.goal, 'people-description'));
        window.peopleOutreach.draw(body, flow.outreach, attempt, () => draw(true, true), () => {
          flow.outreach.active = null;
          window.peopleOutreach.remember(flow.outreach);
          flow.purpose = '';
          next(0);
        });
      } else {
        if (captions[flow.step]) body.append(el('p', captions[flow.step], 'people-description'));
        if (flow.step === 0) {
          renderPurpose(body, flow, next, () => draw(true));
          window.peopleOutreach.renderHistory(body, flow.outreach, () => draw(true));
        }
        if (flow.step === 1) renderDepartment(body, flow, next);
        if (flow.step === 2) renderSources(body, flow, next, () => draw(true));
        if (flow.step === 3) renderScenario(body, flow, next);
        if (flow.step === 4) renderResults(body, flow, next);
        if (flow.step > 0 && flow.step < 4) {
          const footer = el('div', '', 'people-footer');
          footer.append(action('Back', () => next(flow.step - 1), 'quiet'),
            el('span', flow.step === 1 ? flow.purpose : flow.team, 'people-quiet'));
          body.append(footer);
        }
      }
      panel.replaceChildren(head, body);
      if (moveFocus) {
        const stage = focusStage ? body.querySelector('.people-outreach-stage:last-of-type') : null;
        const target = stage?.querySelector('h4') || heading;
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        (stage || panel).scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    panel.setAttribute('aria-labelledby', 'people-finder-title');
    draw();
    return panel;
  }

  window.peopleFinder = Object.freeze({
    create: owner => ({ step: 0, purpose: '', team: '', mode: 'none', priority: '', people: [], outreach: window.peopleOutreach.create(owner) }),
    mount,
    beginRequest,
    isRequest: text => window.peopleOutreach.supports(text) || /^(?:can you |please |help me )?(?:find (?:me |someone|people|a\s|an\s|the\s)|looking for |i(?:’|'| a)m looking for |i need (?:to find|someone)|who (?:can|could) (?:help|introduce))|^(?:帮我找|我想找|我需要找|找一个|找个人)/i.test(text.trim())
  });
})();
