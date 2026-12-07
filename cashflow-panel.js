/* The Cash Flow Exchange shortlist and project reports share the Twin workspace. */
(() => {
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, action, className = 'cashflow-button') {
    const control = element('button', text, className);
    control.type = 'button';
    control.addEventListener('click', action);
    return control;
  }

  function heading(text) {
    const title = element('h3', text, 'cashflow-title');
    title.tabIndex = -1;
    return title;
  }

  function catalogName(origin) {
    return { exchange: 'Public Exchange catalog', snapshot: 'Exchange directory snapshot' }[origin] || 'Sample catalog';
  }

  function briefForm(profile, onBrief, hasMatches) {
    const form = element('form', '', 'cashflow-brief');
    const label = element('label', 'What are you looking for in a project?');
    const input = element('textarea');
    input.rows = 2;
    input.maxLength = 360;
    input.value = profile.brief || '';
    input.placeholder = 'Describe the sector, revenue model, or priorities that matter to you';
    const submit = element('button', hasMatches ? 'Update matches' : 'Find matches', 'cashflow-button cashflow-primary');
    submit.type = 'submit';
    submit.disabled = !input.value.trim();
    input.addEventListener('input', () => {
      submit.disabled = !input.value.trim() && !profile.brief;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      onBrief(input.value.trim());
    });
    label.append(input);
    form.append(label, submit);
    if (!hasMatches) return form;
    const details = element('details', '', 'cashflow-refine');
    details.append(element('summary', 'Refine matches'), form);
    return details;
  }

  function projectList(entries, onProject, isMatched) {
    const list = element('ul', '', 'cashflow-projects');
    list.setAttribute('aria-label', isMatched ? 'Matched projects' : 'Catalog projects');
    const focusTargets = new Map();
    entries.forEach(({ project, matched, reason }, index) => {
      const row = element('li');
      const control = button('', () => onProject(project.key), 'cashflow-project');
      control.title = 'Open project report';
      const identifier = element('div', '', 'cashflow-project-name');
      identifier.append(element('strong', project.name));
      if (project.category) identifier.append(element('small', project.category));
      const info = element('div', '', 'cashflow-project-info');
      info.append(identifier);
      if (matched && reason) info.append(element('span', reason, 'cashflow-project-reason'));
      else if (project.summary) info.append(element('span', project.summary, 'cashflow-project-reason'));
      const actionMark = element('span', '', 'cashflow-project-arrow');
      actionMark.setAttribute('aria-hidden', 'true');
      if (isMatched && index === 0 && matched) {
        row.className = 'cashflow-project-first';
        info.prepend(element('span', 'Closest match in this catalog', 'cashflow-match-label'));
      }
      control.append(info, actionMark);
      row.append(control);
      list.append(row);
      focusTargets.set(project.key, control);
    });
    return { list, focusTargets };
  }

  function reportSection(label, text) {
    const section = element('section', '', 'cashflow-report-section');
    section.append(element('h4', label), element('p', text));
    return section;
  }

  function sourceLink(value, label, className = 'cashflow-source') {
    let url;
    try { url = new URL(value); } catch { return null; }
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    const link = element('a', label, className);
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function reportView(body, report, origin, onBack) {
    const title = heading(report.title);
    const tab = button('All projects', onBack, 'cashflow-back');
    body.append(tab, title, element('p', 'Project report · ' + catalogName(origin), 'cashflow-caption'));
    const fit = reportSection(report.evidence.length ? 'Fit for you' : 'Fit evidence', report.fit);
    if (report.evidence.length) {
      const evidence = element('details', '', 'cashflow-evidence');
      evidence.append(element('summary', 'What Twin used to make this match'));
      for (const clue of report.evidence) {
        const quote = element('figure');
        quote.append(element('blockquote', clue.quote), element('figcaption', clue.label));
        evidence.append(quote);
      }
      fit.append(evidence);
    }
    body.append(fit);
    if (report.criteriaChecks?.length) {
      const section = element('section', '', 'cashflow-report-section');
      const checks = element('ul', '', 'cashflow-checks');
      for (const check of report.criteriaChecks) {
        const line = element('li');
        const status = check.state === 'supported' ? 'Supported' : 'Unverified';
        line.append(element('strong', status + ' · '), document.createTextNode(check.text));
        if (check.evidence) line.append(element('p', check.evidence, 'cashflow-caption'));
        checks.append(line);
      }
      section.append(element('h4', 'Search criteria review'), checks);
      body.append(section);
    }
    if (report.overview) body.append(reportSection('Project overview', report.overview));
    if (report.businessModel) body.append(reportSection('Revenue model', report.businessModel));
    if (report.checks.length) {
      const checks = element('section', '', 'cashflow-report-section');
      const list = element('ul', '', 'cashflow-checks');
      for (const check of report.checks) list.append(element('li', check));
      checks.append(element('h4', 'What to verify'), list);
      body.append(checks);
    }
    if (report.nextStep) body.append(reportSection('Next step', report.nextStep));
    const foot = element('div', '', 'cashflow-report-foot');
    const link = sourceLink(report.sourceUrl, 'Open Exchange source', 'cashflow-button');
    if (link) foot.append(link);
    const references = element('div', '', 'cashflow-references');
    const disclosure = sourceLink(report.disclosureUrl, 'View company disclosure');
    if (disclosure) {
      const item = element('span');
      item.append(disclosure);
      if (report.disclosureDate) item.append(element('small', report.disclosureDate));
      references.append(item);
    }
    const website = sourceLink(report.officialUrl, 'Company website');
    if (website) references.append(website);
    if (references.childElementCount) foot.append(references);
    if (report.limitations) foot.append(element('p', report.limitations, 'cashflow-caption'));
    body.append(foot);
    return title;
  }

  function mount(root, state, actions) {
    const { origin, snapshotDate, profile = {}, status, report, results, error, focus, restoreFocusKey } = state;
    root.classList.add('cashflow-panel-scroll');
    const body = element('div', '', 'cashflow-panel');
    let title;
    let previousProject;
    if (status === 'loading') {
      title = heading('Finding projects');
      const progress = element('p', 'Opening the Cash Flow Exchange catalog.', 'cashflow-caption');
      progress.setAttribute('role', 'status');
      body.append(title, progress);
    } else if (status === 'error') {
      title = heading('Exchange catalog unavailable');
      body.append(title, element('p', error || 'Retry to load projects from the Exchange.', 'cashflow-caption'));
      if (actions.onRetry) body.append(button('Retry', actions.onRetry, 'cashflow-button cashflow-primary'));
    } else if (report) {
      title = reportView(body, report, origin, actions.onBack);
    } else {
      const hasMatches = results?.status === 'matched';
      const projects = results?.results || [];
      const shown = hasMatches ? projects.filter(result => result.matched) : projects;
      title = heading(hasMatches ? 'Projects for you' : 'Find a project that fits');
      body.append(title, element('p', catalogName(origin), 'cashflow-caption'));
      if (hasMatches) {
        body.append(element('p', 'Open a project to see how it fits and what to verify.', 'cashflow-caption'));
      } else if (actions.onEditCriteria) {
        body.append(element('p', 'The available catalog doesn’t give us enough evidence for a project that fits these conditions.', 'cashflow-empty-copy'));
      } else {
        const note = results?.status === 'unmatched'
          ? 'This catalog has no clear match for your priorities. Update your brief or browse the projects below.'
          : 'Twin needs a little more direction to match projects to you. Add a priority or browse the catalog.';
        body.append(element('p', note, 'cashflow-empty-copy'), briefForm(profile, actions.onBrief, false));
      }
      if (shown.length) {
        if (!hasMatches) body.append(element('h4', 'Browse the catalog', 'cashflow-browse-title'));
        const { list, focusTargets } = projectList(shown, actions.onProject, hasMatches);
        body.append(list);
        previousProject = focusTargets.get(restoreFocusKey);
      } else if (!hasMatches && !actions.onEditCriteria) {
        body.append(element('p', 'No projects to show for these preferences.', 'cashflow-caption'));
      }
      if (actions.onEditCriteria) {
        const edit = element('div', '', 'cashflow-refine');
        edit.append(button('Edit criteria', actions.onEditCriteria));
        body.append(edit);
      } else if (hasMatches) body.append(briefForm(profile, actions.onBrief, true));
      if (origin === 'snapshot') {
        const note = snapshotDate ? 'Directory captured ' + snapshotDate + '.' : 'Project details reflect a saved copy of the public directory.';
        body.append(element('p', note, 'cashflow-caption cashflow-origin-note'));
      } else if (origin !== 'exchange') {
        body.append(element('p', 'Sample projects illustrate how matching works.', 'cashflow-caption cashflow-origin-note'));
      }
    }
    root.replaceChildren(body);
    if (previousProject) previousProject.focus();
    else if (focus) {
      root.scrollTop = 0;
      title.focus({ preventScroll: true });
    }
  }

  window.TwinCashflowPanel = { mount };
})();
