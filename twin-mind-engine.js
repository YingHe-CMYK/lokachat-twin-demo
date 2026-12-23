/* 1:1 Twin Mind Engine: Custom Twin Name + Personal Profile Pulse + Theory of Mind. */
(() => {
  const STORAGE_KEY = 'loka-twin-mind-v4';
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

  function buildPersonalizedWhispers({ twinName, role, currentGoal, bias, tone }) {
    const name = String(twinName || DEFAULT_NAME).trim() || DEFAULT_NAME;
    const goal = String(currentGoal || DEFAULT_GOAL).trim();
    const isCashflow = /recurring|exchange|underwrit|cash[- ]?flow|receivable|pipe|bid|交易所|现金流/i.test(goal);

    if (isCashflow) {
      return [
        {
          id: 'w_multifactor',
          kind: 'multi_factor',
          kicker: 'From your current focus',
          text: 'You keep weighing real underwriting proof over polished growth pitches. For your exchange thesis, the real gap isn’t supply—it’s why institutional buyers trusted day-one bids.',
          actionLabel: 'Find & score matches →',
          actionQuery: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.',
          status: 'active',
          note: ''
        },
        {
          id: 'w_silence',
          kind: 'silent_trigger',
          kicker: 'Quiet pause',
          text: 'You inspected two acquisition-financing operators twice and stopped before writing. Based on how you judge deals, opaque cohort terms—not pricing—is usually what holds you back.',
          actionLabel: 'Find operators with clear terms →',
          actionQuery: 'Find investors who fund customer acquisition with repayment tied to subscription revenue.',
          status: 'active',
          note: ''
        }
      ];
    }

    const biasPhrase = bias === 'demand'
      ? 'fast, direct-reach operators'
      : bias === 'owner'
        ? 'firsthand decision-makers who built it themselves'
        : 'verified operating proof over polished pitches';

    return [
      {
        id: 'w_multifactor',
        kind: 'multi_factor',
        kicker: 'From your current focus',
        text: `As a ${String(role || 'Founder').toLowerCase()} working on “${clipWords(goal, 82)}”, ${name} will run 10 cross-verification checks weighting ${biasPhrase} and write in your ${String(tone || 'Brief').toLowerCase()} voice.`,
        actionLabel: 'Find & score matches →',
        actionQuery: goal,
        status: 'active',
        note: ''
      },
      {
        id: 'w_silence',
        kind: 'silent_trigger',
        kicker: 'Blind spot check',
        text: 'Most searches stop at founders pitching the upside. Checking one buyer or operator from the other side of the table usually surfaces the real bottleneck twice as fast.',
        actionLabel: 'Check both sides →',
        actionQuery: `${goal} with verified firsthand operating proof`,
        status: 'active',
        note: ''
      }
    ];
  }

  function createSeedState() {
    const now = Date.now();
    const twinName = DEFAULT_NAME;
    const role = 'Founder';
    const bias = 'evidence';
    const tone = 'Brief';
    return {
      version: 4,
      onboarded: false,
      twinName,
      updatedAt: now,
      role,
      currentGoal: DEFAULT_GOAL,
      bias,                // 'evidence' | 'demand' | 'owner'
      tone,                // 'Brief' | 'Warm' | 'Direct'
      focusDimension: '',
      conceptBoosts: { exchange: 0.5, buyer: 0.4, underwriting: 0.4 },
      avoidSignals: [],
      hypothesis: {
        statement: 'Institutional buyers only bid on recurring revenue once raw billing data removes adverse selection.',
        confidence: 0.64,
        updatedAt: now
      },
      whispers: buildPersonalizedWhispers({ twinName, role, currentGoal: DEFAULT_GOAL, bias, tone }),
      waitingOn: [],       // { candidateKey, name, organization, channel, sentAt, status: 'waiting'|'replied' }
      remembered: [
        'Weighs firsthand operating proof over job titles',
        'Prefers checking both sides of a transaction before committing'
      ],
      revision: 1
    };
  }

  function readState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (parsed && typeof parsed === 'object' && parsed.version === 4) return parsed;
    } catch {}
    return createSeedState();
  }

  function saveState(state) {
    state.updatedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    window.dispatchEvent(new CustomEvent('twin:mind-updated', { detail: state }));
    return state;
  }

  function getState() {
    return readState();
  }

  function getTwinName() {
    return readState().twinName || DEFAULT_NAME;
  }

  function getActiveWhispers() {
    const s = readState();
    return (s.whispers || []).slice(0, 2);
  }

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
      confidence: 0.72,
      updatedAt: Date.now()
    };
    s.whispers = buildPersonalizedWhispers(s);
    addMemory(s, `${s.twinName} profile: ${s.role} · ${biasLabelOf(s.bias)} · ${s.tone}`);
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
        confidence: 0.76,
        updatedAt: Date.now()
      };
    }
    s.onboarded = true;
    s.whispers = buildPersonalizedWhispers(s);
    addMemory(s, `Tuned ${s.twinName}: ${s.role} · ${biasLabelOf(s.bias)} · ${s.tone}`);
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
    if (patch.twinName && String(patch.twinName).trim()) {
      s.twinName = String(patch.twinName).trim().slice(0, 24);
    }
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

  function confirmWhisper(id) {
    const s = readState();
    const w = (s.whispers || []).find(item => item.id === id);
    if (!w) return s;
    w.status = 'confirmed';
    w.note = 'Noted.';
    s.hypothesis.confidence = Math.min(0.95, Number(((s.hypothesis.confidence || 0.6) + 0.12).toFixed(2)));
    if (w.kind === 'multi_factor') {
      s.conceptBoosts.buyer = (s.conceptBoosts.buyer || 0) + 0.4;
      s.conceptBoosts.exchange = (s.conceptBoosts.exchange || 0) + 0.3;
      addMemory(s, 'Confirmed: institutional buyer underwriting is the core open question');
    } else {
      s.conceptBoosts.financing = (s.conceptBoosts.financing || 0) + 0.4;
      addMemory(s, 'Confirmed: cohort repayment terms matter before reaching out');
    }
    s.revision++;
    saveState(s);
    return s;
  }

  function reviseWhisper(id, correctionText) {
    const cleaned = String(correctionText || '').trim();
    if (!cleaned) return readState();
    const s = readState();
    const w = (s.whispers || []).find(item => item.id === id);
    const lower = cleaned.toLowerCase();

    if (/\b(?:fast|quick|speed|direct email|reach|demand)\b|快|直邮|需求/.test(lower)) {
      s.bias = 'demand';
      s.focusDimension = 'contactability';
    } else if (/\b(?:founder|owner|gp|decision|hands[- ]on)\b|创始人|亲自|一号位/.test(lower)) {
      s.bias = 'owner';
      s.focusDimension = 'contribution';
    } else if (/\b(?:proof|verify|evidence|buyer|counterparty)\b|证据|核实|买方/.test(lower)) {
      s.bias = 'evidence';
      s.focusDimension = 'crossVerify';
    }
    if (/\b(?:warm|friendly)\b|温和/.test(lower)) s.tone = 'Warm';
    if (/\b(?:short|brief|concise)\b|简短/.test(lower)) s.tone = 'Brief';

    s.currentGoal = cleaned;
    s.hypothesis = {
      statement: clipWords(cleaned, 108),
      confidence: 0.78,
      updatedAt: Date.now()
    };

    if (w) {
      w.status = 'revised';
      w.kicker = 'Adjusted from you';
      w.text = `Got it — shifting focus toward “${cleaned}”. I’ll filter out distractions and run 10 cross-verification checks for direct proof here.`;
      w.actionLabel = 'Find & score matches →';
      w.actionQuery = cleaned;
      w.note = 'Updated.';
    }

    addMemory(s, `Corrected focus: ${clipWords(cleaned, 72)}`);
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function ingestEvent(event = {}) {
    const s = readState();
    const now = Date.now();

    if (event.type === 'search_executed' && event.query) {
      const q = String(event.query).trim();
      if (q.length >= 12) {
        s.hypothesis.statement = `Exploring: ${clipWords(q, 94)}`;
        s.hypothesis.updatedAt = now;
      }
    }

    if (event.type === 'batch_iterated' && event.round) {
      addMemory(s, `Iterated low-match batch to Round ${event.round} (${event.avgMatch}% avg match)`);
    }

    if (event.type === 'candidate_feedback' && event.person) {
      if (event.verdict === 'good') {
        addMemory(s, `Strong match reference: ${event.person.name} (${event.person.organization || 'public record'})`);
        for (const tag of (event.person.tags || []).slice(0, 2)) {
          s.conceptBoosts[tag.toLowerCase()] = (s.conceptBoosts[tag.toLowerCase()] || 0) + 0.35;
        }
      } else if (event.reason) {
        if (event.reason === 'Too high-level') {
          s.focusDimension = 'contribution';
          addMemory(s, 'Prefers hands-on builders over high-level titles');
        } else if (event.reason === 'Thin proof') {
          s.focusDimension = 'crossVerify';
          s.avoidSignals = [...new Set([...(s.avoidSignals || []), 'single-source'])];
          addMemory(s, 'Requires multi-source verified proof');
        } else if (event.reason === 'Hard to reach') {
          s.focusDimension = 'contactability';
          addMemory(s, 'Prioritizes direct reachable routes');
        }
      }
    }

    if (event.type === 'message_sent' && event.person) {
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
      if (s.whispers?.[1]) {
        s.whispers[1] = {
          id: 'w_waiting_' + event.person.key,
          kind: 'silent_trigger',
          kicker: 'Waiting quietly',
          text: `Your note to ${event.person.name} (${event.person.organization || 'direct'}) is out. If they stay quiet, ${s.twinName} can refine the angle automatically.`,
          actionLabel: `Open thread with ${event.person.name.split(' ')[0]} →`,
          actionType: 'open_thread',
          actionPersonKey: event.person.key,
          status: 'active',
          note: ''
        };
      }
    }

    if (event.type === 'message_replied' && event.person) {
      const target = (s.waitingOn || []).find(w => w.candidateKey === event.person.key);
      if (target) target.status = 'replied';
      addMemory(s, `${event.person.name} replied — silently refined outreach style`);
      if (event.person.counterparty && s.whispers?.[1]) {
        const cp = event.person.counterparty;
        s.whispers[1] = {
          id: 'w_cp_' + cp.name,
          kind: 'multi_factor',
          kicker: 'Other side of the table',
          text: `${event.person.name} responded on the founder side. Checking ${cp.name} at ${cp.org} would verify why institutional buyers actually bid—or walked away.`,
          actionLabel: `Check ${cp.name}’s buyer view →`,
          actionQuery: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.',
          status: 'active',
          note: ''
        };
      }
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
    getActiveWhispers,
    completeOnboarding,
    updateProfilePulse,
    resetOnboarding,
    updatePreferences,
    confirmWhisper,
    reviseWhisper,
    ingestEvent,
    getScoringDirectives,
    getOutreachDirectives
  });
})();
