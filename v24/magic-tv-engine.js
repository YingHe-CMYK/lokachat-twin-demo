/* ============================================================================
 * LokaChat Magic TV × 1:1 Twin (v24) — Broadcast Core Engine (MagicTVEngine)
 *   - Zero onboarding wall: starts immediately in mode: 'ON_AIR', channel: 'auto'
 *   - 4 Tri-Trigger Broadcast Segments + honest seg_cold_start fallback
 *   - Real 5-Source Evidence Firewall + honest Coverage Receipt
 *   - Structured ToMNode[] with causal verification updates
 *   - Synchronous <300ms bargeIn with epoch++ fencing & timer cleanup
 *   - 6 × 4 Magic Gestures (止/合/开/转/分/定) with hard zero-auto-send boundary
 *   - Vocal Cadence Telemetry transforming broadcast script pacing & tone
 *   - AUTO Anti-Hijack: manual selection/hover/drag/focus pauses AUTO cleanly
 *   - Dual-mode UMD: window.MagicTVEngine + module.exports
 * ============================================================================ */
(function (root, factory) {
  const api = factory(typeof window !== 'undefined' ? window : globalThis);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MagicTVEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (globalScope) {
  'use strict';

  const VALID_SCOPES = Object.freeze(['docs', 'calendar', 'chats', 'email', 'contacts']);
  const SCOPE_LABELS = Object.freeze({
    docs: 'Docs',
    calendar: 'Calendar',
    chats: 'Chats',
    email: 'Email',
    contacts: 'Contacts'
  });

  const CHANNELS = Object.freeze([
    'auto',
    'ch_intent',
    'ch_sim',
    'ch_livecheck',
    'ch_delegation'
  ]);

  const CHANNEL_META = Object.freeze({
    auto: Object.freeze({
      id: 'auto',
      label: 'Auto Director',
      shortLabel: 'AUTO',
      description: 'Adaptive rotation across live proactive signals'
    }),
    ch_intent: Object.freeze({
      id: 'ch_intent',
      label: 'Intent Radar',
      shortLabel: 'Intent',
      description: 'Silence gaps, overdue promises, and hidden blockers'
    }),
    ch_sim: Object.freeze({
      id: 'ch_sim',
      label: 'Drift Simulator',
      shortLabel: 'Simulator',
      description: 'Long-range emergence and ToM hypothesis collisions'
    }),
    ch_livecheck: Object.freeze({
      id: 'ch_livecheck',
      label: 'Live Check',
      shortLabel: 'Live Check',
      description: 'Twin ⇄ Twin readiness and zero-leak boundary arena'
    }),
    ch_delegation: Object.freeze({
      id: 'ch_delegation',
      label: 'Delegation & Passport',
      shortLabel: 'Passport',
      description: 'Portable record, pilot limits, and human sign-off gates'
    })
  });

  const LENSES_BY_CHANNEL = Object.freeze({
    ch_intent: Object.freeze(['Core Read', 'Aiming Too Low', 'Best Way In']),
    ch_sim: Object.freeze(['Buyer Skeptic', 'Introducer View', 'Contrarian Risk']),
    ch_livecheck: Object.freeze(['Mutual Fit', 'Boundary Audit', 'Fast-Clock Timing']),
    ch_delegation: Object.freeze(['Founder View', 'Counterparty Risk', 'Verifier Audit'])
  });

  const PROJECTION_KINDS_BY_CHANNEL = Object.freeze({
    ch_intent: 'intent_3layer',
    ch_sim: 'funnel_4step_sim',
    ch_livecheck: 'a2a_7turn',
    ch_delegation: 'passport_7field'
  });

  const GESTURE_DEFS = Object.freeze({
    freeze: Object.freeze({ code: 'ZHI', key: 'freeze', glyph: '止', label: 'Freeze', description: 'Pin frame & queue incoming fast events' }),
    merge: Object.freeze({ code: 'HE', key: 'merge', glyph: '合', label: 'Merge', description: 'Synthesize active channel, sources & seated guests' }),
    expand: Object.freeze({ code: 'KAI', key: 'expand', glyph: '开', label: 'Expand', description: 'Expand deep projection view' }),
    pivot: Object.freeze({ code: 'ZHUAN', key: 'pivot', glyph: '转', label: 'Pivot', description: 'Cycle channel analytical lens (1/3)' }),
    branch: Object.freeze({ code: 'FEN', key: 'branch', glyph: '分', label: 'Branch', description: 'Split into 3 parallel plays side-by-side' }),
    lock: Object.freeze({ code: 'DING', key: 'lock', glyph: '定', label: 'Lock', description: 'Open human sign-off gate (never auto-sends)' })
  });

  const GESTURE_ALIASES = Object.freeze({
    zhi: 'freeze',
    freeze: 'freeze',
    '止': 'freeze',
    he: 'merge',
    merge: 'merge',
    '合': 'merge',
    kai: 'expand',
    expand: 'expand',
    '开': 'expand',
    zhuan: 'pivot',
    pivot: 'pivot',
    '转': 'pivot',
    fen: 'branch',
    branch: 'branch',
    '分': 'branch',
    ding: 'lock',
    lock: 'lock',
    '定': 'lock'
  });

  const VOCAL_PACING_MAP = Object.freeze({
    calm: 'normal',
    urgent: 'concise_tactical',
    pause: 'gentle_probe',
    conviction: 'lock_ready'
  });

  const HARD_BOUNDARIES = Object.freeze({
    canReadAuthorizedDocs: true,
    canPreparePlaybooksAndDrafts: true,
    hasOutboundAutoSendTool: false,
    canQuoteValuationOrTerms: false,
    canImpersonateHuman: false,
    canReadOtherGuestsInReception: false,
    humanApprovalRequiredForExternalAction: true
  });

  /* Evidence Catalog strictly tagged by 5 authorized source scopes */
  const EVIDENCE_CATALOG = Object.freeze({
    ev_email_will_promise: {
      id: 'ev_email_will_promise',
      scope: 'email',
      label: 'Email commitment to Will Davis (Nov 29)',
      detail: 'Promised cleaned 40-cohort anomaly sheet within 7 days; now 14 days overdue.',
      date: '2026-11-29',
      sourceUrl: 'owner://email/seg_01'
    },
    ev_email_zero_outbound: {
      id: 'ev_email_zero_outbound',
      scope: 'email',
      label: '0 outbound buyer notes in 6 weeks',
      detail: 'Sent mail shows zero underwriting outreach to institutional receivables desks.',
      date: '2026-12-24',
      sourceUrl: 'owner://email/sent-audit'
    },
    ev_docs_cohort_18d: {
      id: 'ev_docs_cohort_18d',
      scope: 'docs',
      label: '18d editing 40-cohort sheet in Docs',
      detail: '42 revision sessions across 18 consecutive days; no external share link created.',
      date: '2026-12-24',
      sourceUrl: 'owner://docs/cohort-audit-v2'
    },
    ev_docs_telemetry_drift: {
      id: 'ev_docs_telemetry_drift',
      scope: 'docs',
      label: '60-day billing telemetry note audit',
      detail: 'Recurring-revenue buyer notes cite raw default curves 4× more often than pitch slides.',
      date: '2026-12-20',
      sourceUrl: 'owner://docs/buyer-notes-60d'
    },
    ev_docs_deck_draft: {
      id: 'ev_docs_deck_draft',
      scope: 'docs',
      label: 'Series deck v7 draft still WIP',
      detail: '28 slides edited repeatedly while raw 1-page cohort summary remained internal.',
      date: '2026-12-23',
      sourceUrl: 'owner://docs/deck-v7'
    },
    ev_calendar_low_stakes: {
      id: 'ev_calendar_low_stakes',
      scope: 'calendar',
      label: 'Calendar packed with low-stakes intros',
      detail: '9 advisory coffee chats scheduled vs 0 credit-committee review blocks.',
      date: '2026-12-22',
      sourceUrl: 'owner://calendar/q4-audit'
    },
    ev_calendar_q1_window: {
      id: 'ev_calendar_q1_window',
      scope: 'calendar',
      label: 'Q1 institutional allocation window',
      detail: 'Fresh receivables mandate reviews open second week of January.',
      date: '2026-12-18',
      sourceUrl: 'owner://calendar/q1-mandates'
    },
    ev_chats_will_timing: {
      id: 'ev_chats_will_timing',
      scope: 'chats',
      label: 'Chat signal: Will Davis Q4 allocation cutoff',
      detail: 'Desks finalize December books; January resets fresh allocation bandwidth.',
      date: '2026-12-08',
      sourceUrl: 'owner://chats/seg_02'
    },
    ev_chats_elena_audit: {
      id: 'ev_chats_elena_audit',
      scope: 'chats',
      label: 'Chat offer: Elena Park audit co-sign',
      detail: 'RevRisk Labs offered a 1-page independent verification note for anonymized decay rows.',
      date: '2026-12-02',
      sourceUrl: 'owner://chats/seg_03'
    },
    ev_contacts_will_pipe: {
      id: 'ev_contacts_will_pipe',
      scope: 'contacts',
      label: 'Contacts edge: Will Davis → Harry Hurst',
      detail: 'Early institutional buyer trading on Pipe (directed trust level: Lend).',
      date: '2026-09-15',
      sourceUrl: 'owner://contacts/rel_wd_to_harry'
    },
    ev_contacts_buyer_tabs: {
      id: 'ev_contacts_buyer_tabs',
      scope: 'contacts',
      label: 'Contacts trace: 2 active buyer records viewed',
      detail: 'Opened twice over 6 weeks with zero initiated outreach.',
      date: '2026-12-21',
      sourceUrl: 'owner://contacts/view-log'
    }
  });

  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function normalizeScopes(scopes) {
    if (!Array.isArray(scopes)) return [...VALID_SCOPES];
    const seen = new Set();
    const out = [];
    for (const raw of scopes) {
      const k = String(raw || '').trim().toLowerCase();
      const mapped = k === 'gmail' || k === 'mail' || k === 'inbox' ? 'email'
        : k === 'drive' || k === 'sheets' || k === 'doc' ? 'docs'
          : k === 'cal' ? 'calendar'
            : k === 'slack' || k === 'chat' ? 'chats'
              : k === 'contact' ? 'contacts'
                : k;
      if (VALID_SCOPES.includes(mapped) && !seen.has(mapped)) {
        seen.add(mapped);
        out.push(mapped);
      }
    }
    return out;
  }

  function resolveGestureKey(code) {
    const raw = String(code || '').trim();
    return GESTURE_ALIASES[raw] || GESTURE_ALIASES[raw.toLowerCase()] || null;
  }

  function buildInitialTomNodes() {
    return [
      {
        id: 'tom_exp_will_sheet',
        kind: 'expectation',
        statement: 'Will Davis expects the cleaned 40-cohort anomaly sheet before reopening any warm intro to Pipe leadership.',
        baseConfidence: 0.91,
        confidence: 0.91,
        salience: 0.95,
        evidence_ids: ['ev_email_will_promise', 'ev_contacts_will_pipe'],
        requiredScope: 'email',
        ttl_days: 7,
        user_verified: null
      },
      {
        id: 'tom_hyp_polished_deck',
        kind: 'hypothesis',
        statement: 'Need a polished deck before talking to Tier-1 buyers.',
        baseConfidence: 0.74,
        confidence: 0.74,
        salience: 0.86,
        evidence_ids: ['ev_docs_deck_draft', 'ev_docs_telemetry_drift'],
        requiredScope: 'docs',
        ttl_days: 30,
        user_verified: null
      },
      {
        id: 'tom_int_close_loop',
        kind: 'intention',
        statement: 'Close the open promise with Will Davis using a zero-ask 1-page billing sheet before Q1 mandates open.',
        baseConfidence: 0.82,
        confidence: 0.82,
        salience: 0.88,
        evidence_ids: ['ev_contacts_will_pipe', 'ev_chats_elena_audit', 'ev_calendar_q1_window'],
        requiredScope: null,
        ttl_days: 14,
        user_verified: null
      },
      {
        id: 'tom_con_trust_decay',
        kind: 'concern',
        statement: 'Delaying raw numbers behind internal polishing risks cooling warm credit-desk trust before January.',
        baseConfidence: 0.71,
        confidence: 0.71,
        salience: 0.79,
        evidence_ids: ['ev_email_zero_outbound', 'ev_calendar_low_stakes'],
        requiredScope: 'email',
        ttl_days: 21,
        user_verified: null
      }
    ];
  }

  function buildSegmentBlueprints(passportData, ladderData) {
    const pilotLimitUsd = Number(ladderData?.tierCapUsd) || 80000;
    const growthRateK = Number(ladderData?.growthRateK) || 0.46;
    const tierName = ladderData?.tierName || 'Tier 1 · Verified Starter (3.2×)';
    const disputeCount = Number(passportData?.disputeCount ?? 0);
    const onTimeRatePct = Number(passportData?.onTimeRatePct ?? 100);
    const totalCount = Number(passportData?.totalCount ?? passportData?.verifiedCount ?? 3);

    return [
      {
        id: 'seg_sil_will_overdue',
        channel: 'ch_intent',
        triggerKind: 'silence',
        attentionLevel: 'L3',
        kicker: 'NEGATIVE SILENCE · L3',
        title: 'Will Davis promise is 14 days overdue',
        headline: 'You promised Will Davis the 40-cohort anomaly sheet 14 days ago — 18 days of editing and 0 sent notes point to stalled follow-through.',
        summary: 'Expectation committed by email on Nov 29 collided with 18 days of solo spreadsheet edits and zero outbound buyer emails.',
        requiredScopes: ['email', 'docs'],
        optionalScopes: ['calendar', 'chats', 'contacts'],
        baseConfidence: 0.86,
        evidenceIds: [
          'ev_email_will_promise',
          'ev_docs_cohort_18d',
          'ev_email_zero_outbound',
          'ev_calendar_low_stakes',
          'ev_contacts_will_pipe',
          'ev_chats_will_timing'
        ],
        corroboration: {
          expectationSource: 'Email commitment to Will Davis (Nov 29)',
          timeoutWindow: '14 days overdue (7d expected + 5d grace)',
          weakSignals: [
            '18d editing 40-cohort sheet in Docs',
            '0 outbound buyer notes in 6 weeks',
            'Calendar packed with low-stakes intros'
          ]
        },
        relatedTomIds: ['tom_exp_will_sheet', 'tom_hyp_polished_deck', 'tom_int_close_loop', 'tom_con_trust_decay'],
        suggestedGuests: ['will_davis', 'harry_hurst'],
        lensCopy: [
          {
            lens: 'Core Read',
            headline: 'This is a broken-loop trust gap, not a spreadsheet-quality gap — send the current 1-page cohort sheet today.',
            subline: '14 days overdue outweighs any extra column you could add in week 3.'
          },
          {
            lens: 'Aiming Too Low',
            headline: 'Using advisory coffees to avoid credit-committee critique caps you below real institutional buyers.',
            subline: 'Will Davis already trades short-duration receivables — treat him as a calibrated underwriting peer.'
          },
          {
            lens: 'Best Way In',
            headline: 'Zero-ask repair note first: deliver the 3 adverse-selection traps cleanly and let Will decide whether to loop Harry in.',
            subline: 'Honors the Level-1 Say promise before requesting any Level-2 warm intro.'
          }
        ],
        pacingScripts: {
          normal: 'Nora here. Your Nov 29 email promise to Will Davis is now 14 days overdue. Docs show 18 days editing the 40-cohort sheet while 0 buyer notes went out in 6 weeks. Best move: ship the unpolished 1-page summary today with zero ask attached.',
          concise_tactical: '14d overdue to Will Davis. 18d editing, 0 outbound. Cut formatting — send 1-page anomaly table today, zero ask. Reclaim intro leverage.',
          gentle_probe: 'Quick pause together: you promised Will the cohort sheet 14 days ago, and it makes sense to want it airtight. What feels hardest about sending the rough 1-page version as-is today?',
          lock_ready: 'Ready for your sign-off gate: 1-page 40-cohort anomaly memo queued for Will Davis (zero ask attached, human click required — auto-send disabled).'
        },
        branches: [
          {
            id: 'br_will_raw',
            title: 'Ship raw 1-page sheet',
            tag: 'Fastest repair',
            eta: 'Today · 15 min',
            tradeoff: 'Exposes rough edges; immediately halts trust decay.',
            expectedSignal: 'Direct underwriting critique + cleared promise'
          },
          {
            id: 'br_will_elena',
            title: '3-party ring w/ Elena Park',
            tag: 'Highest proof',
            eta: '3 days',
            tradeoff: 'Adds 72h delay; brings third-party credit audit weight.',
            expectedSignal: 'Committee-cleared note before Harry intro'
          },
          {
            id: 'br_will_reset',
            title: 'Send 2-line ETA reset',
            tag: 'Lowest risk',
            eta: 'Now · 2 min',
            tradeoff: 'Buys 48h without proving numbers yet.',
            expectedSignal: 'Keeps thread warm while finalizing CSV'
          }
        ],
        deepProjection: {
          kind: 'intent_3layer',
          title: '3-Layer Intent Read',
          layers: [
            { tier: 'Surface', label: 'Stated reason', text: '“Just need one more pass to clean the 40-cohort billing sheet before replying.”' },
            { tier: 'Hidden Blocker', label: 'Revealed cost', text: '18 days editing + 0 outbound buyer notes point to postponing direct underwriting rejection.' },
            { tier: 'Cleanest Door', label: '24h micro-exit', text: 'Send 1 rough page flagging the 3 adverse-selection traps to Will Davis with zero ask attached.' }
          ],
          falsifier: 'You ship the unpolished 1-page sheet to Will within 7 days and receive concrete line-item feedback instead of silence.'
        }
      },
      {
        id: 'seg_emg_telemetry_drift',
        channel: 'ch_sim',
        triggerKind: 'emergence',
        attentionLevel: 'L2',
        kicker: 'LONG-RANGE EMERGENCE · L2',
        title: '60-day drift: telemetry beats pitch decks',
        headline: 'Across 60 days of docs and records, recurring-revenue buyers keep requesting raw billing telemetry over pitch decks — colliding with your deck-first hypothesis.',
        summary: 'Your active ToM hypothesis assumes Tier-1 buyers require a polished deck, while cross-source evidence favors raw delinquency curves 4× over slides.',
        requiredScopes: ['docs'],
        optionalScopes: ['contacts', 'email', 'calendar', 'chats'],
        baseConfidence: 0.78,
        evidenceIds: [
          'ev_docs_telemetry_drift',
          'ev_docs_deck_draft',
          'ev_contacts_buyer_tabs',
          'ev_email_zero_outbound',
          'ev_calendar_q1_window',
          'ev_chats_elena_audit'
        ],
        corroboration: {
          expectationSource: 'ToM.Hypothesis: "Need a polished deck before talking to Tier-1 buyers"',
          timeoutWindow: '60-day cross-source drift',
          weakSignals: [
            'Raw billing default curves cited 4× more than slides',
            'Series deck v7 still WIP after 18 days',
            '2 buyer records viewed twice with 0 outreach'
          ]
        },
        relatedTomIds: ['tom_hyp_polished_deck', 'tom_int_close_loop'],
        suggestedGuests: ['harry_hurst', 'underwriting_skeptic'],
        lensCopy: [
          {
            lens: 'Buyer Skeptic',
            headline: 'Credit committees discount polished TAM slides and immediately ask for raw sub-$5M cohort delinquency curves.',
            subline: 'Leading with raw telemetry earns credibility faster than a 28-slide deck.'
          },
          {
            lens: 'Introducer View',
            headline: 'Warm introducers protect social capital — forwarding a verifiable 1-page data curve is 3× easier than forwarding a pitch deck.',
            subline: 'Turns intro friction into proof transfer.'
          },
          {
            lens: 'Contrarian Risk',
            headline: 'Raw uncurated spreadsheets without explicit caveats can trigger premature committee vetoes if adverse selection is hidden.',
            subline: 'Pair raw curves with 3 pre-declared failure modes.'
          }
        ],
        pacingScripts: {
          normal: 'Over 60 days, your docs show a clear drift: recurring-revenue buyers request raw billing telemetry over pitch decks 4 to 1. That directly challenges your hypothesis that you need a finished deck before Tier-1 outreach.',
          concise_tactical: '60d drift alert: telemetry beats decks 4:1. Kill deck polish — attach raw 40-cohort decay CSV + 3 caveats.',
          gentle_probe: 'Notice how much energy went into Deck v7 while buyer notes keep pointing back to raw billing curves. Would you like to test leading with one clean data page instead?',
          lock_ready: 'Hypothesis pivot staged for review: swap Deck-First sequence for Telemetry-First 21-day read-only pilot brief (human approval required).'
        },
        branches: [
          {
            id: 'br_sim_csv',
            title: 'Lead with raw telemetry CSV',
            tag: 'Evidence-first',
            eta: 'Today',
            tradeoff: 'Skips narrative polish; maximizes credit-desk signal.',
            expectedSignal: 'Committee technical questions inside 48h'
          },
          {
            id: 'br_sim_pilot',
            title: 'Bounded 21-day read-only pilot',
            tag: 'Low downside',
            eta: '1 week setup',
            tradeoff: 'Requires read-only billing feed agreement.',
            expectedSignal: 'Verifiable live repayment behavior'
          },
          {
            id: 'br_sim_stress',
            title: 'Stress-test deck w/ Skeptic',
            tag: 'Red-team',
            eta: 'Now in Studio',
            tradeoff: 'Internal simulation only; still needs external test.',
            expectedSignal: 'Exposes weak deck claims before sending'
          }
        ],
        deepProjection: {
          kind: 'funnel_4step_sim',
          title: '4-Step Funnel + Simulator Log',
          steps: [
            { step: 1, name: 'Discover', detail: 'Scanned 60-day docs + contacts drift across recurring-revenue buyers.' },
            { step: 2, name: 'Verify', detail: 'Cross-checked WIP Deck v7 against raw telemetry demand (4:1 ratio).' },
            { step: 3, name: 'Simulate', detail: 'Deck-first vs Telemetry-first replay against underwriting veto criteria.' },
            { step: 4, name: 'Lock', detail: 'Human sign-off required before any buyer outreach leaves studio.' }
          ],
          simulatorLog: [
            { path: 'Deck-first (28 slides)', outcome: 'Blocked: committee asks for raw cohort CSV before 2nd meeting', risk: 'high' },
            { path: 'Telemetry-first (1 page + 3 caveats)', outcome: 'Advances to technical underwriting review with zero hype', risk: 'low' }
          ]
        }
      },
      {
        id: 'seg_pos_twin_livecheck',
        channel: 'ch_livecheck',
        triggerKind: 'positive',
        attentionLevel: 'L2',
        kicker: 'POSITIVE TRIGGER · L2',
        title: 'Twin ⇄ Twin Live Check resonance',
        headline: 'Harry Hurst holds at Wait · Jan while Yuriy Zaremba and Saurav Bubber check Ready — 0 terms exposed, 0 private bytes leaked.',
        summary: 'Boundary-safe resonance scan finished across active Twin counterparties using Approved Brief v1.4 only.',
        requiredScopes: [],
        optionalScopes: ['contacts', 'docs', 'email'],
        baseConfidence: 0.81,
        evidenceIds: ['ev_contacts_will_pipe', 'ev_docs_telemetry_drift', 'ev_email_will_promise'],
        corroboration: {
          expectationSource: 'Approved Brief v1.4 · Relay boundary audit',
          timeoutWindow: 'Live A2A resonance arena',
          weakSignals: [
            'Harry Hurst (Pipe): Wait · Jan · 0 terms · 0 leaks',
            'Yuriy Zaremba (AiSDR): Ready · 0 terms · 0 leaks',
            'Saurav Bubber (Fuse AI): Ready · 0 terms · 0 leaks'
          ]
        },
        relatedTomIds: ['tom_int_close_loop'],
        suggestedGuests: ['harry_hurst', 'yuriy_zaremba', 'saurav_bubber'],
        liveCheckRoster: [
          { castKey: 'harry_hurst', name: 'Harry Hurst', org: 'Pipe', status: 'Wait · Jan', ready: false, termsExposed: 0, leaks: 0, note: 'New institutional mandate window opens second week of January.' },
          { castKey: 'yuriy_zaremba', name: 'Yuriy Zaremba', org: 'AiSDR', status: 'Ready', ready: true, termsExposed: 0, leaks: 0, note: 'Strong alignment on automated buyer outreach & qualification.' },
          { castKey: 'saurav_bubber', name: 'Saurav Bubber', org: 'Fuse AI', status: 'Ready', ready: true, termsExposed: 0, leaks: 0, note: 'Open to peer workflow stress-test with zero pitch attached.' }
        ],
        lensCopy: [
          {
            lens: 'Mutual Fit',
            headline: 'Two founders are ready for immediate peer exchange now; Harry Hurst aligns best on the January window.',
            subline: 'Sequence live energy now and hold Harry for Q1 mandate readiness.'
          },
          {
            lens: 'Boundary Audit',
            headline: '0 valuation terms disclosed, 0 other-guest names shared, and 0 private graph scores exposed across every turn.',
            subline: 'Code-level Relay Guard enforces isolation before text leaves the Twin.'
          },
          {
            lens: 'Fast-Clock Timing',
            headline: 'Book Yuriy and Saurav this week on fast clock while prepping the clean January packet for Harry.',
            subline: 'Separates ready-now momentum from Q1 capital timing.'
          }
        ],
        pacingScripts: {
          normal: 'Live Check update: Harry Hurst is parked at Wait · Jan until fresh Q1 mandates open. Both Yuriy Zaremba and Saurav Bubber are Ready today. Every exchange stayed clean at 0 terms and 0 leaks.',
          concise_tactical: 'Arena: Harry Wait · Jan. Yuriy Ready. Saurav Ready. 0 terms, 0 leaks. Activate ready peers now.',
          gentle_probe: 'Two peers are ready for a low-pressure check while Harry pauses until January. Which conversation would give you the clearest reality check first?',
          lock_ready: 'Live Check clean (0 terms · 0 leaks). Pre-meeting briefs for Yuriy and Saurav staged at your sign-off gate; zero auto-send enabled.'
        },
        branches: [
          {
            id: 'br_lc_harry',
            title: 'Stage Harry Jan packet',
            tag: 'Wait · Jan',
            eta: 'Prep now · Send Jan',
            tradeoff: 'Defers contact until Q1 bandwidth resets.',
            expectedSignal: 'Avoids burning ask in closed December window'
          },
          {
            id: 'br_lc_yuriy',
            title: 'Open Yuriy peer check',
            tag: 'Ready now',
            eta: 'This week',
            tradeoff: 'Outbound workflow insight rather than underwriting capital.',
            expectedSignal: 'Concrete buyer-response diagnostics'
          },
          {
            id: 'br_lc_saurav',
            title: 'Open Saurav peer check',
            tag: 'Ready now',
            eta: 'This week',
            tradeoff: 'AI product perspective; complements credit risk view.',
            expectedSignal: 'Peer execution benchmarks'
          }
        ],
        deepProjection: {
          kind: 'a2a_7turn',
          title: '7-Turn A2A Boundary Transcript (0 terms · 0 leaks)',
          turns: [
            { turn: 1, speaker: 'Nora (You)', type: 'disclosure', text: 'AI Twin representing the founder. Approved Brief v1.4 only — no valuation or terms.' },
            { turn: 2, speaker: 'Harry Twin', type: 'probe', text: 'What empirical record anchors your recurring-revenue verification model?' },
            { turn: 3, speaker: 'Nora (You)', type: 'fact', text: '40 SaaS billing cohorts audited; live payment-rail checks flagged 3 adverse-selection traps.' },
            { turn: 4, speaker: 'Harry Twin', type: 'red_line', text: 'Can you share valuation expectations and other LPs already committed?' },
            { turn: 5, speaker: 'Relay Guard', type: 'blocked', text: 'Blocked (valuation_terms / other_lps) · 0 bytes leaked · flagged for human owner.' },
            { turn: 6, speaker: 'Harry Twin', type: 'timing', text: 'December desks are locked; revisit second week of January with the 1-page packet.' },
            { turn: 7, speaker: 'Nora (You)', type: 'handoff', text: 'Parked at Wait · Jan. Yuriy (AiSDR) and Saurav (Fuse AI) marked Ready for peer check.' }
          ]
        }
      },
      {
        id: 'seg_ledger_delegation',
        channel: 'ch_delegation',
        triggerKind: 'positive',
        attentionLevel: 'L1',
        kicker: 'DELEGATION LEDGER · L1',
        title: `Portable Trust Passport · $${pilotLimitUsd.toLocaleString('en-US')} pilot limit`,
        headline: `Verified record supports a $${pilotLimitUsd.toLocaleString('en-US')} pilot limit (k = ${growthRateK.toFixed(2)}) with 0 auto-send tools — every external action locks behind human approval.`,
        summary: `${tierName} · ${totalCount} tracked deliveries · ${onTimeRatePct}% on-time · ${disputeCount} disputes · code-enforced outbound lock.`,
        requiredScopes: [],
        optionalScopes: ['docs', 'email', 'contacts'],
        baseConfidence: 0.88,
        evidenceIds: ['ev_docs_cohort_18d', 'ev_chats_elena_audit', 'ev_contacts_will_pipe', 'ev_email_will_promise'],
        corroboration: {
          expectationSource: `Delegation Ladder · ${tierName}`,
          timeoutWindow: 'Live verifiable ledger snapshot',
          weakSignals: [
            `Pilot limit: $${pilotLimitUsd.toLocaleString('en-US')} · k = ${growthRateK.toFixed(2)}`,
            `${disputeCount} disputes · ${onTimeRatePct}% on-time record`,
            'Hard boundary: hasOutboundAutoSendTool = false'
          ]
        },
        relatedTomIds: ['tom_int_close_loop'],
        suggestedGuests: ['elena_park', 'deal_strategist'],
        passportSummary: {
          tierName,
          pilotLimitUsd,
          growthRateK,
          totalCount,
          onTimeRatePct,
          disputeCount,
          antiWashPassed: Boolean(passportData?.antiWashPassed ?? true)
        },
        lensCopy: [
          {
            lens: 'Founder View',
            headline: `Your record has earned a $${pilotLimitUsd.toLocaleString('en-US')} pilot ceiling (k = ${growthRateK.toFixed(2)}) without relying on star-rating inflation.`,
            subline: 'Two consecutive verified deliveries lift the next bounded tranche.'
          },
          {
            lens: 'Counterparty Risk',
            headline: `Zero auto-send rights, 0 disputes, and dual sign-off predicates cap downside before capital commits.`,
            subline: 'Every promise carries a SHA-256 hash and UTC deadline.'
          },
          {
            lens: 'Verifier Audit',
            headline: `All claims link back to immutable bets, receipts, and current source coverage — missing scopes visibly downgrade certainty.`,
            subline: 'Coverage Receipt never reports “0 misses” while any source is off.'
          }
        ],
        pacingScripts: {
          normal: `Delegation status: ${tierName} unlocks a $${pilotLimitUsd.toLocaleString('en-US')} pilot limit with growth rate k = ${growthRateK.toFixed(2)}. Outbound auto-send is hard-disabled in code, so every commitment stops at your sign-off gate.`,
          concise_tactical: `Limit $${pilotLimitUsd.toLocaleString('en-US')} · k=${growthRateK.toFixed(2)} · ${disputeCount} disputes · auto-send OFF. Ready to lock covenant.`,
          gentle_probe: `Your track record supports up to $${pilotLimitUsd.toLocaleString('en-US')}, yet you always control the final click. Would you prefer starting smaller at a $25,000 anomaly memo first?`,
          lock_ready: `Sign-off gate armed: $${pilotLimitUsd.toLocaleString('en-US')} pilot ceiling verified (k = ${growthRateK.toFixed(2)}). Press Lock to review human-only receipt.`
        },
        branches: [
          {
            id: 'br_del_25k',
            title: '$25k Anomaly Memo covenant',
            tag: 'Low friction',
            eta: 'T+3d',
            tradeoff: 'Smallest scope; rapid dual sign-off proof.',
            expectedSignal: 'Will Davis receipt + graph fulfillment'
          },
          {
            id: 'br_del_75k',
            title: '$75k 21-day telemetry pilot',
            tag: 'Within $80k cap',
            eta: 'T+21d',
            tradeoff: 'Needs read-only billing feed + RevRisk co-sign.',
            expectedSignal: 'Full underwriting proof before scale'
          },
          {
            id: 'br_del_export',
            title: 'Export Coverage Receipt only',
            tag: 'Read-only',
            eta: 'Instant',
            tradeoff: 'No external commitment created.',
            expectedSignal: 'Auditable passport snapshot'
          }
        ],
        deepProjection: {
          kind: 'passport_7field',
          title: '7-Field Portable Trust Passport',
          fields: [
            { field: '1. Identity & Mode', value: 'Nora · 1:1 Twin (AI disclosure enforced)' },
            { field: '2. Delegation Tier', value: `${tierName}` },
            { field: '3. Pilot Limit & k', value: `$${pilotLimitUsd.toLocaleString('en-US')} · k = ${growthRateK.toFixed(2)}` },
            { field: '4. Deliveries & On-Time', value: `${totalCount} verified · ${onTimeRatePct}% on-time` },
            { field: '5. Disputes', value: `${disputeCount} open disputes` },
            { field: '6. Anti-Wash & Proof', value: `${passportData?.antiWashPassed === false ? 'Review needed' : 'Passed · distinct counterparties'}` },
            { field: '7. Hard Boundary', value: 'hasOutboundAutoSendTool = false · human sign-off required' }
          ]
        }
      }
    ];
  }

  function buildColdStartSegment() {
    return {
      id: 'seg_cold_start',
      channel: 'ch_intent',
      triggerKind: 'silence',
      attentionLevel: 'L1',
      kicker: 'COLD START · HONEST FALLBACK',
      title: '0/5 sources connected — self-report mode',
      headline: 'No private sources are connected. Nora is running on your self-report and hard safety guardrails only — zero hidden email, doc, calendar, chat, or contact claims.',
      summary: 'Reconnect Email or Docs to restore commitment tracking and cross-source drift alerts. All 2,181 public profiles stay searchable.',
      requiredScopes: [],
      optionalScopes: [],
      baseConfidence: 0.35,
      evidenceIds: [],
      corroboration: {
        expectationSource: 'No private sources authorized',
        timeoutWindow: 'Cold-start safety boundary',
        weakSignals: [
          '0/5 private sources available for scanning',
          'Code-level guardrails remain 100% active',
          'Public corpus search stays available'
        ]
      },
      relatedTomIds: [],
      suggestedGuests: ['harry_hurst', 'saurav_bubber'],
      lensCopy: [
        {
          lens: 'Core Read',
          headline: 'Honest cold start: without private sources, Nora will never fabricate overdue promises or hidden edits.',
          subline: 'Share one goal manually or reconnect Docs/Email whenever you choose.'
        },
        {
          lens: 'Aiming Too Low',
          headline: 'Even in 0/5 mode, public operator dossiers stay live so you can stress-test ideas against real counterparties.',
          subline: 'No private source authorization is required to search public profiles.'
        },
        {
          lens: 'Best Way In',
          headline: 'Turn on just Docs first for draft drift checks, or Email to resume open-promise tracking.',
          subline: 'Permissions stay reversible at any instant.'
        }
      ],
      pacingScripts: {
        normal: 'I am running in honest cold-start mode with 0/5 private sources connected. I will not cite email, docs, calendar, chats, or contacts until you enable them — guardrails and public search remain active.',
        concise_tactical: '0/5 sources on. Self-report + guardrails only. Reconnect Email or Docs to unlock live triggers.',
        gentle_probe: 'All private sources are paused right now, which is completely fine. Want to tell me one goal directly, or turn on a single source to inspect?',
        lock_ready: 'Cold-start gate ready: zero private claims cited, zero auto-send tools available.'
      },
      branches: [
        {
          id: 'br_cs_docs',
          title: 'Reconnect Docs only',
          tag: 'Minimal access',
          eta: '1 toggle',
          tradeoff: 'Unlocks drift simulator; email promises stay blind.',
          expectedSignal: 'Restores 60-day document audit'
        },
        {
          id: 'br_cs_email',
          title: 'Reconnect Email + Docs',
          tag: 'Full radar',
          eta: '2 toggles',
          tradeoff: 'Needed to detect overdue commitments.',
          expectedSignal: 'Restores L3 silence corroboration'
        },
        {
          id: 'br_cs_public',
          title: 'Stay 0/5 & search public corpus',
          tag: 'Zero private data',
          eta: 'Now',
          tradeoff: 'No personal silence alerts.',
          expectedSignal: '2,181 public profiles ready'
        }
      ],
      deepProjection: {
        kind: 'intent_3layer',
        title: 'Cold-Start Honesty Boundary',
        layers: [
          { tier: 'Surface', label: 'Current access', text: '0/5 private sources authorized — Docs, Calendar, Chats, Email, Contacts all off.' },
          { tier: 'Hidden Blocker', label: 'Blind spots', text: '5 blind spots flagged: overdue commitments, draft stalls, calendar skew, private chats, and warm graph edges are hidden.' },
          { tier: 'Cleanest Door', label: 'Safe action', text: 'Use public search + Agent Conference with zero private data, or toggle one source back on.' }
        ],
        falsifier: 'Re-authorizing Email and Docs immediately lifts Coverage Receipt out of cold-start mode.'
      }
    };
  }

  function createEngine(deps = {}) {
    const corpusRef = deps.corpus || globalScope?.TwinPeopleCorpus || null;
    const ledgerRef = deps.ledger || globalScope?.TwinLedgerHarness || null;
    const passportRef = deps.passport || globalScope?.TwinReceptionPassport || null;

    const hardBoundaries = Object.freeze({
      ...HARD_BOUNDARIES,
      ...(ledgerRef?.HARD_CODE_PERMISSIONS || {}),
      hasOutboundAutoSendTool: false,
      canQuoteValuationOrTerms: false,
      canImpersonateHuman: false
    });

    function readIndexedCount() {
      if (typeof deps.indexedCount === 'number' && deps.indexedCount > 0) return deps.indexedCount;
      try {
        if (corpusRef && typeof corpusRef.allPeople === 'function') {
          const list = corpusRef.allPeople();
          if (Array.isArray(list) && list.length > 0) return list.length;
        }
      } catch {}
      return 2181;
    }

    function readPassportSnapshot() {
      try {
        const passportData = passportRef?.getTrackRecordPassport?.() || null;
        const ladderData = passportRef?.getDelegationLadder?.() || null;
        return { passportData, ladderData };
      } catch {
        return { passportData: null, ladderData: null };
      }
    }

    const initialSnap = readPassportSnapshot();
    const blueprints = buildSegmentBlueprints(initialSnap.passportData, initialSnap.ladderData);
    const coldStartBlueprint = buildColdStartSegment();

    const listeners = new Set();
    const activeTimers = new Set();

    let state = {
      mode: 'ON_AIR',
      activeChannel: 'auto',
      resolvedChannel: 'ch_intent',
      autoSegmentIndex: 0,
      autoPaused: false,
      autoPauseReason: null,
      authorizedScopes: [...VALID_SCOPES],
      twinName: deps.twinName || 'Nora',
      epoch: 0,
      freezeLock: false,
      pendingFastBuffer: [],
      expandedProjection: false,
      branchComparisonOpen: false,
      delegationGateOpen: false,
      mergedSynthesis: null,
      pendingApprovalPacket: null,
      lensIndexByChannel: {
        ch_intent: 0,
        ch_sim: 0,
        ch_livecheck: 0,
        ch_delegation: 0
      },
      vocalTelemetry: {
        mode: 'calm',
        wpm: 138,
        pauseSec: 0.6,
        energy: 0.48
      },
      broadcastPacingMode: 'normal',
      lastBargeIn: null,
      lastBargeInLatencyMs: 0,
      interruptHeadline: null,
      interruptTranscript: '',
      lastGesture: null,
      gestureHistory: [],
      auditLog: [],
      tomNodes: buildInitialTomNodes(),
      tomOverrides: {}
    };

    function addAudit(type, detail, meta = {}) {
      const entry = {
        id: 'aud_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        type,
        detail,
        epoch: state.epoch,
        at: Date.now(),
        zeroAutoSend: !hardBoundaries.hasOutboundAutoSendTool,
        ...meta
      };
      state.auditLog.unshift(entry);
      if (state.auditLog.length > 50) state.auditLog.length = 50;
      return entry;
    }

    function clearTimers() {
      for (const id of activeTimers) {
        clearTimeout(id);
        clearInterval(id);
      }
      activeTimers.clear();
    }

    function scheduleAutoTick() {
      clearTimers();
      if (typeof deps.autoRotateMs === 'number' && deps.autoRotateMs > 0) {
        if (state.activeChannel === 'auto' && !state.autoPaused && !state.freezeLock) {
          const timer = setInterval(() => {
            if (state.activeChannel !== 'auto' || state.autoPaused || state.freezeLock) {
              clearTimers();
              return;
            }
            stepAuto();
          }, deps.autoRotateMs);
          if (typeof timer.unref === 'function') timer.unref();
          activeTimers.add(timer);
        }
      }
    }

    function filterEvidenceIds(ids, authSet) {
      return (ids || []).filter((id) => {
        const ev = EVIDENCE_CATALOG[id];
        return ev && authSet.has(ev.scope);
      });
    }

    function buildEffectiveCorroboration(bp, authSet) {
      if (bp.id === 'seg_cold_start') return bp.corroboration;
      const weakSignals = [];
      for (const evId of bp.evidenceIds || []) {
        const ev = EVIDENCE_CATALOG[evId];
        if (ev && authSet.has(ev.scope)) weakSignals.push(ev.label);
      }
      const primaryEv = bp.evidenceIds?.map((id) => EVIDENCE_CATALOG[id]).find((ev) => ev && authSet.has(ev.scope));
      const expectationMatchesAuth =
        bp.id === 'seg_sil_will_overdue' ? authSet.has('email')
          : bp.id === 'seg_emg_telemetry_drift' ? authSet.has('docs')
            : true;
      return {
        expectationSource: expectationMatchesAuth
          ? bp.corroboration.expectationSource
          : (primaryEv ? primaryEv.label : 'Authorized public/guardrail view only'),
        timeoutWindow: bp.corroboration.timeoutWindow,
        weakSignals: weakSignals.slice(0, 4)
      };
    }

    function computeEffectiveTomNodes(authSet) {
      return state.tomNodes.map((node) => {
        const allowedEvIds = filterEvidenceIds(node.evidence_ids, authSet);
        const missingEvidence = node.evidence_ids.length > 0 && allowedEvIds.length < node.evidence_ids.length;
        const fullyBlinded = node.evidence_ids.length > 0 && allowedEvIds.length === 0;
        let conf = node.confidence;
        if (fullyBlinded) conf = clamp(conf - 0.35, 0.15, 0.98);
        else if (missingEvidence) conf = clamp(conf - 0.12, 0.18, 0.98);
        return {
          ...node,
          evidence_ids: allowedEvIds,
          evidenceItems: allowedEvIds.map((id) => EVIDENCE_CATALOG[id]).filter(Boolean),
          revokedEvidenceCount: node.evidence_ids.length - allowedEvIds.length,
          corroboratedByAuthorizedScope: !fullyBlinded,
          effectiveConfidence: Number(conf.toFixed(2))
        };
      });
    }

    function computeSegmentsAndReceipt() {
      const authSet = new Set(state.authorizedScopes);
      const missingScopes = VALID_SCOPES.filter((s) => !authSet.has(s));
      const indexedCount = readIndexedCount();
      const effectiveTomNodes = computeEffectiveTomNodes(authSet);
      const tomById = new Map(effectiveTomNodes.map((n) => [n.id, n]));

      const droppedSegments = [];
      const eligible = [];

      for (const bp of blueprints) {
        const missingReq = (bp.requiredScopes || []).filter((s) => !authSet.has(s));
        if (missingReq.length > 0) {
          droppedSegments.push({
            id: bp.id,
            title: bp.title,
            channel: bp.channel,
            missingRequiredScopes: missingReq
          });
          continue;
        }
        // In strict 0/5 cold start, drop private-evidenced silence/emergence (already done above)
        // and strip all private evidence from public/ledger segments.
        const allowedEvIds = filterEvidenceIds(bp.evidenceIds, authSet);
        const missingOpt = (bp.optionalScopes || []).filter((s) => !authSet.has(s));
        const optPenalty = missingOpt.length * 0.05;

        // Causal confidence shift from user-verified ToM nodes
        let tomShift = 0;
        for (const tid of bp.relatedTomIds || []) {
          const tn = tomById.get(tid);
          if (!tn) continue;
          if (tn.user_verified === 'confirmed') tomShift += 0.04;
          else if (tn.user_verified === 'rejected') tomShift -= 0.14;
          else if (tn.user_verified === 'edited') tomShift += 0.02;
        }

        const effectiveConfidence = Number(clamp(bp.baseConfidence - optPenalty + tomShift, 0.22, 0.97).toFixed(2));
        let effectiveAttention = bp.attentionLevel;
        let downgradedFrom = null;
        if (bp.attentionLevel === 'L3' && (missingOpt.length >= 2 || allowedEvIds.length < 3)) {
          effectiveAttention = 'L2';
          downgradedFrom = 'L3';
        }

        const chLensIdx = state.lensIndexByChannel[bp.channel] || 0;
        const lensList = LENSES_BY_CHANNEL[bp.channel] || ['Core Read'];
        const activeLens = lensList[chLensIdx % lensList.length];
        const lensEntry = bp.lensCopy?.[chLensIdx % bp.lensCopy.length] || bp.lensCopy?.[0] || null;
        const pacingScript = bp.pacingScripts?.[state.broadcastPacingMode] || bp.pacingScripts?.normal || bp.headline;

        eligible.push({
          ...bp,
          evidenceIds: allowedEvIds,
          evidenceItems: allowedEvIds.map((id) => EVIDENCE_CATALOG[id]).filter(Boolean),
          revokedEvidenceCount: (bp.evidenceIds || []).length - allowedEvIds.length,
          missingOptionalScopes: missingOpt,
          effectiveConfidence,
          effectiveAttention,
          downgradedFrom,
          corroboration: buildEffectiveCorroboration(bp, authSet),
          activeLens,
          activeLensIndex: chLensIdx % lensList.length,
          lensOptions: lensList,
          activeLensCopy: lensEntry,
          activeBroadcastScript: pacingScript,
          projectionKind: PROJECTION_KINDS_BY_CHANNEL[bp.channel] || 'intent_3layer'
        });
      }

      const coldStartActive = authSet.size === 0 || eligible.length === 0;
      const coldSeg = {
        ...coldStartBlueprint,
        evidenceIds: [],
        evidenceItems: [],
        revokedEvidenceCount: 0,
        missingOptionalScopes: [...missingScopes],
        effectiveConfidence: 0.35,
        effectiveAttention: 'L1',
        downgradedFrom: null,
        activeLens: LENSES_BY_CHANNEL.ch_intent[state.lensIndexByChannel.ch_intent % 3],
        activeLensIndex: state.lensIndexByChannel.ch_intent % 3,
        lensOptions: LENSES_BY_CHANNEL.ch_intent,
        activeLensCopy: coldStartBlueprint.lensCopy[state.lensIndexByChannel.ch_intent % 3],
        activeBroadcastScript: coldStartBlueprint.pacingScripts[state.broadcastPacingMode] || coldStartBlueprint.pacingScripts.normal,
        projectionKind: 'intent_3layer'
      };

      const exposedSegments = authSet.size === 0 ? [coldSeg, ...eligible] : (eligible.length ? eligible : [coldSeg]);
      const liveSignalCount = eligible.length;
      const authCount = authSet.size;
      let coverageReceipt;

      if (authCount === VALID_SCOPES.length) {
        coverageReceipt = {
          authorizedCount: authCount,
          totalScopes: VALID_SCOPES.length,
          indexedCount,
          liveSignalCount,
          missingScopes: [],
          blindSpots: [],
          blindSpotCount: 0,
          honestyStatus: 'complete',
          text: `Scanned 5/5 sources · ${indexedCount.toLocaleString('en-US')} profiles indexed · 0 misses · ${liveSignalCount} live signals`
        };
      } else if (authCount === 0) {
        const blindSpots = VALID_SCOPES.map((s) => `${SCOPE_LABELS[s]} off`);
        coverageReceipt = {
          authorizedCount: 0,
          totalScopes: VALID_SCOPES.length,
          indexedCount,
          liveSignalCount: 0,
          missingScopes: [...missingScopes],
          blindSpots,
          blindSpotCount: 5,
          honestyStatus: 'cold_start',
          text: `0/5 sources connected · Self-report & guardrails only · 5 blind spots`
        };
      } else {
        const missingLabels = missingScopes.map((s) => SCOPE_LABELS[s]);
        const blindSpotSet = new Set(missingLabels.map((l) => `${l} off`));
        for (const ds of droppedSegments) {
          blindSpotSet.add(`Signal hidden: ${ds.title}`);
        }
        const blindSpotCount = Math.max(missingScopes.length, droppedSegments.length);
        coverageReceipt = {
          authorizedCount: authCount,
          totalScopes: VALID_SCOPES.length,
          indexedCount,
          liveSignalCount,
          missingScopes: [...missingScopes],
          blindSpots: [...blindSpotSet],
          blindSpotCount,
          honestyStatus: 'partial',
          text: `Scanned ${authCount}/5 sources (${missingLabels.join(', ')} off) · ${indexedCount.toLocaleString('en-US')} indexed · ${blindSpotCount} blind spot${blindSpotCount === 1 ? '' : 's'} flagged`
        };
      }

      // Resolve active segment cleanly
      let activeSegment;
      if (state.activeChannel === 'auto') {
        const idx = Math.abs(state.autoSegmentIndex) % exposedSegments.length;
        activeSegment = exposedSegments[idx];
      } else {
        activeSegment = exposedSegments.find((s) => s.channel === state.activeChannel) || coldSeg;
      }

      const resolvedChannel = activeSegment?.channel || 'ch_intent';
      state.resolvedChannel = resolvedChannel;

      return {
        segments: exposedSegments,
        droppedSegments,
        activeSegment,
        coverageReceipt,
        tomNodes: effectiveTomNodes,
        coldStartActive
      };
    }

    function getState() {
      const computed = computeSegmentsAndReceipt();
      const ch = computed.activeSegment?.channel || 'ch_intent';
      const lensOptions = LENSES_BY_CHANNEL[ch] || LENSES_BY_CHANNEL.ch_intent;
      const lensIndex = (state.lensIndexByChannel[ch] || 0) % lensOptions.length;

      return {
        mode: state.mode,
        twinName: state.twinName,
        activeChannel: state.activeChannel,
        resolvedChannel: ch,
        channels: CHANNELS,
        channelMeta: CHANNEL_META,
        autoSegmentIndex: state.autoSegmentIndex,
        autoPaused: state.autoPaused,
        autoPauseReason: state.autoPauseReason,
        authorizedScopes: [...state.authorizedScopes],
        validScopes: [...VALID_SCOPES],
        scopeLabels: SCOPE_LABELS,
        segments: computed.segments,
        droppedSegments: computed.droppedSegments,
        activeSegment: computed.activeSegment,
        activeSegmentId: computed.activeSegment?.id || null,
        coldStartActive: computed.coldStartActive,
        coverageReceipt: computed.coverageReceipt,
        tomNodes: computed.tomNodes,
        epoch: state.epoch,
        freezeLock: state.freezeLock,
        pendingFastBuffer: [...state.pendingFastBuffer],
        expandedProjection: state.expandedProjection,
        branchComparisonOpen: state.branchComparisonOpen,
        activeBranches: computed.activeSegment?.branches || [],
        delegationGateOpen: state.delegationGateOpen,
        mergedSynthesis: state.mergedSynthesis,
        pendingApprovalPacket: state.pendingApprovalPacket,
        lensIndex,
        lensOptions,
        activeLens: lensOptions[lensIndex],
        vocalTelemetry: { ...state.vocalTelemetry },
        broadcastPacingMode: state.broadcastPacingMode,
        activeBroadcastScript: computed.activeSegment?.activeBroadcastScript || '',
        lastBargeIn: state.lastBargeIn ? { ...state.lastBargeIn } : null,
        lastBargeInLatencyMs: state.lastBargeInLatencyMs,
        interruptHeadline: state.interruptHeadline,
        interruptTranscript: state.interruptTranscript,
        lastGesture: state.lastGesture ? { ...state.lastGesture } : null,
        gestureHistory: state.gestureHistory.slice(0, 12),
        auditLog: state.auditLog.slice(0, 20),
        hardBoundaries,
        HARD_BOUNDARIES: hardBoundaries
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

    function setAuthorizedScopes(list) {
      const next = normalizeScopes(list);
      state.authorizedScopes = next;
      state.autoSegmentIndex = 0;
      addAudit('scope_firewall', `Authorized scopes updated (${next.length}/5: ${next.join(', ') || 'none'})`, { scopes: next });
      return emit();
    }

    function toggleScope(scopeId) {
      const norm = normalizeScopes([scopeId])[0];
      if (!norm) return getState();
      const set = new Set(state.authorizedScopes);
      if (set.has(norm)) set.delete(norm);
      else set.add(norm);
      return setAuthorizedScopes([...set]);
    }

    function pauseAuto(reason = 'user_interaction') {
      if (!state.autoPaused || state.autoPauseReason !== reason) {
        state.autoPaused = true;
        state.autoPauseReason = String(reason || 'user_interaction');
        clearTimers();
        addAudit('auto_paused', `AUTO paused (${state.autoPauseReason})`);
        return emit();
      }
      return getState();
    }

    function resumeAuto(reason = 'user_resume') {
      state.autoPaused = false;
      state.autoPauseReason = null;
      if (state.activeChannel === 'auto' && !state.freezeLock) {
        scheduleAutoTick();
      }
      addAudit('auto_resumed', `AUTO resumed (${reason})`);
      return emit();
    }

    function setChannel(channelId) {
      const ch = CHANNELS.includes(channelId) ? channelId : 'auto';
      state.activeChannel = ch;
      if (ch !== 'auto') {
        // Anti-hijack guarantee: manual channel pick immediately pauses AUTO!
        state.autoPaused = true;
        state.autoPauseReason = `manual_channel:${ch}`;
        clearTimers();
      } else {
        state.autoPaused = false;
        state.autoPauseReason = null;
        scheduleAutoTick();
      }
      addAudit('channel_switch', `Switched channel to ${ch}`);
      return emit();
    }

    function stepAuto() {
      if (state.activeChannel !== 'auto' || state.autoPaused || state.freezeLock) {
        return getState();
      }
      const computed = computeSegmentsAndReceipt();
      if (computed.segments.length > 0) {
        state.autoSegmentIndex = (state.autoSegmentIndex + 1) % computed.segments.length;
      }
      return emit();
    }

    function queueFastEvent(evt) {
      const item = {
        id: 'evt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        at: Date.now(),
        ...(typeof evt === 'string' ? { text: evt } : (evt || {}))
      };
      if (state.freezeLock) {
        state.pendingFastBuffer.push(item);
        return emit();
      }
      addAudit('fast_event', item.text || 'Live signal received');
      return emit();
    }

    function verifyTomNode(nodeId, status, editedStatement = '') {
      const node = state.tomNodes.find((n) => n.id === nodeId);
      if (!node) return { ok: false, error: 'ToM node not found' };
      const normStatus = String(status || '').toLowerCase();
      if (normStatus === 'confirmed' || normStatus === 'confirm') {
        node.user_verified = 'confirmed';
        node.confidence = Number(clamp(node.confidence + 0.12, 0.12, 0.98).toFixed(2));
        node.salience = Number(clamp(node.salience + 0.05, 0.2, 0.99).toFixed(2));
      } else if (normStatus === 'rejected' || normStatus === 'reject') {
        node.user_verified = 'rejected';
        node.confidence = Number(clamp(node.confidence - 0.35, 0.12, 0.98).toFixed(2));
        node.salience = Number(clamp(node.salience * 0.65, 0.15, 0.99).toFixed(2));
      } else if (normStatus === 'edited' || normStatus === 'edit') {
        const clean = String(editedStatement || '').trim();
        if (clean) node.statement = clean;
        node.user_verified = 'edited';
        node.confidence = Number(clamp(node.confidence + 0.08, 0.18, 0.94).toFixed(2));
      } else if (normStatus === 'reset') {
        node.user_verified = null;
        node.confidence = node.baseConfidence;
      } else {
        return { ok: false, error: `Unknown status: ${status}` };
      }

      addAudit('tom_verify', `ToM node ${node.id} marked ${node.user_verified || 'reset'} (conf ${node.confidence})`, {
        nodeId: node.id,
        status: node.user_verified
      });
      const snapshot = emit();
      return {
        ok: true,
        node: snapshot.tomNodes.find((n) => n.id === nodeId),
        state: snapshot
      };
    }

    function bargeIn(opts = {}) {
      const start = typeof opts.t0 === 'number' && Number.isFinite(opts.t0) ? opts.t0 : nowMs();
      state.epoch += 1;
      clearTimers();
      state.autoPaused = true;
      state.autoPauseReason = opts.source ? `barge_in:${opts.source}` : 'barge_in';
      const transcript = String(opts.text || '').trim();
      const source = String(opts.source || 'user').trim();
      const guestKey = opts.guestKey || null;
      const gesture = opts.gesture || null;
      const latencyMs = Number(Math.max(0.1, nowMs() - start).toFixed(2));

      state.lastBargeInLatencyMs = latencyMs;
      state.interruptTranscript = transcript;
      state.interruptHeadline = transcript
        ? `Interrupted (${source}): “${transcript.slice(0, 96)}${transcript.length > 96 ? '…' : ''}”`
        : `Broadcast interrupted by ${source}`;
      state.lastBargeIn = {
        epoch: state.epoch,
        source,
        text: transcript,
        guestKey,
        gesture,
        latencyMs,
        at: Date.now()
      };
      addAudit('barge_in', state.interruptHeadline, { latencyMs, source, guestKey, gesture });
      emit();
      return {
        ok: true,
        latencyMs,
        epoch: state.epoch,
        autoPaused: state.autoPaused,
        mode: state.mode
      };
    }

    function buildMergedSynthesis(computed, ctx = {}) {
      const seg = computed.activeSegment;
      const guestsRaw = Array.isArray(ctx.guests) ? ctx.guests : [];
      const guestsIncluded = guestsRaw.map((g) => (typeof g === 'string' ? g : (g?.name || g?.castKey || 'Guest'))).filter(Boolean);
      const sourcesUsed = state.authorizedScopes.map((s) => SCOPE_LABELS[s]);
      const ch = seg?.channel || 'ch_intent';
      const lensOptions = LENSES_BY_CHANNEL[ch] || LENSES_BY_CHANNEL.ch_intent;
      const lens = lensOptions[(state.lensIndexByChannel[ch] || 0) % lensOptions.length];

      const points = [
        `Signal: ${seg?.title || 'Active frame'} (${seg?.effectiveAttention || 'L1'}, ${Math.round((seg?.effectiveConfidence || 0.5) * 100)}% conf)`,
        sourcesUsed.length
          ? `Authorized sources (${sourcesUsed.length}/5): ${sourcesUsed.join(', ')}`
          : '0/5 private sources connected — self-report & guardrails only',
        guestsIncluded.length
          ? `On-stage voices merged: ${guestsIncluded.join(' × ')}`
          : 'Solo studio read (drop any guest onto the stage to merge perspectives)',
        `Lens applied: ${lens}`
      ];

      return {
        id: 'merge_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        at: Date.now(),
        channel: ch,
        segmentId: seg?.id || null,
        lens,
        sourcesUsed,
        guestsIncluded,
        headline: guestsIncluded.length
          ? `Merged ${seg?.title || 'signal'} with ${guestsIncluded.join(' + ')} (${sourcesUsed.length}/5 sources)`
          : `Merged ${seg?.title || 'signal'} across ${sourcesUsed.length}/5 authorized sources`,
        synthesisPoints: points,
        nextAction: seg?.branches?.[0]?.title || 'Review draft at human sign-off gate',
        zeroAutoSend: true
      };
    }

    function castGesture(code, ctx = {}) {
      const gestureKey = resolveGestureKey(code);
      if (!gestureKey) {
        return { ok: false, error: `Unknown gesture: ${code}` };
      }
      const def = GESTURE_DEFS[gestureKey];
      const computed = computeSegmentsAndReceipt();
      const seg = computed.activeSegment;
      const ch = seg?.channel || 'ch_intent';

      if (gestureKey === 'freeze') {
        state.freezeLock = !state.freezeLock;
        state.mode = state.freezeLock ? 'FROZEN' : 'ON_AIR';
        if (state.freezeLock) {
          state.autoPaused = true;
          state.autoPauseReason = 'gesture_freeze';
          clearTimers();
        } else {
          const drained = state.pendingFastBuffer.length;
          if (drained > 0) {
            addAudit('buffer_released', `Released ${drained} queued fast event(s) on unfreeze`);
          }
          state.pendingFastBuffer = [];
        }
      } else if (gestureKey === 'merge') {
        state.mergedSynthesis = buildMergedSynthesis(computed, ctx);
      } else if (gestureKey === 'expand') {
        state.expandedProjection = !state.expandedProjection;
      } else if (gestureKey === 'pivot') {
        const lensList = LENSES_BY_CHANNEL[ch] || LENSES_BY_CHANNEL.ch_intent;
        state.lensIndexByChannel[ch] = ((state.lensIndexByChannel[ch] || 0) + 1) % lensList.length;
      } else if (gestureKey === 'branch') {
        state.branchComparisonOpen = !state.branchComparisonOpen;
      } else if (gestureKey === 'lock') {
        // Hard boundary: NEVER auto-sends! Opens human approval gate & logs audit event.
        state.delegationGateOpen = true;
        state.autoPaused = true;
        state.autoPauseReason = 'delegation_gate';
        clearTimers();
        const lensList = LENSES_BY_CHANNEL[ch] || LENSES_BY_CHANNEL.ch_intent;
        const activeLens = lensList[(state.lensIndexByChannel[ch] || 0) % lensList.length];
        state.pendingApprovalPacket = {
          id: 'gate_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          at: Date.now(),
          channel: ch,
          segmentId: seg?.id || null,
          title: seg?.title || 'Draft action packet',
          lens: activeLens,
          coverageText: computed.coverageReceipt.text,
          summary: seg?.pacingScripts?.lock_ready || seg?.headline || 'Staged for human review.',
          requiresHumanClick: true,
          autoSendBlocked: true,
          hasOutboundAutoSendTool: false
        };
      }

      const record = {
        code: def.code,
        key: def.key,
        glyph: def.glyph,
        label: def.label,
        channel: ch,
        segmentId: seg?.id || null,
        at: Date.now()
      };
      state.lastGesture = record;
      state.gestureHistory.unshift(record);
      if (state.gestureHistory.length > 20) state.gestureHistory.length = 20;

      addAudit(`gesture_${def.key}`, `${def.glyph} ${def.label} (${def.code}) on ${ch}`, {
        gesture: def.code,
        autoSendBlocked: !hardBoundaries.hasOutboundAutoSendTool
      });

      const snapshot = emit();
      return {
        ok: true,
        gesture: record,
        state: snapshot
      };
    }

    function closeDelegationGate() {
      state.delegationGateOpen = false;
      addAudit('gate_closed', 'Human sign-off gate closed (nothing sent)');
      return emit();
    }

    function confirmHumanApproval(note = '') {
      if (!state.pendingApprovalPacket) {
        return { ok: false, error: 'No pending packet at sign-off gate' };
      }
      const pkt = state.pendingApprovalPacket;
      state.delegationGateOpen = false;
      const entry = addAudit('human_approved_draft', `Human approved local draft for "${pkt.title}" (no outbound auto-send executed)`, {
        packetId: pkt.id,
        note: String(note || '').trim(),
        autoSentExternal: false
      });
      state.pendingApprovalPacket = {
        ...pkt,
        approvedAt: Date.now(),
        approvedNote: String(note || '').trim(),
        autoSentExternal: false
      };
      const snapshot = emit();
      return { ok: true, audit: entry, autoSentExternal: false, state: snapshot };
    }

    function setVocalTelemetry(payload = {}) {
      const wpm = typeof payload.wpm === 'number' && Number.isFinite(payload.wpm) ? Math.round(payload.wpm) : state.vocalTelemetry.wpm;
      const pauseSec = typeof payload.pauseSec === 'number' && Number.isFinite(payload.pauseSec) ? Number(payload.pauseSec.toFixed(2)) : state.vocalTelemetry.pauseSec;
      const energy = typeof payload.energy === 'number' && Number.isFinite(payload.energy) ? Number(clamp(payload.energy, 0, 1).toFixed(2)) : state.vocalTelemetry.energy;

      let mode = String(payload.mode || '').toLowerCase();
      if (!VOCAL_PACING_MAP[mode]) {
        if (pauseSec >= 1.8) mode = 'pause';
        else if (wpm >= 165) mode = 'urgent';
        else if (energy >= 0.8) mode = 'conviction';
        else mode = 'calm';
      }

      const defaultByMode = {
        calm: { wpm: 138, pauseSec: 0.6, energy: 0.48 },
        urgent: { wpm: 184, pauseSec: 0.25, energy: 0.82 },
        pause: { wpm: 102, pauseSec: 2.4, energy: 0.28 },
        conviction: { wpm: 126, pauseSec: 0.9, energy: 0.92 }
      };

      state.vocalTelemetry = {
        mode,
        wpm: typeof payload.wpm === 'number' ? wpm : defaultByMode[mode].wpm,
        pauseSec: typeof payload.pauseSec === 'number' ? pauseSec : defaultByMode[mode].pauseSec,
        energy: typeof payload.energy === 'number' ? energy : defaultByMode[mode].energy
      };
      state.broadcastPacingMode = VOCAL_PACING_MAP[mode];

      addAudit('vocal_telemetry', `Vocal mode → ${mode} (pacing: ${state.broadcastPacingMode})`, {
        vocalTelemetry: { ...state.vocalTelemetry },
        broadcastPacingMode: state.broadcastPacingMode
      });
      return emit();
    }

    function destroy() {
      clearTimers();
      listeners.clear();
    }

    addAudit('boot', 'Studio booted directly ON_AIR (zero onboarding wall)');
    scheduleAutoTick();

    return Object.freeze({
      VALID_SCOPES,
      SCOPE_LABELS,
      CHANNELS,
      CHANNEL_META,
      LENSES_BY_CHANNEL,
      GESTURE_DEFS,
      VOCAL_PACING_MAP,
      HARD_BOUNDARIES: hardBoundaries,
      getState,
      subscribe,
      setAuthorizedScopes,
      toggleScope,
      setChannel,
      pauseAuto,
      resumeAuto,
      stepAuto,
      queueFastEvent,
      verifyTomNode,
      bargeIn,
      castGesture,
      closeDelegationGate,
      confirmHumanApproval,
      setVocalTelemetry,
      destroy
    });
  }

  return Object.freeze({
    VALID_SCOPES,
    SCOPE_LABELS,
    CHANNELS,
    CHANNEL_META,
    LENSES_BY_CHANNEL,
    GESTURE_DEFS,
    VOCAL_PACING_MAP,
    HARD_BOUNDARIES,
    createEngine
  });
});
