/* In-chat outreach review. No account access or sending is performed here. */
(() => {
  const verifiedRequest = 'I’m looking for someone who can fund user acquisition for an AI subscription app and be repaid from the subscriptions that campaign brings in.';
  const contacts = {
    cashflow: {
      name: 'Mark Loranger',
      role: 'CEO',
      organization: 'Braavo Capital',
      profile: 'https://www.linkedin.com/in/markloranger',
      roleSource: 'https://www.prnewswire.com/news-releases/braavo-capital-commits-over-60mm-to-ua-cohort-financing-facilities-302915373.html',
      source: 'https://www.getbraavo.com/blog/how-lovi-used-ua-cohort-financing-to-triple-ad-spend-without-tying-up-equity/',
      sourceLabel: 'Braavo’s Lovi case study',
      evidence: 'Braavo financed Lovi’s user acquisition, tying repayment to the revenue from the group of customers each campaign brought in.',
      match: 'Braavo ties acquisition financing to new subscription revenue.',
      fit: 'Exact case',
      reason: 'Financed Lovi’s AI subscription app',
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
      roleSource: 'https://pvxpartners.com/team',
      source: 'https://pvxpartners.com/faq',
      sourceLabel: 'PvX cohort financing',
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
      roleSource: 'https://www.generalcatalyst.com/team/pranav-singhvi',
      source: 'https://www.generalcatalyst.com/stories/the-unbundling-of-growth-equity',
      sourceLabel: 'Customer Value financing strategy',
      evidence: 'Singhvi co-authored the description of a strategy that funds customer acquisition and recovers its investment from the resulting customer value.',
      match: 'Written a growth financing strategy linked to the value of newly acquired customers.',
      fit: 'Related fit',
      reason: 'Acquisition spend funded against customer value',
      roleGroup: 'investment',
      draft: 'Hi Pranav, I read your piece on funding customer acquisition against the value those customers generate. We’re exploring a similar structure for an AI subscription app. Would your team review this type of opportunity?'
    },
    coinbase: {
      name: 'Matt Boyd',
      role: 'Head of Prime Financing',
      organization: 'Coinbase Institutional',
      profile: 'https://www.linkedin.com/in/matt-boyd-b871b51/',
      roleSource: 'https://www.coinbase.com/institutional/about',
      source: 'https://www.linkedin.com/posts/matt-boyd-b871b51_the-next-wave-of-institutional-crypto-is-activity-7391190044599906304-71HG',
      sourceLabel: 'Original LinkedIn post',
      evidence: 'He wrote about structured lending and collateral management at Coinbase Prime and invited people exploring institutional financing to message him.',
      match: 'Leads financing for institutions at Coinbase Prime.',
      fit: 'Role match',
      reason: 'Leads institutional financing',
      roleGroup: 'financing',
      draft: 'Hi Matt, I read your post on financing at Coinbase Prime. Would your team be the right place to discuss an institutional financing partnership?',
      previousDraft: 'Hi Matt, I saw your post about structured lending and collateral management at Coinbase Prime. I’m looking for the right person to speak with about an institutional financing partnership. Would your team be the right place to start?'
    }
  };
  const personFor = attempt => contacts[attempt.contactId] || contacts.coinbase;
  function workbenchPerson(attempt) {
    const person = personFor(attempt);
    return { key: 'linkedin:' + person.profile.replace(/\/$/, ''), name: person.name, role: person.role, organization: person.organization, profile: person.profile, platform: 'LinkedIn', goal: attempt.goal };
  }
  function recordTimeline(workbench, attempt, quiet = false) {
    const person = workbenchPerson(attempt);
    const prefix = attempt.searchId || attempt.contactId + '-' + attempt.startedAt;
    if (attempt.sent) workbench.log(person, { id: prefix + '-sent', direction: 'sent',
      text: attempt.draft, channel: 'LinkedIn', at: attempt.sentAt });
    const reply = attempt.reply;
    if (reply && !reply.sample) workbench.log(person, { id: reply.id || prefix + '-reply',
      direction: 'received', text: reply.text, channel: 'LinkedIn', at: reply.at, kind: reply.kind }, quiet);
  }
  const outcomes = {
    referral: { label: 'Offered an introduction', handoff: 'Decide whether to take the introduction and what to tell the new contact.' },
    materials: { label: 'Asked for materials', handoff: 'Choose which materials to share and review the reply.' },
    meeting: { label: 'Wants to meet', handoff: 'Choose a time and confirm what you want to discuss.' },
    owner: { label: 'Needs your decision', handoff: 'Review the request personally before a commitment or disclosure.' },
    closed: { label: 'Declined', handoff: '' },
    other: { label: 'No next step yet', handoff: '' }
  };
  const advanceTypes = ['referral', 'materials', 'meeting'];
  const examples = [
    ['A polite reply', 'Thanks for reaching out. Appreciate the note.'],
    ['An introduction', 'I can introduce you to the person who handles financing partnerships.'],
    ['A request for materials', 'Could you send a short overview of what you’re building?'],
    ['A meeting request', 'Happy to chat. Does next Tuesday work for a 15-minute call?']
  ];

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

  function candidates(session) {
    const search = session.search;
    if (!search) return [];
    const filters = search.filters || requestedFilters(search.goal);
    return search.ids.map(id => ({ id, ...contacts[id] })).filter(person =>
      (!filters.role || person.roleGroup === filters.role) &&
      (!filters.company || person.organization === filters.company) &&
      (!filters.exactCase || person.hasAiAppCase));
  }

  function assessReply(text) {
    const clauses = text.replace(/[,，]\s*(?:but\b|however\b|但是|但)/gi, '. ').match(/[^.!?。！？\n;；]+[.!?。！？]?/g) || [text];
    const rules = [
      ['owner', /\b(?:can|could|would|will|please|want to|need to|let(?:'|’)s)\b.{0,60}\b(?:agree to|pric(?:e|ing)|valuation|term sheet|sign|commit|nda|confidential|directly with you|speak with (?:you|the founder))\b|签署|保密协议|(?:确认|谈|确定).{0,8}(?:价格|估值|额度|条款)|本人聊/i],
      ['meeting', /\b(?:happy to|would love to|let(?:'|’)s|can we|could we|would you|available to)\s+(?:have\s+(?:a |an ))?(?:chat|meet|talk|schedule|set up|jump on)\b|\b(?:book|schedule|set up)\b.{0,45}\b(?:a call|meeting|time)\b|\bdoes .{1,35} work\b|\b(?:see you (?:on|at)|confirm(?:ing|ed)? (?:the |our )?(?:call|meeting)|that time works)\b|约个时间|约时间|约个会|聊一下|什么时候方便/i],
      ['referral', /\b(?:i|we)\s+(?:can|could|will|would be happy to|(?:'|’)ll)\s+(?:put you in touch|introduce you|connect you|refer you)\b|\b(?:let me|happy to)\s+(?:connect|introduce|refer)\s+you\b|(?:我|可以|愿意).{0,7}(?:介绍|引荐|推荐|转给|帮你联系)/i],
      ['materials', /\b(?:please|can you|could you|would you|feel free to)\s+(?:share|send|forward|provide)\b|\b(?:what|do you have)\b.{0,35}\b(?:overview|deck|details|one.pager)\b|(?:请|可以|能否|麻烦).{0,10}(?:发|给|分享).{0,15}(?:资料|介绍|简报|材料|方案)/i],
      ['closed', /\b(?:not interested|not a fit|won(?:'|’)t be moving forward|can(?:'|’)t help|please stop)\b|暂不考虑|没有兴趣|不感兴趣|不合适|别再联系/i]
    ];
    const positive = clauses.filter(clause => !/\b(?:can(?:'|’)t|cannot|won(?:'|’)t|unable to|not able to|don(?:'|’)t)\s+(?:introduce|connect|refer|meet|schedule|send|share|book)\b|(?:不能|不便|不方便|无法|暂不)(?:引荐|介绍|会议|约|分享|聊)/i.test(clause));
    for (const [kind, pattern] of rules) {
      const evidence = (kind === 'closed' ? clauses : positive).find(clause => pattern.test(clause));
      if (evidence) return { kind, excerpt: evidence.trim() };
    }
    return { kind: 'other', excerpt: text };
  }

  function el(tag, content, className) {
    const element = document.createElement(tag);
    if (content) element.textContent = content;
    if (className) element.className = className;
    return element;
  }

  function button(label, onClick, primary = false) {
    const action = el('button', label, 'people-button' + (primary ? ' primary' : ''));
    action.type = 'button';
    action.addEventListener('click', onClick);
    return action;
  }

  function link(label, url, className = 'people-evidence-link') {
    const anchor = el('a', label, className);
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  function field(label, input) {
    const wrapper = el('label', '', 'people-field');
    wrapper.append(el('span', label), input);
    return wrapper;
  }

  const storageKey = 'loka-people-outreach';

  function remember(session) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        owner: session.owner,
        attempts: session.attempts,
        search: session.search,
        activeIndex: session.attempts.indexOf(session.active),
        rules: session.rules
      }));
    } catch {}
  }

  function restore(owner) {
    const session = { owner, active: null, search: null, attempts: [], rules: { referral: true, materials: true, meeting: true }, rulesOpen: false };
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (saved?.owner === owner && Array.isArray(saved.attempts)) {
        session.attempts = saved.attempts;
        for (const attempt of session.attempts) {
          const contact = personFor(attempt);
          if (!attempt.approved && !attempt.sent && attempt.draft === contact.previousDraft) attempt.draft = contact.draft;
        }
        session.active = session.attempts[saved.activeIndex] || null;
        session.search = saved.search || null;
        if (session.active && !session.search) {
          const attempt = session.active;
          const ids = [...new Set([...matchRequest(attempt.goal), attempt.contactId || 'coinbase'])];
          session.search = { id: attempt.searchId || crypto.randomUUID(), goal: attempt.goal, ids, startedAt: attempt.startedAt };
          attempt.searchId = session.search.id;
          session.active = null;
        }
        session.rules = { ...session.rules, ...saved.rules };
      }
    } catch {}
    return session;
  }

  function rulePanel(session) {
    const details = el('details', '', 'people-outreach-rules');
    details.open = session.rulesOpen;
    details.append(el('summary', 'When should I ask you to take over?'));
    const choices = el('div', '', 'people-outreach-choices');
    for (const kind of advanceTypes) {
      const label = el('label');
      const checkbox = el('input');
      checkbox.type = 'checkbox';
      checkbox.checked = session.rules[kind];
      checkbox.addEventListener('change', () => {
        session.rules[kind] = checkbox.checked;
        remember(session);
      });
      label.append(checkbox, el('span', outcomes[kind].label));
      choices.append(label);
    }
    details.append(choices, el('p', 'Requests involving terms, commitments or confidential material always need you.', 'people-quiet'));
    details.addEventListener('toggle', () => { session.rulesOpen = details.open; });
    return details;
  }

  function metrics(session, attempt) {
    const recorded = session.attempts.filter(item => item.reply?.confirmed && !item.reply.sample);
    const advanced = recorded.filter(item => advanceTypes.includes(item.reply.kind));
    const row = el('dl', '', 'people-outreach-metrics');
    const seconds = attempt.approvedAt === null ? null : Math.floor((attempt.approvedAt - attempt.startedAt) / 1000);
    const elapsed = seconds === null ? 'Pending' : seconds < 1 ? '<1 sec' : seconds + ' sec';
    const values = [
      ['Time to approved draft', elapsed],
      ['Replies that moved things forward', advanced.length + ' of ' + recorded.length]
    ];
    for (const [label, value] of values) {
      const piece = el('div');
      piece.append(el('dt', label), el('dd', value));
      row.append(piece);
    }
    row.title = 'Draft time begins at submission. Counts one confirmed outcome per recorded conversation. Sample replies are excluded.';
    return row;
  }

  function beginSearch(session, goal) {
    const ids = matchRequest(goal);
    session.active = null;
    session.search = ids.length ? { id: crypto.randomUUID(), goal, ids, filters: requestedFilters(goal), startedAt: Date.now() } : null;
    remember(session);
    return Boolean(session.search);
  }

  function selectContact(session, contactId) {
    const search = session.search;
    if (!search?.ids.includes(contactId)) return;
    const existing = session.attempts.find(attempt => attempt.searchId === search.id && (attempt.contactId || 'coinbase') === contactId);
    if (existing) {
      session.active = existing;
      return;
    }
    const contact = contacts[contactId];
    const attempt = {
      goal: search.goal,
      searchId: search.id,
      contactId,
      draft: contactId === 'coinbase' && /\b(?:collateral|margin)\b|抵押|保证金/i.test(search.goal)
        ? contact.draft.replace('an institutional financing partnership', 'institutional collateral management')
        : contact.draft,
      startedAt: search.startedAt,
      approvedAt: null,
      approved: false,
      sent: false,
      samplesOpen: false,
      replyText: '',
      reply: null,
      ownerTookOver: false
    };
    session.attempts.push(attempt);
    session.active = attempt;
  }

  function recordReply(attempt, text, sample) {
    const value = text.trim();
    const { kind, excerpt } = assessReply(value);
    attempt.reply = { id: crypto.randomUUID(), at: Date.now(), text: value, excerpt, kind, suggested: kind, sample, confirmed: false };
  }

  function renderDraft(root, session, attempt, update) {
    const section = el('section', '', 'people-outreach-stage');
    const contact = personFor(attempt);
    const header = el('div', '', 'people-draft-heading');
    header.append(el('h4', 'LinkedIn message'),
      el('span', attempt.approved ? 'Approved' : 'Draft', 'people-draft-status'));
    const draft = el('textarea');
    draft.rows = 4;
    draft.maxLength = 1600;
    draft.value = attempt.draft;
    draft.readOnly = attempt.approved;
    draft.setAttribute('aria-label', 'LinkedIn message draft');
    section.append(header, draft);
    const actions = el('div', '', 'people-actions');
    if (!attempt.approved) {
      const approve = button('Approve draft', () => {
        const value = draft.value.trim();
        if (!value) return;
        attempt.draft = value;
        attempt.approved = true;
        attempt.approvedAt ??= Date.now();
        update();
      }, true);
      approve.disabled = !draft.value.trim();
      draft.addEventListener('input', () => {
        attempt.draft = draft.value;
        approve.disabled = !draft.value.trim();
        remember(session);
      });
      actions.append(approve);
    } else {
      const status = el('p', '', 'people-quiet');
      status.setAttribute('role', 'status');
      const copy = button('Copy draft', async () => {
        try {
          await navigator.clipboard.writeText(attempt.draft);
          status.textContent = 'Draft copied.';
        } catch {
          draft.select();
          status.textContent = 'Draft selected for copying.';
        }
      });
      actions.append(copy, link('Open LinkedIn', contact.profile, 'people-button'), button('Edit draft', () => {
        attempt.approved = false;
        update();
      }));
      section.append(actions, status);
    }
    if (!attempt.approved) section.append(actions);
    root.append(section);
  }

  function renderReplyEntry(root, session, attempt, update) {
    const section = el('section', '', 'people-outreach-stage');
    if (!attempt.sent) {
      section.append(button('Mark as sent on LinkedIn', () => {
        attempt.sent = true;
        attempt.sentAt = Date.now();
        attempt.reply = null;
        update();
      }));
    } else {
      section.dataset.outreachStage = 'reply';
      section.append(el('h4', 'Waiting for a reply'));
      const form = el('form');
      const input = el('textarea');
      input.rows = 3;
      input.maxLength = 2400;
      input.required = true;
      input.value = attempt.replyText;
      input.addEventListener('input', () => {
        attempt.replyText = input.value;
        remember(session);
      });
      const submit = el('button', 'Review reply', 'people-button primary');
      submit.type = 'submit';
      form.append(field('Paste the reply you received', input), submit);
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (!input.value.trim()) { input.focus(); return; }
        recordReply(attempt, input.value, false);
        update();
      });
      section.append(form);
    }
    root.append(section);
  }

  function renderSamples(root, attempt, update) {
    const details = el('details', '', 'people-outreach-rules');
    details.open = attempt.samplesOpen;
    details.append(el('summary', 'Try a simulated reply'));
    const actions = el('div', '', 'people-actions');
    for (const [label, sample] of examples) {
      actions.append(button(label, () => {
        recordReply(attempt, sample, true);
        update();
      }));
    }
    details.append(actions);
    details.addEventListener('toggle', () => { attempt.samplesOpen = details.open; });
    root.append(details);
  }

  function renderAssessment(root, session, attempt, update) {
    const reply = attempt.reply;
    const section = el('section', '', 'people-outreach-stage');
    section.dataset.outreachStage = 'reply';
    section.append(el('h4', reply.sample ? 'Simulated reply' : 'Reply you recorded'), el('blockquote', reply.text));
    const needsOwner = reply.kind === 'owner' || session.rules[reply.kind];
    if (reply.confirmed) {
      const title = attempt.ownerTookOver ? 'You’ve taken over' : needsOwner ? 'Over to you' : outcomes[reply.kind].label;
      const outcome = el('div', '', needsOwner ? 'people-outreach-handoff' : 'people-outreach-outcome');
      outcome.append(el('h4', title));
      if (needsOwner) outcome.append(el('p', outcomes[reply.kind].handoff));
      if (needsOwner && !attempt.ownerTookOver) {
        outcome.append(button('I’ll take it', () => { attempt.ownerTookOver = true; update(); }, true));
      }
      section.append(outcome);
    } else {
      const select = el('select');
      for (const [kind, outcome] of Object.entries(outcomes)) select.append(new Option(outcome.label, kind));
      select.value = reply.kind;
      select.addEventListener('change', () => { reply.kind = select.value; update(); });
      section.append(field('What changed in this reply?', select));
      if (reply.suggested === reply.kind && reply.kind !== 'other') {
        section.append(el('p', 'What I picked up: “' + reply.excerpt.slice(0, 210) + '”', 'people-quiet'));
      }
      const actions = el('div', '', 'people-actions');
      actions.append(button('Confirm outcome', () => { reply.confirmed = true; update(); }, true),
        button('Cancel review', () => { attempt.reply = null; update(); }));
      section.append(actions);
    }
    if (reply.confirmed && reply.sample) {
      section.append(button('End simulation', () => {
        attempt.reply = null;
        attempt.ownerTookOver = false;
        update();
      }));
    }
    root.append(section);
  }

  function renderHistory(root, session, resume) {
    if (!session.attempts.length) return;
    const details = el('details', '', 'people-outreach-rules');
    details.append(el('summary', 'Previous outreach in this tab'));
    const list = el('div', '', 'people-options');
    for (const attempt of session.attempts.slice().reverse()) {
      const label = attempt.ownerTookOver ? 'Taken over'
        : attempt.reply?.confirmed && !attempt.reply.sample ? outcomes[attempt.reply.kind].label
        : attempt.sent ? 'Waiting for a reply' : 'Draft';
      const item = button('', () => {
        const contactId = attempt.contactId || 'coinbase';
        if (session.search?.id !== attempt.searchId || !session.search) {
          const ids = [...new Set([...matchRequest(attempt.goal), contactId])];
          session.search = { id: attempt.searchId || crypto.randomUUID(), goal: attempt.goal, ids, startedAt: attempt.startedAt };
          attempt.searchId = session.search.id;
        }
        session.active = attempt;
        resume();
      });
      item.classList.add('people-option');
      item.append(el('strong', attempt.goal), el('span', label, 'people-quiet'));
      list.append(item);
    }
    details.append(list);
    root.append(details);
  }

  function draw(root, session, attempt, update, restart, workbench, openConversation) {
    const refresh = update;
    update = () => { recordTimeline(workbench, attempt); refresh(); };
    recordTimeline(workbench, attempt);
    remember(session);
    const card = el('div', '', 'people-outreach-card');
    const contact = personFor(attempt);
    const profile = el('div', '', 'people-outreach-contact');
    const initials = contact.name.split(' ').map(part => part[0]).join('');
    const avatar = el('span', initials, 'people-contact-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    const identity = el('div');
    identity.append(el('h4', contact.name), el('p', contact.role + ' · ' + contact.organization, 'people-quiet'));
    profile.append(avatar, identity);
    const sources = el('details', '', 'people-outreach-sources');
    sources.open = Boolean(attempt.sourcesOpen);
    sources.append(el('summary', '2 sources'), el('p', contact.evidence),
      link('Verify role', contact.roleSource), link(contact.sourceLabel, contact.source));
    sources.addEventListener('toggle', () => { if (sources.isConnected) attempt.sourcesOpen = sources.open; });
    card.append(profile, el('p', contact.match, 'people-outreach-match'), sources,
      button('View conversation', () => openConversation(workbench.ensure(workbenchPerson(attempt)).key)));
    if (!attempt.sent && !attempt.reply) renderDraft(card, session, attempt, update);
    if (attempt.approved && !attempt.reply) {
      renderReplyEntry(card, session, attempt, update);
      if (!attempt.sent) renderSamples(card, attempt, update);
    }
    if (attempt.reply) renderAssessment(card, session, attempt, update);
    const more = el('details', '', 'people-outreach-more');
    more.open = Boolean(attempt.moreOpen);
    const request = el('details', '', 'people-outreach-request');
    request.append(el('summary', 'Your search'), el('p', attempt.goal));
    more.append(el('summary', 'More'), rulePanel(session), request, metrics(session, attempt),
      el('p', 'Counts confirmed, non-simulated outcomes. Drafts and replies stay in this browser tab.', 'people-quiet people-metric-note'),
      button('Start another search', restart));
    more.addEventListener('toggle', () => { if (more.isConnected) attempt.moreOpen = more.open; });
    card.append(more);
    root.append(card);
  }

  window.peopleOutreach = Object.freeze({
    verifiedRequest,
    assessReply,
    importTimeline: (session, workbench) => session.attempts.forEach(attempt => recordTimeline(workbench, attempt, true)),
    findContacts: matchRequest,
    candidates,
    criteriaFor,
    requestedFilters,
    allCandidates: session => (session.search?.ids || []).map(id => ({ id, ...contacts[id] })),
    personFor,
    create: restore,
    remember,
    renderHistory,
    beginSearch,
    selectContact,
    draw
  });
})();
