/* ============================================================================
 * LokaChat Magic TV × 1:1 Twin (v24) — Floating Ideas Matcher & BYOK Model Engine
 *   Part 1: Floating Idea Sky & 1-Click Human-to-Human Matching
 *     - 6 real-corpus DEFAULT_IDEAS + user-created custom ideas
 *     - Evidence Firewall filtering across the 5 authorized source scopes
 *     - Real corpus.search() + scoringEngine.scoreCandidates() integration
 *     - Featured cast bridge resolution + human-to-human pair card generation
 *   Part 2: Paid Models + Custom BYOK API Engine
 *     - 3 Demo Preview plans (free_local / pro_broadcast / studio_ultra)
 *     - 5 Built-in models + full BYOK custom model CRUD & key masking/wipe
 *     - Per-slot routing (broadcastHost / deepSynthesis) with tier gating
 *     - Honest cost-per-meeting estimate benchmarked against Three-10x ($27 base)
 *     - Real AbortController HTTP fetch tester & live invoke (OpenAI/Anthropic/Gemini/Custom)
 *   Dual-mode UMD: window.MagicModelsAndIdeas + module.exports
 * ============================================================================ */
(function (root, factory) {
  const api = factory(typeof window !== 'undefined' ? window : globalThis);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MagicModelsAndIdeas = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (globalScope) {
  'use strict';

  const MODELS_STORAGE_KEY = 'loka_v24_models_v1';
  const IDEAS_STORAGE_KEY = 'loka_v24_ideas_v1';
  const VALID_SCOPES = Object.freeze(['docs', 'calendar', 'chats', 'email', 'contacts']);
  const VALID_SLOTS = Object.freeze(['broadcastHost', 'deepSynthesis']);
  const VALID_FORMATS = Object.freeze(['openai', 'anthropic', 'gemini', 'custom']);
  const TEST_TIMEOUT_MS = 7000;
  const INVOKE_TIMEOUT_MS = 10000;
  const BASELINE_MEETING_COST_USD = 27.0;
  const TARGET_MEETING_COST_USD = 2.7;
  const MEETING_TOKENS = Object.freeze({
    broadcastHost: Object.freeze({ input: 18000, output: 6000 }),
    deepSynthesis: Object.freeze({ input: 40000, output: 8000 })
  });
  const PORTRAIT_PREFIX_RE = /^(?:\.\/)?(portraits\/.+)$/;

  // --------------------------------------------------------------------------
  // Safe Storage & Shared Utilities
  // --------------------------------------------------------------------------
  const memoryStorage = new Map();
  const listeners = new Set();

  function readStorage(key) {
    try {
      const ls = globalScope && globalScope.localStorage;
      if (ls && typeof ls.getItem === 'function') {
        return ls.getItem(key);
      }
    } catch {}
    return memoryStorage.has(key) ? memoryStorage.get(key) : null;
  }

  function writeStorage(key, value) {
    try {
      const ls = globalScope && globalScope.localStorage;
      if (ls && typeof ls.setItem === 'function') {
        ls.setItem(key, value);
        return true;
      }
    } catch {}
    memoryStorage.set(key, value);
    return false;
  }

  function safeJsonParse(raw, fallback) {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function trimText(text, maxLen = 140) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen).replace(/\s+\S*$/, '').trim();
    return `${cut || clean.slice(0, maxLen)}…`;
  }

  function shortNameOf(name) {
    const parts = String(name || 'Guest').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'Guest';
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1][0]}.`;
  }

  function makeInitials(name) {
    const parts = String(name || 'Guest').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'GU';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function normalizeAvatarUrl(url, assetBase = '../') {
    const clean = String(url || '').trim();
    if (!clean) return '';
    if (clean.startsWith('../portraits/')) return clean;
    const m = clean.match(PORTRAIT_PREFIX_RE);
    if (m) return assetBase + m[1];
    if (/^(?:https?:|data:|\/)/i.test(clean)) return clean;
    return clean;
  }

  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  function normalizeScopes(scopes) {
    if (scopes === undefined || scopes === null) return [...VALID_SCOPES];
    if (!Array.isArray(scopes)) return [];
    const out = [];
    for (const raw of scopes) {
      const s = String(raw || '').trim().toLowerCase();
      if (VALID_SCOPES.includes(s) && !out.includes(s)) out.push(s);
    }
    return out;
  }

  function emitChange(eventType, detail) {
    const payload = { type: eventType, detail, at: Date.now() };
    for (const fn of [...listeners]) {
      try {
        fn(payload);
      } catch {}
    }
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }

  function deepFreezeArrayOfObjects(items) {
    return Object.freeze(
      items.map((item) => {
        const copy = { ...item };
        if (Array.isArray(copy.requiredScopes)) copy.requiredScopes = Object.freeze([...copy.requiredScopes]);
        if (Array.isArray(copy.pairKeys)) copy.pairKeys = Object.freeze([...copy.pairKeys]);
        if (Array.isArray(copy.includedTiers)) copy.includedTiers = Object.freeze([...copy.includedTiers]);
        return Object.freeze(copy);
      })
    );
  }

  // --------------------------------------------------------------------------
  // Part 1: Floating Idea Sky & 1-Click Human-to-Human Matching
  // --------------------------------------------------------------------------
  const DEFAULT_IDEAS = deepFreezeArrayOfObjects([
    {
      id: 'idea_will_sheet',
      title: "Deliver Will Davis's 40-cohort sheet (zero ask) → unlock Harry Hurst",
      badge: 'Silence · +21%',
      requiredScopes: ['email', 'docs'],
      query: 'Pipe recurring revenue underwriting KSD Capital Harry Hurst',
      pairKeys: ['intro:will-davis', 'exchange:pipe:harry-hurst'],
      pairReason: 'Warm 1-hop bridge: fulfill Will first to unlock Harry with zero favor burn'
    },
    {
      id: 'idea_raw_billing',
      title: 'Lead Q1 buyer outreach with raw billing decay instead of a pitch deck',
      badge: '60d Drift',
      requiredScopes: ['docs'],
      query: 'recurring revenue billing cohort underwriting SaaS buyer Pipe',
      pairKeys: ['exchange:pipe:harry-hurst', 'expert:cohort-auditor'],
      pairReason: 'Buyer + 3-Party Auditor: Elena co-signs raw numbers before Harry reviews'
    },
    {
      id: 'idea_21d_pilot',
      title: 'Propose a 21-day $2M pilot tranche instead of pitching a $10M anchor cold',
      badge: '36% vs 5% odds',
      requiredScopes: [],
      query: 'fintech credit capital pilot tranche institutional buyer',
      pairKeys: ['exchange:pipe:harry-hurst', 'ai:deal-strategist'],
      pairReason: 'Structure a low-regret first tranche with Deal Strategist & Harry'
    },
    {
      id: 'idea_gtm_founders',
      title: 'Compare founder-led GTM & retention playbooks with Saurav & Yuriy',
      badge: 'Founder Match',
      requiredScopes: [],
      query: 'Fuse AI Saurav Bubber AiSDR Yuriy Zaremba GTM sales',
      pairKeys: ['dir:fuseai.com:saurav-bubber', 'dir:aisdr.com:yuriy-zaremba'],
      pairReason: 'Operator peer match: Deel hyper-growth GTM × 2x YC founder-led sales'
    },
    {
      id: 'idea_3party_ring',
      title: 'Add Elena Park (RevRisk) for independent 3-party cohort sign-off',
      badge: 'Trust +7pp',
      requiredScopes: ['docs'],
      query: 'cohort audit underwriting risk verification RevRisk',
      pairKeys: ['expert:cohort-auditor', 'intro:will-davis'],
      pairReason: 'Independent verifier + warm introducer eliminates self-reported bias'
    },
    {
      id: 'idea_ai_infra_match',
      title: 'Match with AI agent founders who converted pilots into recurring contracts',
      badge: '2,181 Pool',
      requiredScopes: [],
      query: 'AI agents B2B recurring revenue founder CEO',
      pairKeys: ['dir:fuseai.com:saurav-bubber', 'dir:aisdr.com:yuriy-zaremba'],
      pairReason: 'Peer-to-peer match from 2,181 verified founders in live directory'
    }
  ]);

  // Built-in metadata for canonical featured/graph actors (used when graph-only or corpus not yet hydrated)
  const FEATURED_KEY_FALLBACKS = Object.freeze({
    'exchange:pipe:harry-hurst': Object.freeze({
      key: 'exchange:pipe:harry-hurst',
      castKey: 'harry_hurst',
      name: 'Harry Hurst',
      role: 'Co-founder & former co-CEO',
      organization: 'Pipe',
      bio: 'Co-founded Pipe, connecting banking, accounting, and payment data so institutional buyers could bid on recurring subscription cash flows.',
      askFirst: 'What records unlocked your first institutional bid, and which receivable failed to trade?',
      routeLabel: 'Warm intro via Will Davis',
      isSyntheticPanelist: false
    }),
    'intro:will-davis': Object.freeze({
      key: 'intro:will-davis',
      castKey: 'will_davis',
      name: 'Will Davis',
      role: 'Institutional Buyer',
      organization: 'KSD Capital',
      bio: 'Bought short-duration subscription receivables across SaaS companies via Pipe and offers direct buyer-side underwriting perspective.',
      askFirst: 'Which delinquency cohort anomaly would make your credit committee pause first?',
      routeLabel: 'Warm 1-hop bridge',
      isSyntheticPanelist: false
    }),
    'dir:fuseai.com:saurav-bubber': Object.freeze({
      key: 'dir:fuseai.com:saurav-bubber',
      castKey: 'saurav_bubber',
      name: 'Saurav Bubber',
      role: 'Founder/CEO',
      organization: 'Fuse AI',
      bio: 'Founder/CEO at Fuse AI building practical AI product workflows and founder-led B2B GTM motion.',
      askFirst: 'Which first workflow proved real retention when converting early pilots?',
      routeLabel: 'LokaChat directory route',
      isSyntheticPanelist: false
    }),
    'dir:aisdr.com:yuriy-zaremba': Object.freeze({
      key: 'dir:aisdr.com:yuriy-zaremba',
      castKey: 'yuriy_zaremba',
      name: 'Yuriy Zaremba',
      role: 'Founder/CEO',
      organization: 'AiSDR',
      bio: 'Founder/CEO at AiSDR focusing on automated outbound sales workflows and real buyer replies.',
      askFirst: 'Which outbound signal unlocked qualified buyer replies without sounding automated?',
      routeLabel: 'LokaChat directory route',
      isSyntheticPanelist: false
    }),
    'expert:cohort-auditor': Object.freeze({
      key: 'expert:cohort-auditor',
      castKey: 'elena_park',
      name: 'Elena Park',
      role: 'Credit Data Auditor',
      organization: 'RevRisk Labs',
      bio: 'Independent credit verification specialist trusted by institutional receivables committees.',
      askFirst: 'Which single anonymized metric turns a self-reported sheet into a committee-grade artifact?',
      routeLabel: '3-Party Auditor',
      isSyntheticPanelist: false
    }),
    'ai:deal-strategist': Object.freeze({
      key: 'ai:deal-strategist',
      castKey: 'deal_strategist',
      name: 'Deal Strategist',
      role: 'Sequencing & Leverage Architect',
      organization: 'Advisory Panel',
      bio: 'Internal strategist mapping minimal-risk pilot tranches, trust ladders, and zero-ask moves.',
      askFirst: 'What is the smallest concrete tranche that proves buyer demand this week?',
      routeLabel: 'Advisory Panel',
      isSyntheticPanelist: true
    }),
    'ai:underwriting-skeptic': Object.freeze({
      key: 'ai:underwriting-skeptic',
      castKey: 'underwriting_skeptic',
      name: 'Underwriting Skeptic',
      role: 'Adverse-Selection Reviewer',
      organization: 'Red-Team Panel',
      bio: 'Adversarial internal panelist focused on breaking optimistic assumptions and exposing adverse selection.',
      askFirst: 'What single data flaw would kill this thesis in 5 minutes?',
      routeLabel: 'Red-Team Panel',
      isSyntheticPanelist: true
    })
  });

  function loadCustomIdeas() {
    const parsed = safeJsonParse(readStorage(IDEAS_STORAGE_KEY), []);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string' && item.title.trim())
      .map((item) => ({
        id: item.id,
        title: trimText(item.title, 140),
        badge: trimText(item.badge || 'Custom Idea', 28),
        requiredScopes: normalizeScopes(item.requiredScopes || []).filter((s) => VALID_SCOPES.includes(s)),
        query: String(item.query || item.title).trim(),
        pairKeys: Array.isArray(item.pairKeys) ? item.pairKeys.filter((k) => typeof k === 'string') : [],
        pairReason: String(item.pairReason || 'Matched directly from your custom idea across the live people pool').trim(),
        isCustom: true,
        createdAt: Number(item.createdAt) || Date.now()
      }));
  }

  function saveCustomIdeas(list) {
    writeStorage(IDEAS_STORAGE_KEY, JSON.stringify(list));
  }

  function allIdeasList() {
    const defaults = DEFAULT_IDEAS.map((idea) => ({
      ...idea,
      requiredScopes: [...idea.requiredScopes],
      pairKeys: [...idea.pairKeys],
      isCustom: false,
      createdAt: null
    }));
    return [...defaults, ...loadCustomIdeas()];
  }

  function getFloatingIdeas(authorizedScopes, options = {}) {
    const allowedSet = new Set(normalizeScopes(authorizedScopes));
    const includeLocked = Boolean(options && options.includeLocked);
    const out = [];

    for (const idea of allIdeasList()) {
      const missingScopes = (idea.requiredScopes || []).filter((scope) => !allowedSet.has(scope));
      const unlocked = missingScopes.length === 0;
      if (!unlocked && !includeLocked) continue;
      out.push({
        ...idea,
        requiredScopes: [...idea.requiredScopes],
        pairKeys: [...idea.pairKeys],
        unlocked,
        missingScopes,
        scopeStatus: unlocked ? 'authorized' : 'scope_locked'
      });
    }
    return out;
  }

  function addCustomIdea(title, query, meta = {}) {
    const cleanTitle = trimText(title, 140);
    if (!cleanTitle) return null;
    const cleanQuery = String(query || cleanTitle).trim() || cleanTitle;
    const existing = loadCustomIdeas();
    const requiredScopes = Array.isArray(meta.requiredScopes)
      ? normalizeScopes(meta.requiredScopes)
      : [];
    const record = {
      id: `idea_custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      badge: trimText(meta.badge || 'Custom Idea', 28),
      requiredScopes,
      query: cleanQuery,
      pairKeys: Array.isArray(meta.pairKeys) ? meta.pairKeys.filter((k) => typeof k === 'string') : [],
      pairReason: String(
        meta.pairReason || `Live peer match derived from "${trimText(cleanQuery, 60)}"`
      ).trim(),
      isCustom: true,
      createdAt: Date.now()
    };
    const next = [record, ...existing].slice(0, 24);
    saveCustomIdeas(next);
    emitChange('ideas_updated', { addedId: record.id, count: next.length });
    return {
      ...record,
      requiredScopes: [...record.requiredScopes],
      pairKeys: [...record.pairKeys],
      unlocked: true,
      missingScopes: [],
      scopeStatus: 'authorized'
    };
  }

  function removeCustomIdea(id) {
    const cleanId = String(id || '').trim();
    const existing = loadCustomIdeas();
    const next = existing.filter((item) => item.id !== cleanId);
    if (next.length === existing.length) return { ok: false, reason: 'not_found' };
    saveCustomIdeas(next);
    emitChange('ideas_updated', { removedId: cleanId, count: next.length });
    return { ok: true, removedId: cleanId };
  }

  function clearCustomIdeas() {
    saveCustomIdeas([]);
    emitChange('ideas_updated', { cleared: true, count: 0 });
    return { ok: true };
  }

  function resolveIdeaInput(ideaIdOrObj) {
    if (!ideaIdOrObj) return { ...DEFAULT_IDEAS[0], requiredScopes: [...DEFAULT_IDEAS[0].requiredScopes], pairKeys: [...DEFAULT_IDEAS[0].pairKeys] };
    if (typeof ideaIdOrObj === 'string') {
      const found = allIdeasList().find((item) => item.id === ideaIdOrObj);
      if (found) return found;
      return {
        id: `idea_query_${Date.now().toString(36)}`,
        title: trimText(ideaIdOrObj, 140),
        badge: 'Ad-hoc Match',
        requiredScopes: [],
        query: ideaIdOrObj.trim(),
        pairKeys: [],
        pairReason: `Direct people match for "${trimText(ideaIdOrObj, 64)}"`,
        isCustom: true
      };
    }
    if (typeof ideaIdOrObj === 'object') {
      const byId = ideaIdOrObj.id ? allIdeasList().find((item) => item.id === ideaIdOrObj.id) : null;
      const merged = { ...(byId || {}), ...ideaIdOrObj };
      return {
        id: merged.id || `idea_obj_${Date.now().toString(36)}`,
        title: trimText(merged.title || merged.query || 'Custom Idea', 140),
        badge: trimText(merged.badge || 'Idea Match', 28),
        requiredScopes: Array.isArray(merged.requiredScopes) ? normalizeScopes(merged.requiredScopes) : [],
        query: String(merged.query || merged.title || '').trim(),
        pairKeys: Array.isArray(merged.pairKeys) ? merged.pairKeys.filter((k) => typeof k === 'string') : [],
        pairReason: String(merged.pairReason || 'Matched complementary operators from the live pool').trim(),
        isCustom: Boolean(merged.isCustom)
      };
    }
    return { ...DEFAULT_IDEAS[0], requiredScopes: [...DEFAULT_IDEAS[0].requiredScopes], pairKeys: [...DEFAULT_IDEAS[0].pairKeys] };
  }

  function getFeaturedCastList(conferenceStage) {
    if (!conferenceStage) return [];
    if (typeof conferenceStage.getFeaturedCast === 'function') {
      try {
        const list = conferenceStage.getFeaturedCast();
        if (Array.isArray(list)) return list;
      } catch {}
    }
    if (Array.isArray(conferenceStage.FEATURED_CAST_SEED)) {
      return conferenceStage.FEATURED_CAST_SEED;
    }
    return [];
  }

  function deriveRouteLabel(person, fallback = '') {
    if (fallback) return fallback;
    const wf = person && person.contactWaterfall;
    if (wf) {
      if (wf.verificationTier === 'verified-direct') return 'Verified email';
      if (wf.verificationTier === 'pattern-checked') return 'Pattern email';
      if (wf.verificationTier === 'social-verified') return 'Social verified';
      if (wf.verificationTier === 'team-route') return 'Team route';
      if (wf.selectedChannel) return trimText(wf.selectedChannel, 28);
    }
    if (person && person.isSyntheticPanelist) return 'Advisory Panel';
    return 'LokaChat Message';
  }

  function resolveActorByKey(pairKey, { corpus, conferenceStage }) {
    const fallback = FEATURED_KEY_FALLBACKS[pairKey] || null;
    const castList = getFeaturedCastList(conferenceStage);

    const castHit = castList.find((c) => {
      if (!c) return false;
      if (c.corpusKey === pairKey || c.graphKey === pairKey || c.castKey === pairKey) return true;
      if (fallback && (c.castKey === fallback.castKey || (c.name && c.name.toLowerCase() === fallback.name.toLowerCase()))) return true;
      if (pairKey.startsWith('ai:') && c.castKey === pairKey.slice(3).replace(/-/g, '_')) return true;
      return false;
    }) || null;

    let corpusPerson = null;
    if (corpus && typeof corpus.findByKey === 'function') {
      corpusPerson = corpus.findByKey(pairKey) || (castHit && castHit.corpusKey ? corpus.findByKey(castHit.corpusKey) : null);
    }
    if (!corpusPerson && corpus && typeof corpus.allPeople === 'function') {
      const targetName = (castHit && castHit.name) || (fallback && fallback.name) || '';
      if (targetName) {
        const lower = targetName.toLowerCase();
        corpusPerson = corpus.allPeople().find((p) => p && String(p.name || '').toLowerCase() === lower) || null;
      }
    }

    if (!corpusPerson && !castHit && !fallback) return null;

    const name = (corpusPerson && corpusPerson.name) || (castHit && castHit.name) || (fallback && fallback.name) || 'Guest';
    const role = (corpusPerson && corpusPerson.role) || (castHit && castHit.role) || (fallback && fallback.role) || 'Operator';
    const organization = (corpusPerson && corpusPerson.organization) || (castHit && castHit.organization) || (fallback && fallback.organization) || 'Independent';
    const avatarUrl = normalizeAvatarUrl(
      (corpusPerson && corpusPerson.avatarUrl) || (castHit && castHit.avatarUrl) || '',
      '../'
    );
    const bio = (corpusPerson && corpusPerson.bio) || (castHit && castHit.bio) || (fallback && fallback.bio) || '';
    const askFirst = (corpusPerson && corpusPerson.askFirst) || (castHit && castHit.askFirst) || (fallback && fallback.askFirst) || '';
    const isSyntheticPanelist = Boolean(
      (castHit && castHit.isSyntheticPanelist) || (fallback && fallback.isSyntheticPanelist)
    );
    const routeLabel = deriveRouteLabel(
      corpusPerson || { isSyntheticPanelist },
      fallback && fallback.routeLabel ? fallback.routeLabel : ''
    );

    return {
      key: pairKey,
      canonicalKey: (corpusPerson && corpusPerson.key) || pairKey,
      name,
      shortName: shortNameOf(name),
      role,
      organization,
      avatarUrl,
      initials: (castHit && castHit.initials) || makeInitials(name),
      bio,
      askFirst,
      routeLabel,
      isSyntheticPanelist,
      isFeaturedPair: true
    };
  }

  function computeWhyMatched(person, scoredItem, idea) {
    if (scoredItem) {
      const hits = Array.isArray(scoredItem.directHits) ? scoredItem.directHits.filter(Boolean) : [];
      if (hits.length >= 2) {
        return `Matched ${hits.slice(0, 3).join(', ')} · ${trimText(person.askFirst || person.bio || `${person.role} at ${person.organization}`, 84)}`;
      }
      const fitDim = Array.isArray(scoredItem.dimensions)
        ? scoredItem.dimensions.find((d) => d.key === 'businessFit')
        : null;
      if (fitDim && fitDim.summary) return trimText(fitDim.summary, 110);
    }
    if (person.askFirst) return trimText(person.askFirst, 110);
    if (person.bio) return trimText(person.bio, 110);
    return trimText(idea.pairReason || `${person.role} at ${person.organization}`, 110);
  }

  function matchPeopleForIdea(ideaIdOrObj, deps = {}) {
    const idea = resolveIdeaInput(ideaIdOrObj);
    const corpus = deps.corpus === undefined ? globalScope && globalScope.TwinPeopleCorpus : deps.corpus;
    const scoringEngine = deps.scoringEngine === undefined ? globalScope && globalScope.TwinScoringEngine : deps.scoringEngine;
    const conferenceStage = deps.conferenceStage === undefined ? globalScope && globalScope.TwinConferenceStage : deps.conferenceStage;

    let searchResult = null;
    if (corpus && typeof corpus.search === 'function' && idea.query) {
      try {
        searchResult = corpus.search(idea.query, { limit: 12 });
      } catch {
        searchResult = null;
      }
    }

    let scoredList = [];
    if (searchResult && scoringEngine && typeof scoringEngine.scoreCandidates === 'function') {
      try {
        const scored = scoringEngine.scoreCandidates(searchResult, { iterationRound: 1 });
        scoredList = Array.isArray(scored && scored.candidates) ? scored.candidates : [];
      } catch {
        scoredList = [];
      }
    }

    const totalPoolSearched = Number(
      (searchResult && searchResult.totalPoolSize) ||
      (corpus && typeof corpus.allPeople === 'function' ? corpus.allPeople().length : 0) ||
      0
    );

    const scoredByKey = new Map();
    const scoredByName = new Map();
    for (const item of scoredList) {
      if (!item || !item.person) continue;
      scoredByKey.set(item.person.key, item);
      scoredByName.set(String(item.person.name || '').toLowerCase(), item);
    }

    const rawSearchByKey = new Map();
    const rawSearchByName = new Map();
    for (const m of (searchResult && Array.isArray(searchResult.matches) ? searchResult.matches : [])) {
      if (!m || !m.person) continue;
      rawSearchByKey.set(m.person.key, m);
      rawSearchByName.set(String(m.person.name || '').toLowerCase(), m);
    }

    const usedKeys = new Set();
    const usedNames = new Set();
    const matches = [];

    function pushUnique(entry) {
      if (!entry || matches.length >= 4) return;
      const lowerName = String(entry.name || '').toLowerCase();
      if (usedKeys.has(entry.key) || (lowerName && usedNames.has(lowerName))) return;
      usedKeys.add(entry.key);
      if (lowerName) usedNames.add(lowerName);
      matches.push(entry);
    }

    // 1. Resolve featured pairKeys first so intentional Human-to-Human bridges are grounded cleanly
    const resolvedPairActors = [];
    for (let i = 0; i < (idea.pairKeys || []).length; i++) {
      const pairKey = idea.pairKeys[i];
      const actor = resolveActorByKey(pairKey, { corpus, conferenceStage });
      if (!actor) continue;
      resolvedPairActors.push(actor);

      const lowerName = actor.name.toLowerCase();
      const scoredItem = scoredByKey.get(pairKey) || scoredByKey.get(actor.canonicalKey) || scoredByName.get(lowerName) || null;
      const rawHit = rawSearchByKey.get(pairKey) || rawSearchByKey.get(actor.canonicalKey) || rawSearchByName.get(lowerName) || null;
      const computedPct = scoredItem
        ? clamp(Math.max(scoredItem.matchPct || 0, 86), 86, 99)
        : clamp(rawHit ? 89 + Math.min(8, Math.round((rawHit.rawRelevance || 0) / 14)) : (95 - i * 3), 84, 98);

      pushUnique({
        key: actor.canonicalKey || actor.key,
        name: actor.name,
        shortName: actor.shortName,
        role: actor.role,
        organization: actor.organization,
        avatarUrl: actor.avatarUrl,
        initials: actor.initials,
        matchPct: computedPct,
        whyMatched: scoredItem
          ? computeWhyMatched(actor, scoredItem, idea)
          : trimText(idea.pairReason || actor.askFirst || actor.bio, 110),
        routeLabel: actor.routeLabel,
        isFeaturedPair: true,
        isSyntheticPanelist: actor.isSyntheticPanelist
      });
    }

    // 2. Fill remaining Top 4 slots with real scored corpus candidates
    const corpusCandidates = scoredList.length
      ? scoredList
      : (searchResult && Array.isArray(searchResult.matches)
          ? searchResult.matches.map((m, idx) => ({
              person: m.person,
              matchPct: clamp(92 - idx * 4 - (m.isRelatedFallback ? 18 : 0), 48, 96),
              directHits: m.directHits || [],
              dimensions: []
            }))
          : []);

    for (const item of corpusCandidates) {
      if (matches.length >= 4) break;
      const p = item && item.person;
      if (!p) continue;
      pushUnique({
        key: p.key,
        name: p.name || 'Founder',
        shortName: shortNameOf(p.name || 'Founder'),
        role: p.role || 'Operator',
        organization: p.organization || 'Independent',
        avatarUrl: normalizeAvatarUrl(p.avatarUrl || '', '../'),
        initials: makeInitials(p.name || 'Founder'),
        matchPct: clamp(Number(item.matchPct) || 74, 42, 99),
        whyMatched: computeWhyMatched(p, item, idea),
        routeLabel: deriveRouteLabel(p),
        isFeaturedPair: false,
        isSyntheticPanelist: false
      });
    }

    // 3. Build Human-to-Human pair card from resolved pairKeys (or top 2 real matches)
    const leftActor = resolvedPairActors[0] || matches[0] || null;
    const rightActor = resolvedPairActors[1] || matches[1] || matches[0] || null;

    let bridgeLine = 'You';
    if (leftActor && rightActor && leftActor.key !== rightActor.key) {
      bridgeLine = `You ⇄ ${leftActor.name} ⇄ ${rightActor.name}`;
    } else if (leftActor) {
      bridgeLine = `You ⇄ ${leftActor.name}`;
    }

    const humanPair = {
      leftKey: leftActor ? leftActor.key : '',
      leftName: leftActor ? leftActor.name : 'Pending Match',
      leftRole: leftActor ? leftActor.role : '',
      leftOrganization: leftActor ? leftActor.organization : '',
      leftAvatarUrl: leftActor ? leftActor.avatarUrl : '',
      leftInitials: leftActor ? leftActor.initials : '—',
      rightKey: rightActor ? rightActor.key : '',
      rightName: rightActor ? rightActor.name : 'Pending Match',
      rightRole: rightActor ? rightActor.role : '',
      rightOrganization: rightActor ? rightActor.organization : '',
      rightAvatarUrl: rightActor ? rightActor.avatarUrl : '',
      rightInitials: rightActor ? rightActor.initials : '—',
      bridgeLine,
      whyPairWorks: idea.pairReason || (
        leftActor && rightActor
          ? `Combines ${leftActor.organization || leftActor.role} context with ${rightActor.organization || rightActor.role} perspective`
          : 'Matched directly from the live corpus'
      )
    };

    return {
      idea: {
        ...idea,
        requiredScopes: [...(idea.requiredScopes || [])],
        pairKeys: [...(idea.pairKeys || [])]
      },
      totalPoolSearched,
      matches,
      humanPair,
      matchedAt: Date.now()
    };
  }

  // --------------------------------------------------------------------------
  // Part 2: Paid Models + Custom BYOK API Engine
  // --------------------------------------------------------------------------
  const PLANS = Object.freeze({
    free_local: Object.freeze({
      id: 'free_local',
      name: 'Free · Local Core',
      priceLabel: '$0/mo',
      monthlyCredits: 50,
      includedTiers: Object.freeze(['free']),
      isDemoPreview: true
    }),
    pro_broadcast: Object.freeze({
      id: 'pro_broadcast',
      name: 'Pro Broadcast',
      priceLabel: '$29/mo',
      monthlyCredits: 1000,
      includedTiers: Object.freeze(['free', 'pro']),
      isDemoPreview: true
    }),
    studio_ultra: Object.freeze({
      id: 'studio_ultra',
      name: 'Studio Ultra',
      priceLabel: '$99/mo',
      monthlyCredits: 4000,
      includedTiers: Object.freeze(['free', 'pro', 'ultra']),
      isDemoPreview: true
    })
  });

  const BUILTIN_MODELS = Object.freeze({
    'loka-core-local': Object.freeze({
      id: 'loka-core-local',
      name: 'Loka Core (Local)',
      provider: 'builtin',
      tier: 'free',
      priceInPer1M: 0,
      priceOutPer1M: 0,
      latencyLabel: '<50ms',
      tagline: 'Deterministic 4-pillar local engine · always free',
      unlockedByDefault: true
    }),
    'gemini-2-5-pro': Object.freeze({
      id: 'gemini-2-5-pro',
      name: 'Gemini 2.5 Pro',
      provider: 'google',
      tier: 'pro',
      priceInPer1M: 1.25,
      priceOutPer1M: 10.0,
      latencyLabel: '~1.1s',
      tagline: '1M-token 60-day cross-source emergence & pattern memory'
    }),
    'gpt-5-2': Object.freeze({
      id: 'gpt-5-2',
      name: 'GPT-5.2',
      provider: 'openai',
      tier: 'pro',
      priceInPer1M: 2.5,
      priceOutPer1M: 10.0,
      latencyLabel: '~0.8s',
      tagline: 'Real-time voice conference reasoning & fast idea matching'
    }),
    'claude-sonnet-4-6': Object.freeze({
      id: 'claude-sonnet-4-6',
      name: 'Claude Sonnet 4.6',
      provider: 'anthropic',
      tier: 'pro',
      priceInPer1M: 3.0,
      priceOutPer1M: 15.0,
      latencyLabel: '~0.9s',
      tagline: 'Nuanced Perspective 1.0 reads & high-reply founder emails'
    }),
    'claude-opus-4-6': Object.freeze({
      id: 'claude-opus-4-6',
      name: 'Claude Opus 4.6',
      provider: 'anthropic',
      tier: 'ultra',
      priceInPer1M: 15.0,
      priceOutPer1M: 75.0,
      latencyLabel: '~1.8s',
      tagline: 'High-stakes negotiation simulation & board-level critique'
    })
  });

  const DEFAULT_BASE_URLS = Object.freeze({
    openai: 'https://api.openai.com/v1',
    anthropic: 'https://api.anthropic.com/v1',
    gemini: 'https://generativelanguage.googleapis.com/v1beta',
    custom: ''
  });

  function createDefaultModelsState() {
    return {
      planId: 'free_local',
      demoPlanPreview: true,
      creditsRemaining: PLANS.free_local.monthlyCredits,
      customModels: [],
      routes: {
        broadcastHost: 'loka-core-local',
        deepSynthesis: 'loka-core-local'
      }
    };
  }

  function loadModelsState() {
    const raw = safeJsonParse(readStorage(MODELS_STORAGE_KEY), null);
    const def = createDefaultModelsState();
    if (!raw || typeof raw !== 'object') return def;

    const planId = PLANS[raw.planId] ? raw.planId : def.planId;
    const plan = PLANS[planId];
    const creditsRemaining = Number.isFinite(Number(raw.creditsRemaining)) && Number(raw.creditsRemaining) >= 0
      ? Number(raw.creditsRemaining)
      : plan.monthlyCredits;

    const customModels = Array.isArray(raw.customModels)
      ? raw.customModels
          .filter((m) => m && typeof m.id === 'string' && typeof m.name === 'string')
          .map((m) => ({
            id: m.id,
            name: trimText(m.name, 60),
            format: VALID_FORMATS.includes(m.format) ? m.format : 'openai',
            baseUrl: String(m.baseUrl || '').trim().replace(/\/+$/, ''),
            modelId: String(m.modelId || '').trim(),
            apiKey: String(m.apiKey || ''),
            priceInPer1M: Math.max(0, Number(m.priceInPer1M) || 0),
            priceOutPer1M: Math.max(0, Number(m.priceOutPer1M) || 0),
            addedAt: Number(m.addedAt) || Date.now(),
            lastTestStatus: String(m.lastTestStatus || 'untested'),
            lastTestMsg: String(m.lastTestMsg || '')
          }))
      : [];

    const customIds = new Set(customModels.map((m) => m.id));
    const isRouteAllowed = (id) => {
      if (customIds.has(id)) return true;
      const b = BUILTIN_MODELS[id];
      return Boolean(b && (b.unlockedByDefault || plan.includedTiers.includes(b.tier)));
    };

    const rawBroadcast = raw.routes && typeof raw.routes.broadcastHost === 'string' ? raw.routes.broadcastHost : 'loka-core-local';
    const rawSynthesis = raw.routes && typeof raw.routes.deepSynthesis === 'string' ? raw.routes.deepSynthesis : 'loka-core-local';

    return {
      planId,
      demoPlanPreview: true,
      creditsRemaining,
      customModels,
      routes: {
        broadcastHost: isRouteAllowed(rawBroadcast) ? rawBroadcast : 'loka-core-local',
        deepSynthesis: isRouteAllowed(rawSynthesis) ? rawSynthesis : 'loka-core-local'
      }
    };
  }

  let modelsState = loadModelsState();

  function persistModelsState() {
    writeStorage(MODELS_STORAGE_KEY, JSON.stringify(modelsState));
  }

  function maskApiKey(key) {
    const clean = String(key || '').trim();
    if (!clean) return '';
    if (clean.length <= 4) return '••••';
    if (clean.length <= 8) return `${'*'.repeat(clean.length - 2)}${clean.slice(-2)}`;
    return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
  }

  function scrubKeyFromMessage(msg, apiKey) {
    let out = String(msg || '');
    const cleanKey = String(apiKey || '').trim();
    if (cleanKey && out.includes(cleanKey)) {
      out = out.split(cleanKey).join(maskApiKey(cleanKey));
    }
    return out;
  }

  function requiredPlanIdForTier(tier) {
    if (tier === 'ultra') return 'studio_ultra';
    if (tier === 'pro') return 'pro_broadcast';
    return 'free_local';
  }

  function findModelRecord(modelId) {
    if (!modelId) return null;
    if (BUILTIN_MODELS[modelId]) return { kind: 'builtin', model: BUILTIN_MODELS[modelId] };
    const custom = modelsState.customModels.find((m) => m.id === modelId);
    if (custom) return { kind: 'custom', model: custom };
    return null;
  }

  function isModelUnlocked(modelId) {
    const found = findModelRecord(modelId);
    if (!found) return false;
    if (found.kind === 'custom') return true;
    if (found.model.unlockedByDefault) return true;
    const plan = PLANS[modelsState.planId] || PLANS.free_local;
    return plan.includedTiers.includes(found.model.tier);
  }

  function publicCustomModelView(record) {
    return {
      id: record.id,
      name: record.name,
      format: record.format,
      provider: 'byok',
      tier: 'byok',
      baseUrl: record.baseUrl,
      modelId: record.modelId,
      hasApiKey: Boolean(record.apiKey),
      maskedApiKey: maskApiKey(record.apiKey),
      priceInPer1M: record.priceInPer1M,
      priceOutPer1M: record.priceOutPer1M,
      addedAt: record.addedAt,
      lastTestStatus: record.lastTestStatus,
      lastTestMsg: record.lastTestMsg,
      unlocked: true,
      isCustom: true
    };
  }

  function getModelsState() {
    const plan = PLANS[modelsState.planId] || PLANS.free_local;
    return {
      planId: modelsState.planId,
      plan: { ...plan, includedTiers: [...plan.includedTiers] },
      demoPlanPreview: true,
      billingMode: 'demo_preview',
      creditsRemaining: modelsState.creditsRemaining,
      customModels: modelsState.customModels.map(publicCustomModelView),
      routes: { ...modelsState.routes },
      costEstimate: estimateCostPerMeeting()
    };
  }

  function getAvailableModels() {
    const builtins = Object.values(BUILTIN_MODELS).map((m) => ({
      ...m,
      isCustom: false,
      unlocked: isModelUnlocked(m.id),
      requiredPlan: requiredPlanIdForTier(m.tier),
      isActiveBroadcast: modelsState.routes.broadcastHost === m.id,
      isActiveSynthesis: modelsState.routes.deepSynthesis === m.id
    }));
    const customs = modelsState.customModels.map((m) => ({
      ...publicCustomModelView(m),
      requiredPlan: null,
      isActiveBroadcast: modelsState.routes.broadcastHost === m.id,
      isActiveSynthesis: modelsState.routes.deepSynthesis === m.id
    }));
    return [...builtins, ...customs];
  }

  function setPlan(planId) {
    const nextPlan = PLANS[planId];
    if (!nextPlan) {
      return { ok: false, reason: 'unknown_plan', message: `Unknown plan: ${planId}` };
    }
    modelsState.planId = planId;
    modelsState.demoPlanPreview = true;
    modelsState.creditsRemaining = nextPlan.monthlyCredits;

    const resetSlots = [];
    for (const slot of VALID_SLOTS) {
      if (!isModelUnlocked(modelsState.routes[slot])) {
        modelsState.routes[slot] = 'loka-core-local';
        resetSlots.push(slot);
      }
    }

    persistModelsState();
    emitChange('plan_changed', { planId, creditsRemaining: modelsState.creditsRemaining, resetSlots });
    return {
      ok: true,
      planId,
      plan: { ...nextPlan, includedTiers: [...nextPlan.includedTiers] },
      creditsRemaining: modelsState.creditsRemaining,
      routes: { ...modelsState.routes },
      resetSlots,
      demoPlanPreview: true,
      notice: `Demo plan preview switched to ${nextPlan.name} (${nextPlan.priceLabel}) — no payment charged.`
    };
  }

  function setRoute(slot, modelId) {
    if (!VALID_SLOTS.includes(slot)) {
      return { ok: false, reason: 'invalid_slot', message: `Invalid slot: ${slot}` };
    }
    const found = findModelRecord(modelId);
    if (!found) {
      return { ok: false, reason: 'unknown_model', message: `Model not found: ${modelId}` };
    }
    if (!isModelUnlocked(modelId)) {
      return {
        ok: false,
        reason: 'upgrade_required',
        requiredTier: found.model.tier,
        requiredPlan: requiredPlanIdForTier(found.model.tier),
        modelId,
        message: `${found.model.name} requires the ${PLANS[requiredPlanIdForTier(found.model.tier)].name} demo plan.`
      };
    }

    modelsState.routes[slot] = modelId;
    persistModelsState();
    emitChange('route_changed', { slot, modelId });
    return {
      ok: true,
      slot,
      modelId,
      model: found.kind === 'custom' ? publicCustomModelView(found.model) : { ...found.model, unlocked: true, isCustom: false },
      routes: { ...modelsState.routes },
      costEstimate: estimateCostPerMeeting()
    };
  }

  function normalizeBaseUrl(format, rawUrl) {
    const candidate = String(rawUrl || '').trim() || DEFAULT_BASE_URLS[format] || '';
    if (!candidate) {
      return { ok: false, error: 'Base URL is required for custom endpoints.' };
    }
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return { ok: false, error: 'Endpoint URL must start with https:// or http://.' };
      }
      return { ok: true, url: candidate.replace(/\/+$/, ''), hostname: parsed.hostname.toLowerCase() };
    } catch {
      return { ok: false, error: 'Invalid endpoint URL format.' };
    }
  }

  function isLocalhostUrl(urlStr) {
    try {
      const h = new URL(urlStr).hostname.toLowerCase();
      return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
    } catch {
      return false;
    }
  }

  function addCustomModel(input = {}) {
    const format = VALID_FORMATS.includes(String(input.format || '').toLowerCase())
      ? String(input.format).toLowerCase()
      : 'openai';
    const name = trimText(input.name || input.modelId || 'Custom BYOK Model', 60);
    const modelId = String(input.modelId || '').trim();
    if (!modelId) {
      return { ok: false, reason: 'missing_model_id', error: 'Model ID is required (e.g. gpt-4o-mini or llama3.1).' };
    }
    const urlCheck = normalizeBaseUrl(format, input.baseUrl);
    if (!urlCheck.ok) {
      return { ok: false, reason: 'invalid_base_url', error: urlCheck.error };
    }

    const priceIn = Number(input.priceInPer1M);
    const safePriceIn = Number.isFinite(priceIn) && priceIn >= 0 ? priceIn : 0;
    const priceOut = Number(input.priceOutPer1M);
    const safePriceOut = Number.isFinite(priceOut) && priceOut >= 0
      ? priceOut
      : (safePriceIn > 0 ? Number((safePriceIn * 3).toFixed(4)) : 0);

    const record = {
      id: `byok_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      format,
      baseUrl: urlCheck.url,
      modelId,
      apiKey: String(input.apiKey || '').trim(),
      priceInPer1M: safePriceIn,
      priceOutPer1M: safePriceOut,
      addedAt: Date.now(),
      lastTestStatus: 'untested',
      lastTestMsg: ''
    };

    modelsState.customModels.push(record);
    persistModelsState();
    emitChange('custom_model_added', { id: record.id, name: record.name });

    const view = publicCustomModelView(record);
    return {
      ok: true,
      id: record.id,
      model: view
    };
  }

  function removeCustomModel(id) {
    const cleanId = String(id || '').trim();
    const idx = modelsState.customModels.findIndex((m) => m.id === cleanId);
    if (idx === -1) {
      return { ok: false, reason: 'not_found', message: `Custom model not found: ${cleanId}` };
    }
    modelsState.customModels.splice(idx, 1);
    const resetSlots = [];
    for (const slot of VALID_SLOTS) {
      if (modelsState.routes[slot] === cleanId) {
        modelsState.routes[slot] = 'loka-core-local';
        resetSlots.push(slot);
      }
    }
    persistModelsState();
    emitChange('custom_model_removed', { id: cleanId, resetSlots });
    return { ok: true, removedId: cleanId, resetSlots, routes: { ...modelsState.routes } };
  }

  function wipeApiKeys() {
    let wipedCount = 0;
    for (const m of modelsState.customModels) {
      if (m.apiKey) {
        m.apiKey = '';
        wipedCount++;
      }
      m.lastTestStatus = 'key_wiped';
      m.lastTestMsg = 'API key wiped from local storage.';
    }
    persistModelsState();
    emitChange('api_keys_wiped', { wipedCount });
    return { ok: true, wipedCount };
  }

  function computeSlotCostUsd(modelId, tokens) {
    const found = findModelRecord(modelId);
    if (!found) return 0;
    const priceIn = Number(found.model.priceInPer1M) || 0;
    const priceOut = Number(found.model.priceOutPer1M) || (priceIn > 0 ? priceIn * 3 : 0);
    return (tokens.input / 1000000) * priceIn + (tokens.output / 1000000) * priceOut;
  }

  function estimateCostPerMeeting() {
    const broadcastUsd = computeSlotCostUsd(modelsState.routes.broadcastHost, MEETING_TOKENS.broadcastHost);
    const synthesisUsd = computeSlotCostUsd(modelsState.routes.deepSynthesis, MEETING_TOKENS.deepSynthesis);
    const usd = Number((broadcastUsd + synthesisUsd).toFixed(4));
    const displayUsd = usd === 0 ? '$0.00' : `$${usd.toFixed(usd < 0.1 ? 3 : 2)}`;

    let comparisonTo27x = '';
    if (usd === 0) {
      comparisonTo27x = 'Free local vs $27 baseline (100% LLM cost saved)';
    } else {
      const ratio = BASELINE_MEETING_COST_USD / usd;
      const ratioStr = ratio >= 10 ? `${Math.round(ratio)}x` : `${ratio.toFixed(1)}x`;
      comparisonTo27x = `${ratioStr} lower than $27 Three-10x baseline`;
    }

    const broadcastMeta = findModelRecord(modelsState.routes.broadcastHost)?.model || BUILTIN_MODELS['loka-core-local'];
    const synthesisMeta = findModelRecord(modelsState.routes.deepSynthesis)?.model || BUILTIN_MODELS['loka-core-local'];
    const targetNote = usd <= TARGET_MEETING_COST_USD
      ? `below $${TARGET_MEETING_COST_USD.toFixed(2)} target`
      : `above $${TARGET_MEETING_COST_USD.toFixed(2)} target`;

    return {
      usd,
      baselineUsd: BASELINE_MEETING_COST_USD,
      targetUsd: TARGET_MEETING_COST_USD,
      broadcastUsd: Number(broadcastUsd.toFixed(4)),
      synthesisUsd: Number(synthesisUsd.toFixed(4)),
      comparisonTo27x,
      summary: `Est. ${displayUsd}/meeting LLM tokens (${broadcastMeta.name} + ${synthesisMeta.name}) · ${targetNote} vs $27 baseline (human review time excluded).`
    };
  }

  // --------------------------------------------------------------------------
  // Live HTTP Request Builders & Parsers (OpenAI / Anthropic / Gemini / Custom)
  // --------------------------------------------------------------------------
  function buildProviderRequest(model, { systemPrompt = '', userPrompt = 'Reply with OK.', maxTokens = 64 } = {}) {
    const base = String(model.baseUrl || '').replace(/\/+$/, '');
    const key = String(model.apiKey || '').trim();

    if (model.format === 'anthropic') {
      const url = /\/messages$/i.test(base) ? base : `${base}/messages`;
      const headers = {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      };
      if (key) headers['x-api-key'] = key;
      const body = {
        model: model.modelId,
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: userPrompt }]
      };
      if (systemPrompt) body.system = systemPrompt;
      return { url, headers, body, format: 'anthropic' };
    }

    if (model.format === 'gemini') {
      const rawUrl = /:generateContent/i.test(base)
        ? base
        : `${base}/models/${encodeURIComponent(model.modelId)}:generateContent`;
      const sep = rawUrl.includes('?') ? '&' : '?';
      const url = key ? `${rawUrl}${sep}key=${encodeURIComponent(key)}` : rawUrl;
      const body = {
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { maxOutputTokens: maxTokens, temperature: 0.2 }
      };
      if (systemPrompt) {
        body.systemInstruction = { parts: [{ text: systemPrompt }] };
      }
      return { url, headers: { 'Content-Type': 'application/json' }, body, format: 'gemini' };
    }

    // OpenAI-compatible (OpenAI, OpenRouter, Ollama /v1, custom gateways)
    const url = /\/chat\/completions$/i.test(base) ? base : `${base}/chat/completions`;
    const headers = { 'Content-Type': 'application/json' };
    if (key) headers.Authorization = `Bearer ${key}`;
    const messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    messages.push({ role: 'user', content: userPrompt });
    return {
      url,
      headers,
      body: {
        model: model.modelId,
        messages,
        max_tokens: maxTokens,
        temperature: 0.2
      },
      format: model.format
    };
  }

  function extractProviderText(format, data) {
    if (!data || typeof data !== 'object') return '';
    if (format === 'anthropic') {
      if (Array.isArray(data.content)) {
        return data.content.map((c) => (c && typeof c.text === 'string' ? c.text : '')).filter(Boolean).join('').trim();
      }
      return '';
    }
    if (format === 'gemini') {
      const parts = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
      if (Array.isArray(parts)) {
        return parts.map((p) => (p && typeof p.text === 'string' ? p.text : '')).filter(Boolean).join('').trim();
      }
      return '';
    }
    const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof content === 'string') return content.trim();
    if (Array.isArray(content)) {
      return content.map((part) => (typeof part === 'string' ? part : (part && part.text) || '')).filter(Boolean).join('').trim();
    }
    return '';
  }

  function isCorsLikeTypeError(err) {
    if (!err) return false;
    if (err.name === 'AbortError') return false;
    const msg = String(err.message || err).toLowerCase();
    return err.name === 'TypeError' || /failed to fetch|networkerror|load failed|cors/i.test(msg);
  }

  function parseLatencyMsFromLabel(label) {
    const s = String(label || '');
    const m = s.match(/([\d.]+)\s*(ms|s)/i);
    if (!m) return 600;
    const num = Number(m[1]);
    return m[2].toLowerCase() === 's' ? Math.round(num * 1000) : Math.round(num);
  }

  async function executeHttpCall(model, reqPayload, timeoutMs) {
    const fetchFn = globalScope && typeof globalScope.fetch === 'function' ? globalScope.fetch : null;
    if (!fetchFn) {
      return { ok: false, status: 'no_fetch', latencyMs: 0, message: 'fetch() is not available in this runtime.' };
    }
    const req = buildProviderRequest(model, reqPayload);
    const hasAbort = typeof AbortController === 'function';
    const controller = hasAbort ? new AbortController() : null;
    const timer = controller ? setTimeout(() => { try { controller.abort(); } catch {} }, timeoutMs) : null;
    const t0 = nowMs();

    try {
      const response = await fetchFn(req.url, {
        method: 'POST',
        headers: req.headers,
        body: JSON.stringify(req.body),
        signal: controller ? controller.signal : undefined
      });
      const latencyMs = Math.max(1, Math.round(nowMs() - t0));

      if (response.status === 401 || response.status === 403) {
        return {
          ok: false,
          status: 'auth_error',
          httpStatus: response.status,
          latencyMs,
          message: `Invalid API key or forbidden (HTTP ${response.status}). Check your key locally.`
        };
      }

      if (!response.ok) {
        let errSnippet = '';
        try {
          const text = await response.text();
          errSnippet = trimText(scrubKeyFromMessage(text, model.apiKey), 140);
        } catch {}
        return {
          ok: false,
          status: 'http_error',
          httpStatus: response.status,
          latencyMs,
          message: `Endpoint returned HTTP ${response.status}${errSnippet ? `: ${errSnippet}` : ''}`
        };
      }

      const data = await response.json();
      const text = extractProviderText(req.format, data);
      return {
        ok: true,
        status: 'connected',
        httpStatus: response.status,
        latencyMs,
        text: text || '(empty reply)'
      };
    } catch (err) {
      const latencyMs = Math.max(1, Math.round(nowMs() - t0));
      if (err && err.name === 'AbortError') {
        return {
          ok: false,
          status: 'timeout',
          latencyMs,
          message: `Connection timed out after ${Math.round(timeoutMs / 1000)}s. Verify endpoint URL or network.`
        };
      }
      if (isCorsLikeTypeError(err)) {
        return {
          ok: false,
          status: 'cors_blocked',
          latencyMs,
          message: 'Browser CORS blocked direct call — key saved locally; works via OpenRouter, local Ollama, or CORS proxy'
        };
      }
      return {
        ok: false,
        status: 'network_error',
        latencyMs,
        message: scrubKeyFromMessage(err && err.message ? err.message : String(err), model.apiKey)
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function testModelConnection(modelId) {
    const found = findModelRecord(modelId);
    if (!found) {
      return { ok: false, status: 'unknown_model', latencyMs: 0, message: `Model not found: ${modelId}` };
    }

    if (found.kind === 'builtin') {
      const m = found.model;
      if (!isModelUnlocked(m.id)) {
        return {
          ok: false,
          status: 'upgrade_required',
          requiredTier: m.tier,
          requiredPlan: requiredPlanIdForTier(m.tier),
          latencyMs: 0,
          message: `${m.name} is locked on your current plan. Switch demo plan preview to unlock.`
        };
      }
      if (m.id === 'loka-core-local') {
        return {
          ok: true,
          status: 'ready_local',
          mode: 'local_engine',
          latencyMs: 1,
          modelName: m.name,
          message: 'Local 4-pillar deterministic engine ready (<50ms, $0/meeting).'
        };
      }
      return {
        ok: true,
        status: 'ready_simulated',
        mode: 'paid_simulated',
        latencyMs: 12,
        modelName: m.name,
        message: `${m.name} unlocked in demo plan preview (simulated routing; add a BYOK key for live HTTP calls).`
      };
    }

    const custom = found.model;
    if (!custom.apiKey && !isLocalhostUrl(custom.baseUrl)) {
      custom.lastTestStatus = 'missing_key';
      custom.lastTestMsg = 'API key missing for remote endpoint.';
      persistModelsState();
      emitChange('custom_model_tested', { id: custom.id, status: 'missing_key' });
      return {
        ok: false,
        status: 'missing_key',
        latencyMs: 0,
        modelName: custom.name,
        message: custom.lastTestMsg
      };
    }

    const res = await executeHttpCall(
      custom,
      {
        systemPrompt: 'Respond with one short confirmation phrase (max 8 words).',
        userPrompt: 'Ping test from LokaChat v24.',
        maxTokens: 24
      },
      TEST_TIMEOUT_MS
    );

    custom.lastTestStatus = res.status;
    custom.lastTestMsg = res.ok
      ? `Connected in ${res.latencyMs}ms · "${trimText(res.text, 70)}"`
      : res.message;
    persistModelsState();
    emitChange('custom_model_tested', { id: custom.id, status: custom.lastTestStatus });

    if (res.ok) {
      return {
        ok: true,
        status: 'connected',
        mode: 'live_api',
        httpStatus: res.httpStatus,
        latencyMs: res.latencyMs,
        replySnippet: trimText(res.text, 120),
        modelName: custom.name,
        message: custom.lastTestMsg
      };
    }

    return {
      ok: false,
      status: res.status,
      httpStatus: res.httpStatus || null,
      latencyMs: res.latencyMs,
      modelName: custom.name,
      message: res.message
    };
  }

  async function invokeActiveModel(slot, payload = {}) {
    const safeSlot = VALID_SLOTS.includes(slot) ? slot : 'deepSynthesis';
    const systemPrompt = String(payload.systemPrompt || '');
    const userPrompt = String(payload.userPrompt || '');
    const fallbackText = String(payload.fallbackText || '');
    const maxTokens = Math.max(16, Math.min(2048, Number(payload.maxTokens) || 320));

    const routedId = modelsState.routes[safeSlot] || 'loka-core-local';
    const found = findModelRecord(routedId);

    if (found && found.kind === 'custom') {
      const custom = found.model;
      if (custom.baseUrl && (custom.apiKey || isLocalhostUrl(custom.baseUrl))) {
        const res = await executeHttpCall(
          custom,
          { systemPrompt, userPrompt, maxTokens },
          INVOKE_TIMEOUT_MS
        );
        if (res.ok) {
          return {
            ok: true,
            mode: 'live_api',
            text: res.text,
            latencyMs: res.latencyMs,
            modelId: custom.id,
            modelName: custom.name,
            creditsUsed: 0,
            creditsRemaining: modelsState.creditsRemaining
          };
        }
        return {
          ok: false,
          fallbackUsed: true,
          mode: 'local_engine',
          text: fallbackText,
          latencyMs: res.latencyMs,
          modelId: custom.id,
          modelName: custom.name,
          creditsUsed: 0,
          creditsRemaining: modelsState.creditsRemaining,
          errorStatus: res.status,
          errorMessage: res.message
        };
      }
    }

    if (found && found.kind === 'builtin' && found.model.id !== 'loka-core-local' && isModelUnlocked(found.model.id)) {
      const m = found.model;
      const creditCost = m.tier === 'ultra' ? 6 : 2;
      const used = Math.min(modelsState.creditsRemaining, creditCost);
      modelsState.creditsRemaining = Math.max(0, modelsState.creditsRemaining - used);
      persistModelsState();
      emitChange('credits_updated', { slot: safeSlot, modelId: m.id, creditsUsed: used, creditsRemaining: modelsState.creditsRemaining });

      return {
        ok: true,
        mode: 'paid_simulated',
        text: fallbackText,
        latencyMs: parseLatencyMsFromLabel(m.latencyLabel),
        modelId: m.id,
        modelName: m.name,
        creditsUsed: used,
        creditsRemaining: modelsState.creditsRemaining,
        notice: 'Demo plan preview response (simulated). Connect a BYOK key for live inference.'
      };
    }

    const local = BUILTIN_MODELS['loka-core-local'];
    return {
      ok: true,
      mode: 'local_engine',
      text: fallbackText,
      latencyMs: 12,
      modelId: local.id,
      modelName: local.name,
      creditsUsed: 0,
      creditsRemaining: modelsState.creditsRemaining
    };
  }

  return Object.freeze({
    // Part 1: Floating Idea Sky & 1-Click Human-to-Human Matching
    VALID_SCOPES,
    DEFAULT_IDEAS,
    getFloatingIdeas,
    addCustomIdea,
    removeCustomIdea,
    clearCustomIdeas,
    matchPeopleForIdea,

    // Part 2: Paid Models + Custom BYOK API Engine
    MODELS_STORAGE_KEY,
    IDEAS_STORAGE_KEY,
    PLANS,
    BUILTIN_MODELS,
    getModelsState,
    getAvailableModels,
    setPlan,
    isModelUnlocked,
    setRoute,
    addCustomModel,
    removeCustomModel,
    wipeApiKeys,
    maskApiKey,
    estimateCostPerMeeting,
    testModelConnection,
    invokeActiveModel,
    subscribe
  });
});
