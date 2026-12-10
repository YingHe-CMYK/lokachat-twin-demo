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

  function catalogName(origin, snapshotDate) {
    if (origin === 'exchange') return 'Public Exchange directory';
    if (origin === 'snapshot') return snapshotDate ? 'Public directory snapshot · ' + snapshotDate : 'Public directory snapshot';
    return 'Fictional sample catalog';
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

  function reportView(body, report, origin, snapshotDate, onBack, onFindContact) {
    const title = heading(report.title);
    const tab = button('All projects', onBack, 'cashflow-back');
    body.append(tab, title, element('p', catalogName(origin, snapshotDate), 'cashflow-caption'));
    if (report.projectName && onFindContact) {
      body.append(button('Find a project contact', () => onFindContact(report.projectName), 'cashflow-button'));
    }
    const fit = reportSection('Match evidence', report.fit);
    if (report.evidence.length) {
      const evidence = element('details', '', 'cashflow-evidence');
      evidence.append(element('summary', 'What informed the match'));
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
      const checks = element('ul', '', 'cashflow-checks cashflow-criteria-review');
      for (const check of report.criteriaChecks) {
        const line = element('li', '', 'cashflow-criterion-check');
        const supported = check.state === 'supported';
        const status = element('span', supported ? 'Supported' : 'Unverified', 'cashflow-check-state');
        status.setAttribute('data-state', check.state);
        line.append(element('span', check.text), status);
        if (check.evidence) line.append(element('p', check.evidence, 'cashflow-caption'));
        checks.append(line);
      }
      section.append(element('h4', 'Search criteria review'), checks);
      body.append(section);
    }
    if (report.overview) body.append(reportSection('Project overview', report.overview));
    if (report.businessModel) body.append(reportSection('Reported revenue model', report.businessModel));
    if (report.checks.length) {
      const checks = element('section', '', 'cashflow-report-section');
      const list = element('ul', '', 'cashflow-checks');
      for (const check of report.checks) list.append(element('li', check));
      checks.append(element('h4', 'What to verify'), list);
      body.append(checks);
    }
    if (report.nextStep) body.append(reportSection('Next step', report.nextStep));
    const foot = element('div', '', 'cashflow-report-foot');
    const link = sourceLink(report.sourceUrl, origin === 'exchange' || origin === 'snapshot'
      ? 'Open public directory' : 'Open sample project', 'cashflow-button');
    if (link) foot.append(link);
    const references = element('div', '', 'cashflow-references');
    const disclosure = sourceLink(report.disclosureUrl, 'Read public reference');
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
    const { origin, snapshotDate, profile = {}, status, report, results, error, focus, restoreFocusKey, confirmedCriteria } = state;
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
      title = reportView(body, report, origin, snapshotDate, actions.onBack, actions.onFindContact);
    } else {
      const hasMatches = results?.status === 'matched';
      const projects = results?.results || [];
      const shown = hasMatches ? projects.filter(result => result.matched) : projects;
      title = heading(hasMatches ? 'Matching projects' : 'Find a project');
      body.append(title, element('p', catalogName(origin, snapshotDate), 'cashflow-caption'));
      if (hasMatches) {
        body.append(element('p', 'Open a project to see the evidence and what to verify.', 'cashflow-caption'));
      } else if (confirmedCriteria) {
        body.append(element('p', 'I couldn’t verify a fit in the available catalog.', 'cashflow-empty-copy'));
      } else if (results?.status === 'unmatched' && shown.length) {
        body.append(element('p', 'No clear match for your priorities in this catalog.', 'cashflow-empty-copy'));
      }
      const refinement = element('div', '', 'cashflow-refinement');
      if (!confirmedCriteria) {
        const hasBrief = Boolean(profile.brief?.trim());
        if (actions.onEditBrief) {
          const label = hasBrief ? 'Edit project priorities' : 'Set project priorities';
          refinement.append(button(label, actions.onEditBrief, 'cashflow-refine-action'));
        }
        if (hasBrief && actions.onClearBrief) {
          refinement.append(button('Clear priorities', actions.onClearBrief, 'cashflow-refine-action'));
        }
      }
      if (refinement.childElementCount) body.append(refinement);
      if (shown.length) {
        if (!hasMatches) body.append(element('h4', 'Browse the catalog', 'cashflow-browse-title'));
        const { list, focusTargets } = projectList(shown, actions.onProject, hasMatches);
        body.append(list);
        previousProject = focusTargets.get(restoreFocusKey);
      } else if (!hasMatches && !confirmedCriteria) {
        body.append(element('p', 'No projects to show for these preferences.', 'cashflow-caption'));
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
