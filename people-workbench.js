/* A private outreach log for this browser tab. */
(() => {
  const reminderLead = 15 * 60 * 1000;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeFormat = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
  const messageTime = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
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
    materials: ['Reply awaiting confirmation', 'Twin drafted a reply to the request for materials.'],
    referral: ['Reply awaiting confirmation', 'Twin drafted a reply to the introduction.'],
    owner: ['Your decision needed', 'This involves terms, a commitment or confidential information. Take a look yourself.'],
    closed: ['Declined', 'The contact declined. You can reopen this conversation if the situation changes.'],
    other: ['Reply awaiting confirmation', 'Twin drafted a reply for you to review.']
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
  const pending = thread => thread.records.findLast(record =>
    record.direction === 'received' && !record.handled && !record.reviewDeferred);
  const upcoming = thread => thread.meeting?.at > Date.now();
  const acknowledged = record => ({ ...record, handled: record.handled ?? false });
  function status(thread) {
    const last = latest(thread);
    if (last?.kind === 'closed' && !last.reopened) return 'Closed';
    if (upcoming(thread)) return thread.meeting.simulated ? 'Demo meeting' : 'Meeting confirmed';
    const next = pending(thread);
    if (next) return nextSteps[next.kind]?.[0] || nextSteps.other[0];
    if (last?.direction === 'received' && last.reviewDeferred && !last.handled) return 'Reply deferred';
    if (thread.draft) return 'Draft saved';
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
      thread.records = thread.records.map(record => {
        const entry = acknowledged(record);
        if (entry.direction === 'received' && !entry.handled && typeof entry.text === 'string'
            && window.peopleOutreach?.assessReply?.(entry.text)?.kind === 'owner') {
          entry.kind = 'owner';
          entry.reviewDeferred = false;
        }
        return entry;
      });
    }
    let timer;
    const view = { tab: 'contacts', channel: null, purpose: 'all', query: '', editor: false, profile: null };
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
    function reviewReply(thread, record, { resume = false } = {}) {
      const original = thread.records.find(entry => entry.id === record?.id && entry.direction === 'received');
      const last = latest(thread);
      if (!original || original.handled || thread.archived || ['owner', 'closed'].includes(original.kind)
          || Boolean(original.simulated) !== Boolean(thread.sample) || (last?.kind === 'closed' && !last.reopened)) return null;
      const existing = thread.draft?.replyToId === original.id ? thread.draft
        : thread.draftStash?.find(draft => draft.replyToId === original.id);
      if (existing) {
        const deferred = !resume && Boolean(existing.deferred || original.reviewDeferred);
        if (Boolean(existing.deferred) !== deferred || Boolean(original.reviewDeferred) !== deferred) {
          existing.deferred = deferred;
          original.reviewDeferred = deferred;
          save();
        }
        return existing;
      }
      if (original.reviewDeferred && !resume) return null;
      original.reviewDeferred = false;
      const draft = newDraft(thread, original, true);
      (thread.draftStash ||= []).push(draft);
      save();
      return draft;
    }
    function log(person, record, quiet = false) {
      const thread = ensure(person);
      const assessed = record.direction === 'received' && typeof record.text === 'string'
        ? window.peopleOutreach?.assessReply?.(record.text)?.kind : '';
      const replyKind = assessed === 'owner' ? assessed : record.kind || assessed;
      const existing = thread.records.find(entry => entry.id === record.id);
      if (existing) {
        if (replyKind && existing.kind !== replyKind) {
          existing.kind = replyKind;
          if (existing.direction === 'received') reviewReply(thread, existing);
          save();
        }
        return thread;
      }
      if (record.direction === 'sent') {
        for (const entry of thread.records) {
          if (entry.direction === 'received' && Boolean(entry.simulated) === Boolean(record.simulated)
              && (!Object.hasOwn(record, 'replyToId') || entry.id === record.replyToId)) entry.handled = true;
        }
      }
      const entry = acknowledged(replyKind ? { ...record, kind: replyKind } : record);
      thread.records.push(entry);
      if (entry.direction === 'received') reviewReply(thread, entry);
      save();
      if (record.direction === 'received' && !quiet) {
        const kind = replyKind || 'other';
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
    return { get, ensure, log, reviewReply, schedule, checkReminders, save, setPurpose, removePurpose, view, markRead,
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

  function draftText(thread, purpose, reply, automatic = false) {
    const first = thread.name.split(' ')[0];
    if (reply) {
      if (reply.kind === 'owner' || reply.kind === 'closed') return '';
      const response = {
        meeting: 'Could you confirm the date, time and time zone for our call?',
        materials: 'Happy to share an overview. Is there anything you’d like it to cover?',
        referral: 'Thanks for offering to introduce us. Would you be comfortable making the introduction by email?'
      }[reply.kind] || (automatic ? 'Thanks for getting back to me.' : '');
      return response && !automatic ? 'Hi ' + first + ', ' + response : response;
    }
    if (!thread.records.length && thread.introVia) return 'Hi '+thread.introVia+', would you be open to introducing me to '+thread.name+'? I’d like to see if there’s a way we can work together.';
    if (!thread.records.length && thread.draftSeed && purpose === purposeFor(thread.goal)) return thread.draftSeed;
    const text = ({
      investors: 'I’d like to see if what we’re building fits your investment focus. Would you be open to a short conversation?',
      projects: 'I’d like to learn more about your project and see if our work overlaps. Would you be open to a short conversation?',
      partners: 'I think there may be a way for us to work together. Would you be open to comparing what we’re building?',
      users: 'Would you be open to trying an early version of my product and telling me what works for you?',
      other: 'Would you be open to a short conversation about your work?'
    }[purpose]);
    return 'Hi '+first+', '+text;
  }

  function newDraft(thread, original, automatic = false) {
    const purpose = thread.purposes.at(-1);
    return {
      text: draftText(thread, purpose, original, automatic), purpose, replyToId: original?.id ?? null, automatic,
      to: !original && !thread.records.length && thread.introVia ? thread.introVia : thread.name,
      channel: original ? platformName(original.channel) || original.channel || 'Message'
        : channelsFor(thread)[0]?.[0] || thread.platform || 'Message'
    };
  }

  function prepareDraft(bench, key, reply = undefined) {
    const thread = bench.get(key);
    if (!thread) return null;
    let selected = reply?.id;
    if (reply === undefined) selected = thread.draft ? thread.draft.replyToId : thread.records.findLast(record =>
      record.direction === 'received' && !record.handled && !record.reviewDeferred && (!record.simulated || thread.sample))?.id;
    const original = selected == null ? null : thread.records.find(record => record.id === selected && record.direction === 'received');
    if (selected != null && !original) return null;
    const replyToId = original?.id ?? null;
    const current = thread.draft;
    if (!current || (current.replyToId ?? null) !== replyToId) {
      const stash = thread.draftStash ||= [];
      if (current) stash.push(current);
      const saved = stash.findIndex(draft => (draft.replyToId ?? null) === replyToId);
      thread.draft = saved >= 0 ? stash.splice(saved, 1)[0] : newDraft(thread, original);
    }
    if (original?.kind === 'owner' && thread.draft.automatic) {
      if (!thread.draft.userEdited) thread.draft.text = '';
      thread.draft.automatic = false;
      thread.draft.emailOpened = false;
    }
    thread.draft.replyToId = replyToId;
    bench.view.editor = true;
    bench.save();
    return thread.draft;
  }

  function startDraft(thread, bench, select, reply = undefined) {
    if (prepareDraft(bench, thread.key, reply)) select(thread.key);
  }

  function draftEditor(thread, bench, select, { draft = thread.draft, mode } = {}) {
    const section = el('section', '', 'workbench-draft workbench-composer');
    const review = mode === 'review';
    const handoff = mode === 'handoff';
    const reply = thread.records.find(record => record.id === draft.replyToId && record.direction === 'received');
    const title = review ? 'Reply awaiting confirmation' : handoff ? 'Your reply' : reply ? 'Reply draft' : thread.records.length ? 'Follow-up draft' : 'First message';
    if (review) section.classList.add('workbench-review-composer');
    section.setAttribute('aria-label', title);
    const to = draft.to || thread.name;
    const available = to === thread.name ? channelsFor(thread) : [];
    const channel = reply ? platformName(reply.channel) || reply.channel || 'Message'
      : platformName(draft.channel) || draft.channel || available[0]?.[0] || thread.platform || 'Message';
    const destination = channel === 'Email' && to === thread.name ? channelDetails(thread, 'Email')?.label : '';
    const email = Boolean(destination && !thread.sample && !reply?.simulated);
    const context = el('div', '', 'workbench-draft-context');
    const destinationLabel = email ? channel + ' · ' + destination : channel;
    context.append(el('strong', title), el('span', handoff ? destinationLabel : 'To ' + to + ' · ' + destinationLabel));
    section.append(context);
    if (reply && !review && !handoff) {
      const quote = el('blockquote', '', 'workbench-quoted-reply');
      const original = (reply.text || '').trim().replace(/\s+/g, ' ');
      quote.append(el('strong', 'Replying to ' + thread.name), el('p', original.length > 160 ? original.slice(0, 159) + '…' : original));
      section.append(quote);
    }
    const input = el('textarea');
    input.rows = 3;
    input.maxLength = 4000;
    input.setAttribute('aria-label', reply ? 'Write a reply' : 'Write a message');
    input.placeholder = reply ? 'Write a reply…' : 'Write a message…';
    input.value = draft.text || '';
    section.append(input);
    const actions = el('div', '', 'people-actions workbench-message-actions');
    const save = button(review ? 'Not now' : 'Save draft', () => {
      if (review) {
        draft.deferred = true;
        reply.reviewDeferred = true;
        bench.markRead(reply.id);
      }
      if (thread.draft === draft) bench.view.editor = false;
      bench.save();
      select(thread.key);
    }, !review && !email && !thread.sample);
    const notice = el('small', '', 'people-quiet workbench-draft-notice');
    const subject = reply || thread.records.length ? 'Following up' : 'Quick introduction';
    const open = email ? el('a', 'Open email draft', 'people-button primary') : null;
    const sent = email ? button('Mark email sent', () => {
      if (draft.emailOpened === emailDraft()) recordOutgoing(false);
    }) : null;
    const preview = thread.sample ? button(review ? 'Confirm send' : handoff ? 'Send sample reply' : 'Send in preview', () => recordOutgoing(true), true) : null;
    const unavailable = review && !open && !preview ? button('Confirm send', () => {}, true) : null;
    if (unavailable) unavailable.disabled = true;

    function changeDraft() {
      draft.approved = false;
      draft.emailOpened = false;
      bench.save();
    }

    function emailDraft() {
      const text = draft.text?.trim();
      if (!text) return '';
      const query = new URLSearchParams({ subject, body: text }).toString().replace(/\+/g, '%20');
      return emailLink(destination) + '?' + query;
    }

    function recordOutgoing(simulated) {
      const text = draft.text?.trim();
      if (!text || !currentDraft()) return;
      bench.log(thread, { id: crypto.randomUUID(), direction: 'sent', text, channel, to,
        replyToId: draft.replyToId, simulated, at: Date.now() });
      if (thread.draft === draft) {
        thread.draft = null;
        bench.view.editor = false;
      } else thread.draftStash = thread.draftStash.filter(saved => saved !== draft);
      bench.save();
      select(thread.key);
    }

    function currentDraft() {
      return review ? !draft.deferred && bench.reviewReply(thread, reply) === draft : thread.draft === draft;
    }

    function syncActions() {
      const empty = !draft.text?.trim();
      if (preview) preview.disabled = empty;
      if (!open) return;
      if (empty) open.removeAttribute('href');
      else open.href = emailDraft();
      open.setAttribute('aria-disabled', String(empty));
      sent.hidden = empty || draft.emailOpened !== emailDraft();
    }

    input.oninput = () => {
      draft.text = input.value;
      draft.userEdited = true;
      changeDraft();
      syncActions();
    };
    if (!reply && available.length > 1) {
      const choice = el('select');
      choice.setAttribute('aria-label', 'Outreach channel');
      if (!available.some(([id]) => id === channel)) choice.append(new Option(channel));
      for (const [id] of available) choice.append(new Option(id));
      choice.value = channel;
      choice.onchange = () => { draft.channel = choice.value; changeDraft(); select(thread.key); };
      actions.append(choice);
    }
    if (!reply && thread.purposes.length > 1) {
      const purpose = el('select');
      purpose.setAttribute('aria-label', 'Draft purpose');
      for (const id of thread.purposes) purpose.append(new Option(purposeLabel(id), id));
      purpose.value = draft.purpose;
      actions.append(purpose, button('Use purpose template', () => {
        draft.purpose = purpose.value;
        draft.text = draftText(thread, draft.purpose);
        changeDraft();
        select(thread.key);
      }));
    }
    actions.append(save);
    if (open) {
      open.onclick = event => {
        const url = emailDraft();
        if (!url || !currentDraft()) { event.preventDefault(); return; }
        draft.emailOpened = url;
        bench.save();
        syncActions();
      };
      actions.append(open, sent);
      notice.textContent = 'Send from your email app, then mark it sent here.';
    } else if (preview) {
      actions.append(preview);
      if (!handoff) notice.textContent = 'This message stays in the preview.';
    } else if (reply?.simulated) {
      notice.textContent = 'This reply belongs to a preview. You can save a draft here.';
    } else if (channel === 'LinkedIn' || channel === 'X') {
      notice.textContent = channel + ' messaging access is pending. Your draft is saved here.';
    } else {
      notice.textContent = 'Sending is unavailable for this channel. You can save a draft here.';
    }
    if (unavailable) actions.append(unavailable);
    section.append(actions);
    if (notice.textContent) section.append(notice);
    syncActions();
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
    if (!thread.sample || last?.direction !== 'sent' || !last.simulated) return null;
    const panel = el('details', '', 'workbench-plan');
    panel.open = true;
    panel.append(el('summary', 'Try a demo reply'));
    const choices = el('div', '', 'people-actions');
    const examples = [
      ['Ask for materials', 'Could you send a short overview of the project?', 'materials'],
      ['Offer an introduction', 'I can introduce you to someone on our team.', 'referral'],
      ['Suggest a meeting', 'Can we schedule a short call? Let’s confirm the time.', 'meeting'],
      ['Ask about terms', 'What valuation are you targeting, and what terms would you accept?', 'owner'],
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

  function conversationHistory(body, thread, view, onReply, renderReplyState) {
    const header = el('div', '', 'workbench-history-header');
    header.append(el('h4', 'Messages', 'workbench-section-title'));
    if (thread.sample) header.append(el('span', 'Sample conversation', 'workbench-state'));
    body.append(header);
    if (!thread.records.length) {
      body.append(el('p', 'No messages yet', 'workbench-thread-empty'));
      return;
    }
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
        const channel = platformName(record.channel);
        const item = el('li', '', 'workbench-message');
        item.dataset.messageId = record.id;
        item.dataset.direction = record.direction;
        item.dataset.channel = (channel || 'Other').toLowerCase();
        const metadata = el('div', '', 'workbench-message-meta');
        const sender = record.direction === 'sent'
          ? 'You' + (record.to && record.to !== thread.name ? ' to ' + record.to : '')
          : thread.name;
        metadata.append(el('strong', sender, 'workbench-message-sender'));
        if (channel || record.channel) metadata.append(el('span', channel || record.channel, 'workbench-message-channel'));
        if (record.simulated && !thread.sample) metadata.append(el('span', 'Preview', 'workbench-message-channel'));
        if (record.at && Number.isFinite(new Date(record.at).valueOf())) {
          const time = el('time', messageTime.format(record.at));
          time.dateTime = new Date(record.at).toISOString();
          time.title = dateLabel(record.at);
          metadata.append(time);
        }
        item.append(metadata);
        if (channel === 'Email' && record.subject) item.append(el('strong', record.subject, 'workbench-email-subject'));
        if (channel === 'Email' && record.from && record.to) {
          item.append(el('small', record.from + ' → ' + record.to, 'workbench-email-subject'));
        }
        item.append(el('p', record.text, 'workbench-message-body'));
        const replyState = record.direction === 'received' && (!record.simulated || thread.sample)
          ? renderReplyState?.(record) : null;
        if (onReply && !replyState && record.direction === 'received' && (!record.simulated || thread.sample)) {
          const reply = button('Reply', () => onReply(record));
          reply.classList.add('workbench-message-reply');
          reply.setAttribute('aria-label', 'Reply to ' + thread.name + (channel ? ' via ' + channel : ''));
          item.append(reply);
        }
        entries.push(item);
        if (replyState) entries.push(replyState);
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
    body.classList.add('workbench-room');

    const navigation = el('div', '', 'workbench-navigation');
    const channel = bench.view.channel;
    const backLabel = channel ? 'Back to ' + ({ all: 'Contacts', twins: 'Twins', progress: 'Progress' }[channel] || channel) : 'All conversations';
    const fromResults = !channel && bench.view.fromResults === thread.key && backToResults;
    navigation.append(fromResults ? button('Back to results', backToResults) : button(backLabel, () => setOpen(bench.view, select, null)));
    const archive = button(thread.archived ? 'Restore contact' : 'Archive contact', () => {
      bench.setArchived(thread, !thread.archived);
      select(thread.archived ? null : thread.key);
    });
    if (thread.archived) navigation.append(archive);
    body.append(navigation);
    const profile = el('details', '', 'workbench-profile workbench-room-header');
    profile.open = bench.view.profile === thread.key;
    profile.ontoggle = () => {
      if (profile.isConnected) bench.view.profile = profile.open ? thread.key : null;
    };
    const identity = el('summary', '', 'workbench-contact-header');
    const initials = thread.name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0]).join('');
    const avatar = el('span', initials, 'people-result-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    const photo = !thread.sample && publicHttpsUrl(thread.avatarUrl);
    if (photo) {
      const image = el('img');
      image.alt = '';
      image.referrerPolicy = 'no-referrer';
      Object.assign(image.style, { width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' });
      image.onload = () => { avatar.replaceChildren(image); };
      image.src = photo;
    }
    const contact = el('span', '', 'workbench-contact-name');
    const contactState = thread.archived ? 'Archived' : status(thread);
    const role = [thread.role, thread.organization].filter(Boolean).join(' · ');
    contact.append(el('span', thread.name, 'workbench-contact-title'));
    if (role) contact.append(el('span', role, 'workbench-contact-meta'));
    if (contactState) contact.append(el('span', contactState, 'workbench-contact-status'));
    const profileLabel = el('span', 'Profile', 'workbench-profile-label');
    profileLabel.setAttribute('aria-hidden', 'true');
    identity.setAttribute('aria-label', thread.name + ' profile');
    identity.setAttribute('aria-description', [thread.role, thread.organization, contactState].filter(Boolean).join('. '));
    identity.append(avatar, contact, profileLabel);
    const info = el('div', '', 'workbench-contact-info');
    profile.append(identity, info);
    profile.onkeydown = event => {
      if (event.key !== 'Escape' || !profile.open) return;
      event.preventDefault();
      event.stopPropagation();
      profile.open = false;
      bench.view.profile = null;
      identity.focus({ preventScroll: true });
    };
    function refreshProfile() {
      bench.view.profile = thread.key;
      const previous = document.activeElement;
      const surface = root.closest('#peopleWorkspace, #productPage');
      const label = previous?.getAttribute('aria-label');
      const buttonText = previous?.matches('button') ? previous.textContent : '';
      select(thread.key);
      queueMicrotask(() => {
        const openProfile = (surface || root).querySelector('.workbench-profile[open]');
        const control = [...(openProfile?.querySelectorAll('button, input, select, summary') || [])].find(item =>
          (label && item.getAttribute('aria-label') === label) || (buttonText && item.matches('button') && item.textContent === buttonText));
        (control || openProfile?.querySelector('summary'))?.focus({ preventScroll: true });
      });
    }
    const evidence = el('div', '', 'workbench-profile-evidence');
    if (thread.evidence) info.append(el('p', thread.evidence, 'workbench-profile-bio'));
    if (thread.match?.checks?.length) {
      const criteria = el('ul', '', 'workbench-list');
      for (const check of thread.match.checks) {
        const row = el('li');
        row.append(el('strong', check.text), el('small', check.state === 'supported' ? 'Supported' : 'Unverified', 'people-quiet'));
        if (typeof check.evidence === 'string' && check.evidence) row.append(el('p', check.evidence, 'people-quiet'));
        criteria.append(row);
      }
      evidence.append(criteria);
    }
    const sources = el('div', '', 'workbench-profile-sources');
    for (const [text, url] of thread.links || []) {
      const link = el('a', text, 'people-evidence-link');
      link.href = url;
      link.target = '_blank'; link.rel = 'noopener noreferrer';
      sources.append(link);
    }
    if (sources.childElementCount) evidence.append(sources);
    if (evidence.childElementCount) {
      const match = el('details', '', 'workbench-plan');
      match.append(el('summary', 'Match and sources'), evidence);
      info.append(match);
    }
    const tags = el('div', '', 'people-search-conditions');
    for (const id of thread.purposes) {
      if (id === 'other') { tags.append(el('span', purposeLabel(id))); continue; }
      const chip = button(purposeLabel(id)+' ×', () => {
        bench.removePurpose(thread, id);
        refreshProfile();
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
      if (addPurpose.value) { bench.setPurpose(thread, addPurpose.value); refreshProfile(); }
    };
    tags.append(addPurpose);
    const purpose = el('section', '', 'workbench-profile-purpose');
    purpose.append(el('h4', 'Contact purpose'), tags);
    if (thread.evidence) info.firstElementChild.after(purpose);
    else info.prepend(purpose);
    if (!thread.sample) info.append(contactChannels(thread, bench, refreshProfile), contactTwin(thread, bench, refreshProfile));
    if (!thread.archived) {
      if (!thread.sample) {
        const record = el('details', '', 'workbench-plan');
        record.append(el('summary', 'Record outside message'), recordForm(thread, bench, refreshProfile, classify));
        record.open = bench.view.record === key;
        record.ontoggle = () => { if (record.isConnected) bench.view.record = record.open ? key : null; };
        info.append(record);
      }
      const tools = el('div', '', 'workbench-profile-actions');
      tools.append(archive);
      info.append(tools);
    }
    body.append(profile);

    const room = el('section', '', 'workbench-thread');
    room.setAttribute('aria-label', 'Message thread');
    const reply = thread.records.findLast(record => record.direction === 'received'
      && !record.handled && !record.reviewDeferred && (!record.simulated || thread.sample));
    const plan = meetingForm(thread, bench, select);
    const editingReply = bench.view.editor ? thread.draft?.replyToId : null;
    let editingInline = false;
    function writeReply(record) {
      const selectedChannel = historyChannel(bench.view, thread.key);
      if (selectedChannel && selectedChannel !== platformName(record.channel)) bench.view.historyChannel = '';
      startDraft(thread, bench, select, record);
    }
    function renderReplyState(record) {
      if (record.handled) return null;
      const entry = el('li', '', 'workbench-reply-item');
      if (editingReply === record.id) editingInline = true;
      if (record.kind === 'owner') {
        entry.dataset.replyState = 'owner';
        const handoff = el('section', '', 'workbench-next workbench-owner-handoff');
        const topic = window.peopleOutreach.assessReply(record.text).excerpt;
        const valuation = /\bvaluations?\b|估值/i.test(topic);
        const terms = /\bterms?\b|条款/i.test(topic);
        const reason = valuation && terms ? 'They asked about valuation and deal terms.'
          : valuation ? 'They asked about valuation.' : terms ? 'They asked about deal terms.'
          : 'This reply needs a decision from you.';
        handoff.append(el('h4', 'Needs your reply'), el('p', reason, 'people-quiet'));
        if (editingReply === record.id) {
          handoff.append(draftEditor(thread, bench, select, { mode: 'handoff' }));
        } else {
          handoff.append(button('Reply myself', () => writeReply(record), true));
        }
        entry.append(handoff);
        return entry;
      }
      if (record.kind === 'closed') {
        if (reply?.id !== record.id) return null;
        entry.dataset.replyState = 'closed';
        const closed = el('div', '', 'workbench-deferred-reply');
        closed.append(el('span', 'Contact declined'), button('Reopen conversation', () => {
          record.handled = true;
          record.reopened = true;
          bench.save();
          select(thread.key);
        }));
        entry.append(closed);
        return entry;
      }
      const draft = bench.reviewReply(thread, record);
      if (!draft) return null;
      if (draft.deferred) {
        entry.dataset.replyState = 'deferred';
        const deferred = el('div', '', 'workbench-deferred-reply');
        deferred.append(el('span', 'Reply deferred'), button('Review reply', () => {
          bench.reviewReply(thread, record, { resume: true });
          select(thread.key);
        }));
        entry.append(deferred);
        return entry;
      }
      entry.dataset.replyState = 'review';
      entry.append(draftEditor(thread, bench, select, { draft, mode: 'review' }));
      if (reply?.id === record.id && record.kind === 'meeting' && !thread.meeting) {
        const actions = el('div', '', 'people-actions workbench-reply-meeting');
        actions.append(button('Confirm time', () => {
          plan.hidden = false;
          plan.open = true;
          plan.querySelector('input')?.focus();
        }));
        entry.append(actions);
      }
      return entry;
    }
    conversationHistory(room, thread, bench.view, thread.archived ? null : writeReply,
      thread.archived ? null : renderReplyState);
    body.append(room);
    if (thread.meeting) {
      const meeting = el('div', '', 'workbench-meeting');
      meeting.append(el('strong', thread.meeting.simulated ? 'Demo meeting' : upcoming(thread) ? 'Meeting confirmed' : 'Past meeting'), el('p', dateLabel(thread.meeting.at)),
        el('small', thread.sample ? 'Sample meeting' : 'Twin reminds you here 15 minutes before while this tab is open.'));
      room.append(meeting);
    }
    if (reply?.kind === 'meeting' || thread.meeting) {
      plan.hidden = !thread.meeting;
      room.append(plan);
    }
    if (!thread.archived) {
      if (bench.view.editor && thread.draft && !editingInline) {
        room.append(draftEditor(thread, bench, select));
      } else if (!editingInline) {
        const demo = demoReplies(thread, bench, select);
        if (!reply && !demo && status(thread) !== 'Closed' && !thread.records.some(record => record.reviewDeferred && !record.handled)) {
          const actions = el('div', '', 'people-actions');
          const label = thread.draft ? 'Continue draft' : thread.records.length ? 'Write follow-up' : 'Write message';
          actions.append(button(label, () => startDraft(thread, bench, select), !reply));
          room.append(actions);
        }
        if (demo && !reply) room.append(demo);
      }
    }
    root.replaceChildren(body);
    if (bench.view.editor && thread.draft) {
      body.querySelector('.workbench-owner-handoff textarea, .workbench-thread > .workbench-draft textarea')?.focus();
    }
  }

  window.peopleWorkbench = Object.freeze({ create, mount, prepareDraft, purposeFor, purposeLabel, contactChannelCounts, directoryEntries });
})();
