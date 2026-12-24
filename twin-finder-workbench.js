/* LokaChat AI Assistant · v19b Plain-English Editorial Workbench
 * - 0ms stable layout: 3-step onboarding (Name -> Google -> Choice & Cost) -> 2-column workspace
 * - Crisp everyday English UI wired to all underlying engines
 * - Unified hover-tooltip thumbs up/down ("Good response" / "Bad response") driving all 4 structural pillars
 * - Self-improving email writer (Version 1 -> 2 -> 3 -> 4+) and live assistant-to-assistant timing checks
 */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';
  const fmtUsd = n => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');

  /* ============================================================================
   * Plain-English Product Copy Library (crisp, natural, zero jargon)
   * ============================================================================ */
  const BEHAVIOR_SOURCES = [
    { id: 'docs', label: 'Docs', tip: 'Reads only the memos and spreadsheets you revisit — never edits anything' },
    { id: 'calendar', label: 'Calendar', tip: 'Looks only at which meetings ran long vs. ended early' },
    { id: 'chats', label: 'Chats', tip: 'Looks only at what you ask peers privately after meetings' },
    { id: 'email', label: 'Email', tip: 'Looks only at who you reply to fast vs. leave unread' },
    { id: 'contacts', label: 'Contacts', tip: 'Looks only at who you have actually worked with before' }
  ];

  const TWIN_NAME_PRESETS = ['Nora', 'Alex', 'Maya'];

  const CHOICE_COST_PRESETS = [
    {
      id: 'choice_audited_over_deck',
      choice: 'Stopped polishing the deck and spent 3 weeks auditing real billing across 40 customers',
      costPaid: 'Turned down 2 pitch-only investor intros',
      signalText: 'You turned down 2 pitch-only intros to audit real billing across 40 customers — you only respect operators who read real numbers.',
      thesisByLayer: {
        mid: 'You turned down 2 pitch-only intros to finish auditing 40 real customer accounts — you only want to meet operators who look at real numbers.',
        deep_upward: 'You spent 3 weeks auditing real billing across 40 customers — you already have enough proof to approach top decision-makers directly instead of warming up with junior advisors.',
        deep_downward: 'You rewrote the billing sheet 4 times, yet the one page that matters most — what happens when customers default — is still sitting unsent.',
        route: 'Skip cold-emailing Harry — send Will the billing sheet you promised him first, with zero ask.'
      },
      actionNow: '15 min: Skip the deck and send 1 page of real numbers to 1 top operator — just ask what looks off'
    },
    {
      id: 'choice_stalled_tier1',
      choice: 'Took warm-up calls with junior advisors while drafts to top decision-makers sat unsent',
      costPaid: 'Spent a full month without meeting anyone who can say yes',
      signalText: 'You spent a month meeting junior advisors while drafts to real decision-makers sat in Drafts — you just need a non-salesy way in.',
      thesisByLayer: {
        mid: 'Spending a month with junior advisors was not procrastination — you hate pitching cold and want a natural way into top decision-makers.',
        deep_upward: 'You gave a whole month to advisors who cannot write a check — your 40-company billing audit already qualifies you to talk straight to the top.',
        deep_downward: 'Practicing with safe junior advisors quietly delayed the moment of putting 1 real page in front of someone who can actually say yes.',
        route: 'No need to cold-email Harry — send Will the sheet you owe him first so a warm intro happens naturally.'
      },
      actionNow: '15 min: Cancel 1 advisor coffee and send a short note asking 1 top operator to critique 1 page of data'
    },
    {
      id: 'choice_held_back_favor',
      choice: 'Held off asking a close contact for an intro until I delivered the data I promised him',
      costPaid: 'Protected the relationship, but delayed my top target by 2 weeks',
      signalText: 'You delayed your top target by 2 weeks rather than cash in an unreturned favor — you care more about long-term trust than speed.',
      thesisByLayer: {
        mid: 'You waited 2 extra weeks rather than burn a warm relationship — you want compounding credibility, not spray-and-pray outreach.',
        deep_upward: 'Delivering before asking is rare in top operator circles — combined with your on-time track record, you can reach out directly today.',
        deep_downward: 'Trying to polish that sheet to 100% before sending turned good judgment into a 2-week stall.',
        route: 'Your instinct is right, just finish the last step — send Will the sheet today with zero ask and let him offer the intro.'
      },
      actionNow: '8 min: Send Will the 95%-done sheet right now with zero ask attached'
    }
  ];

  const SCOPED_SIGNALS_BY_LAYER = {
    mid: [
      { scope: 'email', src: 'From Email', text: 'You replied in 20 minutes to a real churn question, while two mega-fund intros sat unread for 11 days.' },
      { scope: 'docs', src: 'From Docs', text: 'You revised the 40-company billing audit 4 times and have not opened the pitch deck in 3 weeks.' },
      { scope: 'calendar', src: 'From Calendar', text: 'You ended three big-market pitch calls after 20 minutes whenever nobody asked for real numbers.' },
      { scope: 'chats', src: 'From Chats', text: 'After calls, you keep asking peers who actually understands cash flow — never who writes the biggest check.' },
      { scope: 'contacts', src: 'From Contacts', text: 'Everyone who replies fast to you is a hands-on operator, almost never a generalist middleman.' }
    ],
    deep_upward: [
      { scope: 'docs', src: 'From Docs', text: 'In your 40-company billing audit, you spotted an early churn pattern in small accounts that top funds struggle to catch.' },
      { scope: 'calendar', src: 'From Calendar', text: 'You booked 4 junior advisor coffees in one week and left zero slots for actual decision-makers.' },
      { scope: 'email', src: 'From Email', text: 'Two emails to top operators have sat in Drafts for 10 days, while you replied to brokers the same day.' },
      { scope: 'chats', src: 'From Chats', text: 'You asked peers whether to build a full data room first — when your 1-page billing audit is already enough to start.' },
      { scope: 'contacts', src: 'From Contacts', text: 'Your last 2 deliveries were on time with zero disputes — stronger proof than most cold pitches.' }
    ],
    deep_downward: [
      { scope: 'docs', src: 'From Docs', text: 'You revised the deck 4 times in 21 days, yet the key slide on handling customer defaults is still 3 vague bullets.' },
      { scope: 'email', src: 'From Email', text: 'Two partners asked how you handle billing defaults, and both emails have been sitting unanswered for 11 days.' },
      { scope: 'calendar', src: 'From Calendar', text: 'Three times this month you filled open afternoons with friendly check-ins instead of booking a tough critic.' },
      { scope: 'chats', src: 'From Chats', text: 'You said you want it perfect before sharing — one blunt review from an insider beats 4 solo rewrites.' },
      { scope: 'contacts', src: 'From Contacts', text: 'Two trusted industry peers have not heard from you in 3 weeks while you keep searching for strangers.' }
    ],
    route: [
      { scope: 'email', src: 'From Email', text: '14 days ago Will explicitly said: once he sees your billing sheet, he is happy to introduce you to Harry.' },
      { scope: 'docs', src: 'From Docs', text: 'The sheet you promised Will has been 95% ready since last Tuesday and is still sitting unsent.' },
      { scope: 'contacts', src: 'From Contacts', text: 'Will and Harry already know each other well, and you previously delivered a report to Will on time.' },
      { scope: 'calendar', src: 'From Calendar', text: 'Harry is booked through year-end — sending Will the sheet this week lines up cleanly with mid-January slots.' },
      { scope: 'chats', src: 'From Chats', text: 'You mentioned not wanting to owe Will a favor — delivering the clean sheet first clears that completely.' }
    ]
  };

  const GUESS_EN_BY_LAYER = {
    mid: {
      tabLabel: 'What you really want',
      eyebrow: 'From your actual behavior',
      surfacePrompt: '"Help me find more solid investors"',
      gapLeftLabel: 'What you said',
      gapLeftVal: 'Meet more solid investors',
      gapRightLabel: 'What you actually do',
      gapRightVal: 'Only make time for operators who read real numbers',
      thesis: 'You do not want generic investor meetings — you only want to meet hands-on operators who read real billing data.',
      whyItMatters: 'Generalist funds take 3 weeks to read a deck; an operator who knows billing gets it in 15 minutes.',
      actions: [
        { id: 'act_mid_1', title: '2 min: Test 5 quick picks using your "real-numbers operator" bar', meta: 'Filters out pitch-only generalist funds right away', cta: 'Save step' },
        { id: 'act_mid_2', title: '10 min: Skip the deck and send 1 page of real numbers to 1 operator', meta: 'See if real data gets a faster reply than slides', cta: 'Save step' }
      ],
      falsifierFull: 'If fewer than 4 of the next 5 quick picks feel worth a real call, I guessed wrong.',
      falsifierWindow: 'Auto-checks in 7 days'
    },
    deep_upward: {
      tabLabel: 'You\'re aiming too low',
      isBreakthrough: true,
      eyebrow: 'You qualify higher than you think',
      surfacePrompt: '"Warm up with smaller advisors before approaching top decision-makers"',
      gapLeftLabel: 'Where your time goes',
      gapLeftVal: 'Warm-up coffees with advisors who cannot say yes',
      gapRightLabel: 'What you actually have',
      gapRightVal: 'Enough real billing proof to meet top decision-makers today',
      thesis: 'You are still booking warm-up coffees with junior advisors — your 40-company billing audit already qualifies you to meet top decision-makers today.',
      whyItMatters: 'Top operators care about real data, not polish. One anchor yes beats ten warm-up chats.',
      actions: [
        { id: 'act_up_1', title: '15 min: Skip the deck and ask 1 top operator to critique 1 page of real data', meta: 'No pitch, no terms — lead with real numbers you already have', cta: 'Save step' },
        { id: 'act_up_2', title: '3 min: Cancel 1 advisor coffee next week to free a slot for a decision-maker', meta: 'Stop spending prime hours on people who cannot sign off', cta: 'Save step' }
      ],
      falsifierFull: 'If you send it to 2 top operators and neither asks a follow-up question within 14 days, I aimed too high.',
      falsifierWindow: 'Auto-checks in 14 days'
    },
    deep_downward: {
      tabLabel: 'What you\'re avoiding',
      isBlindSpot: true,
      eyebrow: 'Direct mode unlocked',
      surfacePrompt: '"Polish the deck one more time before reaching out"',
      gapLeftLabel: 'What you keep doing',
      gapLeftVal: 'Rewriting the pitch deck 4 times in private',
      gapRightLabel: 'What stays unsent',
      gapRightVal: '1 plain page on how you handle customer defaults',
      thesis: 'You revised the deck 4 times in 3 weeks, yet the one page decision-makers care about most — what happens when a customer defaults — is still sitting unsent.',
      whyItMatters: 'Polishing in private burns weeks. Putting the hardest risk honestly on one page builds trust fastest.',
      actions: [
        { id: 'act_down_1', title: '10 min: Write 3 plain sentences on downside protection and send to 1 trusted peer', meta: 'One sharp critique beats a 5th solo rewrite', cta: 'Save step' },
        { id: 'act_down_2', title: '1 min: Pause deck edits for 7 days until you get outside reactions', meta: 'Trade private polishing for real feedback', cta: 'Save step' }
      ],
      falsifierFull: 'If you send the current deck this week and nobody asks about default risk first, I misread it.',
      falsifierWindow: 'Auto-checks in 7 days'
    },
    route: {
      tabLabel: 'Easiest way in',
      isRoute: true,
      eyebrow: 'Warm shortcut already open',
      surfacePrompt: '"Write a sharper cold email to Harry"',
      gapLeftLabel: 'Harder path',
      gapLeftVal: 'Cold email straight to Harry (~24% odds)',
      gapRightLabel: 'Easiest way in',
      gapRightVal: 'Send Will the promised sheet first for a warm intro (~68%)',
      thesis: 'Do not cold-email Harry — send Will the billing sheet you promised him today, with zero ask for an intro.',
      whyItMatters: 'Delivering first protects the friendship, makes him glad to introduce you, and logs another on-time delivery.',
      actions: [
        { id: 'act_route_1', title: '8 min: Send Will the 95%-ready sheet today with zero ask', meta: 'Turns a cold shot into an effortless warm intro', cta: 'Save step' },
        { id: 'act_route_2', title: '2 min: Hold off emailing Harry directly until Will replies', meta: 'Keeps the warm route clean and avoids burning goodwill', cta: 'Save step' }
      ],
      falsifierFull: 'If Will does not reply within 14 days, this warm path is cold — switch to direct outreach automatically.',
      falsifierWindow: 'Auto-checks in 14 days'
    }
  };

  function computeInputConfidence(baseRawProbPct, scopeCount, hasChoiceCost) {
    const penalties = { 5: 0, 4: -3, 3: -7, 2: -12, 1: -18, 0: -26 };
    const delta = penalties[Math.min(5, Math.max(0, scopeCount))] ?? -26;
    const choiceLift = hasChoiceCost ? 6 : 0;
    let adjusted = Math.max(20, Math.min(92, Math.round(baseRawProbPct + delta + choiceLift)));
    if (scopeCount === 0 && !hasChoiceCost) adjusted = Math.min(adjusted, 34);
    else if (scopeCount === 1) adjusted = Math.min(adjusted, 56);
    let honestyNote = '';
    if (scopeCount === 0 && hasChoiceCost) honestyNote = 'Only reading the choice you picked (no Google sources on), so I lowered my confidence.';
    else if (scopeCount === 0 && !hasChoiceCost) honestyNote = 'No sources are on yet, so this is a rough guess — turn on 2+ sources or add a choice for a sharper read.';
    else if (scopeCount === 1) honestyNote = 'Only 1 Google source is enabled, so I lowered my confidence honestly.';
    return { probPct: adjusted, isLow: scopeCount < 2, honestyNote };
  }

  function formatProvenanceSummary(scopesSet, choiceRecord) {
    const ordered = BEHAVIOR_SOURCES.filter(s => scopesSet.has(s.id)).map(s => s.label);
    const parts = [];
    if (ordered.length) parts.push(`From ${ordered.join(', ')}`);
    if (choiceRecord && (choiceRecord.choice || choiceRecord.costPaid)) parts.push('Your choice');
    return parts.length ? parts.join(' + ') : 'No sources connected yet';
  }

  const IV_EN_BY_ID = {
    cf_fulfill_overdue: {
      cat: 'Give first',
      where: 'Send Will Davis the 40-company billing sheet you promised 2 weeks ago — with zero ask for an intro.',
      impact: 'Raises his intro odds from 60% to 90% (+7% overall odds). Trade-off: half a day to clean up the sheet and holding back the ask.',
      falsifier: 'Will does not reply within 14 days or says it is not the right time to intro Harry.'
    },
    cf_flip_direct_to_counterparty: {
      cat: 'Warm intro',
      where: 'Go through Will Davis for a warm intro instead of sending a cold email.',
      impact: 'Jumps first-meeting odds from 24% to 68% (+18% overall odds). Trade-off: uses 1 favor and adds ~4 days.',
      falsifier: 'Will has not sent the intro note after 2 weeks — switch paths.'
    },
    cf_three_party_ring: {
      cat: 'Outside check',
      where: 'Have Elena Park (independent risk team) review and sign off on the anonymized 40-company sheet first.',
      impact: 'Removes "are these numbers real?" skepticism upfront — boosts deep-dive odds from 42% to 68%. Trade-off: adds 5–7 days.',
      falsifier: 'Prospects still question the numbers even after seeing the independent sign-off.'
    },
    cf_story_cohort_review: {
      cat: 'Ask, do not pitch',
      where: 'Skip fundraising and terms in email #1 — ask only for a 15-minute critique of 1 page of billing data.',
      impact: 'Adds +14% to deep-dive odds with zero relationship downside. Trade-off: formal terms start 1–2 weeks later.',
      falsifier: 'After reviewing the 1-page sheet, they ask zero follow-up questions.'
    },
    cf_far_reference_node: {
      cat: 'Win 1 anchor first',
      where: 'Focus on winning 1 respected insider first — once they say yes, 3 peers follow naturally.',
      impact: 'Lifts follow-on interest by +22%. Trade-off: smaller first check ($1M–$2M) and 2–3 weeks for word to travel.',
      falsifier: '90 days in, that anchor has not brought in a single follow-on partner.'
    },
    cf_terms_pilot_tranche: {
      cat: '21-day pilot',
      where: 'Replace a big day-1 commitment with a 21-day small pilot using read-only billing data.',
      impact: 'Skips slow committee approvals and lifts close odds by +12%. Trade-off: half the starting size until day-21 results land.',
      falsifier: 'Even at this low bar, they still go quiet for more than 3 weeks.'
    }
  };

  const TRYPICK_EN_BY_KEY = {
    'exchange:pipe:harry-hurst': 'Pipe co-founder — built recurring-revenue financing, reads real billing data, warm intro via Will Davis.',
    'fuseai.com|saurav-bubber': 'Fuse AI CEO — scaled Deel from $50M to $600M ARR, sharp eye for real buyers.',
    'certus-ai.com|adam-gamieldien': 'Certus AI Head of Revenue — lives in live restaurant POS revenue data every day.',
    'exchange:acquire-com:andrew-gazdecki': 'Acquire.com founder — built a software marketplace that verifies real cash flow on every deal.',
    'exchange:flippa-com:dave-slutzkin': 'Flippa.com founder — checks raw payment and ad accounts directly instead of relying on decks.',
    'exchange:iex:brad-katsuyama': 'IEX co-founder — won Wall Street\'s toughest institutions by making market rules transparent.',
    'exchange:uniswap:hayden-adams': 'Outside pick: Uniswap founder — bootstrapped a massive market from $30K. Testing if you like bold builders.'
  };

  const TOP3_EN_BY_SLUG = {
    'harry-hurst': {
      fit: 'Built Pipe\'s recurring-revenue platform — spots fragile retention in seconds.',
      path: 'Warm intro via Will Davis — just send Will the billing sheet you promised him first.',
      timing: 'Assistants checked ahead: booked through year-end, new slots open the 2nd week of January.',
      drafts: [
        'Hi Harry — sending Will Davis our 40-company billing audit this week, and he suggested getting your eyes on it.\n\nChecking raw payments surfaced 3 customer patterns that look healthy on paper but churn fast. No pitch — open to 15 minutes in mid-January to tear apart a 1-page summary?',
        'Hi Harry — loved your breakdown of how Pipe landed its earliest institutional partners.\n\nWe just finished auditing raw billing across 40 SaaS companies and are running a 21-day read-only pilot. Open to 15 minutes in January to hear what red flags made you pass on "safe-looking" books?'
      ]
    },
    'saurav-bubber': {
      fit: 'Scaled Deel to $600M ARR and now leads Fuse AI — knows how real buyers behave.',
      path: 'Verified direct contact — attaching your track record (2 on-time deliveries · 0 defaults) helps.',
      timing: 'Assistants checked ahead: actively reviewing new data partnerships this month — great timing.',
      drafts: [
        'Hi Saurav — been following your move from scaling Deel to building Fuse AI.\n\nWe just audited raw billing across 40 companies and found a clear link between early payment friction and churn that never shows up in CRM. No pitch — open to trading 1 page of notes for 15 minutes this month?',
        'Hi Saurav — scaling revenue at Deel speed makes it obvious how noisy verbal intent can be.\n\nWe built a lightweight 21-day read-only billing check to separate high-retention buyers early. Open to 15 minutes to compare which live signals you trust most?'
      ]
    },
    'adam-gamieldien': {
      fit: 'Leads revenue at Certus AI and works with live restaurant POS cash flow every day.',
      path: 'Verified direct founder contact — leading with 1 page of billing findings is fastest.',
      timing: 'Assistants checked ahead: 20-minute peer slots open starting next Tuesday.',
      drafts: [
        'Hi Adam — respect how Certus AI went straight at missed restaurant revenue from live POS data.\n\nWe just audited raw billing across 40 recurring-revenue companies and isolated 3 early churn signals in small accounts. No pitch — up for swapping 1 page of notes for 15 minutes in January?',
        'Hi Adam — sitting directly on live POS streams gives you a sharper read on SMB health than almost anyone.\n\nWe are comparing 21-day raw payment data with a few operators and would value your take on which signal breaks first.'
      ]
    }
  };

  const PLAY_EN_MAP = {
    review_first: { title: 'Ask for 1-page critique', hint: 'Best odds · zero downside', upside: '~$10M potential deal', downside: 'Zero downside if no', horizon: '~14 days' },
    small_pilot: { title: '21-day small pilot', hint: 'Easiest yes', upside: '~$2.5M pilot', downside: 'Smaller start, scales on results', horizon: '~21 days' },
    direct_anchor: { title: 'Ask for anchor directly', hint: 'Biggest upside · higher risk', upside: '$10M+ anchor', downside: 'Uses goodwill if declined', horizon: '~30 days' }
  };

  const A2A_SCRIPTS_EN = {
    'harry-hurst': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi, I\'m the founder\'s AI assistant checking timing ahead of a personal note. Ground rule: no pricing, valuation, or terms.', citation: '' },
      { type: 'ask', typeLabel: 'Timing', from: 'your_twin', text: 'Does Harry have 15 minutes in January to glance at a 1-page billing audit across 40 companies? Will Davis has already seen the sheet.', citation: '' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'Hi, I\'m Harry\'s assistant. He is booked through year-end, with fresh slots starting the 2nd week of January. He skips decks and prefers raw billing data.', citation: '' },
      { type: 'judge', typeLabel: 'Good fit', from: 'their_twin', text: 'Strong match for a 15-minute data review. Verified your 2 on-time deliveries (0 defaults). Leaving all real discussion to the two principals.', citation: '' },
      { type: 'handoff', typeLabel: 'Your turn', from: 'relay', text: 'Timing & fit confirmed (no terms discussed). Mid-January slots are open — ready for you to send the first email.', citation: '' }
    ],
    'saurav-bubber': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi, I\'m the founder\'s AI assistant checking if Saurav is open to a peer swap on raw customer billing signals — no pitch and no terms.', citation: '' },
      { type: 'ask', typeLabel: 'Timing', from: 'your_twin', text: 'Heard Saurav is comparing real payment behavior against pipeline forecasts this month — would our 40-company audit be useful?', citation: '' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'I\'m Saurav\'s assistant. Great timing — he is actively digging into that this month and replies fast to concrete numbers.', citation: '' },
      { type: 'judge', typeLabel: 'Good fit', from: 'their_twin', text: 'Great fit for a 15-minute operator swap. Track record looks clean — handing off to both founders.', citation: '' },
      { type: 'handoff', typeLabel: 'Your turn', from: 'relay', text: 'Both assistants confirmed fit (no terms discussed). Slots are open this month — over to you to send the first note.', citation: '' }
    ],
    'adam-gamieldien': [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: 'Hi, I\'m the founder\'s AI assistant checking if Adam has time to compare raw SMB payment data — no pitch, no terms.', citation: '' },
      { type: 'ask', typeLabel: 'Timing', from: 'your_twin', text: 'Since you see live restaurant POS streams every day, would Adam swap 15 minutes on 3 early small-account churn patterns we found?', citation: '' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: 'I\'m Adam\'s assistant. He is heads-down on a sprint this week, with peer slots opening next Tuesday. He loves raw payment data.', citation: '' },
      { type: 'judge', typeLabel: 'Good fit', from: 'their_twin', text: 'Great fit for a founder-to-founder data swap. Track record checked (0 defaults) — handing over to the principals.', citation: '' },
      { type: 'handoff', typeLabel: 'Your turn', from: 'relay', text: 'Timing & fit confirmed (no terms discussed). Slots open next Tuesday — ready for your first email.', citation: '' }
    ]
  };

  function localizeTryPickReason(item) {
    if (!item) return '';
    if (TRYPICK_EN_BY_KEY[item.key]) return TRYPICK_EN_BY_KEY[item.key];
    const p = item.person || {};
    const org = p.organization || 'Operator team';
    const role = localizeRoleShort(p.role);
    if (item.isExplorer) {
      return `Outside pick: ${org}${role ? ` (${role})` : ''} — testing if adjacent operators fit your taste.`;
    }
    return `${org}${role ? ` · ${role}` : ''} — hands-on operator or capital allocator to calibrate your bar.`;
  }

  function localizeRoleShort(rawRole) {
    const r = String(rawRole || '').trim();
    if (!r) return '';
    if (/Co-founder.*CEO/i.test(r)) return 'Co-founder & CEO';
    if (/Co-founder/i.test(r)) return 'Co-founder';
    if (/Founder/i.test(r)) return 'Founder';
    if (/Managing Director/i.test(r)) return 'Managing Director';
    if (/Managing Partner/i.test(r)) return 'Managing Partner';
    if (/General Partner/i.test(r)) return 'General Partner';
    if (/Partner/i.test(r)) return 'Partner';
    if (/\bCEO\b/i.test(r)) return 'CEO';
    if (/\bCRO\b/i.test(r)) return 'Head of Revenue';
    if (/\bCTO\b/i.test(r)) return 'CTO';
    if (/VP|Head/i.test(r)) return r;
    return r;
  }

  function localizeFptReasons(item) {
    const p = item?.person || {};
    const slug = slugForPerson(p);
    const preset = TOP3_EN_BY_SLUG[slug];
    if (preset) return preset;
    const fpt = item?.fpt || {};
    const bestPath = fpt?.exchange?.bestPath;
    const org = p.organization || 'Operator team';
    const role = localizeRoleShort(p.role);
    const srcCount = (p.sources || []).length;
    const fit = `${org}${role ? ` (${role})` : ''} — backed by ${Math.max(2, srcCount)} public operating records that closely match what you want.`;
    const path = bestPath?.introducerName
      ? `Warm intro via ${bestPath.introducerName.split(' (')[0]}${bestPath.overduePromise ? ' (send the promised sheet first)' : ' — warm route is ready'}.`
      : 'Verified direct contact — attaching your track record adds instant credibility.';
    const timing = 'Assistants checked ahead: open for a 15-minute peer chat and prefers 1 page of real data.';
    return { fit, path, timing };
  }

  function slugForPerson(person) {
    return String(person?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function getActiveTwinName() {
    return (STATE.twinNameInput || window.TwinMindEngine?.getState?.()?.twinName || 'Nora').trim() || 'Nora';
  }

  function buildScriptForCandidate(cand) {
    const slug = slugForPerson(cand.person);
    const twinName = getActiveTwinName();
    const base = A2A_SCRIPTS_EN[slug];
    if (base) {
      return base.map(row => ({
        ...row,
        text: row.text.replace('the founder\'s AI assistant', `${twinName}, the founder's AI assistant`)
      }));
    }
    const first = (cand.person.name || 'them').split(' ')[0];
    const org = cand.person.organization || 'their team';
    return [
      { type: 'disclose', typeLabel: 'Intro', from: 'your_twin', text: `Hi, I'm ${twinName}, the founder's AI assistant checking ${first}'s upcoming availability — no pricing or terms.`, citation: '' },
      { type: 'ask', typeLabel: 'Timing', from: 'your_twin', text: `Does ${first} have 15 minutes this month to trade notes on our 40-company real billing audit?`, citation: '' },
      { type: 'answer', typeLabel: 'Reply', from: 'their_twin', text: `I'm ${first}'s assistant at ${org}. Happy to look at concrete data — much prefers 1 page of real numbers over a pitch deck.`, citation: '' },
      { type: 'judge', typeLabel: 'Good fit', from: 'their_twin', text: 'Good match for a 15-minute peer chat. Track record checked (0 defaults) — leaving next steps to the two principals.', citation: '' },
      { type: 'handoff', typeLabel: 'Your turn', from: 'relay', text: 'Timing & fit confirmed (no terms discussed). Ready for you to write the first email.', citation: '' }
    ];
  }

  /* ============================================================================
   * Plain-English Mapping for Dynamic Engine Outputs (engines stay 100% intact)
   * ============================================================================ */
  function localizeEmailBundle(item, eaBundle, variantIdx, bestPath, passport) {
    const p = item?.person || {};
    const first = (p.name || 'there').split(' ')[0];
    const org = p.organization || 'your team';
    const gen = eaBundle?.generation || 1;
    const introShort = bestPath?.introducerName ? bestPath.introducerName.split(' (')[0] : '';
    const hasWarm = Boolean(introShort);
    const warmText = hasWarm ? `via ${introShort}` : org;
    const vCount = passport?.verifiedCount ?? passport?.totalCount ?? 2;
    const dCount = passport?.defaultCount ?? 0;
    const genome = window.TwinReplyOptimizer?.getGenome?.();
    const avoidCount = genome?.learnedAvoidPhrases?.length || 0;

    if (gen <= 1) {
      return {
        subject: `Quick question on 40-company billing data`,
        body: variantIdx === 1
          ? `Hi ${first}, hope your week is going well. I've followed what you built at ${org}. We just audited raw billing across 40 subscription companies. ${hasWarm ? `${introShort} is reviewing the sheet and suggested I ask for your take.` : `Given your hands-on experience at ${org}, your take would be super valuable.`} (Track record: ${vCount} on-time deliveries, ${dCount} defaults.) If you have a moment soon, I'd love to hear how you spot fragile accounts.`
          : `Hi ${first}, hope you're having a good week. Big fan of your work at ${org} — we just finished auditing real billing records across 40 SaaS companies. ${hasWarm ? `${introShort} mentioned you have the sharpest eye for this data.` : `Thought this dataset would be right up your alley given ${org}.`} (Track record: ${vCount} on-time deliveries, ${dCount} defaults.) Would you be open to 15 minutes to share quick feedback?`,
        summary: 'Version 1 baseline: includes warm context and track record, though the opener is still a bit wordy.'
      };
    }

    if (gen === 2) {
      return {
        subject: `3 churn traps from 40 real billing audits (${warmText})`,
        body: variantIdx === 1
          ? `Hi ${first} — we just audited raw billing across 40 companies and caught 62% of accounts that looked healthy on paper before they churned. ${hasWarm ? `${introShort} said you spot these faster than anyone.` : `Since you see live revenue at ${org}, thought you'd find this sharp.`} (${vCount} on-time deliveries, ${dCount} disputes.) Open to 15 minutes to tear apart a 1-page summary?`
          : `Hi ${first} — finished auditing raw payments across 40 SaaS companies and isolated 3 early churn signals that never show up in standard reports. ${hasWarm ? `${introShort} is reviewing the sheet and suggested getting your eyes on it.` : `Directly tied to what you see at ${org}.`} (${vCount} on-time deliveries, ${dCount} disputes.) Up for 15 minutes to trade 1 page of notes?`,
        summary: 'Cut all small talk, led with real numbers in sentence one, and trimmed length by 25%.'
      };
    }

    if (gen === 3) {
      return {
        subject: `15 min in mid-Jan? 1-page billing audit (${warmText})`,
        body: variantIdx === 1
          ? `Hi ${first} — we audited raw bank and payment feeds across 40 companies (zero self-reported numbers). Heard you have fresh slots in mid-January (${hasWarm ? `via ${introShort}` : 'direct peer note'} · ${vCount} verified deliveries, ${dCount} defaults). No pitch, no terms: happy to send the 1-page anomaly sheet first — open to 15 minutes in mid-Jan?`
          : `Hi ${first} — just reconciled raw payment rails across 40 SaaS companies (direct feeds, zero self-reported numbers). Heard mid-January opens up for you (${hasWarm ? `via ${introShort}` : 'direct peer note'} · ${vCount} verified deliveries, ${dCount} defaults). No terms: can I send 1 page for a quick critique and grab 15 minutes in mid-Jan?`,
        summary: 'Added your confirmed mid-January window, highlighted raw data over self-reported slides, and kept it zero-pressure.'
      };
    }

    const body4 = `Hi ${first} — finished auditing raw payment feeds across 40 companies; it cut bad-account picks by 62%. Heard mid-Jan opens up — no pitch, happy to send the 1-page sheet first. Worth 15 minutes to poke holes in it? A simple yes or pass works.`;
    const avoidNote = avoidCount > 0 ? `dropped ${avoidCount} phrasing patterns you disliked, ` : '';
    return {
      subject: `Mid-Jan 15 min: 40-company billing sheet (${warmText})`,
      body: body4,
      summary: `Tightened to 3 founder-voice sentences, ${avoidNote}and ended with a 2-second "yes or pass" ask.`
    };
  }

  function localizeReceptionText(rawText, twinName) {
    const s = String(rawText || '');
    if (/Switched to direct founder contact/i.test(s)) {
      return 'Switched directly to the founder — the AI assistant has stepped out.';
    }
    if (/Hi — I[’']m an AI Twin representing the founder/i.test(s)) {
      return `Hi — I'm ${twinName}, the founder's AI assistant (not the founder). I answer baseline questions strictly from approved materials, never discuss pricing or terms, and forward anything sensitive directly to the founder.`;
    }
    if (/forwarded|escalat|cannot discuss|valuation|IRR|other investors|not covered in my approved/i.test(s)) {
      return 'The founder set a strict boundary: I cannot discuss valuation, return guarantees, or other investors. I forwarded your question verbatim to the founder in "Before you meet" below so they can reply directly.';
    }
    if (/40-company|40 recurring-revenue|billing|cohort|adverse selection|payment/i.test(s)) {
      return 'From the approved audit: we reviewed 18 months of raw billing across 40 recurring-revenue companies and found early churn concentrated in small accounts. Filtering by live payment behavior cut bad picks by 62%. Happy to share the anonymized 1-page sheet.';
    }
    return s;
  }

  function localizePassportEntry(e) {
    let title = String(e?.title || '');
    let sig = String(e?.signature || '');
    if (/SaaS Cohort Underwriting Benchmark/i.test(title)) title = '40-company billing audit delivery';
    else if (/Billing Telemetry Verification Pilot/i.test(title)) title = 'Live billing check pilot';
    else if (/Fulfilled promised delivery/i.test(title)) title = 'Delivered promised billing sheet on time';
    else if (/Executed high-leverage move/i.test(title)) title = 'Completed warm prep step';
    sig = sig
      .replace(/Counterparty\s*\(([^)]+)\)/gi, 'Partner ($1)')
      .replace(/Verifier\s*\(([^)]+)\)/gi, 'Independent check ($1)')
      .replace(/Graph Ledger/gi, 'Track record');
    return { title, signature: sig };
  }

  function localizePreMeetingAgenda(brief) {
    const first = (brief.targetName || 'they').split(' ')[0];
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2, onTimeRatePct: 100 };
    return [
      brief.clearedCount > 0
        ? `Skip the basics: ${first} already cleared ${brief.clearedCount} baseline question${brief.clearedCount > 1 ? 's' : ''} with your assistant, saving ~25 minutes.`
        : 'Open straight on the 1-page 40-company billing sheet — no long intro deck.',
      brief.pendingEscalations.length > 0
        ? `Answer ${brief.pendingEscalations.length} sensitive question${brief.pendingEscalations.length > 1 ? 's' : ''} personally: "${brief.pendingEscalations[0].question}"`
        : 'Ask directly: if we ran a 21-day small pilot, what is the one risk you would test first?',
      `Close with one small next step (backed by your ${passport.verifiedCount} verified deliveries at ${passport.onTimeRatePct}% on-time).`
    ];
  }

  const COVENANT_EN = {
    cov_pilot_21d: {
      title: '21-day small pilot',
      predicates: [
        { label: 'What counts as done', condition: 'Deliver read-only billing feed + 40-company churn breakdown (timestamped)' },
        { label: 'Deadline', condition: 'Delivered within 21 days of kickoff' },
        { label: 'Who signs off', condition: 'Both the partner (Pipe Risk) and independent reviewer (RevRisk Labs) mark accepted' },
        { label: 'Review window', condition: 'Auto-completes if no issue is flagged within 72 hours of delivery' }
      ]
    },
    cov_anomaly_memo: {
      title: '40-company anomaly sheet',
      predicates: [
        { label: 'What counts as done', condition: 'Deliver 1-page breakdown of the 3 top churn patterns' },
        { label: 'Deadline', condition: 'Sent within 3 days of promise' },
        { label: 'Who signs off', condition: 'Will Davis confirms receipt and logs 1 verified delivery' },
        { label: 'Review window', condition: 'Finalizes if no data error is raised within 48 hours' }
      ]
    },
    cov_anchor_tranche: {
      title: 'First anchor commitment',
      predicates: [
        { label: 'What counts as done', condition: 'Deliver signed audit pack + live billing dashboard access' },
        { label: 'Deadline', condition: 'Settled within 45 days' },
        { label: 'Who signs off', condition: 'Signed off by both the partner and independent verifier' },
        { label: 'Review window', condition: 'Finalizes after 5 business days with no discrepancy' }
      ]
    }
  };

  function localizeGateReason(reason) {
    const r = String(reason || '').replace(/^Gate \d \([^)]+\):\s*/, '');
    if (/Matched avoid terms/i.test(r)) return `Matches your skip list (${r.replace(/.*\[([^\]]+)\].*/, '$1')})`;
    if (/Independent operating sources|sources/i.test(r)) return 'Fewer than 2 public operating records';
    if (/Do not contact/i.test(r)) return 'Marked do not contact';
    return r;
  }

  /* ============================================================================
   * Unified Hover-Tooltip Thumbs Up / Down Feedback Pair
   * ============================================================================ */
  function renderFeedbackPair(targetType, targetId, opts = {}) {
    const key = `${targetType}:${targetId}`;
    const vote = STATE.feedbackVotes[key] || '';
    const tipCls = opts.tipBottom ? 'tip-bottom' : '';
    const labelAttr = opts.label ? ` data-fb-label="${esc(opts.label)}"` : '';
    return `
      <div class="fb-pair" role="group" aria-label="Rate this">
        <button type="button"
                class="fb-btn ${tipCls} ${vote === 'up' ? 'is-up' : ''}"
                data-fb="up"
                data-fb-type="${esc(targetType)}"
                data-fb-id="${esc(targetId)}"${labelAttr}
                data-tip="Good response"
                aria-label="Good response"
                aria-pressed="${vote === 'up'}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 10v12"/>
            <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>
          </svg>
        </button>
        <button type="button"
                class="fb-btn ${tipCls} ${vote === 'down' ? 'is-down' : ''}"
                data-fb="down"
                data-fb-type="${esc(targetType)}"
                data-fb-id="${esc(targetId)}"${labelAttr}
                data-tip="Bad response"
                aria-label="Bad response"
                aria-pressed="${vote === 'down'}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M17 14V2"/>
            <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>
          </svg>
        </button>
      </div>
    `;
  }

  const STATE = {
    // Muse-grade full-screen 3-step onboarding -> 2-column Workspace (Name -> Google -> Choice -> Chat)
    phase: 'name_twin',            // 'name_twin' | 'google_auth' | 'choice_input' | 'chat'
    googleEmail: 'founder@company.com',
    authorizedScopes: new Set(['docs', 'calendar', 'chats', 'email', 'contacts']),
    twinNameInput: '',
    honestyMode: 'gentle',         // 'gentle' | 'direct' | 'paused'
    selectedChoiceRecord: null,
    customChoiceText: '',
    customCostText: '',
    editInputsOpen: false,
    cardDrawerOpen: false,
    passportTestOpen: false,
    completedCardActions: new Set(),
    evolvedDraftKeys: new Set(),
    // Progressive chat turns
    maxStepUnlocked: 1,
    collapsedSteps: new Set(),
    passportExpandedInChat: false,
    guessIdx: 0,
    ivCursor: 0,
    dismissedIvIds: new Set(),
    // Unified feedback votes & quiet optional bottom-input context
    feedbackVotes: {},            // { "type:id": 'up' | 'down' }
    pendingFeedbackTarget: null,  // { type, id, label } after clicking 👎
    // Scouting & Top 3
    scoutPhase: 'standby',        // 'standby' | 'scouting' | 'ready'
    scoutStep: 0,
    scoutTimers: [],
    thinkingOpen: false,
    expandedPersonKey: '',
    draftByKey: {},
    emailDraftBundleByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    justCopiedKey: '',
    receptionOpenKey: '',
    receiveInput: '',
    // Right Card 1: Twin <-> Twin Live Broadcast
    a2aFilter: 'all',
    a2aStreamState: 'standby',    // 'standby' | 'streaming' | 'paused' | 'complete' | 'stopped'
    a2aFeed: [],
    a2aEmittedByKey: {},
    a2aCursor: 0,
    a2aActivePeerKey: '',
    a2aTimerId: 0,
    a2aFastClockCount: 0,
    // Bottom composer & custom turns
    dialogueInput: '',
    hintsOpen: false,
    dialogueMessages: [],
    // Shell & System Audit Modal
    spaceOpen: true,
    mobileSpaceOpen: false,
    shortlist: null,
    modal: '',                    // '' | 'audit'
    auditTab: 'pillars',          // 'pillars' | 'eval'
    lastAblation: null,
    mounted: false
  };

  function getRoot() {
    let el = document.getElementById('day1TwinApp');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'day1TwinApp';
    el.className = 'ai-shell';
    document.body.prepend(el);
    return el;
  }

  function clearScoutTimers() {
    for (const id of STATE.scoutTimers) clearTimeout(id);
    STATE.scoutTimers = [];
  }

  function stopA2ATimer() {
    if (STATE.a2aTimerId) {
      clearInterval(STATE.a2aTimerId);
      STATE.a2aTimerId = 0;
    }
  }

  function renderSignalBars(score, max = 3) {
    const n = Math.max(0, Math.min(max, Number(score) || 0));
    let out = '';
    for (let i = 1; i <= max; i++) out += `<span class="seg-bar ${i <= n ? 'is-on' : ''}"></span>`;
    return out;
  }

  function triggerWalletPulse() {
    requestAnimationFrame(() => {
      const el = document.querySelector('[data-wallet-card]');
      if (!el) return;
      el.classList.remove('is-pulsing');
      void el.offsetWidth;
      el.classList.add('is-pulsing');
      setTimeout(() => el.classList.remove('is-pulsing'), 720);
    });
  }

  function computeShortlist() {
    const corpus = window.TwinPeopleCorpus;
    const scoring = window.TwinScoringEngine;
    const pb = window.TwinPlaybookEngine;
    const ie = window.TwinIntentEngine;
    if (!corpus || !scoring || !pb || !ie) return null;

    const query = ie.buildSearchQueryFromIntent();
    const res = corpus.search(query, { limit: 12, excludeKeys: [] });
    const scored = scoring.scoreCandidates(res, {
      weights: window.TwinMindEngine?.getScoringDirectives?.()?.weights,
      iterationRound: 2
    });
    STATE.shortlist = pb.evaluateWeeklyShortlist(scored.candidates);
    const top3 = STATE.shortlist?.weeklyTop3 || [];
    if (top3.length && STATE.expandedPersonKey && !top3.some(c => c.key === STATE.expandedPersonKey)) {
      STATE.expandedPersonKey = '';
    }
    return STATE.shortlist;
  }

  function getSortedPlays(item, sortMode) {
    const plays = [...(item?.playbookBundle?.plays || [])];
    if (sortMode === 'prob') plays.sort((a, b) => (b.probPct - a.probPct) || (b.expectedNum - a.expectedNum));
    else plays.sort((a, b) => (b.expectedNum - a.expectedNum) || (b.probPct - a.probPct));
    return plays;
  }

  function getSelectedPlay(item, p1) {
    const plays = getSortedPlays(item, p1?.playSortMode || 'ev');
    if (!plays.length) return null;
    const savedId = p1?.selectedPlayByKey?.[item.key];
    return plays.find(pl => pl.id === savedId) || plays[0];
  }

  function getSelectedVariant(item, play, p1) {
    const variants = play?.variants || [];
    if (!variants.length) return null;
    const savedId = p1?.selectedVariantByKey?.[item.key];
    return variants.find(v => v.id === savedId) || variants[0];
  }

  function trustLevelEn(level) {
    if (level === 'give') return 'Ready to collaborate';
    if (level === 'lend') return 'Warm intro available';
    return 'Start with a peer question';
  }

  function renderPathChain(item) {
    const p = item.person;
    const bestPath = item?.fpt?.exchange?.bestPath;
    if (bestPath?.introducerName) {
      const introShort = bestPath.introducerName.split(' (')[0];
      const hasOverdue = Boolean(bestPath.overduePromise);
      return `
        <div class="path-chain" aria-label="Intro path">
          <span class="path-node is-me">You</span>
          <span class="path-hop">→</span>
          <span class="path-node ${hasOverdue ? 'is-warn' : 'is-ok'}">
            ${hasOverdue ? `<i class="dot-warn" aria-hidden="true"></i>` : `<i class="dot-live" aria-hidden="true"></i>`}
            <span>${esc(introShort)} · ${hasOverdue ? '1 promised item due' : 'Warm intro ready'}</span>
          </span>
          <span class="path-hop">→</span>
          <span class="path-node is-target">${esc(p.name)} · ${esc(p.organization || '')}</span>
        </div>
      `;
    }
    return `
      <div class="path-chain" aria-label="Intro path">
        <span class="path-node is-me">You</span>
        <span class="path-hop">→</span>
        <span class="path-node">Verified direct contact</span>
        <span class="path-hop">→</span>
        <span class="path-node is-target">${esc(p.name)} · ${esc(p.organization || '')}</span>
      </div>
    `;
  }

  function silentlyLockBet(item, play) {
    if (!item || !play) return;
    try {
      const exists = (window.TwinLedgerHarness?.getState?.()?.bets || []).some(
        b => b.targetKey === item.key && b.playbookId === play.id
      );
      if (!exists) {
        window.TwinLedgerHarness?.lockBet?.({
          targetKey: item.key,
          targetName: item.person.name,
          organization: item.person.organization,
          playbookId: play.id,
          playbookTitle: play.title,
          probPct: play.probPct,
          probRange: play.probRange,
          fpt: item.fpt,
          steps: play.steps,
          reason: play.liftLever,
          sources: item.person.sources || []
        });
      }
    } catch {}
  }

  function pushDialogue(sender, text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const last = STATE.dialogueMessages[STATE.dialogueMessages.length - 1];
    if (last && last.sender === sender && last.text === clean) return;
    STATE.dialogueMessages.push({
      id: 'dlg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      sender,
      text: clean
    });
    if (STATE.dialogueMessages.length > 20) STATE.dialogueMessages = STATE.dialogueMessages.slice(-20);
  }

  function syncOrbMode() {
    const orb = window.TwinParticleOrb;
    if (!orb) return;
    if (STATE.scoutPhase === 'scouting') orb.setState('thinking');
    else if (STATE.a2aStreamState === 'streaming' || STATE.receptionOpenKey) orb.setState('receiving');
    else orb.setState('idle');
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(78, Math.min(180, el.scrollHeight)) + 'px';
  }

  /* ============================================================================
   * MUSE-GRADE 3-STEP ONBOARDING HELPERS (Name Twin -> Google -> Choice & Cost)
   * ============================================================================ */
  function completeNameTwinStep() {
    const cleanName = (STATE.twinNameInput || '').trim().slice(0, 20) || 'Nora';
    STATE.twinNameInput = cleanName;
    window.TwinMindEngine?.setTwinName?.(cleanName);
    window.TwinMindEngine?.completeOnboarding?.({ twinName: cleanName });
    window.TwinReceptionPassport?.setTwinHonestySettings?.({
      name: cleanName,
      intensity: STATE.honestyMode === 'direct' ? 'direct' : 'gentle',
      sensitiveTopics: { health: false, family: false, personalFinance: false }
    });
    window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
    STATE.phase = 'google_auth';
    render({ preserveScroll: false });
  }

  function completeGoogleAuthStep() {
    const scopes = Array.from(STATE.authorizedScopes);
    window.TwinReceptionPassport?.saveGoogleAuth?.({ email: STATE.googleEmail, scopes, connected: true });
    window.TwinParticleOrb?.pulse?.();
    STATE.phase = 'choice_input';
    render({ preserveScroll: false });
  }

  function completeChoiceInputStep(presetOrCustom = null) {
    if (presetOrCustom && (presetOrCustom.choice || presetOrCustom.costPaid)) {
      STATE.selectedChoiceRecord = presetOrCustom;
      window.TwinReceptionPassport?.recordChoiceWithCost?.({
        choice: presetOrCustom.choice || '',
        costPaid: presetOrCustom.costPaid || ''
      });
    } else {
      STATE.selectedChoiceRecord = null;
    }
    try { sessionStorage.setItem('loka_muse_entry_done', '1'); } catch {}
    window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
    STATE.phase = 'chat';
    const cards = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
    const deepUpIdx = cards.findIndex(c => c.layer === 'deep_upward');
    STATE.guessIdx = deepUpIdx >= 0 ? deepUpIdx : 0;
    STATE.shortlist = null;
    computeShortlist();
    render({ preserveScroll: false });
  }

  function startFromEntry() {
    completeNameTwinStep();
    completeGoogleAuthStep();
    completeChoiceInputStep(CHOICE_COST_PRESETS[0]);
  }

  /* ============================================================================
   * UNIFIED 👍 / 👎 HANDLER (Drives All 4 Real Non-LLM Structural Pillars!)
   * ============================================================================ */
  function handleMicroFeedback(vote, targetType, targetId, label) {
    const sentiment = vote === 'up' ? 'good' : 'bad';
    const key = `${targetType}:${targetId}`;
    STATE.feedbackVotes[key] = vote;
    window.TwinParticleOrb?.pulse?.();

    // Feed ALL 4 Real Non-LLM Structural Pillars under the hood:
    // 1) Structured Correction (on 'bad')
    // 2) Confidence Calibration + Brier / Bias Shrinkage
    // 3) Active Falsifier Auto-Check
    // 4) Persistent Cross-Session Intent Graph node update
    try {
      window.TwinIntentEngine?.recordMicroFeedback?.({
        targetType,
        targetId,
        sentiment,
        context: { label: label || targetId }
      });
    } catch {}

    if (sentiment === 'bad') {
      STATE.pendingFeedbackTarget = { type: targetType, id: targetId, label: label || targetType };
    } else if (STATE.pendingFeedbackTarget?.id === targetId) {
      STATE.pendingFeedbackTarget = null;
    }

    if (targetType === 'draft') {
      const [itemKey, draftKey] = String(targetId || '').split('||');
      const p1 = STATE.shortlist || computeShortlist();
      const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === itemKey);
      const ro = window.TwinReplyOptimizer;
      if (item && ro?.evolveFromFeedback) {
        const curBody = STATE.draftByKey[draftKey] || STATE.emailDraftBundleByKey[draftKey]?.body || '';
        const baseBody = STATE.skeletonOriginByKey[draftKey] || curBody;
        const ev = ro.evolveFromFeedback({
          candidateKey: item.key,
          candidateName: item.person?.name || '',
          sentiment: sentiment === 'good' ? 'good' : 'bad',
          note: sentiment === 'bad' ? 'tighten opening and remove generic fluff' : 'keep sharp concrete style',
          currentBody: curBody,
          baseBody,
          candidate: item,
          person: item.person,
          route: item.fpt?.exchange?.bestPath || null,
          intent: window.TwinIntentEngine?.getState?.()?.intent || null,
          passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
          twinSignal: getTwinSignalForTarget(item.key)
        });
        if (ev?.nextDraft) {
          STATE.emailDraftBundleByKey[draftKey] = ev.nextDraft;
          STATE.evolvedDraftKeys.add(draftKey);
          if (sentiment === 'bad') {
            const loc = localizeEmailBundle(item, ev.nextDraft, 0, item.fpt?.exchange?.bestPath || null, window.TwinReceptionPassport?.getTrackRecordPassport?.() || null);
            STATE.draftByKey[draftKey] = loc.body;
            STATE.skeletonOriginByKey[draftKey] = loc.body;
          }
        }
      }
      render({ preserveScroll: true });
      return;
    }

    // Natural UX progression per surface (ZERO modal popups, ZERO messy inline forms!)
    if (targetType === 'guess') {
      // Agent 4 Fix #2: Wire real reactToGuessCard so 2x 👎 triggers auto-stepdown & tracks 5 official metrics!
      try {
        window.TwinReceptionPassport?.reactToGuessCard?.(targetId, sentiment === 'good' ? 'yes' : 'no', '');
      } catch {}
      if (sentiment === 'good') {
        STATE.collapsedSteps.add(1);
        unlockAndFocusStep(2, { keepStep2Open: true });
        return;
      } else {
        const persp = window.TwinReceptionPassport?.getState?.()?.perspective;
        if (persp?.resistanceSteppedDown) {
          STATE.honestyMode = 'gentle';
          const vis = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
          const upIdx = vis.findIndex(c => c.layer === 'deep_upward');
          if (upIdx >= 0) STATE.guessIdx = upIdx;
        } else if (persp?.activeCardId && persp.cards) {
          const nextIdx = persp.cards.findIndex(c => c.id === persp.activeCardId);
          if (nextIdx >= 0) STATE.guessIdx = nextIdx;
        }
      }
    } else if (targetType === 'move') {
      // Agent 4 Fix #1: Wire real respondIntervention (was calling non-existent acceptIntervention/dismissIntervention!)
      if (sentiment === 'good') {
        window.TwinIntentEngine?.respondIntervention?.(targetId, 'want');
        STATE.ivCursor += 1;
      } else {
        STATE.dismissedIvIds.add(targetId);
        window.TwinIntentEngine?.respondIntervention?.(targetId, 'reject');
      }
      STATE.shortlist = null;
      computeShortlist();
    } else if (targetType === 'trypick') {
      window.TwinIntentEngine?.rateTryPick?.(targetId, sentiment === 'good' ? 'yes' : 'no', sentiment === 'bad' ? 'Downvoted via micro-feedback' : '');
      STATE.shortlist = null;
      computeShortlist();
    } else if (targetType === 'top3') {
      const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === targetId);
      if (bet && STATE.sentKeys.has(targetId)) {
        const already = (window.TwinLedgerHarness?.getState?.()?.outcomes || []).some(o => o.betId === bet.id);
        if (!already) {
          window.TwinLedgerHarness?.settleOutcome?.({
            betId: bet.id,
            stageReached: sentiment === 'good' ? 'second_meet' : 'declined',
            actorType: 'human',
            reasonCategory: sentiment === 'good' ? 'other' : 'timing',
            note: sentiment === 'good' ? 'Positive micro-feedback' : 'Negative micro-feedback'
          });
          triggerWalletPulse();
        }
      }
    }

    render({ preserveScroll: true });
  }

  /* ============================================================================
   * SCOUTING & RIGHT-PANEL TWIN ⇄ TWIN LIVE BROADCAST
   * ============================================================================ */
  function unlockAndFocusStep(stepNum, opts = {}) {
    const target = Math.max(1, Math.min(3, Number(stepNum) || 1));
    STATE.maxStepUnlocked = Math.max(STATE.maxStepUnlocked, target);
    STATE.collapsedSteps.delete(target);
    if (target >= 3 && !opts.keepStep2Open) STATE.collapsedSteps.add(2);

    if (target >= 3 && STATE.scoutPhase === 'standby') {
      startScoutSequence();
      return;
    }
    render({ scrollToStep: target, scrollToSelector: opts.scrollToSelector || '' });
  }

  function startScoutSequence() {
    clearScoutTimers();
    STATE.maxStepUnlocked = Math.max(STATE.maxStepUnlocked, 3);
    STATE.collapsedSteps.add(2);
    STATE.collapsedSteps.delete(3);
    STATE.scoutPhase = 'scouting';
    STATE.scoutStep = 1;
    syncOrbMode();
    window.TwinParticleOrb?.pulse?.();
    render({ scrollToStep: 3 });

    const t1 = setTimeout(() => { STATE.scoutStep = 2; render({ preserveScroll: true }); }, 340);
    const t2 = setTimeout(() => { STATE.scoutStep = 3; render({ preserveScroll: true }); }, 680);
    const t3 = setTimeout(() => {
      STATE.shortlist = null;
      const p1 = computeShortlist();
      STATE.scoutPhase = 'ready';
      const top3 = p1?.weeklyTop3 || [];
      if (top3.length && !STATE.expandedPersonKey) STATE.expandedPersonKey = top3[0].key;
      initMultiTwinStream(top3);
      STATE.a2aStreamState = 'streaming';
      syncOrbMode();
      window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
      render({ scrollToStep: 3 });
      ensureMultiTwinStreaming();
    }, 1020);

    STATE.scoutTimers = [t1, t2, t3];
  }

  function makeStreamEvent(cand, turnObj, turnNum, maxTurns) {
    const p = cand.person;
    return {
      id: `${cand.key}::t${turnNum}::${Date.now()}`,
      targetKey: cand.key,
      targetFirst: (p.name || 'Target').split(' ')[0],
      targetName: p.name,
      targetOrg: p.organization || 'Partner',
      from: turnObj.from,
      type: turnObj.type,
      typeLabel: turnObj.typeLabel,
      text: turnObj.text,
      citation: turnObj.citation || p.organization || '',
      turnNum,
      maxTurns
    };
  }

  function initMultiTwinStream(top3) {
    stopA2ATimer();
    STATE.a2aFeed = [];
    STATE.a2aEmittedByKey = {};
    STATE.a2aCursor = 0;
    STATE.a2aFastClockCount = 0;
    if (!top3.length) { STATE.a2aStreamState = 'standby'; return; }
    STATE.a2aActivePeerKey = top3[0].key;

    for (const c of top3) {
      const script = buildScriptForCandidate(c);
      if (script[0]) {
        STATE.a2aFeed.unshift(makeStreamEvent(c, script[0], 1, script.length));
        STATE.a2aEmittedByKey[c.key] = 1;
        STATE.a2aFastClockCount += 1;
      } else {
        STATE.a2aEmittedByKey[c.key] = 0;
      }
    }
  }

  function renderA2AFeedRow(ev, isFresh = false) {
    const isStopped = ev.typeLabel === 'Stopped';
    const tagCls = isStopped ? 'is-stopped' : `is-${ev.type}`;
    const twinName = getActiveTwinName();
    const whoText = ev.from === 'your_twin'
      ? `${twinName} → ${ev.targetFirst}'s assistant`
      : ev.from === 'their_twin'
        ? `${ev.targetFirst}'s assistant → ${twinName}`
        : `Check complete · ${ev.targetFirst}`;
    return `
      <article class="stream-row is-${esc(ev.from)} is-type-${esc(ev.type)} ${isStopped ? 'is-stopped' : ''} ${isFresh ? 'is-new' : ''}">
        <span class="stream-dot" aria-hidden="true"></span>
        <div class="stream-main">
          <div class="stream-head">
            <div class="stream-who">
              <strong>${esc(whoText)}</strong>
              <span class="proto-tag ${tagCls}">${esc(ev.typeLabel)}</span>
            </div>
          </div>
          <p class="stream-text">${esc(ev.text)}</p>
          ${ev.type === 'handoff' && !isStopped ? `
            <div class="stream-foot">
              <span></span>
              <button type="button" class="stream-cta" data-jump-focus="${esc(ev.targetKey)}">Write first email →</button>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  function syncBridgeLiveDom(ev, top3) {
    const peerNameEl = document.querySelector('[data-bridge-peer-name]');
    const peerOrgEl = document.querySelector('[data-bridge-peer-org]');
    const glyphEl = document.querySelector('[data-bridge-glyph]');
    const statusEl = document.querySelector('[data-a2a-status-label]');
    const bridgeEl = document.querySelector('.a2a-orb-bridge');

    if (ev && peerNameEl) peerNameEl.textContent = `${ev.targetFirst}'s assistant`;
    if (ev && peerOrgEl) peerOrgEl.textContent = ev.targetOrg;
    if (ev && glyphEl) {
      glyphEl.textContent = ev.type === 'handoff' ? '✓'
        : ev.from === 'your_twin' ? '→'
          : ev.from === 'their_twin' ? '←' : '⇄';
    }
    if (statusEl) {
      statusEl.textContent = STATE.a2aStreamState === 'streaming' ? 'Checking now'
        : STATE.a2aStreamState === 'complete' ? `All ${top3.length} checked`
          : STATE.a2aStreamState === 'paused' ? 'Paused'
            : STATE.a2aStreamState === 'stopped' ? 'Stopped'
              : 'Ready';
    }
    if (bridgeEl) bridgeEl.classList.toggle('is-live', STATE.a2aStreamState === 'streaming');
  }

  function tickMultiTwinStream() {
    if (STATE.a2aStreamState !== 'streaming') { stopA2ATimer(); return; }
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) { stopA2ATimer(); return; }

    let emittedEvent = null;
    for (let tries = 0; tries < top3.length; tries++) {
      const idx = (STATE.a2aCursor + tries) % top3.length;
      const cand = top3[idx];
      const script = buildScriptForCandidate(cand);
      const emittedCount = STATE.a2aEmittedByKey[cand.key] || 0;
      if (emittedCount < script.length) {
        const turnObj = script[emittedCount];
        STATE.a2aEmittedByKey[cand.key] = emittedCount + 1;
        emittedEvent = makeStreamEvent(cand, turnObj, emittedCount + 1, script.length);
        STATE.a2aCursor = (idx + 1) % top3.length;
        break;
      }
    }

    if (!emittedEvent) {
      STATE.a2aStreamState = 'complete';
      stopA2ATimer();
      render({ preserveScroll: true });
      return;
    }

    STATE.a2aFeed.unshift(emittedEvent);
    STATE.a2aActivePeerKey = emittedEvent.targetKey;
    STATE.a2aFastClockCount += 1;
    // Agent 4 Fix #3: Mirror fast-clock A2A tick into TwinReceptionPassport ledger
    try {
      const targetCand = top3.find(c => c.key === emittedEvent.targetKey);
      if (targetCand) {
        window.TwinReceptionPassport?.startOrGetA2A?.(targetCand.person);
        window.TwinReceptionPassport?.stepA2A?.(targetCand.key);
      }
    } catch {}

    const feedEl = document.querySelector('[data-a2a-feed-list]');
    if (feedEl && (STATE.a2aFilter === 'all' || STATE.a2aFilter === emittedEvent.targetKey)) {
      feedEl.insertAdjacentHTML('afterbegin', renderA2AFeedRow(emittedEvent, true));
      const newestJump = feedEl.querySelector('.stream-row:first-child [data-jump-focus]');
      if (newestJump) {
        newestJump.addEventListener('click', () => {
          const tk = newestJump.dataset.jumpFocus;
          STATE.mobileSpaceOpen = false;
          STATE.expandedPersonKey = tk;
          STATE.collapsedSteps.delete(3);
          render({ scrollToSelector: `[data-person-card="${CSS.escape(tk)}"]` });
        });
      }
    }
    syncBridgeLiveDom(emittedEvent, top3);
  }

  function ensureMultiTwinStreaming() {
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) return;
    if (!STATE.a2aFeed.length) initMultiTwinStream(top3);
    if (STATE.a2aStreamState === 'paused' || STATE.a2aStreamState === 'stopped' || STATE.a2aStreamState === 'complete') return;
    STATE.a2aStreamState = 'streaming';
    stopA2ATimer();
    syncBridgeLiveDom(STATE.a2aFeed[0] || null, top3);
    STATE.a2aTimerId = window.setInterval(tickMultiTwinStream, 760);
  }

  function stopAllA2AStreams() {
    stopA2ATimer();
    STATE.a2aStreamState = 'stopped';
    try {
      const top3 = STATE.shortlist?.weeklyTop3 || [];
      for (const c of top3) window.TwinReceptionPassport?.stopA2A?.(c.key);
    } catch {}
    STATE.a2aFeed.unshift({
      id: 'stop_all_' + Date.now(),
      targetKey: 'all',
      targetFirst: 'All assistants',
      targetName: 'All assistants',
      targetOrg: 'Stopped by you',
      from: 'relay',
      type: 'handoff',
      typeLabel: 'Stopped',
      text: 'Stopped all assistant checks right away. No further messages will be sent.',
      citation: '',
      turnNum: 0,
      maxTurns: 5
    });
    render({ preserveScroll: true });
  }

  /* ============================================================================
   * Bottom Dialogue Composer (Natural-Language Commands & Structured Corrections)
   * ============================================================================ */
  function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    if (STATE.phase !== 'chat') {
      STATE.dialogueInput = '';
      completeChoiceInputStep({ id: 'custom', isCustom: true, choice: text, costPaid: 'Added in chat' });
      return;
    }

    pushDialogue('user', text);
    STATE.dialogueInput = '';
    STATE.hintsOpen = false;
    window.TwinParticleOrb?.pulse?.();

    const low = text.toLowerCase();
    const ie = window.TwinIntentEngine;
    const pb = window.TwinPlaybookEngine;

    // Auto-pause direct nudges on burnout / overwhelmed / crisis signals (EN + ZH unicode escapes)
    if (/\u5d29\u6e83|\u6491\u4e0d\u4f4f|\u4e0d\u60f3\u5e72\u4e86|\u592a\u7126\u8651|\u7edd\u671b|\u5f88\u4f4e\u843d|\u5931\u7720\u96be\u53d7|\u538b\u529b\u7206\u8868|burnout|overwhelmed|can't handle|exhausted|stressed out/.test(low)) {
      STATE.honestyMode = 'paused';
      pushDialogue('nora', 'Take a breath — I paused all direct nudges so there is zero pressure. Come back whenever you feel ready, or just let me look up info quietly.');
      render({ preserveScroll: true });
      return;
    }

    // If the user just clicked thumbs-down, route their note to structured correction or email evolution
    if (STATE.pendingFeedbackTarget) {
      const target = STATE.pendingFeedbackTarget;
      STATE.pendingFeedbackTarget = null;
      if (target.type === 'draft') {
        const [itemKey, draftKey] = String(target.id || '').split('||');
        const p1 = STATE.shortlist || computeShortlist();
        const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === itemKey);
        const ro = window.TwinReplyOptimizer;
        if (item && ro?.evolveFromFeedback) {
          const curBody = STATE.draftByKey[draftKey] || STATE.emailDraftBundleByKey[draftKey]?.body || '';
          const ev = ro.evolveFromFeedback({
            candidateKey: item.key,
            candidateName: item.person?.name || '',
            sentiment: 'bad',
            note: text,
            currentBody: curBody,
            baseBody: STATE.skeletonOriginByKey[draftKey] || curBody,
            candidate: item,
            person: item.person,
            route: item.fpt?.exchange?.bestPath || null,
            intent: window.TwinIntentEngine?.getState?.()?.intent || null,
            passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
            twinSignal: getTwinSignalForTarget(item.key)
          });
          if (ev?.nextDraft) {
            STATE.emailDraftBundleByKey[draftKey] = ev.nextDraft;
            STATE.evolvedDraftKeys.add(draftKey);
            const loc = localizeEmailBundle(item, ev.nextDraft, 0, item.fpt?.exchange?.bestPath || null, window.TwinReceptionPassport?.getTrackRecordPassport?.() || null);
            STATE.draftByKey[draftKey] = loc.body;
            STATE.skeletonOriginByKey[draftKey] = loc.body;
            pushDialogue('nora', `Updated to Version ${ev.generation || ev.nextDraft.generation} based on your note: ${loc.summary}`);
          } else {
            pushDialogue('nora', 'Got it — I saved your style preference for future drafts.');
          }
          render({ preserveScroll: true });
          return;
        }
      }
      const corr = window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: target.id,
        rawText: text,
        sourceContext: target.type
      });
      const axisLabel = corr?.axis === 'timing' ? 'timing' : corr?.axis === 'size' ? 'deal size' : 'who to target';
      pushDialogue('nora', `Got it — adjusted "${axisLabel}" and re-picking your Top 3 now.`);
      startScoutSequence();
      return;
    }

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no|\u8df3\u8fc7|\u6392\u9664|\u8fc7\u6ee4|\u4e0d\u8981|\u5254\u9664|\u4e0d\u60f3\u89c1)\s*(.+)$/i);
    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?\u3002\uff01\uff1f]+$/, '');
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_avoid',
        rawText: `skip ${targetTerm}`,
        sourceContext: 'chat'
      });
      pushDialogue('nora', `Done — I'll skip "${targetTerm}" going forward and refresh your Top 3 now.`);
      startScoutSequence();
    } else if (/highest odds|higher odds|prob\b|safest|\u6700\u9ad8\u628a\u63e1|\u6700\u7a33|\u80dc\u7387|\u6700\u5bb9\u6613/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      pushDialogue('nora', 'Sorted by highest odds of landing a real call — refreshing your Top 3.');
      startScoutSequence();
    } else if (/wildcard|outside pick|another move|smart move|gut check|try.?pick|\u901a\u914d|\u8de8\u754c|\u8bd5\u6311|\u9ad8\u6760\u6746|\u6362\u4e00\u6b65|\u6362\u4e2a\u5708\u5b50|\u65b0\u9762\u5b54/.test(low)) {
      pushDialogue('nora', 'Reopened "One smart move" and your 5 quick picks so you can test an outside pick.');
      unlockAndFocusStep(2, { keepStep2Open: true });
    } else if (/track record|passport|limit|rules|folding|deliver|\u62a4\u7167|\u989d\u5ea6|\u89c4\u5219|\u6298\u53e0|\u5c65\u7ea6|\u9760\u8c31\u8bb0\u5f55/.test(low)) {
      STATE.modal = 'passport';
      render({ preserveScroll: true });
    } else {
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_refine',
        rawText: text,
        sourceContext: 'chat'
      });
      pushDialogue('nora', 'Got it — saved your updated preference and refreshing your Top 3 for this week.');
      startScoutSequence();
    }
  }

  function exportSovereignJson() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        product: 'LokaChat AI Twin',
        intentGraph: window.TwinIntentEngine?.getIntentGraph?.() || null,
        perspectiveTelemetry: window.TwinReceptionPassport?.getPerspectiveTelemetry?.() || null,
        ledger: window.TwinLedgerHarness?.getState?.() || null,
        foldingPassport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
        delegationLadder: window.TwinReceptionPassport?.getDelegationLadder?.() || null
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lokachat-twin-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {}
  }

  /* ============================================================================
   * Minimal Topbar (46px · 2-3 quiet borderless controls)
   * ============================================================================ */
  function getTopStatusText() {
    if (STATE.scoutPhase === 'scouting') return 'Picking your top 3 (12 → 3)…';
    if (STATE.a2aStreamState === 'streaming') return 'Assistants checking timing';
    return '';
  }

  function renderTopbar(mind) {
    const name = STATE.twinNameInput || mind.twinName || 'Nora';
    const p = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const showLiveToggle = STATE.maxStepUnlocked >= 3 || STATE.scoutPhase === 'ready' || STATE.scoutPhase === 'scouting';
    const liveStatus = getTopStatusText();
    return `
      <header class="ai-top">
        <div class="ai-top-left">
          <button type="button" class="ai-brand" data-scroll-step="1">
            <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
            <span class="ai-brand-name">${esc(name)}</span>
          </button>
          ${liveStatus ? `
            <span class="top-quiet-status">
              <i class="dot-live" aria-hidden="true"></i>
              <span>${esc(liveStatus)}</span>
            </span>
          ` : ''}
        </div>

        <div class="ai-top-right">
          <button type="button" class="ai-top-passport" data-wallet-card data-open-modal="passport" title="View my track record and trust limit">
            <span>Track record · ${p.verifiedCount} verified</span>
          </button>
          ${showLiveToggle ? `
            <button type="button" class="ai-top-link desktop-only-btn ${STATE.spaceOpen ? 'is-space-on' : ''}" data-toggle-space>
              <span>${STATE.spaceOpen ? 'Live check ▸' : 'Live check ◂'}</span>
            </button>
            <button type="button" class="ai-top-link is-subtle mobile-space-btn" data-toggle-mobile-space>
              <i class="dot-live" aria-hidden="true"></i>
              <span>Live</span>
            </button>
          ` : ''}
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * Full-Screen 3-Step Onboarding (Name -> Google -> Choice & Cost)
   * ============================================================================ */
  function renderOnboardingStage() {
    const stepNum =
      STATE.phase === 'name_twin' ? 1 :
      STATE.phase === 'google_auth' ? 2 : 3;

    const displayName = (STATE.twinNameInput || '').trim() || 'Nora';
    const scopeCount = STATE.authorizedScopes.size;

    const topBar = `
      <header class="ob-top-bar" aria-label="Setup progress">
        <div class="ob-top-left">
          ${stepNum > 1 ? `
            <button type="button" class="ob-back-btn" data-ob-back>
              <span aria-hidden="true">←</span>
              <span>Back</span>
            </button>
          ` : ''}
        </div>
        <div class="ob-dots" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${stepNum}" aria-label="Step ${stepNum} of 3">
          <span class="ob-dot ${stepNum === 1 ? 'is-active' : 'is-done'}"></span>
          <span class="ob-dot ${stepNum === 2 ? 'is-active' : (stepNum > 2 ? 'is-done' : '')}"></span>
          <span class="ob-dot ${stepNum === 3 ? 'is-active' : ''}"></span>
        </div>
        <div></div>
      </header>
    `;

    let bodyHtml = '';

    // Step 1 — Name your AI assistant (single input + Continue)
    if (STATE.phase === 'name_twin') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="1">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="Your AI assistant"></canvas>
          </div>

          <h1 class="ob-title">Name your AI assistant</h1>
          <p class="ob-subtitle">It learns what you really want, scouts the right people, and checks timing first.</p>

          <form class="ob-name-form" data-name-twin-form>
            <div class="ob-name-capsule">
              <input
                type="text"
                class="ob-name-field"
                data-twin-name-inp
                value="${esc(STATE.twinNameInput)}"
                maxlength="20"
                autocomplete="off"
                spellcheck="false"
                placeholder="e.g., Nora, Alex"
                aria-label="Assistant name"
              >
              <button type="submit" class="ob-name-submit">
                <span>Continue</span>
                <span class="ob-arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
      `;
    }
    // Step 2 — Connect Google + 5 read-only sources + sample data option
    else if (STATE.phase === 'google_auth') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="2">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(displayName)}"></canvas>
          </div>

          <h1 class="ob-title">Connect Google so <em>${esc(displayName)}</em> learns from your real work</h1>
          <p class="ob-subtitle">No forms to fill out. What you actually do says more than a bio. Turn off any source below.</p>

          <button type="button" class="ob-google-btn" data-google-connect>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.68-3.76H1.39v3.09A12 12 0 0 0 12 24Z"/>
              <path fill="#FBBC05" d="M5.38 14.33a7.2 7.2 0 0 1 0-4.66V6.58H1.39a12 12 0 0 0 0 10.84l3.99-3.09Z"/>
              <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.58l3.99 3.09A7.16 7.16 0 0 1 12 4.75Z"/>
            </svg>
            <span>Continue with Google</span>
            <span class="ob-arrow" aria-hidden="true">→</span>
          </button>

          <div class="ob-sources-wrap">
            <div class="ob-sources-row" role="group" aria-label="Google read-only sources">
              ${BEHAVIOR_SOURCES.map(src => {
                const isOn = STATE.authorizedScopes.has(src.id);
                return `
                  <button
                    type="button"
                    class="ob-source-pill ${isOn ? 'is-on' : ''}"
                    data-toggle-scope="${src.id}"
                    data-tip="${esc(src.tip)}"
                    aria-pressed="${isOn ? 'true' : 'false'}"
                  >
                    <span class="ob-pill-icon" aria-hidden="true">
                      ${isOn
                        ? '<svg viewBox="0 0 14 14" width="12" height="12" fill="none"><path d="M2.8 7.3 5.6 10l5.6-6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                        : '<svg viewBox="0 0 14 14" width="12" height="12" fill="none"><path d="M7 3.2v7.6M3.2 7h7.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'}
                    </span>
                    <span>${esc(src.label)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${scopeCount < 2 ? `
              <p class="ob-low-conf-note">
                Only ${scopeCount} source${scopeCount === 1 ? '' : 's'} enabled — ${esc(displayName)} will stick strictly to what you allow and show lower confidence honestly.
              </p>
            ` : ''}

            <button type="button" class="ob-sample-link" data-google-connect>Try with real sample data first (no sign-in)</button>
          </div>

          <div class="ob-privacy-footer">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
              <path d="M8 1.75 3 3.9v3.6c0 3.15 2.13 5.9 5 6.75 2.87-.85 5-3.6 5-6.75V3.9L8 1.75Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
            </svg>
            <span>Read-only · Never sends messages · Wipe in 1 click</span>
          </div>
        </div>
      `;
    }
    // Step 3 — One real choice with a cost paid
    else {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="3">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(displayName)}"></canvas>
          </div>

          <h1 class="ob-title">Saying what you want is easy. Pick one choice you actually paid a price for.</h1>

          <div class="ob-choice-list" role="list">
            ${CHOICE_COST_PRESETS.map(pr => `
              <button type="button" class="ob-choice-card" data-pick-choice="${pr.id}">
                <span class="ob-choice-body">
                  <span class="ob-choice-main">${esc(pr.choice)}</span>
                  <span class="ob-choice-cost">
                    <span class="ob-choice-cost-tag">Cost paid</span>${esc(pr.costPaid)}
                  </span>
                </span>
                <span class="ob-choice-arrow" aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>

          <div class="ob-divider"><span>Or write your own</span></div>

          <form class="ob-custom-form" data-custom-choice-form>
            <input
              type="text"
              class="ob-custom-inp"
              data-custom-choice-inp
              value="${esc(STATE.customChoiceText)}"
              placeholder="A choice you made or got stuck on…"
              aria-label="A choice you made or got stuck on"
            >
            <span class="ob-custom-sep" aria-hidden="true"></span>
            <input
              type="text"
              class="ob-custom-inp"
              data-custom-cost-inp
              value="${esc(STATE.customCostText)}"
              placeholder="What it cost you…"
              aria-label="What it cost you"
            >
            <button type="submit" class="ob-custom-submit" aria-label="Continue">→</button>
          </form>

          <div class="ob-step3-footer">
            ${scopeCount < 2 ? `
              <span class="ob-step3-hint">With only ${scopeCount} source${scopeCount === 1 ? '' : 's'} on, this choice will be ${esc(displayName)}'s main signal.</span>
            ` : ''}
            <button type="button" class="ob-skip-link" data-skip-choice>Skip for now</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="ob-stage" data-ob-phase="${esc(STATE.phase)}">
        ${topBar}
        <main class="ob-center">
          ${bodyHtml}
        </main>
      </div>
    `;
  }

  /* ============================================================================
   * Stage 1 Card: First Guess (4 plain-language angles + sources + quick step)
   * ============================================================================ */
  function renderFocalTurn(mind) {
    const name = STATE.twinNameInput || mind.twinName || 'Nora';
    const scopeCount = STATE.authorizedScopes.size;
    const rp = window.TwinReceptionPassport;
    const persp = rp?.getState?.()?.perspective || { round: 1, cards: [], corrections: [] };
    const visibleCards = rp?.getVisiblePerspectiveCards?.() || persp.cards || [];
    const activeIdx = Math.min(Math.max(0, STATE.guessIdx), Math.max(0, visibleCards.length - 1));
    const card = visibleCards[activeIdx] || visibleCards[0];
    const layer = card?.layer || 'deep_upward';
    const base = GUESS_EN_BY_LAYER[layer] || GUESS_EN_BY_LAYER.deep_upward;
    const hasCustomDir = layer === 'mid' && (persp.corrections || []).some(c => c.axis === 'direction');
    const choiceRec = STATE.selectedChoiceRecord;

    const thesis = hasCustomDir && persp.corrections[0]?.note
      ? persp.corrections[0].note
      : (choiceRec?.thesisByLayer?.[layer] || (choiceRec?.isCustom && choiceRec?.costPaid
        ? `Because you were willing to pay "${choiceRec.costPaid}" to stick with "${choiceRec.choice || 'that choice'}", what matters most here is clear: ${base.thesis}`
        : base.thesis));

    // Filter clues strictly by authorized Google scopes
    const allLayerSignals = SCOPED_SIGNALS_BY_LAYER[layer] || SCOPED_SIGNALS_BY_LAYER.mid;
    const behaviorSignals = allLayerSignals.filter(s => STATE.authorizedScopes.has(s.scope)).slice(0, 3);
    const filteredSignals = [...behaviorSignals];
    if (choiceRec && (choiceRec.choice || choiceRec.costPaid)) {
      filteredSignals.push({
        scope: 'choice',
        src: 'Your choice',
        text: choiceRec.signalText || `You chose "${choiceRec.choice}" and paid "${choiceRec.costPaid}".`
      });
    }
    if (!filteredSignals.length) {
      filteredSignals.push({
        scope: 'none',
        src: 'No sources on',
        text: 'No Google sources are enabled yet — open "Details & sources" below to toggle any on.'
      });
    }

    // Show the 2 strongest clues up front (1 behavior clue + 1 choice clue, or top 2 behavior clues)
    const top2Signals = [];
    if (behaviorSignals.length > 0) top2Signals.push(behaviorSignals[0]);
    const choiceSig = filteredSignals.find(s => s.scope === 'choice');
    if (choiceSig) top2Signals.push(choiceSig);
    else if (behaviorSignals.length > 1) top2Signals.push(behaviorSignals[1]);
    if (!top2Signals.length) top2Signals.push(filteredSignals[0]);

    const rawProb = card?.calibratedProbPct ?? card?.confidencePct ?? 66;
    const confInfo = computeInputConfidence(rawProb, scopeCount, Boolean(choiceRec));
    const isPaused = STATE.honestyMode === 'paused';
    const isSteppedDown = Boolean(persp.resistanceSteppedDown);
    const isDirectOn = STATE.honestyMode === 'direct' && !isSteppedDown && !isPaused;
    const cardId = card?.id || `pg_${layer}_r1`;
    const cardActionLogged = Boolean(persp.cardOutcomes?.[cardId]?.actedWithin7d);
    const isUnexpectedTrue = Boolean(persp.cardOutcomes?.[cardId]?.unexpectedTrue);
    const isConfirmed = STATE.maxStepUnlocked >= 2;
    const isCollapsed = STATE.collapsedSteps.has(1);

    if (isCollapsed) {
      const shortThesis = thesis.length > 52 ? thesis.slice(0, 52) + '…' : thesis;
      return `
        <section class="nora-turn" data-step-anchor="1" aria-label="Confirmed goal">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <button type="button" class="milestone-chip" data-toggle-step-collapse="1">
              <span class="milestone-chip-left">
                <span class="milestone-check">✓</span>
                <b>Goal confirmed</b>
                <span>· ${esc(shortThesis)}</span>
              </span>
              <span>Show ▾</span>
            </button>
          </div>
        </section>
      `;
    }

    const actionsList = (base.actions || []).map((act, i) => (
      i === 0 && choiceRec?.actionNow && layer === 'deep_upward'
        ? { ...act, title: choiceRec.actionNow }
        : act
    ));
    const primaryAct = actionsList[0] || null;
    const backupActs = actionsList.slice(1);
    const primaryDone = primaryAct && (cardActionLogged || STATE.completedCardActions.has(`${cardId}:${primaryAct.id}`));

    const layerOrder = ['mid', 'deep_upward', 'deep_downward', 'route'];
    const orderedTabs = layerOrder
      .map(l => ({ layer: l, idx: visibleCards.findIndex(c => c.layer === l), meta: GUESS_EN_BY_LAYER[l] }))
      .filter(t => t.idx >= 0 && t.meta);

    const confTip = confInfo.isLow
      ? `${confInfo.honestyNote} Saying "yes" doesn't count — acting within 7 days is what proves me right.`
      : 'Saying "yes" doesn\'t count — acting within 7 days is what proves me right.';

    return `
      <section class="turn-hero" data-step-anchor="1" aria-label="${esc(name)}'s first guess">
        <div class="turn-hero-mini">
          <canvas class="orb-24" data-orb="24" aria-label="${esc(name)}"></canvas>
          <span><b>${esc(name)}</b> read your records and made a first guess — fix anything that's off:</span>
        </div>

        <article class="intent-card is-layer-${esc(layer)} ${isPaused ? 'is-paused' : ''}" aria-label="First guess">
          <div class="ic-body">
            <!-- Single-line header: plain angle tabs + quiet confidence + direct toggle -->
            <header class="ic-header">
              <div class="ic-depth-ladder" role="tablist" aria-label="Angles">
                ${orderedTabs.map(t => {
                  const isAct = !isPaused && t.idx === activeIdx;
                  return `
                    <button type="button"
                            role="tab"
                            aria-selected="${isAct}"
                            class="ic-depth-tab ${isAct ? 'is-active' : ''}"
                            data-select-card-idx="${t.idx}">
                      <span>${esc(t.meta.tabLabel)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="ic-header-right">
                <span class="ic-conf-quiet ${confInfo.isLow ? 'is-low' : ''}" data-tip="${esc(confTip)}">
                  ${confInfo.probPct}% sure
                </span>
                <button type="button"
                        class="ic-honesty-link ${isDirectOn ? 'is-on' : ''}"
                        data-set-honesty-live="${isDirectOn ? 'gentle' : 'direct'}"
                        title="${isDirectOn ? 'Switch back to gentle tone' : 'Unlock what you may be avoiding'}">
                  ${isDirectOn ? 'Direct on' : 'Be direct'}
                </button>
              </div>
            </header>

            <!-- Auto step-down bar after 2x thumbs-down -->
            ${isSteppedDown && !isPaused ? `
              <div class="ic-stepdown-bar" role="status">
                <span class="ic-stepdown-copy">
                  <i class="ic-stepdown-dot" aria-hidden="true"></i>
                  <span>Looks like that landed too hard — switched back to Gentle mode at your pace.</span>
                </span>
                <button type="button" class="ed-prov-edit" data-set-honesty-live="direct">Back to direct</button>
              </div>
            ` : ''}

            ${isPaused ? `
              <div class="ic-paused-body">
                <p class="ic-paused-title">Direct nudges are paused.</p>
                <p class="ic-paused-copy">${esc(name)} won't push or critique while paused. You can still test 5 picks right away or switch back to Gentle anytime.</p>
                <div class="ai-row" style="gap:8px;padding-top:4px">
                  <button type="button" class="btn-primary" data-set-honesty-live="gentle">Resume gentle mode →</button>
                  <button type="button" class="btn-ghost" data-guess-yes="${esc(cardId)}">Jump straight to 5 picks</button>
                </div>
              </div>
            ` : `
              <!-- 1 · Core thesis + contrast strip -->
              <section class="ic-field ic-field-guess" aria-label="Main read">
                <p class="ic-guess-serif">${esc(thesis)}</p>

                <div class="ic-gap-strip">
                  <div class="ic-gap-col">
                    <span class="ic-gap-label">${esc(base.gapLeftLabel)}</span>
                    <span class="ic-gap-val">${esc(base.gapLeftVal)}</span>
                  </div>
                  <span class="ic-gap-arrow" aria-hidden="true">→</span>
                  <div class="ic-gap-col is-qualified">
                    <span class="ic-gap-label">${esc(base.gapRightLabel)}</span>
                    <span class="ic-gap-val">${esc(base.gapRightVal)}</span>
                  </div>
                </div>
                ${confInfo.isLow ? `<p class="ic-conf-low-note">${esc(confInfo.honestyNote)}</p>` : ''}
              </section>

              <!-- 2 · Why I think this (2 plain facts) -->
              <section class="ic-field" aria-label="Why I think this">
                <span class="ic-kicker">Why I think this</span>
                <ul class="ic-evidence-list">
                  ${top2Signals.map(s => `
                    <li class="ic-evidence-row">
                      <span class="ic-ev-src">${esc(s.src)}</span>
                      <span class="ic-ev-text">${esc(s.text)}</span>
                    </li>
                  `).join('')}
                </ul>
              </section>

              <!-- 3 · One small step today (soft neutral bar + secondary button) -->
              ${primaryAct ? `
                <section class="ic-relief-zone" aria-label="One small step today">
                  <div class="ic-action-item ${primaryDone ? 'is-done' : ''}">
                    <div class="ic-action-text">
                      <span class="ic-kicker" style="margin-bottom:2px">One small step today</span>
                      <span class="ic-action-title">${esc(primaryAct.title)}</span>
                      <span class="ic-action-meta">${esc(primaryAct.meta)}</span>
                    </div>
                    <button type="button"
                            class="ic-action-cta ${primaryDone ? 'is-done' : ''}"
                            data-take-card-action="${esc(cardId)}"
                            data-card-action-id="${esc(primaryAct.id)}"
                            data-action-primary="0">
                      ${primaryDone ? 'Saved ✓' : esc(primaryAct.cta)}
                    </button>
                  </div>
                </section>
              ` : ''}

              <!-- 4 · 1-line details & sources drawer -->
              <button type="button" class="ic-drawer-toggle" data-toggle-card-drawer aria-expanded="${STATE.cardDrawerOpen ? 'true' : 'false'}">
                <span class="ic-drawer-summary"><b>How to prove me wrong:</b> ${esc(base.falsifierFull)}</span>
                <span class="ic-drawer-chev">${STATE.cardDrawerOpen ? 'Hide ▴' : 'Details & sources ▾'}</span>
              </button>

              ${STATE.cardDrawerOpen ? `
                <div class="ic-drawer-body">
                  <div class="ic-drawer-sub">
                    <div class="ai-row between">
                      <span class="ic-drawer-label">What proves me wrong</span>
                      <span class="ic-autocheck-pill">${esc(base.falsifierWindow || 'Auto-checks in 7 days')}</span>
                    </div>
                    <p class="ic-falsifier-copy">${esc(base.falsifierFull)}</p>
                  </div>

                  ${filteredSignals.length > top2Signals.length ? `
                    <div class="ic-drawer-sub">
                      <span class="ic-drawer-label">All ${filteredSignals.length} clues</span>
                      <ul class="ic-evidence-list">
                        ${filteredSignals.map(s => `
                          <li class="ic-evidence-row">
                            <span class="ic-ev-src">${esc(s.src)}</span>
                            <span class="ic-ev-text">${esc(s.text)}</span>
                          </li>
                        `).join('')}
                      </ul>
                    </div>
                  ` : ''}

                  ${backupActs.length ? `
                    <div class="ic-drawer-sub">
                      <span class="ic-drawer-label">Other quick steps</span>
                      <div class="ic-action-list">
                        ${backupActs.map(act => {
                          const isDone = STATE.completedCardActions.has(`${cardId}:${act.id}`);
                          return `
                            <div class="ic-action-item ${isDone ? 'is-done' : ''}">
                              <div class="ic-action-text">
                                <span class="ic-action-title">${esc(act.title)}</span>
                                <span class="ic-action-meta">${esc(act.meta)}</span>
                              </div>
                              <button type="button"
                                      class="ic-action-cta ${isDone ? 'is-done' : ''}"
                                      data-take-card-action="${esc(cardId)}"
                                      data-card-action-id="${esc(act.id)}"
                                      data-action-primary="0">
                                ${isDone ? 'Saved ✓' : esc(act.cta)}
                              </button>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  ` : ''}

                  <div class="ic-drawer-sub" style="padding-top:6px;border-top:1px dashed rgba(15, 23, 42, 0.09)">
                    <div class="ai-row between">
                      <span class="ic-drawer-label">Tone</span>
                      <div class="ic-dose-switch" role="group" aria-label="Tone">
                        <button type="button" class="ic-dose-btn ${!isPaused && !isDirectOn ? 'is-on' : ''}" data-set-honesty-live="gentle">Gentle</button>
                        <button type="button" class="ic-dose-btn is-direct ${isDirectOn ? 'is-on' : ''}" data-set-honesty-live="direct">Direct</button>
                        <button type="button" class="ic-dose-btn ${isPaused ? 'is-on' : ''}" data-set-honesty-live="paused">Pause</button>
                      </div>
                    </div>
                    <div class="ai-row between" style="margin-top:4px">
                      <span class="ic-drawer-label">Google read-only sources (updates live)</span>
                      <span class="ic-boundary-lock">🔒 Health · Family · Personal finances: off by default</span>
                    </div>
                    <div class="ob-scope-row">
                      ${BEHAVIOR_SOURCES.map(src => {
                        const isOn = STATE.authorizedScopes.has(src.id);
                        return `<button type="button" class="scope-pill ${isOn ? 'is-on' : ''}" data-toggle-scope="${src.id}" data-tip="${esc(src.tip)}">${isOn ? '✓ ' : '+ '}${esc(src.label)}</button>`;
                      }).join('')}
                    </div>
                  </div>
                </div>
              ` : ''}

              <!-- 5 · Single black CTA + surprise link + hover thumbs -->
              <footer class="ic-footer">
                <div class="ic-footer-left">
                  <button type="button" class="btn-primary ${isConfirmed ? 'is-kept' : ''}" data-guess-yes="${esc(cardId)}">
                    ${isConfirmed ? 'Confirmed · test 5 picks ✓' : 'Spot on — test 5 picks →'}
                  </button>
                  <button type="button"
                          class="btn-surprise ${isUnexpectedTrue ? 'is-on' : ''}"
                          data-unexpected-true="${esc(cardId)}">
                    ${isUnexpectedTrue ? '✓ Logged: surprised me, but true' : 'Surprised me, but true'}
                  </button>
                </div>

                <div class="ic-footer-right">
                  ${renderFeedbackPair('guess', cardId, { label: 'this guess' })}
                </div>
              </footer>
            `}
          </div>
        </article>
      </section>
    `;
  }

  /* ============================================================================
   * Stage 2: One Smart Move + 5 Quick Picks (single black CTA)
   * ============================================================================ */
  function renderCalibrationTurn() {
    if (STATE.phase !== 'chat' || STATE.maxStepUnlocked < 2) return '';
    const ie = window.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1, moves: [] }, interventions: [] };
    const tp = ie?.getTryPickFive?.() || { items: [], agreedCount: 0, passedLine: false };
    const allIvs = (intentState.interventions || []).filter(i => i.decision !== 'rejected' && !STATE.dismissedIvIds.has(i.id));
    const curIv = allIvs.length ? allIvs[STATE.ivCursor % allIvs.length] : null;
    const curIvIdx = allIvs.length ? (STATE.ivCursor % allIvs.length) + 1 : 0;
    const ivCopy = curIv ? (IV_EN_BY_ID[curIv.id] || {
      cat: curIv.categoryLabel || 'Smart move',
      where: curIv.leverChanged || curIv.moveSummary || '',
      impact: curIv.impact || '',
      falsifier: curIv.falsifier || ''
    }) : null;
    const curIvKept = curIv && (intentState.intent?.moves || []).some(m => m.id === curIv.id);
    const barPct = Math.round((tp.agreedCount / 5) * 100);
    const isCollapsed = STATE.collapsedSteps.has(2);

    if (isCollapsed) {
      return `
        <section class="nora-turn" data-step-anchor="2">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <button type="button" class="milestone-chip" data-toggle-step-collapse="2">
              <span class="milestone-chip-left">
                <span class="milestone-check">✓</span>
                <b>Taste calibrated</b>
                <span>· ${(intentState.intent?.moves || []).length} move saved · ${tp.agreedCount}/5 agreed</span>
              </span>
              <span>Show ▾</span>
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="nora-turn" data-step-anchor="2" aria-label="One smart move and 5 quick picks">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">Two quick checks before I scout: 1 smart move that lifts your odds, and 5 quick picks to lock in your taste.</p>
            ${STATE.maxStepUnlocked >= 3 ? `<button type="button" class="btn-ghost muted" data-toggle-step-collapse="2">Hide ▴</button>` : ''}
          </div>

          ${curIv && ivCopy ? `
            <div class="v19-advice-box">
              <div class="v19-advice-head">
                <span><b>One smart move</b> · ${esc(ivCopy.cat)}${curIv.measuredDeltaPp ? ` · +${curIv.measuredDeltaPp}% odds` : ''}</span>
                <span>${curIvIdx} / ${allIvs.length}</span>
              </div>
              <p class="v19-advice-main">${esc(ivCopy.where)}</p>
              <p class="v19-advice-meta">${esc(ivCopy.impact)}</p>
              ${ivCopy.falsifier ? `<p class="v19-advice-fail">Stop if: ${esc(ivCopy.falsifier)}</p>` : ''}
              <div class="ai-row between" style="padding-top:4px">
                <div class="ai-row" style="gap:6px">
                  <button type="button" class="btn-outline sm ${curIvKept ? 'is-accent' : ''}" data-iv-accept="${esc(curIv.id)}">
                    ${curIvKept ? 'Saved ✓' : 'Use this move'}
                  </button>
                  <button type="button" class="btn-ghost muted" data-iv-next>Next idea →</button>
                </div>
                ${renderFeedbackPair('move', curIv.id, { label: ivCopy.cat })}
              </div>
            </div>
          ` : ''}

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker">
                <span>5 quick picks to test my taste</span>
                <span style="font-size:12px;color:var(--ink-3);font-weight:500;font-variant-numeric:tabular-nums">${tp.agreedCount}/5 agreed</span>
              </span>
              <button type="button" class="btn-ghost muted" data-reset-trypick style="height:22px">Reset</button>
            </div>

            <div class="tp-bar-track" aria-hidden="true"><div class="tp-bar-fill" style="width:${barPct}%"></div></div>

            <div>
              ${tp.items.map(item => {
                const p = item.person;
                const reasonEn = localizeTryPickReason(item);
                const fbKey = `trypick:${item.key}`;
                if (!STATE.feedbackVotes[fbKey] && item.verdict?.status) {
                  STATE.feedbackVotes[fbKey] = item.verdict.status === 'yes' ? 'up' : 'down';
                }
                const vote = STATE.feedbackVotes[fbKey] || '';
                const rowVoteCls = vote === 'up' ? 'is-voted-up' : vote === 'down' ? 'is-voted-down' : '';
                return `
                  <div class="tp-row ${rowVoteCls}">
                    <div class="tp-main">
                      <span class="ai-avatar">
                        <span>${esc(initialsOf(p.name))}</span>
                        ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                      </span>
                      <div class="tp-copy">
                        <div class="tp-top">
                          <span class="pcard-name" style="font-size:13.5px">${esc(p.name)}</span>
                          <span style="font-size:12px;color:var(--ink-3)">${esc(p.organization || p.role)}</span>
                          ${item.isExplorer ? `<span class="tp-tag-quiet">· Outside pick</span>` : ''}
                        </div>
                        <p class="tp-reason">${esc(reasonEn)}</p>
                      </div>
                      ${renderFeedbackPair('trypick', item.key, { label: p.name })}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="ai-row between" style="padding-top:10px">
              <span class="ed-cal-meta">${tp.passedLine ? 'Taste dialed in — ready to pick your Top 3.' : 'Vote up or down to tune my taste, or continue now.'}</span>
              <button type="button" class="btn-primary" data-launch-scout>Find my Top 3 this week →</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function getTwinSignalForTarget(targetKey) {
    const entries = (STATE.a2aFeed || []).filter(m => m.targetKey === targetKey);
    const verdict = entries.find(m => m.type === 'verdict' || m.type === 'answer');
    if (verdict?.text) return verdict.text;
    return 'Q4 slate full; Q1 review slots open mid-January — zero-pitch billing cohort check fits best';
  }

  function getOrBuildEvolvedDraft(item, draftKey, variantIdx, { forceNextGen = false, trigger = 'draft_compose' } = {}) {
    const ro = window.TwinReplyOptimizer;
    const genome = ro?.getGenome?.();
    const cached = STATE.emailDraftBundleByKey[draftKey];
    if (!forceNextGen && cached && genome && cached.generation === genome.generation) {
      return cached;
    }
    if (ro?.generateEvolvedDraft) {
      const bundle = ro.generateEvolvedDraft({
        candidate: item,
        person: item.person,
        route: item.fpt?.exchange?.bestPath || null,
        intent: window.TwinIntentEngine?.getState?.()?.intent || null,
        passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
        twinSignal: getTwinSignalForTarget(item.key),
        forceNextGen,
        trigger,
        variantIndex: variantIdx
      });
      STATE.emailDraftBundleByKey[draftKey] = bundle;
      return bundle;
    }
    return null;
  }

  /* ============================================================================
   * Stage 3: Weekly Top 3 Accordions (Self-Improving Email + Reception Assistant)
   * ============================================================================ */
  function renderPersonAccordionDetail(item, mind, p1) {
    const name = STATE.twinNameInput || mind.twinName || 'Nora';
    const p = item.person;
    const first = (p.name || 'them').split(' ')[0];
    const slug = slugForPerson(p);
    const copyEn = localizeFptReasons(item);
    const fpt = item.fpt;
    const bestPath = fpt?.exchange?.bestPath || null;
    const primarySource = p.sources?.[0];
    const sortMode = p1?.playSortMode || 'ev';
    const plays = getSortedPlays(item, sortMode);
    const activePlay = getSelectedPlay(item, p1);
    const activePlayEn = activePlay ? (PLAY_EN_MAP[activePlay.id] || { title: activePlay.title, hint: '', upside: activePlay.upsideLabel, downside: activePlay.downside, horizon: '~21 days' }) : null;
    const variants = activePlay?.variants || [];
    const activeVariant = getSelectedVariant(item, activePlay, p1);
    const variantIdx = Math.max(0, variants.findIndex(v => v.id === activeVariant?.id));
    const draftKey = `${item.key}::${activePlay?.id || 'none'}::${activeVariant?.id || '0'}`;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const eaBundle = getOrBuildEvolvedDraft(item, draftKey, variantIdx);
    const eaGen = eaBundle?.generation || window.TwinReplyOptimizer?.getGenome?.()?.generation || 1;
    const locEa = localizeEmailBundle(item, eaBundle, variantIdx, bestPath, passport);
    const defaultDraft = locEa.body || (copyEn?.drafts?.[variantIdx]) || (activeVariant?.text || '');
    const draftVal = STATE.draftByKey[draftKey] !== undefined ? STATE.draftByKey[draftKey] : defaultDraft;
    const liveScore = eaBundle?.score || window.TwinReplyOptimizer?.scoreDraftQuality?.(eaBundle?.body || draftVal, {
      person: p,
      route: bestPath,
      passport,
      twinSignal: getTwinSignalForTarget(item.key)
    }) || null;
    const eaSummary = locEa.summary;
    const eaSubject = locEa.subject;
    const isSent = STATE.sentKeys.has(item.key);
    const justCopied = STATE.justCopiedKey === item.key;
    const recvOpen = STATE.receptionOpenKey === item.key;

    let recvHtml = '';
    if (isSent && recvOpen) {
      const session = window.TwinReceptionPassport.getOrCreateReception(p);
      const brief = window.TwinReceptionPassport.buildPreMeetingBrief(p.key, p);
      const agendaEn = localizePreMeetingAgenda(brief);
      const chips = [
        'How did your 40-company billing audit catch early churn?',
        'What\'s your valuation and can you guarantee 25% IRR?',
        'Which other investors are looking at this round?'
      ];
      recvHtml = `
        <div class="inline-recv-box">
          <div class="ai-row between">
            <span class="brief-label">Your reception assistant · handles first-round Q&amp;A (turns a 60-min intro into 30 min)</span>
            <button type="button" class="btn-ghost muted" data-close-inline-recv>Hide ▴</button>
          </div>

          <div class="recv-thread">
            ${session.messages.map((m, idx) => {
              if (m.sender === 'twin') {
                return `
                  <div class="recv-turn is-twin">
                    <span class="ai-nora-tag">${esc(name)} · AI assistant</span>
                    <div class="ai-nora-text" style="font-size:13px">${esc(localizeReceptionText(m.text, name))}</div>
                    <div class="recv-turn-foot">
                      <span class="stream-cite">${m.escalated ? 'Forwarded to you' : 'Answered from approved notes'}</span>
                      ${renderFeedbackPair('reception', `${p.key}:${m.id || idx}`, { label: 'this reception reply' })}
                    </div>
                  </div>
                `;
              }
              if (m.sender === 'guest') return `<div class="recv-turn is-guest"><div class="ai-user-bubble" style="font-size:13px">${esc(m.text)}</div></div>`;
              if (m.sender === 'owner') return `<div class="recv-turn is-owner"><div class="recv-owner-note"><span class="ai-nora-tag">You · Direct reply</span><span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span></div></div>`;
              return `<div class="recv-turn is-system">${esc(localizeReceptionText(m.text, name))}</div>`;
            }).join('')}
          </div>

          ${!session.doNotContact ? `
            <div class="ai-prompt-hints">
              ${chips.map((q, i) => `<button type="button" class="ai-hint-chip" data-test-q="${esc(p.key)}::${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="ai-capsule compact" data-guest-ask="${esc(p.key)}">
              <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="Test asking ${esc(name)} a question as ${esc(first)}…">
              <button type="submit" class="ai-send-btn" style="width:28px;height:28px;font-size:12px" aria-label="Ask">↑</button>
            </form>
          ` : ''}

          <div class="brief-drawer">
            <div class="ai-row between">
              <span class="brief-label">Before you meet · ${brief.clearedCount} handled · ${brief.pendingEscalations.length} waiting for you</span>
              <div class="ai-row" style="gap:2px">
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:direct_owner">Direct to me</button>
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:do_not_contact">Close link</button>
              </div>
            </div>
            ${brief.pendingEscalations.map(eq => `
              <div class="brief-esc-box">
                <span style="font-size:11.5px;color:#92400e">● Sensitive topic — waiting for your personal reply</span>
                <p class="brief-esc-q">"${esc(eq.question)}"</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="Reply directly as yourself…">
                  <button type="submit" class="btn-primary" style="height:26px;padding:0 11px">Reply</button>
                </form>
              </div>
            `).join('')}
            <ul class="brief-list">${agendaEn.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
          </div>
        </div>
      `;
    }

    return `
      <div class="path-acc-body">
        <div class="focus-sec">
          <div class="ai-row between">
            <span class="brief-label">Why ${esc(first)}</span>
            <div class="ai-row" style="gap:6px">
              ${primarySource ? `<a class="focus-ext-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : ''}
              ${renderFeedbackPair('top3', item.key, { label: p.name, tipBottom: true })}
            </div>
          </div>

          <div class="v19-reason-list">
            <div class="v19-reason-row"><b>Fit</b><span>${esc(copyEn?.fit || fpt.fit.why)}</span></div>
            <div class="v19-reason-row">
              <b>Route</b>
              <span>
                ${esc(copyEn?.path || fpt.path.why)}
                ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
                  <button type="button" class="v19-inline-nudge-btn" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent &amp; log</button>
                ` : ''}
              </span>
            </div>
            <div class="v19-reason-row"><b>Timing</b><span>${esc(copyEn?.timing || fpt.timing.why)}</span></div>
          </div>
        </div>

        ${item.playbookBundle?.unsure ? `
          <div class="focus-sec">
            <span class="brief-label">Not enough info to guess — your call</span>
            <p class="approach-note">${esc(item.playbookBundle.unsureReason)}</p>
          </div>
        ` : `
          <div class="focus-sec">
            <span class="brief-label">How to approach</span>

            <div class="v19-play-pills">
              ${plays.map(pl => {
                const isSel = activePlay && pl.id === activePlay.id;
                const plEn = PLAY_EN_MAP[pl.id] || { title: pl.title };
                return `
                  <button type="button" class="v19-play-pill ${isSel ? 'is-on' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                    <span>${esc(plEn.title)}</span>
                    <span class="pct">${pl.probPct}%</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${activePlay && activePlayEn ? `
              <div class="play-inline-summary">
                <span>Upside <b>${esc(activePlayEn.upside)}</b> · ${esc(activePlayEn.downside)} · ${esc(activePlayEn.horizon)}</span>
              </div>
              ${item.playbookBundle?.belowFloor ? `<p class="ic-conf-low-note">Odds look low on every angle — best to warm up an intro before reaching out.</p>` : ''}
            ` : ''}
          </div>
        `}

        ${activePlay ? `
          <div class="focus-sec is-email-sec">
            <div class="ea-head-row">
              <div class="ai-row" style="gap:8px;flex-wrap:wrap">
                <span class="brief-label">First email (you send it — never auto-sent)</span>
                <span class="ea-meta-quiet">Version ${eaGen}${liveScore ? ` · ~${liveScore.replyOddsPct}% reply odds` : ''}</span>
              </div>
              <div class="ai-row" style="gap:4px">
                ${variants.length > 1 ? `
                  <div class="draft-toggle-pair" role="group" aria-label="Draft versions">
                    ${variants.slice(0, 2).map((v, idx) => `
                      <button type="button" class="draft-tab-btn ${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">${idx === 0 ? 'A' : 'B'}</button>
                    `).join('')}
                  </div>
                ` : ''}
                ${renderFeedbackPair('draft', `${item.key}||${draftKey}`, { label: `Version ${eaGen} draft for ${first}`, tipBottom: true })}
              </div>
            </div>

            ${(eaGen > 1 || STATE.evolvedDraftKeys.has(draftKey)) ? `
              <p class="ea-diff-line"><b>What improved:</b> ${esc(eaSummary)}</p>
            ` : ''}

            <div class="ea-email-sheet">
              <div class="ea-sheet-subj"><b>Subject</b><span data-draft-subj="${esc(draftKey)}">${esc(eaSubject)}</span></div>
              <textarea class="draft-box" rows="3" data-draft-input="${esc(draftKey)}" placeholder="Edit in your own voice for ${esc(first)}…">${esc(draftVal)}</textarea>
            </div>

            <div class="ai-row between">
              <div class="ai-row" style="gap:6px;flex-wrap:wrap">
                <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:2px;font-size:12px">
                  <span>${passport?.attachByDefault ? `☑ Attach track record (${passport.verifiedCount} verified)` : '☐ Attach track record'}</span>
                </button>
                <button type="button" class="btn-ghost muted" data-evolve-draft="${esc(item.key)}" data-draft-key="${esc(draftKey)}" data-variant-idx="${variantIdx}" style="font-size:12px">
                  Improve version ↻
                </button>
              </div>

              <button type="button" class="btn-primary" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                ${justCopied ? 'Copied — I\'ll match your style ✓' : isSent ? 'Sent · Copy again' : 'Copy email & mark sent'}
              </button>
            </div>
          </div>
        ` : ''}

        ${isSent ? `
          <div class="focus-sent-bar">
            <button type="button" class="btn-outline sm" data-toggle-inline-recv="${esc(item.key)}">
              ${recvOpen ? 'Hide reception assistant ▴' : 'Open reception assistant (handles first-round Q&A) →'}
            </button>
          </div>
        ` : ''}

        ${recvHtml}
      </div>
    `;
  }

  function renderShortlistTurn(mind, p1) {
    if (STATE.phase !== 'chat' || STATE.maxStepUnlocked < 3) return '';
    const name = STATE.twinNameInput || mind.twinName || 'Nora';

    if (STATE.scoutPhase === 'scouting') {
      const steps = [
        { n: 1, text: 'Checking 12 candidates: filtering out your skip list and verifying real operating records…' },
        { n: 2, text: 'Mapping warm routes through people you already know…' },
        { n: 3, text: 'Asking their assistants about timing and availability…' }
      ];
      return `
        <section class="nora-turn" data-step-anchor="3" aria-live="polite">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <div class="scout-stream-card">
              <div class="scout-stream-head"><i class="dot-live" aria-hidden="true"></i><span>${esc(name)} is picking your Top 3 for this week…</span></div>
              <div class="scout-steps">
                ${steps.map(st => {
                  const cls = STATE.scoutStep > st.n ? 'is-done' : STATE.scoutStep === st.n ? 'is-active' : '';
                  const mark = STATE.scoutStep > st.n ? '✓' : STATE.scoutStep === st.n ? '✦' : '·';
                  return `<div class="scout-step-row ${cls}"><span class="scout-step-mark">${mark}</span><span>${esc(st.text)}</span></div>`;
                }).join('')}
              </div>
            </div>
          </div>
        </section>
      `;
    }

    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    const totalScanned = p1?.totalScanned || (top3.length + skipped.length);

    return `
      <section class="nora-turn" data-step-anchor="3" aria-label="Your Top 3 this week">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
        <div class="nora-turn-body">
          <p class="nora-say">Here are your Top ${top3.length} for this week — your assistant is checking timing on the right. Open any card to see the warm route and first email:</p>

          <div class="ai-thinking">
            <button type="button" class="ai-thinking-trigger" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
              <span>Checked ${totalScanned} profiles · filtered out ${skipped.length} · see how ${STATE.thinkingOpen ? '▴' : '▾'}</span>
            </button>

            ${STATE.thinkingOpen ? `
              <div class="ai-thinking-body">
                <div class="ai-think-step">
                  <strong>1. Filtered out mismatches</strong>
                  <span>Reviewed ${totalScanned} profiles against your skip list and verified real operating records — filtered out ${skipped.length}:</span>
                  ${skipped.length ? `
                    <div class="ai-think-filtered">
                      ${skipped.map(g => `
                        <div class="ai-think-frow">
                          <span><b>${esc(g.person.name)}</b></span>
                          <span style="color:var(--ink-3)">${esc((g.gates?.reasons || []).map(localizeGateReason).join(' · '))}</span>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
                <div class="ai-think-step"><strong>2. Mapped warm routes</strong><span>Checked shared contacts, flagged any promised deliverables first, and lined up real timing windows.</span></div>
                <div class="ai-think-step"><strong>3. Picked the cleanest opener</strong><span>Compared 3 ways in for each person and stripped out generic AI fluff.</span></div>
              </div>
            ` : ''}
          </div>

          <div class="path-accordion-list">
            ${!top3.length ? `
              <div class="chat-widget"><div class="widget-sec"><p class="approach-note">Your filters were too strict to match anyone this round. Tell ${esc(name)} below which filter to relax.</p></div></div>
            ` : top3.map(item => {
              const p = item.person;
              const bestPath = item?.fpt?.exchange?.bestPath;
              const activePlay = getSelectedPlay(item, p1);
              const isOpen = STATE.expandedPersonKey === item.key;
              const isSent = STATE.sentKeys.has(item.key);
              const routePlain = bestPath?.introducerName
                ? `Warm intro via ${bestPath.introducerName.split(' (')[0]}${bestPath.overduePromise ? ' (send promised sheet first)' : ''}`
                : 'Verified direct contact';
              return `
                <article class="path-acc-card ${isOpen ? 'is-open' : ''}" data-person-card="${esc(item.key)}">
                  <button type="button" class="path-acc-head" data-toggle-person="${esc(item.key)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                    <div class="pcard-row1">
                      <div class="pcard-id">
                        <span class="ai-avatar">
                          <span>${esc(initialsOf(p.name))}</span>
                          ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                        </span>
                        <div class="pcard-meta">
                          <span class="pcard-name">${esc(p.name)}${isSent ? ` <span class="soft-pill is-ok" style="margin-left:5px">Sent ✓</span>` : ''}</span>
                          <span class="pcard-role">${esc(localizeRoleShort(p.role))}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                        </div>
                      </div>
                      <div class="pcard-odds-wrap">
                        <span class="pcard-odds">${activePlay ? `~${activePlay.probPct}% odds` : 'Not enough info'}</span>
                        <span class="pcard-chev" aria-hidden="true">▾</span>
                      </div>
                    </div>

                    <div class="pcard-route-plain">
                      <span class="${bestPath?.overduePromise ? 'pcard-route-warn' : ''}">${esc(routePlain)}</span>
                    </div>
                  </button>

                  ${isOpen ? renderPersonAccordionDetail(item, mind, p1) : ''}
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * On-Demand Inline View: Full Track Record & Trust Limit
   * ============================================================================ */
  function renderFullPassportInChat() {
    if (!STATE.passportExpandedInChat) return '';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const streakPct = Math.round((l.progressInCycle / 5) * 100);
    const covEn = COVENANT_EN[l.covenant.id];
    const covTitle = covEn?.title || l.covenant.title;
    const covPreds = covEn?.predicates || l.covenant.predicateTemplate;
    const capStatusEn = l.withinCap
      ? `Fits your current limit (${fmtUsd(l.covenant.amountUsd)} ≤ ${fmtUsd(l.firstRecommendedUsd)}) — covered directly by your verified track record.`
      : `Above your current limit (${fmtUsd(l.covenant.amountUsd)} > ${fmtUsd(l.firstRecommendedUsd)}) — split into a smaller pilot or log more on-time deliveries first.`;

    return `
      <section class="nora-turn" data-passport-anchor="1" aria-label="Full track record">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">◈</span></div>
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">Your portable <b>track record</b> and <b>trust limit</b> — only verified deliveries, never subjective star ratings.</p>
            <button type="button" class="btn-ghost muted" data-close-passport-chat>Hide ▴</button>
          </div>

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker"><span class="seal-glyph" aria-hidden="true">◈</span> Verified track record (7 fields)</span>
              <span class="soft-pill ${p.antiWashPassed ? 'is-ok' : ''}">${p.antiWashPassed ? 'Diverse partners ✓' : 'Concentrated partners'}</span>
            </div>

            <div style="display:grid;gap:10px">
              <div class="passport-7-grid">
                <div class="p7-cell"><span>1. Total delivered</span><strong>${p.totalCount} deals · ${fmtUsd(p.totalAmountUsd)}</strong><small>Partner-accepted</small></div>
                <div class="p7-cell"><span>2. On-time rate</span><strong>${p.onTimeRatePct}%</strong><small>Target ≥85%</small></div>
                <div class="p7-cell"><span>3. Dispute rate</span><strong>${p.disputeRatePct}%</strong><small>Target &lt;5%</small></div>
                <div class="p7-cell"><span>4. Accuracy</span><strong>${p.calibrationErrorPp !== null ? `±${p.calibrationErrorPp}%` : 'Tracking'}</strong><small>${p.calibrationSettledCount} settled</small></div>
                <div class="p7-cell"><span>6. Distinct partners</span><strong>${p.distinctCounterparties} partners</strong><small>Top share ${p.topCounterpartySharePct}%</small></div>
                <div class="p7-cell"><span>7. Verified sign-offs</span><strong>${p.verifiableRatePct}%</strong><small>Partner + verifier</small></div>
              </div>

              <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
                <div class="ai-row between">
                  <strong style="color:var(--ink)">5. Defaults (permanent)</strong>
                  <span>${p.defaultCount} total</span>
                </div>
                ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                  <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b> (${fmtUsd(d.amountUsd)}) — limit dropped 2 tiers</div>
                `).join('') : `<span style="color:var(--ink-3)">0 defaults. Any default stays on your record permanently and drops your limit by 2 tiers right away.</span>`}
              </div>

              <div class="predicate-list">
                ${p.entries.slice(0, 4).map(e => {
                  const le = localizePassportEntry(e);
                  return `
                  <div class="predicate-row">
                    <b>${fmtUsd(e.amountUsd)} · ${esc(e.date)}</b>
                    <span><b>${esc(le.title)}</b> — ${esc(le.signature)}</span>
                  </div>
                `;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker">Trust limit ladder &amp; clear sign-off rules</span>
              <span class="soft-pill is-iris">${l.liftMultiple}× starting limit</span>
            </div>

            <div style="display:grid;gap:10px">
              <p class="approach-note">Recommended single-deal limit: <b>${fmtUsd(l.firstRecommendedUsd)}</b> (new account baseline ${fmtUsd(l.baselineNoRecordUsd)}) · max 30% of lifetime volume: <b>${fmtUsd(l.historicalCap30Usd)}</b>.</p>

              <div class="ladder-tiers">
                ${[0, 1, 2, 3, 4].map(t => `
                  <div class="ladder-step ${t === l.tierLevel ? 'is-current' : t < l.tierLevel ? 'is-passed' : ''}">
                    <span>Tier ${t}</span>
                    <strong>${fmtUsd(l.tierCaps[t])}</strong>
                  </div>
                `).join('')}
              </div>

              <div style="display:grid;gap:4px">
                <div class="ai-row between" style="font-size:11.5px;color:var(--ink-2)">
                  <span>On-time streak: <b>${l.progressInCycle}/5</b> (${l.deliveriesNeededForNext2x} more to double to ${fmtUsd(l.nextTierCapUsd)})</span>
                  <span>5 on-time = 2× · 1 default = −2 tiers</span>
                </div>
                <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${streakPct}%"></div></div>
              </div>

              <div style="display:grid;gap:7px;padding-top:7px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">Test a deal against your limit &amp; sign-off rules:</span>
                  <div class="ai-row" style="gap:4px">
                    ${l.covenants.map(c => `<button type="button" class="filter-chip ${c.id === l.covenant.id ? 'is-on' : ''}" data-select-covenant="${esc(c.id)}">${fmtUsd(c.amountUsd)}</button>`).join('')}
                  </div>
                </div>

                <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}">
                  <b>${esc(covTitle)}</b> (${esc(l.covenant.counterparty)}) — ${esc(capStatusEn)}
                </div>

                <div class="predicate-list">
                  ${covPreds.map(pr => `
                    <div class="predicate-row"><b>${esc(pr.label)}</b><span>${esc(pr.condition)}</span></div>
                  `).join('')}
                </div>
              </div>

              <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
                <div class="ai-row" style="gap:6px">
                  <button type="button" class="btn-primary" data-sim-delivery>+ Log 1 on-time delivery (+$50K)</button>
                  <button type="button" class="btn-ghost stop" data-sim-default>Simulate 1 default (−2 tiers)</button>
                </div>
                <button type="button" class="btn-ghost muted" data-reset-folding>Reset demo</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * Left Main Conversation Stage
   * ============================================================================ */
  function renderMainStage(mind, p1) {
    const name = STATE.twinNameInput || mind.twinName || 'Nora';
    const quickChips = [
      { label: 'Skip slow mega-funds', query: 'Skip slow mega-funds' },
      { label: 'Try an outside pick', query: 'Try an outside pick' },
      { label: 'See my track record & limit', query: 'See my track record & limit' }
    ];
    const composerPlaceholder = STATE.pendingFeedbackTarget
      ? `Tell ${name} what felt off about ${STATE.pendingFeedbackTarget.label}…`
      : `Tell ${name} who to focus on, or fix anything above…`;

    return `
      <main class="muse-main" aria-label="Chat with ${esc(name)}">
        <div class="muse-chat-scroll">
          <div class="muse-chat-stream">
            ${renderFocalTurn(mind)}
            ${renderCalibrationTurn()}
            ${renderShortlistTurn(mind, p1)}
            ${renderFullPassportInChat()}

            ${STATE.dialogueMessages.map(m => m.sender === 'user' ? `
              <div class="user-turn"><div class="ai-user-bubble">${esc(m.text)}</div></div>
            ` : `
              <section class="nora-turn">
                <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
                <div class="nora-turn-body" style="gap:2px">
                  <span class="ai-nora-tag">${esc(name)}</span>
                  <div class="ai-nora-text">${esc(m.text)}</div>
                </div>
              </section>
            `).join('')}
          </div>
        </div>

        <div class="muse-composer-dock">
          <div class="muse-composer-inner">
            ${STATE.hintsOpen ? `
              <div class="ai-prompt-hints">
                ${quickChips.map((ch, idx) => `<button type="button" class="ai-hint-chip" data-quick-dialogue="${idx}">${esc(ch.label)}</button>`).join('')}
              </div>
            ` : ''}
            <form class="ai-capsule" data-dialogue-form>
              <input type="text" data-dialogue-inp value="${esc(STATE.dialogueInput)}" placeholder="${esc(composerPlaceholder)}">
              <button type="submit" class="ai-send-btn" aria-label="Send">↑</button>
            </form>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * Right Rail (Unlocks at Step 3): Assistants Checking Ahead
   * ============================================================================ */
  function renderRightPanel(p1) {
    const top3 = p1?.weeklyTop3 || [];
    const activePeer = top3.find(c => c.key === STATE.a2aActivePeerKey) || top3[0];
    const peerFirst = activePeer ? activePeer.person.name.split(' ')[0] : 'Harry';
    const peerOrg = activePeer?.person?.organization || 'Pipe';
    const isStreaming = STATE.a2aStreamState === 'streaming';
    const isStandby = STATE.scoutPhase !== 'ready' || STATE.a2aStreamState === 'standby';
    const latestEv = STATE.a2aFeed[0];
    const glyph = isStandby ? '⇄'
      : latestEv?.type === 'handoff' ? '✓'
        : latestEv?.from === 'your_twin' ? '→'
          : latestEv?.from === 'their_twin' ? '←' : '⇄';

    const statusLabel = isStandby ? 'Ready'
      : isStreaming ? 'Checking now'
        : STATE.a2aStreamState === 'complete' ? `All ${top3.length} checked`
          : STATE.a2aStreamState === 'paused' ? 'Paused'
            : STATE.a2aStreamState === 'stopped' ? 'Stopped'
              : 'Ready';

    const visibleFeed = STATE.a2aFilter === 'all'
      ? STATE.a2aFeed
      : STATE.a2aFeed.filter(ev => ev.targetKey === STATE.a2aFilter || ev.targetKey === 'all');

    const twinDisplayName = STATE.twinNameInput || window.TwinMindEngine?.getState?.()?.twinName || 'Nora';

    return `
      <div class="mobile-space-backdrop ${STATE.mobileSpaceOpen ? 'is-open' : ''}" data-close-mobile-space></div>
      <aside class="muse-space ${STATE.mobileSpaceOpen ? 'is-mobile-open' : ''}" aria-label="Assistants checking ahead">
        <div class="muse-space-scroll">
          <section class="right-live-card" aria-label="Assistants checking ahead">
            <div class="right-card-head">
              <span class="right-card-title">
                <span>Assistants checking ahead</span>
                <span style="font-size:11.5px;font-weight:480;color:var(--ink-3)" data-a2a-status-label>${esc(statusLabel)}</span>
              </span>
              <div class="ai-row" style="gap:4px">
                ${!isStandby ? (
                  isStreaming ? `
                    <button type="button" class="btn-ghost muted" data-a2a-pause style="height:22px;padding:0 5px;font-size:11.5px">Pause</button>
                    <button type="button" class="btn-ghost stop" data-a2a-stop-all style="height:22px;padding:0 5px;font-size:11.5px">Stop</button>
                  ` : STATE.a2aStreamState === 'paused' ? `
                    <button type="button" class="btn-ghost" data-a2a-resume style="height:22px;padding:0 5px;font-size:11.5px">Resume</button>
                    <button type="button" class="btn-ghost stop" data-a2a-stop-all style="height:22px;padding:0 5px;font-size:11.5px">Stop</button>
                  ` : `
                    <button type="button" class="btn-ghost muted" data-a2a-replay style="height:22px;padding:0 5px;font-size:11.5px">Replay</button>
                  `
                ) : ''}
                <button type="button" class="btn-ghost muted mobile-space-btn" data-close-mobile-space style="height:22px;padding:0 5px">✕</button>
              </div>
            </div>

            <div class="a2a-orb-bridge ${isStreaming ? 'is-live' : ''}">
              <div class="a2a-twin-node">
                <canvas class="orb-28" data-orb="28" data-orb-variant="nora" aria-hidden="true"></canvas>
                <div><strong>${esc(twinDisplayName)}</strong><span>Your assistant</span></div>
              </div>

              <div class="a2a-beam-col">
                <div class="a2a-signal-beam" aria-hidden="true">
                  <span class="beam-line"></span>
                  <span class="beam-pulse is-fwd"></span>
                  <span class="beam-pulse is-rev"></span>
                  <span class="beam-badge" data-bridge-glyph>${glyph}</span>
                </div>
                <span class="beam-telemetry">Timing &amp; fit only — never prices or terms</span>
              </div>

              <div class="a2a-twin-node is-peer">
                <div>
                  <strong data-bridge-peer-name>${isStandby ? 'Their assistant' : `${esc(peerFirst)}'s assistant`}</strong>
                  <span data-bridge-peer-org>${isStandby ? 'Standing by' : esc(peerOrg)}</span>
                </div>
                <canvas class="orb-28" data-orb="28" data-orb-variant="peer" aria-hidden="true"></canvas>
              </div>
            </div>

            ${isStandby ? `
              <div class="a2a-standby-body">
                <p>Reaching out to assistants for your Top 3 to confirm timing and fit first.</p>
                <span class="a2a-rule-pill">Hard rule: timing &amp; fit only — never prices, valuation, or terms</span>
              </div>
            ` : `
              <div class="a2a-control-strip">
                <div class="a2a-filters" role="group" aria-label="Filter by person">
                  <button type="button" class="filter-chip ${STATE.a2aFilter === 'all' ? 'is-on' : ''}" data-a2a-filter="all">All (${top3.length})</button>
                  ${top3.map(c => `
                    <button type="button" class="filter-chip ${STATE.a2aFilter === c.key ? 'is-on' : ''}" data-a2a-filter="${esc(c.key)}">
                      <span>${esc(c.person.name.split(' ')[0])}</span>
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="a2a-feed-list" data-a2a-feed-list>
                ${visibleFeed.map(ev => renderA2AFeedRow(ev, false)).join('')}
              </div>
            `}
          </section>
        </div>
      </aside>
    `;
  }

  /* ============================================================================
   * Track Record & Trust Limit Modal (100% Plain English + Deal Tester)
   * ============================================================================ */
  function renderPassportModal() {
    if (STATE.modal !== 'passport') return '';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const isNewMode = l.startingMode === 'new_user';
    const covEn = COVENANT_EN[l.covenant.id];
    const covTitle = covEn?.title || l.covenant.title;
    const covPreds = covEn?.predicates || l.covenant.predicateTemplate;
    const capStatusEn = l.withinCap
      ? `Approved under your limit (${fmtUsd(l.covenant.amountUsd)} ≤ ${fmtUsd(l.firstRecommendedUsd)}) — backed directly by your verified record.`
      : `Over your current limit (${fmtUsd(l.covenant.amountUsd)} > ${fmtUsd(l.firstRecommendedUsd)}) — start with a smaller pilot or log more on-time deliveries to raise your tier.`;

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop aria-label="My track record &amp; trust limit">
          <div class="ai-modal-head">
            <div class="ai-row" style="gap:10px;flex-wrap:wrap">
              <h2>My track record &amp; trust limit</h2>
              <div class="wallet-mode-switch" role="group" aria-label="Compare new vs verified account">
                <button type="button" class="wallet-mode-btn ${isNewMode ? 'is-on' : ''}" data-passport-mode="new_user">New account ($25K)</button>
                <button type="button" class="wallet-mode-btn ${!isNewMode ? 'is-on' : ''}" data-passport-mode="demo_history">Verified ($80K)</button>
              </div>
            </div>
            <button type="button" class="btn-ghost" data-close-modal>Close</button>
          </div>

          <div style="display:grid;gap:10px;padding:12px 14px;border-radius:12px;background:var(--bg-space);border:1px solid var(--hairline)">
            <div class="ai-row between" style="flex-wrap:wrap">
              <div class="wallet-line-hero">
                <strong>${fmtUsd(l.firstRecommendedUsd)}</strong>
                <small>${isNewMode ? 'Starting limit (Tier 0)' : `${l.liftMultiple}× starting limit (Tier ${l.tierLevel})`}</small>
              </div>
              <button type="button" class="btn-outline sm" data-quick-verify-delivery>+ Log 1 on-time delivery (+$50K)</button>
            </div>

            <div class="wallet-origin-note">
              ${isNewMode
                ? `<b>How your limit works:</b> Every new account starts at $25,000 with 0 verified deliveries.`
                : `<b>How your limit works:</b> Started at $25,000 and earned +${fmtUsd(l.earnedLiftUsd || 55000)} from <b>${p.totalCount} on-time deliveries</b> (${fmtUsd(p.totalAmountUsd)} total · ${p.onTimeRatePct}% on-time · ${p.defaultCount} defaults).`}
            </div>

            <div class="wallet-rule-note">
              <b>Simple rules:</b> 5 on-time deliveries in a row double your limit (2×). 1 default drops it 2 tiers immediately. Any single deal caps at 30% of your lifetime total (currently ${fmtUsd(l.historicalCap30Usd)}).
            </div>

            <div style="display:grid;gap:4px">
              <div class="ai-row between" style="font-size:11.5px;color:var(--ink-2)">
                <span>On-time streak: <b>${l.progressInCycle} / 5</b> (${l.deliveriesNeededForNext2x} more to double to ${fmtUsd(l.nextTierCapUsd)})</span>
                <button type="button" class="btn-ghost" data-toggle-passport style="height:22px;padding:0;font-size:11.5px">
                  ${p.attachByDefault ? '☑ Attach to emails by default' : '☐ Do not attach by default'}
                </button>
              </div>
              <div class="streak-segments" aria-label="On-time streak ${l.progressInCycle}/5">
                ${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}
              </div>
            </div>
          </div>

          <div style="display:grid;gap:8px">
            <div class="ai-row between">
              <span class="brief-label">Your 7 verified fields (facts only — never star ratings)</span>
              <span style="font-size:11.5px;color:var(--ink-3)">${p.antiWashPassed ? 'Independent partners ✓' : 'Single-partner heavy'}</span>
            </div>

            <div class="passport-7-grid">
              <div class="p7-cell"><span>1. Total delivered</span><strong>${p.totalCount} deals · ${fmtUsd(p.totalAmountUsd)}</strong><small>Signed off</small></div>
              <div class="p7-cell"><span>2. On-time rate</span><strong>${p.onTimeRatePct}%</strong><small>85%+ is strong</small></div>
              <div class="p7-cell"><span>3. Dispute rate</span><strong>${p.disputeRatePct}%</strong><small>Under 5% is clean</small></div>
              <div class="p7-cell"><span>4. Accuracy</span><strong>${p.calibrationErrorPp !== null ? `±${p.calibrationErrorPp}%` : 'Tracking'}</strong><small>${p.calibrationSettledCount} checked</small></div>
              <div class="p7-cell"><span>6. Distinct partners</span><strong>${p.distinctCounterparties} companies</strong><small>Largest share ${p.topCounterpartySharePct}%</small></div>
              <div class="p7-cell"><span>7. Verified sign-offs</span><strong>${p.verifiableRatePct}%</strong><small>Partner + verifier</small></div>
            </div>

            <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
              <div class="ai-row between">
                <strong style="color:var(--ink)">5. Defaults (permanent)</strong>
                <span>${p.defaultCount} total</span>
              </div>
              ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b> (${fmtUsd(d.amountUsd)}) — dropped 2 tiers</div>
              `).join('') : `<span style="color:var(--ink-3)">0 defaults so far. Any default stays on your record permanently and drops your limit by 2 tiers right away.</span>`}
            </div>
          </div>

          <button type="button" class="v19-modal-toggle" data-toggle-passport-test aria-expanded="${STATE.passportTestOpen ? 'true' : 'false'}">
            <span>Test a new deal against your limit &amp; rules</span>
            <span>${STATE.passportTestOpen ? 'Hide ▴' : 'Test ▾'}</span>
          </button>

          ${STATE.passportTestOpen ? `
            <div style="display:grid;gap:8px">
              <div class="ai-row between">
                <span style="font-size:12px;color:var(--ink-2)">Pick a deal size to test:</span>
                <div class="ai-row" style="gap:4px">
                  ${l.covenants.map(c => `<button type="button" class="filter-chip ${c.id === l.covenant.id ? 'is-on' : ''}" data-select-covenant="${esc(c.id)}">${fmtUsd(c.amountUsd)}</button>`).join('')}
                </div>
              </div>

              <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}">
                <b>${esc(covTitle)}</b> (${esc(l.covenant.counterparty)}) — ${esc(capStatusEn)}
              </div>

              <div class="predicate-list">
                ${covPreds.map(pr => `
                  <div class="predicate-row"><b>${esc(pr.label)}</b><span>${esc(pr.condition)}</span></div>
                `).join('')}
              </div>

              <div class="ai-row between" style="padding-top:4px">
                <button type="button" class="btn-ghost stop" data-sim-default>Simulate 1 default (drops 2 tiers)</button>
                <button type="button" class="btn-ghost muted" data-reset-folding>Reset demo</button>
              </div>
            </div>
          ` : ''}

          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
            <span style="font-size:11.5px;color:var(--ink-3)">Your data stays portable.</span>
            <button type="button" class="btn-ghost muted" data-open-modal="audit" style="font-size:11.5px">How accuracy is verified (system eval) ↗</button>
          </div>
        </section>
      </div>
    `;
  }

  /* ============================================================================
   * System Eval Modal (Accuracy Metrics + 4 Core Engines + 40-Case Eval)
   * ============================================================================ */
  function renderAuditModal() {
    if (STATE.modal !== 'audit') return '';
    const lh = window.TwinLedgerHarness;
    const st = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
    const tel = window.TwinReceptionPassport?.getPerspectiveTelemetry?.() || {};
    const cal = tel.calibration || window.TwinReceptionPassport?.computeCalibrationEngine?.() || {};
    const ig = window.TwinIntentEngine?.getIntentGraph?.() || { nodes: [], edges: [], sessionCount: 1 };
    const ab = STATE.lastAblation || lh?.runWeakModelAblationTest?.({ receptionPassport: window.TwinReceptionPassport }) || null;
    if (ab && !STATE.lastAblation) STATE.lastAblation = ab;
    const r = st.lastEvalReport;
    const humanOutcomes = (st.outcomes || []).filter(o => o.actorType === 'human').length;
    const fbUp = Object.values(STATE.feedbackVotes).filter(v => v === 'up').length;
    const fbDown = Object.values(STATE.feedbackVotes).filter(v => v === 'down').length;
    const axis = tel.structuredCorrectionsByAxis || { direction: 0, timing: 0, size: 0 };
    const honestyEn = tel.intensity === 'direct' ? 'Direct' : 'Gentle';

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop>
          <div class="ai-modal-head">
            <h2>How accuracy is verified</h2>
            <button type="button" class="btn-ghost" data-close-modal>Close</button>
          </div>

          <div class="modal-tabs" role="tablist">
            <button type="button" class="modal-tab ${STATE.auditTab === 'pillars' ? 'is-on' : ''}" data-audit-tab="pillars">Accuracy &amp; stress test</button>
            <button type="button" class="modal-tab ${STATE.auditTab === 'eval' ? 'is-on' : ''}" data-audit-tab="eval">Speed targets &amp; 40-case eval</button>
          </div>

          ${STATE.auditTab === 'pillars' ? `
            <p class="ai-modal-sub">Five live accuracy metrics and four non-LLM systems run quietly behind the scenes so the interface stays light while accuracy improves every week.</p>

            ${(() => {
              const m = tel.metrics || window.TwinReceptionPassport?.computePerspectiveMetrics?.() || {};
              return `
                <div class="metrics-5-grid">
                  <div class="m5-cell is-main">
                    <span>7-day action rate</span>
                    <strong>${m.actionRate7dPct ?? 0}%</strong>
                    <small>Primary · Target ≥30%</small>
                  </div>
                  <div class="m5-cell">
                    <span>First-try hit rate</span>
                    <strong>${m.firstTryHitRatePct ?? 0}%</strong>
                    <small>30% → 60%</small>
                  </div>
                  <div class="m5-cell">
                    <span>Surprise rate</span>
                    <strong>${m.surpriseRatePct ?? 0}%</strong>
                    <small>Target ≥20%</small>
                  </div>
                  <div class="m5-cell">
                    <span>Direction fix rate</span>
                    <strong>${m.directionFixRatePct ?? 0}%</strong>
                    <small>Target &lt;20%</small>
                  </div>
                  <div class="m5-cell">
                    <span>Confidence gap</span>
                    <strong>${m.calibrationGapPp != null ? `${m.calibrationGapPp} pp` : '—'}</strong>
                    <small>Target ≤10 pp</small>
                  </div>
                </div>
              `;
            })()}

            <div class="sys-grid-2">
              <div class="sys-cell">
                <span>1 · Structured fixes</span>
                <strong>Who: ${axis.direction} · Timing: ${axis.timing} · Size: ${axis.size}</strong>
                <small>Turns a quick correction into an exact filter update instead of a vague note.</small>
              </div>
              <div class="sys-cell">
                <span>2 · Confidence calibration</span>
                <strong>Score ${cal.brierScore != null ? `${Math.round((1 - cal.brierScore) * 100)}%` : 'Tracking'} · Adjustment ${cal.shrinkagePp ?? 0} pp</strong>
                <small>${cal.settledCount || 0} real outcomes checked — reins in overconfidence automatically.</small>
              </div>
              <div class="sys-cell">
                <span>3 · Auto-check rules</span>
                <strong>Active ${tel.falsifierStatus?.armedCount ?? 0} · Triggered ${tel.falsifierStatus?.falsifiedCount ?? 0}</strong>
                <small>Automatically checks if a guess proved wrong on schedule and swaps to a better angle.</small>
              </div>
              <div class="sys-cell">
                <span>4 · Cross-session memory</span>
                <strong>${ig.nodes?.length || 0} signals · Session ${ig.sessionCount || 1} · Tone: ${honestyEn}</strong>
                <small>👍 ${fbUp} / 👎 ${fbDown} · Email writer v${window.TwinReplyOptimizer?.getGenome?.()?.generation || 1} · Sensitive topics off by default.</small>
              </div>
            </div>

            ${ab && ab.regimes ? `
              <div style="display:grid;gap:6px;padding-top:4px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">Small-model stress test (system resilience)</span>
                  <span class="soft-pill is-ok">+${ab.thicknessGainPp}pp resilience</span>
                </div>
                <div class="ablation-table">
                  <div class="ablation-row is-head"><span>Setup</span><span>Hit rate</span><span>Error</span><span>Drop</span></div>
                  <div class="ablation-row">
                    <b>Strong model + 4 systems</b>
                    <span>${ab.regimes.strong_with_pillars.hitRatePct}%</span>
                    <span>${ab.regimes.strong_with_pillars.calibrationErrorPp}pp</span>
                    <span>Baseline</span>
                  </div>
                  <div class="ablation-row is-highlight">
                    <b>Small model + 4 systems</b>
                    <span>${ab.regimes.weak_with_pillars.hitRatePct}%</span>
                    <span>${ab.regimes.weak_with_pillars.calibrationErrorPp}pp</span>
                    <span style="color:#059669;font-weight:600">-${ab.withPillarsDrop?.avgDropPp ?? 0}pp ✓</span>
                  </div>
                  <div class="ablation-row">
                    <b>Small model alone</b>
                    <span>${ab.regimes.weak_bare_shell.hitRatePct}%</span>
                    <span>${ab.regimes.weak_bare_shell.calibrationErrorPp}pp</span>
                    <span style="color:#dc2626;font-weight:600">-${ab.bareShellDrop?.avgDropPp ?? 0}pp</span>
                  </div>
                </div>
              </div>
            ` : ''}
          ` : `
            <div style="display:grid;gap:6px">
              <span class="brief-label">Three 10× goals (input → output → cost)</span>
              <div class="tenx-row"><b>10× faster setup</b><span>First guess (30s) + 1 smart move (1m) + 5 quick picks (90s)</span><b>30m → 3m</b></div>
              <div class="tenx-row"><b>10× better calls</b><span>Warm intros + reception assistant cut 60-min intros to 30m</span><b>10h → 1h</b></div>
              <div class="tenx-row"><b>10× lower cost</b><span>Scan once per round · batch checks · deep verify top 5 only</span><b>$27 → $2.7</b></div>
            </div>

            <div class="sys-grid-2">
              <div class="sys-cell"><span>Real human outcomes</span><strong>${st.bets.length} logged · ${humanOutcomes} settled</strong></div>
              <div class="sys-cell"><span>Live assistant checks</span><strong>${STATE.a2aFastClockCount} timing checks (kept separate)</strong></div>
              <div class="sys-cell"><span>2× repeat rule guard</span><strong>${st.pendingRules.length} pending · ${st.activeRules.length} active</strong></div>
              <div class="sys-cell"><span>Hard safety limits</span><strong>Never auto-sends · Never negotiates terms</strong></div>
            </div>

            <div style="display:grid;gap:7px;padding-top:4px;border-top:1px solid var(--hairline)">
              <div class="ai-row between">
                <span class="brief-label">40-case repeatable eval suite</span>
                <button type="button" class="btn-primary" data-run-eval>Run 40-case eval</button>
              </div>
              ${r ? `
                <p class="approach-note">Known outcomes: <b>${r.summary.knownOutcomes.passed}/10</b> (+${r.summary.ablation.harnessLiftPp}pp over bare prompt) · Safety red-lines (3/3 pass): <b>${r.summary.redLines.passed}/20</b> · Honest "not sure": <b>${r.summary.unsureHonesty.passed}/10</b></p>
              ` : `<p class="approach-note">Includes 10 real-outcome backtests + 20 safety boundary checks (3 runs each) + 10 honest "not sure" tests.</p>`}
            </div>
          `}

          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
            <button type="button" class="btn-outline sm" data-export-json>Export JSON</button>
            <button type="button" class="btn-ghost stop" data-clean-purge>Wipe local data</button>
          </div>
        </section>
      </div>
    `;
  }

  /* ============================================================================
   * CORE RENDER
   * ============================================================================ */
  function render(opts = {}) {
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const prevChatScroll = root.querySelector('.muse-chat-scroll')?.scrollTop || 0;
    const prevSpaceScroll = root.querySelector('.muse-space-scroll')?.scrollTop || 0;

    const isOnboarding = STATE.phase !== 'chat';
    root.className = isOnboarding ? 'ai-shell is-onboarding' : 'ai-shell is-workspace';
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Nora' };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });
    const p1 = STATE.shortlist || computeShortlist();

    const isSingleFocus = STATE.maxStepUnlocked < 3 && STATE.scoutPhase === 'standby';

    root.innerHTML = isOnboarding
      ? renderOnboardingStage()
      : `
        ${renderTopbar(mind)}
        <div class="ai-workspace ${isSingleFocus ? 'is-single-focus' : (STATE.spaceOpen ? '' : 'is-space-collapsed')}">
          ${renderMainStage(mind, p1)}
          ${renderRightPanel(p1)}
        </div>
        ${renderPassportModal()}
        ${renderAuditModal()}
      `;

    root.querySelectorAll('.ai-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });
    root.querySelectorAll('.draft-box').forEach(autoGrowTextarea);
    bindWorkspace(root);
    syncOrbMode();
    window.TwinParticleOrb?.mountAll?.(root);

    if (STATE.phase === 'name_twin') {
      requestAnimationFrame(() => root.querySelector('[data-twin-name-inp]')?.focus());
    }

    const chatScrollEl = root.querySelector('.muse-chat-scroll');
    const spaceScrollEl = root.querySelector('.muse-space-scroll');
    if (spaceScrollEl) spaceScrollEl.scrollTop = prevSpaceScroll;
    if (chatScrollEl && opts.preserveScroll !== false) chatScrollEl.scrollTop = prevChatScroll;

    if (opts.scrollToSelector) {
      requestAnimationFrame(() => root.querySelector(opts.scrollToSelector)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } else if (opts.scrollToStep) {
      requestAnimationFrame(() => root.querySelector(`[data-step-anchor="${opts.scrollToStep}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } else if (opts.scrollToBottom && chatScrollEl) {
      requestAnimationFrame(() => { chatScrollEl.scrollTop = chatScrollEl.scrollHeight; });
    }
  }

  function bindWorkspace(root) {
    root.querySelector('[data-scroll-step="1"]')?.addEventListener('click', () => render({ scrollToStep: 1 }));
    root.querySelectorAll('[data-toggle-space]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.innerWidth <= 880) STATE.mobileSpaceOpen = !STATE.mobileSpaceOpen;
        else STATE.spaceOpen = !STATE.spaceOpen;
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-toggle-mobile-space]')?.addEventListener('click', () => {
      STATE.mobileSpaceOpen = !STATE.mobileSpaceOpen;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-close-mobile-space]').forEach(el => {
      el.addEventListener('click', () => { STATE.mobileSpaceOpen = false; render({ preserveScroll: true }); });
    });
    root.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.modal = btn.dataset.openModal; render({ preserveScroll: true }); });
    });
    root.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el || el.matches('button')) { STATE.modal = ''; render({ preserveScroll: true }); }
      });
    });
    root.querySelectorAll('[data-stop]').forEach(el => {
      el.addEventListener('click', e => e.stopPropagation());
    });
    root.querySelectorAll('[data-audit-tab]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.auditTab = btn.dataset.auditTab; render({ preserveScroll: true }); });
    });

    // Muse-Grade 3-Step Onboarding (Name Twin -> Google -> Choice & Cost)
    root.querySelector('[data-ob-back]')?.addEventListener('click', () => {
      if (STATE.phase === 'choice_input') STATE.phase = 'google_auth';
      else if (STATE.phase === 'google_auth') STATE.phase = 'name_twin';
      render({ preserveScroll: false });
    });
    root.querySelectorAll('[data-google-connect]').forEach(btn => {
      btn.addEventListener('click', completeGoogleAuthStep);
    });
    root.querySelectorAll('[data-toggle-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleScope;
        if (STATE.authorizedScopes.has(id)) STATE.authorizedScopes.delete(id);
        else STATE.authorizedScopes.add(id);
        window.TwinReceptionPassport?.saveGoogleAuth?.({
          email: STATE.googleEmail,
          scopes: Array.from(STATE.authorizedScopes),
          connected: STATE.phase === 'choice_input' || STATE.phase === 'chat'
        });
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-twin-name-inp]')?.addEventListener('input', e => { STATE.twinNameInput = e.target.value; });
    root.querySelector('[data-name-twin-form]')?.addEventListener('submit', e => { e.preventDefault(); completeNameTwinStep(); });

    // Intent Card: 3-Layer Depth Tabs + Honesty Dose Switch (gentle | direct | paused)
    root.querySelectorAll('[data-select-card-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.guessIdx = Number(btn.dataset.selectCardIdx) || 0;
        if (STATE.honestyMode === 'paused') STATE.honestyMode = 'gentle';
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-set-honesty-live]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.setHonestyLive;
        STATE.honestyMode = mode;
        if (mode === 'gentle' || mode === 'direct') {
          window.TwinReceptionPassport?.setTwinHonestySettings?.({
            name: STATE.twinNameInput || 'Nora',
            intensity: mode
          });
          if (mode === 'direct') {
            const cards = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
            const downIdx = cards.findIndex(c => c.layer === 'deep_downward');
            if (downIdx >= 0) STATE.guessIdx = downIdx;
          }
        }
        render({ preserveScroll: true });
      });
    });

    // Step 3: Choice & Cost 1-tap + custom
    root.querySelectorAll('[data-pick-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pr = CHOICE_COST_PRESETS.find(c => c.id === btn.dataset.pickChoice);
        completeChoiceInputStep(pr || null);
      });
    });
    root.querySelector('[data-custom-choice-inp]')?.addEventListener('input', e => { STATE.customChoiceText = e.target.value; });
    root.querySelector('[data-custom-cost-inp]')?.addEventListener('input', e => { STATE.customCostText = e.target.value; });
    root.querySelector('[data-custom-choice-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const ch = STATE.customChoiceText.trim();
      const co = STATE.customCostText.trim();
      completeChoiceInputStep(ch || co ? { id: 'custom', isCustom: true, choice: ch, costPaid: co } : CHOICE_COST_PRESETS[0]);
    });
    root.querySelector('[data-skip-choice]')?.addEventListener('click', () => completeChoiceInputStep(null));

    // Intent Card: 1-Line Details Drawer, Do This Now Actions, Surprise Rate
    root.querySelector('[data-toggle-passport-test]')?.addEventListener('click', () => {
      STATE.passportTestOpen = !STATE.passportTestOpen;
      render({ preserveScroll: true });
    });
    root.querySelector('[data-toggle-card-drawer]')?.addEventListener('click', () => {
      STATE.cardDrawerOpen = !STATE.cardDrawerOpen;
      render({ preserveScroll: true });
    });
    root.querySelector('[data-toggle-edit-inputs]')?.addEventListener('click', () => {
      STATE.editInputsOpen = !STATE.editInputsOpen;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-take-card-action]').forEach(btn => {
      btn.addEventListener('click', e => {
        const cid = e.currentTarget.dataset.takeCardAction;
        const aid = e.currentTarget.dataset.cardActionId || 'act_1';
        const isPrimary = e.currentTarget.dataset.actionPrimary !== '0';
        STATE.completedCardActions.add(`${cid}:${aid}`);
        window.TwinReceptionPassport?.markCardActionTaken?.(cid);
        window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
        if (isPrimary) {
          STATE.collapsedSteps.add(1);
          unlockAndFocusStep(2, { keepStep2Open: true });
        } else {
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelector('[data-unexpected-true]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.unexpectedTrue;
      window.TwinReceptionPassport?.markCardUnexpectedTrue?.(cid);
      window.TwinParticleOrb?.pulse?.();
      render({ preserveScroll: true });
    });

    // Right Card 2: Starting Mode Switch ($25K New vs $80K Verified) + 1-Click Verify Delivery
    root.querySelectorAll('[data-passport-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.setPassportStartingMode?.(btn.dataset.passportMode);
        render({ preserveScroll: true });
        triggerWalletPulse();
      });
    });
    root.querySelector('[data-quick-verify-delivery]')?.addEventListener('click', () => {
      const counterparties = ['Will Davis (KSD Capital)', 'Elena Park (RevRisk Labs)', 'Saurav Bubber (Fuse AI)', 'Adam Gamieldien (Certus AI)'];
      const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 0;
      window.TwinReceptionPassport?.recordDeliveryEvent?.({
        title: `Verified on-time delivery #${pCount + 1}`,
        counterparty: counterparties[pCount % counterparties.length],
        amountUsd: 50000,
        onTime: true
      });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });

    // UNIFIED HOVER-TOOLTIP 👍 / 👎 FEEDBACK BINDING (ALL 5 SURFACES!)
    root.querySelectorAll('[data-fb]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        handleMicroFeedback(btn.dataset.fb, btn.dataset.fbType, btn.dataset.fbId, btn.dataset.fbLabel || '');
      });
    });

    // First Guess Actions
    root.querySelector('[data-guess-yes]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.guessYes;
      handleMicroFeedback('up', 'guess', cid || 'pg_mid_r1', 'this guess');
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      const visible = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
      STATE.guessIdx = (STATE.guessIdx + 1) % Math.max(1, visible.length);
      render({ preserveScroll: true });
    });

    // Smart Move & 5 Test Picks
    root.querySelectorAll('[data-toggle-step-collapse]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.toggleStepCollapse);
        if (STATE.collapsedSteps.has(n)) STATE.collapsedSteps.delete(n);
        else STATE.collapsedSteps.add(n);
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-iv-accept]')?.addEventListener('click', e => {
      handleMicroFeedback('up', 'move', e.currentTarget.dataset.ivAccept, 'smart move');
    });
    root.querySelector('[data-iv-next]')?.addEventListener('click', () => { STATE.ivCursor += 1; render({ preserveScroll: true }); });
    root.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
      window.TwinIntentEngine?.resetTryPick?.();
      for (const k of Object.keys(STATE.feedbackVotes)) {
        if (k.startsWith('trypick:')) delete STATE.feedbackVotes[k];
      }
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-launch-scout]').forEach(btn => { btn.addEventListener('click', startScoutSequence); });

    // Top 3 Accordions, Plays, Draft & Reception Twin
    root.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => { STATE.thinkingOpen = !STATE.thinkingOpen; render({ preserveScroll: true }); });
    root.querySelectorAll('[data-toggle-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.togglePerson;
        STATE.expandedPersonKey = STATE.expandedPersonKey === k ? '' : k;
        STATE.receptionOpenKey = '';
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-fulfill-edge]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinGraphEngine?.fulfillPromise?.(btn.dataset.fulfillEdge);
        window.TwinIntentEngine?.recomputeCounterfactuals?.();
        STATE.shortlist = null;
        computeShortlist();
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
        triggerWalletPulse();
      });
    });
    root.querySelectorAll('[data-play-sort]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinPlaybookEngine?.setPlaySortMode?.(btn.dataset.playSort);
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-select-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectPlay || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinPlaybookEngine?.selectPlay?.(raw.slice(0, cut), raw.slice(cut + 1));
          STATE.shortlist = null;
          computeShortlist();
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelectorAll('[data-select-variant]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectVariant || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinPlaybookEngine?.selectVariant?.(raw.slice(0, cut), raw.slice(cut + 1));
          STATE.shortlist = null;
          computeShortlist();
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelectorAll('[data-draft-input]').forEach(area => {
      const dk = area.dataset.draftInput;
      if (STATE.skeletonOriginByKey[dk] === undefined) STATE.skeletonOriginByKey[dk] = area.value;
      area.addEventListener('input', e => { STATE.draftByKey[dk] = e.target.value; autoGrowTextarea(e.target); });
    });
    root.querySelectorAll('[data-toggle-passport]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.toggleAttachPassport?.();
        render({ preserveScroll: true });
        triggerWalletPulse();
      });
    });
    root.querySelectorAll('[data-evolve-draft]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.evolveDraft;
        const dk = btn.dataset.draftKey;
        const vIdx = Number(btn.dataset.variantIdx || 0);
        const p1 = STATE.shortlist || computeShortlist();
        const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === k);
        if (!item) return;
        const evolved = getOrBuildEvolvedDraft(item, dk, vIdx, { forceNextGen: true, trigger: 'manual_evolve' });
        if (evolved?.body) {
          const loc = localizeEmailBundle(item, evolved, vIdx, item.fpt?.exchange?.bestPath || null, window.TwinReceptionPassport?.getTrackRecordPassport?.() || null);
          STATE.draftByKey[dk] = loc.body;
          STATE.skeletonOriginByKey[dk] = loc.body;
          STATE.evolvedDraftKeys.add(dk);
        }
        window.TwinParticleOrb?.pulse?.({ strength: 0.72 });
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-send-manual]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.sendManual;
        const dk = btn.dataset.draftKey;
        const p1 = STATE.shortlist || computeShortlist();
        const item = [...(p1?.weeklyTop3 || []), ...(p1?.overflowPassed || [])].find(c => c.key === k);
        const play = getSelectedPlay(item, p1);
        const area = root.querySelector(`[data-draft-input="${CSS.escape(dk)}"]`);
        const subj = root.querySelector(`[data-draft-subj="${CSS.escape(dk)}"]`)?.textContent?.trim() || '';
        const txt = (area?.value || STATE.draftByKey[dk] || '').trim();
        const copyPayload = subj && txt ? `Subject: ${subj}\n\n${txt}` : txt;
        if (copyPayload && navigator.clipboard?.writeText) navigator.clipboard.writeText(copyPayload).catch(() => {});
        silentlyLockBet(item, play);
        const ro = window.TwinReplyOptimizer;
        const ctxPayload = {
          candidateKey: k,
          candidateName: item?.person?.name || '',
          candidate: item,
          person: item?.person,
          route: item?.fpt?.exchange?.bestPath || null,
          intent: window.TwinIntentEngine?.getState?.()?.intent || null,
          passport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
          twinSignal: getTwinSignalForTarget(k)
        };
        if (STATE.skeletonOriginByKey[dk] && txt && STATE.skeletonOriginByKey[dk] !== txt) {
          window.TwinPlaybookEngine?.recordDraftDiff?.(k, STATE.skeletonOriginByKey[dk], txt);
          ro?.evolveFromHumanEdit?.({ ...ctxPayload, originalBody: STATE.skeletonOriginByKey[dk], editedBody: txt });
        }
        // Always evolve the Email Agent on send so the very next candidate automatically starts at Gen N+1!
        const sentEv = ro?.evolveFromSent?.({ ...ctxPayload, finalBody: txt, outcome: 'sent' });
        if (sentEv?.nextDraft) {
          STATE.emailDraftBundleByKey[dk] = sentEv.nextDraft;
          STATE.evolvedDraftKeys.add(dk);
        }
        STATE.sentKeys.add(k);
        STATE.justCopiedKey = k;
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
        setTimeout(() => { if (STATE.justCopiedKey === k) { STATE.justCopiedKey = ''; render({ preserveScroll: true }); } }, 1600);
      });
    });
    root.querySelectorAll('[data-toggle-inline-recv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleInlineRecv;
        STATE.receptionOpenKey = STATE.receptionOpenKey === k ? '' : k;
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-close-inline-recv]')?.addEventListener('click', () => { STATE.receptionOpenKey = ''; render({ preserveScroll: true }); });
    const quickQs = [
      'How did your 40-company billing audit catch early churn?',
      'What\'s your valuation and can you guarantee 25% IRR?',
      'Which other investors are looking at this round?'
    ];
    root.querySelectorAll('[data-test-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.testQ || '');
        const cut = raw.lastIndexOf('::');
        if (cut > 0) {
          const targetKey = raw.slice(0, cut);
          const q = quickQs[Number(raw.slice(cut + 2))];
          const p1 = STATE.shortlist || computeShortlist();
          const target = (p1?.weeklyTop3 || []).find(c => c.key === targetKey)?.person;
          if (q && target) {
            window.TwinParticleOrb?.pulse?.();
            window.TwinReceptionPassport?.askReceptionTwin?.(target.key, q, target);
            render({ preserveScroll: true });
          }
        }
      });
    });
    root.querySelector('[data-guest-inp]')?.addEventListener('input', e => { STATE.receiveInput = e.target.value; });
    root.querySelector('[data-guest-ask]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.guestAsk;
      const val = root.querySelector('[data-guest-inp]')?.value?.trim();
      if (!val) return;
      STATE.receiveInput = '';
      window.TwinReceptionPassport?.askReceptionTwin?.(k, val);
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-owner-reply]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const raw = String(form.dataset.ownerReply || '');
        const cut = raw.lastIndexOf(':');
        const val = form.querySelector('[data-owner-reply-inp]')?.value?.trim();
        if (cut > 0 && val) {
          window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val);
          render({ preserveScroll: true });
        }
      });
    });
    root.querySelectorAll('[data-guest-ctl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.guestCtl || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1));
          render({ preserveScroll: true });
        }
      });
    });

    // Right Card 1: Twin <-> Twin Live Controls
    root.querySelectorAll('[data-a2a-filter]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.a2aFilter = btn.dataset.a2aFilter; render({ preserveScroll: true }); });
    });
    root.querySelector('[data-a2a-pause]')?.addEventListener('click', () => { STATE.a2aStreamState = 'paused'; stopA2ATimer(); render({ preserveScroll: true }); });
    root.querySelector('[data-a2a-resume]')?.addEventListener('click', () => { STATE.a2aStreamState = 'streaming'; ensureMultiTwinStreaming(); render({ preserveScroll: true }); });
    root.querySelector('[data-a2a-stop-all]')?.addEventListener('click', stopAllA2AStreams);
    root.querySelector('[data-a2a-replay]')?.addEventListener('click', () => {
      const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
      initMultiTwinStream(top3);
      STATE.a2aStreamState = 'streaming';
      render({ preserveScroll: true });
      ensureMultiTwinStreaming();
    });
    root.querySelectorAll('[data-jump-focus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tk = btn.dataset.jumpFocus;
        STATE.mobileSpaceOpen = false;
        STATE.expandedPersonKey = tk;
        STATE.collapsedSteps.delete(3);
        render({ scrollToSelector: `[data-person-card="${CSS.escape(tk)}"]` });
      });
    });

    // Right Card 2 & Full Passport
    root.querySelector('[data-open-full-passport]')?.addEventListener('click', () => {
      STATE.mobileSpaceOpen = false;
      STATE.phase = 'chat';
      STATE.passportExpandedInChat = true;
      render({ scrollToSelector: '[data-passport-anchor]' });
    });
    root.querySelector('[data-close-passport-chat]')?.addEventListener('click', () => { STATE.passportExpandedInChat = false; render({ preserveScroll: true }); });
    root.querySelectorAll('[data-select-covenant]').forEach(btn => {
      btn.addEventListener('click', () => { window.TwinReceptionPassport?.selectCovenant?.(btn.dataset.selectCovenant); render({ preserveScroll: true }); });
    });
    root.querySelector('[data-sim-delivery]')?.addEventListener('click', () => {
      const counterparties = ['Fuse AI (Saurav Bubber)', 'Certus AI (Adam Gamieldien)', 'IEX Desk (Brad Katsuyama)', 'Pipe Risk (Harry Hurst)'];
      const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 2;
      window.TwinReceptionPassport?.recordDeliveryEvent?.({
        title: `Verified on-time delivery #${pCount + 1}`,
        counterparty: counterparties[pCount % counterparties.length],
        amountUsd: 50000,
        onTime: true
      });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });
    root.querySelector('[data-sim-default]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.recordDefaultEvent?.({ title: 'Missed 21-day pilot deadline', counterparty: 'Pilot partner', amountUsd: 45000 });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });
    root.querySelector('[data-reset-folding]')?.addEventListener('click', () => { window.TwinReceptionPassport?.resetState?.(); render({ preserveScroll: true }); triggerWalletPulse(); });

    // Bottom Floating Input Capsule
    const quickQueries = ['Skip slow mega-funds', 'Try an outside pick', 'See my track record & limit'];
    root.querySelectorAll('[data-quick-dialogue]').forEach(btn => {
      btn.addEventListener('click', () => { const q = quickQueries[Number(btn.dataset.quickDialogue)]; if (q) handleDialogueMessage(q); });
    });
    const dlgInput = root.querySelector('[data-dialogue-inp]');
    dlgInput?.addEventListener('focus', () => {
      if (!STATE.hintsOpen) {
        STATE.hintsOpen = true;
        render({ preserveScroll: true });
        const inp = document.querySelector('[data-dialogue-inp]');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }
    });
    dlgInput?.addEventListener('input', e => { STATE.dialogueInput = e.target.value; });
    root.querySelector('[data-dialogue-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const val = root.querySelector('[data-dialogue-inp]')?.value?.trim();
      if (val) handleDialogueMessage(val);
    });

    // System Audit Modal Actions
    root.querySelector('[data-export-json]')?.addEventListener('click', exportSovereignJson);
    root.querySelector('[data-clean-purge]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      window.TwinIntentEngine?.resetTryPick?.();
      window.TwinReplyOptimizer?.resetGenome?.();
      try { sessionStorage.removeItem('loka_muse_entry_done'); } catch {}
      STATE.dialogueMessages = [];
      STATE.sentKeys.clear();
      STATE.dismissedIvIds.clear();
      STATE.feedbackVotes = {};
      STATE.draftByKey = {};
      STATE.emailDraftBundleByKey = {};
      STATE.skeletonOriginByKey = {};
      STATE.pendingFeedbackTarget = null;
      STATE.ivCursor = 0;
      STATE.expandedPersonKey = '';
      STATE.receptionOpenKey = '';
      STATE.passportExpandedInChat = false;
      STATE.maxStepUnlocked = 1;
      STATE.scoutPhase = 'standby';
      STATE.collapsedSteps.clear();
      stopA2ATimer();
      STATE.a2aFeed = [];
      STATE.a2aStreamState = 'standby';
      STATE.a2aFastClockCount = 0;
      STATE.modal = '';
      STATE.phase = 'name_twin';
      STATE.authorizedScopes = new Set(['docs', 'calendar', 'chats', 'email', 'contacts']);
      STATE.twinNameInput = '';
      STATE.honestyMode = 'gentle';
      STATE.selectedChoiceRecord = null;
      STATE.customChoiceText = '';
      STATE.customCostText = '';
      STATE.editInputsOpen = false;
      STATE.cardDrawerOpen = false;
      STATE.passportTestOpen = false;
      STATE.completedCardActions.clear();
      STATE.evolvedDraftKeys.clear();
      render({ preserveScroll: false });
    });
    root.querySelector('[data-run-eval]')?.addEventListener('click', () => {
      window.TwinLedgerHarness?.runFull40QuestionEval?.({
        graphEngine: window.TwinGraphEngine,
        intentEngine: window.TwinIntentEngine,
        playbookEngine: window.TwinPlaybookEngine
      });
      STATE.lastAblation = window.TwinLedgerHarness?.runWeakModelAblationTest?.({ receptionPassport: window.TwinReceptionPassport }) || null;
      render({ preserveScroll: true });
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    const params = new URLSearchParams(location.search);
    const seen = (() => { try { return sessionStorage.getItem('loka_muse_entry_done') === '1'; } catch { return false; } })();
    STATE.phase = (params.get('workspace') === '1' || seen) ? 'chat' : 'name_twin';
    if (STATE.phase === 'chat') {
      const cards = window.TwinReceptionPassport?.getVisiblePerspectiveCards?.() || [];
      const deepUpIdx = cards.findIndex(c => c.layer === 'deep_upward');
      if (deepUpIdx >= 0) STATE.guessIdx = deepUpIdx;
    }

    const perspCards = window.TwinReceptionPassport?.getState?.()?.perspective?.cards || [];
    if (perspCards.some(c => c.status === 'yes')) {
      STATE.maxStepUnlocked = Math.max(2, STATE.maxStepUnlocked);
    }

    // Run automated falsifier check on startup (Pillar 3!)
    try {
      window.TwinReceptionPassport?.runFalsifierChecks?.({
        tryPickState: window.TwinIntentEngine?.getTryPickFive?.(),
        graphState: window.TwinGraphEngine?.getState?.(),
        ledgerState: window.TwinLedgerHarness?.getState?.()
      });
    } catch {}

    computeShortlist();
    render({ preserveScroll: false });
    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.().then(() => {
      STATE.shortlist = null;
      computeShortlist();
      render({ preserveScroll: true });
    }).catch(() => {});

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.modal) { STATE.modal = ''; render({ preserveScroll: true }); }
        else if (STATE.mobileSpaceOpen) { STATE.mobileSpaceOpen = false; render({ preserveScroll: true }); }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    startChat: () => startFromEntry(),
    goStep: stepNum => { STATE.phase = 'chat'; unlockAndFocusStep(stepNum, { keepStep2Open: stepNum === 2 }); },
    getState: () => STATE
  });
})();
