/* Reply-rate tracking, Bayesian smoothing, and automatic ranking/draft optimization loop. */
(() => {
  const STORAGE_KEY = 'loka-twin-reply-opt-v2';
  const ALPHA0 = 1.5;
  const BETA0 = 4.5; // 25% conservative prior mean

  const ANGLES = {
    'evidence-cited': {
      id: 'evidence-cited',
      label: 'Evidence-cited',
      short: 'Cite specific work',
      description: 'Opens with a verified work reference from their public record plus one concrete question.'
    },
    'problem-first': {
      id: 'problem-first',
      label: 'Problem-first',
      short: 'Lead with problem',
      description: 'Frames your exact problem first and asks how they approached a comparable decision.'
    },
    'brief-ask': {
      id: 'brief-ask',
      label: 'Brief ask',
      short: '1-line question',
      description: 'Concise under-220-character note with a single answerable question.'
    },
    'warm-intro': {
      id: 'warm-intro',
      label: 'Warm intro',
      short: 'Shared context / team',
      description: 'References mutual context or asks the right team contact for a warm pointer.'
    }
  };

  const CHANNEL_PRIORS = {
    'Warm intro': 0.48,
    Email: 0.34,
    X: 0.28,
    LinkedIn: 0.22,
    'Team email': 0.16,
    LokaChat: 0.26,
    Website: 0.14
  };

  const ROLE_FACTORS = {
    founder: 1.14,
    engineer: 1.10,
    researcher: 1.16,
    operator: 1.04,
    investor: 0.88
  };

  function defaultState() {
    return {
      activeMode: 'simulated', // 'simulated' | 'live' (explicitly separated & labeled in UI)
      autoOptimize: true,
      events: [],              // array of outreach attempts with mode: 'simulated' | 'live'
      auditLog: [],            // immutable optimization audit entries
      lastAppliedWeights: null,
      previousWeightsBeforeAuto: null
    };
  }

  function readState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (parsed && typeof parsed === 'object') {
        return { ...defaultState(), ...parsed };
      }
    } catch {}
    return defaultState();
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    return state;
  }

  function betaStats(sent, replies, positives = 0, meetings = 0) {
    const rate = (replies + ALPHA0) / (sent + ALPHA0 + BETA0);
    const variance = (rate * (1 - rate)) / (sent + ALPHA0 + BETA0 + 1);
    const ci90 = 1.645 * Math.sqrt(Math.max(0, variance));
    const quality = (0.60 * replies + 0.25 * positives + 0.15 * meetings + ALPHA0) / (sent + ALPHA0 + BETA0);
    return {
      sent,
      replies,
      positives,
      meetings,
      rawRate: sent ? replies / sent : null,
      smoothedRate: rate,
      ci90,
      quality
    };
  }

  function isReplied(ev) {
    return ['replied', 'positive', 'meeting'].includes(ev.status);
  }

  function isPositive(ev) {
    return ['positive', 'meeting'].includes(ev.status);
  }

  function modeEvents(state, mode = state.activeMode) {
    return (state.events || []).filter(ev => ev.mode === mode);
  }

  function summarize(modeOverride) {
    const state = readState();
    const mode = modeOverride || state.activeMode;
    const events = modeEvents(state, mode);
    const totalSent = events.length;
    const totalOpened = events.filter(e => e.status === 'opened' || isReplied(e)).length;
    const totalReplied = events.filter(isReplied).length;
    const totalPositive = events.filter(isPositive).length;
    const totalMeetings = events.filter(e => e.status === 'meeting').length;

    const aggregate = (keyFn) => {
      const map = new Map();
      for (const ev of events) {
        const k = keyFn(ev);
        if (!k) continue;
        const row = map.get(k) || { key: k, sent: 0, replies: 0, positives: 0, meetings: 0 };
        row.sent++;
        if (isReplied(ev)) row.replies++;
        if (isPositive(ev)) row.positives++;
        if (ev.status === 'meeting') row.meetings++;
        map.set(k, row);
      }
      return [...map.values()]
        .map(r => ({ ...r, ...betaStats(r.sent, r.replies, r.positives, r.meetings) }))
        .sort((a, b) => b.smoothedRate - a.smoothedRate || b.sent - a.sent);
    };

    const byChannel = aggregate(ev => ev.channel);
    const byAngle = aggregate(ev => ev.angle);
    const byRole = aggregate(ev => ev.roleCategory);

    const minPerArm = mode === 'live' ? 5 : 2;
    const eligibleChannels = byChannel.filter(c => c.sent >= minPerArm);
    const eligibleAngles = byAngle.filter(a => a.sent >= minPerArm);

    let winningChannel = null;
    if (eligibleChannels.length >= 2 && (eligibleChannels[0].smoothedRate - eligibleChannels[1].smoothedRate) >= 0.08) {
      winningChannel = {
        ...eligibleChannels[0],
        runnerUp: eligibleChannels[1],
        liftPp: Math.round((eligibleChannels[0].smoothedRate - eligibleChannels[1].smoothedRate) * 100)
      };
    }

    let winningAngle = null;
    if (eligibleAngles.length >= 2 && (eligibleAngles[0].smoothedRate - eligibleAngles[1].smoothedRate) >= 0.08) {
      winningAngle = {
        ...eligibleAngles[0],
        label: ANGLES[eligibleAngles[0].key]?.label || eligibleAngles[0].key,
        runnerUp: eligibleAngles[1],
        runnerUpLabel: ANGLES[eligibleAngles[1].key]?.label || eligibleAngles[1].key,
        liftPp: Math.round((eligibleAngles[0].smoothedRate - eligibleAngles[1].smoothedRate) * 100)
      };
    }

    const overall = betaStats(totalSent, totalReplied, totalPositive, totalMeetings);
    const minRequiredTotal = mode === 'live' ? 5 : 4;
    const readyForAuto = totalSent >= minRequiredTotal && totalReplied >= 1 && (totalSent - totalReplied) >= 1;

    return {
      mode,
      autoOptimize: state.autoOptimize,
      minPerArm,
      minRequiredTotal,
      totalSent,
      totalOpened,
      totalReplied,
      totalPositive,
      totalMeetings,
      overall,
      byChannel,
      byAngle,
      byRole,
      winningChannel,
      winningAngle,
      readyForAuto,
      latestAudit: (state.auditLog || []).filter(a => a.mode === mode).at(-1) || null,
      auditLog: (state.auditLog || []).filter(a => a.mode === mode).slice(-6).reverse(),
      canUndo: Boolean(state.previousWeightsBeforeAuto)
    };
  }

  function logit(p) {
    const safe = Math.max(0.03, Math.min(0.97, p));
    return Math.log(safe / (1 - safe));
  }

  function sigmoid(z) {
    return 1 / (1 + Math.exp(-z));
  }

  function predictCandidate(person, fallbackChannel = 'LinkedIn') {
    const summary = summarize();
    const available = [];
    if (person.email) available.push('Email');
    if (person.x) available.push('X');
    if (person.linkedin) available.push('LinkedIn');
    if (person.teamEmail) available.push('Team email');
    if (!available.length) available.push(fallbackChannel || 'LokaChat');

    // Pick best available channel using observed reply rate or prior
    const channelMap = new Map(summary.byChannel.map(c => [c.key, c]));
    let bestCh = available[0];
    let bestScore = -1;
    for (const ch of available) {
      const obs = channelMap.get(ch);
      const val = obs && obs.sent >= 2 ? obs.smoothedRate : (CHANNEL_PRIORS[ch] || 0.22);
      if (val > bestScore) {
        bestScore = val;
        bestCh = ch;
      }
    }

    const bestAngle = summary.winningAngle?.key || (person.bio ? 'evidence-cited' : 'problem-first');
    const chObs = channelMap.get(bestCh);
    const angleObs = summary.byAngle.find(a => a.key === bestAngle);
    const roleObs = summary.byRole.find(r => r.key === person.roleCategory);

    const basePrior = (CHANNEL_PRIORS[bestCh] || 0.24) * (ROLE_FACTORS[person.roleCategory] || 1.0);
    let z = logit(basePrior);
    const baseLogit = logit(0.25);

    if (chObs && chObs.sent > 0) {
      const shrink = chObs.sent / (chObs.sent + 4);
      z += shrink * (logit(chObs.smoothedRate) - baseLogit);
    }
    if (angleObs && angleObs.sent > 0) {
      const shrink = angleObs.sent / (angleObs.sent + 4);
      z += 0.65 * shrink * (logit(angleObs.smoothedRate) - baseLogit);
    }
    if (roleObs && roleObs.sent > 0) {
      const shrink = roleObs.sent / (roleObs.sent + 4);
      z += 0.45 * shrink * (logit(roleObs.smoothedRate) - baseLogit);
    }

    const predictedProb = sigmoid(z);
    const predictedPct = Math.round(predictedProb * 100);
    // Map realistic reply rate (10% - 75%) onto 0 - 100 dimension scale cleanly
    const dimScore = Math.max(18, Math.min(96, Math.round(predictedProb * 135)));
    const totalObs = (chObs?.sent || 0) + (angleObs?.sent || 0);
    const modeTag = summary.mode === 'simulated' ? 'Simulated demo loop' : 'Live self-reported';

    const basis = [];
    if (totalObs > 0) {
      basis.push(`Estimated ${predictedPct}% reply rate via ${bestCh} + ${ANGLES[bestAngle]?.label || bestAngle} (${modeTag}, ${summary.totalSent} sends tracked).`);
      if (chObs) basis.push(`${bestCh} observed: ${chObs.replies}/${chObs.sent} replied (${Math.round(chObs.smoothedRate * 100)}% Beta-smoothed).`);
    } else {
      basis.push(`Cold-start prior (~${predictedPct}% expected reply) for ${bestCh} to ${person.roleCategory}s.`);
      basis.push(`Recommended angle: ${ANGLES[bestAngle]?.label || 'Evidence-cited'}.`);
    }

    const gaps = totalObs < 4
      ? ['Low sample size — record outreach outcomes or run the simulated loop to calibrate predictions.']
      : [];

    return {
      score: dimScore,
      predictedRate: predictedPct,
      recommendedChannel: bestCh,
      recommendedAngle: bestAngle,
      sampleCount: totalObs,
      sourceLabel: totalObs > 0 ? `${modeTag} (n=${summary.totalSent})` : 'Cold-start prior (0 sends)',
      confidence: totalObs >= 6 ? 0.84 : totalObs >= 2 ? 0.64 : 0.42,
      uncertainty: totalObs >= 6 ? 7 : totalObs >= 2 ? 12 : 16,
      basis,
      gaps,
      links: []
    };
  }

  function runWeightOptimization(state, mode) {
    if (!state.autoOptimize || !window.TwinIterationStore || !window.TwinScoringEngine) return null;
    const events = modeEvents(state, mode).filter(e => e.scoreSnapshot);
    const pos = events.filter(isReplied);
    const neg = events.filter(e => !isReplied(e));
    const minTotal = mode === 'live' ? 5 : 4;
    if (events.length < minTotal || !pos.length || !neg.length) return null;

    const currentWeights = window.TwinIterationStore.activeWeights();
    const dims = window.TwinScoringEngine.DIMENSIONS.map(d => d.key);
    const conf = Math.min(1, events.length / 8);
    const lr = 0.85;
    const updated = {};
    const gradients = {};

    for (const d of dims) {
      const avgPos = pos.reduce((sum, e) => sum + (Number(e.scoreSnapshot?.[d]) || 50), 0) / pos.length;
      const avgNeg = neg.reduce((sum, e) => sum + (Number(e.scoreSnapshot?.[d]) || 50), 0) / neg.length;
      const grad = (avgPos - avgNeg) / 100;
      gradients[d] = Number(grad.toFixed(3));
      const raw = (currentWeights[d] || 0.15) * Math.exp(lr * conf * grad);
      updated[d] = Math.max(0.06, Math.min(0.42, raw));
    }

    const summary = summarize(mode);
    // If a channel/angle clearly outperforms in replies, reinforce contact & reply dimensions slightly too
    if (summary.winningChannel) {
      updated.contact = Math.min(0.42, (updated.contact || 0.12) * 1.12);
      updated.reply = Math.min(0.42, (updated.reply || 0.10) * 1.15);
    }

    const normalized = window.TwinScoringEngine.normalizeWeights(updated);
    const weightDiff = {};
    let maxChange = 0;
    for (const d of dims) {
      const diff = Number((normalized[d] - currentWeights[d]).toFixed(3));
      if (Math.abs(diff) >= 0.005) weightDiff[d] = diff;
      maxChange = Math.max(maxChange, Math.abs(diff));
    }

    if (maxChange < 0.004 && !summary.winningChannel && !summary.winningAngle) return null;

    state.previousWeightsBeforeAuto = currentWeights;
    state.lastAppliedWeights = normalized;
    window.TwinIterationStore.setWeights(normalized, 'reply-auto-opt');
    const boosted = Object.entries(weightDiff).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const topDim = boosted[0]?.[0];
    const dimLabel = window.TwinScoringEngine.DIMENSIONS.find(d => d.key === topDim)?.label || 'Reply likelihood';
    const parts = [];
    if (summary.winningChannel) {
      parts.push(`${summary.winningChannel.key} leads reply rate at ${Math.round(summary.winningChannel.smoothedRate * 100)}% (+${summary.winningChannel.liftPp}pp vs ${summary.winningChannel.runnerUp.key})`);
    }
    if (summary.winningAngle) {
      parts.push(`${summary.winningAngle.label} drafts outperform by +${summary.winningAngle.liftPp}pp`);
    }
    if (boosted.length) {
      parts.push(`Boosted ${dimLabel} (+${Math.round(boosted[0][1] * 100)}%)`);
    }

    const auditEntry = {
      id: 'opt_' + Date.now(),
      at: Date.now(),
      mode,
      sampleSize: events.length,
      replyRatePct: Math.round(summary.overall.smoothedRate * 100),
      previousWeights: currentWeights,
      newWeights: normalized,
      weightDiff,
      gradients,
      winningChannel: summary.winningChannel?.key || '',
      winningAngle: summary.winningAngle?.key || '',
      headline: parts.join(' · ') || 'Rebalanced ranking weights from recorded reply outcomes.'
    };
    state.auditLog = [...(state.auditLog || []).slice(-14), auditEntry];
    saveState(state);
    return auditEntry;
  }

  function recordSend({ candidate, channel, angle, mode, scoreSnapshot }) {
    const state = readState();
    const targetMode = mode || state.activeMode;
    const entry = {
      id: 'out_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      candidateKey: candidate.key,
      candidateName: candidate.person?.name || candidate.name,
      organization: candidate.person?.organization || candidate.organization || '',
      roleCategory: candidate.person?.roleCategory || candidate.roleCategory || 'founder',
      channel: channel || candidate.recommendedChannel || 'Email',
      angle: angle || candidate.recommendedAngle || 'evidence-cited',
      scoreSnapshot: scoreSnapshot || candidate.scoresMap || null,
      mode: targetMode,
      status: 'sent',
      sentAt: Date.now(),
      updatedAt: Date.now()
    };
    state.events.push(entry);
    saveState(state);
    const audit = runWeightOptimization(state, targetMode);
    document.dispatchEvent(new CustomEvent('twin-reply-loop-updated', { detail: { entry, audit } }));
    return { entry, audit };
  }

  function updateOutcome(eventId, status) {
    const state = readState();
    const entry = state.events.find(e => e.id === eventId);
    if (!entry) return null;
    entry.status = status;
    entry.updatedAt = Date.now();
    saveState(state);
    const audit = runWeightOptimization(state, entry.mode);
    document.dispatchEvent(new CustomEvent('twin-reply-loop-updated', { detail: { entry, audit } }));
    return { entry, audit };
  }

  function latestEventForCandidate(candidateKey, modeOverride) {
    const state = readState();
    const mode = modeOverride || state.activeMode;
    return [...(state.events || [])].reverse().find(e => e.candidateKey === candidateKey && e.mode === mode) || null;
  }

  function composeDraft(candidate, goal = '', angleOverride = '') {
    const person = candidate.person || candidate;
    const summary = summarize();
    const firstName = (person.name || 'there').split(/\s+/)[0];
    const org = person.organization || 'your team';
    const bioSentence = (person.bio || person.evidence || '').split(/(?<=[.!?])\s+/)[0] || '';
    const cleanedClause = String(goal || 'this problem')
      .split(/[.!?]/)[0]
      .replace(/^(?:(?:please|can you|help me)\s+)?(?:find|looking for|we need|i need|we build|we're building|we are building|we're working on)\s+/i, '')
      .replace(/\bwho should we meet\b/i, '')
      .trim()
      .replace(/[,;:\s]+$/, '');
    const shortGoal = (cleanedClause || 'this area').slice(0, 84);

    const baselineAngle = 'problem-first';
    const activeAngle = angleOverride || summary.winningAngle?.key || 'evidence-cited';

    const buildByAngle = (angleId) => {
      if (angleId === 'evidence-cited') {
        const ref = bioSentence ? bioSentence.replace(/\.$/, '') : `your work at ${org}`;
        return `Hi ${firstName}, I read about ${org} (${ref.length > 92 ? ref.slice(0, 89) + '…' : ref}). We’re working on ${shortGoal} — what was the first signal that proved your approach worked? Would you be open to a brief 15-minute exchange?`;
      }
      if (angleId === 'brief-ask') {
        return `Hi ${firstName}, we’re solving ${shortGoal} and saw your work at ${org}. What’s the single biggest trap to avoid early on?`;
      }
      if (angleId === 'warm-intro') {
        return `Hi ${firstName}, we’re researching ${shortGoal} and your work at ${org} stood out. If you’re not the right person on the team for this, could you point me to who handles it?`;
      }
      return `Hi ${firstName}, we’re currently working through ${shortGoal}. Given your background as ${person.role || 'a leader'} at ${org}, I’d love to learn how you’d approach this and compare notes. Are you open to a short chat this week?`;
    };

    const originalText = buildByAngle(baselineAngle);
    const optimizedText = buildByAngle(activeAngle);
    const wasAutoOptimized = Boolean(stateAutoEnabled() && summary.winningAngle && activeAngle === summary.winningAngle.key && activeAngle !== baselineAngle);

    return {
      angle: activeAngle,
      angleLabel: ANGLES[activeAngle]?.label || activeAngle,
      text: optimizedText,
      originalText,
      wasAutoOptimized,
      reason: wasAutoOptimized
        ? `Twin switched draft style to ${summary.winningAngle.label} (+${summary.winningAngle.liftPp}pp smoothed reply rate vs ${summary.winningAngle.runnerUpLabel}, ${summary.mode === 'simulated' ? 'Simulated demo loop' : 'Live history'}).`
        : summary.winningChannel
          ? `Recommended route: ${summary.winningChannel.key} (${Math.round(summary.winningChannel.smoothedRate * 100)}% smoothed reply rate).`
          : 'Draft cites verified public evidence from this profile. Editable before sending.'
    };
  }

  function stateAutoEnabled() {
    return Boolean(readState().autoOptimize);
  }

  function setMode(mode) {
    const state = readState();
    state.activeMode = mode === 'live' ? 'live' : 'simulated';
    saveState(state);
    document.dispatchEvent(new CustomEvent('twin-reply-loop-updated', { detail: { mode: state.activeMode } }));
    return state.activeMode;
  }

  function setAutoOptimize(enabled) {
    const state = readState();
    state.autoOptimize = Boolean(enabled);
    saveState(state);
    document.dispatchEvent(new CustomEvent('twin-reply-loop-updated', { detail: { autoOptimize: state.autoOptimize } }));
    return state.autoOptimize;
  }

  function undoLastOptimization() {
    const state = readState();
    if (!state.previousWeightsBeforeAuto || !window.TwinIterationStore) return false;
    window.TwinIterationStore.setWeights(state.previousWeightsBeforeAuto, 'custom');
    state.previousWeightsBeforeAuto = null;
    saveState(state);
    document.dispatchEvent(new CustomEvent('twin-reply-loop-updated', { detail: { undone: true } }));
    return true;
  }

  // Deterministic 12-send A/B simulation to transparently demonstrate & verify the full reply-rate learning loop
  function runSimulatedBatch(candidates = []) {
    const state = readState();
    state.activeMode = 'simulated';
    const sampleSet = [
      { channel: 'Email', angle: 'evidence-cited', status: 'meeting', snap: { fit: 88, role: 84, work: 91, sources: 88, contact: 95, reply: 74 } },
      { channel: 'Email', angle: 'evidence-cited', status: 'positive', snap: { fit: 86, role: 82, work: 89, sources: 84, contact: 92, reply: 72 } },
      { channel: 'Email', angle: 'evidence-cited', status: 'replied', snap: { fit: 82, role: 80, work: 86, sources: 82, contact: 94, reply: 68 } },
      { channel: 'Email', angle: 'brief-ask', status: 'replied', snap: { fit: 84, role: 78, work: 80, sources: 76, contact: 90, reply: 65 } },
      { channel: 'Email', angle: 'problem-first', status: 'opened', snap: { fit: 76, role: 75, work: 68, sources: 62, contact: 86, reply: 54 } },
      { channel: 'X', angle: 'evidence-cited', status: 'positive', snap: { fit: 85, role: 82, work: 88, sources: 80, contact: 84, reply: 66 } },
      { channel: 'X', angle: 'brief-ask', status: 'replied', snap: { fit: 79, role: 76, work: 78, sources: 74, contact: 84, reply: 60 } },
      { channel: 'X', angle: 'problem-first', status: 'sent', snap: { fit: 72, role: 74, work: 60, sources: 54, contact: 82, reply: 48 } },
      { channel: 'LinkedIn', angle: 'problem-first', status: 'sent', snap: { fit: 74, role: 86, work: 62, sources: 54, contact: 74, reply: 42 } },
      { channel: 'LinkedIn', angle: 'problem-first', status: 'opened', snap: { fit: 70, role: 88, work: 58, sources: 52, contact: 72, reply: 40 } },
      { channel: 'LinkedIn', angle: 'brief-ask', status: 'declined', snap: { fit: 68, role: 82, work: 55, sources: 52, contact: 70, reply: 38 } },
      { channel: 'LinkedIn', angle: 'evidence-cited', status: 'replied', snap: { fit: 84, role: 80, work: 87, sources: 82, contact: 78, reply: 62 } }
    ];

    const now = Date.now();
    sampleSet.forEach((row, idx) => {
      const c = candidates[idx % Math.max(1, candidates.length)];
      state.events.push({
        id: 'sim_' + now + '_' + idx,
        candidateKey: c?.key || ('sim-contact-' + idx),
        candidateName: c?.person?.name || ('Demo Contact ' + (idx + 1)),
        organization: c?.person?.organization || 'Public record',
        roleCategory: c?.person?.roleCategory || (idx % 2 === 0 ? 'founder' : 'investor'),
        channel: row.channel,
        angle: row.angle,
        scoreSnapshot: row.snap,
        mode: 'simulated',
        status: row.status,
        sentAt: now - (12 - idx) * 3600 * 1000,
        updatedAt: now - (12 - idx) * 1800 * 1000
      });
    });

    saveState(state);
    const audit = runWeightOptimization(state, 'simulated');
    document.dispatchEvent(new CustomEvent('twin-reply-loop-updated', { detail: { simulatedBatch: true, audit } }));
    return { summary: summarize('simulated'), audit };
  }

  function resetSimulated() {
    const state = readState();
    state.events = (state.events || []).filter(e => e.mode !== 'simulated');
    state.auditLog = (state.auditLog || []).filter(a => a.mode !== 'simulated');
    state.previousWeightsBeforeAuto = null;
    saveState(state);
    if (window.TwinIterationStore) {
      window.TwinIterationStore.applyPreset('balanced');
    }
    document.dispatchEvent(new CustomEvent('twin-reply-loop-updated', { detail: { reset: true } }));
  }

  window.TwinReplyOptimizer = Object.freeze({
    ANGLES,
    readState,
    summarize,
    predictCandidate,
    recordSend,
    updateOutcome,
    latestEventForCandidate,
    composeDraft,
    setMode,
    setAutoOptimize,
    undoLastOptimization,
    runSimulatedBatch,
    resetSimulated
  });
})();
