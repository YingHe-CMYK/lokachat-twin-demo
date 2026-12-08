/* A private outreach log for this browser tab. */
(() => {
  const reminderLead = 15 * 60 * 1000;
  const reminderCheckInterval = 30000;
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
  const replyCandidate = (thread, record) => record.direction === 'received' && (!record.simulated || thread.sample);
  const recordTime = record => Number(record.at) || 0;
  function contactBoundary(thread) {
    let boundary;
    for (const record of thread.records) {
      if (replyCandidate(thread, record) && (record.optOut || record.optIn) && (!boundary || recordTime(record) >= recordTime(boundary))) {
        boundary = record;
      }
    }
    return boundary;
  }
  function canReplyTo(thread, record, boundary = contactBoundary(thread)) {
    if (boundary?.optOut) return false;
    if (!boundary) return true;
    const difference = recordTime(record) - recordTime(boundary);
    return difference > 0 || (difference === 0 && thread.records.indexOf(record) >= thread.records.indexOf(boundary));
  }
  function pending(thread) {
    const boundary = contactBoundary(thread);
    return thread.records.findLast(record => replyCandidate(thread, record) && !record.handled && !record.reviewDeferred
      && canReplyTo(thread, record, boundary));
  }
  const optedOut = thread => Boolean(contactBoundary(thread)?.optOut);
  function declined(thread) {
    const boundary = contactBoundary(thread);
    if (boundary?.optOut) return true;
    const last = latest(thread);
    return last?.kind === 'closed' && !last.optOut && !last.reopened && canReplyTo(thread, last, boundary);
  }
  const upcoming = thread => thread.meeting?.at > Date.now();
  const acknowledged = record => ({ ...record, handled: record.handled ?? false });
  function status(thread) {
    const last = latest(thread);
    if (optedOut(thread)) return 'Opted out';
    if (declined(thread)) return 'Closed';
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
    let migrated = false;
    for (const thread of threads) {
      thread.purposes ||= ['other'];
      thread.records = thread.records.map(record => {
        const entry = acknowledged(record);
        if (entry.direction === 'received' && typeof entry.text === 'string') {
          const observed = window.peopleOutreach?.assessReply?.(entry.text);
          if (entry.optOut || observed?.optOut) {
            entry.kind = 'closed';
            entry.optOut = true;
            entry.reopened = false;
            if (normalizeOptOutUpdate(thread, entry.id)) migrated = true;
          } else if (observed?.optIn) {
            entry.optIn = true;
            entry.kind = observed.kind;
          }
          if (!entry.handled && !entry.optOut && observed?.kind === 'owner') {
            entry.kind = 'owner';
            entry.reviewDeferred = false;
          }
        }
        if (entry.kind !== record.kind || entry.optOut !== record.optOut || entry.optIn !== record.optIn
            || entry.reopened !== record.reopened || entry.reviewDeferred !== record.reviewDeferred) migrated = true;
        return entry;
      });
    }
    let timer;
    const view = { channel: null, query: '', editor: false, profile: null };
    function save() {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ threads, updates, recommendations, searchGoal })); } catch {}
    }
    if (migrated) save();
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
    function normalizeOptOutUpdate(thread, id) {
      const update = updates.find(update => update.key === thread.key && update.id === id);
      if (!update || update.kind === 'Contact opted out') return false;
      Object.assign(update, { title: 'Contact opted out', kind: 'Contact opted out', text: thread.name + ' asked to stop receiving messages.' });
      return true;
    }
    function post(thread, id, title, text, urgent = false, simulated = false) {
      if (thread.archived || thread.sample || simulated || updates.some(update => update.id === id)) return;
      const item = { id, key: thread.key, title, kind: title, text, at: Date.now(), read: false };
      updates.unshift(item);
      save();
      notify(item, urgent);
    }
    function reviewReply(thread, record, { resume = false } = {}) {
      if (!record?.id) return null;
      const original = thread.records.find(entry => entry.id === record?.id && entry.direction === 'received');
      if (!original || original.handled || thread.archived || ['owner', 'closed'].includes(original.kind)
          || Boolean(original.simulated) !== Boolean(thread.sample) || declined(thread) || !canReplyTo(thread, original)) return null;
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
        ? window.peopleOutreach?.assessReply?.(record.text) : null;
      const replyKind = assessed?.optOut || assessed?.optIn || assessed?.kind === 'owner' ? assessed.kind : record.kind || assessed?.kind;
      const existing = thread.records.find(entry => entry.id === record.id);
      if (existing) {
        if (assessed?.optOut || assessed?.optIn || (replyKind && existing.kind !== replyKind)) {
          const optOutChanged = assessed?.optOut && !existing.optOut;
          if (assessed?.optOut) {
            existing.optOut = true;
            existing.reopened = false;
            if (optOutChanged) existing.text = record.text;
            normalizeOptOutUpdate(thread, existing.id);
          } else if (assessed?.optIn) existing.optIn = true;
          if (!existing.optOut || assessed?.optOut) existing.kind = replyKind;
          if (existing.direction === 'received') reviewReply(thread, existing);
          save();
          if (optOutChanged && !quiet) notify({ id: existing.id, key: thread.key, silent: true, forceRefresh: true }, false);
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
      if (entry.direction === 'received') {
        entry.optOut = Boolean(assessed?.optOut);
        entry.optIn = Boolean(assessed?.optIn);
      }
      thread.records.push(entry);
      if (entry.direction === 'received') reviewReply(thread, entry);
      save();
      if (record.direction === 'received' && !quiet) {
        const boundary = contactBoundary(thread);
        if (entry.optOut ? boundary !== entry : !canReplyTo(thread, entry, boundary)) {
          notify({ id: entry.id, key: thread.key, silent: true }, false);
          return thread;
        }
        const kind = replyKind || 'other';
        const [title] = nextSteps[kind] || nextSteps.other;
        const detail = entry.optOut ? thread.name + ' asked to stop receiving messages.' : thread.name + ' replied. ' + (nextSteps[kind] || nextSteps.other)[1];
        post(thread, record.id, entry.optOut ? 'Contact opted out' : title, detail,
          ['owner', 'meeting', 'materials', 'referral'].includes(kind), record.simulated);
      }
      return thread;
    }

    function notifyMeeting(thread, type) {
      const meeting = thread.meeting;
      post(thread, meeting.id + '-' + type, type === 'due' ? 'Meeting soon' : 'Meeting confirmed',
        (type === 'due'
          ? 'Your meeting with ' + thread.name + ' is coming up at ' + dateLabel(meeting.at) + '.'
          : 'Meeting with ' + thread.name + ' confirmed for ' + dateLabel(meeting.at) + '.'), true, meeting.simulated);
    }
    function checkReminders() {
      clearTimeout(timer);
      const now = Date.now();
      let nearest = Infinity;
      for (const thread of threads) {
        if (thread.archived || thread.sample || !upcoming(thread) || thread.meeting.simulated || thread.meeting.reminded || declined(thread)) continue;
        const due = thread.meeting.at - reminderLead;
        if (due <= now) {
          thread.meeting.reminded = true;
          save();
          notifyMeeting(thread, 'due');
        } else nearest = Math.min(nearest, due);
      }
      if (Number.isFinite(nearest)) timer = setTimeout(checkReminders, Math.min(nearest - now, reminderCheckInterval));
    }
    function schedule(thread, at) {
      if (thread.archived || declined(thread)) return;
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
      checkReminders();
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });
    window.addEventListener?.('focus', checkReminders);
    return { get, ensure, log, reviewReply, schedule, checkReminders, save, setPurpose, removePurpose, view, markRead,
      list, setRecommendations, listDirectory, openDirectoryContact, setArchived,
      searchGoal: () => searchGoal, recommendations: () => recommendations.slice(),
      updates: () => updates,
      unread: () => updates.filter(update => {
        const thread = get(update.key);
        return thread && !thread.sample && !thread.archived && !update.simulated && !update.read;
      }).length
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
    view.record = null;
    select(key);
  }

  function contactInitials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0]).join('');
  }

  function verifiedContactPhoto(thread) {
    return !thread.sample && publicHttpsUrl(window.peopleOutreach?.verifiedPortraitFor?.(thread.profile));
  }

  function contactAvatar(thread, className = 'people-result-avatar') {
    const avatar = el('span', contactInitials(thread.name), className);
    avatar.setAttribute('aria-hidden', 'true');
    const photo = verifiedContactPhoto(thread);
    if (!photo) return avatar;
    const image = el('img', '', 'workbench-avatar-portrait');
    image.alt = '';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.onload = () => { if (image.naturalWidth) avatar.replaceChildren(image); };
    image.src = photo;
    return avatar;
  }

  function mountConversationList(root, bench, key, select, back, backLabel) {
    root.classList.add('contact-inbox');
    const header = el('div', '', 'contact-inbox-header');
    header.append(el('h2', 'Conversations'));
    if (back && backLabel) {
      const browse = button(backLabel, back);
      browse.classList.add('contact-inbox-back');
      header.append(browse);
    }
    const conversations = bench.list().filter(thread => thread.key === key
      || (!thread.archived && (thread.records.length || thread.draft || thread.draftStash?.length)));
    const list = el('ul', '', 'contact-inbox-list');
    for (const thread of conversations) {
      const open = button('', () => {
        if (thread.key !== key) setOpen(bench.view, select, thread.key);
      });
      open.classList.add('contact-inbox-row');
      if (thread.key === key) open.setAttribute('aria-current', 'true');
      const avatar = contactAvatar(thread, 'people-result-avatar contact-inbox-avatar');
      const copy = el('span', '', 'contact-inbox-copy');
      const message = latest(thread)?.text?.trim().replace(/\s+/g, ' ');
      const preview = message && message.length > 110 ? message.slice(0, 109) + '…' : message;
      copy.append(el('strong', thread.name), el('small', preview || (thread.archived ? 'Archived' : status(thread))));
      open.append(avatar, copy);
      const row = el('li');
      row.append(open);
      list.append(row);
    }
    const content = list.childElementCount ? list : el('p', 'Your conversations will appear here.', 'contact-inbox-empty');
    root.replaceChildren(header, content);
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
        channels, platforms, avatarUrl: verifiedContactPhoto(thread) || '', goal: thread.goal || '',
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
    const interested = !declined(actual) && (upcoming(actual) || records.slice(lastDecline + 1).some(record =>
      record.direction === 'received' && ['meeting', 'materials', 'referral'].includes(record.kind)));
    let stage = 'ready';
    if (thread.archived) stage = 'archived';
    else if (thread.sample) stage = 'ready';
    else if (declined(actual)) stage = 'closed';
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
      text: draftText(thread, purpose, original, automatic), purpose, replyToId: original?.id ?? null, automatic, channelSelected: false,
      to: !original && !thread.records.length && thread.introVia ? thread.introVia : thread.name,
      channel: original ? platformName(original.channel) || original.channel || 'Message'
        : channelsFor(thread)[0]?.[0] || thread.platform || 'Message'
    };
  }

  function replyForDraft(thread, draft) {
    if (draft?.replyToId == null) return undefined;
    return thread.records.find(record => record.id === draft?.replyToId && replyCandidate(thread, record));
  }

  function selectDraft(thread, draft) {
    if (thread.draft === draft) return;
    const stash = (thread.draftStash ||= []);
    const saved = stash.indexOf(draft);
    if (saved >= 0) stash.splice(saved, 1);
    if (thread.draft) stash.push(thread.draft);
    thread.draft = draft;
  }

  function prepareDraft(bench, key, reply = undefined) {
    const thread = bench.get(key);
    if (!thread || thread.archived || declined(thread)) return null;
    let selected = reply?.id;
    if (reply === undefined) selected = thread.draft ? thread.draft.replyToId : pending(thread)?.id;
    const original = selected == null ? null : replyForDraft(thread, { replyToId: selected });
    if (selected != null && (!original || original.kind === 'closed' || original.reviewDeferred
        || !canReplyTo(thread, original) || (original.kind === 'owner' && reply === undefined))) return null;
    const replyToId = original?.id ?? null;
    const previous = draftForReply(thread, replyToId);
    const draft = previous || newDraft(thread, original);
    if (original?.kind === 'owner' && draft.automatic) {
      if (!draft.userEdited) draft.text = '';
      draft.automatic = false;
      draft.emailOpened = false;
    }
    draft.replyToId = replyToId;
    selectDraft(thread, draft);
    bench.view.editor = true;
    bench.view.record = null;
    bench.view.focusComposer = key;
    bench.save();
    return draft;
  }

  function draftForReply(thread, replyToId) {
    return [thread.draft, ...(thread.draftStash || [])]
      .find(draft => draft && (draft.replyToId ?? null) === (replyToId ?? null));
  }

  function activeOutreachDraft(thread, replyToId) {
    if (!thread || thread.archived || declined(thread)) return null;
    const draft = draftForReply(thread, replyToId);
    if (!draft || draft.deferred) return null;
    const original = replyForDraft(thread, draft);
    if (draft.replyToId != null && (!original || original.reviewDeferred || original.kind === 'closed'
        || !canReplyTo(thread, original) || (draft.automatic && (original.handled || original.kind === 'owner')))) return null;
    return draft;
  }

  function draftDelivery(thread, draft) {
    const original = replyForDraft(thread, draft);
    const to = draft.to || thread.name;
    const platform = original?.channel || draft.channel || thread.platform || 'Message';
    const channel = platformName(platform) || platform;
    const destination = channel === 'Email' && to === thread.name && !thread.sample && !original?.simulated
      ? channelDetails(thread, 'Email')?.label || '' : '';
    const delivery = destination ? 'email' : thread.sample ? 'sample' : 'draft';
    const availableChannels = !original && to === thread.name ? channelsFor(thread).map(([name]) => name) : [];
    const text = draft.text || '';
    let emailUrl = '';
    if (destination && text.trim()) {
      const subject = original || thread.records.length ? 'Following up' : 'Quick introduction';
      const query = new URLSearchParams({ subject, body: text.trim() }).toString().replace(/\+/g, '%20');
      emailUrl = emailLink(destination) + '?' + query;
    }
    return {
      key: thread.key, replyToId: draft.replyToId ?? null, text, channel, contact: thread.name,
      to, destination, delivery, availableChannels, review: Boolean(draft.automatic && original), requiresOwner: original?.kind === 'owner',
      original: original?.text || '', emailOpened: Boolean(emailUrl && draft.emailOpened === emailUrl), emailUrl
    };
  }

  function getOutreachDraft(bench, key, replyToId) {
    const thread = bench.get(key);
    if (!thread || thread.archived || declined(thread)) return null;
    const original = replyToId === undefined ? pending(thread) : replyForDraft(thread, { replyToId });
    if (replyToId != null && !original) return null;
    if (original && original.kind !== 'owner') bench.reviewReply(thread, original, { resume: true });
    const draft = prepareDraft(bench, key, original || null);
    if (!draft) return null;
    bench.view.focusComposer = null;
    if (!original && !thread.sample && draft.channelSelected === false && draft.to === thread.name
        && draft.channel !== 'Email' && channelDetails(thread, 'Email')) {
      draft.channel = 'Email';
      draft.emailOpened = false;
      bench.save();
    }
    return draftDelivery(thread, draft);
  }

  function saveOutreachDraft(bench, key, replyToId, text) {
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    if (!draft || typeof text !== 'string') return null;
    const edited = text.slice(0, 4000);
    if (draft.text !== edited) {
      draft.text = edited;
      draft.userEdited = true;
      draft.approved = false;
      draft.emailOpened = false;
    }
    selectDraft(thread, draft);
    bench.save();
    return draftDelivery(thread, draft);
  }

  function setOutreachChannel(bench, key, replyToId, channel) {
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    if (!draft || !draftDelivery(thread, draft).availableChannels.includes(channel)) return null;
    if (draft.channel !== channel) {
      draft.channel = channel;
      draft.approved = false;
      draft.emailOpened = false;
    }
    draft.channelSelected = true;
    bench.save();
    return draftDelivery(thread, draft);
  }

  function openOutreachEmail(bench, key, replyToId) {
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    if (!draft) return '';
    const { emailUrl } = draftDelivery(thread, draft);
    if (!emailUrl) return '';
    draft.emailOpened = emailUrl;
    bench.save();
    return emailUrl;
  }

  function recordOutreachSend(bench, key, replyToId) {
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    if (!draft) return null;
    const context = draftDelivery(thread, draft);
    const simulated = context.delivery === 'sample';
    const text = context.text.trim();
    if (!text || (!simulated && !context.emailOpened)) return null;
    bench.log(thread, { id: crypto.randomUUID(), direction: 'sent', text, channel: context.channel, to: context.to,
      replyToId: context.replyToId, simulated, at: Date.now() });
    if (thread.draft === draft) thread.draft = null;
    else thread.draftStash = thread.draftStash.filter(saved => saved !== draft);
    bench.view.editor = false;
    bench.save();
    return { ...context, simulated };
  }

  function deferOutreachDraft(bench, key, replyToId) {
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    const original = draft?.automatic ? replyForDraft(thread, draft) : null;
    if (!original) return false;
    draft.deferred = true;
    original.reviewDeferred = true;
    bench.view.editor = false;
    bench.markRead(original.id);
    return true;
  }

  function composerFor(thread, bench, recent) {
    const selected = bench.view.editor && thread.draft;
    if (selected) {
      const original = replyForDraft(thread, selected);
      if (selected.replyToId == null) return { draft: selected };
      if (original && canReplyTo(thread, original)) {
        if (original.kind === 'owner' && !selected.automatic) return { draft: selected, mode: 'handoff' };
        if (!['owner', 'closed'].includes(original.kind) && selected.automatic && !original.handled && !selected.deferred) {
          return { draft: selected, mode: 'review' };
        }
        if (!selected.automatic && original.kind !== 'closed') return { draft: selected };
      }
    }
    if (recent?.kind === 'owner') return { handoff: recent };
    const suggested = bench.reviewReply(thread, recent);
    if (suggested && !suggested.deferred) return { draft: suggested, mode: 'review' };
    const followUp = [thread.draft, ...(thread.draftStash || [])].find(draft => draft && draft.replyToId == null);
    return { draft: followUp || { ...newDraft(thread, null), text: '' }, mode: 'compose' };
  }

  function draftEditor(thread, bench, select, { draft, mode }) {
    const section = el('section', '', 'workbench-draft workbench-composer');
    const review = mode === 'review';
    const handoff = mode === 'handoff';
    const reply = replyForDraft(thread, draft);
    const title = review ? 'Reply awaiting confirmation' : handoff ? 'Your reply' : reply ? 'Reply draft' : 'Message';
    if (review) section.classList.add('workbench-review-composer');
    section.setAttribute('aria-label', title);
    const { to, channel, destination, delivery } = draftDelivery(thread, draft);
    const available = to === thread.name ? channelsFor(thread) : [];
    const email = delivery === 'email';
    const context = el('div', '', 'workbench-draft-context');
    const destinationLabel = email ? channel + ' · ' + destination : channel;
    context.append(el('strong', title), el('span', handoff ? destinationLabel : 'To ' + to + ' · ' + destinationLabel));
    section.append(context);
    const input = el('textarea');
    input.rows = 3;
    input.maxLength = 4000;
    input.setAttribute('aria-label', reply ? 'Write a reply' : 'Write a message');
    input.placeholder = reply ? 'Write a reply…' : 'Write a message…';
    input.value = draft.text || '';
    section.append(input);
    const actions = el('div', '', 'people-actions workbench-message-actions');
    const save = button(review ? 'Not now' : 'Save draft', () => {
      if (review) deferOutreachDraft(bench, thread.key, draft.replyToId);
      bench.view.editor = false;
      bench.save();
      select(thread.key);
    }, !review && !email && !thread.sample);
    const notice = el('small', '', 'people-quiet workbench-draft-notice');
    const open = email ? el('a', 'Open email draft', 'people-button primary') : null;
    const sent = email ? button('Mark email sent', recordOutgoing) : null;
    const preview = delivery === 'sample' ? button(reply ? 'Send sample reply' : 'Send sample message', recordOutgoing, true) : null;

    function changeDraft() {
      selectDraft(thread, draft);
      bench.view.editor = true;
      draft.approved = false;
      draft.emailOpened = false;
      bench.save();
    }

    function recordOutgoing() {
      if (activeOutreachDraft(thread, draft.replyToId) === draft && recordOutreachSend(bench, thread.key, draft.replyToId)) {
        select(thread.key);
      }
    }

    function syncActions() {
      const empty = !draft.text?.trim();
      if (!review) save.disabled = empty;
      if (preview) preview.disabled = empty;
      if (!open) return;
      const { emailUrl, emailOpened } = draftDelivery(thread, draft);
      if (empty) open.removeAttribute('href');
      else open.href = emailUrl;
      open.setAttribute('aria-disabled', String(empty));
      sent.hidden = empty || !emailOpened;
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
      choice.onchange = () => { draft.channel = choice.value; draft.channelSelected = true; changeDraft(); select(thread.key); };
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
        if (activeOutreachDraft(thread, draft.replyToId) !== draft
            || !openOutreachEmail(bench, thread.key, draft.replyToId)) { event.preventDefault(); return; }
        syncActions();
      };
      actions.append(open, sent);
      notice.textContent = 'Send from your email app, then mark it sent here.';
    } else if (preview) {
      actions.append(preview);
    } else if (reply?.simulated) {
      notice.textContent = 'This reply belongs to a preview. You can save a draft here.';
    } else if (channel === 'LinkedIn' || channel === 'X') {
      notice.textContent = channel + ' messaging access is pending. Your draft is saved here.';
    } else {
      notice.textContent = 'Sending is unavailable for this channel. You can save a draft here.';
    }
    section.append(actions);
    if (notice.textContent) section.append(notice);
    syncActions();
    return section;
  }

  function recordForm(thread, bench, select, classify) {
    const form = el('form', '', 'workbench-record workbench-composer');
    const title = 'Record outside message';
    form.setAttribute('aria-label', title);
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
    const actions = el('div', '', 'people-actions workbench-message-actions');
    function close() {
      bench.view.record = null;
      select(thread.key);
    }
    actions.append(button('Cancel', close), add);
    form.append(el('strong', title, 'workbench-draft-context'), direction, channel, note, actions);
    form.onsubmit = event => {
      event.preventDefault();
      const text = note.value.trim();
      if (!text) return;
      const received = direction.value === 'received';
      bench.log(thread, { id: crypto.randomUUID(), text, direction: direction.value, at: Date.now(),
        channel: channel.value || thread.platform, replyToId: null, kind: received ? classify(text).kind : undefined });
      bench.view.editor = false;
      close();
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
    const boundary = contactBoundary(thread);
    const channels = new Set(records.map(record => platformName(record.channel) || 'Other'));
    let active = historyChannel(view, thread.key);
    if (channels.size < 2 || !channels.has(active)) active = '';
    const timeline = el('ol', '', 'workbench-timeline');
    if (channels.size > 1) {
      const filter = el('select', '', 'workbench-channel-filter');
      filter.setAttribute('aria-label', 'Filter by channel');
      filter.append(new Option('All channels', ''));
      for (const channel of channels) filter.append(new Option(channel, channel));
      filter.value = active;
      filter.onchange = () => {
        active = filter.value;
        view.historyContact = thread.key;
        view.historyChannel = active;
        draw();
      };
      header.append(filter);
    }
    function draw() {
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
        const replyState = replyCandidate(thread, record) ? renderReplyState?.(record) : null;
        if (onReply && !replyState && replyCandidate(thread, record) && record.kind !== 'closed' && canReplyTo(thread, record, boundary)) {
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
    body.append(timeline);
    draw();
  }

  function mountOutreachSummary(root, bench, thread, select, options) {
    const panel = el('section', '', 'people-body workbench-rail-summary');
    panel.setAttribute('aria-label', 'Outreach summary');
    const editing = Boolean(options.isEditingInTwin);
    const identity = el('div', '', 'workbench-rail-identity');
    const person = el('div', '', 'workbench-rail-person');
    person.append(el('h3', thread.name));
    const caption = [thread.role, thread.organization, thread.sample ? 'Sample contact' : ''].filter(Boolean).join(' · ');
    if (caption) person.append(el('p', caption));
    const state = editing ? 'Draft open in My Twin' : thread.archived ? 'Archived' : status(thread);
    person.append(el('span', state, 'workbench-rail-status'));
    identity.append(contactAvatar(thread), person);
    panel.append(identity);

    const incoming = thread.records.filter(record => record.direction === 'received'
      && Boolean(record.simulated) === Boolean(thread.sample)).sort((a, b) => recordTime(a) - recordTime(b)).at(-1);
    if (!editing && incoming) {
      const evidence = el('section', '', 'workbench-rail-evidence');
      const heading = el('div', '', 'workbench-rail-evidence-heading');
      heading.append(el('h4', thread.sample ? 'Latest sample reply' : 'Latest reply'));
      const detail = [platformName(incoming.channel) || incoming.channel,
        Number.isFinite(incoming.at) && incoming.at > 0 ? dateLabel(incoming.at) : ''].filter(Boolean).join(' · ');
      if (detail) heading.append(el('small', detail));
      evidence.append(heading, el('blockquote', incoming.text, 'workbench-rail-preview'));
      panel.append(evidence);
    }

    if (!editing && !thread.archived && !declined(thread) && options.onEditInTwin) {
      const replying = incoming && !incoming.handled && incoming.kind !== 'closed' && canReplyTo(thread, incoming);
      const replyToId = replying ? incoming.id : null;
      const draft = draftForReply(thread, replyToId);
      const preview = incoming && replying && incoming.kind === 'owner' && draft?.automatic ? ''
        : draft?.text || (!thread.records.length ? newDraft(thread, null).text : '');
      if (preview) {
        const proposal = el('section', '', 'workbench-rail-evidence');
        proposal.append(el('h4', 'Draft'), el('p', preview, 'workbench-rail-preview'));
        panel.append(proposal);
      }

      const actions = el('div', '', 'workbench-rail-actions');
      const label = replying ? (incoming.kind === 'owner' ? 'Reply yourself' : 'Review reply') : 'Review message';
      actions.append(button(label, () => {
        const context = getOutreachDraft(bench, thread.key, replyToId);
        if (context) options.onEditInTwin(context);
        else options.onFeedback?.('This draft is no longer available.');
      }, true));
      if (draft?.automatic && !draft.deferred && !incoming?.reviewDeferred && incoming?.kind !== 'owner') {
        const defer = button('Not now', () => {
          if (!deferOutreachDraft(bench, thread.key, replyToId)) return;
          select(thread.key);
          options.onFeedback?.('Reply deferred');
        });
        defer.classList.add('workbench-rail-link');
        actions.append(defer);
      }
      panel.append(actions);
    }

    const links = el('div', '', 'workbench-rail-links');
    if (options.onOpenHistory) {
      const history = button('View history', () => options.onOpenHistory(thread.key));
      history.classList.add('workbench-rail-link');
      links.append(history);
    }
    const profile = !thread.sample && publicHttpsUrl(channelDetails(thread, thread.platform)?.url || thread.profile);
    if (profile) {
      const link = el('a', 'View profile', 'workbench-rail-link');
      link.href = profile;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      links.append(link);
    }
    if (links.childElementCount) panel.append(links);
    root.replaceChildren(panel);
  }

  function mount(root, bench, key, select, classify, backToResults, options = {}) {
    const body = el('div', '', 'people-body outreach-workbench');
    const thread = bench.get(key);
    if (!thread) { mountDirectory(root, body, bench, select, options); return; }
    if (options.presentation === 'summary') {
      mountOutreachSummary(root, bench, thread, select, options);
      return;
    }
    body.classList.add('workbench-room');

    const navigation = el('div', '', 'workbench-navigation');
    const channel = bench.view.channel;
    const backLabel = channel ? 'Back to ' + ({ all: 'Contacts', twins: 'Twins', progress: 'Progress' }[channel] || channel) : 'All conversations';
    navigation.append(backToResults ? button('Back to results', backToResults) : button(backLabel, () => setOpen(bench.view, select, null)));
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
    const avatar = contactAvatar(thread);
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
      const tools = el('div', '', 'workbench-profile-actions');
      if (!thread.sample) tools.append(button('Record outside message', () => {
        bench.view.profile = null;
        bench.view.record = key;
        bench.view.focusComposer = key;
        select(thread.key);
      }));
      tools.append(archive);
      info.append(tools);
    }
    body.append(profile);

    const room = el('section', '', 'workbench-thread');
    room.setAttribute('aria-label', 'Message thread');
    room.dataset.contactKey = thread.key;
    room.tabIndex = 0;
    const reply = pending(thread);
    const isClosed = declined(thread);
    const recording = !thread.archived && bench.view.record === key;
    const composer = !thread.archived && !isClosed && !recording ? composerFor(thread, bench, reply) : null;
    const activeReply = composer?.draft?.replyToId;
    const plan = meetingForm(thread, bench, select);
    function writeReply(record) {
      const selectedChannel = historyChannel(bench.view, thread.key);
      if (selectedChannel && selectedChannel !== platformName(record.channel)) bench.view.historyChannel = '';
      if (record.reviewDeferred) bench.reviewReply(thread, record, { resume: true });
      if (prepareDraft(bench, key, record)) select(key);
    }
    function renderReplyState(record) {
      const entry = el('li', '', 'workbench-reply-note');
      if (record.optOut) {
        entry.dataset.replyState = 'closed';
        entry.append(el('span', 'Contact opted out'));
        return entry;
      }
      if (record.handled) return null;
      if (record.kind === 'closed') {
        if (reply?.id !== record.id) return null;
        entry.dataset.replyState = 'closed';
        entry.append(el('span', 'Contact declined'), button('Reopen conversation', () => {
          record.handled = true;
          record.reopened = true;
          bench.save();
          select(thread.key);
        }));
        return entry;
      }
      if (isClosed || !canReplyTo(thread, record)) return null;
      if (record.kind === 'owner') {
        entry.dataset.replyState = 'owner';
        entry.append(el('span', 'Needs your reply'));
        if (activeReply !== record.id && composer?.handoff?.id !== record.id) {
          entry.append(button('Reply myself', () => writeReply(record)));
        }
        return entry;
      }
      const draft = bench.reviewReply(thread, record);
      if (draft?.deferred || record.reviewDeferred) {
        entry.dataset.replyState = 'deferred';
        entry.append(el('span', 'Reply deferred'), button('Review reply', () => writeReply(record)));
        return entry;
      }
      if (!draft) return null;
      entry.dataset.replyState = 'review';
      entry.append(el('span', activeReply === record.id ? 'Draft below' : 'Draft ready'));
      if (activeReply !== record.id) entry.append(button('Review reply', () => writeReply(record)));
      if (reply?.id === record.id && record.kind === 'meeting' && !thread.meeting) {
        entry.append(button('Confirm time', () => {
          plan.hidden = false;
          plan.open = true;
          plan.querySelector('input')?.focus();
        }));
      }
      return entry;
    }
    conversationHistory(room, thread, bench.view, thread.archived || isClosed ? null : writeReply,
      thread.archived ? null : renderReplyState);
    body.append(room);
    if (thread.meeting) {
      const meeting = el('div', '', 'workbench-meeting');
      meeting.append(el('strong', thread.meeting.simulated ? 'Demo meeting' : upcoming(thread) ? 'Meeting confirmed' : 'Past meeting'), el('p', dateLabel(thread.meeting.at)),
        el('small', thread.sample ? 'Sample meeting' : 'Twin reminds you here 15 minutes before while this tab is open.'));
      room.append(meeting);
    }
    if (!thread.archived && !isClosed && (reply?.kind === 'meeting' || thread.meeting)) {
      plan.hidden = !thread.meeting;
      room.append(plan);
    }
    if (composer || recording) {
      const dock = el('div', '', 'workbench-composer-dock');
      if (recording) {
        dock.append(recordForm(thread, bench, select, classify));
      } else if (composer.handoff) {
        const record = composer.handoff;
        const notice = el('div', '', 'workbench-handoff-notice');
        notice.append(el('span', 'Twin paused here for your decision.'), button('Reply myself', () => writeReply(record), true));
        dock.append(notice);
      } else {
        dock.append(draftEditor(thread, bench, select, composer));
      }
      if (!recording && !reply) {
        const demo = demoReplies(thread, bench, select);
        if (demo) dock.append(demo);
      }
      body.append(dock);
    }
    root.replaceChildren(body);
    if (bench.view.focusComposer === key) {
      bench.view.focusComposer = null;
      queueMicrotask(() => body.querySelector('.workbench-composer textarea')?.focus());
    }
  }

  window.peopleWorkbench = Object.freeze({
    create, mount, mountConversationList, prepareDraft, purposeFor, purposeLabel, contactAvatar, contactChannelCounts, directoryEntries,
    getOutreachDraft, saveOutreachDraft, setOutreachChannel, openOutreachEmail, recordOutreachSend, deferOutreachDraft
  });
})();
