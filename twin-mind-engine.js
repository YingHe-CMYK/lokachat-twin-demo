/* 1:1 Twin Mind & Similarity Engine: Persistent Attention + Theory of Mind + Data Collection & Training Similarity Growth. */
(() => {
  const STORAGE_KEY = 'loka-twin-mind-v6';
  const DEFAULT_NAME = 'Nora';
  const DEFAULT_GOAL = 'Building a recurring-revenue exchange and verifying how institutional buyers underwrite bids';

  const SOURCE_CATALOG = [
    {
      id: 'linkedin',
      title: 'LinkedIn / Public Bio',
      desc: 'Collect work history, operating roles, and verified track record.',
      placeholder: 'https://linkedin.com/in/your-profile',
      boost: 8
    },
    {
      id: 'x',
      title: 'X / Public Writing',
      desc: 'Learn your voice, thesis patterns, and people you follow closely.',
      placeholder: 'https://x.com/yourhandle',
      boost: 7
    },
    {
      id: 'github',
      title: 'GitHub / Shipped Work',
      desc: 'Index repositories, technical depth, and firsthand projects.',
      placeholder: 'https://github.com/yourhandle',
      boost: 6
    },
    {
      id: 'notes',
      title: 'Personal Notes & Thesis',
      desc: 'Import working hypotheses, deal criteria, and judgment guardrails.',
      placeholder: 'e.g. Institutional buyers only bid once billing data removes adverse selection',
      boost: 6
    }
  ];

  const TRAINING_CATALOG = [
    { id: 't_onboard', title: 'Name & initialize your 1:1 Twin', desc: 'Complete the 3-step personal setup.', boost: 10 },
    { id: 't_tom', title: 'Calibrate Theory of Mind read', desc: 'Confirm or correct how your Twin reads your current focus.', boost: 4 },
    { id: 't_search', title: 'Run a 10-question Find people search', desc: 'Let your Twin score and verify real candidates.', boost: 4 },
    { id: 't_iterate', title: 'Auto-iterate a low-match group', desc: 'Raise a ~50% batch across 3 rounds of cross-checks.', boost: 4 },
    { id: 't_feedback', title: 'Rate a candidate match (Yes / No)', desc: 'Teach your Twin which operating profiles fit you best.', boost: 3 }
  ];

  function clipWords(text, max = 96) {
    const s = String(text || '').trim().replace(/\s+/g, ' ');
    if (s.length <= max) return s;
    const cut = s.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > max * 0.55 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, '') + '…';
  }

  function biasLabelOf(bias) {
    return { evidence: 'Proof first', demand: 'Fast signal', owner: 'Direct owners' }[bias] || 'Proof first';
  }

  function computeSimilarity(state) {
    let score = 54;
    for (const src of SOURCE_CATALOG) {
      if (state.connectedSources?.[src.id]?.connected) score += src.boost;
    }
    for (const t of TRAINING_CATALOG) {
      if (state.completedTasks?.[t.id]) score += t.boost;
    }
    return Math.min(99, score);
  }

  function buildCognitivePair({ twinName, role, currentGoal, bias, tone }) {
    const name = String(twinName || DEFAULT_NAME).trim() || DEFAULT_NAME;
    const goal = String(currentGoal || DEFAULT_GOAL).trim();
    const isCashflow = /recurring|exchange|underwrit|cash[- ]?flow|receivable|pipe|bid|交易所|现金流/i.test(goal);

    if (isCashflow) {
      return {
        id: 'pair_primary',
        observedLabel: 'Persistent attention · 6w · 14 traces · 1 silence',
        observed: 'Over 6 weeks you kept returning to recurring-revenue underwriting notes, opened 2 acquisition-financing profiles twice, and sent 0 messages.',
        inferredLabel: `Theory of Mind · ${name}’s read`,
        inferred: 'You doubt growth pitches—what’s still unproven is why institutional buyers bid on day one, and opaque cohort terms made you pause.',
        actionLabel: 'Deploy Find people →',
        actionQuery: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.',
        offOptions: [
          { label: 'Focus on faster direct reach', bias: 'demand', note: 'Shifted to direct-reach operators first.' },
          { label: 'Hands-on founders only', bias: 'owner', note: 'Shifted to hands-on founders only.' }
        ],
        status: 'active',
        feedbackNote: ''
      };
    }

    const biasPhrase = bias === 'demand'
      ? 'fast, reachable decision-makers'
      : bias === 'owner'
        ? 'hands-on builders who shipped it themselves'
        : 'firsthand operating proof over surface credentials';

    return {
      id: 'pair_primary',
      observedLabel: 'Persistent attention · live profile signals',
      observed: `Tracked your ${String(role || 'Founder').toLowerCase()} goal (“${clipWords(goal, 74)}”) calibrated for ${biasLabelOf(bias).toLowerCase()}.`,
      inferredLabel: `Theory of Mind · ${name}’s read`,
      inferred: `You don’t want generic advice—you want ${biasPhrase} who crossed this exact bottleneck, written to in a ${String(tone || 'Brief').toLowerCase()} voice.`,
      actionLabel: 'Deploy Find people →',
      actionQuery: goal,
      offOptions: [
        { label: 'Focus on faster direct reach', bias: 'demand', note: 'Shifted to direct-reach operators first.' },
        { label: 'Prioritize proof & cross-checks', bias: 'evidence', note: 'Shifted to proof-first cross-verification.' }
      ],
      status: 'active',
      feedbackNote: ''
    };
  }

  function createSeedState() {
    const now = Date.now();
    const twinName = DEFAULT_NAME;
    const role = 'Founder';
    const bias = 'evidence';
    const tone = 'Brief';
    const base = {
      version: 6,
      onboarded: false,
      twinName,
      updatedAt: now,
      role,
      currentGoal: DEFAULT_GOAL,
      bias,
      tone,
      focusDimension: '',
      attention: { weeks: 6, traces: 14, silences: 1, lastFlash: '' },
      hesitationInspections: [],
      liveNudge: null,
      connectedSources: {},   // { [id]: { connected: true, value: string, connectedAt: number } }
      completedTasks: {},     // { [id]: true }
      lastSimilarityGain: '',
      conceptBoosts: { exchange: 0.5, buyer: 0.4, underwriting: 0.4 },
      avoidSignals: [],
      hypothesis: {
        statement: 'Institutional buyers only bid on recurring revenue once raw billing data removes adverse selection.',
        confidence: 0.68,
        updatedAt: now
      },
      cognitivePair: buildCognitivePair({ twinName, role, currentGoal: DEFAULT_GOAL, bias, tone }),
      waitingOn: [],
      remembered: [
        'Weighs firsthand operating proof over job titles',
        'Checks both sides of a transaction before committing'
      ],
      revision: 1
    };
    base.similarityPct = computeSimilarity(base);
    return base;
  }

  function readState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (parsed && typeof parsed === 'object' && parsed.version === 6) {
        parsed.similarityPct = computeSimilarity(parsed);
        return parsed;
      }
    } catch {}
    return createSeedState();
  }

  function saveState(state) {
    state.similarityPct = computeSimilarity(state);
    state.updatedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    window.dispatchEvent(new CustomEvent('twin:mind-updated', { detail: state }));
    return state;
  }

  function getState() { return readState(); }
  function getTwinName() { return readState().twinName || DEFAULT_NAME; }

  function addMemory(state, line) {
    if (!line) return;
    state.remembered = [line, ...(state.remembered || []).filter(l => l !== line)].slice(0, 6);
  }

  function markTaskDone(state, taskId) {
    if (state.completedTasks?.[taskId]) return 0;
    const meta = TRAINING_CATALOG.find(t => t.id === taskId);
    if (!meta) return 0;
    state.completedTasks = { ...(state.completedTasks || {}), [taskId]: true };
    const nextSim = computeSimilarity(state);
    state.lastSimilarityGain = `+${meta.boost}% similarity · now ${nextSim}%`;
    return meta.boost;
  }

  function syncLegacyStore(state) {
    if (!window.TwinIterationStore) return;
    const styleMap = { Brief: 'Concise', Warm: 'Warm', Direct: 'Direct' };
    window.TwinIterationStore.updateProfile({
      identity: state.role,
      judgment: state.bias,
      style: styleMap[state.tone] || 'Concise',
      focusDimension: state.focusDimension || ''
    });
  }

  function completeOnboarding({ twinName, role, currentGoal, bias, tone, skipped = false } = {}) {
    const s = readState();
    if (!skipped) {
      if (twinName && String(twinName).trim()) s.twinName = String(twinName).trim().slice(0, 24);
      if (role) s.role = role;
      if (currentGoal && String(currentGoal).trim()) s.currentGoal = String(currentGoal).trim();
      if (bias) s.bias = bias;
      if (tone) s.tone = tone;
    }
    s.onboarded = true;
    s.focusDimension = '';
    s.hypothesis = { statement: clipWords(s.currentGoal, 108), confidence: 0.74, updatedAt: Date.now() };
    s.cognitivePair = buildCognitivePair(s);
    markTaskDone(s, 't_onboard');
    addMemory(s, `${s.twinName} initialized: ${s.role} · ${biasLabelOf(s.bias)} · ${s.tone}`);
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function connectSource(sourceId, rawValue = '') {
    const meta = SOURCE_CATALOG.find(item => item.id === sourceId);
    if (!meta) return readState();
    const s = readState();
    const wasConnected = Boolean(s.connectedSources?.[sourceId]?.connected);
    const val = String(rawValue || '').trim() || meta.placeholder;
    s.connectedSources = {
      ...(s.connectedSources || {}),
      [sourceId]: { connected: true, value: val, connectedAt: Date.now() }
    };
    s.attention.traces = (s.attention.traces || 14) + 3;
    const nextSim = computeSimilarity(s);
    if (!wasConnected) {
      s.lastSimilarityGain = `+${meta.boost}% from ${meta.title} · now ${nextSim}%`;
      s.attention.lastFlash = `Collected ${meta.title} → 1:1 similarity rose to ${nextSim}%.`;
      addMemory(s, `Connected ${meta.title} (+${meta.boost}% similarity)`);
    } else {
      s.lastSimilarityGain = `Updated ${meta.title} link · ${nextSim}% similarity`;
    }
    s.revision++;
    saveState(s);
    return s;
  }

  function disconnectSource(sourceId) {
    const s = readState();
    if (s.connectedSources?.[sourceId]) {
      delete s.connectedSources[sourceId];
      s.lastSimilarityGain = `Disconnected source · now ${computeSimilarity(s)}%`;
      s.revision++;
      saveState(s);
    }
    return s;
  }

  function completeTrainingTask(taskId) {
    const s = readState();
    const boost = markTaskDone(s, taskId);
    if (boost > 0) {
      s.attention.traces = (s.attention.traces || 14) + 1;
      const meta = TRAINING_CATALOG.find(t => t.id === taskId);
      addMemory(s, `Training completed: ${meta?.title || taskId} (+${boost}% similarity)`);
      s.revision++;
      saveState(s);
    }
    return s;
  }

  function updateProfilePulse({ twinName, role, currentGoal, bias, tone } = {}) {
    const s = readState();
    if (twinName && String(twinName).trim()) s.twinName = String(twinName).trim().slice(0, 24);
    if (role) s.role = role;
    if (bias) { s.bias = bias; s.focusDimension = ''; }
    if (tone) s.tone = tone;
    if (currentGoal && String(currentGoal).trim()) {
      s.currentGoal = String(currentGoal).trim();
      s.hypothesis = { statement: clipWords(s.currentGoal, 108), confidence: 0.78, updatedAt: Date.now() };
    }
    s.onboarded = true;
    s.attention.traces = (s.attention.traces || 14) + 1;
    s.attention.lastFlash = `Model updated → ${biasLabelOf(s.bias).toLowerCase()}, ${s.tone.toLowerCase()} voice.`;
    s.cognitivePair = buildCognitivePair(s);
    addMemory(s, `Tuned ${s.twinName}: ${s.role} · ${biasLabelOf(s.bias)} · ${s.tone}`);
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function confirmCognitivePair() {
    const s = readState();
    s.cognitivePair.status = 'confirmed';
    s.cognitivePair.feedbackNote = 'Locked as active Super Input';
    s.attention.traces = (s.attention.traces || 14) + 1;
    markTaskDone(s, 't_tom');
    s.attention.lastFlash = `Theory of Mind confirmed · ${computeSimilarity(s)}% similar to you.`;
    s.conceptBoosts.buyer = (s.conceptBoosts.buyer || 0) + 0.4;
    addMemory(s, 'Confirmed Theory of Mind read: buyer underwriting proof is core gap');
    s.revision++;
    saveState(s);
    return s;
  }

  function refineCognitivePair({ bias, customText, note } = {}) {
    const s = readState();
    if (bias) {
      s.bias = bias;
      s.focusDimension = bias === 'demand' ? 'contactability' : bias === 'owner' ? 'contribution' : 'crossVerify';
    }
    if (customText && String(customText).trim()) {
      const cleaned = String(customText).trim();
      s.currentGoal = cleaned;
      s.hypothesis.statement = clipWords(cleaned, 108);
      s.cognitivePair = buildCognitivePair(s);
      s.cognitivePair.inferred = `Adjusted from you — focusing on “${cleaned}” and filtering surface-level profiles.`;
      s.cognitivePair.actionQuery = cleaned;
      s.cognitivePair.feedbackNote = 'Updated from your correction';
    } else {
      s.cognitivePair.feedbackNote = note || `Updated → ${biasLabelOf(s.bias)}`;
    }
    s.cognitivePair.status = 'revised';
    markTaskDone(s, 't_tom');
    s.attention.traces = (s.attention.traces || 14) + 1;
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function recordInspectWithoutMessage(person) {
    if (!person?.key) return readState();
    const s = readState();
    const list = s.hesitationInspections || [];
    if (!list.includes(person.key)) list.push(person.key);
    s.hesitationInspections = list.slice(-5);
    s.attention.traces = (s.attention.traces || 14) + 1;
    if (s.hesitationInspections.length >= 2 && !s.liveNudge) {
      s.attention.silences = (s.attention.silences || 1) + 1;
      s.liveNudge = {
        id: 'nudge_' + Date.now(),
        text: `Noticed you checked ${s.hesitationInspections.length} profiles without writing — prioritize firsthand verified proof?`,
        actionLabel: 'Yes, tighten',
        dimKey: 'crossVerify'
      };
    }
    s.revision++;
    saveState(s);
    return s;
  }

  function resolveLiveNudge(accepted = false) {
    const s = readState();
    const nudge = s.liveNudge;
    s.liveNudge = null;
    if (accepted && nudge?.dimKey) {
      s.focusDimension = nudge.dimKey;
      s.attention.lastFlash = 'Model updated → tightened for verified proof.';
      addMemory(s, 'Inferred hesitation: tightened ranking toward multi-source proof');
    }
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function resetOnboarding() {
    const s = readState();
    s.onboarded = false;
    s.revision++;
    saveState(s);
    return s;
  }

  function updatePreferences(patch) {
    const s = readState();
    if (patch.twinName && String(patch.twinName).trim()) s.twinName = String(patch.twinName).trim().slice(0, 24);
    if (patch.role) s.role = patch.role;
    if (patch.bias) { s.bias = patch.bias; s.focusDimension = ''; }
    if (patch.tone) s.tone = patch.tone;
    if (patch.currentGoal && String(patch.currentGoal).trim()) {
      s.currentGoal = String(patch.currentGoal).trim();
      s.hypothesis.statement = clipWords(s.currentGoal, 108);
    }
    if ('focusDimension' in patch) s.focusDimension = patch.focusDimension || '';
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function ingestEvent(event = {}) {
    const s = readState();
    const now = Date.now();
    s.attention.traces = (s.attention.traces || 14) + 1;

    if (event.type === 'search_executed' && event.query) {
      const q = String(event.query).trim();
      if (q.length >= 12) {
        s.hypothesis.statement = `Exploring: ${clipWords(q, 94)}`;
        s.hypothesis.updatedAt = now;
      }
      s.hesitationInspections = [];
      s.liveNudge = null;
      markTaskDone(s, 't_search');
    }

    if (event.type === 'intent_intervention_accepted' && event.label) {
      markTaskDone(s, 't_tom');
      s.attention.lastFlash = `Added move to Intent Card: ${clipWords(event.label, 54)}`;
      addMemory(s, `Accepted intervention move: ${clipWords(event.label, 68)}`);
    }

    if (event.type === 'batch_iterated' && event.round) {
      markTaskDone(s, 't_iterate');
      s.attention.lastFlash = `Auto-iterated low-match batch → ${event.avgMatch}% avg match.`;
      addMemory(s, `Auto-iterated low-match batch to ${event.avgMatch}% avg match`);
    }

    if (event.type === 'candidate_feedback' && event.person) {
      markTaskDone(s, 't_feedback');
      if (event.verdict === 'good') {
        s.attention.lastFlash = `Model updated → favoring profiles like ${event.person.name}.`;
        addMemory(s, `Useful match: ${event.person.name} (${event.person.organization || 'public record'})`);
        for (const tag of (event.person.tags || []).slice(0, 2)) {
          s.conceptBoosts[tag.toLowerCase()] = (s.conceptBoosts[tag.toLowerCase()] || 0) + 0.35;
        }
      } else {
        s.attention.lastFlash = `Model updated → deprioritized similar to ${event.person.name}.`;
        addMemory(s, `Marked off-target: ${event.person.name}`);
      }
    }

    if (event.type === 'message_sent' && event.person) {
      s.hesitationInspections = [];
      s.liveNudge = null;
      const idx = (s.waitingOn || []).findIndex(w => w.candidateKey === event.person.key);
      const item = {
        candidateKey: event.person.key,
        name: event.person.name,
        organization: event.person.organization || '',
        channel: event.channel || 'LokaChat',
        sentAt: now,
        status: 'waiting'
      };
      if (idx >= 0) s.waitingOn[idx] = item;
      else s.waitingOn.unshift(item);
      s.waitingOn = s.waitingOn.slice(0, 8);
      s.attention.lastFlash = `Sent to ${event.person.name} · watching for reply.`;
    }

    if (event.type === 'message_replied' && event.person) {
      const target = (s.waitingOn || []).find(w => w.candidateKey === event.person.key);
      if (target) target.status = 'replied';
      addMemory(s, `${event.person.name} replied — silently refined outreach strategy`);
    }

    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function getScoringDirectives() {
    const s = readState();
    const base = window.TwinScoringEngine?.LENS_WEIGHTS?.[s.bias] || window.TwinScoringEngine?.LENS_WEIGHTS?.evidence;
    return {
      weights: base,
      focusDimension: s.focusDimension || '',
      conceptBoosts: s.conceptBoosts || {},
      avoidSignals: s.avoidSignals || []
    };
  }

  function getOutreachDirectives() {
    const s = readState();
    const styleMap = { Brief: 'Concise', Warm: 'Warm', Direct: 'Direct' };
    return {
      twinName: s.twinName || DEFAULT_NAME,
      style: styleMap[s.tone] || 'Concise',
      toneLabel: s.tone || 'Brief',
      judgment: s.bias || 'evidence',
      hypothesis: s.hypothesis?.statement || s.currentGoal || ''
    };
  }

  window.TwinMindEngine = Object.freeze({
    DEFAULT_NAME,
    DEFAULT_GOAL,
    SOURCE_CATALOG,
    TRAINING_CATALOG,
    biasLabelOf,
    getState,
    getTwinName,
    completeOnboarding,
    connectSource,
    disconnectSource,
    completeTrainingTask,
    updateProfilePulse,
    confirmCognitivePair,
    refineCognitivePair,
    recordInspectWithoutMessage,
    resolveLiveNudge,
    resetOnboarding,
    updatePreferences,
    ingestEvent,
    getScoringDirectives,
    getOutreachDirectives
  });
})();
