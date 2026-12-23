/* 1:1 Twin Mind Engine: Persistent Real-Time Intelligent Attention + Theory of Mind (Super Input, Minimal Output). */
(() => {
  const STORAGE_KEY = 'loka-twin-mind-v2';

  function readState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (parsed && typeof parsed === 'object' && parsed.version === 2) return parsed;
    } catch {}
    return createSeedState();
  }

  function saveState(state) {
    state.updatedAt = Date.now();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    window.dispatchEvent(new CustomEvent('twin:mind-updated', { detail: state }));
    return state;
  }

  function createSeedState() {
    const now = Date.now();
    return {
      version: 2,
      updatedAt: now,
      role: 'Founder',
      bias: 'evidence',     // 'evidence' | 'demand' | 'owner'
      tone: 'Brief',        // 'Brief' | 'Warm' | 'Direct'
      focusDimension: '',
      conceptBoosts: { exchange: 0.5, buyer: 0.4, underwriting: 0.4 },
      avoidSignals: [],
      hypothesis: {
        statement: 'Institutional buyers only bid on recurring revenue once raw billing data removes adverse selection.',
        confidence: 0.64,
        updatedAt: now
      },
      // Two home-surface whispers: 1 long-horizon multi-factor + 1 latent negative/silence trigger
      whispers: [
        {
          id: 'w_multifactor',
          kind: 'multi_factor',
          kicker: 'Over the past two weeks',
          text: 'You’ve kept circling recurring-revenue underwriting—not growth stories. What’s still unproven isn’t the pitch; it’s what made institutional buyers bid on day one.',
          actionLabel: 'Compare founder & buyer →',
          actionQuery: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.',
          status: 'active', // 'active' | 'confirmed' | 'revised'
          note: ''
        },
        {
          id: 'w_silence',
          kind: 'silent_trigger',
          kicker: 'Quiet pause',
          text: 'You opened two acquisition-financing profiles this week and closed both without writing. When you pause like that, it’s usually cohort terms—not pricing—that feel opaque.',
          actionLabel: 'Check real deal terms →',
          actionQuery: 'Find investors who fund customer acquisition with repayment tied to subscription revenue.',
          status: 'active',
          note: ''
        }
      ],
      waitingOn: [],       // { candidateKey, name, organization, channel, sentAt, status: 'waiting'|'replied'|'introduced' }
      hesitations: [
        { id: 'h_1', label: 'Cohort financing terms vs. equity dilution', status: 'open' },
        { id: 'h_2', label: 'Whether to verify buyer side before pitching founders', status: 'open' }
      ],
      remembered: [
        'Weighs firsthand operating proof over job titles',
        'Prefers checking both sides of a transaction before committing'
      ],
      revision: 1
    };
  }

  function getState() {
    return readState();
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

  function updatePreferences(patch) {
    const s = readState();
    if (patch.role) {
      s.role = patch.role;
      addMemory(s, `Working perspective: ${patch.role}`);
    }
    if (patch.bias) {
      s.bias = patch.bias;
      s.focusDimension = '';
      const label = { evidence: 'Proof first', demand: 'Fast signal', owner: 'Direct owners' }[patch.bias] || patch.bias;
      addMemory(s, `Default ranking bias: ${label}`);
    }
    if (patch.tone) {
      s.tone = patch.tone;
      addMemory(s, `Message voice: ${patch.tone}`);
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

    // Update mind bias / tone / hypothesis from natural correction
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

    s.hypothesis = {
      statement: cleaned,
      confidence: 0.78,
      updatedAt: Date.now()
    };

    if (w) {
      w.status = 'revised';
      w.kicker = 'Adjusted from you';
      w.text = `Got it — shifting focus toward “${cleaned}”. I’ll filter out distractions and watch for direct operating proof here.`;
      w.actionLabel = 'Find people for this →';
      w.actionQuery = cleaned;
      w.note = 'Updated.';
    }

    addMemory(s, `Corrected focus: ${cleaned.slice(0, 72)}`);
    s.revision++;
    saveState(s);
    syncLegacyStore(s);
    return s;
  }

  function clipWords(text, max = 96) {
    const s = String(text || '').trim().replace(/\s+/g, ' ');
    if (s.length <= max) return s;
    const cut = s.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > max * 0.55 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, '') + '…';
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
      // Dynamically turn the 2nd whisper into a live waiting-on reflection
      if (s.whispers?.[1]) {
        s.whispers[1] = {
          id: 'w_waiting_' + event.person.key,
          kind: 'silent_trigger',
          kicker: 'Waiting quietly',
          text: `Your note to ${event.person.name} (${event.person.organization || 'direct'}) is out. If they stay quiet, we can come in from a second angle or test a sharper opener.`,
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
      addMemory(s, `${event.person.name} replied — adapted future drafts toward verified specifics`);
      if (event.person.counterparty && s.whispers?.[1]) {
        const cp = event.person.counterparty;
        s.whispers[1] = {
          id: 'w_cp_' + cp.name,
          kind: 'multi_factor',
          kicker: 'Other side of the table',
          text: `${event.person.name} responded on the founder side. Checking ${cp.name} at ${cp.org} would verify why institutional buyers actually bid—or walked away.`,
          actionLabel: `Check ${cp.name}’s buyer view →`,
          actionQuery: `Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.`,
          status: 'active',
          note: ''
        };
      }
    }

    if (event.type === 'a2a_handoff' && event.person) {
      const idx = (s.waitingOn || []).findIndex(w => w.candidateKey === event.person.key);
      const item = {
        candidateKey: event.person.key,
        name: event.person.name,
        organization: event.person.organization || '',
        channel: 'Voice intro',
        sentAt: now,
        status: 'introduced'
      };
      if (idx >= 0) s.waitingOn[idx] = item;
      else s.waitingOn.unshift(item);
      addMemory(s, `Previewed voice introduction to ${event.person.name}’s agent`);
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
      style: styleMap[s.tone] || 'Concise',
      toneLabel: s.tone || 'Brief',
      judgment: s.bias || 'evidence',
      hypothesis: s.hypothesis?.statement || ''
    };
  }

  window.TwinMindEngine = Object.freeze({
    getState,
    getActiveWhispers,
    updatePreferences,
    confirmWhisper,
    reviseWhisper,
    ingestEvent,
    getScoringDirectives,
    getOutreachDirectives
  });
})();
