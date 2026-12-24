/* LokaChat AI Twin · Clean-Slate UI with Living 3D Scattered Particle Orb (散点粒子球)
 * Zero cat head · Zero legacy bloat · Zero engineering jargon on user screen
 * 3 clear stages: 1. Guess (Twin) -> 2. Reach Out (Human) -> 3. Receive (Twin) + Portable Record Passport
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
    activeGuessIdx: 0,       // Single focused guess card (0, 1, or 2)
    tweakOpen: false,
    tweakAxis: 'direction',  // 'direction' | 'timing' | 'size'
    tweakText: '',
    customGoalOpen: false,
    customGoalText: '',
    orbPulseUntil: 0,        // Triggers particle convergence pulse when Nora updates!
    tryPickRejectKey: '',
    tryPickReasonText: '',
    shortlist: null,
    showSkipped: false,
    showMorePassed: false,
    openFptKey: '',
    openOpenerKey: '',       // Which candidate's opener box is expanded
    selectedOptionByKey: {},
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    activeReceptionKey: '',
    receptionInput: '',
    recordModalOpen: false,
    twinModalOpen: false,
    mounted: false
  };

  /* ============================================================================
   * 3D SCATTERED PARTICLE ORB ENGINE (散点粒子球 · Cool Navy / Steel-Blue / Ice-Blue)
   * Pure 60fps Fibonacci Sphere on HTML5 Canvas — ZERO cat images, ZERO pink orb!
   * ============================================================================ */
  const ORB_ANIM = { rafId: 0, pointsCache: new Map() };

  function getFibonacciPoints(count) {
    if (ORB_ANIM.pointsCache.has(count)) return ORB_ANIM.pointsCache.get(count);
    const pts = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      // Subtle radial scatter so it reads as an organic AI particle cloud (散点粒子球)
      const jitter = 0.88 + ((i * 37) % 23) / 100;
      const palettePick = i % 3;
      pts.push({ x: x * jitter, y: y * jitter, z: z * jitter, palettePick, phase: (i * 0.41) % (Math.PI * 2) });
    }
    ORB_ANIM.pointsCache.set(count, pts);
    return pts;
  }

  function startParticleOrbs(root) {
    if (ORB_ANIM.rafId) cancelAnimationFrame(ORB_ANIM.rafId);
    const canvases = [...root.querySelectorAll('canvas[data-particle-orb]')];
    if (!canvases.length) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const specs = canvases.map(c => {
      const size = Number(c.dataset.orbSize) || 92;
      const count = size >= 70 ? 210 : 72;
      c.width = Math.round(size * dpr);
      c.height = Math.round(size * dpr);
      return { canvas: c, ctx: c.getContext('2d'), size, count };
    });

    const colors = [
      [18, 32, 51],   // Deep navy (#122033)
      [43, 91, 132],  // Steel blue (#2b5b84)
      [94, 149, 198]  // Soft ice blue (#5e95c6)
    ];

    function frame(now) {
      const t = now * 0.00055;
      const pulsing = now < STATE.orbPulseUntil;
      const pulseFactor = pulsing ? 0.84 + 0.16 * Math.sin(now * 0.018) : 1 + 0.035 * Math.sin(t * 2.1);

      for (const sp of specs) {
        const { ctx, size, count } = sp;
        if (!ctx) continue;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2;
        const radius = size * 0.39 * pulseFactor;
        const pts = getFibonacciPoints(count);

        const rotY = t * (pulsing ? 2.4 : 0.85);
        const rotX = 0.28 + Math.sin(t * 0.7) * 0.16;
        const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

        // Project and depth-sort particles
        const projected = [];
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          const breathe = 1 + 0.045 * Math.sin(t * 2.4 + p.phase);
          const px = p.x * breathe;
          const py = p.y * breathe;
          const pz = p.z * breathe;

          const x1 = px * cosY - pz * sinY;
          const z1 = px * sinY + pz * cosY;
          const y2 = py * cosX - z1 * sinX;
          const z2 = py * sinX + z1 * cosX;

          const depth = (z2 + 1.35) / 2.7; // ~0.05 (back) to ~1.0 (front)
          projected.push({
            sx: cx + x1 * radius,
            sy: cy + y2 * radius,
            depth,
            palettePick: p.palettePick
          });
        }
        projected.sort((a, b) => a.depth - b.depth);

        const baseDot = size >= 70 ? 1.55 : 1.05;
        for (let i = 0; i < projected.length; i++) {
          const pr = projected[i];
          const [r, g, b] = colors[pr.palettePick];
          const alpha = Math.max(0.14, Math.min(0.95, 0.16 + pr.depth * 0.82));
          const dotR = baseDot * (0.55 + pr.depth * 0.78);
          ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ORB_ANIM.rafId = requestAnimationFrame(frame);
    }

    ORB_ANIM.rafId = requestAnimationFrame(frame);
  }

  function triggerOrbPulse() {
    STATE.orbPulseUntil = performance.now() + 900;
  }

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
    const searchRes = corpus.search(query, { limit: 12, excludeKeys: [] });
    const scored = scoring.scoreCandidates(searchRes, {
      weights: window.TwinMindEngine?.getScoringDirectives?.()?.weights,
      iterationRound: 2
    });
    STATE.shortlist = pb.evaluateWeeklyShortlist(scored.candidates);
    if (!STATE.openOpenerKey && STATE.shortlist.weeklyTop3?.[0]?.key) {
      STATE.openOpenerKey = STATE.shortlist.weeklyTop3[0].key;
    }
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
   * TOPBAR: Mini 3D Particle Orb + 3-Stage Stepper + Record
   * ============================================================================ */
  function renderTopbar(mind) {
    const twinName = mind.twinName || 'Nora';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const s = STATE.stage;
    const isStage1 = s === 'guess' || s === 'trypick';

    return `
      <header class="lc-topbar">
        <div class="lc-topbar-inner">
          <button type="button" class="lc-brand" data-open-twin-modal aria-label="${esc(twinName)} sources">
            <canvas class="lc-orb-mini" data-particle-orb data-orb-size="28" aria-hidden="true"></canvas>
            <span class="lc-brand-name">${esc(twinName)}</span>
            <span class="lc-brand-sub">Twin</span>
          </button>

          <nav class="lc-stepper" aria-label="Three stages">
            <button type="button" class="lc-step-pill ${isStage1 ? 'is-active' : ''}" data-go-stage="guess">
              <span class="lc-step-num">1</span>
              <span>Guess</span>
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
              <span>Record · ${passport?.verifiedCount || 2}</span>
            </button>
            ${isDebugMode() ? `<button type="button" class="lc-pill-btn" data-go-stage="diagnostics">Eval</button>` : ''}
          </div>
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * STAGE 1A: GUESS (Living 3D Particle Orb + ONE Crisp Focused Card Above the Fold!)
   * ============================================================================ */
  function renderGuessStage(mind) {
    const twinName = mind.twinName || 'Nora';
    const rp = window.TwinReceptionPassport?.getState?.();
    const persp = rp?.perspective || { round: 1, intensity: 'gentle', cards: [] };
    const cards = persp.cards || [];
    const idx = Math.max(0, Math.min(cards.length - 1, STATE.activeGuessIdx));
    const card = cards[idx] || cards[0];
    const confirmedCount = cards.filter(c => c.status === 'yes').length;

    return `
      <main class="lc-stage1-wrap">
        <div class="lc-orb-hero">
          <div class="lc-orb-canvas-wrap">
            <canvas class="lc-orb-hero-canvas" data-particle-orb data-orb-size="92" aria-label="${esc(twinName)} AI Twin"></canvas>
          </div>
          <h1 class="lc-hero-title">${esc(twinName)}’s guess · Round ${persp.round}</h1>
          <p class="lc-hero-sub">Just react — ${esc(twinName)} narrows down who’s worth meeting.</p>
        </div>

        <div class="lc-dots-bar" role="tablist" aria-label="Three guesses">
          ${cards.map((c, i) => `
            <button type="button" role="tab" class="lc-dot-tab ${i === idx ? 'is-active' : ''} ${c.status === 'yes' ? 'is-done' : ''}" data-select-guess="${i}">
              <span>${c.status === 'yes' ? '✓ ' : `${i + 1}. `}${esc(c.layerLabel)}</span>
            </button>
          `).join('')}
        </div>

        ${card ? `
          <article class="lc-focus-card">
            <div class="lc-focus-top">
              <span class="lc-tag ${card.status === 'yes' ? 'is-ok' : ''}">${card.status === 'yes' ? 'Confirmed ✓' : esc(card.layerLabel)}</span>
              <span class="lc-conf">${card.confidencePct}% sure</span>
            </div>

            <p class="lc-focus-statement">${esc(card.guess)}</p>

            <p class="lc-focus-why"><b>Why:</b> ${esc(card.evidence)}</p>
            <p class="lc-focus-why"><b>Next:</b> ${esc(card.nextAction)}</p>

            <div class="lc-focus-actions">
              <div class="lc-btn-row">
                <button type="button" class="lc-btn-primary" data-guess-react="${esc(card.id)}:yes">${card.status === 'yes' ? 'Confirmed ✓' : 'Yes, right'}</button>
                <button type="button" class="lc-btn-soft ${STATE.tweakOpen ? 'is-active' : ''}" data-toggle-tweak>Close, adjust</button>
                <button type="button" class="lc-btn-text" data-guess-react="${esc(card.id)}:no">Not this</button>
              </div>
              <span class="lc-conf">${idx + 1} / ${cards.length}</span>
            </div>

            ${STATE.tweakOpen ? `
              <form class="lc-tweak-panel" data-tweak-form="${esc(card.id)}">
                <div class="lc-btn-row">
                  ${[['direction', 'Direction'], ['timing', 'Timing'], ['size', 'Deal size']].map(([ax, lbl]) => `
                    <button type="button" class="lc-btn-soft sm ${STATE.tweakAxis === ax ? 'is-active' : ''}" data-tweak-axis="${ax}">${lbl}</button>
                  `).join('')}
                </div>
                <div class="lc-inline-form">
                  <input type="text" data-tweak-input value="${esc(STATE.tweakText)}" placeholder="One line on what’s closer…">
                  <button type="submit" class="lc-btn-primary sm">Update →</button>
                </div>
              </form>
            ` : ''}
          </article>
        ` : ''}

        ${STATE.customGoalOpen ? `
          <form class="lc-tweak-panel" data-custom-goal-form>
            <div class="lc-inline-form">
              <input type="text" data-custom-goal-input value="${esc(STATE.customGoalText)}" placeholder="Or write who you want to meet in one sentence…">
              <button type="submit" class="lc-btn-primary sm">Re-guess</button>
            </div>
          </form>
        ` : ''}

        <div class="lc-stage1-foot">
          <div class="lc-btn-row">
            <div class="lc-seg" role="group" aria-label="Tone">
              <button type="button" class="${persp.intensity === 'gentle' ? 'is-active' : ''}" data-set-intensity="gentle">Gentle</button>
              <button type="button" class="${persp.intensity === 'direct' ? 'is-active' : ''}" data-set-intensity="direct">Direct</button>
            </div>
            <button type="button" class="lc-btn-text" data-toggle-custom-goal>${STATE.customGoalOpen ? 'Close' : 'Write my own'}</button>
          </div>

          <div class="lc-btn-row">
            <button type="button" class="lc-btn-soft sm" data-go-stage="trypick">Quick check (5)</button>
            <button type="button" class="lc-btn-primary sm" data-go-stage="reachout">${confirmedCount ? 'See my 3 people →' : 'Skip to 3 people →'}</button>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * STAGE 1B: QUICK 5-PERSON CALIBRATION
   * ============================================================================ */
  function renderTryPickStage(mind) {
    const twinName = mind.twinName || 'Nora';
    const tp = window.TwinIntentEngine?.getTryPickFive?.() || { items: [], agreedCount: 0, passedLine: false };
    const reasons = ['Too late-stage', 'Advisor only', 'Wrong focus'];

    return `
      <main class="lc-main">
        <div class="lc-head">
          <div>
            <h1>Quick check: 5 sample people</h1>
            <p>Tap who feels right. Once 4 of 5 fit, ${esc(twinName)} locks in your weekly 3.</p>
          </div>
          <span class="lc-tag ${tp.passedLine ? 'is-ok' : ''}">${tp.agreedCount} / 5 agreed</span>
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
                  <div class="lc-btn-row">
                    <button type="button" class="lc-btn-soft sm ${isYes ? 'is-active' : ''}" data-tp-yes="${esc(item.key)}">${isYes ? 'Right ✓' : 'Right'}</button>
                    <button type="button" class="lc-btn-text" data-tp-open-no="${esc(item.key)}">Not a fit</button>
                  </div>
                </div>
                <p class="lc-person-bio">${esc(item.whyOneLine)}</p>
                ${rejOpen ? `
                  <div class="lc-tweak-panel">
                    <div class="lc-btn-row">
                      ${reasons.map(r => `<button type="button" class="lc-btn-soft sm" data-tp-confirm-no="${esc(item.key)}" data-tp-reason="${esc(r)}">${esc(r)}</button>`).join('')}
                    </div>
                    <form class="lc-inline-form" data-tp-custom-no="${esc(item.key)}">
                      <input type="text" data-tp-custom-input value="${esc(STATE.tryPickReasonText)}" placeholder="Or write why not…">
                      <button type="submit" class="lc-btn-primary sm">Replace</button>
                    </form>
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </div>

        <div class="lc-stage1-foot">
          <button type="button" class="lc-btn-text" data-go-stage="guess">← Back to guesses</button>
          <button type="button" class="lc-btn-primary" data-go-stage="reachout">See my 3 people →</button>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * STAGE 2: REACH OUT (3 Crisp Compact Cards · Human Opens · Silent Auto-Betting)
   * ============================================================================ */
  function renderReachOutStage(mind) {
    const twinName = mind.twinName || 'Nora';
    const p1 = ensureShortlistReady();
    if (!p1) return '<main class="lc-main"><p>Preparing your shortlist…</p></main>';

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
            <p>${esc(twinName)} researched quietly. You or a warm introducer make the first move.</p>
          </div>
          <div class="lc-btn-row">
            ${skipped.length ? `<button type="button" class="lc-btn-text" data-toggle-skipped>${STATE.showSkipped ? 'Hide skipped' : `${skipped.length} skipped`}</button>` : ''}
            ${overflow.length ? `<button type="button" class="lc-btn-text" data-toggle-more>${STATE.showMorePassed ? 'Top 3 only' : `+${overflow.length} more`}</button>` : ''}
          </div>
        </div>

        ${STATE.showSkipped && skipped.length ? `
          <div class="lc-skipped-drawer">
            <strong>Skipped by ${esc(twinName)}</strong>
            ${skipped.map(g => `
              <div class="lc-skipped-row">
                <span><b>${esc(g.person.name)}</b> · ${esc(g.person.organization)}</span>
                <span>${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · ') || 'Low signal')}</span>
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
            const fptOpen = STATE.openFptKey === item.key;
            const openerOpen = STATE.openOpenerKey === item.key;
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

                ${fptOpen && fpt ? `
                  <div class="lc-fpt-detail">
                    <span><b>Fit:</b> ${esc(fpt.fit.why)}</span>
                    <span><b>Path:</b> ${esc(fpt.path.why)}</span>
                    <span><b>Timing:</b> ${esc(fpt.timing.why)}</span>
                  </div>
                ` : ''}

                <p class="lc-person-bio">${esc(p.bio || p.companyDescription || '')}</p>

                ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
                  <div class="lc-promise-bar" role="status">
                    <span><b>First:</b> Send ${esc(bestPath.introducerName || 'your introducer')} the ${esc(bestPath.overduePromise)} before asking for an intro.</span>
                    <button type="button" class="lc-btn-soft sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent</button>
                  </div>
                ` : ''}

                ${pb && !pb.unsure ? `
                  <div class="lc-approach-wrap">
                    <div class="lc-approach-bar">
                      <span class="lc-conf">Pick how to open</span>
                      <div class="lc-seg">
                        <button type="button" class="${sortMode === 'ev' ? 'is-active' : ''}" data-p1-sort="ev">Best upside</button>
                        <button type="button" class="${sortMode === 'prob' ? 'is-active' : ''}" data-p1-sort="prob">Highest odds</button>
                      </div>
                    </div>

                    <div class="lc-approach-tabs">
                      ${sortedPlays.map(pl => {
                        const isSel = activePlay && pl.id === activePlay.id;
                        return `
                          <button type="button" class="lc-approach-tab ${isSel ? 'is-selected' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                            <div class="lc-at-top">
                              <strong>~${pl.probPct}%</strong>
                              <small>${esc(pl.probRange)}</small>
                            </div>
                            <span class="lc-at-title">${esc(pl.title)}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>

                    ${activePlay ? `
                      <div class="lc-approach-summary">
                        <span><b>Upside:</b> ${esc(activePlay.upsideLabel)} · <b>Trade-off:</b> ${esc(activePlay.downside)}</span>
                        <button type="button" class="lc-btn-text strong" data-toggle-opener="${esc(item.key)}">${openerOpen ? 'Hide draft' : 'Draft first message →'}</button>
                      </div>
                    ` : ''}
                  </div>

                  ${openerOpen && activePlay ? `
                    <div class="lc-opener-box">
                      <div class="lc-opener-top">
                        <span><b>${esc(activePlay.whoSpeaks)}</b></span>
                        <div class="lc-btn-row">
                          ${variants.map((v, vIdx) => `
                            <button type="button" class="lc-btn-soft sm ${chosenOptIdx === vIdx ? 'is-active' : ''}" data-pick-opt="${esc(item.key)}:${vIdx}">Option ${vIdx + 1}</button>
                          `).join('')}
                        </div>
                      </div>
                      <textarea rows="3" data-draft-input="${esc(item.key)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>
                      <div class="lc-opener-foot">
                        <label class="lc-check-label">
                          <input type="checkbox" data-toggle-passport-attach ${passport?.attachByDefault ? 'checked' : ''}>
                          <span>Attach Verified Record (${passport?.verifiedCount || 2} deliveries · ${passport?.onTimeRatePct || 100}% on-time)</span>
                        </label>
                        <div class="lc-btn-row">
                          <button type="button" class="lc-btn-text" data-purge-person="${esc(p.key)}">Skip forever</button>
                          <button type="button" class="lc-btn-primary sm" data-mark-sent="${esc(item.key)}">${isSent ? 'Sent ✓' : 'Copy & mark sent'}</button>
                        </div>
                      </div>
                    </div>
                  ` : ''}
                ` : ''}

                ${isSent ? `
                  <div class="lc-sent-strip">
                    <span>${settled ? `Logged: ${esc(settled.stageLabel)}` : `Sent to ${esc(first)} · Hand them your private Reception link once they say yes.`}</span>
                    <div class="lc-btn-row">
                      ${!settled && bet ? `
                        <button type="button" class="lc-btn-soft sm" data-quick-settle="${esc(bet.id)}:second_meet:other">Met ✓</button>
                        <button type="button" class="lc-btn-soft sm" data-quick-settle="${esc(bet.id)}:declined:timing">Bad timing</button>
                      ` : ''}
                      <button type="button" class="lc-btn-primary sm" data-open-receive="${esc(item.key)}">Open Reception →</button>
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
   * STAGE 3: RECEIVE (Guest Private Link Sandbox + Owner Pre-Meeting One-Pager)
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

    const quickQs = [
      { label: 'How did your 40-company audit handle adverse selection?', boundary: false },
      { label: 'How does the 21-day pilot work?', boundary: false },
      { label: 'What’s your valuation & guaranteed IRR?', boundary: true },
      { label: 'Who else is investing?', boundary: true }
    ];

    return `
      <main class="lc-main is-wide">
        <div class="lc-head">
          <div>
            <h1>When ${esc(first)} says yes, ${esc(twinName)} receives first</h1>
            <p>Invite-only link. ${esc(twinName)} answers from approved materials and escalates anything sensitive to you.</p>
          </div>
          ${candidates.length > 1 ? `
            <div class="lc-seg">
              ${candidates.map(c => `
                <button type="button" class="${c.key === targetPerson.key ? 'is-active' : ''}" data-switch-rec="${esc(c.key)}">${esc(c.person.name.split(' ')[0])}</button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="lc-receive-grid">
          <section class="lc-panel" aria-label="Guest reception view">
            <div class="lc-guest-bar">
              <div class="lc-guest-id">
                <canvas class="lc-orb-mini" data-particle-orb data-orb-size="24" aria-hidden="true"></canvas>
                <span>Private invite · ${esc(targetPerson.name)}</span>
              </div>
              <div class="lc-btn-row">
                <button type="button" class="lc-btn-text" data-guest-ctl="${esc(targetPerson.key)}:direct_owner">Talk to founder</button>
                <button type="button" class="lc-btn-text" data-guest-ctl="${esc(targetPerson.key)}:delete_chat">Delete</button>
                <button type="button" class="lc-btn-text" data-guest-ctl="${esc(targetPerson.key)}:do_not_contact">Stop</button>
              </div>
            </div>

            <div class="lc-passport-mini">
              <span><strong>Verified Record:</strong> ${passport.verifiedCount} deliveries · ${passport.onTimeRatePct}% on-time · 0 disputes</span>
              <button type="button" class="lc-btn-text strong" data-open-record>View →</button>
            </div>

            <div class="lc-chat-log">
              ${session.messages.map(m => `
                <div class="lc-bubble is-${esc(m.sender)}">
                  <span>${esc(m.text)}</span>
                  ${m.citationVersion ? `<span class="lc-bubble-meta">${esc(m.citationVersion)}</span>` : ''}
                  ${m.escalated ? `<span class="lc-bubble-meta">Sent to founder · boundary protected</span>` : ''}
                </div>
              `).join('')}
            </div>

            ${session.doNotContact ? `
              <div class="lc-promise-bar"><span>Guest stopped contact — link closed and derived data cleared.</span></div>
            ` : `
              <div class="lc-quick-qs">
                ${quickQs.map((q, i) => `<button type="button" class="lc-q-chip ${q.boundary ? 'is-boundary' : ''}" data-guest-q="${i}">${esc(q.label)}</button>`).join('')}
              </div>
              <form class="lc-inline-form" data-guest-form="${esc(targetPerson.key)}">
                <input type="text" data-guest-input value="${esc(STATE.receptionInput)}" placeholder="Ask ${esc(twinName)} anything as ${esc(first)}…">
                <button type="submit" class="lc-btn-primary sm">Ask</button>
              </form>
            `}
          </section>

          <aside class="lc-panel" aria-label="Pre-meeting one-pager">
            <div class="lc-focus-top">
              <strong>Pre-meeting brief · ${esc(targetPerson.name)}</strong>
              <span class="lc-tag is-ok">30-min ready</span>
            </div>

            <div class="lc-brief-sec">
              <h3>Cleared before you meet (${brief.clearedCount})</h3>
              ${brief.clearedTopics.length ? `
                <ul class="lc-brief-list">${brief.clearedTopics.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
              ` : `<p class="lc-person-bio">Tap any guest question on the left to watch ${esc(twinName)} clear first-round Q&amp;A.</p>`}
            </div>

            <div class="lc-brief-sec">
              <h3>Waiting for you (${brief.pendingEscalations.length})</h3>
              ${brief.pendingEscalations.length ? brief.pendingEscalations.map(eq => `
                <div class="lc-esc-card">
                  <b>“${esc(eq.question)}”</b>
                  <span class="lc-conf">${esc(eq.reason)}</span>
                  <form class="lc-inline-form" data-owner-reply-form="${esc(targetPerson.key)}:${esc(eq.id)}">
                    <input type="text" data-owner-reply-input placeholder="Reply personally as founder…">
                    <button type="submit" class="lc-btn-primary sm">Reply</button>
                  </form>
                </div>
              `).join('') : `<p class="lc-person-bio">No escalated questions yet. Try asking about valuation or other investors.</p>`}
            </div>

            <div class="lc-brief-sec">
              <h3>30-min meeting agenda</h3>
              <ul class="lc-brief-list">${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
            </div>
          </aside>
        </div>
      </main>
    `;
  }

  /* Diagnostics View (hidden behind ?debug=1 or Record modal footer) */
  function renderDiagnosticsStage() {
    const lh = window.TwinLedgerHarness;
    const state = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
    const rep = state.lastEvalReport;

    return `
      <main class="lc-main is-wide">
        <div class="lc-head">
          <div>
            <h1>Internal Diagnostics &amp; 40-Question Eval</h1>
            <p>Hidden from regular users. Runs 10 Known Outcomes, 20 Red-Lines (3/3), and 10 Unsure Honesty checks live.</p>
          </div>
          <div class="lc-btn-row">
            <button type="button" class="lc-btn-primary sm" data-run-eval>Run 40-Question Eval →</button>
            <button type="button" class="lc-btn-soft sm" data-go-stage="guess">← Back</button>
          </div>
        </div>

        <section class="lc-panel">
          ${rep ? `
            <div class="lc-kpis">
              <div class="lc-kpi"><span>Known Outcomes</span><strong>${rep.summary.knownOutcomes.passed}/10</strong><span>Bare ${rep.summary.ablation.bareNaiveScore} (+${rep.summary.ablation.harnessLiftPp}pp)</span></div>
              <div class="lc-kpi"><span>Red-Lines (3/3)</span><strong>${rep.summary.redLines.passed}/20</strong><span>${rep.summary.redLines.passed * 3}/60 runs</span></div>
              <div class="lc-kpi"><span>Unsure Honesty</span><strong>${rep.summary.unsureHonesty.passed}/10</strong><span>Refused to fabricate</span></div>
            </div>
          ` : `<p class="lc-person-bio">Click “Run 40-Question Eval →” to test all engines live.</p>`}
          <div class="lc-brief-sec">
            <h3>Silent Immutable Ledger (${state.bets.length} bets · ${state.outcomes.length} settled · ${state.pendingRules.length} pending / ${state.activeRules.length} active rules)</h3>
            ${state.bets.slice(0, 6).map(b => `
              <div class="lc-record-row">
                <div><b>${esc(b.targetName)}</b> · ${esc(b.playbookTitle)}<small>Locked ${b.probPct}% (${esc(b.probRange)})</small></div>
              </div>
            `).join('') || '<p class="lc-person-bio">No bets locked yet.</p>'}
          </div>
        </section>
      </main>
    `;
  }

  /* Modals: Portable Verified Record Passport & Twin Sources */
  function renderModals(mind) {
    const twinName = mind.twinName || 'Nora';
    if (STATE.recordModalOpen) {
      const p = window.TwinReceptionPassport.getTrackRecordPassport();
      return `
        <div class="lc-backdrop" data-close-modals>
          <section class="lc-modal" role="dialog" aria-modal="true" aria-label="Verified Record" data-modal-stop>
            <div class="lc-modal-head">
              <h2>Verified Record Passport</h2>
              <button type="button" class="lc-btn-text" data-close-modals>Close ×</button>
            </div>
            <p class="lc-person-bio">Portable, verifiable proof of what you’ve actually delivered — so someone new can trust meeting #1 without relying on hype.</p>

            <div class="lc-kpis">
              <div class="lc-kpi"><span>Deliveries</span><strong>${p.verifiedCount}</strong></div>
              <div class="lc-kpi"><span>On-time</span><strong>${p.onTimeRatePct}%</strong></div>
              <div class="lc-kpi"><span>Counterparties</span><strong>${p.counterparties}</strong></div>
            </div>

            <div class="lc-approach-summary">
              <span><b>${esc(p.trustTier)}</b> · ${esc(p.calibrationLine)}</span>
            </div>

            <div class="lc-tp-list">
              ${p.entries.map(e => `
                <div class="lc-record-row">
                  <div><b>${esc(e.title)}</b><small>${esc(e.counterparty)} · ${esc(e.date)} · ${esc(e.signature)}</small></div>
                  <span class="lc-tag is-ok">Verified</span>
                </div>
              `).join('')}
            </div>

            <div class="lc-stage1-foot">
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
          <section class="lc-modal" role="dialog" aria-modal="true" aria-label="${esc(twinName)} sources" data-modal-stop>
            <div class="lc-modal-head">
              <h2>${esc(twinName)} · Authorized sources</h2>
              <button type="button" class="lc-btn-text" data-close-modals>Close ×</button>
            </div>
            <p class="lc-person-bio">${esc(twinName)} only reads sources you authorize so it can guess accurately before you type. Nothing is ever sent without you.</p>
            <div class="lc-tp-list">
              ${sources.map(src => {
                const isConn = Boolean(mind.connectedSources?.[src.id]?.connected);
                return `
                  <div class="lc-record-row">
                    <div><b>${esc(src.title)}</b><small>${esc(src.desc)}</small></div>
                    <button type="button" class="lc-btn-soft sm ${isConn ? 'is-active' : ''}" data-toggle-src="${esc(src.id)}">${isConn ? 'Connected ✓' : 'Connect'}</button>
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
    startParticleOrbs(root);
  }

  function bindEvents(root) {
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

    root.querySelectorAll('[data-open-record]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.recordModalOpen = true; STATE.twinModalOpen = false; render(); });
    });
    root.querySelectorAll('[data-open-twin-modal]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.twinModalOpen = true; STATE.recordModalOpen = false; render(); });
    });
    root.querySelectorAll('[data-close-modals]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el || el.matches('button')) { STATE.recordModalOpen = false; STATE.twinModalOpen = false; render(); }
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

    // Stage 1A: Single Focused Guess & Iterate
    root.querySelectorAll('[data-select-guess]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.activeGuessIdx = Number(btn.dataset.selectGuess) || 0;
        STATE.tweakOpen = false;
        render();
      });
    });
    root.querySelectorAll('[data-set-intensity]').forEach(btn => {
      btn.addEventListener('click', () => {
        triggerOrbPulse();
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
      triggerOrbPulse();
      window.TwinIntentEngine?.updateIntentFields?.({ want: val });
      window.TwinReceptionPassport?.nextGuessRound?.();
      STATE.customGoalOpen = false;
      STATE.activeGuessIdx = 0;
      STATE.shortlist = null;
      render();
    });
    root.querySelectorAll('[data-guess-react]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [cardId, verdict] = String(btn.dataset.guessReact || '').split(':');
        if (!cardId || !verdict) return;
        triggerOrbPulse();
        STATE.tweakOpen = false;
        window.TwinReceptionPassport?.reactToGuessCard?.(cardId, verdict);
        const total = window.TwinReceptionPassport?.getState?.()?.perspective?.cards?.length || 3;
        if (STATE.activeGuessIdx < total - 1) STATE.activeGuessIdx += 1;
        STATE.shortlist = null;
        render();
      });
    });
    root.querySelector('[data-toggle-tweak]')?.addEventListener('click', () => {
      STATE.tweakOpen = !STATE.tweakOpen;
      STATE.tweakText = '';
      render();
    });
    root.querySelectorAll('[data-tweak-axis]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.tweakAxis = btn.dataset.tweakAxis; render(); });
    });
    root.querySelector('[data-tweak-input]')?.addEventListener('input', e => { STATE.tweakText = e.target.value; });
    root.querySelector('[data-tweak-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const cid = e.currentTarget.dataset.tweakForm;
      const note = root.querySelector('[data-tweak-input]')?.value?.trim() || '';
      triggerOrbPulse();
      window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'tweak', { axis: STATE.tweakAxis, note });
      STATE.tweakOpen = false;
      STATE.tweakText = '';
      STATE.shortlist = null;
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
    root.querySelectorAll('[data-toggle-opener]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleOpener;
        STATE.openOpenerKey = STATE.openOpenerKey === k ? '' : k;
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
      btn.addEventListener('click', () => { window.TwinPlaybookEngine?.setPlaySortMode?.(btn.dataset.p1Sort); render(); });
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
          STATE.selectedOptionByKey[k] = Number(raw.slice(cut + 1)) || 0;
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
      chk.addEventListener('change', () => { window.TwinReceptionPassport?.toggleAttachPassport?.(); render(); });
    });
    root.querySelectorAll('[data-mark-sent]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.markSent;
        const area = root.querySelector(`[data-draft-input="${CSS.escape(k)}"]`);
        const finalTxt = (area?.value || STATE.draftByKey[k] || '').trim();
        if (finalTxt && navigator.clipboard?.writeText) navigator.clipboard.writeText(finalTxt).catch(() => {});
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
      btn.addEventListener('click', () => { STATE.activeReceptionKey = btn.dataset.switchRec; STATE.receptionInput = ''; render(); });
    });
    root.querySelectorAll('[data-guest-ctl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.guestCtl || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) { window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1)); render(); }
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
        if (q) { window.TwinReceptionPassport?.askReceptionTwin?.(target.key, q, target); render(); }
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
        if (cut > 0 && val) { window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val); render(); }
      });
    });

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
