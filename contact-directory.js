(() => {
  const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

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
    const labels = element('span', '', 'twin-directory-identity-labels');
    labels.append(element('strong', contact.name, 'twin-directory-contact-name'));
    if (contact.role) labels.append(element('span', contact.role, 'twin-directory-role'));
    group.append(badge, labels);
    return group;
  }

  function matchLabel(match) {
    if (Number.isInteger(match?.supported) && Number.isInteger(match?.total) && match.total > 0
        && match.supported >= 0 && match.supported <= match.total) {
      return `${match.supported}/${match.total} criteria`;
    }
    return match?.label || '';
  }

  function metadataField(list, label, value, link) {
    const item = element('div', '', `twin-directory-field twin-directory-field-${label.toLowerCase()}`);
    const description = element('dd');
    if (link) {
      description.append(link);
    } else if (value) {
      description.textContent = value;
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

  function contactCard(contact, onContact) {
    const item = element('li', '', 'twin-directory-card');
    const header = element('div', '', 'twin-directory-card-header');
    const open = action('', () => onContact(contact.key), 'twin-directory-contact-open');
    open.setAttribute('aria-label', 'Open ' + contact.name);
    open.append(identity(contact));
    header.append(open);
    const status = contact.sample ? 'Sample contact' : contact.demo ? 'Demo activity' : contact.status;
    if (status) {
      const chip = element('span', status, 'twin-directory-status');
      if (contact.sample || contact.demo) chip.dataset.sample = 'true';
      else if (contact.contacted) chip.dataset.contacted = 'true';
      header.append(chip);
    }

    const facts = element('dl', '', 'twin-directory-facts');
    const profile = publicUrl(contact.profile);
    const platformLink = profile && contact.platform ? externalLink(contact.platform, profile) : null;
    metadataField(facts, 'Match', matchLabel(contact.match));
    metadataField(facts, 'Platform', contact.platform, platformLink);
    metadataField(facts, 'Company', contact.organization);
    metadataField(facts, 'Email', contact.email, mailLink(contact.email));
    item.append(header, facts);

    if (contact.match?.reason) {
      item.append(element('p', contact.match.reason, 'twin-directory-match-note'));
    }
    if (contact.lastRecord?.text) {
      const record = contact.lastRecord;
      const note = element('div', '', 'twin-directory-record');
      const noteHeader = element('div', '', 'twin-directory-record-header');
      const label = record.simulated ? 'Demo message' : record.direction === 'sent' ? 'Last sent' : 'Last reply';
      noteHeader.append(element('span', label));
      const date = new Date(record.at);
      if (record.at && Number.isFinite(date.getTime())) {
        const time = element('time', dateFormat.format(date));
        time.dateTime = date.toISOString();
        noteHeader.append(time);
      }
      note.append(noteHeader, element('p', record.text));
      item.append(note);
    }

    const twin = contact.sample ? null : publicUrl(contact.twinUrl);
    if (twin) {
      const link = externalLink('Open Twin', twin, 'twin-directory-inline-twin');
      link.setAttribute('aria-label', 'Open Twin for ' + contact.name);
      item.append(link);
    }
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
    openSearch, query = '', onQuery, mode = 'contacts' }) {
    const root = element('section', '', 'twin-directory');
    body.append(root);
    if (mode === 'twins') {
      mountTwins(root, entries, publicTwins, openContacts);
      return;
    }

    const buckets = { contacted: [], recommended: [] };
    for (const contact of entries) {
      buckets[contact.contacted && !contact.sample ? 'contacted' : 'recommended'].push(contact);
    }
    const labels = { contacted: 'Contacted', recommended: 'Recommended' };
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
    search.hidden = !entries.length;
    search.addEventListener('input', () => {
      onQuery?.(search.value);
      drawList();
    });
    controls.append(tabs, search);
    const results = element('div', '', 'twin-directory-results');
    root.append(controls, results);

    function drawList() {
      for (const [id, control] of tabButtons) {
        control.setAttribute('aria-pressed', String(id === activeTab));
      }
      const bucket = buckets[activeTab];
      const filter = search.value.trim().toLowerCase();
      const visible = bucket.filter(contact => [contact.name, contact.role, contact.organization, contact.email, contact.platform]
        .filter(Boolean).join(' ').toLowerCase().includes(filter));
      if (visible.length) {
        const list = element('ul', '', 'twin-directory-list');
        list.setAttribute('aria-label', labels[activeTab] + ' contacts');
        list.append(...visible.map(contact => contactCard(contact, onContact)));
        results.replaceChildren(list);
        return;
      }
      const visited = activeTab === 'contacted';
      const empty = bucket.length ? emptyState('No matching contacts', 'Try a different name, company, or email.')
        : visited ? emptyState('No contacted people yet', 'Contacts appear here once a real message or reply is recorded.',
          'View recommendations', () => {
            const recommendedTab = tabButtons.get('recommended');
            recommendedTab.focus();
            recommendedTab.click();
          })
        : emptyState('No recommendations yet', 'Run a people search to find relevant contacts.', 'Find people', openSearch);
      results.replaceChildren(empty);
    }

    drawList();
  }

  window.TwinContactDirectory = Object.freeze({ mount });
})();
