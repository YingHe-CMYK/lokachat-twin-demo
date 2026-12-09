(() => {
  const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const channelIcons = {
    LinkedIn: 'linkedin',
    WhatsApp: 'whatsapp',
    Instagram: 'instagram',
    Email: 'email'
  };
  const platformLabel = name => name === 'X' ? 'X (Twitter)' : name;
  let nextEvidenceId = 0;

  function element(tag, text = '', className = '') {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function action(text, callback, className = '') {
    const button = element('button', text, className);
    button.type = 'button';
    button.addEventListener('click', callback);
    return button;
  }

  function publicUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && !url.username && !url.password && !url.port) return url;
    } catch {}
    return null;
  }

  function externalLink(text, url, className = '') {
    const link = element('a', text, className);
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  }

  function identity(contact) {
    const group = element('div', '', 'twin-directory-identity');
    const badge = element('span', initials(contact.name), 'twin-directory-initials');
    badge.setAttribute('aria-hidden', 'true');
    const avatarUrl = contact.sample ? null : publicUrl(contact.avatarUrl);
    if (avatarUrl) {
      const avatar = element('img', '', 'twin-directory-avatar');
      avatar.alt = '';
      avatar.loading = 'lazy';
      avatar.decoding = 'async';
      avatar.referrerPolicy = 'no-referrer';
      if (contact.avatarCrop) avatar.style.objectViewBox = contact.avatarCrop;
      avatar.addEventListener('load', () => { avatar.dataset.loaded = 'true'; }, { once: true });
      avatar.addEventListener('error', () => avatar.remove(), { once: true });
      avatar.src = avatarUrl.href;
      badge.append(avatar);
    }
    const labels = element('span', '', 'twin-directory-identity-labels');
    labels.append(element('strong', contact.name, 'twin-directory-contact-name'));
    if (contact.role) labels.append(element('span', contact.role, 'twin-directory-role'));
    group.append(badge, labels);
    return group;
  }

  function hasCriteriaCount(match) {
    return Number.isInteger(match?.supported) && Number.isInteger(match?.total) && match.total > 0
      && match.supported >= 0 && match.supported <= match.total;
  }

  function metadataField(list, key, value, label = key) {
    const item = element('div', '', `twin-directory-field twin-directory-field-${key.toLowerCase()}`);
    const description = element('dd');
    if (value) {
      description.append(value);
    } else {
      const dash = element('span', '—', 'twin-directory-unavailable');
      dash.setAttribute('aria-hidden', 'true');
      description.append(dash, element('span', 'Not available', 'twin-directory-visually-hidden'));
    }
    item.append(element('dt', label), description);
    list.append(item);
  }

  function mailLink(address) {
    if (!/^[^\s@]+@[^\s@]+$/.test(address || '')) return null;
    const link = element('a', address);
    link.href = 'mailto:' + encodeURIComponent(address).replace('%40', '@');
    return link;
  }

  function visibleChannels(contact) {
    const channels = new Map();
    for (const { name, url } of contact.channels || []) {
      if (name) channels.set(name, contact.sample ? null : publicUrl(url));
    }
    for (const name of contact.platforms || []) {
      if (!channels.has(name)) channels.set(name, null);
    }
    if (!contact.platforms && contact.platform && !channels.has(contact.platform)) {
      channels.set(contact.platform, contact.sample ? null : publicUrl(contact.profile));
    }
    return channels;
  }

  function platformIcon(name) {
    const iconName = channelIcons[name];
    if (iconName) {
      const icon = element('img', '', 'twin-directory-platform-icon');
      icon.src = 'source-icons/channel-' + iconName + '.svg';
      icon.alt = '';
      return icon;
    }
    const symbol = name === 'X' ? '𝕏' : '↗';
    const icon = element('span', symbol, 'twin-directory-platform-icon');
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  function platformChoices(contact, channels, team = false) {
    const list = element('ul', '', 'twin-directory-platforms');
    list.setAttribute('role', 'list');
    for (const [name, url] of channels) {
      const item = element('li');
      let link = null;
      if (name === 'Email' && !team && !contact.sample) link = mailLink(contact.email);
      else if (url) link = externalLink('', url);
      if (link) link.setAttribute('aria-label', team ?
        `${platformLabel(name)} for ${contact.organization || 'the company'}` : `${platformLabel(name)} for ${contact.name}`);
      const label = link || element('span');
      label.classList.add('twin-directory-platform');
      label.replaceChildren(platformIcon(name), element('span', platformLabel(name)));
      item.append(label);
      list.append(item);
    }
    return list;
  }

  function platformField(contact) {
    const person = visibleChannels(contact);
    if (person.size > 1 && contact.email) person.delete('Email');
    const team = [];
    for (const { name, url } of contact.teamChannels || []) {
      const link = publicUrl(url);
      if (name && link && person.get(name)?.href !== link.href) team.push([name, link]);
    }
    if (!person.size && !team.length) return null;
    const routes = element('div', '', 'twin-directory-routes');
    if (person.size) routes.append(platformChoices(contact, person));
    if (team.length) {
      const company = element('div', '', 'twin-directory-team-routes');
      company.append(element('span', 'Company'), platformChoices(contact, team, true));
      routes.append(company);
    }
    return routes;
  }

  function emailField(contact) {
    const direct = mailLink(contact.email);
    const company = (contact.teamChannels || []).find(route => route.name === 'Email');
    let teamLink;
    if (company?.url?.startsWith('mailto:')) {
      try {
        teamLink = mailLink(decodeURIComponent(company.url.slice('mailto:'.length)));
      } catch {}
    }
    if (!teamLink || teamLink.href === direct?.href) return { label: 'Email', value: direct };
    if (!direct) return { label: 'Company email', value: teamLink };
    const group = element('div', '', 'twin-directory-email-routes');
    group.append(direct, element('span', 'Company email'), teamLink);
    return { label: 'Email', value: group };
  }

  function matchEvidence(contact) {
    const match = contact.match;
    const label = hasCriteriaCount(match) ? `${match.supported}/${match.total} criteria` : match?.label || '';
    if (!match?.reason && !match?.checks?.length) return { trigger: label };
    const heading = element('h3', 'Match evidence');
    const panel = element('section', '', 'twin-directory-match-evidence');
    panel.hidden = true;
    panel.id = 'twin-directory-evidence-' + ++nextEvidenceId;
    heading.id = panel.id + '-heading';
    panel.setAttribute('aria-labelledby', heading.id);
    panel.append(heading);
    if (contact.knownContact) {
      panel.append(element('p', 'Based on the details you saved for this contact.', 'twin-directory-match-note'));
    }
    if (match.checks?.length) {
      const excerpts = new Set(match.checks.filter(check => check.state === 'supported')
        .map(check => check.evidence).filter(Boolean));
      const sharedExcerpt = excerpts.size === 1 && match.checks.filter(check => check.state === 'supported').length > 1
        ? excerpts.values().next().value : '';
      const checks = element('ul', '', 'twin-directory-match-checks');
      for (const check of match.checks) {
        const item = element('li');
        const supported = check.state === 'supported';
        const state = element('span', supported ? 'Supported' : 'Unverified', 'twin-directory-check-state');
        state.dataset.state = check.state;
        item.append(element('strong', check.text), state);
        if (supported && check.evidence && !sharedExcerpt) item.append(element('p', check.evidence));
        checks.append(item);
      }
      panel.append(checks);
      if (sharedExcerpt) panel.append(element('p', sharedExcerpt, 'twin-directory-match-note'));
    } else {
      panel.append(element('p', match.reason, 'twin-directory-match-note'));
    }
    const sources = element('div', '', 'twin-directory-match-sources');
    for (const [text, href] of contact.links || []) {
      const url = publicUrl(href);
      if (text && url) sources.append(externalLink(text, url));
    }
    if (sources.childElementCount) panel.append(sources);
    const trigger = action(label || 'View evidence', () => {
      panel.hidden = !panel.hidden;
      trigger.setAttribute('aria-expanded', String(!panel.hidden));
    }, 'twin-directory-match-toggle');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', panel.id);
    return { trigger, panel };
  }

  function matchField(contact, trigger) {
    if (!hasCriteriaCount(contact.match)) return trigger;
    const { supported, total } = contact.match;
    const field = element('div', '', 'twin-directory-match-summary');
    const track = element('span', '', 'twin-directory-match-track');
    const bar = element('span');
    bar.style.width = `${100 * supported / total}%`;
    track.setAttribute('aria-hidden', 'true');
    track.append(bar);
    field.append(track, trigger);
    return field;
  }

  function contactCard(contact, onContact) {
    const item = element('li', '', 'twin-directory-card twin-directory-contact-row');
    const main = element('div', '', 'twin-directory-row-main');
    const header = element('div', '', 'twin-directory-card-header');
    const open = action('', () => onContact(contact.key), 'twin-directory-contact-open');
    open.dataset.contactKey = contact.key;
    open.setAttribute('aria-label', 'Open ' + contact.name);
    const indicator = element('span', '', 'twin-directory-open-indicator');
    indicator.setAttribute('aria-hidden', 'true');
    open.append(identity(contact), indicator);
    header.append(open);
    const status = contact.contacted || contact.savedForLater ? contact.status : '';
    if (status) {
      const chip = element('span', status, 'twin-directory-status');
      chip.dataset.stage = contact.progress?.stage || 'ready';
      header.append(chip);
    }

    const match = matchEvidence(contact);
    const facts = element('dl', '', 'twin-directory-facts');
    metadataField(facts, 'Match', matchField(contact, match.trigger));
    metadataField(facts, 'Company', contact.organization);
    metadataField(facts, 'Platform', platformField(contact));
    const email = emailField(contact);
    metadataField(facts, 'Email', email.value, email.label);
    main.append(header, facts);
    item.append(main);

    if (contact.contacted && contact.lastRecord?.text) {
      const record = contact.lastRecord;
      const note = element('div', '', 'twin-directory-record');
      const noteHeader = element('div', '', 'twin-directory-record-header');
      const label = record.direction === 'sent' ? 'Last sent' : 'Last reply';
      noteHeader.append(element('span', label));
      const channel = typeof record.channel === 'string' ? record.channel.trim() : '';
      if (channel) noteHeader.append(element('span', platformLabel(channel), 'twin-directory-record-channel'));
      const date = new Date(record.at);
      if (record.at && Number.isFinite(date.getTime())) {
        const time = element('time', dateFormat.format(date));
        time.dateTime = date.toISOString();
        noteHeader.append(time);
      }
      note.append(noteHeader);
      const subject = channel.toLowerCase() === 'email' && typeof record.subject === 'string' ? record.subject.trim() : '';
      if (subject && subject !== record.text.trim()) {
        note.append(element('strong', subject, 'twin-directory-record-subject'));
      }
      note.append(element('p', record.text));
      item.append(note);
    }

    const twin = contact.sample ? null : publicUrl(contact.twinUrl);
    if (twin) {
      const link = externalLink('Open Twin', twin, 'twin-directory-inline-twin');
      link.setAttribute('aria-label', 'Open Twin for ' + contact.name);
      item.append(link);
    }
    if (match.panel) item.append(match.panel);
    return item;
  }

  function emptyState(title, description, buttonText, callback) {
    const state = element('div', '', 'twin-directory-empty');
    state.append(element('h3', title), element('p', description));
    if (callback) state.append(action(buttonText, callback, 'people-button'));
    return state;
  }

  function twinCard(contact, url, sourceUrl) {
    const item = element('li', '', 'twin-directory-card twin-directory-shared-card');
    const header = element('div', '', 'twin-directory-card-header');
    const link = externalLink('Open Twin', url, 'people-button');
    link.setAttribute('aria-label', 'Open Twin for ' + contact.name);
    header.append(identity(contact), link);
    const details = element('div', '', 'twin-directory-shared-source');
    details.append(element('span', contact.platform || url.hostname));
    if (sourceUrl) details.append(externalLink(contact.sourceLabel || 'Public profile source', sourceUrl));
    item.append(header, details);
    return item;
  }

  function mountTwins(root, entries, publicTwins, openContacts) {
    const sharedLinks = entries.flatMap(contact => {
      const url = contact.sample ? null : publicUrl(contact.twinUrl);
      return url ? [{ contact, url }] : [];
    });
    const sharedUrls = new Set(sharedLinks.map(({ url }) => url.href));
    const listedLinks = publicTwins.flatMap(contact => {
      const url = publicUrl(contact.twinUrl);
      const source = publicUrl(contact.sourceUrl);
      return url && source && !sharedUrls.has(url.href) ? [{ contact, url, source }] : [];
    });
    if (!sharedLinks.length) {
      root.append(emptyState('No shared Twins yet',
        'Open a contact and add the public Twin link they shared with you.', 'Open Contacts', openContacts));
    } else {
      const list = element('ul', '', 'twin-directory-list');
      list.setAttribute('aria-label', 'Shared Twins');
      for (const { contact, url } of sharedLinks) list.append(twinCard(contact, url));
      root.append(list);
    }
    if (listedLinks.length) {
      const section = element('section', '', 'twin-directory-public-twins');
      const list = element('ul', '', 'twin-directory-list');
      list.setAttribute('aria-label', 'Public Twins');
      for (const { contact, url, source } of listedLinks) list.append(twinCard(contact, url, source));
      section.append(element('h3', 'Public Twins'), list);
      root.append(section);
    }
  }

  function mount(body, { entries = [], publicTwins = [], tab = 'recommended', onTab, onContact, openContacts,
    openSearch, openEditCriteria, query = '', onQuery, channel = '', mode = 'contacts', goal = '', criteria = [],
    disclosures = {} }) {
    const root = element('section', '', 'twin-directory');
    body.append(root);
    if (mode === 'twins') {
      mountTwins(root, entries, publicTwins, openContacts);
      return;
    }

    const buckets = { contacted: [], recommended: [] };
    const saved = [];
    for (const contact of entries) {
      if (contact.archived || contact.sample || contact.progress?.stage === 'archived') continue;
      if (contact.contacted) buckets.contacted.push(contact);
      else if (contact.recommended && !contact.demo) buckets.recommended.push(contact);
      else if (contact.savedForLater) saved.push(contact);
    }
    const onlySaved = saved.length > 0 && !buckets.contacted.length && !buckets.recommended.length;
    const labels = { contacted: 'Contacted', recommended: 'Recommended' };
    const cards = new Map();
    let activeTab = tab === 'contacted' ? tab : 'recommended';
    const controls = element('div', '', 'twin-directory-controls');
    const tabs = element('div', '', 'twin-directory-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Contact lists');
    const tabButtons = new Map();
    for (const [id, label] of Object.entries(labels)) {
      const control = action(label, () => {
        activeTab = id;
        onTab?.(id);
        drawList();
      }, 'people-button twin-directory-tab');
      const count = element('span', String(buckets[id].length), 'twin-directory-count');
      count.setAttribute('aria-hidden', 'true');
      control.append(count);
      tabs.append(control);
      tabButtons.set(id, control);
    }
    const search = element('input', '', 'workbench-search twin-directory-search');
    search.type = 'search';
    search.placeholder = 'Find a contact';
    search.setAttribute('aria-label', 'Find a contact');
    search.value = query;
    function updateSearch() {
      onQuery?.(search.value);
      drawList();
    }
    search.addEventListener('input', updateSearch);
    search.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !search.value) return;
      event.preventDefault();
      event.stopPropagation();
      resetSearch();
    });
    function resetSearch() {
      search.value = '';
      search.focus();
      updateSearch();
    }
    const clear = action('', resetSearch, 'twin-directory-search-clear');
    clear.setAttribute('aria-label', 'Clear contact search');
    const searchWrap = element('div', '', 'twin-directory-search-wrap');
    searchWrap.append(search, clear);
    searchWrap.hidden = !buckets.contacted.length && !buckets.recommended.length && !saved.length;
    controls.append(tabs, searchWrap);
    const context = element('div', '', 'twin-directory-context');
    const currentGoal = element('div', '', 'twin-directory-current-goal');
    currentGoal.append(element('span', 'Who you’re looking for'), element('p', goal));
    context.append(currentGoal);
    if (openEditCriteria) context.append(action('Edit search criteria', openEditCriteria, 'twin-directory-edit'));
    if (criteria.length) {
      const details = element('details', '', 'twin-directory-criteria');
      details.open = Boolean(disclosures.criteria);
      details.ontoggle = () => { if (details.isConnected) disclosures.criteria = details.open; };
      const checklist = element('ul');
      for (const { text, required } of criteria) {
        const item = element('li');
        item.append(element('span', text), element('small', required ? 'Required' : 'Preferred'));
        checklist.append(item);
      }
      details.append(element('summary', 'Search criteria'), checklist);
      context.append(details);
    }
    const results = element('div', '', 'twin-directory-results');
    const searchStatus = element('span', '', 'twin-directory-visually-hidden');
    searchStatus.setAttribute('role', 'status');
    root.append(context, controls, searchStatus, results);
    const savedDetails = element('details', '', 'twin-directory-saved');
    const savedList = contactList('Saved for later', []);
    const savedCount = element('span', '', 'twin-directory-saved-count');
    if (saved.length) {
      const savedSummary = element('summary');
      savedSummary.append(element('span', 'Saved for later'), savedCount);
      savedDetails.append(savedSummary, savedList);
      savedDetails.ontoggle = () => {
        if (!savedDetails.isConnected) return;
        if (search.value.trim()) disclosures.filteredSaved = savedDetails.open;
        else disclosures.saved = savedDetails.open;
      };
      root.append(savedDetails);
    }

    function contactList(label, contacts) {
      const list = element('ul', '', 'twin-directory-list twin-directory-contact-list');
      list.setAttribute('role', 'list');
      list.setAttribute('aria-label', label);
      populateCards(list, contacts);
      return list;
    }

    function populateCards(list, contacts) {
      const rows = contacts.map(contact => {
        if (!cards.has(contact.key)) cards.set(contact.key, contactCard(contact, onContact));
        return cards.get(contact.key);
      });
      list.replaceChildren(...rows);
    }

    function drawList() {
      context.hidden = activeTab !== 'recommended' || !goal;
      const searchTerm = search.value.normalize('NFKC').trim().toLowerCase();
      const terms = searchTerm.split(/\s+/).filter(Boolean);
      clear.hidden = !search.value;
      const matchSearch = contact => {
        const fields = [contact.name, contact.role, contact.organization, contact.email,
        ...[...visibleChannels(contact).keys()].map(platformLabel),
        ...(contact.channels || []).map(route => route.url),
        ...(contact.teamChannels || []).flatMap(route => [platformLabel(route.name), route.url, route.label])]
          .filter(Boolean).join(' ').normalize('NFKC').toLowerCase();
        return terms.every(term => fields.includes(term));
      };
      const filtered = Object.fromEntries(Object.entries(buckets).map(([id, contacts]) => [id, contacts.filter(matchSearch)]));
      for (const [id, control] of tabButtons) {
        const total = filtered[id].length;
        control.setAttribute('aria-pressed', String(id === activeTab));
        control.setAttribute('aria-description', `${total} ${total === 1 ? 'contact' : 'contacts'}`);
        control.lastElementChild.textContent = String(total);
      }
      const visible = filtered[activeTab];
      if (activeTab === 'recommended') visible.sort((a, b) => (b.match?.supported || 0) - (a.match?.supported || 0));
      const savedMatches = saved.filter(matchSearch);
      if (saved.length) {
        savedDetails.hidden = !savedMatches.length;
        savedDetails.open = searchTerm ? disclosures.filteredSaved ?? true : disclosures.saved ?? onlySaved;
        savedCount.textContent = String(savedMatches.length);
        populateCards(savedList, savedMatches);
      }
      if (!searchTerm) delete disclosures.filteredSaved;
      const countLabel = `${visible.length} ${visible.length === 1 ? 'result' : 'results'} in ${labels[activeTab]}.`;
      const savedLabel = savedMatches.length ? ` ${savedMatches.length} in Saved for later.` : '';
      const otherTab = activeTab === 'contacted' ? 'recommended' : 'contacted';
      const otherCount = filtered[otherTab].length;
      const otherLabel = otherCount ? ` ${otherCount} in ${labels[otherTab]}.` : '';
      searchStatus.textContent = searchTerm ? countLabel + otherLabel + savedLabel : '';
      if (visible.length) {
        results.replaceChildren(contactList(labels[activeTab] + ' contacts', visible));
        return;
      }
      function openTab(id) {
        const button = tabButtons.get(id);
        button.focus();
        button.click();
      }
      if ((searchTerm && savedMatches.length) || (!searchTerm && onlySaved && activeTab === 'recommended')) {
        results.replaceChildren();
        return;
      }
      let empty;
      if (searchTerm && otherCount) {
        const noun = otherCount === 1 ? 'contact matches' : 'contacts match';
        empty = emptyState(`No matches in ${labels[activeTab]}`, `${otherCount} ${noun} in ${labels[otherTab]}.`,
          `View ${labels[otherTab]}`, () => openTab(otherTab));
      } else if (searchTerm) {
        empty = emptyState('No matching contacts', 'Try a different name, company, platform, or email.', 'Clear search', resetSearch);
      } else if (activeTab === 'contacted') {
        empty = emptyState('No conversations yet', 'Your contacts appear here when a message is sent or received.',
          'View recommendations', () => openTab('recommended'));
      } else {
        const canEdit = goal && openEditCriteria;
        empty = emptyState(channel ? `No ${channel} recommendations yet` : 'No recommendations yet',
          goal ? 'Adjust your criteria to refine who Twin looks for.' : 'Tell Twin who you’re looking for.',
          canEdit ? 'Adjust criteria' : 'Find people', canEdit ? openEditCriteria : openSearch);
      }
      results.replaceChildren(empty);
    }

    drawList();
  }

  window.TwinContactDirectory = Object.freeze({ mount });
})();
