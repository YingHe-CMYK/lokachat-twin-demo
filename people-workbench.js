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
  const messageClock = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
  const messageDay = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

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
  const outreachPlatforms = ['LinkedIn', 'Email', 'WhatsApp', 'X', 'Instagram'];
  const channelIcons = { LinkedIn: 'linkedin', WhatsApp: 'whatsapp', Instagram: 'instagram', Email: 'email' };
  const nextSteps = {
    meeting: ['Confirm the meeting', 'Check the exact date, time and time zone before setting a reminder.', 'Confirm time'],
    materials: ['Reply awaiting confirmation', 'Twin drafted a reply to the request for materials.'],
    referral: ['Reply awaiting confirmation', 'Twin drafted a reply to the introduction.'],
    owner: ['Needs your reply', 'This involves terms, a commitment or confidential information. Take a look yourself.'],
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
  const replyCandidate = (thread, record) => record.direction === 'received' && (!record.simulated || thread.sample);
  const recordTime = record => Number(record.at) || 0;
  const byDate = records => records.slice().sort((a, b) => recordTime(a) - recordTime(b));
  const latest = thread => byDate(thread.records).findLast(record => !record.simulated || thread.sample);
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
  function pending(thread, accepts = () => true) {
    const boundary = contactBoundary(thread);
    return byDate(thread.records).findLast(record => replyCandidate(thread, record) && record.kind !== 'closed' && !record.handled && !record.reviewDeferred
      && canReplyTo(thread, record, boundary) && accepts(record));
  }
  function pendingMeeting(thread) {
    const confirmed = thread.meeting?.replyToId && thread.records.find(record => record.id === thread.meeting.replyToId);
    return pending(thread, record => record.kind === 'meeting' && (!confirmed || recordTime(record) > recordTime(confirmed)
      || (recordTime(record) === recordTime(confirmed) && thread.records.indexOf(record) > thread.records.indexOf(confirmed))));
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
    if (thread.records.some(record => replyCandidate(thread, record) && record.reviewDeferred && !record.handled && canReplyTo(thread, record))) return 'Reply deferred';
    if ([thread.draft, ...(thread.draftStash || [])].some(draft => draft?.text?.trim())) return 'Draft saved';
    if (last?.direction === 'sent') return last.simulated ? 'Waiting for demo reply' : 'Waiting for reply';
    if (last?.direction === 'received') return 'Replied';
    return 'Ready for outreach';
  }

  const matchFields = ['name', 'role', 'organization', 'profile', 'platform', 'goal', 'purpose', 'avatarUrl',
    'sample', 'knownContact', 'sourceLabel', 'evidence', 'source', 'links', 'draftSeed', 'introVia', 'match', 'email', 'whatsapp', 'instagram'];

  function recommendationData(person) {
    const row = { key: person.key };
    for (const field of matchFields) {
      if (field in person) row[field] = person[field];
    }
    if (Array.isArray(person.channels)) row.channels = mergeChannels([], person.channels);
    if (Array.isArray(person.teamChannels) && !person.sample) row.teamChannels = verifiedTeamChannels(person.teamChannels);
    return row;
  }

  const searchKey = value => typeof value === 'string' ? value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase() : '';

  function criteriaSnapshot(rows) {
    const unique = new Map();
    const ids = new Set();
    for (const item of Array.isArray(rows) ? rows : []) {
      const key = searchKey(item?.text);
      if (!key) continue;
      if (unique.has(key)) {
        if (item.required !== false) unique.get(key).required = true;
        continue;
      }
      const requested = typeof item.id === 'string' ? item.id.trim() : '';
      let id = requested || `criterion-${unique.size + 1}`;
      while (ids.has(id)) id += '-restored';
      ids.add(id);
      unique.set(key, { id, text: item.text.trim(), required: item.required !== false });
    }
    return [...unique.values()];
  }

  function currentRecommendations(people, goal, confirmedCriteria, example = false) {
    const candidates = Array.isArray(people) ? people : [];
    const request = searchKey(goal);
    const legacy = candidates.find(person => !person?.sample && searchKey(person?.goal) === request
      && Array.isArray(person.match?.checks) && person.match.checks.length);
    const criteria = criteriaSnapshot(confirmedCriteria ?? legacy?.match.checks);
    const entries = new Map();
    if (!request || !criteria.length) return { entries: [], criteria };
    const requiredCriteria = criteria.map(row => [searchKey(row.text), row.required]);
    const signature = JSON.stringify(requiredCriteria);
    for (const person of candidates) {
      if (!person?.key || !person.name || Boolean(person.sample) !== example
          || searchKey(person.goal) !== request || entries.has(person.key)) continue;
      if (!Array.isArray(person.match?.checks)) continue;
      if (JSON.stringify(criteriaSnapshot(person.match.checks).map(row => [searchKey(row.text), row.required])) !==
          signature) continue;
      const checks = criteria.map(row => {
        const entry = person.match.checks.find(check => searchKey(check?.text) === searchKey(row.text)
          && (check.required !== false) === row.required);
        const evidence = entry?.state === 'supported' && typeof entry.evidence === 'string' ? entry.evidence.trim() : '';
        return evidence ? { ...row, state: 'supported', evidence } : { ...row, state: 'unverified' };
      });
      const supported = checks.filter(check => check.state === 'supported');
      if (!supported.length || checks.some(check => check.required && check.state !== 'supported')) continue;
      entries.set(person.key, { ...recommendationData(person), match: {
        supported: supported.length, total: checks.length, checks,
        label: `${supported.length}/${checks.length} criteria`, reason: supported[0].evidence
      } });
    }
    return { entries: [...entries.values()], criteria };
  }

  function create(owner, notify, { example = false, onReply, onSampleSent } = {}) {
    const storageKey = 'loka-outreach-workbench:' + owner;
    let threads = [], updates = [], recommendations = [], searchGoal = '', searchCriteria = [];
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      threads = Array.isArray(saved) ? saved : Array.isArray(saved?.threads) ? saved.threads : [];
      updates = Array.isArray(saved?.updates) ? saved.updates : [];
      const people = Array.isArray(saved?.recommendations) ? saved.recommendations : [];
      searchGoal = typeof saved?.searchGoal === 'string' ? saved.searchGoal : people[0]?.goal || '';
      const { entries, criteria } = currentRecommendations(people, searchGoal, saved?.searchCriteria);
      recommendations = entries;
      searchCriteria = criteria;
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
      try { sessionStorage.setItem(storageKey, JSON.stringify({ threads, updates, recommendations, searchGoal, searchCriteria })); } catch {}
    }
    if (migrated) save();
    const get = key => threads.find(thread => thread.key === key);
    const list = () => threads.slice().sort((a, b) => (latest(b)?.at || 0) - (latest(a)?.at || 0));
    function setRecommendations(people, goal = searchGoal, confirmedCriteria) {
      const request = typeof goal === 'string' ? goal.trim() : '';
      const { entries, criteria } = currentRecommendations(people, request, confirmedCriteria, example);
      if (request === searchGoal && JSON.stringify([entries, criteria]) === JSON.stringify([recommendations, searchCriteria])) return false;
      recommendations = entries;
      searchGoal = request;
      searchCriteria = criteria;
      save();
      return true;
    }
    function listDirectory() {
      const matched = new Map(recommendations.map(person => [person.key, person]));
      const directory = list().map(thread => {
        const recommendation = matched.get(thread.key);
        matched.delete(thread.key);
        return { ...recommendation, ...thread, goal: recommendation?.goal || thread.goal, match: recommendation?.match || null,
          channels: mergeChannels(thread.channels, recommendation?.channels),
          teamChannels: verifiedTeamChannels(recommendation?.teamChannels, thread.teamChannels),
          recommended: Boolean(recommendation), saved: true };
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
    function addKnownContact({ name, organization, role, channel, address } = {}) {
      const personName = typeof name === 'string' ? name.trim() : '';
      const platform = platformName(typeof channel === 'string' ? channel.trim() : '');
      const value = typeof address === 'string' ? address.trim() : '';
      if (!personName || personName.length > 120) return { ok: false, field: 'name', error: 'Enter the contact’s name.' };
      if (!platform) return { ok: false, field: 'channel', error: 'Choose a contact channel.' };
      const route = value.length <= 500 && (platformLink(platform, value) || platformAddress(platform, value));
      if (!route || (platform === 'Email' && !/^[^\s@<>()\[\],;:"\\/?#]+@(?:[a-z\d-]+\.)+[a-z\d-]+$/i.test(route.label))) {
        return { ok: false, field: 'address', error: 'Enter a valid ' + platform + ' contact address.' };
      }
      const identity = channelIdentity(platform, route);
      const matching = listDirectory().find(thread => !thread.sample && channelIdentity(platform, channelDetails(thread, platform)) === identity);
      if (matching) return { ok: true, key: openDirectoryContact(matching.key).key, existing: true };
      const person = ensure({ key: 'private:' + crypto.randomUUID(), name: personName, knownContact: true,
        role: typeof role === 'string' ? role.trim().slice(0, 120) : '',
        organization: typeof organization === 'string' ? organization.trim().slice(0, 120) : '', platform,
        profile: platform === 'Email' ? '' : route.url, channels: [{ name: platform, url: route.url }], sourceLabel: 'Your contacts' });
      return { ok: true, key: person.key, existing: false };
    }
    function knownContactsForSearch() {
      return list().filter(thread => !thread.archived && (example && thread.sample
        || thread.knownContact && !thread.sample && !documentedConversation(thread).length))
        .map(thread => {
          const channels = contactPlatforms.map(name => ({ name, url: channelDetails(thread, name)?.url }))
            .filter(channel => channel.url);
          const profile = channels.find(channel => channel.name === 'LinkedIn')?.url || channels.find(channel => channel.name !== 'Email')?.url || '';
          return { key: thread.key, name: thread.name, role: thread.role || '', organization: thread.organization || '',
            platform: thread.platform, profile, channels, email: channelDetails(thread, 'Email')?.label || '', sourceLabel: 'Your contacts',
            knownContact: true, ...(example && thread.sample ? { sample: true, evidence: thread.evidence } : {}) };
        }).filter(person => person.sample || person.channels.length);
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
      if (Array.isArray(person.teamChannels) && !thread.sample) {
        thread.teamChannels = verifiedTeamChannels(person.teamChannels, thread.teamChannels);
      }
      for (const field of ['evidence', 'source', 'links', 'draftSeed', 'introVia', 'match']) {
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
      if (thread.archived || (!example && (thread.sample || simulated)) || updates.some(update => update.id === id)) return;
      const item = { id, key: thread.key, title, kind: title, text, at: Date.now(), read: false,
        ...(example ? { simulated: true } : {}) };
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
      if (record.direction === 'sent' && record.replyToId != null) {
        for (const entry of thread.records) {
          if (entry.direction === 'received' && Boolean(entry.simulated) === Boolean(record.simulated)
              && recordTime(entry) <= recordTime(record) && entry.id === record.replyToId) entry.handled = true;
        }
      }
      const entry = acknowledged(replyKind ? { ...record, kind: replyKind } : record);
      if (entry.direction === 'received') {
        entry.optOut = Boolean(assessed?.optOut);
        entry.optIn = Boolean(assessed?.optIn);
      }
      thread.records.push(entry);
      const suggested = entry.direction === 'received' && reviewReply(thread, entry);
      save();
      if (entry.direction === 'received' && !entry.simulated && window.ScoutLearning) {
        document.dispatchEvent(new CustomEvent('scout-incoming', {
          detail: { learningKey: window.ScoutLearning.key({ name: thread.name, org: thread.organization }), source: 'LokaChat' }
        }));
      }
      if (suggested) onReply?.(thread.key, entry.id);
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
      const record = pendingMeeting(thread);
      thread.meeting = { id: crypto.randomUUID(), at, reminded: at - Date.now() <= reminderLead,
        simulated: Boolean(record?.simulated || thread.sample), replyToId: record?.id || thread.meeting?.replyToId || null };
      if (record) record.handled = true;
      save();
      notifyMeeting(thread, 'confirmed');
      checkReminders();
    }
    function markRead(id) {
      for (const update of updates) if (!id || update.id === id) update.read = true;
      for (const thread of threads) {
        for (const record of thread.records) {
          if (record.direction === 'received' && (!id || record.id === id)) record.read = true;
        }
      }
      save();
    }
    function setArchived(thread, archived) {
      thread.archived = archived;
      save();
      checkReminders();
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminders(); });
    window.addEventListener?.('focus', checkReminders);
    return { example, get, ensure, log, reviewReply, onSampleSent, schedule, checkReminders, save, setPurpose, removePurpose, view, markRead,
      list, setRecommendations, listDirectory, openDirectoryContact, addKnownContact, knownContactsForSearch, setArchived,
      searchGoal: () => searchGoal, searchCriteria: () => searchCriteria.map(row => ({ ...row })),
      recommendations: () => recommendations.slice(),
      updates: () => updates,
      unread: () => updates.filter(update => {
        const thread = get(update.key);
        return thread && !thread.archived && (example || !thread.sample && !update.simulated) && !update.read;
      }).length
    };
  }

  function suggestedDate(thread) {
    const value = pendingMeeting(thread)?.text;
    const explicit = typeof value === 'string' && value.match(/\b(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?:\s*(Z|UTC|GMT|[+-]\d{2}:\d{2}))?/);
    const offset = explicit && (/^(?:UTC|GMT)$/.test(explicit[3]) ? 'Z' : explicit[3] || '');
    const date = explicit ? new Date(explicit[1] + 'T' + explicit[2] + offset) : new Date(thread.meeting?.at);
    if (!Number.isFinite(date.valueOf())) return '';
    return new Date(date.valueOf() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  function setOpen(view, select, key) {
    view.editor = false;
    view.record = null;
    select(key);
  }

  function contactInitials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(part => [...part][0]).join('');
  }

  function contactPortrait(thread) {
    const example = thread.sample && window.TwinWorkspaceExample?.portraitFor(thread.key);
    if (example) return example;
    const founder = window.TwinPeopleCollections?.flatMap(list => list.entries)
      .find(entry => entry.avatarSource && thread.key === 'curated-founder:' + entry.avatarSource && thread.name === entry.name);
    if (founder) return { url: publicHttpsUrl(founder.avatar) };
    const profile = channelDetails(thread, 'LinkedIn')?.url || thread.profile;
    const url = publicHttpsUrl(window.peopleOutreach?.verifiedPortraitFor?.(profile));
    if (url) return { url, crop: window.peopleOutreach.verifiedPortraitCropFor(profile) };
    const rank = thread.key?.match(/^seed-investor:(\d+):/)?.[1];
    if (!rank) return null;
    const firm = window.TwinPeopleCollections?.find(collection => collection.id === 'seed-investors')
      ?.entries.find(entry => String(entry.rank) === rank);
    const person = window.TwinInvestorContacts?.[rank]?.person;
    if (firm?.name !== thread.organization || person?.name !== thread.name || !person?.avatarSource) return null;
    const portrait = publicHttpsUrl(person.avatar);
    return portrait ? { url: portrait, crop: person.avatarCrop } : null;
  }

  const messageChannel = record => platformName(record.channel) || record.channel || 'Other';
  const dated = record => recordTime(record) > 0 && Number.isFinite(new Date(recordTime(record)).valueOf());
  function shortPreview(text, limit = 105) {
    const preview = typeof text === 'string' ? text.trim().replace(/\s+/g, ' ') : '';
    return preview.length > limit ? preview.slice(0, limit - 1) + '…' : preview;
  }

  function messageTimestamp(record, className) {
    if (!dated(record)) return null;
    const at = recordTime(record);
    const time = el('time', messageClock.format(at), className);
    time.dateTime = new Date(at).toISOString();
    time.title = dateLabel(at);
    return time;
  }

  function contactAvatar(thread) {
    const avatar = el('span', contactInitials(thread.name), 'people-result-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    const photo = contactPortrait(thread);
    if (!photo) return avatar;
    const image = el('img', '', 'workbench-avatar-portrait');
    image.alt = '';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    if (photo.crop) image.style.objectViewBox = photo.crop;
    image.addEventListener('load', () => { image.dataset.loaded = 'true'; }, { once: true });
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = photo.url;
    avatar.append(image);
    return avatar;
  }

  function mountDirectory(root, body, bench, select, options) {
    const view = bench.view;
    const refresh = () => select(null);
    function showList() {
      root.replaceChildren(body);
      const key = view.focusListContact;
      if (!key) return;
      view.focusListContact = null;
      queueMicrotask(() => {
        const contact = Array.from(body.querySelectorAll('button[data-contact-key]'))
          .find(button => button.dataset.contactKey === key);
        if (!contact?.isConnected) return;
        const group = contact.closest('details');
        if (group) group.open = true;
        contact.focus({ preventScroll: true });
        contact.scrollIntoView({ block: 'nearest' });
      });
    }
    const mode = view.channel === 'twins' ? 'twins' : 'contacts';
    const channel = contactPlatforms.includes(view.channel) ? view.channel : '';
    const entries = directoryEntries(bench).filter(entry => mode === 'twins' ||
      visibleInContacts(entry) && (!channel || entry.platforms.includes(channel)));
    const tracking = entries.some(entry => !entry.archived && (entry.contacted || entry.progress.stage === 'draft'));
    const tab = view.directoryTab || (tracking ? 'contacted' : 'recommended');
    const openView = channel => { view.channel = channel; view.query = ''; refresh(); };
    body.classList.add('people-directory-view');
    const updates = bench.updates().map(update => {
      const reply = bench.get(update.key)?.records.find(record => record.id === update.id && record.direction === 'received');
      return { ...update, isReply: Boolean(reply), read: update.read || reply?.read };
    });
    const tracked = new Set(updates.map(update => update.id));
    const unreadReplies = entries.flatMap(contact => (bench.get(contact.key)?.records || [])
      .filter(record => record.direction === 'received' && !record.read && !record.handled && !tracked.has(record.id))
      .map(record => ({ id: record.id, key: contact.key, at: recordTime(record), simulated: record.simulated, isReply: true })));
    window.TwinContactDirectory.mount(body, {
      entries, mode, tab, channel, contactedOnly:options.contactedOnly, openLists:options.openLists, query: view.query, publicTwins: options.publicTwins,
      goal: bench.searchGoal(), updates, unreadReplies, example: bench.example,
      onUpdate: update => {
        bench.markRead(update.id);
        if(update.isReply) view.focusRecord={key:update.key,id:update.id};
        if (bench.openDirectoryContact(update.key)) setOpen(view, select, update.key);
        else refresh();
      },
      disclosures: view.directoryDisclosures ||= {},
      onQuery: query => { view.query = query; },
      onTab: value => { view.directoryTab = value; },
      onContactAction: options.onContactAction && (key => {
        if (bench.openDirectoryContact(key)) options.onContactAction(key);
      }),
      onContactSettings: options.onContactSettings,
      contactRuleLabel: options.contactRuleLabel,
      onContact: key => {
        if (bench.openDirectoryContact(key)) setOpen(view, select, key);
      },
      openContacts: options.openContacts || (() => openView('all')),
      openTwins: options.openTwins || (() => openView('twins')),
      openSearch: options.openSearch
    });
    showList();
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

  function verifiedTeamChannels(...sources) {
    const distinct = new Map();
    for (const source of sources) {
      for (const channel of Array.isArray(source) ? source : []) {
        if (typeof channel?.name !== 'string' || !channel.name.trim()) continue;
        const name = platformName(channel.name) || channel.name.trim();
        const email = name === 'Email' ? platformLink(name, channel.url) : null;
        const url = name === 'Email' ? email?.url : publicHttpsUrl(channel.url);
        if (!url || distinct.has(url)) continue;
        const label = typeof channel.label === 'string' && channel.label.trim() ? channel.label.trim() : email?.label || name;
        distinct.set(url, { name, url, label });
      }
    }
    return [...distinct.values()];
  }

  function sharedTwin(thread) {
    return !thread.sample && thread.twinConfirmed === true ? publicHttpsUrl(thread.twinUrl) : '';
  }

  function documentedConversation(thread, example = false) {
    if (thread.sample && !example) return [];
    return thread.records.filter(record => (example || !record.simulated) && typeof record.text === 'string' && record.text.trim()
      && (record.direction === 'received' || (record.direction === 'sent'
        && (!record.to || searchKey(record.to) === searchKey(thread.name))))).sort((a, b) => recordTime(a) - recordTime(b));
  }

  function directoryEntries(bench) {
    return bench.listDirectory().map(thread => {
      const example = bench.example && thread.sample;
      const records = documentedConversation(thread, example);
      const contacted = records.length > 0;
      const recommended = Boolean(thread.recommended && !thread.archived && !contacted && (example || !thread.sample)
        && !declined({ ...thread, records }));
      const demoRecord = !example && !contacted && !recommended && thread.records.filter(record => record.simulated || thread.sample)
        .sort((a, b) => recordTime(a) - recordTime(b)).at(-1);
      const lastRecord = records.at(-1) || demoRecord || null;
      const platform = lastRecord?.channel || thread.platform || '';
      const profile = channelDetails(thread, platform)?.url || '';
      const channels = [];
      for (const name of contactPlatforms) {
        const detail = channelDetails(thread, name);
        if (detail) channels.push({ name, url: detail.url });
      }
      const platforms = contactPlatforms.filter(name => savedOnChannel(thread, name));
      const progress = contactProgress(thread, records, example);
      const savedForLater = Boolean(thread.saved && !thread.archived && !contacted && !recommended && !thread.sample && !demoRecord);
      const portrait = contactPortrait(thread);
      const directoryStatus = contacted ? progress.inConversation ? 'In conversation' : progress.status : thread.sample && !example ? 'Sample contact'
        : thread.draft || thread.draftStash?.length ? 'Draft saved' : savedForLater ? 'Saved' : 'Ready for outreach';
      return {
        key: thread.key, name: thread.name, role: thread.role || '', organization: thread.organization || '',
        email: channelDetails(thread, 'Email')?.label || '', profile, platform, twinUrl: sharedTwin(thread),
        channels, platforms, teamChannels: thread.sample ? [] : verifiedTeamChannels(thread.teamChannels),
        avatarUrl: portrait?.url || '', avatarCrop: portrait?.crop || '',
        goal: thread.goal || '',
        knownContact: Boolean(thread.knownContact), sourceLabel: thread.knownContact ? 'Your contacts' : '',
        archived: Boolean(thread.archived), recommended, savedForLater, progress, match: thread.match || null,
        links: Array.isArray(thread.links) ? thread.links : [],
        contacted, messageCount: records.length, sample: Boolean(thread.sample && !example), demo: Boolean(demoRecord),
        saved: thread.saved, lastRecord, status: directoryStatus
      };
    }).sort((a, b) => Number(b.contacted) - Number(a.contacted)
      || (a.contacted ? (b.lastRecord?.at || 0) - (a.lastRecord?.at || 0)
        : (b.match?.supported || 0) - (a.match?.supported || 0)));
  }

  function visibleInContacts(entry) {
    return entry.archived || entry.contacted || entry.recommended || entry.savedForLater
      || entry.progress.stage === 'draft' || entry.demo;
  }

  function contactProgress(thread, records, example = false) {
    const actual = { ...thread, records,
      meeting: !example && (thread.sample || thread.meeting?.simulated) ? null : thread.meeting };
    const latestRecord = latest(actual) || null;
    const replied = records.some(record => record.direction === 'received');
    const lastDecline = records.findLastIndex(record => record.direction === 'received' && record.kind === 'closed');
    const interested = !declined(actual) && (upcoming(actual) || records.slice(lastDecline + 1).some(record =>
      record.direction === 'received' && ['meeting', 'materials', 'referral'].includes(record.kind)));
    let stage = 'ready';
    if (thread.archived) stage = 'archived';
    else if (thread.sample && !example) stage = 'ready';
    else if (declined(actual)) stage = 'closed';
    else if (upcoming(actual)) stage = 'meeting';
    else if (pending(actual)) stage = 'needs-you';
    else if (actual.draft) stage = 'draft';
    else if (latestRecord?.direction === 'sent') stage = 'waiting';
    else if (replied) stage = 'replied';
    const next = pending(actual);
    const draft = activeOutreachDraft(actual, next?.id ?? null);
    let nextAction;
    if (next?.kind === 'owner') nextAction = 'Reply yourself';
    else if (next?.kind === 'meeting') nextAction = 'Review meeting';
    else if (next) nextAction = 'Review reply';
    else if (stage === 'draft') nextAction = 'Review message';
    else if (stage === 'ready') nextAction = 'Ask Twin';
    return {
      stage, inConversation: stage === 'waiting' || stage === 'replied',
      contacted: Boolean(latestRecord), replied, interested, latestRecord, meeting: actual.meeting || null,
      scheduledAt: stage === 'draft' && thread.outreachSchedule?.status === 'scheduled' ? thread.outreachSchedule.at : null,
      nextAction, draftPreview: draft?.text ? { text: draft.text, channel: draft.channel } : null,
      recordAuthor: (example || ['gmail', 'x'].includes(latestRecord?.provider)) && latestRecord?.direction === 'sent' ? 'Twin' : '',
      status: thread.archived ? 'Archived'
        : thread.outreachSchedule?.status === 'scheduled' && stage === 'draft' ? 'First message scheduled'
          : stage === 'replied' ? 'Replied' : status(actual)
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

  function channelIdentity(name, route) {
    if (!route?.url) return '';
    if (name === 'Email') return route.url.toLowerCase();
    return new URL(route.url).pathname.toLowerCase().replace(/\/$/, '');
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
    const all = directoryEntries(bench).filter(entry => !entry.archived && (entry.contacted || entry.recommended)).length;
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

  function contactRouteLink(url, label, channel) {
    const link = channelLink({ url, label }, 'workbench-contact-route');
    link.dataset.channel = channel;
    const iconName = channelIcons[channel];
    if (iconName) {
      const icon = el('img');
      icon.src = 'source-icons/channel-' + iconName + '.svg';
      icon.alt = '';
      icon.width = 14;
      icon.height = 14;
      link.prepend(icon);
    }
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
      if (previous?.url !== next?.url) {
        for (const draft of [thread.draft, ...(thread.draftStash || [])]) {
          if (!draft || !sameChannel(draft.channel, channel)) continue;
          if (!next && draft.replyToId == null) draft.channel = channelsFor(thread)[0]?.[0] || thread.platform || 'Message';
          draft.approved = false;
          resetHandoff(draft);
        }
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
    const learn = text => window.ScoutLearning?.optimizeDraft(text, thread.organization)?.text || text;
    if (reply) {
      if (reply.kind === 'owner' || reply.kind === 'closed') return '';
      const topics = reply.kind === 'materials' ? [
        [/\btarget audience\b/i, 'the target audience'],
        [/\b(?:acquisition|pilot|campaign) budget\b/i, 'the budget'],
        [/\b(?:pilot|launch|campaign) timeline\b/i, 'the timeline']
      ].filter(([pattern]) => pattern.test(reply.text)).map(([, label]) => label) : [];
      const materials = topics.length
        ? 'I’ll check what I can share about ' + new Intl.ListFormat('en').format(topics) + ', then follow up with an overview.'
        : 'Happy to share an overview. Is there anything you’d like it to cover?';
      const response = {
        meeting: 'Could you confirm the date, time and time zone for our call?',
        materials,
        referral: 'Thanks for offering to introduce us. Would you be comfortable making the introduction by email?'
      }[reply.kind] || (automatic ? 'Thanks for getting back to me.' : '');
      return learn(response && !automatic ? 'Hi ' + first + ', ' + response : response);
    }
    if (!thread.records.length && thread.introVia) return learn('Hi '+thread.introVia+', would you be open to introducing me to '+thread.name+'? I’d like to see if there’s a way we can work together.');
    if (!thread.records.length && thread.draftSeed && purpose === purposeFor(thread.goal)) return learn(thread.draftSeed);
    const text = ({
      investors: 'I’d like to see if what we’re building fits your investment focus. Would you be open to a short conversation?',
      projects: 'I’d like to learn more about your project and see if our work overlaps. Would you be open to a short conversation?',
      partners: 'I think there may be a way for us to work together. Would you be open to comparing what we’re building?',
      users: 'Would you be open to trying an early version of my product and telling me what works for you?',
      other: 'Would you be open to a short conversation about your work?'
    }[purpose]);
    return learn('Hi '+first+', '+text);
  }

  function newDraft(thread, original, automatic = false) {
    const purpose = thread.purposes.at(-1);
    const emailPreferred = thread.platform === 'Email' && (thread.sample || channelDetails(thread, 'Email'));
    return {
      text: draftText(thread, purpose, original, automatic), purpose, replyToId: original?.id ?? null, automatic, channelSelected: false,
      to: !original && !thread.records.length && thread.introVia ? thread.introVia : thread.name,
      channel: original ? platformName(original.channel) || original.channel || 'Message'
        : emailPreferred ? 'Email' : channelsFor(thread)[0]?.[0] || thread.platform || 'Message'
    };
  }

  function previewFirstOutreach(bench, person) {
    const existing = bench.get(person.key);
    if (existing?.archived || existing?.records.length || (existing && declined(existing))) return null;
    const purpose = person.purpose || purposeFor(person.goal);
    const thread = {
      ...existing, ...person, records: [], sample: true,
      purposes: [existing?.ignoredPurposes?.includes(purpose) ? existing.purposes.at(-1) : purpose]
    };
    return draftDelivery(thread, newDraft(thread, null));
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
      resetHandoff(draft);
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

  function editedMeetingReply(thread, draft, original) {
    return original.kind === 'meeting' && original.id === thread.meeting?.replyToId
      && draft.userEdited && draft.text?.trim()
      && !thread.records.some(record => record.direction === 'sent' && record.replyToId === original.id
        && Boolean(record.simulated) === Boolean(original.simulated));
  }

  function activeOutreachDraft(thread, replyToId) {
    if (!thread || thread.archived || declined(thread)) return null;
    const draft = draftForReply(thread, replyToId);
    if (!draft || draft.deferred) return null;
    if (draft.replyToId == null) return draft;
    const original = replyForDraft(thread, draft);
    if (!original || original.reviewDeferred || original.kind === 'closed' || !canReplyTo(thread, original)) return null;
    if (draft.automatic && original.kind === 'owner') return null;
    if (draft.automatic && original.handled && !editedMeetingReply(thread, draft, original)) return null;
    return draft;
  }

  function draftDelivery(thread, draft) {
    const original = replyForDraft(thread, draft);
    const to = draft.to || thread.name;
    const platform = original?.channel || draft.channel || thread.platform || 'Message';
    const channel = platformName(platform) || platform;
    const route = to === thread.name && !thread.sample && !original?.simulated ? channelDetails(thread, channel) : null;
    const delivery = thread.sample ? 'sample' : route && channel === 'Email' ? 'email'
      : route && channel === 'WhatsApp' ? 'whatsapp' : route && channel === 'X' ? 'x' : 'draft';
    const destination = delivery === 'x' ? '@' + new URL(route.url).pathname.replaceAll('/', '')
      : (delivery === 'email' || delivery === 'whatsapp') ? route.label : '';
    const profileUrl = delivery === 'draft' && route?.url.startsWith('https:') ? route.url : '';
    const availableChannels = !original && to === thread.name ? channelsFor(thread).map(([name]) => name) : [];
    const text = draft.text || '';
    let handoffUrl = '';
    if ((delivery === 'email' || delivery === 'whatsapp') && text.trim()) {
      const receivedSubject = typeof original?.subject === 'string' ? original.subject.replace(/\s+/g, ' ').trim() : '';
      const subject = receivedSubject ? (/^re:/i.test(receivedSubject) ? receivedSubject : 'Re: ' + receivedSubject)
        : (original || thread.records.length ? 'Following up' : 'Quick introduction');
      const params = delivery === 'email' ? { subject, body: text.trim() } : { text: text.trim() };
      const query = new URLSearchParams(params).toString().replace(/\+/g, '%20');
      handoffUrl = route.url + '?' + query;
    }
    const emailUrl = delivery === 'email' ? handoffUrl : '';
    const emailOpened = Boolean(emailUrl && emailUrl === (draft.handoffOpened || draft.emailOpened));
    return {
      key: thread.key, replyToId: draft.replyToId ?? null, text, channel, contact: thread.name,
      to, destination, delivery, availableChannels, review: Boolean(draft.automatic && original), requiresOwner: original?.kind === 'owner',
      original: original?.text || '', originalChannel: original ? messageChannel(original) : '', originalAt: original?.at || null,
      originalSender: original ? thread.name : '', handoffUrl,
      handoffOpened: Boolean(handoffUrl && handoffUrl === draft.handoffOpened) || emailOpened, profileUrl, emailOpened, emailUrl,
      providerUncertain: Boolean(draft.providerUncertain), channelSelected: Boolean(draft.channelSelected)
    };
  }

  function resetHandoff(draft) {
    draft.emailOpened = false;
    draft.handoffOpened = false;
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
    if (!original && !thread.sample && draft.channelSelected === false && !draft.userEdited && draft.to === thread.name) {
      const available = ['Email', 'WhatsApp'].find(name => channelDetails(thread, name));
      if (available && draft.channel !== available) {
        draft.channel = available;
        resetHandoff(draft);
        bench.save();
      }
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
      resetHandoff(draft);
    }
    selectDraft(thread, draft);
    bench.save();
    return draftDelivery(thread, draft);
  }

  function refineFirstOutreachDraft(bench, previous, goal, text) {
    const thread = bench.get(previous.key);
    const draft = activeOutreachDraft(thread, null);
    const value = typeof text === 'string' ? text.trim() : '';
    if (!draft || !value || value.length > 1200 || thread.sample || thread.records.length || thread.goal !== goal
        || thread.draft !== draft || draft.userEdited || draft.approved || draft.modelDraft || draft.providerUncertain
        || draft.text !== previous.text || thread.name !== previous.to) return null;
    const current = draftDelivery(thread, draft);
    if (current.channel !== previous.channel || current.destination !== previous.destination) return null;
    draft.text = value;
    draft.modelDraft = true;
    resetHandoff(draft);
    bench.save();
    return draftDelivery(thread, draft);
  }

  function replyDraftForModel(bench, key, id) {
    const thread = bench.get(key);
    const record = thread && pending(thread);
    if (!record || record.id !== id || latest(thread) !== record) return null;
    const supportedSource = bench.example
      ? thread.sample && record.simulated
      : !thread.sample && !record.simulated && ['gmail', 'x'].includes(record.provider);
    if (!supportedSource || !['materials', 'referral', 'meeting', 'other'].includes(record.kind)) return null;
    const draft = activeOutreachDraft(thread, id);
    if (!draft?.automatic || draft === thread.draft || draft.userEdited || draft.approved || draft.modelReply
        || draft.providerUncertain) return null;
    const previous = byDate(thread.records).findLast(entry => entry.direction === 'sent'
      && entry.channel === record.channel && entry.provider === record.provider
      && entry.providerThreadId === record.providerThreadId && Boolean(entry.simulated) === Boolean(record.simulated)
      && recordTime(entry) <= recordTime(record));
    return { draft, fallback: draft.text, kind: record.kind, incoming: record.text, previous: previous?.text || '' };
  }

  function refineReplyDraft(bench, key, id, requested, text) {
    const current = replyDraftForModel(bench, key, id);
    const value = typeof text === 'string' ? text.trim() : '';
    if (!current || !value || value.length > 600 || current.draft !== requested.draft
        || current.kind !== requested.kind || current.incoming !== requested.incoming
        || current.previous !== requested.previous || current.fallback !== requested.fallback) return false;
    current.draft.text = value;
    current.draft.modelReply = true;
    bench.save();
    return true;
  }

  function setOutreachChannel(bench, key, replyToId, channel) {
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    if (!draft || !draftDelivery(thread, draft).availableChannels.includes(channel)) return null;
    if (draft.channel !== channel) {
      draft.channel = channel;
      draft.approved = false;
      resetHandoff(draft);
    }
    draft.channelSelected = true;
    bench.save();
    return draftDelivery(thread, draft);
  }

  function openOutreachHandoff(bench, key, replyToId, requestedDelivery) {
    if (bench.example) return '';
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    if (!draft) return '';
    const { delivery, handoffUrl } = draftDelivery(thread, draft);
    if (!handoffUrl || (requestedDelivery && requestedDelivery !== delivery)) return '';
    draft.handoffOpened = handoffUrl;
    bench.save();
    return handoffUrl;
  }

  const openOutreachEmail = (bench, key, replyToId) => openOutreachHandoff(bench, key, replyToId, 'email');

  function recordOutreachSend(bench, key, replyToId) {
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    if (!draft) return null;
    const context = draftDelivery(thread, draft);
    const simulated = context.delivery === 'sample';
    const text = context.text.trim();
    if (!text || (!simulated && !context.handoffOpened)) return null;
    const record = { id: crypto.randomUUID(), direction: 'sent', text, channel: context.channel, to: context.to,
      replyToId: context.replyToId, simulated, at: Date.now(),
      ...(draft.subject && context.channel === "Email" ? { subject: draft.subject } : {}),
      ...(simulated && bench.onSampleSent ? { demoContinuation: true } : {}) };
    bench.log(thread, record);
    if (!simulated && window.ScoutLearning) {
      document.dispatchEvent(new CustomEvent('scout-delivery', {
        detail: {
          delivered: true, simulated: false, channel: context.channel,
          learningKey: window.ScoutLearning.key({ name: thread.name, org: thread.organization }),
          strategy: window.ScoutLearning.strategy(text)
        }
      }));
    }
    if (thread.draft === draft) thread.draft = null;
    else thread.draftStash = thread.draftStash.filter(saved => saved !== draft);
    bench.view.editor = false;
    bench.save();
    if (simulated) bench.onSampleSent?.(thread, record);
    return { ...context, simulated };
  }

  function markOutreachUncertain(bench, approved) {
    const thread = bench.get(approved.key);
    const draft = thread && draftForReply(thread, approved.replyToId);
    if (!draft) return;
    draft.providerUncertain = true;
    bench.save();
  }

  function recordProviderOutreach(bench, approved, receipt, provider, channel, subject) {
    const thread = bench.get(approved.key);
    if (!thread || thread.sample || !receipt?.id || !receipt?.threadId || !receipt?.from) {
      throw new Error('The channel returned a receipt that could not be attached to this contact.');
    }
    bench.log(thread, {
      id: provider + ':' + receipt.from.toLowerCase() + ':' + receipt.id, provider, providerThreadId: receipt.threadId,
      direction: 'sent', text: approved.text, subject, channel, to: approved.to,
      destination: approved.destination, from: receipt.from, replyToId: approved.replyToId,
      automaticReferral: Boolean(approved.automaticReferral), at: Date.now()
    });
    if (window.ScoutLearning) {
      document.dispatchEvent(new CustomEvent('scout-delivery', {
        detail: {
          delivered: true, simulated: false, channel,
          learningKey: window.ScoutLearning.key({ name: thread.name, org: thread.organization }),
          strategy: window.ScoutLearning.strategy(approved.text)
        }
      }));
    }
    const draft = draftForReply(thread, approved.replyToId);
    if (draft && (draft.text === approved.text || (approved.automaticReferral && draft.automatic && !draft.userEdited))) {
      if (thread.draft === draft) thread.draft = null;
      else thread.draftStash = thread.draftStash.filter(saved => saved !== draft);
    }
    bench.view.editor = false;
    bench.save();
  }

  function recordGmailOutreach(bench, approved, subject, receipt) {
    if (approved.delivery !== 'email') throw new Error('The email draft no longer matches its sending channel.');
    recordProviderOutreach(bench, approved, receipt, 'gmail', 'Email', subject);
  }

  function recordXOutreach(bench, approved, receipt) {
    if (approved.delivery !== 'x' || receipt?.recipient?.toLowerCase() !== approved.destination.toLowerCase()) {
      throw new Error('The message receipt does not match the selected X account.');
    }
    recordProviderOutreach(bench, approved, receipt, 'x', 'X');
  }

  function peekOutreach(bench, key, replyToId) {
    const thread = bench.get(key);
    const draft = activeOutreachDraft(thread, replyToId);
    return draft ? draftDelivery(thread, draft) : null;
  }

  function hasConflictingOutreach(bench, key, destination, channel = 'Email') {
    const address = destination?.toLowerCase();
    return Boolean(address && bench.list().some(thread => {
      if (thread.key === key || thread.sample) return false;
      const route = channelDetails(thread, channel);
      return channel === 'X' ? '@' + channelIdentity(channel, route).replace(/^\//, '') === address
        : route?.label.toLowerCase() === address;
    }));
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
    if (thread.ownerTakeover) {
      const original = recent && canReplyTo(thread, recent) && !recent.reviewDeferred ? recent : null;
      const saved = draftForReply(thread, original?.id ?? null);
      const draft = saved?.userEdited ? saved : { ...newDraft(thread, original), text: '' };
      return { draft, mode: original ? 'handoff' : 'compose' };
    }
    const savedReply = [thread.draft, ...(thread.draftStash || [])].find(draft => draft?.replyToId != null
      && draft.userEdited && draft.text?.trim() && activeOutreachDraft(thread, draft.replyToId));
    const selected = bench.view.editor && thread.draft || savedReply;
    if (selected) {
      const original = replyForDraft(thread, selected);
      if (selected.replyToId == null) return { draft: selected };
      if (original && canReplyTo(thread, original)) {
        if (original.kind === 'owner' && !selected.automatic) return { draft: selected, mode: 'handoff' };
        if (selected.automatic && original.handled && activeOutreachDraft(thread, selected.replyToId) === selected
            && editedMeetingReply(thread, selected, original)) return { draft: selected };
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

  function sampleVoiceNote(thread, bench, select, replyToId, canSend) {
    const controls = el('div', '', 'contact-voice-note');
    const status = el('small');
    status.setAttribute('role', 'status');
    const audio = el('audio');
    audio.controls = true;
    audio.hidden = true;
    let recorder;
    let voiceNote;
    const send = button('Send sample voice note', () => {
      if (!voiceNote || !controls.isConnected || !thread.ownerTakeover || canSend?.(thread.key) === false) return;
      const original = replyToId && replyForDraft(thread, { replyToId });
      if (declined(thread) || thread.archived || original && !canReplyTo(thread, original)) return;
      bench.log(thread, { id: crypto.randomUUID(), direction: 'sent', simulated: true, text: 'Sample voice message',
        voiceNote, channel: 'Voice note', to: thread.name, at: Date.now(), replyToId: original?.id ?? null });
      select(thread.key);
    });
    send.hidden = true;
    const record = button('Record voice note', async () => {
      if (recorder?.state === 'recording') { recorder.stop(); return; }
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        status.textContent = 'Voice recording is unavailable in this browser.';
        return;
      }
      record.disabled = true;
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!controls.isConnected) { stream.getTracks().forEach(track => track.stop()); return; }
        recorder = new MediaRecorder(stream);
        const chunks = [];
        const stop = () => { if (recorder.state === 'recording') recorder.stop(); };
        let limit;
        const observer = new MutationObserver(() => { if (!controls.isConnected) stop(); });
        recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        recorder.onstop = () => {
          observer.disconnect();
          clearTimeout(limit);
          stream.getTracks().forEach(track => track.stop());
          record.textContent = 'Record again';
          const blob = new Blob(chunks, { type: recorder.mimeType });
          if (!controls.isConnected) return;
          if (!blob.size || blob.size > 220000) {
            status.textContent = 'Try a shorter recording.';
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            voiceNote = reader.result;
            audio.src = voiceNote;
            audio.hidden = false;
            send.hidden = canSend?.(thread.key) === false;
            status.textContent = 'Preview your voice note before sending.';
          };
          reader.readAsDataURL(blob);
        };
        voiceNote = null;
        audio.hidden = send.hidden = true;
        recorder.start();
        observer.observe(document.getElementById('productPage'), { childList: true, subtree: true });
        limit = setTimeout(stop, 10000);
        record.textContent = 'Stop recording';
        status.textContent = 'Recording up to 10 seconds…';
      } catch {
        stream?.getTracks().forEach(track => track.stop());
        status.textContent = 'Microphone unavailable. Check your browser permissions.';
      } finally {
        record.disabled = false;
      }
    });
    controls.append(record, status, audio, send);
    return controls;
  }

  function draftEditor(thread, bench, select, { draft, mode }, viewOriginal, canSend, onSampleSend, options = {}) {
    const section = el('section', '', 'workbench-draft workbench-composer');
    const review = mode === 'review';
    const handoff = mode === 'handoff';
    const reply = replyForDraft(thread, draft);
    const inlineReply = Boolean(options.inlineConversation && reply);
    const title = review ? 'Reply awaiting confirmation' : handoff ? 'Your reply' : reply ? 'Reply draft' : 'Message';
    if (review && !inlineReply) section.classList.add('workbench-review-composer');
    if (inlineReply) section.classList.add('workbench-inline-reply');
    section.setAttribute('aria-label', title);
    const { to, channel, destination, delivery, profileUrl } = draftDelivery(thread, draft);
    const available = to === thread.name ? channelsFor(thread) : [];
    const email = delivery === 'email';
    const handoffAvailable = email || delivery === 'whatsapp';
    const context = el('div', '', 'workbench-draft-context');
    const destinationLabel = handoffAvailable ? channel + ' · ' + destination : channel;
    context.append(el('strong', inlineReply && review ? 'Twin draft' : title),
      el('span', inlineReply || handoff ? destinationLabel : 'To ' + to + ' · ' + destinationLabel));
    section.append(context);
    if (reply && !inlineReply) {
      const source = el('div', '', 'workbench-reply-source');
      const heading = el('div', '', 'workbench-reply-source-heading');
      const who = [messageChannel(reply) + ' message', dated(reply) ? messageTime.format(recordTime(reply)) : ''].filter(Boolean).join(' · ');
      const original = button('View original', () => viewOriginal(reply.id));
      original.classList.add('workbench-reply-source-open');
      heading.append(el('span', who), original);
      source.append(heading, el('p', shortPreview(reply.text, 150), 'workbench-reply-source-text'));
      section.append(source);
    }
    const input = el('textarea');
    input.rows = 3;
    input.maxLength = 4000;
    input.setAttribute('aria-label', reply ? 'Write a reply' : 'Write a message');
    input.placeholder = reply ? 'Write a reply…' : 'Write a message…';
    input.value = draft.text || '';
    const draftPreview = el('p', input.value, 'workbench-draft-preview');
    const edit = button(input.value ? 'Edit draft' : 'Write a follow-up', () => {
      draftPreview.hidden = true;
      edit.hidden = true;
      input.hidden = false;
      input.focus();
    });
    input.hidden = !inlineReply && !thread.ownerTakeover && !bench.view.editor && bench.view.focusComposer !== thread.key;
    draftPreview.hidden = !input.hidden || !input.value;
    edit.hidden = !input.hidden;
    if (!inlineReply) section.append(draftPreview);
    section.append(input);
    const actions = el('div', '', 'people-actions workbench-message-actions');
    if (!inlineReply) actions.append(edit);
    if (thread.ownerTakeover && options.dictateContact) {
      const mic = button('Dictate', () => options.dictateContact({
        allowDemo: true,
        report: (text, active) => {
          mic.setAttribute('aria-pressed', String(Boolean(active)));
          saveFeedback.textContent = text;
        },
        applyTranscript: spoken => {
          if (!input.isConnected) return 'Conversation changed.';
          input.value = [input.value.trim(), spoken].filter(Boolean).join(' ').slice(0, input.maxLength);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.focus();
          return 'Dictation added. Review it before sending.';
        }
      }));
      mic.setAttribute('aria-pressed', 'false');
      actions.append(mic);
      if (thread.sample) actions.append(sampleVoiceNote(thread, bench, select, draft.replyToId, canSend));
    }
    const save = button(review ? 'Not now' : 'Save draft', () => {
      if (review) {
        if (!deferOutreachDraft(bench, thread.key, draft.replyToId)) return;
        bench.view.focusRecord = { key: thread.key, id: draft.replyToId, action: 'review' };
      }
      bench.view.editor = false;
      bench.save();
      if (review) select(thread.key);
      else saveFeedback.textContent = 'Draft saved in this tab';
    }, !review && !handoffAvailable && !thread.sample);
    const notice = el('small', '', 'people-quiet workbench-draft-notice');
    const saveFeedback = el('span', '', 'workbench-save-feedback');
    saveFeedback.setAttribute('role', 'status');
    const open = handoffAvailable ? el('a', email ? 'Open email draft' : 'Open WhatsApp', 'people-button primary') : null;
    const sent = handoffAvailable ? button(email ? 'Mark email sent' : 'Mark WhatsApp sent', recordOutgoing) : null;
    const maySend = () => canSend?.(thread.key) !== false;
    const preview = delivery === 'sample' && maySend() ? button(reply ? 'Send sample reply' : 'Send sample message', recordOutgoing, true) : null;

    function changeDraft() {
      selectDraft(thread, draft);
      bench.view.editor = true;
      draft.approved = false;
      resetHandoff(draft);
      bench.save();
      saveFeedback.textContent = '';
    }

    function recordOutgoing() {
      if (!maySend()) return;
      if (activeOutreachDraft(thread, draft.replyToId) === draft && recordOutreachSend(bench, thread.key, draft.replyToId)) {
        if (delivery === 'sample') onSampleSend?.(thread, Boolean(reply));
        select(thread.key);
      }
    }

    function syncActions() {
      const empty = !draft.text?.trim();
      if (!review) save.disabled = empty;
      if (preview) preview.disabled = empty;
      if (!open) return;
      const { handoffUrl, handoffOpened } = draftDelivery(thread, draft);
      if (empty) open.removeAttribute('href');
      else open.href = handoffUrl;
      open.setAttribute('aria-disabled', String(empty));
      sent.hidden = empty || !handoffOpened;
    }

    input.oninput = () => {
      draft.text = input.value;
      draft.userEdited = true;
      changeDraft();
      syncActions();
    };
    if (!reply && available.length > 1) {
      const choice = el('select', '', 'workbench-outreach-channel');
      choice.setAttribute('aria-label', 'Outreach channel');
      if (!available.some(([id]) => id === channel)) choice.append(new Option(channel));
      for (const [id] of available) choice.append(new Option(id));
      choice.value = channel;
      choice.onchange = () => {
        draft.channel = choice.value;
        draft.channelSelected = true;
        changeDraft();
        const filter = historyChannel(bench.view, thread.key);
        if (filter && filter !== draft.channel) {
          const hasChannel = thread.records.some(record => messageChannel(record) === draft.channel);
          setHistoryChannel(bench.view, thread.key, hasChannel ? draft.channel : '');
        }
        bench.view.focusDraftChannel = thread.key;
        select(thread.key);
      };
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
        bench.view.focusComposer = thread.key;
        select(thread.key);
      }));
    }
    actions.append(saveFeedback);
    if (!inlineReply) actions.append(save);
    if (open) {
      if (!email) { open.target = '_blank'; open.rel = 'noopener noreferrer'; }
      open.onclick = event => {
        if (activeOutreachDraft(thread, draft.replyToId) !== draft
            || !openOutreachHandoff(bench, thread.key, draft.replyToId, delivery)) { event.preventDefault(); return; }
        syncActions();
      };
      actions.append(open, sent);
      notice.textContent = email ? 'Send from your email app, then mark it sent here.' : 'Send in WhatsApp, then mark it sent here.';
    } else if (preview) {
      actions.append(preview);
    } else if (reply?.simulated) {
      notice.textContent = 'This reply belongs to a preview. You can save a draft here.';
    } else if (profileUrl) {
      actions.append(channelLink({ url: profileUrl, label: 'Open ' + channel + ' profile' }, 'people-button'));
      notice.textContent = 'Keep your draft here. Record the message after sending it in ' + channel + '.';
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
    note.oninput = () => note.setCustomValidity('');
    const add = el('button', 'Record message', 'people-button primary');
    add.type = 'submit';
    const fields = el('div', '', 'workbench-record-fields');
    fields.append(direction, channel);
    const actions = el('div', '', 'people-actions workbench-message-actions');
    function close() {
      bench.view.record = null;
      select(thread.key);
    }
    actions.append(button('Cancel', () => {
      bench.view.focusProfile = thread.key;
      close();
    }), add);
    form.append(el('strong', title, 'workbench-draft-context'), fields, note, actions);
    form.onsubmit = event => {
      event.preventDefault();
      const text = note.value.trim();
      if (!text) {
        note.setCustomValidity('Enter a message to record.');
        note.reportValidity();
        return;
      }
      const received = direction.value === 'received';
      const id = crypto.randomUUID();
      const selected = channel.value || thread.platform;
      bench.log(thread, { id, text, direction: direction.value, at: Date.now(),
        channel: selected, replyToId: null, kind: received ? classify(text).kind : undefined });
      if (historyChannel(bench.view, thread.key) && historyChannel(bench.view, thread.key) !== selected) {
        setHistoryChannel(bench.view, thread.key, '');
      }
      bench.view.focusRecord = { key: thread.key, id };
      bench.view.editor = false;
      close();
    };
    return form;
  }

  function meetingForm(thread, bench, select) {
    const plan = el('details', '', 'workbench-plan');
    plan.open = !thread.meeting && Boolean(pendingMeeting(thread));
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
    return view.historyFilters?.get(key) || '';
  }

  function setHistoryChannel(view, key, channel) {
    (view.historyFilters ||= new Map()).set(key, channel);
  }

  function conversationHistory(body, thread, active, onFilter, onReply, renderReplyState, onLatest) {
    const header = el('div', '', 'workbench-history-header');
    header.append(el('h4', 'Activity log', 'workbench-section-title'));
    if (thread.sample) header.append(el('span', 'Sample conversation', 'workbench-state'));
    body.append(header);
    if (!thread.records.length) {
      body.append(el('p', 'No messages yet', 'workbench-thread-empty'));
      return;
    }
    const records = byDate(thread.records);
    const boundary = contactBoundary(thread);
    const channels = new Set(records.map(messageChannel));
    const timeline = el('ol', '', 'workbench-timeline');
    const controls = el('div', '', 'workbench-history-controls');
    const visibleRecords = active ? records.filter(record => messageChannel(record) === active) : records;
    if (visibleRecords.length > 1) {
      const jump = button('Latest', onLatest);
      jump.classList.add('workbench-jump-latest');
      if (visibleRecords.length <= 4) jump.classList.add('workbench-jump-compact');
      jump.setAttribute('aria-label', 'Jump to latest message');
      controls.append(jump);
    }
    if (channels.size > 1) {
      const filter = el('select', '', 'workbench-channel-filter');
      filter.setAttribute('aria-label', 'Filter by channel');
      filter.append(new Option('All channels', ''));
      for (const channel of channels) filter.append(new Option(channel, channel));
      filter.value = active;
      filter.onchange = () => onFilter(filter.value);
      controls.append(filter);
    }
    if (controls.childElementCount) header.append(controls);
    function draw() {
      timeline.setAttribute('aria-label', (active || 'All') + ' messages with ' + thread.name);
      const entries = [];
      let day;
      for (const record of visibleRecords) {
        const channel = messageChannel(record);
        const date = dated(record) ? messageDay.format(recordTime(record)) : 'Date unknown';
        if (date !== day) {
          const divider = el('li', date, 'workbench-date-divider');
          divider.setAttribute('role', 'presentation');
          entries.push(divider);
          day = date;
        }
        const item = el('li', '', 'workbench-message');
        item.dataset.messageId = record.id;
        item.dataset.direction = record.direction;
        item.dataset.channel = channel.toLowerCase();
        item.tabIndex = -1;
        const metadata = el('div', '', 'workbench-message-meta');
        const sender = record.direction === 'sent'
          ? 'You' + (record.to && record.to !== thread.name ? ' to ' + record.to : '')
          : thread.name;
        metadata.append(el('strong', sender, 'workbench-message-sender'));
        metadata.append(el('span', channel, 'workbench-message-channel'),
          el('span', record.direction === 'sent' ? 'Sent' : 'Received', 'workbench-message-direction'));
        if (record.simulated && !thread.sample) metadata.append(el('span', 'Preview', 'workbench-message-channel'));
        const time = messageTimestamp(record, 'workbench-message-time');
        if (time) metadata.append(time);
        item.append(metadata);
        if (channel === 'Email' && record.subject) item.append(el('strong', record.subject, 'workbench-email-subject'));
        if (channel === 'Email' && (record.from || record.to && record.to !== thread.name)) {
          const participants = [record.from, record.to].filter(Boolean).join(' → ');
          item.append(el('small', participants, 'workbench-email-subject'));
        }
        item.append(el('p', record.text, 'workbench-message-body'));
        if (record.simulated && /^data:audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9.,-]+)?;base64,/i.test(record.voiceNote || '')) {
          const audio = el('audio');
          audio.src = record.voiceNote;
          audio.controls = true;
          audio.preload = 'none';
          audio.setAttribute('aria-label', 'Sample voice message');
          item.append(audio);
        }
        const replyState = replyCandidate(thread, record) ? renderReplyState?.(record) : null;
        if (onReply && !replyState && replyCandidate(thread, record) && record.kind !== 'closed' && canReplyTo(thread, record, boundary)) {
          const reply = button('Reply', () => onReply(record));
          reply.classList.add('workbench-message-reply');
          reply.setAttribute('aria-label', 'Reply to ' + thread.name + (channel ? ' via ' + channel : ''));
          item.append(reply);
        }
        if (replyState) item.append(replyState);
        entries.push(item);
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
    const backLabel = channel ? 'Back to ' + ({ all: 'Contacts', twins: 'Twins' }[channel] || channel) : 'All conversations';
    navigation.append(backToResults ? button('Back to results', backToResults) : button(backLabel, () => {
      bench.view.focusListContact = thread.key;
      setOpen(bench.view, select, null);
    }));
    if (backToResults && options.openContacts) navigation.append(button('View contacts', options.openContacts));
    if (!thread.archived && options.onContactSettings) {
      const rules = button(options.contactRuleLabel?.(thread.key) || 'Outreach rules', () => {
        options.onContactSettings(thread.key, rules, () => select(thread.key));
      });
      rules.dataset.conversationOutreachRules = '';
      rules.setAttribute('aria-label', 'Outreach rules for ' + thread.name);
      rules.setAttribute('aria-description', rules.textContent);
      rules.setAttribute('aria-haspopup', 'dialog');
      navigation.append(rules);
    }
    const archive = button(thread.archived ? 'Restore contact' : 'Archive contact', () => {
      bench.setArchived(thread, !thread.archived);
      select(thread.archived ? null : thread.key);
    });
    if (thread.archived) navigation.append(archive);
    body.append(navigation);
    const overview = el('section', '', 'workbench-contact-overview');
    const identity = el('header', '', 'workbench-contact-header');
    const contact = el('div', '', 'workbench-contact-name');
    const title = el('div', '', 'workbench-contact-title-row');
    title.append(el('h3', thread.name, 'workbench-contact-title'));
    const checks = Array.isArray(thread.match?.checks) ? thread.match.checks : [];
    if (checks.length) {
      const count = checks.filter(check => check.state === 'supported').length;
      title.append(el('span', `${count}/${checks.length} criteria`, 'workbench-criteria-count'));
    }
    overview.setAttribute('aria-label', 'Contact profile');
    contact.append(title);
    const role = [thread.role, thread.organization].filter(Boolean).join(' · ');
    if (role) contact.append(el('p', role, 'workbench-contact-meta'));

    const routes = el('div', '', 'workbench-contact-routes');
    routes.setAttribute('role', 'group');
    routes.setAttribute('aria-label', 'Available channels');
    if (!thread.sample) {
      const linked = new Set();
      const directEmail = channelDetails(thread, 'Email');
      for (const channel of contactPlatforms) {
        const saved = channelDetails(thread, channel);
        if (!saved) continue;
        linked.add(saved.url);
        const label = channel === 'Email' || channel === 'Instagram' ? saved.label : channel === 'X' ? 'X (Twitter)' : channel;
        routes.append(contactRouteLink(saved.url, label, channel));
      }
      for (const channel of verifiedTeamChannels(thread.teamChannels)) {
        if (linked.has(channel.url)) continue;
        const email = platformLink('Email', channel.url);
        const label = email ? 'Company email · ' + email.label : 'Company · ' + channel.name;
        const link = contactRouteLink(channel.url, email && directEmail ? 'Company email' : label, channel.name);
        if (email && directEmail) {
          link.setAttribute('aria-label', label);
          link.title = email.label;
        }
        routes.append(link);
      }
    }
    if (routes.childElementCount) contact.append(routes);
    identity.append(contactAvatar(thread), contact);
    const contactState = thread.archived ? 'Archived' : thread.sample ? 'Sample contact' : status(thread);
    const stateLabel = el('span', contactState, 'workbench-contact-status');
    if (contactState === 'Reply awaiting confirmation') stateLabel.dataset.awaitingConfirmation = '';
    if (contactState === 'Needs your reply') stateLabel.dataset.ownerDecision = '';
    identity.append(stateLabel);
    overview.append(identity);

    const evidence = el('div', '', 'workbench-profile-evidence');
    if (thread.evidence) evidence.append(el('p', thread.evidence, 'workbench-profile-bio'));
    if (checks.length) {
      const criteria = el('ul', '', 'workbench-match-criteria');
      for (const check of checks) {
        const row = el('li');
        const supported = check.state === 'supported';
        const state = el('span', supported ? 'Supported' : 'Unverified', 'people-quiet');
        if (supported) state.dataset.supported = '';
        row.append(el('strong', check.text), state);
        if (typeof check.evidence === 'string' && check.evidence) row.append(el('p', check.evidence, 'people-quiet'));
        criteria.append(row);
      }
      evidence.append(criteria);
    }
    const sources = el('div', '', 'workbench-profile-sources');
    for (const [text, value] of thread.links || []) {
      const url = publicHttpsUrl(value);
      if (url) sources.append(channelLink({ url, label: text }, 'people-evidence-link'));
    }
    if (sources.childElementCount) evidence.append(sources);
    if (evidence.childElementCount) {
      const match = el('details', '', 'workbench-match');
      const summary = el('summary', 'Match and sources', 'workbench-match-summary');
      match.open = bench.view.evidence === key;
      match.ontoggle = () => {
        if (match.isConnected) bench.view.evidence = match.open ? key : null;
      };
      match.onkeydown = event => {
        if (event.key !== 'Escape' || !match.open) return;
        event.preventDefault();
        event.stopPropagation();
        match.open = false;
        bench.view.evidence = null;
        summary.focus({ preventScroll: true });
      };
      match.append(summary, evidence);
      overview.append(match);
    }

    const profile = el('details', '', 'workbench-profile');
    profile.open = bench.view.profile === thread.key;
    profile.ontoggle = () => {
      if (profile.isConnected) bench.view.profile = profile.open ? thread.key : null;
    };
    const profileSummary = el('summary', 'Manage contact', 'workbench-profile-summary');
    const info = el('div', '', 'workbench-contact-info');
    profile.append(profileSummary, info);
    profile.onkeydown = event => {
      if (event.key !== 'Escape' || !profile.open) return;
      event.preventDefault();
      event.stopPropagation();
      profile.open = false;
      bench.view.profile = null;
      profileSummary.focus({ preventScroll: true });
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
    info.prepend(purpose);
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
    overview.append(profile);

    const room = el('section', '', 'workbench-thread');
    room.setAttribute('aria-label', 'Contact details and messages');
    room.dataset.contactKey = thread.key;
    room.tabIndex = 0;
    const history = el('section', '', 'workbench-history');
    history.setAttribute('aria-label', 'Contact activity log');
    room.append(overview, history);
    const reply = pending(thread);
    const meetingReply = pendingMeeting(thread);
    const isClosed = declined(thread);
    const recording = !thread.archived && bench.view.record === key;
    const composer = !thread.archived && !isClosed && !recording ? composerFor(thread, bench, reply) : null;
    const activeReply = composer?.draft?.replyToId;
    const plan = meetingForm(thread, bench, select);
    const channelsInHistory = new Set(thread.records.map(messageChannel));
    const selectedFilter = historyChannel(bench.view, key);
    const activeChannel = channelsInHistory.size > 1 && channelsInHistory.has(selectedFilter) ? selectedFilter : '';
    const composerChannel = composer?.handoff ? messageChannel(composer.handoff)
      : composer?.draft ? draftDelivery(thread, composer.draft).channel : '';
    const composerFiltered = Boolean(activeChannel && composerChannel && activeChannel !== composerChannel);
    function filterHistory(channel, focus = 'filter') {
      setHistoryChannel(bench.view, key, channel);
      if (focus === 'composer') bench.view.focusComposer = key;
      else bench.view.focusHistory = key;
      select(key);
    }
    function viewOriginal(id, action) {
      const original = [...room.querySelectorAll('[data-message-id]')].find(message => message.dataset.messageId === id);
      if (!original) return false;
      const target = action === 'review' ? original.querySelector('.workbench-reply-note button') || original : original;
      target.focus({ preventScroll: true });
      original.scrollIntoView({ block: 'nearest' });
      return true;
    }
    function jumpToLatest() {
      const channel = room.querySelector('.workbench-channel-filter')?.value;
      const record = byDate(thread.records).findLast(entry => !channel || messageChannel(entry) === channel);
      if (!record || viewOriginal(record.id)) return;
      bench.view.focusRecord = { key, id: record.id };
      select(key);
    }
    function writeReply(record) {
      if (options.onContactAction) {
        options.onContactAction(key, { replyToId: record.id, allowDelegated: false });
        return;
      }
      if (activeChannel && activeChannel !== messageChannel(record)) setHistoryChannel(bench.view, key, '');
      if (record.reviewDeferred) bench.reviewReply(thread, record, { resume: true });
      if (prepareDraft(bench, key, record)) select(key);
    }
    function renderReplyState(record) {
      const entry = el('div', '', 'workbench-reply-note');
      if (record.optOut) {
        entry.dataset.replyState = 'closed';
        entry.append(el('span', 'Contact opted out'));
        return entry;
      }
      if (record.handled) {
        const answered = thread.records.some(sent => sent.direction === 'sent' && sent.replyToId === record.id && Boolean(sent.simulated) === Boolean(record.simulated));
        entry.dataset.replyState = 'handled';
        entry.append(el('span', answered ? 'Replied' : thread.meeting?.replyToId === record.id ? 'Meeting confirmed' : 'Handled'));
        return entry;
      }
      if (record.kind === 'closed') {
        entry.dataset.replyState = 'closed';
        entry.append(el('span', 'Contact declined'));
        if (isClosed && latest(thread)?.id === record.id) entry.append(button('Reopen conversation', () => {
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
      entry.append(el('span', activeReply === record.id && !composerFiltered ? 'Draft below' : 'Draft ready'));
      if (activeReply !== record.id) entry.append(button('Review reply', () => writeReply(record)));
      if (meetingReply?.id === record.id && !thread.meeting) {
        entry.append(button('Confirm time', () => {
          plan.hidden = false;
          plan.open = true;
          plan.querySelector('input')?.focus();
        }));
      }
      return entry;
    }
    conversationHistory(history, thread, activeChannel, filterHistory, thread.archived || isClosed ? null : writeReply,
      thread.archived ? null : renderReplyState, jumpToLatest);
    body.append(room);
    if (thread.meeting) {
      const meeting = el('div', '', 'workbench-meeting');
      meeting.append(el('strong', thread.meeting.simulated ? 'Demo meeting' : upcoming(thread) ? 'Meeting confirmed' : 'Past meeting'), el('p', dateLabel(thread.meeting.at)),
        el('small', thread.sample ? 'Sample meeting' : 'Twin reminds you here 15 minutes before while this tab is open.'));
      history.append(meeting);
    }
    if (!thread.archived && !isClosed && (meetingReply || thread.meeting)) {
      plan.hidden = !thread.meeting;
      history.append(plan);
    }
    if (composer || recording) {
      const dock = el('div', '', 'workbench-composer-dock');
      if (options.inlineConversation && !recording) {
        const modes = el('div', '', 'contact-conversation-modes');
        for (const [name, owner] of [['Twin assists', false], ['Take over', true]]) {
          const mode = button(name, () => {
            if (Boolean(thread.ownerTakeover) === owner) return;
            thread.ownerTakeover = owner;
            bench.view.editor = false;
            if (owner) {
              setHistoryChannel(bench.view, key, '');
              bench.view.focusComposer = key;
            }
            bench.save();
            select(key);
          });
          mode.setAttribute('aria-pressed', String(Boolean(thread.ownerTakeover) === owner));
          modes.append(mode);
        }
        modes.append(el('small', thread.ownerTakeover ? 'You’re writing and sending this conversation.' : 'Twin prepares replies using your outreach rules.'));
        dock.append(modes);
      }
      if (recording) {
        dock.append(recordForm(thread, bench, select, classify));
      } else if (composerFiltered) {
        const notice = el('div', '', 'workbench-handoff-notice');
        const target = channelsInHistory.has(composerChannel) ? composerChannel : '';
        notice.append(el('span', 'Your draft is in ' + composerChannel + '.'),
          button(target ? 'View ' + target + ' messages' : 'Show all messages', () => filterHistory(target, 'composer'), true));
        dock.append(notice);
      } else if (composer.handoff) {
        const record = composer.handoff;
        const notice = el('div', '', 'workbench-handoff-notice');
        notice.dataset.ownerHandoff = '';
        const text = el('div', '', 'workbench-handoff-copy');
        text.append(el('strong', 'Needs your reply'), el('span', 'Twin leaves commitments and sensitive details to you.'));
        notice.append(text, button('Reply myself', () => writeReply(record), true));
        dock.append(notice);
      } else if (options.onContactAction) {
        const context = draftDelivery(thread, composer.draft);
        if (composer.mode !== 'compose' || context.text) {
          const notice = el('div', '', 'workbench-handoff-notice');
          const actions = el('div', '', 'workbench-handoff-copy');
          const title = composer.mode === 'review' ? 'Reply awaiting confirmation' : 'Draft ready';
          actions.append(el('strong', title), el('span', context.text || 'This reply needs your judgment.'));
          notice.append(actions, button('Review message', () => options.onContactAction(key, {
            replyToId: context.replyToId, allowDelegated: false
          }), true));
          dock.append(notice);
        }
      } else {
        dock.append(draftEditor(thread, bench, select, composer, viewOriginal, options.canSend, options.onSampleSend, options));
      }
      if (!recording && !reply) {
        const demo = demoReplies(thread, bench, select);
        if (demo) dock.append(demo);
      }
      if (dock.childElementCount) {
        const related = [...history.querySelectorAll('[data-message-id]')]
          .find(row => row.dataset.messageId === activeReply);
        (options.inlineConversation ? body : related || history).append(dock);
      }
    }
    root.replaceChildren(body);
    if (bench.view.focusComposer === key) {
      bench.view.focusComposer = null;
      queueMicrotask(() => body.querySelector('.workbench-composer textarea, .workbench-handoff-notice button')?.focus());
    } else if (bench.view.focusHistory === key) {
      bench.view.focusHistory = null;
      queueMicrotask(() => body.querySelector('.workbench-channel-filter')?.focus({ preventScroll: true }));
    } else if (bench.view.focusProfile === key) {
      bench.view.focusProfile = null;
      queueMicrotask(() => profileSummary.focus());
    } else if (bench.view.focusRecord?.key === key) {
      const { id, action } = bench.view.focusRecord;
      bench.view.focusRecord = null;
      queueMicrotask(() => viewOriginal(id, action));
    } else if (bench.view.focusDraftChannel === key) {
      bench.view.focusDraftChannel = null;
      queueMicrotask(() => body.querySelector('.workbench-outreach-channel')?.focus({ preventScroll: true }));
    }
  }

  window.peopleWorkbench = Object.freeze({
    create, mount, prepareDraft, purposeFor, purposeLabel, contactAvatar, contactChannelCounts, directoryEntries,
    getOutreachDraft, previewFirstOutreach, saveOutreachDraft, refineFirstOutreachDraft, replyDraftForModel, refineReplyDraft,
    setOutreachChannel, openOutreachEmail, openOutreachHandoff, recordOutreachSend,
    deferOutreachDraft, recordGmailOutreach, recordXOutreach, markOutreachUncertain, peekOutreach, hasConflictingOutreach,
    publicHttpsUrl
  });
})();
