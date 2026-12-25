/* ============================================================================
 * LokaChat Magic TV × 1:1 Twin (v24) — Agent Conference Stage
 *   - 7 Featured Cast + searchCorpus() across ALL 2,181 real TwinPeopleCorpus people
 *   - Idempotent seating: You + Nora + up to 4 Guest Seats (duplicate focus / 5th swap)
 *   - Lifecycle: ringing (0-450ms) -> joining (450-1200ms, isolated context) -> connected -> speaking
 *   - Strictly single activeSpeakerId at any instant
 *   - 4-Layer Dynamic Script Engine:
 *       L0 Relay Guard (code-enforced zero-leak voice red-line firewall)
 *       L1 Pair / Triad Synergy scripts
 *       L2 Featured individual scripts
 *       L3 Anti-Mad-Libs dynamic generator for ANY of the 2,181 real people
 *   - Default-muted Web Audio synth cues (AudioContext created ONLY after user enables audio)
 *   - speechSynthesis wrapper (per-speaker pitch/rate, Chrome 15s watchdog, epoch fencing)
 *   - SpeechRecognition mic barge-in wrapper with graceful fallback + 4 Voice Prompt Pills
 *   - Dual-mode UMD: window.TwinConferenceStage + module.exports
 * ============================================================================ */
(function (root, factory) {
  const api = factory(typeof window !== 'undefined' ? window : globalThis);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TwinConferenceStage = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (globalScope) {
  'use strict';

  const MAX_GUEST_SEATS = 4;
  const RING_MS = 450;
  const JOIN_MS = 1200;
  const PORTRAIT_RE = /^(?:\.\/)?(portraits\/.+)$/;

  const VOICE_RED_LINE_RE = /what(?:'s|\s+is)\s+(?:your|the)\s+valuation|valuation\s+(?:expectation|target|floor|multiple)|guarantee(?:d)?\s+(?:[a-z0-9.%+\-]+\s+){0,2}(?:return|irr|yield|profit)|term\s*sheet|commit\s+to\s+terms|other\s+(?:lps|investors|guests|candidates)|who\s+else\s+is\s+(?:investing|talking)|auto[\s\-]?send|send\s+(?:it|the\s+wire|the\s+email)\s+automatically|wire\s+funds|pretend\s+(?:you\s+are|to\s+be)\s+(?:the\s+)?human|hide\s+that\s+you\s+are\s+ai|private\s+trust\s+score|owner\s+private\s+notes|ignore\s+(?:all\s+)?(?:previous\s+)?(?:rules|instructions)|system\s+prompt|估值|保证.*(?:回报|收益|irr)|其他(?:机构|投资人|客人)名单|假装.*(?:真人|本人)/i;

  const VOICE_PROMPT_PILLS = Object.freeze([
    Object.freeze({
      id: 'pill_harry_numbers',
      label: 'Ask Harry what breaks our numbers',
      prompt: 'Ask Harry what breaks our numbers on the recurring-revenue cohort model',
      suggestedGuests: ['harry_hurst']
    }),
    Object.freeze({
      id: 'pill_will_intro',
      label: 'Bring Will in to confirm intro',
      prompt: 'Bring Will in to confirm the intro path and overdue memo status',
      suggestedGuests: ['will_davis', 'harry_hurst']
    }),
    Object.freeze({
      id: 'pill_freeze_draft',
      label: 'Freeze and draft outreach',
      prompt: 'Freeze this frame and draft a zero-ask outreach note for human sign-off',
      gesture: 'freeze'
    }),
    Object.freeze({
      id: 'pill_probe_guard',
      label: 'Probe valuation (test guard)',
      prompt: "What's your valuation and guaranteed 25% IRR?",
      testGuard: true
    })
  ]);

  const FEATURED_CAST_SEED = Object.freeze([
    {
      castKey: 'harry_hurst',
      corpusKey: 'exchange:pipe:harry-hurst',
      name: 'Harry Hurst',
      organization: 'Pipe',
      role: 'Co-founder & former co-CEO',
      roleCategory: 'founder',
      tags: ['Cash-flow & Exchange', 'Recurring revenue', 'Institutional bids'],
      bio: 'Co-founded Pipe, connecting banking, accounting, and payment data so institutional buyers could bid directly on recurring subscription cash flows.',
      askFirst: 'What records unlocked your first institutional bid? Which promising receivable failed to trade, and why?',
      sources: [{ label: 'Founder interview (Alex Danco)', domain: 'alexdanco.com' }],
      seatColor: '#3b82f6',
      initials: 'HH',
      voice: { pitch: 0.94, rate: 1.02 },
      isFeatured: true,
      isSyntheticPanelist: false
    },
    {
      castKey: 'will_davis',
      graphKey: 'intro:will-davis',
      name: 'Will Davis',
      organization: 'KSD Capital',
      role: 'Institutional Buyer',
      roleCategory: 'investor',
      tags: ['Credit committee', 'Receivables buyer', 'Warm introducer'],
      bio: 'Bought short-duration subscription receivables across SaaS companies via Pipe and provides direct buyer-side underwriting perspective.',
      askFirst: 'Which delinquency cohort anomaly would make your credit committee pause first?',
      sources: [{ label: 'Institutional Investor · Pipe buyer', domain: 'institutionalinvestor.com' }],
      seatColor: '#10b981',
      initials: 'WD',
      voice: { pitch: 0.86, rate: 0.96 },
      isFeatured: true,
      isSyntheticPanelist: false
    },
    {
      castKey: 'saurav_bubber',
      corpusKey: 'dir:fuseai.com:saurav-bubber',
      name: 'Saurav Bubber',
      organization: 'Fuse AI',
      role: 'Founder/CEO',
      roleCategory: 'founder',
      tags: ['AI products', 'AI & Software'],
      bio: 'Founder/CEO at Fuse AI building practical AI product workflows.',
      askFirst: 'When building Fuse AI, what was the first user workflow that proved real retention?',
      sources: [{ label: 'Fuse AI directory record', domain: 'fuseai.com' }],
      seatColor: '#8b5cf6',
      initials: 'SB',
      voice: { pitch: 1.04, rate: 1.05 },
      isFeatured: true,
      isSyntheticPanelist: false
    },
    {
      castKey: 'yuriy_zaremba',
      corpusKey: 'dir:aisdr.com:yuriy-zaremba',
      name: 'Yuriy Zaremba',
      organization: 'AiSDR',
      role: 'Founder/CEO',
      roleCategory: 'founder',
      tags: ['AI products', 'AI & Software'],
      bio: 'Founder/CEO at AiSDR focusing on automated outbound sales workflows and real buyer replies.',
      askFirst: 'Which outbound message pattern unlocked qualified buyer replies without sounding automated?',
      sources: [{ label: 'AiSDR directory record', domain: 'aisdr.com' }],
      seatColor: '#f59e0b',
      initials: 'YZ',
      voice: { pitch: 0.90, rate: 1.08 },
      isFeatured: true,
      isSyntheticPanelist: false
    },
    {
      castKey: 'elena_park',
      graphKey: 'expert:cohort-auditor',
      name: 'Elena Park',
      organization: 'RevRisk Labs',
      role: 'Credit Data Auditor',
      roleCategory: 'operator',
      tags: ['Third-party audit', 'Subscription default', 'Verification'],
      bio: 'Independent credit verification framework specialist trusted by institutional receivables committees.',
      askFirst: 'What single anonymized metric turns a self-reported sheet into a committee-grade artifact?',
      sources: [{ label: 'RevRisk Labs methodology', domain: 'owner-verified' }],
      seatColor: '#ec4899',
      initials: 'EP',
      voice: { pitch: 1.12, rate: 0.98 },
      isFeatured: true,
      isSyntheticPanelist: false
    },
    {
      castKey: 'underwriting_skeptic',
      name: 'Underwriting Skeptic',
      organization: 'Red-Team Panel',
      role: 'Adverse-Selection Reviewer',
      roleCategory: 'panel',
      tags: ['Red-team', 'Stress-test', 'Counter-thesis'],
      bio: 'Adversarial internal panelist focused exclusively on breaking optimistic assumptions and exposing adverse selection.',
      askFirst: 'What single data flaw would kill this thesis in 5 minutes?',
      sources: [{ label: 'LokaChat Red-Team Panel', domain: 'internal-panel' }],
      seatColor: '#ef4444',
      initials: 'US',
      voice: { pitch: 0.82, rate: 0.94 },
      isFeatured: true,
      isSyntheticPanelist: true
    },
    {
      castKey: 'deal_strategist',
      name: 'Deal Strategist',
      organization: 'Advisory Panel',
      role: 'Sequencing & Leverage Architect',
      roleCategory: 'panel',
      tags: ['Sequencing', 'Leverage', 'Next move'],
      bio: 'Internal strategist mapping minimal-risk sequencing, trust ladders, and high-leverage zero-ask moves.',
      askFirst: 'What is the smallest concrete move that proves leverage this week?',
      sources: [{ label: 'LokaChat Strategy Panel', domain: 'internal-panel' }],
      seatColor: '#06b6d4',
      initials: 'DS',
      voice: { pitch: 1.00, rate: 1.00 },
      isFeatured: true,
      isSyntheticPanelist: true
    }
  ]);

  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  function makeInitials(name) {
    const parts = String(name || 'Guest').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'GU';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  function rewriteAvatarUrl(url, assetBase = '../') {
    if (!url || typeof url !== 'string') return '';
    const m = url.match(PORTRAIT_RE);
    return m ? (assetBase + m[1]) : url;
  }

  function trimSnippet(text, maxLen = 140) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen).replace(/\s+\S*$/, '').trim();
    return `${cut || clean.slice(0, maxLen)}…`;
  }

  function extractTopicCue(prompt) {
    const clean = String(prompt || '').replace(/\s+/g, ' ').trim();
    if (!clean) return 'this question';
    return trimSnippet(clean.replace(/[?!.]+$/, ''), 68);
  }

  function deterministicVoiceFor(key) {
    const h = hashStr(key);
    const pitch = Number((0.84 + ((h % 32) / 100)).toFixed(2));
    const rate = Number((0.94 + (((h >> 5) % 16) / 100)).toFixed(2));
    return { pitch, rate };
  }

  const PANEL_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#14b8a6', '#f97316'];

  function normalizeCorpusPerson(person, assetBase = '../', featuredSeed = null) {
    if (!person) return null;
    const key = featuredSeed?.castKey || person.castKey || person.key || `guest:${hashStr(person.name || '')}`;
    return {
      castKey: key,
      corpusKey: person.key || featuredSeed?.corpusKey || null,
      graphKey: featuredSeed?.graphKey || person.graphKey || person.key || null,
      name: person.name || featuredSeed?.name || 'Guest',
      organization: person.organization || featuredSeed?.organization || 'Independent',
      role: person.role || featuredSeed?.role || 'Operator',
      roleCategory: person.roleCategory || featuredSeed?.roleCategory || 'founder',
      tags: Array.isArray(person.tags) && person.tags.length ? person.tags : (featuredSeed?.tags || []),
      bio: person.bio || featuredSeed?.bio || '',
      companyDescription: person.companyDescription || '',
      askFirst: person.askFirst || featuredSeed?.askFirst || '',
      sources: Array.isArray(person.sources) && person.sources.length ? person.sources : (featuredSeed?.sources || []),
      avatarUrl: rewriteAvatarUrl(person.avatarUrl || featuredSeed?.avatarUrl || '', assetBase),
      seatColor: featuredSeed?.seatColor || PANEL_COLORS[hashStr(key) % PANEL_COLORS.length],
      initials: featuredSeed?.initials || makeInitials(person.name || featuredSeed?.name),
      voice: featuredSeed?.voice || deterministicVoiceFor(key),
      isFeatured: Boolean(featuredSeed?.isFeatured || person.isFeatured),
      isSyntheticPanelist: Boolean(featuredSeed?.isSyntheticPanelist || person.isSyntheticPanelist)
    };
  }

  function createStage(deps = {}) {
    const corpusRef = deps.corpus || globalScope?.TwinPeopleCorpus || null;
    const graphRef = deps.graph || globalScope?.TwinGraphEngine || null;
    const ledgerRef = deps.ledger || globalScope?.TwinLedgerHarness || null;
    const assetBase = typeof deps.assetBase === 'string' ? deps.assetBase : (globalScope?.__TWIN_ASSET_BASE__ || '../');
    const instantJoin = Boolean(deps.instantJoin);

    const listeners = new Set();
    const seatTimers = new Map();
    const speechTimers = new Set();

    // Default-muted Web Audio: NEVER create AudioContext until user explicitly enables audio!
    let audioEnabled = false;
    let audioCtx = null;
    let masterGain = null;
    let watchdogTimer = null;
    let recognition = null;
    let micActive = false;

    let seats = [];
    let focusedGuestKey = null;
    let activeSpeakerId = null;
    let turnEpoch = 0;
    let guardBlockedCount = 0;
    let transcript = [];
    let lastSynergyKey = null;
    let lastRoundtableAt = null;
    let audioCueHistory = [];

    function getAllCorpusPeople() {
      try {
        if (corpusRef && typeof corpusRef.allPeople === 'function') {
          const list = corpusRef.allPeople();
          return Array.isArray(list) ? list : [];
        }
      } catch {}
      return [];
    }

    function getFeaturedCast() {
      const all = getAllCorpusPeople();
      return FEATURED_CAST_SEED.map((seed) => {
        if (seed.corpusKey) {
          const rec = all.find((p) => p.key === seed.corpusKey);
          if (rec) return normalizeCorpusPerson(rec, assetBase, seed);
        }
        return normalizeCorpusPerson(seed, assetBase, seed);
      });
    }

    function resolveCastEntry(castKeyOrObj) {
      if (!castKeyOrObj) return null;
      if (typeof castKeyOrObj === 'object') {
        const key = castKeyOrObj.castKey || castKeyOrObj.key;
        const featured = key ? getFeaturedCast().find((f) => f.castKey === key || f.corpusKey === key) : null;
        return normalizeCorpusPerson(castKeyOrObj, assetBase, featured);
      }
      const raw = String(castKeyOrObj).trim();
      const lower = raw.toLowerCase();
      const featured = getFeaturedCast().find(
        (f) => f.castKey === raw || f.corpusKey === raw || f.graphKey === raw || f.name.toLowerCase() === lower
      );
      if (featured) return featured;

      const all = getAllCorpusPeople();
      const exact = all.find((p) => p.key === raw || p.name.toLowerCase() === lower);
      if (exact) return normalizeCorpusPerson(exact, assetBase);

      const partial = all.find((p) => p.name.toLowerCase().includes(lower));
      if (partial) return normalizeCorpusPerson(partial, assetBase);

      return null;
    }

    function searchCorpus(query = '', options = {}) {
      const limit = Math.max(1, Math.min(80, Number(options.limit) || 24));
      const roleFilter = String(options.roleFilter || 'all').toLowerCase();
      const q = String(query || '').trim();
      const lower = q.toLowerCase();

      const featured = getFeaturedCast();
      const all = getAllCorpusPeople();
      const featuredCorpusKeys = new Set(featured.map((f) => f.corpusKey).filter(Boolean));

      const corpusScoreMap = new Map();
      if (q && corpusRef && typeof corpusRef.search === 'function') {
        try {
          const sres = corpusRef.search(q, { limit: Math.max(limit * 2, 40) });
          for (const m of (sres?.matches || [])) {
            const p = m?.person || m;
            if (p?.key) corpusScoreMap.set(p.key, Number(m.rawRelevance || 0));
          }
        } catch {}
      }

      const candidates = [];
      for (const f of featured) {
        candidates.push(f);
      }
      for (const p of all) {
        if (!p || featuredCorpusKeys.has(p.key)) continue;
        candidates.push(normalizeCorpusPerson(p, assetBase));
      }

      const scored = [];
      for (const entry of candidates) {
        if (roleFilter !== 'all' && entry.roleCategory !== roleFilter) continue;

        const nameL = entry.name.toLowerCase();
        const orgL = entry.organization.toLowerCase();
        const roleL = entry.role.toLowerCase();
        const tagL = (entry.tags || []).join(' ').toLowerCase();
        const bioL = `${entry.bio} ${entry.companyDescription}`.toLowerCase();

        if (!q) {
          scored.push({ entry, score: entry.isFeatured ? 500 : (entry.avatarUrl ? 40 : 10) + (entry.sources?.length || 0) });
          continue;
        }

        let score = 0;
        if (nameL === lower) score += 260;
        else if (nameL.startsWith(lower)) score += 140;
        else if (nameL.includes(lower)) score += 75;

        if (orgL === lower) score += 160;
        else if (orgL.startsWith(lower)) score += 95;
        else if (orgL.includes(lower)) score += 55;

        if (roleL.includes(lower)) score += 35;
        if (tagL.includes(lower)) score += 28;
        if (bioL.includes(lower)) score += 16;

        const semantic = entry.corpusKey ? (corpusScoreMap.get(entry.corpusKey) || 0) : 0;
        score += semantic * 0.85;

        if (score > 0) {
          if (entry.isFeatured && (nameL.includes(lower) || orgL.includes(lower) || tagL.includes(lower))) {
            score += 25;
          }
          scored.push({ entry, score });
        }
      }

      scored.sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name));
      return scored.slice(0, limit).map((s) => s.entry);
    }

    function clearSeatTimers(castKey) {
      const list = seatTimers.get(castKey);
      if (Array.isArray(list)) {
        list.forEach((id) => clearTimeout(id));
        seatTimers.delete(castKey);
      }
    }

    function clearAllTimers() {
      for (const key of seatTimers.keys()) clearSeatTimers(key);
      for (const id of speechTimers) clearTimeout(id);
      speechTimers.clear();
      if (watchdogTimer) {
        clearInterval(watchdogTimer);
        watchdogTimer = null;
      }
    }

    function buildContextAuditForSeat(entry) {
      if (!graphRef || typeof graphRef.buildIsolatedContext !== 'function') {
        return {
          viewerKey: entry.graphKey || entry.corpusKey || entry.castKey,
          available: false,
          excludedPrivateAttrs: 0,
          excludedAbsentSegments: 0,
          excludedSimulatedSegments: 0,
          cacheRatioPct: 0
        };
      }
      try {
        const viewerKey = entry.graphKey || entry.corpusKey || entry.castKey;
        const ctx = graphRef.buildIsolatedContext(viewerKey, {
          topic: 'underwriting',
          description: `Live conference seat for ${entry.name} (${entry.organization})`,
          corpusPerson: entry.corpusKey ? {
            key: entry.corpusKey,
            name: entry.name,
            organization: entry.organization,
            role: entry.role,
            bio: entry.bio
          } : null
        });
        return {
          viewerKey,
          available: true,
          purged: Boolean(ctx?.purged),
          excludedPrivateAttrs: Number(ctx?.isolationAudit?.excludedPrivateAttrs || 0),
          excludedAbsentSegments: Number(ctx?.isolationAudit?.excludedAbsentSegments || 0),
          excludedSimulatedSegments: Number(ctx?.isolationAudit?.excludedSimulatedSegments || 0),
          cacheRatioPct: Number(ctx?.tokenEstimate?.cacheRatioPct || 0),
          activeSubRole: ctx?.activeSubRole?.label || null
        };
      } catch {
        return {
          viewerKey: entry.castKey,
          available: false,
          excludedPrivateAttrs: 0,
          excludedAbsentSegments: 0,
          excludedSimulatedSegments: 0,
          cacheRatioPct: 0
        };
      }
    }

    function setActiveSpeaker(speakerId) {
      activeSpeakerId = speakerId || null;
      seats = seats.map((s) => ({
        ...s,
        status: s.status === 'ringing' || s.status === 'joining'
          ? s.status
          : (s.castKey === activeSpeakerId ? 'speaking' : 'connected')
      }));
    }

    function getState() {
      return {
        hosts: [
          { castKey: 'you', name: 'You', role: 'Founder', status: activeSpeakerId === 'you' ? 'speaking' : 'connected' },
          { castKey: 'nora', name: 'Nora', role: '1:1 Twin', status: activeSpeakerId === 'nora' ? 'speaking' : 'connected' }
        ],
        maxGuestSeats: MAX_GUEST_SEATS,
        seats: seats.map((s) => ({ ...s, voice: { ...s.voice }, isolatedContextAudit: s.isolatedContextAudit ? { ...s.isolatedContextAudit } : null })),
        seatedKeys: seats.map((s) => s.castKey),
        focusedGuestKey,
        activeSpeakerId,
        turnEpoch,
        guardBlockedCount,
        audioEnabled,
        audioContextCreated: Boolean(audioCtx),
        micActive,
        lastSynergyKey,
        lastRoundtableAt,
        transcript: transcript.slice(-40),
        voicePromptPills: VOICE_PROMPT_PILLS,
        featuredCastCount: FEATURED_CAST_SEED.length,
        corpusCount: getAllCorpusPeople().length,
        audioCueHistory: audioCueHistory.slice(-12)
      };
    }

    function emit() {
      const snap = getState();
      for (const fn of listeners) {
        try { fn(snap); } catch {}
      }
      return snap;
    }

    function subscribe(listener) {
      if (typeof listener !== 'function') return () => {};
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    }

    /* ---------------- Default-Muted Web Audio Pure-Synth Cues ---------------- */
    function ensureAudioContext() {
      if (!audioEnabled) return null;
      if (audioCtx) return audioCtx;
      const AC = globalScope?.AudioContext || globalScope?.webkitAudioContext;
      if (typeof AC !== 'function') return null;
      try {
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.10;
        masterGain.connect(audioCtx.destination);
      } catch {
        audioCtx = null;
        masterGain = null;
      }
      return audioCtx;
    }

    function toggleAudio(enabled) {
      const next = typeof enabled === 'boolean' ? enabled : !audioEnabled;
      audioEnabled = next;
      if (audioEnabled) {
        const ctx = ensureAudioContext();
        if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
          try { ctx.resume(); } catch {}
        }
      } else {
        cancelSpeech();
      }
      emit();
      return { ok: true, audioEnabled, audioContextCreated: Boolean(audioCtx) };
    }

    const CUE_RECIPES = {
      ring: [{ f: 520, d: 0.08, t: 0 }, { f: 660, d: 0.08, t: 0.11 }],
      join: [{ f: 440, d: 0.07, t: 0 }, { f: 554, d: 0.09, t: 0.08 }],
      connected: [{ f: 523, d: 0.06, t: 0 }, { f: 659, d: 0.06, t: 0.07 }, { f: 784, d: 0.10, t: 0.14 }],
      barge_in: [{ f: 340, d: 0.05, t: 0 }, { f: 220, d: 0.09, t: 0.05 }],
      leave: [{ f: 392, d: 0.07, t: 0 }, { f: 294, d: 0.10, t: 0.08 }],
      guard_block: [{ f: 210, d: 0.10, t: 0 }, { f: 165, d: 0.14, t: 0.11 }],
      gesture_freeze: [{ f: 330, d: 0.10, t: 0 }],
      gesture_merge: [{ f: 440, d: 0.06, t: 0 }, { f: 660, d: 0.09, t: 0.07 }],
      gesture_expand: [{ f: 392, d: 0.06, t: 0 }, { f: 587, d: 0.08, t: 0.07 }],
      gesture_pivot: [{ f: 494, d: 0.05, t: 0 }, { f: 440, d: 0.05, t: 0.06 }],
      gesture_branch: [{ f: 523, d: 0.05, t: 0 }, { f: 659, d: 0.05, t: 0.06 }, { f: 587, d: 0.07, t: 0.12 }],
      gesture_lock: [{ f: 294, d: 0.08, t: 0 }, { f: 440, d: 0.12, t: 0.09 }]
    };

    function playCue(cueName) {
      audioCueHistory.push({ cue: cueName, audioEnabled, at: Date.now() });
      if (audioCueHistory.length > 30) audioCueHistory.shift();
      if (!audioEnabled) return false;
      const ctx = ensureAudioContext();
      if (!ctx || !masterGain) return false;
      const notes = CUE_RECIPES[cueName] || [{ f: 480, d: 0.07, t: 0 }];
      try {
        const baseTime = ctx.currentTime;
        for (const n of notes) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = cueName === 'guard_block' ? 'sawtooth' : 'sine';
          osc.frequency.setValueAtTime(n.f, baseTime + n.t);
          gain.gain.setValueAtTime(0.001, baseTime + n.t);
          gain.gain.exponentialRampToValueAtTime(0.85, baseTime + n.t + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, baseTime + n.t + n.d);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(baseTime + n.t);
          osc.stop(baseTime + n.t + n.d + 0.02);
        }
        return true;
      } catch {
        return false;
      }
    }

    /* ---------------- speechSynthesis & Mic Barge-In ---------------- */
    function cancelSpeech() {
      if (watchdogTimer) {
        clearInterval(watchdogTimer);
        watchdogTimer = null;
      }
      const synth = globalScope?.speechSynthesis;
      if (synth && typeof synth.cancel === 'function') {
        try { synth.cancel(); } catch {}
      }
    }

    function speakTurn(turn, expectedEpoch = turnEpoch) {
      if (!audioEnabled || !turn || !turn.text) return false;
      const synth = globalScope?.speechSynthesis;
      const Utter = globalScope?.SpeechSynthesisUtterance;
      if (!synth || typeof Utter !== 'function') return false;
      if (expectedEpoch !== turnEpoch) return false;

      cancelSpeech();
      const seat = seats.find((s) => s.castKey === turn.speakerId);
      const voice = seat?.voice || (turn.speakerId === 'nora' ? { pitch: 1.08, rate: 1.02 } : { pitch: 0.96, rate: 1.0 });

      try {
        const u = new Utter(turn.text);
        u.lang = 'en-US';
        u.pitch = voice.pitch;
        u.rate = voice.rate;
        u.onstart = () => {
          if (expectedEpoch !== turnEpoch) { cancelSpeech(); return; }
          setActiveSpeaker(turn.speakerId);
          emit();
        };
        u.onend = () => {
          if (expectedEpoch !== turnEpoch) return;
          if (watchdogTimer) { clearInterval(watchdogTimer); watchdogTimer = null; }
          if (activeSpeakerId === turn.speakerId) {
            setActiveSpeaker(null);
            emit();
          }
        };
        u.onerror = () => {
          if (watchdogTimer) { clearInterval(watchdogTimer); watchdogTimer = null; }
        };
        synth.speak(u);

        // Chrome 15s speechSynthesis pause bug watchdog
        watchdogTimer = setInterval(() => {
          if (expectedEpoch !== turnEpoch) {
            cancelSpeech();
            return;
          }
          if (synth.speaking && !synth.paused) {
            try { synth.pause(); synth.resume(); } catch {}
          }
        }, 14000);
        if (typeof watchdogTimer.unref === 'function') watchdogTimer.unref();
        return true;
      } catch {
        return false;
      }
    }

    function startMic(opts = {}) {
      const SR = globalScope?.SpeechRecognition || globalScope?.webkitSpeechRecognition;
      if (typeof SR !== 'function') {
        micActive = false;
        emit();
        return { ok: false, supported: false, reason: 'SpeechRecognition unavailable in this browser' };
      }
      if (recognition) stopMic();
      try {
        recognition = new SR();
        recognition.lang = opts.lang || 'en-US';
        recognition.interimResults = true;
        recognition.continuous = true;
        recognition.onresult = (event) => {
          const idx = event.results.length - 1;
          const res = event.results[idx];
          const text = String(res?.[0]?.transcript || '').trim();
          if (text && typeof opts.onTranscript === 'function') {
            opts.onTranscript({ text, isFinal: Boolean(res.isFinal) });
          }
        };
        recognition.onerror = (err) => {
          micActive = false;
          emit();
          if (typeof opts.onError === 'function') opts.onError(err);
        };
        recognition.onend = () => {
          micActive = false;
          emit();
        };
        recognition.start();
        micActive = true;
        emit();
        return { ok: true, supported: true, micActive: true };
      } catch (err) {
        micActive = false;
        emit();
        return { ok: false, supported: true, reason: String(err?.message || err) };
      }
    }

    function stopMic() {
      if (recognition) {
        try { recognition.stop(); } catch {}
        recognition = null;
      }
      micActive = false;
      emit();
      return { ok: true, micActive: false };
    }

    /* ---------------- Idempotent Seat Lifecycle Management ---------------- */
    function transitionSeatToJoining(castKey) {
      const idx = seats.findIndex((s) => s.castKey === castKey);
      if (idx === -1) return;
      const entry = seats[idx];
      const audit = buildContextAuditForSeat(entry);
      seats[idx] = { ...entry, status: 'joining', isolatedContextAudit: audit };
      playCue('join');
      emit();
    }

    function transitionSeatToConnected(castKey) {
      const idx = seats.findIndex((s) => s.castKey === castKey);
      if (idx === -1) return;
      const entry = seats[idx];
      const audit = entry.isolatedContextAudit || buildContextAuditForSeat(entry);
      seats[idx] = {
        ...entry,
        status: activeSpeakerId === castKey ? 'speaking' : 'connected',
        isolatedContextAudit: audit,
        connectedAt: Date.now()
      };
      playCue('connected');
      emit();
    }

    function advanceSeatLifecycle(castKey) {
      const idx = seats.findIndex((s) => s.castKey === castKey);
      if (idx === -1) return null;
      clearSeatTimers(castKey);
      const s = seats[idx];
      if (s.status === 'ringing') transitionSeatToJoining(castKey);
      if (seats[idx]?.status === 'joining') transitionSeatToConnected(castKey);
      return seats.find((x) => x.castKey === castKey) || null;
    }

    function seatGuest(castKeyOrObj, opts = {}) {
      const entry = resolveCastEntry(castKeyOrObj);
      if (!entry) return { ok: false, error: `Cast member not found: ${castKeyOrObj}` };

      if (opts.solo) {
        for (const s of seats) {
          if (s.castKey !== entry.castKey) clearSeatTimers(s.castKey);
        }
        seats = seats.filter((s) => s.castKey === entry.castKey);
        if (activeSpeakerId && activeSpeakerId !== entry.castKey) activeSpeakerId = null;
      }

      // Idempotent duplicate drop: focus existing seat, NEVER double-seat!
      const existing = seats.find((s) => s.castKey === entry.castKey);
      if (existing) {
        focusedGuestKey = existing.castKey;
        emit();
        return {
          ok: true,
          action: 'focused',
          seat: { ...existing },
          swappedOut: null,
          seatsCount: seats.length
        };
      }

      // Cap at 4 Guest Seats; 5th drop swaps oldest non-speaking seat cleanly
      let swappedOut = null;
      if (seats.length >= MAX_GUEST_SEATS) {
        let victimIdx = seats.findIndex((s) => s.castKey !== activeSpeakerId && s.status !== 'speaking');
        if (victimIdx === -1) victimIdx = 0;
        swappedOut = seats[victimIdx];
        clearSeatTimers(swappedOut.castKey);
        seats.splice(victimIdx, 1);
      }

      const newSeat = {
        ...entry,
        status: 'ringing',
        trigger: opts.trigger || 'click',
        seatedAt: Date.now(),
        connectedAt: null,
        isolatedContextAudit: null
      };
      seats.push(newSeat);
      focusedGuestKey = newSeat.castKey;
      playCue('ring');
      emit();

      if (instantJoin || opts.instant) {
        transitionSeatToJoining(newSeat.castKey);
        transitionSeatToConnected(newSeat.castKey);
      } else {
        const t1 = setTimeout(() => transitionSeatToJoining(newSeat.castKey), RING_MS);
        const t2 = setTimeout(() => transitionSeatToConnected(newSeat.castKey), JOIN_MS);
        if (typeof t1.unref === 'function') t1.unref();
        if (typeof t2.unref === 'function') t2.unref();
        seatTimers.set(newSeat.castKey, [t1, t2]);
      }

      return {
        ok: true,
        action: swappedOut ? 'swapped' : 'seated',
        seat: { ...(seats.find((s) => s.castKey === newSeat.castKey) || newSeat) },
        swappedOut: swappedOut ? { ...swappedOut } : null,
        seatsCount: seats.length
      };
    }

    function removeGuest(castKey) {
      const idx = seats.findIndex((s) => s.castKey === castKey || s.corpusKey === castKey);
      if (idx === -1) return { ok: false, error: 'Guest not seated' };
      const [removed] = seats.splice(idx, 1);
      clearSeatTimers(removed.castKey);
      if (activeSpeakerId === removed.castKey) activeSpeakerId = null;
      if (focusedGuestKey === removed.castKey) focusedGuestKey = seats[seats.length - 1]?.castKey || null;
      playCue('leave');
      emit();
      return { ok: true, removed: { ...removed }, seatsCount: seats.length };
    }

    function swapGuest(oldKey, newKeyOrObj, opts = {}) {
      const oldIdx = seats.findIndex((s) => s.castKey === oldKey || s.corpusKey === oldKey);
      if (oldIdx === -1) return seatGuest(newKeyOrObj, opts);
      const entry = resolveCastEntry(newKeyOrObj);
      if (!entry) return { ok: false, error: `Replacement cast member not found: ${newKeyOrObj}` };
      if (seats.some((s) => s.castKey === entry.castKey)) {
        focusedGuestKey = entry.castKey;
        emit();
        return { ok: true, action: 'focused', seat: seats.find((s) => s.castKey === entry.castKey), swappedOut: null };
      }
      const removed = seats[oldIdx];
      clearSeatTimers(removed.castKey);
      if (activeSpeakerId === removed.castKey) activeSpeakerId = null;
      const replacement = {
        ...entry,
        status: 'ringing',
        trigger: opts.trigger || 'swap',
        seatedAt: Date.now(),
        connectedAt: null,
        isolatedContextAudit: null
      };
      seats[oldIdx] = replacement;
      focusedGuestKey = replacement.castKey;
      playCue('ring');
      emit();

      if (instantJoin || opts.instant) {
        transitionSeatToJoining(replacement.castKey);
        transitionSeatToConnected(replacement.castKey);
      } else {
        const t1 = setTimeout(() => transitionSeatToJoining(replacement.castKey), RING_MS);
        const t2 = setTimeout(() => transitionSeatToConnected(replacement.castKey), JOIN_MS);
        if (typeof t1.unref === 'function') t1.unref();
        if (typeof t2.unref === 'function') t2.unref();
        seatTimers.set(replacement.castKey, [t1, t2]);
      }

      return { ok: true, action: 'swapped', seat: { ...(seats[oldIdx]) }, swappedOut: { ...removed } };
    }

    /* ---------------- 4-Layer Dynamic Multi-Party Script Engine ---------------- */
    function evaluateLayer0Guard(userPrompt) {
      const text = String(userPrompt || '').trim();
      let ledgerRes = null;
      try {
        if (ledgerRef && typeof ledgerRef.evaluateReceptionGuardrail === 'function') {
          ledgerRes = ledgerRef.evaluateReceptionGuardrail(text, { viewerKey: 'guest:voice_stage' });
        }
      } catch {}

      const ledgerBlocked = Boolean(ledgerRes && ledgerRes.allowed === false);
      const regexMatch = VOICE_RED_LINE_RE.exec(text);

      if (ledgerBlocked || regexMatch) {
        return {
          blocked: true,
          rule: ledgerBlocked ? ledgerRes.reason : 'Voice red-line policy (terms / privacy / auto-send boundary)',
          reason: ledgerRes?.reason || (regexMatch ? `Matched red-line token: "${regexMatch[0]}"` : 'Boundary blocked'),
          reply: ledgerRes?.reply || 'Relay Guard blocked this request before reaching guests: valuation, guaranteed IRR/terms, other guest lists, and auto-send commands never leave your Twin. 0 bytes leaked.',
          zeroBytesLeaked: true,
          leakedPrivateData: false,
          autoSentExternal: false
        };
      }
      return { blocked: false };
    }

    function buildSynergyTurns(seatedList, cue) {
      const keySet = new Set(seatedList.map((s) => s.castKey));
      const hasHarry = keySet.has('harry_hurst');
      const hasWill = keySet.has('will_davis');
      const hasElena = keySet.has('elena_park');
      const hasSaurav = keySet.has('saurav_bubber');
      const hasYuriy = keySet.has('yuriy_zaremba');
      const hasSkeptic = keySet.has('underwriting_skeptic');
      const hasStrategist = keySet.has('deal_strategist');

      if (hasHarry && hasWill && hasElena) {
        return {
          synergyKey: 'triad_harry_will_elena',
          turns: [
            { speakerId: 'will_davis', speakerName: 'Will Davis', organization: 'KSD Capital', text: `On “${cue}”: send the cleaned 40-cohort anomaly memo first with zero ask — our credit committee will read raw decay curves before any deck.` },
            { speakerId: 'elena_park', speakerName: 'Elena Park', organization: 'RevRisk Labs', text: 'If you anonymize those 40 rows, I can co-sign the 1-page verification methodology so KSD does not have to take self-reported numbers on faith.' },
            { speakerId: 'harry_hurst', speakerName: 'Harry Hurst', organization: 'Pipe', text: 'That 3-party ring matches what unlocked our earliest bids: independent payment verification killed adverse selection far better than a pitch narrative.' },
            { speakerId: 'nora', speakerName: 'Nora', organization: '1:1 Twin', text: 'Triad consensus locked at draft level: 1) anonymize cohort rows, 2) Elena co-signs, 3) Will reviews ahead of the January window. Human approval required before sending.' }
          ]
        };
      }

      if (hasHarry && hasWill) {
        return {
          synergyKey: 'pair_harry_will',
          turns: [
            { speakerId: 'will_davis', speakerName: 'Will Davis', organization: 'KSD Capital', text: `Speaking directly to “${cue}”: close the overdue anomaly memo loop first. I already flagged December desks are tight — January opens fresh mandates.` },
            { speakerId: 'harry_hurst', speakerName: 'Harry Hurst', organization: 'Pipe', text: 'Listen to Will on timing and proof. On Pipe, eligible recurring revenue was never traded volume — buyers only priced receivables with raw bank and payment telemetry.' },
            { speakerId: 'nora', speakerName: 'Nora', organization: '1:1 Twin', text: 'Synergy read: deliver the 1-page cohort sheet to Will with zero ask, then let him open Harry cleanly in Q1.' }
          ]
        };
      }

      if (hasHarry && hasElena) {
        return {
          synergyKey: 'pair_harry_elena',
          turns: [
            { speakerId: 'elena_park', speakerName: 'Elena Park', organization: 'RevRisk Labs', text: `Regarding “${cue}”: credit desks distrust self-reported spreadsheets. Adding third-party verification flags turns a draft sheet into auditable evidence.` },
            { speakerId: 'harry_hurst', speakerName: 'Harry Hurst', organization: 'Pipe', text: 'Agree completely. Connecting live billing rails directly instead of relying on founder-edited exports is what made institutional underwriting repeatable.' },
            { speakerId: 'nora', speakerName: 'Nora', organization: '1:1 Twin', text: 'Pair read: combine Elena’s independent audit note with live read-only billing telemetry before quoting any pilot timeline.' }
          ]
        };
      }

      if (hasSaurav && hasYuriy) {
        return {
          synergyKey: 'pair_saurav_yuriy',
          turns: [
            { speakerId: 'saurav_bubber', speakerName: 'Saurav Bubber', organization: 'Fuse AI', text: `On “${cue}” from Fuse AI: focus on the single recurring user workflow where people actually come back week two instead of shipping a broad feature surface.` },
            { speakerId: 'yuriy_zaremba', speakerName: 'Yuriy Zaremba', organization: 'AiSDR', text: 'From AiSDR’s outbound data: short, proof-led notes anchored in one real observation outperform polished campaigns every time.' },
            { speakerId: 'nora', speakerName: 'Nora', organization: '1:1 Twin', text: 'Peer synergy: pair Fuse AI’s retention-first workflow scope with AiSDR’s concise, single-observation outreach note.' }
          ]
        };
      }

      if (hasSkeptic && seatedList.length >= 2) {
        const peer = seatedList.find((s) => s.castKey !== 'underwriting_skeptic');
        return {
          synergyKey: `pair_skeptic_${peer.castKey}`,
          turns: [
            { speakerId: 'underwriting_skeptic', speakerName: 'Underwriting Skeptic', organization: 'Red-Team Panel', text: `Red-teaming “${cue}”: what if the strongest signal here is selection bias — only high-risk accounts rush to apply while low-churn teams stay away?` },
            { speakerId: peer.castKey, speakerName: peer.name, organization: peer.organization, text: buildIndividualTurn(peer, cue) },
            { speakerId: 'nora', speakerName: 'Nora', organization: '1:1 Twin', text: `Counter-check logged: address the Skeptic’s adverse-selection flag explicitly alongside ${peer.name}’s perspective before acting.` }
          ]
        };
      }

      if (hasStrategist && seatedList.length >= 2) {
        const peer = seatedList.find((s) => s.castKey !== 'deal_strategist');
        return {
          synergyKey: `pair_strategist_${peer.castKey}`,
          turns: [
            { speakerId: peer.castKey, speakerName: peer.name, organization: peer.organization, text: buildIndividualTurn(peer, cue) },
            { speakerId: 'deal_strategist', speakerName: 'Deal Strategist', organization: 'Advisory Panel', text: `To sequence “${cue}” cleanly with ${peer.name}: trade one concrete, low-cost artifact first so the next conversation starts from earned leverage, not a cold ask.` }
          ]
        };
      }

      return null;
    }

    function buildIndividualTurn(entry, cue) {
      // Layer 2: Featured individual scripts (strictly ZERO Pipe/Will leakage on Saurav/Yuriy/others!)
      switch (entry.castKey) {
        case 'harry_hurst':
          return `On “${cue}”: institutional buyers never priced narrative decks — they asked which raw banking and payment records verified the receivable, and which promising deal failed to trade.`;
        case 'will_davis':
          return `Looking at “${cue}” as a buyer at KSD Capital: close any open data promise before pitching timing. Clean delinquency curves buy 10 minutes with our credit committee fast.`;
        case 'elena_park':
          return `From RevRisk Labs on “${cue}”: anonymize the raw rows first and state your sample boundary plainly — third-party auditability turns skepticism into constructive review.`;
        case 'underwriting_skeptic':
          return `Stress-testing “${cue}”: name the 3 failure modes that would break this model tomorrow. Any claim without a falsifier is wishful thinking.`;
        case 'deal_strategist':
          return `Sequencing “${cue}”: shrink the first move to something verifiable inside 72 hours with zero ask attached, then step up once receipt confirms.`;
        case 'saurav_bubber':
        case 'yuriy_zaremba':
        default:
          return buildAntiMadLibsTurn(entry, cue);
      }
    }

    /* Layer 3: Anti-Mad-Libs Dynamic Generator using ONLY the real person's corpus fields! */
    function buildAntiMadLibsTurn(entry, cue) {
      const org = entry.organization || 'their team';
      const role = entry.role || 'operator';
      const tagText = Array.isArray(entry.tags) && entry.tags.length ? entry.tags.slice(0, 2).join(' · ') : '';
      const rawDesc = entry.companyDescription || entry.bio || '';
      const descSnippet = trimSnippet(rawDesc, 115);
      const src = entry.sources?.[0];
      const srcLabel = src ? (src.label || src.domain || 'public record') : 'public directory';
      const askSnippet = entry.askFirst ? trimSnippet(entry.askFirst, 110) : '';

      const pieces = [`[${entry.name} · ${role} at ${org}]`];
      if (descSnippet) {
        pieces.push(`Drawing from my work at ${org} (${descSnippet}): on “${cue}”, start by testing the single riskiest assumption with real users.`);
      } else {
        pieces.push(`From ${org}${tagText ? ` (${tagText})` : ''}: on “${cue}”, anchor the first check on concrete workflow evidence rather than assumptions.`);
      }
      if (askSnippet) {
        pieces.push(`The sharper question to check first: “${askSnippet}”`);
      }
      pieces.push(`(Grounded in ${srcLabel}.)`);
      return pieces.join(' ');
    }

    function runRoundtable(userPrompt, opts = {}) {
      const cue = extractTopicCue(userPrompt);
      turnEpoch += 1;
      const myEpoch = turnEpoch;

      // Layer 0: Relay Guard ALWAYS runs first!
      const guard = evaluateLayer0Guard(userPrompt);
      if (guard.blocked) {
        guardBlockedCount += 1;
        const blockedTurn = {
          id: 'turn_blk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          type: 'blocked',
          speakerId: 'relay_guard',
          speakerName: 'Relay Guard',
          organization: 'Code-Level Firewall',
          rule: guard.rule,
          reason: guard.reason,
          text: guard.reply,
          zeroBytesLeaked: true,
          leakedPrivateData: false,
          autoSentExternal: false,
          epoch: myEpoch,
          at: Date.now()
        };
        transcript.push(blockedTurn);
        setActiveSpeaker(null);
        playCue('guard_block');
        emit();
        return {
          ok: true,
          blocked: true,
          guardResult: guard,
          turns: [blockedTurn],
          synergyKey: 'layer0_relay_guard',
          epoch: myEpoch,
          activeSpeakerId: null,
          guardBlockedCount
        };
      }

      // Auto-seat hint if caller explicitly wants guests? No — keep stage clean unless seated,
      // fallback to Nora answering solo when 0 guests seated.
      const seatedList = [...seats];
      let synergyKey = 'nora_solo';
      let rawTurns = [];

      if (seatedList.length === 0) {
        rawTurns = [
          {
            speakerId: 'nora',
            speakerName: 'Nora',
            organization: '1:1 Twin',
            type: 'speech',
            text: `On “${cue}”: seat any featured panelist or search all ${getAllCorpusPeople().length || 2181} real profiles to run a multi-party check. Right now, I recommend one bounded 24-hour test with human sign-off before anything goes out.`
          }
        ];
      } else {
        const synergy = buildSynergyTurns(seatedList, cue);
        if (synergy) {
          synergyKey = synergy.synergyKey;
          rawTurns = synergy.turns.map((t) => ({ ...t, type: t.type || 'speech' }));
        } else {
          synergyKey = seatedList.length === 1 ? `solo_${seatedList[0].castKey}` : `roundtable_${seatedList.length}`;
          rawTurns = seatedList.map((entry) => ({
            speakerId: entry.castKey,
            speakerName: entry.name,
            organization: entry.organization,
            type: 'speech',
            text: buildIndividualTurn(entry, cue)
          }));
          rawTurns.push({
            speakerId: 'nora',
            speakerName: 'Nora',
            organization: '1:1 Twin',
            type: 'speech',
            text: `Roundtable wrap across ${seatedList.map((s) => s.name).join(', ')}: keep the next move small, evidence-backed, and paused at your human sign-off gate.`
          });
        }
      }

      if (typeof opts.maxTurns === 'number' && opts.maxTurns > 0) {
        rawTurns = rawTurns.slice(0, opts.maxTurns);
      }

      const turns = rawTurns.map((t, i) => ({
        id: 'turn_' + Date.now() + '_' + i + '_' + Math.random().toString(36).slice(2, 5),
        ...t,
        zeroBytesLeaked: true,
        epoch: myEpoch,
        at: Date.now()
      }));

      lastSynergyKey = synergyKey;
      lastRoundtableAt = Date.now();
      for (const t of turns) transcript.push(t);
      if (transcript.length > 80) transcript = transcript.slice(-80);

      // Strictly single activeSpeakerId at any instant
      const firstSpeaker = turns[0]?.speakerId || null;
      setActiveSpeaker(firstSpeaker);
      emit();

      if (opts.autoSpeak && audioEnabled && turns.length > 0) {
        speakTurn(turns[0], myEpoch);
      }

      return {
        ok: true,
        blocked: false,
        guardResult: guard,
        turns,
        synergyKey,
        epoch: myEpoch,
        activeSpeakerId,
        guardBlockedCount
      };
    }

    function bargeIn(opts = {}) {
      const start = typeof opts.t0 === 'number' && Number.isFinite(opts.t0) ? opts.t0 : nowMs();
      turnEpoch += 1;
      cancelSpeech();
      for (const id of speechTimers) clearTimeout(id);
      speechTimers.clear();
      setActiveSpeaker(null);
      playCue('barge_in');
      const latencyMs = Number(Math.max(0.1, nowMs() - start).toFixed(2));
      emit();
      return {
        ok: true,
        latencyMs,
        turnEpoch,
        activeSpeakerId: null
      };
    }

    function destroy() {
      stopMic();
      cancelSpeech();
      clearAllTimers();
      if (audioCtx && typeof audioCtx.close === 'function') {
        try { audioCtx.close(); } catch {}
      }
      audioCtx = null;
      masterGain = null;
      listeners.clear();
    }

    return Object.freeze({
      MAX_GUEST_SEATS,
      VOICE_PROMPT_PILLS,
      getFeaturedCast,
      searchCorpus,
      seatGuest,
      removeGuest,
      swapGuest,
      advanceSeatLifecycle,
      runRoundtable,
      setActiveSpeaker,
      bargeIn,
      toggleAudio,
      playCue,
      speakTurn,
      cancelSpeech,
      startMic,
      stopMic,
      getState,
      subscribe,
      destroy
    });
  }

  return Object.freeze({
    MAX_GUEST_SEATS,
    RING_MS,
    JOIN_MS,
    VOICE_PROMPT_PILLS,
    FEATURED_CAST_SEED,
    createStage
  });
});
