/* LokaChat AI Twin · Flagship Ultra-Thin Experience
 * Volumetric 3D Scattered Particle Orb (TwinParticleOrb) + Editorial Dual-Voice Typography
 * All 5 deep engines run silently in the flow; zero dashboard clutter on screen.
 */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';

  const countWord = n => ({ 1: 'One', 2: 'Two', 3: 'Three' }[n] || String(n));

  const STATE = {
    view: 'guess',          // 'guess' | 'thinking' | 'people' | 'person' | 'receive'
    guessIdx: 0,
    adjustOpen: false,
    adjustText: '',
    thinkingStep: 0,
    shortlist: null,
    activePersonKey: '',
    playCycleByKey: {},
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    justCopiedKey: '',
    showSkipped: false,
    receiveKey: '',
    receiveInput: '',
    modal: '',              // '' | 'brief' | 'record' | 'debug'
    mounted: false
  };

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

  function syncOrbMode() {
    const orb = window.TwinParticleOrb;
    if (!orb) return;
    if (STATE.view === 'thinking') orb.setState('thinking');
    else if (STATE.view === 'receive') orb.setState('receiving');
    else orb.setState('idle');
  }

  /* 3-Step Streaming Thinking Choreography ("所有思考计算都是在过程中进行") */
  async function thinkThenShowPeople() {
    STATE.view = 'thinking';
    STATE.thinkingStep = 0;
    syncOrbMode();
    render();
    await window.TwinPeopleCorpus?.ensureDirectoryLoaded?.();
    await new Promise(r => setTimeout(r, 440));
    STATE.thinkingStep = 1;
    computeShortlist();
    render();
    await new Promise(r => setTimeout(r, 460));
    STATE.thinkingStep = 2;
    render();
    await new Promise(r => setTimeout(r, 420));
    STATE.view = 'people';
    syncOrbMode();
    render();
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(112, el.scrollHeight) + 'px';
  }

  /* ============================================================================
   * WHISPER TOPBAR
   * ============================================================================ */
  function renderTopbar(mind) {
    const name = mind.twinName || 'Nora';
    const isFinding = STATE.view !== 'receive';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const showRecord = STATE.view !== 'guess' || isDebug();

    return `
      <header class="thin-top">
        <div class="thin-top-inner">
          <button type="button" class="thin-brand" data-go="guess">
            <canvas class="thin-orb-sm" data-orb="24" aria-hidden="true"></canvas>
            <span class="thin-brand-name">${esc(name)}</span>
          </button>

          <div class="thin-top-right">
            <nav class="thin-seg-rail" aria-label="Mode">
              <button type="button" class="thin-seg-btn ${isFinding ? 'is-active' : ''}" data-go="${STATE.shortlist ? 'people' : 'guess'}">Finding</button>
              <button type="button" class="thin-seg-btn ${!isFinding ? 'is-active' : ''}" data-go="receive">Receiving</button>
            </nav>
            ${showRecord ? `
              <button type="button" class="thin-record-link" data-open-modal="record" title="Verified Record">
                <i class="t-dot-signal" aria-hidden="true"></i>
                <span>${passport?.verifiedCount || 2}</span>
              </button>
            ` : ''}
            ${isDebug() ? `<button type="button" class="thin-record-link" data-open-modal="debug">Eval</button>` : ''}
          </div>
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * MOMENT 1: HERO 140px VOLUMETRIC ORB + EDITORIAL GUESS
   * ============================================================================ */
  function renderGuess(mind) {
    const persp = window.TwinReceptionPassport?.getState?.()?.perspective || { round: 1, cards: [] };
    const cards = persp.cards || [];
    const activeIdx = STATE.guessIdx % Math.max(1, cards.length);
    const card = cards[activeIdx] || cards[0];
    const kicker = persp.round > 1
      ? `Refined · Round ${persp.round}`
      : (activeIdx === 0 ? 'Nora’s read' : card?.layerLabel || 'Nora’s read');

    return `
      <main class="thin-stage is-centered">
        <div class="thin-orb-block">
          <div class="thin-orb-wrap">
            <canvas class="thin-orb-lg" data-orb="140" aria-label="${esc(mind.twinName || 'Nora')} AI Twin"></canvas>
          </div>

          <div class="thin-guess-copy">
            <span class="thin-kicker"><i class="t-dot-signal" aria-hidden="true"></i>${esc(kicker)}</span>
            <h1 class="thin-statement">${esc(card?.guess || 'An operator or institutional buyer who has actually underwritten recurring-revenue bids firsthand.')}</h1>
            <p class="thin-sub">${esc(card?.evidence || 'From your recent underwriting traces.')}</p>
          </div>

          ${STATE.adjustOpen ? `
            <form class="thin-pill-input" data-adjust-form="${esc(card?.id || '')}">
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
            <button type="button" class="t-btn-ghost" data-next-guess>
              <span class="thin-angle-dots" aria-hidden="true">
                ${[0, 1, 2].map(i => `<i class="thin-angle-dot ${i === activeIdx ? 'is-on' : ''}"></i>`).join('')}
              </span>
              <span>Another angle</span>
            </button>
            ${STATE.adjustOpen ? `<button type="button" class="t-btn-ghost" data-close-adjust>Cancel</button>` : ''}
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * MOMENT 2: 3-STEP STREAMING THINKING IN THE FLOW
   * ============================================================================ */
  function renderThinking() {
    const lines = [
      'Reading your recent underwriting traces…',
      'Checking warm paths and verified track records…',
      'Selecting the three people most worth your time…'
    ];
    const pct = [32, 68, 96][STATE.thinkingStep] || 32;
    return `
      <main class="thin-stage is-centered">
        <div class="thin-orb-block">
          <div class="thin-orb-wrap">
            <canvas class="thin-orb-lg" data-orb="140" aria-label="Thinking"></canvas>
          </div>
          <div class="thin-thinking-wrap">
            <p class="thin-thinking-text">${esc(lines[STATE.thinkingStep] || lines[0])}</p>
            <div class="thin-progress-hair"><i style="width:${pct}%"></i></div>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * MOMENT 3: GALLERY-GRADE UNIFIED SHEET (3 People Worth Meeting)
   * ============================================================================ */
  function renderPeople(mind) {
    const name = mind.twinName || 'Nora';
    const p1 = STATE.shortlist || computeShortlist();
    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];

    return `
      <main class="thin-stage">
        <div class="thin-editorial-head">
          <div class="thin-eyebrow-row">
            <canvas class="thin-orb-sm" data-orb="22" aria-hidden="true"></canvas>
            <span class="thin-kicker">${esc(name)} · This week’s shortlist</span>
          </div>
          <h1>${countWord(top3.length)} people worth meeting this week</h1>
          <p>You make the first move. Select someone to prepare your note.</p>
        </div>

        <section class="thin-people-sheet" aria-label="Weekly shortlist">
          ${top3.map(item => {
            const p = item.person;
            const play = getActivePlay(item);
            const path = item.fpt?.exchange?.bestPath;
            const sent = STATE.sentKeys.has(item.key);
            const pathHtml = path?.introducerName
              ? `Warm intro via <b>${esc(path.introducerName.split(' (')[0])}</b> · ${esc(play?.title || 'Verified match')}`
              : esc(play?.title || p.companyDescription || 'Verified record');
            const rightSignal = play ? `~${play.probPct}% est.` : 'Verified';

            return `
              <button type="button" class="thin-person-row" data-open-person="${esc(item.key)}">
                <span class="thin-avatar">
                  <span>${esc(initialsOf(p.name))}</span>
                  ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                </span>
                <div class="thin-row-body">
                  <div class="thin-row-top">
                    <span class="thin-row-name">${esc(p.name)}</span>
                    <span class="thin-row-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                  </div>
                  <span class="thin-row-why">${pathHtml}</span>
                </div>
                <div class="thin-row-right">
                  ${sent
                    ? '<span class="t-sent-pill"><i class="t-dot-signal"></i>Sent</span>'
                    : `<span class="t-num-pill">${esc(rightSignal)}</span>`}
                  <span class="thin-row-arrow" aria-hidden="true">→</span>
                </div>
              </button>
            `;
          }).join('')}
        </section>

        <div class="thin-quiet-foot">
          <button type="button" class="t-btn-ghost" data-go="guess">← Refine with ${esc(name)}</button>
          ${skipped.length ? `<button type="button" class="t-btn-ghost" data-toggle-skipped>${STATE.showSkipped ? 'Hide filtered' : `${skipped.length} filtered out`}</button>` : ''}
        </div>

        ${STATE.showSkipped && skipped.length ? `
          <div class="thin-filtered-list">
            ${skipped.map(g => `
              <div class="thin-filtered-row">
                <b>${esc(g.person.name)}</b>
                <span>${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · '))}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </main>
    `;
  }

  /* ============================================================================
   * MOMENT 4A: ELEVATED LETTER SHEET (Zero-border Document Composer)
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
    const justCopied = STATE.justCopiedKey === item.key;
    const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key);
    const settled = bet ? (window.TwinLedgerHarness?.getState?.()?.outcomes || []).find(o => o.betId === bet.id) : null;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();

    return `
      <main class="thin-stage">
        <div>
          <button type="button" class="t-btn-ghost" data-go="people">← Shortlist</button>
        </div>

        <article class="thin-sheet">
          <div class="thin-sheet-head">
            <div class="thin-sheet-id">
              <span class="thin-avatar">
                <span>${esc(initialsOf(p.name))}</span>
                ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
              </span>
              <div class="thin-row-body">
                <span class="thin-row-name">${esc(p.name)}</span>
                <span class="thin-row-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
              </div>
            </div>
            ${primarySource ? `<a class="thin-source-a" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">${esc(primarySource.domain || 'Source')} ↗</a>` : ''}
          </div>

          ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
            <div class="thin-whisper-note" role="status">
              <span class="thin-whisper-copy">
                <i class="t-dot-amber" aria-hidden="true"></i>
                <span>Before asking <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> for an intro, send the promised ${esc(bestPath.overduePromise)}.</span>
              </span>
              <button type="button" class="t-btn-light sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent</button>
            </div>
          ` : ''}

          ${play ? `
            <div class="thin-strategy-sec">
              <div class="thin-meta-line">
                <strong>${esc(play.whoSpeaks)}</strong>
                <span>·</span>
                <span>~${play.probPct}% est. response</span>
              </div>
              <p class="thin-strategy-copy"><b>${esc(play.title)}</b> — ${esc(play.downside)}</p>
            </div>

            <div class="thin-letter-body">
              <textarea class="thin-draft-area" rows="4" data-draft-input="${esc(item.key)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>
            </div>

            <div class="thin-sheet-foot">
              <button type="button" class="t-btn-ghost accent" data-cycle-angle="${esc(item.key)}">↻ Try another angle</button>
              <button type="button" class="t-btn-dark sm" data-send-manual="${esc(item.key)}">${justCopied ? 'Copied ✓' : isSent ? 'Sent · Copy again' : 'Copy & mark sent'}</button>
            </div>
          ` : `
            <div class="thin-letter-body">
              <p class="thin-strategy-copy">Not enough verified evidence yet — Nora won’t guess odds for ${esc(first)}.</p>
            </div>
          `}

          ${isSent ? `
            <div class="thin-sent-strip">
              <span class="thin-sent-copy">
                <i class="t-dot-signal" aria-hidden="true"></i>
                <span>${settled ? `Noted: <b>${esc(settled.stageLabel)}</b>` : `Sent to <b>${esc(first)}</b>. Once they say yes, let Nora receive first.`}</span>
              </span>
              <div class="thin-actions is-left">
                ${!settled && bet ? `
                  <button type="button" class="t-btn-light sm" data-settle="${esc(bet.id)}:second_meet:other">Met</button>
                  <button type="button" class="t-btn-light sm" data-settle="${esc(bet.id)}:declined:timing">Not now</button>
                ` : ''}
                <button type="button" class="t-btn-dark sm" data-open-receive="${esc(item.key)}">Preview Reception →</button>
              </div>
            </div>
          ` : ''}
        </article>

        <div class="thin-quiet-foot">
          <button type="button" class="t-btn-ghost" data-open-modal="record">Includes your verified record · ${passport?.verifiedCount || 2} deliveries · ${passport?.onTimeRatePct || 100}% on-time</button>
          <button type="button" class="t-btn-ghost" data-purge="${esc(p.key)}">Don’t show again</button>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * MOMENT 4B: EDITORIAL RECEIVING THREAD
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
        <div class="thin-editorial-head">
          <div class="thin-eyebrow-row">
            <canvas class="thin-orb-sm" data-orb="22" aria-hidden="true"></canvas>
            <span class="thin-kicker">Reception room · Private invite</span>
          </div>
          <h1>${esc(name)} receives ${esc(first)} first</h1>
          <p>Answers only from approved briefs · ${passport.verifiedCount} verified deliveries attached</p>
        </div>

        <div class="thin-thread">
          ${session.messages.map(m => {
            if (m.sender === 'twin') {
              return `
                <div class="thin-turn is-twin">
                  <span class="thin-turn-label"><i class="t-dot-signal" aria-hidden="true"></i>${esc(name)}</span>
                  <div class="thin-twin-prose">${esc(m.text)}</div>
                  ${m.citationVersion ? `<span class="thin-cite-tag">${esc(m.citationVersion)}</span>` : ''}
                  ${m.escalated ? `<span class="thin-cite-tag">Forwarded to founder · boundary protected</span>` : ''}
                </div>
              `;
            }
            if (m.sender === 'guest') {
              return `
                <div class="thin-turn is-guest">
                  <div class="thin-guest-bubble">${esc(m.text)}</div>
                </div>
              `;
            }
            if (m.sender === 'owner') {
              return `
                <div class="thin-turn is-owner">
                  <div class="thin-owner-card">
                    <span class="thin-turn-label">You · Founder</span>
                    <span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span>
                  </div>
                </div>
              `;
            }
            return `<div class="thin-turn is-system">${esc(m.text)}</div>`;
          }).join('')}
        </div>

        ${brief.pendingEscalations.length ? brief.pendingEscalations.map(eq => `
          <div class="thin-esc-sheet">
            <div class="thin-esc-head"><i class="t-dot-amber" aria-hidden="true"></i><span>Needs your personal reply</span></div>
            <p class="thin-esc-q">“${esc(eq.question)}”</p>
            <form class="thin-pill-input is-full" data-owner-reply="${esc(target.key)}:${esc(eq.id)}">
              <input type="text" data-owner-reply-inp placeholder="Reply personally as founder…">
              <button type="submit" class="t-btn-dark sm">Send</button>
            </form>
          </div>
        `).join('') : ''}

        ${session.doNotContact ? `
          <div class="thin-whisper-note" style="border-radius:14px;border:none">
            <span class="thin-whisper-copy"><i class="t-dot-amber" aria-hidden="true"></i><span>Guest closed this link — derived data cleared.</span></span>
          </div>
        ` : `
          <div class="thin-chips">
            ${chips.map((q, i) => `<button type="button" class="thin-chip" data-test-q="${i}">${esc(q)}</button>`).join('')}
          </div>

          <form class="thin-pill-input is-full" data-guest-ask="${esc(target.key)}">
            <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="Test asking ${esc(name)} anything as ${esc(first)}…">
            <button type="submit" class="t-btn-dark sm">Ask</button>
          </form>
        `}

        <div class="thin-quiet-foot">
          <button type="button" class="t-btn-ghost accent" data-open-modal="brief">Pre-meeting brief (${brief.clearedCount} cleared)</button>
          <div class="thin-actions is-left">
            <button type="button" class="t-btn-ghost" data-guest-ctl="${esc(target.key)}:direct_owner">Switch to founder</button>
            <button type="button" class="t-btn-ghost" data-guest-ctl="${esc(target.key)}:delete_chat">Clear</button>
            <button type="button" class="t-btn-ghost" data-guest-ctl="${esc(target.key)}:do_not_contact">Close link</button>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * QUIET MODALS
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
            <div class="thin-modal-head">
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
            <div class="thin-modal-head">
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
            <div class="thin-modal-head">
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
    root.querySelectorAll('.thin-draft-area').forEach(autoGrowTextarea);
    bind(root);
    syncOrbMode();
    window.TwinParticleOrb?.mountAll?.(root);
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
      window.TwinParticleOrb?.pulse?.();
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
      window.TwinParticleOrb?.pulse?.();
      window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'tweak', { axis: 'direction', note: val });
      STATE.adjustOpen = false;
      STATE.adjustText = '';
      STATE.shortlist = null;
      render();
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      STATE.adjustOpen = false;
      STATE.guessIdx = (STATE.guessIdx + 1) % 3;
      render();
    });

    // Moment 3: People
    root.querySelectorAll('[data-open-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.activePersonKey = btn.dataset.openPerson;
        STATE.view = 'person';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    root.querySelector('[data-toggle-skipped]')?.addEventListener('click', () => { STATE.showSkipped = !STATE.showSkipped; render(); });

    // Moment 4A: Single Person Letter Sheet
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
      area.addEventListener('input', e => {
        STATE.draftByKey[k] = e.target.value;
        autoGrowTextarea(e.target);
      });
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
        STATE.justCopiedKey = k;
        render();
        setTimeout(() => {
          if (STATE.justCopiedKey === k) { STATE.justCopiedKey = ''; render(); }
        }, 1600);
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

    // Moment 4B: Receiving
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
      if (e.key === 'Escape') {
        if (STATE.modal) { STATE.modal = ''; render(); }
        else if (STATE.adjustOpen) { STATE.adjustOpen = false; render(); }
      }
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
