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
      image.referrerPolicy = 'no-referrer';
      image.addEventListener('load', () => { image.dataset.loaded = 'true'; }, { once: true });
      image.addEventListener('error', () => image.remove(), { once: true });
      image.src = entry.avatar;
      mark.append(image);
    }
    return mark;
  }

  function externalLink(label, url, className = '') {
    const link = element('a', label, className);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(element('span', ' ↗', 'collection-link-arrow'));
    link.lastChild.setAttribute('aria-hidden', 'true');
    return link;
  }

  function mount(root, { openList, searchPeople, changeCategory }) {
    const collections = window.TwinPeopleCollections;
    root.classList.add('find-collections');

    const heading = element('h1', 'Find people');
    heading.tabIndex = -1;
    const form = element('form', '', 'collection-search');
    const request = element('input');
    request.type = 'search';
    request.required = true;
    request.maxLength = 360;
    request.placeholder = 'Who are you looking for?';
    request.setAttribute('aria-label', request.placeholder);
    const submit = element('button', 'Search');
    submit.type = 'submit';
    form.append(request, submit);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const value = request.value.trim();
      if (value) searchPeople(value);
      else request.focus();
    });

    const section = element('section', '', 'collection-browse');
    const sectionHeading = element('h2', 'Explore lists');
    sectionHeading.id = 'peopleCollectionsHeading';
    section.setAttribute('aria-labelledby', sectionHeading.id);
    const filters = element('div', '', 'collection-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'List categories');
    const grid = element('ul', '', 'collection-grid');
    grid.setAttribute('aria-label', 'Curated lists');

    function showCards() {
      for (const filter of filters.children) {
        filter.setAttribute('aria-pressed', String(filter.textContent === activeCategory));
      }
      const visible = activeCategory === 'All' ? collections : collections.filter(list => list.category === activeCategory);
      grid.replaceChildren(...visible.map(collection => {
        const item = element('li');
        const card = element('button', '', 'collection-card');
        card.type = 'button';
        card.dataset.collection = collection.id;
        card.setAttribute('aria-controls', 'peopleWorkspace');
        card.setAttribute('aria-expanded', 'false');
        card.setAttribute('aria-label', 'View ' + collection.title);
        card.addEventListener('click', () => openList(collection));
        const title = element('strong', collection.title, 'collection-card-title');
        const preview = element('span', '', 'collection-mark-stack');
        preview.append(...collection.entries.slice(0, 4).map(entryMark));
        const footer = element('span', '', 'collection-card-footer');
        footer.append(preview, element('span', 'View list ↗', 'collection-card-action'));
        card.append(element('span', collection.category, 'collection-category'), title,
          element('span', collection.description, 'collection-description'), footer);
        item.append(card);
        return item;
      }));
    }

    for (const category of categories) {
      if (category !== 'All' && !collections.some(list => list.category === category)) continue;
      const filter = element('button', category);
      filter.type = 'button';
      filter.addEventListener('click', () => {
        activeCategory = category;
        showCards();
        changeCategory(category);
      });
      filters.append(filter);
    }
    section.append(sectionHeading, filters, grid);
    root.append(heading, form, section);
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
    identity.append(entryMark(entry), heading);
    detail.append(element('p', 'Rank ' + entry.rank, 'collection-investor-rank'), identity, investmentTags(entry.focus));

    const firmLinks = element('div', '', 'collection-contact-links');
    if (research?.site) firmLinks.append(externalLink('Firm website', research.site));
    if (research?.apply) firmLinks.append(externalLink(research.applyLabel || 'Apply for funding', research.apply));
    if (firmLinks.childElementCount) detail.append(firmLinks);

    const person = research?.person;
    if (person) {
      const card = element('section', '', 'collection-investor-contact');
      card.append(element('h4', 'Who to contact'));
      const body = element('div', '', 'collection-contact-identity');
      const name = element('div');
      name.append(element('strong', person.name), element('p', person.role, 'collection-contact-role'));
      body.append(entryMark(person), name);
      card.append(body, element('p', person.reason, 'collection-contact-reason'));
      const links = element('div', '', 'collection-contact-links');
      if (person.profile) links.append(externalLink('Role source', person.profile));
      if (person.linkedin) links.append(externalLink('LinkedIn', person.linkedin));
      if (person.evidence && person.evidence !== person.profile) links.append(externalLink('Investment evidence', person.evidence));
      if (links.childElementCount) card.append(links);
      if (!person.linkedin) card.append(element('p', 'A public LinkedIn profile could not be verified.', 'collection-contact-note'));
      if (research.email?.kind === 'direct') {
        card.append(contactEmail(research.email));
      } else {
        card.append(element('p', 'No public direct email verified.', 'collection-contact-note'));
      }
      card.append(outreachButton(entry, research, 'person', startOutreach, isSaved));
      detail.append(card);
    } else {
      detail.append(element('p', 'A matching investment contact could not be verified.', 'collection-contact-note'));
    }

    if (research?.email?.kind === 'team') {
      const route = element('section', '', 'collection-investor-contact');
      route.append(element('h4', 'Firm contact'), contactEmail(research.email),
        outreachButton(entry, research, 'team', startOutreach, isSaved));
      detail.append(route);
    }
    if (research?.note) detail.append(element('p', research.note, 'collection-contact-note'));
    return detail;
  }

  function contactEmail(email) {
    const route = element('div', '', 'collection-public-email');
    const title = email.kind === 'direct' ? 'Public work email' : 'Firm email';
    const address = element('a', email.address);
    address.href = 'mailto:' + email.address;
    route.append(element('span', title), address, externalLink('Email source', email.source));
    return route;
  }

  function outreachButton(entry, research, target, startOutreach, isSaved) {
    const saved = isSaved(entry, research, target);
    const label = target === 'team' ? (saved ? 'Review draft to firm' : 'Add firm & draft')
      : (saved ? 'Review draft with Twin' : 'Add contact & draft with Twin');
    const action = element('button', label, 'people-button primary collection-outreach-button');
    action.type = 'button';
    action.addEventListener('click', () => startOutreach(entry, research, target));
    return action;
  }

  function mountList(root, collection, { startOutreach, isSaved, detailChanged }) {
    const browse = element('div');
    let detail = null;
    let previousItem;
    let previousScroll = 0;
    const intro = element('div', '', 'collection-list-intro');
    const title = element('h3', collection.title);
    const description = element('p', collection.source.note || collection.description);
    intro.append(title, description, externalLink(collection.source.label, collection.source.url, 'collection-source'));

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
      for (const [original, label] of topics) focusFilter.add(new Option(label, original));
      controls.append(focusFilter);
    }
    const count = element('p', '', 'collection-result-count');
    count.setAttribute('role', 'status');
    const list = element('ol', '', 'collection-result-list');
    list.setAttribute('aria-label', collection.title);
    const rows = collection.entries.map(entry => {
      const row = element('li', '', 'collection-entry');
      const words = element('div', '', 'collection-entry-text');
      words.append(entry.url ? externalLink(entry.name, entry.url) : element('strong', entry.name));
      if (entry.detail) words.append(element('small', entry.detail));
      if (entry.metric) words.append(element('small', entry.metric, 'collection-entry-metric'));
      const focus = entry.focus || [];
      if (focus.length) words.append(investmentTags(focus));
      if (collection.ranked) {
        row.value = entry.rank;
        const rank = element('small', String(entry.rank), 'collection-entry-rank');
        rank.setAttribute('aria-label', 'Rank ' + entry.rank);
        const open = element('button', '', 'collection-entry-open');
        open.type = 'button';
        open.setAttribute('aria-label', 'View contacts at ' + entry.name);
        const chevron = element('span', '›', 'collection-entry-chevron');
        chevron.setAttribute('aria-hidden', 'true');
        open.append(rank, entryMark(entry), words, chevron);
        open.addEventListener('click', () => {
          previousItem = open;
          previousScroll = root.scrollTop;
          detail = investorDetail(entry, window.TwinInvestorContacts?.[entry.rank], startOutreach, isSaved);
          root.replaceChildren(detail);
          root.scrollTop = 0;
          detailChanged();
          detail.querySelector('h3').focus({ preventScroll: true });
        });
        row.append(open);
      } else {
        row.append(entryMark(entry), words);
      }
      list.append(row);
      const fields = [entry.name, entry.detail, entry.metric, ...focus.flatMap(topic => [topic.label, topic.original])];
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
      count.textContent = matches === 0 ? 'No matches in this list' : matches === rows.length
        ? `${rows.length} ${collection.ranked ? 'investors' : 'entries'}`
        : `${matches} of ${rows.length} entries`;
    }

    search.addEventListener('input', filterRows);
    focusFilter.addEventListener('change', filterRows);
    browse.append(intro, controls, count, list);
    root.replaceChildren(browse);
    root.scrollTop = 0;
    filterRows();
    return {
      showingDetail: () => Boolean(detail),
      back: () => {
        if (!detail) return false;
        detail = null;
        root.replaceChildren(browse);
        root.scrollTop = previousScroll;
        detailChanged();
        previousItem?.focus({ preventScroll: true });
        return true;
      }
    };
  }

  window.TwinPeopleListView = { mount, mountList };
})();
