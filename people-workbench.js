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
  const contactPlatforms = ['LinkedIn', 'X', 'WhatsApp', 'Instagram', 'Email'];
  const outreachPlatforms = ['LinkedIn', 'Email', 'X'];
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

  const matchFields = ['name', 'role', 'organization', 'profile', 'platform', 'goal', 'purpose', 'avatarUrl',
    'sample', 'evidence', 'links', 'draftSeed', 'introVia', 'match', 'email', 'whatsapp', 'instagram'];

  function recommendationData(person) {
    const row = { key: person.key };
    for (const field of matchFields) {
      if (field in person) row[field] = person[field];
    }
    if (Array.isArray(person.channels)) row.channels = mergeChannels([], person.channels);
    return row;
  }

  function create(owner, notify) {
    const storageKey = 'loka-outreach-workbench:' + owner;
    let threads = [], updates = [], recommendations = [], searchGoal = '';
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      threads = Array.isArray(saved) ? saved : saved?.threads || [];
      updates = Array.isArray(saved?.updates) ? saved.updates : [];
      if (Array.isArray(saved?.recommendations)) recommendations = saved.recommendations;
      searchGoal = typeof saved?.searchGoal === 'string' ? saved.searchGoal : recommendations[0]?.goal || '';
    } catch {}
    for (const thread of threads) {
      thread.purposes ||= ['other'];
      thread.records = thread.records.map(acknowledged);
    }
    let timer;
    const view = { tab: 'contacts', channel: null, purpose: 'all', query: '', editor: false };
    function save() {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ threads, updates, recommendations, searchGoal })); } catch {}
    }
    const get = key => threads.find(thread => thread.key === key);
    const list = () => threads.slice().sort((a, b) => (latest(b)?.at || 0) - (latest(a)?.at || 0));
    function setRecommendations(people, goal = searchGoal) {
      const unique = new Map();
      for (const person of people) {
        if (person?.key && person.name && !unique.has(person.key)) {
          unique.set(person.key, recommendationData(person));
        }
      }
      const next = [...unique.values()];
      if (JSON.stringify(next) === JSON.stringify(recommendations) && JSON.stringify(goal) === JSON.stringify(searchGoal)) return false;
      recommendations = next;
      searchGoal = goal;
      save();
      return true;
    }
    function listDirectory() {
      const matched = new Map(recommendations.map(person => [person.key, person]));
      const directory = list().map(thread => {
        const recommendation = matched.get(thread.key);
        matched.delete(thread.key);
        return { ...recommendation, ...thread, match: recommendation?.match || thread.match,
          channels: mergeChannels(thread.channels, recommendation?.channels), recommended: Boolean(recommendation), saved: true };
      });
      for (const person of matched.values()) {
        directory.push({ ...person, records: [], purposes: [person.purpose || purposeFor(person.goal)],
          recommended: true, saved: false });
      }
      return directory;
    }
    function openDirectoryContact(key) {
      const person = recommendations.find(candidate => candidate.key === key);
      return person ? ensure(person) : get(key) || null;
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
      for (const field of ['email', 'whatsapp', 'instagram']) {
        if (!(field in thread) && person[field]) thread[field] = person[field];
      }
      if (!thread.avatarUrl && person.avatarUrl) thread.avatarUrl = person.avatarUrl;
      if (Array.isArray(person.channels)) thread.channels = mergeChannels(thread.channels, person.channels);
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
        for (const entry of thread.records) {
          if (entry.direction === 'received' && Boolean(entry.simulated) === Boolean(record.simulated)) entry.handled = true;
        }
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
    function setArchived(thread, archived) {
      thread.archived = archived;
      save();
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });
    return { get, ensure, log, schedule, checkReminders, save, setPurpose, removePurpose, view, markRead,
      list, setRecommendations, listDirectory, openDirectoryContact, setArchived,
      searchGoal: () => searchGoal, recommendations: () => recommendations.slice(),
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
    if (view.channel === 'progress') {
      body.classList.add('people-directory-view');
      const entries = directoryEntries(bench).filter(entry => entry.saved);
      window.TwinContactProgress.mount(body, {
        entries, goal: options.goal || bench.searchGoal(), updates: bench.updates(),
        onContact: key => { if (bench.get(key)) setOpen(view, select, key); },
        onUpdate: update => {
          bench.markRead(update.id);
          if (bench.get(update.key)) setOpen(view, select, update.key);
          else refresh();
        },
        openContacts: options.openContacts,
        openSearch: options.openSearch
      });
      root.replaceChildren(body);
      return;
    }
    if (view.channel === 'all' || view.channel === 'twins' || contactPlatforms.includes(view.channel)) {
      const mode = view.channel === 'twins' ? 'twins' : 'contacts';
      const channel = contactPlatforms.includes(view.channel) ? view.channel : '';
      const entries = directoryEntries(bench).filter(entry => mode === 'twins' ||
        visibleInContacts(entry, bench.searchGoal()) && (!channel || entry.platforms.includes(channel)));
      const tab = view.directoryTab || (entries.some(entry => entry.contacted) ? 'contacted' : 'recommended');
      const openView = channel => { view.channel = channel; view.query = ''; refresh(); };
      body.classList.add('people-directory-view');
      window.TwinContactDirectory.mount(body, {
        entries, mode, tab, channel, query: view.query, publicTwins: options.publicTwins,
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
    const tabs = el('div', '', 'workbench-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Outreach panel');
    const unread = bench.unread();
    const attention = bench.list().filter(thread => !thread.archived && status(thread) !== 'Closed' &&
      (pending(thread) || (thread.draft && !thread.draft.approved)));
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
    const threads = bench.list().filter(thread => !thread.archived);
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

  function publicHttpsUrl(value = '') {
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
    return !thread.sample && thread.twinConfirmed === true ? publicHttpsUrl(thread.twinUrl) : '';
  }

  function directoryEntries(bench) {
    return bench.listDirectory().map(thread => {
      const records = thread.sample ? [] : thread.records.filter(record =>
        !record.simulated && (record.direction === 'received' || record.direction === 'sent' && (!record.to || record.to === thread.name)))
        .sort((a, b) => (a.at || 0) - (b.at || 0));
      const contacted = records.length > 0;
      const lastRecord = records.at(-1) || thread.records.slice().sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null;
      const platform = lastRecord?.channel || thread.platform || '';
      const profile = channelDetails(thread, platform)?.url || '';
      const channels = [];
      for (const name of contactPlatforms) {
        const detail = channelDetails(thread, name);
        if (detail) channels.push({ name, url: detail.url });
      }
      const platforms = contactPlatforms.filter(name => savedOnChannel(thread, name));
      const progress = contactProgress(thread, records);
      return {
        key: thread.key, name: thread.name, role: thread.role || '', organization: thread.organization || '',
        email: channelDetails(thread, 'Email')?.label || '', profile, platform, twinUrl: sharedTwin(thread),
        channels, platforms, avatarUrl: thread.sample ? '' : publicHttpsUrl(thread.avatarUrl), goal: thread.goal || '',
        archived: Boolean(thread.archived), recommended: Boolean(thread.recommended), progress,
        match: typeof thread.match === 'string' ? { label: thread.match } : thread.match || null,
        contacted, sample: Boolean(thread.sample), demo: !contacted && Boolean(lastRecord?.simulated),
        saved: thread.saved, lastRecord, status: contacted ? progress.status : status(thread)
      };
    }).sort((a, b) => Number(b.contacted) - Number(a.contacted)
      || (a.contacted ? (b.lastRecord?.at || 0) - (a.lastRecord?.at || 0)
        : (b.match?.supported || 0) - (a.match?.supported || 0)));
  }

  function visibleInContacts(entry, goal) {
    return !entry.archived && (entry.contacted || entry.recommended || !goal);
  }

  function contactProgress(thread, records) {
    const actual = { ...thread, records, meeting: thread.sample || thread.meeting?.simulated ? null : thread.meeting };
    const latestRecord = latest(actual) || null;
    const replied = records.some(record => record.direction === 'received');
    const lastDecline = records.findLastIndex(record => record.direction === 'received' && record.kind === 'closed');
    const interested = latestRecord?.kind !== 'closed' && (upcoming(actual) || records.slice(lastDecline + 1).some(record =>
      record.direction === 'received' && ['meeting', 'materials', 'referral'].includes(record.kind)));
    let stage = 'ready';
    if (thread.archived) stage = 'archived';
    else if (thread.sample) stage = 'ready';
    else if (latestRecord?.kind === 'closed' && !latestRecord.reopened) stage = 'closed';
    else if (upcoming(actual)) stage = 'meeting';
    else if (pending(actual)) stage = 'needs-you';
    else if (actual.draft) stage = 'draft';
    else if (latestRecord?.direction === 'sent') stage = 'waiting';
    else if (replied) stage = 'replied';
    return {
      stage, contacted: Boolean(latestRecord), replied, interested, latestRecord, meeting: actual.meeting || null,
      status: thread.archived ? 'Archived' : stage === 'replied' ? 'Replied' : status(actual)
    };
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

  function platformName(label) {
    if (typeof label !== 'string') return '';
    const key = label.toLowerCase();
    return key === 'twitter' ? 'X' : contactPlatforms.find(name => name.toLowerCase() === key) || '';
  }

  function sameChannel(label, channel) {
    const name = platformName(label);
    return name ? name === platformName(channel) : label === channel;
  }

  function normalizeEmail(value) {
    return typeof value === 'string' && /^[^\s@]+@[^\s@]+$/.test(value) ? value : '';
  }

  function platformAddress(name, value) {
    if (name === 'Email') {
      const email = normalizeEmail(value);
      return email ? { url: emailLink(email), label: email } : null;
    }
    if (name === 'WhatsApp') {
      const number = typeof value === 'string' && whatsappNumber(value);
      return number ? { url: 'https://wa.me/' + number.slice(1), label: number } : null;
    }
    if (name === 'Instagram') {
      const username = typeof value === 'string' && instagramUsername(value);
      return username ? { url: 'https://www.instagram.com/' + encodeURIComponent(username) + '/', label: '@' + username } : null;
    }
    return platformLink(name, value);
  }

  function platformLink(name, value) {
    if (typeof value !== 'string' || /[\s\\]/u.test(value)) return null;
    try {
      const url = new URL(value);
      if (name === 'Email' && url.protocol === 'mailto:' && !url.search && !url.hash) {
        return platformAddress(name, decodeURIComponent(url.pathname));
      }
      if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
      const host = url.hostname.toLowerCase();
      if (name === 'LinkedIn' && /^(?:(?:www|[a-z]{2})\.)?linkedin\.com$/.test(host) && /^\/(?:in|pub)\/[^/]+/i.test(url.pathname)) {
        return { url: url.origin + url.pathname, label: 'Open LinkedIn profile' };
      }
      if (name === 'X' && /^(?:www\.)?(?:x|twitter)\.com$/.test(host) && /^\/[a-z\d_]{1,15}\/?$/i.test(url.pathname)
          && !/^\/(?:home|explore|intent|search|settings|login|signup|i|messages|notifications|share|compose|privacy|tos|about)\/?$/i.test(url.pathname)) {
        return { url: 'https://x.com' + url.pathname, label: 'Open X profile' };
      }
      if (name === 'WhatsApp' && host === 'wa.me' && /^\/\d+\/?$/.test(url.pathname)) {
        return platformAddress(name, '+' + url.pathname.replaceAll('/', ''));
      }
      if (name === 'Instagram' && /^(?:www\.)?instagram\.com$/.test(host) && /^\/[^/]+\/?$/.test(url.pathname)
          && !/^\/(?:accounts|explore|reels|reel|stories|direct|p)\/?$/i.test(url.pathname)) {
        return platformAddress(name, url.pathname.replaceAll('/', ''));
      }
    } catch {}
    return null;
  }

  function mergeChannels(saved = [], found = []) {
    const routes = new Map();
    for (const item of [...(Array.isArray(found) ? found : []), ...(Array.isArray(saved) ? saved : [])]) {
      const name = platformName(item?.name);
      const details = platformLink(name, item?.url);
      if (details) routes.set(name, { name, url: details.url });
    }
    return [...routes.values()];
  }

  const channelFields = { Email: 'email', WhatsApp: 'whatsapp', Instagram: 'instagram' };
  function channelDetails(thread, channel) {
    const name = platformName(channel);
    if (!name) return null;
    const field = channelFields[name];
    if (field && Object.hasOwn(thread, field)) return platformAddress(name, thread[field]);
    if (Object.hasOwn(thread.channelProfiles || {}, name)) return platformLink(name, thread.channelProfiles[name]);
    const route = Array.isArray(thread.channels) && thread.channels.find(item => platformName(item?.name) === name);
    return platformLink(name, route?.url) || platformLink(name, thread.profile);
  }

  function savedOnChannel(thread, channel) {
    return Boolean(channelDetails(thread, channel)) || thread.records.some(record => sameChannel(record.channel, channel))
      || Boolean(thread.sample && sameChannel(thread.platform, channel));
  }

  function contactChannelCounts(bench) {
    const threads = bench.listDirectory().filter(thread => !thread.archived);
    const all = directoryEntries(bench).filter(entry => visibleInContacts(entry, bench.searchGoal())).length;
    return { all, twins: bench.list().filter(thread => Boolean(sharedTwin(thread))).length,
      ...Object.fromEntries(contactPlatforms.map(channel => [channel,
      threads.filter(thread => savedOnChannel(thread, channel)).length])) };
  }

  function channelLink(details, className) {
    const link = el('a', details.label, className);
    link.href = details.url;
    if (details.url.startsWith('https:')) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    return link;
  }

  function channelsFor(thread) {
    const channels = [];
    for (const name of outreachPlatforms) {
      const details = channelDetails(thread, name);
      if (details) channels.push([name, name === 'Email' ? details.label : details.url]);
    }
    return channels;
  }

  function channelEditor(channel, thread, bench, select) {
    const fields = {
      LinkedIn: ['url', 'LinkedIn profile URL', 'https://www.linkedin.com/in/…', 'Enter a LinkedIn profile URL.'],
      X: ['url', 'X profile URL', 'https://x.com/username', 'Enter an X or Twitter profile URL.'],
      Email: ['email', 'Contact email address', 'Add an email address', 'Enter a valid email address.'],
      WhatsApp: ['tel', 'WhatsApp phone number', '+1 415 555 0132', 'Use an international number starting with + and a country code.'],
      Instagram: ['text', 'Instagram username', '@username', 'Enter an Instagram username with up to 30 letters, numbers, dots or underscores.']
    };
    const [type, label, placeholder, invalid] = fields[channel];
    const field = channelFields[channel];
    const form = el('form', '', 'workbench-record people-channel-form');
    const caption = el('label', channel);
    const address = el('input');
    address.id = 'workbench-' + channel.toLowerCase();
    address.type = type;
    const previous = channelDetails(thread, channel);
    address.value = (field ? previous?.label : previous?.url) || '';
    address.setAttribute('aria-label', label);
    address.placeholder = placeholder;
    address.maxLength = type === 'url' ? 2048 : type === 'email' ? 254 : 36;
    caption.htmlFor = address.id;
    const save = el('button', 'Save ' + channel, 'people-button');
    save.type = 'submit';
    const error = el('p', '', 'people-quiet people-channel-error');
    error.setAttribute('role', 'status');
    error.hidden = true;
    form.append(caption, address, save, error);
    address.addEventListener('input', () => { error.hidden = true; });
    form.onsubmit = event => {
      event.preventDefault();
      const raw = address.value.trim();
      const next = platformAddress(channel, raw);
      if (raw && !next) {
        error.textContent = invalid;
        error.hidden = false;
        return;
      }
      if (field) thread[field] = next?.label || '';
      else {
        thread.channelProfiles ||= {};
        thread.channelProfiles[channel] = next?.url || '';
      }
      if (thread.draft && sameChannel(thread.draft.channel, channel) && previous?.url !== next?.url) {
        if (!next) thread.draft.channel = channelsFor(thread)[0]?.[0] || thread.platform || 'Message';
        thread.draft.approved = false;
        thread.draft.emailOpened = false;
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
    for (const channel of contactPlatforms) details.append(channelEditor(channel, thread, bench, select));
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
      const url = publicHttpsUrl(address.value.trim());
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
    const channel = el('select');
    channel.setAttribute('aria-label', 'Message channel');
    for (const id of contactPlatforms) channel.append(new Option(id));
    channel.append(new Option('Other', 'Other'));
    const preferred = historyChannel(bench.view, thread.key) || platformName(bench.view.channel) ||
      platformName(thread.platform) || contactPlatforms.find(name => channelDetails(thread, name));
    channel.value = preferred || 'Other';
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

  function historyChannel(view, key) {
    return view.historyContact === key ? view.historyChannel : '';
  }

  function conversationHistory(body, thread, view) {
    if (!thread.records.length) return;
    body.append(el('h4', 'Conversation', 'workbench-section-title'));
    const records = thread.records.slice().sort((a, b) => (a.at || 0) - (b.at || 0));
    const counts = new Map();
    for (const record of records) {
      const channel = platformName(record.channel) || 'Other';
      counts.set(channel, (counts.get(channel) || 0) + 1);
    }
    let active = historyChannel(view, thread.key);
    if (!counts.has(active)) active = '';
    const filters = el('div', '', 'workbench-tabs workbench-timeline-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Filter conversation by channel');
    const timeline = el('ol', '', 'workbench-timeline');
    const controls = new Map();
    for (const [channel, count] of [['', records.length], ...counts]) {
      const filter = button((channel || 'All messages') + ' (' + count + ')', () => {
        active = channel;
        view.historyContact = thread.key;
        view.historyChannel = channel;
        draw();
      });
      controls.set(channel, filter);
      filters.append(filter);
    }
    function draw() {
      for (const [channel, filter] of controls) filter.setAttribute('aria-pressed', String(channel === active));
      timeline.setAttribute('aria-label', (active || 'All') + ' messages with ' + thread.name);
      const entries = [];
      for (const record of records) {
        if (active && (platformName(record.channel) || 'Other') !== active) continue;
        const item = el('li');
        item.dataset.direction = record.direction;
        const label = record.direction === 'sent'
          ? (record.simulated ? 'Sent in demo' : 'You sent') + (record.to && record.to !== thread.name ? ' to '+record.to : '')
          : (record.simulated ? 'Demo reply' : thread.name + ' replied');
        item.append(el('small', label +
          (record.channel ? ' · ' + record.channel : '') +
          (record.at ? ' · ' + dateLabel(record.at) : ' · Previously recorded')), el('p', record.text));
        entries.push(item);
      }
      timeline.replaceChildren(...entries);
    }
    body.append(filters, timeline);
    draw();
  }

  function mount(root, bench, key, select, classify, backToResults, options = {}) {
    const body = el('div', '', 'people-body outreach-workbench');
    const thread = bench.get(key);
    if (!thread) { mountDirectory(root, body, bench, select, options); return; }

    const navigation = el('div', '', 'workbench-navigation');
    if (!bench.view.channel && bench.view.fromResults === thread.key && backToResults) navigation.append(button('Back to results', backToResults));
    const channel = bench.view.channel;
    const backLabel = channel ? 'Back to ' + ({ all: 'Contacts', twins: 'Twins', progress: 'Progress' }[channel] || channel) : 'All conversations';
    navigation.append(button(backLabel, () => setOpen(bench.view, select, null)));
    navigation.append(button(thread.archived ? 'Restore contact' : 'Archive contact', () => {
      bench.setArchived(thread, !thread.archived);
      select(thread.archived ? null : thread.key);
    }));
    body.append(navigation);
    const identity = el('div', '', 'workbench-contact-header');
    const initials = thread.name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0]).join('');
    const avatar = el('span', initials, 'people-result-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    const photo = !thread.sample && publicHttpsUrl(thread.avatarUrl);
    if (photo) {
      const image = el('img');
      image.alt = '';
      image.referrerPolicy = 'no-referrer';
      Object.assign(image.style, { width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' });
      image.onerror = () => { avatar.textContent = initials; };
      avatar.replaceChildren(image);
      image.src = photo;
    }
    const contact = el('div', '', 'workbench-contact-name');
    contact.append(el('h3', thread.name), el('p', [thread.role, thread.organization, thread.sample ? 'Sample contact' : thread.platform].filter(Boolean).join(' · '), 'people-quiet'));
    identity.append(avatar, contact, el('span', thread.archived ? 'Archived' : status(thread), 'workbench-state'));
    body.append(identity);
    const info = el('details', '', 'workbench-plan workbench-contact-info');
    info.open = bench.view.contactChannels === thread.key || bench.view.twinLinks === thread.key;
    info.append(el('summary', 'About this contact'));
    if (thread.evidence) info.append(el('p', thread.evidence, 'people-quiet'));
    if (thread.match?.checks?.length) {
      const criteria = el('ul', '', 'workbench-list');
      for (const check of thread.match.checks) {
        const row = el('li');
        row.append(el('strong', check.text), el('small', check.state === 'supported' ? 'Supported' : 'Unverified', 'people-quiet'));
        if (typeof check.evidence === 'string' && check.evidence) row.append(el('p', check.evidence, 'people-quiet'));
        criteria.append(row);
      }
      info.append(el('h4', 'Match criteria'), criteria);
    }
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

    conversationHistory(body, thread, bench.view);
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
