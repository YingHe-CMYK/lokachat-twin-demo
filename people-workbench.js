/* A private outreach log for this browser tab. */
(() => {
  const reminderLead = 15 * 60 * 1000;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeFormat = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });

  function el(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function button(text, action, primary = false) {
    const element = el('button', text, 'people-button' + (primary ? ' primary' : ''));
    element.type = 'button';
    element.addEventListener('click', action);
    return element;
  }

  const purposes = [
    ['investors', 'Investors', /\b(?:investors?|funders?|fundrais\w*|financ\w*|fund (?:user |paid )?acquisition|capital provider|seed round)\b|投资人|融资|现金流/],
    ['projects', 'Project teams', /\b(?:project teams?|project leads?|project founders?)\b|项目方|项目团队/],
    ['partners', 'Partners', /\b(?:partners?|partnerships?|co-founders?|collaborat\w*)\b|合伙|合作伙伴/],
    ['users', 'Users', /\b(?:find users|beta users|user research|research participants|trial users|product testers|customers)\b|找用户|试用用户/],
    ['other', 'Other', null]
  ];
  const contactPlatforms = ['LinkedIn', 'Email', 'WhatsApp', 'Instagram'];
  const nextSteps = {
    meeting: ['Confirm the meeting', 'Check the exact date, time and time zone before setting a reminder.', 'Confirm time'],
    materials: ['Review what to share', 'They asked for materials. Decide what they should receive before replying.', 'Draft a reply'],
    referral: ['Review the introduction', 'Check who they can introduce you to and whether the introduction serves this goal.', 'Draft a reply'],
    owner: ['Your decision needed', 'This involves terms, a commitment or confidential information. Take a look yourself.'],
    closed: ['Declined', 'The contact declined. You can reopen this conversation if the situation changes.'],
    other: ['Reply to review', 'Read their reply and decide how to follow up.', 'Draft a reply']
  };
  const purposeLabel = id => purposes.find(([key]) => key === id)?.[1] || 'Other';
  function purposeFor(goal = '') {
    const value = goal.toLowerCase();
    // The opening request takes precedence over context mentioned later.
    const firstClause = value.split(/[.!?。\n]/, 1)[0];
    return purposes.slice(0, -1)
      .map(([key, , pattern]) => ({ key, index: firstClause.search(pattern) }))
      .filter(match => match.index >= 0).sort((a, b) => a.index - b.index)[0]?.key || 'other';
  }
  function dateLabel(ms) { return timeFormat.format(ms); }
  const latest = thread => thread.records.at(-1);
  const pending = thread => thread.records.findLast(record => record.direction === 'received' && !record.handled);
  const upcoming = thread => thread.meeting?.at > Date.now();
  const acknowledged = record => ({ ...record, handled: record.handled ?? false });
  function status(thread) {
    const last = latest(thread);
    if (last?.kind === 'closed' && !last.reopened) return 'Closed';
    if (upcoming(thread)) return thread.meeting.simulated ? 'Demo meeting' : 'Meeting confirmed';
    const next = pending(thread);
    if (next) return nextSteps[next.kind]?.[0] || nextSteps.other[0];
    if (thread.draft) return thread.draft.approved ? 'Approved draft' : 'Draft in progress';
    if (last?.direction === 'sent') return last.simulated ? 'Waiting for demo reply' : 'Waiting for reply';
    return 'Ready for outreach';
  }

  const matchFields = ['name', 'role', 'organization', 'profile', 'platform', 'goal', 'purpose',
    'sample', 'evidence', 'links', 'draftSeed', 'introVia', 'match', 'email', 'whatsapp', 'instagram'];

  function recommendationData(person) {
    const row = { key: person.key };
    for (const field of matchFields) {
      if (field in person) row[field] = person[field];
    }
    return row;
  }

  function create(owner, notify) {
    const storageKey = 'loka-outreach-workbench:' + owner;
    let threads = [], updates = [], recommendations = [];
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      threads = Array.isArray(saved) ? saved : saved?.threads || [];
      updates = Array.isArray(saved?.updates) ? saved.updates : [];
      if (Array.isArray(saved?.recommendations)) recommendations = saved.recommendations;
    } catch {}
    for (const thread of threads) {
      thread.purposes ||= ['other'];
      thread.records = thread.records.map(acknowledged);
    }
    let timer;
    const view = { tab: 'contacts', channel: null, purpose: 'all', query: '', editor: false };
    function save() {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ threads, updates, recommendations })); } catch {}
    }
    const get = key => threads.find(thread => thread.key === key);
    const list = () => threads.slice().sort((a, b) => (latest(b)?.at || 0) - (latest(a)?.at || 0));
    function setRecommendations(people) {
      const unique = new Map();
      for (const person of people) {
        if (person?.key && person.name && !unique.has(person.key)) {
          unique.set(person.key, recommendationData(person));
        }
      }
      const next = [...unique.values()];
      if (JSON.stringify(next) === JSON.stringify(recommendations)) return false;
      recommendations = next;
      save();
      return true;
    }
    function listDirectory() {
      const matched = new Map(recommendations.map(person => [person.key, person]));
      const directory = list().map(thread => {
        const recommendation = matched.get(thread.key);
        matched.delete(thread.key);
        return { ...recommendation, ...thread, match: recommendation?.match || thread.match, saved: true };
      });
      for (const person of matched.values()) {
        directory.push({ ...person, records: [], purposes: [person.purpose || purposeFor(person.goal)], saved: false });
      }
      return directory;
    }
    function openDirectoryContact(key) {
      const saved = get(key);
      if (saved) return saved;
      const person = recommendations.find(candidate => candidate.key === key);
      return person ? ensure(person) : null;
    }
    function setPurpose(thread, purpose) {
      if (thread.ignoredPurposes) thread.ignoredPurposes = thread.ignoredPurposes.filter(id => id !== purpose);
      let purposes = thread.purposes;
      if (purpose !== 'other') purposes = purposes.filter(id => id !== 'other');
      thread.purposes = [...new Set([...purposes, purpose])];
      save();
    }
    function removePurpose(thread, purpose) {
      thread.ignoredPurposes = [...new Set([...(thread.ignoredPurposes || []), purpose])];
      thread.purposes = thread.purposes.filter(id => id !== purpose);
      if (!thread.purposes.length) thread.purposes.push('other');
      save();
    }
    function ensure(person) {
      let thread = get(person.key);
      if (!thread) {
        thread = { ...recommendationData(person), records: [], purposes: [], meeting: null };
        threads.push(thread);
      }
      if (person.goal) {
        thread.goal = person.goal;
        const purpose = person.purpose || purposeFor(person.goal);
        if (!thread.ignoredPurposes?.includes(purpose)) setPurpose(thread, purpose);
      } else if (!thread.purposes.length) setPurpose(thread, 'other');
      if (person.profile && !thread.profile) thread.profile = person.profile;
      if (!('email' in thread) && person.email) thread.email = person.email;
      for (const field of ['evidence', 'links', 'draftSeed', 'introVia', 'match']) {
        if (field in person) thread[field] = person[field];
      }
      save();
      return thread;
    }
    function post(thread, id, title, text, urgent = false, simulated = false) {
      if ((thread.sample && !simulated) || updates.some(update => update.id === id)) return;
      const item = { id, key: thread.key, title: simulated ? 'Demo · ' + title : title,
        kind: title, simulated, text, at: Date.now(), read: false };
      updates.unshift(item);
      save();
      notify(item, urgent);
    }
    function log(person, record, quiet = false) {
      const thread = ensure(person);
      const existing = thread.records.find(entry => entry.id === record.id);
      if (existing) {
        if (record.kind && existing.kind !== record.kind) {
          existing.kind = record.kind;
          save();
        }
        return thread;
      }
      if (record.direction === 'sent') {
        for (const entry of thread.records) if (entry.direction === 'received') entry.handled = true;
      }
      thread.records.push(acknowledged(record));
      save();
      if (record.direction === 'received' && !quiet) {
        const kind = record.kind || 'other';
        const [title] = nextSteps[kind] || nextSteps.other;
        const lead = record.simulated ? 'Demo reply from ' + thread.name + '. ' : thread.name + ' replied. ';
        post(thread, record.id, title, lead + (nextSteps[kind] || nextSteps.other)[1],
          ['owner', 'meeting', 'materials', 'referral'].includes(kind), record.simulated);
      }
      return thread;
    }

    function notifyMeeting(thread, type) {
      const meeting = thread.meeting;
      post(thread, meeting.id + '-' + type, type === 'due' ? 'Meeting soon' : 'Meeting confirmed',
        (meeting.simulated ? 'Demo · ' : '') + (type === 'due'
          ? 'Your meeting with ' + thread.name + ' is coming up at ' + dateLabel(meeting.at) + '.'
          : 'Meeting with ' + thread.name + ' confirmed for ' + dateLabel(meeting.at) + '.'), true, meeting.simulated);
    }
    function checkReminders() {
      clearTimeout(timer);
      const now = Date.now();
      let nearest = Infinity;
      for (const thread of threads) {
        if (!upcoming(thread) || thread.meeting.reminded || (latest(thread)?.kind === 'closed' && !latest(thread)?.reopened)) continue;
        const due = thread.meeting.at - reminderLead;
        if (due <= now) {
          thread.meeting.reminded = true;
          save();
          notifyMeeting(thread, 'due');
        } else nearest = Math.min(nearest, due);
      }
      if (Number.isFinite(nearest)) timer = setTimeout(checkReminders, Math.min(nearest - now, 2147483647));
    }
    function schedule(thread, at) {
      const record = pending(thread);
      thread.meeting = { id: crypto.randomUUID(), at, reminded: at - Date.now() <= reminderLead,
        simulated: Boolean(record?.simulated || thread.sample) };
      if (record?.kind === 'meeting') record.handled = true;
      save();
      notifyMeeting(thread, 'confirmed');
      checkReminders();
    }
    function markRead(id) {
      for (const update of updates) if (!id || update.id === id) update.read = true;
      save();
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });
    return { get, ensure, log, schedule, checkReminders, save, setPurpose, removePurpose, view, markRead,
      list, setRecommendations, listDirectory, openDirectoryContact, recommendations: () => recommendations.slice(),
      updates: () => updates,
      unread: () => updates.filter(update => !update.read).length
    };
  }

  function suggestedDate(thread) {
    const value = thread.records.findLast(record => record.direction === 'received')?.text;
    const explicit = value?.match(/\b(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?:\s*(Z|UTC|GMT|[+-]\d{2}:\d{2}))?/);
    if (!explicit) return '';
    const offset = /^(?:UTC|GMT)$/.test(explicit[3]) ? 'Z' : explicit[3] || '';
    const date = new Date(explicit[1] + 'T' + explicit[2] + offset);
    if (!Number.isFinite(date.valueOf())) return '';
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  }

  function setOpen(view, select, key) {
    view.editor = false;
    select(key);
  }

  function mountDirectory(root, body, bench, select, options) {
    const view = bench.view;
    const refresh = () => select(null);
    if (view.channel === 'all' || view.channel === 'twins') {
      const entries = directoryEntries(bench);
      const mode = view.channel === 'twins' ? 'twins' : 'contacts';
      const tab = view.directoryTab || (entries.some(entry => entry.contacted) ? 'contacted' : 'recommended');
      const openView = channel => { view.channel = channel; view.query = ''; refresh(); };
      body.classList.add('people-directory-view');
      window.TwinContactDirectory.mount(body, {
        entries, mode, tab, query: view.query, publicTwins: options.publicTwins,
        onQuery: query => { view.query = query; },
        onTab: value => { view.directoryTab = value; },
        onContact: key => {
          if (bench.openDirectoryContact(key)) setOpen(view, select, key);
        },
        openContacts: options.openContacts || (() => openView('all')),
        openTwins: options.openTwins || (() => openView('twins')),
        openSearch: options.openSearch
      });
      root.replaceChildren(body);
      return;
    }
    if (contactPlatforms.includes(view.channel)) {
      mountChannel(root, body, bench, select, options);
      return;
    }
    const tabs = el('div', '', 'workbench-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Outreach panel');
    const unread = bench.unread();
    const attention = bench.list().filter(thread => status(thread) !== 'Closed' && (pending(thread) || (thread.draft && !thread.draft.approved)));
    const tabsToShow = [
      ['contacts', 'Contacts'],
      ['attention', attention.length ? 'Needs you ('+attention.length+')' : 'Needs you'],
      ['updates', unread ? 'Updates ('+unread+')' : 'Updates']
    ];
    for (const [id, label] of tabsToShow) {
      const tab = button(label, () => { view.tab = id; refresh(); });
      tab.dataset.workbenchTab = id;
      tab.setAttribute('aria-pressed', String(view.tab === id));
      tabs.append(tab);
    }
    body.append(tabs);

    if (view.tab === 'updates') {
      const header = el('div', '', 'workbench-section-header');
      header.append(el('h3', 'Updates'));
      if (unread) header.append(button('Mark all read', () => { bench.markRead(); refresh(); }));
      body.append(header, el('p', 'From conversations recorded in this tab.', 'people-quiet'));
      const updates = el('ul', '', 'workbench-list workbench-updates');
      for (const update of bench.updates()) {
        const row = el('li');
        const open = button('', () => {
          bench.markRead(update.id);
          setOpen(view, select, update.key);
        });
        open.dataset.unread = String(!update.read);
        const text = el('span');
        text.append(el('strong', update.title), el('small', update.text), el('small', dateLabel(update.at)));
        open.append(text);
        row.append(open);
        updates.append(row);
      }
      if (!updates.childElementCount) body.append(el('p', 'Replies and meeting reminders will appear here.', 'people-quiet'));
      else body.append(updates);
      root.replaceChildren(body);
      return;
    }

    if (view.tab === 'attention') {
      const list = el('ul', '', 'workbench-list');
      for (const thread of attention) {
        const next = pending(thread);
        const [title, detail] = next ? nextSteps[next.kind] || nextSteps.other : ['Review draft', 'Check the recipient and message before approving.'];
        const row = el('li');
        const open = button('', () => setOpen(view, select, thread.key));
        const text = el('span');
        text.append(el('strong', thread.name+' · '+title), el('small', detail));
        open.append(text);
        row.append(open);
        list.append(row);
      }
      if (!attention.length) body.append(el('p', 'Replies and drafts that need your input appear here.', 'people-quiet'));
      else body.append(list);
      root.replaceChildren(body);
      return;
    }

    mountContacts(root, body, bench, select, options);
  }

  function mountContacts(root, body, bench, select, options) {
    const view = bench.view;
    const threads = bench.list();
    if (!threads.length) {
      const empty = el('section', '', 'people-directory-empty');
      empty.append(el('h3', 'No contacts yet'), el('p', 'Save a match from Find people to find them here later.', 'people-quiet'));
      if (options.openSearch) empty.append(button('Find people', options.openSearch, true));
      body.append(empty);
      root.replaceChildren(body);
      return;
    }
    const filters = el('div', '', 'workbench-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Filter by purpose');
    for (const [id, label] of [['all', 'All'], ...purposes]) {
      const count = id === 'all' ? threads.length : threads.filter(thread => thread.purposes.includes(id)).length;
      const control = button(label + (count ? ' ' + count : ''), () => { view.purpose = id; select(null); });
      control.dataset.purposeFilter = id;
      control.setAttribute('aria-pressed', String(view.purpose === id));
      filters.append(control);
    }
    body.append(filters);
    const search = el('input', '', 'workbench-search');
    search.type = 'search';
    search.placeholder = 'Find a contact';
    search.setAttribute('aria-label', 'Find a contact');
    search.value = view.query;
    const list = el('ul', '', 'workbench-list');
    list.setAttribute('aria-label', 'Saved contacts');
    const empty = el('p', 'No contacts match these filters.', 'people-quiet');
    const drawList = () => {
      list.replaceChildren();
      const query = view.query.trim().toLowerCase();
      for (const thread of threads) {
        if (view.purpose !== 'all' && !thread.purposes.includes(view.purpose)) continue;
        if (query && ![thread.name, thread.organization, thread.role].join(' ').toLowerCase().includes(query)) continue;
        const row = el('li');
        const open = button('', () => setOpen(view, select, thread.key));
        const identity = el('span');
        identity.append(el('strong', thread.name), el('small', [thread.organization, thread.platform].filter(Boolean).join(' · ')),
          el('small', thread.purposes.map(purposeLabel).join(' · ')));
        open.append(identity, el('span', status(thread), 'workbench-state'));
        row.append(open);
        list.append(row);
      }
      empty.hidden = Boolean(list.childElementCount);
    };
    search.oninput = () => { view.query = search.value; drawList(); };
    body.append(search, list, empty);
    drawList();
    root.replaceChildren(body);
  }

  function safeProfile(thread) {
    try {
      const url = new URL(thread.profile);
      if (url.protocol === 'https:' && !url.username && !url.password && !url.port
          && /^(?:(?:www|[a-z]{2})\.)?linkedin\.com$|^(?:www\.)?(?:x|twitter)\.com$/i.test(url.hostname)) return url.href;
    } catch {}
    return '';
  }

  function publicTwinUrl(value = '') {
    if (typeof value !== 'string' || /[\s\\]/u.test(value)) return '';
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase();
      if (url.protocol !== 'https:' || url.username || url.password || url.port ||
          !host.includes('.') || /(?:^|\.)(?:localhost|local|internal)\.?$/.test(host) ||
          /^\d+(?:\.\d+){3}$/.test(host)) return '';
      return url.href;
    } catch { return ''; }
  }

  function sharedTwin(thread) {
    return !thread.sample && thread.twinConfirmed === true ? publicTwinUrl(thread.twinUrl) : '';
  }

  function directoryEntries(bench) {
    return bench.listDirectory().map(thread => {
      const records = thread.sample ? [] : thread.records.filter(record =>
        !record.simulated && ['sent', 'received'].includes(record.direction));
      const contacted = records.length > 0;
      const ordered = (contacted ? records : thread.records).slice().sort((a, b) => (a.at || 0) - (b.at || 0));
      const lastRecord = ordered.at(-1) || null;
      const platform = lastRecord?.channel || thread.platform || '';
      const profile = channelDetails(thread, platform)?.url || (sameChannel(thread.platform, platform) ? safeProfile(thread) : '');
      return {
        key: thread.key, name: thread.name, role: thread.role || '', organization: thread.organization || '',
        email: channelDetails(thread, 'Email')?.label || '', profile, platform, twinUrl: sharedTwin(thread),
        match: typeof thread.match === 'string' ? { label: thread.match } : thread.match || null,
        contacted, sample: Boolean(thread.sample), demo: !contacted && Boolean(lastRecord?.simulated),
        saved: thread.saved, lastRecord, status: status(contacted ? { ...thread, records } : thread)
      };
    }).sort((a, b) => Number(b.contacted) - Number(a.contacted)
      || (a.contacted ? (b.lastRecord?.at || 0) - (a.lastRecord?.at || 0) : 0));
  }

  function whatsappNumber(value = '') {
    const digits = value.trim().replace(/[\s()-]/g, '');
    return /^\+[1-9]\d{6,14}$/.test(digits) ? digits : '';
  }

  function instagramUsername(value = '') {
    const name = value.trim().replace(/^@/, '');
    return /^[a-z\d_][a-z\d_.]{0,29}$/i.test(name) && !name.includes('..') && !name.endsWith('.') ? name : '';
  }

  function emailLink(address) {
    return 'mailto:' + encodeURIComponent(address).replace('%40', '@');
  }

  const sameChannel = (label, channel) => typeof label === 'string' && label.toLowerCase() === channel.toLowerCase();
  function channelDetails(thread, channel) {
    if (channel === 'LinkedIn' && sameChannel(thread.platform, channel)) {
      const url = safeProfile(thread);
      if (url && /(^|\.)linkedin\.com$/i.test(new URL(url).hostname)) return { url, label: 'Open LinkedIn profile' };
    }
    if (channel === 'Email' && typeof thread.email === 'string' && /^[^\s@]+@[^\s@]+$/.test(thread.email)) {
      return { url: emailLink(thread.email), label: thread.email };
    }
    if (channel === 'WhatsApp' && typeof thread.whatsapp === 'string') {
      const number = whatsappNumber(thread.whatsapp);
      if (number) return { url: 'https://wa.me/' + number.slice(1), label: number };
    }
    if (channel === 'Instagram' && typeof thread.instagram === 'string') {
      const name = instagramUsername(thread.instagram);
      if (name) return { url: 'https://www.instagram.com/' + encodeURIComponent(name) + '/', label: '@' + name };
    }
    return null;
  }

  function savedOnChannel(thread, channel) {
    return Boolean(channelDetails(thread, channel)) || thread.records.some(record => sameChannel(record.channel, channel))
      || Boolean(thread.sample && sameChannel(thread.platform, channel));
  }

  function contactChannelCounts(bench) {
    const threads = bench.list();
    return { all: bench.listDirectory().length, twins: threads.filter(thread => Boolean(sharedTwin(thread))).length,
      ...Object.fromEntries(contactPlatforms.map(channel => [channel,
      threads.filter(thread => savedOnChannel(thread, channel)).length])) };
  }

  function channelLink(details, className) {
    const link = el('a', details.label, className);
    link.href = details.url;
    if (details.url.startsWith('https:')) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    return link;
  }

  function mountChannel(root, body, bench, select, options) {
    const view = bench.view;
    const channel = view.channel;
    const threads = bench.list().filter(thread => savedOnChannel(thread, channel));
    body.classList.add('people-directory-view');
    if (!threads.length) {
      const empty = el('section', '', 'people-directory-empty');
      empty.append(el('h3', 'No ' + channel + ' contacts yet'), el('p',
        channel === 'LinkedIn' ? 'Save a LinkedIn match from Find people to see it here.'
          : 'Open a saved contact and add their ' + channel + ' details in Contact channels.', 'people-quiet'));
      const actions = el('div', '', 'people-directory-actions');
      if (options.openContacts) actions.append(button('Open Contacts', options.openContacts, true));
      if (channel === 'LinkedIn' && options.openSearch) actions.append(button('Find people', options.openSearch));
      empty.append(actions);
      body.append(empty);
    } else {
      body.append(el('p', 'Contact details and messages saved in this Twin.', 'people-quiet'));
      const list = el('ul', '', 'workbench-list people-directory-list');
      list.setAttribute('aria-label', channel + ' contacts');
      for (const thread of threads) {
        const row = el('li', '', 'people-directory-row');
        const open = button('', () => setOpen(view, select, thread.key));
        open.classList.add('people-directory-person');
        const identity = el('span');
        const records = thread.records.filter(record => sameChannel(record.channel, channel));
        const context = [thread.role, thread.organization, thread.sample ? 'Sample contact' : ''].filter(Boolean).join(' · ');
        identity.append(el('strong', thread.name), el('small', context));
        const recent = records.at(-1);
        if (recent?.text) {
          const snippet = recent.text.trim().replace(/\s+/g, ' ');
          const preview = snippet.length > 80 ? snippet.slice(0, 79) + '…' : snippet;
          identity.append(el('small', (recent.simulated ? 'Demo · ' : '') + preview));
        }
        open.append(identity);
        row.append(open);
        const details = channelDetails(thread, channel);
        if (details) row.append(channelLink(details, 'people-directory-address'));
        list.append(row);
      }
      body.append(list);
    }
    root.replaceChildren(body);
  }

  function channelsFor(thread) {
    const channels = [];
    const profile = safeProfile(thread);
    if (profile && thread.platform) channels.push([thread.platform, profile]);
    if (thread.email) channels.push(['Email', thread.email]);
    const order = ['LinkedIn', 'Email', 'X'];
    return channels.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
  }

  function channelEditor(channel, thread, bench, select) {
    const fields = {
      Email: ['email', 'email', 'Contact email address', 'Add an email address', 'Save email'],
      WhatsApp: ['whatsapp', 'tel', 'WhatsApp phone number', '+1 415 555 0132', 'Save WhatsApp'],
      Instagram: ['instagram', 'text', 'Instagram username', '@username', 'Save Instagram']
    };
    const [field, type, label, placeholder, action] = fields[channel];
    const form = el('form', '', 'workbench-record people-channel-form');
    const caption = el('label', channel);
    const address = el('input');
    address.id = 'workbench-' + field;
    address.type = type;
    address.value = thread[field] || '';
    address.setAttribute('aria-label', label);
    address.placeholder = placeholder;
    address.maxLength = type === 'email' ? 254 : 36;
    caption.htmlFor = address.id;
    const save = el('button', action, 'people-button');
    save.type = 'submit';
    const error = el('p', '', 'people-quiet people-channel-error');
    error.setAttribute('role', 'status');
    error.hidden = true;
    form.append(caption, address, save, error);
    address.addEventListener('input', () => { error.hidden = true; });
    form.onsubmit = event => {
      event.preventDefault();
      const raw = address.value.trim();
      const value = field === 'whatsapp' ? whatsappNumber(raw) : field === 'instagram' ? instagramUsername(raw) : raw;
      if (raw && !value) {
        error.textContent = field === 'whatsapp' ? 'Use an international number starting with + and a country code.'
          : 'Enter an Instagram username with up to 30 letters, numbers, dots or underscores.';
        error.hidden = false;
        return;
      }
      thread[field] = value;
      if (field === 'email' && thread.draft?.channel === 'Email' && !thread.email) {
        thread.draft.channel = channelsFor(thread)[0]?.[0] || thread.platform || 'Message';
        thread.draft.approved = false;
      }
      bench.view.contactChannels = thread.key;
      bench.save();
      select(thread.key);
    };
    return form;
  }

  function contactChannels(thread, bench, select) {
    const details = el('details', '', 'workbench-plan people-channel-editor');
    details.open = bench.view.contactChannels === thread.key;
    details.ontoggle = () => {
      if (details.isConnected) bench.view.contactChannels = details.open ? thread.key : null;
    };
    details.append(el('summary', 'Contact channels'));
    for (const channel of contactPlatforms) {
      const saved = channelDetails(thread, channel);
      if (saved) details.append(channelLink(saved, 'people-evidence-link'));
    }
    for (const channel of ['Email', 'WhatsApp', 'Instagram']) details.append(channelEditor(channel, thread, bench, select));
    details.append(el('p', 'Contact details are saved in this tab.', 'people-quiet'));
    return details;
  }

  function contactTwin(thread, bench, select) {
    const current = sharedTwin(thread);
    const details = el('details', '', 'workbench-plan people-channel-editor');
    details.open = bench.view.twinLinks === thread.key;
    details.ontoggle = () => {
      if (details.isConnected) bench.view.twinLinks = details.open ? thread.key : null;
    };
    details.append(el('summary', 'Public Twin link'));
    if (current) details.append(channelLink({ url: current, label: 'Open public Twin' }, 'people-evidence-link'));
    const form = el('form', '', 'workbench-record people-twin-form');
    const address = el('input');
    address.type = 'url';
    address.maxLength = 2048;
    address.placeholder = 'https://…';
    address.value = current;
    address.setAttribute('aria-label', 'Public Twin URL');
    const confirmation = el('input');
    confirmation.type = 'checkbox';
    confirmation.checked = Boolean(current);
    const label = el('label', '', 'people-twin-confirmation');
    label.append(confirmation, document.createTextNode(' This person publicly shared their Twin link.'));
    const error = el('p', '', 'people-quiet');
    error.setAttribute('role', 'status');
    const save = el('button', 'Save Twin link', 'people-button primary');
    save.type = 'submit';
    function apply(url) {
      thread.twinUrl = url;
      thread.twinConfirmed = Boolean(url);
      bench.view.twinLinks = thread.key;
      bench.save();
      select(thread.key);
    }
    address.addEventListener('input', () => {
      confirmation.checked = false;
      error.textContent = '';
    });
    form.onsubmit = event => {
      event.preventDefault();
      const url = publicTwinUrl(address.value.trim());
      if (!url) {
        error.textContent = 'Enter a public HTTPS link.';
        address.focus();
      } else if (!confirmation.checked) {
        error.textContent = 'Confirm the person shared this Twin publicly.';
        confirmation.focus();
      } else apply(url);
    };
    form.append(address, label, save, error);
    if (current) form.append(button('Remove Twin link', () => apply('')));
    details.append(form);
    return details;
  }

  function draftText(thread, purpose) {
    const first = thread.name.split(' ')[0];
    const kind = pending(thread)?.kind;
    if (!thread.records.length && thread.introVia) return 'Hi '+thread.introVia+', would you be open to introducing me to '+thread.name+'? I’d like to see if there’s a way we can work together.';
    if (!thread.records.length && thread.draftSeed && purpose === purposeFor(thread.goal)) return thread.draftSeed;
    const text = {
      meeting: 'Could you confirm the date, time and time zone for our call?',
      materials: 'Thanks for the request. I’ll follow up with the details we can share.',
      referral: 'Thanks for offering to introduce us. Would you be comfortable making the introduction by email?'
    }[kind] || ({
      investors: 'I’d like to see if what we’re building fits your investment focus. Would you be open to a short conversation?',
      projects: 'I’d like to learn more about your project and see if our work overlaps. Would you be open to a short conversation?',
      partners: 'I think there may be a way for us to work together. Would you be open to comparing what we’re building?',
      users: 'Would you be open to trying an early version of my product and telling me what works for you?',
      other: 'Would you be open to a short conversation about your work?'
    }[purpose]);
    return 'Hi '+first+', '+text;
  }

  function prepareDraft(bench, key) {
    const thread = bench.get(key);
    const purpose = thread.purposes.at(-1);
    thread.draft ||= {
      text: draftText(thread, purpose), purpose, to: !thread.records.length && thread.introVia ? thread.introVia : thread.name,
      channel: channelsFor(thread)[0]?.[0] || thread.platform || 'Message', approved: false
    };
    bench.view.editor = true;
    bench.save();
  }

  function startDraft(thread, bench, select) {
    prepareDraft(bench, thread.key);
    select(thread.key);
  }

  function draftEditor(thread, bench, select) {
    const section = el('section', '', 'workbench-draft');
    const draft = thread.draft;
    const to = draft.to || thread.name;
    const available = to === thread.name ? channelsFor(thread) : [];
    const channel = draft.channel || available[0]?.[0] || thread.platform || 'Message';
    const destination = available.find(([id]) => id === channel)?.[1];
    const email = channel === 'Email' && destination && !thread.sample;
    const label = email ? 'Email' : channel + ' · Demo';
    section.append(el('h4', draft.approved ? 'Ready to send' : 'Message preview'));
    section.append(el('p', 'To '+to+' · '+label, 'people-quiet'));
    if (email) section.append(el('small', destination, 'people-quiet'));
    const input = el('textarea');
    input.rows = 4;
    input.maxLength = 4000;
    input.setAttribute('aria-label', 'Outreach draft');
    input.value = draft.text;
    input.readOnly = draft.approved;
    section.append(input);
    const actions = el('div', '', 'people-actions workbench-message-actions');
    if (draft.approved) {
      const record = () => {
        const text = draft.text;
        thread.draft = null;
        bench.view.editor = false;
        bench.log(thread, { id: crypto.randomUUID(), direction: 'sent', text, channel, to,
          simulated: !email, at: Date.now() });
        select(thread.key);
      };
      actions.append(button('Edit message', () => {
        draft.approved = false;
        draft.emailOpened = false;
        bench.save(); select(thread.key);
      }));
      if (email) {
        const mailto = 'mailto:'+encodeURIComponent(destination).replace('%40','@')+'?'+new URLSearchParams({
          subject: thread.records.length ? 'Following up' : 'Quick introduction', body: draft.text
        }).toString().replace(/\+/g,'%20');
        const open = el('a', 'Open email draft', 'people-button primary');
        open.href = mailto;
        const sent = button('Mark email sent', record);
        sent.hidden = !draft.emailOpened;
        open.onclick = () => { draft.emailOpened = true; bench.save(); sent.hidden = false; };
        actions.append(open, sent);
      } else {
        actions.append(button('Send demo message', record, true));
      }
      section.append(actions, el('small', email ? 'Opens your email app with the recipient and message filled in.'
        : 'This message stays in the demo conversation.', 'people-quiet'));
    } else {
      const approve = button('Approve message', () => {
        if (!draft.text.trim()) return;
        draft.text = draft.text.trim(); draft.approved = true;
        bench.save(); select(thread.key);
      }, true);
      approve.disabled = !draft.text.trim();
      input.oninput = () => { draft.text = input.value; approve.disabled = !draft.text.trim(); bench.save(); };
      if (available.length > 1) {
        const choice = el('select');
        choice.setAttribute('aria-label', 'Outreach channel');
        for (const [id] of available) choice.append(new Option(id));
        choice.value = channel;
        choice.onchange = () => { draft.channel = choice.value; bench.save(); select(thread.key); };
        actions.append(choice);
      }
      if (thread.purposes.length > 1) {
        const purpose = el('select');
        purpose.setAttribute('aria-label', 'Draft purpose');
        for (const id of thread.purposes) purpose.append(new Option(purposeLabel(id), id));
        purpose.value = draft.purpose;
        actions.append(purpose, button('Use purpose template', () => {
          draft.purpose = purpose.value;
          draft.text = draftText(thread, draft.purpose);
          bench.save();
          select(thread.key);
        }));
      }
      actions.append(approve, button('Keep as draft', () => { bench.view.editor = false; select(thread.key); }));
      section.append(actions);
    }
    return section;
  }

  function recordForm(thread, bench, select, classify) {
    const form = el('form', '', 'workbench-record');
    const channels = new Set(channelsFor(thread).map(([id]) => id));
    for (const candidate of ['WhatsApp', 'Instagram']) {
      if (savedOnChannel(thread, candidate)) channels.add(candidate);
    }
    const channel = el('select');
    channel.setAttribute('aria-label', 'Message channel');
    for (const id of channels) channel.append(new Option(id));
    if (channels.has(bench.view.channel)) channel.value = bench.view.channel;
    channel.hidden = channels.size < 2;
    const direction = el('select');
    direction.setAttribute('aria-label', 'Message direction');
    direction.append(new Option('Received reply', 'received'), new Option('Message I sent', 'sent'));
    const note = el('textarea');
    note.required = true;
    note.rows = 3;
    note.maxLength = 4000;
    note.setAttribute('aria-label', 'Message text');
    note.placeholder = 'Paste the message here…';
    const add = el('button', 'Record message', 'people-button primary');
    add.type = 'submit';
    form.append(direction, channel, note, add);
    form.onsubmit = event => {
      event.preventDefault();
      const text = note.value.trim();
      if (!text) return;
      const received = direction.value === 'received';
      bench.log(thread, { id: crypto.randomUUID(), text, direction: direction.value, at: Date.now(),
        channel: channel.value || thread.platform, kind: received ? classify(text).kind : undefined });
      bench.view.record = thread.key;
      select(thread.key);
    };
    return form;
  }

  function meetingForm(thread, bench, select) {
    const plan = el('details', '', 'workbench-plan');
    plan.open = !thread.meeting && pending(thread)?.kind === 'meeting';
    plan.append(el('summary', thread.meeting ? 'Change meeting time' : 'Confirm a meeting time'));
    const form = el('form', '', 'workbench-record');
    const time = el('input');
    time.type = 'datetime-local';
    time.required = true;
    time.setAttribute('aria-label', 'Meeting date and time');
    time.value = suggestedDate(thread);
    time.id = 'workbenchMeetingTime';
    const zoneLabel = el('label', 'Your local time · ' + zone);
    zoneLabel.htmlFor = time.id;
    const confirm = el('button', 'Confirm meeting', 'people-button primary');
    confirm.type = 'submit';
    const error = el('p', '', 'people-quiet');
    error.setAttribute('role', 'status');
    form.append(zoneLabel, time, confirm);
    if (thread.meeting) form.append(button('Remove meeting reminder', () => {
      thread.meeting = null; bench.save(); bench.checkReminders(); select(thread.key);
    }));
    form.append(error);
    form.onsubmit = event => {
      event.preventDefault();
      const at = new Date(time.value).getTime();
      if (!Number.isFinite(at) || at <= Date.now()) {
        error.textContent = 'Choose a date and time in the future.';
        return;
      }
      bench.schedule(thread, at);
      select(thread.key);
    };
    plan.append(form);
    return plan;
  }

  function demoReplies(thread, bench, select) {
    const last = latest(thread);
    if (last?.direction !== 'sent' || !last.simulated) return null;
    const panel = el('details', '', 'workbench-plan');
    panel.open = true;
    panel.append(el('summary', 'Try a demo reply'));
    const choices = el('div', '', 'people-actions');
    const examples = [
      ['Ask for materials', 'Could you send a short overview of the project?', 'materials'],
      ['Offer an introduction', 'I can introduce you to someone on our team.', 'referral'],
      ['Suggest a meeting', 'Can we schedule a short call? Let’s confirm the time.', 'meeting'],
      ['Decline', 'Thanks for reaching out, but I’m not interested.', 'closed']
    ];
    for (const [label, text, kind] of examples) choices.append(button(label, () => {
      bench.log(thread, { id: crypto.randomUUID(), direction: 'received', text, kind,
        channel: last.channel, simulated: true, at: Date.now() });
      select(thread.key);
    }));
    panel.append(choices);
    return panel;
  }

  function mount(root, bench, key, select, classify, backToResults, options = {}) {
    const body = el('div', '', 'people-body outreach-workbench');
    const thread = bench.get(key);
    if (!thread) { mountDirectory(root, body, bench, select, options); return; }

    const navigation = el('div', '', 'workbench-navigation');
    if (!bench.view.channel && bench.view.fromResults === thread.key && backToResults) navigation.append(button('Back to results', backToResults));
    const channel = bench.view.channel;
    const backLabel = channel ? 'Back to ' + (channel === 'all' ? 'Contacts' : channel === 'twins' ? 'Twins' : channel) : 'All conversations';
    navigation.append(button(backLabel, () => setOpen(bench.view, select, null)));
    body.append(navigation);
    const identity = el('div', '', 'workbench-contact-header');
    const avatar = el('span', thread.name.split(/\s+/).slice(0, 2).map(part => part[0]).join(''), 'people-result-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    const contact = el('div', '', 'workbench-contact-name');
    contact.append(el('h3', thread.name), el('p', [thread.role, thread.organization, thread.sample ? 'Sample contact' : thread.platform].filter(Boolean).join(' · '), 'people-quiet'));
    identity.append(avatar, contact, el('span', status(thread), 'workbench-state'));
    body.append(identity);
    const info = el('details', '', 'workbench-plan workbench-contact-info');
    info.open = bench.view.contactChannels === thread.key || bench.view.twinLinks === thread.key;
    info.append(el('summary', 'About this contact'));
    if (thread.evidence) info.append(el('p', thread.evidence, 'people-quiet'));
    for (const [text, url] of thread.links || []) {
      const link = el('a', text, 'people-evidence-link');
      link.href = url;
      link.target = '_blank'; link.rel = 'noopener noreferrer';
      info.append(link);
    }
    const tags = el('div', '', 'people-search-conditions');
    for (const id of thread.purposes) {
      if (id === 'other') { tags.append(el('span', purposeLabel(id))); continue; }
      const chip = button(purposeLabel(id)+' ×', () => {
        bench.removePurpose(thread, id);
        select(thread.key);
      });
      chip.classList.add('workbench-purpose-tag');
      chip.setAttribute('aria-label', 'Remove '+purposeLabel(id)+' purpose');
      tags.append(chip);
    }
    const addPurpose = el('select');
    addPurpose.setAttribute('aria-label', 'Add a purpose');
    addPurpose.append(new Option('Add purpose', ''));
    for (const [id, label] of purposes) if (!thread.purposes.includes(id)) addPurpose.append(new Option(label, id));
    addPurpose.onchange = () => {
      if (addPurpose.value) { bench.setPurpose(thread, addPurpose.value); select(thread.key); }
    };
    tags.append(addPurpose);
    info.append(tags);

    const plan = meetingForm(thread, bench, select);
    if (thread.meeting) {
      const meeting = el('div', '', 'workbench-meeting');
      meeting.append(el('strong', thread.meeting.simulated ? 'Demo meeting' : upcoming(thread) ? 'Meeting confirmed' : 'Past meeting'), el('p', dateLabel(thread.meeting.at)),
        el('small', thread.sample ? 'Sample meeting' : 'Twin reminds you here 15 minutes before while this tab is open.'));
      body.append(meeting);
    }
    const reply = pending(thread);
    if (reply && !bench.view.editor) {
      const [title, detail, action] = nextSteps[reply.kind] || nextSteps.other;
      const next = el('section', '', 'workbench-next');
      next.append(el('h4', title), el('p', detail, 'people-quiet'));
      const actions = el('div', '', 'people-actions');
      if (action) actions.append(button(action, () => {
        if (reply.kind === 'meeting') {
          plan.open = true; plan.querySelector('input').focus();
        } else startDraft(thread, bench, select);
      }, true));
      actions.append(button(reply.kind === 'closed' ? 'Reopen conversation' : 'Mark handled', () => {
        reply.handled = true;
        if (reply.kind === 'closed') reply.reopened = true;
        bench.save(); select(thread.key);
      }));
      next.append(actions);
      body.append(next);
    }
    if (reply?.kind === 'meeting') body.append(plan);
    if (bench.view.editor && thread.draft) body.append(draftEditor(thread, bench, select));

    const timeline = el('ol', '', 'workbench-timeline');
    timeline.setAttribute('aria-label', 'Conversation history with ' + thread.name);
    for (const record of thread.records.slice().sort((a, b) => (a.at || 0) - (b.at || 0))) {
      const item = el('li');
      item.dataset.direction = record.direction;
      const label = record.direction === 'sent'
        ? (record.simulated ? 'Sent in demo' : 'You sent') + (record.to && record.to !== thread.name ? ' to '+record.to : '')
        : (record.simulated ? 'Demo reply' : thread.name + ' replied');
      item.append(el('small', label +
        (record.channel ? ' · ' + record.channel : '') +
        (record.at ? ' · ' + dateLabel(record.at) : ' · Previously recorded')), el('p', record.text));
      timeline.append(item);
    }
    if (thread.records.length) body.append(el('h4', 'Conversation', 'workbench-section-title'), timeline);
    const demo = demoReplies(thread, bench, select);
    if (!bench.view.editor && !reply && !demo && status(thread) !== 'Closed') {
      body.append(button(thread.draft ? 'Continue draft' : 'Write message', () => startDraft(thread, bench, select), !thread.records.length));
    }
    if (demo) body.append(demo);
    const record = el('details', '', 'workbench-plan');
    record.append(el('summary', 'Record outside message'), recordForm(thread, bench, select, classify));
    const last = latest(thread);
    record.open = bench.view.record === key || (last?.direction === 'sent' && !last.simulated && !bench.view.editor);
    record.ontoggle = () => { if (record.isConnected) bench.view.record = record.open ? key : null; };
    if (!thread.sample) {
      body.append(record);
      info.append(contactChannels(thread, bench, select), contactTwin(thread, bench, select));
    }
    if (!body.contains(plan) && (thread.meeting || pending(thread)?.kind === 'meeting')) body.append(plan);
    body.append(info);
    root.replaceChildren(body);
    if (bench.view.editor) {
      const target = thread.draft?.approved ? '.workbench-message-actions .primary' : '.workbench-draft textarea';
      body.querySelector(target)?.focus({preventScroll:true});
    }
  }

  window.peopleWorkbench = Object.freeze({ create, mount, prepareDraft, purposeFor, purposeLabel, contactChannelCounts, directoryEntries });
})();
