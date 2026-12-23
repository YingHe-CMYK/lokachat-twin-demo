/* 1:1 Twin Mind Engine: Persistent Real-Time Intelligent Attention + Theory of Mind (Super Input Brain). */
(() => {
  const STORAGE_KEY = 'loka-twin-mind-v5';
  const DEFAULT_NAME = 'Nora';
  const DEFAULT_GOAL = 'Building a recurring-revenue exchange and verifying how institutional buyers underwrite bids';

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

  /* Build the signature Super Input Dual-Layer Card:
     1) Observed (3rd-person Persistent Real-Time Intelligent Attention: multi-factor + silence)
     2) Inferred (1st-person Theory of Mind: beliefs, doubts, hesitations) */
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
          { label: 'Prioritize hands-on founders only', bias: 'owner', note: 'Shifted to hands-on founders only.' }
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
      observed: `Tracked your ${String(role || 'Founder').toLowerCase()} goal (“${clipWords(goal, 74)}”) and calibrated against ${biasLabelOf(bias).toLowerCase()} standards.`,
      inferredLabel: `Theory of Mind · ${name}’s read`,
      inferred: `You don’t want generic advisors—you want ${biasPhrase} who have actually crossed the exact bottleneck you’re facing, written to in a ${String(tone || 'Brief').toLowerCase()} voice.`,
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
    return {
      version: 5,
      onboarded: false,
      twinName,
      updatedAt: now,
      role,
      currentGoal: DEFAULT_GOAL,
      bias,
      tone,
      focusDimension: '',
      attention: {
        weeks: 6,
        traces: 14,
        silences: 1,
        lastFlash: ''
      },
      hesitationInspections: [],  // candidate keys inspected without messaging (triggers live silent-trigger nudge!)
      liveNudge: null,            // { id, text, actionLabel, dimKey }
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
  }

  function readState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (parsed && typeof parsed === 'object' && parsed.version === 5) return parsed;
    } catch {}
    return createSeedState();
  }

  function saveState(state) {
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
    s.hypothesis = {
      statement: clipWords(s.currentGoal, 108),
      confidence: 0.74,
      updatedAt: Date.now()
    };
    s.cognitivePair = buildCognitivePair(s);
    addMemory(s, `${s.twinName} initialized: ${s.role} · ${biasLabelOf(s.bias)} · ${s.tone}`);
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function updateProfilePulse({ twinName, role, currentGoal, bias, tone } = {}) {
    const s = readState();
    if (twinName && String(twinName).trim()) s.twinName = String(twinName).trim().slice(0, 24);
    if (role) s.role = role;
    if (bias) {
      s.bias = bias;
      s.focusDimension = '';
    }
    if (tone) s.tone = tone;
    if (currentGoal && String(currentGoal).trim()) {
      s.currentGoal = String(currentGoal).trim();
      s.hypothesis = {
        statement: clipWords(s.currentGoal, 108),
        confidence: 0.78,
        updatedAt: Date.now()
      };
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
    s.cognitivePair.feedbackNote = 'Model updated → locked as active Super Input.';
    s.attention.traces = (s.attention.traces || 14) + 1;
    s.attention.lastFlash = 'Model updated → prioritizing firsthand underwriting proof.';
    s.hypothesis.confidence = Math.min(0.96, Number(((s.hypothesis.confidence || 0.7) + 0.1).toFixed(2)));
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
      s.cognitivePair.inferred = `Adjusted from you — focusing on “${cleaned}” and filtering out surface-level profiles.`;
      s.cognitivePair.actionQuery = cleaned;
      s.cognitivePair.feedbackNote = 'Updated from your correction.';
      s.attention.lastFlash = `Model updated → shifted toward “${clipWords(cleaned, 46)}”.`;
      addMemory(s, `Corrected read: ${clipWords(cleaned, 70)}`);
    } else {
      s.cognitivePair.feedbackNote = note || `Updated → ${biasLabelOf(s.bias)}.`;
      s.attention.lastFlash = `Model updated → ${note || biasLabelOf(s.bias)}.`;
      addMemory(s, `Adjusted lens: ${biasLabelOf(s.bias)}`);
    }
    s.cognitivePair.status = 'revised';
    s.attention.traces = (s.attention.traces || 14) + 1;
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  /* Silent negative trigger in real time: inspecting 2+ profiles without messaging triggers a live Theory-of-Mind nudge */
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
        id: 'nudge_hesitation_' + Date.now(),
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
    if (patch.role) {
      s.role = patch.role;
      addMemory(s, `Working perspective: ${patch.role}`);
    }
    if (patch.bias) {
      s.bias = patch.bias;
      s.focusDimension = '';
      addMemory(s, `Default ranking bias: ${biasLabelOf(patch.bias)}`);
    }
    if (patch.tone) {
      s.tone = patch.tone;
      addMemory(s, `Message voice: ${patch.tone}`);
    }
    if (patch.currentGoal && String(patch.currentGoal).trim()) {
      s.currentGoal = String(patch.currentGoal).trim();
      s.hypothesis.statement = clipWords(s.currentGoal, 108);
    }
    if ('focusDimension' in patch) {
      s.focusDimension = patch.focusDimension || '';
    }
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
    }

    if (event.type === 'batch_iterated' && event.round) {
      s.attention.lastFlash = `Find people iterated → Round ${event.round} (${event.avgMatch}% avg match).`;
      addMemory(s, `Auto-iterated low-match batch to ${event.avgMatch}% avg match`);
    }

    if (event.type === 'candidate_feedback' && event.person) {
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
    biasLabelOf,
    getState,
    getTwinName,
    completeOnboarding,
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
