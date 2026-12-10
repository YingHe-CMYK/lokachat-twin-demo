/* One explicit preference for ranking people who meet the search requirements. */
(() => {
  const choices = {
    fit: {
      label: 'Closest to the work',
      detail: 'Their role puts them directly on the work.',
      inference: 'I’ll take that as a preference for a documented role that fits the work. I’ll use it to break ties.',
      explanation: 'Ties favor a documented role relevant to the search.'
    },
    warm: {
      label: 'A connection I can start with',
      detail: 'I know them or have a named introduction.',
      inference: 'I’ll take that as a preference for a known contact or named introduction. I’ll use it to break ties.',
      explanation: 'Ties favor a known contact or named introduction.'
    },
    auto: {
      label: 'Choose for me',
      inference: 'I’ll rank people by how well the available evidence supports your request.',
      explanation: ''
    }
  };
  let nextQuestionId = 0;

  function optionFor(choice) {
    return typeof choice === 'string' && Object.hasOwn(choices, choice) ? choices[choice] : null;
  }

  function explanation(choice) {
    return optionFor(choice)?.explanation || '';
  }

  const clean = value => typeof value === 'string' ? value.normalize('NFKC').trim().toLowerCase() : '';

  function score(choice, row) {
    if (!row?.review?.matches || row.sample || !row.review.checks?.some(check => check.state === 'supported')) return 0;
    if (choice === 'warm') return Number(row.knownContact === true || Boolean(clean(row.introVia)));
    if (choice !== 'fit') return 0;
    const role = clean(row.role);
    if (!role) return 0;
    const roleSupportsRequest = row.review.checks.some(check => check.state === 'supported' && clean(check.evidence) === role);
    if (!roleSupportsRequest) return 0;
    return row.roleSource ? 2 : 1;
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function action(label, className, handler) {
    const button = element('button', className, label);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }

  function mount(root, { goal, choice, onChoose, onContinue } = {}) {
    const section = element('section', 'twin-search-judgment');
    const sentence = element('p', 'twin-judgment-sentence');
    const controls = element('div', 'twin-judgment-controls');
    const id = 'twin-judgment-' + ++nextQuestionId;
    const organization = typeof goal?.organization === 'string' ? goal.organization.trim() : '';
    const scope = organization && organization.length <= 75 ? ' at ' + organization : '';
    const prompt = 'If two people' + scope + ' meet your requirements, who should I show first?';
    let selection = optionFor(choice) ? choice : null;

    section.setAttribute('aria-labelledby', id);
    sentence.id = id;
    sentence.tabIndex = -1;
    section.append(sentence, controls);
    root.append(section);

    function select(value) {
      selection = value;
      showAnswer();
      onChoose?.(value);
      sentence.focus({ preventScroll: true });
    }

    function showQuestion() {
      sentence.textContent = prompt;
      const alternatives = element('div', 'twin-judgment-choices');
      for (const value of ['fit', 'warm']) {
        const { label, detail } = choices[value];
        const option = action('', 'twin-judgment-choice', () => select(value));
        const detailId = id + '-' + value;
        option.setAttribute('aria-label', label);
        option.setAttribute('aria-describedby', detailId);
        const description = element('span', 'twin-judgment-detail', detail);
        description.id = detailId;
        option.append(element('strong', '', label), description);
        alternatives.append(option);
      }
      const automatic = action(choices.auto.label, 'twin-judgment-text', () => select('auto'));
      controls.replaceChildren(alternatives, automatic);
    }

    function showAnswer() {
      sentence.textContent = choices[selection].inference;
      const actions = element('div', 'twin-judgment-actions');
      if (onContinue) {
        actions.append(action('Apply to search', 'twin-judgment-primary', () => onContinue(selection)));
      }
      const revise = action('Change answer', 'twin-judgment-text', () => {
        showQuestion();
        sentence.focus({ preventScroll: true });
      });
      actions.append(revise);
      controls.replaceChildren(actions);
    }

    if (selection) showAnswer();
    else showQuestion();
    return section;
  }

  function preferenceFromMemory(entries) {
    for (const entry of [...entries].reverse()) {
      if (entry.name !== 'Taught by you') continue;
      const text = clean(entry.text);
      if (/^(?:我想)?先走(?:已有的)?引荐关系[。！]?$/.test(text)) return 'warm';
      if (/^(?:我想)?先见直接负责的人[。！]?$/.test(text)) return 'fit';
      if (/^(?:prioriti[sz]e|prefer) (?:my )?(?:existing|known) contacts\b|^(?:找人时[，,\s]*)?优先(?:找|考虑)?(?:我)?(?:已认识的人|已有联系人|熟人)/u.test(text)) return 'warm';
      if (/^(?:prioriti[sz]e|prefer) (?:the )?people (?:closest to|directly doing) the work\b|^(?:找人时[，,\s]*)?优先(?:找|考虑)?(?:直接做这项工作的人|直接负责的人)/u.test(text)) return 'fit';
      if (/^rank (?:people|results) by relevance\b|^(?:找人时[，,\s]*)?按相关性排序/u.test(text)) return 'auto';
    }
    return '';
  }

  function rank(rows, choice) {
    const relevance = row => row.review?.score || 0;
    return [...rows].sort((a, b) => relevance(b) - relevance(a) || score(choice, b) - score(choice, a));
  }

  window.TwinSearchJudgment = Object.freeze({ mount, score, explanation, preferenceFromMemory, rank });
})();
