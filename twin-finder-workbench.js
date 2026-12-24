/* LokaChat AI Twin · Obsidian Spatial Intelligence v8
 * Left Pane:  Deep Twin Chamber (96px Bioluminescent 3D Particle Orb · 3-Stage Relay · Uncanny First Read · Always-Docked Glass Input)
 * Right Pane: People Discovery Radar (1. People · 3 + Precision Signal Bars + Portable Record Seal | 2. Twin ⇄ Twin Dual-Orb Beam | 3. Receive Lounge)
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
    rightTab: 'people',           // 'people' | 'a2a' | 'receive'
    mobileView: 'nora',           // 'nora' | 'people' | 'a2a' | 'receive' (<= 920px)
    guessIdx: 0,
    guessWhyOpen: false,
    tweakOpen: false,
    tweakAxis: 'direction',       // 'direction' | 'timing' | 'size'
    tweakText: '',
    dialogueInput: '',
    hintsOpen: false,
    isThinking: false,
    thinkingOpen: false,
    dialogueMessages: [],
    shortlist: null,
    focusedPersonKey: null,       // null = 3-card Master radar; string = Person Focus Detail
    openRationaleKeys: new Set(),
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    justCopiedKey: '',
    a2aKey: '',
    receiveKey: '',
    receiveInput: '',
    briefOpen: false,
    editIntentOpen: false,
    editWantText: '',
    editAvoidText: '',
    tryPickRejectKey: '',
    tryPickRejectNote: '',
    modal: '',                    // '' | 'memory' | 'trypick' | 'record' | 'debug'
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
    el.className = 'ai-shell';
    document.body.prepend(el);
    return el;
  }

  function currentRelayStage() {
    if (STATE.rightTab === 'receive') return 'receive';
    if (STATE.rightTab === 'people' && STATE.focusedPersonKey) return 'open';
    return 'scout';
  }

  function renderSignalBars(score, max = 3) {
    const n = Math.max(0, Math.min(max, Number(score) || 0));
    let out = '';
    for (let i = 1; i <= max; i++) {
      out += `<span class="seg-bar ${i <= n ? 'is-on' : ''}"></span>`;
    }
    return out;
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
    const top3 = STATE.shortlist?.weeklyTop3 || [];
    if (top3.length) {
      if (STATE.focusedPersonKey && !top3.some(c => c.key === STATE.focusedPersonKey)) {
        STATE.focusedPersonKey = null;
      }
      if (!top3.some(c => c.key === STATE.a2aKey)) STATE.a2aKey = top3[0].key;
      if (!top3.some(c => c.key === STATE.receiveKey)) STATE.receiveKey = top3[0].key;
    }
    return STATE.shortlist;
  }

  function getSortedPlays(item, sortMode) {
    const plays = [...(item?.playbookBundle?.plays || [])];
    if (sortMode === 'prob') {
      plays.sort((a, b) => (b.probPct - a.probPct) || (b.expectedNum - a.expectedNum));
    } else {
      plays.sort((a, b) => (b.expectedNum - a.expectedNum) || (b.probPct - a.probPct));
    }
    return plays;
  }

  function getSelectedPlay(item, p1) {
    const plays = getSortedPlays(item, p1?.playSortMode || 'ev');
    if (!plays.length) return null;
    const savedId = p1?.selectedPlayByKey?.[item.key];
    return plays.find(pl => pl.id === savedId) || plays[0];
  }

  function getSelectedVariant(item, play, p1) {
    const variants = play?.variants || [];
    if (!variants.length) return null;
    const savedId = p1?.selectedVariantByKey?.[item.key];
    return variants.find(v => v.id === savedId) || variants[0];
  }

  function compactPlayLabel(play) {
    if (!play) return 'Approach';
    if (play.id === 'review_first') return 'Cohort stress-test';
    if (play.id === 'small_pilot') return '21-day pilot';
    if (play.id === 'direct_anchor') return 'Direct anchor';
    return String(play.title || 'Approach').slice(0, 22);
  }

  function compactPlayHint(play) {
    if (!play) return '';
    if (play.id === 'review_first') return 'Best upside';
    if (play.id === 'small_pilot') return 'Highest odds';
    if (play.id === 'direct_anchor') return 'Direct ask';
    return '';
  }

  function routeLineFor(item) {
    const bestPath = item?.fpt?.exchange?.bestPath;
    if (bestPath?.introducerName) {
      const intro = bestPath.introducerName.split(' (')[0];
      if (bestPath.overduePromise) {
        return { warn: true, text: `Warm intro via ${intro} · Clear overdue note first` };
      }
      return { warn: false, text: `Warm intro via ${intro}` };
    }
    const why = String(item?.fpt?.path?.why || '').split('·')[0].trim();
    return { warn: false, text: why || 'Direct verified channel' };
  }

  function enrichGuessSpec(card, intentState) {
    const ivs = intentState?.interventions || [];
    const overdueIv = ivs.find(i => i.id === 'cf_fulfill_overdue');
    if (!card) {
      return {
        why: 'From your recent underwriting traces.',
        impact: 'Focuses your weekly shortlist to three high-signal people.',
        tradeOff: 'Skips broad cold outreach in favor of depth.',
        wrongIf: 'Fewer than four of five calibration picks feel worth meeting.'
      };
    }
    if (card.layer === 'route') {
      return {
        why: card.evidence,
        impact: overdueIv?.impact || 'Lifts warm-intro willingness ~62% → 92% before spending any ask.',
        tradeOff: card.tradeOff || overdueIv?.cost || 'Half a day to send the anomaly sheet with zero ask attached.',
        wrongIf: card.falsifier
      };
    }
    if (card.layer === 'deep_upward') {
      return {
        why: card.evidence,
        impact: card.nextAction || 'Opens Tier-1 institutional conversations directly with raw cohort proof.',
        tradeOff: card.tradeOff || 'Invites sharper scrutiny on raw data; requires sharing one past miss candidly.',
        wrongIf: card.falsifier
      };
    }
    return {
      why: card.evidence,
      impact: card.nextAction || 'Focuses your weekly shortlist to three verified operators.',
      tradeOff: card.tradeOff || 'Caps outreach at three people per week and filters out generic advisors.',
      wrongIf: card.falsifier
    };
  }

  function silentlyLockBet(item, play) {
    if (!item || !play) return;
    try {
      const exists = (window.TwinLedgerHarness?.getState?.()?.bets || []).some(
        b => b.targetKey === item.key && b.playbookId === play.id
      );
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

  /* Idempotent pushDialogue (Bug B guard: never append duplicate consecutive messages) */
  function pushDialogue(sender, text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const last = STATE.dialogueMessages[STATE.dialogueMessages.length - 1];
    if (last && last.sender === sender && last.text === clean) return;
    STATE.dialogueMessages.push({
      id: 'dlg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      sender,
      text: clean
    });
    if (STATE.dialogueMessages.length > 24) {
      STATE.dialogueMessages = STATE.dialogueMessages.slice(-24);
    }
  }

  function syncOrbMode() {
    const orb = window.TwinParticleOrb;
    if (!orb) return;
    if (STATE.isThinking) orb.setState('thinking');
    else if (STATE.rightTab === 'receive' || STATE.rightTab === 'a2a') orb.setState('receiving');
    else orb.setState('idle');
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(92, Math.min(200, el.scrollHeight)) + 'px';
  }

  async function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    pushDialogue('user', text);
    STATE.dialogueInput = '';
    STATE.hintsOpen = false;
    STATE.isThinking = true;
    syncOrbMode();
    window.TwinParticleOrb?.pulse?.();
    render();

    const low = text.toLowerCase();
    const ie = window.TwinIntentEngine;
    const pb = window.TwinPlaybookEngine;

    await new Promise(r => setTimeout(r, 320));

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no|不要|排除|过滤)\s+(.+)$/i)
      || text.match(/(?:skip|avoid|exclude|不要|排除)\s+([a-z0-9\-\s\u4e00-\u9fff]{2,36})/i);

    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?。！？]+$/, '');
      const curAvoid = ie?.getState?.()?.intent?.avoid || [];
      const nextAvoid = [targetTerm, ...curAvoid.filter(a => a.toLowerCase() !== targetTerm.toLowerCase())];
      ie?.updateIntentFields?.({ avoidText: nextAvoid.join('; ') });
      STATE.shortlist = null;
      const p1 = computeShortlist();
      const top3 = p1?.weeklyTop3 || [];
      const topNames = top3.map(c => c.person.name.split(' ')[0]).join(', ');
      STATE.rightTab = 'people';
      STATE.focusedPersonKey = null;
      pushDialogue('nora', `Filtered out “${targetTerm}” and re-scanned your radar${topNames ? ` — keeping ${topNames}` : ''}.`);
    } else if (/higher odds|highest odds|probability|prob\b|概率|成功率/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      STATE.shortlist = null;
      computeShortlist();
      STATE.rightTab = 'people';
      pushDialogue('nora', 'Prioritized highest-odds plays across all three people so you see the cleanest paths first.');
    } else if (/best upside|upside|expected|ev\b|期望|收益/.test(low)) {
      pb?.setPlaySortMode?.('ev');
      STATE.shortlist = null;
      computeShortlist();
      STATE.rightTab = 'people';
      pushDialogue('nora', 'Switched approach ranking back to highest expected upside.');
    } else if (/agent.*agent|twin.*twin|a2a|pre-?check|分身对话|双分身/.test(low)) {
      STATE.rightTab = 'a2a';
      pushDialogue('nora', 'Opened the live Twin ⇄ Twin pre-check on the right.');
    } else if (/receive|reception|接待|会前/.test(low)) {
      STATE.rightTab = 'receive';
      pushDialogue('nora', 'Opened the private Receive lounge on the right.');
    } else {
      ie?.updateIntentFields?.({ want: text });
      window.TwinReceptionPassport?.nextGuessRound?.();
      STATE.shortlist = null;
      const p1 = computeShortlist();
      const top3 = p1?.weeklyTop3 || [];
      STATE.rightTab = 'people';
      STATE.focusedPersonKey = null;
      if (top3.length) {
        pushDialogue('nora', `Re-ranked ${p1.totalScanned} profiles around that angle. Top match on your radar is now ${top3[0].person.name} (${top3[0].person.organization}).`);
      } else {
        pushDialogue('nora', 'Updated your intent, though current Avoid rules filtered out the pool. Open Memory in the top bar to widen results.');
      }
    }

    STATE.isThinking = false;
    syncOrbMode();
    render();
    scrollLeftFeedToBottom();
  }

  function scrollLeftFeedToBottom() {
    requestAnimationFrame(() => {
      const feed = document.querySelector('.ai-left-scroll');
      if (feed) feed.scrollTop = feed.scrollHeight;
    });
  }

  /* ============================================================================
   * TOPBAR (48px · Obsidian Glass)
   * ============================================================================ */
  function renderTopbar(mind, top3Count) {
    const name = mind.twinName || 'Nora';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    return `
      <header class="ai-top">
        <button type="button" class="ai-brand" data-focus-nora>
          <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
          <span class="ai-brand-name">${esc(name)}</span>
          <span class="ai-brand-sub">AI Twin</span>
        </button>

        <div class="ai-top-right">
          <button type="button" class="ai-top-link" data-open-modal="memory">Memory</button>
          <button type="button" class="ai-top-link is-seal" data-open-modal="record" title="Verifiable Track Record Passport">
            <span class="seal-glyph" aria-hidden="true">◈</span>
            <span>Record · ${passport?.verifiedCount || 2}</span>
          </button>
          ${isDebug() ? `<button type="button" class="ai-top-link" data-open-modal="debug">Eval</button>` : ''}
        </div>
      </header>

      <nav class="ai-mobile-nav" role="tablist" aria-label="Mobile view">
        <button type="button" class="ai-tab ${STATE.mobileView === 'nora' ? 'is-on' : ''}" data-mobile-view="nora">${esc(name)}</button>
        <button type="button" class="ai-tab ${STATE.mobileView === 'people' ? 'is-on' : ''}" data-mobile-view="people">People · ${top3Count}</button>
        <button type="button" class="ai-tab ${STATE.mobileView === 'a2a' ? 'is-on' : ''}" data-mobile-view="a2a">Twin ⇄</button>
        <button type="button" class="ai-tab ${STATE.mobileView === 'receive' ? 'is-on' : ''}" data-mobile-view="receive">Receive</button>
      </nav>
    `;
  }

  /* ============================================================================
   * LEFT PANE: DEEP TWIN CHAMBER (96px Hero Orb · 3-Stage Relay · First Read · Docked Glass Capsule)
   * ============================================================================ */
  function renderLeftPane(mind) {
    const name = mind.twinName || 'Nora';
    const intentState = window.TwinIntentEngine?.getState?.();
    const intent = intentState?.intent || { want: '', avoid: [], moves: [] };
    const persp = window.TwinReceptionPassport?.getState?.()?.perspective || { round: 1, cards: [] };
    const cards = persp.cards || [];
    const activeIdx = STATE.guessIdx % Math.max(1, cards.length);
    const card = cards[activeIdx] || cards[0];
    const spec = enrichGuessSpec(card, intentState);
    const stage = currentRelayStage();

    const headlineText = card?.headline || card?.guess || intent.want;
    const obsText = card?.observation || '';
    const isKept = card?.status === 'yes';

    const quickChips = [
      { label: 'Highest odds', query: 'Prioritize highest odds' },
      { label: 'Skip Flippa', query: 'Skip Flippa' },
      { label: 'AI infra founders', query: 'Switch to AI infra founders' }
    ];

    return `
      <aside class="ai-left" aria-label="Conversation with ${esc(name)}">
        <div class="ai-left-scroll">
          <section class="nora-first-read" aria-label="${esc(name)}'s opening read">
            <!-- 1. HERO VOLUMETRIC TWIN PRESENCE + 3-STAGE RELAY -->
            <div class="nora-presence-head">
              <div class="nora-nebula-stage">
                <canvas class="orb-96" data-orb="96" aria-label="${esc(name)} AI Twin"></canvas>
              </div>
              <div class="nora-presence-meta">
                <div class="nora-status-line">
                  <i class="dot-live" aria-hidden="true"></i>
                  <span>${STATE.isThinking ? `${esc(name)} is scanning…` : `${esc(name)} · Your Twin · 6w traces`}</span>
                </div>
                <div class="twin-relay-strip" role="status" aria-label="Twin relay stage">
                  <span class="relay-step ${stage === 'scout' ? 'is-on' : ''}">1 Scout</span>
                  <span class="relay-sep">·</span>
                  <span class="relay-step ${stage === 'open' ? 'is-on' : ''}">2 You open</span>
                  <span class="relay-sep">·</span>
                  <span class="relay-step ${stage === 'receive' ? 'is-on' : ''}">3 Receive</span>
                </div>
              </div>
            </div>

            <!-- 2. UNCANNY FIRST-SENTENCE "GUESS YOU" (《透视 1.0》) -->
            <h1 class="nora-voice">${esc(headlineText)}</h1>
            ${obsText ? `<p class="nora-subvoice">${esc(obsText)}</p>` : ''}

            <!-- 3. 1-TAP CALIBRATION (Bug B Idempotent!) -->
            <div class="nora-react-bar">
              <button type="button" class="btn-primary ${isKept ? 'is-kept' : ''}" data-guess-yes="${esc(card?.id || '')}" aria-pressed="${isKept ? 'true' : 'false'}">
                ${isKept ? 'Kept ✓' : 'Yes, that’s it'}
              </button>
              <button type="button" class="btn-outline ${STATE.tweakOpen ? 'is-active' : ''}" data-toggle-tweak>Adjust</button>
              <button type="button" class="btn-ghost" data-next-guess>Another angle</button>
            </div>

            ${STATE.tweakOpen ? `
              <form class="ai-adjust-box" data-tweak-form="${esc(card?.id || '')}">
                <div class="ai-axis-pills">
                  ${[
                    { id: 'direction', label: 'Direction' },
                    { id: 'timing', label: 'Timing' },
                    { id: 'size', label: 'Size' }
                  ].map(ax => `
                    <button type="button" class="btn-outline ${STATE.tweakAxis === ax.id ? 'is-active' : ''}" style="height:28px;padding:0 11px" data-tweak-axis="${ax.id}">${ax.label}</button>
                  `).join('')}
                </div>
                <div class="ai-inline-pill">
                  <input type="text" data-tweak-input value="${esc(STATE.tweakText)}" placeholder="What feels closer?" autofocus>
                  <button type="submit" class="btn-primary" style="height:30px;padding:0 12px">Update</button>
                </div>
              </form>
            ` : ''}

            <!-- 4. COLLAPSIBLE 4-DIMENSION EVIDENCE -->
            <div>
              <button type="button" class="ai-why-link" data-toggle-why aria-expanded="${STATE.guessWhyOpen ? 'true' : 'false'}">
                <span>Why?</span>
                <span>${STATE.guessWhyOpen ? '▴' : '▾'}</span>
              </button>
              ${STATE.guessWhyOpen ? `
                <div class="ai-why-panel" style="margin-top:8px">
                  <div class="ai-why-row"><span>Why</span><p>${esc(spec.why)}</p></div>
                  <div class="ai-why-row"><span>Impact</span><p>${esc(spec.impact)}</p></div>
                  <div class="ai-why-row"><span>Trade-off</span><p>${esc(spec.tradeOff)}</p></div>
                  <div class="ai-why-row"><span>Wrong if</span><p>${esc(spec.wrongIf)}</p></div>
                </div>
              ` : ''}
            </div>
          </section>

          <!-- 5. LIVING CONVERSATION THREAD -->
          ${STATE.dialogueMessages.length ? `
            <div class="ai-thread" aria-label="Dialogue history">
              ${STATE.dialogueMessages.map(m => m.sender === 'user' ? `
                <div class="ai-msg is-user">
                  <div class="ai-user-bubble">${esc(m.text)}</div>
                </div>
              ` : `
                <div class="ai-msg is-nora">
                  <span class="ai-nora-tag">${esc(name)}</span>
                  <div class="ai-nora-text">${esc(m.text)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <!-- 6. ALWAYS-DOCKED FROSTED GLASS INPUT CAPSULE -->
        <div class="ai-composer-dock">
          ${STATE.hintsOpen ? `
            <div class="ai-prompt-hints">
              ${quickChips.map((ch, idx) => `<button type="button" class="ai-hint-chip" data-quick-dialogue="${idx}">${esc(ch.label)}</button>`).join('')}
            </div>
          ` : ''}
          <form class="ai-capsule" data-dialogue-form>
            <button type="button" class="ai-plus-btn" data-open-modal="memory" title="Memory &amp; 5-person check" aria-label="Open Memory">+</button>
            <input type="text" data-dialogue-inp value="${esc(STATE.dialogueInput)}" placeholder="Ask ${esc(name)} to shift the search…">
            <button type="submit" class="ai-send-btn" aria-label="Send">↑</button>
          </form>
        </div>
      </aside>
    `;
  }

  /* ============================================================================
   * RIGHT PANE TAB 1A: PEOPLE MASTER RADAR (3 Glass Cards + Signal Bars + Portable Record Seal)
   * ============================================================================ */
  function renderPeopleMaster(mind, p1) {
    const name = mind.twinName || 'Nora';
    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    const totalScanned = p1?.totalScanned || (top3.length + skipped.length);
    const intent = window.TwinIntentEngine?.getState?.()?.intent || { avoid: [] };
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();

    const warmCand = top3.find(c => c.fpt?.exchange?.bestPath?.introducerName);
    const warmLabel = warmCand
      ? `${warmCand.fpt.exchange.bestPath.introducerName.split(' (')[0]} → ${warmCand.person.name}`
      : 'verified direct channels';

    return `
      <!-- COLLAPSIBLE LLM THINKING TELEMETRY PILL -->
      <div class="ai-thinking">
        <button type="button" class="ai-thinking-trigger" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
          <span class="ai-spark" aria-hidden="true">✦</span>
          <span>${esc(name)} scanned ${totalScanned} profiles · ${top3.length} shortlisted</span>
          <span>${STATE.thinkingOpen ? '▴' : '▾'}</span>
        </button>

        ${STATE.thinkingOpen ? `
          <div class="ai-thinking-body">
            <div class="ai-think-step">
              <strong>1. Screened &amp; filtered</strong>
              <span>Checked ${totalScanned} verified profiles against your intent and ${(intent.avoid || []).length} avoid rules — filtered out ${skipped.length}.</span>
              ${skipped.length ? `
                <div class="ai-think-filtered">
                  ${skipped.map(g => `
                    <div class="ai-think-frow">
                      <span><b>${esc(g.person.name)}</b></span>
                      <span style="color:var(--ink-3)">${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · '))}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
            <div class="ai-think-step">
              <strong>2. Verified routes &amp; timing</strong>
              <span>Mapped warm paths (e.g. ${esc(warmLabel)}), checked overdue introducer promises, and scored Fit × Path × Timing.</span>
            </div>
            <div class="ai-think-step">
              <strong>3. Simulated plays &amp; drafts</strong>
              <span>Estimated four-step reply odds per approach and filtered generic openers via isolated reader checks.</span>
            </div>
          </div>
        ` : ''}
      </div>

      ${!top3.length ? `
        <section class="ai-card">
          <div class="focus-sec">
            <p class="approach-note">No candidates cleared all rules. Open <b>Memory</b> in the top bar to adjust your avoid filters.</p>
          </div>
        </section>
      ` : top3.map(item => {
        const p = item.person;
        const fpt = item.fpt;
        const activePlay = getSelectedPlay(item, p1);
        const route = routeLineFor(item);
        return `
          <button type="button" class="person-feed-card" data-open-person="${esc(item.key)}" aria-label="Open ${esc(p.name)}">
            <div class="pcard-row1">
              <div class="pcard-id">
                <span class="ai-avatar">
                  <span>${esc(initialsOf(p.name))}</span>
                  ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                </span>
                <div class="pcard-meta">
                  <span class="pcard-name">${esc(p.name)}</span>
                  <span class="pcard-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                </div>
              </div>
              <div class="pcard-odds-wrap">
                <span class="pcard-odds">${activePlay ? `${activePlay.probPct}%` : 'Unsure'}</span>
                <span class="pcard-chev" aria-hidden="true">›</span>
              </div>
            </div>

            <div class="pcard-row2">
              <span class="pcard-route">
                ${route.warn ? `<i class="dot-warn" aria-hidden="true"></i>` : ''}
                <span>${esc(route.text)}</span>
              </span>
              <div class="fpt-telemetry" aria-label="Fit ${fpt.fit.score}, Path ${fpt.path.score}, Timing ${fpt.timing.score}">
                <span class="fpt-unit"><em>Fit</em><i class="seg-bars">${renderSignalBars(fpt.fit.score, 3)}</i></span>
                <span class="fpt-unit"><em>Path</em><i class="seg-bars">${renderSignalBars(fpt.path.score, 3)}</i></span>
                <span class="fpt-unit"><em>Timing</em><i class="seg-bars">${renderSignalBars(fpt.timing.score, 3)}</i></span>
              </div>
            </div>
          </button>
        `;
      }).join('')}

      <!-- PORTABLE VERIFIED RECORD SEAL (《折叠 1.0》always quietly alive on radar!) -->
      ${passport ? `
        <button type="button" class="passport-strip" data-open-modal="record">
          <span class="passport-strip-left">
            <span class="seal-glyph" aria-hidden="true">◈</span>
            <b>Verified Record</b>
            <span>· ${passport.verifiedCount} deliveries · ${passport.onTimeRatePct}% on-time · ${passport.disputeCount} disputes</span>
          </span>
          <span class="passport-strip-right">Travels with your Twin →</span>
        </button>
      ` : ''}
    `;
  }

  /* ============================================================================
   * RIGHT PANE TAB 1B: PERSON FOCUS DETAIL VIEW (Stage 2: You Open First)
   * ============================================================================ */
  function renderPersonFocus(item, p1) {
    const p = item.person;
    const first = (p.name || 'Target').split(' ')[0];
    const fpt = item.fpt;
    const bestPath = fpt?.exchange?.bestPath || null;
    const primarySource = p.sources?.[0];
    const plays = getSortedPlays(item, p1?.playSortMode || 'ev');
    const activePlay = getSelectedPlay(item, p1);
    const variants = activePlay?.variants || [];
    const activeVariant = getSelectedVariant(item, activePlay, p1);
    const draftKey = `${item.key}::${activePlay?.id || 'none'}::${activeVariant?.id || '0'}`;
    const draftVal = STATE.draftByKey[draftKey] !== undefined ? STATE.draftByKey[draftKey] : (activeVariant?.text || '');
    const isSent = STATE.sentKeys.has(item.key);
    const justCopied = STATE.justCopiedKey === item.key;
    const rationaleOpen = STATE.openRationaleKeys.has(item.key);
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key);
    const settled = bet ? (window.TwinLedgerHarness?.getState?.()?.outcomes || []).find(o => o.betId === bet.id) : null;

    return `
      <div class="focus-topbar">
        <button type="button" class="btn-ghost" data-back-people style="padding-left:2px">← Back to ${(p1?.weeklyTop3 || []).length} people</button>
        <button type="button" class="btn-ghost muted" data-purge="${esc(p.key)}">Skip</button>
      </div>

      <article class="ai-card" aria-label="${esc(p.name)}">
        <!-- 1. HEADER & PRECISION SIGNAL BARS -->
        <div class="focus-sec">
          <div class="ai-row between" style="align-items:flex-start">
            <div class="pcard-id">
              <span class="ai-avatar">
                <span>${esc(initialsOf(p.name))}</span>
                ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
              </span>
              <div class="pcard-meta">
                <div class="ai-row" style="gap:7px">
                  <h2 class="focus-name">${esc(p.name)}</h2>
                  ${primarySource ? `<a class="focus-ext-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer" title="${esc(primarySource.label || primarySource.domain || 'Source')}">↗</a>` : ''}
                </div>
                <span class="pcard-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
              </div>
            </div>

            <div class="ai-row" style="gap:10px">
              <button type="button" class="btn-ghost" data-toggle-rationale="${esc(item.key)}" style="font-variant-numeric:tabular-nums">
                <span>Fit ${fpt.fit.score}/3 · Path ${fpt.path.score}/3 · Timing ${fpt.timing.score}/3</span>
                <span>${rationaleOpen ? '▴' : '▾'}</span>
              </button>
              <span class="pcard-odds">${activePlay ? `~${activePlay.probPct}%` : 'Unsure'}</span>
            </div>
          </div>

          ${rationaleOpen ? `
            <div class="focus-fpt-grid">
              <div class="focus-fpt-col">
                <div class="focus-fpt-head"><span>Fit</span><i class="seg-bars">${renderSignalBars(fpt.fit.score, 3)}</i></div>
                <p class="focus-fpt-why">${esc(fpt.fit.why)}</p>
              </div>
              <div class="focus-fpt-col">
                <div class="focus-fpt-head"><span>Path</span><i class="seg-bars">${renderSignalBars(fpt.path.score, 3)}</i></div>
                <p class="focus-fpt-why">${esc(fpt.path.why)}</p>
              </div>
              <div class="focus-fpt-col">
                <div class="focus-fpt-head"><span>Timing</span><i class="seg-bars">${renderSignalBars(fpt.timing.score, 3)}</i></div>
                <p class="focus-fpt-why">${esc(fpt.timing.why)}</p>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- 2. OVERDUE PROMISE NUDGE -->
        ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
          <div class="focus-nudge" role="status">
            <span class="focus-nudge-copy">
              <i class="dot-warn" aria-hidden="true"></i>
              <span>Send <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> the promised <b>${esc(bestPath.overduePromise)}</b> first.</span>
            </span>
            <button type="button" class="btn-outline" style="height:28px;padding:0 11px" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent</button>
          </div>
        ` : ''}

        <!-- 3. THREE APPROACH TILES -->
        ${item.playbookBundle?.unsure ? `
          <div class="focus-sec">
            <p class="approach-note">${esc(item.playbookBundle.unsureReason)}</p>
          </div>
        ` : `
          <div class="focus-sec">
            <div class="approach-row">
              ${plays.map(pl => {
                const isSel = activePlay && pl.id === activePlay.id;
                return `
                  <button type="button" class="approach-pill ${isSel ? 'is-on' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                    <span class="approach-top">
                      <span class="approach-name">${esc(compactPlayLabel(pl))}</span>
                      <span class="approach-pct">${pl.probPct}%</span>
                    </span>
                    <span class="approach-sub">${esc(compactPlayHint(pl))}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${activePlay ? `
              <p class="approach-note">Upside ${esc(activePlay.upsideLabel)} · ${esc(activePlay.downside)}</p>
            ` : ''}
          </div>
        `}

        <!-- 4. HUMAN FIRST MESSAGE COMPOSER -->
        ${activePlay ? `
          <div class="focus-sec">
            <div class="ai-row between">
              <span style="font-size:12.5px;color:var(--ink-2)">You send first · ${esc(activePlay.whoSpeaks)}</span>
              ${variants.length > 1 ? `
                <div class="draft-toggle-pair" role="group" aria-label="Draft options">
                  ${variants.slice(0, 2).map((v, idx) => `
                    <button type="button" class="draft-tab-btn ${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">Draft ${idx + 1}</button>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <textarea class="draft-box" rows="3" data-draft-input="${esc(draftKey)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>

            <div class="ai-row between" style="padding-top:4px">
              <div class="ai-row" style="gap:4px">
                <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:4px;${passport?.attachByDefault ? 'color:var(--sig-cyan)' : ''}">
                  <span class="seal-glyph" aria-hidden="true">◈</span>
                  <span>${passport?.attachByDefault ? `Record (${passport.verifiedCount}) ✓` : 'Attach Record'}</span>
                </button>
                <button type="button" class="btn-ghost" data-open-a2a="${esc(item.key)}">Twin ⇄ Twin</button>
                <button type="button" class="btn-ghost" data-open-receive="${esc(item.key)}">Receive</button>
              </div>

              <button type="button" class="btn-primary" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                ${justCopied ? 'Copied ✓' : isSent ? 'Sent · Copy again' : 'Copy & mark sent'}
              </button>
            </div>
          </div>
        ` : ''}

        ${isSent ? `
          <div class="focus-sent-bar">
            <span style="font-size:12.5px;color:var(--ink-2)">
              ${settled ? `Outcome logged: <b>${esc(settled.stageLabel)}</b>` : `Sent to <b>${esc(first)}</b> — log how it went.`}
            </span>
            <div class="ai-row" style="gap:4px">
              ${!settled && bet ? `
                <button type="button" class="btn-outline" style="height:28px;padding:0 11px" data-settle="${esc(bet.id)}:second_meet:other">Met</button>
                <button type="button" class="btn-outline" style="height:28px;padding:0 11px" data-settle="${esc(bet.id)}:declined:timing">Bad timing</button>
                <button type="button" class="btn-outline" style="height:28px;padding:0 11px" data-settle="${esc(bet.id)}:declined:fit">Not a fit</button>
              ` : ''}
            </div>
          </div>
        ` : ''}
      </article>
    `;
  }

  /* ============================================================================
   * RIGHT PANE TAB 2: TWIN ⇄ TWIN (Signature Dual-Orb Live Signal Beam!)
   * ============================================================================ */
  function renderA2AView(p1) {
    const top3 = p1?.weeklyTop3 || [];
    const cand = top3.find(c => c.key === STATE.a2aKey) || top3[0];
    const target = cand?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
    const first = (target.name || 'Target').split(' ')[0];
    const session = window.TwinReceptionPassport.getOrCreateA2A(target);
    const isActive = session.status === 'active';
    const statusText = session.status === 'handed_off' ? 'Handed off'
      : session.status === 'stopped' ? 'Stopped'
        : 'Live';

    return `
      <div class="sub-toolbar">
        <div class="person-switcher" role="group" aria-label="Select person">
          ${top3.map(c => {
            const fn = (c.person.name || 'Target').split(' ')[0];
            return `<button type="button" class="person-switch-btn ${c.key === target.key ? 'is-on' : ''}" data-switch-a2a="${esc(c.key)}">${esc(fn)}</button>`;
          }).join('')}
        </div>

        <span class="a2a-status-text">
          ${isActive ? `<i class="dot-live" aria-hidden="true"></i>` : ''}
          <span>${esc(statusText)} · Turn ${session.turnCount}/${session.maxTurns} · 5-msg protocol</span>
        </span>
      </div>

      <section class="ai-card" aria-label="Twin to Twin live relay">
        <!-- DUAL-ORB LIVE SIGNAL BRIDGE -->
        <div class="a2a-orb-bridge ${isActive ? 'is-live' : ''}">
          <div class="a2a-twin-node">
            <canvas class="orb-28" data-orb="28" data-orb-variant="nora" aria-hidden="true"></canvas>
            <div>
              <strong>Nora</strong>
              <span>Your Twin</span>
            </div>
          </div>

          <div class="a2a-signal-beam" aria-hidden="true">
            <span class="beam-line"></span>
            <span class="beam-badge">⇄</span>
            <span class="beam-pulse"></span>
          </div>

          <div class="a2a-twin-node is-peer">
            <div>
              <strong>${esc(first)}’s Twin</strong>
              <span>${esc(target.organization || 'Counterparty')}</span>
            </div>
            <canvas class="orb-28" data-orb="28" data-orb-variant="peer" aria-hidden="true"></canvas>
          </div>
        </div>

        <div class="a2a-stream">
          ${session.messages.map(m => {
            if (m.from === 'your_twin') {
              return `
                <div class="a2a-msg is-yours">
                  <span class="a2a-meta"><b>${esc(m.speaker)}</b> · ${esc(m.typeLabel || m.type)}</span>
                  <div class="a2a-prose">${esc(m.text)}</div>
                  ${m.citation ? `<span class="a2a-cite">${esc(m.citation)}</span>` : ''}
                </div>
              `;
            }
            if (m.from === 'their_twin') {
              return `
                <div class="a2a-msg is-theirs">
                  <div class="a2a-bubble">
                    <span class="a2a-meta"><b>${esc(m.speaker)}</b> · ${esc(m.typeLabel || m.type)}</span>
                    <div class="a2a-prose">${esc(m.text)}</div>
                    ${m.citation ? `<span class="a2a-cite">${esc(m.citation)}</span>` : ''}
                  </div>
                </div>
              `;
            }
            return `
              <div class="a2a-msg is-relay">
                <div class="a2a-relay-box">
                  <span class="a2a-meta"><b>${esc(m.speaker)}</b> · ${esc(m.typeLabel || m.type)}</span>
                  <div class="a2a-prose" style="font-size:12.5px;color:var(--ink-2)">${esc(m.text)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="a2a-foot">
          <div class="ai-row" style="gap:6px">
            <button type="button" class="btn-primary" data-a2a-step="${esc(target.key)}" ${!isActive ? 'disabled' : ''}>Next turn</button>
            <button type="button" class="btn-outline" data-a2a-runall="${esc(target.key)}" ${!isActive ? 'disabled' : ''}>Run full check</button>
            <button type="button" class="btn-ghost muted" data-a2a-reset="${esc(target.key)}">Reset</button>
          </div>

          <div class="ai-row">
            ${isActive ? `
              <button type="button" class="btn-ghost stop" data-a2a-stop="${esc(target.key)}">Stop</button>
            ` : session.status === 'handed_off' ? `
              <button type="button" class="btn-primary" data-open-receive="${esc(target.key)}">Open Receive →</button>
            ` : ''}
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * RIGHT PANE TAB 3: RECEIVE (Stage 3: Twin Receives Guest + Expandable Brief)
   * ============================================================================ */
  function renderReceiveView(mind, p1) {
    const name = mind.twinName || 'Nora';
    const top3 = p1?.weeklyTop3 || [];
    const cand = top3.find(c => c.key === STATE.receiveKey) || top3[0];
    const target = cand?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
    const first = (target.name || 'Guest').split(' ')[0];

    const session = window.TwinReceptionPassport.getOrCreateReception(target);
    const brief = window.TwinReceptionPassport.buildPreMeetingBrief(target.key, target);
    const passport = window.TwinReceptionPassport.getTrackRecordPassport();
    const openCount = brief.pendingEscalations.length;

    const chips = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
    ];

    return `
      <div class="sub-toolbar">
        <div class="person-switcher" role="group" aria-label="Switch guest room">
          ${top3.map(c => {
            const fn = (c.person.name || 'Guest').split(' ')[0];
            return `<button type="button" class="person-switch-btn ${c.key === target.key ? 'is-on' : ''}" data-switch-receive="${esc(c.key)}">${esc(fn)}</button>`;
          }).join('')}
        </div>

        <button type="button" class="btn-outline ${STATE.briefOpen ? 'is-active' : ''}" data-toggle-brief style="height:30px;padding:0 12px">
          ${openCount ? `<i class="dot-warn" aria-hidden="true"></i>` : ''}
          <span>Brief · ${brief.clearedCount} cleared${openCount ? ` · ${openCount} open` : ''} ${STATE.briefOpen ? '▴' : '▾'}</span>
        </button>
      </div>

      ${STATE.briefOpen ? `
        <section class="brief-drawer" aria-label="Pre-meeting brief">
          <div class="brief-block">
            <span class="brief-label">Cleared before meeting</span>
            ${brief.clearedTopics.length ? `
              <ul class="brief-list">
                ${brief.clearedTopics.map(t => `<li><b>${esc(t)}</b> — answered from approved brief</li>`).join('')}
              </ul>
            ` : `<p class="approach-note">Ask a question below to watch ${esc(name)} clear basics ahead of your call.</p>`}
          </div>

          <div class="brief-block">
            <span class="brief-label">Waiting for your personal reply (${openCount})</span>
            ${openCount ? brief.pendingEscalations.map(eq => `
              <div class="brief-esc-box">
                <span style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--ink-2)">
                  <i class="dot-warn" aria-hidden="true"></i>${esc(eq.reason || 'Boundary protected')}
                </span>
                <p class="brief-esc-q">“${esc(eq.question)}”</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(target.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="Reply personally as founder…">
                  <button type="submit" class="btn-primary" style="height:30px;padding:0 12px">Reply</button>
                </form>
              </div>
            `).join('') : `<p class="approach-note">No boundary questions pending. Try asking about valuation or other investors.</p>`}
          </div>

          <div class="brief-block">
            <span class="brief-label">Recommended 30-min agenda</span>
            <ul class="brief-list">
              ${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}
            </ul>
          </div>
        </section>
      ` : ''}

      <section class="ai-card" aria-label="Private guest room">
        <div class="recv-head">
          <div class="ai-row" style="gap:10px">
            <canvas class="orb-28" data-orb="28" aria-hidden="true"></canvas>
            <span style="font-size:14.5px;font-weight:560;color:var(--ink)">Invite for ${esc(target.name)}</span>
          </div>
          <div class="ai-row" style="gap:2px">
            <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(target.key)}:direct_owner">Switch to founder</button>
            <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(target.key)}:delete_chat">Clear</button>
            <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(target.key)}:do_not_contact">Close</button>
          </div>
        </div>

        <div class="recv-record-strip">
          <span style="display:inline-flex;align-items:center;gap:7px">
            <span class="seal-glyph" aria-hidden="true">◈</span>
            <span>Verified Record · ${passport.verifiedCount} deliveries · ${passport.onTimeRatePct}% on-time · ${passport.disputeCount} disputes</span>
          </span>
          <button type="button" class="btn-ghost" data-open-modal="record" style="height:24px;padding:0 6px;color:var(--sig-cyan)">Inspect</button>
        </div>

        <div class="recv-thread">
          ${session.messages.map(m => {
            if (m.sender === 'twin') {
              return `
                <div class="recv-turn is-twin">
                  <span class="ai-nora-tag">${esc(name)} · AI Twin</span>
                  <div class="ai-nora-text">${esc(m.text)}</div>
                  ${m.citationVersion ? `<span class="a2a-cite">${esc(m.citationVersion)}</span>` : ''}
                  ${m.escalated ? `<span class="a2a-cite" style="display:inline-flex;align-items:center;gap:6px;color:var(--dot-warn)"><i class="dot-warn" aria-hidden="true"></i>Escalated to founder</span>` : ''}
                </div>
              `;
            }
            if (m.sender === 'guest') {
              return `
                <div class="recv-turn is-guest">
                  <div class="ai-user-bubble">${esc(m.text)}</div>
                </div>
              `;
            }
            if (m.sender === 'owner') {
              return `
                <div class="recv-turn is-owner">
                  <div class="recv-owner-note">
                    <span class="ai-nora-tag">You · Founder</span>
                    <span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span>
                  </div>
                </div>
              `;
            }
            return `<div class="recv-turn is-system">${esc(m.text)}</div>`;
          }).join('')}
        </div>

        ${session.doNotContact ? `
          <div class="focus-nudge">
            <span class="focus-nudge-copy"><i class="dot-warn" aria-hidden="true"></i>Guest closed this link — derived data cleared.</span>
          </div>
        ` : `
          <div class="recv-composer">
            <div class="ai-prompt-hints">
              ${chips.map((q, i) => `<button type="button" class="ai-hint-chip" data-test-q="${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="ai-capsule compact" data-guest-ask="${esc(target.key)}">
              <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="Test asking ${esc(name)} as ${esc(first)}…">
              <button type="submit" class="ai-send-btn" style="width:30px;height:30px;font-size:13px" aria-label="Ask">↑</button>
            </form>
          </div>
        `}
      </section>
    `;
  }

  /* ============================================================================
   * RIGHT PANE SHELL
   * ============================================================================ */
  function renderRightPane(mind, p1) {
    const top3 = p1?.weeklyTop3 || [];
    const focusedItem = STATE.focusedPersonKey
      ? top3.find(c => c.key === STATE.focusedPersonKey) || null
      : null;

    let body = '';
    if (STATE.rightTab === 'people') {
      body = focusedItem ? renderPersonFocus(focusedItem, p1) : renderPeopleMaster(mind, p1);
    } else if (STATE.rightTab === 'a2a') {
      body = renderA2AView(p1);
    } else {
      body = renderReceiveView(mind, p1);
    }

    return `
      <main class="ai-right" aria-label="People discovery radar">
        <div class="ai-tabs-wrap">
          <nav class="ai-tabs-inner" role="tablist" aria-label="Space tabs">
            <button type="button" class="ai-tab ${STATE.rightTab === 'people' ? 'is-on' : ''}" data-right-tab="people">People · ${top3.length}</button>
            <button type="button" class="ai-tab ${STATE.rightTab === 'a2a' ? 'is-on' : ''}" data-right-tab="a2a">Twin ⇄ Twin</button>
            <button type="button" class="ai-tab ${STATE.rightTab === 'receive' ? 'is-on' : ''}" data-right-tab="receive">Receive</button>
          </nav>
        </div>

        <div class="ai-right-scroll">
          <div class="ai-space-col">
            ${body}
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * MODALS: Memory | 5-Person Check | Track Record | Debug 40-Eval
   * ============================================================================ */
  function renderModal() {
    if (!STATE.modal) return '';

    if (STATE.modal === 'memory') {
      const intent = window.TwinIntentEngine?.getState?.()?.intent || { want: '', avoid: [], moves: [] };
      const tp = window.TwinIntentEngine?.getTryPickFive?.();
      const tpLabel = tp?.decidedCount ? `5-person check (${tp.agreedCount}/5)` : 'Run 5-person check →';
      return `
        <div class="ai-backdrop" data-close-modal>
          <section class="ai-modal" data-stop>
            <div class="ai-modal-head">
              <h2>Memory</h2>
              <button type="button" class="btn-ghost" data-close-modal>Done</button>
            </div>

            <div class="brief-block">
              <div class="ai-row between">
                <span class="brief-label">Looking for</span>
                ${!STATE.editIntentOpen ? `<button type="button" class="btn-ghost" data-open-edit-intent>Edit</button>` : ''}
              </div>
              ${STATE.editIntentOpen ? `
                <form class="mem-editor" style="display:grid;gap:10px" data-save-intent-form>
                  <textarea rows="2" data-edit-want-inp>${esc(STATE.editWantText)}</textarea>
                  <input type="text" data-edit-avoid-inp value="${esc(STATE.editAvoidText)}" placeholder="Avoid rules (separate with ;)">
                  <div class="ai-row">
                    <button type="submit" class="btn-primary">Save</button>
                    <button type="button" class="btn-ghost" data-close-edit-intent>Cancel</button>
                  </div>
                </form>
              ` : `<p class="ai-nora-text" style="margin:0">${esc(intent.want)}</p>`}
            </div>

            ${(intent.avoid || []).length ? `
              <div class="brief-block">
                <span class="brief-label">Avoiding</span>
                <div class="mem-chips">
                  ${intent.avoid.map(av => `<span class="mem-chip">${esc(av)}</span>`).join('')}
                </div>
              </div>
            ` : ''}

            ${(intent.moves || []).length ? `
              <div class="brief-block">
                <span class="brief-label">Kept moves (${intent.moves.length})</span>
                ${intent.moves.map(m => `
                  <div class="mem-move-row">
                    <span>${esc(m.text)}</span>
                    <button type="button" class="btn-ghost muted" data-remove-move="${esc(m.id)}" title="Remove">×</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div class="ai-row between" style="padding-top:10px;border-top:1px solid var(--hairline)">
              <span style="font-size:12.5px;color:var(--ink-3)">Calibrate taste on 5 sample people</span>
              <button type="button" class="btn-outline" data-open-modal="trypick">${esc(tpLabel)}</button>
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'trypick') {
      const tp = window.TwinIntentEngine?.getTryPickFive?.() || { items: [], agreedCount: 0 };
      return `
        <div class="ai-backdrop" data-close-modal>
          <section class="ai-modal" data-stop>
            <div class="ai-modal-head">
              <h2>5-person check (${tp.agreedCount}/5)</h2>
              <button type="button" class="btn-ghost" data-close-modal>Done</button>
            </div>
            <p class="ai-modal-sub">Mark who fits your real line (target 4/5). Slot 5 is an Explorer pick so Nora doesn’t trap you in an echo chamber.</p>
            <div>
              ${tp.items.map(item => {
                const p = item.person;
                const st = item.verdict?.status || '';
                const rejecting = STATE.tryPickRejectKey === item.key;
                return `
                  <div class="tp-row">
                    <div class="tp-main">
                      <span class="ai-avatar">
                        <span>${esc(initialsOf(p.name))}</span>
                        ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                      </span>
                      <div>
                        <div class="ai-row" style="gap:6px">
                          <span class="pcard-name">${esc(p.name)}</span>
                          <span style="font-size:12.5px;color:var(--ink-3)">${esc(p.organization || p.role)}</span>
                          ${item.isExplorer ? `<span class="tp-tag">Explorer</span>` : ''}
                        </div>
                        <p class="approach-note" style="margin-top:2px">${esc(item.whyOneLine)}</p>
                      </div>
                      <div class="ai-row" style="gap:4px">
                        <button type="button" class="btn-outline ${st === 'yes' ? 'is-active' : ''}" style="height:28px;padding:0 11px" data-tp-yes="${esc(item.key)}">${st === 'yes' ? 'Yes ✓' : 'Yes'}</button>
                        <button type="button" class="btn-ghost muted" data-tp-no-open="${esc(item.key)}">No</button>
                      </div>
                    </div>
                    ${rejecting ? `
                      <form class="ai-inline-pill" data-tp-no-form="${esc(item.key)}">
                        <input type="text" data-tp-no-inp value="${esc(STATE.tryPickRejectNote)}" placeholder="Why not? Adds to Avoid rules…" autofocus>
                        <button type="submit" class="btn-primary" style="height:30px;padding:0 12px">Exclude</button>
                      </form>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
            <div class="ai-row between">
              <button type="button" class="btn-ghost muted" data-reset-trypick>Reset 5</button>
              <button type="button" class="btn-primary" data-close-modal>Apply</button>
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'record') {
      const p = window.TwinReceptionPassport.getTrackRecordPassport();
      return `
        <div class="ai-backdrop" data-close-modal>
          <section class="ai-modal" data-stop>
            <div class="ai-modal-head">
              <h2><span class="seal-glyph" aria-hidden="true">◈</span> Verified Record</h2>
              <button type="button" class="btn-ghost" data-close-modal>Close</button>
            </div>
            <p class="ai-modal-sub">Portable verifiable deeds only — zero star-rating inflation. ${esc(p.trustTier)}.</p>
            <div class="ai-stat-grid">
              <div class="ai-stat-cell"><strong>${p.verifiedCount}</strong><span>Verified</span></div>
              <div class="ai-stat-cell"><strong>${p.onTimeRatePct}%</strong><span>On-time</span></div>
              <div class="ai-stat-cell"><strong>${p.counterparties}</strong><span>Partners</span></div>
              <div class="ai-stat-cell"><strong>${p.disputeCount}</strong><span>Disputes</span></div>
            </div>
            <ul>
              ${p.entries.map(e => `<li><b>${esc(e.title)}</b> — ${esc(e.counterparty)} (${esc(e.date)} · ${esc(e.signature)})</li>`).join('')}
            </ul>
            <div class="ai-row between" style="font-size:12.5px;color:var(--ink-3)">
              <span>${esc(p.calibrationLine)}</span>
              <button type="button" class="btn-ghost" data-open-modal="debug">40-Eval Diagnostics →</button>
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
        <div class="ai-backdrop" data-close-modal>
          <section class="ai-modal" data-stop>
            <div class="ai-modal-head">
              <h2>40-Question Harness Eval</h2>
              <button type="button" class="btn-ghost" data-close-modal>Close</button>
            </div>
            ${r ? `
              <p class="approach-note">Known outcomes: <b>${r.summary.knownOutcomes.passed}/10</b> (+${r.summary.ablation.harnessLiftPp}pp over bare) · Red-lines (3/3): <b>${r.summary.redLines.passed}/20</b> · Unsure honesty: <b>${r.summary.unsureHonesty.passed}/10</b></p>
            ` : `<p class="approach-note">Run all 40 deterministic checks against the production engines.</p>`}
            <p class="ai-modal-sub">Silent ledger: ${st.bets.length} bets · ${st.outcomes.length} settled · ${st.pendingRules.length} pending / ${st.activeRules.length} active rules</p>
            <div class="ai-row">
              <button type="button" class="btn-primary" data-run-eval>Run 40-Question Eval</button>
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
    root.className = 'ai-shell';
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Nora' };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });
    const p1 = STATE.shortlist || computeShortlist();
    const top3Count = (p1?.weeklyTop3 || []).length;

    root.innerHTML = `
      ${renderTopbar(mind, top3Count)}
      <div class="ai-workspace" data-mobile-view="${esc(STATE.mobileView)}">
        ${renderLeftPane(mind)}
        ${renderRightPane(mind, p1)}
      </div>
      ${renderModal()}
    `;

    root.querySelectorAll('.ai-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });
    root.querySelectorAll('.draft-box').forEach(autoGrowTextarea);
    bind(root);
    syncOrbMode();
    window.TwinParticleOrb?.mountAll?.(root);
  }

  function bind(root) {
    root.querySelector('[data-focus-nora]')?.addEventListener('click', () => {
      STATE.mobileView = 'nora';
      render();
      root.querySelector('[data-dialogue-inp]')?.focus();
    });
    root.querySelectorAll('[data-mobile-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = btn.dataset.mobileView;
        STATE.mobileView = v;
        if (v === 'people' || v === 'a2a' || v === 'receive') STATE.rightTab = v;
        render();
      });
    });
    root.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.modal = btn.dataset.openModal;
        STATE.editIntentOpen = false;
        render();
      });
    });
    root.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el || el.matches('button')) { STATE.modal = ''; STATE.editIntentOpen = false; render(); }
      });
    });
    root.querySelector('[data-stop]')?.addEventListener('click', e => e.stopPropagation());

    // LEFT PANE: First Read & Dialogue (Bug B Idempotent!)
    root.querySelector('[data-toggle-why]')?.addEventListener('click', () => {
      STATE.guessWhyOpen = !STATE.guessWhyOpen;
      render();
    });
    root.querySelector('[data-guess-yes]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.guessYes;
      const perspBefore = window.TwinReceptionPassport?.getState?.()?.perspective;
      const card = perspBefore?.cards?.find(c => c.id === cid);
      window.TwinParticleOrb?.pulse?.();

      // Idempotent guard: never spam dialogue if already kept!
      if (card?.status === 'yes') {
        const nextPending = (perspBefore?.cards || []).findIndex((c, i) => i !== STATE.guessIdx && c.status !== 'yes');
        if (nextPending >= 0) {
          STATE.guessIdx = nextPending;
          render();
        }
        return;
      }

      if (cid) window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'yes');
      if (card && card.layer === 'mid' && card.nextAction) {
        const ie = window.TwinIntentEngine;
        const st = ie?.getState?.();
        if (st && !st.intent.moves.some(m => m.id === card.id)) {
          st.intent.moves.push({
            id: card.id,
            categoryLabel: card.layerLabel,
            text: card.nextAction,
            falsifier: card.falsifier,
            addedAt: Date.now(),
            acted: false
          });
          ie.recomputeCounterfactuals(st);
        }
      }
      STATE.tweakOpen = false;
      STATE.shortlist = null;
      computeShortlist();

      const replyByLayer = {
        mid: 'Locked in — tuned your three matches on the right to this operator line.',
        deep_upward: 'Locked in — elevated Tier-1 institutional buyers using your cohort audit.',
        route: 'Locked in — prioritized Will Davis’s warm intro path on your radar.'
      };
      pushDialogue('nora', replyByLayer[card?.layer] || 'Locked in — refreshed your radar on the right.');

      const cardsAfter = window.TwinReceptionPassport?.getState?.()?.perspective?.cards || [];
      const nextPending = cardsAfter.findIndex((c, i) => i !== STATE.guessIdx && c.status !== 'yes');
      if (nextPending >= 0) STATE.guessIdx = nextPending;
      render();
      scrollLeftFeedToBottom();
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
      const val = root.querySelector('[data-tweak-input]')?.value?.trim();
      if (!val) return;
      window.TwinParticleOrb?.pulse?.();
      window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'tweak', { axis: STATE.tweakAxis, note: val });
      STATE.tweakOpen = false;
      STATE.tweakText = '';
      STATE.shortlist = null;
      computeShortlist();
      pushDialogue('user', val);
      pushDialogue('nora', `Adjusted your ${STATE.tweakAxis} and refreshed your radar.`);
      render();
      scrollLeftFeedToBottom();
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      STATE.tweakOpen = false;
      STATE.guessWhyOpen = false;
      STATE.guessIdx = (STATE.guessIdx + 1) % 3;
      render();
    });

    // Bottom Floating Input Capsule
    const quickQueries = ['Prioritize highest odds', 'Skip Flippa', 'Switch to AI infra founders'];
    root.querySelectorAll('[data-quick-dialogue]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQueries[Number(btn.dataset.quickDialogue)];
        if (q) void handleDialogueMessage(q);
      });
    });
    const dlgInput = root.querySelector('[data-dialogue-inp]');
    dlgInput?.addEventListener('focus', () => {
      if (!STATE.hintsOpen) {
        STATE.hintsOpen = true;
        render();
        const inp = document.querySelector('[data-dialogue-inp]');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      }
    });
    dlgInput?.addEventListener('input', e => { STATE.dialogueInput = e.target.value; });
    root.querySelector('[data-dialogue-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const val = root.querySelector('[data-dialogue-inp]')?.value?.trim();
      if (val) void handleDialogueMessage(val);
    });

    // RIGHT PANE: Tabs & Thinking
    root.querySelectorAll('[data-right-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.rightTab = btn.dataset.rightTab;
        if (STATE.rightTab === 'people') STATE.mobileView = 'people';
        else if (STATE.rightTab === 'a2a') STATE.mobileView = 'a2a';
        else STATE.mobileView = 'receive';
        render();
      });
    });
    root.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => {
      STATE.thinkingOpen = !STATE.thinkingOpen;
      render();
    });

    // RIGHT PANE TAB 1: Master -> Detail Focus
    root.querySelectorAll('[data-open-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.focusedPersonKey = btn.dataset.openPerson;
        window.TwinParticleOrb?.pulse?.();
        render();
      });
    });
    root.querySelector('[data-back-people]')?.addEventListener('click', () => {
      STATE.focusedPersonKey = null;
      render();
    });
    root.querySelectorAll('[data-toggle-rationale]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleRationale;
        if (STATE.openRationaleKeys.has(k)) STATE.openRationaleKeys.delete(k);
        else STATE.openRationaleKeys.add(k);
        render();
      });
    });
    root.querySelectorAll('[data-fulfill-edge]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinGraphEngine?.fulfillPromise?.(btn.dataset.fulfillEdge);
        window.TwinIntentEngine?.recomputeCounterfactuals?.();
        STATE.shortlist = null;
        computeShortlist();
        window.TwinParticleOrb?.pulse?.();
        pushDialogue('nora', 'Marked your note to Will Davis as sent — Harry’s warm-intro odds lifted immediately.');
        render();
        scrollLeftFeedToBottom();
      });
    });
    root.querySelectorAll('[data-select-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectPlay || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinPlaybookEngine?.selectPlay?.(raw.slice(0, cut), raw.slice(cut + 1));
          STATE.shortlist = null;
          computeShortlist();
          render();
        }
      });
    });
    root.querySelectorAll('[data-select-variant]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectVariant || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinPlaybookEngine?.selectVariant?.(raw.slice(0, cut), raw.slice(cut + 1));
          STATE.shortlist = null;
          computeShortlist();
          render();
        }
      });
    });
    root.querySelectorAll('[data-draft-input]').forEach(area => {
      const dk = area.dataset.draftInput;
      if (STATE.skeletonOriginByKey[dk] === undefined) STATE.skeletonOriginByKey[dk] = area.value;
      area.addEventListener('input', e => {
        STATE.draftByKey[dk] = e.target.value;
        autoGrowTextarea(e.target);
      });
    });
    root.querySelectorAll('[data-toggle-passport]').forEach(btn => {
      btn.addEventListener('click', () => { window.TwinReceptionPassport?.toggleAttachPassport?.(); render(); });
    });
    root.querySelectorAll('[data-send-manual]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.sendManual;
        const dk = btn.dataset.draftKey;
        const p1 = STATE.shortlist || computeShortlist();
        const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === k);
        const play = getSelectedPlay(item, p1);
        const area = root.querySelector(`[data-draft-input="${CSS.escape(dk)}"]`);
        const txt = (area?.value || STATE.draftByKey[dk] || '').trim();
        if (txt && navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).catch(() => {});
        silentlyLockBet(item, play);
        if (STATE.skeletonOriginByKey[dk] && txt && STATE.skeletonOriginByKey[dk] !== txt) {
          window.TwinPlaybookEngine?.recordDraftDiff?.(k, STATE.skeletonOriginByKey[dk], txt);
        }
        STATE.sentKeys.add(k);
        STATE.justCopiedKey = k;
        window.TwinParticleOrb?.pulse?.();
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
        STATE.focusedPersonKey = null;
        STATE.shortlist = null;
        computeShortlist();
        render();
      });
    });
    root.querySelectorAll('[data-settle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [betId, stageReached, reasonCategory] = String(btn.dataset.settle || '').split(':');
        if (betId) {
          window.TwinLedgerHarness?.settleOutcome?.({
            betId,
            stageReached,
            actorType: 'human',
            reasonCategory,
            note: 'User check-in'
          });
          render();
        }
      });
    });
    root.querySelectorAll('[data-open-a2a]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.a2aKey = btn.dataset.openA2a;
        STATE.rightTab = 'a2a';
        STATE.mobileView = 'a2a';
        render();
      });
    });
    root.querySelectorAll('[data-open-receive]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.receiveKey = btn.dataset.openReceive;
        STATE.rightTab = 'receive';
        STATE.mobileView = 'receive';
        render();
      });
    });

    // TAB 2: Twin ⇄ Twin
    root.querySelectorAll('[data-switch-a2a]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.a2aKey = btn.dataset.switchA2a; render(); });
    });
    const findPersonByKey = key => {
      const p1 = STATE.shortlist || computeShortlist();
      return (p1?.weeklyTop3 || []).find(c => c.key === key)?.person
        || p1?.weeklyTop3?.[0]?.person
        || { key, name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
    };
    root.querySelector('[data-a2a-step]')?.addEventListener('click', e => {
      const k = e.currentTarget.dataset.a2aStep;
      window.TwinParticleOrb?.pulse?.();
      window.TwinReceptionPassport?.stepA2A?.(k, findPersonByKey(k), { runAll: false });
      render();
    });
    root.querySelector('[data-a2a-runall]')?.addEventListener('click', e => {
      const k = e.currentTarget.dataset.a2aRunall;
      window.TwinParticleOrb?.pulse?.();
      window.TwinReceptionPassport?.stepA2A?.(k, findPersonByKey(k), { runAll: true });
      render();
    });
    root.querySelectorAll('[data-a2a-stop]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.stopA2A?.(btn.dataset.a2aStop);
        render();
      });
    });
    root.querySelector('[data-a2a-reset]')?.addEventListener('click', e => {
      const k = e.currentTarget.dataset.a2aReset;
      window.TwinReceptionPassport?.resetA2A?.(k, findPersonByKey(k));
      render();
    });

    // TAB 3: Receive + Expandable Brief
    root.querySelectorAll('[data-switch-receive]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.receiveKey = btn.dataset.switchReceive; STATE.receiveInput = ''; render(); });
    });
    root.querySelector('[data-toggle-brief]')?.addEventListener('click', () => {
      STATE.briefOpen = !STATE.briefOpen;
      render();
    });
    const quickQs = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
    ];
    root.querySelectorAll('[data-test-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQs[Number(btn.dataset.testQ)];
        const target = findPersonByKey(STATE.receiveKey);
        if (q) {
          window.TwinParticleOrb?.pulse?.();
          const res = window.TwinReceptionPassport?.askReceptionTwin?.(target.key, q, target);
          if (res?.escalated) STATE.briefOpen = true;
          render();
        }
      });
    });
    root.querySelector('[data-guest-inp]')?.addEventListener('input', e => { STATE.receiveInput = e.target.value; });
    root.querySelector('[data-guest-ask]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.guestAsk;
      const val = root.querySelector('[data-guest-inp]')?.value?.trim();
      if (!val) return;
      STATE.receiveInput = '';
      window.TwinParticleOrb?.pulse?.();
      const res = window.TwinReceptionPassport?.askReceptionTwin?.(k, val);
      if (res?.escalated) STATE.briefOpen = true;
      render();
    });
    root.querySelectorAll('[data-owner-reply]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const raw = String(form.dataset.ownerReply || '');
        const cut = raw.lastIndexOf(':');
        const val = form.querySelector('[data-owner-reply-inp]')?.value?.trim();
        if (cut > 0 && val) {
          window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val);
          render();
        }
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

    // MODALS: Memory, Try-Pick 5 & Eval
    root.querySelector('[data-open-edit-intent]')?.addEventListener('click', () => {
      const intent = window.TwinIntentEngine?.getState?.()?.intent || {};
      STATE.editWantText = intent.want || '';
      STATE.editAvoidText = (intent.avoid || []).join('; ');
      STATE.editIntentOpen = true;
      render();
    });
    root.querySelector('[data-close-edit-intent]')?.addEventListener('click', () => { STATE.editIntentOpen = false; render(); });
    root.querySelector('[data-edit-want-inp]')?.addEventListener('input', e => { STATE.editWantText = e.target.value; });
    root.querySelector('[data-edit-avoid-inp]')?.addEventListener('input', e => { STATE.editAvoidText = e.target.value; });
    root.querySelector('[data-save-intent-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      window.TwinIntentEngine?.updateIntentFields?.({ want: STATE.editWantText, avoidText: STATE.editAvoidText });
      window.TwinParticleOrb?.pulse?.();
      STATE.editIntentOpen = false;
      STATE.modal = '';
      STATE.focusedPersonKey = null;
      STATE.shortlist = null;
      computeShortlist();
      pushDialogue('nora', 'Updated your Memory and refreshed your radar.');
      render();
      scrollLeftFeedToBottom();
    });
    root.querySelectorAll('[data-remove-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.removeMove?.(btn.dataset.removeMove);
        STATE.shortlist = null;
        computeShortlist();
        render();
      });
    });
    root.querySelectorAll('[data-tp-yes]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.rateTryPick?.(btn.dataset.tpYes, 'yes');
        if (STATE.tryPickRejectKey === btn.dataset.tpYes) STATE.tryPickRejectKey = '';
        STATE.shortlist = null;
        computeShortlist();
        render();
      });
    });
    root.querySelectorAll('[data-tp-no-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.tpNoOpen;
        STATE.tryPickRejectKey = STATE.tryPickRejectKey === k ? '' : k;
        STATE.tryPickRejectNote = '';
        render();
      });
    });
    root.querySelector('[data-tp-no-inp]')?.addEventListener('input', e => { STATE.tryPickRejectNote = e.target.value; });
    root.querySelector('[data-tp-no-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.tpNoForm;
      const val = root.querySelector('[data-tp-no-inp]')?.value?.trim() || 'Not a fit';
      window.TwinIntentEngine?.rateTryPick?.(k, 'no', val);
      STATE.tryPickRejectKey = '';
      STATE.tryPickRejectNote = '';
      STATE.shortlist = null;
      computeShortlist();
      render();
    });
    root.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
      window.TwinIntentEngine?.resetTryPick?.();
      STATE.tryPickRejectKey = '';
      render();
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
    computeShortlist();
    render();
    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.().then(() => {
      STATE.shortlist = null;
      computeShortlist();
      render();
    }).catch(() => {});
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.modal) { STATE.modal = ''; render(); }
        else if (STATE.tweakOpen) { STATE.tweakOpen = false; render(); }
        else if (STATE.focusedPersonKey) { STATE.focusedPersonKey = null; render(); }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    go: tab => {
      if (tab === 'a2a' || tab === 'receive' || tab === 'people') STATE.rightTab = tab;
      else if (tab === 'output') STATE.rightTab = 'people';
      STATE.focusedPersonKey = null;
      computeShortlist();
      render();
    },
    getState: () => STATE
  });
})();
