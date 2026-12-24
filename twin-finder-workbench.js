/* LokaChat AI Twin · Luminous Daylight 3-Doc Causal Workbench (v9)
 * Zero "People" tab · Zero "Receive" tab · Bright VisionOS Daylight Glass
 * True Causal Loop:
 *   Stage 1 (Perspective · 透视 1.0): First-Sentence Guess + 4 Non-LLM Pillars + Interventions + Inline 5-Person Try-Pick (30m -> 3m)
 *   Stage 2 (Scout & Path · 找人 1.0): 1.1s Live Thinking -> Max 3 People with Explicit Visual Reach Path Chain + Human Opens First + On-Demand Reception Twin (10h -> 1h)
 *   Stage 3 (Twin <-> Twin): Elevated Dual-Orb Flowing Optical Beam + Real-Time Multi-Twin Concurrent Streaming Feed
 *   Stage 4 (Folding · 折叠 1.0): 7-Field Record Passport + Formula-Driven Delegation Ladder (3.2x / 5->x2 / default -2 tiers / 30% cap / Machine-Verifiable Predicates)
 */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';
  const fmtUsd = n => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');

  const STATE = {
    stage: 'perspective',         // 'perspective' | 'scout' | 'a2a' | 'folding'
    mobileView: 'nora',           // 'nora' | 'perspective' | 'scout' | 'a2a' | 'folding'
    scoutPhase: 'standby',        // 'standby' | 'scouting' | 'ready'
    scoutStep: 0,                 // 1 | 2 | 3 during 1.1s live sequence
    scoutTimers: [],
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
    focusedPersonKey: null,
    openRationaleKeys: new Set(),
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    justCopiedKey: '',
    receptionOpenKey: '',         // Inline on-demand Reception Twin inside Focus Detail (after Sent!)
    receiveInput: '',
    // Multi-Twin Concurrent Live Stream State (Twin <-> Twin)
    a2aFilter: 'all',             // 'all' | targetKey
    a2aStreamState: 'idle',       // 'idle' | 'streaming' | 'paused' | 'complete' | 'stopped'
    a2aFeed: [],                  // Newest-first stream items
    a2aEmittedByKey: {},          // { [key]: count }
    a2aCursor: 0,
    a2aActivePeerKey: '',
    a2aTimerId: 0,
    // Inline Try-Pick & Memory Editor
    tryPickRejectKey: '',
    tryPickRejectNote: '',
    editIntentOpen: false,
    editWantText: '',
    editAvoidText: '',
    modal: '',                    // '' | 'memory' | 'tenx' | 'debug'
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

  function clearScoutTimers() {
    for (const id of STATE.scoutTimers) clearTimeout(id);
    STATE.scoutTimers = [];
  }

  function stopA2ATimer() {
    if (STATE.a2aTimerId) {
      clearInterval(STATE.a2aTimerId);
      STATE.a2aTimerId = 0;
    }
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
    if (top3.length && STATE.focusedPersonKey && !top3.some(c => c.key === STATE.focusedPersonKey)) {
      STATE.focusedPersonKey = null;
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

  function renderPathChain(item) {
    const p = item.person;
    const bestPath = item?.fpt?.exchange?.bestPath;
    if (bestPath?.introducerName) {
      const introShort = bestPath.introducerName.split(' (')[0];
      const trustLbl = bestPath.trustLevel ? `L${bestPath.trustLevel === 'give' ? 3 : bestPath.trustLevel === 'lend' ? 2 : 1} ${bestPath.trustLevel}` : 'Warm';
      const hasOverdue = Boolean(bestPath.overduePromise);
      return `
        <div class="path-chain" aria-label="Reach path">
          <span class="path-node is-me">You</span>
          <span class="path-hop">──▶</span>
          <span class="path-node ${hasOverdue ? 'is-warn' : 'is-ok'}">
            ${hasOverdue ? `<i class="dot-warn" aria-hidden="true"></i>` : `<i class="dot-live" aria-hidden="true"></i>`}
            <span>${esc(introShort)} · ${hasOverdue ? `${esc(trustLbl)} · 14d overdue` : `${esc(trustLbl)} · Ready`}</span>
          </span>
          <span class="path-hop">──▶</span>
          <span class="path-node is-target">${esc(p.name.split(' ')[0])} · ${esc(p.organization || 'Target')}</span>
        </div>
      `;
    }
    const channelHint = String(item?.fpt?.path?.why || 'Direct verified channel').split('—')[0].trim();
    return `
      <div class="path-chain" aria-label="Reach path">
        <span class="path-node is-me">You</span>
        <span class="path-hop">──▶</span>
        <span class="path-node">${esc(channelHint || 'Direct verified channel')}</span>
        <span class="path-hop">──▶</span>
        <span class="path-node is-target">${esc(p.name.split(' ')[0])} · ${esc(p.organization || 'Target')}</span>
      </div>
    `;
  }

  function enrichGuessSpec(card, intentState) {
    const ivs = intentState?.interventions || [];
    const overdueIv = ivs.find(i => i.id === 'cf_fulfill_overdue');
    if (!card) {
      return {
        why: 'From your 6-week underwriting traces.',
        impact: 'Focuses your weekly shortlist to three verified people.',
        tradeOff: 'Skips cold lists in favor of high-trust depth.',
        wrongIf: 'Fewer than 4 of 5 calibration picks feel worth meeting.'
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
        tradeOff: card.tradeOff || 'Higher scrutiny on raw data; requires sharing one past miss candidly.',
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
    if (STATE.isThinking || STATE.scoutPhase === 'scouting') orb.setState('thinking');
    else if (STATE.stage === 'a2a' || STATE.receptionOpenKey) orb.setState('receiving');
    else orb.setState('idle');
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(92, Math.min(200, el.scrollHeight)) + 'px';
  }

  /* ============================================================================
   * CAUSAL TRANSITION: Confirm / Adjust / Chat -> 1.1s Live Scouting -> Stage 2!
   * ============================================================================ */
  function startScoutSequence(targetStage = 'scout') {
    clearScoutTimers();
    STATE.scoutPhase = 'scouting';
    STATE.scoutStep = 1;
    STATE.stage = targetStage;
    STATE.focusedPersonKey = null;
    STATE.isThinking = true;
    if (window.innerWidth <= 920) STATE.mobileView = targetStage;
    syncOrbMode();
    window.TwinParticleOrb?.pulse?.();
    render();

    const t1 = setTimeout(() => {
      STATE.scoutStep = 2;
      render();
    }, 360);

    const t2 = setTimeout(() => {
      STATE.scoutStep = 3;
      render();
    }, 720);

    const t3 = setTimeout(() => {
      STATE.shortlist = null;
      const p1 = computeShortlist();
      STATE.scoutPhase = 'ready';
      STATE.isThinking = false;
      initMultiTwinStream(p1?.weeklyTop3 || [], false);
      syncOrbMode();
      window.TwinParticleOrb?.pulse?.({ strength: 0.78 });
      render();
      if (STATE.stage === 'a2a') ensureMultiTwinStreaming();
    }, 1080);

    STATE.scoutTimers = [t1, t2, t3];
  }

  /* ============================================================================
   * MULTI-TWIN CONCURRENT LIVE STREAMING ENGINE (Zero-Flicker Partial Prepend!)
   * ============================================================================ */
  function makeStreamEvent(cand, msg, turnNum, maxTurns) {
    const p = cand.person;
    return {
      id: `${cand.key}::${msg.id}::${turnNum}`,
      targetKey: cand.key,
      targetFirst: (p.name || 'Target').split(' ')[0],
      targetName: p.name,
      targetOrg: p.organization || 'Counterparty',
      from: msg.from,
      speaker: msg.speaker,
      type: msg.type,
      typeLabel: msg.typeLabel || msg.type,
      text: msg.text,
      citation: msg.citation || '',
      turnNum,
      maxTurns
    };
  }

  function initMultiTwinStream(top3, resetSessions = false) {
    stopA2ATimer();
    STATE.a2aFeed = [];
    STATE.a2aEmittedByKey = {};
    STATE.a2aCursor = 0;
    STATE.a2aStreamState = 'idle';

    if (!top3.length) return;
    STATE.a2aActivePeerKey = top3[0].key;

    // Seed initial mutual disclosure across all 3 Twins so stream opens rich & alive
    for (const c of top3) {
      const s = resetSessions
        ? window.TwinReceptionPassport.resetA2A(c.key, c.person)
        : window.TwinReceptionPassport.getOrCreateA2A(c.person);
      const firstMsg = s.messages[0];
      if (firstMsg) {
        STATE.a2aFeed.unshift(makeStreamEvent(c, firstMsg, 1, s.maxTurns));
        STATE.a2aEmittedByKey[c.key] = 1;
      } else {
        STATE.a2aEmittedByKey[c.key] = 0;
      }
    }
  }

  function renderA2AFeedRow(ev, isFresh = false) {
    const isStopped = ev.typeLabel === 'Stopped';
    const tagCls = isStopped ? 'is-stopped' : `is-${ev.type}`;
    const whoText = ev.from === 'your_twin'
      ? `Nora → ${ev.targetFirst}’s Twin`
      : ev.from === 'their_twin'
        ? `${ev.targetFirst}’s Twin → Nora`
        : `Loka Relay · ${ev.targetFirst}`;
    return `
      <article class="stream-row is-${esc(ev.from)} is-type-${esc(ev.type)} ${isStopped ? 'is-stopped' : ''} ${isFresh ? 'is-new' : ''}">
        <span class="stream-dot" aria-hidden="true"></span>
        <div class="stream-main">
          <div class="stream-head">
            <div class="stream-who">
              <strong>${esc(whoText)}</strong>
              <span class="proto-tag ${tagCls}">${esc(ev.typeLabel)}</span>
            </div>
            <span class="stream-turn">T${ev.turnNum}/${ev.maxTurns}</span>
          </div>
          <p class="stream-text">${esc(ev.text)}</p>
          <div class="stream-foot">
            <span class="stream-cite">${esc(ev.citation || ev.targetOrg)}</span>
            ${ev.type === 'handoff' && !isStopped ? `
              <button type="button" class="stream-cta" data-jump-focus="${esc(ev.targetKey)}">Draft first message →</button>
            ` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function syncBridgeLiveDom(ev, top3) {
    const peerNameEl = document.querySelector('[data-bridge-peer-name]');
    const peerOrgEl = document.querySelector('[data-bridge-peer-org]');
    const glyphEl = document.querySelector('[data-bridge-glyph]');
    const statusEl = document.querySelector('[data-a2a-status-label]');
    const bridgeEl = document.querySelector('.a2a-orb-bridge');

    if (ev && peerNameEl) peerNameEl.textContent = `${ev.targetFirst}’s Twin`;
    if (ev && peerOrgEl) peerOrgEl.textContent = ev.targetOrg;
    if (ev && glyphEl) {
      glyphEl.textContent = ev.type === 'handoff' ? '✓'
        : ev.from === 'your_twin' ? '→'
          : ev.from === 'their_twin' ? '←' : '⇄';
    }
    if (statusEl) {
      statusEl.textContent = STATE.a2aStreamState === 'streaming' ? 'Streaming live'
        : STATE.a2aStreamState === 'complete' ? `All ${top3.length} pre-checked`
          : STATE.a2aStreamState === 'paused' ? 'Paused'
            : STATE.a2aStreamState === 'stopped' ? 'Stopped'
              : 'Ready';
    }
    if (bridgeEl) {
      bridgeEl.classList.toggle('is-live', STATE.a2aStreamState === 'streaming');
    }
  }

  function tickMultiTwinStream() {
    if (STATE.a2aStreamState !== 'streaming') {
      stopA2ATimer();
      return;
    }
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) {
      stopA2ATimer();
      return;
    }

    let emittedEvent = null;
    for (let tries = 0; tries < top3.length; tries++) {
      const idx = (STATE.a2aCursor + tries) % top3.length;
      const cand = top3[idx];
      const session = window.TwinReceptionPassport.getOrCreateA2A(cand.person);
      const emittedCount = STATE.a2aEmittedByKey[cand.key] || 0;

      if (emittedCount < session.messages.length) {
        const msg = session.messages[emittedCount];
        STATE.a2aEmittedByKey[cand.key] = emittedCount + 1;
        emittedEvent = makeStreamEvent(cand, msg, emittedCount + 1, session.maxTurns);
        STATE.a2aCursor = (idx + 1) % top3.length;
        break;
      }

      if (session.status === 'active') {
        const nextSession = window.TwinReceptionPassport.stepA2A(cand.key, cand.person, { runAll: false });
        const msg = nextSession.messages[nextSession.messages.length - 1];
        if (msg) {
          STATE.a2aEmittedByKey[cand.key] = nextSession.messages.length;
          emittedEvent = makeStreamEvent(cand, msg, nextSession.messages.length, nextSession.maxTurns);
          STATE.a2aCursor = (idx + 1) % top3.length;
          break;
        }
      }
    }

    if (!emittedEvent) {
      STATE.a2aStreamState = 'complete';
      stopA2ATimer();
      syncBridgeLiveDom(null, top3);
      return;
    }

    STATE.a2aFeed.unshift(emittedEvent);
    STATE.a2aActivePeerKey = emittedEvent.targetKey;

    // Zero-flicker partial DOM prepend so 32px Particle Orbs & Dual-Beam NEVER reset!
    if (STATE.stage === 'a2a') {
      const feedEl = document.querySelector('[data-a2a-feed-list]');
      if (feedEl && (STATE.a2aFilter === 'all' || STATE.a2aFilter === emittedEvent.targetKey)) {
        feedEl.insertAdjacentHTML('afterbegin', renderA2AFeedRow(emittedEvent, true));
        const newestJump = feedEl.querySelector('.stream-row:first-child [data-jump-focus]');
        if (newestJump) {
          newestJump.addEventListener('click', () => {
            STATE.focusedPersonKey = newestJump.dataset.jumpFocus;
            STATE.stage = 'scout';
            STATE.mobileView = 'scout';
            render();
          });
        }
      }
      syncBridgeLiveDom(emittedEvent, top3);
    }
  }

  function ensureMultiTwinStreaming() {
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) return;
    if (!STATE.a2aFeed.length) initMultiTwinStream(top3, false);
    if (STATE.a2aStreamState === 'paused' || STATE.a2aStreamState === 'stopped' || STATE.a2aStreamState === 'complete') return;
    STATE.a2aStreamState = 'streaming';
    stopA2ATimer();
    STATE.a2aTimerId = window.setInterval(tickMultiTwinStream, 760);
  }

  function stopAllA2AStreams() {
    stopA2ATimer();
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    for (const c of top3) {
      const s = window.TwinReceptionPassport.getOrCreateA2A(c.person);
      if (s.status === 'active') {
        window.TwinReceptionPassport.stopA2A(c.key);
      }
    }
    STATE.a2aStreamState = 'stopped';
    STATE.a2aFeed.unshift({
      id: 'stop_all_' + Date.now(),
      targetKey: 'all',
      targetFirst: 'All Twins',
      targetName: 'All Twins',
      targetOrg: 'Owner Stop Override',
      from: 'relay',
      speaker: 'Loka Relay',
      type: 'handoff',
      typeLabel: 'Stopped',
      text: 'All Twin ⇄ Twin streams halted immediately by owner. No further messages exchanged.',
      citation: 'Owner Stop Override',
      turnNum: 0,
      maxTurns: 10
    });
    render();
  }

  /* ============================================================================
   * NATURAL-LANGUAGE DIALOGUE HANDLER (Left Chamber -> Drives Causal Pipeline!)
   * ============================================================================ */
  async function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    pushDialogue('user', text);
    STATE.dialogueInput = '';
    STATE.hintsOpen = false;
    window.TwinParticleOrb?.pulse?.();

    const low = text.toLowerCase();
    const ie = window.TwinIntentEngine;
    const pb = window.TwinPlaybookEngine;

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no|不要|排除|过滤)\s+(.+)$/i)
      || text.match(/(?:skip|avoid|exclude|不要|排除)\s+([a-z0-9\-\s\u4e00-\u9fff]{2,36})/i);

    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?。！？]+$/, '');
      const curAvoid = ie?.getState?.()?.intent?.avoid || [];
      const nextAvoid = [targetTerm, ...curAvoid.filter(a => a.toLowerCase() !== targetTerm.toLowerCase())];
      ie?.updateIntentFields?.({ avoidText: nextAvoid.join('; ') });
      pushDialogue('nora', `Added “${targetTerm}” to your hard Avoid gate and re-scouting your reach paths.`);
      startScoutSequence('scout');
    } else if (/higher odds|highest odds|probability|prob\b|概率|成功率/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      pushDialogue('nora', 'Prioritizing highest-odds plays across your shortlisted reach paths.');
      startScoutSequence('scout');
    } else if (/twin.*twin|agent.*agent|a2a|刷屏|预演|双分身/.test(low)) {
      pushDialogue('nora', 'Streaming live Twin ⇄ Twin pre-checks across all three targets on the right.');
      if (STATE.scoutPhase !== 'ready') startScoutSequence('a2a');
      else {
        STATE.stage = 'a2a';
        render();
        ensureMultiTwinStreaming();
      }
    } else if (/passport|ladder|folding|护照|额度|折叠/.test(low)) {
      STATE.stage = 'folding';
      pushDialogue('nora', 'Opened your 7-field Verifiable Record Passport & Delegation Ladder on the right.');
      render();
    } else {
      ie?.updateIntentFields?.({ want: text });
      window.TwinReceptionPassport?.nextGuessRound?.();
      pushDialogue('nora', 'Updated your persistent Intent Graph and deploying Nora to re-scout reach paths.');
      startScoutSequence('scout');
    }
    scrollLeftFeedToBottom();
  }

  function scrollLeftFeedToBottom() {
    requestAnimationFrame(() => {
      const feed = document.querySelector('.ai-left-scroll');
      if (feed) feed.scrollTop = feed.scrollHeight;
    });
  }

  /* ============================================================================
   * TOPBAR (48px · Zero People/Receive Tabs · 3×10x Telemetry + Persistent Intent Graph)
   * ============================================================================ */
  function renderTopbar(mind) {
    const name = mind.twinName || 'Nora';
    const intentVer = window.TwinIntentEngine?.getState?.()?.intent?.version || 1;
    const isLiveStream = STATE.a2aStreamState === 'streaming';
    return `
      <header class="ai-top">
        <button type="button" class="ai-brand" data-focus-nora>
          <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
          <span class="ai-brand-name">${esc(name)}</span>
          <span class="ai-brand-sub">AI Twin</span>
        </button>

        <div class="ai-top-right">
          <button type="button" class="ai-top-link is-seal" data-open-modal="tenx" title="Three 10× Framework Targets">
            <span class="seal-glyph" aria-hidden="true">✦</span>
            <span>3m · 1h · $2.7</span>
            <span class="tenx-pill-label" style="color:var(--ink-3)">(3×10×)</span>
          </button>
          <button type="button" class="ai-top-link" data-open-modal="memory">Memory · v${intentVer}</button>
          ${isDebug() ? `<button type="button" class="ai-top-link" data-open-modal="debug">40-Eval</button>` : ''}
        </div>
      </header>

      <nav class="ai-mobile-nav" role="tablist" aria-label="Causal mobile nav">
        <button type="button" class="ai-tab ${STATE.mobileView === 'nora' ? 'is-on' : ''}" data-mobile-view="nora">${esc(name)}</button>
        <button type="button" class="ai-tab ${STATE.mobileView === 'perspective' ? 'is-on' : ''}" data-mobile-view="perspective">1 猜你校准</button>
        <button type="button" class="ai-tab ${STATE.mobileView === 'scout' ? 'is-on' : ''}" data-mobile-view="scout">2 找人路径</button>
        <button type="button" class="ai-tab ${STATE.mobileView === 'a2a' ? 'is-on' : ''}" data-mobile-view="a2a">3 Twin⇄${isLiveStream ? `<i class="dot-live"></i>` : ''}</button>
        <button type="button" class="ai-tab ${STATE.mobileView === 'folding' ? 'is-on' : ''}" data-mobile-view="folding">4 护照额度</button>
      </nav>
    `;
  }

  /* ============================================================================
   * LEFT PANE: LUMINOUS TWIN CHAMBER (96px Jewel Orb · Causal Rail · First Read · Docked Capsule)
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
            <!-- 1. 96px JEWEL 3D PARTICLE ORB + CAUSAL PIPELINE STATUS -->
            <div class="nora-presence-head">
              <div class="nora-nebula-stage">
                <canvas class="orb-96" data-orb="96" aria-label="${esc(name)} AI Twin"></canvas>
              </div>
              <div class="nora-presence-meta">
                <div class="nora-status-line">
                  <i class="dot-live" aria-hidden="true"></i>
                  <span>${STATE.scoutPhase === 'scouting' ? `${esc(name)} is scouting…` : `${esc(name)} · Your Twin · Round ${persp.round}`}</span>
                </div>
                <div class="twin-relay-strip" role="status" aria-label="Causal pipeline stage">
                  <span class="relay-step ${STATE.stage === 'perspective' ? 'is-on' : ''}">1 透视</span>
                  <span class="relay-sep">→</span>
                  <span class="relay-step ${STATE.stage === 'scout' ? 'is-on' : ''}">2 找人路径</span>
                  <span class="relay-sep">→</span>
                  <span class="relay-step ${STATE.stage === 'a2a' ? 'is-on' : ''}">3 Twin⇄</span>
                  <span class="relay-sep">→</span>
                  <span class="relay-step ${STATE.stage === 'folding' ? 'is-on' : ''}">4 折叠</span>
                </div>
              </div>
            </div>

            <!-- 2. UNCANNY FIRST-SENTENCE "GUESS YOU" (《透视 1.0》) -->
            <h1 class="nora-voice">${esc(headlineText)}</h1>
            ${obsText ? `<p class="nora-subvoice">${esc(obsText)}</p>` : ''}

            <!-- 3. 1-TAP CAUSAL CONFIRM / STRUCTURED ADJUST -->
            <div class="nora-react-bar">
              <button type="button" class="btn-primary ${isKept ? 'is-kept' : ''}" data-guess-yes="${esc(card?.id || '')}" aria-pressed="${isKept ? 'true' : 'false'}">
                ${isKept ? 'Confirmed · Scouting ✓' : 'Yes, that’s it'}
              </button>
              <button type="button" class="btn-outline ${STATE.tweakOpen ? 'is-active' : ''}" data-toggle-tweak>Adjust</button>
              <button type="button" class="btn-ghost" data-next-guess>Another angle</button>
            </div>

            ${STATE.tweakOpen ? `
              <form class="ai-adjust-box" data-tweak-form="${esc(card?.id || '')}">
                <div class="ai-axis-pills">
                  ${[
                    { id: 'direction', label: 'Direction 方向' },
                    { id: 'timing', label: 'Timing 时机' },
                    { id: 'size', label: 'Degree 程度' }
                  ].map(ax => `
                    <button type="button" class="btn-outline sm ${STATE.tweakAxis === ax.id ? 'is-active' : ''}" data-tweak-axis="${ax.id}">${ax.label}</button>
                  `).join('')}
                </div>
                <div class="ai-inline-pill">
                  <input type="text" data-tweak-input value="${esc(STATE.tweakText)}" placeholder="Correct Nora’s read…" autofocus>
                  <button type="submit" class="btn-primary" style="height:30px;padding:0 12px">Update</button>
                </div>
              </form>
            ` : ''}

            <!-- 4. COLLAPSIBLE CONFIDENCE / FALSIFIER / EVIDENCE -->
            <div>
              <button type="button" class="ai-why-link" data-toggle-why aria-expanded="${STATE.guessWhyOpen ? 'true' : 'false'}">
                <span>Why? · ${card?.confidencePct || 66}% confidence</span>
                <span>${STATE.guessWhyOpen ? '▴' : '▾'}</span>
              </button>
              ${STATE.guessWhyOpen ? `
                <div class="ai-why-panel" style="margin-top:8px">
                  <div class="ai-why-row"><span>Why</span><p>${esc(spec.why)}</p></div>
                  <div class="ai-why-row"><span>Impact</span><p>${esc(spec.impact)}</p></div>
                  <div class="ai-why-row"><span>Trade-off</span><p>${esc(spec.tradeOff)}</p></div>
                  <div class="ai-why-row"><span>Falsifier</span><p>${esc(spec.wrongIf)}</p></div>
                </div>
              ` : ''}
            </div>
          </section>

          <!-- 5. LIVING CONVERSATION STREAM -->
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

        <!-- 6. ALWAYS-DOCKED FLOATING DAYLIGHT GLASS INPUT CAPSULE -->
        <div class="ai-composer-dock">
          ${STATE.hintsOpen ? `
            <div class="ai-prompt-hints">
              ${quickChips.map((ch, idx) => `<button type="button" class="ai-hint-chip" data-quick-dialogue="${idx}">${esc(ch.label)}</button>`).join('')}
            </div>
          ` : ''}
          <form class="ai-capsule" data-dialogue-form>
            <button type="button" class="ai-plus-btn" data-open-modal="memory" title="Persistent Intent Graph" aria-label="Open Memory">+</button>
            <input type="text" data-dialogue-inp value="${esc(STATE.dialogueInput)}" placeholder="Tell ${esc(name)} who to find or skip…">
            <button type="submit" class="ai-send-btn" aria-label="Send">↑</button>
          </form>
        </div>
      </aside>
    `;
  }

  /* ============================================================================
   * RIGHT STAGE 1: PERSPECTIVE (《透视 1.0》3m Input Calibration — Guess -> Interventions -> Try-Pick 5)
   * ============================================================================ */
  function renderPerspectiveStage() {
    const ie = window.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1, moves: [] }, interventions: [] };
    const tel = window.TwinReceptionPassport?.getPerspectiveTelemetry?.() || {
      structuredCorrectionsByAxis: { direction: 0, timing: 0, size: 0 },
      avgExAnteConfidencePct: 66,
      exPostCalibrationErrorPp: null,
      falsifierStatus: { triggered: false, message: 'Watching' },
      intentGraphVersion: 1
    };
    const tp = ie?.getTryPickFive?.() || { items: [], agreedCount: 0, decidedCount: 0, passedLine: false };
    const topInterventions = (intentState.interventions || []).filter(i => i.status !== 'dismissed').slice(0, 3);
    const barPct = Math.round((tp.agreedCount / 5) * 100);

    return `
      <!-- CLEAR INPUT -> OUTPUT STRUCTURAL BAR -->
      <div class="io-banner">
        <div class="io-flow">
          <span class="io-tag">IN</span>
          <span>6w traces + Intent Graph v${tel.intentGraphVersion}</span>
          <span class="path-hop">→</span>
          <span class="io-tag out">OUT</span>
          <span>Confirmed Intent Card (to Scout) + Action Log (to Folding)</span>
        </div>
        <span class="io-metric-pill">Input 10× · 30m → 3m</span>
      </div>

      <!-- 4 NON-LLM STRUCTURAL PILLARS (《透视 1.0》产品厚度) -->
      <div class="pillars-strip" aria-label="Perspective 4 structural pillars">
        <div class="pillar-cell">
          <span>Structured Correction</span>
          <strong>D:${tel.structuredCorrectionsByAxis.direction} · T:${tel.structuredCorrectionsByAxis.timing} · S:${tel.structuredCorrectionsByAxis.size}</strong>
        </div>
        <div class="pillar-cell">
          <span>Ex-Ante Confidence</span>
          <strong>${tel.avgExAnteConfidencePct}%${tel.exPostCalibrationErrorPp !== null ? ` (Δ${tel.exPostCalibrationErrorPp}pp)` : ''}</strong>
        </div>
        <div class="pillar-cell ${tel.falsifierStatus.triggered ? 'is-warn' : ''}">
          <span>Falsifier Monitor</span>
          <strong>${tel.falsifierStatus.triggered ? 'Triggered' : tp.passedLine ? '4/5 Cleared' : 'Armed'}</strong>
        </div>
        <div class="pillar-cell">
          <span>Intent Graph</span>
          <strong>Persistent v${tel.intentGraphVersion}</strong>
        </div>
      </div>

      <!-- HIGH-LEVERAGE INTERVENTION POINTS (1 min) -->
      ${topInterventions.length ? `
        <section class="ai-card" aria-label="Intervention points">
          <div class="focus-sec">
            <div class="ai-row between">
              <span class="brief-label">High-leverage interventions (1 min)</span>
              <span style="font-size:12px;color:var(--ink-3)">Independent 4-gate vetted</span>
            </div>
            <div class="iv-list">
              ${topInterventions.map(iv => {
                const kept = (intentState.intent?.moves || []).some(m => m.id === iv.id);
                return `
                  <div class="iv-row">
                    <div class="iv-copy">
                      <strong>${esc(iv.categoryLabel)} · ${esc(iv.text)}</strong>
                      <span>${esc(iv.impact)} · Cost: ${esc(iv.cost)}</span>
                    </div>
                    <button type="button" class="btn-outline sm ${kept ? 'is-active' : ''}" data-keep-iv="${esc(iv.id)}">
                      ${kept ? 'Kept ✓' : 'Keep'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- INLINE 5-PERSON TRY-PICK CALIBRATION (1.5 min · Target 4/5 + Slot 5 Explorer) -->
      <section class="ai-card" aria-label="5-person try-pick calibration">
        <div class="focus-sec">
          <div class="ai-row between">
            <div>
              <span class="brief-label">5-person try-pick calibration · ${tp.agreedCount}/5 agreed (target 4/5)</span>
              <p class="approach-note" style="margin-top:2px">Mark who fits your real line before Nora spends social capital. Slot 5 is an Explorer pick.</p>
            </div>
            <button type="button" class="btn-ghost muted" data-reset-trypick>Reset</button>
          </div>

          <div class="tp-bar-track" aria-hidden="true">
            <div class="tp-bar-fill" style="width:${barPct}%"></div>
          </div>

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
                        <span style="font-size:12px;color:var(--ink-3)">${esc(p.organization || p.role)}</span>
                        ${item.isExplorer ? `<span class="tp-tag">Explorer</span>` : ''}
                      </div>
                      <p class="approach-note" style="margin-top:2px">${esc(item.whyOneLine)}</p>
                    </div>
                    <div class="ai-row" style="gap:4px">
                      <button type="button" class="btn-outline sm ${st === 'yes' ? 'is-active' : ''}" data-tp-yes="${esc(item.key)}">${st === 'yes' ? '✓' : 'Yes'}</button>
                      <button type="button" class="btn-ghost muted" data-tp-no-open="${esc(item.key)}">×</button>
                    </div>
                  </div>
                  ${rejecting ? `
                    <form class="ai-inline-pill" data-tp-no-form="${esc(item.key)}">
                      <input type="text" data-tp-no-inp value="${esc(STATE.tryPickRejectNote)}" placeholder="Why not? Writes directly to hard Avoid gate…" autofocus>
                      <button type="submit" class="btn-primary" style="height:30px;padding:0 12px">Exclude</button>
                    </form>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>

          <div class="ai-row between" style="padding-top:6px">
            <span style="font-size:12px;color:var(--ink-3)">${tp.passedLine ? '4/5 bar met — Intent Card ready for Scout.' : 'Confirm Nora’s read or mark sample picks, then deploy.'}</span>
            <button type="button" class="btn-primary" data-launch-scout>Confirm Intent &amp; Deploy Twin →</button>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * CAUSAL TRANSITION: STANDBY RADAR & 1.1s LIVE SCOUTING STREAM
   * ============================================================================ */
  function renderStandbyRadar() {
    return `
      <div class="radar-standby">
        <div class="radar-stage" aria-hidden="true">
          <div class="radar-ring r1"></div>
          <div class="radar-ring r2"></div>
          <div class="radar-ring r3"></div>
          <div class="radar-core"></div>
        </div>
        <div class="radar-telemetry-pill">
          <span class="ai-spark">✦</span>
          <span>12 verified profiles indexed · 3-gate engine armed · Verified Record attached</span>
        </div>
        <h2 class="radar-title">Waiting for your confirmed Intent Card.</h2>
        <p class="radar-sub">Confirm Nora’s read on the left — or finish the 5-person check in Stage 1 — to deploy your Twin across verified reach paths.</p>
        <div class="ai-row">
          <button type="button" class="btn-outline" data-go-stage="perspective">← Back to 1 透视校准</button>
          <button type="button" class="btn-primary" data-launch-scout>Launch with current read →</button>
        </div>
      </div>
    `;
  }

  function renderScoutingStream(name) {
    const steps = [
      { n: 1, text: 'Scanning 12 verified profiles through 3 hard gates (Avoid / ≥2 Deeds / DNC)…' },
      { n: 2, text: 'Computing directed multi-hop reach paths (You → Introducer → Target) & overdue promises…' },
      { n: 3, text: 'Spawning 3 concurrent Twin ⇄ Twin pre-checks & calibrating 4-step reply odds…' }
    ];
    return `
      <section class="scout-stream-card" aria-live="polite">
        <div class="scout-stream-head">
          <i class="dot-live" aria-hidden="true"></i>
          <span>${esc(name)} is scouting your top 3 reach paths…</span>
        </div>
        <div class="scout-steps">
          ${steps.map(st => {
            const cls = STATE.scoutStep > st.n ? 'is-done' : STATE.scoutStep === st.n ? 'is-active' : '';
            const mark = STATE.scoutStep > st.n ? '✓' : STATE.scoutStep === st.n ? '✦' : '·';
            return `
              <div class="scout-step-row ${cls}">
                <span class="scout-step-mark">${mark}</span>
                <span>${esc(st.text)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * RIGHT STAGE 2: SCOUT & REACH PATHS (《分身找人 1.0》Visual Reach Paths + Focus + Inline Reception)
   * ============================================================================ */
  function renderScoutMaster(mind, p1) {
    const name = mind.twinName || 'Nora';
    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    const totalScanned = p1?.totalScanned || (top3.length + skipped.length);
    const intent = window.TwinIntentEngine?.getState?.()?.intent || { avoid: [] };
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const ladder = window.TwinReceptionPassport?.getDelegationLadder?.();

    const warmCand = top3.find(c => c.fpt?.exchange?.bestPath?.introducerName);
    const warmLabel = warmCand
      ? `${warmCand.fpt.exchange.bestPath.introducerName.split(' (')[0]} → ${warmCand.person.name}`
      : 'verified direct channels';

    return `
      <div class="io-banner">
        <div class="io-flow">
          <span class="io-tag">IN</span>
          <span>Confirmed Intent + 12 profiles + Trust edges</span>
          <span class="path-hop">→</span>
          <span class="io-tag out">OUT</span>
          <span>Max 3 people + Reach paths</span>
        </div>
        <span class="io-metric-pill">Output 10× · 10h → 1h</span>
      </div>

      <!-- COLLAPSIBLE LLM THINKING TELEMETRY PILL -->
      <div class="ai-thinking">
        <button type="button" class="ai-thinking-trigger" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
          <span class="ai-spark" aria-hidden="true">✦</span>
          <span>${esc(name)} scanned ${totalScanned} profiles · ${skipped.length} filtered · ${top3.length} reach paths locked</span>
          <span>${STATE.thinkingOpen ? '▴' : '▾'}</span>
        </button>

        ${STATE.thinkingOpen ? `
          <div class="ai-thinking-body">
            <div class="ai-think-step">
              <strong>1. 3 Hard Gates</strong>
              <span>Checked ${totalScanned} profiles against your Intent &amp; ${(intent.avoid || []).length} avoid rules — filtered out ${skipped.length}.</span>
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
              <strong>2. Multi-Hop Path &amp; Trust Graph</strong>
              <span>Mapped warm routes (e.g. ${esc(warmLabel)}), flagged overdue introducer promises, and scored Fit × Path × Timing.</span>
            </div>
            <div class="ai-think-step">
              <strong>3. Simulated Plays &amp; Scrubbed Openers</strong>
              <span>Computed 4-step conversion odds per approach and removed generic AI openers via 3 isolated reader checks.</span>
            </div>
          </div>
        ` : ''}
      </div>

      ${!top3.length ? `
        <section class="ai-card">
          <div class="focus-sec">
            <p class="approach-note">No candidates cleared all hard gates. Open <b>Memory</b> in the top bar to relax an avoid rule.</p>
          </div>
        </section>
      ` : top3.map((item, idx) => {
        const p = item.person;
        const fpt = item.fpt;
        const activePlay = getSelectedPlay(item, p1);
        return `
          <button type="button" class="person-feed-card" style="animation-delay:${idx * 60}ms" data-open-person="${esc(item.key)}" aria-label="Open ${esc(p.name)}">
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

            <!-- EXPLICIT VISUAL REACH PATH CHAIN (You -> Introducer -> Target) -->
            ${renderPathChain(item)}

            <div class="ai-row between">
              <span style="font-size:12px;color:var(--ink-3)">${activePlay ? `Top play: ${esc(compactPlayLabel(activePlay))}` : 'Inspect details'}</span>
              <div class="fpt-telemetry" aria-label="Fit ${fpt.fit.score}, Path ${fpt.path.score}, Timing ${fpt.timing.score}">
                <span class="fpt-unit"><em>Fit</em><i class="seg-bars">${renderSignalBars(fpt.fit.score, 3)}</i></span>
                <span class="fpt-unit"><em>Path</em><i class="seg-bars">${renderSignalBars(fpt.path.score, 3)}</i></span>
                <span class="fpt-unit"><em>Timing</em><i class="seg-bars">${renderSignalBars(fpt.timing.score, 3)}</i></span>
              </div>
            </div>
          </button>
        `;
      }).join('')}

      ${passport && ladder ? `
        <button type="button" class="passport-strip" data-go-stage="folding">
          <span class="passport-strip-left">
            <span class="seal-glyph" aria-hidden="true">◈</span>
            <b>Folding Passport</b>
            <span>· ${passport.verifiedCount} deliveries (${fmtUsd(passport.totalAmountUsd)}) · ${passport.onTimeRatePct}% on-time · Cap ${fmtUsd(ladder.firstRecommendedUsd)} (${ladder.liftMultiple}×)</span>
          </span>
          <span class="passport-strip-right">Open Stage 4 →</span>
        </button>
      ` : ''}
    `;
  }

  function renderScoutFocus(item, mind, p1) {
    const name = mind.twinName || 'Nora';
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
    const recvOpen = STATE.receptionOpenKey === item.key;

    let recvHtml = '';
    if (isSent && recvOpen) {
      const session = window.TwinReceptionPassport.getOrCreateReception(p);
      const brief = window.TwinReceptionPassport.buildPreMeetingBrief(p.key, p);
      const chips = [
        'How did your 40-company audit handle adverse selection?',
        'What’s your valuation and can you guarantee 25% IRR?',
        'Who else is investing?'
      ];
      recvHtml = `
        <div class="inline-recv-box">
          <div class="ai-row between">
            <div class="ai-row" style="gap:8px">
              <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
              <span class="brief-label">Reception Twin for ${esc(p.name)} · Compresses 1h first meeting → 30 min</span>
            </div>
            <button type="button" class="btn-ghost muted" data-close-inline-recv>Hide ▴</button>
          </div>

          <div class="recv-thread">
            ${session.messages.map(m => {
              if (m.sender === 'twin') {
                return `
                  <div class="recv-turn is-twin">
                    <span class="ai-nora-tag">${esc(name)} · AI Twin</span>
                    <div class="ai-nora-text">${esc(m.text)}</div>
                    ${m.citationVersion ? `<span class="stream-cite">${esc(m.citationVersion)}</span>` : ''}
                    ${m.escalated ? `<span class="stream-cite" style="color:#d97706">● Escalated to founder</span>` : ''}
                  </div>
                `;
              }
              if (m.sender === 'guest') return `<div class="recv-turn is-guest"><div class="ai-user-bubble">${esc(m.text)}</div></div>`;
              if (m.sender === 'owner') return `<div class="recv-turn is-owner"><div class="recv-owner-note"><span class="ai-nora-tag">You · Founder</span><span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span></div></div>`;
              return `<div class="recv-turn is-system">${esc(m.text)}</div>`;
            }).join('')}
          </div>

          ${!session.doNotContact ? `
            <div class="ai-prompt-hints">
              ${chips.map((q, i) => `<button type="button" class="ai-hint-chip" data-test-q="${esc(p.key)}::${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="ai-capsule compact" data-guest-ask="${esc(p.key)}">
              <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="Test asking ${esc(name)} as ${esc(first)}…">
              <button type="submit" class="ai-send-btn" style="width:30px;height:30px;font-size:13px" aria-label="Ask">↑</button>
            </form>
          ` : ''}

          <div class="brief-drawer">
            <div class="ai-row between">
              <span class="brief-label">Pre-meeting 1-pager · ${brief.clearedCount} cleared · ${brief.pendingEscalations.length} escalated</span>
              <div class="ai-row" style="gap:2px">
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:direct_owner">Switch to founder</button>
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:do_not_contact">Close link</button>
              </div>
            </div>
            ${brief.pendingEscalations.map(eq => `
              <div class="brief-esc-box">
                <span style="font-size:12px;color:#92400e">● ${esc(eq.reason || 'Red-line boundary')}</span>
                <p class="brief-esc-q">“${esc(eq.question)}”</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="Reply personally as founder…">
                  <button type="submit" class="btn-primary" style="height:30px;padding:0 12px">Reply</button>
                </form>
              </div>
            `).join('')}
            <ul class="brief-list">
              ${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    }

    return `
      <div class="focus-topbar">
        <button type="button" class="btn-ghost" data-back-people style="padding-left:2px">← Back to ${(p1?.weeklyTop3 || []).length} reach paths</button>
        <button type="button" class="btn-ghost muted" data-purge="${esc(p.key)}">Skip</button>
      </div>

      <article class="ai-card" aria-label="${esc(p.name)}">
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

          ${renderPathChain(item)}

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

        ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
          <div class="focus-nudge" role="status">
            <span class="focus-nudge-copy">
              <i class="dot-warn" aria-hidden="true"></i>
              <span>Give first: send <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> the promised <b>${esc(bestPath.overduePromise)}</b> (lifts odds &amp; logs to Passport).</span>
            </span>
            <button type="button" class="btn-outline sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent &amp; log</button>
          </div>
        ` : ''}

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

        ${activePlay ? `
          <div class="focus-sec">
            <div class="ai-row between">
              <span style="font-size:12.5px;color:var(--ink-2)">Human opens first · ${esc(activePlay.whoSpeaks)}</span>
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
                <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:4px;${passport?.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                  <span class="seal-glyph" aria-hidden="true">◈</span>
                  <span>${passport?.attachByDefault ? `Passport attached (${passport.verifiedCount}) ✓` : 'Attach Passport'}</span>
                </button>
                <button type="button" class="btn-ghost" data-open-a2a="${esc(item.key)}">Twin ⇄ Twin stream</button>
              </div>

              <button type="button" class="btn-primary" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                ${justCopied ? 'Copied ✓' : isSent ? 'Sent · Copy again' : 'Copy & mark sent'}
              </button>
            </div>
          </div>
        ` : ''}

        ${isSent ? `
          <div class="focus-sent-bar">
            <div class="ai-row" style="gap:8px">
              <button type="button" class="btn-outline sm is-accent" data-toggle-inline-recv="${esc(item.key)}">
                ${recvOpen ? 'Hide Reception Twin ▴' : 'Guest said yes? Open Reception Twin (1h → 30m) →'}
              </button>
            </div>
            <div class="ai-row" style="gap:4px">
              ${settled ? `
                <span style="font-size:12px;color:var(--ink-2)">Settled: <b>${esc(settled.stageLabel)}</b> (synced to Folding)</span>
              ` : bet ? `
                <span style="font-size:12px;color:var(--ink-3)">Log outcome:</span>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:second_meet:other">2nd Meet ✓</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:timing">Timing</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:fit">Not fit</button>
              ` : ''}
            </div>
          </div>
        ` : ''}

        ${recvHtml}
      </article>
    `;
  }

  /* ============================================================================
   * RIGHT STAGE 3: TWIN ⇄ TWIN (Elevated Dual-Orb Optical Bridge + Live Multi-Twin Stream!)
   * ============================================================================ */
  function renderA2AStage(p1) {
    if (STATE.scoutPhase === 'standby') return renderStandbyRadar();
    if (STATE.scoutPhase === 'scouting') return renderScoutingStream('Nora');

    const top3 = p1?.weeklyTop3 || [];
    if (!STATE.a2aFeed.length && top3.length) initMultiTwinStream(top3, false);

    const activePeer = top3.find(c => c.key === STATE.a2aActivePeerKey) || top3[0];
    const peerFirst = activePeer ? activePeer.person.name.split(' ')[0] : 'Harry';
    const peerOrg = activePeer?.person?.organization || 'Pipe';
    const isStreaming = STATE.a2aStreamState === 'streaming';
    const latestEv = STATE.a2aFeed[0];
    const glyph = latestEv?.type === 'handoff' ? '✓'
      : latestEv?.from === 'your_twin' ? '→'
        : latestEv?.from === 'their_twin' ? '←' : '⇄';

    const visibleFeed = STATE.a2aFilter === 'all'
      ? STATE.a2aFeed
      : STATE.a2aFeed.filter(ev => ev.targetKey === STATE.a2aFilter || ev.targetKey === 'all');

    const statusLabel = isStreaming ? 'Streaming live'
      : STATE.a2aStreamState === 'complete' ? `All ${top3.length} pre-checked`
        : STATE.a2aStreamState === 'paused' ? 'Paused'
          : STATE.a2aStreamState === 'stopped' ? 'Stopped'
            : 'Ready';

    return `
      <div class="io-banner">
        <div class="io-flow">
          <span class="io-tag">IN</span>
          <span>${top3.length} shortlisted targets + Approved Brief v1.4</span>
          <span class="path-hop">→</span>
          <span class="io-tag out">OUT</span>
          <span>Concurrent fit/timing pre-checks (Fast-Clock AI signals)</span>
        </div>
        <span class="io-metric-pill">5-msg · ≤10 turns · No price/terms</span>
      </div>

      <section class="ai-card" aria-label="Concurrent Twin to Twin live stream">
        <!-- ELEVATED DUAL-ORB FLOWING OPTICAL BRIDGE (User's favorite element!) -->
        <div class="a2a-orb-bridge ${isStreaming ? 'is-live' : ''}">
          <div class="a2a-twin-node">
            <canvas class="orb-32" data-orb="32" data-orb-variant="nora" aria-hidden="true"></canvas>
            <div>
              <strong>Nora</strong>
              <span>Your Twin</span>
            </div>
          </div>

          <div class="a2a-beam-col">
            <div class="a2a-signal-beam" aria-hidden="true">
              <span class="beam-line"></span>
              <span class="beam-pulse is-fwd"></span>
              <span class="beam-pulse is-rev"></span>
              <span class="beam-badge" data-bridge-glyph>${glyph}</span>
            </div>
            <span class="beam-telemetry">${top3.length} Twins linked · 5-msg bounded protocol</span>
          </div>

          <div class="a2a-twin-node is-peer">
            <div>
              <strong data-bridge-peer-name>${esc(peerFirst)}’s Twin</strong>
              <span data-bridge-peer-org>${esc(peerOrg)}</span>
            </div>
            <canvas class="orb-32" data-orb="32" data-orb-variant="peer" aria-hidden="true"></canvas>
          </div>
        </div>

        <!-- FILTER CHIPS + LIVE STREAM CONTROLS -->
        <div class="a2a-control-strip">
          <div class="a2a-filters" role="group" aria-label="Filter Twin stream">
            <button type="button" class="filter-chip ${STATE.a2aFilter === 'all' ? 'is-on' : ''}" data-a2a-filter="all">
              All live (${top3.length})
            </button>
            ${top3.map(c => {
              const fn = c.person.name.split(' ')[0];
              const sess = window.TwinReceptionPassport.getOrCreateA2A(c.person);
              const dotCls = sess.status === 'stopped' ? 'dot-stop' : 'dot-live';
              return `
                <button type="button" class="filter-chip ${STATE.a2aFilter === c.key ? 'is-on' : ''}" data-a2a-filter="${esc(c.key)}">
                  <i class="${dotCls}" aria-hidden="true"></i>
                  <span>${esc(fn)}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="a2a-stream-controls">
            <span class="stream-state-pill">
              <i class="${STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
              <span data-a2a-status-label>${esc(statusLabel)}</span>
            </span>
            ${isStreaming ? `
              <button type="button" class="btn-outline sm" data-a2a-pause>Pause</button>
            ` : STATE.a2aStreamState === 'paused' ? `
              <button type="button" class="btn-outline sm is-accent" data-a2a-resume>Resume</button>
            ` : ''}
            ${STATE.a2aStreamState !== 'stopped' && STATE.a2aStreamState !== 'complete' ? `
              <button type="button" class="btn-ghost stop" data-a2a-stop-all>Stop all</button>
            ` : ''}
            <button type="button" class="btn-ghost muted" data-a2a-replay>Replay</button>
          </div>
        </div>

        <!-- CONCURRENT MULTI-TWIN REAL-TIME FEED (刷屏式并发流!) -->
        <div class="a2a-feed-list" data-a2a-feed-list>
          ${visibleFeed.map(ev => renderA2AFeedRow(ev, false)).join('')}
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * RIGHT STAGE 4: FOLDING (《折叠 1.0》Output 1: 7-Field Passport + Output 2: Delegation Ladder)
   * ============================================================================ */
  function renderFoldingStage() {
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const streakPct = Math.round((l.progressInCycle / 5) * 100);

    return `
      <div class="io-banner">
        <div class="io-flow">
          <span class="io-tag">IN</span>
          <span>Action Log (${p.inputsSummary.actionRecordCount}) + Calibration (${p.inputsSummary.reconciliationCount}) + New Covenant</span>
          <span class="path-hop">→</span>
          <span class="io-tag out">OUT 1 &amp; 2</span>
          <span>7-Field Record Passport + Delegation Ladder</span>
        </div>
        <span class="io-metric-pill">Growth rate k = ${l.growthRateK}×</span>
      </div>

      <!-- OUTPUT 1: 7-FIELD PORTABLE RECORD PASSPORT -->
      <section class="ai-card" aria-label="Record Passport Output 1">
        <div class="focus-sec">
          <div class="ai-row between">
            <span class="brief-label"><span class="seal-glyph" aria-hidden="true">◈</span> Output 1 · Record Passport (7 Verifiable Fields)</span>
            <span class="io-metric-pill">${p.antiWashPassed ? 'Anti-wash passed' : 'Concentrated'}</span>
          </div>

          <div class="passport-7-grid">
            <div class="p7-cell">
              <span>1. Volume 兑现量</span>
              <strong>${p.totalCount} · ${fmtUsd(p.totalAmountUsd)}</strong>
              <small>Completed commitments</small>
            </div>
            <div class="p7-cell">
              <span>2. On-Time 按时率</span>
              <strong>${p.onTimeRatePct}%</strong>
              <small>Target ≥ ${p.onTimeTargetPct}%</small>
            </div>
            <div class="p7-cell">
              <span>3. Dispute 争议率</span>
              <strong>${p.disputeRatePct}%</strong>
              <small>Target &lt; ${p.disputeTargetPct}%</small>
            </div>
            <div class="p7-cell">
              <span>4. Calibration 校准度</span>
              <strong>${p.calibrationErrorPp !== null ? `Δ${p.calibrationErrorPp}pp` : 'Tracking'}</strong>
              <small>${p.calibrationSettledCount} settled from Scout</small>
            </div>
            <div class="p7-cell">
              <span>6. Counterparties 去重</span>
              <strong>${p.distinctCounterparties} distinct</strong>
              <small>Top share ${p.topCounterpartySharePct}% (anti-wash)</small>
            </div>
            <div class="p7-cell">
              <span>7. Dual Signatures 签名</span>
              <strong>${p.verifiableRatePct}%</strong>
              <small>Verifiable target ≥ ${p.verifiableTargetPct}%</small>
            </div>
          </div>

          <!-- FIELD 5: IMMUTABLE DEFAULT LEDGER -->
          <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
            <div class="ai-row between">
              <strong style="color:var(--ink)">5. Default Record 违约记录 (Immutable · Cannot be deleted)</strong>
              <span>${p.defaultCount} recorded</span>
            </div>
            ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
              <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b> (${fmtUsd(d.amountUsd)}) — ${esc(d.reason)}</div>
            `).join('') : `<span style="color:var(--ink-3)">0 defaults on record. Any default is permanently appended and drops delegation by 2 tiers.</span>`}
          </div>

          <!-- SIGNED ENTRIES -->
          <div class="predicate-list">
            ${p.entries.slice(0, 5).map(e => `
              <div class="predicate-row">
                <b>${fmtUsd(e.amountUsd)} · ${esc(e.date)}</b>
                <span><b>${esc(e.title)}</b> — ${esc(e.signature)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- OUTPUT 2: DELEGATION LADDER & MACHINE-VERIFIABLE PREDICATE -->
      <section class="ai-card" aria-label="Delegation Ladder Output 2">
        <div class="focus-sec">
          <div class="ai-row between">
            <div>
              <span class="brief-label">Output 2 · Delegation Ladder 额度阶梯</span>
              <p class="approach-note" style="margin-top:2px">${esc(l.tierName)} · Recommended first cap <b>${fmtUsd(l.firstRecommendedUsd)}</b> (${l.liftMultiple}× vs ${fmtUsd(l.baselineNoRecordUsd)} cold-start) · 30% ceiling ${fmtUsd(l.historicalCap30Usd)}</p>
            </div>
            <span class="io-metric-pill">k = ${l.growthRateK}×</span>
          </div>

          <div class="ladder-tiers">
            ${[0, 1, 2, 3, 4].map(t => `
              <div class="ladder-step ${t === l.tierLevel ? 'is-current' : t < l.tierLevel ? 'is-passed' : ''}">
                <span>Tier ${t}</span>
                <strong>${fmtUsd(l.tierCaps[t])}</strong>
              </div>
            `).join('')}
          </div>

          <div style="display:grid;gap:6px">
            <div class="ai-row between" style="font-size:12px;color:var(--ink-2)">
              <span>Streak: <b>${l.progressInCycle}/5</b> on-time deliveries (${l.deliveriesNeededForNext2x} more → next tier ×2 to ${fmtUsd(l.nextTierCapUsd)})</span>
              <span>Rule: +5 streak = ×2 · 1 default = -2 tiers</span>
            </div>
            <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${streakPct}%"></div></div>
          </div>

          <!-- NEW COVENANT + MACHINE-VERIFIABLE PREDICATE TEMPLATE -->
          <div style="display:grid;gap:9px;padding-top:6px;border-top:1px solid var(--hairline)">
            <div class="ai-row between">
              <span class="brief-label">New Covenant 新约 &amp; Machine-Verifiable Predicate 判据模板</span>
              <div class="ai-row" style="gap:5px">
                ${l.covenants.map(c => `
                  <button type="button" class="filter-chip ${c.id === l.covenant.id ? 'is-on' : ''}" data-select-covenant="${esc(c.id)}">
                    ${fmtUsd(c.amountUsd)}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}">
              <b>${esc(l.covenant.title)}</b> (${esc(l.covenant.counterparty)}) — ${esc(l.capStatusNote)}
            </div>

            <div class="predicate-list">
              ${l.covenant.predicateTemplate.map(pr => `
                <div class="predicate-row">
                  <b>${esc(pr.label)}</b>
                  <span>${esc(pr.condition)}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- LIVE COMPOUNDING & DESTROY-FASTER-THAN-BUILD SANDBOX -->
          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
            <div class="ai-row" style="gap:6px">
              <button type="button" class="btn-primary" data-sim-delivery>+1 On-time Delivery (+$50K)</button>
              <button type="button" class="btn-ghost stop" data-sim-default>Simulate 1 Default (-2 tiers)</button>
            </div>
            <button type="button" class="btn-ghost muted" data-reset-folding>Reset demo state</button>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * RIGHT PANE SHELL (4-Stage Causal Stepper — ZERO People / ZERO Receive Tabs!)
   * ============================================================================ */
  function renderRightPane(mind, p1) {
    const top3 = p1?.weeklyTop3 || [];
    const focusedItem = STATE.focusedPersonKey
      ? top3.find(c => c.key === STATE.focusedPersonKey) || null
      : null;
    const isLiveStream = STATE.a2aStreamState === 'streaming';

    let body = '';
    if (STATE.stage === 'perspective') {
      body = renderPerspectiveStage();
    } else if (STATE.stage === 'scout') {
      if (STATE.scoutPhase === 'standby') body = renderStandbyRadar();
      else if (STATE.scoutPhase === 'scouting') body = renderScoutingStream(mind.twinName || 'Nora');
      else body = focusedItem ? renderScoutFocus(focusedItem, mind, p1) : renderScoutMaster(mind, p1);
    } else if (STATE.stage === 'a2a') {
      body = renderA2AStage(p1);
    } else {
      body = renderFoldingStage();
    }

    return `
      <main class="ai-right" aria-label="Causal Twin Stage">
        <div class="ai-tabs-wrap">
          <nav class="causal-stepper" role="tablist" aria-label="Causal 4-stage pipeline">
            <button type="button" class="stage-pill ${STATE.stage === 'perspective' ? 'is-on' : ''}" data-go-stage="perspective">
              <span>1 透视 · 猜你校准</span>
            </button>
            <span class="stage-arrow" aria-hidden="true">→</span>
            <button type="button" class="stage-pill ${STATE.stage === 'scout' ? 'is-on' : ''} ${STATE.scoutPhase === 'standby' ? 'is-locked' : ''}" data-go-stage="scout">
              <span>2 找人 · 路径${STATE.scoutPhase === 'ready' ? ` (${top3.length})` : ''}</span>
            </button>
            <span class="stage-arrow" aria-hidden="true">→</span>
            <button type="button" class="stage-pill ${STATE.stage === 'a2a' ? 'is-on' : ''} ${STATE.scoutPhase === 'standby' ? 'is-locked' : ''}" data-go-stage="a2a">
              <span>3 Twin ⇄ Twin</span>
              ${isLiveStream ? `<i class="dot-live" aria-hidden="true"></i>` : ''}
            </button>
            <span class="stage-arrow" aria-hidden="true">→</span>
            <button type="button" class="stage-pill ${STATE.stage === 'folding' ? 'is-on' : ''}" data-go-stage="folding">
              <span>4 折叠 · 护照与额度</span>
            </button>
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
   * MODALS: Three 10× Framework | Memory (Persistent Intent Graph) | Debug 40-Eval
   * ============================================================================ */
  function renderModal() {
    if (!STATE.modal) return '';

    if (STATE.modal === 'tenx') {
      return `
        <div class="ai-backdrop" data-close-modal>
          <section class="ai-modal" data-stop>
            <div class="ai-modal-head">
              <h2>Three 10× Framework 三个十倍</h2>
              <button type="button" class="btn-ghost" data-close-modal>Close</button>
            </div>
            <p class="ai-modal-sub">Order of execution: get Input right first, then Output, then compress middle cost. First version runs 1 internal fundraise; passes 10 known outcomes before touching real intros.</p>
            <div class="tenx-grid">
              <div class="tenx-row">
                <b>Input 输入</b>
                <span>Guess card (0.5m) + interventions (1m) + 5-person check 4/5 (1.5m)</span>
                <b>30m → 3m</b>
              </div>
              <div class="tenx-row">
                <b>Output 输出</b>
                <span>Scout + reach paths + Reception Twin cuts 1h meeting to 0.5h (9.5×)</span>
                <b>10h → 1h</b>
              </div>
              <div class="tenx-row">
                <b>Cost 中间</b>
                <span>1 scan/fundraise + batch half-price + 5 deep checks + 2/3 hit rate</span>
                <b>$27 → $2.7</b>
              </div>
            </div>
            <div class="ai-row between">
              <span style="font-size:12px;color:var(--ink-3)">40-Question deterministic eval &amp; 10-case backtest</span>
              <button type="button" class="btn-ghost" data-open-modal="debug">Open 40-Eval →</button>
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'memory') {
      const intent = window.TwinIntentEngine?.getState?.()?.intent || { want: '', avoid: [], moves: [], version: 1 };
      return `
        <div class="ai-backdrop" data-close-modal>
          <section class="ai-modal" data-stop>
            <div class="ai-modal-head">
              <h2>Persistent Intent Graph · v${intent.version || 1}</h2>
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
                <span class="brief-label">Hard Avoid Gate</span>
                <div class="mem-chips">
                  ${intent.avoid.map(av => `<span class="mem-chip">${esc(av)}</span>`).join('')}
                </div>
              </div>
            ` : ''}

            ${(intent.moves || []).length ? `
              <div class="brief-block">
                <span class="brief-label">Kept interventions (${intent.moves.length})</span>
                ${intent.moves.map(m => `
                  <div class="mem-move-row">
                    <span>${esc(m.text)}</span>
                    <button type="button" class="btn-ghost muted" data-remove-move="${esc(m.id)}" title="Remove">×</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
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

    root.innerHTML = `
      ${renderTopbar(mind)}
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
    // Topbar & Causal Stage Navigation
    root.querySelector('[data-focus-nora]')?.addEventListener('click', () => {
      STATE.mobileView = 'nora';
      render();
      root.querySelector('[data-dialogue-inp]')?.focus();
    });
    root.querySelectorAll('[data-mobile-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = btn.dataset.mobileView;
        STATE.mobileView = v;
        if (v === 'perspective' || v === 'scout' || v === 'a2a' || v === 'folding') {
          STATE.stage = v;
        }
        render();
        if (STATE.stage === 'a2a' && STATE.scoutPhase === 'ready') ensureMultiTwinStreaming();
      });
    });
    root.querySelectorAll('[data-go-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.goStage;
        STATE.stage = target;
        if (window.innerWidth <= 920) STATE.mobileView = target;
        render();
        if (target === 'a2a' && STATE.scoutPhase === 'ready') ensureMultiTwinStreaming();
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

    // LEFT PANE: First Read -> Triggers Causal Scout!
    root.querySelector('[data-toggle-why]')?.addEventListener('click', () => {
      STATE.guessWhyOpen = !STATE.guessWhyOpen;
      render();
    });
    root.querySelector('[data-guess-yes]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.guessYes;
      const perspBefore = window.TwinReceptionPassport?.getState?.()?.perspective;
      const card = perspBefore?.cards?.find(c => c.id === cid);
      window.TwinParticleOrb?.pulse?.();

      if (card?.status === 'yes') {
        if (STATE.scoutPhase === 'standby') startScoutSequence('scout');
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
      pushDialogue('nora', 'Intent Card confirmed — deploying Nora to scan 12 profiles and map your warmest reach paths.');
      startScoutSequence('scout');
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
      pushDialogue('user', `[${STATE.tweakAxis}] ${val}`);
      pushDialogue('nora', `Recorded structured ${STATE.tweakAxis} correction and deploying fresh scout.`);
      startScoutSequence('scout');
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

    // STAGE 1: Interventions, Inline 5-Person Try-Pick & Launch Scout
    root.querySelectorAll('[data-keep-iv]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.acceptIntervention?.(btn.dataset.keepIv);
        window.TwinParticleOrb?.pulse?.();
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
    root.querySelectorAll('[data-launch-scout]').forEach(btn => {
      btn.addEventListener('click', () => {
        pushDialogue('nora', 'Deploying Nora across 12 verified profiles and mapping your warmest reach paths.');
        startScoutSequence('scout');
        scrollLeftFeedToBottom();
      });
    });

    // STAGE 2: Thinking Pill, Focus Detail, Fulfill Promise, Plays, Draft, Inline Reception & Settle
    root.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => {
      STATE.thinkingOpen = !STATE.thinkingOpen;
      render();
    });
    root.querySelectorAll('[data-open-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.focusedPersonKey = btn.dataset.openPerson;
        window.TwinParticleOrb?.pulse?.();
        render();
      });
    });
    root.querySelector('[data-back-people]')?.addEventListener('click', () => {
      STATE.focusedPersonKey = null;
      STATE.receptionOpenKey = '';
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
        pushDialogue('nora', 'Logged Will Davis’s fulfillment — Harry’s reach path upgraded (Say → Lend) and synced to Folding Passport.');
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
    root.querySelectorAll('[data-toggle-inline-recv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleInlineRecv;
        STATE.receptionOpenKey = STATE.receptionOpenKey === k ? '' : k;
        render();
      });
    });
    root.querySelector('[data-close-inline-recv]')?.addEventListener('click', () => {
      STATE.receptionOpenKey = '';
      render();
    });
    const quickQs = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
    ];
    root.querySelectorAll('[data-test-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.testQ || '');
        const cut = raw.lastIndexOf('::');
        if (cut > 0) {
          const targetKey = raw.slice(0, cut);
          const q = quickQs[Number(raw.slice(cut + 2))];
          const p1 = STATE.shortlist || computeShortlist();
          const target = (p1?.weeklyTop3 || []).find(c => c.key === targetKey)?.person;
          if (q && target) {
            window.TwinParticleOrb?.pulse?.();
            window.TwinReceptionPassport?.askReceptionTwin?.(target.key, q, target);
            render();
          }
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
      window.TwinReceptionPassport?.askReceptionTwin?.(k, val);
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
          pushDialogue('nora', 'Logged ex-post outcome — calibration delta synced to Folding Passport (Stage 4).');
          render();
        }
      });
    });
    root.querySelectorAll('[data-open-a2a]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.a2aFilter = btn.dataset.openA2a || 'all';
        STATE.stage = 'a2a';
        if (window.innerWidth <= 920) STATE.mobileView = 'a2a';
        render();
        ensureMultiTwinStreaming();
      });
    });

    // STAGE 3: Multi-Twin Concurrent Stream Controls
    root.querySelectorAll('[data-a2a-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.a2aFilter = btn.dataset.a2aFilter;
        render();
      });
    });
    root.querySelector('[data-a2a-pause]')?.addEventListener('click', () => {
      STATE.a2aStreamState = 'paused';
      stopA2ATimer();
      render();
    });
    root.querySelector('[data-a2a-resume]')?.addEventListener('click', () => {
      STATE.a2aStreamState = 'streaming';
      ensureMultiTwinStreaming();
      render();
    });
    root.querySelector('[data-a2a-stop-all]')?.addEventListener('click', stopAllA2AStreams);
    root.querySelector('[data-a2a-replay]')?.addEventListener('click', () => {
      const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
      initMultiTwinStream(top3, true);
      STATE.a2aStreamState = 'streaming';
      render();
      ensureMultiTwinStreaming();
    });
    root.querySelectorAll('[data-jump-focus]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.focusedPersonKey = btn.dataset.jumpFocus;
        STATE.stage = 'scout';
        if (window.innerWidth <= 920) STATE.mobileView = 'scout';
        render();
      });
    });

    // STAGE 4: Folding Passport & Delegation Ladder
    root.querySelectorAll('[data-select-covenant]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.selectCovenant?.(btn.dataset.selectCovenant);
        render();
      });
    });
    root.querySelector('[data-sim-delivery]')?.addEventListener('click', () => {
      const counterparties = ['Fuse AI (Saurav Bubber)', 'Certus AI (Adam Gamieldien)', 'IEX Desk (Brad Katsuyama)', 'Pipe Risk (Harry Hurst)'];
      const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 2;
      const cp = counterparties[pCount % counterparties.length];
      const res = window.TwinReceptionPassport?.recordDeliveryEvent?.({
        title: `Verified on-time delivery #${pCount + 1}`,
        counterparty: cp,
        amountUsd: 50000,
        onTime: true
      });
      window.TwinParticleOrb?.pulse?.();
      pushDialogue('nora', `Logged dual-signed delivery (+$50K). Delegation cap is now ${fmtUsd(res?.ladder?.firstRecommendedUsd)} (${res?.ladder?.tierName}).`);
      render();
      scrollLeftFeedToBottom();
    });
    root.querySelector('[data-sim-default]')?.addEventListener('click', () => {
      const res = window.TwinReceptionPassport?.recordDefaultEvent?.({
        title: 'Missed 21-day telemetry SLA',
        counterparty: 'Pilot Counterparty',
        amountUsd: 45000
      });
      pushDialogue('nora', `Immutable default logged — delegation ladder dropped 2 tiers to ${res?.ladder?.tierName} (${fmtUsd(res?.ladder?.firstRecommendedUsd)}).`);
      render();
      scrollLeftFeedToBottom();
    });
    root.querySelector('[data-reset-folding]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      render();
    });

    // MODALS: Memory & Eval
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
      STATE.editIntentOpen = false;
      STATE.modal = '';
      pushDialogue('nora', 'Updated Persistent Intent Graph and re-scouting your reach paths.');
      startScoutSequence('scout');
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
        else if (STATE.focusedPersonKey) { STATE.focusedPersonKey = null; STATE.receptionOpenKey = ''; render(); }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    go: stage => {
      if (['perspective', 'scout', 'a2a', 'folding'].includes(stage)) {
        STATE.stage = stage;
        if (stage === 'scout' || stage === 'a2a') {
          STATE.scoutPhase = 'ready';
          computeShortlist();
        }
        render();
        if (stage === 'a2a') ensureMultiTwinStreaming();
      }
    },
    getState: () => STATE
  });
})();
