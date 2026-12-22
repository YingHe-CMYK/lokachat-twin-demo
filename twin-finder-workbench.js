/* Twin-first people discovery workbench: Identity bar, 6-dim iterative scorecard, and reply-rate loop UI. */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';

  const STATE = {
    query: '',
    anchorKey: '',
    anchorName: '',
    searchResult: null,
    scored: null,
    loopExpanded: false,
    tunerExpanded: false,
    expandedDimByCard: {},     // { candidateKey: dimKey | null }
    expandedOutreachKey: null, // candidateKey
    offTargetKey: null,        // candidateKey showing reason chips
    compareDraftKey: null,     // candidateKey showing original vs optimized diff
    draftOverrides: {},        // { candidateKey: { channel, angle, text } }
    directoryTab: 'seedInvestors',
    mobilePane: 'results',     // 'chat' | 'results'
    agentStatus: 'standby',    // 'standby' | 'searching' | 'verified'
    lastNotice: '',
    mounted: false
  };

  function setAgentStatus(status, label) {
    STATE.agentStatus = status;
    const pills = document.querySelectorAll('[data-agent-status-pill]');
    pills.forEach(pill => {
      pill.dataset.state = status;
      const textNode = pill.querySelector('[data-agent-status-text]');
      if (textNode) {
        textNode.textContent = label || (
          status === 'searching'
            ? 'Research agents · Verifying public records…'
            : status === 'verified'
              ? 'Research agents · Public evidence verified'
              : 'Research agents · Standby'
        );
      }
    });
  }

  /* 1. Twin Identity Bar (replaces pink orb with restrained editorial identity) */
  function mountIdentityBar() {
    const intro = document.getElementById('trainingIntro');
    if (!intro || intro.querySelector('.twin-identity-bar')) return;

    const bar = document.createElement('div');
    bar.className = 'twin-identity-bar';
    bar.innerHTML = `
      <div class="twin-id-left">
        <span class="twin-monogram" aria-hidden="true"><span>N</span><i class="twin-ring"></i></span>
        <div class="twin-id-copy">
          <div class="twin-id-title-row">
            <strong>Nora · Your Twin</strong>
            <span class="twin-role-badge">Personal counterpart</span>
          </div>
          <p class="twin-id-sub">Guides every search, explains evidence scores, and adapts outreach from replies.</p>
        </div>
      </div>
      <div class="twin-id-right">
        <span class="agent-status-pill" data-agent-status-pill data-state="standby">
          <i class="agent-dot" aria-hidden="true"></i>
          <span data-agent-status-text>Research agents · Standby</span>
        </span>
      </div>
    `;
    intro.prepend(bar);

    // Add discreet background-agent footer indicator to desktop rail
    const rail = document.querySelector('.desktop-rail');
    const settingsNav = document.getElementById('settingsNav');
    if (rail && settingsNav && !rail.querySelector('.rail-agent-footer')) {
      const footer = document.createElement('div');
      footer.className = 'rail-agent-footer';
      footer.innerHTML = `
        <div class="rail-agent-card" data-agent-status-pill data-state="standby">
          <span class="rail-agent-head"><i class="agent-dot" aria-hidden="true"></i><strong>Background workers</strong></span>
          <small data-agent-status-text>Research agents · Standby</small>
        </div>
      `;
      rail.insertBefore(footer, settingsNav);
    }

    // Add Outreach Loop shortcut in rail if not present
    const railGroup = document.querySelector('.twin-rail-group');
    if (railGroup && !document.getElementById('replyLoopNav')) {
      const btn = document.createElement('button');
      btn.id = 'replyLoopNav';
      btn.type = 'button';
      btn.innerHTML = `<svg class="workspace-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/></svg><span>Reply loop</span><span class="rail-loop-pill" id="railLoopPill">0</span>`;
      btn.addEventListener('click', () => {
        STATE.loopExpanded = true;
        if (!STATE.scored) {
          void runSearch('We build AI infrastructure and are raising a seed round. Who should we meet?', { openLoop: true });
        } else {
          openWorkbenchPane();
          renderWorkbench();
        }
      });
      railGroup.append(btn);
    }
    syncRailLoopBadge();
  }

  function syncRailLoopBadge() {
    const pill = document.getElementById('railLoopPill');
    if (!pill || !window.TwinReplyOptimizer) return;
    const summary = window.TwinReplyOptimizer.summarize();
    pill.textContent = summary.totalSent ? `${Math.round(summary.overall.smoothedRate * 100)}%` : '0';
  }

  /* 2. Mobile Segmented Switcher (replaces 52%/48% split crush on <960px) */
  function ensureMobileSwitcher() {
    const work = document.getElementById('workspace');
    if (!work || document.getElementById('mobileWorkbenchTabs')) return;
    const bar = document.createElement('div');
    bar.id = 'mobileWorkbenchTabs';
    bar.className = 'mobile-workbench-tabs';
    bar.setAttribute('role', 'tablist');
    bar.hidden = true;
    bar.innerHTML = `
      <button type="button" role="tab" data-mobile-pane="chat" aria-selected="false">Twin chat</button>
      <button type="button" role="tab" data-mobile-pane="results" aria-selected="true">Shortlist <span id="mobileResultCount"></span></button>
    `;
    bar.addEventListener('click', e => {
      const btn = e.target.closest('[data-mobile-pane]');
      if (!btn) return;
      setMobilePane(btn.dataset.mobilePane);
    });
    work.prepend(bar);
  }

  function setMobilePane(pane) {
    STATE.mobilePane = pane === 'chat' ? 'chat' : 'results';
    const work = document.getElementById('workspace');
    if (!work) return;
    work.dataset.mobilePane = STATE.mobilePane;
    const tabs = document.getElementById('mobileWorkbenchTabs');
    if (tabs) {
      tabs.querySelectorAll('[data-mobile-pane]').forEach(btn => {
        btn.setAttribute('aria-selected', String(btn.dataset.mobilePane === STATE.mobilePane));
      });
    }
  }

  /* 3. Public People Directory Grid on Twin Home (9+ public profiles + Find similar) */
  function renderHomeDirectory() {
    const host = document.getElementById('homePeopleLists');
    if (!host || !window.TwinPeopleCorpus) return;

    const groups = window.TwinPeopleCorpus.getFeaturedDirectory(9);
    const list = groups[STATE.directoryTab] || groups.seedInvestors;
    const tabs = [
      ['seedInvestors', 'Seed investors'],
      ['builders', 'Founders & builders'],
      ['financing', 'Growth financing']
    ];

    host.innerHTML = `
      <div class="twin-directory-shell">
        <div class="twin-directory-header">
          <div>
            <span class="twin-eyebrow">Public people directory</span>
            <h2>Explore verified profiles with your Twin</h2>
            <p class="twin-dir-sub">Browse public records below, or click <strong>Find similar</strong> to have your Twin score and rank comparable people across 6 evidence dimensions.</p>
          </div>
          <div class="twin-dir-tabs" role="tablist" aria-label="Public profile categories">
            ${tabs.map(([id, label]) => `<button type="button" role="tab" data-dir-tab="${id}" aria-selected="${STATE.directoryTab === id}">${esc(label)}</button>`).join('')}
          </div>
        </div>
        <div class="twin-directory-grid" role="list">
          ${list.map(person => `
            <article class="twin-dir-card" role="listitem">
              <div class="twin-dir-card-top">
                <span class="twin-avatar" aria-hidden="true">
                  <span class="twin-avatar-initials">${esc(initialsOf(person.name))}</span>
                  ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="${person.avatarCrop ? 'object-position:center top;' : ''}">` : ''}
                </span>
                <div class="twin-dir-meta">
                  <h3>${esc(person.name)}</h3>
                  <p class="twin-dir-role">${esc(person.role)}</p>
                  <p class="twin-dir-org">${esc(person.organization)}</p>
                </div>
              </div>
              <p class="twin-dir-bio">${esc((person.bio || person.companyDescription || '').slice(0, 118))}${(person.bio || '').length > 118 ? '…' : ''}</p>
              <div class="twin-dir-footer">
                <div class="twin-dir-tags">
                  ${(person.tags || []).slice(0, 2).map(tag => `<span>${esc(tag)}</span>`).join('')}
                </div>
                <button type="button" class="twin-dir-find" data-dir-similar="${esc(person.key)}" data-dir-name="${esc(person.name)}" data-dir-org="${esc(person.organization)}">Find similar <span aria-hidden="true">↗</span></button>
              </div>
            </article>
          `).join('')}
        </div>
        <p class="twin-dir-footnote">Public directory examples for quick exploration. Your Twin calculates personalized 6-dimension scores and recommended routes after you run a search.</p>
      </div>
    `;

    // Safe image fallback to initials on error
    host.querySelectorAll('.twin-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });

    host.querySelectorAll('[data-dir-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.directoryTab = btn.dataset.dirTab;
        renderHomeDirectory();
      });
    });

    host.querySelectorAll('[data-dir-similar]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.dirSimilar;
        const name = btn.dataset.dirName;
        const org = btn.dataset.dirOrg;
        const prompt = `Find people similar to ${name} at ${org} who can help with this domain.`;
        void runSearch(prompt, { anchorKey: key, anchorName: name });
      });
    });
  }

  /* 4. Open / Sync Workbench Pane inside Twin */
  function openWorkbenchPane() {
    const work = document.getElementById('workspace');
    const pane = document.getElementById('peopleWorkspace');
    const content = document.getElementById('peopleWorkspaceContent');
    const contactPane = document.getElementById('peopleContactWorkspaceContent');
    const cashflowPane = document.getElementById('cashflowWorkspaceContent');
    const collectionPane = document.getElementById('peopleCollectionWorkspaceContent');
    const title = document.getElementById('peopleWorkspaceTitle');
    const toggleBtn = document.getElementById('togglePeopleWorkspace');
    const mobileTabs = document.getElementById('mobileWorkbenchTabs');
    const homeLists = document.getElementById('homePeopleLists');
    const jumpBtn = document.getElementById('jumpToPeopleLists');
    const productPage = document.getElementById('productPage');
    const sea = document.getElementById('sea');

    if (productPage) productPage.hidden = true;
    if (sea) sea.hidden = true;
    if (work) {
      work.classList.remove('app-active', 'people-app-active', 'memory-open', 'product-open', 'chat-start');
      work.classList.add('people-workspace-open', 'showing-search-results', 'twin-workbench-active');
    }
    if (homeLists) homeLists.hidden = true;
    if (jumpBtn) jumpBtn.hidden = true;
    if (pane) pane.hidden = false;
    if (content) content.hidden = false;
    if (contactPane) contactPane.hidden = true;
    if (cashflowPane) cashflowPane.hidden = true;
    if (collectionPane) collectionPane.hidden = true;
    if (title) title.textContent = 'Twin shortlist & scoring';
    if (toggleBtn) {
      toggleBtn.hidden = false;
      toggleBtn.setAttribute('aria-expanded', 'true');
    }
    if (mobileTabs) {
      mobileTabs.hidden = false;
      setMobilePane('results');
    }
  }

  function appendTwinConversationTurn(query, searchResult, scored) {
    const stream = document.getElementById('stream');
    if (!stream) return;

    // Remove stale initial welcome placeholder if desired, keep history clean
    const userMsg = document.createElement('div');
    userMsg.className = 'message outgoing twin-search-turn';
    userMsg.innerHTML = `
      <span class="sender">You</span>
      <div class="bubble mine">${esc(query)}</div>
    `;

    const intent = searchResult.intent;
    const top3 = scored.candidates.slice(0, 3);
    const verifiedCount = scored.candidates.filter(c => c.tier === 'verified').length;
    const needClarify = intent.tokens.length <= 2 && !intent.anchorName && !intent.targetOrg;
    const roleSet = new Set(intent.targetRoles.map(r => r.toLowerCase()));
    const distinctConcepts = (intent.concepts || []).filter(c => !roleSet.has(c.toLowerCase()));
    const formatConcept = c => c === 'ai' ? 'AI' : c;

    const twinMsg = document.createElement('div');
    twinMsg.className = 'message twin-search-turn twin-receipt-message';
    twinMsg.innerHTML = `
      <span class="sender">Nora · Your Twin</span>
      <div class="twin-receipt-card">
        <div class="twin-pipeline-steps" aria-label="Twin search stages">
          <span class="done">1. Intent parsed</span>
          <span class="done">2. ${searchResult.totalPoolSize} public records scanned</span>
          <span class="done">3. Cross-checked</span>
          <span class="done">4. ${scored.candidates.length} ranked</span>
        </div>
        <p class="twin-receipt-summary">
          I inferred focus on <strong>${esc(intent.targetRoles.join(' / '))}</strong>${distinctConcepts.length ? ` in <strong>${esc(distinctConcepts.slice(0, 3).map(formatConcept).join(', '))}</strong>` : ''}${STATE.anchorName ? ` similar to <strong>${esc(STATE.anchorName)}</strong>` : ''}.
          Background research agents cross-checked public records and returned <strong>${scored.candidates.length} candidates</strong> (${verifiedCount} strong evidence matches).
        </p>
        ${needClarify ? `
          <div class="twin-clarify-inline">
            <span class="twin-clarify-label">One optional question to sharpen ranking:</span>
            <div class="twin-clarify-chips">
              <button type="button" data-quick-refine="with direct public email">Prioritize direct email</button>
              <button type="button" data-quick-refine="with verified hands-on founder experience">Prioritize hands-on builders</button>
              <button type="button" data-quick-refine="seed stage investors in the United States">Focus on US seed investors</button>
            </div>
          </div>
        ` : ''}
        <div class="twin-receipt-top">
          ${top3.map(c => `
            <button type="button" class="twin-receipt-person" data-jump-card="${esc(c.key)}">
              <span class="twin-rank-num">${String(c.rank).padStart(2, '0')}</span>
              <span class="twin-receipt-person-copy">
                <strong>${esc(c.person.name)}</strong>
                <small>${esc(c.person.role)} · ${esc(c.person.organization)}</small>
              </span>
              <span class="twin-mini-score">${c.total}</span>
            </button>
          `).join('')}
        </div>
        <div class="twin-receipt-actions">
          <button type="button" class="twin-btn-subtle" data-open-workbench>Inspect all ${scored.candidates.length} candidates & scores →</button>
          <button type="button" class="twin-btn-ghost" data-open-loop>Reply-rate loop</button>
        </div>
      </div>
    `;

    twinMsg.querySelectorAll('[data-jump-card]').forEach(btn => {
      btn.addEventListener('click', () => {
        openWorkbenchPane();
        setMobilePane('results');
        const target = document.querySelector(`[data-candidate-key="${CSS.escape(btn.dataset.jumpCard)}"]`);
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    twinMsg.querySelector('[data-open-workbench]')?.addEventListener('click', () => {
      openWorkbenchPane();
      setMobilePane('results');
    });

    twinMsg.querySelector('[data-open-loop]')?.addEventListener('click', () => {
      STATE.loopExpanded = true;
      openWorkbenchPane();
      setMobilePane('results');
      renderWorkbench();
    });

    twinMsg.querySelectorAll('[data-quick-refine]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextQuery = `${STATE.query} (${btn.dataset.quickRefine})`;
        void runSearch(nextQuery);
      });
    });

    stream.append(userMsg, twinMsg);
    stream.scrollTop = stream.scrollHeight;
  }

  /* 5. Main Search & Re-scoring Lifecycle */
  async function runSearch(query, { anchorKey = '', anchorName = '', openLoop = false, appendTurn = true } = {}) {
    const cleaned = String(query || '').trim();
    if (!cleaned || !window.TwinPeopleCorpus || !window.TwinScoringEngine || !window.TwinIterationStore) return;

    STATE.query = cleaned;
    STATE.anchorKey = anchorKey;
    STATE.anchorName = anchorName;
    STATE.expandedDimByCard = {};
    STATE.expandedOutreachKey = null;
    STATE.offTargetKey = null;
    STATE.lastNotice = '';
    if (openLoop) STATE.loopExpanded = true;

    setAgentStatus('searching', 'Research agents · Scanning & cross-checking public sources…');
    openWorkbenchPane();

    // Ensure full 1,000+ local directory is loaded before final score
    await window.TwinPeopleCorpus.ensureDirectoryLoaded();

    const prefs = window.TwinIterationStore.getPreferences();
    const result = window.TwinPeopleCorpus.search(cleaned, {
      limit: 12,
      anchorKey,
      excludeKeys: prefs.dismissed || []
    });
    STATE.searchResult = result;

    const weights = window.TwinIterationStore.activeWeights();
    const prevSnapshot = window.TwinIterationStore.getLatestSnapshot(cleaned);
    const scored = window.TwinScoringEngine.scoreCandidates(result, {
      weights,
      preferences: prefs.tags || {},
      previousSnapshot: prevSnapshot
    });
    STATE.scored = scored;

    window.TwinIterationStore.recordIteration(cleaned, scored, {
      trigger: anchorKey ? 'find-similar' : 'initial',
      summary: anchorName
        ? `Ranked ${scored.candidates.length} matches similar to ${anchorName}`
        : `Ranked ${scored.candidates.length} candidates across 6 evidence dimensions`,
      anchorName
    });

    setAgentStatus('verified', `Agents · ${scored.candidates.length} verified`);

    if (appendTurn) {
      appendTwinConversationTurn(cleaned, result, scored);
    }
    renderWorkbench();
  }

  function rescoreAndIterate({ trigger, summary, weightDiff = null, notice = '' }) {
    if (!STATE.searchResult || !STATE.query) return;
    const prefs = window.TwinIterationStore.getPreferences();
    // Refresh exclusion list if someone was dismissed
    const result = window.TwinPeopleCorpus.search(STATE.query, {
      limit: 12,
      anchorKey: STATE.anchorKey,
      excludeKeys: prefs.dismissed || []
    });
    STATE.searchResult = result;

    const prevSnapshot = window.TwinIterationStore.getLatestSnapshot(STATE.query);
    const weights = window.TwinIterationStore.activeWeights();
    const scored = window.TwinScoringEngine.scoreCandidates(result, {
      weights,
      preferences: prefs.tags || {},
      previousSnapshot: prevSnapshot
    });
    STATE.scored = scored;

    window.TwinIterationStore.recordIteration(STATE.query, scored, {
      trigger,
      summary,
      weightDiff,
      anchorName: STATE.anchorName
    });

    STATE.lastNotice = notice || summary;
    renderWorkbench();
    syncRailLoopBadge();
  }

  /* 6. Render Reply-Rate Learning Loop Module */
  function renderReplyLoopSection() {
    if (!window.TwinReplyOptimizer) return '';
    const sum = window.TwinReplyOptimizer.summarize();
    const isSim = sum.mode === 'simulated';
    const modeLabel = isSim ? 'Simulated demo loop' : 'Live · self-reported';
    const ratePct = sum.totalSent ? `${Math.round(sum.overall.smoothedRate * 100)}%` : '—';

    let headline = 'Record outreach sends & replies (or run the 12-send demo simulation) to auto-optimize ranking and drafts.';
    if (sum.winningChannel && sum.winningAngle) {
      headline = `${sum.winningChannel.key} leads (${Math.round(sum.winningChannel.smoothedRate * 100)}%, +${sum.winningChannel.liftPp}pp) · ${sum.winningAngle.label} drafts active (+${sum.winningAngle.liftPp}pp).`;
    } else if (sum.winningChannel) {
      headline = `${sum.winningChannel.key} leads reply rate at ${Math.round(sum.winningChannel.smoothedRate * 100)}% (+${sum.winningChannel.liftPp}pp vs ${sum.winningChannel.runnerUp.key}).`;
    } else if (sum.totalSent > 0) {
      headline = `${sum.totalSent} sends tracked (${sum.totalReplied} replied, ${ratePct} Beta-smoothed). Add more outcomes to sharpen channel & draft lift.`;
    }

    const maxBar = Math.max(
      0.5,
      ...sum.byChannel.map(c => c.smoothedRate),
      ...sum.byAngle.map(a => a.smoothedRate)
    );

    return `
      <section class="twin-loop-card ${STATE.loopExpanded ? 'is-open' : ''}" aria-label="Reply-rate automatic optimization loop">
        <div class="twin-loop-strip">
          <div class="twin-loop-strip-left">
            <span class="twin-loop-badge ${isSim ? 'is-sim' : 'is-live'}">${esc(modeLabel)}</span>
            <strong class="twin-loop-title">Reply-Rate Auto-Optimization</strong>
            <span class="twin-loop-kpi">${sum.totalSent} sent · ${sum.totalReplied} replied${sum.totalMeetings ? ` · ${sum.totalMeetings} meetings` : ''}</span>
          </div>
          <div class="twin-loop-strip-actions">
            ${sum.totalSent === 0 && isSim ? `<button type="button" class="twin-pill-primary" data-run-sim-batch>Simulate 12-send A/B loop</button>` : ''}
            <button type="button" class="twin-pill-ghost" data-toggle-loop aria-expanded="${STATE.loopExpanded}">
              <span>${STATE.loopExpanded ? 'Hide loop' : 'Inspect loop'}</span>
              <svg class="twin-chevron" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
            </button>
          </div>
        </div>
        <p class="twin-loop-headline">${esc(headline)}</p>

        ${STATE.loopExpanded ? `
          <div class="twin-loop-body">
            <div class="twin-loop-toolbar">
              <div class="twin-segmented" role="group" aria-label="Reply data scope">
                <button type="button" data-loop-mode="simulated" aria-pressed="${isSim}">Simulated demo</button>
                <button type="button" data-loop-mode="live" aria-pressed="${!isSim}">Live / self-reported</button>
              </div>
              <label class="twin-toggle-label">
                <input type="checkbox" data-toggle-auto-opt ${sum.autoOptimize ? 'checked' : ''}>
                <span>Auto-optimize ranking & drafts</span>
              </label>
              <div class="twin-loop-tools-right">
                ${isSim ? `<button type="button" class="twin-btn-small primary" data-run-sim-batch>Run 12-send simulation</button>` : ''}
                ${isSim && sum.totalSent > 0 ? `<button type="button" class="twin-btn-small" data-reset-sim>Reset simulated</button>` : ''}
                ${sum.canUndo ? `<button type="button" class="twin-btn-small" data-undo-auto>Undo last auto-opt</button>` : ''}
              </div>
            </div>

            ${sum.totalSent > 0 ? `
              <div class="twin-loop-grid">
                <div class="twin-loop-col">
                  <h4>Channel reply rates <small>Beta(1.5, 4.5) smoothed</small></h4>
                  <div class="twin-bar-list">
                    ${sum.byChannel.map(ch => `
                      <div class="twin-bar-row ${sum.winningChannel?.key === ch.key ? 'is-winner' : ''}">
                        <div class="twin-bar-head">
                          <span><strong>${esc(ch.key)}</strong>${sum.winningChannel?.key === ch.key ? ' <em class="twin-win-tag">Best route</em>' : ''}</span>
                          <span class="twin-tabular">${Math.round(ch.smoothedRate * 100)}% <small>(${ch.replies}/${ch.sent})</small></span>
                        </div>
                        <div class="twin-bar-track"><span class="twin-bar-fill" style="width:${Math.round((ch.smoothedRate / maxBar) * 100)}%"></span></div>
                      </div>
                    `).join('')}
                  </div>
                </div>
                <div class="twin-loop-col">
                  <h4>Message angle reply rates <small>Auto-applied to drafts</small></h4>
                  <div class="twin-bar-list">
                    ${sum.byAngle.map(an => {
                      const label = window.TwinReplyOptimizer.ANGLES[an.key]?.label || an.key;
                      return `
                        <div class="twin-bar-row ${sum.winningAngle?.key === an.key ? 'is-winner' : ''}">
                          <div class="twin-bar-head">
                            <span><strong>${esc(label)}</strong>${sum.winningAngle?.key === an.key ? ' <em class="twin-win-tag">Active draft</em>' : ''}</span>
                            <span class="twin-tabular">${Math.round(an.smoothedRate * 100)}% <small>(${an.replies}/${an.sent})</small></span>
                          </div>
                          <div class="twin-bar-track"><span class="twin-bar-fill" style="width:${Math.round((an.smoothedRate / maxBar) * 100)}%"></span></div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>
            ` : `
              <div class="twin-loop-empty">
                <p>${isSim
                  ? 'No simulated outreach outcomes yet. Click <strong>Run 12-send simulation</strong> above (or open any candidate’s <strong>Review & message</strong> panel to send and mark a reply) to watch Twin automatically rebalance scores and optimize drafts.'
                  : 'No live self-reported sends yet. Open any candidate’s <strong>Review & message</strong> panel, send via your channel, and mark replies to train your personal live model.'}</p>
              </div>
            `}

            ${sum.latestAudit ? `
              <div class="twin-audit-box">
                <div class="twin-audit-head">
                  <strong>Why ranking & drafts changed</strong>
                  <span>${sum.latestAudit.sampleSize} ${sum.latestAudit.mode === 'simulated' ? 'simulated' : 'live'} sends · ${sum.latestAudit.replyRatePct}% smoothed reply</span>
                </div>
                <p>${esc(sum.latestAudit.headline)}</p>
                <div class="twin-weight-deltas">
                  ${Object.entries(sum.latestAudit.weightDiff || {}).map(([k, d]) => {
                    const meta = window.TwinScoringEngine.DIMENSIONS.find(dim => dim.key === k);
                    const pp = Math.round(d * 100);
                    return `<span class="twin-delta-chip ${pp > 0 ? 'is-up' : 'is-down'}">${esc(meta?.shortLabel || k)} ${pp > 0 ? '+' : ''}${pp}%</span>`;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            <p class="twin-loop-disclaimer">
              ${isSim
                ? 'Simulated demo outcomes are stored locally in this browser and kept strictly separate from live records. No external email or message is sent.'
                : 'Live counts only track messages you explicitly mark sent or receive via connected invitations. Gmail reply auto-detection requires OAuth integration.'}
            </p>
          </div>
        ` : ''}
      </section>
    `;
  }

  /* 7. Render Iteration & Weight Tuner Bar */
  function renderIterationSection() {
    if (!STATE.scored || !window.TwinIterationStore || !window.TwinScoringEngine) return '';
    const session = window.TwinIterationStore.getSession(STATE.query);
    const prefs = window.TwinIterationStore.getPreferences();
    const weights = STATE.scored.weights;
    const versions = (session?.versions || []).slice(-5);
    const activeVer = session?.activeVersion || 1;

    return `
      <section class="twin-iter-bar" aria-label="Score iterations and weight tuning">
        <div class="twin-iter-top">
          <div class="twin-iter-versions" role="group" aria-label="Score iteration history">
            <span class="twin-iter-label">Iterations</span>
            ${versions.map(v => `
              <button type="button" class="twin-ver-chip ${v.version === activeVer ? 'is-active' : ''} ${v.trigger === 'reply-auto-opt' ? 'is-auto' : ''}" data-restore-version="${v.version}" title="${esc(v.summary)}">
                #${v.version}${v.trigger === 'reply-auto-opt' ? ' · Auto' : ''}
              </button>
            `).join('')}
          </div>
          <div class="twin-preset-row" role="group" aria-label="Scoring focus presets">
            ${Object.values(window.TwinScoringEngine.PRESETS).map(preset => `
              <button type="button" class="twin-preset-btn ${prefs.presetId === preset.id ? 'is-active' : ''}" data-preset="${preset.id}">${esc(preset.label)}</button>
            `).join('')}
            <button type="button" class="twin-preset-btn twin-tune-btn ${STATE.tunerExpanded ? 'is-active' : ''}" data-toggle-tuner aria-expanded="${STATE.tunerExpanded}">
              Tune weights
              <svg class="twin-chevron" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
            </button>
          </div>
        </div>

        ${STATE.lastNotice ? `<div class="twin-iter-notice" role="status"><span>${esc(STATE.lastNotice)}</span></div>` : ''}

        ${STATE.tunerExpanded ? `
          <div class="twin-tuner-panel">
            <div class="twin-tuner-grid">
              ${window.TwinScoringEngine.DIMENSIONS.map(dim => {
                const pct = Math.round((weights[dim.key] || dim.defaultWeight) * 100);
                return `
                  <label class="twin-slider-row">
                    <span class="twin-slider-head">
                      <strong>${esc(dim.label)}</strong>
                      <span class="twin-tabular" data-weight-display="${dim.key}">${pct}%</span>
                    </span>
                    <input type="range" min="5" max="45" step="1" value="${pct}" data-weight-slider="${dim.key}">
                  </label>
                `;
              }).join('')}
            </div>
            <div class="twin-tuner-footer">
              <small>Adjust any dimension weight to re-score all candidates and record a new iteration snapshot.</small>
              <div>
                <button type="button" class="twin-btn-small" data-reset-weights>Reset balanced</button>
                <button type="button" class="twin-btn-small primary" data-apply-weights>Re-rank shortlist</button>
              </div>
            </div>
          </div>
        ` : ''}
      </section>
    `;
  }

  /* 8. Render Candidate Cards with 6-Dim Bar Matrix & Inline Outreach Loop */
  function renderCandidateCard(item) {
    const { person, rank, total, totalDelta, rankDelta, tier, dimensions, recommendedChannel, predictedReplyRate } = item;
    const prefs = window.TwinIterationStore.getPreferences();
    const fb = prefs.feedback?.[item.key];
    const expandedDimKey = STATE.expandedDimByCard[item.key] || null;
    const expandedDim = expandedDimKey ? dimensions.find(d => d.key === expandedDimKey) : null;
    const isOutreachOpen = STATE.expandedOutreachKey === item.key;
    const isOffTargetOpen = STATE.offTargetKey === item.key;
    const latestEv = window.TwinReplyOptimizer?.latestEventForCandidate(item.key);

    const scoreTierClass = score => score >= 80 ? 'tier-high' : score >= 58 ? 'tier-mid' : 'tier-low';

    return `
      <article class="twin-cand-card ${tier === 'related' ? 'is-related' : ''}" data-candidate-key="${esc(item.key)}">
        <div class="twin-cand-header">
          <div class="twin-cand-id">
            <div class="twin-rank-col">
              <span class="twin-rank-index">${String(rank).padStart(2, '0')}</span>
              ${rankDelta > 0 ? `<span class="twin-rank-move is-up" title="Moved up ${rankDelta}">↑${rankDelta}</span>` : rankDelta < 0 ? `<span class="twin-rank-move is-down" title="Moved down ${Math.abs(rankDelta)}">↓${Math.abs(rankDelta)}</span>` : ''}
            </div>
            <span class="twin-avatar" aria-hidden="true">
              <span class="twin-avatar-initials">${esc(initialsOf(person.name))}</span>
              ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}
            </span>
            <div class="twin-cand-title">
              <div class="twin-cand-name-row">
                <h3>${esc(person.name)}</h3>
                <span class="twin-tier-pill ${tier === 'verified' ? 'is-verified' : 'is-related'}">${tier === 'verified' ? 'Evidence match' : 'Related · verify fit'}</span>
              </div>
              <p class="twin-cand-role">${esc(person.role)}${person.organization ? ` · <strong>${esc(person.organization)}</strong>` : ''}</p>
            </div>
          </div>
          <div class="twin-cand-score-wrap">
            <div class="twin-total-score ${scoreTierClass(total)}" title="Weighted composite score across 6 dimensions">
              <span class="twin-total-num">${total}</span>
              <span class="twin-total-label">Score${totalDelta ? ` <em class="${totalDelta > 0 ? 'is-up' : 'is-down'}">${totalDelta > 0 ? '+' : ''}${totalDelta}</em>` : ''}</span>
            </div>
            <button type="button" class="twin-btn-primary" data-open-outreach="${esc(item.key)}" aria-expanded="${isOutreachOpen}">
              ${isOutreachOpen ? 'Hide draft' : latestEv ? 'Outreach log' : 'Review & message'}
            </button>
          </div>
        </div>

        <p class="twin-cand-bio">${esc((person.bio || person.companyDescription || 'Public record match.').slice(0, 220))}${(person.bio || '').length > 220 ? '…' : ''}</p>

        <div class="twin-cand-signals">
          <span class="twin-route-badge">Recommended: <strong>${esc(recommendedChannel)}</strong> · ~${predictedReplyRate}% est. reply</span>
          ${latestEv ? `<span class="twin-status-badge status-${esc(latestEv.status)}">${esc(latestEv.status.replace(/^\w/, c => c.toUpperCase()))} via ${esc(latestEv.channel)} (${latestEv.mode === 'simulated' ? 'Demo' : 'Live'})</span>` : ''}
          ${(person.tags || []).slice(0, 3).map(tag => `<span class="twin-tag-chip">${esc(tag)}</span>`).join('')}
        </div>

        <div class="twin-score-matrix" role="group" aria-label="6-dimension evidence scores">
          ${dimensions.map(d => `
            <button type="button" class="twin-dim-cell ${scoreTierClass(d.score)} ${expandedDimKey === d.key ? 'is-selected' : ''}" data-inspect-dim="${esc(d.key)}" data-card-key="${esc(item.key)}" aria-expanded="${expandedDimKey === d.key}">
              <span class="twin-dim-head">
                <span class="twin-dim-name">${esc(d.label)}</span>
                <span class="twin-dim-val twin-tabular">${d.score}${d.delta ? `<em class="twin-dim-delta ${d.delta > 0 ? 'is-up' : 'is-down'}">${d.delta > 0 ? '+' : ''}${d.delta}</em>` : ''}</span>
              </span>
              <span class="twin-dim-track"><span class="twin-dim-fill" style="width:${d.score}%"></span></span>
            </button>
          `).join('')}
        </div>

        ${expandedDim ? `
          <div class="twin-dim-drawer" role="region" aria-label="${esc(expandedDim.label)} evidence details">
            <div class="twin-dim-drawer-head">
              <div>
                <strong>${esc(expandedDim.label)} · ${expandedDim.score}/100</strong>
                <span class="twin-dim-meta">Weight ${Math.round(expandedDim.weight * 100)}% · ±${expandedDim.uncertainty} uncertainty${expandedDim.sourceLabel ? ` · ${esc(expandedDim.sourceLabel)}` : ''}</span>
              </div>
              <div class="twin-dim-nudge">
                <button type="button" class="twin-btn-xs" data-nudge-dim="${esc(expandedDim.key)}" data-nudge-dir="1">+ Prioritize</button>
                <button type="button" class="twin-btn-xs" data-nudge-dim="${esc(expandedDim.key)}" data-nudge-dir="-1">− Weight</button>
              </div>
            </div>
            <p class="twin-dim-desc">${esc(expandedDim.description)}</p>
            <ul class="twin-dim-list">
              ${(expandedDim.basis || []).map(line => `<li class="is-basis">${esc(line)}</li>`).join('')}
              ${(expandedDim.gaps || []).map(line => `<li class="is-gap">Check next: ${esc(line)}</li>`).join('')}
            </ul>
            ${(expandedDim.links || []).length ? `
              <div class="twin-dim-links">
                ${expandedDim.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`).join('')}
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${isOutreachOpen ? renderOutreachPanel(item, latestEv) : ''}

        <div class="twin-cand-footer">
          <div class="twin-feedback-row">
            <span class="twin-fb-label">Refine Twin:</span>
            <button type="button" class="twin-fb-btn ${fb?.verdict === 'good' ? 'is-active' : ''}" data-fb-good="${esc(item.key)}" aria-pressed="${fb?.verdict === 'good'}">Strong fit</button>
            <button type="button" class="twin-fb-btn ${fb?.verdict === 'bad' ? 'is-active-bad' : ''}" data-fb-bad="${esc(item.key)}" aria-pressed="${fb?.verdict === 'bad'}">Off target</button>
            <button type="button" class="twin-fb-btn" data-find-similar="${esc(item.key)}">Find similar ↗</button>
          </div>
          <button type="button" class="twin-dismiss-btn" data-dismiss-cand="${esc(item.key)}" title="Hide from this shortlist">Dismiss</button>
        </div>

        ${isOffTargetOpen ? `
          <div class="twin-reason-strip" role="group" aria-label="Why off target">
            <span>What should Twin adjust?</span>
            ${['Wrong domain', 'Not hands-on', 'Role unverified', 'Need direct email'].map(reason => `
              <button type="button" class="twin-reason-chip" data-fb-reason="${esc(reason)}" data-card-key="${esc(item.key)}">${esc(reason)}</button>
            `).join('')}
          </div>
        ` : ''}
      </article>
    `;
  }

  function renderOutreachPanel(item, latestEv) {
    const person = item.person;
    const summary = window.TwinReplyOptimizer.summarize();
    const override = STATE.draftOverrides[item.key] || {};
    const draftInfo = window.TwinReplyOptimizer.composeDraft(item, STATE.query, override.angle || '');
    const selectedChannel = override.channel || item.recommendedChannel || 'Email';
    const selectedAngle = override.angle || draftInfo.angle;
    const draftText = override.text ?? draftInfo.text;

    const channelOptions = [...new Set([
      person.email ? 'Email' : '',
      person.x ? 'X' : '',
      person.linkedin ? 'LinkedIn' : '',
      person.teamEmail ? 'Team email' : '',
      'LokaChat'
    ].filter(Boolean))];

    const showCompare = STATE.compareDraftKey === item.key;
    const isSim = summary.mode === 'simulated';

    return `
      <div class="twin-outreach-drawer" data-outreach-card="${esc(item.key)}">
        <div class="twin-outreach-row">
          <div class="twin-outreach-group">
            <span class="twin-outreach-label">Channel</span>
            <div class="twin-chip-row">
              ${channelOptions.map(ch => `
                <button type="button" class="twin-choice-chip ${selectedChannel === ch ? 'is-selected' : ''}" data-pick-channel="${esc(ch)}" data-card-key="${esc(item.key)}">
                  ${esc(ch)}${ch === item.recommendedChannel ? ' <em>Best</em>' : ''}
                </button>
              `).join('')}
              <span class="twin-choice-chip is-roadmap" title="Personal Agent calling requires recipient consent & telephony credentials (next phase).">Agent call <em>Next phase</em></span>
            </div>
          </div>
          <div class="twin-outreach-group">
            <span class="twin-outreach-label">Draft angle</span>
            <div class="twin-chip-row">
              ${Object.values(window.TwinReplyOptimizer.ANGLES).map(a => `
                <button type="button" class="twin-choice-chip ${selectedAngle === a.id ? 'is-selected' : ''}" data-pick-angle="${esc(a.id)}" data-card-key="${esc(item.key)}">
                  ${esc(a.label)}${summary.winningAngle?.key === a.id ? ' <em>Top reply</em>' : ''}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        ${draftInfo.wasAutoOptimized && !override.angle ? `
          <div class="twin-opt-callout">
            <div>
              <strong>Twin optimized this draft for higher reply rate</strong>
              <p>${esc(draftInfo.reason)}</p>
            </div>
            <div class="twin-opt-callout-actions">
              <button type="button" class="twin-btn-xs" data-toggle-compare="${esc(item.key)}">${showCompare ? 'Hide original' : 'Compare original'}</button>
              <button type="button" class="twin-btn-xs" data-revert-draft="${esc(item.key)}">Revert</button>
            </div>
          </div>
          ${showCompare ? `<div class="twin-draft-compare"><span>Original baseline draft:</span><p>${esc(draftInfo.originalText)}</p></div>` : ''}
        ` : ''}

        <textarea class="twin-draft-textarea" rows="3" data-draft-input="${esc(item.key)}" aria-label="Editable outreach message">${esc(draftText)}</textarea>

        <div class="twin-outreach-actions">
          <div class="twin-outreach-links">
            ${person.email ? `<a href="mailto:${esc(person.email)}" class="twin-link-pill">Open email ↗</a>` : ''}
            ${person.linkedin ? `<a href="${esc(person.linkedin)}" target="_blank" rel="noopener noreferrer" class="twin-link-pill">LinkedIn ↗</a>` : ''}
            ${person.x ? `<a href="${esc(person.x)}" target="_blank" rel="noopener noreferrer" class="twin-link-pill">X ↗</a>` : ''}
          </div>
          <div class="twin-outreach-cta">
            <button type="button" class="twin-btn-small" data-copy-draft="${esc(item.key)}">Copy draft</button>
            <button type="button" class="twin-btn-small primary" data-record-send="${esc(item.key)}">
              ${isSim ? 'Record send (Demo loop)' : 'Mark sent (Live)'}
            </button>
          </div>
        </div>

        ${latestEv ? `
          <div class="twin-outcome-tracker">
            <span>Track reply outcome (${latestEv.mode === 'simulated' ? 'Simulated demo' : 'Live'} · ${esc(latestEv.channel)}):</span>
            <div class="twin-outcome-btns">
              ${[['opened', 'Opened'], ['replied', 'Replied'], ['meeting', 'Meeting booked'], ['declined', 'No reply / declined']].map(([st, lbl]) => `
                <button type="button" class="twin-outcome-btn ${latestEv.status === st ? 'is-current' : ''}" data-mark-outcome="${esc(st)}" data-event-id="${esc(latestEv.id)}">${esc(lbl)}</button>
              `).join('')}
            </div>
          </div>
        ` : `<p class="twin-outreach-note">Draft stays fully editable. Recording sends & replies updates your local reply-rate optimization loop — no external message is sent automatically.</p>`}
      </div>
    `;
  }

  /* 9. Master Workbench Renderer & Event Binding */
  function renderWorkbench() {
    const container = document.getElementById('peopleWorkspaceContent');
    if (!container || !STATE.scored) return;

    const { candidates } = STATE.scored;
    const verifiedCount = candidates.filter(c => c.tier === 'verified').length;
    const countBadge = document.getElementById('mobileResultCount');
    if (countBadge) countBadge.textContent = `(${candidates.length})`;

    container.innerHTML = `
      <div class="twin-wb-shell">
        <div class="twin-wb-meta-bar">
          <div>
            <strong class="twin-wb-count">${candidates.length} candidates ranked</strong>
            <span class="twin-wb-sub">${verifiedCount} strong evidence matches · ${STATE.searchResult?.totalPoolSize || candidates.length} public records checked</span>
          </div>
          <button type="button" class="twin-btn-small" data-new-twin-search>New search</button>
        </div>

        ${renderReplyLoopSection()}
        ${renderIterationSection()}

        <div class="twin-cand-list">
          ${candidates.map(renderCandidateCard).join('')}
        </div>
      </div>
    `;

    // Safe avatar fallbacks
    container.querySelectorAll('.twin-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });

    bindWorkbenchEvents(container);
    syncRailLoopBadge();
  }

  function bindWorkbenchEvents(root) {
    root.querySelector('[data-new-twin-search]')?.addEventListener('click', () => {
      const work = document.getElementById('workspace');
      const pane = document.getElementById('peopleWorkspace');
      const mobileTabs = document.getElementById('mobileWorkbenchTabs');
      if (pane) pane.hidden = true;
      if (mobileTabs) mobileTabs.hidden = true;
      if (work) work.classList.remove('people-workspace-open', 'showing-search-results', 'twin-workbench-active');
      if (typeof window.openTwinApp === 'function') window.openTwinApp('people');
      renderHomeDirectory();
      document.getElementById('message')?.focus({ preventScroll: true });
    });

    // Reply-rate loop controls
    root.querySelector('[data-toggle-loop]')?.addEventListener('click', () => {
      STATE.loopExpanded = !STATE.loopExpanded;
      renderWorkbench();
    });

    root.querySelectorAll('[data-loop-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReplyOptimizer.setMode(btn.dataset.loopMode);
        rescoreAndIterate({
          trigger: 'reply-mode-switch',
          summary: `Switched reply-rate loop to ${btn.dataset.loopMode === 'simulated' ? 'Simulated demo' : 'Live self-reported'} mode`
        });
      });
    });

    root.querySelector('[data-toggle-auto-opt]')?.addEventListener('change', e => {
      window.TwinReplyOptimizer.setAutoOptimize(e.target.checked);
      renderWorkbench();
    });

    root.querySelectorAll('[data-run-sim-batch]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.loopExpanded = true;
        const { audit } = window.TwinReplyOptimizer.runSimulatedBatch(STATE.scored?.candidates || []);
        rescoreAndIterate({
          trigger: 'reply-auto-opt',
          summary: audit?.headline || 'Simulated 12-send A/B loop completed and rebalanced ranking',
          weightDiff: audit?.weightDiff || null,
          notice: audit ? `Auto-optimized from simulated reply loop: ${audit.headline}` : 'Simulated 12-send loop recorded.'
        });
      });
    });

    root.querySelector('[data-reset-sim]')?.addEventListener('click', () => {
      window.TwinReplyOptimizer.resetSimulated();
      rescoreAndIterate({
        trigger: 'reset-sim',
        summary: 'Cleared simulated outreach loop and restored balanced weights',
        notice: 'Simulated demo outreach data cleared.'
      });
    });

    root.querySelector('[data-undo-auto]')?.addEventListener('click', () => {
      if (window.TwinReplyOptimizer.undoLastOptimization()) {
        rescoreAndIterate({
          trigger: 'undo-auto-opt',
          summary: 'Reverted weights to state before last reply-rate auto-optimization',
          notice: 'Undid last reply-rate weight adjustment.'
        });
      }
    });

    // Iteration & Weight Tuner controls
    root.querySelectorAll('[data-restore-version]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ver = Number(btn.dataset.restoreVersion);
        const restored = window.TwinIterationStore.restoreVersion(STATE.query, ver);
        if (restored) {
          const prefs = window.TwinIterationStore.getPreferences();
          STATE.scored = window.TwinScoringEngine.scoreCandidates(STATE.searchResult, {
            weights: restored.weights,
            preferences: prefs.tags || {}
          });
          STATE.lastNotice = `Viewing Iteration #${ver}: ${restored.summary}`;
          renderWorkbench();
        }
      });
    });

    root.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const presetId = btn.dataset.preset;
        const preset = window.TwinScoringEngine.PRESETS[presetId];
        window.TwinIterationStore.applyPreset(presetId);
        rescoreAndIterate({
          trigger: 'weight-preset',
          summary: `Applied "${preset?.label || presetId}" scoring weights`,
          notice: `Re-ranked shortlist with ${preset?.label || presetId} focus.`
        });
      });
    });

    root.querySelector('[data-toggle-tuner]')?.addEventListener('click', () => {
      STATE.tunerExpanded = !STATE.tunerExpanded;
      renderWorkbench();
    });

    root.querySelectorAll('[data-weight-slider]').forEach(input => {
      input.addEventListener('input', () => {
        const key = input.dataset.weightSlider;
        const span = root.querySelector(`[data-weight-display="${key}"]`);
        if (span) span.textContent = input.value + '%';
      });
    });

    root.querySelector('[data-reset-weights]')?.addEventListener('click', () => {
      window.TwinIterationStore.applyPreset('balanced');
      rescoreAndIterate({
        trigger: 'weight-reset',
        summary: 'Reset all 6 dimensions to Balanced default weights'
      });
    });

    root.querySelector('[data-apply-weights]')?.addEventListener('click', () => {
      const nextWeights = {};
      root.querySelectorAll('[data-weight-slider]').forEach(input => {
        nextWeights[input.dataset.weightSlider] = Number(input.value) / 100;
      });
      window.TwinIterationStore.setWeights(nextWeights, 'custom');
      rescoreAndIterate({
        trigger: 'weight-adjust',
        summary: 'Custom 6-dimension weight tuning applied',
        notice: 'Re-scored and re-ranked all candidates with your custom weights.'
      });
    });

    // Dimension inspect & nudge
    root.querySelectorAll('[data-inspect-dim]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cardKey = btn.dataset.cardKey;
        const dimKey = btn.dataset.inspectDim;
        STATE.expandedDimByCard[cardKey] = STATE.expandedDimByCard[cardKey] === dimKey ? null : dimKey;
        renderWorkbench();
      });
    });

    root.querySelectorAll('[data-nudge-dim]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dimKey = btn.dataset.nudgeDim;
        const dir = Number(btn.dataset.nudgeDir);
        const meta = window.TwinScoringEngine.DIMENSIONS.find(d => d.key === dimKey);
        const { diff } = window.TwinIterationStore.nudgeDimensionWeight(dimKey, dir);
        rescoreAndIterate({
          trigger: 'dimension-feedback',
          summary: `${dir > 0 ? 'Prioritized' : 'Reduced weight on'} ${meta?.label || dimKey}`,
          weightDiff: diff
        });
      });
    });

    // Candidate feedback (Strong fit / Off target + reason / Find similar / Dismiss)
    root.querySelectorAll('[data-fb-good]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.fbGood;
        const cand = STATE.scored.candidates.find(c => c.key === key);
        if (!cand) return;
        STATE.offTargetKey = null;
        window.TwinIterationStore.recordCandidateFeedback(cand, 'good');
        rescoreAndIterate({
          trigger: 'candidate-like',
          summary: `Boosted profiles matching ${cand.person.name}’s tags & domain`,
          notice: `Saved Strong fit for ${cand.person.name} — updated Request fit across shortlist.`
        });
      });
    });

    root.querySelectorAll('[data-fb-bad]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.fbBad;
        STATE.offTargetKey = STATE.offTargetKey === key ? null : key;
        renderWorkbench();
      });
    });

    root.querySelectorAll('[data-fb-reason]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.cardKey;
        const reason = btn.dataset.fbReason;
        const cand = STATE.scored.candidates.find(c => c.key === key);
        if (!cand) return;
        STATE.offTargetKey = null;
        const { weightNote } = window.TwinIterationStore.recordCandidateFeedback(cand, 'bad', reason);
        rescoreAndIterate({
          trigger: 'candidate-feedback',
          summary: `Marked ${cand.person.name} off-target (${reason})${weightNote ? ' · ' + weightNote : ''}`,
          notice: `Feedback saved (${reason})${weightNote ? ' — ' + weightNote : ''}. Shortlist re-ranked.`
        });
      });
    });

    root.querySelectorAll('[data-find-similar]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.findSimilar;
        const cand = STATE.scored.candidates.find(c => c.key === key);
        if (!cand) return;
        const prompt = `Find people similar to ${cand.person.name} at ${cand.person.organization}.`;
        void runSearch(prompt, { anchorKey: cand.key, anchorName: cand.person.name });
      });
    });

    root.querySelectorAll('[data-dismiss-cand]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.dismissCand;
        const cand = STATE.scored.candidates.find(c => c.key === key);
        window.TwinIterationStore.toggleDismiss(key, true);
        rescoreAndIterate({
          trigger: 'candidate-dismiss',
          summary: `Dismissed ${cand?.person?.name || 'candidate'} and filled next best match`
        });
      });
    });

    // Outreach panel controls
    root.querySelectorAll('[data-open-outreach]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.openOutreach;
        STATE.expandedOutreachKey = STATE.expandedOutreachKey === key ? null : key;
        renderWorkbench();
      });
    });

    root.querySelectorAll('[data-pick-channel]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.cardKey;
        STATE.draftOverrides[key] = { ...(STATE.draftOverrides[key] || {}), channel: btn.dataset.pickChannel };
        renderWorkbench();
      });
    });

    root.querySelectorAll('[data-pick-angle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.cardKey;
        const cand = STATE.scored.candidates.find(c => c.key === key);
        if (!cand) return;
        const nextDraft = window.TwinReplyOptimizer.composeDraft(cand, STATE.query, btn.dataset.pickAngle);
        STATE.draftOverrides[key] = { ...(STATE.draftOverrides[key] || {}), angle: btn.dataset.pickAngle, text: nextDraft.text };
        renderWorkbench();
      });
    });

    root.querySelectorAll('[data-draft-input]').forEach(area => {
      area.addEventListener('input', () => {
        const key = area.dataset.draftInput;
        STATE.draftOverrides[key] = { ...(STATE.draftOverrides[key] || {}), text: area.value };
      });
    });

    root.querySelectorAll('[data-toggle-compare]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggleCompare;
        STATE.compareDraftKey = STATE.compareDraftKey === key ? null : key;
        renderWorkbench();
      });
    });

    root.querySelectorAll('[data-revert-draft]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.revertDraft;
        const cand = STATE.scored.candidates.find(c => c.key === key);
        if (!cand) return;
        const base = window.TwinReplyOptimizer.composeDraft(cand, STATE.query, 'problem-first');
        STATE.draftOverrides[key] = { ...(STATE.draftOverrides[key] || {}), angle: 'problem-first', text: base.originalText };
        renderWorkbench();
      });
    });

    root.querySelectorAll('[data-copy-draft]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const key = btn.dataset.copyDraft;
        const text = root.querySelector(`[data-draft-input="${CSS.escape(key)}"]`)?.value || '';
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = 'Copied';
          setTimeout(() => { btn.textContent = 'Copy draft'; }, 1400);
        } catch {
          btn.textContent = 'Ready to copy';
        }
      });
    });

    root.querySelectorAll('[data-record-send]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.recordSend;
        const cand = STATE.scored.candidates.find(c => c.key === key);
        if (!cand) return;
        const override = STATE.draftOverrides[key] || {};
        const sum = window.TwinReplyOptimizer.summarize();
        const { audit } = window.TwinReplyOptimizer.recordSend({
          candidate: cand,
          channel: override.channel || cand.recommendedChannel,
          angle: override.angle || cand.recommendedAngle,
          mode: sum.mode,
          scoreSnapshot: cand.scoresMap
        });
        if (audit) {
          rescoreAndIterate({
            trigger: 'reply-auto-opt',
            summary: audit.headline,
            weightDiff: audit.weightDiff,
            notice: `Recorded send for ${cand.person.name} · Auto-optimized ranking.`
          });
        } else {
          STATE.lastNotice = `Recorded send to ${cand.person.name} (${sum.mode === 'simulated' ? 'Simulated demo' : 'Live'}). Mark a reply when received.`;
          renderWorkbench();
        }
      });
    });

    root.querySelectorAll('[data-mark-outcome]').forEach(btn => {
      btn.addEventListener('click', () => {
        const eventId = btn.dataset.eventId;
        const status = btn.dataset.markOutcome;
        const result = window.TwinReplyOptimizer.updateOutcome(eventId, status);
        const audit = result?.audit || null;
        if (audit) {
          rescoreAndIterate({
            trigger: 'reply-auto-opt',
            summary: audit.headline,
            weightDiff: audit.weightDiff,
            notice: `Reply recorded (${status}) → Twin auto-optimized ranking & drafts.`
          });
        } else {
          STATE.lastNotice = `Outcome updated to "${status}" in reply-rate loop.`;
          renderWorkbench();
        }
      });
    });
  }

  /* 10. Bootstrap */
  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    mountIdentityBar();
    ensureMobileSwitcher();
    renderHomeDirectory();

    // Observe homePeopleLists visibility to keep public directory populated whenever Find people opens
    const homeLists = document.getElementById('homePeopleLists');
    if (homeLists) {
      const obs = new MutationObserver(() => {
        if (!homeLists.hidden && !homeLists.querySelector('.twin-directory-shell')) {
          renderHomeDirectory();
        }
      });
      obs.observe(homeLists, { attributes: true, childList: true });
    }

    // Check if landing page handed off a pending people search
    try {
      const pending = sessionStorage.getItem('loka.pendingPeopleSearch');
      if (pending && document.getElementById('workspace') && !document.getElementById('workspace').hidden) {
        sessionStorage.removeItem('loka.pendingPeopleSearch');
        setTimeout(() => { void runSearch(pending); }, 120);
      }
    } catch {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    setTimeout(init, 0);
  }

  window.TwinFinderWorkbench = Object.freeze({
    init,
    runSearch,
    renderHomeDirectory,
    renderWorkbench,
    setMobilePane,
    getState: () => STATE
  });
})();
