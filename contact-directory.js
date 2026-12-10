(() => {
  const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const meetingFormat = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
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

  function identity(contact, showCompany = false) {
    const group = element('span', '', 'twin-directory-identity');
    const badge = element('span', initials(contact.name), 'twin-directory-initials');
    badge.setAttribute('aria-hidden', 'true');
    const example = window.TwinWorkspaceExample?.portraitFor(contact.key);
    const avatarUrl = example?.url || (!contact.sample && publicUrl(contact.avatarUrl)?.href);
    if (avatarUrl) {
      const avatar = element('img', '', 'twin-directory-avatar');
      avatar.alt = '';
      avatar.loading = 'lazy';
      avatar.decoding = 'async';
      avatar.referrerPolicy = 'no-referrer';
      const crop = example?.crop || contact.avatarCrop;
      if (crop) avatar.style.objectViewBox = crop;
      avatar.addEventListener('load', () => { avatar.dataset.loaded = 'true'; }, { once: true });
      avatar.addEventListener('error', () => avatar.remove(), { once: true });
      avatar.src = avatarUrl;
      badge.append(avatar);
    }
    const labels = element('span', '', 'twin-directory-identity-labels');
    labels.append(element('strong', contact.name, 'twin-directory-contact-name'));
    const position = showCompany ? [contact.organization, contact.role].filter(Boolean).join(' · ') : contact.role;
    if (position) labels.append(element('span', position, 'twin-directory-role'));
    group.append(badge, labels);
    return group;
  }

  function hasCriteriaCount(match) {
    return Number.isInteger(match?.supported) && Number.isInteger(match?.total) && match.total > 0
      && match.supported >= 0 && match.supported <= match.total;
  }

  function metadataField(list, key, value, label = key) {
    if (!value) return;
    const item = element('div', '', `twin-directory-field twin-directory-field-${key.toLowerCase()}`);
    const description = element('dd');
    description.append(value);
    item.append(element('dt', label), description);
    list.append(item);
  }

  function emailValue(address, interactive = true) {
    if (!/^[^\s@]+@[^\s@]+$/.test(address || '')) return null;
    if (!interactive) return element('span', address, 'twin-directory-email-address');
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

  function platformChoices(contact, channels, team, interactive) {
    const list = element('ul', '', 'twin-directory-platforms');
    list.setAttribute('role', 'list');
    for (const [name, url] of channels) {
      const item = element('li');
      let link = null;
      if (interactive) {
        if (name === 'Email' && !team && !contact.sample) link = emailValue(contact.email);
        else if (url) link = externalLink('', url);
      }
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

  function platformField(contact, interactive) {
    const person = visibleChannels(contact);
    const recentChannel = contact.lastRecord?.channel;
    if (person.size > 1 && contact.email && recentChannel !== 'Email') person.delete('Email');
    const preferred = person.has(recentChannel) ? new Map([[recentChannel, person.get(recentChannel)], ...person]) : person;
    const team = [];
    for (const { name, url } of contact.teamChannels || []) {
      const link = publicUrl(url);
      if (name && link && person.get(name)?.href !== link.href) team.push([name, link]);
    }
    if (!person.size && !team.length) return null;
    const routes = element('div', '', 'twin-directory-routes');
    if (preferred.size) routes.append(platformChoices(contact, preferred, false, interactive));
    if (team.length) {
      const company = element('div', '', 'twin-directory-team-routes');
      company.append(element('span', 'Company'), platformChoices(contact, team, true, interactive));
      routes.append(company);
    }
    return routes;
  }

  function emailField(contact, interactive) {
    const direct = emailValue(contact.email, interactive);
    const company = (contact.teamChannels || []).find(route => route.name === 'Email');
    let teamEmail;
    if (company?.url?.startsWith('mailto:')) {
      try {
        teamEmail = emailValue(decodeURIComponent(company.url.slice('mailto:'.length)), interactive);
      } catch {}
    }
    if (!teamEmail || teamEmail.textContent === direct?.textContent) return { label: 'Email', value: direct };
    if (!direct) return { label: 'Company email', value: teamEmail };
    const group = element('div', '', 'twin-directory-email-routes');
    group.append(direct, element('span', 'Company email', 'twin-directory-email-label'), teamEmail);
    return { label: 'Email', value: group };
  }

  function matchEvidence(contact) {
    const match = contact.match;
    const label = hasCriteriaCount(match) ? `${match.supported}/${match.total} verified` : match?.label || '';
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

  function outreachUpdate(contact, onContact) {
    const progress = contact.progress;
    const record = contact.contacted ? contact.lastRecord : null;
    const draft = progress?.draftPreview;
    const step = progress?.nextAction;
    const hasStep = step && step !== 'Ask Twin' && progress.status !== 'First message scheduled';
    const status = progress?.status || contact.status;
    const replyPending = progress?.stage === 'needs-you';
    const label = replyPending ? status : hasStep ? step : (record || draft || contact.savedForLater ? status : '');
    const preview = draft?.text || record?.text || contact.match?.reason;
    if (!label && !preview) return null;
    const note = element('div', '', 'twin-directory-record');
    if (progress?.stage) note.dataset.stage = progress.stage;
    if (replyPending && step === 'Reply yourself') note.dataset.ownerReply = '';
    if (label) {
      const heading = element('div', '', 'twin-directory-record-header');
      heading.append(element('strong', label));
      const meetingAt = progress?.stage === 'meeting' && progress.meeting?.at;
      const eventAt = meetingAt || progress?.scheduledAt;
      const at = eventAt || (!draft && record?.at);
      const date = new Date(at);
      if (at && Number.isFinite(date.getTime())) {
        const formatter = eventAt ? meetingFormat : dateFormat;
        const time = element('time', formatter.format(date));
        time.dateTime = date.toISOString();
        if (meetingAt && onContact) {
          const meetingLink = action('', () => onContact(contact.key), 'twin-directory-secondary-action twin-directory-meeting-link');
          meetingLink.setAttribute('aria-label', 'View meeting with ' + contact.name + ', ' + time.textContent);
          meetingLink.append(time);
          heading.append(meetingLink);
        } else heading.append(time);
      }
      note.append(heading);
    }
    if (preview) note.append(element('p', preview));
    return note;
  }

  function contactFooter(contact, onContact, onContactAction) {
    const channels = platformField(contact, !onContactAction);
    const footer = element('div', '', 'twin-directory-card-footer');
    if (channels) footer.append(channels);
    if (onContactAction && onContact) {
      const label = contact.contacted ? 'History' : 'Details';
      const count = contact.messageCount;
      const caption = contact.contacted && Number.isSafeInteger(count) && count > 0
        ? `${count} ${count === 1 ? 'message' : 'messages'}` : label;
      const details = action(caption, () => onContact(contact.key), 'twin-directory-secondary-action twin-directory-history-action');
      details.setAttribute('aria-label', label + ' for ' + contact.name);
      if (caption !== label) details.setAttribute('aria-description', caption);
      footer.append(details);
    }
    return footer;
  }

  function contactOptions(contact, onContactAction, onContactSettings, contactRuleLabel) {
    const controls = element('div', '', 'twin-directory-contact-actions');
    const email = emailField(contact, !onContactAction);
    if (email.value) {
      const reveal = element('details', '', 'twin-directory-email-reveal');
      const address = element('div', '', 'twin-directory-email-content');
      address.append(email.value);
      reveal.append(element('summary', email.label), address);
      controls.append(reveal);
    }
    if (onContactSettings) {
      const rules = action(contactRuleLabel?.(contact.key) || 'Outreach rules', () => onContactSettings(contact.key, rules), 'twin-directory-secondary-action');
      rules.setAttribute('aria-label', 'Outreach rules for ' + contact.name);
      rules.setAttribute('aria-description', rules.textContent);
      controls.append(rules);
    }
    const twin = contact.sample || onContactAction ? null : publicUrl(contact.twinUrl);
    if (twin) {
      const link = externalLink('Open Twin', twin, 'twin-directory-inline-twin');
      link.setAttribute('aria-label', 'Open Twin for ' + contact.name);
      controls.append(link);
    }
    return controls;
  }

  function contactCard(contact, onContact, onContactAction, onContactSettings, contactRuleLabel, unreadReply, onUpdate) {
    const item = element('li', '', 'twin-directory-card twin-directory-contact-row');
    const header = element('div', '', 'twin-directory-card-header');
    const archived = contact.archived || contact.progress?.stage === 'archived';
    const primary = !archived && onContactAction;
    const open = action('', () => (primary || onContact)(contact.key), 'twin-directory-contact-open');
    open.dataset.contactKey = contact.key;
    const verb = primary ? 'Ask Twin to contact ' : 'Open ';
    open.setAttribute('aria-label', verb + contact.name);
    const indicator = primary
      ? element('span', contact.contacted ? 'Message' : 'Contact with Twin', 'twin-directory-action-caption')
      : element('span', '', 'twin-directory-open-indicator');
    indicator.setAttribute('aria-hidden', 'true');
    open.append(identity(contact, true), indicator);
    if (!archived && unreadReply && onUpdate) {
      const portrait = open.querySelector('.twin-directory-initials');
      if (portrait) {
        const unread = action('', () => onUpdate(unreadReply), 'twin-unread-reply');
        unread.setAttribute('aria-label', 'Read latest unread reply from ' + contact.name);
        unread.append(portrait);
        header.append(unread);
        item.dataset.unreadReply = '';
      }
    }
    header.append(open);
    if (!archived && contact.contacted && contact.progress?.inConversation) {
      header.append(element('span', 'In conversation', 'twin-directory-status'));
    }
    item.append(header);

    const match = matchEvidence(contact);
    const facts = element('dl', '', 'twin-directory-facts');
    metadataField(facts, 'Match', matchField(contact, match.trigger));
    if (facts.childElementCount) item.append(facts);
    if (match.panel) item.append(match.panel);
    const update = outreachUpdate(contact, archived ? null : onContact);
    if (update) item.append(update);
    const footer = contactFooter(contact, archived ? null : onContact, onContactAction);
    if (footer.childElementCount) item.append(footer);
    const controls = contactOptions(contact, onContactAction, archived ? null : onContactSettings, contactRuleLabel);
    if (controls.childElementCount) item.append(controls);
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

  function unreadUpdates(root, updates, entries, onUpdate, disclosures, example) {
    if (!onUpdate) return;
    const active = new Map(entries.map(contact => [contact.key, contact]));
    const unread = updates.filter(update => !update.read && (example || !update.simulated) && active.has(update.key));
    if (!unread.length) return;
    const section = element('section', '', 'twin-directory-updates');
    const list = element('ul', '', 'twin-directory-update-list');
    list.setAttribute('aria-label', 'New outreach updates');
    for (const update of unread.slice(0, 3)) list.append(updateRow(update));
    section.append(element('h3', 'New outreach updates'), list);
    if (unread.length > 3) {
      const more = element('details', '', 'twin-directory-more-updates');
      const rest = element('ul', '', 'twin-directory-update-list');
      rest.append(...unread.slice(3).map(updateRow));
      const remaining = unread.length - 3;
      more.append(element('summary', `${remaining} more ${remaining === 1 ? 'update' : 'updates'}`), rest);
      more.open = Boolean(disclosures.updates);
      more.ontoggle = () => { if (more.isConnected) disclosures.updates = more.open; };
      section.append(more);
    }
    root.append(section);

    function updateRow(update) {
      const contact = active.get(update.key);
      const item = element('li');
      const button = action('', () => onUpdate(update), 'twin-directory-update');
      const title = element('span', '', 'twin-directory-update-title');
      title.append(element('strong', contact.name), element('span', update.title || update.text || 'New update'));
      if (update.title && update.text && update.title !== update.text) {
        title.append(element('small', update.text, 'twin-directory-update-note'));
      }
      button.append(title);
      const date = new Date(update.at);
      if (update.at && Number.isFinite(date.getTime())) {
        const time = element('time', dateFormat.format(date));
        time.dateTime = date.toISOString();
        button.append(time);
      }
      item.append(button);
      return item;
    }
  }

  function mount(body, { entries = [], publicTwins = [], tab = 'recommended', onTab, onContact, onContactAction, onContactSettings, contactRuleLabel, openContacts,
    openSearch, query = '', onQuery, channel = '', mode = 'contacts', goal = '', updates = [], onUpdate, example = false,
    disclosures = {}, contactedOnly = false, openLists, unreadReplies: additionalReplies = [] }) {
    const root = element('section', '', 'twin-directory');
    body.append(root);
    if (mode === 'twins') {
      mountTwins(root, entries, publicTwins, openContacts);
      return;
    }

    const buckets = { contacted: [], recommended: [] };
    const saved = [];
    const archived = [];
    const pending = [];
    for (const contact of entries) {
      if (contact.sample || contact.demo) continue;
      if (contact.archived || contact.progress?.stage === 'archived') archived.push(contact);
      else if (contact.contacted) buckets.contacted.push(contact);
      else if (contact.progress?.stage === 'draft') pending.push(contact);
      else if (contact.recommended) buckets.recommended.push(contact);
      else if (contact.savedForLater) saved.push(contact);
    }
    const onlySaved = saved.length > 0 && !buckets.contacted.length && !buckets.recommended.length && !pending.length;
    const labels = { contacted: 'Contacted', recommended: 'Recommended' };
    const cards = new Map();
    const unreadReplies = new Map();
    for (const update of [...updates, ...additionalReplies]) {
      if (update.read || !update.isReply || (!example && update.simulated)) continue;
      const previous = unreadReplies.get(update.key);
      if (!previous || (update.at || 0) > (previous.at || 0)) unreadReplies.set(update.key, update);
    }
    let activeTab = contactedOnly || tab === 'contacted' ? 'contacted' : 'recommended';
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
    searchWrap.hidden = !buckets.contacted.length && !buckets.recommended.length && !saved.length && !pending.length && !archived.length;
    if (!contactedOnly) controls.append(tabs);
    controls.append(searchWrap);
    const context = element('div', '', 'twin-directory-context');
    const currentGoal = element('div', '', 'twin-directory-current-goal');
    currentGoal.append(element('span', onContactAction ? 'Recommended for' : 'Who you’re looking for'), element('p', goal));
    context.append(currentGoal);
    const results = element('div', '', 'twin-directory-results');
    const searchStatus = element('span', '', 'twin-directory-visually-hidden');
    searchStatus.setAttribute('role', 'status');
    unreadUpdates(root, updates, entries.filter(contact => !contact.sample && !contact.demo
      && !contact.archived && contact.progress?.stage !== 'archived'), onUpdate, disclosures, example);
    root.append(context, controls, searchStatus, results);
    const collections = [];
    addCollection('Saved for later', 'saved', 'filteredSaved', saved, onlySaved);
    addCollection('Archived', 'archived', 'filteredArchived', archived);

    function addCollection(label, key, filterKey, contacts, initiallyOpen = false) {
      if (!contacts.length) return;
      const group = element('details', '', 'twin-directory-saved');
      const list = contactList(label, []);
      const count = element('span', '', 'twin-directory-saved-count');
      const summary = element('summary');
      summary.append(element('span', label), count);
      group.append(summary, list);
      group.ontoggle = () => {
        if (!group.isConnected) return;
        if (search.value.trim()) disclosures[filterKey] = group.open;
        else disclosures[key] = group.open;
      };
      root.append(group);
      collections.push({ key, filterKey, initiallyOpen, group, list, count, contacts, label });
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
        if (!cards.has(contact.key)) cards.set(contact.key, contactCard(contact, onContact, onContactAction, onContactSettings, contactRuleLabel, unreadReplies.get(contact.key), onUpdate));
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
      const pendingMatches = pending.filter(matchSearch);
      for (const [id, control] of tabButtons) {
        const total = filtered[id].length;
        control.setAttribute('aria-pressed', String(id === activeTab));
        const progress = id === 'contacted' && pendingMatches.length ? `, ${pendingMatches.length} pending` : '';
        control.setAttribute('aria-description', `${total} ${total === 1 ? 'contact' : 'contacts'}${progress}`);
        control.lastElementChild.textContent = String(total);
      }
      const visible = filtered[activeTab];
      if (activeTab === 'recommended') visible.sort((a, b) => (b.match?.supported || 0) - (a.match?.supported || 0));
      const collectionMatches = [];
      for (const { key, filterKey, initiallyOpen, group, list, count, contacts, label } of collections) {
        const matches = contacts.filter(matchSearch);
        group.hidden = !matches.length;
        group.open = searchTerm ? disclosures[filterKey] ?? true : disclosures[key] ?? initiallyOpen;
        count.textContent = String(matches.length);
        populateCards(list, matches);
        if (matches.length) collectionMatches.push(`${matches.length} in ${label}`);
        if (!searchTerm) delete disclosures[filterKey];
      }
      const countLabel = `${visible.length} ${visible.length === 1 ? 'result' : 'results'} in ${labels[activeTab]}.`;
      const collectionLabel = collectionMatches.length ? ` ${collectionMatches.join(', ')}.` : '';
      const pendingLabel = pendingMatches.length ? ` ${pendingMatches.length} pending outreach.` : '';
      const otherTab = activeTab === 'contacted' ? 'recommended' : 'contacted';
      const otherCount = contactedOnly ? 0 : filtered[otherTab].length + (otherTab === 'contacted' ? pendingMatches.length : 0);
      const otherLabel = otherCount ? ` ${otherCount} in ${labels[otherTab]}.` : '';
      searchStatus.textContent = searchTerm ? countLabel + otherLabel + pendingLabel + collectionLabel : '';
      const showPending = activeTab === 'contacted' && pendingMatches.length > 0;
      if (visible.length || showPending) {
        results.replaceChildren();
        if (visible.length && contactedOnly) {
          const groups = new Map();
          for (const contact of visible) {
            const date = new Date(contact.lastRecord?.at);
            const key = Number.isFinite(date.getTime()) ? date.toLocaleDateString('en-US', {year:'numeric', month:'short', day:'numeric'}) : 'Earlier';
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(contact);
          }
          for (const [date, contacts] of groups) {
            results.append(element('h3', date, 'contact-list-date'), contactList('Contacts · ' + date, contacts));
          }
        } else if (visible.length) results.append(contactList(labels[activeTab] + ' contacts', visible));
        if (showPending) {
          const queue = element('section', '', 'twin-directory-pending');
          const title = element('h3', 'Pending outreach');
          const count = element('span', String(pendingMatches.length), 'twin-directory-saved-count');
          count.setAttribute('aria-hidden', 'true');
          title.append(count);
          queue.append(title, contactList('Pending outreach', pendingMatches));
          results.append(queue);
        }
        return;
      }
      function openTab(id) {
        const button = tabButtons.get(id);
        button.focus();
        button.click();
      }
      if ((searchTerm && collectionMatches.length) || (!searchTerm && onlySaved && activeTab === 'recommended')) {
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
          contactedOnly ? 'Browse people lists' : 'View recommendations', contactedOnly ? openLists : () => openTab('recommended'));
      } else if (pendingMatches.length) {
        empty = emptyState('Your outreach is in progress', 'Review drafts and scheduled messages under Contacted.',
          'View pending outreach', () => openTab('contacted'));
      } else {
        empty = emptyState(channel ? `No ${channel} recommendations yet` : 'No recommendations yet',
          'Describe who you’d like to meet.', goal ? 'Try another search' : 'Find people', openSearch);
      }
      results.replaceChildren(empty);
    }

    drawList();
  }

  window.TwinContactDirectory = Object.freeze({ mount });
})();
