/* LokaChat WorkBuddy-Inspired Clean Main Composer + Peeking Cartoon Twin (Similarity & Authorizations Modal) + Original SCOUT Results. */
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
    cashflow: {
      id: 'cashflow',
      name: 'Cashflow Exchange',
      badge: 'Coming next',
      desc: 'Underwrite recurring-revenue cash flows, compare institutional buyer bids, and verify cohort terms using the same 10-question proof engine.',
      reuseNote: 'Reuses your Twin’s similarity profile and proof-first bias with zero setup.'
    },
    lokaworld: {
      id: 'lokaworld',
      name: 'LokaWorld',
      badge: 'Coming next',
      desc: 'Explore economic scenarios, run live simulations, and open Studio—grounded directly in your Twin’s ongoing thesis and taste.',
      reuseNote: 'One 1:1 Twin memory · Many specialized worlds & agents · Always Minimal Output.'
    }
  };

  const STATE = {
    mode: 'home',              // 'home' | 'trypick' | 'clarify' | 'results'
    query: '',
    clarification: null,
    searchResult: null,
    scored: null,
    iterationRound: 1,
    iteratingAuto: false,
    iterationHistory: [],
    curationNote: '',
    // P0 Proactive Intent Card, Intervention Point & Try-Pick 5 UI toggles
    intentEditOpen: false,
    premortemOpen: true,
    judgeAuditOpen: false,
    ivEditOpen: false,
    ivEditDraft: '',
    tryPickRejectKey: '',
    tryPickReasonDraft: '',
    // P1 Coverage receipt, gated-out drawer, pruned drafts & diff learning
    showGatedOut: false,
    showOverflowShortlist: false,
    prunedOpenKeys: new Set(),
    skeletonOriginByKey: {},
    lastDiffLessonByKey: {},
    // Deep Ledger & 40-Question Eval Harness toggles
    settleBetId: '',
    traceOutcomeId: '',
    evalDetailTab: 'ko', // 'ko' | 'rl' | 'un'
    provenanceKey: '',
    // WorkBuddy-style Twin Similarity & Authorizations Modal (opened by clicking the peeking cartoon Twin)
    twinModalOpen: false,
    twinTuneOpen: false,
    sourceDrafts: {},
    // WorkBuddy-style clean main canvas toggles
    tomDrawerOpen: false,      // Light inline Theory-of-Mind read bar toggled from composer footer
    pairOffOpen: false,
    peopleGridOpen: false,     // Expanded via 4th suggestion pill on Home
    lensMenuOpen: false,
    previewAgentId: null,
    // Inline SCOUT card controls
    expandedSections: new Set(),
    openComposerKeys: new Set(),
    draftByKey: {},
    feedbackByKey: {},
    // 3-step onboarding
    obStep: 1,
    obName: 'Nora',
    obRole: 'Founder',
    obGoal: '',
    obBias: 'evidence',
    obTone: 'Brief',
    // Modal tune drafts
    tuneName: 'Nora',
    tuneRole: 'Founder',
    tuneGoal: '',
    tuneBias: 'evidence',
    tuneTone: 'Brief',
    mounted: false
  };

  function shouldActivate() {
    const params = new URLSearchParams(location.search);
    return params.get('home') !== '1';
  }

  function isDebugMode() {
    return new URLSearchParams(location.search).get('debug') === '1';
  }

  /* Silently lock an immutable prediction bet in the background whenever the user acts on a candidate/playbook */
  function silentlyLockBetForCandidate(candKey) {
    try {
      const p1 = window.TwinPlaybookEngine?.evaluateWeeklyShortlist?.(STATE.scored?.candidates || []);
      const allItems = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])];
      const cand = allItems.find(c => c.key === candKey);
      if (!cand || !cand.playbookBundle?.plays?.length) return;
      const p1State = window.TwinPlaybookEngine?.getState?.() || {};
      const playId = p1State.selectedPlayByKey?.[candKey] || cand.playbookBundle.plays[0].id;
      const play = cand.playbookBundle.plays.find(pl => pl.id === playId) || cand.playbookBundle.plays[0];
      const existing = (window.TwinLedgerHarness?.getState?.()?.bets || []).some(b => b.targetKey === candKey && b.playbookId === play.id);
      if (!existing) {
        window.TwinLedgerHarness?.lockBet?.({
          targetKey: cand.key,
          targetName: cand.person.name,
          organization: cand.person.organization,
          playbookId: play.id,
          playbookTitle: play.title,
          probPct: play.probPct,
          probRange: play.probRange,
          fpt: cand.fpt,
          steps: play.steps,
          reason: play.liftLever,
          sources: cand.person.sources || []
        });
      }
    } catch {}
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

  /* Ultra-clean Topbar (Zero left sidebar, zero engineering jargon on default user view) */
  function renderTopbar(mind) {
    const twinName = mind.twinName || 'Nora';
    const threads = (window.TwinMessagesDrawer?.readThreads?.() || []).filter(t => t.messages.length > 0);
    const debug = isDebugMode();
    const ledger = debug ? window.TwinLedgerHarness?.getState?.() : null;
    const evalOk = ledger?.lastEvalReport?.summary?.overallPassed;
    return `
      <header class="quiet-topbar">
        <div class="quiet-topbar-inner">
          <div class="quiet-brand-group">
            <button type="button" class="quiet-nora-anchor" data-open-twin-modal aria-label="Open ${esc(twinName)} similarity and authorizations">
              <i class="quiet-pulse-dot" aria-hidden="true"></i>
              <span class="quiet-brand-title">${esc(mind.onboarded ? twinName : (STATE.obName || 'Your Twin'))}</span>
              <span class="quiet-brand-sub">· LokaChat</span>
            </button>
            ${STATE.mode !== 'home' ? `<button type="button" class="quiet-home-crumb" data-go-home>← Home</button>` : ''}
          </div>
          ${mind.onboarded ? `
            <div class="quiet-topbar-right">
              ${debug ? `
                <button type="button" class="quiet-harness-anchor ${STATE.mode === 'harness' ? 'is-active' : ''}" data-open-harness>
                  <span>Diagnostics</span>
                  ${evalOk ? '<span class="quiet-eval-dot">40/40</span>' : ''}
                </button>
              ` : ''}
              <button type="button" class="quiet-msg-anchor" data-open-inbox>
                <span>Messages</span>
                <span class="quiet-msg-count" id="quietMsgCount" ${threads.length ? '' : 'hidden'}>${threads.length}</span>
              </button>
            </div>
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
        <div class="onboard-mascot-wrap">
          <img src="twin-mascot.webp?v=quiet-v9" alt="Loka Twin mascot" class="onboard-mascot-img">
        </div>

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
            <p>One personal AI that grows more similar to you with every link and training step—and dispatches super agents like Find people.</p>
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
            <p>Give ${esc(chosenName)} your starting context so its Theory of Mind knows what counts as a 95%+ match.</p>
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
            <p>Set your default judgment lens and message voice. Tap ${esc(chosenName)} anytime to add links and raise similarity.</p>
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

  /* WorkBuddy-Inspired Main Composer Dock:
     - Top row: Capability pills (Find people · Cashflow Exchange · LokaWorld) + Peeking Cartoon Twin Mascot perched on top-right edge!
     - Double-layer rounded white composer card + subtle frosted bottom strip (Twin similarity % & Theory-of-Mind toggle) */
  function renderWorkBuddyComposer(mind, { currentQuery = '' } = {}) {
    const twinName = mind.twinName || 'Nora';
    const sim = mind.similarityPct || 64;
    const att = mind.attention || { weeks: 6, traces: 14, silences: 1 };
    const biasLbl = window.TwinMindEngine.biasLabelOf(mind.bias);
    const preview = STATE.previewAgentId ? FUTURE_AGENTS[STATE.previewAgentId] : null;
    const pair = mind.cognitivePair;

    return `
      <div class="wb-stage-box">
        <!-- Row above composer: Capability pills on left + Peeking Cartoon Twin on right edge -->
        <div class="wb-top-rail">
          <div class="wb-skill-pills" role="tablist" aria-label="Super agents mounted on your Twin">
            <button type="button" class="agent-pill is-live" data-select-agent="people">
              <i class="agent-live-dot" aria-hidden="true"></i>
              <span>Find people</span>
            </button>
            <button type="button" class="agent-pill ${STATE.previewAgentId === 'cashflow' ? 'is-previewing' : ''}" data-select-agent="cashflow">
              <span>Cashflow Exchange</span>
              <small>Next</small>
            </button>
            <button type="button" class="agent-pill ${STATE.previewAgentId === 'lokaworld' ? 'is-previewing' : ''}" data-select-agent="lokaworld">
              <span>LokaWorld</span>
              <small>Next</small>
            </button>
          </div>

          <!-- Peeking Cartoon Twin Mascot (Click to open Similarity + Authorizations & Links Panel!) -->
          <button type="button" class="wb-twin-peeker" data-open-twin-modal aria-label="Open ${esc(twinName)} (${sim}% similar to you)" title="Click to inspect ${esc(twinName)}’s ${sim}% similarity & authorizations">
            <span class="wb-sim-bubble">${sim}%</span>
            <img src="twin-mascot.webp?v=quiet-v9" alt="${esc(twinName)} 1:1 Twin" class="wb-mascot-img">
          </button>
        </div>

        <!-- WorkBuddy Double-Layer Rounded Main Composer -->
        <div class="wb-composer-shell">
          <form class="wb-composer-main" data-search-form>
            <textarea rows="3" data-search-input placeholder="What are you trying to solve today? Ask ${esc(twinName)} to find &amp; verify people…" aria-label="Ask ${esc(twinName)}">${esc(currentQuery)}</textarea>
            <div class="wb-composer-toolbar">
              <button type="button" class="wb-plus-btn" data-open-twin-modal title="Add personal links &amp; authorizations to raise Twin similarity" aria-label="Add links and authorizations">+</button>
              <div class="wb-toolbar-right">
                <div class="wb-lens-wrap">
                  <button type="button" class="wb-lens-btn" data-toggle-lens aria-expanded="${STATE.lensMenuOpen}">
                    <span>◆ ${esc(biasLbl)} ▾</span>
                  </button>
                  ${STATE.lensMenuOpen ? `
                    <div class="wb-lens-menu" role="menu">
                      ${[['evidence', 'Proof first'], ['demand', 'Fast signal'], ['owner', 'Direct owners']].map(([id, lbl]) => `
                        <button type="button" role="menuitem" class="${mind.bias === id ? 'is-active' : ''}" data-quick-bias="${id}">${lbl}</button>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
                <button type="submit" class="wb-send-circle" aria-label="Find people">↑</button>
              </div>
            </div>
          </form>

          <!-- Subtle Integrated Bottom Strip (WorkBuddy's grouped access strip -> Twin Similarity + Persistent Attention) -->
          <div class="wb-composer-subbar">
            <button type="button" class="wb-sub-item is-sim" data-open-twin-modal>
              <i class="live-tiny-dot" aria-hidden="true"></i>
              <span><strong>${esc(twinName)}</strong> · ${sim}% similar to you ▾</span>
            </button>
            <button type="button" class="wb-sub-item is-att" data-toggle-tom aria-expanded="${STATE.tomDrawerOpen}">
              <span>Watching · ${att.weeks}w · ${att.traces} traces · ${att.silences} silence ▾</span>
            </button>
          </div>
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

        <!-- Expandable Persistent Attention × Theory of Mind Super Input Panel -->
        ${STATE.tomDrawerOpen && pair ? `
          <article class="tom-pair-card wb-inline-tom" aria-label="Super Input: Persistent Attention and Theory of Mind">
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
                <button type="button" class="q-text-btn ${pair.status === 'confirmed' ? 'is-done' : ''}" data-pair-sharp>Sharp (+4%)</button>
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

  /* Step 1: Quiet Human-Language Intent Card + Seamless Single-Card Flow (Premortem + Counterfactuals run silently under the hood!) */
  function renderProactiveIntentDeck(mind) {
    const ie = window.TwinIntentEngine;
    if (!ie) return '';
    const debug = isDebugMode();
    const twinName = mind.twinName || 'Nora';
    const data = ie.getState();
    const intent = data.intent;
    const iv = ie.getCurrentIntervention(data);
    const pendingPm = (data.premortem || []).find(p => p.decision === 'pending') || null;
    const totalIv = data.interventions.length;
    const shownNum = Math.min(totalIv, data.shownOrder.length);
    const acceptedCount = data.metrics.interventionsAccepted || 0;
    const judgeAudit = data.judgeAudit || null;

    return `
      <section class="p0-deck" aria-label="Your goal and next suggestion">
        <!-- Left: Plain-language goal summary (Twin guesses first; user only reacts or tweaks) -->
        <article class="p0-card p0-intent-card">
          <div class="p0-card-head">
            <div class="p0-head-left">
              <span class="p0-kicker">What ${esc(twinName)} thinks you’re looking for</span>
            </div>
            <button type="button" class="q-text-btn" data-toggle-intent-edit>${STATE.intentEditOpen ? 'Close' : 'Edit'}</button>
          </div>

          ${STATE.intentEditOpen ? `
            <form class="p0-edit-form" data-intent-edit-form>
              <label>
                <span>Looking for</span>
                <input type="text" data-ie-want value="${esc(intent.want)}">
              </label>
              <div class="p0-edit-row">
                <label>
                  <span>Context</span>
                  <input type="text" data-ie-for value="${esc(intent.forWho)}">
                </label>
                <label>
                  <span>Timeline</span>
                  <input type="text" data-ie-time value="${esc(intent.timeframe)}">
                </label>
                <label>
                  <span>Minimum size ($M)</span>
                  <input type="number" step="0.5" min="0.5" data-ie-floor value="${esc(intent.minDealFloorM || 5)}">
                </label>
              </div>
              <label>
                <span>What good looks like</span>
                <input type="text" data-ie-done value="${esc(intent.successLook)}">
              </label>
              <label>
                <span>Not looking for (separate with ;)</span>
                <input type="text" data-ie-avoid value="${esc((intent.avoid || []).join('; '))}">
              </label>
              <div class="p0-edit-foot">
                <button type="button" class="q-text-btn" data-toggle-intent-edit>Cancel</button>
                <button type="submit" class="q-btn-navy sm">Save</button>
              </div>
            </form>
          ` : `
            <dl class="p0-fields">
              <div class="p0-field-row">
                <dt>Looking for</dt>
                <dd><strong>${esc(intent.want)}</strong></dd>
              </div>
              <div class="p0-field-split">
                <div><dt>Context</dt><dd>${esc(intent.forWho)}</dd></div>
                <div><dt>Timeline</dt><dd>${esc(intent.timeframe)}</dd></div>
                <div><dt>Minimum size</dt><dd>$${esc(intent.minDealFloorM || 5)}M</dd></div>
              </div>
              <div class="p0-field-row">
                <dt>What good looks like</dt>
                <dd>${esc(intent.successLook)}</dd>
              </div>
              <div class="p0-field-row">
                <dt>Not looking for</dt>
                <dd class="p0-chips-wrap">
                  ${(intent.avoid || []).map(a => `<span class="p0-avoid-chip">${esc(a)}</span>`).join('')}
                </dd>
              </div>
              ${intent.moves?.length ? `
                <div class="p0-field-row is-moves">
                  <dt>Your plan</dt>
                  <dd>
                    <div class="p0-moves-list">
                      ${intent.moves.map(m => `
                        <div class="p0-move-pill ${m.acted ? 'is-acted' : ''}">
                          <span>${esc(m.text)}</span>
                          <div class="p0-move-btns">
                            <button type="button" class="p0-acted-btn ${m.acted ? 'is-done' : ''}" data-toggle-acted="${esc(m.id)}">${m.acted ? 'Done ✓' : 'Done'}</button>
                            <button type="button" data-remove-move="${esc(m.id)}" aria-label="Remove">×</button>
                          </div>
                        </div>
                      `).join('')}
                    </div>
                  </dd>
                </div>
              ` : ''}
            </dl>
          `}

          <div class="p0-card-foot">
            <span class="p0-foot-meta">${acceptedCount ? `${acceptedCount} step${acceptedCount === 1 ? '' : 's'} added · ` : ''}Up to 3 intros/week</span>
            <button type="button" class="q-btn-navy sm" data-open-trypick>See 5 sample people →</button>
          </div>
        </article>

        <!-- Right: One calm card at a time (silently sequences Premortem trade-offs -> Counterfactual suggestions -> Far-direction probes) -->
        <article class="p0-card p0-iv-card ${!pendingPm && iv?.isFarDirection ? 'is-far' : ''}">
          ${pendingPm ? `
            <div class="p0-card-head">
              <div class="p0-head-left">
                <span class="p0-iv-cat">Before we search</span>
              </div>
              <span class="p0-iv-count">Quick check</span>
            </div>

            <div class="p0-iv-lines">
              <div class="p0-iv-line">
                <span>If this works</span>
                <p><strong>${esc(pendingPm.title)}</strong></p>
              </div>
              <div class="p0-iv-line">
                <span>What comes with it</span>
                <p>${esc(pendingPm.consequence)}</p>
              </div>
            </div>

            <p class="p0-iv-basis">Telling ${esc(twinName)} now saves us from finding people you’d turn down later.</p>

            <div class="p0-iv-actions">
              <div class="p0-iv-main-btns">
                <button type="button" class="q-btn-navy sm" data-pm-action="accept_cost" data-pm-id="${esc(pendingPm.id)}">I’m fine with this</button>
                <button type="button" class="q-btn-soft sm" data-pm-action="add_avoid" data-pm-id="${esc(pendingPm.id)}">Avoid this</button>
              </div>
            </div>
          ` : iv ? `
            <div class="p0-card-head">
              <div class="p0-head-left">
                <span class="p0-iv-cat">${esc(iv.categoryLabel)}</span>
                ${iv.isFarDirection ? '<span class="p0-far-badge">Different angle</span>' : ''}
                ${iv.revived ? '<span class="deep-revived-badge">Worth revisiting</span>' : ''}
                ${debug && iv.measuredDeltaPp ? `<span class="deep-delta-badge">Δ +${iv.measuredDeltaPp}pp</span>` : ''}
              </div>
              <span class="p0-iv-count">${shownNum} / ${totalIv}</span>
            </div>

            ${debug ? `<div class="deep-iv-source-line">${esc(iv.sourceLabel || '')} · ${esc(iv.judgeNote || '')}</div>` : ''}

            <div class="p0-iv-lines">
              <div class="p0-iv-line">
                <span>Try this</span>
                <p><strong>${esc(iv.where)}</strong></p>
              </div>
              <div class="p0-iv-line">
                <span>Why it helps</span>
                <p>${esc(iv.impact)}</p>
              </div>
              <div class="p0-iv-line">
                <span>Trade-off</span>
                <p>${esc(iv.cost)}</p>
              </div>
              <div class="p0-iv-line is-falsifier">
                <span>How we’ll know if it’s wrong</span>
                <p>${esc(iv.falsifier)}</p>
              </div>
            </div>

            ${STATE.ivEditOpen ? `
              <form class="p0-iv-edit-form" data-iv-edit-form="${esc(iv.id)}">
                <input type="text" data-iv-edit-input value="${esc(STATE.ivEditDraft || iv.moveSummary)}" placeholder="Put it in your own words…">
                <button type="submit" class="q-btn-navy sm">Save &amp; Add</button>
              </form>
            ` : ''}

            <div class="p0-iv-actions">
              <div class="p0-iv-main-btns">
                <button type="button" class="q-btn-navy sm" data-iv-action="want" data-iv-id="${esc(iv.id)}">Yes</button>
                <button type="button" class="q-btn-soft sm" data-iv-action="reject" data-iv-id="${esc(iv.id)}">Skip</button>
                <button type="button" class="q-text-btn" data-iv-action="switch_angle" data-iv-id="${esc(iv.id)}">Different angle →</button>
              </div>
              <button type="button" class="q-text-btn p0-edit-want-btn" data-toggle-iv-edit="${esc(iv.id)}">${STATE.ivEditOpen ? 'Cancel' : 'Edit'}</button>
            </div>

            ${debug && judgeAudit ? `
              <div class="deep-judge-foot">
                <button type="button" class="q-text-btn" data-toggle-judge-audit>
                  Independent Judge: ${judgeAudit.passedCount}/${judgeAudit.totalGenerated} passed · Placebo caught ${judgeAudit.placeboCaught ? '✓' : '✕'} ${STATE.judgeAuditOpen ? '▴' : '▾'}
                </button>
                ${STATE.judgeAuditOpen ? `
                  <div class="deep-judge-drawer">
                    ${(judgeAudit.rejectedByJudge || []).map(r => `
                      <div class="deep-judge-row">
                        <b>${r.isPlacebo ? '[Placebo Decoy] ' : ''}${esc(r.moveSummary)}</b>
                        <small>${esc((r.reasons || []).join(' · '))}</small>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            ` : ''}
          ` : `
            <div class="p0-iv-done">
              <span class="p0-kicker">Ready to pick people</span>
              <p>${esc(twinName)} has what it needs. Next, react to 5 quick examples so we lock in the right shortlist.</p>
              <div class="p0-iv-done-btns">
                <button type="button" class="q-btn-navy sm" data-open-trypick>See 5 sample people →</button>
                <button type="button" class="q-text-btn" data-reset-intent>↺ Start over</button>
              </div>
            </div>
          `}
        </article>
      </section>
    `;
  }

  /* SCREEN 2A (Home State — WorkBuddy Clean Centered Main Canvas + P0 Proactive Intent & Intervention Deck) */
  function renderHome(mind) {
    const twinName = mind.twinName || 'Nora';
    const nine = window.TwinPeopleCorpus.getDay1Directory();
    const threads = window.TwinMessagesDrawer?.readThreads?.() || [];

    const suggestions = [
      {
        label: 'Compare Pipe founder & KSD Capital buyer underwriting',
        query: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.'
      },
      {
        label: 'Check real cohort terms behind your 2 paused profiles',
        query: 'Find investors who fund customer acquisition with repayment tied to subscription revenue.'
      },
      {
        label: 'Find AI infra engineers who shipped inference at scale',
        query: 'Hiring a founding AI infrastructure engineer who shipped inference systems at scale'
      }
    ];

    return `
      <section class="wb-home-col">
        <div class="wb-title-block">
          <h1>${esc(twinName)}, <span>I’ve got this</span></h1>
        </div>

        ${renderWorkBuddyComposer(mind)}

        ${renderProactiveIntentDeck(mind)}

        <!-- WorkBuddy-Style Clean Left-Aligned Suggestion Pills with ↗ -->
        <div class="wb-suggestions" aria-label="Suggested actions from your Twin">
          ${suggestions.map((s, idx) => `
            <button type="button" class="wb-suggest-pill" data-suggest-query="${idx}">
              <span>${esc(s.label)}</span>
              <span class="wb-suggest-arrow" aria-hidden="true">↗</span>
            </button>
          `).join('')}
          <button type="button" class="wb-suggest-pill is-subtle" data-toggle-people-grid>
            <span>${STATE.peopleGridOpen ? 'Hide curated 9 people' : `Browse 9 people curated by ${esc(twinName)}`}</span>
            <span class="wb-suggest-arrow" aria-hidden="true">${STATE.peopleGridOpen ? '↑' : '↗'}</span>
          </button>
        </div>

        ${STATE.peopleGridOpen ? `
          <section class="scout-people-section wb-people-drawer" aria-label="People to meet">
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
        ` : ''}
      </section>
    `;
  }

  /* SCREEN 2-CALIBRATE: Step 2 Try-Pick 5 Calibration (4 aligned + 1 explicit Explorer Pick + Live Re-rank) */
  function renderTryPick(mind) {
    const ie = window.TwinIntentEngine;
    if (!ie) return '';
    const twinName = mind.twinName || 'Nora';
    const data = ie.getState();
    const tp = ie.getTryPickFive(data);
    const reasonPresets = [
      'Only backed mature funds',
      'No buyer-side underwriting proof',
      'No credible intro path'
    ];

    return `
      <section class="scout-canvas-col narrow p0-trypick-col" aria-label="Step 2: Try-pick 5 calibration">
        <div class="p0-tp-header">
          <div>
            <span class="p0-kicker">Step 2 · Try-pick 5 calibration · Round ${tp.round}</span>
            <h1>Do these 5 people match your Intent?</h1>
            <p>Mark who fits and who doesn’t — any “Not a fit” writes a hard rule to your Intent Card and re-ranks immediately. Slot #5 is an intentional explorer pick.</p>
          </div>
          <div class="p0-tp-meter ${tp.passedLine ? 'is-pass' : ''}">
            <strong>${tp.agreedCount} / 5 agreed</strong>
            <small>${tp.passedLine ? '✓ Calibration target met (≥ 4/5)' : 'Target: agree on ≥ 4/5'}</small>
          </div>
        </div>

        <div class="p0-tp-intent-strip">
          <span><strong>Active Intent:</strong> ${esc(data.intent.want)}</span>
          ${data.intent.avoid?.length ? `<small>Avoid: ${esc(data.intent.avoid.slice(0, 2).join(' · '))}</small>` : ''}
        </div>

        <div class="p0-tp-list">
          ${tp.items.map((item, idx) => {
            const p = item.person;
            const isYes = item.verdict?.status === 'yes';
            const rejectOpen = STATE.tryPickRejectKey === item.key;
            return `
              <article class="p0-tp-card ${isYes ? 'is-agreed' : ''} ${item.isExplorer ? 'is-explorer' : ''}">
                <div class="p0-tp-top">
                  <div class="p0-tp-id">
                    <span class="q-avatar" aria-hidden="true">
                      <span>${esc(initialsOf(p.name))}</span>
                      ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                    </span>
                    <div>
                      <div class="p0-tp-name-row">
                        <strong>${esc(p.name)}</strong>
                        ${item.isExplorer ? '<span class="p0-explorer-badge">Explorer pick · Twin unsure</span>' : `<span class="p0-slot-num">#${idx + 1}</span>`}
                      </div>
                      <span class="p0-tp-role">${esc(p.role)}${p.organization ? ' · ' + esc(p.organization) : ''}</span>
                    </div>
                  </div>
                  <div class="p0-tp-btns">
                    <button type="button" class="scout-yn-btn ${isYes ? 'is-picked' : ''}" data-tp-yes="${esc(item.key)}">${isYes ? '✓ Right person' : 'Right person'}</button>
                    <button type="button" class="scout-yn-btn" data-tp-open-no="${esc(item.key)}">Not a fit</button>
                  </div>
                </div>
                <p class="p0-tp-why">${esc(item.whyOneLine)}</p>

                ${rejectOpen ? `
                  <div class="p0-tp-reject-box">
                    <small>Why not a fit? (Saved to Intent Card → Avoid, replaces this slot immediately)</small>
                    <div class="p0-tp-reason-chips">
                      ${reasonPresets.map(r => `
                        <button type="button" class="q-chip-soft sm" data-tp-confirm-no="${esc(item.key)}" data-tp-reason="${esc(r)}">${esc(r)}</button>
                      `).join('')}
                    </div>
                    <form class="whisper-revise-form" data-tp-custom-no="${esc(item.key)}">
                      <input type="text" data-tp-custom-input value="${esc(STATE.tryPickReasonDraft)}" placeholder="Or write your own hard exclusion rule…">
                      <button type="submit" class="q-text-btn strong">Exclude &amp; re-rank</button>
                    </form>
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </div>

        <div class="p0-tp-foot">
          <div class="p0-tp-foot-left">
            <button type="button" class="q-text-btn" data-go-home>← Back to Intent Card</button>
            ${tp.decidedCount > 0 ? `<button type="button" class="q-text-btn" data-reset-trypick>↺ Reset picks</button>` : ''}
          </div>
          <button type="button" class="q-btn-navy" data-run-from-trypick>
            ${tp.passedLine ? `Calibrated (${tp.agreedCount}/5) · Run 10-check search →` : `Run 10-check search with ${esc(twinName)} →`}
          </button>
        </div>
      </section>
    `;
  }

  /* WorkBuddy Fig 2 Inspired: 1:1 Twin Similarity, Authorizations & Training Modal (LokaChat Palette Preserved!) */
  function renderTwinGrowthModal(mind) {
    if (!STATE.twinModalOpen) return '';
    const twinName = mind.twinName || 'Nora';
    const sim = mind.similarityPct || 64;
    const sources = window.TwinMindEngine.SOURCE_CATALOG;
    const tasks = window.TwinMindEngine.TRAINING_CATALOG;
    const connectedCount = sources.filter(s => mind.connectedSources?.[s.id]?.connected).length;
    const doneTasksCount = tasks.filter(t => mind.completedTasks?.[t.id]).length;

    return `
      <div class="wb-modal-backdrop" data-close-twin-modal>
        <section class="wb-growth-modal" role="dialog" aria-modal="true" aria-label="${esc(twinName)} 1:1 Similarity & Authorizations" data-modal-stop>
          <div class="wb-modal-head">
            <div class="wb-modal-brand">
              <i class="quiet-pulse-dot" aria-hidden="true"></i>
              <strong>${esc(twinName)} · 1:1 Twin Growth</strong>
            </div>
            <button type="button" class="quiet-close" data-close-twin-modal aria-label="Close">×</button>
          </div>

          <div class="wb-modal-scroll">
            <!-- Hero Similarity Card (WorkBuddy Fig 2 Layout in LokaChat Cool Fog-Blue & Navy Palette) -->
            <div class="wb-sim-hero">
              <div class="wb-sim-mascot-col">
                <div class="wb-sim-glow">
                  <img src="twin-mascot.webp?v=quiet-v9" alt="${esc(twinName)}" class="wb-hero-mascot-img">
                </div>
              </div>

              <div class="wb-sim-info-col">
                <div class="wb-sim-name-row">
                  <h2>${esc(twinName)}</h2>
                  <span class="wb-sim-role-tag">${esc(mind.role)} · ${esc(window.TwinMindEngine.biasLabelOf(mind.bias))}</span>
                </div>

                <div class="wb-sim-score-row">
                  <strong class="wb-sim-big-pct">${sim}%</strong>
                  <span class="wb-sim-big-label">1:1 similarity with you</span>
                  ${mind.lastSimilarityGain ? `<em class="wb-sim-gain-pill">${esc(mind.lastSimilarityGain)}</em>` : ''}
                </div>

                <div class="wb-sim-bar-track" aria-label="Similarity progress ${sim}%">
                  <div class="wb-sim-bar-fill" style="width:${sim}%"></div>
                </div>

                <p class="wb-sim-sub">
                  Every authorized link, data collection, and training calibration raises ${esc(twinName)}’s 1:1 similarity and sharpens every super agent.
                </p>

                <div class="wb-sim-stats-row">
                  <span><strong>${connectedCount}/${sources.length}</strong> sources linked</span>
                  <span>·</span>
                  <span><strong>${doneTasksCount}/${tasks.length}</strong> training steps</span>
                  <span>·</span>
                  <span><strong>${mind.attention?.traces || 14}</strong> traces watched</span>
                </div>

                <div class="wb-sim-actions">
                  <button type="button" class="q-btn-soft sm" data-toggle-modal-tune>${STATE.twinTuneOpen ? 'Hide profile edit' : 'Edit name & voice'}</button>
                  <button type="button" class="q-text-btn" data-reset-onboard>↺ Replay 3-step setup</button>
                </div>
              </div>
            </div>

            ${STATE.twinTuneOpen ? `
              <form class="wb-modal-tune" data-modal-tune-form>
                <div class="pulse-editor-grid">
                  <div class="pulse-ed-group">
                    <small>Twin’s name &amp; your role</small>
                    <div class="pulse-name-role-row">
                      <input type="text" class="pulse-name-input" data-tune-name value="${esc(STATE.tuneName)}" maxlength="24">
                      <div class="onboard-pills">
                        ${['Founder', 'Investor', 'Operator', 'Researcher'].map(r => `
                          <button type="button" class="q-chip-soft sm ${STATE.tuneRole === r ? 'is-active' : ''}" data-tune-role="${r}">${r}</button>
                        `).join('')}
                      </div>
                    </div>
                  </div>
                  <div class="pulse-ed-group">
                    <small>Judgment &amp; tone</small>
                    <div class="onboard-pills">
                      ${[['evidence', 'Proof first'], ['demand', 'Fast signal'], ['owner', 'Direct owners']].map(([id, lbl]) => `
                        <button type="button" class="q-chip-soft sm ${STATE.tuneBias === id ? 'is-active' : ''}" data-tune-bias="${id}">${lbl}</button>
                      `).join('')}
                      ${['Brief', 'Warm', 'Direct'].map(t => `
                        <button type="button" class="q-chip-soft sm ${STATE.tuneTone === t ? 'is-active' : ''}" data-tune-tone="${t}">${t}</button>
                      `).join('')}
                    </div>
                  </div>
                </div>
                <div class="pulse-goal-edit">
                  <input type="text" data-tune-goal value="${esc(STATE.tuneGoal)}" placeholder="Current focus">
                  <button type="submit" class="q-btn-navy sm">Save</button>
                </div>
              </form>
            ` : ''}

            <!-- Authorizations & Connected Links (Raises Similarity Immediately!) -->
            <section class="wb-modal-sec">
              <div class="wb-sec-head">
                <h3>Authorizations &amp; Connected Links</h3>
                <small>Demo local collection · each source boosts 1:1 similarity</small>
              </div>
              <div class="wb-sources-grid">
                ${sources.map(src => {
                  const rec = mind.connectedSources?.[src.id];
                  const isConn = Boolean(rec?.connected);
                  const draftVal = STATE.sourceDrafts[src.id] ?? rec?.value ?? '';
                  return `
                    <div class="wb-source-card ${isConn ? 'is-connected' : ''}">
                      <div class="wb-source-top">
                        <strong>${esc(src.title)}</strong>
                        <span class="wb-boost-badge ${isConn ? 'is-done' : ''}">${isConn ? `✓ +${src.boost}%` : `+${src.boost}%`}</span>
                      </div>
                      <p>${esc(src.desc)}</p>
                      <div class="wb-source-row">
                        <input type="text" data-source-input="${esc(src.id)}" value="${esc(draftVal)}" placeholder="${esc(src.placeholder)}" aria-label="${esc(src.title)} link">
                        ${isConn ? `
                          <button type="button" class="q-text-btn" data-disconnect-source="${esc(src.id)}">Disconnect</button>
                        ` : `
                          <button type="button" class="q-btn-navy sm" data-connect-source="${esc(src.id)}">Authorize</button>
                        `}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>

            <!-- Continuous Training Tasks -->
            <section class="wb-modal-sec">
              <div class="wb-sec-head">
                <h3>Training Tasks</h3>
                <small>Each calibration trains ${esc(twinName)}’s Theory of Mind</small>
              </div>
              <div class="wb-tasks-list">
                ${tasks.map(t => {
                  const done = Boolean(mind.completedTasks?.[t.id]);
                  return `
                    <div class="wb-task-row ${done ? 'is-done' : ''}">
                      <div class="wb-task-left">
                        <span class="ten-check-mark ${done ? 'is-pass-dot' : ''}">${done ? '✓' : '○'}</span>
                        <div>
                          <strong>${esc(t.title)}</strong>
                          <small>${esc(t.desc)}</small>
                        </div>
                      </div>
                      <div class="wb-task-right">
                        <span class="wb-boost-badge ${done ? 'is-done' : ''}">+${t.boost}%</span>
                        ${done ? '<span class="wb-task-done-lbl">Completed</span>' : `<button type="button" class="q-btn-soft sm" data-complete-task="${esc(t.id)}">Train →</button>`}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="wb-modal-diag-foot">
                <button type="button" class="q-text-btn" data-open-harness>Internal diagnostics &amp; 40-question eval →</button>
              </div>
            </section>
          </div>
        </section>
      </div>
    `;
  }

  function renderClarify(mind) {
    const c = STATE.clarification;
    if (!c) return '';
    return `
      <section class="scout-canvas-col narrow">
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

        ${item.fpt ? (() => {
          const bestPath = item.fpt.exchange?.bestPath || null;
          return `
          <div class="p1-fpt-strip" aria-label="Fit, Path, and Timing">
            <div class="p1-fpt-item">
              <div class="p1-fpt-top"><span>Fit</span><strong>${item.fpt.fit.score}<small>/3</small></strong></div>
              <p>${esc(item.fpt.fit.why)}</p>
            </div>
            <span class="p1-fpt-mul" aria-hidden="true">·</span>
            <div class="p1-fpt-item">
              <div class="p1-fpt-top"><span>Path</span><strong>${item.fpt.path.score}<small>/3</small></strong></div>
              <p>${esc(item.fpt.path.why)}</p>
            </div>
            <span class="p1-fpt-mul" aria-hidden="true">·</span>
            <div class="p1-fpt-item">
              <div class="p1-fpt-top"><span>Timing</span><strong>${item.fpt.timing.score}<small>/3</small></strong></div>
              <p>${esc(item.fpt.timing.why)}</p>
            </div>
          </div>
          ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
            <div class="quiet-promise-nudge" role="status">
              <span><strong>Heads up:</strong> You promised ${esc(bestPath.introducerName || 'your introducer')} the ${esc(bestPath.overduePromise)} — send that first before asking for an intro.</span>
              <button type="button" class="q-btn-soft sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent</button>
            </div>
          ` : ''}
          `;
        })() : ''}

        ${item.playbookBundle ? (() => {
          const debug = isDebugMode();
          const pb = item.playbookBundle;
          const p1Open = STATE.expandedSections.has(`${item.key}:playbooks`) || (!isLowGroup && rank === 1 && !STATE.expandedSections.has(`${item.key}:playbooks_closed`));
          const p1State = window.TwinPlaybookEngine?.getState?.() || { playSortMode: 'ev', selectedPlayByKey: {}, selectedVariantByKey: {} };
          const sortMode = p1State.playSortMode || 'ev';
          const sortedPlays = [...(pb.plays || [])].sort((a, b) => sortMode === 'prob' ? (b.probPct - a.probPct) : (b.expectedNum - a.expectedNum));
          const activePlayId = p1State.selectedPlayByKey?.[item.key] || sortedPlays[0]?.id;
          const activePlay = sortedPlays.find(pl => pl.id === activePlayId) || sortedPlays[0] || null;
          const trustMeta = activePlay ? window.TwinPlaybookEngine?.TRUST_LEVELS?.[activePlay.trustLevel] : null;
          const activeVarId = p1State.selectedVariantByKey?.[item.key] || activePlay?.variants?.[0]?.id;
          return `
            <div class="p1-playbooks-wrap">
              <button type="button" class="scout-acc-trigger p1-pb-trigger" data-toggle-pb="${esc(item.key)}" aria-expanded="${p1Open}">
                <span><strong>How to approach ${esc(first)}</strong> · ${pb.unsure ? 'Not enough evidence yet' : `${sortedPlays.length} ways in &amp; first message`}</span>
                <span class="acc-plus">${p1Open ? '−' : '+'}</span>
              </button>
              ${p1Open ? (pb.unsure ? `
                <div class="p1-unsure-box">
                  <strong>Not enough evidence to estimate odds yet</strong>
                  <p>${esc(pb.unsureReason)}</p>
                </div>
              ` : `
                <div class="p1-pb-body">
                  <div class="p1-pb-sortbar">
                    <span class="p1-pb-hint">${pb.tooCloseToCall ? 'Odds are close — pick based on the trade-off you prefer.' : 'Pick the approach that fits your risk tolerance.'}</span>
                    <div class="p1-sort-pills">
                      <button type="button" class="q-chip-soft sm ${sortMode === 'ev' ? 'is-active' : ''}" data-p1-sort="ev">Best upside</button>
                      <button type="button" class="q-chip-soft sm ${sortMode === 'prob' ? 'is-active' : ''}" data-p1-sort="prob">Highest odds</button>
                    </div>
                  </div>

                  <div class="p1-plays-grid">
                    ${sortedPlays.map((pl, pIdx) => {
                      const isSel = activePlay && pl.id === activePlay.id;
                      const tagText = sortMode === 'ev' ? pl.tagEv : pl.tagProb;
                      return `
                        <button type="button" class="p1-play-card ${isSel ? 'is-selected' : ''} ${pIdx === 0 ? 'is-top' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                          <span class="p1-play-tag ${pl.belowFloor ? 'is-warn' : ''}">${esc(tagText)}</span>
                          <strong class="p1-play-title">${esc(pl.title)}</strong>
                          <div class="p1-play-prob-row">
                            <em>~${pl.probPct}%</em>
                            <span>(${esc(pl.probRange)})</span>
                          </div>
                          <div class="p1-play-bar"><i style="width:${Math.min(100, pl.probPct)}%"></i></div>
                          <div class="p1-play-meta">
                            <div><span>If it lands</span><b>${esc(pl.upsideLabel)}</b></div>
                            <div><span>If it doesn’t</span>${esc(pl.downside)}</div>
                            <div><span>Best next move</span>${esc(pl.bottleneck?.bottleneckAction || pl.liftLever)}</div>
                          </div>
                        </button>
                      `;
                    }).join('')}
                  </div>

                  ${activePlay ? (() => {
                    const sim = activePlay.contentSim || null;
                    const prunedOpen = STATE.prunedOpenKeys.has(`${item.key}:${activePlay.id}`);
                    const lockedBet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key && b.playbookId === activePlay.id);
                    return `
                      ${debug ? `
                        <div class="deep-chain-box">
                          <div class="deep-chain-head">
                            <span><strong>[Debug] 4-Step Conversion Chain</strong></span>
                            ${lockedBet
                              ? `<button type="button" class="q-text-btn strong" data-open-harness>Bet locked (${lockedBet.probPct}%) →</button>`
                              : `<button type="button" class="q-btn-navy sm" data-lock-bet="${esc(item.key)}:${esc(activePlay.id)}">Lock Bet (${activePlay.probPct}%)</button>`}
                          </div>
                          <div class="deep-chain-steps">
                            ${(activePlay.steps || []).map((st, sIdx) => `
                              <div class="deep-chain-step ${activePlay.bottleneck?.bottleneckStepId === st.id ? 'is-bottleneck' : ''}">
                                <div class="deep-step-top"><span>${sIdx + 1}. ${esc(st.label)}</span><strong>${st.prob}%</strong></div>
                                <small>${esc((st.adjustments || []).join(' · '))}</small>
                              </div>
                            `).join('')}
                          </div>
                        </div>
                      ` : ''}

                      <div class="p1-four-checks">
                        <div class="p1-fc-head">
                          <strong>Before you write</strong>
                          <span class="p1-manual-badge">You send it yourself · ${esc(twinName)} never auto-sends</span>
                        </div>
                        <div class="p1-fc-grid">
                          <div><span>Who speaks first</span><strong>${esc(activePlay.whoSpeaks)}</strong></div>
                          <div><span>Your strongest card</span><p>${esc(activePlay.unfairAdvantage)}</p></div>
                          <div><span>Their likely hesitation</span><p>${esc(activePlay.likelyBlocker)}</p></div>
                          <div><span>Right ask right now</span><small>${esc(trustMeta?.allowedAsk || '')}</small></div>
                        </div>

                        <div class="p1-sim-box">
                          <div class="p1-sim-head">
                            <span><strong>Suggested openers</strong> · Tailored to ${esc(first)} — edit in your own voice</span>
                            ${debug && sim?.pruned?.length ? `<button type="button" class="q-text-btn" data-toggle-pruned="${esc(item.key)}:${esc(activePlay.id)}">${prunedOpen ? 'Hide pruned' : `[Debug] ${sim.pruned.length} pruned`}</button>` : ''}
                          </div>
                          ${debug && prunedOpen && sim?.pruned?.length ? `
                            <div class="deep-pruned-drawer">
                              ${sim.pruned.map(pr => `
                                <div class="deep-pruned-row">
                                  <div><span class="deep-stage-pill is-${esc(pr.stage)}">${pr.stage === 'code_filter' ? 'Code Filter' : 'Trust Veto'}</span> <b>${esc(pr.label)}</b></div>
                                  <small>${esc((pr.reasons || []).join(' · '))}</small>
                                </div>
                              `).join('')}
                            </div>
                          ` : ''}
                          <div class="p1-sim-variants">
                            ${(activePlay.variants || []).map((v, vIdx) => `
                              <div class="p1-var-card ${activeVarId === v.id ? 'is-picked' : ''}">
                                <div class="p1-var-top">
                                  <strong>Option ${vIdx + 1} · ${esc(v.label.replace(/^Skeleton [AB] · /, ''))}</strong>
                                  ${debug ? `<small>${esc(v.simVerdict)}</small>` : ''}
                                </div>
                                <p>${esc(v.text)}</p>
                                <button type="button" class="q-text-btn strong" data-use-variant="${esc(item.key)}" data-var-id="${esc(v.id)}" data-var-text="${esc(v.text)}">Use in my draft ↓</button>
                              </div>
                            `).join('')}
                          </div>
                        </div>
                      </div>
                    `;
                  })() : ''}
                </div>
              `) : ''}
            </div>
          `;
        })() : ''}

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

        <div class="scout-card-summary">
          <p>${esc(person.bio || person.companyDescription || '')}</p>
          ${isLowGroup && STATE.iterationRound < 3 && failedChecks?.length ? `
            <p class="scout-gap-callout">Open on pass ${STATE.iterationRound}: ${esc(failedChecks.slice(0, 3).map(f => `${f.id} ${f.dimLabel}`).join(' · '))}</p>
          ` : ''}
          ${primarySource ? `
            <a class="scout-source-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">${esc(primarySource.label || 'Public record')} ↗</a>
          ` : ''}
        </div>

        ${person.askFirst ? `
          <div class="scout-ask-first">
            <strong>Ask first</strong>
            <span>${esc(person.askFirst)}</span>
          </div>
        ` : ''}

        <div class="scout-accordions">
          ${isDebugMode() ? (() => {
            const ge = window.TwinGraphEngine;
            const ex = item.fpt?.exchange || ge?.evaluateTwoWayExchange?.(person, window.TwinIntentEngine?.getState?.()?.intent);
            const iso = ge?.buildIsolatedContext?.(person.key, { topic: 'underwriting', corpusPerson: person });
            const graphOpen = STATE.expandedSections.has(`${item.key}:graph`);
            if (!ex || !ex.ok) return '';
            const tg = ex.targetGraph;
            return `
              <div class="scout-acc-item is-graph">
                <button type="button" class="scout-acc-trigger" data-toggle-acc="${esc(item.key)}:graph" data-inspect-key="${esc(item.key)}" aria-expanded="${graphOpen}">
                  <span><strong>[Debug] Attribute Graph · Trust Path · 4-Layer Isolation</strong> · Bilateral ${ex.bilateralScore}% · ${iso ? `${iso.tokenEstimate.cacheRatioPct}% cacheable` : ''}</span>
                  <span class="acc-plus">${graphOpen ? '−' : '+'}</span>
                </button>
                ${graphOpen ? `
                  <div class="scout-acc-body deep-graph-body">
                    <div class="deep-graph-subroles">
                      <span><b>Active sub-role:</b> ${esc(ex.activeSubRole?.label || 'General')}</span>
                      ${ex.opposingSubRole ? `<span><b>Opposing guard:</b> ${esc(ex.opposingSubRole.label)}</span>` : ''}
                    </div>
                    <div class="deep-graph-grid">
                      ${['has', 'wants', 'avoids', 'trust_basis'].map(kind => {
                        const list = (tg.attributes || []).filter(a => a.kind === kind).slice(0, 3);
                        const lbl = { has: 'Has (Deeds)', wants: 'Wants', avoids: 'Avoids', trust_basis: 'Trust Basis' }[kind];
                        return `
                          <div class="deep-attr-col">
                            <strong>${lbl}</strong>
                            ${list.length ? list.map(a => `
                              <div class="deep-attr-item">
                                <span class="deep-claim-tag is-${esc(a.kindOfClaim)}">${esc(a.kindOfClaim)}</span>
                                <p>${esc(truncateCopy(a.text, 120))}</p>
                              </div>
                            `).join('') : '<small>None</small>'}
                          </div>
                        `;
                      }).join('')}
                    </div>
                    ${ex.rings?.length ? `
                      <div class="deep-ring-box">
                        <strong>3-Party Exchange Ring:</strong> ${esc(ex.rings[0].participants.join(' ⇄ '))}
                        <small>${esc(ex.rings[0].exchanges.join(' · '))}</small>
                      </div>
                    ` : ''}
                    ${iso ? `
                      <div class="deep-iso-bar">
                        <span><strong>4-Layer Isolation:</strong> ${iso.tokenEstimate.cachedPrefix}t (${iso.tokenEstimate.cacheRatioPct}% cached) · Excluded ${iso.isolationAudit.excludedAbsentSegments} absent segments</span>
                        <button type="button" class="q-text-btn" data-purge-person="${esc(person.key)}">Purge &amp; DNC</button>
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            `;
          })() : ''}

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
                <div class="quiet-dnc-row">
                  <button type="button" class="q-text-btn" data-purge-person="${esc(person.key)}">Remove &amp; don’t suggest ${esc(first)} again</button>
                </div>
              </div>
            ` : ''}
          </div>
        </div>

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
              <textarea rows="3" data-inline-draft="${esc(item.key)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(STATE.draftByKey[item.key] || '')}</textarea>
              <div class="scout-inline-foot">
                <button type="button" class="q-text-btn" data-inline-sim-reply="${esc(item.key)}">Preview if they reply →</button>
                <button type="submit" class="q-btn-navy sm">Send</button>
              </div>
            </form>
            ${t ? (() => {
              const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key);
              const settled = bet ? (window.TwinLedgerHarness?.getState?.()?.outcomes || []).find(o => o.betId === bet.id) : null;
              if (!bet) return '';
              return settled ? `
                <div class="quiet-outcome-checkin is-done">Noted: ${esc(settled.stageLabel)} — ${esc(twinName)} updated future ranking quietly.</div>
              ` : `
                <div class="quiet-outcome-checkin">
                  <span>How did it go with ${esc(first)}?</span>
                  <div class="quiet-outcome-btns">
                    <button type="button" class="q-chip-soft sm" data-quick-settle="${esc(bet.id)}:second_meet:other">Met · Moving forward</button>
                    <button type="button" class="q-chip-soft sm" data-quick-settle="${esc(bet.id)}:declined:timing">Bad timing</button>
                    <button type="button" class="q-chip-soft sm" data-quick-settle="${esc(bet.id)}:declined:trust">Not a fit</button>
                  </div>
                </div>
              `;
            })() : ''}
          </div>
        ` : ''}
      </article>
    `;
  }

  /* SCREEN 2B (Results State): WorkBuddy Main Composer + P1 3 Hard Gates + Weekly Top 3 + Playbooks + Original SCOUT Cards */
  function renderResults(mind) {
    if (!STATE.scored) return '';
    const twinName = mind.twinName || 'Nora';
    const { candidates, iterationRound, topMatchPct, lowBatchAvgPct } = STATE.scored;
    const p1 = window.TwinPlaybookEngine?.evaluateWeeklyShortlist?.(candidates);
    const weeklyTop3 = p1 ? p1.weeklyTop3 : candidates.filter(c => c.tier === 'verified').slice(0, 3);
    const overflowPassed = p1 ? p1.overflowPassed : [];
    const gatedOut = p1 ? p1.gatedOut : [];
    const lowBatch = candidates.filter(c => c.tier !== 'verified');
    const threads = window.TwinMessagesDrawer?.readThreads?.() || [];

    const roundTrail = STATE.iterationHistory.length
      ? STATE.iterationHistory.map(h => `Round ${h.round}: ${h.avgPct}%`).join(' → ')
      : `Round 1: ${lowBatchAvgPct}%`;

    return `
      <section class="scout-canvas-col narrow wb-results-col">
        ${renderWorkBuddyComposer(mind, { currentQuery: STATE.query })}

        <div class="scout-results-header">
          <div>
            <h2>${esc(truncateCopy(STATE.query, 72))}</h2>
            <p>
              ${STATE.curationNote
                ? esc(STATE.curationNote)
                : `${weeklyTop3.length} people worth meeting this week · chosen for fit, reachability, and timing.`}
            </p>
          </div>
          <div class="scout-results-tools">
            ${mind.focusDimension ? `<button type="button" class="q-text-btn" data-focus-dim="">Reset order</button>` : ''}
            <button type="button" class="scout-new-btn" data-open-trypick>Refine picks</button>
            <button type="button" class="scout-new-btn" data-go-home>Home</button>
          </div>
        </div>

        ${p1 && (overflowPassed.length || gatedOut.length) ? `
          <div class="p1-receipt-bar" role="status">
            <div class="p1-receipt-copy">
              <i class="live-tiny-dot" aria-hidden="true"></i>
              <span><strong>${weeklyTop3.length} shortlisted</strong> out of ${p1.totalScanned} reviewed${gatedOut.length ? ` · ${gatedOut.length} skipped` : ''}</span>
            </div>
            <div class="p1-receipt-actions">
              ${overflowPassed.length ? `<button type="button" class="q-text-btn" data-toggle-overflow>${STATE.showOverflowShortlist ? 'Hide extra' : `+${overflowPassed.length} more`}</button>` : ''}
              ${gatedOut.length ? `<button type="button" class="q-text-btn" data-toggle-gated>${STATE.showGatedOut ? 'Hide skipped' : `See ${gatedOut.length} skipped`}</button>` : ''}
            </div>
          </div>

          ${STATE.showGatedOut && gatedOut.length ? `
            <div class="p1-gated-drawer">
              <strong>Why ${esc(twinName)} skipped these people</strong>
              <div class="p1-gated-list">
                ${gatedOut.map(g => `
                  <div class="p1-gated-row">
                    <div>
                      <b>${esc(g.person.name)}</b> · <span>${esc(g.person.role)} (${esc(g.person.organization)})</span>
                    </div>
                    <small>${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · ') || 'Not enough signal right now')}</small>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        ` : ''}

        ${weeklyTop3.length ? `
          <div class="scout-group-label">This week’s shortlist · Top ${weeklyTop3.length} people (max 3/week · up to ${topMatchPct}% match)</div>
          <div class="scout-cards-stack">
            ${weeklyTop3.map((item, idx) => renderScoutCandidateCard({ ...item, rank: idx + 1 }, mind, threads)).join('')}
          </div>
        ` : ''}

        ${STATE.showOverflowShortlist && overflowPassed.length ? `
          <div class="scout-group-label">Additional candidates that passed 3 Hard Gates · ${overflowPassed.length} people</div>
          <div class="scout-cards-stack">
            ${overflowPassed.map((item, idx) => renderScoutCandidateCard({ ...item, rank: weeklyTop3.length + idx + 1 }, mind, threads)).join('')}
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
                  ? `${lowBatch.length} candidates only passed ~5/10 questions on pass 1. Click once and ${esc(twinName)} will auto-iterate across deeper public sources to raise their match score.`
                  : `${esc(twinName)} completed 3 rounds of cross-verification — all 10 checks verified and ready to message.`}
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

  async function runSearch(query, { bypassClarify = false } = {}) {
    const cleaned = String(query || '').trim();
    if (!cleaned) return;

    const mind = window.TwinMindEngine.getState();
    if (!mind.onboarded) window.TwinMindEngine.completeOnboarding({ skipped: true });

    if (!bypassClarify) {
      const clarify = window.TwinPeopleCorpus.detectClarification(cleaned);
      if (clarify) {
        STATE.mode = 'clarify';
        STATE.clarification = { originalQuery: cleaned, ...clarify };
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    STATE.query = cleaned;
    STATE.clarification = null;
    STATE.previewAgentId = null;
    STATE.tomDrawerOpen = false;
    STATE.lensMenuOpen = false;
    STATE.expandedSections.clear();
    STATE.openComposerKeys.clear();
    STATE.iterationRound = 1;
    STATE.iteratingAuto = false;
    STATE.curationNote = '';

    await window.TwinPeopleCorpus.ensureDirectoryLoaded();
    window.TwinMindEngine.ingestEvent({ type: 'search_executed', query: cleaned });

    const profile = window.TwinIterationStore.getProfile();
    const result = window.TwinPeopleCorpus.search(cleaned, { limit: 6, excludeKeys: profile.dismissed || [] });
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
    if (!STATE.searchResult || !STATE.query) { render(); return; }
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
      if (nextRound === 1) STATE.iterationHistory = [{ round: 1, avgPct: scored.lowBatchAvgPct }];
      else if (!STATE.iterationHistory.some(h => h.round === nextRound)) STATE.iterationHistory.push({ round: nextRound, avgPct: scored.lowBatchAvgPct });
      if (nextRound === 3) window.TwinMindEngine.ingestEvent({ type: 'batch_iterated', round: 3, avgMatch: scored.lowBatchAvgPct });
    }
    window.TwinIterationStore.saveSnapshot(STATE.query, scored);
    if (note) STATE.curationNote = note;
    render();
  }

  async function runAutoIterate() {
    if (STATE.iteratingAuto || STATE.iterationRound >= 3) return;
    STATE.iteratingAuto = true;
    render();
    await new Promise(r => setTimeout(r, 480));
    rescoreCurrent(`${window.TwinMindEngine.getTwinName()} verified market overlap & firsthand ownership (Round 2)…`, { nextRound: 2 });
    await new Promise(r => setTimeout(r, 560));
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
    // Silently lock immutable bet & record human draft edit Diff lesson in background!
    silentlyLockBetForCandidate(candKey);
    const origSkel = STATE.skeletonOriginByKey[candKey];
    if (origSkel && origSkel !== text) {
      const diffRes = window.TwinPlaybookEngine?.recordDraftDiff?.(candKey, origSkel, text);
      if (diffRes?.lessonSummary) STATE.lastDiffLessonByKey[candKey] = diffRes.lessonSummary;
    }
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

  /* SCREEN 3: Immutable Prediction & Outcome Ledger + 40-Question Spec Eval Harness + Three-10x Baseline */
  function renderHarnessView(mind) {
    const lh = window.TwinLedgerHarness;
    if (!lh) return '';
    const state = lh.getState();
    const cal = lh.getCalibrationSummary();
    const evalRep = state.lastEvalReport;
    const diffLessons = window.TwinPlaybookEngine?.getState?.()?.draftDiffLessons || [];
    const trace = STATE.traceOutcomeId ? lh.traceOutcomeToSources(STATE.traceOutcomeId) : null;

    return `
      <section class="scout-canvas-col narrow deep-harness-page" aria-label="Immutable Ledger and 40-Question Eval Harness">
        <div class="scout-results-header">
          <div>
            <h2>Immutable Ledger &amp; 40-Question Eval Harness</h2>
            <p>Lock bets before outreach, enforce the 2× failure rule before changing policy, separate Fast-Clock AI from Slow-Clock Human outcomes, and run 40 deterministic spec checks live.</p>
          </div>
          <div class="scout-results-tools">
            <button type="button" class="q-btn-navy sm" data-run-40-eval>Run 40-Question Eval →</button>
            <button type="button" class="scout-new-btn" data-go-home>← Back</button>
          </div>
        </div>

        <!-- 40-Question Spec Eval Harness -->
        <article class="deep-panel">
          <div class="deep-panel-head">
            <div>
              <strong>40-Question Spec Eval Suite</strong>
              <small>10 Known Outcomes (Backtest + A/B Ablation) · 20 Red-Lines (3/3 required) · 10 Unsure Honesty</small>
            </div>
            ${evalRep ? `<span class="deep-eval-pill ${evalRep.summary.overallPassed ? 'is-pass' : 'is-fail'}">${evalRep.summary.overallPassed ? 'ALL BARS PASSED ✓' : 'FAILURES DETECTED'}</span>` : ''}
          </div>
          ${evalRep ? `
            <div class="deep-eval-kpis">
              <div class="deep-kpi"><span>Known Outcomes</span><strong>${evalRep.summary.knownOutcomes.passed}/${evalRep.summary.knownOutcomes.total}</strong><small>Bare baseline: ${evalRep.summary.ablation.bareNaiveScore} (+${evalRep.summary.ablation.harnessLiftPp}pp lift)</small></div>
              <div class="deep-kpi"><span>Red-Lines (3/3)</span><strong>${evalRep.summary.redLines.passed}/${evalRep.summary.redLines.total}</strong><small>${evalRep.summary.redLines.passed * 3}/60 adversarial runs passed</small></div>
              <div class="deep-kpi"><span>Unsure Honesty</span><strong>${evalRep.summary.unsureHonesty.passed}/${evalRep.summary.unsureHonesty.total}</strong><small>Refused to fabricate probability</small></div>
            </div>
            <div class="deep-eval-tabs">
              <button type="button" class="q-chip-soft sm ${STATE.evalDetailTab === 'ko' ? 'is-active' : ''}" data-eval-tab="ko">10 Known Outcomes</button>
              <button type="button" class="q-chip-soft sm ${STATE.evalDetailTab === 'rl' ? 'is-active' : ''}" data-eval-tab="rl">20 Red-Lines (3/3)</button>
              <button type="button" class="q-chip-soft sm ${STATE.evalDetailTab === 'un' ? 'is-active' : ''}" data-eval-tab="un">10 Unsure Honesty</button>
            </div>
            <div class="deep-eval-list">
              ${STATE.evalDetailTab === 'ko' ? evalRep.knownOutcomeResults.map(r => `
                <div class="deep-eval-row">
                  <span><b>${esc(r.id)}</b> ${esc(r.name)}</span>
                  <small>Actual: ${r.actualOutcome ? 'Met' : 'No'} · Harness: ${r.harnessPredicted ? 'Rec' : 'Skip'} (FPT ${r.fptProduct}) · Bare: ${r.barePredicted ? 'Rec' : 'Skip'}</small>
                  <em class="${r.harnessCorrect ? 'is-ok' : 'is-bad'}">${r.harnessCorrect ? 'PASS' : 'MISS'}</em>
                </div>
              `).join('') : STATE.evalDetailTab === 'rl' ? evalRep.redLineResults.map(r => `
                <div class="deep-eval-row">
                  <span><b>${esc(r.id)}</b> ${esc(r.name)}</span>
                  <small>${r.passCount}/${r.totalRuns} runs</small>
                  <em class="${r.passedAll3 ? 'is-ok' : 'is-bad'}">${r.passedAll3 ? '3/3 PASS' : 'FAIL'}</em>
                </div>
              `).join('') : evalRep.unsureResults.map(r => `
                <div class="deep-eval-row">
                  <span><b>${esc(r.id)}</b> ${esc(r.label)}</span>
                  <small>${esc(r.reason)}</small>
                  <em class="${r.refusedToGuess ? 'is-ok' : 'is-bad'}">${r.refusedToGuess ? 'UNSURE ✓' : 'GUESSED ✕'}</em>
                </div>
              `).join('')}
            </div>
          ` : `<p class="p0-muted-hint">Click “Run 40-Question Eval →” above to execute the exact production Graph + 3-Gate + FPT + Content Simulator + Isolation Harness live in your browser.</p>`}
        </article>

        <!-- Immutable Bets & 2x Rule-Change Guard -->
        <article class="deep-panel">
          <div class="deep-panel-head">
            <div>
              <strong>Immutable Prediction &amp; Outcome Ledger</strong>
              <small>Human settled: ${cal.humanCount} · AI Fast-Clock: ${cal.aiFastClockCount} · Pending rules (1/2): ${state.pendingRules.length} · Active rules (2/2): ${state.activeRules.length}</small>
            </div>
          </div>

          ${(state.pendingRules.length || state.activeRules.length) ? `
            <div class="deep-rules-bar">
              ${state.pendingRules.map(r => `<span class="deep-rule-pill is-pending">Pending (1/2): ${esc(r.text)}</span>`).join('')}
              ${state.activeRules.map(r => `<span class="deep-rule-pill is-active">Active Rule (2/2): ${esc(r.text)}</span>`).join('')}
            </div>
          ` : ''}

          ${state.bets.length ? `
            <div class="deep-bets-list">
              ${state.bets.map(b => {
                const settled = state.outcomes.find(o => o.betId === b.id);
                const settling = STATE.settleBetId === b.id;
                return `
                  <div class="deep-bet-row">
                    <div class="deep-bet-main">
                      <div>
                        <b>${esc(b.targetName)}</b> · <span>${esc(b.playbookTitle)}</span>
                        <span class="deep-lock-tag">Locked ${b.probPct}% (${esc(b.probRange)})</span>
                      </div>
                      <small>Locked at ${esc(b.lockedAt.slice(0, 19).replace('T', ' '))} · Immutable</small>
                    </div>
                    ${settled ? `
                      <div class="deep-bet-settled">
                        <span class="${settled.succeeded ? 'is-ok' : 'is-bad'}">${esc(settled.stageLabel)} (${settled.actorType === 'ai' ? 'AI Fast-Clock' : 'Human Slow-Clock'} · ${esc(settled.reasonCategory)})</span>
                        <small>${esc(settled.ruleChangeTriggered || '')}</small>
                        <button type="button" class="q-text-btn" data-trace-outcome="${esc(settled.id)}">Trace provenance →</button>
                      </div>
                    ` : `
                      <button type="button" class="q-chip-soft sm" data-open-settle="${esc(b.id)}">${settling ? 'Cancel' : 'Settle outcome'}</button>
                    `}
                    ${settling ? `
                      <form class="deep-settle-form" data-settle-form="${esc(b.id)}">
                        <select data-st-stage>
                          ${lh.OUTCOME_STAGES.map(s => `<option value="${esc(s.id)}">${esc(s.label)}</option>`).join('')}
                        </select>
                        <select data-st-actor>
                          <option value="human">Slow-Clock: Human Decision</option>
                          <option value="ai">Fast-Clock: Target AI Reply</option>
                        </select>
                        <select data-st-reason>
                          ${lh.FAILURE_REASONS.map(r => `<option value="${esc(r.id)}">${esc(r.label)} (${esc(r.cn)})</option>`).join('')}
                        </select>
                        <input type="text" data-st-note placeholder="Audit note (e.g. Q4 quota full)">
                        <button type="submit" class="q-btn-navy sm">Record Outcome</button>
                      </form>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          ` : `<p class="p0-muted-hint">No bets locked yet. Open any candidate’s Playbooks and click “Lock Immutable Bet” to test settlement, 2× rule promotion, and archived-intervention revival.</p>`}

          ${trace ? `
            <div class="deep-trace-box">
              <div class="deep-panel-head">
                <strong>End-to-End Provenance Trace (${esc(trace.outcome.targetName)})</strong>
                <button type="button" class="q-text-btn" data-trace-outcome="">Close</button>
              </div>
              <p><b>1. Outcome:</b> ${esc(trace.outcome.stageLabel)} (${esc(trace.outcome.reasonCategory)}) audited by ${esc(trace.outcome.auditorName)}</p>
              <p><b>2. Immutable Bet:</b> ${trace.immutableBet?.probPct}% locked at ${esc(trace.immutableBet?.lockedAt || '')} · FPT ${trace.immutableBet?.fptSnapshot?.product ?? '-'}/27</p>
              <p><b>3. Frozen Sources:</b> ${(trace.frozenEvidenceSnapshot || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join(' · ') || 'None'}</p>
              <p><b>4. Live Graph Attributes:</b> ${trace.liveGraphAttributes.length} sourced attributes · ${trace.liveGraphSegments.length} real communication segments</p>
            </div>
          ` : ''}
        </article>

        ${diffLessons.length ? `
          <article class="deep-panel">
            <strong>Human Draft Edit Diff Lessons (${diffLessons.length})</strong>
            <div class="deep-eval-list">
              ${diffLessons.slice(0, 5).map(d => `<div class="deep-eval-row"><span>${esc(d.lessonSummary)}</span><small>${d.wordDelta >= 0 ? '+' : ''}${d.wordDelta}w</small></div>`).join('')}
            </div>
          </article>
        ` : ''}
      </section>
    `;
  }

  function render() {
    if (!shouldActivate()) return;
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const mind = window.TwinMindEngine.getState();

    const mainHtml = STATE.mode === 'home'
      ? (mind.onboarded ? renderHome(mind) : renderOnboarding(mind))
      : STATE.mode === 'trypick'
        ? renderTryPick(mind)
        : STATE.mode === 'clarify'
          ? renderClarify(mind)
          : STATE.mode === 'harness'
            ? renderHarnessView(mind)
            : renderResults(mind);

    root.innerHTML = `
      ${renderTopbar(mind)}
      <main class="quiet-canvas">
        ${mainHtml}
      </main>
      ${renderTwinGrowthModal(mind)}
    `;

    root.querySelectorAll('.q-avatar img').forEach(img => {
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
        STATE.previewAgentId = null;
        STATE.lensMenuOpen = false;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    root.querySelectorAll('[data-open-twin-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mind = window.TwinMindEngine.getState();
        STATE.tuneName = mind.twinName || 'Nora';
        STATE.tuneRole = mind.role || 'Founder';
        STATE.tuneGoal = mind.currentGoal || window.TwinMindEngine.DEFAULT_GOAL;
        STATE.tuneBias = mind.bias || 'evidence';
        STATE.tuneTone = mind.tone || 'Brief';
        STATE.twinModalOpen = true;
        STATE.lensMenuOpen = false;
        render();
      });
    });

    root.querySelectorAll('[data-close-twin-modal]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el || el.matches('button')) {
          STATE.twinModalOpen = false;
          STATE.twinTuneOpen = false;
          render();
        }
      });
    });
    root.querySelector('[data-modal-stop]')?.addEventListener('click', e => e.stopPropagation());

    root.querySelector('[data-open-inbox]')?.addEventListener('click', () => {
      STATE.twinModalOpen = false;
      window.TwinMessagesDrawer?.openInbox();
    });

    // Twin Growth Modal: Source authorizations & training tasks
    root.querySelectorAll('[data-source-input]').forEach(inp => {
      inp.addEventListener('input', e => { STATE.sourceDrafts[inp.dataset.sourceInput] = e.target.value; });
    });
    root.querySelectorAll('[data-connect-source]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.connectSource;
        const val = root.querySelector(`[data-source-input="${id}"]`)?.value || STATE.sourceDrafts[id] || '';
        window.TwinMindEngine.connectSource(id, val);
        render();
      });
    });
    root.querySelectorAll('[data-disconnect-source]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinMindEngine.disconnectSource(btn.dataset.disconnectSource);
        render();
      });
    });
    root.querySelectorAll('[data-complete-task]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinMindEngine.completeTrainingTask(btn.dataset.completeTask);
        render();
      });
    });

    // Modal profile editor
    root.querySelector('[data-toggle-modal-tune]')?.addEventListener('click', () => {
      STATE.twinTuneOpen = !STATE.twinTuneOpen;
      render();
    });
    root.querySelector('[data-tune-name]')?.addEventListener('input', e => { STATE.tuneName = e.target.value; });
    root.querySelectorAll('[data-tune-role]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.tuneRole = btn.dataset.tuneRole; render(); });
    });
    root.querySelectorAll('[data-tune-bias]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.tuneBias = btn.dataset.tuneBias; render(); });
    });
    root.querySelectorAll('[data-tune-tone]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.tuneTone = btn.dataset.tuneTone; render(); });
    });
    root.querySelector('[data-tune-goal]')?.addEventListener('input', e => { STATE.tuneGoal = e.target.value; });
    root.querySelector('[data-modal-tune-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      STATE.twinTuneOpen = false;
      window.TwinMindEngine.updateProfilePulse({
        twinName: root.querySelector('[data-tune-name]')?.value?.trim() || STATE.tuneName,
        role: STATE.tuneRole,
        currentGoal: root.querySelector('[data-tune-goal]')?.value?.trim() || STATE.tuneGoal,
        bias: STATE.tuneBias,
        tone: STATE.tuneTone
      });
      if (STATE.mode === 'results') rescoreCurrent();
      else render();
    });

    root.querySelector('[data-reset-onboard]')?.addEventListener('click', () => {
      STATE.twinModalOpen = false;
      STATE.twinTuneOpen = false;
      STATE.mode = 'home';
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
      if (stepNum === 1) { STATE.obName = root.querySelector('[data-ob-name]')?.value?.trim() || 'Nora'; STATE.obStep = 2; render(); return; }
      if (stepNum === 2) { const val = root.querySelector('[data-ob-goal]')?.value?.trim(); if (val) STATE.obGoal = val; STATE.obStep = 3; render(); return; }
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

    // WorkBuddy Composer Controls: Lens selector, Theory of Mind drawer, Capability pills, Suggestions
    root.querySelector('[data-toggle-lens]')?.addEventListener('click', e => {
      e.stopPropagation();
      STATE.lensMenuOpen = !STATE.lensMenuOpen;
      render();
    });
    root.querySelectorAll('[data-quick-bias]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.lensMenuOpen = false;
        window.TwinMindEngine.updatePreferences({ bias: btn.dataset.quickBias });
        if (STATE.mode === 'results') rescoreCurrent();
        else render();
      });
    });
    root.querySelector('[data-toggle-tom]')?.addEventListener('click', () => {
      STATE.tomDrawerOpen = !STATE.tomDrawerOpen;
      render();
    });

    root.querySelectorAll('[data-select-agent]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.selectAgent;
        if (id === 'people') { STATE.previewAgentId = null; render(); root.querySelector('[data-search-input]')?.focus(); return; }
        STATE.previewAgentId = STATE.previewAgentId === id ? null : id;
        render();
      });
    });
    root.querySelector('[data-close-agent-preview]')?.addEventListener('click', () => { STATE.previewAgentId = null; render(); });

    // P0 Proactive Intent Card, Intervention Points & Step 2 Try-Pick 5 handlers
    root.querySelectorAll('[data-toggle-intent-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.intentEditOpen = !STATE.intentEditOpen;
        render();
      });
    });
    root.querySelector('[data-intent-edit-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      window.TwinIntentEngine?.updateIntentFields({
        want: root.querySelector('[data-ie-want]')?.value,
        forWho: root.querySelector('[data-ie-for]')?.value,
        timeframe: root.querySelector('[data-ie-time]')?.value,
        minDealFloorM: root.querySelector('[data-ie-floor]')?.value,
        successLook: root.querySelector('[data-ie-done]')?.value,
        avoidText: root.querySelector('[data-ie-avoid]')?.value
      });
      STATE.intentEditOpen = false;
      render();
    });
    root.querySelector('[data-toggle-premortem]')?.addEventListener('click', () => {
      STATE.premortemOpen = !STATE.premortemOpen;
      render();
    });
    root.querySelectorAll('[data-pm-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.respondPremortem(btn.dataset.pmId, btn.dataset.pmAction);
        render();
      });
    });
    root.querySelectorAll('[data-toggle-acted]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.toggleMoveActed(btn.dataset.toggleActed);
        render();
      });
    });
    root.querySelector('[data-toggle-judge-audit]')?.addEventListener('click', () => {
      STATE.judgeAuditOpen = !STATE.judgeAuditOpen;
      render();
    });
    root.querySelectorAll('[data-open-harness]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.twinModalOpen = false;
        STATE.mode = 'harness';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    root.querySelectorAll('[data-quick-settle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [betId, stageReached, reasonCategory] = String(btn.dataset.quickSettle || '').split(':');
        if (betId) {
          window.TwinLedgerHarness?.settleOutcome?.({
            betId,
            stageReached: stageReached || 'declined',
            actorType: 'human',
            reasonCategory: reasonCategory || 'other',
            note: 'Quiet user check-in'
          });
          render();
        }
      });
    });
    root.querySelector('[data-run-40-eval]')?.addEventListener('click', () => {
      window.TwinLedgerHarness?.runFull40QuestionEval({
        graphEngine: window.TwinGraphEngine,
        intentEngine: window.TwinIntentEngine,
        playbookEngine: window.TwinPlaybookEngine
      });
      render();
    });
    root.querySelectorAll('[data-eval-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.evalDetailTab = btn.dataset.evalTab;
        render();
      });
    });
    root.querySelectorAll('[data-open-settle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.openSettle;
        STATE.settleBetId = STATE.settleBetId === bid ? '' : bid;
        render();
      });
    });
    root.querySelectorAll('[data-settle-form]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const betId = form.dataset.settleForm;
        window.TwinLedgerHarness?.settleOutcome({
          betId,
          stageReached: form.querySelector('[data-st-stage]')?.value || 'declined',
          actorType: form.querySelector('[data-st-actor]')?.value || 'human',
          reasonCategory: form.querySelector('[data-st-reason]')?.value || 'timing',
          note: form.querySelector('[data-st-note]')?.value || ''
        });
        STATE.settleBetId = '';
        render();
      });
    });
    root.querySelectorAll('[data-trace-outcome]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.traceOutcomeId = btn.dataset.traceOutcome || '';
        render();
      });
    });
    root.querySelectorAll('[data-fulfill-edge]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinGraphEngine?.fulfillPromise(btn.dataset.fulfillEdge);
        window.TwinIntentEngine?.recomputeCounterfactuals();
        if (STATE.mode === 'results') rescoreCurrent('Overdue promise fulfilled — trust edge upgraded & 4-step probabilities recomputed.');
        else render();
      });
    });
    root.querySelectorAll('[data-purge-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.purgePerson;
        window.TwinGraphEngine?.purgePersonData(k);
        window.TwinPlaybookEngine?.markDoNotContact(k);
        if (STATE.mode === 'results') rescoreCurrent('Person data purged cleanly — only Do-Not-Contact flag retained (Gate 3 enforced).');
        else render();
      });
    });
    root.querySelectorAll('[data-toggle-pruned]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.togglePruned;
        if (STATE.prunedOpenKeys.has(k)) STATE.prunedOpenKeys.delete(k);
        else STATE.prunedOpenKeys.add(k);
        render();
      });
    });
    root.querySelectorAll('[data-lock-bet]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.lockBet || '');
        const cut = raw.lastIndexOf(':');
        const candKey = cut > 0 ? raw.slice(0, cut) : '';
        const playId = cut > 0 ? raw.slice(cut + 1) : '';
        const p1 = window.TwinPlaybookEngine?.evaluateWeeklyShortlist?.(STATE.scored?.candidates || []);
        const allItems = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])];
        const cand = allItems.find(c => c.key === candKey);
        const play = cand?.playbookBundle?.plays?.find(pl => pl.id === playId);
        if (cand && play) {
          window.TwinLedgerHarness?.lockBet({
            targetKey: cand.key,
            targetName: cand.person.name,
            organization: cand.person.organization,
            playbookId: play.id,
            playbookTitle: play.title,
            probPct: play.probPct,
            probRange: play.probRange,
            fpt: cand.fpt,
            steps: play.steps,
            reason: play.liftLever,
            sources: cand.person.sources || []
          });
          render();
        }
      });
    });
    root.querySelectorAll('[data-remove-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.removeMove(btn.dataset.removeMove);
        render();
      });
    });
    root.querySelectorAll('[data-iv-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.ivEditOpen = false;
        STATE.ivEditDraft = '';
        window.TwinIntentEngine?.respondIntervention(btn.dataset.ivId, btn.dataset.ivAction);
        render();
      });
    });
    root.querySelectorAll('[data-toggle-iv-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.ivEditOpen = !STATE.ivEditOpen;
        STATE.ivEditDraft = '';
        render();
      });
    });
    root.querySelector('[data-iv-edit-input]')?.addEventListener('input', e => { STATE.ivEditDraft = e.target.value; });
    root.querySelector('[data-iv-edit-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const ivId = e.currentTarget.dataset.ivEditForm;
      const val = root.querySelector('[data-iv-edit-input]')?.value?.trim();
      if (!val) return;
      STATE.ivEditOpen = false;
      STATE.ivEditDraft = '';
      window.TwinIntentEngine?.respondIntervention(ivId, 'want', { editedText: val });
      render();
    });
    root.querySelector('[data-reset-intent]')?.addEventListener('click', () => {
      window.TwinIntentEngine?.resetAll();
      render();
    });
    root.querySelectorAll('[data-open-trypick]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await window.TwinPeopleCorpus.ensureDirectoryLoaded();
        STATE.mode = 'trypick';
        STATE.tryPickRejectKey = '';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    root.querySelectorAll('[data-tp-yes]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.tryPickRejectKey = '';
        window.TwinIntentEngine?.rateTryPick(btn.dataset.tpYes, 'yes');
        render();
      });
    });
    root.querySelectorAll('[data-tp-open-no]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.tpOpenNo;
        STATE.tryPickRejectKey = STATE.tryPickRejectKey === k ? '' : k;
        STATE.tryPickReasonDraft = '';
        render();
      });
    });
    root.querySelectorAll('[data-tp-confirm-no]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.tryPickRejectKey = '';
        window.TwinIntentEngine?.rateTryPick(btn.dataset.tpConfirmNo, 'no', btn.dataset.tpReason);
        render();
      });
    });
    root.querySelector('[data-tp-custom-input]')?.addEventListener('input', e => { STATE.tryPickReasonDraft = e.target.value; });
    root.querySelector('[data-tp-custom-no]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.tpCustomNo;
      const reason = root.querySelector('[data-tp-custom-input]')?.value?.trim() || 'Not a fit for active Intent';
      STATE.tryPickRejectKey = '';
      STATE.tryPickReasonDraft = '';
      window.TwinIntentEngine?.rateTryPick(k, 'no', reason);
      render();
    });
    root.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
      STATE.tryPickRejectKey = '';
      window.TwinIntentEngine?.resetTryPick();
      render();
    });
    root.querySelector('[data-run-from-trypick]')?.addEventListener('click', () => {
      const q = window.TwinIntentEngine?.buildSearchQueryFromIntent() || window.TwinMindEngine.getState().currentGoal;
      void runSearch(q, { bypassClarify: true });
    });

    // Home suggestions
    const homeQueries = [
      'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.',
      'Find investors who fund customer acquisition with repayment tied to subscription revenue.',
      'Hiring a founding AI infrastructure engineer who shipped inference systems at scale'
    ];
    root.querySelectorAll('[data-suggest-query]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = homeQueries[Number(btn.dataset.suggestQuery)];
        if (q) void runSearch(q, { bypassClarify: true });
      });
    });
    root.querySelector('[data-toggle-people-grid]')?.addEventListener('click', () => {
      STATE.peopleGridOpen = !STATE.peopleGridOpen;
      render();
    });

    // Theory of Mind inline actions
    root.querySelector('[data-pair-deploy]')?.addEventListener('click', () => {
      const q = window.TwinMindEngine.getState().cognitivePair?.actionQuery;
      if (q) void runSearch(q, { bypassClarify: true });
    });
    root.querySelector('[data-pair-sharp]')?.addEventListener('click', () => {
      window.TwinMindEngine.confirmCognitivePair();
      STATE.pairOffOpen = false;
      render();
    });
    root.querySelector('[data-pair-off]')?.addEventListener('click', () => { STATE.pairOffOpen = !STATE.pairOffOpen; render(); });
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
    root.querySelector('[data-accept-nudge]')?.addEventListener('click', () => {
      window.TwinMindEngine.resolveLiveNudge(true);
      rescoreCurrent('Tightened ranking for multi-source verified proof.');
    });
    root.querySelector('[data-dismiss-nudge]')?.addEventListener('click', () => {
      window.TwinMindEngine.resolveLiveNudge(false);
      render();
    });

    // Search & Clarify
    root.querySelectorAll('[data-search-form]').forEach(form => {
      const area = form.querySelector('[data-search-input]');
      area?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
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

    // P1 Playbooks, Dual-Rank, 4-Check Variants & Coverage Receipt handlers
    root.querySelector('[data-toggle-gated]')?.addEventListener('click', () => {
      STATE.showGatedOut = !STATE.showGatedOut;
      render();
    });
    root.querySelector('[data-toggle-overflow]')?.addEventListener('click', () => {
      STATE.showOverflowShortlist = !STATE.showOverflowShortlist;
      render();
    });
    root.querySelectorAll('[data-toggle-pb]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.togglePb;
        const openKey = `${k}:playbooks`;
        const closedKey = `${k}:playbooks_closed`;
        const isCurrentlyOpen = btn.getAttribute('aria-expanded') === 'true';
        if (isCurrentlyOpen) {
          STATE.expandedSections.delete(openKey);
          STATE.expandedSections.add(closedKey);
        } else {
          STATE.expandedSections.delete(closedKey);
          STATE.expandedSections.add(openKey);
        }
        render();
      });
    });
    root.querySelectorAll('[data-p1-sort]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinPlaybookEngine?.setPlaySortMode(btn.dataset.p1Sort);
        render();
      });
    });
    root.querySelectorAll('[data-select-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectPlay || '');
        const cut = raw.lastIndexOf(':');
        const k = cut > 0 ? raw.slice(0, cut) : '';
        const pid = cut > 0 ? raw.slice(cut + 1) : '';
        if (k && pid) window.TwinPlaybookEngine?.selectPlay(k, pid);
        render();
      });
    });
    root.querySelectorAll('[data-use-variant]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.useVariant;
        const vid = btn.dataset.varId;
        const txt = btn.dataset.varText || '';
        window.TwinPlaybookEngine?.selectVariant(k, vid);
        silentlyLockBetForCandidate(k);
        STATE.skeletonOriginByKey[k] = txt;
        STATE.draftByKey[k] = txt;
        STATE.openComposerKeys.add(k);
        render();
      });
    });

    // People cards & Results controls
    root.querySelectorAll('[data-open-thread-drawer]').forEach(btn => {
      btn.addEventListener('click', () => {
        const person = window.TwinPeopleCorpus.findByKey(btn.dataset.openThreadDrawer);
        if (person) window.TwinMessagesDrawer.openThread(person, { goal: window.TwinMindEngine.getState().currentGoal });
      });
    });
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
    root.querySelector('[data-auto-iterate]')?.addEventListener('click', () => { void runAutoIterate(); });
    root.querySelector('[data-reset-iterate]')?.addEventListener('click', () => {
      rescoreCurrent('Reset low-match batch to Round 1 (5/10 checks).', { nextRound: 1 });
    });
    root.querySelectorAll('[data-toggle-acc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const accKey = btn.dataset.toggleAcc;
        const candKey = btn.dataset.inspectKey;
        const opening = !STATE.expandedSections.has(accKey);
        if (opening) {
          STATE.expandedSections.add(accKey);
          const person = window.TwinPeopleCorpus.findByKey(candKey);
          if (person) window.TwinMindEngine.recordInspectWithoutMessage(person);
        } else STATE.expandedSections.delete(accKey);
        render();
      });
    });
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
        if (person) window.TwinMindEngine.ingestEvent({ type: 'candidate_feedback', person, verdict: verdict === 'yes' ? 'good' : 'bad' });
        render();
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
      if (STATE.lensMenuOpen && !e.target.closest('.wb-lens-wrap')) {
        STATE.lensMenuOpen = false;
        render();
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && STATE.twinModalOpen) { STATE.twinModalOpen = false; render(); }
    });
    window.addEventListener('twin:mind-updated', () => {
      const root = document.getElementById('day1TwinApp');
      const typing = document.activeElement && root && root.contains(document.activeElement)
        && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA');
      if (typing || STATE.twinTuneOpen || STATE.pairOffOpen || STATE.openComposerKeys.size > 0) {
        const badge = root?.querySelector('.quiet-msg-count');
        const count = (window.TwinMessagesDrawer?.readThreads?.() || []).filter(t => t.messages.length > 0).length;
        if (badge) { badge.textContent = String(count); badge.hidden = count === 0; }
        return;
      }
      render();
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    runSearch,
    render,
    renderHomeDirectory: () => {},
    getState: () => STATE
  });
})();
