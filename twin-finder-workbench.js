/* LokaChat AI Twin · Meta Muse Daylight Causal Workbench (v10)
 * Layout Paradigm: 64% Main Living 5-Step AI Conversation Stream + 36% Collapsible "Live Twin Space"
 * Zero "People" tab · Zero "Receive" tab · Bright VisionOS Daylight Glass
 *
 * MAIN CONVERSATION STREAM (All 5 Causal Steps Live Natively Inside Chat):
 *   Step 1 · 透视开场「猜你」: 84px Jewel 3D Orb + Uncanny First Read + Confirm / Structured Adjust (Direction/Timing/Degree) / Another Angle / Why?
 *   Step 2 · 试挑与杠杆干预 (Input 10×: 30m → 3m): Counterfactual Interventions (real iv.leverChanged + Δpp) + Inline 5-Person Try-Pick (Slot 5 Explorer · 4/5 bar)
 *   Step 3 · 找人路径与开口 + 按需接待分身 (Output 10×: 10h → 1h): 1.1s Thinking → Collapsible Telemetry → 3 Inline Accordion Reach-Path Cards (You → Introducer → Target) + Human Opens First + On-Demand Reception Twin (1h → 30m) + Ex-Post Outcome Check-in
 *   Step 4 · 双分身刷屏流 (Twin ⇄ Twin): Elevated Dual-Orb Flowing Optical Bridge + Zero-Flicker 760ms Multi-Twin Concurrent Streaming Feed
 *   Step 5 · 折叠护照与额度阶梯 (Folding 1.0): 7-Field Verifiable Record Passport + Delegation Ladder (3.2× · +5→×2 · 1 default=-2 tiers · 30% cap · k) + 3 Covenants + 4 Machine-Verifiable Predicates
 *
 * RIGHT LIVE TWIN SPACE (4 Quiet, Real-Time Persistent 3-Doc Modules):
 *   Module 1 · Live Intent Graph & 4 Non-LLM Structural Pillars (《透视 1.0》)
 *   Module 2 · 3×10× Telemetry, Dual-Clock Ledger (Human Slow vs AI Fast), 2× Rule-Change Guard & 4 Falsification Kill-Switches (《分身找人 1.0》)
 *   Module 3 · Live Trust & Delegation Pulse (《折叠 1.0》)
 *   Module 4 · Sentinel Guardrails, 10-Min JSON Export, Clean Purge & 40-Eval Verification Seal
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
    // Incremental 5-step causal conversation state (1..5)
    maxStepUnlocked: 1,
    activeStep: 1,
    collapsedSteps: new Set(),
    // Step 1: First Read & Structured Correction
    guessIdx: 0,
    guessWhyOpen: false,
    tweakOpen: false,
    tweakAxis: 'direction',       // 'direction' | 'timing' | 'size'
    tweakText: '',
    // Step 2: Inline Try-Pick Reject Drawer
    tryPickRejectKey: '',
    tryPickRejectNote: '',
    // Step 3: Scouting & Inline Accordion Reach-Path Cards + On-Demand Reception Twin
    scoutPhase: 'standby',        // 'standby' | 'scouting' | 'ready'
    scoutStep: 0,                 // 1 | 2 | 3 during 1.1s sequence
    scoutTimers: [],
    thinkingOpen: false,
    expandedPersonKey: '',
    openRationaleKeys: new Set(),
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    justCopiedKey: '',
    receptionOpenKey: '',
    receiveInput: '',
    // Step 4: Multi-Twin Concurrent Live Streaming Engine
    a2aFilter: 'all',
    a2aStreamState: 'idle',       // 'idle' | 'streaming' | 'paused' | 'complete' | 'stopped'
    a2aFeed: [],
    a2aEmittedByKey: {},
    a2aCursor: 0,
    a2aActivePeerKey: '',
    a2aTimerId: 0,
    a2aFastClockCount: 0,
    // Conversation Follow-ups & Input Capsule
    dialogueInput: '',
    hintsOpen: false,
    dialogueMessages: [],         // Custom user/Nora follow-up messages appended cleanly in thread
    // Right Live Twin Space (Meta Muse 36% Collapsible Panel)
    spaceOpen: true,
    mobileSpaceOpen: false,
    spaceModules: {
      intent: true,
      telemetry: true,
      trust: true,
      sentinel: true
    },
    killSwitchesOpen: false,
    editIntentOpen: false,
    editWantText: '',
    editAvoidText: '',
    shortlist: null,
    modal: '',                    // '' | 'eval'
    mounted: false
  };

  function shouldActivate() {
    return new URLSearchParams(location.search).get('home') !== '1';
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

  function triggerSpacePulse(...moduleKeys) {
    requestAnimationFrame(() => {
      for (const k of moduleKeys) {
        const el = document.querySelector(`[data-space-module="${k}"]`);
        if (!el) continue;
        el.classList.remove('is-pulsing');
        void el.offsetWidth;
        el.classList.add('is-pulsing');
        setTimeout(() => el.classList.remove('is-pulsing'), 920);
      }
    });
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
    if (top3.length && STATE.expandedPersonKey && !top3.some(c => c.key === STATE.expandedPersonKey)) {
      STATE.expandedPersonKey = '';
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
      const trustLbl = bestPath.trustLevel
        ? `L${bestPath.trustLevel === 'give' ? 3 : bestPath.trustLevel === 'lend' ? 2 : 1} ${bestPath.trustLevel}`
        : 'Warm';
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
    if (STATE.dialogueMessages.length > 20) {
      STATE.dialogueMessages = STATE.dialogueMessages.slice(-20);
    }
  }

  function syncOrbMode() {
    const orb = window.TwinParticleOrb;
    if (!orb) return;
    if (STATE.scoutPhase === 'scouting') orb.setState('thinking');
    else if (STATE.a2aStreamState === 'streaming' || STATE.receptionOpenKey) orb.setState('receiving');
    else orb.setState('idle');
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(84, Math.min(200, el.scrollHeight)) + 'px';
  }

  /* ============================================================================
   * CAUSAL STEP UNLOCKING & 1.1s LIVE SCOUTING INSIDE THE CHAT STREAM
   * ============================================================================ */
  function unlockAndFocusStep(stepNum, opts = {}) {
    const target = Math.max(1, Math.min(5, Number(stepNum) || 1));
    STATE.maxStepUnlocked = Math.max(STATE.maxStepUnlocked, target);
    STATE.activeStep = target;
    STATE.collapsedSteps.delete(target);

    // Keep thread crisp: auto-collapse Step 2 once user moves onto Step 3+
    if (target >= 3 && !opts.keepStep2Open) {
      STATE.collapsedSteps.add(2);
    }

    if (target >= 3 && STATE.scoutPhase === 'standby') {
      startScoutSequence(target);
      return;
    }

    if (target === 4 && STATE.scoutPhase === 'ready') {
      render({ scrollToStep: 4 });
      ensureMultiTwinStreaming();
      return;
    }

    render({ scrollToStep: target, scrollToSelector: opts.scrollToSelector || '' });
  }

  function startScoutSequence(targetStepAfter = 3) {
    clearScoutTimers();
    STATE.maxStepUnlocked = Math.max(STATE.maxStepUnlocked, targetStepAfter);
    STATE.activeStep = 3;
    STATE.collapsedSteps.add(2);
    STATE.collapsedSteps.delete(3);
    STATE.scoutPhase = 'scouting';
    STATE.scoutStep = 1;
    syncOrbMode();
    window.TwinParticleOrb?.pulse?.();
    render({ scrollToStep: 3 });

    const t1 = setTimeout(() => {
      STATE.scoutStep = 2;
      render({ preserveScroll: true });
    }, 360);

    const t2 = setTimeout(() => {
      STATE.scoutStep = 3;
      render({ preserveScroll: true });
    }, 720);

    const t3 = setTimeout(() => {
      STATE.shortlist = null;
      const p1 = computeShortlist();
      STATE.scoutPhase = 'ready';
      STATE.activeStep = targetStepAfter;
      initMultiTwinStream(p1?.weeklyTop3 || [], false);
      syncOrbMode();
      window.TwinParticleOrb?.pulse?.({ strength: 0.78 });
      render({ scrollToStep: targetStepAfter });
      triggerSpacePulse('telemetry', 'intent');
      if (targetStepAfter >= 4) ensureMultiTwinStreaming();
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
    STATE.a2aFastClockCount = 0;

    if (!top3.length) return;
    STATE.a2aActivePeerKey = top3[0].key;

    for (const c of top3) {
      const s = resetSessions
        ? window.TwinReceptionPassport.resetA2A(c.key, c.person)
        : window.TwinReceptionPassport.getOrCreateA2A(c.person);
      const firstMsg = s.messages[0];
      if (firstMsg) {
        STATE.a2aFeed.unshift(makeStreamEvent(c, firstMsg, 1, s.maxTurns));
        STATE.a2aEmittedByKey[c.key] = 1;
        STATE.a2aFastClockCount += 1;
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
    const fastClockEl = document.querySelector('[data-space-fast-clock]');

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
    if (fastClockEl) {
      fastClockEl.textContent = `${STATE.a2aFastClockCount} live AI signals`;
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
    STATE.a2aFastClockCount += 1;

    // Zero-flicker partial DOM prepend so 32px Particle Orbs & Dual-Beam NEVER reset!
    if (STATE.maxStepUnlocked >= 4 && !STATE.collapsedSteps.has(4)) {
      const feedEl = document.querySelector('[data-a2a-feed-list]');
      if (feedEl && (STATE.a2aFilter === 'all' || STATE.a2aFilter === emittedEvent.targetKey)) {
        feedEl.insertAdjacentHTML('afterbegin', renderA2AFeedRow(emittedEvent, true));
        const newestJump = feedEl.querySelector('.stream-row:first-child [data-jump-focus]');
        if (newestJump) {
          newestJump.addEventListener('click', () => {
            const tk = newestJump.dataset.jumpFocus;
            STATE.expandedPersonKey = tk;
            STATE.collapsedSteps.delete(3);
            STATE.activeStep = 3;
            render({ scrollToSelector: `[data-person-card="${CSS.escape(tk)}"]` });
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
    syncBridgeLiveDom(STATE.a2aFeed[0] || null, top3);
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
    render({ preserveScroll: true });
    triggerSpacePulse('sentinel');
  }

  /* ============================================================================
   * NATURAL-LANGUAGE DIALOGUE HANDLER (Bottom Floating Glass Input Capsule)
   * ============================================================================ */
  function handleDialogueMessage(rawText) {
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
      triggerSpacePulse('intent');
      startScoutSequence(3);
    } else if (/higher odds|highest odds|probability|prob\b|概率|成功率/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      pushDialogue('nora', 'Prioritizing highest-odds plays across your shortlisted reach paths.');
      startScoutSequence(3);
    } else if (/twin.*twin|agent.*agent|a2a|刷屏|预演|双分身/.test(low)) {
      pushDialogue('nora', 'Streaming live Twin ⇄ Twin pre-checks across all three targets below.');
      unlockAndFocusStep(4);
    } else if (/passport|ladder|folding|护照|额度|折叠/.test(low)) {
      pushDialogue('nora', 'Opened your 7-field Verifiable Record Passport & Delegation Ladder below.');
      unlockAndFocusStep(5);
    } else if (/try.?pick|试挑|校准|干预/.test(low)) {
      pushDialogue('nora', 'Reopened Step 2 calibration and high-leverage interventions.');
      unlockAndFocusStep(2, { keepStep2Open: true });
    } else {
      ie?.updateIntentFields?.({ want: text });
      window.TwinReceptionPassport?.nextGuessRound?.();
      pushDialogue('nora', 'Updated your persistent Intent Graph and deploying Nora to re-scout reach paths.');
      triggerSpacePulse('intent');
      startScoutSequence(3);
    }
  }

  /* ============================================================================
   * 10-MINUTE DATA SOVEREIGNTY EXPORT & CLEAN PURGE (Sentinel Module 4)
   * ============================================================================ */
  function exportSovereignJson() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        product: 'LokaChat AI Twin',
        intentGraph: window.TwinIntentEngine?.getState?.() || null,
        ledger: window.TwinLedgerHarness?.getState?.() || null,
        foldingPassport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
        delegationLadder: window.TwinReceptionPassport?.getDelegationLadder?.() || null,
        graph: window.TwinGraphEngine?.getState?.() || null
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lokachat-twin-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      pushDialogue('nora', 'Exported your full sovereign JSON bundle (Intent Graph, Immutable Ledger, Folding Passport & Trust Graph).');
      render({ scrollToBottom: true });
      triggerSpacePulse('sentinel');
    } catch {}
  }

  /* ============================================================================
   * TOPBAR (48px · Nora Brand | 5-Step Journey Rail | 40-Eval + Space Toggle)
   * ============================================================================ */
  function renderTopbar(mind) {
    const name = mind.twinName || 'Nora';
    const isLiveStream = STATE.a2aStreamState === 'streaming';
    const steps = [
      { n: 1, label: '1 猜你' },
      { n: 2, label: '2 试挑' },
      { n: 3, label: '3 路径' },
      { n: 4, label: '4 Twin⇄', live: isLiveStream },
      { n: 5, label: '5 护照' }
    ];

    return `
      <header class="ai-top">
        <button type="button" class="ai-brand" data-scroll-step="1">
          <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
          <span class="ai-brand-name">${esc(name)}</span>
          <span class="ai-brand-sub">AI Twin</span>
        </button>

        <nav class="muse-step-rail" aria-label="5-step causal journey">
          ${steps.map((st, idx) => {
            const isUnlocked = st.n <= STATE.maxStepUnlocked;
            const isCurrent = st.n === STATE.activeStep;
            const isDone = st.n < STATE.maxStepUnlocked && !isCurrent;
            const cls = isCurrent ? 'is-current' : isDone ? 'is-done' : !isUnlocked ? 'is-locked' : '';
            return `
              ${idx > 0 ? `<span class="rail-sep" aria-hidden="true">→</span>` : ''}
              <button type="button" class="rail-pill ${cls}" data-rail-step="${st.n}">
                ${isDone ? `<span class="milestone-check" aria-hidden="true">✓</span>` : ''}
                <span>${st.label}</span>
                ${st.live ? `<i class="dot-live" aria-hidden="true"></i>` : ''}
              </button>
            `;
          }).join('')}
        </nav>

        <div class="ai-top-right">
          <button type="button" class="ai-top-link is-seal desktop-only-btn" data-open-modal="eval" title="40-Question Harness Eval & Backtest">
            <span class="seal-glyph" aria-hidden="true">✦</span>
            <span>40-Eval</span>
          </button>
          <button type="button" class="ai-top-link desktop-only-btn ${STATE.spaceOpen ? 'is-space-on' : ''}" data-toggle-space>
            <span>${STATE.spaceOpen ? 'Hide Space ▸' : 'Live Space ◂'}</span>
          </button>
          <button type="button" class="ai-top-link is-seal mobile-space-btn" data-toggle-mobile-space>
            <i class="dot-live" aria-hidden="true"></i>
            <span>Space</span>
          </button>
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * STEP 1 IN-CHAT: HERO 84px JEWEL ORB + FIRST-SENTENCE GUESS (《透视 1.0》)
   * ============================================================================ */
  function renderStep1Hero(mind) {
    const name = mind.twinName || 'Nora';
    const intentState = window.TwinIntentEngine?.getState?.();
    const intent = intentState?.intent || { want: '' };
    const persp = window.TwinReceptionPassport?.getState?.()?.perspective || { round: 1, cards: [] };
    const cards = persp.cards || [];
    const activeIdx = STATE.guessIdx % Math.max(1, cards.length);
    const card = cards[activeIdx] || cards[0];
    const spec = enrichGuessSpec(card, intentState);
    const headlineText = card?.headline || card?.guess || intent.want;
    const obsText = card?.observation || '';
    const isKept = card?.status === 'yes' || STATE.maxStepUnlocked >= 2;

    return `
      <section class="turn-hero" data-step-anchor="1" aria-label="Step 1 · ${esc(name)}'s opening read">
        <div class="hero-orb-row">
          <div class="nora-nebula-stage">
            <canvas class="orb-84" data-orb="84" aria-label="${esc(name)} AI Twin"></canvas>
          </div>
          <div class="nora-presence-meta">
            <div class="nora-status-line">
              <i class="dot-live" aria-hidden="true"></i>
              <span>${STATE.scoutPhase === 'scouting' ? `${esc(name)} is scouting reach paths…` : `${esc(name)} · Your AI Twin · Round ${persp.round}`}</span>
            </div>
            <span class="nora-hero-submeta">Step 1 · Perspective 1.0 · Confirm Nora’s read to unlock calibration &amp; live scouting</span>
          </div>
        </div>

        <h1 class="nora-voice">${esc(headlineText)}</h1>
        ${obsText ? `<p class="nora-subvoice">${esc(obsText)}</p>` : ''}

        <div class="nora-react-bar">
          <button type="button" class="btn-primary ${isKept ? 'is-kept' : ''}" data-guess-yes="${esc(card?.id || '')}">
            ${isKept ? 'Read confirmed · Calibrate 5 picks ✓' : 'Yes, that’s it →'}
          </button>
          <button type="button" class="btn-outline ${STATE.tweakOpen ? 'is-active' : ''}" data-toggle-tweak>Adjust</button>
          <button type="button" class="btn-ghost" data-next-guess>Another angle</button>
          <button type="button" class="ai-why-link" data-toggle-why aria-expanded="${STATE.guessWhyOpen ? 'true' : 'false'}" style="margin-left:auto">
            <span>Why? · ${card?.confidencePct || 66}%</span>
            <span>${STATE.guessWhyOpen ? '▴' : '▾'}</span>
          </button>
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
              <input type="text" data-tweak-input value="${esc(STATE.tweakText)}" placeholder="Correct Nora’s read (writes to Intent Graph)…">
              <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">Update</button>
            </div>
          </form>
        ` : ''}

        ${STATE.guessWhyOpen ? `
          <div class="ai-why-panel">
            <div class="ai-why-row"><span>Why</span><p>${esc(spec.why)}</p></div>
            <div class="ai-why-row"><span>Impact</span><p>${esc(spec.impact)}</p></div>
            <div class="ai-why-row"><span>Trade-off</span><p>${esc(spec.tradeOff)}</p></div>
            <div class="ai-why-row"><span>Falsifier</span><p>${esc(spec.wrongIf)}</p></div>
          </div>
        ` : ''}
      </section>
    `;
  }

  function renderTurnAvatar(stepNum) {
    // Keep total active particle orb canvases <= 5: only render a 26px canvas on the latest active Nora turn!
    if (stepNum === STATE.maxStepUnlocked && stepNum !== 4) {
      return `<div class="nora-turn-avatar"><canvas class="orb-26" data-orb="26" aria-hidden="true"></canvas></div>`;
    }
    return `<div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>`;
  }

  /* ============================================================================
   * STEP 2 IN-CHAT: INTERVENTIONS (REAL iv.leverChanged!) + 5-PERSON TRY-PICK
   * ============================================================================ */
  function renderStep2InChat() {
    if (STATE.maxStepUnlocked < 2) return '';
    const ie = window.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1, moves: [] }, interventions: [] };
    const tp = ie?.getTryPickFive?.() || { items: [], agreedCount: 0, decidedCount: 0, passedLine: false };
    const topInterventions = (intentState.interventions || []).filter(i => i.status !== 'dismissed').slice(0, 3);
    const barPct = Math.round((tp.agreedCount / 5) * 100);
    const isCollapsed = STATE.collapsedSteps.has(2);

    if (isCollapsed) {
      return `
        <section class="nora-turn" data-step-anchor="2">
          ${renderTurnAvatar(2)}
          <div class="nora-turn-body">
            <button type="button" class="milestone-chip" data-toggle-step-collapse="2">
              <span class="milestone-chip-left">
                <span class="milestone-check">✓</span>
                <b>Step 2 · Input 10× calibrated</b>
                <span>· ${tp.agreedCount}/5 agreed · ${(intentState.intent?.moves || []).length} moves kept · Intent v${intentState.intent?.version || 1}</span>
              </span>
              <span>Expand ▾</span>
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="nora-turn" data-step-anchor="2" aria-label="Step 2 · Try-Pick and Interventions">
        ${renderTurnAvatar(2)}
        <div class="nora-turn-body">
          <div class="nora-turn-head">
            <span class="nora-turn-title">
              <span class="step-badge">Step 2 · 试挑校准</span>
              <span>Lock your high-leverage moves &amp; calibrate 5 sample picks</span>
            </span>
            ${STATE.maxStepUnlocked >= 3 ? `<button type="button" class="btn-ghost muted" data-toggle-step-collapse="2">Collapse ▴</button>` : ''}
          </div>

          <div class="chat-widget">
            <div class="widget-io-bar">
              <div class="io-flow">
                <span class="io-tag">IN</span>
                <span>Confirmed Read + Intent v${intentState.intent?.version || 1}</span>
                <span class="path-hop">→</span>
                <span class="io-tag out">OUT</span>
                <span>Calibrated Intent Card (4/5 bar)</span>
              </div>
              <span class="io-metric-pill">Input 10× · 30m → 3m</span>
            </div>

            ${topInterventions.length ? `
              <div class="widget-sec">
                <div class="ai-row between">
                  <span class="brief-label">High-leverage interventions (1 min · 4-gate vetted)</span>
                  <span style="font-size:11.5px;color:var(--ink-3)">Single-lever counterfactuals</span>
                </div>
                <div class="iv-list">
                  ${topInterventions.map(iv => {
                    const kept = (intentState.intent?.moves || []).some(m => m.id === iv.id);
                    const ivTitle = iv.leverChanged || iv.moveSummary || iv.text || 'Counterfactual move';
                    const deltaLabel = iv.measuredDeltaPp ? `+${iv.measuredDeltaPp}pp` : '';
                    return `
                      <div class="iv-row">
                        <div class="iv-copy">
                          <div class="iv-head">
                            <strong>${esc(iv.categoryLabel)} · ${esc(ivTitle)}</strong>
                            ${deltaLabel ? `<span class="iv-delta">${esc(deltaLabel)}</span>` : ''}
                          </div>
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
            ` : ''}

            <div class="widget-sec">
              <div class="ai-row between">
                <div>
                  <span class="brief-label">5-person try-pick calibration · ${tp.agreedCount}/5 agreed (target 4/5)</span>
                  <p class="approach-note" style="margin-top:2px">Mark who fits your real line before Nora spends social capital. Slot 5 is an Explorer probe.</p>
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
                          <input type="text" data-tp-no-inp value="${esc(STATE.tryPickRejectNote)}" placeholder="Why not? Writes directly to hard Avoid gate…">
                          <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">Exclude</button>
                        </form>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
                <span style="font-size:12px;color:var(--ink-3)">${tp.passedLine ? '4/5 bar met — Intent Card ready for Scout.' : 'Mark sample picks or deploy right away.'}</span>
                <button type="button" class="btn-primary" data-launch-scout>Confirm Intent &amp; Deploy Nora →</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * STEP 3 IN-CHAT: LIVE THINKING + 3 INLINE ACCORDION REACH-PATH CARDS + RECEPTION TWIN
   * ============================================================================ */
  function renderAccordionDetail(item, mind, p1) {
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
            <div class="ai-row" style="gap:7px">
              <span class="nora-jewel-dot" aria-hidden="true">✦</span>
              <span class="brief-label">Reception Twin for ${esc(p.name)} · Cuts 1h meeting → 30 min (9.5×)</span>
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
                <span style="font-size:11.5px;color:#92400e">● ${esc(eq.reason || 'Red-line boundary')}</span>
                <p class="brief-esc-q">“${esc(eq.question)}”</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="Reply personally as founder…">
                  <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">Reply</button>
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
      <div class="path-acc-body">
        <div class="focus-sec">
          <div class="ai-row between">
            <button type="button" class="btn-ghost" data-toggle-rationale="${esc(item.key)}" style="padding-left:0;font-variant-numeric:tabular-nums">
              <span>Evidence: Fit ${fpt.fit.score}/3 · Path ${fpt.path.score}/3 · Timing ${fpt.timing.score}/3</span>
              <span>${rationaleOpen ? '▴' : '▾'}</span>
            </button>
            <div class="ai-row" style="gap:6px">
              ${primarySource ? `<a class="focus-ext-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer" title="${esc(primarySource.label || primarySource.domain || 'Source')}">Source ↗</a>` : ''}
              <button type="button" class="btn-ghost muted" data-purge="${esc(p.key)}">Skip / DNC</button>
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
            ${activePlay ? `<p class="approach-note">Upside ${esc(activePlay.upsideLabel)} · ${esc(activePlay.downside)}</p>` : ''}
          </div>
        `}

        ${activePlay ? `
          <div class="focus-sec">
            <div class="ai-row between">
              <span style="font-size:12px;color:var(--ink-2)">Human opens first · ${esc(activePlay.whoSpeaks)}</span>
              ${variants.length > 1 ? `
                <div class="draft-toggle-pair" role="group" aria-label="Draft options">
                  ${variants.slice(0, 2).map((v, idx) => `
                    <button type="button" class="draft-tab-btn ${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">Draft ${idx + 1}</button>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <textarea class="draft-box" rows="3" data-draft-input="${esc(draftKey)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>

            <div class="ai-row between" style="padding-top:2px">
              <div class="ai-row" style="gap:4px">
                <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:2px;${passport?.attachByDefault ? 'color:var(--sig-iris)' : ''}">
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
            <button type="button" class="btn-outline sm is-accent" data-toggle-inline-recv="${esc(item.key)}">
              ${recvOpen ? 'Hide Reception Twin ▴' : 'Guest said yes? Open Reception Twin (1h → 30m) →'}
            </button>
            <div class="ai-row" style="gap:4px">
              ${settled ? `
                <span style="font-size:11.5px;color:var(--ink-2)">Settled: <b>${esc(settled.stageLabel)}</b></span>
              ` : bet ? `
                <span style="font-size:11.5px;color:var(--ink-3)">Log outcome:</span>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:second_meet:other">2nd Meet ✓</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:timing">Timing</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:trust">Trust</button>
              ` : ''}
            </div>
          </div>
        ` : ''}

        ${recvHtml}
      </div>
    `;
  }

  function renderStep3InChat(mind, p1) {
    if (STATE.maxStepUnlocked < 3) return '';
    const name = mind.twinName || 'Nora';

    if (STATE.scoutPhase === 'scouting') {
      const steps = [
        { n: 1, text: 'Scanning 12 verified profiles through 3 hard gates (Avoid / ≥2 Deeds / DNC)…' },
        { n: 2, text: 'Computing directed multi-hop reach paths (You → Introducer → Target) & overdue promises…' },
        { n: 3, text: 'Calibrating 4-step reply odds & scrubbing generic AI openers…' }
      ];
      return `
        <section class="nora-turn" data-step-anchor="3" aria-live="polite">
          ${renderTurnAvatar(3)}
          <div class="nora-turn-body">
            <div class="scout-stream-card">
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
            </div>
          </div>
        </section>
      `;
    }

    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    const totalScanned = p1?.totalScanned || (top3.length + skipped.length);
    const intent = window.TwinIntentEngine?.getState?.()?.intent || { avoid: [] };
    const warmCand = top3.find(c => c.fpt?.exchange?.bestPath?.introducerName);
    const warmLabel = warmCand
      ? `${warmCand.fpt.exchange.bestPath.introducerName.split(' (')[0]} → ${warmCand.person.name}`
      : 'verified direct channels';

    return `
      <section class="nora-turn" data-step-anchor="3" aria-label="Step 3 · Reach paths and outreach">
        ${renderTurnAvatar(3)}
        <div class="nora-turn-body">
          <div class="nora-turn-head">
            <span class="nora-turn-title">
              <span class="step-badge">Step 3 · 找人路径</span>
              <span>Max 3 worth meeting this week · Human opens first</span>
            </span>
            <span class="io-metric-pill">Output 10× · 10h → 1h</span>
          </div>

          <!-- COLLAPSIBLE LLM THINKING PILL -->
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

          <!-- 3 INLINE ACCORDION REACH-PATH CARDS -->
          <div class="path-accordion-list">
            ${!top3.length ? `
              <div class="chat-widget"><div class="widget-sec"><p class="approach-note">No candidates cleared all hard gates. Edit your Avoid rules in the right Live Space to broaden matches.</p></div></div>
            ` : top3.map(item => {
              const p = item.person;
              const fpt = item.fpt;
              const activePlay = getSelectedPlay(item, p1);
              const isOpen = STATE.expandedPersonKey === item.key;
              const isSent = STATE.sentKeys.has(item.key);
              return `
                <article class="path-acc-card ${isOpen ? 'is-open' : ''}" data-person-card="${esc(item.key)}">
                  <button type="button" class="path-acc-head" data-toggle-person="${esc(item.key)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                    <div class="pcard-row1">
                      <div class="pcard-id">
                        <span class="ai-avatar">
                          <span>${esc(initialsOf(p.name))}</span>
                          ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                        </span>
                        <div class="pcard-meta">
                          <span class="pcard-name">${esc(p.name)}${isSent ? ` <span class="io-metric-pill" style="margin-left:4px">Sent ✓</span>` : ''}</span>
                          <span class="pcard-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                        </div>
                      </div>
                      <div class="pcard-odds-wrap">
                        <span class="pcard-odds">${activePlay ? `${activePlay.probPct}%` : 'Unsure'}</span>
                        <span class="pcard-chev" aria-hidden="true">${isOpen ? '▴' : '▾'}</span>
                      </div>
                    </div>

                    ${renderPathChain(item)}

                    <div class="ai-row between">
                      <span style="font-size:12px;color:var(--ink-3)">${activePlay ? `Top play: ${esc(compactPlayLabel(activePlay))}` : 'Inspect details'} · ${isOpen ? 'Click to collapse' : 'Click to inspect & open'}</span>
                      <div class="fpt-telemetry" aria-label="Fit ${fpt.fit.score}, Path ${fpt.path.score}, Timing ${fpt.timing.score}">
                        <span class="fpt-unit"><em>Fit</em><i class="seg-bars">${renderSignalBars(fpt.fit.score, 3)}</i></span>
                        <span class="fpt-unit"><em>Path</em><i class="seg-bars">${renderSignalBars(fpt.path.score, 3)}</i></span>
                        <span class="fpt-unit"><em>Timing</em><i class="seg-bars">${renderSignalBars(fpt.timing.score, 3)}</i></span>
                      </div>
                    </div>
                  </button>

                  ${isOpen ? renderAccordionDetail(item, mind, p1) : ''}
                </article>
              `;
            }).join('')}
          </div>

          ${STATE.maxStepUnlocked < 4 ? `
            <div class="next-step-bar">
              <span style="font-size:12px;color:var(--ink-3)">Want Nora to pre-check fit &amp; timing with their Twins before you spend social capital?</span>
              <button type="button" class="btn-primary" data-unlock-step="4">Watch Twin ⇄ Twin live pre-checks →</button>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * STEP 4 IN-CHAT: DUAL-ORB FLOWING OPTICAL BRIDGE + MULTI-TWIN LIVE STREAM
   * ============================================================================ */
  function renderStep4InChat(p1) {
    if (STATE.maxStepUnlocked < 4 || STATE.scoutPhase !== 'ready') return '';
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
      <section class="nora-turn" data-step-anchor="4" aria-label="Step 4 · Concurrent Twin to Twin stream">
        ${renderTurnAvatar(4)}
        <div class="nora-turn-body">
          <div class="nora-turn-head">
            <span class="nora-turn-title">
              <span class="step-badge">Step 4 · 双分身刷屏流</span>
              <span>Live concurrent Twin ⇄ Twin pre-checks</span>
            </span>
            <span class="io-metric-pill">5-msg · ≤10 turns · No terms</span>
          </div>

          <div class="chat-widget">
            <!-- ELEVATED DUAL-ORB FLOWING OPTICAL BRIDGE -->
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
                <span class="beam-telemetry">${top3.length} Twins linked · Fast-Clock AI signals</span>
              </div>

              <div class="a2a-twin-node is-peer">
                <div>
                  <strong data-bridge-peer-name>${esc(peerFirst)}’s Twin</strong>
                  <span data-bridge-peer-org>${esc(peerOrg)}</span>
                </div>
                <canvas class="orb-32" data-orb="32" data-orb-variant="peer" aria-hidden="true"></canvas>
              </div>
            </div>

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

            <div class="a2a-feed-list" data-a2a-feed-list>
              ${visibleFeed.map(ev => renderA2AFeedRow(ev, false)).join('')}
            </div>
          </div>

          ${STATE.maxStepUnlocked < 5 ? `
            <div class="next-step-bar">
              <span style="font-size:12px;color:var(--ink-3)">Inspect the verifiable credential attached to your outreach &amp; delegation cap:</span>
              <button type="button" class="btn-primary" data-unlock-step="5">View Record Passport &amp; Delegation Ladder →</button>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * STEP 5 IN-CHAT: FOLDING 1.0 (7-FIELD PASSPORT + DELEGATION LADDER + PREDICATES)
   * ============================================================================ */
  function renderStep5InChat() {
    if (STATE.maxStepUnlocked < 5) return '';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const streakPct = Math.round((l.progressInCycle / 5) * 100);

    return `
      <section class="nora-turn" data-step-anchor="5" aria-label="Step 5 · Folding Record Passport and Delegation Ladder">
        ${renderTurnAvatar(5)}
        <div class="nora-turn-body">
          <div class="nora-turn-head">
            <span class="nora-turn-title">
              <span class="step-badge">Step 5 · 折叠护照与额度</span>
              <span>Verifiable Record Passport &amp; Delegation Ladder</span>
            </span>
            <span class="io-metric-pill">Growth rate k = ${l.growthRateK}×</span>
          </div>

          <div class="chat-widget">
            <div class="widget-io-bar">
              <div class="io-flow">
                <span class="io-tag">IN</span>
                <span>Action Log (${p.inputsSummary.actionRecordCount}) + Calibration (${p.inputsSummary.reconciliationCount}) + New Covenant</span>
                <span class="path-hop">→</span>
                <span class="io-tag out">OUT 1 &amp; 2</span>
                <span>7-Field Passport + Ladder</span>
              </div>
              <span class="io-metric-pill">${p.antiWashPassed ? 'Anti-wash passed' : 'Concentrated'}</span>
            </div>

            <!-- OUTPUT 1: 7-FIELD PORTABLE RECORD PASSPORT -->
            <div class="widget-sec">
              <span class="brief-label"><span class="seal-glyph" aria-hidden="true">◈</span> Output 1 · Record Passport (7 Verifiable Fields)</span>

              <div class="passport-7-grid">
                <div class="p7-cell">
                  <span>1. Volume 兑现量</span>
                  <strong>${p.totalCount} · ${fmtUsd(p.totalAmountUsd)}</strong>
                  <small>Completed covenants</small>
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
                  <small>Target ≥ ${p.verifiableTargetPct}%</small>
                </div>
              </div>

              <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
                <div class="ai-row between">
                  <strong style="color:var(--ink)">5. Default Record 违约记录 (Immutable · Cannot be deleted)</strong>
                  <span>${p.defaultCount} recorded</span>
                </div>
                ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                  <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b> (${fmtUsd(d.amountUsd)}) — ${esc(d.reason)}</div>
                `).join('') : `<span style="color:var(--ink-3)">0 defaults on record. Any default is permanently appended and drops delegation by 2 tiers.</span>`}
              </div>

              <div class="predicate-list">
                ${p.entries.slice(0, 4).map(e => `
                  <div class="predicate-row">
                    <b>${fmtUsd(e.amountUsd)} · ${esc(e.date)}</b>
                    <span><b>${esc(e.title)}</b> — ${esc(e.signature)}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- OUTPUT 2: DELEGATION LADDER + NEW COVENANT + PREDICATE TEMPLATE -->
            <div class="widget-sec">
              <div class="ai-row between">
                <div>
                  <span class="brief-label">Output 2 · Delegation Ladder 额度阶梯</span>
                  <p class="approach-note" style="margin-top:2px">${esc(l.tierName)} · First cap <b>${fmtUsd(l.firstRecommendedUsd)}</b> (${l.liftMultiple}× vs ${fmtUsd(l.baselineNoRecordUsd)}) · 30% ceiling ${fmtUsd(l.historicalCap30Usd)}</p>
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

              <div style="display:grid;gap:5px">
                <div class="ai-row between" style="font-size:11.5px;color:var(--ink-2)">
                  <span>Streak: <b>${l.progressInCycle}/5</b> on-time (${l.deliveriesNeededForNext2x} more → ×2 to ${fmtUsd(l.nextTierCapUsd)})</span>
                  <span>+5 streak = ×2 · 1 default = -2 tiers</span>
                </div>
                <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${streakPct}%"></div></div>
              </div>

              <div style="display:grid;gap:8px;padding-top:6px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">New Covenant 新约 &amp; Machine-Verifiable Predicates 判据模板</span>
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

              <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
                <div class="ai-row" style="gap:6px">
                  <button type="button" class="btn-primary" data-sim-delivery>+1 On-time Delivery (+$50K)</button>
                  <button type="button" class="btn-ghost stop" data-sim-default>Simulate 1 Default (-2 tiers)</button>
                </div>
                <button type="button" class="btn-ghost muted" data-reset-folding>Reset demo state</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * MAIN STAGE (64%): LIVING CONVERSATION STREAM + BOTTOM FLOATING INPUT CAPSULE
   * ============================================================================ */
  function renderMainStage(mind, p1) {
    const name = mind.twinName || 'Nora';
    const quickChips = [
      { label: 'Highest odds', query: 'Prioritize highest odds' },
      { label: 'Skip Flippa', query: 'Skip Flippa' },
      { label: 'Twin ⇄ Twin live', query: 'Show Twin to Twin stream' },
      { label: 'Record Passport', query: 'Show Folding Passport' }
    ];

    return `
      <main class="muse-main" aria-label="Conversation with ${esc(name)}">
        <div class="muse-chat-scroll">
          <div class="muse-chat-stream">
            ${renderStep1Hero(mind)}
            ${renderStep2InChat()}
            ${renderStep3InChat(mind, p1)}
            ${renderStep4InChat(p1)}
            ${renderStep5InChat()}

            ${STATE.dialogueMessages.map(m => m.sender === 'user' ? `
              <div class="user-turn">
                <div class="ai-user-bubble">${esc(m.text)}</div>
              </div>
            ` : `
              <div class="nora-turn">
                <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
                <div class="nora-turn-body" style="gap:3px">
                  <span class="ai-nora-tag">${esc(name)}</span>
                  <div class="ai-nora-text">${esc(m.text)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="muse-composer-dock">
          <div class="muse-composer-inner">
            ${STATE.hintsOpen ? `
              <div class="ai-prompt-hints">
                ${quickChips.map((ch, idx) => `<button type="button" class="ai-hint-chip" data-quick-dialogue="${idx}">${esc(ch.label)}</button>`).join('')}
              </div>
            ` : ''}
            <form class="ai-capsule" data-dialogue-form>
              <button type="button" class="ai-plus-btn" data-toggle-space title="Toggle Live Twin Space" aria-label="Toggle Live Twin Space">+</button>
              <input type="text" data-dialogue-inp value="${esc(STATE.dialogueInput)}" placeholder="Tell ${esc(name)} who to find, skip, or adjust…">
              <button type="submit" class="ai-send-btn" aria-label="Send">↑</button>
            </form>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * RIGHT PANEL (~36%): META MUSE "LIVE TWIN SPACE" (4 Persistent 3-Doc Modules)
   * ============================================================================ */
  function renderLiveTwinSpace(mind) {
    const ie = window.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1, want: '', avoid: [], moves: [] } };
    const intent = intentState.intent;
    const tp = ie?.getTryPickFive?.() || { agreedCount: 0, passedLine: false };
    const tel = window.TwinReceptionPassport?.getPerspectiveTelemetry?.() || {
      structuredCorrectionsByAxis: { direction: 0, timing: 0, size: 0 },
      avgExAnteConfidencePct: 66,
      exPostCalibrationErrorPp: null,
      falsifierStatus: { triggered: false },
      intentGraphVersion: intent.version || 1
    };

    const lh = window.TwinLedgerHarness?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
    const humanOutcomes = (lh.outcomes || []).filter(o => o.actorType === 'human');
    const aiLedgerSignals = (lh.outcomes || []).filter(o => o.actorType === 'ai').length;
    const fastClockTotal = STATE.a2aFastClockCount + aiLedgerSignals;

    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();

    const evalReport = lh.lastEvalReport;
    const evalLabel = evalReport
      ? `${evalReport.summary.knownOutcomes.passed}/10 (+${evalReport.summary.ablation.harnessLiftPp}pp) · ${evalReport.summary.redLines.passed}/20`
      : '10/10 (+40pp) · 20/20 Red-Lines';

    const inputProgressPct = STATE.maxStepUnlocked >= 3 ? 100 : Math.max(25, Math.round((tp.agreedCount / 5) * 100));
    const outputProgressPct = STATE.receptionOpenKey ? 100 : STATE.sentKeys.size > 0 ? 75 : STATE.scoutPhase === 'ready' ? 50 : 15;
    const costProgressPct = STATE.scoutPhase === 'ready' ? 93 : 46;

    return `
      <div class="mobile-space-backdrop ${STATE.mobileSpaceOpen ? 'is-open' : ''}" data-close-mobile-space></div>
      <aside class="muse-space ${STATE.mobileSpaceOpen ? 'is-mobile-open' : ''}" aria-label="Live Twin Space">
        <div class="muse-space-head">
          <span class="muse-space-title">
            <span class="seal-glyph" aria-hidden="true">◈</span>
            <span>Live Twin Space</span>
          </span>
          <div class="ai-row" style="gap:6px">
            <span class="muse-space-sub">3-Doc System State</span>
            <button type="button" class="btn-ghost muted mobile-space-btn" data-close-mobile-space style="height:24px;padding:0 6px">✕</button>
          </div>
        </div>

        <div class="muse-space-scroll">
          <!-- MODULE 1: LIVE INTENT GRAPH & 4 NON-LLM PILLARS (《透视 1.0》) -->
          <section class="muse-space-card" data-space-module="intent">
            <button type="button" class="space-card-head" data-toggle-space-mod="intent">
              <span class="space-card-label">1 · Intent Graph &amp; 4 Pillars</span>
              <span class="space-card-meta">v${intent.version || 1} · ${STATE.spaceModules.intent ? '▴' : '▾'}</span>
            </button>
            ${STATE.spaceModules.intent ? `
              <div class="space-card-body">
                <div class="ai-row between">
                  <span style="font-size:11px;color:var(--ink-3)">Looking for (Cross-session persistent)</span>
                  ${!STATE.editIntentOpen ? `<button type="button" class="btn-ghost" data-open-edit-intent style="height:22px;padding:0 7px;font-size:11.5px">Edit</button>` : ''}
                </div>

                ${STATE.editIntentOpen ? `
                  <form class="mem-editor" style="display:grid;gap:7px" data-save-intent-form>
                    <textarea rows="2" data-edit-want-inp>${esc(STATE.editWantText)}</textarea>
                    <input type="text" data-edit-avoid-inp value="${esc(STATE.editAvoidText)}" placeholder="Avoid rules (separate with ;)">
                    <div class="ai-row" style="gap:6px">
                      <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">Save &amp; Re-scout</button>
                      <button type="button" class="btn-ghost" data-close-edit-intent style="height:28px">Cancel</button>
                    </div>
                  </form>
                ` : `<p class="space-want-text">${esc(intent.want)}</p>`}

                ${(intent.avoid || []).length ? `
                  <div style="display:grid;gap:4px">
                    <span style="font-size:11px;color:var(--ink-3)">Hard Avoid Gate (${intent.avoid.length})</span>
                    <div class="mem-chips">
                      ${intent.avoid.map(av => `<span class="mem-chip">${esc(av)}</span>`).join('')}
                    </div>
                  </div>
                ` : ''}

                ${(intent.moves || []).length ? `
                  <div style="display:grid;gap:4px">
                    <span style="font-size:11px;color:var(--ink-3)">Kept Moves (${intent.moves.length})</span>
                    ${intent.moves.slice(0, 3).map(m => `
                      <div class="mem-move-row">
                        <span>${esc(m.text)}</span>
                        <button type="button" class="btn-ghost muted" data-remove-move="${esc(m.id)}" style="height:20px;padding:0 5px">×</button>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}

                <!-- 4 Non-LLM Structural Pillars (《透视 1.0》产品厚度) -->
                <div class="space-mini-grid">
                  <div class="space-mini-cell">
                    <span>Corrections (D/T/S)</span>
                    <strong>D:${tel.structuredCorrectionsByAxis.direction} · T:${tel.structuredCorrectionsByAxis.timing} · S:${tel.structuredCorrectionsByAxis.size}</strong>
                  </div>
                  <div class="space-mini-cell">
                    <span>Confidence vs Cal</span>
                    <strong>${tel.avgExAnteConfidencePct}%${tel.exPostCalibrationErrorPp !== null ? ` (Δ${tel.exPostCalibrationErrorPp}pp)` : ''}</strong>
                  </div>
                  <div class="space-mini-cell ${tel.falsifierStatus.triggered ? 'is-warn' : ''}">
                    <span>Falsifier Monitor</span>
                    <strong>${tel.falsifierStatus.triggered ? 'Triggered' : tp.passedLine ? '4/5 Cleared' : 'Armed'}</strong>
                  </div>
                  <div class="space-mini-cell">
                    <span>4-Layer Isolation</span>
                    <strong>Graph · Score · Ledger</strong>
                  </div>
                </div>
              </div>
            ` : ''}
          </section>

          <!-- MODULE 2: 3×10× TELEMETRY & DUAL-CLOCK LEDGER (《分身找人 1.0》) -->
          <section class="muse-space-card" data-space-module="telemetry">
            <button type="button" class="space-card-head" data-toggle-space-mod="telemetry">
              <span class="space-card-label">2 · 3×10× &amp; Dual-Clock Ledger</span>
              <span class="space-card-meta">3m · 1h · $2.7 · ${STATE.spaceModules.telemetry ? '▴' : '▾'}</span>
            </button>
            ${STATE.spaceModules.telemetry ? `
              <div class="space-card-body">
                <div class="tenx-meter-list">
                  <div class="tenx-meter-row">
                    <div class="tenx-meter-top"><b>Input 输入</b><span>30m → 3m · ${tp.agreedCount}/5</span></div>
                    <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${inputProgressPct}%"></div></div>
                    <span class="tenx-meter-sub">0.5m guess + 1m levers + 1.5m 5-pick calibration</span>
                  </div>
                  <div class="tenx-meter-row">
                    <div class="tenx-meter-top"><b>Output 输出</b><span>10h → 1h (9.5×)</span></div>
                    <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${outputProgressPct}%"></div></div>
                    <span class="tenx-meter-sub">Scout + Reach paths + Reception Twin cuts 1h → 30m</span>
                  </div>
                  <div class="tenx-meter-row">
                    <div class="tenx-meter-top"><b>Middle Cost 中间</b><span>$27 → $2.7 (9.3×)</span></div>
                    <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${costProgressPct}%"></div></div>
                    <span class="tenx-meter-sub">1 scan/fundraise · batch ½ · 5 deep checks · 2/3 hit</span>
                  </div>
                </div>

                <!-- Strictly Separated Dual-Clock Ledger -->
                <div class="dual-clock-box">
                  <div class="clock-pill">
                    <span>Slow-Clock Human Bets</span>
                    <strong>${lh.bets.length} locked · ${humanOutcomes.length} settled</strong>
                  </div>
                  <div class="clock-pill is-fast">
                    <span>Fast-Clock AI Signals</span>
                    <strong data-space-fast-clock>${fastClockTotal} live AI signals</strong>
                  </div>
                </div>

                <!-- 2× Rule-Change Guard -->
                <div class="rule-guard-row">
                  <span><b>2× Rule Guard</b> (same failure 2×)</span>
                  <span style="font-variant-numeric:tabular-nums">Pending ${lh.pendingRules.length} · Active ${lh.activeRules.length}</span>
                </div>

                <div>
                  <button type="button" class="btn-ghost muted" data-toggle-kill-switches style="height:22px;padding:0;font-size:11.5px">
                    <span>4 Falsification Kill-Switches</span>
                    <span>${STATE.killSwitchesOpen ? '▴' : '▾'}</span>
                  </button>
                  ${STATE.killSwitchesOpen ? `
                    <ul class="kill-switch-list" style="margin-top:6px">
                      <li>Twin’s 2nd-meet rate ≤ your own picks on the same pool.</li>
                      <li>Founder time spent finding &amp; prepping does not shrink.</li>
                      <li>After 30 outcomes, higher-scored targets don’t convert higher.</li>
                      <li>Invited counterparties refuse to speak with Reception Twin.</li>
                    </ul>
                  ` : ''}
                </div>
              </div>
            ` : ''}
          </section>

          <!-- MODULE 3: LIVE TRUST & DELEGATION PULSE (《折叠 1.0》) -->
          <section class="muse-space-card" data-space-module="trust">
            <button type="button" class="space-card-head" data-toggle-space-mod="trust">
              <span class="space-card-label">3 · Trust &amp; Delegation Pulse</span>
              <span class="space-card-meta">${fmtUsd(l.firstRecommendedUsd)} · ${STATE.spaceModules.trust ? '▴' : '▾'}</span>
            </button>
            ${STATE.spaceModules.trust ? `
              <div class="space-card-body">
                <div class="space-mini-grid">
                  <div class="space-mini-cell">
                    <span>Verified Record</span>
                    <strong>${fmtUsd(p.totalAmountUsd)} · ${p.onTimeRatePct}%</strong>
                  </div>
                  <div class="space-mini-cell">
                    <span>Delegation Cap (${l.liftMultiple}×)</span>
                    <strong>${fmtUsd(l.firstRecommendedUsd)} · k=${l.growthRateK}×</strong>
                  </div>
                  <div class="space-mini-cell ${p.defaultCount > 0 ? 'is-bad' : ''}">
                    <span>Immutable Defaults</span>
                    <strong>${p.defaultCount} recorded</strong>
                  </div>
                  <div class="space-mini-cell">
                    <span>30% Single Ceiling</span>
                    <strong>${fmtUsd(l.historicalCap30Usd)}</strong>
                  </div>
                </div>

                <div style="display:grid;gap:5px">
                  <div class="ai-row between" style="font-size:11px;color:var(--ink-3)">
                    <span>Streak to next ×2 tier: <b style="color:var(--ink)">${l.progressInCycle}/5</b></span>
                    <button type="button" class="btn-ghost" data-unlock-step="5" style="height:20px;padding:0 5px;font-size:11px;color:var(--sig-iris)">Open Step 5 →</button>
                  </div>
                  <div class="streak-segments" aria-label="${l.progressInCycle} of 5 consecutive deliveries">
                    ${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}
                  </div>
                </div>
              </div>
            ` : ''}
          </section>

          <!-- MODULE 4: SENTINEL GUARDRAILS & 40-EVAL SEAL -->
          <section class="muse-space-card" data-space-module="sentinel">
            <button type="button" class="space-card-head" data-toggle-space-mod="sentinel">
              <span class="space-card-label">4 · Sentinel &amp; Eval Seal</span>
              <span class="space-card-meta">${STATE.spaceModules.sentinel ? '▴' : '▾'}</span>
            </button>
            ${STATE.spaceModules.sentinel ? `
              <div class="space-card-body">
                <div class="sentinel-list">
                  <div class="sentinel-row">
                    <b>Outbound auto-send</b>
                    <span class="sentinel-badge">OFF · Code-locked</span>
                  </div>
                  <div class="sentinel-row">
                    <b>Twin ⇄ Twin protocol</b>
                    <span>5-msg · ≤10 turns · No terms</span>
                  </div>
                  <div class="sentinel-row">
                    <b>Backtest &amp; 40-Eval</b>
                    <button type="button" class="btn-ghost" data-open-modal="eval" style="height:22px;padding:0 6px;font-size:11px;color:var(--sig-iris)">${esc(evalLabel)} →</button>
                  </div>
                </div>

                <div class="ai-row between" style="padding-top:2px">
                  <button type="button" class="btn-outline sm" data-export-json style="font-size:11.5px">10-min Export JSON</button>
                  <button type="button" class="btn-ghost stop" data-clean-purge style="height:26px;font-size:11.5px">Clean purge</button>
                </div>
              </div>
            ` : ''}
          </section>
        </div>
      </aside>
    `;
  }

  /* ============================================================================
   * 40-QUESTION HARNESS EVAL & BACKTEST MODAL
   * ============================================================================ */
  function renderModal() {
    if (STATE.modal !== 'eval') return '';
    const lh = window.TwinLedgerHarness;
    const st = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
    const r = st.lastEvalReport;

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop>
          <div class="ai-modal-head">
            <h2>40-Question Harness Eval &amp; Backtest</h2>
            <button type="button" class="btn-ghost" data-close-modal>Close</button>
          </div>
          <p class="ai-modal-sub">First version runs 1 internal fundraise and passes 10 known outcomes before touching real introductions. Every red-line check requires 3/3 deterministic passes.</p>
          ${r ? `
            <div class="space-mini-grid">
              <div class="space-mini-cell">
                <span>Known Outcomes</span>
                <strong>${r.summary.knownOutcomes.passed}/10 (+${r.summary.ablation.harnessLiftPp}pp)</strong>
              </div>
              <div class="space-mini-cell">
                <span>Red-Lines (3/3 runs)</span>
                <strong>${r.summary.redLines.passed}/20 Passed</strong>
              </div>
              <div class="space-mini-cell">
                <span>Unsure Honesty</span>
                <strong>${r.summary.unsureHonesty.passed}/10 Passed</strong>
              </div>
              <div class="space-mini-cell">
                <span>Slow-Clock Ledger</span>
                <strong>${st.bets.length} bets · ${st.outcomes.length} settled</strong>
              </div>
            </div>
          ` : `
            <p class="approach-note">Click below to run all 40 deterministic checks (10 known outcomes + 20 red-lines × 3 runs + 10 unsure honesty) live against the production engines.</p>
          `}
          <div class="ai-row between">
            <span style="font-size:12px;color:var(--ink-3)">Rules: ${st.pendingRules.length} pending (1/2) · ${st.activeRules.length} promoted (2/2)</span>
            <button type="button" class="btn-primary" data-run-eval>Run 40-Question Eval</button>
          </div>
        </section>
      </div>
    `;
  }

  /* ============================================================================
   * CORE RENDER WITH SCROLL PRESERVATION & SMOOTH STEP NAVIGATION
   * ============================================================================ */
  function render(opts = {}) {
    if (!shouldActivate()) return;
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const prevChatScroll = root.querySelector('.muse-chat-scroll')?.scrollTop || 0;
    const prevSpaceScroll = root.querySelector('.muse-space-scroll')?.scrollTop || 0;

    root.className = 'ai-shell';
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Nora' };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });
    const p1 = STATE.shortlist || computeShortlist();

    root.innerHTML = `
      ${renderTopbar(mind)}
      <div class="ai-workspace ${STATE.spaceOpen ? '' : 'is-space-collapsed'}">
        ${renderMainStage(mind, p1)}
        ${renderLiveTwinSpace(mind)}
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

    const chatScrollEl = root.querySelector('.muse-chat-scroll');
    const spaceScrollEl = root.querySelector('.muse-space-scroll');

    if (spaceScrollEl) spaceScrollEl.scrollTop = prevSpaceScroll;
    if (chatScrollEl && opts.preserveScroll !== false) {
      chatScrollEl.scrollTop = prevChatScroll;
    }

    if (opts.scrollToSelector) {
      requestAnimationFrame(() => {
        root.querySelector(opts.scrollToSelector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else if (opts.scrollToStep) {
      requestAnimationFrame(() => {
        root.querySelector(`[data-step-anchor="${opts.scrollToStep}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else if (opts.scrollToBottom && chatScrollEl) {
      requestAnimationFrame(() => {
        chatScrollEl.scrollTop = chatScrollEl.scrollHeight;
      });
    }
  }

  /* ============================================================================
   * EVENT BINDINGS
   * ============================================================================ */
  function bind(root) {
    // Topbar Journey Rail & Space Toggles
    root.querySelector('[data-scroll-step="1"]')?.addEventListener('click', () => {
      STATE.activeStep = 1;
      render({ scrollToStep: 1 });
    });
    root.querySelectorAll('[data-rail-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.railStep);
        unlockAndFocusStep(n, { keepStep2Open: n === 2 });
      });
    });
    root.querySelectorAll('[data-toggle-space]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.innerWidth <= 860) {
          STATE.mobileSpaceOpen = !STATE.mobileSpaceOpen;
        } else {
          STATE.spaceOpen = !STATE.spaceOpen;
        }
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-toggle-mobile-space]')?.addEventListener('click', () => {
      STATE.mobileSpaceOpen = !STATE.mobileSpaceOpen;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-close-mobile-space]').forEach(el => {
      el.addEventListener('click', () => {
        STATE.mobileSpaceOpen = false;
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.modal = btn.dataset.openModal;
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el || el.matches('button')) {
          STATE.modal = '';
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelector('[data-stop]')?.addEventListener('click', e => e.stopPropagation());

    // Step 1: Guess You (Confirm -> Unlocks Step 2 inline!)
    root.querySelector('[data-toggle-why]')?.addEventListener('click', () => {
      STATE.guessWhyOpen = !STATE.guessWhyOpen;
      render({ preserveScroll: true });
    });
    root.querySelector('[data-guess-yes]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.guessYes;
      const perspBefore = window.TwinReceptionPassport?.getState?.()?.perspective;
      const card = perspBefore?.cards?.find(c => c.id === cid);
      window.TwinParticleOrb?.pulse?.();

      if (card && card.status !== 'yes') {
        window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'yes');
        if (card.layer === 'mid' && card.nextAction) {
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
      }
      STATE.tweakOpen = false;
      triggerSpacePulse('intent');
      unlockAndFocusStep(2, { keepStep2Open: true });
    });
    root.querySelector('[data-toggle-tweak]')?.addEventListener('click', () => {
      STATE.tweakOpen = !STATE.tweakOpen;
      STATE.tweakText = '';
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-tweak-axis]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.tweakAxis = btn.dataset.tweakAxis;
        render({ preserveScroll: true });
      });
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
      triggerSpacePulse('intent');
      unlockAndFocusStep(2, { keepStep2Open: true });
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      STATE.tweakOpen = false;
      STATE.guessWhyOpen = false;
      STATE.guessIdx = (STATE.guessIdx + 1) % 3;
      render({ preserveScroll: true });
    });

    // Step Collapse / Unlock Progression
    root.querySelectorAll('[data-toggle-step-collapse]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.toggleStepCollapse);
        if (STATE.collapsedSteps.has(n)) STATE.collapsedSteps.delete(n);
        else STATE.collapsedSteps.add(n);
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-unlock-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.unlockStep);
        STATE.mobileSpaceOpen = false;
        unlockAndFocusStep(n);
      });
    });

    // Step 2: Interventions & 5-Person Try-Pick
    root.querySelectorAll('[data-keep-iv]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.acceptIntervention?.(btn.dataset.keepIv);
        window.TwinParticleOrb?.pulse?.();
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
        triggerSpacePulse('intent');
      });
    });
    root.querySelectorAll('[data-tp-yes]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.rateTryPick?.(btn.dataset.tpYes, 'yes');
        if (STATE.tryPickRejectKey === btn.dataset.tpYes) STATE.tryPickRejectKey = '';
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
        triggerSpacePulse('intent', 'telemetry');
      });
    });
    root.querySelectorAll('[data-tp-no-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.tpNoOpen;
        STATE.tryPickRejectKey = STATE.tryPickRejectKey === k ? '' : k;
        STATE.tryPickRejectNote = '';
        render({ preserveScroll: true });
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
      render({ preserveScroll: true });
      triggerSpacePulse('intent', 'telemetry');
    });
    root.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
      window.TwinIntentEngine?.resetTryPick?.();
      STATE.tryPickRejectKey = '';
      render({ preserveScroll: true });
      triggerSpacePulse('intent', 'telemetry');
    });
    root.querySelectorAll('[data-launch-scout]').forEach(btn => {
      btn.addEventListener('click', () => {
        startScoutSequence(3);
      });
    });

    // Step 3: Thinking Pill, Inline Accordion Reach-Path Cards, Plays, Draft, Reception & Settlement
    root.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => {
      STATE.thinkingOpen = !STATE.thinkingOpen;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-toggle-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.togglePerson;
        STATE.expandedPersonKey = STATE.expandedPersonKey === k ? '' : k;
        STATE.receptionOpenKey = '';
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-toggle-rationale]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleRationale;
        if (STATE.openRationaleKeys.has(k)) STATE.openRationaleKeys.delete(k);
        else STATE.openRationaleKeys.add(k);
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-fulfill-edge]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinGraphEngine?.fulfillPromise?.(btn.dataset.fulfillEdge);
        window.TwinIntentEngine?.recomputeCounterfactuals?.();
        STATE.shortlist = null;
        computeShortlist();
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
        triggerSpacePulse('trust', 'intent');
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
          render({ preserveScroll: true });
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
          render({ preserveScroll: true });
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
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.toggleAttachPassport?.();
        render({ preserveScroll: true });
        triggerSpacePulse('trust');
      });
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
        render({ preserveScroll: true });
        triggerSpacePulse('telemetry');
        setTimeout(() => {
          if (STATE.justCopiedKey === k) {
            STATE.justCopiedKey = '';
            render({ preserveScroll: true });
          }
        }, 1600);
      });
    });
    root.querySelectorAll('[data-toggle-inline-recv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleInlineRecv;
        STATE.receptionOpenKey = STATE.receptionOpenKey === k ? '' : k;
        render({ preserveScroll: true });
        triggerSpacePulse('telemetry');
      });
    });
    root.querySelector('[data-close-inline-recv]')?.addEventListener('click', () => {
      STATE.receptionOpenKey = '';
      render({ preserveScroll: true });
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
            render({ preserveScroll: true });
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
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-owner-reply]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const raw = String(form.dataset.ownerReply || '');
        const cut = raw.lastIndexOf(':');
        const val = form.querySelector('[data-owner-reply-inp]')?.value?.trim();
        if (cut > 0 && val) {
          window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val);
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelectorAll('[data-guest-ctl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.guestCtl || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1));
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelectorAll('[data-purge]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.purge;
        window.TwinGraphEngine?.purgePersonData?.(k);
        window.TwinPlaybookEngine?.markDoNotContact?.(k);
        STATE.expandedPersonKey = '';
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
        triggerSpacePulse('sentinel');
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
          render({ preserveScroll: true });
          triggerSpacePulse('telemetry', 'trust');
        }
      });
    });
    root.querySelectorAll('[data-open-a2a]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.a2aFilter = btn.dataset.openA2a || 'all';
        unlockAndFocusStep(4);
      });
    });

    // Step 4: Multi-Twin Concurrent Stream Controls
    root.querySelectorAll('[data-a2a-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.a2aFilter = btn.dataset.a2aFilter;
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-a2a-pause]')?.addEventListener('click', () => {
      STATE.a2aStreamState = 'paused';
      stopA2ATimer();
      render({ preserveScroll: true });
    });
    root.querySelector('[data-a2a-resume]')?.addEventListener('click', () => {
      STATE.a2aStreamState = 'streaming';
      ensureMultiTwinStreaming();
      render({ preserveScroll: true });
    });
    root.querySelector('[data-a2a-stop-all]')?.addEventListener('click', stopAllA2AStreams);
    root.querySelector('[data-a2a-replay]')?.addEventListener('click', () => {
      const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
      initMultiTwinStream(top3, true);
      STATE.a2aStreamState = 'streaming';
      render({ preserveScroll: true });
      ensureMultiTwinStreaming();
    });
    root.querySelectorAll('[data-jump-focus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tk = btn.dataset.jumpFocus;
        STATE.expandedPersonKey = tk;
        STATE.collapsedSteps.delete(3);
        STATE.activeStep = 3;
        render({ scrollToSelector: `[data-person-card="${CSS.escape(tk)}"]` });
      });
    });

    // Step 5: Folding Passport & Delegation Ladder
    root.querySelectorAll('[data-select-covenant]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.selectCovenant?.(btn.dataset.selectCovenant);
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-sim-delivery]')?.addEventListener('click', () => {
      const counterparties = ['Fuse AI (Saurav Bubber)', 'Certus AI (Adam Gamieldien)', 'IEX Desk (Brad Katsuyama)', 'Pipe Risk (Harry Hurst)'];
      const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 2;
      const cp = counterparties[pCount % counterparties.length];
      window.TwinReceptionPassport?.recordDeliveryEvent?.({
        title: `Verified on-time delivery #${pCount + 1}`,
        counterparty: cp,
        amountUsd: 50000,
        onTime: true
      });
      window.TwinParticleOrb?.pulse?.();
      render({ preserveScroll: true });
      triggerSpacePulse('trust');
    });
    root.querySelector('[data-sim-default]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.recordDefaultEvent?.({
        title: 'Missed 21-day telemetry SLA',
        counterparty: 'Pilot Counterparty',
        amountUsd: 45000
      });
      render({ preserveScroll: true });
      triggerSpacePulse('trust');
    });
    root.querySelector('[data-reset-folding]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      render({ preserveScroll: true });
      triggerSpacePulse('trust');
    });

    // Bottom Floating Input Capsule
    const quickQueries = ['Prioritize highest odds', 'Skip Flippa', 'Show Twin to Twin stream', 'Show Folding Passport'];
    root.querySelectorAll('[data-quick-dialogue]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQueries[Number(btn.dataset.quickDialogue)];
        if (q) handleDialogueMessage(q);
      });
    });
    const dlgInput = root.querySelector('[data-dialogue-inp]');
    dlgInput?.addEventListener('focus', () => {
      if (!STATE.hintsOpen) {
        STATE.hintsOpen = true;
        render({ preserveScroll: true });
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
      if (val) handleDialogueMessage(val);
    });

    // Right Live Twin Space Modules
    root.querySelectorAll('[data-toggle-space-mod]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleSpaceMod;
        STATE.spaceModules[k] = !STATE.spaceModules[k];
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-toggle-kill-switches]')?.addEventListener('click', () => {
      STATE.killSwitchesOpen = !STATE.killSwitchesOpen;
      render({ preserveScroll: true });
    });
    root.querySelector('[data-open-edit-intent]')?.addEventListener('click', () => {
      const intent = window.TwinIntentEngine?.getState?.()?.intent || {};
      STATE.editWantText = intent.want || '';
      STATE.editAvoidText = (intent.avoid || []).join('; ');
      STATE.editIntentOpen = true;
      render({ preserveScroll: true });
    });
    root.querySelector('[data-close-edit-intent]')?.addEventListener('click', () => {
      STATE.editIntentOpen = false;
      render({ preserveScroll: true });
    });
    root.querySelector('[data-edit-want-inp]')?.addEventListener('input', e => { STATE.editWantText = e.target.value; });
    root.querySelector('[data-edit-avoid-inp]')?.addEventListener('input', e => { STATE.editAvoidText = e.target.value; });
    root.querySelector('[data-save-intent-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      window.TwinIntentEngine?.updateIntentFields?.({ want: STATE.editWantText, avoidText: STATE.editAvoidText });
      STATE.editIntentOpen = false;
      STATE.mobileSpaceOpen = false;
      triggerSpacePulse('intent');
      startScoutSequence(3);
    });
    root.querySelectorAll('[data-remove-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.removeMove?.(btn.dataset.removeMove);
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
        triggerSpacePulse('intent');
      });
    });
    root.querySelector('[data-export-json]')?.addEventListener('click', exportSovereignJson);
    root.querySelector('[data-clean-purge]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      window.TwinIntentEngine?.resetTryPick?.();
      STATE.dialogueMessages = [];
      STATE.sentKeys.clear();
      STATE.expandedPersonKey = '';
      STATE.receptionOpenKey = '';
      STATE.maxStepUnlocked = 1;
      STATE.activeStep = 1;
      STATE.scoutPhase = 'standby';
      STATE.collapsedSteps.clear();
      stopA2ATimer();
      STATE.a2aFeed = [];
      STATE.a2aStreamState = 'idle';
      STATE.a2aFastClockCount = 0;
      render({ scrollToStep: 1 });
      triggerSpacePulse('sentinel', 'intent', 'trust');
    });
    root.querySelector('[data-run-eval]')?.addEventListener('click', () => {
      window.TwinLedgerHarness?.runFull40QuestionEval?.({
        graphEngine: window.TwinGraphEngine,
        intentEngine: window.TwinIntentEngine,
        playbookEngine: window.TwinPlaybookEngine
      });
      render({ preserveScroll: true });
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    if (!shouldActivate()) return;
    computeShortlist();
    render({ preserveScroll: false });
    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.().then(() => {
      STATE.shortlist = null;
      computeShortlist();
      render({ preserveScroll: true });
    }).catch(() => {});
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.modal) { STATE.modal = ''; render({ preserveScroll: true }); }
        else if (STATE.mobileSpaceOpen) { STATE.mobileSpaceOpen = false; render({ preserveScroll: true }); }
        else if (STATE.tweakOpen) { STATE.tweakOpen = false; render({ preserveScroll: true }); }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    goStep: stepNum => unlockAndFocusStep(stepNum),
    getState: () => STATE
  });
})();
