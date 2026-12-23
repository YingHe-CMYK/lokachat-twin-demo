/* Quiet Luxury · 1:1 Twin Onboarding + Persistent Identity Pulse + Inline 5-Dim Results + Progressive Detail Drawer. */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';

  const truncateCopy = (text, max = 110) => {
    const clean = String(text || '').trim();
    if (clean.length <= max) return clean;
    return clean.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '…';
  };

  const SHORT_DIM_LABEL = {
    similarity: 'Fit',
    contribution: 'Hands-on',
    outcomes: 'Proof',
    crossVerify: 'Verified',
    contactability: 'Reach'
  };

  const GOAL_PRESETS = [
    { label: 'Cash-flow exchange', value: 'Building a recurring-revenue exchange and verifying how institutional buyers underwrite bids' },
    { label: 'AI infra founding hire', value: 'Hiring a founding AI infrastructure engineer who shipped inference systems at scale' },
    { label: 'SaaS → API thesis', value: 'Validating whether enterprise buyers are shifting SaaS budgets toward model APIs' }
  ];

  const STATE = {
    mode: 'home',              // 'home' | 'clarify' | 'results'
    query: '',
    anchorKey: '',
    anchorName: '',
    clarification: null,
    searchResult: null,
    scored: null,
    reorderedFlash: false,
    curationNote: '',
    radarExpanded: false,
    mindDrawerOpen: false,
    pulseEditing: false,
    sortMenuOpen: false,
    detailKey: null,
    offTargetOpen: false,
    revisingWhisperId: null,
    // Onboarding local form drafts
    obRole: 'Founder',
    obGoal: '',
    obBias: 'evidence',
    obTone: 'Brief',
    // Pulse editor drafts
    pulseRole: 'Founder',
    pulseGoal: '',
    pulseBias: 'evidence',
    pulseTone: 'Brief',
    mounted: false
  };

  function shouldActivate() {
    const params = new URLSearchParams(location.search);
    return params.get('home') !== '1';
  }

  function getRoot() {
    let root = document.getElementById('day1TwinApp');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'day1TwinApp';
    root.className = 'quiet-app';
    document.body.prepend(root);
    return root;
  }

  function syncDraftsFromMind(mind) {
    if (!STATE.obGoal) STATE.obGoal = mind.currentGoal || window.TwinMindEngine.DEFAULT_GOAL;
    STATE.obRole = STATE.obRole || mind.role || 'Founder';
    STATE.obBias = STATE.obBias || mind.bias || 'evidence';
    STATE.obTone = STATE.obTone || mind.tone || 'Brief';
  }

  function renderTopbar(mind) {
    const threads = (window.TwinMessagesDrawer?.readThreads?.() || []).filter(t => t.messages.length > 0);
    return `
      <header class="quiet-topbar">
        <div class="quiet-topbar-inner">
          <div class="quiet-brand-group">
            <button type="button" class="quiet-nora-anchor" data-toggle-mind aria-expanded="${STATE.mindDrawerOpen}" aria-label="Open Nora mind and preferences">
              <i class="quiet-pulse-dot" aria-hidden="true"></i>
              <span class="quiet-brand-title">Nora</span>
              ${!mind.onboarded ? '<span class="quiet-brand-sub">· 1:1 Twin</span>' : ''}
            </button>
            ${STATE.mode !== 'home' ? `<button type="button" class="quiet-home-crumb" data-go-home>← Home</button>` : ''}
          </div>
          <button type="button" class="quiet-msg-anchor" data-open-inbox>
            <span>Messages</span>
            <span class="quiet-msg-count" id="quietMsgCount" ${threads.length ? '' : 'hidden'}>${threads.length}</span>
          </button>
        </div>
      </header>
    `;
  }

  /* Option 1B: 15-second Lightweight Twin Onboarding grounded in Personal Info (Zero email/calendar sync) */
  function renderOnboarding(mind) {
    syncDraftsFromMind(mind);
    return `
      <section class="quiet-onboard" aria-label="Build your 1:1 Twin">
        <div class="onboard-head">
          <span class="onboard-kicker">15-second setup · Shapes how your Twin thinks &amp; finds people</span>
          <h1>Build your 1:1 Twin</h1>
          <p>Start in 15 seconds. Share three personal signals about who you are—Nora learns from every decision you make from here.</p>
        </div>

        <form class="onboard-card" data-onboard-form>
          <div class="onboard-field">
            <span class="onboard-label">1. Who are you right now?</span>
            <div class="onboard-pills">
              ${['Founder', 'Investor', 'Operator', 'Researcher'].map(r => `
                <button type="button" class="q-chip-soft ${STATE.obRole === r ? 'is-active' : ''}" data-ob-role="${r}">${r}</button>
              `).join('')}
            </div>
          </div>

          <div class="onboard-field">
            <label class="onboard-label" for="obGoalInput">2. What is the main problem you’re trying to crack?</label>
            <input id="obGoalInput" type="text" class="onboard-input" data-ob-goal value="${esc(STATE.obGoal)}" placeholder="e.g. Verifying how institutional buyers underwrite recurring revenue">
            <div class="onboard-presets">
              ${GOAL_PRESETS.map((p, idx) => `
                <button type="button" class="onboard-preset-btn" data-ob-preset="${idx}">${esc(p.label)}</button>
              `).join('')}
            </div>
          </div>

          <div class="onboard-field">
            <span class="onboard-label">3. How do you prefer to judge people &amp; write?</span>
            <div class="onboard-dual-pills">
              <div class="onboard-pills">
                ${[['evidence', 'Proof first'], ['demand', 'Fast signal'], ['owner', 'Direct owners']].map(([id, lbl]) => `
                  <button type="button" class="q-chip-soft ${STATE.obBias === id ? 'is-active' : ''}" data-ob-bias="${id}">${lbl}</button>
                `).join('')}
              </div>
              <div class="onboard-pills">
                ${['Brief', 'Warm', 'Direct'].map(t => `
                  <button type="button" class="q-chip-soft ${STATE.obTone === t ? 'is-active' : ''}" data-ob-tone="${t}">${t}</button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="onboard-foot">
            <button type="button" class="q-text-btn" data-skip-onboard>Skip · load sample Twin</button>
            <button type="submit" class="q-btn-navy">Wake Nora →</button>
          </div>
        </form>
      </section>
    `;
  }

  /* Persistent Top 1:1 Personal Identity Pulse (Shown after entering dialogue/home & results) */
  function renderIdentityPulse(mind, { compact = false } = {}) {
    const biasLbl = window.TwinMindEngine.biasLabelOf(mind.bias);
    const goalText = mind.currentGoal || mind.hypothesis?.statement || window.TwinMindEngine.DEFAULT_GOAL;

    return `
      <div class="quiet-pulse-strip ${compact ? 'is-compact' : ''} ${STATE.pulseEditing ? 'is-editing' : ''}" aria-label="Your 1:1 Twin profile">
        <div class="pulse-row">
          <div class="pulse-id">
            <span class="pulse-avatar" aria-hidden="true">${esc(initialsOf(mind.role || 'You'))}</span>
            <div class="pulse-copy">
              <div class="pulse-meta">
                <strong>${esc(mind.role || 'Founder')}</strong>
                <span class="pulse-sep">·</span>
                <span>${esc(biasLbl)}</span>
                <span class="pulse-sep">·</span>
                <span>${esc(mind.tone || 'Brief')}</span>
              </div>
              <p class="pulse-goal">${esc(truncateCopy(goalText, compact ? 92 : 84))}</p>
            </div>
          </div>
          <button type="button" class="pulse-tune-btn" data-toggle-pulse aria-expanded="${STATE.pulseEditing}">${STATE.pulseEditing ? 'Done' : 'Tune Twin'}</button>
        </div>

        ${STATE.pulseEditing ? `
          <form class="pulse-editor" data-pulse-form>
            <div class="pulse-editor-grid">
              <div class="pulse-ed-group">
                <small>Role</small>
                <div class="onboard-pills">
                  ${['Founder', 'Investor', 'Operator', 'Researcher'].map(r => `
                    <button type="button" class="q-chip-soft sm ${STATE.pulseRole === r ? 'is-active' : ''}" data-pulse-role="${r}">${r}</button>
                  `).join('')}
                </div>
              </div>
              <div class="pulse-ed-group">
                <small>Judgment &amp; tone</small>
                <div class="onboard-pills">
                  ${[['evidence', 'Proof first'], ['demand', 'Fast signal'], ['owner', 'Direct owners']].map(([id, lbl]) => `
                    <button type="button" class="q-chip-soft sm ${STATE.pulseBias === id ? 'is-active' : ''}" data-pulse-bias="${id}">${lbl}</button>
                  `).join('')}
                  ${['Brief', 'Warm', 'Direct'].map(t => `
                    <button type="button" class="q-chip-soft sm ${STATE.pulseTone === t ? 'is-active' : ''}" data-pulse-tone="${t}">${t}</button>
                  `).join('')}
                </div>
              </div>
            </div>
            <div class="pulse-goal-edit">
              <input type="text" data-pulse-goal value="${esc(STATE.pulseGoal)}" placeholder="What are you trying to crack right now?" aria-label="Current focus">
              <button type="submit" class="q-btn-navy sm">Update</button>
            </div>
          </form>
        ` : ''}
      </div>
    `;
  }

  /* Quiet Home: Personal Identity Pulse + 2 Frameless Whispers + Super Input + 52px Bottom 9-People Dock */
  function renderHome(mind) {
    const whispers = window.TwinMindEngine.getActiveWhispers();
    const nine = window.TwinPeopleCorpus.getDay1Directory();
    const groups = window.TwinPeopleCorpus.getGroupedDay1Directory();
    const threads = window.TwinMessagesDrawer?.readThreads?.() || [];

    return `
      <section class="quiet-home">
        ${renderIdentityPulse(mind)}

        <div class="quiet-whispers" aria-label="Nora’s observations">
          ${whispers.map(w => `
            <article class="quiet-whisper" data-whisper-id="${esc(w.id)}">
              <span class="whisper-kicker">${esc(w.kicker)}${w.note ? ` · <em>${esc(w.note)}</em>` : ''}</span>
              <p class="whisper-text">${esc(w.text)}</p>
              <div class="whisper-actions">
                <button type="button" class="whisper-primary" data-whisper-act="${esc(w.id)}">${esc(w.actionLabel)}</button>
                <span class="whisper-cal">
                  <button type="button" class="whisper-cal-btn ${w.status === 'confirmed' ? 'is-done' : ''}" data-whisper-yes="${esc(w.id)}">Spot on</button>
                  <span class="cal-sep" aria-hidden="true">·</span>
                  <button type="button" class="whisper-cal-btn" data-whisper-no="${esc(w.id)}">Not quite</button>
                </span>
              </div>
              ${STATE.revisingWhisperId === w.id ? `
                <form class="whisper-revise-form" data-revise-form="${esc(w.id)}">
                  <input type="text" data-revise-input placeholder="What’s closer?" aria-label="Correct Nora’s observation" autofocus>
                  <button type="submit" class="q-text-btn strong">Update</button>
                </form>
              ` : ''}
            </article>
          `).join('')}
        </div>

        <form class="quiet-composer" data-search-form>
          <textarea rows="2" data-search-input placeholder="What are you trying to solve, or who do you need to trust?" aria-label="Ask Nora"></textarea>
          <div class="quiet-composer-foot">
            <span class="quiet-composer-spacer"></span>
            <button type="submit" class="quiet-submit-btn" aria-label="Ask Nora">↑</button>
          </div>
        </form>

        <div class="quiet-radar-wrap">
          <button type="button" class="quiet-radar-dock" data-toggle-radar aria-expanded="${STATE.radarExpanded}">
            <span class="radar-left">
              <span class="radar-avatars" aria-hidden="true">
                ${nine.slice(0, 4).map(p => `
                  <span class="radar-dot">
                    <span>${esc(initialsOf(p.name))}</span>
                    ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                  </span>
                `).join('')}
              </span>
              <span class="radar-copy"><strong>Held quietly for you</strong> <small>· 9 people</small></span>
            </span>
            <span class="radar-arrow">${STATE.radarExpanded ? 'Hide ↑' : 'Browse 9 →'}</span>
          </button>

          ${STATE.radarExpanded ? `
            <div class="quiet-radar-sheet" role="region" aria-label="9 recommended people">
              ${groups.map(group => `
                <div class="radar-group">
                  <span class="radar-group-title">${esc(group.title)}</span>
                  <div class="quiet-sheet-list">
                    ${group.people.map(person => {
                      const t = threads.find(item => item.candidateKey === person.key && item.messages.length > 0);
                      const msgText = !t ? 'Message' : t.status === 'replied' ? 'Replied' : t.status === 'agent_handoff' ? 'Introduced' : 'Sent';
                      return `
                        <div class="quiet-row is-directory-row" data-inspect-directory="${esc(person.key)}" tabindex="0" role="button">
                          <span class="q-avatar" aria-hidden="true">
                            <span>${esc(initialsOf(person.name))}</span>
                            ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                          </span>
                          <div class="quiet-row-body">
                            <div class="quiet-row-top">
                              <strong>${esc(person.name)}</strong>
                              <span>${esc(person.role)}${person.organization ? ', ' + esc(person.organization) : ''}</span>
                              ${(person.sources || []).length >= 2 ? '<i class="verified-dot" title="Cross-verified across independent sources"></i>' : ''}
                            </div>
                            <p class="quiet-row-why">${esc(truncateCopy(person.bio || person.companyDescription || '', 116))}</p>
                          </div>
                          <button type="button" class="quiet-row-msg ${t ? 'is-sent' : ''}" data-card-message-btn="${esc(person.key)}" data-msg-person="${esc(person.key)}">${esc(msgText)}</button>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderClarify(mind) {
    const c = STATE.clarification;
    if (!c) return '';
    return `
      <section class="quiet-stream">
        ${renderIdentityPulse(mind, { compact: true })}
        <h1 class="quiet-query-heading">${esc(c.originalQuery)}</h1>
        <p class="quiet-curation">${esc(c.question)}</p>

        <div class="quiet-clarify-list">
          ${c.options.map((opt, idx) => `
            <button type="button" class="quiet-clarify-row" data-pick-clarify="${idx}">
              <div>
                <strong>${esc(opt.title)}</strong>
                <span>${esc(opt.detail)}</span>
              </div>
              <span class="clarify-arrow" aria-hidden="true">→</span>
            </button>
          `).join('')}
        </div>

        <form class="quiet-composer compact" data-clarify-form>
          <textarea rows="1" data-clarify-input placeholder="Or narrow it in your own words…" aria-label="Narrow your question"></textarea>
          <div class="quiet-composer-foot">
            <button type="button" class="q-text-btn" data-skip-clarify>Search all</button>
            <button type="submit" class="quiet-submit-btn sm" aria-label="Continue">↑</button>
          </div>
        </form>
      </section>
    `;
  }

  /* Results: Persistent Identity Pulse + Master Sheet with Inline 5-Dim Micro-Bars (Zero reply-rate chart) */
  function renderResults(mind) {
    if (!STATE.scored) return '';
    const { candidates } = STATE.scored;
    const strong = candidates.filter(c => c.tier === 'verified');
    const worth = candidates.filter(c => c.tier !== 'verified');
    const threads = window.TwinMessagesDrawer?.readThreads?.() || [];

    const sortLabel = mind.focusDimension
      ? (window.TwinScoringEngine.DIMENSIONS.find(d => d.key === mind.focusDimension)?.label || 'Balanced')
      : window.TwinMindEngine.biasLabelOf(mind.bias);

    const renderListBlock = (list) => list.map(item => {
      const { person, rank, rankDelta, total, dimensions } = item;
      const isSelected = STATE.detailKey === item.key;
      const t = threads.find(th => th.candidateKey === item.key && th.messages.length > 0);
      const msgText = !t ? 'Message' : t.status === 'replied' ? 'Replied' : t.status === 'agent_handoff' ? 'Introduced' : 'Sent';
      const hasMultiSource = (person.sources || []).length >= 2;
      const oneLineFact = person.counterparty
        ? `${truncateCopy(person.bio, 76)} · Buyer view: ${person.counterparty.name}`
        : truncateCopy(person.bio || person.companyDescription || '', 104);

      return `
        <div class="quiet-row is-result-row ${isSelected ? 'is-selected' : ''}" data-open-detail="${esc(item.key)}" tabindex="0" role="button">
          <div class="quiet-row-main">
            <span class="quiet-row-num">${String(rank).padStart(2, '0')}${STATE.reorderedFlash && rankDelta > 0 ? `<em class="row-delta">↑${rankDelta}</em>` : ''}</span>
            <span class="q-avatar" aria-hidden="true">
              <span>${esc(initialsOf(person.name))}</span>
              ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
            </span>
            <div class="quiet-row-body">
              <div class="quiet-row-top">
                <strong>${esc(person.name)}</strong>
                <span>${esc(person.role)}${person.organization ? ', ' + esc(person.organization) : ''}</span>
                ${hasMultiSource ? '<i class="verified-dot" title="Corroborated across independent sources"></i>' : ''}
              </div>
              <p class="quiet-row-why">${esc(oneLineFact)}</p>
            </div>
          </div>

          <div class="quiet-row-right">
            <div class="row-5dim" role="group" aria-label="5 verification signals for ${esc(person.name)}">
              ${(dimensions || []).map(d => {
                const isFocused = mind.focusDimension === d.key;
                const shortLbl = SHORT_DIM_LABEL[d.key] || d.label;
                const tipText = `${person.name} · ${d.label} (${d.score}): ${d.summary}`;
                return `
                  <button type="button"
                    class="row-dim-chip ${isFocused ? 'is-active' : ''}"
                    data-focus-dim="${esc(d.key)}"
                    data-dim-tip="${esc(tipText)}"
                    title="${esc(tipText)}">
                    <span class="row-dim-head">
                      <span class="row-dim-lbl">${esc(shortLbl)}</span>
                      <span class="row-dim-val">${d.score}</span>
                    </span>
                    <span class="row-dim-track"><i style="width:${d.score}%"></i></span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="row-score-actions">
              <span class="quiet-row-score" title="Click row for buyer counterparty check & sources">${total}</span>
              <button type="button" class="quiet-row-msg ${t ? 'is-sent' : ''}" data-card-message-btn="${esc(item.key)}" data-msg-person="${esc(item.key)}">${esc(msgText)}</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <section class="quiet-stream is-results-stream ${STATE.detailKey ? 'has-detail-open' : ''}">
        ${renderIdentityPulse(mind, { compact: true })}

        <div class="results-top-block">
          <h1 class="quiet-query-heading">${esc(STATE.query)}</h1>
          <div class="results-meta-row">
            <p class="quiet-curation">
              ${STATE.curationNote
                ? esc(STATE.curationNote)
                : `${strong.length} strong matches, weighted toward ${esc(sortLabel.toLowerCase())}. Click any signal to re-rank, or click a row for full proof.`}
            </p>
            <div class="sort-anchor">
              ${mind.focusDimension ? `<button type="button" class="q-text-btn" data-focus-dim="">Reset balanced</button>` : ''}
              <button type="button" class="sort-trigger" data-toggle-sort aria-expanded="${STATE.sortMenuOpen}">Sort: ${esc(sortLabel)} ▾</button>
              ${STATE.sortMenuOpen ? `
                <div class="sort-popover" role="menu">
                  <button type="button" role="menuitem" class="${!mind.focusDimension ? 'is-active' : ''}" data-focus-dim="">Balanced (${esc(window.TwinMindEngine.biasLabelOf(mind.bias))})</button>
                  ${window.TwinScoringEngine.DIMENSIONS.map(d => `
                    <button type="button" role="menuitem" class="${mind.focusDimension === d.key ? 'is-active' : ''}" data-focus-dim="${esc(d.key)}">${esc(d.label)}</button>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        </div>

        <div class="dim-hover-bar" id="quietDimHoverBar" hidden></div>

        ${strong.length ? `
          <div class="quiet-section-label">Strong matches <span>${strong.length}</span></div>
          <div class="quiet-master-sheet">${renderListBlock(strong)}</div>
        ` : ''}

        ${worth.length ? `
          <div class="quiet-section-label muted">Worth a look <span>${worth.length}</span></div>
          <div class="quiet-master-sheet is-secondary">${renderListBlock(worth)}</div>
        ` : ''}

        <form class="quiet-composer compact followup" data-search-form>
          <textarea rows="1" data-search-input placeholder="Narrow, redirect, or ask something else…" aria-label="Follow up with Nora"></textarea>
          <div class="quiet-composer-foot">
            <span class="quiet-composer-spacer"></span>
            <button type="submit" class="quiet-submit-btn sm" aria-label="Ask Nora">↑</button>
          </div>
        </form>
      </section>
    `;
  }

  /* Right 500px Progressive Detail Drawer: 5-dim clickable bars, counterparty, sources, 4-step reachability */
  function renderDetailDrawer() {
    if (!STATE.detailKey) return '';
    let item = STATE.scored?.candidates?.find(c => c.key === STATE.detailKey) || null;
    if (!item) {
      const person = window.TwinPeopleCorpus.findByKey(STATE.detailKey);
      if (!person) return '';
      const synthetic = window.TwinScoringEngine.scoreCandidates(
        { intent: { tokens: [], targetRoles: [person.roleCategory] }, matches: [{ person, rawRelevance: 70, directHits: [], expandedHits: 2, roleAligned: true }] },
        { mindDirectives: window.TwinMindEngine.getScoringDirectives() }
      );
      item = synthetic.candidates[0];
    }

    const { person, total, dimensions } = item;
    const mind = window.TwinMindEngine.getState();
    const first = person.name.split(' ')[0];
    const buckets = person.evidenceBuckets || { interviews: [], press: [], official: [] };
    const wf = person.contactWaterfall || { steps: [] };
    const sourceCols = [
      ['Interviews', buckets.interviews],
      ['Press', buckets.press],
      ['Records', buckets.official]
    ].filter(([, list]) => list && list.length > 0);

    return `
      <div class="quiet-backdrop detail-only" data-close-detail></div>
      <aside class="quiet-drawer quiet-detail-drawer" aria-label="${esc(person.name)} details">
        <div class="drawer-sheet-handle" aria-hidden="true"></div>
        <div class="detail-head">
          <div class="detail-head-id">
            <span class="q-avatar lg" aria-hidden="true">
              <span>${esc(initialsOf(person.name))}</span>
              ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" referrerpolicy="no-referrer">` : ''}
            </span>
            <div class="detail-title">
              <h2>${esc(person.name)}</h2>
              <p>${esc(person.role)}${person.organization ? ' · ' + esc(person.organization) : ''}</p>
            </div>
          </div>
          <div class="detail-head-right">
            <div class="detail-score-box"><strong>${total}</strong><small>Score</small></div>
            <button type="button" class="quiet-close" data-close-detail aria-label="Close details">×</button>
          </div>
        </div>

        <div class="drawer-scroll detail-body">
          <p class="detail-lead">${esc(person.bio || person.companyDescription || '')}</p>

          <section class="detail-sec">
            <div class="detail-sec-head">
              <h3>Why ${total}</h3>
              <small>Click any signal to re-rank</small>
            </div>
            <div class="detail-5dim">
              ${dimensions.map(d => `
                <button type="button" class="dim-bar-row ${mind.focusDimension === d.key ? 'is-focused' : ''}" data-focus-dim="${esc(d.key)}">
                  <span class="dim-bar-top">
                    <span class="dim-name">${esc(d.label)}</span>
                    <span class="dim-right">
                      <em class="dim-hover-hint">${mind.focusDimension === d.key ? 'Active' : 'Prioritize ↗'}</em>
                      <strong>${d.score}</strong>
                    </span>
                  </span>
                  <span class="dim-track"><i style="width:${d.score}%"></i></span>
                  <span class="dim-note">${esc(d.summary)}</span>
                  ${d.gap ? `<span class="dim-caution">Check next: ${esc(d.gap)}</span>` : ''}
                </button>
              `).join('')}
            </div>
          </section>

          ${person.counterparty ? `
            <section class="detail-sec">
              <div class="detail-sec-head"><h3>Buyer’s view · ${esc(person.counterparty.name)}, ${esc(person.counterparty.org)}</h3></div>
              <div class="detail-cp-block">
                <p>${esc(person.counterparty.why)}</p>
                <p class="detail-quote-inline"><strong>Ask him:</strong> ${esc(person.counterparty.ask)}</p>
                <div class="detail-cp-links">
                  ${person.counterparty.proofUrl ? `<a href="${esc(person.counterparty.proofUrl)}" target="_blank" rel="noopener noreferrer" class="q-text-btn">Read interview ↗</a>` : ''}
                  <button type="button" class="q-text-btn strong" data-msg-counterparty="${esc(item.key)}">Message ${esc(person.counterparty.name.split(' ')[0])} →</button>
                </div>
              </div>
            </section>
          ` : ''}

          ${sourceCols.length ? `
            <section class="detail-sec">
              <div class="detail-sec-head"><h3>Sources</h3></div>
              <div class="detail-sources">
                ${sourceCols.map(([lbl, links]) => `
                  <div class="src-group">
                    <small>${esc(lbl)}</small>
                    ${links.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join('')}
                  </div>
                `).join('')}
              </div>
            </section>
          ` : ''}

          <section class="detail-sec">
            <div class="detail-sec-head"><h3>How to reach</h3></div>
            <ol class="reach-timeline">
              ${(wf.steps || []).map(st => `
                <li class="reach-step is-${esc(st.status)}">
                  <i class="reach-dot" aria-hidden="true"></i>
                  <div><strong>${esc(st.label)}</strong><small>${esc(st.detail)}</small></div>
                </li>
              `).join('')}
            </ol>
          </section>

          ${person.askFirst ? `
            <section class="detail-sec">
              <div class="detail-sec-head"><h3>Good first question</h3></div>
              <blockquote class="detail-ask-quote">${esc(person.askFirst)}</blockquote>
              <button type="button" class="q-text-btn strong" data-use-question="${esc(person.key)}">Use in message →</button>
            </section>
          ` : ''}

          <section class="detail-sec detail-cal-sec">
            <div class="detail-cal-row">
              <button type="button" class="q-text-btn" data-cal-good="${esc(person.key)}">More like this</button>
              <span class="cal-sep">·</span>
              <button type="button" class="q-text-btn" data-cal-bad>Not a fit</button>
              <span class="cal-sep">·</span>
              <button type="button" class="q-text-btn" data-similar-person="${esc(person.key)}">Find similar →</button>
            </div>
            ${STATE.offTargetOpen ? `
              <div class="detail-off-reasons">
                ${['Too high-level', 'Thin proof', 'Hard to reach'].map(r => `
                  <button type="button" class="q-chip-soft" data-cal-reason="${esc(r)}" data-person-key="${esc(person.key)}">${esc(r)}</button>
                `).join('')}
              </div>
            ` : ''}
          </section>
        </div>

        <div class="detail-foot">
          <button type="button" class="q-btn-soft" data-similar-person="${esc(person.key)}">Find similar</button>
          <button type="button" class="q-btn-navy flex-1" data-msg-person="${esc(person.key)}">Message ${esc(first)}</button>
        </div>
      </aside>
    `;
  }

  /* Left Mind Drawer (opened via top-left ● Nora): personal focus, preferences, waiting-on, Twin Line & reset setup */
  function renderMindDrawer(mind) {
    if (!STATE.mindDrawerOpen) return '';
    const lineNum = window.TwinMessagesDrawer?.TWIN_LINE?.number || '+1 (415) 555-0194';

    return `
      <div class="quiet-backdrop" data-close-mind></div>
      <aside class="quiet-drawer quiet-mind-drawer" aria-label="How Nora thinks">
        <div class="drawer-sheet-handle" aria-hidden="true"></div>
        <div class="drawer-head">
          <h3>How Nora thinks</h3>
          <button type="button" class="quiet-close" data-close-mind aria-label="Close">×</button>
        </div>
        <div class="drawer-scroll mind-body">
          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Working hypothesis</h3></div>
            <p class="mind-hypo">${esc(mind.hypothesis?.statement || mind.currentGoal || '')}</p>
          </section>

          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Role</h3></div>
            <div class="mind-pills">
              ${['Founder', 'Investor', 'Operator', 'Researcher'].map(r => `
                <button type="button" class="q-chip-soft ${mind.role === r ? 'is-active' : ''}" data-mind-role="${r}">${r}</button>
              `).join('')}
            </div>
          </section>

          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Bias</h3></div>
            <div class="mind-pills">
              ${[['evidence', 'Proof first'], ['demand', 'Fast signal'], ['owner', 'Direct owners']].map(([id, lbl]) => `
                <button type="button" class="q-chip-soft ${mind.bias === id ? 'is-active' : ''}" data-mind-bias="${id}">${lbl}</button>
              `).join('')}
            </div>
          </section>

          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Tone</h3></div>
            <div class="mind-pills">
              ${['Brief', 'Warm', 'Direct'].map(t => `
                <button type="button" class="q-chip-soft ${mind.tone === t ? 'is-active' : ''}" data-mind-tone="${t}">${t}</button>
              `).join('')}
            </div>
          </section>

          ${(mind.waitingOn || []).length ? `
            <section class="detail-sec">
              <div class="detail-sec-head"><h3>Waiting on</h3></div>
              <ul class="mind-list">
                ${mind.waitingOn.slice(0, 4).map(w => `<li><strong>${esc(w.name)}</strong> · ${esc(w.status)}</li>`).join('')}
              </ul>
            </section>
          ` : ''}

          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Remembered</h3></div>
            <ul class="mind-list">
              ${(mind.remembered || []).map(l => `<li>${esc(l)}</li>`).join('')}
            </ul>
          </section>

          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Voice intro line</h3><small>Monday preview</small></div>
            <p class="mind-line-note"><strong>${esc(lineNum)}</strong> — used only after your explicit approval to check interest with another person’s agent. No live carrier calls placed in this preview.</p>
          </section>

          <section class="detail-sec">
            <button type="button" class="q-text-btn" data-reset-onboard>↺ Rebuild 1:1 Twin setup</button>
          </section>
        </div>
      </aside>
    `;
  }

  async function runSearch(query, { anchorKey = '', anchorName = '', bypassClarify = false } = {}) {
    const cleaned = String(query || '').trim();
    if (!cleaned) return;

    const mind = window.TwinMindEngine.getState();
    if (!mind.onboarded) {
      window.TwinMindEngine.completeOnboarding({ skipped: true });
    }

    // Natural-language redirects when already viewing results
    if (STATE.mode === 'results' && !anchorKey && !bypassClarify && cleaned.length < 65) {
      if (/\b(?:direct email|verified email|reachable|easier to reach|fast reply)\b|公开邮箱|直邮|容易联系/i.test(cleaned)) {
        window.TwinMindEngine.updatePreferences({ focusDimension: 'contactability' });
        rescoreCurrent('Re-ranked for direct reach.');
        return;
      }
      if (/\b(?:hands[- ]on|founder only|personal|owner)\b|亲自做过|本人负责/i.test(cleaned)) {
        window.TwinMindEngine.updatePreferences({ focusDimension: 'contribution' });
        rescoreCurrent('Re-ranked for firsthand ownership.');
        return;
      }
      if (/\b(?:more proof|corroborat|cross[- ]verify|buyer)\b|交叉验证|更多证据/i.test(cleaned)) {
        window.TwinMindEngine.updatePreferences({ focusDimension: 'crossVerify' });
        rescoreCurrent('Re-ranked for multi-source proof.');
        return;
      }
    }

    if (!bypassClarify && !anchorKey) {
      const clarify = window.TwinPeopleCorpus.detectClarification(cleaned);
      if (clarify) {
        STATE.mode = 'clarify';
        STATE.clarification = { originalQuery: cleaned, ...clarify };
        STATE.detailKey = null;
        STATE.pulseEditing = false;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    STATE.query = cleaned;
    STATE.anchorKey = anchorKey;
    STATE.anchorName = anchorName;
    STATE.clarification = null;
    STATE.detailKey = null;
    STATE.sortMenuOpen = false;
    STATE.pulseEditing = false;
    STATE.reorderedFlash = false;
    STATE.curationNote = anchorName ? `People with operating records closest to ${anchorName}.` : '';

    await window.TwinPeopleCorpus.ensureDirectoryLoaded();
    window.TwinMindEngine.ingestEvent({ type: 'search_executed', query: cleaned });

    const profile = window.TwinIterationStore.getProfile();
    const result = window.TwinPeopleCorpus.search(cleaned, {
      limit: 10,
      anchorKey,
      excludeKeys: profile.dismissed || []
    });
    STATE.searchResult = result;

    const prevSnap = window.TwinIterationStore.getSnapshot(cleaned);
    const directives = window.TwinMindEngine.getScoringDirectives();
    const scored = window.TwinScoringEngine.scoreCandidates(result, {
      weights: directives.weights,
      focusDimension: directives.focusDimension,
      preferences: profile.tags || {},
      previousSnapshot: prevSnap,
      mindDirectives: directives
    });
    STATE.scored = scored;
    window.TwinIterationStore.saveSnapshot(cleaned, scored);
    STATE.mode = 'results';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function rescoreCurrent(note = '') {
    if (!STATE.searchResult || !STATE.query) {
      render();
      return;
    }
    const profile = window.TwinIterationStore.getProfile();
    const prevSnap = window.TwinIterationStore.getSnapshot(STATE.query);
    const directives = window.TwinMindEngine.getScoringDirectives();
    const scored = window.TwinScoringEngine.scoreCandidates(STATE.searchResult, {
      weights: directives.weights,
      focusDimension: directives.focusDimension,
      preferences: profile.tags || {},
      previousSnapshot: prevSnap,
      mindDirectives: directives
    });
    STATE.scored = scored;
    window.TwinIterationStore.saveSnapshot(STATE.query, scored);
    STATE.reorderedFlash = true;
    if (note) STATE.curationNote = note;
    render();
  }

  function render() {
    if (!shouldActivate()) return;
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const mind = window.TwinMindEngine.getState();

    const mainHtml = STATE.mode === 'home'
      ? (mind.onboarded ? renderHome(mind) : renderOnboarding(mind))
      : STATE.mode === 'clarify'
        ? renderClarify(mind)
        : renderResults(mind);

    root.innerHTML = `
      ${renderTopbar(mind)}
      <main class="quiet-canvas">
        ${mainHtml}
      </main>
      ${renderDetailDrawer()}
      ${renderMindDrawer(mind)}
    `;

    root.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });

    bindEvents(root);
    window.TwinMessagesDrawer?.syncTopbarCount?.();
  }

  function bindEvents(root) {
    // Topbar actions
    root.querySelectorAll('[data-go-home]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.mode = 'home';
        STATE.detailKey = null;
        STATE.sortMenuOpen = false;
        STATE.pulseEditing = false;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    root.querySelector('[data-toggle-mind]')?.addEventListener('click', () => {
      STATE.mindDrawerOpen = !STATE.mindDrawerOpen;
      STATE.detailKey = null;
      render();
    });
    root.querySelectorAll('[data-close-mind]').forEach(el => {
      el.addEventListener('click', () => { STATE.mindDrawerOpen = false; render(); });
    });

    root.querySelector('[data-open-inbox]')?.addEventListener('click', () => {
      STATE.mindDrawerOpen = false;
      STATE.detailKey = null;
      window.TwinMessagesDrawer?.openInbox();
    });

    // Onboarding events (Option 1B)
    root.querySelectorAll('[data-ob-role]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.obRole = btn.dataset.obRole; render(); });
    });
    root.querySelectorAll('[data-ob-bias]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.obBias = btn.dataset.obBias; render(); });
    });
    root.querySelectorAll('[data-ob-tone]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.obTone = btn.dataset.obTone; render(); });
    });
    root.querySelector('[data-ob-goal]')?.addEventListener('input', e => {
      STATE.obGoal = e.target.value;
    });
    root.querySelectorAll('[data-ob-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = GOAL_PRESETS[Number(btn.dataset.obPreset)];
        if (preset) {
          STATE.obGoal = preset.value;
          const inp = root.querySelector('[data-ob-goal]');
          if (inp) inp.value = preset.value;
        }
      });
    });
    root.querySelector('[data-skip-onboard]')?.addEventListener('click', () => {
      window.TwinMindEngine.completeOnboarding({ skipped: true });
      render();
    });
    root.querySelector('[data-onboard-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const goalVal = root.querySelector('[data-ob-goal]')?.value?.trim() || STATE.obGoal;
      window.TwinMindEngine.completeOnboarding({
        role: STATE.obRole,
        currentGoal: goalVal,
        bias: STATE.obBias,
        tone: STATE.obTone
      });
      render();
    });

    // Persistent Top Identity Pulse Strip (Tune Twin inline)
    root.querySelector('[data-toggle-pulse]')?.addEventListener('click', () => {
      const mind = window.TwinMindEngine.getState();
      if (!STATE.pulseEditing) {
        STATE.pulseRole = mind.role || 'Founder';
        STATE.pulseGoal = mind.currentGoal || mind.hypothesis?.statement || window.TwinMindEngine.DEFAULT_GOAL;
        STATE.pulseBias = mind.bias || 'evidence';
        STATE.pulseTone = mind.tone || 'Brief';
      }
      STATE.pulseEditing = !STATE.pulseEditing;
      render();
    });
    root.querySelectorAll('[data-pulse-role]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.pulseRole = btn.dataset.pulseRole; render(); });
    });
    root.querySelectorAll('[data-pulse-bias]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.pulseBias = btn.dataset.pulseBias; render(); });
    });
    root.querySelectorAll('[data-pulse-tone]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.pulseTone = btn.dataset.pulseTone; render(); });
    });
    root.querySelector('[data-pulse-goal]')?.addEventListener('input', e => {
      STATE.pulseGoal = e.target.value;
    });
    root.querySelector('[data-pulse-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const goalVal = root.querySelector('[data-pulse-goal]')?.value?.trim() || STATE.pulseGoal;
      STATE.pulseEditing = false;
      window.TwinMindEngine.updateProfilePulse({
        role: STATE.pulseRole,
        currentGoal: goalVal,
        bias: STATE.pulseBias,
        tone: STATE.pulseTone
      });
      if (STATE.mode === 'results') {
        rescoreCurrent(`Updated Twin profile (${window.TwinMindEngine.biasLabelOf(STATE.pulseBias).toLowerCase()}).`);
      } else {
        render();
      }
    });

    // Mind Drawer preferences & Reset setup
    root.querySelectorAll('[data-mind-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinMindEngine.updatePreferences({ role: btn.dataset.mindRole });
        render();
      });
    });
    root.querySelectorAll('[data-mind-bias]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinMindEngine.updatePreferences({ bias: btn.dataset.mindBias });
        if (STATE.mode === 'results') rescoreCurrent(`Re-ranked for ${btn.textContent.toLowerCase()}.`);
        else render();
      });
    });
    root.querySelectorAll('[data-mind-tone]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinMindEngine.updatePreferences({ tone: btn.dataset.mindTone });
        render();
      });
    });
    root.querySelector('[data-reset-onboard]')?.addEventListener('click', () => {
      STATE.mindDrawerOpen = false;
      STATE.mode = 'home';
      STATE.detailKey = null;
      STATE.pulseEditing = false;
      const mind = window.TwinMindEngine.resetOnboarding();
      STATE.obRole = mind.role || 'Founder';
      STATE.obGoal = mind.currentGoal || window.TwinMindEngine.DEFAULT_GOAL;
      STATE.obBias = mind.bias || 'evidence';
      STATE.obTone = mind.tone || 'Brief';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Home whispers
    root.querySelectorAll('[data-whisper-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const w = window.TwinMindEngine.getActiveWhispers().find(item => item.id === btn.dataset.whisperAct);
        if (!w) return;
        if (w.actionType === 'open_thread' && w.actionPersonKey) {
          const person = window.TwinPeopleCorpus.findByKey(w.actionPersonKey);
          if (person) window.TwinMessagesDrawer.openThread(person);
          return;
        }
        if (w.actionQuery) void runSearch(w.actionQuery, { bypassClarify: true });
      });
    });

    root.querySelectorAll('[data-whisper-yes]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinMindEngine.confirmWhisper(btn.dataset.whisperYes);
        STATE.revisingWhisperId = null;
        render();
      });
    });

    root.querySelectorAll('[data-whisper-no]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.whisperNo;
        STATE.revisingWhisperId = STATE.revisingWhisperId === id ? null : id;
        render();
      });
    });

    root.querySelectorAll('[data-revise-form]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const val = form.querySelector('[data-revise-input]')?.value?.trim();
        if (!val) return;
        window.TwinMindEngine.reviseWhisper(form.dataset.reviseForm, val);
        STATE.revisingWhisperId = null;
        render();
      });
    });

    // Bottom 9-people dock
    root.querySelector('[data-toggle-radar]')?.addEventListener('click', () => {
      STATE.radarExpanded = !STATE.radarExpanded;
      render();
    });

    // Clarification choices
    root.querySelectorAll('[data-pick-clarify]').forEach(btn => {
      btn.addEventListener('click', () => {
        const opt = STATE.clarification?.options?.[Number(btn.dataset.pickClarify)];
        if (opt?.query) void runSearch(opt.query, { bypassClarify: true });
      });
    });
    root.querySelector('[data-skip-clarify]')?.addEventListener('click', () => {
      if (STATE.clarification?.originalQuery) void runSearch(STATE.clarification.originalQuery, { bypassClarify: true });
    });
    root.querySelector('[data-clarify-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const val = root.querySelector('[data-clarify-input]')?.value?.trim();
      const combined = [STATE.clarification?.originalQuery, val].filter(Boolean).join(' — ');
      if (combined) void runSearch(combined, { bypassClarify: true });
    });

    // Main Super Input & follow-up
    root.querySelectorAll('[data-search-form]').forEach(form => {
      const area = form.querySelector('[data-search-input]');
      area?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          form.requestSubmit();
        }
      });
      form.addEventListener('submit', e => {
        e.preventDefault();
        const val = area?.value?.trim();
        if (val) void runSearch(val);
      });
    });

    // Sort menu & 5-dim inline/drawer clickable focus
    root.querySelector('[data-toggle-sort]')?.addEventListener('click', e => {
      e.stopPropagation();
      STATE.sortMenuOpen = !STATE.sortMenuOpen;
      render();
    });

    const hoverBar = root.querySelector('#quietDimHoverBar');
    root.querySelectorAll('[data-dim-tip]').forEach(btn => {
      const showTip = () => {
        if (!hoverBar) return;
        hoverBar.textContent = btn.dataset.dimTip;
        hoverBar.hidden = false;
      };
      btn.addEventListener('mouseenter', showTip);
      btn.addEventListener('focus', showTip);
    });

    root.querySelectorAll('[data-focus-dim]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const dimKey = btn.dataset.focusDim;
        const current = window.TwinMindEngine.getState().focusDimension;
        const nextDim = !dimKey || current === dimKey ? '' : dimKey;
        window.TwinMindEngine.updatePreferences({ focusDimension: nextDim });
        STATE.sortMenuOpen = false;
        const dimLabel = window.TwinScoringEngine.DIMENSIONS.find(d => d.key === nextDim)?.label;
        rescoreCurrent(dimLabel ? `Re-ranked for ${dimLabel.toLowerCase()}.` : 'Restored balanced ranking.');
      });
    });

    // Open Detail Drawer from result row or 9-people directory row
    root.querySelectorAll('[data-open-detail], [data-inspect-directory]').forEach(row => {
      const openRow = (e) => {
        if (e.target.closest('button, a')) return;
        STATE.detailKey = row.dataset.openDetail || row.dataset.inspectDirectory;
        STATE.offTargetOpen = false;
        STATE.mindDrawerOpen = false;
        render();
      };
      row.addEventListener('click', openRow);
      row.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRow(e); }
      });
    });

    root.querySelectorAll('[data-close-detail]').forEach(el => {
      el.addEventListener('click', () => { STATE.detailKey = null; STATE.offTargetOpen = false; render(); });
    });

    // Direct Message button (closes Detail Drawer cleanly before opening Messages)
    root.querySelectorAll('[data-msg-person]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const person = window.TwinPeopleCorpus.findByKey(btn.dataset.msgPerson);
        if (!person) return;
        if (STATE.detailKey) {
          STATE.detailKey = null;
          STATE.offTargetOpen = false;
          render();
        }
        window.TwinMessagesDrawer.openThread(person, {
          goal: STATE.query || `${person.organization} experience`,
          onEvolved: () => {
            if (STATE.mode === 'results') rescoreCurrent();
          }
        });
      });
    });

    root.querySelectorAll('[data-use-question]').forEach(btn => {
      btn.addEventListener('click', () => {
        const person = window.TwinPeopleCorpus.findByKey(btn.dataset.useQuestion);
        if (!person) return;
        const first = person.name.split(' ')[0];
        if (STATE.detailKey) {
          STATE.detailKey = null;
          STATE.offTargetOpen = false;
          render();
        }
        window.TwinMessagesDrawer.openThread(person, {
          goal: STATE.query,
          customDraft: `Hi ${first}, I’ve been following your work at ${person.organization}. ${person.askFirst}`
        });
      });
    });

    root.querySelectorAll('[data-msg-counterparty]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cand = STATE.scored?.candidates?.find(c => c.key === btn.dataset.msgCounterparty);
        const cp = cand?.person?.counterparty;
        if (!cp) return;
        const cpPerson = {
          key: 'counterparty:' + cp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: cp.name,
          role: cp.role || 'Institutional Buyer',
          organization: cp.org,
          bio: cp.why,
          askFirst: cp.ask,
          roleCategory: 'investor',
          contactWaterfall: { selectedChannel: 'LokaChat' }
        };
        if (STATE.detailKey) {
          STATE.detailKey = null;
          STATE.offTargetOpen = false;
          render();
        }
        window.TwinMessagesDrawer.openThread(cpPerson, { goal: `Buyer perspective on ${cand.person.organization}` });
      });
    });

    // Calibration inside Detail Drawer
    root.querySelector('[data-cal-good]')?.addEventListener('click', e => {
      const person = window.TwinPeopleCorpus.findByKey(e.currentTarget.dataset.calGood);
      if (!person) return;
      const cand = STATE.scored?.candidates?.find(c => c.key === person.key) || { key: person.key, person };
      window.TwinIterationStore.recordFeedback(cand, 'good');
      window.TwinMindEngine.ingestEvent({ type: 'candidate_feedback', person, verdict: 'good' });
      rescoreCurrent(`Noted — favoring profiles like ${person.name}.`);
    });

    root.querySelector('[data-cal-bad]')?.addEventListener('click', () => {
      STATE.offTargetOpen = !STATE.offTargetOpen;
      render();
    });

    root.querySelectorAll('[data-cal-reason]').forEach(btn => {
      btn.addEventListener('click', () => {
        const person = window.TwinPeopleCorpus.findByKey(btn.dataset.personKey);
        if (!person) return;
        STATE.offTargetOpen = false;
        window.TwinMindEngine.ingestEvent({ type: 'candidate_feedback', person, verdict: 'bad', reason: btn.dataset.calReason });
        rescoreCurrent(`Adjusted: ${btn.dataset.calReason.toLowerCase()} deprioritized.`);
      });
    });

    root.querySelectorAll('[data-similar-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const person = window.TwinPeopleCorpus.findByKey(btn.dataset.similarPerson);
        if (!person) return;
        STATE.detailKey = null;
        void runSearch(`Find people similar to ${person.name} at ${person.organization}.`, {
          anchorKey: person.key,
          anchorName: person.name,
          bypassClarify: true
        });
      });
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    if (!shouldActivate()) return;

    let pending = '';
    try {
      pending = sessionStorage.getItem('loka.pendingPeopleSearch') || '';
      if (pending) sessionStorage.removeItem('loka.pendingPeopleSearch');
    } catch {}

    render();
    if (pending) setTimeout(() => { void runSearch(pending, { bypassClarify: true }); }, 60);

    document.addEventListener('click', e => {
      if (STATE.sortMenuOpen && !e.target.closest('.sort-anchor')) {
        STATE.sortMenuOpen = false;
        render();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.detailKey) { STATE.detailKey = null; render(); }
        else if (STATE.mindDrawerOpen) { STATE.mindDrawerOpen = false; render(); }
      }
    });

    window.addEventListener('twin:mind-updated', () => {
      const root = document.getElementById('day1TwinApp');
      const typing = document.activeElement && root && root.contains(document.activeElement)
        && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA');
      if (typing || STATE.revisingWhisperId || STATE.pulseEditing) {
        const badge = root?.querySelector('.quiet-msg-count');
        const count = (window.TwinMessagesDrawer?.readThreads?.() || []).filter(t => t.messages.length > 0).length;
        if (badge) {
          badge.textContent = String(count);
          badge.hidden = count === 0;
        }
        return;
      }
      render();
    });
  }

  if (document.body) {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  }

  window.TwinFinderWorkbench = Object.freeze({
    init,
    runSearch,
    render,
    renderHomeDirectory: () => {},
    getState: () => STATE
  });
})();
