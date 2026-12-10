(() => {
  const categories = ['All', 'Investors', 'Partners', 'Project teams'];
  let activeCategory = 'All';

  function element(tag, text = '', className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
  }

  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  }

  function entryMark(entry) {
    const mark = element('span', entry.mark || initials(entry.name), 'collection-mark');
    mark.setAttribute('aria-hidden', 'true');
    if (entry.avatar) {
      const image = element('img');
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
      if (entry.avatarCrop) {
        image.style.setProperty('object-view-box', entry.avatarCrop);
        if (!image.style.getPropertyValue('object-view-box')) image.style.objectPosition = 'center 34%';
      }
      image.addEventListener('load', () => { image.dataset.loaded = 'true'; }, { once: true });
      image.addEventListener('error', () => image.remove(), { once: true });
      image.src = entry.avatar;
      mark.append(image);
    }
    return mark;
  }

  function renderRecent(root, searches, onResumeSearch) {
    if (!searches.length || typeof onResumeSearch !== 'function') return;
    const recent = element('details', '', 'collection-recent');
    const summary = element('summary', 'Recent searches', 'collection-recent-toggle');
    const records = element('ul', '', 'collection-recent-records');
    for (const search of searches.slice(0, 5)) {
      const item = element('li');
      const button = element('button', '', 'collection-recent-search');
      button.type = 'button';
      button.append(element('span', search.request, 'collection-recent-query'));
      if (Number.isInteger(search.resultCount)) {
        const count = search.resultCount
          ? search.resultCount + (search.resultCount === 1 ? ' person' : ' people') : 'No matches';
        button.append(element('span', count, 'collection-recent-meta'));
      }
      button.addEventListener('click', () => onResumeSearch(search.id));
      item.append(button);
      records.append(item);
    }
    recent.append(summary, records);
    root.append(recent);
  }

  function mount(root, { openList, changeCategory, recentSearches = [], onResumeSearch, onBack, featured = false }) {
    const collections = window.TwinPeopleCollections;
    root.classList.add('find-collections');
    const header = element('header', '', 'collection-page-header');
    if (onBack) {
      const back = element('button', '', 'collection-back');
      back.type = 'button';
      const arrow = element('span', '←');
      arrow.setAttribute('aria-hidden', 'true');
      back.append(arrow, document.createTextNode('Back to Contacts'));
      back.addEventListener('click', onBack);
      header.append(back);
    }
    const heading = element(featured ? 'h2' : 'h1', 'People lists');
    heading.tabIndex = -1;
    header.append(heading);
    root.append(header);
    if (!featured) renderRecent(root, recentSearches, onResumeSearch);

    const section = element('section', '', 'collection-browse');
    section.setAttribute('aria-label', 'Curated people lists');
    const filters = element('div', '', 'collection-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'List categories');
    const grid = element('ul', '', 'collection-grid');
    grid.setAttribute('role', 'list');
    grid.setAttribute('aria-label', 'Curated lists');

    function showCards() {
      for (const filter of filters.children) {
        filter.setAttribute('aria-pressed', String(filter.textContent === activeCategory));
      }
      const visible = featured || activeCategory === 'All' ? collections : collections.filter(list => list.category === activeCategory);
      grid.replaceChildren(...visible.map(collection => {
        const item = element('li');
        const card = element('button', '', 'collection-card');
        card.type = 'button';
        card.dataset.collection = collection.id;
        card.setAttribute('aria-controls', 'peopleWorkspace');
        card.setAttribute('aria-expanded', 'false');
        card.setAttribute('aria-label', 'View ' + collection.title);
        card.addEventListener('click', () => {
          openList(collection);
          if (!card.getClientRects().length) return;
          card.scrollIntoView({ block: 'nearest' });
        });
        const title = element('strong', collection.title, 'collection-card-title');
        const preview = element('span', '', 'collection-mark-stack');
        for (const entry of collection.entries.slice(0, 4)) {
          const person = collection.ranked ? window.TwinInvestorContacts?.[entry.rank]?.person : null;
          preview.append(entryMark(person?.avatarSource ? person : entry));
        }
        const footer = element('span', '', 'collection-card-footer');
        const action = element('span', 'View list', 'collection-card-action');
        action.append(element('span', '›', 'collection-card-chevron'));
        action.lastChild.setAttribute('aria-hidden', 'true');
        footer.append(preview, action);
        card.append(element('span', collection.category, 'collection-category'), title,
          element('span', collection.description, 'collection-description'), footer);
        item.append(card);
        return item;
      }));
    }

    if (!featured) for (const category of categories) {
      if (category !== 'All' && !collections.some(list => list.category === category)) continue;
      const filter = element('button', category);
      filter.type = 'button';
      filter.addEventListener('click', () => {
        activeCategory = category;
        showCards();
        changeCategory?.(category);
      });
      filters.append(filter);
    }
    if (!featured) section.append(filters);
    section.append(grid);
    root.append(section);
    showCards();
  }

  function investmentTags(focus) {
    const tags = element('ul', '', 'collection-focus-areas');
    tags.setAttribute('aria-label', 'Investment focus');
    for (const topic of focus) {
      const tag = element('li', topic.label);
      tag.title = topic.original;
      tags.append(tag);
    }
    return tags;
  }

  function investorDetail(entry, research, startOutreach, isSaved) {
    const detail = element('section', '', 'collection-investor-detail');
    const heading = element('h3', entry.name);
    heading.tabIndex = -1;
    heading.id = 'collectionInvestorHeading';
    detail.setAttribute('aria-labelledby', heading.id);
    const identity = element('div', '', 'collection-investor-identity');
    const firmName = element('div');
    firmName.append(heading, element('p', 'Rank ' + entry.rank, 'collection-investor-rank'));
    identity.append(entryMark(entry), firmName);
    detail.append(identity, investmentTags(entry.focus));

    const person = research?.person;
    if (person) {
      const card = element('section', '', 'collection-investor-contact');
      card.append(element('h4', 'Who to contact'));
      const body = element('div', '', 'collection-contact-identity');
      const name = element('div');
      name.append(element('strong', person.name), element('p', person.role, 'collection-contact-role'));
      body.append(entryMark(person), name);
      card.append(body, element('p', person.reason, 'collection-contact-reason'));
      card.append(outreachButton(entry, research, 'person', startOutreach, isSaved));
      detail.append(card);
    } else {
      detail.append(element('p', 'A matching investment contact could not be verified.', 'collection-contact-note'));
    }

    if (research?.email?.kind === 'team') {
      const route = element('section', '', 'collection-investor-contact');
      route.append(element('h4', 'Firm contact'),
        outreachButton(entry, research, 'team', startOutreach, isSaved));
      detail.append(route);
    }
    if (research?.note) detail.append(element('p', research.note, 'collection-contact-note'));
    return detail;
  }

  function addButton(name, start, wasSent) {
    const action = element('button', '', 'people-button collection-outreach-button');
    action.type = 'button';
    const icon = element('span', '', 'collection-add-icon');
    icon.setAttribute('aria-hidden', 'true');
    action.append(icon);
    action.refreshStatus = () => {
      const sent = wasSent();
      icon.textContent = sent ? '✓' : '+';
      action.title = sent ? 'Added to Contacts' : 'Add to Contacts with Twin';
      action.setAttribute('aria-label', (sent ? 'Added ' : 'Add ') + name);
      action.disabled = sent;
    };
    action.onclick = () => {
      start();
      action.refreshStatus();
    };
    action.refreshStatus();
    return action;
  }

  function outreachButton(entry, research, target, startOutreach, wasInvestorContacted) {
    const name = target === 'person' ? research.person.name : entry.name + ' team';
    const action = addButton(name, () => startOutreach(entry, research, target),
      () => wasInvestorContacted(entry, research, target));
    action.dataset.target = target;
    return action;
  }

  function mountList(root, collection, { startOutreach, isSaved, detailChanged, catalogContact, startCatalogOutreach, wasCatalogContacted, schedule }) {
    const browse = element('div');
    let detail = null;
    let selectedEntry;
    let selectedResearch;
    let outreachReturn;
    let previousItem;
    let previousScroll = 0;
    const intro = element('div', '', 'collection-list-intro');
    const title = element('h3', collection.title);
    const description = element('p', collection.source.note || collection.description);
    intro.append(title, description);
    if (schedule) intro.prepend(schedule(collection));

    const search = element('input', '', 'collection-list-search');
    search.type = 'search';
    search.placeholder = 'Search this list';
    search.setAttribute('aria-label', search.placeholder);
    const topics = new Map(collection.entries.flatMap(entry =>
      (entry.focus || []).map(topic => [topic.original, topic.label])
    ));
    const controls = element('div', '', 'collection-list-controls');
    controls.append(search);
    const focusFilter = element('select', '', 'collection-focus-filter');
    if (topics.size) {
      focusFilter.setAttribute('aria-label', 'Investment focus');
      focusFilter.add(new Option('All focus areas', ''));
      for (const [original, label] of [...topics].sort((a, b) => a[1].localeCompare(b[1]))) {
        focusFilter.add(new Option(label, original));
      }
      controls.append(focusFilter);
    }
    const count = element('p', '', 'collection-result-count');
    count.setAttribute('role', 'status');
    const clear = element('button', 'Clear filters', 'collection-clear');
    clear.type = 'button';
    clear.hidden = true;
    const summary = element('div', '', 'collection-list-summary');
    summary.append(count, clear);
    const list = element('ol', '', 'collection-result-list');
    list.setAttribute('role', 'list');
    list.setAttribute('aria-label', collection.title);
    const rows = collection.entries.map(entry => {
      const row = element('li', '', 'collection-entry');
      const words = element('div', '', 'collection-entry-text');
      const person = entry.contactId && catalogContact?.(entry);
      words.append(element('strong', entry.name));
      if (entry.detail) words.append(element('small', entry.detail));
      if (entry.metric) words.append(element('small', entry.metric, 'collection-entry-metric'));
      const facts = !collection.ranked && window.TwinCollectionFacts?.[entry.name];
      if (facts?.length) {
        const fields = element('dl', '', 'collection-entry-facts');
        for (const [label, value] of facts) fields.append(element('dt', label), element('dd', value));
        words.append(fields);
      }
      const focus = entry.focus || [];
      const tags = focus.length ? investmentTags(focus) : null;
      if (tags) words.append(tags);
      if (collection.ranked) {
        const research = window.TwinInvestorContacts?.[entry.rank];
        const investor = research?.person;
        if (investor) {
          words.append(element('small', [investor.name, investor.role].filter(Boolean).join(' · ')));
          if (investor.reason) words.append(element('small', investor.reason, 'collection-entry-evidence'));
        } else {
          words.append(element('small', research?.email?.kind === 'team' ? 'Firm contact available' : 'No verified contact'));
        }
        row.value = entry.rank;
        const rank = element('small', String(entry.rank), 'collection-entry-rank');
        rank.id = `collection-entry-rank-${entry.rank}`;
        rank.setAttribute('aria-label', 'Rank ' + entry.rank);
        const open = element('button', '', 'collection-entry-open');
        open.type = 'button';
        open.setAttribute('aria-label', 'View contacts at ' + entry.name);
        if (tags) tags.id = `collection-entry-focus-${entry.rank}`;
        open.setAttribute('aria-describedby', tags ? `${rank.id} ${tags.id}` : rank.id);
        const chevron = element('span', '›', 'collection-entry-chevron');
        chevron.setAttribute('aria-hidden', 'true');
        open.append(rank, entryMark(investor || entry), words, chevron);
        open.addEventListener('click', () => {
          previousItem = open;
          previousScroll = root.scrollTop;
          selectedEntry = entry;
          selectedResearch = window.TwinInvestorContacts?.[entry.rank];
          detail = investorDetail(selectedEntry, selectedResearch, (firm, research, target) => {
            outreachReturn = { target, scrollTop: root.scrollTop };
            startOutreach(firm, research, target);
          }, isSaved);
          root.replaceChildren(detail);
          root.scrollTop = 0;
          detailChanged();
          detail.querySelector('h3').focus({ preventScroll: true });
        });
        row.append(open);
        if (investor || research?.email?.kind === 'team') {
          const contact = outreachButton(entry, research, investor ? 'person' : 'team', (firm, evidence, target) => {
            previousItem = contact;
            outreachReturn = { scrollTop: root.scrollTop };
            return startOutreach(firm, evidence, target);
          }, isSaved);
          row.append(contact);
        }
      } else if (person) {
        const open = element('button', '', 'collection-entry-open');
        open.type = 'button';
        open.setAttribute('aria-label', 'View ' + person.name);
        open.append(entryMark(entry), words, element('span', '›', 'collection-entry-chevron'));
        open.addEventListener('click', () => {
          previousItem = open;
          previousScroll = root.scrollTop;
          const heading = element('h3', person.name);
          heading.tabIndex = -1;
          const action = addButton(person.name, () => {
            outreachReturn = { scrollTop: root.scrollTop };
            startCatalogOutreach(person);
          }, () => wasCatalogContacted(person));
          detail = element('section', '', 'collection-investor-detail');
          detail.append(heading, element('p', entry.detail, 'collection-contact-role'),
            element('p', person.evidence, 'collection-contact-reason'), action);
          root.replaceChildren(detail);
          root.scrollTop = 0;
          detailChanged();
          heading.focus({ preventScroll: true });
        });
        const contact = addButton(person.name, () => {
          previousItem = contact;
          outreachReturn = { scrollTop: root.scrollTop };
          startCatalogOutreach(person);
        }, () => wasCatalogContacted(person));
        row.append(open, contact);
      } else {
        row.append(entryMark(entry), words);
      }
      list.append(row);
      const fields = [entry.name, entry.detail, entry.metric, words.textContent, ...focus.flatMap(topic => [topic.label, topic.original])];
      return { row, focus, searchable: fields.filter(Boolean).join(' ').toLocaleLowerCase() };
    });

    function filterRows() {
      const query = search.value.trim().split(/\s+/).map(part => part.toLocaleLowerCase());
      let matches = 0;
      const selectedFocus = focusFilter.value;
      for (const { row, focus, searchable } of rows) {
        const matchesTopic = !selectedFocus || focus.some(topic => topic.original === selectedFocus);
        row.hidden = !matchesTopic || !query.every(word => searchable.includes(word));
        if (!row.hidden) matches++;
      }
      const unit = collection.ranked ? 'investors' : 'entries';
      const result = matches === 0 ? 'No matches in this list' : matches === rows.length
        ? `${rows.length} ${unit}` : `${matches} of ${rows.length} ${unit}`;
      if (count.textContent !== result) count.textContent = result;
      clear.hidden = !search.value && !selectedFocus;
      list.hidden = matches === 0;
    }

    search.addEventListener('input', filterRows);
    focusFilter.addEventListener('change', filterRows);
    clear.addEventListener('click', () => {
      search.value = '';
      if (topics.size) focusFilter.value = '';
      filterRows();
      search.focus();
    });
    browse.append(intro, controls, summary, list);
    root.replaceChildren(browse);
    root.scrollTop = 0;
    filterRows();
    return {
      showingDetail: () => Boolean(detail),
      refresh: ({ restoreFocus = false } = {}) => {
        const visible = detail || browse;
        for (const action of visible.querySelectorAll('.collection-outreach-button')) action.refreshStatus();
        if (!outreachReturn) return false;
        const { target, scrollTop } = outreachReturn;
        outreachReturn = null;
        root.scrollTop = scrollTop;
        const action = restoreFocus && visible.querySelector(target
          ? `.collection-outreach-button[data-target="${target}"]` : '.collection-outreach-button');
        if (action) action.focus({ preventScroll: true });
        return Boolean(action);
      },
      back: () => {
        if (!detail) return false;
        detail = null;
        outreachReturn = null;
        root.replaceChildren(browse);
        for (const action of browse.querySelectorAll('.collection-outreach-button')) action.refreshStatus();
        root.scrollTop = previousScroll;
        detailChanged();
        previousItem?.focus({ preventScroll: true });
        return true;
      }
    };
  }

  window.TwinPeopleListView = { mount, mountList };
})();
