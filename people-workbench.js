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

  function dateLabel(ms) { return timeFormat.format(ms); }

  function create(owner, notify) {
    const storageKey = 'loka-outreach-workbench:' + owner;
    let threads = [];
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (Array.isArray(saved)) threads = saved;
    } catch {}
    let timer;
    function save() {
      try { sessionStorage.setItem(storageKey, JSON.stringify(threads)); } catch {}
    }
    const get = key => threads.find(thread => thread.key === key);
    function ensure(person) {
      const existing = get(person.key);
      if (existing) return existing;
      const thread = { ...person, records: [], meeting: null };
      threads.push(thread);
      save();
      return thread;
    }

    function log(person, record) {
      const thread = ensure(person);
      if (thread.records.some(entry => entry.id === record.id)) return thread;
      thread.records.push(record);
      save();
      return thread;
    }

    function meetingNotice(thread, type) {
      const meeting = thread.meeting;
      return { id: meeting.id + '-' + type, key: thread.key, text: type === 'due'
        ? 'Your meeting with ' + thread.name + ' is coming up at ' + dateLabel(meeting.at) + '.'
        : 'Meeting with ' + thread.name + ' confirmed for ' + dateLabel(meeting.at) + '.' };
    }

    function checkReminders() {
      clearTimeout(timer);
      const now = Date.now();
      const outstanding = threads.filter(thread => thread.meeting?.at > now && !thread.meeting.reminded && !thread.sample);
      let nearest = Infinity;
      for (const thread of outstanding) {
        const due = thread.meeting.at - reminderLead;
        if (due <= now) {
          thread.meeting.reminded = true;
          save();
          notify(meetingNotice(thread, 'due'));
        } else nearest = Math.min(nearest, due);
      }
      if (Number.isFinite(nearest)) timer = setTimeout(checkReminders, Math.min(nearest - now, 2147483647));
    }

    function schedule(thread, at) {
      thread.meeting = { id: crypto.randomUUID(), at, reminded: at - Date.now() <= reminderLead };
      save();
      if (!thread.sample) {
        notify(meetingNotice(thread, 'confirmed'));
        checkReminders();
      }
    }

    function cancelMeeting(thread) {
      thread.meeting = null;
      save();
      checkReminders();
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkReminders();
    });
    return { get, ensure, log, schedule, cancelMeeting, checkReminders, list: () => threads.slice().reverse() };
  }

  function latest(thread) {
    return thread.records.at(-1);
  }

  function status(thread) {
    if (thread.meeting?.at > Date.now()) return 'Meeting set';
    const last = latest(thread);
    if (!last) return 'No messages yet';
    if (last.kind === 'meeting') return 'Confirm a time';
    return last.direction === 'sent' ? 'Waiting for reply' : 'Reply recorded';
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

  function mount(root, bench, key, select, classify) {
    const body = el('div', '', 'people-body outreach-workbench');
    const thread = bench.get(key);
    if (!thread) {
      const threads = bench.list();
      body.append(el('p', threads.length
        ? 'Open a contact to review your messages and upcoming meeting.'
        : 'Open a person from Find people to start a conversation log.', 'people-quiet'));
      const list = el('ul', '', 'workbench-list');
      for (const person of threads) {
        const entry = el('li');
        const open = button('', () => select(person.key));
        const identity = el('span');
        identity.append(el('strong', person.name), el('small', [person.organization, person.sample ? 'Sample contact' : person.platform].filter(Boolean).join(' · ')));
        open.append(identity, el('span', status(person), 'workbench-state'));
        entry.append(open);
        list.append(entry);
      }
      body.append(list);
      root.replaceChildren(body);
      return;
    }

    body.append(button('All conversations', () => select(null)), el('h3', thread.name));
    body.append(el('p', [thread.role, thread.organization, thread.sample ? 'Sample contact' : thread.platform].filter(Boolean).join(' · '), 'people-quiet'));
    if (thread.meeting) {
      const meeting = el('div', '', 'workbench-meeting');
      meeting.append(el('strong', thread.meeting.at > Date.now() ? 'Meeting confirmed' : 'Past meeting'), el('p', dateLabel(thread.meeting.at)),
        el('small', thread.sample ? 'Sample meeting' : 'Twin reminds you here 15 minutes before while this tab is open.'));
      body.append(meeting);
    }

    const timeline = el('ol', '', 'workbench-timeline');
    timeline.setAttribute('aria-label', 'Conversation history with ' + thread.name);
    for (const record of thread.records.slice().sort((a, b) => (a.at || 0) - (b.at || 0))) {
      const item = el('li');
      item.dataset.direction = record.direction;
      item.append(el('small', (record.direction === 'sent' ? 'You sent' : thread.name + ' replied') +
        (record.at ? ' · ' + dateLabel(record.at) : ' · Previously recorded')),
        el('p', record.text));
      timeline.append(item);
    }
    if (thread.records.length) body.append(timeline);
    else body.append(el('p', 'Messages you record will appear here in order.', 'people-quiet'));

    const form = el('form', '', 'workbench-record');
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
    form.append(direction, note, add);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const text = note.value.trim();
      if (!text) return;
      const received = direction.value === 'received';
      bench.log(thread, {
        id: crypto.randomUUID(), text, direction: direction.value, at: Date.now(),
        kind: received ? classify(text).kind : undefined
      });
      select(thread.key);
    });
    body.append(form);

    const plan = el('details', '', 'workbench-plan');
    plan.open = !thread.meeting && status(thread) === 'Confirm a time';
    plan.append(el('summary', thread.meeting ? 'Change meeting time' : 'Confirm a meeting time'));
    const meetingForm = el('form', '', 'workbench-record');
    const time = el('input');
    time.type = 'datetime-local';
    time.required = true;
    time.setAttribute('aria-label', 'Meeting date and time');
    time.value = suggestedDate(thread);
    const confirm = el('button', 'Confirm meeting', 'people-button primary');
    confirm.type = 'submit';
    const error = el('p', '', 'people-quiet');
    error.setAttribute('role', 'status');
    const zoneLabel = el('label', 'Your local time · ' + zone);
    zoneLabel.htmlFor = 'workbenchMeetingTime';
    time.id = 'workbenchMeetingTime';
    meetingForm.append(zoneLabel, time, confirm);
    if (thread.meeting) meetingForm.append(button('Remove meeting reminder', () => {
      bench.cancelMeeting(thread);
      select(thread.key);
    }));
    meetingForm.append(error);
    meetingForm.addEventListener('submit', event => {
      event.preventDefault();
      const at = new Date(time.value).getTime();
      if (!Number.isFinite(at) || at <= Date.now()) {
        error.textContent = 'Choose a date and time in the future.';
        return;
      }
      bench.schedule(thread, at);
      select(thread.key);
    });
    plan.append(meetingForm);
    body.append(plan);
    root.replaceChildren(body);
  }

  window.peopleWorkbench = Object.freeze({ create, mount });
})();
