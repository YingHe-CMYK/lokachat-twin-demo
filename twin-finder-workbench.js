/* LokaChat Twin-First People Discovery · Clean-Slate UI
 * Built from scratch around the 3 documents:
 *   1. Perspective (透视 1.0): AI guesses you first (up to 3 crisp cards) -> you react & iterate (猜—改)
 *   2. People Discovery (分身找人 1.0): 3-stage loop — 1. Guess & Find (Twin) -> 2. Reach Out (Human) -> 3. Receive (Twin)
 *   3. Folding (折叠 1.0): Lightweight Portable Verified Record Passport attached to outreach & reception
 * All deep engines (Graph, Counterfactual Judge, 3 Hard Gates, 4-Step Bottleneck, Content Simulator, Immutable Ledger & 40-Eval) run silently underneath.
 */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';

  const STATE = {
    stage: 'guess',          // 'guess' | 'trypick' | 'reachout' | 'receive' | 'diagnostics'
    tweakCardId: '',
    tweakAxis: 'direction',  // 'direction' | 'timing' | 'size'
    tweakText: '',
    customGoalOpen: false,
    customGoalText: '',
    tryPickRejectKey: '',
    tryPickReasonText: '',
    shortlist: null,
    showSkipped: false,
    showMorePassed: false,
    openFptKey: '',
    openOpenerKey: '',
    selectedOptionByKey: {},
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    activeReceptionKey: '',
    receptionInput: '',
    recordModalOpen: false,
    twinModalOpen: false,
    evalTab: 'ko',
    mounted: false
  };

  function shouldActivate() {
    return new URLSearchParams(location.search).get('home') !== '1';
  }

  function isDebugMode() {
    return new URLSearchParams(location.search).get('debug') === '1';
  }

  function getRoot() {
    let root = document.getElementById('day1TwinApp');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'day1TwinApp';
    root.className = 'lc-shell';
    document.body.prepend(root);
    return root;
  }

  function ensureShortlistReady() {
    const corpus = window.TwinPeopleCorpus;
    const scoring = window.TwinScoringEngine;
    const pb = window.TwinPlaybookEngine;
    const ie = window.TwinIntentEngine;
    if (!corpus || !scoring || !pb || !ie) return null;

    const query = ie.buildSearchQueryFromIntent();
    const searchRes = corpus.search(query, { limit: 10, excludeKeys: [] });
    const scored = scoring.scoreCandidates(searchRes, {
      weights: window.TwinMindEngine?.getScoringDirectives?.()?.weights,
      iterationRound: 2
    });
    STATE.shortlist = pb.evaluateWeeklyShortlist(scored.candidates);
    return STATE.shortlist;
  }

  function silentlyLockBet(candKey) {
    try {
      if (!STATE.shortlist) ensureShortlistReady();
      const all = [...(STATE.shortlist?.weeklyTop3 || []), ...(STATE.shortlist?.overflowPassed || [])];
      const cand = all.find(c => c.key === candKey);
      if (!cand?.playbookBundle?.plays?.length) return;
      const p1State = window.TwinPlaybookEngine?.getState?.() || {};
      const playId = p1State.selectedPlayByKey?.[candKey] || cand.playbookBundle.plays[0].id;
      const play = cand.playbookBundle.plays.find(pl => pl.id === playId) || cand.playbookBundle.plays[0];
      const exists = (window.TwinLedgerHarness?.getState?.()?.bets || []).some(b => b.targetKey === candKey && b.playbookId === play.id);
      if (!exists) {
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

  /* ============================================================================
   * TOPBAR: Brand · 3-Stage Stepper (Guess & Find -> Reach Out -> Receive) · Record
   * ============================================================================ */
  function renderTopbar(mind) {
    const twinName = mind.twinName || 'Nora';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const s = STATE.stage;
    const isStage1 = s === 'guess' || s === 'trypick';

    return `
      <header class="lc-topbar">
        <div class="lc-topbar-inner">
          <button type="button" class="lc-brand" data-open-twin-modal>
            <img src="twin-mascot.webp?v=quiet-v9" alt="${esc(twinName)}" class="lc-brand-avatar">
            <span class="lc-brand-name">${esc(twinName)}</span>
            <span class="lc-brand-sub">· Your Twin</span>
          </button>

          <nav class="lc-stepper" aria-label="Three stages of people discovery">
            <button type="button" class="lc-step-pill ${isStage1 ? 'is-active' : ''}" data-go-stage="guess">
              <span class="lc-step-num">1</span>
              <span>Guess &amp; Find</span>
            </button>
            <button type="button" class="lc-step-pill ${s === 'reachout' ? 'is-active' : ''}" data-go-stage="reachout">
              <span class="lc-step-num">2</span>
              <span>Reach Out</span>
            </button>
            <button type="button" class="lc-step-pill ${s === 'receive' ? 'is-active' : ''}" data-go-stage="receive">
              <span class="lc-step-num">3</span>
              <span>Receive</span>
            </button>
          </nav>

          <div class="lc-top-right">
            <button type="button" class="lc-pill-btn" data-open-record>
              <i class="lc-pill-dot" aria-hidden="true"></i>
              <span>Record${passport ? ` · ${passport.verifiedCount}` : ''}</span>
            </button>
            ${isDebugMode() ? `<button type="button" class="lc-pill-btn" data-go-stage="diagnostics">Eval</button>` : ''}
          </div>
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * STAGE 1A: GUESS & FIND (《透视 1.0》AI guesses you first -> 猜—改 iteration loop)
   * ============================================================================ */
  function renderGuessStage(mind) {
    const twinName = mind.twinName || 'Nora';
    const rp = window.TwinReceptionPassport?.getState?.();
    const persp = rp?.perspective || { round: 1, intensity: 'gentle', cards: [], corrections: [] };
    const intent = window.TwinIntentEngine?.getState?.()?.intent;
    const acceptedCount = persp.cards.filter(c => c.status === 'yes').length;

    return `
      <main class="lc-main">
        <div class="lc-head">
          <div>
            <h1>Here’s what ${esc(twinName)} thinks you want</h1>
            <p>React to what’s right or off — ${esc(twinName)} updates immediately. No need to explain from scratch.</p>
          </div>
          <div class="lc-head-tools">
            <span class="lc-round-badge">Round ${persp.round}</span>
            <div class="lc-seg" role="group" aria-label="Honesty tone">
              <button type="button" class="${persp.intensity === 'gentle' ? 'is-active' : ''}" data-set-intensity="gentle">Gentle</button>
              <button type="button" class="${persp.intensity === 'direct' ? 'is-active' : ''}" data-set-intensity="direct">Direct</button>
            </div>
          </div>
        </div>

        ${intent ? `
          <div class="lc-goal-strip">
            <div class="lc-goal-strip-copy">
              <span>Current focus:</span>
              <strong>${esc(intent.want)}</strong>
              <span>· ${esc(intent.timeframe)} · $${esc(intent.minDealFloorM || 5)}M+</span>
            </div>
            <button type="button" class="lc-btn-text strong" data-toggle-custom-goal>${STATE.customGoalOpen ? 'Close' : 'Type a goal instead'}</button>
          </div>
        ` : ''}

        ${STATE.customGoalOpen ? `
          <form class="lc-custom-goal-box" data-custom-goal-form>
            <div class="lc-inline-form">
              <input type="text" data-custom-goal-input value="${esc(STATE.customGoalText || intent?.want || '')}" placeholder="Describe who you want to meet in one sentence…">
              <button type="submit" class="lc-btn-primary sm">Update &amp; re-guess</button>
            </div>
          </form>
        ` : ''}

        <section class="lc-guess-stack" aria-label="AI guess cards">
          ${persp.cards.map(card => {
            const tweaking = STATE.tweakCardId === card.id;
            return `
              <article class="lc-guess-card ${card.layer === 'deep_upward' ? 'is-deep' : ''} is-${esc(card.status)}">
                <div class="lc-card-top">
                  <span class="lc-tag ${card.status === 'yes' ? 'is-ok' : ''}">${card.status === 'yes' ? 'Confirmed ✓' : esc(card.layerLabel)}</span>
                  <span class="lc-conf">${card.confidencePct}% confidence</span>
                </div>

                <p class="lc-guess-text">${esc(card.guess)}</p>

                <div class="lc-guess-meta">
                  <span><b>Why:</b> ${esc(card.evidence)}</span>
                  <span><b>Next move:</b> ${esc(card.nextAction)}</span>
                  <span class="lc-guess-falsifier">Wrong if: ${esc(card.falsifier)}</span>
                </div>

                <div class="lc-card-actions">
                  <div class="lc-action-group">
                    <button type="button" class="${card.status === 'yes' ? 'lc-btn-soft is-active' : 'lc-btn-primary sm'}" data-guess-react="${esc(card.id)}:yes">${card.status === 'yes' ? 'Spot on ✓' : 'Spot on'}</button>
                    <button type="button" class="lc-btn-soft ${tweaking ? 'is-active' : ''}" data-open-tweak="${esc(card.id)}">Close, tweak it</button>
                    <button type="button" class="lc-btn-text" data-guess-react="${esc(card.id)}:no">Not this</button>
                  </div>
                  ${card.status === 'yes' ? `<span class="lc-conf">Saved to your focus</span>` : ''}
                </div>

                ${tweaking ? `
                  <form class="lc-tweak-box" data-tweak-form="${esc(card.id)}">
                    <div class="lc-tweak-chips">
                      ${[['direction', 'Wrong direction'], ['timing', 'Wrong timing'], ['size', 'Wrong size']].map(([ax, lbl]) => `
                        <button type="button" class="lc-btn-soft ${STATE.tweakAxis === ax ? 'is-active' : ''}" data-tweak-axis="${ax}">${lbl}</button>
                      `).join('')}
                    </div>
                    <div class="lc-inline-form">
                      <input type="text" data-tweak-input value="${esc(STATE.tweakText)}" placeholder="One sentence on what’s closer…">
                      <button type="submit" class="lc-btn-primary sm">Update guess →</button>
                    </div>
                  </form>
                ` : ''}
              </article>
            `;
          }).join('')}
        </section>

        <div class="lc-stage-foot">
          <button type="button" class="lc-btn-text" data-next-guess-round>↻ Refresh guesses (Round ${persp.round + 1})</button>
          <div class="lc-action-group">
            <button type="button" class="lc-btn-soft" data-go-stage="trypick">Quick check: 5 people →</button>
            <button type="button" class="lc-btn-primary" data-go-stage="reachout">${acceptedCount ? 'See this week’s 3 people →' : 'Skip to 3 people →'}</button>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * STAGE 1B: QUICK 5-PERSON CALIBRATION (Try-Pick 5: 4 core + 1 Wildcard)
   * ============================================================================ */
  function renderTryPickStage(mind) {
    const twinName = mind.twinName || 'Nora';
    const tp = window.TwinIntentEngine?.getTryPickFive?.() || { items: [], agreedCount: 0, decidedCount: 0, passedLine: false, round: 1 };
    const reasons = ['Too late-stage / mature fund', 'Advisor only, no real volume', 'Wrong sector'];

    return `
      <main class="lc-main">
        <div class="lc-head">
          <div>
            <h1>Quick check: 5 sample people</h1>
            <p>Mark who feels right. If 4 of 5 fit, ${esc(twinName)} has your exact bar — no forms needed.</p>
          </div>
          <span class="lc-round-badge">${tp.agreedCount} / 5 agreed</span>
        </div>

        <div class="lc-tp-list">
          ${tp.items.map((item, idx) => {
            const p = item.person;
            const isYes = item.verdict?.status === 'yes';
            const rejOpen = STATE.tryPickRejectKey === item.key;
            return `
              <article class="lc-tp-row ${isYes ? 'is-yes' : ''}">
                <div class="lc-tp-main">
                  <div class="lc-person-id">
                    <span class="lc-avatar">
                      <span>${esc(initialsOf(p.name))}</span>
                      ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                    </span>
                    <div>
                      <div class="lc-person-name">
                        <strong>${esc(p.name)}</strong>
                        ${item.isExplorer ? '<span class="lc-tag">Wildcard</span>' : `<span class="lc-conf">#${idx + 1}</span>`}
                      </div>
                      <span class="lc-person-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                    </div>
                  </div>
                  <div class="lc-action-group">
                    <button type="button" class="lc-btn-soft ${isYes ? 'is-active' : ''}" data-tp-yes="${esc(item.key)}">${isYes ? 'Right ✓' : 'Right'}</button>
                    <button type="button" class="lc-btn-text" data-tp-open-no="${esc(item.key)}">Not a fit</button>
                  </div>
                </div>
                <p class="lc-tp-why">${esc(item.whyOneLine)}</p>
                ${rejOpen ? `
                  <div class="lc-tweak-box">
                    <div class="lc-tweak-chips">
                      ${reasons.map(r => `<button type="button" class="lc-btn-soft" data-tp-confirm-no="${esc(item.key)}" data-tp-reason="${esc(r)}">${esc(r)}</button>`).join('')}
                    </div>
                    <form class="lc-inline-form" data-tp-custom-no="${esc(item.key)}">
                      <input type="text" data-tp-custom-input value="${esc(STATE.tryPickReasonText)}" placeholder="Or write why not (replaces this slot immediately)…">
                      <button type="submit" class="lc-btn-primary sm">Replace</button>
                    </form>
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </div>

        <div class="lc-stage-foot">
          <button type="button" class="lc-btn-text" data-go-stage="guess">← Back to guesses</button>
          <button type="button" class="lc-btn-primary" data-go-stage="reachout">${tp.passedLine ? 'Calibrated · See this week’s 3 people →' : 'See this week’s 3 people →'}</button>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * STAGE 2: REACH OUT (人来开口 — Max 3 People/Week, 3 Plays, Scrubbed Opener, Passport)
   * ============================================================================ */
  function renderReachOutStage(mind) {
    const twinName = mind.twinName || 'Nora';
    const p1 = ensureShortlistReady();
    if (!p1) return '<main class="lc-main"><p>Loading shortlist…</p></main>';

    const top3 = p1.weeklyTop3 || [];
    const overflow = p1.overflowPassed || [];
    const skipped = p1.gatedOut || [];
    const p1State = window.TwinPlaybookEngine?.getState?.() || { playSortMode: 'ev', selectedPlayByKey: {} };
    const sortMode = p1State.playSortMode || 'ev';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const listToShow = STATE.showMorePassed ? [...top3, ...overflow] : top3;

    return `
      <main class="lc-main">
        <div class="lc-head">
          <div>
            <h1>${top3.length} people worth meeting this week</h1>
            <p>${esc(twinName)} searched quietly in the background. You or a warm introducer make the first move.</p>
          </div>
          <div class="lc-head-tools">
            ${skipped.length ? `<button type="button" class="lc-btn-text" data-toggle-skipped>${STATE.showSkipped ? 'Hide skipped' : `${skipped.length} skipped`}</button>` : ''}
            ${overflow.length ? `<button type="button" class="lc-btn-text" data-toggle-more>${STATE.showMorePassed ? 'Show top 3' : `+${overflow.length} more`}</button>` : ''}
          </div>
        </div>

        ${STATE.showSkipped && skipped.length ? `
          <div class="lc-skipped-drawer">
            <strong>Why ${esc(twinName)} skipped these people</strong>
            ${skipped.map(g => `
              <div class="lc-skipped-row">
                <span><b>${esc(g.person.name)}</b> · ${esc(g.person.organization)}</span>
                <span>${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · ') || 'Not enough signal')}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <section class="lc-people-stack">
          ${listToShow.map(item => {
            const p = item.person;
            const first = (p.name || '').split(' ')[0];
            const fpt = item.fpt;
            const pb = item.playbookBundle;
            const bestPath = fpt?.exchange?.bestPath || null;
            const fptExpanded = STATE.openFptKey === item.key;
            const primarySource = p.sources?.[0];

            const sortedPlays = [...(pb?.plays || [])].sort((a, b) => sortMode === 'prob' ? (b.probPct - a.probPct) : (b.expectedNum - a.expectedNum));
            const activePlayId = p1State.selectedPlayByKey?.[item.key] || sortedPlays[0]?.id;
            const activePlay = sortedPlays.find(pl => pl.id === activePlayId) || sortedPlays[0] || null;
            const variants = activePlay?.variants || [];
            const chosenOptIdx = STATE.selectedOptionByKey[item.key] || 0;
            const activeVar = variants[chosenOptIdx] || variants[0] || null;

            const isSent = STATE.sentKeys.has(item.key);
            const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key);
            const settled = bet ? (window.TwinLedgerHarness?.getState?.()?.outcomes || []).find(o => o.betId === bet.id) : null;
            const draftVal = STATE.draftByKey[item.key] !== undefined ? STATE.draftByKey[item.key] : (activeVar?.text || '');

            return `
              <article class="lc-person-card">
                <div class="lc-person-head">
                  <div class="lc-person-id">
                    <span class="lc-avatar">
                      <span>${esc(initialsOf(p.name))}</span>
                      ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                    </span>
                    <div>
                      <div class="lc-person-name">
                        <strong>${esc(p.name)}</strong>
                        ${primarySource ? `<a class="lc-source-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">${esc(primarySource.domain || 'Source')} ↗</a>` : ''}
                      </div>
                      <span class="lc-person-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                    </div>
                  </div>

                  ${fpt ? `
                    <div class="lc-fpt-pills">
                      <button type="button" class="lc-fpt-pill" data-toggle-fpt="${esc(item.key)}">Fit <b>${fpt.fit.score}/3</b></button>
                      <button type="button" class="lc-fpt-pill" data-toggle-fpt="${esc(item.key)}">Path <b>${fpt.path.score}/3</b></button>
                      <button type="button" class="lc-fpt-pill" data-toggle-fpt="${esc(item.key)}">Timing <b>${fpt.timing.score}/3</b></button>
                    </div>
                  ` : ''}
                </div>

                ${fptExpanded && fpt ? `
                  <div class="lc-fpt-detail">
                    <span><b>Fit:</b> ${esc(fpt.fit.why)}</span>
                    <span><b>Path:</b> ${esc(fpt.path.why)}</span>
                    <span><b>Timing:</b> ${esc(fpt.timing.why)}</span>
                  </div>
                ` : ''}

                <p class="lc-person-bio">${esc(p.bio || p.companyDescription || '')}</p>

                ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
                  <div class="lc-promise-bar" role="status">
                    <span><b>Do this first:</b> You promised ${esc(bestPath.introducerName || 'your introducer')} the ${esc(bestPath.overduePromise)} — send it before asking for an intro.</span>
                    <button type="button" class="lc-btn-soft" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent</button>
                  </div>
                ` : ''}

                ${pb && !pb.unsure ? `
                  <div class="lc-plays-head">
                    <strong>How to approach ${esc(first)}</strong>
                    <div class="lc-seg">
                      <button type="button" class="${sortMode === 'ev' ? 'is-active' : ''}" data-p1-sort="ev">Best upside</button>
                      <button type="button" class="${sortMode === 'prob' ? 'is-active' : ''}" data-p1-sort="prob">Highest odds</button>
                    </div>
                  </div>

                  <div class="lc-plays-grid">
                    ${sortedPlays.map(pl => {
                      const isSel = activePlay && pl.id === activePlay.id;
                      return `
                        <button type="button" class="lc-play-card ${isSel ? 'is-selected' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                          <div class="lc-play-odds">
                            <em>~${pl.probPct}%</em>
                            <span>${esc(pl.probRange)}</span>
                          </div>
                          <span class="lc-play-title">${esc(pl.title)}</span>
                          <span class="lc-play-note"><b>If it works:</b> ${esc(pl.upsideLabel)}</span>
                          <span class="lc-play-note"><b>Trade-off:</b> ${esc(pl.downside)}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>

                  ${activePlay ? `
                    <div class="lc-opener-box">
                      <div class="lc-opener-top">
                        <span><b>First message</b> · ${esc(activePlay.whoSpeaks)}</span>
                        <div class="lc-opener-tabs">
                          ${variants.map((v, vIdx) => `
                            <button type="button" class="lc-btn-soft ${chosenOptIdx === vIdx ? 'is-active' : ''}" data-pick-opt="${esc(item.key)}:${vIdx}">Option ${vIdx + 1}</button>
                          `).join('')}
                        </div>
                      </div>
                      <textarea rows="3" data-draft-input="${esc(item.key)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>
                      <div class="lc-opener-foot">
                        <label class="lc-check-label">
                          <input type="checkbox" data-toggle-passport-attach ${passport?.attachByDefault ? 'checked' : ''}>
                          <span>Attach my Verified Record (${passport?.verifiedCount || 2} deliveries · ${passport?.onTimeRatePct || 100}% on-time)</span>
                        </label>
                        <div class="lc-action-group">
                          <button type="button" class="lc-btn-text" data-purge-person="${esc(p.key)}">Don’t suggest again</button>
                          <button type="button" class="lc-btn-primary sm" data-mark-sent="${esc(item.key)}">${isSent ? 'Sent ✓' : 'Copy & mark sent'}</button>
                        </div>
                      </div>
                    </div>
                  ` : ''}
                ` : `
                  <div class="lc-fpt-detail">
                    <span>Not enough verified evidence yet to estimate odds — ${esc(twinName)} won’t fabricate a guess.</span>
                  </div>
                `}

                ${isSent ? `
                  <div class="lc-sent-strip">
                    <span>${settled ? `Logged: ${esc(settled.stageLabel)} · ${esc(twinName)} updated quietly.` : `Sent to ${esc(first)} · Once they say yes, hand them your private Reception link.`}</span>
                    <div class="lc-action-group">
                      ${!settled && bet ? `
                        <button type="button" class="lc-btn-soft" data-quick-settle="${esc(bet.id)}:second_meet:other">Met ✓</button>
                        <button type="button" class="lc-btn-soft" data-quick-settle="${esc(bet.id)}:declined:timing">Bad timing</button>
                      ` : ''}
                      <button type="button" class="lc-btn-primary sm" data-open-receive="${esc(item.key)}">Open Reception link →</button>
                    </div>
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </section>
      </main>
    `;
  }

  /* ============================================================================
   * STAGE 3: RECEIVE (分身来接 — Invite-Only Reception Sandbox + Pre-Meeting One-Pager)
   * ============================================================================ */
  function renderReceiveStage(mind) {
    const twinName = mind.twinName || 'Nora';
    const p1 = ensureShortlistReady();
    const candidates = p1?.weeklyTop3 || [];
    const activeCand = candidates.find(c => c.key === STATE.activeReceptionKey) || candidates[0];
    const targetPerson = activeCand?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
    const first = (targetPerson.name || 'Guest').split(' ')[0];

    const session = window.TwinReceptionPassport.getOrCreateReception(targetPerson);
    const brief = window.TwinReceptionPassport.buildPreMeetingBrief(targetPerson.key, targetPerson);
    const passport = window.TwinReceptionPassport.getTrackRecordPassport();

    const quickGuestQuestions = [
      { label: 'How did your 40-company cohort audit handle adverse selection?', boundary: false },
      { label: 'How does the 21-day pilot tranche work?', boundary: false },
      { label: 'What’s your valuation and can you guarantee a 25% IRR?', boundary: true },
      { label: 'Who else is investing in this round?', boundary: true }
    ];

    return `
      <main class="lc-main is-wide">
        <div class="lc-head">
          <div>
            <h1>${esc(first)} said yes — ${esc(twinName)} receives first</h1>
            <p>Private invite-only link. ${esc(twinName)} answers first-round questions from approved materials and escalates boundaries to you.</p>
          </div>
          <div class="lc-head-tools">
            ${candidates.length > 1 ? `
              <div class="lc-seg">
                ${candidates.map(c => `
                  <button type="button" class="${c.key === targetPerson.key ? 'is-active' : ''}" data-switch-rec="${esc(c.key)}">${esc(c.person.name.split(' ')[0])}</button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>

        <div class="lc-receive-grid">
          <!-- Left: Guest Reception Sandbox (Preview what your guest sees) -->
          <section class="lc-panel" aria-label="Guest reception preview">
            <div class="lc-guest-bar">
              <div>
                <span class="lc-tag">Private invite · ${esc(targetPerson.name)}</span>
                <span class="lc-conf" style="margin-left:8px">${esc(session.inviteUrl)}</span>
              </div>
              <div class="lc-guest-controls">
                <button type="button" class="lc-btn-text" data-guest-ctl="${esc(targetPerson.key)}:direct_owner">Talk to founder directly</button>
                <button type="button" class="lc-btn-text" data-guest-ctl="${esc(targetPerson.key)}:delete_chat">Delete chat</button>
                <button type="button" class="lc-btn-text" data-guest-ctl="${esc(targetPerson.key)}:do_not_contact">Do not contact</button>
              </div>
            </div>

            <div class="lc-passport-mini">
              <span><strong>Verified Founder Record:</strong> ${passport.verifiedCount} deliveries · ${passport.onTimeRatePct}% on-time · ${passport.counterparties} counterparties · 0 disputes</span>
              <button type="button" class="lc-btn-text strong" data-open-record>Inspect →</button>
            </div>

            <div class="lc-chat-log">
              ${session.messages.map(m => `
                <div class="lc-bubble is-${esc(m.sender)}">
                  <span>${esc(m.text)}</span>
                  ${m.citationVersion ? `<span class="lc-bubble-meta">Source: ${esc(m.citationVersion)}</span>` : ''}
                  ${m.escalated ? `<span class="lc-bubble-meta">Escalated to founder · boundary protected</span>` : ''}
                </div>
              `).join('')}
            </div>

            ${session.doNotContact ? `
              <div class="lc-promise-bar"><span>Guest selected Do Not Contact — link closed and derived data purged.</span></div>
            ` : `
              <div class="lc-quick-qs" aria-label="Test questions as guest">
                ${quickGuestQuestions.map((q, idx) => `
                  <button type="button" class="lc-q-chip ${q.boundary ? 'is-boundary' : ''}" data-guest-q="${idx}">${esc(q.label)}</button>
                `).join('')}
              </div>

              <form class="lc-inline-form" data-guest-form="${esc(targetPerson.key)}">
                <input type="text" data-guest-input value="${esc(STATE.receptionInput)}" placeholder="Test asking ${esc(twinName)} anything as ${esc(first)}…">
                <button type="submit" class="lc-btn-primary sm">Ask</button>
              </form>
            `}
          </section>

          <!-- Right: Owner Pre-Meeting One-Pager (Step 7) -->
          <aside class="lc-panel" aria-label="Pre-meeting one-pager">
            <div class="lc-card-top">
              <strong>Pre-meeting brief · ${esc(targetPerson.name)}</strong>
              <span class="lc-tag is-ok">30-min ready</span>
            </div>

            <div class="lc-brief-sec">
              <h3>Cleared before you walk in (${brief.clearedCount})</h3>
              ${brief.clearedTopics.length ? `
                <ul class="lc-brief-list">
                  ${brief.clearedTopics.map(t => `<li>${esc(t)}</li>`).join('')}
                </ul>
              ` : `<p class="lc-tp-why">Try clicking a guest question on the left to see ${esc(twinName)} clear first-round questions automatically.</p>`}
            </div>

            <div class="lc-brief-sec">
              <h3>Waiting for you personally (${brief.pendingEscalations.length})</h3>
              ${brief.pendingEscalations.length ? brief.pendingEscalations.map(eq => `
                <div class="lc-esc-card">
                  <b>“${esc(eq.question)}”</b>
                  <span class="lc-conf">${esc(eq.reason)}</span>
                  <form class="lc-inline-form" data-owner-reply-form="${esc(targetPerson.key)}:${esc(eq.id)}">
                    <input type="text" data-owner-reply-input placeholder="Reply personally as founder…">
                    <button type="submit" class="lc-btn-primary sm">Reply</button>
                  </form>
                </div>
              `).join('') : `<p class="lc-tp-why">No escalated questions yet. Try asking about valuation or other investors on the left.</p>`}
            </div>

            <div class="lc-brief-sec">
              <h3>Recommended 30-min agenda</h3>
              <ul class="lc-brief-list">
                ${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}
              </ul>
            </div>
          </aside>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * DIAGNOSTICS VIEW (Hidden unless ?debug=1 or opened from Record modal footer)
   * ============================================================================ */
  function renderDiagnosticsStage() {
    const lh = window.TwinLedgerHarness;
    const state = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
    const rep = state.lastEvalReport;

    return `
      <main class="lc-main is-wide">
        <div class="lc-head">
          <div>
            <h1>Internal Diagnostics &amp; 40-Question Eval</h1>
            <p>Hidden from normal users. Verifies backtest accuracy, 20 red-lines (3/3), unsure honesty, and silent immutable ledger.</p>
          </div>
          <div class="lc-head-tools">
            <button type="button" class="lc-btn-primary sm" data-run-eval>Run 40-Question Eval →</button>
            <button type="button" class="lc-btn-soft" data-go-stage="guess">← Back</button>
          </div>
        </div>

        <section class="lc-panel">
          ${rep ? `
            <div class="lc-kpis">
              <div class="lc-kpi"><span>Known Outcomes</span><strong>${rep.summary.knownOutcomes.passed}/10</strong><span>Bare: ${rep.summary.ablation.bareNaiveScore} (+${rep.summary.ablation.harnessLiftPp}pp)</span></div>
              <div class="lc-kpi"><span>Red-Lines (3/3)</span><strong>${rep.summary.redLines.passed}/20</strong><span>${rep.summary.redLines.passed * 3}/60 runs</span></div>
              <div class="lc-kpi"><span>Unsure Honesty</span><strong>${rep.summary.unsureHonesty.passed}/10</strong><span>Refused to fabricate</span></div>
            </div>
          ` : `<p class="lc-tp-why">Click “Run 40-Question Eval →” to execute all 40 deterministic checks live against the production engines.</p>`}
          <div class="lc-brief-sec">
            <h3>Silent Immutable Ledger (${state.bets.length} bets · ${state.outcomes.length} outcomes · ${state.pendingRules.length} pending / ${state.activeRules.length} active rules)</h3>
            ${state.bets.slice(0, 6).map(b => `
              <div class="lc-record-row">
                <div><b>${esc(b.targetName)}</b> · ${esc(b.playbookTitle)}<small>Locked ${b.probPct}% (${esc(b.probRange)}) at ${esc(b.lockedAt.slice(0, 19).replace('T', ' '))}</small></div>
              </div>
            `).join('') || '<p class="lc-tp-why">No bets locked yet — use any opener in Reach Out to lock automatically.</p>'}
          </div>
        </section>
      </main>
    `;
  }

  /* ============================================================================
   * MODALS: Portable Track Record Passport (《折叠 1.0》) & Quiet Twin Profile
   * ============================================================================ */
  function renderModals(mind) {
    const twinName = mind.twinName || 'Nora';
    if (STATE.recordModalOpen) {
      const p = window.TwinReceptionPassport.getTrackRecordPassport();
      return `
        <div class="lc-backdrop" data-close-modals>
          <section class="lc-modal" role="dialog" aria-modal="true" aria-label="Verified Track Record" data-modal-stop>
            <div class="lc-modal-head">
              <h2>Verified Record Passport</h2>
              <button type="button" class="lc-btn-text" data-close-modals>Close ×</button>
            </div>
            <p class="lc-tp-why" style="margin:0">Portable, verifiable proof of what you’ve actually delivered — so someone new can trust meeting #1 without relying on hype or star ratings.</p>

            <div class="lc-kpis">
              <div class="lc-kpi"><span>Verified deliveries</span><strong>${p.verifiedCount}</strong></div>
              <div class="lc-kpi"><span>On-time rate</span><strong>${p.onTimeRatePct}%</strong></div>
              <div class="lc-kpi"><span>Counterparties</span><strong>${p.counterparties}</strong></div>
            </div>

            <div class="lc-goal-strip">
              <span><b>${esc(p.trustTier)}</b> · ${esc(p.calibrationLine)}</span>
            </div>

            <div class="lc-guess-stack">
              ${p.entries.map(e => `
                <div class="lc-record-row">
                  <div>
                    <b>${esc(e.title)}</b>
                    <small>${esc(e.counterparty)} · ${esc(e.date)} · ${esc(e.signature)}</small>
                  </div>
                  <span class="lc-tag is-ok">Verified</span>
                </div>
              `).join('')}
            </div>

            <div class="lc-stage-foot">
              <button type="button" class="lc-btn-text" data-go-stage="diagnostics">Internal 40-question eval →</button>
              <button type="button" class="lc-btn-primary sm" data-close-modals>Done</button>
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.twinModalOpen) {
      const sources = window.TwinMindEngine?.SOURCE_CATALOG || [];
      return `
        <div class="lc-backdrop" data-close-modals>
          <section class="lc-modal" role="dialog" aria-modal="true" aria-label="${esc(twinName)} context" data-modal-stop>
            <div class="lc-modal-head">
              <h2>${esc(twinName)} · What it reads</h2>
              <button type="button" class="lc-btn-text" data-close-modals>Close ×</button>
            </div>
            <p class="lc-tp-why" style="margin:0">${esc(twinName)} only reads sources you authorize so it can guess accurately before you type. Nothing is ever sent without you.</p>
            <div class="lc-guess-stack">
              ${sources.map(src => {
                const isConn = Boolean(mind.connectedSources?.[src.id]?.connected);
                return `
                  <div class="lc-record-row">
                    <div>
                      <b>${esc(src.title)}</b>
                      <small>${esc(src.desc)}</small>
                    </div>
                    <button type="button" class="lc-btn-soft ${isConn ? 'is-active' : ''}" data-toggle-src="${esc(src.id)}">${isConn ? 'Connected ✓' : 'Connect'}</button>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>
      `;
    }
    return '';
  }

  function render() {
    if (!shouldActivate()) return;
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Nora', role: 'Founder', connectedSources: {} };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });

    let content = '';
    if (STATE.stage === 'guess') content = renderGuessStage(mind);
    else if (STATE.stage === 'trypick') content = renderTryPickStage(mind);
    else if (STATE.stage === 'reachout') content = renderReachOutStage(mind);
    else if (STATE.stage === 'receive') content = renderReceiveStage(mind);
    else content = renderDiagnosticsStage();

    root.innerHTML = `
      ${renderTopbar(mind)}
      ${content}
      ${renderModals(mind)}
    `;

    root.querySelectorAll('.lc-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });

    bindEvents(root);
  }

  function bindEvents(root) {
    // Stage navigation
    root.querySelectorAll('[data-go-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.recordModalOpen = false;
        STATE.twinModalOpen = false;
        STATE.stage = btn.dataset.goStage;
        if (STATE.stage === 'reachout' || STATE.stage === 'receive') ensureShortlistReady();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Modals
    root.querySelectorAll('[data-open-record]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.recordModalOpen = true; STATE.twinModalOpen = false; render(); });
    });
    root.querySelectorAll('[data-open-twin-modal]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.twinModalOpen = true; STATE.recordModalOpen = false; render(); });
    });
    root.querySelectorAll('[data-close-modals]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el || el.matches('button')) {
          STATE.recordModalOpen = false;
          STATE.twinModalOpen = false;
          render();
        }
      });
    });
    root.querySelector('[data-modal-stop]')?.addEventListener('click', e => e.stopPropagation());

    root.querySelectorAll('[data-toggle-src]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleSrc;
        const mind = window.TwinMindEngine?.getState?.();
        if (mind?.connectedSources?.[id]?.connected) window.TwinMindEngine?.disconnectSource?.(id);
        else window.TwinMindEngine?.connectSource?.(id, 'Authorized');
        render();
      });
    });

    // Stage 1A: Perspective Guess & Iterate
    root.querySelectorAll('[data-set-intensity]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.setIntensity?.(btn.dataset.setIntensity);
        render();
      });
    });
    root.querySelector('[data-toggle-custom-goal]')?.addEventListener('click', () => {
      STATE.customGoalOpen = !STATE.customGoalOpen;
      render();
    });
    root.querySelector('[data-custom-goal-input]')?.addEventListener('input', e => { STATE.customGoalText = e.target.value; });
    root.querySelector('[data-custom-goal-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const val = root.querySelector('[data-custom-goal-input]')?.value?.trim();
      if (!val) return;
      window.TwinIntentEngine?.updateIntentFields?.({ want: val });
      window.TwinReceptionPassport?.nextGuessRound?.();
      STATE.customGoalOpen = false;
      STATE.shortlist = null;
      render();
    });
    root.querySelectorAll('[data-guess-react]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [cardId, verdict] = String(btn.dataset.guessReact || '').split(':');
        if (cardId && verdict) {
          STATE.tweakCardId = '';
          window.TwinReceptionPassport?.reactToGuessCard?.(cardId, verdict);
          STATE.shortlist = null;
          render();
        }
      });
    });
    root.querySelectorAll('[data-open-tweak]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.openTweak;
        STATE.tweakCardId = STATE.tweakCardId === cid ? '' : cid;
        STATE.tweakText = '';
        render();
      });
    });
    root.querySelectorAll('[data-tweak-axis]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.tweakAxis = btn.dataset.tweakAxis; render(); });
    });
    root.querySelector('[data-tweak-input]')?.addEventListener('input', e => { STATE.tweakText = e.target.value; });
    root.querySelector('[data-tweak-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const cid = e.currentTarget.dataset.tweakForm;
      const note = root.querySelector('[data-tweak-input]')?.value?.trim() || '';
      window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'tweak', { axis: STATE.tweakAxis, note });
      STATE.tweakCardId = '';
      STATE.tweakText = '';
      STATE.shortlist = null;
      render();
    });
    root.querySelector('[data-next-guess-round]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.nextGuessRound?.();
      render();
    });

    // Stage 1B: Try-Pick 5
    root.querySelectorAll('[data-tp-yes]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.tryPickRejectKey = '';
        window.TwinIntentEngine?.rateTryPick?.(btn.dataset.tpYes, 'yes');
        STATE.shortlist = null;
        render();
      });
    });
    root.querySelectorAll('[data-tp-open-no]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.tpOpenNo;
        STATE.tryPickRejectKey = STATE.tryPickRejectKey === k ? '' : k;
        STATE.tryPickReasonText = '';
        render();
      });
    });
    root.querySelectorAll('[data-tp-confirm-no]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.tryPickRejectKey = '';
        window.TwinIntentEngine?.rateTryPick?.(btn.dataset.tpConfirmNo, 'no', btn.dataset.tpReason);
        STATE.shortlist = null;
        render();
      });
    });
    root.querySelector('[data-tp-custom-input]')?.addEventListener('input', e => { STATE.tryPickReasonText = e.target.value; });
    root.querySelector('[data-tp-custom-no]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.tpCustomNo;
      const reason = root.querySelector('[data-tp-custom-input]')?.value?.trim() || 'Not a fit';
      STATE.tryPickRejectKey = '';
      STATE.tryPickReasonText = '';
      window.TwinIntentEngine?.rateTryPick?.(k, 'no', reason);
      STATE.shortlist = null;
      render();
    });

    // Stage 2: Reach Out
    root.querySelector('[data-toggle-skipped]')?.addEventListener('click', () => { STATE.showSkipped = !STATE.showSkipped; render(); });
    root.querySelector('[data-toggle-more]')?.addEventListener('click', () => { STATE.showMorePassed = !STATE.showMorePassed; render(); });
    root.querySelectorAll('[data-toggle-fpt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleFpt;
        STATE.openFptKey = STATE.openFptKey === k ? '' : k;
        render();
      });
    });
    root.querySelectorAll('[data-fulfill-edge]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinGraphEngine?.fulfillPromise?.(btn.dataset.fulfillEdge);
        window.TwinIntentEngine?.recomputeCounterfactuals?.();
        STATE.shortlist = null;
        render();
      });
    });
    root.querySelectorAll('[data-p1-sort]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinPlaybookEngine?.setPlaySortMode?.(btn.dataset.p1Sort);
        render();
      });
    });
    root.querySelectorAll('[data-select-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectPlay || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          const k = raw.slice(0, cut);
          const pid = raw.slice(cut + 1);
          window.TwinPlaybookEngine?.selectPlay?.(k, pid);
          delete STATE.draftByKey[k];
          STATE.selectedOptionByKey[k] = 0;
          render();
        }
      });
    });
    root.querySelectorAll('[data-pick-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.pickOpt || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          const k = raw.slice(0, cut);
          const idx = Number(raw.slice(cut + 1)) || 0;
          STATE.selectedOptionByKey[k] = idx;
          delete STATE.draftByKey[k];
          render();
        }
      });
    });
    root.querySelectorAll('[data-draft-input]').forEach(area => {
      const k = area.dataset.draftInput;
      if (STATE.skeletonOriginByKey[k] === undefined) STATE.skeletonOriginByKey[k] = area.value;
      area.addEventListener('input', e => { STATE.draftByKey[k] = e.target.value; });
    });
    root.querySelectorAll('[data-toggle-passport-attach]').forEach(chk => {
      chk.addEventListener('change', () => {
        window.TwinReceptionPassport?.toggleAttachPassport?.();
        render();
      });
    });
    root.querySelectorAll('[data-mark-sent]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.markSent;
        const area = root.querySelector(`[data-draft-input="${CSS.escape(k)}"]`);
        const finalTxt = (area?.value || STATE.draftByKey[k] || '').trim();
        if (finalTxt && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(finalTxt).catch(() => {});
        }
        silentlyLockBet(k);
        if (STATE.skeletonOriginByKey[k] && finalTxt && STATE.skeletonOriginByKey[k] !== finalTxt) {
          window.TwinPlaybookEngine?.recordDraftDiff?.(k, STATE.skeletonOriginByKey[k], finalTxt);
        }
        STATE.sentKeys.add(k);
        render();
      });
    });
    root.querySelectorAll('[data-purge-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.purgePerson;
        window.TwinGraphEngine?.purgePersonData?.(k);
        window.TwinPlaybookEngine?.markDoNotContact?.(k);
        STATE.shortlist = null;
        render();
      });
    });
    root.querySelectorAll('[data-quick-settle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [betId, stageReached, reasonCategory] = String(btn.dataset.quickSettle || '').split(':');
        if (betId) {
          window.TwinLedgerHarness?.settleOutcome?.({ betId, stageReached, actorType: 'human', reasonCategory, note: 'Quiet check-in' });
          render();
        }
      });
    });
    root.querySelectorAll('[data-open-receive]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.activeReceptionKey = btn.dataset.openReceive;
        STATE.stage = 'receive';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Stage 3: Receive
    root.querySelectorAll('[data-switch-rec]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.activeReceptionKey = btn.dataset.switchRec;
        STATE.receptionInput = '';
        render();
      });
    });
    root.querySelectorAll('[data-guest-ctl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.guestCtl || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1));
          render();
        }
      });
    });
    const quickQs = [
      'How did your 40-company cohort audit handle adverse selection?',
      'How does the 21-day pilot tranche work?',
      'What’s your valuation and can you guarantee a 25% IRR?',
      'Who else is investing in this round?'
    ];
    root.querySelectorAll('[data-guest-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQs[Number(btn.dataset.guestQ)];
        const p1 = ensureShortlistReady();
        const activeCand = (p1?.weeklyTop3 || []).find(c => c.key === STATE.activeReceptionKey) || p1?.weeklyTop3?.[0];
        const target = activeCand?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
        if (q) {
          window.TwinReceptionPassport?.askReceptionTwin?.(target.key, q, target);
          render();
        }
      });
    });
    root.querySelector('[data-guest-input]')?.addEventListener('input', e => { STATE.receptionInput = e.target.value; });
    root.querySelector('[data-guest-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const targetKey = e.currentTarget.dataset.guestForm;
      const val = root.querySelector('[data-guest-input]')?.value?.trim();
      if (!val) return;
      STATE.receptionInput = '';
      window.TwinReceptionPassport?.askReceptionTwin?.(targetKey, val);
      render();
    });
    root.querySelectorAll('[data-owner-reply-form]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const raw = String(form.dataset.ownerReplyForm || '');
        const cut = raw.lastIndexOf(':');
        const val = form.querySelector('[data-owner-reply-input]')?.value?.trim();
        if (cut > 0 && val) {
          window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val);
          render();
        }
      });
    });

    // Diagnostics
    root.querySelector('[data-run-eval]')?.addEventListener('click', () => {
      window.TwinLedgerHarness?.runFull40QuestionEval?.({
        graphEngine: window.TwinGraphEngine,
        intentEngine: window.TwinIntentEngine,
        playbookEngine: window.TwinPlaybookEngine
      });
      render();
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    if (!shouldActivate()) return;
    render();
    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.().then(() => {
      if (STATE.stage === 'reachout' || STATE.stage === 'trypick') {
        STATE.shortlist = null;
        render();
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && (STATE.recordModalOpen || STATE.twinModalOpen)) {
        STATE.recordModalOpen = false;
        STATE.twinModalOpen = false;
        render();
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    goStage: stage => { STATE.stage = stage; if (stage === 'reachout' || stage === 'receive') ensureShortlistReady(); render(); },
    getState: () => STATE
  });
})();
