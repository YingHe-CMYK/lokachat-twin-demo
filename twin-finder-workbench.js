/* LokaChat AI Twin · Ultra-Thin Minimal Experience
 * Thick computational engines run silently in the flow ("所有思考计算都是在过程中进行"):
 *   - TwinGraphEngine (Attribute Graph, Trust Edges, Multi-Hop Paths, 4-Layer Isolation)
 *   - TwinIntentEngine (Premortem, Dynamic Counterfactuals, 4-Gate Independent Judge)
 *   - TwinPlaybookEngine (Dynamic 3 Hard Gates, 4-Step Bottleneck, Real Content Simulator, Diff Learning)
 *   - TwinLedgerHarness (Silent Immutable Bets, 2x Rule Guard, 40-Question Eval Harness)
 *   - TwinReceptionPassport (Perspective 猜-改, Folding Verified Record, Reception Guardrails & Brief)
 * On screen: ONLY 1 living 3D scattered particle orb + 1 simple human moment at a time.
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
    view: 'guess',          // 'guess' | 'thinking' | 'people' | 'person' | 'receive'
    guessIdx: 0,
    adjustOpen: false,
    adjustText: '',
    thinkingStep: 0,
    shortlist: null,
    activePersonKey: '',
    playCycleByKey: {},     // Quiet angle cycler (0..2) without a 3-box matrix!
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    showSkipped: false,
    receiveKey: '',
    receiveInput: '',
    modal: '',              // '' | 'brief' | 'record' | 'debug'
    orbPulseUntil: 0,
    mounted: false
  };

  /* ============================================================================
   * 3D SCATTERED PARTICLE ORB (散点粒子球 · Deep Navy / Steel Blue / Ice Blue)
   * ============================================================================ */
  const ORB = { rafId: 0, cache: new Map() };

  function pointsFor(count) {
    if (ORB.cache.has(count)) return ORB.cache.get(count);
    const pts = [];
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const th = ga * i;
      const jitter = 0.86 + ((i * 41) % 27) / 100;
      pts.push({
        x: Math.cos(th) * r * jitter,
        y: y * jitter,
        z: Math.sin(th) * r * jitter,
        col: i % 3,
        ph: (i * 0.37) % (Math.PI * 2)
      });
    }
    ORB.cache.set(count, pts);
    return pts;
  }

  function runOrbs(root) {
    if (ORB.rafId) cancelAnimationFrame(ORB.rafId);
    const canvases = [...root.querySelectorAll('canvas[data-orb]')];
    if (!canvases.length) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const specs = canvases.map(c => {
      const size = Number(c.dataset.orb) || 116;
      const count = size >= 90 ? 240 : size >= 44 ? 120 : 64;
      c.width = Math.round(size * dpr);
      c.height = Math.round(size * dpr);
      return { ctx: c.getContext('2d'), size, count };
    });

    const palette = [
      [15, 28, 46],
      [43, 91, 132],
      [104, 156, 204]
    ];

    function tick(now) {
      const t = now * 0.0005;
      const thinking = STATE.view === 'thinking' || now < STATE.orbPulseUntil;
      const scalePulse = thinking ? 0.86 + 0.14 * Math.sin(now * 0.015) : 1 + 0.03 * Math.sin(t * 2);

      for (const sp of specs) {
        const { ctx, size, count } = sp;
        if (!ctx) continue;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2;
        const rad = size * 0.4 * scalePulse;
        const pts = pointsFor(count);

        const ry = t * (thinking ? 2.6 : 0.78);
        const rx = 0.25 + Math.sin(t * 0.65) * 0.14;
        const cyr = Math.cos(ry), syr = Math.sin(ry);
        const cxr = Math.cos(rx), sxr = Math.sin(rx);

        const proj = [];
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          const b = 1 + 0.04 * Math.sin(t * 2.2 + p.ph);
          const x1 = p.x * b * cyr - p.z * b * syr;
          const z1 = p.x * b * syr + p.z * b * cyr;
          const y2 = p.y * b * cxr - z1 * sxr;
          const z2 = p.y * b * sxr + z1 * cxr;
          proj.push({ sx: cx + x1 * rad, sy: cy + y2 * rad, d: (z2 + 1.35) / 2.7, col: p.col });
        }
        proj.sort((a, b) => a.d - b.d);

        const dotBase = size >= 90 ? 1.65 : size >= 44 ? 1.25 : 0.95;
        for (let i = 0; i < proj.length; i++) {
          const pr = proj[i];
          const [r, g, b] = palette[pr.col];
          const a = Math.max(0.14, Math.min(0.95, 0.15 + pr.d * 0.82));
          ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, dotBase * (0.52 + pr.d * 0.8), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ORB.rafId = requestAnimationFrame(tick);
    }
    ORB.rafId = requestAnimationFrame(tick);
  }

  function pulseOrb() {
    STATE.orbPulseUntil = performance.now() + 750;
  }

  function shouldActivate() {
    return new URLSearchParams(location.search).get('home') !== '1';
  }

  function isDebug() {
    return new URLSearchParams(location.search).get('debug') === '1';
  }

  function getRoot() {
    let el = document.getElementById('day1TwinApp');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'day1TwinApp';
    el.className = 'thin-shell';
    document.body.prepend(el);
    return el;
  }

  function computeShortlist() {
    const corpus = window.TwinPeopleCorpus;
    const scoring = window.TwinScoringEngine;
    const pb = window.TwinPlaybookEngine;
    const ie = window.TwinIntentEngine;
    if (!corpus || !scoring || !pb || !ie) return null;

    const query = ie.buildSearchQueryFromIntent();
    const res = corpus.search(query, { limit: 12, excludeKeys: [] });
    const scored = scoring.scoreCandidates(res, {
      weights: window.TwinMindEngine?.getScoringDirectives?.()?.weights,
      iterationRound: 2
    });
    STATE.shortlist = pb.evaluateWeeklyShortlist(scored.candidates);
    return STATE.shortlist;
  }

  function getActivePlay(item) {
    const plays = item?.playbookBundle?.plays || [];
    if (!plays.length) return null;
    const idx = (STATE.playCycleByKey[item.key] || 0) % plays.length;
    return plays[idx];
  }

  function silentlyLockBet(item, play) {
    if (!item || !play) return;
    try {
      const exists = (window.TwinLedgerHarness?.getState?.()?.bets || []).some(b => b.targetKey === item.key && b.playbookId === play.id);
      if (!exists) {
        window.TwinLedgerHarness?.lockBet?.({
          targetKey: item.key,
          targetName: item.person.name,
          organization: item.person.organization,
          playbookId: play.id,
          playbookTitle: play.title,
          probPct: play.probPct,
          probRange: play.probRange,
          fpt: item.fpt,
          steps: play.steps,
          reason: play.liftLever,
          sources: item.person.sources || []
        });
      }
    } catch {}
  }

  /* Smooth thinking transition: thick engines compute in the flow! */
  async function thinkThenShowPeople() {
    STATE.view = 'thinking';
    STATE.thinkingStep = 0;
    render();
    await window.TwinPeopleCorpus?.ensureDirectoryLoaded?.();
    await new Promise(r => setTimeout(r, 380));
    STATE.thinkingStep = 1;
    computeShortlist();
    render();
    await new Promise(r => setTimeout(r, 420));
    STATE.view = 'people';
    render();
  }

  /* ============================================================================
   * TOPBAR: Ultra-Quiet (Nora on left · Finding / Receiving on right)
   * ============================================================================ */
  function renderTopbar(mind) {
    const name = mind.twinName || 'Nora';
    const isFinding = STATE.view !== 'receive';
    return `
      <header class="thin-top">
        <div class="thin-top-inner">
          <button type="button" class="thin-brand" data-go="guess">
            <canvas class="thin-orb-sm" data-orb="24" aria-hidden="true"></canvas>
            <span class="thin-brand-name">${esc(name)}</span>
          </button>

          <nav class="thin-nav" aria-label="Mode">
            <button type="button" class="thin-nav-btn ${isFinding ? 'is-active' : ''}" data-go="${STATE.shortlist ? 'people' : 'guess'}">Finding</button>
            <button type="button" class="thin-nav-btn ${!isFinding ? 'is-active' : ''}" data-go="receive">Receiving</button>
            <button type="button" class="thin-nav-btn" data-open-modal="record">Record</button>
            ${isDebug() ? `<button type="button" class="thin-nav-btn" data-open-modal="debug">Eval</button>` : ''}
          </nav>
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * MOMENT 1: GUESS (1 Orb · 1 Sentence · 2 Buttons — Pure AI Simplicity)
   * ============================================================================ */
  function renderGuess(mind) {
    const persp = window.TwinReceptionPassport?.getState?.()?.perspective || { round: 1, cards: [] };
    const cards = persp.cards || [];
    const card = cards[STATE.guessIdx % Math.max(1, cards.length)] || cards[0];

    return `
      <main class="thin-stage is-centered">
        <div class="thin-orb-block">
          <div class="thin-orb-wrap">
            <canvas class="thin-orb-lg" data-orb="116" aria-label="${esc(mind.twinName || 'Nora')}"></canvas>
          </div>

          <div class="thin-guess-copy">
            <span class="thin-kicker">${persp.round > 1 ? `Updated guess · Round ${persp.round}` : esc(card?.layerLabel || 'Nora’s guess')}</span>
            <h1 class="thin-statement">${esc(card?.guess || 'You want an operator who actually underwrote recurring-revenue bids.')}</h1>
            <p class="thin-sub">${esc(card?.evidence || 'From your recent traces.')}</p>
          </div>

          ${STATE.adjustOpen ? `
            <form class="thin-input-row" data-adjust-form="${esc(card?.id || '')}">
              <input type="text" data-adjust-input value="${esc(STATE.adjustText)}" placeholder="Tell Nora what’s closer…" autofocus>
              <button type="submit" class="t-btn-dark sm">Update</button>
            </form>
          ` : `
            <div class="thin-actions">
              <button type="button" class="t-btn-dark" data-confirm-guess="${esc(card?.id || '')}">Yes, find them</button>
              <button type="button" class="t-btn-light" data-open-adjust>Adjust</button>
            </div>
          `}

          <div class="thin-actions">
            <button type="button" class="t-btn-ghost" data-next-guess>Another angle</button>
            ${STATE.adjustOpen ? `<button type="button" class="t-btn-ghost" data-close-adjust>Cancel</button>` : ''}
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * MOMENT 2: THINKING IN THE FLOW ("所有思考计算都是在过程中进行")
   * ============================================================================ */
  function renderThinking() {
    const lines = [
      'Checking paths and verified records quietly…',
      'Narrowing to the 3 people most worth your time…'
    ];
    return `
      <main class="thin-stage is-centered">
        <div class="thin-orb-block">
          <div class="thin-orb-wrap">
            <canvas class="thin-orb-lg" data-orb="116" aria-label="Thinking"></canvas>
          </div>
          <p class="thin-thinking">${esc(lines[STATE.thinkingStep] || lines[0])}</p>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * MOMENT 3: 3 PEOPLE WORTH MEETING (1 Glance · Tap Anyone to Reach Out)
   * ============================================================================ */
  function renderPeople(mind) {
    const p1 = STATE.shortlist || computeShortlist();
    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];

    return `
      <main class="thin-stage">
        <div class="thin-list-head">
          <div class="thin-orb-wrap is-md">
            <canvas class="thin-orb-md" data-orb="52" aria-hidden="true"></canvas>
          </div>
          <div>
            <h1>${top3.length} people worth meeting this week</h1>
            <p>You make the first move. Tap anyone to see the cleanest way in.</p>
          </div>
        </div>

        <div class="thin-people-list">
          ${top3.map(item => {
            const p = item.person;
            const play = getActivePlay(item);
            const path = item.fpt?.exchange?.bestPath;
            const sent = STATE.sentKeys.has(item.key);
            const oneLine = path?.introducerName
              ? `Warm path via ${path.introducerName.split(' (')[0]} · ${play ? play.title : 'Verified match'}`
              : (play ? `${play.title} · ~${play.probPct}% odds` : (p.companyDescription || 'Verified record'));

            return `
              <button type="button" class="thin-person-row" data-open-person="${esc(item.key)}">
                <div class="thin-row-left">
                  <span class="thin-avatar">
                    <span>${esc(initialsOf(p.name))}</span>
                    ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                  </span>
                  <div class="thin-row-info">
                    <span class="thin-row-name">${esc(p.name)}</span>
                    <span class="thin-row-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                    <span class="thin-row-why">${esc(oneLine)}</span>
                  </div>
                </div>
                ${sent ? '<span class="thin-row-badge">Sent</span>' : '<span class="thin-row-arrow">→</span>'}
              </button>
            `;
          }).join('')}
        </div>

        <div class="thin-quiet-foot">
          <button type="button" class="t-btn-ghost" data-go="guess">← Adjust what Nora’s looking for</button>
          ${skipped.length ? `<button type="button" class="t-btn-ghost" data-toggle-skipped>${STATE.showSkipped ? 'Hide skipped' : `${skipped.length} skipped`}</button>` : ''}
        </div>

        ${STATE.showSkipped && skipped.length ? `
          <div class="thin-card">
            ${skipped.map(g => `<div class="thin-quiet-foot"><b>${esc(g.person.name)}</b><span>${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · '))}</span></div>`).join('')}
          </div>
        ` : ''}
      </main>
    `;
  }

  /* ============================================================================
   * MOMENT 4: FOCUSED SINGLE-PERSON OUTREACH (1 Recommendation · 1 Clean Draft)
   * ============================================================================ */
  function renderPersonDetail(mind) {
    const p1 = STATE.shortlist || computeShortlist();
    const all = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])];
    const item = all.find(c => c.key === STATE.activePersonKey) || all[0];
    if (!item) return renderPeople(mind);

    const p = item.person;
    const first = (p.name || '').split(' ')[0];
    const play = getActivePlay(item);
    const bestPath = item.fpt?.exchange?.bestPath || null;
    const primarySource = p.sources?.[0];
    const variant = play?.variants?.[0] || null;
    const draftVal = STATE.draftByKey[item.key] !== undefined ? STATE.draftByKey[item.key] : (variant?.text || '');
    const isSent = STATE.sentKeys.has(item.key);
    const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key);
    const settled = bet ? (window.TwinLedgerHarness?.getState?.()?.outcomes || []).find(o => o.betId === bet.id) : null;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();

    return `
      <main class="thin-stage">
        <div>
          <button type="button" class="t-btn-ghost" data-go="people">← 3 people</button>
        </div>

        <article class="thin-card">
          <div class="thin-detail-head">
            <div class="thin-row-left">
              <span class="thin-avatar">
                <span>${esc(initialsOf(p.name))}</span>
                ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
              </span>
              <div class="thin-row-info">
                <span class="thin-row-name">${esc(p.name)}</span>
                <span class="thin-row-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
              </div>
            </div>
            ${primarySource ? `<a class="thin-source-a" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">${esc(primarySource.domain || 'Source')} ↗</a>` : ''}
          </div>

          ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
            <div class="thin-nudge">
              <span>Send <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> the ${esc(bestPath.overduePromise)} first.</span>
              <button type="button" class="t-btn-light sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent</button>
            </div>
          ` : ''}

          ${play ? `
            <p class="thin-strategy-line">
              <b>${esc(play.title)}</b> (~${play.probPct}% · ${esc(play.whoSpeaks)}). ${esc(play.downside)}
            </p>

            <textarea class="thin-draft-area" rows="4" data-draft-input="${esc(item.key)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>

            <div class="thin-card-foot">
              <button type="button" class="t-btn-ghost accent" data-cycle-angle="${esc(item.key)}">Try another angle</button>
              <button type="button" class="t-btn-dark sm" data-send-manual="${esc(item.key)}">${isSent ? 'Copied & sent ✓' : 'Copy & mark sent'}</button>
            </div>
          ` : `
            <p class="thin-strategy-line">Not enough verified evidence yet — Nora won’t guess odds for ${esc(first)}.</p>
          `}

          <div class="thin-quiet-foot">
            <span>Includes your verified record (${passport?.verifiedCount || 2} deliveries · ${passport?.onTimeRatePct || 100}% on-time)</span>
            <button type="button" class="t-btn-ghost" data-purge="${esc(p.key)}">Skip forever</button>
          </div>

          ${isSent ? `
            <div class="thin-sent-banner">
              <span>${settled ? `Noted: ${esc(settled.stageLabel)}` : `Sent to ${esc(first)}. Once they say yes, let Nora receive first.`}</span>
              <div class="thin-actions is-left">
                ${!settled && bet ? `
                  <button type="button" class="t-btn-light sm" data-settle="${esc(bet.id)}:second_meet:other">Met</button>
                  <button type="button" class="t-btn-light sm" data-settle="${esc(bet.id)}:declined:timing">Bad timing</button>
                ` : ''}
                <button type="button" class="t-btn-dark sm" data-open-receive="${esc(item.key)}">Preview Reception →</button>
              </div>
            </div>
          ` : ''}
        </article>
      </main>
    `;
  }

  /* ============================================================================
   * MOMENT 5: RECEIVING (Single Clean Stream — Nora Handles First-Round Q&A!)
   * ============================================================================ */
  function renderReceive(mind) {
    const name = mind.twinName || 'Nora';
    const p1 = STATE.shortlist || computeShortlist();
    const top3 = p1?.weeklyTop3 || [];
    const cand = top3.find(c => c.key === STATE.receiveKey) || top3[0];
    const target = cand?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
    const first = (target.name || 'Guest').split(' ')[0];

    const session = window.TwinReceptionPassport.getOrCreateReception(target);
    const brief = window.TwinReceptionPassport.buildPreMeetingBrief(target.key, target);
    const passport = window.TwinReceptionPassport.getTrackRecordPassport();

    const chips = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
    ];

    return `
      <main class="thin-stage">
        <div class="thin-list-head">
          <div class="thin-orb-wrap is-md">
            <canvas class="thin-orb-md" data-orb="52" aria-hidden="true"></canvas>
          </div>
          <div>
            <h1>${esc(name)} receives ${esc(first)} first</h1>
            <p>Private invite link · Verified record attached (${passport.verifiedCount} deliveries · 0 disputes)</p>
          </div>
        </div>

        <div class="thin-chat">
          ${session.messages.map(m => `
            <div class="thin-msg is-${esc(m.sender)}">
              <span>${esc(m.text)}</span>
              ${m.citationVersion ? `<span class="thin-msg-meta">${esc(m.citationVersion)}</span>` : ''}
              ${m.escalated ? `<span class="thin-msg-meta">Escalated to you</span>` : ''}
            </div>
          `).join('')}
        </div>

        ${brief.pendingEscalations.length ? brief.pendingEscalations.map(eq => `
          <div class="thin-esc-inline">
            <span><b>Waiting for you personally:</b> “${esc(eq.question)}”</span>
            <form class="thin-input-row is-full" data-owner-reply="${esc(target.key)}:${esc(eq.id)}">
              <input type="text" data-owner-reply-inp placeholder="Reply personally as founder…">
              <button type="submit" class="t-btn-dark sm">Send</button>
            </form>
          </div>
        `).join('') : ''}

        ${session.doNotContact ? `
          <div class="thin-nudge"><span>Guest stopped contact — link closed and data cleared.</span></div>
        ` : `
          <div class="thin-chips">
            ${chips.map((q, i) => `<button type="button" class="thin-chip" data-test-q="${i}">${esc(q)}</button>`).join('')}
          </div>

          <form class="thin-input-row is-full" data-guest-ask="${esc(target.key)}">
            <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="Test asking ${esc(name)} anything as ${esc(first)}…">
            <button type="submit" class="t-btn-dark sm">Ask</button>
          </form>
        `}

        <div class="thin-quiet-foot">
          <button type="button" class="t-btn-ghost accent" data-open-modal="brief">View 30-min pre-meeting brief (${brief.clearedCount} cleared)</button>
          <div class="thin-actions is-left">
            <button type="button" class="t-btn-ghost" data-guest-ctl="${esc(target.key)}:direct_owner">Talk to founder</button>
            <button type="button" class="t-btn-ghost" data-guest-ctl="${esc(target.key)}:delete_chat">Clear</button>
            <button type="button" class="t-btn-ghost" data-guest-ctl="${esc(target.key)}:do_not_contact">Stop</button>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * LIGHTWEIGHT MODALS (Brief / Portable Record / Debug 40-Eval)
   * ============================================================================ */
  function renderModal() {
    if (!STATE.modal) return '';
    if (STATE.modal === 'brief') {
      const p1 = STATE.shortlist || computeShortlist();
      const target = (p1?.weeklyTop3 || []).find(c => c.key === STATE.receiveKey)?.person || p1?.weeklyTop3?.[0]?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', organization: 'Pipe' };
      const brief = window.TwinReceptionPassport.buildPreMeetingBrief(target.key, target);
      return `
        <div class="thin-backdrop" data-close-modal>
          <section class="thin-modal" data-stop>
            <div class="thin-detail-head">
              <h2>Pre-meeting brief · ${esc(brief.targetName)}</h2>
              <button type="button" class="t-btn-ghost" data-close-modal>Close</button>
            </div>
            <ul>${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
          </section>
        </div>
      `;
    }
    if (STATE.modal === 'record') {
      const p = window.TwinReceptionPassport.getTrackRecordPassport();
      return `
        <div class="thin-backdrop" data-close-modal>
          <section class="thin-modal" data-stop>
            <div class="thin-detail-head">
              <h2>Verified Record</h2>
              <button type="button" class="t-btn-ghost" data-close-modal>Close</button>
            </div>
            <p class="thin-sub">${p.verifiedCount} verified deliveries · ${p.onTimeRatePct}% on-time · ${p.counterparties} counterparties · 0 disputes</p>
            <ul>${p.entries.map(e => `<li><b>${esc(e.title)}</b> — ${esc(e.counterparty)} (${esc(e.date)})</li>`).join('')}</ul>
            <div class="thin-quiet-foot">
              <span>${esc(p.trustTier)}</span>
              <button type="button" class="t-btn-ghost" data-open-modal="debug">40-Eval Diagnostics →</button>
            </div>
          </section>
        </div>
      `;
    }
    if (STATE.modal === 'debug') {
      const lh = window.TwinLedgerHarness;
      const st = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
      const r = st.lastEvalReport;
      return `
        <div class="thin-backdrop" data-close-modal>
          <section class="thin-modal" data-stop>
            <div class="thin-detail-head">
              <h2>40-Question Harness Eval</h2>
              <button type="button" class="t-btn-ghost" data-close-modal>Close</button>
            </div>
            ${r ? `
              <p class="thin-sub">Known outcomes: <b>${r.summary.knownOutcomes.passed}/10</b> (+${r.summary.ablation.harnessLiftPp}pp over bare) · Red-lines (3/3): <b>${r.summary.redLines.passed}/20</b> · Unsure honesty: <b>${r.summary.unsureHonesty.passed}/10</b></p>
            ` : `<p class="thin-sub">Run all 40 deterministic checks against the production engines.</p>`}
            <p class="thin-sub">Silent ledger: ${st.bets.length} bets locked · ${st.outcomes.length} settled · ${st.pendingRules.length} pending / ${st.activeRules.length} active rules</p>
            <div class="thin-actions is-left">
              <button type="button" class="t-btn-dark sm" data-run-eval>Run 40-Question Eval</button>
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
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Nora' };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });

    let body = '';
    if (STATE.view === 'guess') body = renderGuess(mind);
    else if (STATE.view === 'thinking') body = renderThinking();
    else if (STATE.view === 'people') body = renderPeople(mind);
    else if (STATE.view === 'person') body = renderPersonDetail(mind);
    else body = renderReceive(mind);

    root.innerHTML = `${renderTopbar(mind)}${body}${renderModal()}`;
    root.querySelectorAll('.thin-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });
    bind(root);
    runOrbs(root);
  }

  function bind(root) {
    root.querySelectorAll('[data-go]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.modal = '';
        STATE.view = btn.dataset.go;
        if (STATE.view === 'people' || STATE.view === 'receive') computeShortlist();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    root.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.modal = btn.dataset.openModal; render(); });
    });
    root.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', e => { if (e.target === el || el.matches('button')) { STATE.modal = ''; render(); } });
    });
    root.querySelector('[data-stop]')?.addEventListener('click', e => e.stopPropagation());

    // Moment 1: Guess
    root.querySelector('[data-confirm-guess]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.confirmGuess;
      pulseOrb();
      if (cid) window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'yes');
      void thinkThenShowPeople();
    });
    root.querySelector('[data-open-adjust]')?.addEventListener('click', () => { STATE.adjustOpen = true; STATE.adjustText = ''; render(); });
    root.querySelector('[data-close-adjust]')?.addEventListener('click', () => { STATE.adjustOpen = false; render(); });
    root.querySelector('[data-adjust-input]')?.addEventListener('input', e => { STATE.adjustText = e.target.value; });
    root.querySelector('[data-adjust-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const cid = e.currentTarget.dataset.adjustForm;
      const val = root.querySelector('[data-adjust-input]')?.value?.trim();
      if (!val) return;
      pulseOrb();
      window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'tweak', { axis: 'direction', note: val });
      STATE.adjustOpen = false;
      STATE.adjustText = '';
      STATE.shortlist = null;
      render();
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      pulseOrb();
      STATE.adjustOpen = false;
      STATE.guessIdx = (STATE.guessIdx + 1) % 3;
      render();
    });

    // Moment 3: People list
    root.querySelectorAll('[data-open-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.activePersonKey = btn.dataset.openPerson;
        STATE.view = 'person';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    root.querySelector('[data-toggle-skipped]')?.addEventListener('click', () => { STATE.showSkipped = !STATE.showSkipped; render(); });

    // Moment 4: Person detail
    root.querySelectorAll('[data-fulfill-edge]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinGraphEngine?.fulfillPromise?.(btn.dataset.fulfillEdge);
        window.TwinIntentEngine?.recomputeCounterfactuals?.();
        STATE.shortlist = null;
        computeShortlist();
        render();
      });
    });
    root.querySelectorAll('[data-cycle-angle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.cycleAngle;
        STATE.playCycleByKey[k] = (STATE.playCycleByKey[k] || 0) + 1;
        delete STATE.draftByKey[k];
        render();
      });
    });
    root.querySelectorAll('[data-draft-input]').forEach(area => {
      const k = area.dataset.draftInput;
      if (STATE.skeletonOriginByKey[k] === undefined) STATE.skeletonOriginByKey[k] = area.value;
      area.addEventListener('input', e => { STATE.draftByKey[k] = e.target.value; });
    });
    root.querySelectorAll('[data-send-manual]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.sendManual;
        const p1 = STATE.shortlist || computeShortlist();
        const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === k);
        const play = getActivePlay(item);
        const area = root.querySelector(`[data-draft-input="${CSS.escape(k)}"]`);
        const txt = (area?.value || STATE.draftByKey[k] || '').trim();
        if (txt && navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).catch(() => {});
        silentlyLockBet(item, play);
        if (STATE.skeletonOriginByKey[k] && txt && STATE.skeletonOriginByKey[k] !== txt) {
          window.TwinPlaybookEngine?.recordDraftDiff?.(k, STATE.skeletonOriginByKey[k], txt);
        }
        STATE.sentKeys.add(k);
        render();
      });
    });
    root.querySelectorAll('[data-purge]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.purge;
        window.TwinGraphEngine?.purgePersonData?.(k);
        window.TwinPlaybookEngine?.markDoNotContact?.(k);
        STATE.shortlist = null;
        STATE.view = 'people';
        computeShortlist();
        render();
      });
    });
    root.querySelectorAll('[data-settle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [betId, stageReached, reasonCategory] = String(btn.dataset.settle || '').split(':');
        if (betId) {
          window.TwinLedgerHarness?.settleOutcome?.({ betId, stageReached, actorType: 'human', reasonCategory, note: 'User check-in' });
          render();
        }
      });
    });
    root.querySelectorAll('[data-open-receive]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.receiveKey = btn.dataset.openReceive;
        STATE.view = 'receive';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Moment 5: Receiving
    const quickQs = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
    ];
    root.querySelectorAll('[data-test-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQs[Number(btn.dataset.testQ)];
        const p1 = STATE.shortlist || computeShortlist();
        const target = (p1?.weeklyTop3 || []).find(c => c.key === STATE.receiveKey)?.person || p1?.weeklyTop3?.[0]?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
        if (q) { window.TwinReceptionPassport?.askReceptionTwin?.(target.key, q, target); render(); }
      });
    });
    root.querySelector('[data-guest-inp]')?.addEventListener('input', e => { STATE.receiveInput = e.target.value; });
    root.querySelector('[data-guest-ask]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.guestAsk;
      const val = root.querySelector('[data-guest-inp]')?.value?.trim();
      if (!val) return;
      STATE.receiveInput = '';
      window.TwinReceptionPassport?.askReceptionTwin?.(k, val);
      render();
    });
    root.querySelectorAll('[data-owner-reply]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const raw = String(form.dataset.ownerReply || '');
        const cut = raw.lastIndexOf(':');
        const val = form.querySelector('[data-owner-reply-inp]')?.value?.trim();
        if (cut > 0 && val) { window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val); render(); }
      });
    });
    root.querySelectorAll('[data-guest-ctl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.guestCtl || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) { window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1)); render(); }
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
    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.();
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && STATE.modal) { STATE.modal = ''; render(); }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    go: view => { STATE.view = view; if (view === 'people' || view === 'receive') computeShortlist(); render(); },
    getState: () => STATE
  });
})();
