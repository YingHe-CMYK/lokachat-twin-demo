(() => {
  const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const meetingFormat = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
  const channelIcons = {
    linkedin: 'linkedin', email: 'email', whatsapp: 'whatsapp', instagram: 'instagram'
  };
  const stages = [
    ['Needs your attention', ['needs-you']],
    ['Meetings', ['meeting']],
    ['In conversation', ['replied', 'waiting']],
    ['Drafts', ['draft']],
    ['Ready to contact', ['ready']],
    ['Closed', ['closed']]
  ];
  let nextStatusId = 0;

  function element(tag, text = '', className = '') {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function action(text, callback, className = '') {
    const node = element('button', text, className);
    node.type = 'button';
    node.addEventListener('click', callback);
    return node;
  }

  function timeLabel(value, formatter = dateFormat) {
    const date = new Date(value);
    if (!value || !Number.isFinite(date.getTime())) return null;
    const time = element('time', formatter.format(date));
    time.dateTime = date.toISOString();
    return time;
  }

  function entryChannel(label, time) {
    const metadata = element('span', '', 'twin-progress-channel');
    const iconName = channelIcons[label?.toLowerCase()];
    if (iconName) {
      const image = element('img');
      image.src = 'source-icons/channel-' + iconName + '.svg';
      image.alt = '';
      image.width = 14;
      image.height = 14;
      metadata.append(image);
    } else if (/^x(?:\s|$)/i.test(label || '')) {
      const icon = element('span', '𝕏');
      icon.setAttribute('aria-hidden', 'true');
      metadata.append(icon);
    }
    if (label) metadata.append(element('span', label));
    if (time) metadata.append(time);
    return metadata;
  }

  function contactCard(entry, onContact, demo) {
    const progress = entry.progress || {};
    const record = demo ? entry.lastRecord : progress.latestRecord;
    const item = element('li');
    const card = action('', () => onContact(entry.key), 'twin-progress-card');
    card.dataset.contactKey = entry.key;
    card.setAttribute('aria-label', 'Open ' + entry.name);
    const heading = element('span', '', 'twin-progress-card-top');
    const identity = element('span', '', 'twin-progress-card-person');
    const initials = entry.name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
    const avatar = element('span', initials, 'twin-progress-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    if (entry.avatarUrl && !demo) {
      const portrait = element('img');
      portrait.alt = '';
      portrait.loading = 'lazy';
      portrait.decoding = 'async';
      portrait.referrerPolicy = 'no-referrer';
      if (entry.avatarCrop) portrait.style.objectViewBox = entry.avatarCrop;
      portrait.addEventListener('load', () => { portrait.dataset.loaded = 'true'; }, { once: true });
      portrait.addEventListener('error', () => portrait.remove(), { once: true });
      portrait.src = entry.avatarUrl;
      avatar.append(portrait);
    }
    const name = element('span', '', 'twin-progress-name');
    name.append(element('strong', entry.name));
    const caption = [entry.role, entry.organization].filter(Boolean).join(' · ');
    if (caption) name.append(element('span', caption));
    identity.append(avatar, name);
    heading.append(identity, entryChannel(record?.channel || entry.platform, timeLabel(record?.at)));
    card.append(heading);

    if (record?.text) {
      const preview = element('span', '', 'twin-progress-preview');
      const from = record.direction === 'sent' ? 'You' : entry.name.split(/\s+/)[0];
      preview.append(element('strong', `${from} · `), document.createTextNode(record.text));
      card.append(preview);
    }

    const footer = element('span', '', 'twin-progress-card-footer');
    const status = demo ? (entry.archived ? 'Archived sample' : 'Sample activity') : progress.status || 'Ready for outreach';
    const label = element('span', status, 'twin-progress-status');
    label.id = 'twin-progress-status-' + ++nextStatusId;
    label.dataset.stage = demo ? 'demo' : progress.stage || 'ready';
    card.setAttribute('aria-describedby', label.id);
    const meeting = !demo && progress.stage === 'meeting' ? timeLabel(progress.meeting?.at, meetingFormat) : null;
    if (meeting) label.append(document.createTextNode(' · '), meeting);
    const chevron = element('span', '', 'twin-progress-chevron');
    chevron.setAttribute('aria-hidden', 'true');
    footer.append(label, chevron);
    card.append(footer);
    item.append(card);
    return item;
  }

  function addGroup(root, title, entries, onContact, { collapsed = false, demo = false, disclosures } = {}) {
    if (!entries.length) return;
    const group = element(collapsed ? 'details' : 'section', '', 'twin-progress-group');
    if (collapsed) {
      group.open = Boolean(disclosures[title]);
      group.ontoggle = () => { if (group.isConnected) disclosures[title] = group.open; };
    }
    const heading = element(collapsed ? 'summary' : 'h4', '', 'twin-progress-group-title');
    heading.append(element('span', title), element('span', String(entries.length), 'twin-progress-group-count'));
    const list = element('ul', '', 'twin-progress-list');
    list.setAttribute('aria-label', title);
    list.append(...entries.map(entry => contactCard(entry, onContact, demo)));
    group.append(heading, list);
    root.append(group);
  }

  function addUpdates(root, updates, onUpdate, disclosures, contacts) {
    if (!updates.length || !onUpdate) return;
    const group = element('section', '', 'twin-progress-updates');
    const list = element('ul', '', 'twin-progress-list');
    list.setAttribute('aria-label', 'Unread updates');
    const more = updates.length > 3 ? element('details', '', 'twin-progress-group') : null;
    const moreList = more && element('ul', '', 'twin-progress-list');
    if (more) {
      more.open = Boolean(disclosures.updates);
      more.ontoggle = () => { if (more.isConnected) disclosures.updates = more.open; };
      moreList.setAttribute('aria-label', 'More unread updates');
      more.append(element('summary', `${updates.length - 3} more ${updates.length === 4 ? 'update' : 'updates'}`,
        'twin-progress-group-title'), moreList);
    }
    for (const [index, update] of updates.entries()) {
      const item = element('li');
      const button = action('', () => onUpdate(update), 'twin-progress-update');
      const heading = element('span', '', 'twin-progress-update-title');
      const name = contacts.get(update.key).name;
      const status = update.title || 'New update';
      heading.append(element('strong', name));
      const time = timeLabel(update.at);
      if (time) heading.append(time);
      const detail = element('span', status, 'twin-progress-update-detail');
      const prefix = `${name} replied. `;
      const additionalContext = typeof update.text === 'string' && !update.text.startsWith(prefix);
      if (additionalContext) detail.append(element('span', update.text, 'twin-progress-preview'));
      button.append(heading, detail);
      item.append(button);
      (index < 3 ? list : moreList).append(item);
    }
    group.append(element('h4', 'New updates', 'twin-progress-group-title'), list);
    if (more) group.append(more);
    root.append(group);
  }

  function mount(body, { entries = [], goal = '', updates = [], onContact, onUpdate, openSearch, openContacts, disclosures = {} }) {
    const root = element('section', '', 'twin-contact-progress');
    root.setAttribute('aria-label', 'Outreach progress');
    const goalText = typeof goal === 'string' ? goal.trim() : '';
    const active = [];
    const archived = [];
    const demo = [];
    for (const entry of entries) {
      if (entry.sample || (entry.demo && !entry.progress?.contacted)) {
        demo.push(entry);
      } else if (entry.archived) {
        archived.push(entry);
      } else {
        active.push(entry);
      }
    }

    const lead = element('header', '', 'twin-progress-lead');
    if (goalText) {
      lead.append(element('span', 'Current search', 'twin-progress-goal-label'),
        element('p', goalText, 'twin-progress-headline'));
    }
    const totals = element('dl', '', 'twin-progress-totals');
    totals.setAttribute('aria-labelledby', 'twin-progress-totals-title');
    const history = [...active, ...archived];
    for (const [field, label] of [['interested', 'Moved forward'], ['replied', 'Replied'], ['contacted', 'Contacted']]) {
      const total = history.filter(entry => entry.progress?.[field]).length;
      const measure = element('div', '', 'twin-progress-measure');
      measure.append(element('dt', label), element('dd', String(total)));
      measure.dataset.metric = field;
      totals.append(measure);
    }
    const totalsTitle = element('span', 'All outreach', 'twin-progress-goal-label twin-progress-totals-title');
    totalsTitle.id = 'twin-progress-totals-title';
    lead.append(totalsTitle, totals);
    root.append(lead);

    const contacts = new Map(active.map(entry => [entry.key, entry]));
    addUpdates(root, updates.filter(update => !update.simulated && !update.read && contacts.has(update.key)), onUpdate, disclosures, contacts);

    if (!active.length) {
      const empty = element('div', '', 'twin-progress-empty');
      empty.append(element('h4', archived.length ? 'No active outreach' : 'No outreach yet'));
      empty.append(element('p', goalText ? 'Open Contacts to choose someone to reach out to.'
        : 'Find someone to contact. Their messages, replies, and meeting times appear here.'));
      if (goalText ? openContacts : openSearch) {
        empty.append(action(goalText ? 'View Contacts' : 'Find people', goalText ? openContacts : openSearch, 'people-button'));
      }
      root.append(empty);
    }

    for (const [title, groupStages] of stages) {
      const matching = active.filter(entry => groupStages.includes(entry.progress?.stage || 'ready'));
      addGroup(root, title, matching, onContact, { collapsed: groupStages.includes('closed'), disclosures });
    }
    addGroup(root, 'Archived', archived, onContact, { collapsed: true, disclosures });
    addGroup(root, 'Sample activity', demo, onContact, { collapsed: active.length > 0, demo: true, disclosures });
    body.append(root);
  }

  window.TwinContactProgress = Object.freeze({ mount });
})();
