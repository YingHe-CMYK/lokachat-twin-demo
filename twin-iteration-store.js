/* Persistent 1:1 Twin cognition profile + lightweight score iteration history. */
(() => {
  const PROFILE_KEY = 'loka-twin-cognition-v3';
  const SNAPSHOT_KEY = 'loka-twin-snapshots-v3';

  function readJson(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      return v && typeof v === 'object' ? v : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  const LENS_META = {
    evidence: {
      id: 'evidence',
      shortLabel: 'Evidence-first',
      label: 'Prioritize verified evidence',
      twinNote: 'I’ll weigh multi-source proof, named outcomes, and counterparty checks highest before recommending anyone.',
      actions: [
        { tag: 'Cross-verify', title: 'Audit cash-flow exchange builders & buyers', detail: 'Compare Pipe founder Harry Hurst with institutional buyer Will Davis (KSD Capital).', query: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.' },
        { tag: 'Verify deals', title: 'Cross-check AI infrastructure seed investors', detail: 'Rank active seed partners by corroborated AI portfolio proof and direct routes.', query: 'We build AI infrastructure and are raising a seed round. Who should we meet?' },
        { tag: 'Check proof', title: 'Verify revenue-based acquisition funders', detail: 'Compare published financing cases like Braavo Capital’s Lovi cohort deal.', query: 'Find investors who fund customer acquisition with repayment tied to subscription revenue.' }
      ]
    },
    demand: {
      id: 'demand',
      shortLabel: 'Fast demand test',
      label: 'Validate market demand fast',
      twinNote: 'I’ll surface people with direct reachable routes first and keep your openers short to test real demand quickly.',
      actions: [
        { tag: 'Direct outreach', title: 'Reach marketplace founders who solved cold start', detail: 'Find repeat founders with verified X & direct routes to test demand fast.', query: 'Find marketplace founders who brought in the first buyers and verified seller revenue.' },
        { tag: 'Fast replies', title: 'Contact direct-email AI seed backers', detail: 'Prioritize active partners with verified direct emails for quick market feedback.', query: 'We build AI infrastructure and are raising a seed round with direct public email.' },
        { tag: 'Test workflow', title: 'Connect with Voice AI & Agent builders', detail: 'Hands-on founders building voice receptionists and workflow automation.', query: 'Find founders who built voice AI agents and workflow products.' }
      ]
    },
    owner: {
      id: 'owner',
      shortLabel: 'Direct owners',
      label: 'Direct decision-makers',
      twinNote: 'I’ll prioritize founders, general partners, and hands-on owners who can decide without handoffs.',
      actions: [
        { tag: 'Decision-makers', title: 'Find GPs leading AI infrastructure rounds', detail: 'Filter toward managing partners with firsthand deal ownership.', query: 'Find general partners leading AI infrastructure seed rounds.' },
        { tag: 'Founders', title: 'Meet exchange founders who built underwriting', detail: 'Connect directly with founders who personally designed buyer & seller verification.', query: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.' },
        { tag: 'Capital owners', title: 'Reach credit & acquisition financing leads', detail: 'Direct CEO and managing director routes at Braavo, PvX, and General Catalyst.', query: 'Find the partner at Braavo Capital or General Catalyst who can discuss acquisition financing.' }
      ]
    }
  };

  function defaultProfile() {
    return {
      identity: 'Founder',            // 'Founder' | 'Investor' | 'Operator'
      goal: 'Validate & build our cash-flow / AI product',
      judgment: 'evidence',           // 'evidence' | 'demand' | 'owner'
      style: 'Concise',               // 'Concise' | 'Warm' | 'Direct'
      focusDimension: '',             // '' or one of 5 dimension keys
      customWeights: null,
      tags: {},                       // { tag: { good, bad } }
      feedback: {},                   // { candidateKey: { verdict, reason } }
      dismissed: [],
      lessons: [
        'Prefers multi-source verification over title-only profiles'
      ],
      recentQueries: []
    };
  }

  function getProfile() {
    return { ...defaultProfile(), ...readJson(PROFILE_KEY, {}) };
  }

  function saveProfile(next) {
    writeJson(PROFILE_KEY, next);
    return next;
  }

  function updateProfile(patch, lesson = '') {
    const current = getProfile();
    const next = { ...current, ...patch };
    if (patch.judgment && patch.judgment !== current.judgment) {
      next.customWeights = null;
      next.focusDimension = '';
    }
    if (lesson) {
      next.lessons = [lesson, ...(next.lessons || []).filter(l => l !== lesson)].slice(0, 6);
    }
    return saveProfile(next);
  }

  function activeWeights() {
    const profile = getProfile();
    const base = profile.customWeights || window.TwinScoringEngine.LENS_WEIGHTS[profile.judgment] || window.TwinScoringEngine.LENS_WEIGHTS.balanced;
    return window.TwinScoringEngine.weightsForFocus(base, profile.focusDimension);
  }

  function setFocusDimension(dimKey) {
    const profile = getProfile();
    profile.focusDimension = profile.focusDimension === dimKey ? '' : dimKey;
    return saveProfile(profile);
  }

  function setCustomWeights(weights, lesson = '') {
    const profile = getProfile();
    profile.customWeights = window.TwinScoringEngine.normalizeWeights(weights);
    if (lesson) {
      profile.lessons = [lesson, ...(profile.lessons || []).filter(l => l !== lesson)].slice(0, 6);
    }
    return saveProfile(profile);
  }

  function recordFeedback(candidate, verdict, reason = '') {
    const profile = getProfile();
    const prev = profile.feedback[candidate.key];
    const tags = [...new Set([...(candidate.person.tags || []), candidate.person.roleCategory, candidate.person.organization].filter(Boolean))];
    for (const tag of tags) {
      const b = profile.tags[tag] || (profile.tags[tag] = { good: 0, bad: 0 });
      if (prev && prev.verdict !== verdict) {
        b[prev.verdict === 'good' ? 'good' : 'bad'] = Math.max(0, b[prev.verdict === 'good' ? 'good' : 'bad'] - 1);
      }
      if (!prev || prev.verdict !== verdict) {
        b[verdict === 'good' ? 'good' : 'bad']++;
      }
    }
    profile.feedback[candidate.key] = { verdict, reason, at: Date.now() };

    let lesson = '';
    if (verdict === 'good') {
      lesson = `Liked ${candidate.person.name} (${candidate.person.organization}) — boost similar profiles`;
    } else if (reason === 'Not hands-on') {
      profile.focusDimension = 'contribution';
      lesson = 'Prioritize hands-on personal contribution over general titles';
    } else if (reason === 'Weak proof') {
      profile.focusDimension = 'crossVerify';
      lesson = 'Require stronger cross-verified outcomes and multi-source proof';
    } else if (reason === 'Hard to reach') {
      profile.focusDimension = 'contactability';
      lesson = 'Prioritize candidates with direct verified contact paths';
    } else {
      lesson = `Deprioritized matches like ${candidate.person.name}`;
    }
    profile.lessons = [lesson, ...(profile.lessons || []).filter(l => l !== lesson)].slice(0, 6);
    saveProfile(profile);
    return { profile, lesson };
  }

  function rememberQuery(query) {
    const profile = getProfile();
    const cleaned = String(query || '').trim();
    if (!cleaned) return profile;
    profile.recentQueries = [cleaned, ...(profile.recentQueries || []).filter(q => q !== cleaned)].slice(0, 6);
    return saveProfile(profile);
  }

  function queryKey(q) {
    return String(q || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 120) || 'default';
  }

  function getSnapshot(query) {
    const all = readJson(SNAPSHOT_KEY, {});
    return all[queryKey(query)] || null;
  }

  function saveSnapshot(query, scored) {
    const all = readJson(SNAPSHOT_KEY, {});
    const prev = all[queryKey(query)] || { iteration: 0 };
    const next = {
      iteration: (prev.iteration || 0) + 1,
      at: Date.now(),
      weights: scored.weights,
      ranking: scored.candidates.map(c => ({
        key: c.key,
        rank: c.rank,
        total: c.total,
        scores: c.scoresMap
      }))
    };
    all[queryKey(query)] = next;
    writeJson(SNAPSHOT_KEY, all);
    return next;
  }

  window.TwinIterationStore = Object.freeze({
    LENS_META,
    getProfile,
    updateProfile,
    activeWeights,
    setFocusDimension,
    setCustomWeights,
    recordFeedback,
    rememberQuery,
    getSnapshot,
    saveSnapshot
  });
})();
