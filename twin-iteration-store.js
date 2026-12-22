/* Versioned iteration store for continuous multi-dimensional score optimization. */
(() => {
  const STORAGE_KEY = 'loka-twin-iterations-v2';
  const PREF_KEY = 'loka-twin-preferences-v2';

  function readJson(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || 'null');
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function defaultPreferences() {
    return {
      tags: {},          // { tag: { good: n, bad: n } }
      feedback: {},      // { candidateKey: { verdict: 'good'|'bad', reason?: string, at } }
      dismissed: [],     // [candidateKey]
      customWeights: null,
      presetId: 'balanced'
    };
  }

  function getPreferences() {
    return { ...defaultPreferences(), ...readJson(PREF_KEY, {}) };
  }

  function savePreferences(next) {
    writeJson(PREF_KEY, next);
    return next;
  }

  function getSessions() {
    return readJson(STORAGE_KEY, {});
  }

  function saveSessions(sessions) {
    writeJson(STORAGE_KEY, sessions);
  }

  function queryHash(query) {
    return String(query || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 140) || 'default';
  }

  function activeWeights() {
    const prefs = getPreferences();
    if (prefs.customWeights) return window.TwinScoringEngine.normalizeWeights(prefs.customWeights);
    const preset = window.TwinScoringEngine.PRESETS[prefs.presetId] || window.TwinScoringEngine.PRESETS.balanced;
    return window.TwinScoringEngine.normalizeWeights(preset.weights);
  }

  function snapshotFromScored(scored) {
    return {
      weights: scored.weights,
      ranking: scored.candidates.map(c => ({
        key: c.key,
        name: c.person.name,
        total: c.total,
        rank: c.rank,
        scores: c.scoresMap
      }))
    };
  }

  function recordIteration(query, scored, { trigger = 'initial', summary = 'Initial multi-dimensional ranking', weightDiff = null, anchorName = '' } = {}) {
    const id = queryHash(query);
    const sessions = getSessions();
    const session = sessions[id] || { id, query, activeVersion: 0, versions: [] };
    const prev = session.versions.at(-1) || null;
    const versionNum = session.versions.length + 1;
    const entry = {
      version: versionNum,
      at: Date.now(),
      trigger,
      summary,
      anchorName,
      weightDiff,
      ...snapshotFromScored(scored)
    };
    session.versions.push(entry);
    if (session.versions.length > 15) {
      session.versions = session.versions.slice(-15);
    }
    session.activeVersion = entry.version;
    sessions[id] = session;
    saveSessions(sessions);
    return { session, entry, prev };
  }

  function getSession(query) {
    const sessions = getSessions();
    return sessions[queryHash(query)] || null;
  }

  function getLatestSnapshot(query) {
    const session = getSession(query);
    if (!session || !session.versions.length) return null;
    return session.versions.find(v => v.version === session.activeVersion) || session.versions.at(-1);
  }

  function setWeights(weights, presetId = 'custom') {
    const prefs = getPreferences();
    const normalized = window.TwinScoringEngine.normalizeWeights(weights);
    prefs.customWeights = normalized;
    prefs.presetId = presetId;
    savePreferences(prefs);
    return normalized;
  }

  function applyPreset(presetId) {
    const preset = window.TwinScoringEngine.PRESETS[presetId] || window.TwinScoringEngine.PRESETS.balanced;
    return setWeights(preset.weights, preset.id);
  }

  function nudgeDimensionWeight(dimKey, direction = 1) {
    const current = activeWeights();
    const next = { ...current };
    const step = 0.06 * direction;
    next[dimKey] = Math.max(0.05, Math.min(0.45, (next[dimKey] || 0.15) + step));
    const normalized = setWeights(next, 'custom');
    const diff = {};
    for (const k of Object.keys(normalized)) {
      const delta = Number((normalized[k] - current[k]).toFixed(3));
      if (Math.abs(delta) >= 0.005) diff[k] = delta;
    }
    return { weights: normalized, diff };
  }

  function recordCandidateFeedback(candidate, verdict, reason = '') {
    const prefs = getPreferences();
    const prev = prefs.feedback[candidate.key];
    const tags = [...new Set([...(candidate.person.tags || []), candidate.person.roleCategory, candidate.person.organization].filter(Boolean))];
    for (const tag of tags) {
      const bucket = prefs.tags[tag] || (prefs.tags[tag] = { good: 0, bad: 0 });
      if (prev && prev.verdict !== verdict) {
        bucket[prev.verdict === 'good' ? 'good' : 'bad'] = Math.max(0, bucket[prev.verdict === 'good' ? 'good' : 'bad'] - 1);
      }
      if (!prev || prev.verdict !== verdict) {
        bucket[verdict === 'good' ? 'good' : 'bad']++;
      }
    }
    prefs.feedback[candidate.key] = { verdict, reason, at: Date.now() };

    let weightNote = '';
    if (verdict === 'bad' && reason) {
      const current = activeWeights();
      const next = { ...current };
      if (reason === 'Need direct email') {
        next.contact = Math.min(0.42, next.contact + 0.07);
        next.reply = Math.min(0.42, next.reply + 0.04);
        weightNote = 'Boosted Contact route & Reply likelihood';
      } else if (reason === 'Role unverified' || reason === 'Wrong role') {
        next.role = Math.min(0.42, next.role + 0.07);
        weightNote = 'Boosted Role proof';
      } else if (reason === 'Not hands-on') {
        next.work = Math.min(0.42, next.work + 0.08);
        weightNote = 'Boosted Work proof';
      } else if (reason === 'Wrong domain') {
        next.fit = Math.min(0.42, next.fit + 0.07);
        weightNote = 'Boosted Request fit';
      }
      prefs.customWeights = window.TwinScoringEngine.normalizeWeights(next);
      prefs.presetId = 'custom';
    }
    savePreferences(prefs);
    return { prefs, weightNote };
  }

  function toggleDismiss(candidateKey, dismiss = true) {
    const prefs = getPreferences();
    const set = new Set(prefs.dismissed || []);
    if (dismiss) set.add(candidateKey);
    else set.delete(candidateKey);
    prefs.dismissed = [...set];
    savePreferences(prefs);
    return prefs.dismissed;
  }

  function restoreVersion(query, versionNumber) {
    const sessions = getSessions();
    const id = queryHash(query);
    const session = sessions[id];
    if (!session) return null;
    const found = session.versions.find(v => v.version === versionNumber);
    if (!found) return null;
    session.activeVersion = found.version;
    saveSessions(sessions);
    setWeights(found.weights, 'custom');
    return found;
  }

  function resetAll() {
    savePreferences(defaultPreferences());
    saveSessions({});
  }

  window.TwinIterationStore = Object.freeze({
    getPreferences,
    savePreferences,
    activeWeights,
    setWeights,
    applyPreset,
    nudgeDimensionWeight,
    recordCandidateFeedback,
    toggleDismiss,
    recordIteration,
    getSession,
    getLatestSnapshot,
    restoreVersion,
    resetAll
  });
})();
