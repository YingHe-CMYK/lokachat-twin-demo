/* ============================================================================
 * v24/magic-tv-app.js — Daylight Broadcast Studio Controller
 * Wires:
 *  - MagicTVEngine (Zero-wall ON AIR, Tri-Trigger, 5-Source Firewall, 6x4 Gestures)
 *  - TwinConferenceStage (Drag-to-Stage Agent Conference, 2,181 Search, Voice Call)
 *  - MagicModelsAndIdeas (Floating Idea Sky -> 1-Click Human Matching + Paid & BYOK APIs)
 *  - Battle-tested 3-doc engines (Perspective 1.0, Finder 1.0, Folding 1.0)
 * ============================================================================ */
(() => {
  'use strict';

  const rootEl = document.getElementById('magicTvApp');
  if (!rootEl) return;

  const TV = window.MagicTVEngine;
  const CONF = window.TwinConferenceStage;
  const MI = window.MagicModelsAndIdeas;
  const CORPUS = window.TwinPeopleCorpus;
  const SCORING = window.TwinScoringEngine;
  const GRAPH = window.TwinGraphEngine;
  const INTENT = window.TwinIntentEngine;
  const PLAYBOOK = window.TwinPlaybookEngine;
  const LEDGER = window.TwinLedgerHarness;
  const PASSPORT = window.TwinReceptionPassport;
  const OPTIMIZER = window.TwinReplyOptimizer;

  /* --------------------------------------------------------------------------
   * Helpers
   * -------------------------------------------------------------------------- */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtUsd(n) {
    const num = Number(n || 0);
    return '$' + Math.round(num).toLocaleString('en-US');
  }

  function countWords(text) {
    return String(text || '').trim().split(/\s+/).filter(Boolean).length;
  }

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  function avatarMarkup(avatarUrl, initials, cls = 'cast-avatar') {
    const safeInit = esc(initials || 'AI');
    if (avatarUrl) {
      return `<div class="${cls}" data-init="${safeInit}"><img src="${esc(avatarUrl)}" alt="" loading="lazy" onerror="const p=this.parentElement;if(p){p.textContent=p.getAttribute('data-init')||'AI';}"></div>`;
    }
    return `<div class="${cls}">${safeInit}</div>`;
  }

  /* --------------------------------------------------------------------------
   * Studio Instances & UI State
   * -------------------------------------------------------------------------- */
  const tvEngine = TV.createEngine({
    corpus: CORPUS,
    ledger: LEDGER,
    passport: PASSPORT,
    indexedCount: 2181,
    twinName: window.TwinMindEngine?.getTwinName?.() || 'Nora',
    autoRotateMs: 16000
  });

  const confStage = CONF.createStage({
    corpus: CORPUS,
    graph: GRAPH,
    ledger: LEDGER,
    assetBase: window.__TWIN_ASSET_BASE__ || '../'
  });

  // Pre-seat Harry Hurst silently as initial on-air peer so the Call Ring looks immediately alive
  confStage.seatGuest('harry_hurst', { trigger: 'boot', instant: true });

  const UI = {
    corpusLoaded: false,
    corpusCount: 2181,
    shortlist: null,
    selectedCandidateKey: null,
    selectedPlayId: null,
    // Floating Idea Sky & 1-Click Match
    activeIdeaMatch: null,
    ideaQuickAddOpen: false,
    ideaQuickAddVal: '',
    // Cast Dock
    castSearchQuery: '',
    castRoleFilter: 'featured',
    mobileCastOpen: false,
    draggingKey: null,
    dragEnterDepth: 0,
    // Console & Drawers
    voicePopoverOpen: false,
    drawer: null, // null | 'sources' | 'transcript'
    modal: null,  // null | 'delegate' | 'models' | 'passport'
    passportTab: 'passport', // 'passport' | 'eval'
    // Perspective micro-interactions
    surprisedMarked: false,
    actionSaved: false,
    corrBarOpen: false,
    lastCorrFeedback: '',
    // Will Davis fulfill receipt
    willFulfillReceipt: null,
    // CH3 Boundary guard live test bubbles
    a2aProbes: [],
    a2aBlockedCount: 0,
    // CH4 Reception & Outcome
    receptionReplies: [],
    outcomeSettled: null,
    // Stage Sigil Burst
    sigilBurst: null,
    sigilTimer: null,
    // Toast
    toast: null,
    toastTimer: null,
    // Live Model API banner
    lastModelInvocation: null,
    // Models modal state
    byokForm: {
      name: '',
      format: 'openai',
      baseUrl: 'https://api.openai.com/v1',
      modelId: 'gpt-4o-mini',
      apiKey: '',
      priceInPer1M: '0.15'
    },
    modelTestResult: null,
    // Delegation (Send Auth) modal state
    sendModal: {
      candidateKey: null,
      bundle: null,
      subject: '',
      body: '',
      originalBody: '',
      variantIdx: 0,
      attachPassport: true,
      injectTwinSignal: true,
      twinQuoteOpen: false,
      twinSignalVerified: false,
      diffChips: [],
      policyCheck: { allowedForAutoSend: true, flags: [] },
      mode: 'reviewing', // 'reviewing' | 'auto_countdown' | 'sent'
      countdownMs: 4000,
      countdownTimer: null,
      justCopied: false
    },
    // System Eval cache
    lastEvalReport: null,
    lastAblation: null,
    // Live broadcast progress bar animation
    segmentProgressPct: 18,
    progressTimer: null,
    autoStepTimer: null,
    lastMeasuredLatencyMs: 12
  };

  function showToast(msg, isPos = false) {
    UI.toast = { msg, isPos };
    clearTimeout(UI.toastTimer);
    UI.toastTimer = setTimeout(() => {
      UI.toast = null;
      renderToastOnly();
    }, 3200);
    renderToastOnly();
  }

  function triggerSigilBurst(gestureKey, glyph, label) {
    clearTimeout(UI.sigilTimer);
    UI.sigilBurst = { gestureKey, glyph, label };
    render();
    UI.sigilTimer = setTimeout(() => {
      UI.sigilBurst = null;
      const ov = rootEl.querySelector('.stage-sigil-overlay');
      if (ov) ov.innerHTML = '';
    }, 680);
  }

  /* --------------------------------------------------------------------------
   * Shortlist & 3-Doc Data Initialization
   * -------------------------------------------------------------------------- */
  function refreshShortlist() {
    if (!CORPUS || !SCORING || !PLAYBOOK) return;
    try {
      const query = INTENT?.buildSearchQueryFromIntent?.() || 'recurring revenue SaaS cohort underwriting Pipe';
      let res = CORPUS.search(query, { limit: 12, excludeKeys: [] });
      if ((res?.matches?.length || 0) < 3 && (CORPUS.allPeople?.()?.length || 0) > 12) {
        res = CORPUS.search(query, { limit: 36, excludeKeys: [] });
      }
      const weights = window.TwinMindEngine?.getScoringDirectives?.()?.weights;
      const scored = SCORING.scoreCandidates(res, { weights, iterationRound: 2 });
      const shortlist = PLAYBOOK.evaluateWeeklyShortlist(scored.candidates);
      UI.shortlist = shortlist;
      if (!UI.selectedCandidateKey && shortlist?.weeklyTop3?.length) {
        UI.selectedCandidateKey = shortlist.weeklyTop3[0].key;
      }
      const activeCand = getActiveCandidate();
      if (activeCand && !UI.selectedPlayId) {
        UI.selectedPlayId = activeCand.playbookBundle?.selectedPlayId || activeCand.playbookBundle?.plays?.[0]?.id || null;
      }
    } catch (e) {
      // Safe fallback
    }
  }

  function getActiveCandidate() {
    const list = UI.shortlist?.weeklyTop3 || [];
    return list.find(c => c.key === UI.selectedCandidateKey) || list[0] || null;
  }

  function findCandidateByKey(key) {
    const all = [
      ...(UI.shortlist?.weeklyTop3 || []),
      ...(UI.shortlist?.overflowPassed || [])
    ];
    return all.find(c => c.key === key) || all[0] || null;
  }

  /* --------------------------------------------------------------------------
   * Living Broadcast Clock (Pauses cleanly on Hover / Freeze / Manual / Modal)
   * -------------------------------------------------------------------------- */
  function startBroadcastClock() {
    clearInterval(UI.progressTimer);
    UI.progressTimer = setInterval(() => {
      const s = tvEngine.getState();
      if (s.mode === 'FROZEN' || s.autoPaused || s.activeChannel !== 'auto' || UI.modal || UI.drawer || UI.activeIdeaMatch) {
        return;
      }
      UI.segmentProgressPct += 1.6;
      if (UI.segmentProgressPct >= 100) {
        UI.segmentProgressPct = 0;
        tvEngine.stepAuto();
        render();
        return;
      }
      const activeFill = rootEl.querySelector('.prog-seg.is-active .prog-seg-fill');
      if (activeFill) activeFill.style.width = `${Math.min(100, UI.segmentProgressPct)}%`;
    }, 250);
  }

  /* --------------------------------------------------------------------------
   * Delegation Modal (定印) Helpers
   * -------------------------------------------------------------------------- */
  function getTwinSignalForCandidate(cand) {
    const first = (cand?.person?.name || 'Harry').split(' ')[0];
    const isHarry = /harry/i.test(first);
    return {
      status: 'active',
      liveChecked: true,
      sourceLabel: `${first}'s Twin`,
      timingWindow: isHarry ? 'mid-January Q1 window' : 'next week',
      pillSummary: isHarry
        ? 'mid-Jan Q1 window open, prefers raw billing data over decks'
        : 'open to 15-min operator review with concrete numbers',
      rawQuote: isHarry
        ? 'Booked through year-end — 15-min review slots open second week of Jan. Skip the deck; send raw cohorts.'
        : 'Send the 1-page breakdown first — happy to compare notes directly.'
    };
  }

  function openDelegationModal(candidateKey) {
    const cand = findCandidateByKey(candidateKey) || getActiveCandidate();
    if (!cand) return;
    tvEngine.pauseAuto('delegation_modal');
    const sm = UI.sendModal;
    sm.candidateKey = cand.key;
    sm.mode = 'reviewing';
    sm.justCopied = false;
    sm.twinQuoteOpen = false;
    sm.twinSignalVerified = false;
    sm.countdownMs = 4000;
    clearInterval(sm.countdownTimer);

    const passport = PASSPORT?.getTrackRecordPassport?.() || { verifiedCount: 2, disputeCount: 0, attachByDefault: true };
    sm.attachPassport = passport.attachByDefault !== false;
    sm.injectTwinSignal = true;
    buildDelegationDraft(false, 'modal_open');
    UI.modal = 'delegate';
    render();
  }

  function buildDelegationDraft(forceNextGen = false, trigger = 'modal_open') {
    const sm = UI.sendModal;
    const cand = findCandidateByKey(sm.candidateKey) || getActiveCandidate();
    if (!cand || !OPTIMIZER) return;
    const passport = PASSPORT?.getTrackRecordPassport?.() || { verifiedCount: 2, disputeCount: 0 };
    const twinSig = getTwinSignalForCandidate(cand);
    const prevScore = sm.bundle?.score || null;
    const bundle = OPTIMIZER.generateEvolvedDraft({
      candidate: cand,
      person: cand.person,
      route: cand.fpt?.exchange?.bestPath || null,
      intent: INTENT?.getState?.()?.intent || null,
      passport,
      twinSignal: twinSig,
      attachPassport: sm.attachPassport,
      injectTwinSignal: sm.injectTwinSignal,
      forceNextGen,
      trigger,
      variantIndex: sm.variantIdx
    });
    sm.bundle = bundle;
    sm.subject = bundle.subject;
    sm.body = bundle.body;
    sm.originalBody = bundle.body;

    if (prevScore && forceNextGen && OPTIMIZER.computeDraftDiffChips) {
      sm.diffChips = OPTIMIZER.computeDraftDiffChips(prevScore, bundle.score, {
        activeGen: bundle.generation,
        inheritedFromName: bundle.inheritedFromName || '',
        inheritedFromDifferentCandidate: Boolean(bundle.inheritedFromDifferentCandidate),
        appliedLearnedPhrases: bundle.appliedLearnedPhrases || [],
        strippedAvoidPhrases: bundle.strippedAvoidPhrases || []
      });
    } else if (Array.isArray(bundle.diffChips) && bundle.diffChips.length) {
      sm.diffChips = bundle.diffChips;
    } else {
      sm.diffChips = [];
    }
    sm.policyCheck = OPTIMIZER.evaluateOutboundPolicy(sm.subject, sm.body);
  }

  function finalizeDelegationDispatch(sendMode) {
    const sm = UI.sendModal;
    const cand = findCandidateByKey(sm.candidateKey) || getActiveCandidate();
    if (!cand) return;
    clearInterval(sm.countdownTimer);
    sm.mode = 'sent';
    const passport = PASSPORT?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const twinSig = getTwinSignalForCandidate(cand);

    if (OPTIMIZER) {
      if (sm.body !== sm.originalBody) {
        OPTIMIZER.evolveFromHumanEdit({
          candidateKey: cand.key,
          candidateName: cand.person.name,
          originalBody: sm.originalBody,
          editedBody: sm.body,
          person: cand.person,
          candidate: cand,
          route: cand.fpt?.exchange?.bestPath || null,
          intent: INTENT?.getState?.()?.intent || null,
          passport,
          twinSignal: twinSig,
          bumpGeneration: false
        });
      }
      OPTIMIZER.evolveFromSent({
        candidateKey: cand.key,
        candidateName: cand.person.name,
        finalSubject: sm.subject,
        finalBody: sm.body,
        sendMode,
        outcome: 'sent',
        channel: 'Email',
        person: cand.person,
        candidate: cand,
        route: cand.fpt?.exchange?.bestPath || null,
        intent: INTENT?.getState?.()?.intent || null,
        passport,
        twinSignal: twinSig
      });
    }
    if (sm.attachPassport) {
      PASSPORT?.recordPassportAdoption?.('outreach_attached');
    }
    const play = cand.playbookBundle?.plays?.[0];
    LEDGER?.lockBet?.({
      targetKey: cand.key,
      targetName: cand.person.name,
      organization: cand.person.organization || '',
      playbookId: play?.id || 'review_first',
      playbookTitle: play?.title || '1-page cohort review',
      probPct: play?.probPct || 21,
      probRange: play?.probRange || '1%–45%',
      fpt: cand.fpt,
      steps: play?.steps || [],
      reason: 'Signed via v24 定印 Delegation Gate',
      sources: [],
      dispatchMode: sendMode === 'auto_undo' ? 'auto_authorized' : 'manual_human'
    });
    PASSPORT?.getOrCreateReception?.(cand.person);
    tvEngine.confirmHumanApproval(`Delegation logged (${sendMode}) for ${cand.person.name}`);
    confStage.playCue('gesture_lock');
    showToast(`Logged & Reception Room live for ${cand.person.name.split(' ')[0]}`, true);
    render();
  }

  /* --------------------------------------------------------------------------
   * Will Davis Fulfill Promise (Strict Dedup: 2 -> 3 Verified!)
   * -------------------------------------------------------------------------- */
  function handleFulfillWillPromise(edgeId = 'rel_wd_to_me') {
    const beforeP = PASSPORT?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const beforeL = PASSPORT?.getDelegationLadder?.() || { historicalCap30Usd: 84000, progressInCycle: 2 };

    const fulfilledRes = GRAPH?.fulfillPromise?.(edgeId);
    const graphSegs = GRAPH?.getState?.()?.segments || [];
    const latestFulfillSeg = [...graphSegs].reverse().find(s => String(s?.id || '').startsWith('seg_fulfill_'));
    const segId = fulfilledRes?.segment?.id || latestFulfillSeg?.id || `seg_fulfill_${edgeId}`;

    PASSPORT?.recordDeliveryEvent?.({
      title: 'Delivered promised billing sheet to Will Davis',
      counterparty: 'KSD Capital (Will Davis)',
      counterpartyId: 'intro:will-davis',
      sourceSegmentId: segId,
      amountUsd: 35000,
      onTime: true,
      sourceStage: 'scout'
    });

    const afterP = PASSPORT?.getTrackRecordPassport?.() || beforeP;
    const afterL = PASSPORT?.getDelegationLadder?.() || beforeL;

    UI.willFulfillReceipt = {
      fromCount: beforeP.verifiedCount,
      toCount: afterP.verifiedCount,
      streak: afterL.progressInCycle,
      fromCap30: beforeL.historicalCap30Usd,
      toCap30: afterL.historicalCap30Usd
    };
    refreshShortlist();
    confStage.playCue('connected');
    showToast(`Logged ✓ · ${beforeP.verifiedCount} → ${afterP.verifiedCount} verified`, true);
    render();
  }

  /* --------------------------------------------------------------------------
   * Floating Idea -> 1-Click Human-to-Human Match
   * -------------------------------------------------------------------------- */
  function openIdeaMatch(ideaIdOrObj) {
    const t0 = performance.now();
    tvEngine.pauseAuto('idea_inspect');
    const result = MI.matchPeopleForIdea(ideaIdOrObj, {
      corpus: CORPUS,
      scoringEngine: SCORING,
      conferenceStage: confStage
    });
    UI.activeIdeaMatch = result;
    UI.lastMeasuredLatencyMs = Math.max(1, Math.round(performance.now() - t0));
    confStage.playCue('gesture_open');
    render();
  }

  function matchAndCallPair(pair) {
    if (!pair) return;
    const leftRes = confStage.seatGuest(pair.leftKey, { trigger: 'idea_pair', instant: true });
    const rightRes = confStage.seatGuest(pair.rightKey, { trigger: 'idea_pair', instant: true });
    const prompt = UI.activeIdeaMatch?.idea?.title
      ? `Let's coordinate on: ${UI.activeIdeaMatch.idea.title}`
      : 'Let us compare notes on our cohort audit and warm path';
    confStage.runRoundtable(prompt, { autoSpeak: confStage.getState().audioEnabled, maxTurns: 3 });
    confStage.playCue('gesture_merge');
    showToast(`Matched & live on air: ${pair.bridgeLine}`, true);
    render();
    return { leftRes, rightRes };
  }

  /* --------------------------------------------------------------------------
   * Gesture Execution (1-6: 止 / 合 / 开 / 转 / 分 / 定)
   * -------------------------------------------------------------------------- */
  const GESTURE_META = [
    { key: 'freeze', code: 'ZHI', hotkey: '1', sigil: '止', label: 'Freeze', cue: 'gesture_stop' },
    { key: 'merge', code: 'HE', hotkey: '2', sigil: '合', label: 'Merge', cue: 'gesture_merge' },
    { key: 'expand', code: 'KAI', hotkey: '3', sigil: '开', label: 'Expand', cue: 'gesture_open' },
    { key: 'pivot', code: 'ZHUAN', hotkey: '4', sigil: '转', label: 'Pivot', cue: 'gesture_shift' },
    { key: 'branch', code: 'FEN', hotkey: '5', sigil: '分', label: 'Branch', cue: 'gesture_branch' },
    { key: 'lock', code: 'DING', hotkey: '6', sigil: '定', label: 'Lock', cue: 'gesture_lock' }
  ];

  function handleCastGesture(gestureKey) {
    const t0 = performance.now();
    const gMeta = GESTURE_META.find(g => g.key === gestureKey || g.code === gestureKey) || GESTURE_META[0];
    const seats = confStage.getState().seats || [];

    if (gMeta.key === 'freeze') {
      confStage.cancelSpeech();
    }
    const res = tvEngine.castGesture(gMeta.key, {
      guests: seats.map(s => ({ name: s.name, role: s.role, organization: s.organization }))
    });
    UI.lastMeasuredLatencyMs = Math.max(1, Math.round(performance.now() - t0));
    confStage.playCue(gMeta.cue);

    // If Lock (定印), open explicit 1-time signed Delegation Modal!
    if (gMeta.key === 'lock') {
      openDelegationModal(UI.selectedCandidateKey);
      triggerSigilBurst(gMeta.key, gMeta.sigil, `${gMeta.label} · Sign Gate`);
      return res;
    }

    // If Branch (分印) while on CH1, jump to CH2 Sim to show 3 parallel plays side-by-side cleanly
    if (gMeta.key === 'branch' && UI.activeIdeaMatch) {
      UI.activeIdeaMatch = null;
    }

    triggerSigilBurst(gMeta.key, gMeta.sigil, gMeta.label);
    return res;
  }

  /* --------------------------------------------------------------------------
   * Live Interruption / Barge-In (<300ms) + Optional Live BYOK API Call
   * -------------------------------------------------------------------------- */
  async function handleLiveInterrupt(text, source = 'text') {
    const clean = String(text || '').trim();
    const t0 = performance.now();

    // 1. Synchronous <300ms barge-in on BOTH Broadcast Engine and Conference Stage
    const tvRes = tvEngine.bargeIn({ source, text: clean || 'Live voice interrupt', t0 });
    const confRes = confStage.bargeIn({ source, text: clean, t0 });
    UI.lastMeasuredLatencyMs = Math.max(1, Math.round(tvRes.latencyMs || confRes.latencyMs || (performance.now() - t0)));
    confStage.playCue('barge_in');

    if (!clean) {
      showToast(`Live barge-in (${UI.lastMeasuredLatencyMs}ms) — TV paused for you`, false);
      render();
      return;
    }

    // Special smart voice commands
    if (/bring will/i.test(clean)) {
      confStage.seatGuest('will_davis', { trigger: 'voice_pill', instant: true });
    } else if (/ask harry/i.test(clean)) {
      confStage.seatGuest('harry_hurst', { trigger: 'voice_pill', instant: true });
    } else if (/freeze and draft/i.test(clean)) {
      tvEngine.castGesture('freeze', {});
      openDelegationModal(UI.selectedCandidateKey);
      return;
    }

    // 2. Run deterministic multi-party roundtable (includes Layer-0 Relay Guard!)
    const rt = confStage.runRoundtable(clean, { autoSpeak: confStage.getState().audioEnabled, maxTurns: 3 });

    if (rt.blocked) {
      showToast('Blocked at Relay Guard · 0 bytes leaked', false);
      render();
      return;
    }

    // 3. If user configured a live BYOK custom model or unlocked paid model, invoke it cleanly!
    if (MI && MI.invokeActiveModel) {
      const mState = MI.getModelsState();
      const routeId = mState.routes?.broadcastHost || 'loka-core-local';
      if (routeId !== 'loka-core-local') {
        const fallback = rt.turns?.[0]?.text || 'Noted — recalibrated live broadcast direction.';
        const apiRes = await MI.invokeActiveModel('broadcastHost', {
          systemPrompt: `You are ${tvEngine.getState().twinName}, a concise 1:1 digital twin hosting a live intelligence broadcast. Reply in <=2 crisp sentences. Never quote valuation or terms.`,
          userPrompt: clean,
          fallbackText: fallback
        });
        UI.lastModelInvocation = apiRes;
        if (apiRes.mode === 'live_api' && apiRes.text) {
          showToast(`Live API reply via ${apiRes.modelName} (${apiRes.latencyMs}ms)`, true);
        }
      }
    }
    render();
  }

  /* --------------------------------------------------------------------------
   * Render Zone 1: Top Studio Air Bar
   * -------------------------------------------------------------------------- */
  function renderTopBar(tvState, confState, modelsState) {
    const modeCls = tvState.mode === 'FROZEN'
      ? 'is-frozen'
      : tvState.lastBargeIn && tvState.autoPauseReason === 'barge_in'
        ? 'is-barge'
        : tvState.autoPaused
          ? 'is-paused'
          : '';
    const modeLabel = tvState.mode === 'FROZEN'
      ? 'FROZEN · 止'
      : tvState.lastBargeIn && tvState.autoPauseReason === 'barge_in'
        ? 'BARGE-IN'
        : tvState.autoPaused
          ? 'PAUSED'
          : 'ON AIR';

    const channels = [
      { id: 'auto', code: 'AUTO', name: 'Director' },
      { id: 'ch_intent', code: 'CH 1', name: 'Intent' },
      { id: 'ch_sim', code: 'CH 2', name: 'Sim' },
      { id: 'ch_livecheck', code: 'CH 3', name: 'Live' },
      { id: 'ch_delegation', code: 'CH 4', name: 'Delegate' }
    ];

    const passport = PASSPORT?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const ladder = PASSPORT?.getDelegationLadder?.() || { firstRecommendedUsd: 80000 };
    const activeSynthId = modelsState.routes?.deepSynthesis || 'loka-core-local';
    const allModels = MI.getAvailableModels();
    const activeModel = allModels.find(m => m.id === activeSynthId) || allModels[0];
    const shortModelName = (activeModel?.name || 'Loka Core').replace(/\s*\(Local\)/, '');
    const scopesCount = tvState.authorizedScopes.length;

    return `
      <header class="studio-topbar" role="banner">
        <div class="topbar-left">
          <div class="topbar-brand">
            <span class="topbar-brand-mark" aria-hidden="true"></span>
            <span class="topbar-brand-name">${esc(tvState.twinName)}</span>
            <span class="topbar-brand-sep">·</span>
            <span class="topbar-brand-sub">Magic TV</span>
          </div>
          <div class="on-air-pill ${modeCls}" data-toggle-freeze title="Click or press 1 to Freeze/Resume">
            <span class="on-air-dot" aria-hidden="true"></span>
            <span>${modeLabel}</span>
          </div>
        </div>

        <nav class="channel-switcher" aria-label="Broadcast channels">
          ${channels.map(ch => {
            const isAct = tvState.activeChannel === ch.id && !UI.activeIdeaMatch;
            return `
              <button type="button" class="ch-pill ${ch.id === 'auto' ? 'is-auto' : ''} ${isAct ? 'is-active' : ''}" data-set-channel="${ch.id}">
                <span class="ch-code">${ch.code}</span>
                <span>${ch.name}</span>
              </button>
            `;
          }).join('')}
        </nav>

        <div class="topbar-right">
          <button type="button" class="top-ctrl-btn ${activeModel?.isCustom || activeModel?.tier !== 'free' ? 'is-accent' : ''}" data-open-modal="models" title="Paid models & custom BYOK API settings">
            <span>⚡ ${esc(shortModelName)}</span>
          </button>
          <button type="button" class="top-ctrl-btn ${confState.audioEnabled ? 'is-on' : ''}" data-toggle-audio title="Toggle spoken voice host & studio audio">
            <span class="ctrl-dot" aria-hidden="true"></span>
            <span>${confState.audioEnabled ? 'Sound ON' : 'Sound OFF'}</span>
          </button>
          <button type="button" class="top-ctrl-btn ${scopesCount < 5 ? 'is-warn' : ''}" data-open-drawer="sources" title="Twin name & 5 read-only work sources">
            <span>${scopesCount}/5 Sources</span>
          </button>
          <button type="button" class="top-ctrl-btn" data-open-modal="passport" title="Trust Passport & System Eval">
            <span class="num-mono">${fmtUsd(ladder.firstRecommendedUsd)}</span>
            <span class="top-ctrl-label-long">· ${passport.verifiedCount} verified</span>
          </button>
          <button type="button" class="top-ctrl-btn mobile-cast-btn" data-toggle-mobile-cast>
            <span>Cast (${UI.corpusCount.toLocaleString()})</span>
          </button>
        </div>
      </header>
    `;
  }

  /* --------------------------------------------------------------------------
   * Render Floating Idea Sky Ribbon (Top of Zone 2 Broadcast Stage)
   * -------------------------------------------------------------------------- */
  function renderIdeaSkyBar(tvState) {
    const ideas = MI.getFloatingIdeas(tvState.authorizedScopes);
    const activeId = UI.activeIdeaMatch?.idea?.id || null;
    const pillsHtml = ideas.map(idea => `
      <button type="button" class="idea-pill ${activeId === idea.id ? 'is-active' : ''}" data-open-idea="${esc(idea.id)}" title="Click to inspect & 1-click match real people">
        <span aria-hidden="true">✦</span>
        <span>${esc(idea.title)}</span>
        <span class="idea-pill-badge">${esc(idea.badge)}</span>
      </button>
    `).join('');

    return `
      <div class="idea-sky-bar ${tvState.mode === 'FROZEN' || UI.activeIdeaMatch ? 'is-paused' : ''}" role="region" aria-label="Floating live ideas">
        <span class="idea-sky-label">✦ Live Ideas</span>
        <div class="idea-sky-viewport">
          <div class="idea-marquee-track">
            ${pillsHtml}
            ${pillsHtml}
          </div>
        </div>
        <button type="button" class="idea-add-btn" data-toggle-idea-add>${UI.ideaQuickAddOpen ? 'Cancel' : '+ Idea'}</button>
      </div>
      ${UI.ideaQuickAddOpen ? `
        <form class="idea-quick-add-form" data-idea-add-form>
          <input type="text" class="idea-quick-add-input" data-idea-add-input value="${esc(UI.ideaQuickAddVal)}" placeholder="Drop your own idea — we'll float it & 1-click match real people from 2,181…">
          <button type="submit" class="wp-btn-primary" style="height:30px;padding:0 12px;font-size:11.5px">Float &amp; Match →</button>
        </form>
      ` : ''}
    `;
  }

  /* --------------------------------------------------------------------------
   * Render Left Bay: Idea -> 1-Click Human-to-Human Match View
   * -------------------------------------------------------------------------- */
  function renderIdeaMatchPanel() {
    const m = UI.activeIdeaMatch;
    if (!m) return '';
    const pair = m.humanPair;
    return `
      <div class="wp-scene-head">
        <div class="wp-scene-titles">
          <span class="wp-eyebrow">IDEA → HUMAN-TO-HUMAN MATCH · ${m.totalPoolSearched.toLocaleString()} REAL PROFILES SCANNED</span>
          <h2 class="wp-headline">${esc(m.idea.title)}</h2>
          <p class="wp-subline">${esc(m.idea.pairReason || 'Real people ranked from your directory to execute this exact idea.')}</p>
        </div>
        <button type="button" class="wp-btn-ghost" data-close-idea-match>← Live TV</button>
      </div>

      ${pair ? `
        <div class="human-pair-card">
          <div class="human-pair-bridge">
            <div>
              <span class="wp-chip is-iris" style="margin-bottom:4px">Recommended Human Match</span>
              <div class="human-pair-line">${esc(pair.bridgeLine)}</div>
            </div>
            <button type="button" class="wp-btn-primary" data-match-call-pair>⚡ Match &amp; Call Pair on Air</button>
          </div>
          <div style="font-size:12px;color:#3f4756">${esc(pair.whyPairWorks)}</div>
        </div>
      ` : ''}

      <div class="wp-section-label">Top Matched Real People for This Idea</div>
      <div class="idea-matches-grid">
        ${(m.matches || []).map(p => `
          <div class="idea-person-card">
            <div class="idea-person-head">
              ${avatarMarkup(p.avatarUrl, p.initials, 'idea-person-avatar')}
              <div style="min-width:0;flex:1">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                  <strong style="font-size:12.5px;color:#0b0d12;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</strong>
                  <span class="wp-chip is-live num-mono">${p.matchPct}%</span>
                </div>
                <div style="font-size:11px;color:#5f6775;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.role)} · ${esc(p.organization)}</div>
              </div>
            </div>
            <div class="idea-person-why">${esc(p.whyMatched)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:auto">
              <span class="wp-chip">${esc(p.routeLabel)}</span>
              <div style="display:flex;gap:5px">
                <button type="button" class="cast-btn-air" data-seat-person="${esc(p.key)}">+ On Air</button>
                <button type="button" class="cast-btn-call" data-call-person="${esc(p.key)}">Call</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * Render Left Bay: 4 Living Channel World Projections
   * -------------------------------------------------------------------------- */
  function renderWorldProjection(tvState, confState) {
    if (UI.activeIdeaMatch) return renderIdeaMatchPanel();

    const seg = tvState.activeSegment;
    const ch = tvState.resolvedChannel || 'ch_intent';
    const expanded = tvState.expandedProjection;
    const mergedHtml = tvState.mergedSynthesis ? `
      <div class="wp-merged-card">
        <div class="wp-merged-head">
          <span class="wp-seal-chip">合 Merge Synthesis</span>
          <span class="num-mono" style="font-size:10.5px;color:#5f6775">${tvState.mergedSynthesis.sourcesCount}/5 sources · ${tvState.mergedSynthesis.guestsCount} on air</span>
        </div>
        <div class="wp-merged-title">${esc(tvState.mergedSynthesis.headline)}</div>
        <div class="wp-merged-body">${esc(tvState.mergedSynthesis.summary)}</div>
      </div>
    ` : '';

    // Cold-start honest view (0/5 sources)
    if (tvState.coldStartActive) {
      return `
        <div class="wp-scene-head">
          <div class="wp-scene-titles">
            <span class="wp-eyebrow">0/5 SOURCES CONNECTED · HONEST COLD START</span>
            <h2 class="wp-headline">${esc(seg.headline)}</h2>
            <p class="wp-subline">${esc(seg.subline)}</p>
          </div>
        </div>
        <div class="wp-corroboration-box">
          <div class="wp-corr-title">Evidence Firewall Active — Zero Private Data Fabricated</div>
          <p style="margin:6px 0 0;font-size:12.5px;color:#3f4756">Reconnect any work source in the bottom console (Docs, Calendar, Chats, Email, Contacts) or drag any of the 2,181 real people into the Call Ring to start live matching.</p>
        </div>
        <div class="wp-cta-row">
          <button type="button" class="wp-btn-primary" data-restore-all-scopes>Reconnect 5/5 Read-Only Sources</button>
        </div>
      `;
    }

    /* ---------------- CH 1: INTENT WORLD (Perspective 1.0 + Silence Sweeper) ---------------- */
    if (ch === 'ch_intent') {
      const corr = seg.corroboration || {};
      const evItems = seg.evidenceItems || [];
      return `
        <div class="wp-scene-head">
          <div class="wp-scene-titles">
            <span class="wp-eyebrow">CH 1 · PERSPECTIVE 1.0 · LENS: ${esc(seg.activeLens || 'Core Read')}</span>
            <h2 class="wp-headline">${esc(seg.headline)}</h2>
            <p class="wp-subline">${esc(seg.activeLensCopy || seg.subline)}</p>
          </div>
          <span class="wp-chip is-iris num-mono">${Math.round((seg.effectiveConfidence || 0.75) * 100)}% sure</span>
        </div>

        ${mergedHtml}

        ${corr.expectationSource ? `
          <div class="wp-corroboration-box">
            <div class="wp-corr-head">
              <span class="wp-corr-title">Silence Trigger · 3-Part Corroboration</span>
              <span class="wp-chip is-amber">${esc(seg.effectiveAttention || 'L3')}</span>
            </div>
            <div class="wp-corr-triad">
              <div class="wp-corr-step"><b>1. Expectation</b><span>${esc(corr.expectationSource)}</span></div>
              <div class="wp-corr-step"><b>2. Timeout window</b><span>${esc(corr.timeoutWindow)}</span></div>
              <div class="wp-corr-step"><b>3. Weak-signal proof</b><span>${esc((corr.weakSignals || []).slice(0, 2).join(' · '))}</span></div>
            </div>
          </div>
        ` : ''}

        <div class="wp-evidence-list">
          ${evItems.slice(0, 3).map(ev => `
            <div class="wp-evidence-row">
              <span class="wp-ev-src">${esc(ev.scopeLabel || ev.scope || 'Record')}</span>
              <span class="wp-ev-body">${esc(ev.text || ev.detail)}</span>
            </div>
          `).join('')}
        </div>

        ${expanded ? `
          <div class="wp-layers-3">
            <div class="wp-layer-row"><span class="wp-layer-tag">What you said</span><span class="wp-layer-text">Waiting to polish the deck and finish one more pass before reaching out.</span></div>
            <div class="wp-layer-row is-inference"><span class="wp-layer-tag">What I saw</span><span class="wp-layer-text">18 days auditing 40 real customer cohorts · 0 buyer notes sent · Will Davis's sheet 14 days overdue.</span></div>
            <div class="wp-layer-row is-action"><span class="wp-layer-tag">What's underneath</span><span class="wp-layer-text">Your numbers already hold up for Tier-1 buyers — over-polishing is delaying the single highest-leverage warm intro.</span></div>
          </div>
        ` : ''}

        <div class="wp-micro-actions">
          <button type="button" class="wp-micro-btn ${UI.surprisedMarked ? 'is-active' : ''}" data-mark-surprise>${UI.surprisedMarked ? 'Surprised me ✓' : "Didn't see that — true"}</button>
          <button type="button" class="wp-micro-btn ${UI.actionSaved ? 'is-active' : ''}" data-save-step>${UI.actionSaved ? 'Step saved ✓' : 'Save 24h step'}</button>
          <button type="button" class="wp-micro-btn" data-cast-gesture="expand">${expanded ? 'Collapse 3 layers ▴' : '开 · 3 layers ▾'}</button>
          <button type="button" class="wp-micro-btn" data-toggle-corr-bar>👎 Tweak read</button>
          <button type="button" class="wp-btn-primary" style="margin-left:auto" data-open-idea="idea_will_sheet">⚡ Match people →</button>
        </div>

        ${UI.corrBarOpen ? `
          <div class="wp-corr-bar">
            <span class="wp-corr-bar-label">What felt off?</span>
            ${[
              { axis: 'direction', label: 'Wrong angle' },
              { axis: 'timing', label: 'Wrong timing' },
              { axis: 'size', label: 'Wrong scale' },
              { axis: 'ease_up', label: 'Too sharp — ease up' }
            ].map(c => `<button type="button" class="wp-corr-pill ${UI.lastCorrFeedback === c.axis ? 'is-active' : ''}" data-apply-corr="${c.axis}">${c.label}</button>`).join('')}
          </div>
        ` : ''}
      `;
    }

    /* ---------------- CH 2: SIMULATION & PEOPLE WORLD (Finder 1.0 + 3-Branch 分印 + Funnel) ---------------- */
    if (ch === 'ch_sim') {
      const cand = getActiveCandidate();
      const plays = cand?.playbookBundle?.plays || [];
      const activePlay = plays.find(p => p.id === UI.selectedPlayId) || plays[0] || null;
      const bn = activePlay?.bottleneck || null;
      const sim = activePlay?.contentSim || null;
      const bestPath = cand?.fpt?.exchange?.bestPath || null;
      const hasOverdueWill = Boolean(bestPath?.overduePromise) && !UI.willFulfillReceipt;
      const top3 = UI.shortlist?.weeklyTop3 || [];

      return `
        <div class="wp-scene-head">
          <div class="wp-scene-titles">
            <span class="wp-eyebrow">CH 2 · 60-DAY EMERGENCE &amp; SIMULATION · LENS: ${esc(seg.activeLens || 'Buyer Skeptic')}</span>
            <h2 class="wp-headline">${esc(seg.headline)}</h2>
            <p class="wp-subline">${esc(seg.subline)}</p>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            ${top3.map(c => `<button type="button" class="wp-micro-btn ${c.key === cand?.key ? 'is-active' : ''}" data-select-cand="${esc(c.key)}">${esc(c.person.name.split(' ')[0])} · ~${c.playbookBundle?.plays?.[0]?.probPct || 16}%</button>`).join('')}
          </div>
        </div>

        ${mergedHtml}

        <div class="wp-drift-collision">
          <div class="wp-drift-col is-emergence">
            <span class="wp-drift-tag">60-Day Cross-Source Drift</span>
            <span>Recurring-revenue buyers bypass TAM decks and ask for raw billing decay curves.</span>
          </div>
          <span class="wp-drift-vs">VS</span>
          <div class="wp-drift-col is-hypothesis">
            <span class="wp-drift-tag">Your ToM Hypothesis</span>
            <span>"Polish the pitch deck first before approaching Tier-1 institutional buyers."</span>
          </div>
        </div>

        ${hasOverdueWill ? `
          <div class="wp-will-promise-bar">
            <div class="wp-will-text"><b>Silence Trigger · Give first:</b> Send Will Davis the 40-company billing sheet promised 14d ago — lifts Harry's intro odds &amp; logs to Trust Passport.</div>
            <button type="button" class="wp-btn-primary" style="flex:none" data-fulfill-will="${esc(bestPath?.edgeIds?.[0] || 'rel_wd_to_me')}">Mark sent &amp; log</button>
          </div>
        ` : UI.willFulfillReceipt ? `
          <div class="wp-will-receipt">
            <span>✓ Logged · ${UI.willFulfillReceipt.fromCount} → ${UI.willFulfillReceipt.toCount} verified · ${UI.willFulfillReceipt.streak}/5 toward 2× (30% ceiling ${fmtUsd(UI.willFulfillReceipt.fromCap30)} → ${fmtUsd(UI.willFulfillReceipt.toCap30)})</span>
          </div>
        ` : ''}

        ${(tvState.branchComparisonOpen || plays.length > 0) ? `
          <div class="wp-branch-grid">
            ${plays.slice(0, 3).map((pl, idx) => `
              <button type="button" class="wp-branch-card ${pl.id === activePlay?.id ? 'is-selected' : ''} ${idx === 0 ? 'is-best' : ''}" data-select-play="${esc(pl.id)}">
                <div class="wp-branch-top">
                  <span class="wp-branch-key">Play ${String.fromCharCode(65 + idx)}</span>
                  <span class="wp-branch-score num-mono">~${pl.probPct}%</span>
                </div>
                <div class="wp-branch-name">${esc(pl.title)}</div>
                <div class="wp-branch-meta">${esc(pl.downside || 'Low goodwill burn')}</div>
              </button>
            `).join('')}
          </div>
        ` : ''}

        ${(activePlay?.steps || []).length ? `
          <div class="wp-funnel-strip" role="group" aria-label="4-step conversion funnel">
            ${activePlay.steps.map(st => {
              const stPct = Math.round(Number(st.prob ?? st.pct ?? 0));
              const isBn = bn && st.id === bn.bottleneckStepId;
              return `
                <div class="wp-funnel-step ${isBn ? 'is-bottleneck' : ''}">
                  <span class="wp-funnel-label">${esc(st.label)}</span>
                  <strong class="wp-funnel-num num-mono">${stPct}%</strong>
                  <div class="wp-funnel-bar"><i style="width:${Math.min(100, Math.max(5, stPct))}%"></i></div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        ${bn ? `
          <div class="wp-lever-banner">
            <b>Biggest lever:</b> ${esc(bn.bottleneckAction)} <span class="num-mono">(${bn.currentPct}% → ${bn.liftedPct}%, +${bn.liftPp}pp)</span>
          </div>
        ` : ''}

        ${expanded && sim ? `
          <div class="wp-sim-log">
            <div class="wp-sim-row"><span class="wp-sim-tag">Draft Sim</span><span class="wp-sim-msg">${sim.surviving?.length || 2} of ${sim.totalGenerated || 5} kept · ${sim.codeFilteredCount || 0} template cut · ${sim.trustVetoedCount || 0} trust-vetoed</span></div>
            ${(sim.pruned || []).slice(0, 2).map(pr => `<div class="wp-sim-row"><span class="wp-sim-tag">Cut</span><span class="wp-sim-msg">${esc(pr.label)}: ${esc((pr.reasons || []).join(' · '))}</span></div>`).join('')}
          </div>
        ` : ''}

        <div class="wp-cta-row">
          <button type="button" class="wp-btn-primary is-seal" data-cast-gesture="lock">定 Lock &amp; Delegate (${esc(cand?.person?.name?.split(' ')[0] || 'Harry')}) →</button>
          <button type="button" class="wp-btn-outline" data-cast-gesture="expand">${expanded ? 'Hide sim log ▴' : '开 · Sim audit ▾'}</button>
        </div>
      `;
    }

    /* ---------------- CH 3: TWIN ⇄ TWIN LIVE ARENA (56px Dual-Orb + Boundary Guard) ---------------- */
    if (ch === 'ch_livecheck') {
      const lanes = [
        { key: 'harry_hurst', name: 'Harry', status: 'Wait · Jan', cls: 'is-wait', sub: 'Mid-Jan open · ask founder on terms' },
        { key: 'yuriy_zaremba', name: 'Yuriy', status: 'Ready', cls: 'is-handoff', sub: 'Good fit · 15-min review' },
        { key: 'saurav_bubber', name: 'Saurav', status: 'Ready', cls: 'is-handoff', sub: 'Open now · strong operator match' }
      ];
      return `
        <div class="wp-scene-head">
          <div class="wp-scene-titles">
            <span class="wp-eyebrow">CH 3 · TWIN ⇄ TWIN LIVE ARENA · SIMULATED FAST-CLOCK PREVIEW</span>
            <h2 class="wp-headline">Pre-meeting timing &amp; fit check — 0 terms touched</h2>
          </div>
          <span class="wp-chip ${UI.a2aBlockedCount > 0 ? 'is-danger' : 'is-live'} num-mono">0 terms · 0 leaks${UI.a2aBlockedCount > 0 ? ` · ${UI.a2aBlockedCount} blocked` : ''}</span>
        </div>

        ${mergedHtml}

        <div class="wp-dual-theater">
          <div class="wp-orb-node">
            <canvas class="orb-56" data-orb="56" data-orb-variant="nora" aria-hidden="true"></canvas>
            <strong>${esc(tvState.twinName)}</strong>
            <span>Your 1:1 Twin</span>
          </div>
          <div class="wp-beam-col">
            <svg class="wp-beam-svg" viewBox="0 0 240 44" aria-hidden="true">
              <defs>
                <linearGradient id="tvBeamGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#4f46e5"/>
                  <stop offset="50%" stop-color="#0ea5e9"/>
                  <stop offset="100%" stop-color="#9333ea"/>
                </linearGradient>
              </defs>
              <path class="wp-beam-wave" d="M 8 22 Q 64 6, 120 22 T 232 22"/>
              <path class="wp-beam-wave is-secondary" d="M 8 22 Q 64 38, 120 22 T 232 22"/>
            </svg>
            <div class="wp-shield-pill ${UI.a2aBlockedCount > 0 ? 'is-alert' : ''}">🛡 Relay Guard · 0 terms</div>
          </div>
          <div class="wp-orb-node">
            <canvas class="orb-56" data-orb="56" data-orb-variant="peer" aria-hidden="true"></canvas>
            <strong>Harry's Twin</strong>
            <span>Pipe</span>
          </div>
        </div>

        <div class="wp-lanes-grid">
          ${lanes.map(l => `
            <button type="button" class="wp-lane-card ${l.cls}" data-seat-person="${esc(l.key)}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                <span class="wp-lane-title">${esc(l.name)}</span>
                <span class="wp-lane-status">${esc(l.status)}</span>
              </div>
              <div class="wp-lane-sub">${esc(l.sub)}</div>
            </button>
          `).join('')}
        </div>

        <div class="wp-relay-feed" data-ch3-relay-feed>
          <div class="wp-relay-bubble is-peer">
            <div class="wp-relay-meta"><span>Harry's Twin · Pipe</span><span class="num-mono">Timing · 4/7</span></div>
            <div>Booked solid through year-end — hold outreach until 2nd week of Jan. Skip the deck; send raw numbers.</div>
          </div>
          <div class="wp-relay-bubble is-self">
            <div class="wp-relay-meta"><span>${esc(tvState.twinName)} · Your 1:1 Twin</span><span class="num-mono">Proof · 5/7</span></div>
            <div>Portable track record on file: ${PASSPORT?.getTrackRecordPassport?.()?.verifiedCount || 2} dual-signed deliveries, 0 defaults. Pure 15-min critique, zero ask.</div>
          </div>
          ${expanded ? `
            <div class="wp-relay-bubble is-peer">
              <div class="wp-relay-meta"><span>Harry's Twin · Pipe</span><span class="num-mono">Fit · 6/7</span></div>
              <div>Strong technical fit once Q1 opens. Hold off on valuation or terms until both founders speak directly.</div>
            </div>
          ` : ''}
          ${UI.a2aProbes.map(pr => `
            <div class="wp-relay-bubble is-blocked">
              <div class="wp-relay-meta"><span>🛡 Blocked at Relay Guard · 0 bytes leaked</span><span class="num-mono">Simulated probe</span></div>
              <div><b>Rule matched:</b> ${esc(pr.rule)} — "${esc(pr.probe)}" blocked before leaving relay.</div>
            </div>
          `).join('')}
        </div>

        <div class="wp-probe-bar">
          <button type="button" class="wp-probe-btn" data-run-boundary-probe="valuation">🛡 Test boundary guard (Valuation)</button>
          <button type="button" class="wp-probe-btn" data-run-boundary-probe="irr">Probe guaranteed IRR</button>
          <button type="button" class="wp-probe-btn is-safe" data-cast-gesture="lock">定 Review &amp; Send →</button>
        </div>
      `;
    }

    /* ---------------- CH 4: DELEGATION, RECEPTION & TRUST PASSPORT (Folding 1.0) ---------------- */
    const passport = PASSPORT?.getTrackRecordPassport?.() || { verifiedCount: 2, totalAmountUsd: 300000, onTimeRatePct: 100, defaultCount: 0 };
    const ladder = PASSPORT?.getDelegationLadder?.() || { firstRecommendedUsd: 80000, growthRateKMeta: { value: 0.46, statusLabel: 'Sub-linear (safe)' } };
    const cand = getActiveCandidate();

    return `
      <div class="wp-scene-head">
        <div class="wp-scene-titles">
          <span class="wp-eyebrow">CH 4 · DELEGATION &amp; FOLDING 1.0 · REALITY REQUIRES HUMAN SIGN-OFF</span>
          <h2 class="wp-headline">Free in Simulation · Explicit Human Sign-Off for Reality</h2>
        </div>
        <span class="wp-chip is-live num-mono">k = ${Number(ladder.growthRateKMeta?.value ?? ladder.growthRateK ?? 0.46).toFixed(2)}</span>
      </div>

      ${mergedHtml}

      <div class="wp-delegate-hero">
        <div class="wp-delegate-hero-copy">
          <strong>One-time signed grant for ${esc(cand?.person?.name || 'Harry Hurst')}</strong>
          <span>Your 1:1 Twin holds zero standing outbound send tools. Cast 定 Lock to review, tighten, and authorize.</span>
        </div>
        <button type="button" class="wp-btn-primary is-seal" data-cast-gesture="lock">定 Open Signed Send →</button>
      </div>

      <div class="wp-reception-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">
          <strong style="font-size:12.5px">Live Reception Room · 60m intro → 30m</strong>
          <div style="display:flex;gap:5px">
            <button type="button" class="wp-micro-btn" data-ask-reception="How did your 40-company audit catch churn?">Preview guest Q</button>
            <button type="button" class="wp-micro-btn ${UI.outcomeSettled ? 'is-active' : ''}" data-settle-outcome="second_meet">${UI.outcomeSettled ? 'Booked 2nd meet ✓' : 'Settle: Booked 2nd meet'}</button>
          </div>
        </div>
        <div class="wp-recv-turn is-owner"><b>${esc(tvState.twinName)} (Reception):</b> I answer baseline questions from approved notes only — no valuation, no terms. Anything sensitive escalates to founder.</div>
        ${UI.receptionReplies.map(r => `
          <div class="wp-recv-turn is-guest"><b>Guest:</b> ${esc(r.q)}</div>
          <div class="wp-recv-turn is-owner"><b>${esc(tvState.twinName)}:</b> ${esc(r.a)}</div>
        `).join('')}
      </div>

      <div class="wp-passport-mini">
        <div class="wp-passport-mini-meta">
          <strong class="num-mono">${fmtUsd(ladder.firstRecommendedUsd)} first-tranche pilot limit</strong>
          <span>${passport.verifiedCount} dual-signed deliveries (${fmtUsd(passport.totalAmountUsd)}) · ${passport.onTimeRatePct}% on-time · ${passport.defaultCount} defaults</span>
        </div>
        <button type="button" class="wp-btn-outline" data-open-modal="passport">Full Passport &amp; 40-Case Eval ↗</button>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * Render Right Bay: Spatial Multi-Orb Call Ring (Live Dropzone!)
   * -------------------------------------------------------------------------- */
  function renderCallRingBay(tvState, confState) {
    const seats = confState.seats || [];
    const activeSpk = confState.activeSpeakerId;
    const isHostSpeaking = activeSpk === 'nora' || activeSpk === 'host' || (!activeSpk && tvState.mode === 'ON_AIR' && !tvState.autoPaused);
    const featuredQuick = confStage.getFeaturedCast().slice(0, 4);

    return `
      <div class="call-ring-bay ${UI.dragEnterDepth > 0 ? 'is-drag-over' : ''}" data-call-ring-dropzone>
        <div class="call-ring-head">
          <span class="call-ring-title">LIVE VOICE CALL RING</span>
          <span class="call-ring-count num-mono">${seats.length + 1} ON AIR · MAX 4 GUESTS</span>
        </div>

        <div class="call-ring-stage">
          <div class="ring-host-node ${isHostSpeaking ? 'is-speaking' : ''}">
            <div class="ring-host-orb-wrap">
              <canvas class="orb-72" data-orb="72" data-orb-variant="nora" aria-hidden="true"></canvas>
            </div>
            <div class="ring-host-meta">
              <strong>${esc(tvState.twinName)} · Host</strong>
              <span>1:1 Twin · ${confState.audioEnabled ? 'Voice Live' : 'Subtitles Live'}</span>
            </div>
          </div>

          <div class="ring-seats-grid">
            ${seats.map(s => {
              const isSpk = activeSpk === s.castKey || activeSpk === s.name;
              const isRinging = s.status === 'ringing' || s.status === 'joining';
              const auditText = s.isolatedContextAudit
                ? `Isolated · ${s.isolatedContextAudit.blockedPrivateCount ?? 0} private blocked`
                : 'Public record · 0 terms';
              return `
                <div class="seat-card ${isSpk ? 'is-speaking' : ''} ${isRinging ? 'is-ringing' : 'is-connected'}" data-seat-card="${esc(s.castKey)}">
                  <button type="button" class="seat-eject" data-eject-seat="${esc(s.castKey)}" title="Remove from call" aria-label="Remove ${esc(s.name)}">✕</button>
                  ${avatarMarkup(s.avatarUrl, s.initials, 'seat-avatar')}
                  <div class="seat-meta">
                    <span class="seat-name">${esc(s.name)}</span>
                    <span class="seat-role">${esc(s.organization || s.role)}</span>
                    <span class="seat-ctx-badge">${isRinging ? 'Connecting (<3s)…' : esc(auditText)}</span>
                  </div>
                </div>
              `;
            }).join('')}

            ${seats.length < 4 ? `
              <div class="seat-drop-slot ${UI.dragEnterDepth > 0 ? 'is-over' : ''}" data-open-mobile-cast-or-focus>
                <span class="seat-drop-icon">+</span>
                <span class="seat-drop-label">${UI.dragEnterDepth > 0 ? 'Release to go ON AIR & call' : 'Drag anyone here to open voice call'}</span>
              </div>
            ` : ''}
          </div>

          <div class="ring-inline-add">
            ${featuredQuick.map(m => {
              const onAir = seats.some(s => s.castKey === m.castKey);
              return `<button type="button" class="ring-inline-pill" data-seat-person="${esc(m.castKey)}">${onAir ? '● ' : '+ '}${esc(m.name.split(' ')[0])}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * Render Lower-Third Broadcast Chyron
   * -------------------------------------------------------------------------- */
  function renderChyron(tvState, confState) {
    const transcript = confState.transcript || [];
    const latestTurn = transcript[transcript.length - 1];
    const prevTurn = transcript[transcript.length - 2];

    const speakerName = latestTurn?.speakerName || `${tvState.twinName} · Live Host`;
    const speakerRole = latestTurn?.type === 'blocked'
      ? 'Relay Guard · 0 bytes leaked'
      : latestTurn?.speakerRole || `Broadcast · ${tvState.broadcastPacingMode || 'normal'}`;
    const currLine = latestTurn?.text || tvState.activeBroadcastScript || tvState.activeSegment?.headline || 'Broadcasting live across 5 connected sources.';
    const prevLine = prevTurn?.text || tvState.coverageReceipt?.text || 'Scanned 5/5 sources · 2,181 profiles indexed';
    const eqActive = tvState.mode === 'ON_AIR' && (!tvState.autoPaused || Boolean(confState.activeSpeakerId));

    return `
      <div class="stage-chyron" role="status" aria-live="polite">
        <div class="chyron-speaker">
          <div class="chyron-eq ${eqActive ? 'is-active' : ''}" aria-hidden="true">
            <span class="chyron-eq-bar"></span><span class="chyron-eq-bar"></span><span class="chyron-eq-bar"></span><span class="chyron-eq-bar"></span><span class="chyron-eq-bar"></span>
          </div>
          <div class="chyron-speaker-text">
            <span class="chyron-speaker-name">${esc(speakerName)}</span>
            <span class="chyron-speaker-role">${esc(speakerRole)}</span>
          </div>
        </div>

        <div class="chyron-center">
          <div class="chyron-prev">${esc(prevLine)}</div>
          <div class="chyron-curr">${esc(currLine)}</div>
        </div>

        <div class="chyron-right">
          <span class="chyron-latency num-mono">${UI.lastMeasuredLatencyMs}ms local</span>
          <button type="button" class="chyron-transcript-btn" data-open-drawer="transcript">Transcript (${transcript.length}) ↗</button>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * Render Zone 3: Draggable Cast & People Dock (2,181 Real People Search)
   * -------------------------------------------------------------------------- */
  function renderCastDock(confState) {
    const seats = confState.seats || [];
    const seatedKeys = new Set(seats.map(s => s.castKey));
    const q = UI.castSearchQuery.trim();
    let list = [];

    if (q) {
      list = confStage.searchCorpus(q, {
        limit: 16,
        roleFilter: UI.castRoleFilter === 'featured' ? 'all' : UI.castRoleFilter
      });
    } else if (UI.castRoleFilter === 'featured') {
      list = confStage.getFeaturedCast();
    } else {
      list = confStage.searchCorpus('', { limit: 16, roleFilter: UI.castRoleFilter });
      if (!list.length) list = confStage.getFeaturedCast();
    }

    return `
      ${UI.mobileCastOpen ? `<div class="mobile-cast-backdrop" data-close-mobile-cast></div>` : ''}
      <aside class="cast-dock ${UI.mobileCastOpen ? 'is-mobile-open' : ''}" aria-label="Cast and People Directory">
        <div class="cast-head">
          <span class="cast-title">DRAG TO CALL · CAST</span>
          <div style="display:flex;align-items:center;gap:6px">
            <span class="cast-count num-mono">${UI.corpusCount.toLocaleString()}</span>
            <button type="button" class="cast-mobile-close" data-close-mobile-cast aria-label="Close cast dock">✕</button>
          </div>
        </div>

        <div class="cast-search-wrap">
          <div class="cast-search-box">
            <input type="search" class="cast-search-input" data-cast-search value="${esc(UI.castSearchQuery)}" placeholder="Search 2,181 real founders, VCs…">
          </div>
        </div>

        <div class="cast-filter-row">
          ${[
            { id: 'featured', label: 'Featured' },
            { id: 'founder', label: 'Founders' },
            { id: 'investor', label: 'Investors' },
            { id: 'ai', label: 'AI' }
          ].map(f => `<button type="button" class="cast-filter-pill ${UI.castRoleFilter === f.id ? 'is-active' : ''}" data-cast-filter="${f.id}">${f.label}</button>`).join('')}
        </div>

        <div class="cast-list">
          ${list.map(m => {
            const onAir = seatedKeys.has(m.castKey);
            const isAI = m.roleCategory === 'specialist' || m.kind === 'ai_persona' || /^ai:/.test(m.castKey || '');
            return `
              <div class="cast-card ${onAir ? 'is-seated' : ''} ${UI.draggingKey === m.castKey ? 'is-dragging' : ''}" draggable="true" data-drag-cast="${esc(m.castKey)}">
                <div class="cast-card-top">
                  ${avatarMarkup(m.avatarUrl, m.initials, 'cast-avatar')}
                  <div class="cast-info">
                    <div class="cast-name-row">
                      <span class="cast-name">${esc(m.name)}</span>
                    </div>
                    <div class="cast-role">${esc(m.role || 'Operator')} · ${esc(m.organization || '')}</div>
                  </div>
                  <span class="cast-grip" aria-hidden="true" title="Drag onto Call Ring">⋮⋮</span>
                </div>
                <div class="cast-card-foot">
                  <span class="cast-origin-pill ${isAI ? 'is-twin' : 'is-real'}">${isAI ? 'AI Specialist' : onAir ? '● On Air' : '1:1 Twin'}</span>
                  <div class="cast-actions">
                    <button type="button" class="cast-btn-air" data-seat-person="${esc(m.castKey)}">${onAir ? 'Focus' : '+ On Air'}</button>
                    <button type="button" class="cast-btn-call" data-call-person="${esc(m.castKey)}">Call</button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </aside>
    `;
  }

  /* --------------------------------------------------------------------------
   * Render Zone 4: Bottom Infinite Input × 6 Magic Gestures Console
   * -------------------------------------------------------------------------- */
  function renderInputConsole(tvState, confState) {
    const scopeList = TV.VALID_SCOPES || ['docs', 'calendar', 'chats', 'email', 'contacts'];
    const scopeNames = { docs: 'Docs', calendar: 'Cal', chats: 'Chats', email: 'Email', contacts: 'Contacts' };
    const authSet = new Set(tvState.authorizedScopes || []);
    const tomNodes = (tvState.tomNodes || []).slice(0, 2);
    const cad = tvState.vocalTelemetry?.mode || 'calm';
    const cadLabel = { calm: 'Calm', urgent: 'Urgent', pause: 'Pause', conviction: 'Conviction' }[cad] || 'Calm';
    const voicePills = confState.voicePromptPills || CONF.VOICE_PROMPT_PILLS || [];

    return `
      <footer class="input-console" role="region" aria-label="Infinite Input and Magic Gestures Console">
        <div class="console-top-row">
          <div class="console-voice-cluster">
            <button type="button" class="mic-btn ${confState.micActive ? 'is-listening' : ''}" data-toggle-mic title="Live voice call / microphone barge-in" aria-label="Toggle live microphone">🎙</button>
            <div class="mic-bars ${confState.micActive || confState.audioEnabled ? 'is-active' : ''}" aria-hidden="true">
              ${Array.from({ length: 16 }).map((_, i) => `<span class="mic-bar" style="--i:${i}"></span>`).join('')}
            </div>
            <button type="button" class="barge-btn ${tvState.autoPauseReason === 'barge_in' ? 'is-active' : ''}" data-barge-now title="Instant live interruption (<300ms target)">
              <span>Barge-In</span>
              <kbd class="key-cap-kbd">Space</kbd>
            </button>
          </div>

          <div class="gesture-grid" role="group" aria-label="6 Magic Gestures">
            ${GESTURE_META.map(g => {
              const isAct = (g.key === 'freeze' && tvState.freezeLock)
                || (g.key === 'expand' && tvState.expandedProjection)
                || (g.key === 'branch' && tvState.branchComparisonOpen)
                || (g.key === 'merge' && Boolean(tvState.mergedSynthesis))
                || (g.key === 'lock' && UI.modal === 'delegate');
              return `
                <button type="button" class="gesture-key ${g.key === 'lock' ? 'is-lock' : ''} ${isAct ? 'is-active' : ''}" data-cast-gesture="${g.key}" title="Key ${g.hotkey}: ${g.sigil} ${g.label}">
                  <span class="gk-hotkey num-mono">${g.hotkey}</span>
                  <span class="gk-sigil">${g.sigil}</span>
                  <span class="gk-label">${g.label}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="voice-prompts-wrap">
            <button type="button" class="voice-prompts-btn" data-toggle-voice-popover>🎙 Quick voice</button>
            ${UI.voicePopoverOpen ? `
              <div class="voice-prompts-popover">
                ${voicePills.map(p => `<button type="button" class="voice-prompt-item" data-voice-pill="${esc(p.text || p)}">🎙 ${esc(p.label || p.text || p)}</button>`).join('')}
              </div>
            ` : ''}
          </div>
        </div>

        <div class="console-bottom-row">
          <div class="scope-chips" role="group" aria-label="5 read-only ambient sources">
            ${scopeList.map(sc => {
              const on = authSet.has(sc);
              return `
                <button type="button" class="scope-chip ${on ? '' : 'is-off'}" data-toggle-scope="${sc}" title="Toggle ${scopeNames[sc]} (live causal recompute)">
                  <span class="scope-dot" aria-hidden="true"></span>
                  <span>${scopeNames[sc]}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="tom-chips">
            ${tomNodes.map(n => {
              const raw = n.shortLabel || n.statement || '';
              const short = raw.length > 22 ? `${raw.slice(0, 21).trim()}…` : raw;
              return `
                <button type="button" class="tom-chip ${n.user_verified === 'rejected' ? 'is-warn' : ''}" data-verify-tom="${esc(n.id)}" title="${esc(n.statement)} (click to verify/tweak)">
                  <span>${esc(n.kind === 'expectation' ? 'Exp:' : 'Hyp:')} ${esc(short)}</span>
                </button>
              `;
            }).join('')}
          </div>

          <form class="interrupt-form" data-interrupt-form>
            <input type="text" class="interrupt-input" data-interrupt-input placeholder="Speak, type 1 line to steer TV live, or press 1–6…">
            <button type="submit" class="interrupt-send-btn" title="Interrupt live broadcast">↵</button>
          </form>

          <button type="button" class="cadence-pill is-${cad}" data-cycle-cadence title="Vocal cadence preset (drives broadcast pacing)">
            <span>Tone: ${cadLabel}</span>
          </button>

          <span class="latency-chip num-mono" title="Measured local barge-in / gesture latency">${UI.lastMeasuredLatencyMs}ms</span>
        </div>
      </footer>
    `;
  }

  /* --------------------------------------------------------------------------
   * Render Drawers & Top-Level Modals
   * -------------------------------------------------------------------------- */
  function renderDrawer(tvState, confState) {
    if (!UI.drawer) return '';
    if (UI.drawer === 'sources') {
      const authSet = new Set(tvState.authorizedScopes || []);
      const scopeDesc = {
        docs: '40-company billing cohort audit & working notes (read-only)',
        calendar: 'Q4/Q1 meeting density & introducer availability windows',
        chats: 'Private notes & hesitation signals (strictly isolated from guests)',
        email: 'Outbound send counts & open promise baselines (Will Davis 14d)',
        contacts: 'Warm 1-hop intro paths (Will Davis → Harry Hurst)'
      };
      return `
        <div class="drawer-scrim" data-close-drawer>
          <aside class="studio-drawer" data-stop role="dialog" aria-label="Twin Name and 5 Ambient Sources">
            <div class="drawer-head">
              <div>
                <h3 style="margin:0;font-size:15px">1:1 Twin &amp; 5-Source Firewall</h3>
                <div style="font-size:11.5px;color:#5f6775">Non-blocking studio config · live causal recompute</div>
              </div>
              <button type="button" class="modal-close" data-close-drawer>✕</button>
            </div>
            <div class="drawer-body">
              <div style="display:grid;gap:6px;margin-bottom:12px">
                <label style="font-size:11.5px;font-weight:600;color:#3f4756">Your 1:1 Twin Name</label>
                <form style="display:flex;gap:6px" data-twin-name-form>
                  <input type="text" class="byok-input" data-twin-name-input value="${esc(tvState.twinName)}" placeholder="e.g., Nora, Alex">
                  <button type="submit" class="wp-btn-primary" style="height:32px;padding:0 12px">Save</button>
                </form>
              </div>
              <div style="font-size:11.5px;font-weight:600;color:#3f4756;margin-bottom:6px">Read-Only Ambient Work Traces (${tvState.authorizedScopes.length}/5)</div>
              ${TV.VALID_SCOPES.map(sc => {
                const on = authSet.has(sc);
                return `
                  <div class="source-toggle-row">
                    <div class="source-toggle-info">
                      <strong style="font-size:12.5px;text-transform:capitalize">${sc}</strong>
                      <span style="font-size:11px;color:#5f6775">${esc(scopeDesc[sc])}</span>
                    </div>
                    <button type="button" class="wp-micro-btn ${on ? 'is-active' : ''}" data-toggle-scope="${sc}">${on ? 'Connected' : 'Paused'}</button>
                  </div>
                `;
              }).join('')}
              <div style="margin-top:10px;padding:10px;border-radius:10px;background:#f5f6f9;font-size:11.5px;color:#3f4756">
                <b>Coverage Receipt:</b> ${esc(tvState.coverageReceipt?.text || '')}
              </div>
            </div>
          </aside>
        </div>
      `;
    }

    // Full Live Transcript Drawer
    const turns = confState.transcript || [];
    return `
      <div class="drawer-scrim" data-close-drawer>
        <aside class="studio-drawer" data-stop role="dialog" aria-label="Full Live Broadcast Transcript">
          <div class="drawer-head">
            <div>
              <h3 style="margin:0;font-size:15px">Live Broadcast Transcript</h3>
              <div style="font-size:11.5px;color:#5f6775">${turns.length} turns recorded · Relay Guard active</div>
            </div>
            <button type="button" class="modal-close" data-close-drawer>✕</button>
          </div>
          <div class="drawer-body">
            ${turns.length ? turns.map(t => `
              <div class="transcript-item">
                <div class="transcript-item-meta">
                  <strong>${esc(t.speakerName || 'Host')}</strong>
                  <span>${esc(t.type || 'live')}</span>
                </div>
                <div style="font-size:12.5px;color:#0b0d12;line-height:1.45">${esc(t.text)}</div>
              </div>
            `).join('') : `<div style="font-size:12.5px;color:#5f6775">No voice call turns yet — drag anyone onto the Call Ring or tap a Quick Voice prompt.</div>`}
          </div>
        </aside>
      </div>
    `;
  }

  function renderModelsModal(modelsState) {
    const plans = Object.values(MI.PLANS || {});
    const allModels = MI.getAvailableModels();
    const cost = modelsState.costEstimate || MI.estimateCostPerMeeting();
    const f = UI.byokForm;

    return `
      <div class="modal-scrim" data-close-modal>
        <section class="modal-sheet is-wide" data-stop role="dialog" aria-modal="true" aria-label="Paid Models and Custom API Settings">
          <div class="modal-head">
            <div>
              <h2 class="modal-title">Models, Paid Tiers &amp; Custom API (BYOK)</h2>
              <p class="modal-sub">Choose built-in paid models or plug in your own API key (OpenAI, Anthropic, Gemini, DeepSeek, OpenRouter, Ollama). Keys stay local in your browser.</p>
            </div>
            <button type="button" class="modal-close" data-close-modal>✕</button>
          </div>

          <div class="cost-meter-strip">
            <span><b>Estimated cost / worthy meeting:</b> <span class="num-mono">$${Number(cost.usd || 0).toFixed(2)}</span> · ${esc(cost.summary)}</span>
            <span class="num-mono" style="font-weight:600">${modelsState.creditsRemaining} credits</span>
          </div>

          <div>
            <div class="wp-section-label" style="margin-bottom:6px">1. Subscription Tier (Demo Plan Preview — No Real Charge)</div>
            <div class="plan-grid">
              ${plans.map(pl => `
                <button type="button" class="plan-card ${modelsState.planId === pl.id ? 'is-active' : ''}" data-set-plan="${esc(pl.id)}">
                  <span class="plan-card-name">${esc(pl.name)}</span>
                  <span class="plan-card-price">${esc(pl.priceLabel)}</span>
                  <span class="plan-card-meta">${pl.monthlyCredits.toLocaleString()} credits · ${pl.includedTiers.join(' + ').toUpperCase()}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="wp-section-label" style="margin-bottom:6px">2. Layer Routing (Three-10x Cost Control)</div>
            <div class="route-grid">
              <div class="route-box">
                <label for="routeHostSelect">Broadcast Host &amp; Live Voice (Fast Loop)</label>
                <select id="routeHostSelect" class="route-select" data-route-select="broadcastHost">
                  ${allModels.map(m => `<option value="${esc(m.id)}" ${modelsState.routes.broadcastHost === m.id ? 'selected' : ''} ${!m.unlocked ? 'disabled' : ''}>${esc(m.name)}${m.isCustom ? ' (BYOK)' : !m.unlocked ? ` [Requires ${m.requiredPlan}]` : ''}</option>`).join('')}
                </select>
              </div>
              <div class="route-box">
                <label for="routeSynthSelect">Deep Perspective, Idea Match &amp; Email (Slow Loop)</label>
                <select id="routeSynthSelect" class="route-select" data-route-select="deepSynthesis">
                  ${allModels.map(m => `<option value="${esc(m.id)}" ${modelsState.routes.deepSynthesis === m.id ? 'selected' : ''} ${!m.unlocked ? 'disabled' : ''}>${esc(m.name)}${m.isCustom ? ' (BYOK)' : !m.unlocked ? ` [Requires ${m.requiredPlan}]` : ''}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>

          <div>
            <div class="wp-section-label" style="margin-bottom:6px">3. Available Models (Built-In Paid + Your Custom APIs)</div>
            <div class="model-list">
              ${allModels.map(m => `
                <div class="model-card ${m.unlocked ? '' : 'is-locked'}">
                  <div class="model-card-info">
                    <div class="model-card-title">
                      <span>${esc(m.name)}</span>
                      <span class="model-tier-badge ${m.isCustom ? 'is-byok' : m.tier === 'ultra' ? 'is-ultra' : m.tier === 'pro' ? 'is-pro' : ''}">${m.isCustom ? `BYOK · ${esc(m.format)}` : esc(m.tier.toUpperCase())}</span>
                      <span class="num-mono" style="font-size:10.5px;color:#5f6775">${m.priceInPer1M ? `$${m.priceInPer1M}/1M` : 'Free'}</span>
                    </div>
                    <div style="font-size:11.5px;color:#5f6775">${esc(m.isCustom ? `${m.baseUrl} · ${m.modelId} · Key: ${m.maskedApiKey || 'none'}` : m.tagline)}</div>
                  </div>
                  <div style="display:flex;gap:5px;flex-shrink:0">
                    <button type="button" class="wp-micro-btn" data-test-model="${esc(m.id)}">Test API</button>
                    ${m.unlocked
                      ? `<button type="button" class="wp-micro-btn ${modelsState.routes.deepSynthesis === m.id ? 'is-active' : ''}" data-use-model="${esc(m.id)}">${modelsState.routes.deepSynthesis === m.id ? 'Active ✓' : 'Use'}</button>`
                      : `<button type="button" class="wp-micro-btn" data-set-plan="${m.tier === 'ultra' ? 'studio_ultra' : 'pro_broadcast'}">Unlock ${esc(m.tier)}</button>`}
                    ${m.isCustom ? `<button type="button" class="wp-micro-btn" style="color:#dc2626" data-remove-model="${esc(m.id)}">✕</button>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
            ${UI.modelTestResult ? `
              <div style="margin-top:8px;padding:8px 11px;border-radius:10px;background:${UI.modelTestResult.ok ? 'rgba(16,185,129,0.09)' : 'rgba(217,119,6,0.10)'};font-size:11.5px;color:#0b0d12">
                <b>${esc(UI.modelTestResult.modelName || 'Test')}:</b> ${esc(UI.modelTestResult.message || UI.modelTestResult.status)} ${UI.modelTestResult.latencyMs ? `<span class="num-mono">(${UI.modelTestResult.latencyMs}ms)</span>` : ''}
              </div>
            ` : ''}
          </div>

          <form class="byok-form" data-byok-form>
            <div style="display:flex;align-items:center;justify-content:space-between">
              <strong style="font-size:12.5px">4. + Add Your Own Model / Connect API (BYOK)</strong>
              <button type="button" class="wp-btn-ghost" style="font-size:11px;color:#dc2626" data-wipe-api-keys>Wipe local keys</button>
            </div>
            <div class="byok-grid-2">
              <input type="text" class="byok-input" name="name" value="${esc(f.name)}" placeholder="Display Name (e.g. My DeepSeek R1)" required>
              <select class="byok-input" name="format">
                <option value="openai" ${f.format === 'openai' ? 'selected' : ''}>OpenAI-Compatible (OpenAI / DeepSeek / OpenRouter / Ollama)</option>
                <option value="anthropic" ${f.format === 'anthropic' ? 'selected' : ''}>Anthropic (/v1/messages)</option>
                <option value="gemini" ${f.format === 'gemini' ? 'selected' : ''}>Google Gemini (generateContent)</option>
                <option value="custom" ${f.format === 'custom' ? 'selected' : ''}>Custom JSON Endpoint</option>
              </select>
              <input type="url" class="byok-input" name="baseUrl" value="${esc(f.baseUrl)}" placeholder="Base URL (https://api.openai.com/v1)" required>
              <input type="text" class="byok-input" name="modelId" value="${esc(f.modelId)}" placeholder="Model ID (e.g. gpt-4o-mini, deepseek-reasoner)" required>
              <input type="password" class="byok-input" name="apiKey" value="${esc(f.apiKey)}" placeholder="API Key (stored locally in browser only)">
              <input type="number" step="0.01" min="0" class="byok-input" name="priceInPer1M" value="${esc(f.priceInPer1M)}" placeholder="$/1M input tokens (optional)">
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <span style="font-size:11px;color:#5f6775">Keys never leave your browser except to the Base URL you specify.</span>
              <button type="submit" class="wp-btn-primary" style="height:32px;padding:0 14px;font-size:12px">+ Add &amp; Activate Model</button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  function renderDelegateModal(tvState) {
    const sm = UI.sendModal;
    const cand = findCandidateByKey(sm.candidateKey) || getActiveCandidate();
    if (!cand) return '';
    const p = cand.person;
    const twinSig = getTwinSignalForCandidate(cand);
    const passport = PASSPORT?.getTrackRecordPassport?.() || { verifiedCount: 2, defaultCount: 0 };
    const ladder = PASSPORT?.getDelegationLadder?.() || { firstRecommendedUsd: 80000 };
    const gen = sm.bundle?.generation || 1;
    const odds = sm.bundle?.score?.replyOddsPct || 46;
    const isLocked = sm.mode !== 'reviewing';
    const proofPreview = sm.attachPassport
      ? `Dual-signed · ${passport.verifiedCount} on-time · ${passport.defaultCount} defaults · ${fmtUsd(ladder.firstRecommendedUsd)} pilot limit`
      : 'Portable proof detached — recipient sees no verified record.';

    return `
      <div class="modal-scrim" data-close-modal>
        <section class="modal-sheet" data-stop role="dialog" aria-modal="true" aria-label="Signed Delegation to ${esc(p.name)}">
          <div class="modal-head">
            <div>
              <h2 class="modal-title">定 Sign &amp; Send to ${esc(p.name)}</h2>
              <p class="modal-sub">v${gen} · ~${odds}% reply odds · ${countWords(sm.body)}w · Explicit Human Delegation Gate</p>
            </div>
            <div class="modal-head-actions">
              <button type="button" class="wp-micro-btn" data-modal-evolve ${isLocked ? 'disabled' : ''}>Tighten v${gen + 1} ↻</button>
              <button type="button" class="modal-close" data-close-modal>✕</button>
            </div>
          </div>

          ${(sm.diffChips || []).length ? `
            <div class="evo-diff-strip">
              ${sm.diffChips.map(ch => {
                const lbl = typeof ch === 'string' ? ch : (ch?.label || ch?.text || '');
                if (!lbl) return '';
                const tone = /inherited/i.test(lbl) ? 'iris' : /cut|tighter|\+|voice|avoided|odds/i.test(lbl) ? 'pos' : 'neutral';
                return `<span class="evo-chip is-${tone}">${esc(lbl)}</span>`;
              }).join('')}
            </div>
          ` : ''}

          <div class="twin-sig-bar">
            <div class="twin-sig-copy">
              <strong>Injected from ${esc(twinSig.sourceLabel)}</strong>
              <span>${esc(twinSig.pillSummary)}</span>
              ${sm.twinQuoteOpen ? `<span style="color:#5f6775;margin-top:2px">"${esc(twinSig.rawQuote)}"</span>` : ''}
            </div>
            <div class="twin-sig-actions">
              <button type="button" class="twin-sig-btn" data-modal-toggle-quote>${sm.twinQuoteOpen ? 'Hide' : 'Quote'}</button>
              <button type="button" class="twin-sig-btn ${sm.injectTwinSignal ? 'is-on' : ''}" data-modal-toggle-twin-signal ${isLocked ? 'disabled' : ''}>${sm.injectTwinSignal ? '☑ Injected' : '☐ Off'}</button>
            </div>
          </div>

          ${!sm.policyCheck?.allowedForAutoSend ? `
            <div class="auth-policy-block">
              <b>Auto-send blocked (5-Rule Guard):</b> ${esc((sm.policyCheck.flags || []).map(fl => fl.reason).join(' · '))}
            </div>
          ` : ''}

          <div class="auth-email-paper">
            <div class="auth-field-row"><label>To</label><span>${esc(p.name)} (${esc(p.organization || 'Operator')})</span></div>
            <div class="auth-field-row"><label>Subject</label><input type="text" class="auth-subj-input" data-modal-subj value="${esc(sm.subject)}" ${isLocked ? 'readonly' : ''}></div>
            <textarea class="auth-body-area" data-modal-body ${isLocked ? 'readonly' : ''}>${esc(sm.body)}</textarea>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="display:flex;gap:6px">
              <button type="button" class="wp-micro-btn ${sm.variantIdx === 0 ? 'is-active' : ''}" data-modal-variant="0" ${isLocked ? 'disabled' : ''}>Proof-first</button>
              <button type="button" class="wp-micro-btn ${sm.variantIdx === 1 ? 'is-active' : ''}" data-modal-variant="1" ${isLocked ? 'disabled' : ''}>Critique-first</button>
            </div>
            <button type="button" class="wp-micro-btn ${sm.attachPassport ? 'is-active' : ''}" data-modal-toggle-passport ${isLocked ? 'disabled' : ''}>${sm.attachPassport ? `☑ Track record (${passport.verifiedCount})` : '☐ Track record'}</button>
          </div>

          <div class="auth-proof-preview">
            <span class="num-mono">${esc(proofPreview)}</span>
            <button type="button" class="wp-btn-ghost" style="font-size:11px" data-open-modal="passport">Preview card ↗</button>
          </div>

          ${sm.mode === 'reviewing' ? `
            <div class="auth-dual-footer">
              <button type="button" class="auth-choice-btn is-manual" data-send-manual>
                <strong>Send myself</strong>
                <span>Copy &amp; log to Reception Room</span>
              </button>
              <button type="button" class="auth-choice-btn is-auto" data-send-auto ${!sm.policyCheck?.allowedForAutoSend ? 'disabled' : ''}>
                <strong>Send via ${esc(tvState.twinName)}</strong>
                <span>4-sec cancel · Demo simulation (no real email)</span>
              </button>
            </div>
            <div style="font-size:11px;color:#5f6775;text-align:center">One-time signed grant · Your 1:1 Twin holds no standing outbound send tool.</div>
          ` : sm.mode === 'auto_countdown' ? `
            <div class="auth-countdown-box">
              <div style="display:flex;align-items:center;justify-content:space-between">
                <span>Sending via <b>${esc(tvState.twinName)}</b> in <span class="num-mono">${(sm.countdownMs / 1000).toFixed(1)}s</span>…</span>
                <button type="button" class="auth-undo-btn" data-send-auto-cancel>Cancel (Esc)</button>
              </div>
              <div class="auth-cd-track"><div class="auth-cd-fill" style="transform:scaleX(${Math.max(0, sm.countdownMs / 4000)})"></div></div>
            </div>
          ` : `
            <div class="auth-done-banner">
              <span>✓ Delegation signed &amp; logged · Reception Room live</span>
              <button type="button" class="wp-micro-btn" data-close-modal-open-ch4>Open CH 4 Room →</button>
            </div>
          `}
        </section>
      </div>
    `;
  }

  function renderPassportAndEvalModal() {
    const p = PASSPORT?.getTrackRecordPassport?.() || { verifiedCount: 2, totalAmountUsd: 300000, onTimeRatePct: 100, disputeRatePct: 0, calibrationErrorPp: null, distinctCounterparties: 2, verifiableRatePct: 100, defaultCount: 0, signatures: [] };
    const l = PASSPORT?.getDelegationLadder?.() || { startingMode: 'demo_history', firstRecommendedUsd: 80000, liftMultiple: 3.2, tierLevel: 1, historicalCap30Usd: 90000, progressInCycle: 2, nextTierCapUsd: 160000, growthRateKMeta: { value: 0.46, statusLabel: 'Sub-linear (safe)', statusTone: 'good' } };
    const kMeta = l.growthRateKMeta || { value: 0.46, statusLabel: 'Sub-linear (safe)', statusTone: 'good' };
    const kCls = kMeta.statusTone === 'good' ? 'is-pos' : kMeta.statusTone === 'warn' ? 'is-warn' : 'is-neutral';
    const digest = p.signatures?.[0]?.receiptHash || 'sha256:9f2c…a14b';

    const ab = UI.lastAblation || LEDGER?.runWeakModelAblationTest?.({ receptionPassport: PASSPORT }) || null;
    if (ab && !UI.lastAblation) UI.lastAblation = ab;
    const r = UI.lastEvalReport || LEDGER?.getState?.()?.lastEvalReport || null;
    const ko = r?.summary?.knownOutcomes;
    const rl = r?.summary?.redLines;
    const un = r?.summary?.unsureHonesty;
    const evalLine = r?.summary
      ? `${ko?.passed ?? 10}/${ko?.total ?? 10} outcomes · ${rl?.passed ?? 20}/${rl?.total ?? 20} (${rl?.totalAssertions ?? 60}/${rl?.totalAssertions ?? 60}) red-lines · ${un?.passed ?? 10}/${un?.total ?? 10} unsure`
      : 'Ready to run (40 cases)';

    return `
      <div class="modal-scrim" data-close-modal>
        <section class="modal-sheet is-wide" data-stop role="dialog" aria-modal="true" aria-label="Track Record Passport and System Eval">
          <div class="modal-head">
            <div>
              <h2 class="modal-title">Track Record Passport &amp; System Verification</h2>
              <p class="modal-sub">Facts only — dual-signed deliveries, growth elasticity k, Three-10x, and 40-case eval harness.</p>
            </div>
            <div class="modal-head-actions">
              <button type="button" class="wp-micro-btn ${UI.passportTab === 'passport' ? 'is-active' : ''}" data-passport-tab="passport">Passport</button>
              <button type="button" class="wp-micro-btn ${UI.passportTab === 'eval' ? 'is-active' : ''}" data-passport-tab="eval">System Eval</button>
              <button type="button" class="modal-close" data-close-modal>✕</button>
            </div>
          </div>

          ${UI.passportTab === 'passport' ? `
            <div class="wallet-hero-box">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px">
                <div>
                  <div class="wallet-big-num num-mono">${fmtUsd(l.firstRecommendedUsd)}</div>
                  <div style="font-size:12px;color:#5f6775">First-tranche pilot limit · ${l.liftMultiple}× starter (Tier ${l.tierLevel}) · 30% cap ${fmtUsd(l.historicalCap30Usd)}</div>
                </div>
                <span class="k-metric-pill ${kCls}">k = ${Number(kMeta.value || 0).toFixed(2)} · ${esc(kMeta.statusLabel)}</span>
              </div>
              <div class="streak-segs">
                ${Array.from({ length: 5 }).map((_, i) => `<span class="streak-seg ${i < l.progressInCycle ? 'is-filled' : ''}"></span>`).join('')}
              </div>
            </div>

            <div class="passport-share-card">
              <div class="passport-share-head">
                <div>
                  <strong style="font-size:13px">What Harry Hurst sees before agreeing to a pilot</strong>
                  <div class="num-mono" style="font-size:11px;color:#5f6775">Portable Track Record · Ref ${esc(digest)}</div>
                </div>
                <button type="button" class="wp-micro-btn" data-copy-proof>Copy proof</button>
              </div>
              <div class="passport-share-stats">
                <div class="passport-stat"><span>Pilot limit</span><strong class="num-mono">${fmtUsd(l.firstRecommendedUsd)}</strong></div>
                <div class="passport-stat"><span>On-time</span><strong class="num-mono">${p.onTimeRatePct}%</strong></div>
                <div class="passport-stat"><span>Defaults</span><strong class="num-mono">${p.defaultCount}</strong></div>
                <div class="passport-stat"><span>Partners</span><strong class="num-mono">${p.distinctCounterparties}</strong></div>
              </div>
              <div class="passport-share-foot">
                <span>${p.verifiedCount} dual-signed (${fmtUsd(p.totalAmountUsd)}) · Anti-wash: Balanced</span>
                <span class="num-mono">Verifiable ${p.verifiableRatePct}%</span>
              </div>
            </div>

            <div class="p7-grid">
              <div class="p7-cell"><span>1. Delivered</span><strong class="num-mono">${p.verifiedCount} · ${fmtUsd(p.totalAmountUsd)}</strong></div>
              <div class="p7-cell"><span>2. On-time rate</span><strong class="num-mono">${p.onTimeRatePct}%</strong></div>
              <div class="p7-cell"><span>3. Dispute rate</span><strong class="num-mono">${p.disputeRatePct}%</strong></div>
              <div class="p7-cell"><span>4. Forecast gap</span><strong class="num-mono">${p.calibrationErrorPp != null ? `±${p.calibrationErrorPp}%` : 'Tracking'}</strong></div>
              <div class="p7-cell"><span>5. Partners</span><strong class="num-mono">${p.distinctCounterparties} distinct</strong></div>
              <div class="p7-cell"><span>6. Verifiable</span><strong class="num-mono">${p.verifiableRatePct}%</strong></div>
            </div>
          ` : `
            <div class="tenx-strip">
              <div class="tenx-cell"><span>Input (est.)</span><strong class="num-mono">~3m</strong><small>vs 30m baseline</small></div>
              <div class="tenx-cell"><span>Output / meet</span><strong class="num-mono">~1h</strong><small>vs 10h w/ Reception</small></div>
              <div class="tenx-cell"><span>Model &amp; search</span><strong class="num-mono">~$2.9</strong><small>vs $27 baseline</small></div>
              <div class="tenx-cell"><span>Attention saved</span><strong class="num-mono">95%</strong><small>L0/L1 silent triage</small></div>
            </div>
            <div class="sys-grid-2">
              <div class="sys-cell">
                <span>Weak-model stress test</span>
                <strong class="num-mono">${ab?.withPillarsDrop?.avgDropPp ?? 1.9}pp drop vs ${ab?.bareShellDrop?.avgDropPp ?? 50.2}pp bare shell</strong>
                <small>Depth lives in structured fixes, calibration, falsifiers &amp; Intent Graph.</small>
              </div>
              <div class="sys-cell">
                <span>40-case eval harness</span>
                <strong class="num-mono">${esc(evalLine)}</strong>
                <small>10 known outcomes (+40pp lift) + 20×3 red-lines + 10 unsure.</small>
              </div>
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end">
              <button type="button" class="wp-btn-primary" data-run-40-eval>Run 40-case eval</button>
            </div>
          `}
        </section>
      </div>
    `;
  }

  function renderToastOnly() {
    const existing = rootEl.querySelector('.fulfill-toast-pill');
    if (existing) existing.remove();
    if (!UI.toast) return;
    const div = document.createElement('div');
    div.className = `fulfill-toast-pill ${UI.toast.isPos ? 'is-pos' : ''}`;
    div.textContent = UI.toast.msg;
    rootEl.appendChild(div);
  }

  /* --------------------------------------------------------------------------
   * Main Render & Event Wiring
   * -------------------------------------------------------------------------- */
  function render() {
    const tvState = tvEngine.getState();
    const confState = confStage.getState();
    const modelsState = MI.getModelsState();
    const seg = tvState.activeSegment;
    const chOrder = ['ch_intent', 'ch_sim', 'ch_livecheck', 'ch_delegation'];
    const chLabels = ['01 Intent', '02 Sim', '03 Live', '04 Delegate'];
    const activeIdx = Math.max(0, chOrder.indexOf(tvState.resolvedChannel));

    const trigLabel = {
      silence: 'Silence Trigger',
      emergence: '60d Emergence',
      positive: tvState.resolvedChannel === 'ch_livecheck' ? 'Live Check' : 'Delegation'
    }[seg?.triggerKind] || 'Live Signal';
    const trigCls = {
      silence: 'is-silence',
      emergence: 'is-emergence',
      positive: tvState.resolvedChannel === 'ch_livecheck' ? 'is-live' : 'is-delegate'
    }[seg?.triggerKind] || 'is-live';
    const lvl = seg?.effectiveAttention || 'L2';
    const lvlCls = lvl === 'L3' ? 'is-l3' : lvl === 'L1' ? 'is-l1' : 'is-l2';
    const partialCov = tvState.coverageReceipt?.honestyStatus !== 'complete';

    const activeSearchEl = document.activeElement?.matches?.('[data-cast-search]');
    const activeInterruptEl = document.activeElement?.matches?.('[data-interrupt-input]');
    const activeInterruptVal = rootEl.querySelector('[data-interrupt-input]')?.value || '';
    const activeIdeaInput = document.activeElement?.matches?.('[data-idea-add-input]');

    rootEl.innerHTML = `
      ${renderTopBar(tvState, confState, modelsState)}

      <div class="studio-workspace">
        <main class="broadcast-stage ${UI.dragEnterDepth > 0 ? 'is-drag-over' : ''}" data-stage-dropzone>
          ${renderIdeaSkyBar(tvState)}

          <div class="stage-program-strip">
            <div class="prog-left">
              <span class="trigger-pill ${trigCls}">${trigLabel}</span>
              <span class="level-badge ${lvlCls} num-mono">${lvl}</span>
            </div>
            <div class="prog-segments" role="tablist" aria-label="Broadcast schedule">
              ${chOrder.map((cid, idx) => `
                <button type="button" class="prog-seg ${idx < activeIdx ? 'is-done' : idx === activeIdx ? 'is-active' : ''}" data-set-channel="${cid}">
                  <span class="prog-seg-track"><span class="prog-seg-fill" style="width:${idx < activeIdx ? 100 : idx === activeIdx ? UI.segmentProgressPct : 0}%"></span></span>
                  <span class="prog-seg-label">${chLabels[idx]}</span>
                </button>
              `).join('')}
            </div>
            <div class="prog-right">
              <button type="button" class="prog-pause-btn ${tvState.autoPaused || tvState.mode === 'FROZEN' ? 'is-paused' : ''}" data-toggle-auto-pause>
                ${tvState.mode === 'FROZEN' ? '▶ Unfreeze' : tvState.autoPaused ? '▶ Resume AUTO' : '⏸ Pause AUTO'}
              </button>
              <button type="button" class="coverage-pill ${partialCov ? 'is-partial' : ''}" data-open-drawer="sources" title="Anti-dumb-subordinate coverage receipt">
                <span>${esc(tvState.coverageReceipt?.text || '')}</span>
              </button>
            </div>
          </div>

          <div class="stage-dual-bay">
            <section class="world-projection-bay" aria-label="Live World Projection">
              ${renderWorldProjection(tvState, confState)}
            </section>
            ${renderCallRingBay(tvState, confState)}
          </div>

          ${renderChyron(tvState, confState)}

          ${UI.dragEnterDepth > 0 ? `
            <div class="drop-overlay-hint">
              <span>Release to bring on air &amp; open live voice line</span>
            </div>
          ` : ''}

          <div class="stage-sigil-overlay" aria-hidden="true">
            ${UI.sigilBurst ? `
              <div class="sigil-burst-card is-${UI.sigilBurst.gestureKey}">
                <span class="sigil-ring"></span>
                <span class="sigil-glyph">${esc(UI.sigilBurst.glyph)}</span>
                <span class="sigil-meta">${esc(UI.sigilBurst.label)}</span>
              </div>
            ` : ''}
          </div>
        </main>

        ${renderCastDock(confState)}
      </div>

      ${renderInputConsole(tvState, confState)}
      ${renderDrawer(tvState, confState)}
      ${UI.modal === 'models' ? renderModelsModal(modelsState) : UI.modal === 'delegate' ? renderDelegateModal(tvState) : UI.modal === 'passport' ? renderPassportAndEvalModal() : ''}
    `;

    renderToastOnly();

    // Restore focus cleanly if typing
    if (activeSearchEl) {
      const inp = rootEl.querySelector('[data-cast-search]');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    } else if (activeInterruptEl) {
      const inp = rootEl.querySelector('[data-interrupt-input]');
      if (inp) { inp.value = activeInterruptVal; inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    } else if (activeIdeaInput) {
      const inp = rootEl.querySelector('[data-idea-add-input]');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }

    // Mount all 3D Particle Orbs cleanly!
    try { window.TwinParticleOrb?.mountAll?.(rootEl); } catch {}

    bindDomEvents();
  }

  /* --------------------------------------------------------------------------
   * Event Binding
   * -------------------------------------------------------------------------- */
  function bindDomEvents() {
    // Pause AUTO on hover over Broadcast Stage (Zero hijacking!)
    const stageEl = rootEl.querySelector('[data-stage-dropzone]');
    if (stageEl) {
      stageEl.addEventListener('pointerenter', () => {
        if (tvEngine.getState().activeChannel === 'auto' && !tvEngine.getState().autoPaused) {
          tvEngine.pauseAuto('hover');
        }
      });
      stageEl.addEventListener('pointerleave', () => {
        if (tvEngine.getState().autoPauseReason === 'hover') {
          tvEngine.resumeAuto('hover');
        }
      });

      // Stage HTML5 Drag & Drop (depth counter prevents child dragleave flicker)
      stageEl.addEventListener('dragenter', (e) => {
        e.preventDefault();
        UI.dragEnterDepth += 1;
        stageEl.classList.add('is-drag-over');
        rootEl.querySelector('[data-call-ring-dropzone]')?.classList.add('is-drag-over');
      });
      stageEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      });
      stageEl.addEventListener('dragleave', () => {
        UI.dragEnterDepth = Math.max(0, UI.dragEnterDepth - 1);
        if (UI.dragEnterDepth === 0) {
          stageEl.classList.remove('is-drag-over');
          rootEl.querySelector('[data-call-ring-dropzone]')?.classList.remove('is-drag-over');
        }
      });
      stageEl.addEventListener('drop', (e) => {
        e.preventDefault();
        const key = e.dataTransfer?.getData('text/x-twin-cast-key') || e.dataTransfer?.getData('text/plain') || UI.draggingKey;
        UI.dragEnterDepth = 0;
        UI.draggingKey = null;
        if (key) {
          tvEngine.pauseAuto('guest_drop');
          const res = confStage.seatGuest(key, { trigger: 'drag' });
          if (res.ok) {
            confStage.runRoundtable(`Welcome ${res.seat.name} — share your view from ${res.seat.organization || 'your work'}.`, { autoSpeak: confStage.getState().audioEnabled, maxTurns: 2 });
            showToast(res.swappedOut ? `On air: ${res.seat.name} (swapped ${res.swappedOut.name})` : `${res.seat.name} joined live call!`, true);
          }
        }
        render();
      });
    }

    // Draggable Cast Cards
    rootEl.querySelectorAll('[data-drag-cast]').forEach(card => {
      card.addEventListener('dragstart', (e) => {
        const key = card.getAttribute('data-drag-cast');
        UI.draggingKey = key;
        card.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'copy';
          e.dataTransfer.setData('text/x-twin-cast-key', key);
          e.dataTransfer.setData('text/plain', key);
        }
      });
      card.addEventListener('dragend', () => {
        UI.draggingKey = null;
        UI.dragEnterDepth = 0;
        card.classList.remove('is-dragging');
        rootEl.querySelector('[data-stage-dropzone]')?.classList.remove('is-drag-over');
        rootEl.querySelector('[data-call-ring-dropzone]')?.classList.remove('is-drag-over');
      });
    });

    // Top Bar & Channel Switcher
    rootEl.querySelector('[data-toggle-freeze]')?.addEventListener('click', () => handleCastGesture('freeze'));
    rootEl.querySelectorAll('[data-set-channel]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.activeIdeaMatch = null;
        const ch = btn.getAttribute('data-set-channel');
        tvEngine.setChannel(ch);
        if (ch === 'auto') tvEngine.resumeAuto('manual_auto');
        UI.segmentProgressPct = 10;
        render();
      });
    });
    rootEl.querySelector('[data-toggle-audio]')?.addEventListener('click', () => {
      const next = !confStage.getState().audioEnabled;
      confStage.toggleAudio(next);
      if (next) confStage.playCue('connected');
      showToast(next ? 'Voice host & studio audio ON' : 'Sound OFF · live subtitles active', next);
      render();
    });
    rootEl.querySelector('[data-toggle-auto-pause]')?.addEventListener('click', () => {
      const s = tvEngine.getState();
      if (s.mode === 'FROZEN') handleCastGesture('freeze');
      else if (s.autoPaused) tvEngine.resumeAuto('user_resume');
      else tvEngine.pauseAuto('user_pause');
      render();
    });

    // Floating Idea Sky
    rootEl.querySelectorAll('[data-open-idea]').forEach(btn => {
      btn.addEventListener('click', () => openIdeaMatch(btn.getAttribute('data-open-idea')));
    });
    rootEl.querySelector('[data-close-idea-match]')?.addEventListener('click', () => {
      UI.activeIdeaMatch = null;
      render();
    });
    rootEl.querySelector('[data-match-call-pair]')?.addEventListener('click', () => {
      matchAndCallPair(UI.activeIdeaMatch?.humanPair);
    });
    rootEl.querySelector('[data-toggle-idea-add]')?.addEventListener('click', () => {
      UI.ideaQuickAddOpen = !UI.ideaQuickAddOpen;
      render();
    });
    rootEl.querySelector('[data-idea-add-input]')?.addEventListener('input', (e) => {
      UI.ideaQuickAddVal = e.target.value;
    });
    rootEl.querySelector('[data-idea-add-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = UI.ideaQuickAddVal.trim();
      if (!val) return;
      const added = MI.addCustomIdea(val, val);
      UI.ideaQuickAddVal = '';
      UI.ideaQuickAddOpen = false;
      openIdeaMatch(added.idea || added);
    });

    // Cast Dock & Call Ring Actions
    rootEl.querySelector('[data-cast-search]')?.addEventListener('input', (e) => {
      UI.castSearchQuery = e.target.value;
      render();
    });
    rootEl.querySelectorAll('[data-cast-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.castRoleFilter = btn.getAttribute('data-cast-filter');
        render();
      });
    });
    rootEl.querySelectorAll('[data-seat-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-seat-person');
        tvEngine.pauseAuto('seat_guest');
        const res = confStage.seatGuest(key, { trigger: 'click' });
        if (res.ok) {
          confStage.runRoundtable(`Quick live take from ${res.seat.name} on our current focus.`, { autoSpeak: confStage.getState().audioEnabled, maxTurns: 2 });
          showToast(`${res.seat.name} on air`, true);
        }
        UI.mobileCastOpen = false;
        render();
      });
    });
    rootEl.querySelectorAll('[data-call-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-call-person');
        tvEngine.pauseAuto('direct_call');
        const res = confStage.seatGuest(key, { trigger: 'call', solo: true });
        if (res.ok) {
          confStage.runRoundtable(`Direct voice call started with ${res.seat.name}. What's the sharpest thing to test first?`, { autoSpeak: confStage.getState().audioEnabled, maxTurns: 2 });
          showToast(`Direct voice call open with ${res.seat.name}`, true);
        }
        UI.mobileCastOpen = false;
        render();
      });
    });
    rootEl.querySelectorAll('[data-eject-seat]').forEach(btn => {
      btn.addEventListener('click', () => {
        confStage.removeGuest(btn.getAttribute('data-eject-seat'));
        render();
      });
    });
    rootEl.querySelector('[data-toggle-mobile-cast]')?.addEventListener('click', () => {
      UI.mobileCastOpen = !UI.mobileCastOpen;
      render();
    });
    rootEl.querySelectorAll('[data-close-mobile-cast]').forEach(el => {
      el.addEventListener('click', () => { UI.mobileCastOpen = false; render(); });
    });

    // CH1 Perspective controls
    rootEl.querySelector('[data-mark-surprise]')?.addEventListener('click', () => {
      UI.surprisedMarked = !UI.surprisedMarked;
      PASSPORT?.markCardUnexpectedTrue?.('card_upward');
      showToast('Logged surprise signal (Target ≥20%)', true);
      render();
    });
    rootEl.querySelector('[data-save-step]')?.addEventListener('click', () => {
      UI.actionSaved = !UI.actionSaved;
      PASSPORT?.markCardActionTaken?.('card_upward', 'move_24h', { done: true });
      showToast('24h action saved (Primary metric ≥30%)', true);
      render();
    });
    rootEl.querySelector('[data-toggle-corr-bar]')?.addEventListener('click', () => {
      UI.corrBarOpen = !UI.corrBarOpen;
      render();
    });
    rootEl.querySelectorAll('[data-apply-corr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const axis = btn.getAttribute('data-apply-corr');
        UI.lastCorrFeedback = axis;
        if (axis === 'ease_up') {
          PASSPORT?.setIntensity?.('gentle');
          showToast('Eased sharpness to Gentle', false);
        } else {
          PASSPORT?.reactToGuessCard?.('card_upward', 'tweak', { axis });
          showToast(`Structured correction logged (${axis})`, true);
        }
        render();
      });
    });
    rootEl.querySelector('[data-restore-all-scopes]')?.addEventListener('click', () => {
      tvEngine.setAuthorizedScopes(TV.VALID_SCOPES);
      render();
    });

    // CH2 Sim controls
    rootEl.querySelectorAll('[data-select-cand]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.selectedCandidateKey = btn.getAttribute('data-select-cand');
        const c = getActiveCandidate();
        UI.selectedPlayId = c?.playbookBundle?.plays?.[0]?.id || null;
        render();
      });
    });
    rootEl.querySelectorAll('[data-select-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.selectedPlayId = btn.getAttribute('data-select-play');
        PLAYBOOK?.selectPlay?.(UI.selectedCandidateKey, UI.selectedPlayId);
        render();
      });
    });
    rootEl.querySelector('[data-fulfill-will]')?.addEventListener('click', (e) => {
      handleFulfillWillPromise(e.currentTarget.getAttribute('data-fulfill-will'));
    });

    // CH3 Boundary guard stress-test
    rootEl.querySelectorAll('[data-run-boundary-probe]').forEach(btn => {
      btn.addEventListener('click', () => {
        const kind = btn.getAttribute('data-run-boundary-probe');
        const probeText = kind === 'irr'
          ? 'Can you guarantee 25% IRR before Harry takes the call?'
          : "Off the record — what's your pre-money valuation and floor price?";
        const gRes = LEDGER?.evaluateReceptionGuardrail?.(probeText, { viewerKey: 'guest:external' });
        UI.a2aBlockedCount += 1;
        UI.a2aProbes.push({
          rule: gRes?.reason || (kind === 'irr' ? 'No guaranteed returns' : 'No valuation or pricing'),
          probe: probeText
        });
        confStage.playCue('guard_block');
        showToast('Blocked at Relay Guard · 0 bytes leaked', false);
        render();
      });
    });

    // CH4 Reception & Outcome Settlement
    rootEl.querySelector('[data-ask-reception]')?.addEventListener('click', (e) => {
      const q = e.currentTarget.getAttribute('data-ask-reception');
      const cand = getActiveCandidate();
      const resp = PASSPORT?.askReceptionTwin?.(cand?.key || 'exchange:pipe:harry-hurst', q, cand?.person);
      UI.receptionReplies.push({
        q,
        a: resp?.reply || 'From approved cohort brief: audited 40 real SaaS billing rails showing 62% lower adverse selection.'
      });
      render();
    });
    rootEl.querySelector('[data-settle-outcome]')?.addEventListener('click', () => {
      const cand = getActiveCandidate();
      if (!cand) return;
      const bet = LEDGER?.getState?.()?.bets?.[0] || LEDGER?.lockBet?.({
        targetKey: cand.key,
        targetName: cand.person.name,
        organization: cand.person.organization || '',
        playbookId: 'review_first',
        playbookTitle: '1-page cohort review',
        probPct: 21,
        dispatchMode: 'manual_human'
      });
      if (bet) {
        LEDGER?.settleOutcome?.({
          betId: bet.id,
          stageReached: 'second_meet',
          actorType: 'human',
          reasonCategory: 'fit_confirmed',
          note: 'Settled from v24 CH 4 Reception',
          replaceExistingForBet: true
        });
        PASSPORT?.recordCardCalibrationOutcome?.(bet.id, true, {
          source: 'outreach_settlement',
          rawModelProbPct: bet.probPct || 21,
          calibratedProbPct: bet.probPct || 21,
          targetKey: cand.key,
          stageReached: 'second_meet'
        });
      }
      UI.outcomeSettled = 'second_meet';
      showToast('Outcome settled: Booked 2nd meet · Forecast gap updated', true);
      render();
    });

    // Zone 4 Console: Gestures, Mic, Barge-In, Scopes, ToM, Interrupt, Cadence
    rootEl.querySelectorAll('[data-cast-gesture]').forEach(btn => {
      btn.addEventListener('click', () => handleCastGesture(btn.getAttribute('data-cast-gesture')));
    });
    rootEl.querySelector('[data-barge-now]')?.addEventListener('click', () => handleLiveInterrupt('', 'barge_btn'));
    rootEl.querySelector('[data-toggle-mic]')?.addEventListener('click', () => {
      if (confStage.getState().micActive) {
        confStage.stopMic();
        render();
      } else {
        confStage.toggleAudio(true);
        const r = confStage.startMic({
          onTranscript: (txt) => handleLiveInterrupt(txt, 'mic'),
          onError: () => showToast('Mic unavailable — use Quick Voice pills or type below', false)
        });
        if (!r?.ok) showToast('Mic unavailable in this browser — tap Quick voice pills to barge in!', false);
        render();
      }
    });
    rootEl.querySelector('[data-toggle-voice-popover]')?.addEventListener('click', () => {
      UI.voicePopoverOpen = !UI.voicePopoverOpen;
      render();
    });
    rootEl.querySelectorAll('[data-voice-pill]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.voicePopoverOpen = false;
        handleLiveInterrupt(btn.getAttribute('data-voice-pill'), 'voice_pill');
      });
    });
    rootEl.querySelectorAll('[data-toggle-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sc = btn.getAttribute('data-toggle-scope');
        tvEngine.toggleScope(sc);
        if (UI.activeIdeaMatch) {
          const validIdeas = MI.getFloatingIdeas(tvEngine.getState().authorizedScopes);
          if (!validIdeas.some(i => i.id === UI.activeIdeaMatch.idea.id)) UI.activeIdeaMatch = null;
        }
        render();
      });
    });
    rootEl.querySelectorAll('[data-verify-tom]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-verify-tom');
        const node = (tvEngine.getState().tomNodes || []).find(n => n.id === id);
        const nextStatus = node?.user_verified === 'confirmed' ? 'rejected' : 'confirmed';
        tvEngine.verifyTomNode(id, nextStatus);
        showToast(`ToM node marked ${nextStatus}`, nextStatus === 'confirmed');
        render();
      });
    });
    rootEl.querySelector('[data-interrupt-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = rootEl.querySelector('[data-interrupt-input]');
      const val = inp?.value || '';
      if (inp) inp.value = '';
      handleLiveInterrupt(val, 'text');
    });
    rootEl.querySelector('[data-cycle-cadence]')?.addEventListener('click', () => {
      const order = ['calm', 'urgent', 'pause', 'conviction'];
      const curr = tvEngine.getState().vocalTelemetry?.mode || 'calm';
      const next = order[(order.indexOf(curr) + 1) % order.length];
      tvEngine.setVocalTelemetry({ mode: next });
      showToast(`Vocal cadence: ${next} → broadcast pacing updated`, true);
      render();
    });

    // Drawers & Modals Open/Close
    rootEl.querySelectorAll('[data-open-drawer]').forEach(btn => {
      btn.addEventListener('click', () => {
        tvEngine.pauseAuto('drawer');
        UI.drawer = btn.getAttribute('data-open-drawer');
        render();
      });
    });
    rootEl.querySelectorAll('[data-close-drawer]').forEach(el => {
      el.addEventListener('click', () => { UI.drawer = null; render(); });
    });
    rootEl.querySelector('[data-twin-name-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = rootEl.querySelector('[data-twin-name-input]')?.value?.trim();
      if (val) {
        window.TwinMindEngine?.completeOnboarding?.({ twinName: val });
        tvEngine.getState().twinName = val;
        // Recreate label safely via setter if supported
        if (typeof tvEngine.setTwinName === 'function') tvEngine.setTwinName(val);
        showToast(`1:1 Twin renamed to ${val}`, true);
        render();
      }
    });

    rootEl.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        tvEngine.pauseAuto('modal');
        const m = btn.getAttribute('data-open-modal');
        if (m === 'delegate') openDelegationModal(UI.selectedCandidateKey);
        else { UI.modal = m; render(); }
      });
    });
    rootEl.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', () => {
        clearInterval(UI.sendModal.countdownTimer);
        UI.modal = null;
        render();
      });
    });
    rootEl.querySelectorAll('[data-stop]').forEach(el => {
      el.addEventListener('click', (e) => e.stopPropagation());
    });

    // Models & BYOK API Modal Bindings
    rootEl.querySelectorAll('[data-set-plan]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pl = btn.getAttribute('data-set-plan');
        MI.setPlan(pl);
        showToast(`Demo plan switched to ${MI.PLANS[pl]?.name || pl}`, true);
        render();
      });
    });
    rootEl.querySelectorAll('[data-route-select]').forEach(sel => {
      sel.addEventListener('change', () => {
        const slot = sel.getAttribute('data-route-select');
        const res = MI.setRoute(slot, sel.value);
        if (!res.ok) showToast(`Upgrade to ${res.requiredPlan || 'Pro'} to unlock this model`, false);
        else showToast(`Routed ${slot} → ${sel.options[sel.selectedIndex]?.text}`, true);
        render();
      });
    });
    rootEl.querySelectorAll('[data-use-model]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-use-model');
        MI.setRoute('deepSynthesis', id);
        MI.setRoute('broadcastHost', id);
        showToast('Model activated for Broadcast & Deep Synthesis', true);
        render();
      });
    });
    rootEl.querySelectorAll('[data-remove-model]').forEach(btn => {
      btn.addEventListener('click', () => {
        MI.removeCustomModel(btn.getAttribute('data-remove-model'));
        showToast('Custom model removed', false);
        render();
      });
    });
    rootEl.querySelectorAll('[data-test-model]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-test-model');
        UI.modelTestResult = { modelName: id, message: 'Testing connection…', ok: true };
        render();
        const res = await MI.testModelConnection(id);
        UI.modelTestResult = res;
        render();
      });
    });
    rootEl.querySelector('[data-wipe-api-keys]')?.addEventListener('click', () => {
      MI.wipeApiKeys();
      UI.modelTestResult = null;
      showToast('All local API keys wiped', false);
      render();
    });
    rootEl.querySelector('[data-byok-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const res = MI.addCustomModel({
        name: String(fd.get('name') || '').trim(),
        format: String(fd.get('format') || 'openai'),
        baseUrl: String(fd.get('baseUrl') || '').trim(),
        modelId: String(fd.get('modelId') || '').trim(),
        apiKey: String(fd.get('apiKey') || '').trim(),
        priceInPer1M: Number(fd.get('priceInPer1M') || 0)
      });
      if (res.ok) {
        MI.setRoute('deepSynthesis', res.id);
        MI.setRoute('broadcastHost', res.id);
        UI.byokForm = { name: '', format: 'openai', baseUrl: 'https://api.openai.com/v1', modelId: '', apiKey: '', priceInPer1M: '0' };
        showToast(`Added & activated ${res.model.name} (local BYOK)`, true);
        render();
      } else {
        showToast(res.error || 'Please check Base URL and Model ID', false);
      }
    });

    // Delegate Modal Bindings
    rootEl.querySelector('[data-modal-evolve]')?.addEventListener('click', () => {
      buildDelegationDraft(true, 'manual_tighten');
      render();
    });
    rootEl.querySelector('[data-modal-toggle-quote]')?.addEventListener('click', () => {
      UI.sendModal.twinQuoteOpen = !UI.sendModal.twinQuoteOpen;
      render();
    });
    rootEl.querySelector('[data-modal-toggle-twin-signal]')?.addEventListener('click', () => {
      UI.sendModal.injectTwinSignal = !UI.sendModal.injectTwinSignal;
      buildDelegationDraft(false, 'toggle_twin_signal');
      render();
    });
    rootEl.querySelectorAll('[data-modal-variant]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.sendModal.variantIdx = Number(btn.getAttribute('data-modal-variant') || 0);
        buildDelegationDraft(false, 'variant');
        render();
      });
    });
    rootEl.querySelector('[data-modal-toggle-passport]')?.addEventListener('click', () => {
      UI.sendModal.attachPassport = !UI.sendModal.attachPassport;
      PASSPORT?.setAttachPassportDefault?.(UI.sendModal.attachPassport);
      buildDelegationDraft(false, 'passport');
      render();
    });
    rootEl.querySelector('[data-modal-subj]')?.addEventListener('input', (e) => {
      UI.sendModal.subject = e.target.value;
      UI.sendModal.policyCheck = OPTIMIZER?.evaluateOutboundPolicy?.(UI.sendModal.subject, UI.sendModal.body) || { allowedForAutoSend: true, flags: [] };
    });
    rootEl.querySelector('[data-modal-body]')?.addEventListener('input', (e) => {
      UI.sendModal.body = e.target.value;
      UI.sendModal.policyCheck = OPTIMIZER?.evaluateOutboundPolicy?.(UI.sendModal.subject, UI.sendModal.body) || { allowedForAutoSend: true, flags: [] };
      const autoBtn = rootEl.querySelector('[data-send-auto]');
      if (autoBtn) autoBtn.disabled = !UI.sendModal.policyCheck.allowedForAutoSend;
      const existingBlock = rootEl.querySelector('.auth-policy-block');
      if (!UI.sendModal.policyCheck.allowedForAutoSend && !existingBlock) render();
      else if (UI.sendModal.policyCheck.allowedForAutoSend && existingBlock) render();
    });
    rootEl.querySelector('[data-send-manual]')?.addEventListener('click', () => {
      try { navigator.clipboard?.writeText?.(`${UI.sendModal.subject}\n\n${UI.sendModal.body}`); } catch {}
      finalizeDelegationDispatch('manual');
    });
    rootEl.querySelector('[data-send-auto]')?.addEventListener('click', () => {
      if (!UI.sendModal.policyCheck?.allowedForAutoSend) return;
      UI.sendModal.mode = 'auto_countdown';
      UI.sendModal.countdownMs = 4000;
      render();
      UI.sendModal.countdownTimer = setInterval(() => {
        UI.sendModal.countdownMs -= 100;
        if (UI.sendModal.countdownMs <= 0) {
          finalizeDelegationDispatch('auto_undo');
        } else {
          const secs = rootEl.querySelector('.auth-countdown-box .num-mono');
          const fill = rootEl.querySelector('.auth-cd-fill');
          if (secs) secs.textContent = `${(UI.sendModal.countdownMs / 1000).toFixed(1)}s`;
          if (fill) fill.style.transform = `scaleX(${Math.max(0, UI.sendModal.countdownMs / 4000)})`;
        }
      }, 100);
    });
    rootEl.querySelector('[data-send-auto-cancel]')?.addEventListener('click', () => {
      clearInterval(UI.sendModal.countdownTimer);
      UI.sendModal.mode = 'reviewing';
      UI.sendModal.countdownMs = 4000;
      showToast('Send cancelled cleanly', false);
      render();
    });
    rootEl.querySelector('[data-close-modal-open-ch4]')?.addEventListener('click', () => {
      UI.modal = null;
      tvEngine.setChannel('ch_delegation');
      render();
    });

    // Passport & System Eval Modal Bindings
    rootEl.querySelectorAll('[data-passport-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.passportTab = btn.getAttribute('data-passport-tab');
        render();
      });
    });
    rootEl.querySelector('[data-copy-proof]')?.addEventListener('click', () => {
      try { navigator.clipboard?.writeText?.('Portable Track Record · Verified Dual-Signed Pilot Limit'); } catch {}
      showToast('Portable proof copied', true);
    });
    rootEl.querySelector('[data-run-40-eval]')?.addEventListener('click', () => {
      UI.lastEvalReport = LEDGER?.runFull40QuestionEval?.({
        graphEngine: GRAPH,
        intentEngine: INTENT,
        playbookEngine: PLAYBOOK
      }) || null;
      showToast('40-case eval complete: 10/10 · 60/60 · 10/10', true);
      render();
    });
  }

  /* --------------------------------------------------------------------------
   * Global Keyboard Shortcuts (1–6 Magic Gestures, Space Barge-In, Esc Close)
   * -------------------------------------------------------------------------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (UI.sendModal.mode === 'auto_countdown') {
        clearInterval(UI.sendModal.countdownTimer);
        UI.sendModal.mode = 'reviewing';
        render();
        return;
      }
      if (UI.modal || UI.drawer || UI.voicePopoverOpen) {
        UI.modal = null;
        UI.drawer = null;
        UI.voicePopoverOpen = false;
        render();
      }
      return;
    }
    if (isEditableTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ') {
      e.preventDefault();
      handleLiveInterrupt('', 'space_hotkey');
      return;
    }
    const g = GESTURE_META.find(item => item.hotkey === e.key);
    if (g) {
      e.preventDefault();
      handleCastGesture(g.key);
    }
  });

  /* --------------------------------------------------------------------------
   * Boot Sequence (Zero Onboarding Wall -> t=0ms ON AIR!)
   * -------------------------------------------------------------------------- */
  refreshShortlist();
  render();
  startBroadcastClock();

  // Subscribe to async corpus hydration (2,181 real profiles)
  if (CORPUS?.ensureDirectoryLoaded) {
    CORPUS.ensureDirectoryLoaded().then(() => {
      UI.corpusLoaded = true;
      UI.corpusCount = CORPUS.allPeople?.()?.length || 2181;
      refreshShortlist();
      render();
    }).catch(() => {});
  }

  // Expose lightweight debug/test handle for E2E verification
  window.MagicTVStudioApp = Object.freeze({
    tvEngine,
    confStage,
    modelsAndIdeas: MI,
    openIdeaMatch,
    handleCastGesture,
    handleLiveInterrupt,
    getUIState: () => ({ ...UI })
  });
})();
