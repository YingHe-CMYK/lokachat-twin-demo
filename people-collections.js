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

  function mountList(root, collection) {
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
      if (focus.length) {
        const tags = element('ul', '', 'collection-focus-areas');
        tags.setAttribute('aria-label', 'Investment focus');
        for (const topic of focus) {
          const tag = element('li', topic.label);
          tag.title = topic.original;
          tags.append(tag);
        }
        words.append(tags);
      }
      if (collection.ranked) {
        row.value = entry.rank;
        const rank = element('small', String(entry.rank), 'collection-entry-rank');
        rank.setAttribute('aria-label', 'Rank ' + entry.rank);
        row.append(rank);
      }
      row.append(entryMark(entry), words);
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
    root.replaceChildren(intro, controls, count, list);
    root.scrollTop = 0;
    filterRows();
  }

  window.TwinPeopleListView = { mount, mountList };
})();
