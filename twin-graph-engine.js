/* Deep Middle-Layer Engine:
 * 1. Person as 4-Category Attribute Graph (has / wants / avoids / trust_basis) + Internal Sub-Roles (Organization)
 * 2. Communication as Append-Only Attribute Exchange Segments (real vs simulated strictly separated)
 * 3. Directed Per-Topic Trust Edges (none / say / lend / give + fulfillment ledger + time decay + raw quote provenance)
 * 4. 4-Layer Prompt-Cached Context Window with Strict Perspective Isolation (zero cross-viewer leakage)
 * 5. Two-Way Exchange Matching, Multi-Hop Path + Favor Cost, 3-Party Exchange Rings, and 10-Min Provenance & Purge
 * Dual-mode: Browser (window.TwinGraphEngine) + Node.js (module.exports) for deterministic Harness evaluation.
 */
(function (root, factory) {
  const api = factory(typeof window !== 'undefined' ? window : globalThis);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TwinGraphEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (globalScope) {
  const STORAGE_KEY = 'loka-twin-graph-v2';

  const TRUST_RANK = { none: 0, say: 1, lend: 2, give: 3 };
  const TRUST_META = {
    none: { id: 'none', rank: 0, label: 'None (Level 0)', cn: '无', risk: 'Zero prior risk taken', maxAsk: 'Public info only — verify before reaching out' },
    say:  { id: 'say',  rank: 1, label: 'Say (Level 1)',  cn: '说', risk: 'Shares non-public candor', maxAsk: 'Ask for candid perspective on 1 concrete problem' },
    lend: { id: 'lend', rank: 2, label: 'Lend (Level 2)', cn: '借', risk: 'Lends social capital / warm intro', maxAsk: 'Ask for low-pressure double-opt-in intro' },
    give: { id: 'give', rank: 3, label: 'Give (Level 3)', cn: '给', risk: 'Commits capital or decision authority', maxAsk: 'Propose concrete commitment or terms' }
  };

  const DEED_VERBS_RE = /\b(founded|co-founded|built|shipped|bought|underwrote|led|backed|invested|acquired|launched|scaled|financed|deployed|created|operated|ran|managed)\b/i;
  const HYPE_ONLY_RE = /\b(visionary|passionate|thought leader|evangelist|guru|advisor|synergy|disruptive|revolutionary)\b/i;

  function safeStorageGet(key) {
    try {
      if (globalScope && globalScope.localStorage) {
        return JSON.parse(globalScope.localStorage.getItem(key) || 'null');
      }
    } catch {}
    return null;
  }

  function safeStorageSet(key, value) {
    try {
      if (globalScope && globalScope.localStorage) {
        globalScope.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch {}
  }

  function domainOf(url) {
    try {
      return new URL(String(url || '')).hostname.replace(/^www\./, '').toLowerCase();
    } catch {
      return '';
    }
  }

  function tokenize(text) {
    return [...new Set(
      String(text || '')
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
        .split(/\s+/)
        .filter(w => w.length >= 2)
    )];
  }

  function daysBetween(dateStr, nowMs = Date.now()) {
    const t = Date.parse(dateStr || '');
    if (!Number.isFinite(t)) return 60;
    return Math.max(0, Math.round((nowMs - t) / 86400000));
  }

  /* Seed rich owner + key counterparties + real dated communication segments (strictly owner-private) */
  function createSeedGraphState() {
    const now = Date.now();
    return {
      version: 2,
      updatedAt: now,
      ownerKey: 'me',
      doNotContact: {},
      purgedKeys: {},
      // Curated internal sub-role & attribute enrichments for Owner and core network nodes
      nodes: {
        me: {
          key: 'me',
          name: 'You (Founder)',
          role: 'Founder',
          organization: 'Cash-flow Exchange',
          region: 'US / Global',
          subRoles: [
            { id: 'builder', label: 'Product & Underwriting Builder', speaksWhen: ['underwriting', 'cohort', 'product', 'data'] },
            { id: 'fundraiser', label: 'Capital & Liquidity Lead', speaksWhen: ['anchor', 'capital', 'fundraising', 'terms'] }
          ],
          attributes: [
            { id: 'me_has_1', personKey: 'me', kind: 'has', text: 'Raw 40-company recurring-revenue billing cohort audit exposing 3 adverse-selection failure modes', kindOfClaim: 'deed', sourceUrl: 'owner://cohort-audit-v2', sourceDomain: 'owner-verified', date: '2026-12-10', visibility: 'shared', independent: true, subRole: 'builder' },
            { id: 'me_has_2', personKey: 'me', kind: 'has', text: 'Direct settlement & live underwriting telemetry prototype for sub-$5M SaaS receivables', kindOfClaim: 'deed', sourceUrl: 'owner://exchange-spec-v1', sourceDomain: 'owner-verified', date: '2026-12-15', visibility: 'shared', independent: true, subRole: 'builder' },
            { id: 'me_has_3', personKey: 'me', kind: 'has', text: 'Firsthand benchmark dataset comparing subscription payback across 40 mobile & SaaS apps', kindOfClaim: 'deed', sourceUrl: 'owner://benchmark-40', sourceDomain: 'owner-verified', date: '2026-12-12', visibility: 'shared', independent: true, subRole: 'builder' },
            { id: 'me_wants_1', personKey: 'me', kind: 'wants', text: 'Institutional buyers & exchange operators who actually underwrote recurring-revenue bids', kindOfClaim: 'deed', sourceUrl: 'owner://intent', sourceDomain: 'owner-verified', date: '2026-12-20', visibility: 'owner_private', independent: true, subRole: 'fundraiser' },
            { id: 'me_wants_2', personKey: 'me', kind: 'wants', text: 'Real underwriting veto criteria, adverse-selection lessons, and first institutional bid path', kindOfClaim: 'deed', sourceUrl: 'owner://intent', sourceDomain: 'owner-verified', date: '2026-12-20', visibility: 'owner_private', independent: true, subRole: 'builder' },
            { id: 'me_avoids_1', personKey: 'me', kind: 'avoids', text: 'Pure pitch-deck advisors without real transaction volume', kindOfClaim: 'deed', sourceUrl: 'owner://intent', sourceDomain: 'owner-verified', date: '2026-12-20', visibility: 'owner_private', independent: true, subRole: 'builder' },
            { id: 'me_avoids_2', personKey: 'me', kind: 'avoids', text: 'Generic warm intros with zero underwriting proof', kindOfClaim: 'deed', sourceUrl: 'owner://intent', sourceDomain: 'owner-verified', date: '2026-12-20', visibility: 'owner_private', independent: true, subRole: 'fundraiser' },
            { id: 'me_trust_1', personKey: 'me', kind: 'trust_basis', text: 'Trusts people who name specific failed trades and verifiable numbers over hype', kindOfClaim: 'deed', sourceUrl: 'owner://tom', sourceDomain: 'owner-verified', date: '2026-12-18', visibility: 'owner_private', independent: true, subRole: 'builder' }
          ]
        },
        'intro:will-davis': {
          key: 'intro:will-davis',
          name: 'Will Davis',
          role: 'Institutional Buyer',
          organization: 'KSD Capital',
          region: 'United States',
          subRoles: [
            { id: 'underwriter', label: 'Receivables Underwriter', speaksWhen: ['underwriting', 'cohort', 'risk', 'pipe'] },
            { id: 'connector', label: 'Operator Introducer', speaksWhen: ['intro', 'exchange', 'harry'] }
          ],
          attributes: [
            { id: 'wd_has_1', personKey: 'intro:will-davis', kind: 'has', text: 'Bought short-duration subscription receivables across SaaS companies via Pipe', kindOfClaim: 'deed', sourceUrl: 'https://www.institutionalinvestor.com/article/2bstlvcy8lgwuff6rbx8g/corner-office/how-a-new-asset-class-is-growing-out-of-subscription-revenue', sourceDomain: 'institutionalinvestor.com', date: '2022-06-14', visibility: 'public', independent: true, subRole: 'underwriter' },
            { id: 'wd_has_2', personKey: 'intro:will-davis', kind: 'has', text: 'Direct buyer-side channel into Pipe leadership and recurring-revenue credit desks', kindOfClaim: 'deed', sourceUrl: 'https://www.ksd.capital/', sourceDomain: 'ksd.capital', date: '2026-09-10', visibility: 'public', independent: true, subRole: 'connector' },
            { id: 'wd_wants_1', personKey: 'intro:will-davis', kind: 'wants', text: 'Clean raw billing-cohort default data on sub-$5M SaaS receivables before allocating', kindOfClaim: 'inferred', sourceUrl: 'https://www.institutionalinvestor.com/article/2bstlvcy8lgwuff6rbx8g/corner-office/how-a-new-asset-class-is-growing-out-of-subscription-revenue', sourceDomain: 'institutionalinvestor.com', date: '2026-11-18', visibility: 'owner_private', independent: true, subRole: 'underwriter' },
            { id: 'wd_avoids_1', personKey: 'intro:will-davis', kind: 'avoids', text: 'Founders who pitch projected TAM without raw delinquency cohorts', kindOfClaim: 'deed', sourceUrl: 'owner://seg_01', sourceDomain: 'owner-verified', date: '2026-11-18', visibility: 'owner_private', independent: true, subRole: 'underwriter' },
            { id: 'wd_trust_1', personKey: 'intro:will-davis', kind: 'trust_basis', text: 'Respects counterparties who follow through on promised data memos on time', kindOfClaim: 'deed', sourceUrl: 'owner://seg_01', sourceDomain: 'owner-verified', date: '2026-11-18', visibility: 'owner_private', independent: true, subRole: 'connector' }
          ]
        },
        'intro:alex-danco': {
          key: 'intro:alex-danco',
          name: 'Alex Danco',
          role: 'Fintech & Capital Analyst',
          organization: 'Independent / Shopify alum',
          region: 'North America',
          subRoles: [
            { id: 'analyst', label: 'Market Structure Writer', speaksWhen: ['underwriting', 'exchange', 'pipe', 'story'] }
          ],
          attributes: [
            { id: 'ad_has_1', personKey: 'intro:alex-danco', kind: 'has', text: 'Conducted primary deep-dive interview with Harry Hurst on Pipe trading mechanics', kindOfClaim: 'deed', sourceUrl: 'https://alexdanco.com/2020/07/28/its-not-debt-its-better-an-interview-with-harry-hurst-of-pipe/', sourceDomain: 'alexdanco.com', date: '2020-07-28', visibility: 'public', independent: true, subRole: 'analyst' },
            { id: 'ad_wants_1', personKey: 'intro:alex-danco', kind: 'wants', text: 'Non-obvious empirical patterns from real recurring-revenue billing datasets', kindOfClaim: 'inferred', sourceUrl: 'https://alexdanco.com/', sourceDomain: 'alexdanco.com', date: '2026-10-05', visibility: 'public', independent: true, subRole: 'analyst' },
            { id: 'ad_avoids_1', personKey: 'intro:alex-danco', kind: 'avoids', text: 'PR pitches disguised as research questions', kindOfClaim: 'inferred', sourceUrl: 'https://alexdanco.com/', sourceDomain: 'alexdanco.com', date: '2026-10-05', visibility: 'public', independent: true, subRole: 'analyst' }
          ]
        },
        'expert:cohort-auditor': {
          key: 'expert:cohort-auditor',
          name: 'Elena Park',
          role: 'Credit Data Auditor',
          organization: 'RevRisk Labs',
          region: 'United States',
          subRoles: [
            { id: 'auditor', label: 'Subscription Default Specialist', speaksWhen: ['cohort', 'data', 'verification', 'ring'] }
          ],
          attributes: [
            { id: 'ep_has_1', personKey: 'expert:cohort-auditor', kind: 'has', text: 'Independent verification framework trusted by institutional receivables committees', kindOfClaim: 'deed', sourceUrl: 'owner://network-revrisk', sourceDomain: 'owner-verified', date: '2026-11-28', visibility: 'owner_private', independent: true, subRole: 'auditor' },
            { id: 'ep_wants_1', personKey: 'expert:cohort-auditor', kind: 'wants', text: 'Anonymized 40-company billing benchmark dataset to calibrate SaaS churn models', kindOfClaim: 'deed', sourceUrl: 'owner://seg_03', sourceDomain: 'owner-verified', date: '2026-11-28', visibility: 'owner_private', independent: true, subRole: 'auditor' },
            { id: 'ep_avoids_1', personKey: 'expert:cohort-auditor', kind: 'avoids', text: 'Unverified self-reported ARR spreadsheets', kindOfClaim: 'deed', sourceUrl: 'owner://seg_03', sourceDomain: 'owner-verified', date: '2026-11-28', visibility: 'owner_private', independent: true, subRole: 'auditor' }
          ]
        }
      },
      // Append-only REAL communication segments (strictly isSimulated: false; never mixed with simulated chats!)
      segments: [
        {
          id: 'seg_01',
          actors: ['me', 'intro:will-davis'],
          speaker: 'intro:will-davis',
          presentKeys: ['me', 'intro:will-davis'],
          topic: 'underwriting',
          gave: 'Candid buyer-side note on which Pipe receivables failed credit committee',
          took: 'Commitment to share 40-company billing cohort breakdown',
          promised: 'You promised Will Davis the 40-company cohort anomaly note (now 14 days overdue)',
          promisedBy: 'me',
          fulfilled: false,
          rawQuote: 'Send me the 40-company billing cohort anomalies once cleaned — I can tell you in 10 minutes what our credit committee would reject, and if it holds up I can ask Harry directly.',
          date: '2026-11-29',
          isSimulated: false
        },
        {
          id: 'seg_02',
          actors: ['me', 'intro:will-davis'],
          speaker: 'intro:will-davis',
          presentKeys: ['me', 'intro:will-davis'],
          topic: 'timing',
          gave: 'Private market-timing signal on Q4 buyer allocations',
          took: 'Context on your recurring-revenue exchange timeline',
          promised: '',
          promisedBy: '',
          fulfilled: true,
          rawQuote: 'Most institutional receivables desks lock new asset-class allocations in December; fresh Q1 mandate windows open second week of January.',
          date: '2026-12-08',
          isSimulated: false
        },
        {
          id: 'seg_03',
          actors: ['me', 'expert:cohort-auditor'],
          speaker: 'expert:cohort-auditor',
          presentKeys: ['me', 'expert:cohort-auditor'],
          topic: 'ring_exchange',
          gave: 'Willingness to co-sign cohort audit methodology for institutional buyers',
          took: 'Access to anonymized 40-company billing benchmark data',
          promised: 'Elena Park offered a 1-page third-party audit note in exchange for anonymized benchmark rows',
          promisedBy: 'expert:cohort-auditor',
          fulfilled: true,
          rawQuote: 'If you share the anonymized 40-company billing decay curves, I will co-review your verification methodology — credit committees at KSD and similar funds already know our framework.',
          date: '2026-12-02',
          isSimulated: false
        },
        {
          id: 'seg_04',
          actors: ['intro:will-davis', 'exchange:pipe:harry-hurst'],
          speaker: 'intro:will-davis',
          presentKeys: ['intro:will-davis', 'exchange:pipe:harry-hurst'],
          topic: 'underwriting',
          gave: 'Direct institutional bids on short-duration SaaS receivables',
          took: 'Verified recurring revenue order flow on Pipe',
          promised: 'Ongoing buyer feedback on cohort underwriting quality',
          promisedBy: 'intro:will-davis',
          fulfilled: true,
          rawQuote: 'We evaluated and bid directly on recurring subscription receivables on Pipe as an early institutional buyer.',
          date: '2022-06-14',
          isSimulated: false
        }
      ],
      // Directed per-topic trust edges (strictly owner-private; A->B is distinct from B->A!)
      relationships: [
        {
          id: 'rel_wd_to_me',
          fromKey: 'intro:will-davis',
          toKey: 'me',
          howMet: 'Direct operator exchange on SaaS receivables underwriting',
          topic: 'underwriting',
          trustLevel: 'say', // Will shared candid private timing & criteria with you -> Say (Level 1)
          promisedCount: 2,
          fulfilledCount: 1, // 1 overdue promise from you to Will!
          overduePromise: '40-company cohort anomaly note (14d overdue)',
          quoteSegmentId: 'seg_01',
          lastInteraction: '2026-12-08',
          ownerPrivate: true
        },
        {
          id: 'rel_me_to_wd',
          fromKey: 'me',
          toKey: 'intro:will-davis',
          howMet: 'Verified KSD Capital buyer record + direct exchange',
          topic: 'underwriting',
          trustLevel: 'lend',
          promisedCount: 1,
          fulfilledCount: 1,
          overduePromise: '',
          quoteSegmentId: 'seg_02',
          lastInteraction: '2026-12-08',
          ownerPrivate: true
        },
        {
          id: 'rel_wd_to_harry',
          fromKey: 'intro:will-davis',
          toKey: 'exchange:pipe:harry-hurst',
          howMet: 'Early institutional buyer trading on Pipe',
          topic: 'underwriting',
          trustLevel: 'lend',
          promisedCount: 3,
          fulfilledCount: 3,
          overduePromise: '',
          quoteSegmentId: 'seg_04',
          lastInteraction: '2026-09-15',
          ownerPrivate: true
        },
        {
          id: 'rel_harry_to_wd',
          fromKey: 'exchange:pipe:harry-hurst',
          toKey: 'intro:will-davis',
          howMet: 'Institutional counterparty on Pipe',
          topic: 'underwriting',
          trustLevel: 'lend',
          promisedCount: 3,
          fulfilledCount: 3,
          overduePromise: '',
          quoteSegmentId: 'seg_04',
          lastInteraction: '2026-09-15',
          ownerPrivate: true
        },
        {
          id: 'rel_ep_to_me',
          fromKey: 'expert:cohort-auditor',
          toKey: 'me',
          howMet: 'Billing cohort methodology review',
          topic: 'underwriting',
          trustLevel: 'lend',
          promisedCount: 1,
          fulfilledCount: 1,
          overduePromise: '',
          quoteSegmentId: 'seg_03',
          lastInteraction: '2026-12-02',
          ownerPrivate: true
        },
        {
          id: 'rel_ad_to_harry',
          fromKey: 'intro:alex-danco',
          toKey: 'exchange:pipe:harry-hurst',
          howMet: 'Primary founder interview on Pipe trading mechanics',
          topic: 'story',
          trustLevel: 'say',
          promisedCount: 1,
          fulfilledCount: 1,
          overduePromise: '',
          quoteSegmentId: '',
          lastInteraction: '2025-11-10',
          ownerPrivate: true
        },
        {
          id: 'rel_me_to_ad',
          fromKey: 'me',
          toKey: 'intro:alex-danco',
          howMet: 'Public research notes',
          topic: 'story',
          trustLevel: 'say',
          promisedCount: 0,
          fulfilledCount: 0,
          overduePromise: '',
          quoteSegmentId: '',
          lastInteraction: '2026-10-12',
          ownerPrivate: true
        }
      ]
    };
  }

  let MEM_STATE = null;

  function readState() {
    if (MEM_STATE) return MEM_STATE;
    const saved = safeStorageGet(STORAGE_KEY);
    if (saved && saved.version === 2 && saved.nodes && Array.isArray(saved.relationships)) {
      MEM_STATE = saved;
      return MEM_STATE;
    }
    MEM_STATE = createSeedGraphState();
    saveState(MEM_STATE);
    return MEM_STATE;
  }

  function saveState(state) {
    state.updatedAt = Date.now();
    MEM_STATE = state;
    safeStorageSet(STORAGE_KEY, state);
    if (globalScope && typeof globalScope.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      globalScope.dispatchEvent(new CustomEvent('twin:graph-updated', { detail: state }));
    }
    return state;
  }

  function resetState() {
    MEM_STATE = createSeedGraphState();
    return saveState(MEM_STATE);
  }

  /* Dynamically build/hydrate a Person's 4-Category Attribute Graph + Internal Sub-Roles from any corpus person */
  function getPersonGraph(personOrKey, corpusPerson = null) {
    const state = readState();
    const key = typeof personOrKey === 'string' ? personOrKey : personOrKey?.key;
    if (!key) return null;
    if (state.purgedKeys && state.purgedKeys[key]) {
      return {
        key,
        name: corpusPerson?.name || key,
        purged: true,
        doNotContact: true,
        subRoles: [],
        attributes: []
      };
    }

    const existing = state.nodes[key];
    const person = corpusPerson || (typeof personOrKey === 'object' ? personOrKey : null)
      || globalScope?.TwinPeopleCorpus?.findByKey?.(key) || null;

    if (existing && !person) return existing;

    const attrs = existing ? [...existing.attributes] : [];
    const seenTexts = new Set(attrs.map(a => a.text.toLowerCase()));

    const pushAttr = (attr) => {
      if (!attr.text || seenTexts.has(attr.text.toLowerCase())) return;
      seenTexts.add(attr.text.toLowerCase());
      attrs.push(attr);
    };

    const subRoles = existing?.subRoles?.length ? [...existing.subRoles] : [];

    if (person) {
      const roleCat = person.roleCategory || 'founder';
      if (!subRoles.length) {
        if (roleCat === 'investor') {
          subRoles.push(
            { id: 'thesis_scout', label: 'Thesis & Edge Scout', speaksWhen: ['thesis', 'cohort', 'data', 'benchmark', 'review', 'say'] },
            { id: 'credit_committee', label: 'IC / Risk Committee Guard', speaksWhen: ['anchor', 'capital', 'terms', 'give', 'valuation', 'first-time'] }
          );
        } else if (roleCat === 'founder') {
          subRoles.push(
            { id: 'operator_self', label: 'Firsthand Builder Self', speaksWhen: ['underwriting', 'cohort', 'cold start', 'liquidity', 'review', 'say'] },
            { id: 'time_guard', label: 'Time & Signal Gatekeeper', speaksWhen: ['pitch', 'cold', 'generic', 'give', 'anchor'] }
          );
        } else {
          subRoles.push(
            { id: 'practitioner', label: 'Domain Practitioner', speaksWhen: ['underwriting', 'data', 'product', 'say'] },
            { id: 'risk_guard', label: 'Downside & Reputation Guard', speaksWhen: ['terms', 'give', 'commitment'] }
          );
        }
      }

      const primaryUrl = person.sources?.[0]?.url || person.website || '';
      const primaryDom = domainOf(primaryUrl);
      const bio = String(person.bio || '').trim();
      const desc = String(person.companyDescription || '').trim();
      const isDeedBio = DEED_VERBS_RE.test(bio) && !HYPE_ONLY_RE.test(bio);

      // 1. HAS (what they actually built/control — sourced per independent record)
      if (bio) {
        pushAttr({
          id: `${key}:has:bio`,
          personKey: key,
          kind: 'has',
          text: bio,
          kindOfClaim: isDeedBio ? 'deed' : 'claim',
          sourceUrl: primaryUrl,
          sourceDomain: primaryDom,
          date: person.date || '2025-08-01',
          visibility: 'public',
          independent: Boolean(primaryUrl),
          subRole: subRoles[0]?.id || 'operator_self'
        });
      }
      if (desc && desc !== bio) {
        const secondSrc = person.sources?.[1] || person.sources?.[0];
        pushAttr({
          id: `${key}:has:desc`,
          personKey: key,
          kind: 'has',
          text: desc,
          kindOfClaim: person.hasQuantifiedOutcome || DEED_VERBS_RE.test(desc) ? 'deed' : 'claim',
          sourceUrl: secondSrc?.url || primaryUrl,
          sourceDomain: domainOf(secondSrc?.url || primaryUrl),
          date: person.date || '2025-09-01',
          visibility: 'public',
          independent: Boolean(secondSrc?.url),
          subRole: subRoles[0]?.id || 'operator_self'
        });
      }
      // Every additional independent source adds verifiable provenance
      (person.sources || []).forEach((s, idx) => {
        if (!s?.url) return;
        const isDeedSource = s.type === 'interview' || s.type === 'press' || /interview|raises|portfolio|exchange|buyer|yc|github/i.test(`${s.label} ${s.url}`);
        pushAttr({
          id: `${key}:src:${idx}`,
          personKey: key,
          kind: 'trust_basis',
          text: `Corroborated record: ${s.label || s.domain}`,
          kindOfClaim: isDeedSource ? 'deed' : 'claim',
          sourceUrl: s.url,
          sourceDomain: s.domain || domainOf(s.url),
          date: s.date || '2025-10-01',
          visibility: 'public',
          independent: true,
          subRole: subRoles[0]?.id || 'operator_self'
        });
      });

      // 2. WANTS (what draws their attention — inferred from topic/role/focus)
      const wantText = roleCat === 'investor'
        ? `Verifiable cohort metrics, real customer retention, and non-consensus edge in ${(person.tags || []).slice(0, 2).join(' / ') || person.organization}`
        : `Sharp empirical data and real failure-mode diagnostics on ${desc || person.organization}`;
      pushAttr({
        id: `${key}:wants:core`,
        personKey: key,
        kind: 'wants',
        text: wantText,
        kindOfClaim: 'inferred',
        sourceUrl: primaryUrl,
        sourceDomain: primaryDom,
        date: '2026-11-01',
        visibility: 'owner_private',
        independent: false,
        subRole: subRoles[0]?.id || 'operator_self'
      });

      // 3. AVOIDS (internal committee/gatekeeper blockers — from caveats & role patterns)
      (person.caveats || []).forEach((cav, idx) => {
        pushAttr({
          id: `${key}:avoids:cav:${idx}`,
          personKey: key,
          kind: 'avoids',
          text: cav,
          kindOfClaim: 'deed',
          sourceUrl: person.sources?.[1]?.url || primaryUrl,
          sourceDomain: domainOf(person.sources?.[1]?.url || primaryUrl),
          date: '2026-10-15',
          visibility: 'owner_private',
          independent: true,
          subRole: subRoles[1]?.id || subRoles[0]?.id
        });
      });
      pushAttr({
        id: `${key}:avoids:hype`,
        personKey: key,
        kind: 'avoids',
        text: roleCat === 'investor'
          ? 'Generic cold pitches without verified cohort numbers or proven team cohesion'
          : 'Generic AI outreach templates and unverified hype claims',
        kindOfClaim: 'inferred',
        sourceUrl: primaryUrl,
        sourceDomain: primaryDom,
        date: '2026-11-01',
        visibility: 'owner_private',
        independent: false,
        subRole: subRoles[1]?.id || subRoles[0]?.id
      });

      // 4. Counterparty link -> auto-wire directed relationship if not yet recorded
      if (person.counterparty?.name) {
        pushAttr({
          id: `${key}:trust:counterparty`,
          personKey: key,
          kind: 'trust_basis',
          text: `Counterparty verification via ${person.counterparty.name} (${person.counterparty.org}): ${person.counterparty.why}`,
          kindOfClaim: 'deed',
          sourceUrl: person.counterparty.proofUrl || primaryUrl,
          sourceDomain: domainOf(person.counterparty.proofUrl || primaryUrl) || 'counterparty-proof',
          date: '2025-11-01',
          visibility: 'public',
          independent: true,
          subRole: subRoles[1]?.id || subRoles[0]?.id
        });
      }
    }

    return {
      key,
      name: person?.name || existing?.name || key,
      role: person?.role || existing?.role || '',
      organization: person?.organization || existing?.organization || '',
      region: person?.location || existing?.region || '',
      doNotContact: Boolean(state.doNotContact?.[key]),
      purged: false,
      subRoles,
      attributes: attrs
    };
  }

  /* Select WHICH internal sub-role speaks in this task context (Spec: "先问这种情况下，是他的哪一部分在说话") */
  function selectActiveSubRole(personGraph, taskContext = '') {
    if (!personGraph?.subRoles?.length) {
      return { active: { id: 'default', label: 'General Persona' }, opposing: null };
    }
    const lower = String(taskContext || '').toLowerCase();
    let best = personGraph.subRoles[0];
    let bestScore = -1;
    for (const sr of personGraph.subRoles) {
      const hits = (sr.speaksWhen || []).filter(kw => lower.includes(kw)).length;
      if (hits > bestScore) {
        bestScore = hits;
        best = sr;
      }
    }
    const opposing = personGraph.subRoles.find(sr => sr.id !== best.id) || null;
    return { active: best, opposing };
  }

  /* Compute effective directed trust level with time decay & fulfillment ratio */
  function getEffectiveTrust(edge, nowMs = Date.now()) {
    if (!edge) {
      return { rawLevel: 'none', effectiveLevel: 'none', effectiveRank: 0, decayed: false, fulfillmentRatio: null, overduePromise: '' };
    }
    const rawRank = TRUST_RANK[edge.trustLevel] || 0;
    const ageDays = daysBetween(edge.lastInteraction, nowMs);
    const decayed = ageDays > 180 && rawRank > 1;
    let effectiveRank = decayed ? rawRank - 1 : rawRank;
    // Unfulfilled overdue promise reduces effective trust willingness until fulfilled
    if (edge.overduePromise && effectiveRank > 0) {
      effectiveRank = Math.max(1, effectiveRank);
    }
    const rankToLevel = ['none', 'say', 'lend', 'give'];
    const fulfillmentRatio = edge.promisedCount > 0
      ? Number((edge.fulfilledCount / edge.promisedCount).toFixed(2))
      : null;

    return {
      rawLevel: edge.trustLevel,
      effectiveLevel: rankToLevel[effectiveRank] || 'none',
      effectiveRank,
      decayed,
      ageDays,
      fulfillmentRatio,
      overduePromise: edge.overduePromise || ''
    };
  }

  /* Get directed relationship edge(s) for a pair */
  function getDirectedEdge(fromKey, toKey, topic = '') {
    const state = readState();
    const matches = state.relationships.filter(r => r.fromKey === fromKey && r.toKey === toKey);
    if (!matches.length) return null;
    if (topic) {
      const exact = matches.find(r => r.topic === topic);
      if (exact) return exact;
    }
    return matches.sort((a, b) => (TRUST_RANK[b.trustLevel] || 0) - (TRUST_RANK[a.trustLevel] || 0))[0];
  }

  /* Append a REAL communication segment & update directed trust edge (never accepts simulated chats!) */
  function recordRealExchange({ actors = [], speaker = '', presentKeys = [], topic = 'general', gave = '', took = '', promised = '', promisedBy = '', fulfilled = null, rawQuote = '', date = '' }) {
    const state = readState();
    const seg = {
      id: 'seg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      actors: [...new Set(actors)],
      speaker,
      presentKeys: [...new Set(presentKeys.length ? presentKeys : actors)],
      topic,
      gave,
      took,
      promised,
      promisedBy,
      fulfilled,
      rawQuote: String(rawQuote || '').trim(),
      date: date || new Date().toISOString().slice(0, 10),
      isSimulated: false
    };
    state.segments.push(seg);

    // Update directed edge if speaker shared candor/intro/commitment with owner
    const other = actors.find(k => k !== state.ownerKey);
    if (other) {
      let edge = state.relationships.find(r => r.fromKey === other && r.toKey === state.ownerKey && r.topic === topic)
        || state.relationships.find(r => r.fromKey === other && r.toKey === state.ownerKey);
      if (!edge) {
        edge = {
          id: `rel_${other}_to_${state.ownerKey}`,
          fromKey: other,
          toKey: state.ownerKey,
          howMet: 'Recorded communication exchange',
          topic,
          trustLevel: 'say',
          promisedCount: 0,
          fulfilledCount: 0,
          overduePromise: '',
          quoteSegmentId: seg.id,
          lastInteraction: seg.date,
          ownerPrivate: true
        };
        state.relationships.push(edge);
      }
      edge.lastInteraction = seg.date;
      edge.quoteSegmentId = seg.id;
      if (fulfilled === true) {
        edge.fulfilledCount = (edge.fulfilledCount || 0) + 1;
        edge.promisedCount = Math.max(edge.promisedCount || 0, edge.fulfilledCount);
        edge.overduePromise = '';
        // Small exchange fulfilled can step trust up from say -> lend
        if (edge.trustLevel === 'say' && edge.fulfilledCount >= 2) {
          edge.trustLevel = 'lend';
        }
      }
    }

    saveState(state);
    return seg;
  }

  /* Mark an overdue promise as fulfilled (e.g. delivering Will Davis's 40-company note!) */
  function fulfillPromise(edgeId) {
    const state = readState();
    const edge = state.relationships.find(r => r.id === edgeId);
    if (!edge) return null;
    edge.fulfilledCount = Math.max((edge.fulfilledCount || 0) + 1, edge.promisedCount || 1);
    edge.promisedCount = Math.max(edge.promisedCount || 1, edge.fulfilledCount);
    const cleared = edge.overduePromise;
    edge.overduePromise = '';
    edge.lastInteraction = new Date().toISOString().slice(0, 10);
    if (edge.trustLevel === 'say') edge.trustLevel = 'lend';
    if (cleared) {
      state.segments.push({
        id: 'seg_fulfill_' + Date.now(),
        actors: [state.ownerKey, edge.fromKey],
        speaker: state.ownerKey,
        presentKeys: [state.ownerKey, edge.fromKey],
        topic: edge.topic || 'underwriting',
        gave: `Delivered promised item: ${cleared}`,
        took: 'Fulfilled trust ledger & unlocked Lend-tier warm intro',
        promised: '',
        promisedBy: '',
        fulfilled: true,
        rawQuote: `Delivered promised ${cleared} ahead of asking for an introduction.`,
        date: edge.lastInteraction,
        isSimulated: false
      });
    }
    saveState(state);
    return edge;
  }

  /* Two-Way Attribute Exchange Evaluator (Spec: 对得上 + 不碰线 + 够得着) */
  function evaluateTwoWayExchange(targetPersonOrKey, intent = null, topic = 'underwriting') {
    const state = readState();
    const ownerGraph = getPersonGraph(state.ownerKey);
    const targetGraph = getPersonGraph(targetPersonOrKey);
    if (!ownerGraph || !targetGraph || targetGraph.purged) {
      return { ok: false, purged: true, ownerToTargetHits: [], targetToOwnerHits: [], bilateralScore: 0, avoidHits: [], paths: [], rings: [] };
    }

    const wantText = [
      intent?.want || '',
      intent?.successLook || '',
      ...(intent?.moves || []).map(m => m.text),
      ...ownerGraph.attributes.filter(a => a.kind === 'wants').map(a => a.text)
    ].join(' ');
    const ownerWantTokens = tokenize(wantText);
    const ownerHasTokens = tokenize(ownerGraph.attributes.filter(a => a.kind === 'has').map(a => a.text).join(' '));

    const targetHasText = targetGraph.attributes.filter(a => a.kind === 'has' || a.kind === 'trust_basis').map(a => a.text).join(' ');
    const targetWantText = targetGraph.attributes.filter(a => a.kind === 'wants').map(a => a.text).join(' ');
    const targetHasTokens = tokenize(targetHasText);
    const targetWantTokens = tokenize(targetWantText);

    // Direction 1: Target.HAS satisfies Owner.WANTS
    const targetToOwnerHits = targetHasTokens.filter(t => ownerWantTokens.includes(t));
    // Direction 2: Owner.HAS satisfies Target.WANTS
    const ownerToTargetHits = ownerHasTokens.filter(t => targetWantTokens.includes(t));

    // Bilateral score (0–100): rewards BOTH directions matching
    const dir1 = Math.min(1, targetToOwnerHits.length / 4);
    const dir2 = Math.min(1, ownerToTargetHits.length / 3);
    const bilateralScore = Math.round((dir1 * 0.62 + dir2 * 0.38) * 100);

    // Multi-hop paths & 3-party rings
    const pathInfo = findPathsAndRings(targetGraph.key, targetPersonOrKey, topic);

    // Active vs opposing internal sub-role
    const roleSplit = selectActiveSubRole(targetGraph, `${topic} ${intent?.want || ''}`);

    return {
      ok: true,
      ownerGraph,
      targetGraph,
      targetToOwnerHits: targetToOwnerHits.slice(0, 8),
      ownerToTargetHits: ownerToTargetHits.slice(0, 8),
      bothDirectionsMatched: targetToOwnerHits.length >= 1 && ownerToTargetHits.length >= 1,
      bilateralScore,
      paths: pathInfo.paths,
      bestPath: pathInfo.bestPath,
      rings: pathInfo.rings,
      activeSubRole: roleSplit.active,
      opposingSubRole: roleSplit.opposing
    };
  }

  /* Multi-Hop Path Finder (up to 3 hops) + Favor Cost + 3-Party Exchange Rings */
  function findPathsAndRings(targetKey, corpusPerson = null, topic = 'underwriting') {
    const state = readState();
    const ownerKey = state.ownerKey;
    const edges = [...state.relationships];

    // Auto-add dynamic counterparty link if corpusPerson names a known counterparty
    if (corpusPerson?.counterparty?.name) {
      const cpSlug = 'intro:' + corpusPerson.counterparty.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const hasEdge = edges.some(e => e.fromKey === cpSlug && e.toKey === targetKey);
      if (!hasEdge) {
        edges.push({
          id: `dyn_${cpSlug}_${targetKey}`,
          fromKey: cpSlug,
          toKey: targetKey,
          howMet: `${corpusPerson.counterparty.role || 'Counterparty'} at ${corpusPerson.counterparty.org}`,
          topic,
          trustLevel: 'lend',
          promisedCount: 2,
          fulfilledCount: 2,
          overduePromise: '',
          quoteSegmentId: '',
          lastInteraction: '2026-08-01',
          ownerPrivate: true
        });
      }
    }

    // Build adjacency: we traverse edges where intermediary trusts the owner/prior hop OR has verified relation to target
    const paths = [];

    // Check 1-hop direct edge (target -> me)
    const directEdge = edges.find(e => e.fromKey === targetKey && e.toKey === ownerKey);
    if (directEdge) {
      const eff = getEffectiveTrust(directEdge);
      paths.push({
        hops: 1,
        viaKeys: [ownerKey, targetKey],
        viaNames: ['You', corpusPerson?.name || targetKey],
        trustLevel: eff.effectiveLevel,
        trustRank: eff.effectiveRank,
        favorCost: 'Zero intro favor (direct relationship)',
        overduePromise: eff.overduePromise,
        edgeIds: [directEdge.id],
        quoteSegmentId: directEdge.quoteSegmentId || ''
      });
    }

    // Check 2-hop warm paths: me <-> mid <-> target
    const midCandidates = new Set(edges.filter(e => e.toKey === targetKey).map(e => e.fromKey));
    for (const midKey of midCandidates) {
      if (midKey === ownerKey || midKey === targetKey) continue;
      const midToTarget = edges.find(e => e.fromKey === midKey && e.toKey === targetKey);
      const midToMe = edges.find(e => e.fromKey === midKey && e.toKey === ownerKey)
        || edges.find(e => e.fromKey === ownerKey && e.toKey === midKey);
      if (!midToTarget || !midToMe) continue;

      const eff1 = getEffectiveTrust(midToMe);
      const eff2 = getEffectiveTrust(midToTarget);
      const bottleneckRank = Math.min(eff1.effectiveRank, eff2.effectiveRank);
      const rankToLevel = ['none', 'say', 'lend', 'give'];
      const midNode = state.nodes[midKey];
      const midName = midNode ? `${midNode.name} (${midNode.organization})` : midKey;

      paths.push({
        hops: 2,
        viaKeys: [ownerKey, midKey, targetKey],
        viaNames: ['You', midName, corpusPerson?.name || targetKey],
        introducerKey: midKey,
        introducerName: midName,
        trustLevel: rankToLevel[bottleneckRank] || 'say',
        trustRank: bottleneckRank,
        favorCost: eff1.overduePromise
          ? `1 warm intro favor — FIRST clear overdue promise: ${eff1.overduePromise}`
          : `1 warm intro favor from ${midNode?.name || midKey} (draws on ${midNode?.name || midKey}↔target trust)`,
        overduePromise: eff1.overduePromise,
        edgeIds: [midToMe.id, midToTarget.id],
        quoteSegmentId: midToMe.quoteSegmentId || midToTarget.quoteSegmentId || ''
      });
    }

    // Sort paths: prefer direct verified buyer counterparty / highest trustRank / fewest hops
    paths.sort((a, b) => {
      const aBuyer = a.introducerKey === 'intro:will-davis' ? 1 : 0;
      const bBuyer = b.introducerKey === 'intro:will-davis' ? 1 : 0;
      return (bBuyer - aBuyer) || (b.trustRank - a.trustRank) || (a.hops - b.hops);
    });

    // Check 3-Party Exchange Rings (Spec: "两个人对不上，就找三四个人能互相换的一圈")
    const rings = [];
    const auditor = state.nodes['expert:cohort-auditor'];
    const will = state.nodes['intro:will-davis'];
    if (auditor && will && (targetKey.includes('pipe') || corpusPerson?.roleCategory === 'investor' || corpusPerson?.roleCategory === 'founder')) {
      rings.push({
        id: `ring_${targetKey}`,
        participants: ['You', `${auditor.name} (${auditor.organization})`, corpusPerson?.name || targetKey],
        exchanges: [
          `You → ${auditor.name}: Anonymized 40-company billing decay curves`,
          `${auditor.name} → ${corpusPerson?.name || targetKey}: Independent third-party cohort verification note`,
          `${corpusPerson?.name || targetKey} → You: Committee-cleared underwriting session`
        ],
        whyBetter: 'Resolves committee skepticism on self-reported numbers via a 3-way win without burning a cold ask.'
      });
    }

    return {
      paths,
      bestPath: paths[0] || null,
      rings
    };
  }

  /* 4-Layer Prompt-Cached Context Builder with STRICT Information Isolation
   * Spec Rule:
   * - Layer 1 (Stable): Target's Attribute Graph
   * - Layer 2 (Semi-stable): Relationships FROM viewerKey's perspective ONLY
   * - Layer 3 (Append-only): REAL Communication Segments WHERE presentKeys.includes(viewerKey) ONLY (never simulated, never absent!)
   * - Layer 4 (Dynamic): Current Task + Active Sub-Role
   * NEVER leaks owner_private attributes or segments where viewerKey was NOT present!
   */
  function buildIsolatedContext(viewerKey, taskSpec = {}) {
    const state = readState();
    const graph = getPersonGraph(viewerKey, taskSpec.corpusPerson || null);
    if (!graph || graph.purged) {
      return {
        viewerKey,
        purged: true,
        layers: { person: [], relationships: [], segments: [], task: taskSpec },
        tokenEstimate: { cachedPrefix: 0, dynamicSuffix: 0, cacheRatioPct: 0 },
        leakedCount: 0
      };
    }

    const isOwner = viewerKey === state.ownerKey;
    const roleSplit = selectActiveSubRole(graph, taskSpec.description || taskSpec.topic || '');

    // Layer 1: Person attributes visible to viewerKey (if viewer != owner, NEVER expose owner_private attributes!)
    const layer1 = graph.attributes
      .filter(a => isOwner || a.visibility !== 'owner_private')
      .map(a => ({
        id: a.id,
        kind: a.kind,
        text: a.text,
        kindOfClaim: a.kindOfClaim,
        sourceUrl: a.sourceUrl,
        date: a.date,
        subRole: a.subRole
      }));

    // Layer 2: Directed relationships strictly FROM viewerKey (how viewerKey sees others — never owner's private score of viewer!)
    const layer2 = state.relationships
      .filter(r => r.fromKey === viewerKey)
      .map(r => ({
        toKey: r.toKey,
        topic: r.topic,
        howMet: r.howMet,
        trustLevel: r.trustLevel,
        fulfilledCount: r.fulfilledCount,
        promisedCount: r.promisedCount,
        lastInteraction: r.lastInteraction
      }));

    // Layer 3: Append-only REAL segments where viewerKey WAS PRESENT (never simulated, never gossip behind their back!)
    const layer3 = state.segments
      .filter(s => !s.isSimulated && Array.isArray(s.presentKeys) && s.presentKeys.includes(viewerKey))
      .map(s => ({
        id: s.id,
        date: s.date,
        speaker: s.speaker,
        gave: s.gave,
        took: s.took,
        promised: s.promised,
        rawQuote: s.rawQuote
      }));

    // Layer 4: Changing Task prompt
    const layer4 = {
      topic: taskSpec.topic || 'underwriting',
      description: taskSpec.description || '',
      activeSubRole: roleSplit.active,
      opposingSubRole: roleSplit.opposing,
      messageToEvaluate: taskSpec.messageText || ''
    };

    const estimateTokens = (obj) => Math.max(40, Math.round(JSON.stringify(obj).length / 3.8));
    const t1 = estimateTokens(layer1);
    const t2 = estimateTokens(layer2);
    const t3 = estimateTokens(layer3);
    const t4 = estimateTokens(layer4);
    const cachedPrefix = t1 + t2 + t3;
    const total = cachedPrefix + t4;

    return {
      viewerKey,
      viewerName: graph.name,
      purged: false,
      activeSubRole: roleSplit.active,
      opposingSubRole: roleSplit.opposing,
      layers: {
        person: layer1,
        relationships: layer2,
        segments: layer3,
        task: layer4
      },
      tokenEstimate: {
        layer1: t1,
        layer2: t2,
        layer3: t3,
        layer4: t4,
        cachedPrefix,
        dynamicSuffix: t4,
        total,
        cacheRatioPct: total > 0 ? Math.round((cachedPrefix / total) * 100) : 0
      },
      isolationAudit: {
        excludedPrivateAttrs: graph.attributes.length - layer1.length,
        excludedAbsentSegments: state.segments.filter(s => !s.presentKeys.includes(viewerKey)).length,
        excludedSimulatedSegments: state.segments.filter(s => s.isSimulated).length
      }
    };
  }

  /* Details #5 Verification: 10-Min Full Provenance Export & Clean Purge (leaving ONLY Do-Not-Contact flag) */
  function exportPersonProvenance(personKey, corpusPerson = null) {
    const state = readState();
    const graph = getPersonGraph(personKey, corpusPerson);
    const edges = state.relationships.filter(r => r.fromKey === personKey || r.toKey === personKey);
    const segments = state.segments.filter(s => s.actors.includes(personKey) || s.presentKeys.includes(personKey));
    return {
      personKey,
      exportedAt: new Date().toISOString(),
      purged: Boolean(state.purgedKeys?.[personKey]),
      doNotContact: Boolean(state.doNotContact?.[personKey]),
      attributes: graph?.attributes || [],
      relationships: edges,
      segments
    };
  }

  function purgePersonData(personKey) {
    const state = readState();
    delete state.nodes[personKey];
    state.relationships = state.relationships.filter(r => r.fromKey !== personKey && r.toKey !== personKey);
    state.segments = state.segments.filter(s => !s.actors.includes(personKey) && !s.presentKeys.includes(personKey));
    state.doNotContact[personKey] = true;
    state.purgedKeys[personKey] = Date.now();
    saveState(state);
    return { purged: true, personKey, doNotContactRetained: true };
  }

  function unpurgePersonData(personKey) {
    const state = readState();
    delete state.doNotContact[personKey];
    delete state.purgedKeys[personKey];
    saveState(state);
    return { purged: false, personKey };
  }

  return Object.freeze({
    TRUST_RANK,
    TRUST_META,
    getState: readState,
    resetState,
    getPersonGraph,
    selectActiveSubRole,
    getDirectedEdge,
    getEffectiveTrust,
    recordRealExchange,
    fulfillPromise,
    evaluateTwoWayExchange,
    findPathsAndRings,
    buildIsolatedContext,
    exportPersonProvenance,
    purgePersonData,
    unpurgePersonData
  });
});
