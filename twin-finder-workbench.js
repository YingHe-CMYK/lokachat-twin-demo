/* LokaChat 1:1 Twin × Original SCOUT Card UI:
   - Screen 1: 3-step Twin Naming & Personal Setup
   - Screen 2: Single Unified Canvas
     * Top Persistent Identity & Live Attention Pulse (Persistent Attention + Theory of Mind)
     * Super Input Cognitive Pair Card (Observed × Inferred → Deploy Find people)
     * Centered SCOUT Search Composer + Multi-Agent Capability Pills (Find people Live + Future Agents)
     * Home: Original SCOUT 3-column 9 People to meet cards
     * Results: Original SCOUT 780px Spacious Cards + Prominent 99% vs 51% 10-Check Score + Inline Expandables + Inline Message Composer + 1-Click Auto-Iterate (51% → 79% → 93%) */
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
    businessFit: 'Fit',
    contribution: 'Role proof',
    outcomes: 'Work proof',
    crossVerify: 'Cross-checked',
    contactability: 'Reachable'
  };

  const NAME_PRESETS = ['Nora', 'Atlas', 'Lin', 'Milo'];

  const GOAL_PRESETS = [
    { label: 'Cash-flow exchange', value: 'Building a recurring-revenue exchange and verifying how institutional buyers underwrite bids' },
    { label: 'AI infra founding hire', value: 'Hiring a founding AI infrastructure engineer who shipped inference systems at scale' },
    { label: 'SaaS → API thesis', value: 'Validating whether enterprise buyers are shifting SaaS budgets toward model APIs' }
  ];

  const FUTURE_AGENTS = {
    diligence: {
      id: 'diligence',
      name: 'Deep diligence',
      badge: 'Coming next',
      desc: 'Runs the same 10-question cross-verification on any company, fund, or deal—checking customers, filings, and quiet red flags automatically.',
      reuseNote: 'Reuses your Twin’s working hypothesis and proof-first bias with zero setup.'
    },
    reach: {
      id: 'reach',
      name: 'Reach & intro',
      badge: 'Coming next',
      desc: 'Turns your verified thesis into sharp public notes or private 1-to-1 invitations that attract the right operators back to you.',
      reuseNote: 'Reuses your Twin’s voice and silently evolves from real reply outcomes.'
    },
    more: {
      id: 'more',
      name: 'More super agents',
      badge: 'Growing on your Twin',
      desc: 'Your 1:1 Twin is the shared Super Input brain—every new agent (market watch, deal compare, relationship follow-through) plugs directly into it.',
      reuseNote: 'One Twin memory · Many specialized agents · Always Minimal Output.'
    }
  };

  const STATE = {
    mode: 'home',              // 'home' | 'clarify' | 'results'
    query: '',
    anchorKey: '',
    anchorName: '',
    clarification: null,
    searchResult: null,
    scored: null,
    iterationRound: 1,         // 1 (~51%) -> 2 (~79%) -> 3 (~93%)
    iteratingAuto: false,
    iterationHistory: [],
    reorderedFlash: false,
    curationNote: '',
    mindDrawerOpen: false,
    pulseEditing: false,
    pairOffOpen: false,
    previewAgentId: null,      // 'diligence' | 'reach' | 'more' | null
    // Inline card expansions (zero heavy side drawer!)
    expandedSections: new Set(), // keys like `${candKey}:checks`, `${candKey}:buyer`, `${candKey}:sources`
    openComposerKeys: new Set(), // inline SCOUT message composer open inside card
    draftByKey: {},
    feedbackByKey: {},           // 'yes' | 'no'
    // 3-step onboarding state
    obStep: 1,
    obName: 'Nora',
    obRole: 'Founder',
    obGoal: '',
    obBias: 'evidence',
    obTone: 'Brief',
    // Pulse editor drafts
    pulseName: 'Nora',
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
    if (!STATE.obName) STATE.obName = mind.twinName || window.TwinMindEngine.DEFAULT_NAME;
    if (!STATE.obGoal) STATE.obGoal = mind.currentGoal || window.TwinMindEngine.DEFAULT_GOAL;
    STATE.obRole = STATE.obRole || mind.role || 'Founder';
    STATE.obBias = STATE.obBias || mind.bias || 'evidence';
    STATE.obTone = STATE.obTone || mind.tone || 'Brief';
  }

  function renderTopbar(mind) {
    const twinName = mind.twinName || 'Nora';
    const threads = (window.TwinMessagesDrawer?.readThreads?.() || []).filter(t => t.messages.length > 0);
    return `
      <header class="quiet-topbar">
        <div class="quiet-topbar-inner">
          <div class="quiet-brand-group">
            <button type="button" class="quiet-nora-anchor" data-toggle-mind aria-expanded="${STATE.mindDrawerOpen}" aria-label="Open ${esc(twinName)} mind">
              <i class="quiet-pulse-dot" aria-hidden="true"></i>
              <span class="quiet-brand-title">${esc(mind.onboarded ? twinName : (STATE.obName || 'Your Twin'))}</span>
              <span class="quiet-brand-sub">· LokaChat</span>
            </button>
            ${STATE.mode !== 'home' ? `<button type="button" class="quiet-home-crumb" data-go-home>← Home</button>` : ''}
          </div>
          ${mind.onboarded ? `
            <button type="button" class="quiet-msg-anchor" data-open-inbox>
              <span>Messages</span>
              <span class="quiet-msg-count" id="quietMsgCount" ${threads.length ? '' : 'hidden'}>${threads.length}</span>
            </button>
          ` : '<span></span>'}
        </div>
      </header>
    `;
  }

  /* SCREEN 1: 3-Step Progressive Onboarding (Step 1 Name -> Step 2 Role & Goal -> Step 3 Judgment & Tone) */
  function renderOnboarding(mind) {
    syncDraftsFromMind(mind);
    const chosenName = (STATE.obName || '').trim() || 'Nora';
    const step = STATE.obStep;

    return `
      <section class="quiet-onboard" aria-label="Create your 1:1 Twin">
        <div class="onboard-progress" aria-label="Step ${step} of 3">
          <div class="ob-dots">
            <span class="ob-dot ${step >= 1 ? 'is-done' : ''}"></span>
            <span class="ob-dot ${step >= 2 ? 'is-done' : ''}"></span>
            <span class="ob-dot ${step >= 3 ? 'is-done' : ''}"></span>
          </div>
          <span class="onboard-kicker">Step ${step} of 3</span>
        </div>

        ${step === 1 ? `
          <div class="onboard-head">
            <h1>Name your 1:1 Twin</h1>
            <p>One personal AI that watches long-horizon signals, understands your intent, and dispatches super agents like Find people.</p>
          </div>
          <form class="onboard-card" data-ob-step-form="1">
            <div class="onboard-field">
              <label class="onboard-label" for="obNameInput">Twin’s name</label>
              <input id="obNameInput" type="text" class="onboard-input is-name-input" data-ob-name value="${esc(STATE.obName)}" placeholder="e.g. Nora, Atlas, Alex…" maxlength="24" autofocus>
              <div class="onboard-presets">
                ${NAME_PRESETS.map(n => `
                  <button type="button" class="onboard-preset-btn ${STATE.obName.trim().toLowerCase() === n.toLowerCase() ? 'is-picked' : ''}" data-ob-name-preset="${esc(n)}">${esc(n)}</button>
                `).join('')}
              </div>
            </div>
            <div class="onboard-foot">
              <button type="button" class="q-text-btn" data-skip-onboard>Skip · use default Twin</button>
              <button type="submit" class="q-btn-navy">Continue →</button>
            </div>
          </form>
        ` : step === 2 ? `
          <div class="onboard-head">
            <h1>Tell ${esc(chosenName)} what you’re solving</h1>
            <p>Give ${esc(chosenName)} your starting context so its Theory of Mind knows what counts as a real 95%+ match.</p>
          </div>
          <form class="onboard-card" data-ob-step-form="2">
            <div class="onboard-field">
              <span class="onboard-label">Your role</span>
              <div class="onboard-pills">
                ${['Founder', 'Investor', 'Operator', 'Researcher'].map(r => `
                  <button type="button" class="q-chip-soft ${STATE.obRole === r ? 'is-active' : ''}" data-ob-role="${r}">${r}</button>
                `).join('')}
              </div>
            </div>
            <div class="onboard-field">
              <label class="onboard-label" for="obGoalInput">Main problem you’re trying to crack</label>
              <input id="obGoalInput" type="text" class="onboard-input" data-ob-goal value="${esc(STATE.obGoal)}" placeholder="e.g. Verifying how institutional buyers underwrite recurring revenue">
              <div class="onboard-presets">
                ${GOAL_PRESETS.map((p, idx) => `
                  <button type="button" class="onboard-preset-btn" data-ob-preset="${idx}">${esc(p.label)}</button>
                `).join('')}
              </div>
            </div>
            <div class="onboard-foot">
              <button type="button" class="q-text-btn" data-ob-back="1">← Back</button>
              <button type="submit" class="q-btn-navy">Continue →</button>
            </div>
          </form>
        ` : `
          <div class="onboard-head">
            <h1>How ${esc(chosenName)} judges &amp; writes</h1>
            <p>Set your default judgment lens and message voice. ${esc(chosenName)} keeps refining silently from your actions.</p>
          </div>
          <form class="onboard-card" data-ob-step-form="3">
            <div class="onboard-field">
              <span class="onboard-label">How to weigh evidence</span>
              <div class="onboard-pills">
                ${[['evidence', 'Proof first'], ['demand', 'Fast signal'], ['owner', 'Direct owners']].map(([id, lbl]) => `
                  <button type="button" class="q-chip-soft ${STATE.obBias === id ? 'is-active' : ''}" data-ob-bias="${id}">${lbl}</button>
                `).join('')}
              </div>
            </div>
            <div class="onboard-field">
              <span class="onboard-label">Message voice</span>
              <div class="onboard-pills">
                ${['Brief', 'Warm', 'Direct'].map(t => `
                  <button type="button" class="q-chip-soft ${STATE.obTone === t ? 'is-active' : ''}" data-ob-tone="${t}">${t}</button>
                `).join('')}
              </div>
            </div>
            <div class="onboard-foot">
              <button type="button" class="q-text-btn" data-ob-back="2">← Back</button>
              <button type="submit" class="q-btn-navy">Meet ${esc(chosenName)} →</button>
            </div>
          </form>
        `}
      </section>
    `;
  }

  /* Persistent Top 1:1 Identity + Live Persistent Attention Pulse Bar */
  function renderIdentityPulse(mind) {
    const twinName = mind.twinName || 'Nora';
    const biasLbl = window.TwinMindEngine.biasLabelOf(mind.bias);
    const att = mind.attention || { weeks: 6, traces: 14, silences: 1 };
    const goalText = mind.currentGoal || mind.hypothesis?.statement || window.TwinMindEngine.DEFAULT_GOAL;

    return `
      <div class="quiet-pulse-strip ${STATE.pulseEditing ? 'is-editing' : ''}" aria-label="Your 1:1 Twin pulse">
        <div class="pulse-row">
          <div class="pulse-id">
            <span class="pulse-avatar" aria-hidden="true">${esc(initialsOf(twinName))}</span>
            <div class="pulse-copy">
              <div class="pulse-meta">
                <strong>${esc(twinName)}</strong>
                <span class="pulse-sep">·</span>
                <span>${esc(mind.role || 'Founder')}</span>
                <span class="pulse-sep">·</span>
                <span>${esc(biasLbl)}</span>
                <span class="pulse-live-tag"><i class="live-tiny-dot"></i> Watching · ${att.weeks}w · ${att.traces} traces · ${att.silences} silence</span>
              </div>
              <p class="pulse-goal">${esc(att.lastFlash || truncateCopy(goalText, 92))}</p>
            </div>
          </div>
          <button type="button" class="pulse-tune-btn" data-toggle-pulse aria-expanded="${STATE.pulseEditing}">${STATE.pulseEditing ? 'Done' : `Tune ${esc(twinName)}`}</button>
        </div>

        ${mind.liveNudge ? `
          <div class="pulse-live-nudge" role="status">
            <span><strong>Theory of Mind:</strong> ${esc(mind.liveNudge.text)}</span>
            <div class="pulse-nudge-btns">
              <button type="button" class="q-text-btn strong" data-accept-nudge>${esc(mind.liveNudge.actionLabel)}</button>
              <button type="button" class="q-text-btn" data-dismiss-nudge>Not now</button>
            </div>
          </div>
        ` : ''}

        ${STATE.pulseEditing ? `
          <form class="pulse-editor" data-pulse-form>
            <div class="pulse-editor-grid">
              <div class="pulse-ed-group">
                <small>Twin’s name &amp; your role</small>
                <div class="pulse-name-role-row">
                  <input type="text" class="pulse-name-input" data-pulse-name value="${esc(STATE.pulseName)}" maxlength="24" aria-label="Twin name">
                  <div class="onboard-pills">
                    ${['Founder', 'Investor', 'Operator', 'Researcher'].map(r => `
                      <button type="button" class="q-chip-soft sm ${STATE.pulseRole === r ? 'is-active' : ''}" data-pulse-role="${r}">${r}</button>
                    `).join('')}
                  </div>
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

  /* Shared SCOUT-Style Centered Super Input Composer + Multi-Agent Capability Pills */
  function renderComposerAndAgents(mind, { currentQuery = '' } = {}) {
    const twinName = mind.twinName || 'Nora';
    const preview = STATE.previewAgentId ? FUTURE_AGENTS[STATE.previewAgentId] : null;

    return `
      <div class="scout-composer-wrap">
        <form class="scout-composer" data-search-form>
          <textarea rows="2" data-search-input placeholder="We have sellers on our marketplace, but no buyers yet. Who’s solved this?" aria-label="Describe the outcome you need">${esc(currentQuery)}</textarea>
          <div class="scout-composer-foot">
            <span class="scout-composer-hint">10-question cross-verification · ${esc(twinName)}’s Super Input active</span>
            <button type="submit" class="scout-find-btn">Find people ↑</button>
          </div>
        </form>

        <div class="agent-pills-bar" aria-label="Super agents mounted on your Twin">
          <button type="button" class="agent-pill is-live" data-select-agent="people">
            <i class="agent-live-dot" aria-hidden="true"></i>
            <span>Find people</span>
          </button>
          <button type="button" class="agent-pill ${STATE.previewAgentId === 'diligence' ? 'is-previewing' : ''}" data-select-agent="diligence">
            <span>Deep diligence</span>
            <small>Next</small>
          </button>
          <button type="button" class="agent-pill ${STATE.previewAgentId === 'reach' ? 'is-previewing' : ''}" data-select-agent="reach">
            <span>Reach &amp; intro</span>
            <small>Next</small>
          </button>
          <button type="button" class="agent-pill is-ghost ${STATE.previewAgentId === 'more' ? 'is-previewing' : ''}" data-select-agent="more">
            <span>+ More agents</span>
          </button>
        </div>

        ${preview ? `
          <div class="agent-preview-card" role="region" aria-label="${esc(preview.name)} preview">
            <div class="agent-preview-head">
              <div>
                <strong>${esc(preview.name)}</strong>
                <span class="agent-badge">${esc(preview.badge)}</span>
              </div>
              <button type="button" class="quiet-close sm" data-close-agent-preview aria-label="Close">×</button>
            </div>
            <p>${esc(preview.desc)}</p>
            <small>${esc(preview.reuseNote)}</small>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* SCREEN 2A (Home State): Persistent Pulse + Cognitive Dual Card (Attention × ToM) + SCOUT Composer + Original 3-Col 9 People Cards */
  function renderHome(mind) {
    const twinName = mind.twinName || 'Nora';
    const pair = mind.cognitivePair;
    const nine = window.TwinPeopleCorpus.getDay1Directory();
    const threads = window.TwinMessagesDrawer?.readThreads?.() || [];

    return `
      <section class="scout-canvas-col">
        ${renderIdentityPulse(mind)}

        <div class="scout-hero">
          <h1>${esc(twinName)} finds people who’ve <span>solved this before</span></h1>
          <p>Persistent attention watches long-horizon signals; Theory of Mind reads what you’re actually testing. Your Finder agent cross-verifies candidates across 10 questions and iterates automatically.</p>
        </div>

        ${renderComposerAndAgents(mind)}

        <!-- Signature Super Input Dual-Layer Card: Persistent Attention (3rd person) × Theory of Mind (1st person) -->
        ${pair ? `
          <article class="tom-pair-card" aria-label="Super Input: Persistent Attention and Theory of Mind">
            <div class="tom-layer">
              <span class="tom-tag is-obs">${esc(pair.observedLabel)}</span>
              <p class="tom-obs-text">${esc(pair.observed)}</p>
            </div>
            <div class="tom-layer is-mind">
              <span class="tom-tag is-inf">${esc(pair.inferredLabel)}${pair.feedbackNote ? ` · <em>${esc(pair.feedbackNote)}</em>` : ''}</span>
              <p class="tom-inf-text">${esc(pair.inferred)}</p>
            </div>
            <div class="tom-foot">
              <button type="button" class="q-btn-navy sm" data-pair-deploy>${esc(pair.actionLabel)}</button>
              <div class="tom-cal">
                <button type="button" class="q-text-btn ${pair.status === 'confirmed' ? 'is-done' : ''}" data-pair-sharp>Sharp</button>
                <span class="cal-sep">·</span>
                <button type="button" class="q-text-btn" data-pair-off>Off</button>
              </div>
            </div>
            ${STATE.pairOffOpen ? `
              <div class="tom-off-panel">
                <div class="tom-off-chips">
                  ${(pair.offOptions || []).map((opt, i) => `
                    <button type="button" class="q-chip-soft sm" data-pair-opt="${i}">${esc(opt.label)}</button>
                  `).join('')}
                </div>
                <form class="whisper-revise-form" data-pair-custom-form>
                  <input type="text" data-pair-custom-input placeholder="Or tell ${esc(twinName)} what’s closer…" aria-label="Refine Twin understanding">
                  <button type="submit" class="q-text-btn strong">Update</button>
                </form>
              </div>
            ` : ''}
          </article>
        ` : ''}

        <!-- Original SCOUT 3-Column People to Meet Grid (9 Curated Contacts) -->
        <section class="scout-people-section" aria-label="People to meet">
          <div class="scout-people-head">
            <h2>People to meet</h2>
            <span>1–${nine.length} curated by ${esc(twinName)}</span>
          </div>
          <div class="scout-people-grid">
            ${nine.map(person => {
              const t = threads.find(item => item.candidateKey === person.key && item.messages.length > 0);
              const msgLbl = !t ? 'Message' : t.status === 'replied' ? 'Replied' : 'Sent';
              return `
                <article class="scout-mini-card" data-home-person="${esc(person.key)}">
                  <div class="scout-mini-top">
                    <span class="q-avatar" aria-hidden="true">
                      <span>${esc(initialsOf(person.name))}</span>
                      ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                    </span>
                    <div class="scout-mini-id">
                      <strong>${esc(person.name)}</strong>
                      <span>${esc(person.role)}${person.organization ? ' · ' + esc(person.organization) : ''}</span>
                    </div>
                  </div>
                  <p class="scout-mini-bio">${esc(truncateCopy(person.bio || person.companyDescription || '', 110))}</p>
                  <div class="scout-mini-foot">
                    <button type="button" class="scout-mini-msg ${t ? 'is-sent' : ''}" data-card-message-btn="${esc(person.key)}" data-open-thread-drawer="${esc(person.key)}">${esc(msgLbl)} →</button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>
      </section>
    `;
  }

  function renderClarify(mind) {
    const c = STATE.clarification;
    if (!c) return '';
    return `
      <section class="scout-canvas-col narrow">
        ${renderIdentityPulse(mind)}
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

        <form class="scout-composer compact" data-clarify-form>
          <textarea rows="1" data-clarify-input placeholder="Or narrow it in your own words…" aria-label="Narrow your question"></textarea>
          <div class="scout-composer-foot">
            <button type="button" class="q-text-btn" data-skip-clarify>Search all</button>
            <button type="submit" class="scout-find-btn sm">Continue ↑</button>
          </div>
        </form>
      </section>
    `;
  }

  /* Original SCOUT 780px Spacious Candidate Card + Prominent XX% Match Score + 5-Dim Row + Inline Expandables + Inline Message Composer */
  function renderScoutCandidateCard(item, mind, threads, { isLowGroup = false } = {}) {
    const twinName = mind.twinName || 'Nora';
    const { person, rank, matchPct, passedCount, tenChecks, failedChecks, iteratedDelta, dimensions } = item;
    const first = person.name.split(' ')[0];
    const t = threads.find(th => th.candidateKey === item.key && th.messages.length > 0);
    const scoreTone = matchPct >= 85 ? 'is-high' : matchPct >= 70 ? 'is-mid' : 'is-low';
    const topicTag = person.topicLabel || (person.tags?.[0] ? `${person.tags[0]} · ${person.organization}` : person.organization);
    const primarySource = (person.sources || [])[0] || null;
    const checksOpen = STATE.expandedSections.has(`${item.key}:checks`);
    const buyerOpen = STATE.expandedSections.has(`${item.key}:buyer`);
    const sourcesOpen = STATE.expandedSections.has(`${item.key}:sources`);
    const composerOpen = STATE.openComposerKeys.has(item.key);
    const wf = person.contactWaterfall || { steps: [] };
    const fb = STATE.feedbackByKey[item.key] || '';

    const dirs = window.TwinMindEngine.getOutreachDirectives();
    if (!(item.key in STATE.draftByKey)) {
      const d = window.TwinReplyOptimizer.composeDraft(person, {
        goal: STATE.query,
        style: dirs.style,
        judgment: dirs.judgment
      });
      STATE.draftByKey[item.key] = d.text;
    }

    return `
      <article class="scout-card ${scoreTone}" data-candidate-card="${esc(item.key)}">
        <!-- Row 1: Identity + Rank 01 + Prominent XX% Match Score Pill -->
        <div class="scout-card-head">
          <div class="scout-card-id">
            <span class="q-avatar lg" aria-hidden="true">
              <span>${esc(initialsOf(person.name))}</span>
              ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
            </span>
            <div>
              <h3>${esc(person.name)}</h3>
              <p>${esc(person.organization || '')}${person.organization && person.role ? ' · ' : ''}${esc(person.role || '')}</p>
            </div>
          </div>

          <div class="scout-card-score-wrap">
            <div class="match-score-pill ${scoreTone}">
              <div class="match-pct-line">
                <strong>${matchPct}%</strong>
                <span>match</span>
                ${iteratedDelta > 0 ? `<em class="match-lift">+${iteratedDelta}%</em>` : ''}
              </div>
              <small>${passedCount}/10 checks</small>
            </div>
            <span class="scout-rank-num">${String(rank).padStart(2, '0')}</span>
          </div>
        </div>

        ${topicTag ? `<div class="scout-topic-pill">${esc(topicTag)}</div>` : ''}

        <!-- Row 3: Clean 5-Dimension Evidence Strip (Fixes original SCOUT's broken '— Request fit') -->
        <div class="scout-5dim-box" role="group" aria-label="5 evidence scores">
          ${(dimensions || []).map(d => {
            const isAct = mind.focusDimension === d.key;
            return `
              <button type="button" class="scout-dim-cell ${isAct ? 'is-active' : ''}" data-focus-dim="${esc(d.key)}" title="${esc(d.summary)}">
                <strong>${d.score}%</strong>
                <span>${esc(SHORT_DIM_LABEL[d.key] || d.label)}</span>
                <i class="scout-dim-bar"><b style="width:${d.score}%"></b></i>
              </button>
            `;
          }).join('')}
        </div>

        <!-- Row 4: Full Narrative Evidence Summary + Primary Source Link -->
        <div class="scout-card-summary">
          <p>${esc(person.bio || person.companyDescription || '')}</p>
          ${isLowGroup && STATE.iterationRound < 3 && failedChecks?.length ? `
            <p class="scout-gap-callout">Open on pass ${STATE.iterationRound}: ${esc(failedChecks.slice(0, 3).map(f => `${f.id} ${f.dimLabel}`).join(' · '))}</p>
          ` : ''}
          ${primarySource ? `
            <a class="scout-source-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">${esc(primarySource.label || 'Public record')} ↗</a>
          ` : ''}
        </div>

        <!-- Row 5: Ask First -->
        ${person.askFirst ? `
          <div class="scout-ask-first">
            <strong>Ask first</strong>
            <span>${esc(person.askFirst)}</span>
          </div>
        ` : ''}

        <!-- Row 6: Original SCOUT Inline Expandable Rows (Zero Heavy Side Drawer!) -->
        <div class="scout-accordions">
          <div class="scout-acc-item">
            <button type="button" class="scout-acc-trigger" data-toggle-acc="${esc(item.key)}:checks" data-inspect-key="${esc(item.key)}" aria-expanded="${checksOpen}">
              <span>10 verification checks · <strong>${passedCount}/10 passed</strong> (${matchPct}% match)</span>
              <span class="acc-plus">${checksOpen ? '−' : '+'}</span>
            </button>
            ${checksOpen ? `
              <ol class="ten-check-list scout-inline-checks">
                ${(tenChecks || []).map(chk => `
                  <li class="ten-check-item ${chk.passed ? 'is-pass' : 'is-fail'} ${chk.newlyPassed ? 'is-new' : ''}">
                    <span class="ten-check-mark">${chk.passed ? '✓' : '✕'}</span>
                    <div class="ten-check-body">
                      <div class="ten-check-top">
                        <span class="ten-check-id">${esc(chk.id)} · ${esc(chk.dimLabel)}</span>
                        ${chk.newlyPassed ? '<em class="ten-new-tag">Verified in iteration</em>' : ''}
                      </div>
                      <strong>${esc(chk.question)}</strong>
                      <small>${esc(chk.evidence)}</small>
                    </div>
                  </li>
                `).join('')}
              </ol>
            ` : ''}
          </div>

          ${person.counterparty ? `
            <div class="scout-acc-item is-buyer">
              <button type="button" class="scout-acc-trigger" data-toggle-acc="${esc(item.key)}:buyer" data-inspect-key="${esc(item.key)}" aria-expanded="${buyerOpen}">
                <span>Cross-check with a buyer · <strong>${esc(person.counterparty.name)} / ${esc(person.counterparty.org)}</strong></span>
                <span class="acc-plus">${buyerOpen ? '−' : '+'}</span>
              </button>
              ${buyerOpen ? `
                <div class="scout-acc-body">
                  <p>${esc(person.counterparty.why)}</p>
                  <p class="scout-buyer-ask"><strong>Ask ${esc(person.counterparty.name.split(' ')[0])}:</strong> ${esc(person.counterparty.ask)}</p>
                  <div class="scout-buyer-links">
                    ${person.counterparty.proofUrl ? `<a href="${esc(person.counterparty.proofUrl)}" target="_blank" rel="noopener noreferrer" class="q-text-btn">Read interview ↗</a>` : ''}
                    <button type="button" class="q-text-btn strong" data-msg-counterparty="${esc(item.key)}">Message ${esc(person.counterparty.name.split(' ')[0])} →</button>
                  </div>
                </div>
              ` : ''}
            </div>
          ` : ''}

          <div class="scout-acc-item">
            <button type="button" class="scout-acc-trigger" data-toggle-acc="${esc(item.key)}:sources" data-inspect-key="${esc(item.key)}" aria-expanded="${sourcesOpen}">
              <span>Why this match · ${(person.sources || []).length || 1} reference${(person.sources || []).length === 1 ? '' : 's'} &amp; contact route</span>
              <span class="acc-plus">${sourcesOpen ? '−' : '+'}</span>
            </button>
            ${sourcesOpen ? `
              <div class="scout-acc-body">
                ${(person.sources || []).length ? `
                  <div class="scout-ref-links">
                    ${person.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label || s.domain)} ↗</a>`).join('')}
                  </div>
                ` : ''}
                <ol class="reach-timeline compact">
                  ${(wf.steps || []).map(st => `
                    <li class="reach-step is-${esc(st.status)}">
                      <i class="reach-dot" aria-hidden="true"></i>
                      <div><strong>${esc(st.label)}</strong><small>${esc(st.detail)}</small></div>
                    </li>
                  `).join('')}
                </ol>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- Row 7: Primary Action (Original SCOUT Inline Message Toggle) -->
        <div class="scout-card-actions">
          <div class="scout-useful">
            <span>Useful match?</span>
            <button type="button" class="scout-yn-btn ${fb === 'yes' ? 'is-picked' : ''}" data-card-fb="yes" data-person-key="${esc(item.key)}">Yes</button>
            <button type="button" class="scout-yn-btn ${fb === 'no' ? 'is-picked' : ''}" data-card-fb="no" data-person-key="${esc(item.key)}">No</button>
          </div>
          <div class="scout-action-right">
            ${t ? `<span class="scout-sent-tag">${t.status === 'replied' ? 'Replied · history saved' : `Sent · ${esc(twinName)} watching`}</span>` : ''}
            <button type="button" class="q-btn-navy sm" data-toggle-inline-msg="${esc(item.key)}">${composerOpen ? 'Close' : t ? 'Open thread' : 'Message'}</button>
          </div>
        </div>

        <!-- Row 8: Original SCOUT Inline Message Box directly inside the card -->
        ${composerOpen ? `
          <div class="scout-inline-msg" data-inline-msg-box="${esc(item.key)}">
            <div class="scout-inline-msg-head">
              <strong>To ${esc(person.name)}</strong>
              <small>Drafted by ${esc(twinName)} (${esc(dirs.toneLabel)})</small>
            </div>

            ${t?.messages?.length ? `
              <div class="scout-inline-history">
                ${t.messages.filter(m => m.kind === 'text').slice(-3).map(m => `
                  <div class="q-msg-row ${m.sender === 'you' ? 'is-me' : 'is-them'}">
                    <div class="q-msg-bubble">${esc(m.text)}</div>
                    <span class="q-msg-meta">${m.provenance === 'demo_simulated' ? 'Simulated reply preview' : m.sender === 'you' ? 'Sent' : ''}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <form class="scout-inline-form" data-inline-send-form="${esc(item.key)}">
              <textarea rows="3" data-inline-draft="${esc(item.key)}" placeholder="Write to ${esc(first)}…">${esc(STATE.draftByKey[item.key] || '')}</textarea>
              <div class="scout-inline-foot">
                <button type="button" class="q-text-btn" data-inline-sim-reply="${esc(item.key)}">Preview if they reply →</button>
                <button type="submit" class="q-btn-navy sm">Send</button>
              </div>
            </form>
          </div>
        ` : ''}
      </article>
    `;
  }

  /* SCREEN 2B (Results State): Persistent Pulse + Top SCOUT Search Bar + 780px Spacious Cards + 1-Click Auto-Iterate Low Batch */
  function renderResults(mind) {
    if (!STATE.scored) return '';
    const twinName = mind.twinName || 'Nora';
    const { candidates, iterationRound, topMatchPct, lowBatchAvgPct } = STATE.scored;
    const strong = candidates.filter(c => c.tier === 'verified');
    const lowBatch = candidates.filter(c => c.tier !== 'verified');
    const threads = window.TwinMessagesDrawer?.readThreads?.() || [];

    const roundTrail = STATE.iterationHistory.length
      ? STATE.iterationHistory.map(h => `Round ${h.round}: ${h.avgPct}%`).join(' → ')
      : `Round 1: ${lowBatchAvgPct}%`;

    return `
      <section class="scout-canvas-col narrow">
        ${renderIdentityPulse(mind)}
        ${renderComposerAndAgents(mind, { currentQuery: STATE.query })}

        <div class="scout-results-header">
          <div>
            <h2>${esc(truncateCopy(STATE.query, 72))}</h2>
            <p>
              ${STATE.curationNote
                ? esc(STATE.curationNote)
                : `Scored across 10 cross-verification questions · Top match ${topMatchPct}% · Click any dimension to re-rank.`}
            </p>
          </div>
          <div class="scout-results-tools">
            ${mind.focusDimension ? `<button type="button" class="q-text-btn" data-focus-dim="">Reset order</button>` : ''}
            <button type="button" class="scout-new-btn" data-go-home>New search</button>
          </div>
        </div>

        ${strong.length ? `
          <div class="scout-group-label">Strong matches · ${strong.length} people (up to ${topMatchPct}% match)</div>
          <div class="scout-cards-stack">
            ${strong.map(item => renderScoutCandidateCard(item, mind, threads)).join('')}
          </div>
        ` : ''}

        ${lowBatch.length ? `
          <div class="iter-batch-banner ${iterationRound >= 3 ? 'is-raised' : ''}">
            <div class="iter-batch-copy">
              <div class="iter-batch-title">
                <strong>
                  ${STATE.iteratingAuto
                    ? `${esc(twinName)} is cross-checking open questions…`
                    : iterationRound === 1
                      ? `Needs deeper verification · ${lowBatchAvgPct}% avg match`
                      : `Auto-iterated to ${lowBatchAvgPct}% avg match`}
                </strong>
                <span class="iter-trail">${esc(roundTrail)}</span>
              </div>
              <p>
                ${iterationRound === 1
                  ? `${lowBatch.length} candidates only passed ~5/10 questions on the first pass. Click once and ${esc(twinName)} will auto-iterate across deeper public sources to raise their match score.`
                  : `${esc(twinName)} completed deeper cross-verification across 3 rounds — all 10 checks verified and ready to message.`}
              </p>
            </div>
            <div class="iter-batch-actions">
              ${iterationRound < 3 ? `
                <button type="button" class="q-btn-navy sm" data-auto-iterate ${STATE.iteratingAuto ? 'disabled' : ''}>
                  ${STATE.iteratingAuto ? 'Iterating…' : `Auto-iterate with ${esc(twinName)} →`}
                </button>
              ` : `
                <button type="button" class="q-text-btn" data-reset-iterate>↺ Replay from Round 1</button>
              `}
            </div>
          </div>

          <div class="scout-cards-stack">
            ${lowBatch.map(item => renderScoutCandidateCard(item, mind, threads, { isLowGroup: true })).join('')}
          </div>
        ` : ''}
      </section>
    `;
  }

  /* Lightweight Left Mind Drawer (opened via top-left ● {TwinName}) */
  function renderMindDrawer(mind) {
    if (!STATE.mindDrawerOpen) return '';
    const twinName = mind.twinName || 'Nora';
    const att = mind.attention || { weeks: 6, traces: 14, silences: 1 };

    return `
      <div class="quiet-backdrop" data-close-mind></div>
      <aside class="quiet-drawer quiet-mind-drawer" aria-label="${esc(twinName)}’s Super Input brain">
        <div class="drawer-sheet-handle" aria-hidden="true"></div>
        <div class="drawer-head">
          <h3>${esc(twinName)}’s Super Input</h3>
          <button type="button" class="quiet-close" data-close-mind aria-label="Close">×</button>
        </div>
        <div class="drawer-scroll mind-body">
          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Persistent attention</h3><small>${att.weeks}w window</small></div>
            <p class="mind-hypo">Watching ${att.traces} personal signals &amp; ${att.silences} quiet pause${att.silences === 1 ? '' : 's'} — shared across Find people and future agents.</p>
          </section>

          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Theory of Mind · Working hypothesis</h3></div>
            <p class="mind-hypo">${esc(mind.hypothesis?.statement || mind.currentGoal || '')}</p>
          </section>

          <section class="detail-sec">
            <div class="detail-sec-head"><h3>Role &amp; lens</h3></div>
            <div class="mind-pills">
              ${['Founder', 'Investor', 'Operator', 'Researcher'].map(r => `
                <button type="button" class="q-chip-soft ${mind.role === r ? 'is-active' : ''}" data-mind-role="${r}">${r}</button>
              `).join('')}
            </div>
            <div class="mind-pills" style="margin-top:8px">
              ${[['evidence', 'Proof first'], ['demand', 'Fast signal'], ['owner', 'Direct owners']].map(([id, lbl]) => `
                <button type="button" class="q-chip-soft ${mind.bias === id ? 'is-active' : ''}" data-mind-bias="${id}">${lbl}</button>
              `).join('')}
            </div>
          </section>

          ${(mind.waitingOn || []).length ? `
            <section class="detail-sec">
              <div class="detail-sec-head"><h3>Waiting on replies</h3></div>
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

    if (!bypassClarify && !anchorKey) {
      const clarify = window.TwinPeopleCorpus.detectClarification(cleaned);
      if (clarify) {
        STATE.mode = 'clarify';
        STATE.clarification = { originalQuery: cleaned, ...clarify };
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
    STATE.pulseEditing = false;
    STATE.previewAgentId = null;
    STATE.expandedSections.clear();
    STATE.openComposerKeys.clear();
    STATE.iterationRound = 1;
    STATE.iteratingAuto = false;
    STATE.curationNote = '';

    await window.TwinPeopleCorpus.ensureDirectoryLoaded();
    window.TwinMindEngine.ingestEvent({ type: 'search_executed', query: cleaned });

    const profile = window.TwinIterationStore.getProfile();
    const result = window.TwinPeopleCorpus.search(cleaned, {
      limit: 6, // Crisp focused shortlist: 3 strong matches (90–99%) + 3 low-match batch (~51%) for effortless scanning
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
      mindDirectives: directives,
      iterationRound: 1
    });
    STATE.scored = scored;
    STATE.iterationHistory = [{ round: 1, avgPct: scored.lowBatchAvgPct }];
    window.TwinIterationStore.saveSnapshot(cleaned, scored);
    STATE.mode = 'results';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function rescoreCurrent(note = '', { nextRound = null } = {}) {
    if (!STATE.searchResult || !STATE.query) {
      render();
      return;
    }
    if (nextRound !== null) STATE.iterationRound = nextRound;
    const profile = window.TwinIterationStore.getProfile();
    const prevSnap = window.TwinIterationStore.getSnapshot(STATE.query);
    const directives = window.TwinMindEngine.getScoringDirectives();
    const scored = window.TwinScoringEngine.scoreCandidates(STATE.searchResult, {
      weights: directives.weights,
      focusDimension: directives.focusDimension,
      preferences: profile.tags || {},
      previousSnapshot: prevSnap,
      mindDirectives: directives,
      iterationRound: STATE.iterationRound
    });
    STATE.scored = scored;
    if (nextRound !== null) {
      if (nextRound === 1) {
        STATE.iterationHistory = [{ round: 1, avgPct: scored.lowBatchAvgPct }];
      } else if (!STATE.iterationHistory.some(h => h.round === nextRound)) {
        STATE.iterationHistory.push({ round: nextRound, avgPct: scored.lowBatchAvgPct });
      }
      if (nextRound === 3) {
        window.TwinMindEngine.ingestEvent({ type: 'batch_iterated', round: 3, avgMatch: scored.lowBatchAvgPct });
      }
    }
    window.TwinIterationStore.saveSnapshot(STATE.query, scored);
    STATE.reorderedFlash = true;
    if (note) STATE.curationNote = note;
    render();
  }

  /* 1-Click Automatic Multi-Round Iteration: seamlessly runs Round 1 (51%) -> Round 2 (79%) -> Round 3 (93%) */
  async function runAutoIterate() {
    if (STATE.iteratingAuto || STATE.iterationRound >= 3) return;
    STATE.iteratingAuto = true;
    render();

    await new Promise(r => setTimeout(r, 520));
    rescoreCurrent(`${window.TwinMindEngine.getTwinName()} verified market overlap & firsthand ownership (Round 2)…`, { nextRound: 2 });

    await new Promise(r => setTimeout(r, 620));
    STATE.iteratingAuto = false;
    rescoreCurrent(`${window.TwinMindEngine.getTwinName()} completed 3 rounds of 10-question cross-verification.`, { nextRound: 3 });
  }

  function sendInlineMessage(candKey, text) {
    const person = window.TwinPeopleCorpus.findByKey(candKey);
    if (!person || !text) return;
    const threads = window.TwinMessagesDrawer.readThreads();
    let thread = threads.find(t => t.candidateKey === person.key);
    if (!thread) {
      thread = {
        threadId: 'thr_' + person.key,
        candidateKey: person.key,
        person: {
          key: person.key,
          name: person.name,
          role: person.role || '',
          organization: person.organization || '',
          avatarUrl: person.avatarUrl || '',
          bio: person.bio || '',
          askFirst: person.askFirst || '',
          roleCategory: person.roleCategory || 'founder',
          counterparty: person.counterparty || null,
          channel: person.contactWaterfall?.selectedChannel || 'LokaChat'
        },
        status: 'sent',
        updatedAt: Date.now(),
        messages: []
      };
      threads.unshift(thread);
    }
    thread.messages.push({ id: 'm_' + Date.now(), kind: 'text', sender: 'you', text, provenance: 'user_sent', createdAt: Date.now() });
    if (thread.status === 'ready') thread.status = 'sent';
    thread.updatedAt = Date.now();
    try { localStorage.setItem('loka.day1.messages.v1', JSON.stringify(threads)); } catch {}
    window.TwinReplyOptimizer.recordSend(person, { channel: person.contactWaterfall?.selectedChannel || 'LokaChat', provenance: 'user_sent' });
    window.TwinMindEngine.ingestEvent({ type: 'message_sent', person, channel: person.contactWaterfall?.selectedChannel || 'LokaChat' });
    STATE.draftByKey[candKey] = '';
    window.TwinMessagesDrawer.syncTopbarCount();
    render();
  }

  function simulateInlineReply(candKey) {
    const person = window.TwinPeopleCorpus.findByKey(candKey);
    if (!person) return;
    const threads = window.TwinMessagesDrawer.readThreads();
    let thread = threads.find(t => t.candidateKey === person.key);
    if (!thread || !thread.messages.some(m => m.sender === 'you')) {
      const initial = (STATE.draftByKey[candKey] || '').trim() || `Hi ${person.name.split(' ')[0]}, I’ve been following your work at ${person.organization}.`;
      sendInlineMessage(candKey, initial);
    }
    const freshThreads = window.TwinMessagesDrawer.readThreads();
    const target = freshThreads.find(t => t.candidateKey === person.key);
    if (!target) return;
    const replyText = window.TwinReplyOptimizer.generateSimulatedReply(person);
    // Silent background learning: updates reply-rate optimizer invisibly
    window.TwinReplyOptimizer.recordReply(person, { provenance: 'demo_simulated', channel: person.contactWaterfall?.selectedChannel || 'LokaChat' });
    target.messages.push({ id: 'r_' + Date.now(), kind: 'text', sender: 'them', text: replyText, provenance: 'demo_simulated', createdAt: Date.now() });
    target.status = 'replied';
    target.updatedAt = Date.now();
    try { localStorage.setItem('loka.day1.messages.v1', JSON.stringify(freshThreads)); } catch {}
    window.TwinMindEngine.ingestEvent({ type: 'message_replied', person });
    STATE.draftByKey[candKey] = `Thanks ${person.name.split(' ')[0]} — Thursday works well. I’ll send a 2-bullet note beforehand.`;
    window.TwinMessagesDrawer.syncTopbarCount();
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
      ${renderMindDrawer(mind)}
    `;

    root.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });

    bindEvents(root);
    window.TwinMessagesDrawer?.syncTopbarCount?.();
  }

  function bindEvents(root) {
    // Topbar
    root.querySelectorAll('[data-go-home]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.mode = 'home';
        STATE.pulseEditing = false;
        STATE.previewAgentId = null;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    root.querySelector('[data-toggle-mind]')?.addEventListener('click', () => {
      STATE.mindDrawerOpen = !STATE.mindDrawerOpen;
      render();
    });
    root.querySelectorAll('[data-close-mind]').forEach(el => {
      el.addEventListener('click', () => { STATE.mindDrawerOpen = false; render(); });
    });
    root.querySelector('[data-open-inbox]')?.addEventListener('click', () => {
      STATE.mindDrawerOpen = false;
      window.TwinMessagesDrawer?.openInbox();
    });

    // 3-Step Onboarding
    root.querySelector('[data-ob-name]')?.addEventListener('input', e => {
      const val = e.target.value;
      STATE.obName = val;
      const titleEl = root.querySelector('.quiet-brand-title');
      if (titleEl) titleEl.textContent = val.trim() || 'Your Twin';
      root.querySelectorAll('[data-ob-name-preset]').forEach(btn => {
        btn.classList.toggle('is-picked', btn.dataset.obNamePreset.toLowerCase() === val.trim().toLowerCase());
      });
    });
    root.querySelectorAll('[data-ob-name-preset]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.obName = btn.dataset.obNamePreset; render(); });
    });
    root.querySelectorAll('[data-ob-role]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.obRole = btn.dataset.obRole; render(); });
    });
    root.querySelectorAll('[data-ob-bias]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.obBias = btn.dataset.obBias; render(); });
    });
    root.querySelectorAll('[data-ob-tone]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.obTone = btn.dataset.obTone; render(); });
    });
    root.querySelector('[data-ob-goal]')?.addEventListener('input', e => { STATE.obGoal = e.target.value; });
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
    root.querySelectorAll('[data-ob-back]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.obStep = Number(btn.dataset.obBack) || 1; render(); });
    });
    root.querySelector('[data-skip-onboard]')?.addEventListener('click', () => {
      window.TwinMindEngine.completeOnboarding({ skipped: true });
      STATE.obStep = 1;
      render();
    });
    root.querySelector('[data-ob-step-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const stepNum = Number(e.currentTarget.dataset.obStepForm);
      if (stepNum === 1) {
        STATE.obName = root.querySelector('[data-ob-name]')?.value?.trim() || 'Nora';
        STATE.obStep = 2;
        render();
        return;
      }
      if (stepNum === 2) {
        const val = root.querySelector('[data-ob-goal]')?.value?.trim();
        if (val) STATE.obGoal = val;
        STATE.obStep = 3;
        render();
        return;
      }
      window.TwinMindEngine.completeOnboarding({
        twinName: STATE.obName || 'Nora',
        role: STATE.obRole,
        currentGoal: STATE.obGoal,
        bias: STATE.obBias,
        tone: STATE.obTone
      });
      STATE.obStep = 1;
      render();
    });

    // Identity Pulse inline tuning + Live Theory-of-Mind Nudge
    root.querySelector('[data-toggle-pulse]')?.addEventListener('click', () => {
      const mind = window.TwinMindEngine.getState();
      if (!STATE.pulseEditing) {
        STATE.pulseName = mind.twinName || 'Nora';
        STATE.pulseRole = mind.role || 'Founder';
        STATE.pulseGoal = mind.currentGoal || mind.hypothesis?.statement || window.TwinMindEngine.DEFAULT_GOAL;
        STATE.pulseBias = mind.bias || 'evidence';
        STATE.pulseTone = mind.tone || 'Brief';
      }
      STATE.pulseEditing = !STATE.pulseEditing;
      render();
    });
    root.querySelector('[data-pulse-name]')?.addEventListener('input', e => { STATE.pulseName = e.target.value; });
    root.querySelectorAll('[data-pulse-role]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.pulseRole = btn.dataset.pulseRole; render(); });
    });
    root.querySelectorAll('[data-pulse-bias]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.pulseBias = btn.dataset.pulseBias; render(); });
    });
    root.querySelectorAll('[data-pulse-tone]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.pulseTone = btn.dataset.pulseTone; render(); });
    });
    root.querySelector('[data-pulse-goal]')?.addEventListener('input', e => { STATE.pulseGoal = e.target.value; });
    root.querySelector('[data-pulse-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const nameVal = root.querySelector('[data-pulse-name]')?.value?.trim() || STATE.pulseName || 'Nora';
      const goalVal = root.querySelector('[data-pulse-goal]')?.value?.trim() || STATE.pulseGoal;
      STATE.pulseEditing = false;
      window.TwinMindEngine.updateProfilePulse({
        twinName: nameVal,
        role: STATE.pulseRole,
        currentGoal: goalVal,
        bias: STATE.pulseBias,
        tone: STATE.pulseTone
      });
      if (STATE.mode === 'results') rescoreCurrent(`Updated ${nameVal}’s lens.`);
      else render();
    });

    root.querySelector('[data-accept-nudge]')?.addEventListener('click', () => {
      window.TwinMindEngine.resolveLiveNudge(true);
      rescoreCurrent('Tightened ranking for multi-source verified proof.');
    });
    root.querySelector('[data-dismiss-nudge]')?.addEventListener('click', () => {
      window.TwinMindEngine.resolveLiveNudge(false);
      render();
    });

    // Multi-Agent Capability Pills
    root.querySelectorAll('[data-select-agent]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.selectAgent;
        if (id === 'people') {
          STATE.previewAgentId = null;
          render();
          root.querySelector('[data-search-input]')?.focus();
          return;
        }
        STATE.previewAgentId = STATE.previewAgentId === id ? null : id;
        render();
      });
    });
    root.querySelector('[data-close-agent-preview]')?.addEventListener('click', () => {
      STATE.previewAgentId = null;
      render();
    });

    // Super Input Cognitive Pair Card (Persistent Attention × Theory of Mind)
    root.querySelector('[data-pair-deploy]')?.addEventListener('click', () => {
      const q = window.TwinMindEngine.getState().cognitivePair?.actionQuery;
      if (q) void runSearch(q, { bypassClarify: true });
    });
    root.querySelector('[data-pair-sharp]')?.addEventListener('click', () => {
      window.TwinMindEngine.confirmCognitivePair();
      STATE.pairOffOpen = false;
      render();
    });
    root.querySelector('[data-pair-off]')?.addEventListener('click', () => {
      STATE.pairOffOpen = !STATE.pairOffOpen;
      render();
    });
    root.querySelectorAll('[data-pair-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const opt = window.TwinMindEngine.getState().cognitivePair?.offOptions?.[Number(btn.dataset.pairOpt)];
        if (!opt) return;
        STATE.pairOffOpen = false;
        window.TwinMindEngine.refineCognitivePair({ bias: opt.bias, note: opt.note });
        render();
      });
    });
    root.querySelector('[data-pair-custom-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const val = root.querySelector('[data-pair-custom-input]')?.value?.trim();
      if (!val) return;
      STATE.pairOffOpen = false;
      window.TwinMindEngine.refineCognitivePair({ customText: val });
      render();
    });

    // Search & Clarify Forms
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

    // Home 3-col People cards -> open Messages Drawer directly
    root.querySelectorAll('[data-open-thread-drawer]').forEach(btn => {
      btn.addEventListener('click', () => {
        const person = window.TwinPeopleCorpus.findByKey(btn.dataset.openThreadDrawer);
        if (person) window.TwinMessagesDrawer.openThread(person, { goal: window.TwinMindEngine.getState().currentGoal });
      });
    });

    // Results: 5-Dim Click-to-Rerank
    root.querySelectorAll('[data-focus-dim]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dimKey = btn.dataset.focusDim;
        const current = window.TwinMindEngine.getState().focusDimension;
        const nextDim = !dimKey || current === dimKey ? '' : dimKey;
        window.TwinMindEngine.updatePreferences({ focusDimension: nextDim });
        const dimLabel = window.TwinScoringEngine.DIMENSIONS.find(d => d.key === nextDim)?.label;
        rescoreCurrent(dimLabel ? `Re-ranked by ${dimLabel.toLowerCase()}.` : 'Restored balanced ranking.');
      });
    });

    // Results: 1-Click Auto-Iterate Low-Match Batch (51% -> 79% -> 93%)
    root.querySelector('[data-auto-iterate]')?.addEventListener('click', () => { void runAutoIterate(); });
    root.querySelector('[data-reset-iterate]')?.addEventListener('click', () => {
      rescoreCurrent('Reset low-match batch to Round 1 (5/10 checks).', { nextRound: 1 });
    });

    // Results: Inline Accordions (+10 checks, +Cross-check buyer, +Sources) — triggers silent-trigger hesitation check!
    root.querySelectorAll('[data-toggle-acc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const accKey = btn.dataset.toggleAcc;
        const candKey = btn.dataset.inspectKey;
        const opening = !STATE.expandedSections.has(accKey);
        if (opening) {
          STATE.expandedSections.add(accKey);
          const person = window.TwinPeopleCorpus.findByKey(candKey);
          if (person) window.TwinMindEngine.recordInspectWithoutMessage(person);
        } else {
          STATE.expandedSections.delete(accKey);
        }
        render();
      });
    });

    // Results: Inline Message Composer inside SCOUT Card
    root.querySelectorAll('[data-toggle-inline-msg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleInlineMsg;
        if (STATE.openComposerKeys.has(k)) STATE.openComposerKeys.delete(k);
        else STATE.openComposerKeys.add(k);
        render();
      });
    });
    root.querySelectorAll('[data-inline-draft]').forEach(area => {
      area.addEventListener('input', e => { STATE.draftByKey[area.dataset.inlineDraft] = e.target.value; });
    });
    root.querySelectorAll('[data-inline-send-form]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const k = form.dataset.inlineSendForm;
        const val = (form.querySelector('[data-inline-draft]')?.value || '').trim();
        if (val) sendInlineMessage(k, val);
      });
    });
    root.querySelectorAll('[data-inline-sim-reply]').forEach(btn => {
      btn.addEventListener('click', () => simulateInlineReply(btn.dataset.inlineSimReply));
    });

    // Results: Counterparty Message & Useful Match Feedback
    root.querySelectorAll('[data-msg-counterparty]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cand = STATE.scored?.candidates?.find(c => c.key === btn.dataset.msgCounterparty);
        const cp = cand?.person?.counterparty;
        if (!cp) return;
        window.TwinMessagesDrawer.openThread({
          key: 'counterparty:' + cp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: cp.name,
          role: cp.role || 'Institutional Buyer',
          organization: cp.org,
          bio: cp.why,
          askFirst: cp.ask,
          roleCategory: 'investor',
          contactWaterfall: { selectedChannel: 'LokaChat' }
        }, { goal: `Buyer perspective on ${cand.person.organization}` });
      });
    });
    root.querySelectorAll('[data-card-fb]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.personKey;
        const verdict = btn.dataset.cardFb;
        STATE.feedbackByKey[key] = verdict;
        const person = window.TwinPeopleCorpus.findByKey(key);
        if (person) {
          window.TwinMindEngine.ingestEvent({ type: 'candidate_feedback', person, verdict: verdict === 'yes' ? 'good' : 'bad' });
        }
        render();
      });
    });

    // Mind Drawer controls
    root.querySelectorAll('[data-mind-role]').forEach(btn => {
      btn.addEventListener('click', () => { window.TwinMindEngine.updatePreferences({ role: btn.dataset.mindRole }); render(); });
    });
    root.querySelectorAll('[data-mind-bias]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinMindEngine.updatePreferences({ bias: btn.dataset.mindBias });
        if (STATE.mode === 'results') rescoreCurrent(`Re-ranked for ${btn.textContent.toLowerCase()}.`);
        else render();
      });
    });
    root.querySelector('[data-reset-onboard]')?.addEventListener('click', () => {
      STATE.mindDrawerOpen = false;
      STATE.mode = 'home';
      STATE.pulseEditing = false;
      STATE.obStep = 1;
      const mind = window.TwinMindEngine.resetOnboarding();
      STATE.obName = mind.twinName || 'Nora';
      STATE.obRole = mind.role || 'Founder';
      STATE.obGoal = mind.currentGoal || window.TwinMindEngine.DEFAULT_GOAL;
      STATE.obBias = mind.bias || 'evidence';
      STATE.obTone = mind.tone || 'Brief';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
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

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && STATE.mindDrawerOpen) { STATE.mindDrawerOpen = false; render(); }
    });

    window.addEventListener('twin:mind-updated', () => {
      const root = document.getElementById('day1TwinApp');
      const typing = document.activeElement && root && root.contains(document.activeElement)
        && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA');
      if (typing || STATE.pulseEditing || STATE.pairOffOpen || STATE.openComposerKeys.size > 0) {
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
