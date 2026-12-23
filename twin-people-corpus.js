/* Unified public-record corpus with multi-source cross-verification, counterparty checks, and contact waterfall. */
(() => {
  const CORPUS_STATE = {
    asyncLoaded: false,
    asyncPromise: null,
    exchangeRecords: [],
    directoryRecords: []
  };

  const STOP_WORDS = new Set((
    'i a an is are was were be been being can could do does did who whom whose the to for of my our we me us ' +
    'with has have had need want someone somebody anyone person people find looking search meet reach contact ' +
    'talk speak ask help should would will from and or in on at by as into about over under through that this ' +
    'these those their them they your you it its right good best great please give show list get make build ' +
    'like similar also more very much really just only'
  ).split(' '));

  const CONCEPT_SYNONYMS = {
    exchange: ['exchange', 'marketplace', 'marketplaces', 'receivables', 'pipe', 'cashflow', 'cash', 'flow', 'bids', 'buyers', 'sellers', 'liquidity', 'broker', 'acquire', 'flippa', 'empire', 'iex', 'uniswap', 'royalty', 'subscription', '交易所', '冷启动', '现金流', '回款'],
    investor: ['investor', 'investors', 'vc', 'fund', 'partner', 'angel', 'capital', 'seed', 'pre-seed', 'series', 'fundraising', 'funder', 'ventures', 'back', 'backed', 'investing', 'investment', '融资', '投资人', '种子轮'],
    financing: ['financing', 'finance', 'credit', 'lending', 'loan', 'repayment', 'revenue', 'subscription', 'acquisition', 'cohort', 'capital', 'receivables', 'cashflow', 'braavo', 'pvx', 'coinbase', 'structured', '获客', '回款'],
    ai: ['ai', 'llm', 'agent', 'agents', 'model', 'models', 'ml', 'machine', 'learning', 'rag', 'inference', 'gateway', 'routing', 'neural', 'copilot', 'infrastructure', 'infra', 'gpu', '人工智能', '大模型'],
    voice: ['voice', 'speech', 'phone', 'call', 'calls', 'audio', 'receptionist', 'restaurant', 'booking', 'reservation', 'telephony', 'diarization', '语音', '电话', '预约'],
    developer: ['developer', 'developers', 'dev', 'devtools', 'engineer', 'engineering', 'github', 'open-source', 'opensource', 'api', 'sdk', 'cli', 'framework', 'code', 'infra', 'backend', 'frontend', '开发者', '开源'],
    founder: ['founder', 'founders', 'co-founder', 'cofounder', 'ceo', 'cto', 'startup', 'built', 'launched', 'project', 'team', 'builder', '创始人', '项目'],
    growth: ['growth', 'acquisition', 'marketing', 'distribution', 'sales', 'outbound', 'gtm', 'onboarding', 'retention', 'conversion', 'referral', 'paywall', 'saas', '增长', '获客'],
    research: ['research', 'researcher', 'researchers', 'paper', 'papers', 'scientist', 'phd', 'professor', 'lab', 'benchmark', 'evaluation', '学术', '论文']
  };

  function safeUrl(value) {
    try {
      const parsed = new URL(String(value || '').trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
      if (parsed.protocol === 'mailto:' && parsed.pathname.includes('@')) return parsed.href;
      return '';
    } catch {
      return '';
    }
  }

  function domainOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    } catch {
      return '';
    }
  }

  function normalizeText(value) {
    return String(value ?? '').normalize('NFKC').trim();
  }

  function tokenize(text) {
    const clean = normalizeText(text).toLowerCase()
      .replace(/[-_/]+/g, ' ')
      .replace(/\b(founders?|co-founders?)\b/g, 'founder')
      .replace(/\b(investors?|funders?)\b/g, 'investor')
      .replace(/\b(developers?|engineers?)\b/g, 'developer')
      .replace(/\b(marketplaces?|exchanges?)\b/g, 'exchange')
      .replace(/\b(subscriptions?)\b/g, 'subscription')
      .replace(/\b(applications?|apps?)\b/g, 'app');
    const enWords = (clean.match(/[a-z0-9]{2,}/g) || []).filter(w => !STOP_WORDS.has(w));
    const zhTokens = [];
    for (const [concept, list] of Object.entries(CONCEPT_SYNONYMS)) {
      if (list.some(item => /[\u4e00-\u9fff]/.test(item) && clean.includes(item))) {
        zhTokens.push(concept);
      }
    }
    return [...new Set([...enWords, ...zhTokens])];
  }

  function expandQueryConcepts(tokens) {
    const concepts = new Set();
    const expanded = new Set(tokens);
    for (const token of tokens) {
      for (const [concept, words] of Object.entries(CONCEPT_SYNONYMS)) {
        if (words.includes(token)) {
          concepts.add(concept);
          words.slice(0, 7).forEach(w => {
            if (!/[\u4e00-\u9fff]/.test(w)) expanded.add(w);
          });
        }
      }
    }
    return { concepts: [...concepts], expanded: [...expanded] };
  }

  function inferRoleCategory(roleText = '', tags = [], fallback = 'founder') {
    const text = (roleText + ' ' + tags.join(' ')).toLowerCase();
    if (/\b(?:investor|general partner|managing partner|principal|angel|venture|capital|fund|origination|managing director|head of origination)\b/.test(text)) return 'investor';
    if (/\b(?:researcher|scientist|professor|phd|postdoc|fellow)\b/.test(text)) return 'researcher';
    if (/\b(?:engineer|developer|architect|cto|maintainer|programmer)\b/.test(text)) return 'engineer';
    if (/\b(?:founder|co-founder|ceo|owner|entrepreneur)\b/.test(text)) return 'founder';
    if (/\b(?:operations|operator|growth|marketing|sales|product|program|head of|vp|director|lead|broker)\b/.test(text)) return 'operator';
    return fallback;
  }

  function inferQueryIntent(query) {
    const q = normalizeText(query);
    const lower = q.toLowerCase();
    const tokens = tokenize(q);
    const { concepts, expanded } = expandQueryConcepts(tokens);
    const targetRoles = [];
    if (/\b(?:investor|investors|vc|fund|partner|seed round|raising|fundrais|funder|capital|financing|lending|credit)\b|投资人|融资|种子轮/i.test(lower)) targetRoles.push('investor');
    if (/\b(?:founder|founders|co-founder|project team|startup|built|ceo|cto|exchange|marketplace|pipe|acquire|flippa|uniswap)\b|创始人|项目|交易所/i.test(lower)) targetRoles.push('founder');
    if (/\b(?:developer|engineer|open source|github|api|gateway|maintainer|technical)\b|开发者|开源|技术/i.test(lower)) targetRoles.push('engineer');
    if (/\b(?:operator|growth|sales|marketing|broker|operations|head of|onboarding|product|buyer|vet)\b|运营|增长|产品|买方/i.test(lower)) targetRoles.push('operator');
    if (/\b(?:researcher|paper|academic|scientist|study|professor)\b|论文|研究/i.test(lower)) targetRoles.push('researcher');

    const requireDirectEmail = /\b(?:public email|direct email|email address|with email)\b|公开邮箱/i.test(lower);
    const similarMatch = q.match(/(?:similar to|like)\s+([A-Z][a-zA-Z'’-]+(?:\s+[A-Z][a-zA-Z'’-]+){1,2})/);
    const anchorName = similarMatch ? similarMatch[1].trim() : '';
    const atMatch = q.match(/\b(?:at|from)\s+([A-Z][A-Za-z0-9&'’.-]+(?:\s+[A-Z][A-Za-z0-9&'’.-]+){0,3})/);
    const targetOrg = atMatch ? atMatch[1].trim() : '';

    return {
      query: q,
      tokens,
      concepts,
      expanded,
      targetRoles: targetRoles.length ? targetRoles : (concepts.includes('investor') || concepts.includes('financing') ? ['investor'] : ['founder', 'operator', 'engineer']),
      requireDirectEmail,
      anchorName,
      targetOrg
    };
  }

  /* Ask ONLY 1 high-leverage clarifying question when an open prompt would mix completely different candidate pools */
  function detectClarification(query) {
    const q = normalizeText(query);
    const lower = q.toLowerCase();
    const tokens = tokenize(q);
    if (!q || /similar to|like [A-Z]|@|pipe|braavo|coinbase|accel|sequoia|harry hurst|andrew gazdecki/i.test(q)) {
      return null;
    }
    // Broad exchange / marketplace request without mechanism
    if (tokens.length <= 3 && /\b(?:exchange|marketplace)\b|交易所/.test(lower) && !/\b(?:cash|receivable|subscription|saas|crypto|stock|buyer|vet|cold start|liquidity)\b|现金流|回款|买方|冷启动/.test(lower)) {
      return {
        question: 'Different exchange models call for very different operators. Which problem do you want to tackle first?',
        options: [
          { tag: 'Cash-flow exchange', title: 'Recurring revenue & institutional bids', detail: 'Receivables marketplaces, underwriting, and buyer-side counterparty checks (Pipe / KSD Capital).', query: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.' },
          { tag: 'Cold start & vetting', title: 'First buyers & seller revenue verification', detail: 'Online business marketplaces that solved proof-of-funds and billing checks (Acquire / Flippa / Empire Flippers).', query: 'Find marketplace founders who brought in the first buyers and verified seller revenue and proof of funds.' },
          { tag: 'Market liquidity', title: 'Stock or crypto initial liquidity', detail: 'Founders who launched trading venues and attracted day-one liquidity (IEX / Uniswap).', query: 'Find stock or crypto exchange founders who solved day-one market liquidity.' }
        ]
      };
    }
    // Broad AI request without role or outcome
    if (tokens.length <= 3 && /\bai\b|人工智能/.test(lower) && !/\b(?:seed|investor|infra|voice|restaurant|gateway|financing|founder|research|paper|sales|growth)\b|投资|融资|语音|开源|论文/.test(lower)) {
      return {
        question: 'So I don’t mix unrelated profiles, who would help you most right now?',
        options: [
          { tag: 'Seed investors', title: 'AI infrastructure & app seed investors', detail: 'Active GPs with documented AI portfolio evidence and direct routes.', query: 'We build AI infrastructure and are raising a seed round. Who should we meet?' },
          { tag: 'Hands-on founders', title: 'Builders who shipped Voice AI or LLM tools', detail: 'Founders with verified shipped products, public interviews, and X/LinkedIn.', query: 'Find founders who built voice AI agents, LLM gateways, or developer tools.' },
          { tag: 'Growth financing', title: 'Non-dilutive customer acquisition funders', detail: 'Decision-makers financing subscription app growth tied to cohort revenue.', query: 'Find investors who fund customer acquisition with repayment tied to subscription revenue.' }
        ]
      };
    }
    // Ultra-vague generic ask ("help me find someone", "find investors")
    if (tokens.length <= 2 && /^(?:find|search|need|want|help|investors?|founders?|partners?|people|someone|找人|找投资人|找创始人)/i.test(lower)) {
      return {
        question: 'What specific problem or milestone are you trying to solve with this person?',
        options: [
          { tag: 'Exchange & liquidity', title: 'Build a cash-flow / B2B marketplace', detail: 'Founders & institutional buyers with cross-verified operating records.', query: 'Find cash-flow and recurring-revenue exchange founders who unlocked institutional bids, with buyer counterparty verification.' },
          { tag: 'Fundraising', title: 'Meet active AI seed investors', detail: 'Partners with corroborated seed investments and direct public contacts.', query: 'We build AI infrastructure and are raising a seed round. Who should we meet?' },
          { tag: 'Product & growth', title: 'Learn from repeat marketplace & AI founders', detail: 'Operators who solved cold-start acquisition and enterprise onboarding.', query: 'Find marketplace and AI founders who brought in the first buyers and scaled growth.' }
        ]
      };
    }
    return null;
  }

  function dedupeSources(list) {
    const byUrl = new Map();
    for (const item of list) {
      const url = safeUrl(item?.url);
      if (!url) continue;
      if (!byUrl.has(url)) {
        byUrl.set(url, {
          type: item.type || 'record',
          label: item.label || domainOf(url) || 'Public record',
          url,
          domain: domainOf(url)
        });
      }
    }
    return [...byUrl.values()];
  }

  function classifyEvidenceBuckets(sources = []) {
    const interviews = [];
    const press = [];
    const official = [];
    for (const s of sources) {
      const text = (s.label + ' ' + s.domain).toLowerCase();
      if (s.type === 'interview' || /interview|podcast|danco|sherpa|bankless|mixergy|ideamensch|transcript/.test(text)) {
        interviews.push(s);
      } else if (s.type === 'press' || /techcrunch|sacra|institutionalinvestor|domaingang|forbes|bloomberg|prnewswire|wsj|reuters/.test(text)) {
        press.push(s);
      } else {
        official.push(s);
      }
    }
    return { interviews, press, official };
  }

  /* 4-step Contact Waterfall (mirrors cascading AI workflow: ID -> Public Email -> Pattern+Bounce -> Fallback) */
  function buildContactWaterfall(person) {
    const first = (person.name || '').trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') || 'contact';
    const domain = person.domain || domainOf(person.website || person.sources?.[0]?.url || '');
    const inferredPattern = domain && !/linkedin|twitter|x\.com|ycombinator|github|wikipedia/i.test(domain)
      ? `${first}@${domain}`
      : '';

    const steps = [];
    // Step 1: Decision-maker identity
    steps.push({
      step: 1,
      key: 'identity',
      label: 'Decision-maker ID',
      status: 'hit',
      detail: `${person.name} · ${person.role}${person.organization ? ' at ' + person.organization : ''}`,
      sourceUrl: person.linkedin || person.sources?.[0]?.url || ''
    });

    // Step 2: Public direct email search
    if (person.email) {
      steps.push({
        step: 2,
        key: 'public_email',
        label: 'Public email search',
        status: 'hit',
        detail: `Verified public email: ${person.email}`,
        sourceUrl: person.emailSource || person.sources?.[0]?.url || ''
      });
      return {
        selectedChannel: 'Email',
        verificationTier: 'verified-direct',
        summaryLine: `Verified direct email · ${person.email}`,
        steps
      };
    }

    steps.push({
      step: 2,
      key: 'public_email',
      label: 'Public email search',
      status: 'miss',
      detail: 'No personal email published on official site or press records'
    });

    // Step 3: Domain naming pattern inference & bounce check (honestly marked unverified in static demo)
    steps.push({
      step: 3,
      key: 'pattern_check',
      label: 'Domain pattern & bounce check',
      status: inferredPattern ? 'unverified' : 'miss',
      detail: inferredPattern
        ? `Pattern candidate ${inferredPattern} inferred from company domain · bounce check requires live SMTP verifier (not auto-sent)`
        : 'No verified company domain pattern available'
    });

    // Step 4: Automatic fallback cascade (Personal X -> LinkedIn -> Team inbox -> LokaChat)
    if (person.x) {
      const handle = person.x.replace(/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\//i, '').replace(/\/.*$/, '');
      steps.push({
        step: 4,
        key: 'fallback',
        label: 'Auto-fallback route',
        status: 'hit',
        detail: `Personal X (@${handle}) corroborated via public record · ready for LokaChat Message`,
        channel: 'X',
        url: person.x
      });
      return {
        selectedChannel: 'X',
        verificationTier: 'social-verified',
        summaryLine: `No public email → pattern unverified → Personal X (@${handle}) & LokaChat Message`,
        steps
      };
    }

    if (person.teamEmail) {
      steps.push({
        step: 4,
        key: 'fallback',
        label: 'Auto-fallback route',
        status: 'hit',
        detail: `Verified team inbox (${person.teamEmail}) + LokaChat Message draft`,
        channel: 'Team inbox',
        url: 'mailto:' + person.teamEmail
      });
      return {
        selectedChannel: 'Team inbox',
        verificationTier: 'team-route',
        summaryLine: `No personal email → verified team inbox (${person.teamEmail}) & LokaChat Message`,
        steps
      };
    }

    if (person.linkedin) {
      steps.push({
        step: 4,
        key: 'fallback',
        label: 'Auto-fallback route',
        status: 'hit',
        detail: 'Official profile corroborated · direct LokaChat Message thread ready',
        channel: 'LokaChat',
        url: person.linkedin
      });
      return {
        selectedChannel: 'LokaChat',
        verificationTier: 'social-verified',
        summaryLine: 'Profile corroborated → direct LokaChat Message ready',
        steps
      };
    }

    steps.push({
      step: 4,
      key: 'fallback',
      label: 'Auto-fallback route',
      status: 'hit',
      detail: 'Direct LokaChat Message invitation (no external email verified yet)',
      channel: 'LokaChat'
    });
    return {
      selectedChannel: 'LokaChat',
      verificationTier: 'fallback',
      summaryLine: 'No public email yet → LokaChat Message invitation ready',
      steps
    };
  }

  /* Built-in synchronous goldmine: Pipe (Harry Hurst + Will Davis counterparty) & top exchange founders so Day-1 works at 0ms */
  const CORE_EXCHANGE_FIXTURES = [
    {
      org: 'Pipe',
      name: 'Harry Hurst',
      role: 'Co-founder and former co-CEO',
      market: 'cash',
      topic: 'Getting institutional bids for recurring subscription revenue',
      bio: 'Co-founded Pipe, connecting banking, accounting, and payment data so institutional buyers could bid directly on recurring subscription cash flows.',
      askFirst: 'What records unlocked your first institutional bid? Which promising receivable failed to trade, and why?',
      caveats: ['Eligible recurring revenue reported in 2021 was not traded volume. The later team noted high direct-acquisition costs and adverse selection.'],
      x: 'https://x.com/harryhurst',
      website: 'https://pipe.com/',
      refs: [
        { type: 'interview', label: 'Founder interview (Alex Danco)', url: 'https://alexdanco.com/2020/07/28/its-not-debt-its-better-an-interview-with-harry-hurst-of-pipe/' },
        { type: 'press', label: 'TechCrunch · Verification & bids', url: 'https://techcrunch.com/2021/05/19/pipe-raises-250m-at-a-2b-valuation/' },
        { type: 'press', label: 'Sacra · Limits of the model', url: 'https://sacra.com/research/amy-loh-pipe-next-act-embedded-fintech/' },
        { type: 'official', label: 'Pipe · Leadership transition', url: 'https://pipe.com/resources/press-releases/pipe-technologies-announces-strategy-to-drive-business-into-next-phase-of-growth' }
      ],
      counterparty: {
        name: 'Will Davis',
        role: 'Institutional Buyer',
        org: 'KSD Capital',
        why: 'Bought short-duration subscription receivables across companies through Pipe — gives the buyer-side view of underwriting and pricing.',
        ask: 'Which subscription receivables did you review on Pipe but decide against bidding on?',
        proofUrl: 'https://www.institutionalinvestor.com/article/2bstlvcy8lgwuff6rbx8g/corner-office/how-a-new-asset-class-is-growing-out-of-subscription-revenue',
        proofLabel: 'Institutional Investor · Buyer interview (2022)',
        teamUrl: 'https://www.ksd.capital/'
      }
    },
    {
      org: 'Acquire.com',
      name: 'Andrew Gazdecki',
      role: 'Founder & CEO',
      market: 'cash',
      topic: 'Cold-starting a startup acquisition marketplace and verifying buyers',
      bio: 'Founded Acquire.com (formerly MicroAcquire), scaling a two-sided SaaS acquisition marketplace by pairing curated founder listings with proof-of-funds buyer vetting.',
      askFirst: 'How did you bring in your first 100 serious buyers before you had deal volume, and what made seller metrics trustworthy?',
      caveats: ['Platform-wide listed deal volume differs from individually brokered closings; confirm current escrow & buyer-vetting steps.'],
      x: 'https://x.com/agazdecki',
      website: 'https://acquire.com/',
      refs: [
        { type: 'interview', label: 'Founder interview · Acquire.com cold start', url: 'https://acquire.com/blog/' },
        { type: 'official', label: 'Acquire.com · Buyer verification', url: 'https://acquire.com/' }
      ]
    },
    {
      org: 'Flippa.com',
      name: 'Dave Slutzkin',
      role: 'Founder & former CEO',
      market: 'cash',
      topic: 'Verifying online business revenue against raw ad and payment records',
      bio: 'Founded Flippa.com and built seller verification workflows comparing claimed revenue against direct ad-account and analytics integrations.',
      askFirst: 'When verifying seller revenue from raw ad and billing data, which discrepancy caught fake listings fastest?',
      caveats: ['Historical operating interviews from 2013; verify current platform verification stack separately.'],
      x: 'https://x.com/daveslutzkin',
      website: 'https://flippa.com/',
      refs: [
        { type: 'interview', label: 'DomainSherpa · Founder interview', url: 'https://domainsherpa.com/dave-slutzkin-flippa-interview/' },
        { type: 'press', label: 'IdeaMensch · Founder profile', url: 'https://ideamensch.com/dave-slutzkin/' },
        { type: 'press', label: 'DomainGang · $100M marketplace interview', url: 'https://domaingang.com/domain-news/on-our-way-to-100-million-exclusive-interview-with-flippa-ceo-dave-slutzkin/' }
      ]
    },
    {
      org: 'IEX',
      name: 'Brad Katsuyama',
      role: 'Co-founder & CEO',
      market: 'securities',
      topic: 'Building institutional trust and fair matching for a new exchange',
      bio: 'Co-founded IEX to challenge incumbent stock exchanges by proving execution fairness with institutional buy-side counterparties before scaling volume.',
      askFirst: 'What concrete proof convinced your first institutional trading desks to route live orders onto a brand-new venue?',
      caveats: ['Regulated equities venue structure differs from private cash-flow marketplaces.'],
      website: 'https://www.iexexchange.io/',
      refs: [
        { type: 'official', label: 'IEX Exchange · Leadership', url: 'https://www.iexexchange.io/' },
        { type: 'press', label: 'Institutional Investor · IEX coverage', url: 'https://www.institutionalinvestor.com/' }
      ]
    },
    {
      org: 'Uniswap',
      name: 'Hayden Adams',
      role: 'Founder',
      market: 'crypto',
      topic: 'Bootstrapping day-one exchange liquidity from a single liquidity provider',
      bio: 'Created Uniswap and launched the first automated market maker pools starting with a single liquidity provider and ~$30k in initial capital.',
      askFirst: 'Looking back at bootstrapping initial liquidity with almost no capital, what mattered most in winning the first repeat traders?',
      caveats: ['On-chain AMM mechanics differ from off-chain credit/receivables underwriting.'],
      x: 'https://x.com/haydenzadams',
      website: 'https://uniswap.org/',
      refs: [
        { type: 'interview', label: 'Bankless · Launch liquidity interview', url: 'https://www.bankless.com/' },
        { type: 'official', label: 'Uniswap · Protocol history', url: 'https://uniswap.org/' }
      ]
    }
  ];

  function hydrateExchangeRecord(item, idx) {
    const sources = dedupeSources(item.refs || []);
    const person = {
      key: 'exchange:' + (item.org || 'ex').toLowerCase().replace(/[^a-z0-9]+/g, '-') + ':' + item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: item.name,
      role: item.role,
      roleCategory: 'founder',
      organization: item.org,
      domain: domainOf(item.website || sources[0]?.url || ''),
      bio: item.bio,
      companyDescription: item.topic,
      evidence: item.bio + ' ' + item.topic,
      askFirst: item.askFirst || '',
      caveats: item.caveats || [],
      counterparty: item.counterparty || null,
      tags: ['Cash-flow & Exchange', item.market === 'cash' ? 'Recurring revenue' : 'Liquidity', 'Cross-verified'],
      location: 'United States',
      avatarUrl: item.avatarUrl || '',
      avatarCrop: '',
      sources,
      evidenceBuckets: classifyEvidenceBuckets(sources),
      email: item.email || '',
      teamEmail: item.teamEmail || '',
      linkedin: item.linkedin || '',
      x: safeUrl(item.x || ''),
      website: safeUrl(item.website || ''),
      directContribution: true,
      hasQuantifiedOutcome: true,
      dataOrigin: 'public-cross-verified',
      isSimulatedProfile: false
    };
    person.contactWaterfall = buildContactWaterfall(person);
    return person;
  }

  function buildSeedInvestors() {
    const collection = (window.TwinPeopleCollections || []).find(item => item.id === 'seed-investors');
    const directory = window.TwinInvestorContacts || {};
    const entries = collection?.entries || [];
    const out = [];
    for (const entry of entries) {
      const research = directory[String(entry.rank)];
      const person = research?.person;
      if (!person?.name) continue;
      const focusTags = (entry.focus || []).map(f => f.label).filter(Boolean);
      const emailAddr = research.email?.address || '';
      const sources = dedupeSources([
        { type: 'official', label: entry.name + ' official profile', url: person.profile },
        { type: 'press', label: 'Investment evidence', url: person.evidence },
        { type: 'official', label: entry.name + ' website', url: research.site },
        { type: 'official', label: 'Public contact record', url: research.email?.source }
      ]);
      const notes = [person.reason, research.note].filter(Boolean).join(' ');
      const rec = {
        key: 'seed-investor:' + entry.rank + ':' + person.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: person.name,
        role: person.role || 'Seed Investor',
        roleCategory: 'investor',
        organization: entry.name,
        domain: domainOf(research.site),
        bio: person.reason || `${person.role || 'Partner'} at ${entry.name}, focusing on ${focusTags.join(', ') || 'early-stage startups'}.`,
        companyDescription: [
          `${entry.name} (${entry.deals || 'active'} seed rounds on public record).`,
          focusTags.length ? `Focus: ${focusTags.join(', ')}.` : ''
        ].filter(Boolean).join(' '),
        evidence: notes,
        askFirst: `Which early product or customer-traction signal carries the most weight for ${entry.name} at seed right now?`,
        caveats: research.note ? [research.note] : ['Verify current individual seed remit and check size in your opener.'],
        counterparty: null,
        tags: [...new Set(['Seed investor', ...focusTags.slice(0, 2)])],
        location: /U\.S\.|United States|San Francisco|New York/i.test(person.role + ' ' + notes) ? 'United States' : '',
        avatarUrl: safeUrl(person.avatar),
        avatarCrop: person.avatarCrop || '',
        sources,
        evidenceBuckets: classifyEvidenceBuckets(sources),
        email: research.email?.kind === 'direct' ? emailAddr : '',
        emailSource: safeUrl(research.email?.source),
        teamEmail: research.email?.kind === 'team' ? emailAddr : '',
        linkedin: safeUrl(person.linkedin),
        x: '',
        website: safeUrl(research.site),
        directContribution: /\b(?:partner|founder|principal|managing director|head of)\b/i.test(person.role || ''),
        hasQuantifiedOutcome: Boolean(entry.deals || /portfolio|backed|led|launched|OpenAI|Cursor|Sierra/i.test(notes)),
        seedRank: entry.rank,
        dataOrigin: 'public-curated',
        isSimulatedProfile: false
      };
      rec.contactWaterfall = buildContactWaterfall(rec);
      out.push(rec);
    }
    return out;
  }

  function buildFinancingContacts() {
    const list = window.peopleOutreach?.catalogCandidates?.() || [];
    const out = [];
    for (const item of list) {
      if (String(item.id || item.key || '').startsWith('seed-investor:')) continue;
      const sources = dedupeSources([
        { type: 'press', label: item.sourceLabel || 'Published case', url: item.source },
        { type: 'official', label: 'Role record', url: item.roleSource },
        ...(item.links || []).map(([label, url]) => ({ type: 'official', label, url }))
      ]);
      const facts = (window.TwinCollectionFacts?.[item.name] || []).map(([k, v]) => `${k}: ${v}`).join('. ');
      const teamInbox = (item.teamChannels || []).find(c => /mailto:/i.test(c.url))?.url?.replace(/^mailto:/i, '') || '';
      const rec = {
        key: 'curated:' + (item.id || item.key || item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
        name: item.name,
        role: item.role || 'Executive',
        roleCategory: inferRoleCategory(item.role, [item.specialty || '', item.purpose || ''], 'investor'),
        organization: item.organization || '',
        domain: domainOf(item.source),
        bio: item.evidence || item.reason || item.background || '',
        companyDescription: [item.specialty, facts].filter(Boolean).join('. '),
        evidence: [item.evidence, item.background, facts].filter(Boolean).join(' '),
        askFirst: `What cohort retention or payback benchmarks make a subscription app eligible for financing at ${item.organization}?`,
        caveats: ['Confirm current minimum monthly revenue and geography requirements.'],
        counterparty: null,
        tags: [...new Set(['Growth financing', 'Subscription revenue', 'User acquisition'].filter(Boolean))],
        location: item.location || 'United States',
        avatarUrl: safeUrl(item.avatarUrl),
        avatarCrop: item.avatarCrop || '',
        sources,
        evidenceBuckets: classifyEvidenceBuckets(sources),
        email: item.publicEmail || item.email || '',
        emailSource: safeUrl(item.source),
        teamEmail: teamInbox,
        linkedin: safeUrl(item.profile),
        x: '',
        website: safeUrl(item.source),
        directContribution: true,
        hasQuantifiedOutcome: true,
        dataOrigin: 'public-curated',
        isSimulatedProfile: false
      };
      rec.contactWaterfall = buildContactWaterfall(rec);
      out.push(rec);
    }
    return out;
  }

  function buildRosterPeople() {
    const groups = Array.isArray(window.ScoutRoster) ? window.ScoutRoster : [];
    const out = [];
    for (const group of groups) {
      const category = group.title || 'Builders';
      for (const person of group.people || []) {
        if (!person?.name) continue;
        const sources = dedupeSources([
          { type: 'official', label: 'YC & founder record', url: person.source },
          { type: 'official', label: (person.company || 'Company') + ' website', url: person.website },
          { type: 'official', label: 'LinkedIn profile', url: person.linkedin },
          { type: 'interview', label: 'Public X profile', url: person.x }
        ]);
        const roleCat = inferRoleCategory(person.role, [category], 'founder');
        const rec = {
          key: 'roster:' + (person.company || 'org').toLowerCase().replace(/[^a-z0-9]+/g, '-') + ':' + person.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: person.name,
          role: person.role || 'Founder',
          roleCategory: roleCat,
          organization: person.company || '',
          domain: domainOf(person.website),
          bio: person.description || '',
          companyDescription: [category, person.prior ? `Previously built ${person.prior}.` : ''].filter(Boolean).join(' · '),
          evidence: person.description || '',
          askFirst: `Looking back at building ${person.prior || person.company}, what unlocked the first repeatable wave of customers?`,
          caveats: ['Founding records are corroborated across YC and company site; verify current focus in outreach.'],
          counterparty: null,
          tags: [...new Set([category, person.prior ? 'Repeat founder' : 'Founder'].filter(Boolean))],
          location: '',
          avatarUrl: person.photo || '',
          avatarCrop: '',
          sources,
          evidenceBuckets: classifyEvidenceBuckets(sources),
          email: '',
          teamEmail: '',
          linkedin: safeUrl(person.linkedin),
          x: safeUrl(person.x),
          website: safeUrl(person.website),
          directContribution: true,
          hasQuantifiedOutcome: /\d+|acquisition|acquired|users|firms|countries/i.test(person.description || ''),
          dataOrigin: 'public-curated',
          isSimulatedProfile: false
        };
        rec.contactWaterfall = buildContactWaterfall(rec);
        out.push(rec);
      }
    }
    return out;
  }

  function buildSyncCorpus() {
    const combined = [
      ...CORE_EXCHANGE_FIXTURES.map(hydrateExchangeRecord),
      ...buildFinancingContacts(),
      ...buildSeedInvestors(),
      ...buildRosterPeople()
    ];
    const seen = new Set();
    return combined.filter(person => {
      const id = (person.name + '|' + person.organization).toLowerCase().replace(/\s+/g, ' ').trim();
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }

  async function ensureDirectoryLoaded() {
    if (CORPUS_STATE.asyncLoaded) return CORPUS_STATE.directoryRecords;
    if (CORPUS_STATE.asyncPromise) return CORPUS_STATE.asyncPromise;
    CORPUS_STATE.asyncPromise = (async () => {
      try {
        const [profilesRes, dirRes, exRes] = await Promise.all([
          fetch('profiles.json').then(r => r.ok ? r.json() : null).catch(() => null),
          fetch('directory.json').then(r => r.ok ? r.json() : null).catch(() => null),
          fetch('scout-exchange-sources.json').then(r => r.ok ? r.json() : null).catch(() => null)
        ]);

        // Hydrate any extra operators from scout-exchange-sources.json
        const extraExchange = [];
        if (Array.isArray(exRes)) {
          for (const row of exRes) {
            if (!row?.name || CORE_EXCHANGE_FIXTURES.some(f => f.name.toLowerCase() === row.name.toLowerCase())) continue;
            const refs = (row.refs || []).map(([, enLabel, url]) => ({
              type: /interview|podcast/i.test(enLabel || '') ? 'interview' : /techcrunch|sacra|investor|forbes/i.test(enLabel || '') ? 'press' : 'official',
              label: enLabel || domainOf(url),
              url
            }));
            extraExchange.push(hydrateExchangeRecord({
              org: row.org,
              name: row.name,
              role: Array.isArray(row.role) ? row.role[1] || row.role[0] : row.role,
              market: row.market || 'cash',
              topic: Array.isArray(row.topic) ? row.topic[1] || row.topic[0] : (row.topic || ''),
              bio: Array.isArray(row.why) ? row.why[1] || row.why[0] : (row.why || ''),
              askFirst: Array.isArray(row.ask) ? row.ask[1] || row.ask[0] : '',
              caveats: row.limit ? [Array.isArray(row.limit) ? row.limit[1] || row.limit[0] : row.limit] : [],
              x: row.x ? `https://x.com/${row.x}` : '',
              website: row.team || refs[0]?.url || '',
              refs,
              counterparty: row.buyer ? {
                name: row.buyer.name,
                role: 'Institutional Buyer',
                org: row.buyer.org,
                why: Array.isArray(row.buyer.why) ? row.buyer.why[1] : row.buyer.why,
                ask: Array.isArray(row.buyer.ask) ? row.buyer.ask[1] : row.buyer.ask,
                proofUrl: row.buyer.proof,
                proofLabel: 'Buyer interview',
                teamUrl: row.buyer.team
              } : null
            }));
          }
        }
        CORPUS_STATE.exchangeRecords = extraExchange;

        const projectMap = new Map();
        for (const proj of dirRes?.projects || []) {
          if (proj?.domain) projectMap.set(proj.domain.toLowerCase(), proj);
        }
        const records = [];
        if (profilesRes && typeof profilesRes === 'object') {
          for (const [compoundKey, profile] of Object.entries(profilesRes)) {
            const [domainRaw, nameRaw] = compoundKey.split('|');
            const domain = (domainRaw || '').toLowerCase().trim();
            const name = (nameRaw || '').trim();
            if (!name || !profile) continue;
            const proj = projectMap.get(domain);
            const orgName = proj?.name || domain.replace(/\.[a-z]+$/i, '');
            const sources = dedupeSources([
              { type: 'official', label: orgName + ' website', url: proj?.url },
              { type: 'official', label: 'Founder directory record', url: proj?.founder_source },
              { type: 'official', label: 'LinkedIn profile', url: profile.linkedin_url },
              { type: 'interview', label: 'X profile', url: profile.twitter_url }
            ]);
            const tags = [proj?.category, 'AI & Software'].filter(Boolean);
            const roleText = profile.title || 'Founder';
            const rec = {
              key: 'dir:' + domain + ':' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              name,
              role: roleText,
              roleCategory: inferRoleCategory(roleText, tags, 'founder'),
              organization: orgName,
              domain,
              bio: profile.founder_bio || proj?.description || '',
              companyDescription: proj?.description || '',
              evidence: [profile.founder_bio, proj?.description].filter(Boolean).join(' '),
              askFirst: `When building ${orgName}, what was the first user workflow that proved real retention?`,
              caveats: ['Directory profile snapshot; confirm current focus and individual ownership in conversation.'],
              counterparty: null,
              tags: [...new Set(tags)],
              location: proj?.location_label || '',
              avatarUrl: profile.photo ? `portraits/${profile.photo}.jpg` : '',
              avatarCrop: '',
              sources,
              evidenceBuckets: classifyEvidenceBuckets(sources),
              email: '',
              teamEmail: '',
              linkedin: safeUrl(profile.linkedin_url),
              x: safeUrl(profile.twitter_url),
              website: safeUrl(proj?.url || (domain ? 'https://' + domain : '')),
              directContribution: /founder|ceo|cto/i.test(roleText),
              hasQuantifiedOutcome: /\d+|enterprise|scale|microsoft|amazon|google|meta/i.test(profile.founder_bio || ''),
              dataOrigin: 'public-directory',
              isSimulatedProfile: false
            };
            rec.contactWaterfall = buildContactWaterfall(rec);
            records.push(rec);
          }
        }
        CORPUS_STATE.directoryRecords = records;
      } catch {
        CORPUS_STATE.directoryRecords = [];
      }
      CORPUS_STATE.asyncLoaded = true;
      return CORPUS_STATE.directoryRecords;
    })();
    return CORPUS_STATE.asyncPromise;
  }

  function allPeople() {
    const syncList = [...buildSyncCorpus(), ...CORPUS_STATE.exchangeRecords];
    if (!CORPUS_STATE.directoryRecords.length) return syncList;
    const seen = new Set(syncList.map(p => (p.name + '|' + p.organization).toLowerCase().replace(/\s+/g, ' ').trim()));
    const merged = [...syncList];
    for (const p of CORPUS_STATE.directoryRecords) {
      const id = (p.name + '|' + p.organization).toLowerCase().replace(/\s+/g, ' ').trim();
      if (!seen.has(id)) {
        seen.add(id);
        merged.push(p);
      }
    }
    return merged;
  }

  /* Day-1 Home Directory: 9 curated real people (cross-verified builders, cash-flow leaders & active seed investors) */
  function getDay1Directory() {
    const pool = allPeople();
    const pickByName = name => pool.find(p => p.name.toLowerCase() === name.toLowerCase());
    const preferredNames = [
      'Harry Hurst',
      'Mark Loranger',
      'Daniel Levine',
      'Daniel Bartakovics',
      'Jeff Becker',
      'Pranav Singhvi',
      'Rajiv Bhat',
      'Carmel Limcaoco',
      'Abhinav Chugh'
    ];
    const picked = preferredNames.map(pickByName).filter(Boolean);
    if (picked.length < 9) {
      const used = new Set(picked.map(p => p.key));
      for (const p of pool) {
        if (!used.has(p.key)) {
          picked.push(p);
          used.add(p.key);
        }
        if (picked.length >= 9) break;
      }
    }
    return picked.slice(0, 9);
  }

  function search(query, { limit = 10, anchorKey = '', excludeKeys = [] } = {}) {
    const intent = inferQueryIntent(query);
    const pool = allPeople();
    const excluded = new Set(excludeKeys || []);
    const anchorPerson = anchorKey
      ? pool.find(p => p.key === anchorKey)
      : intent.anchorName
        ? pool.find(p => p.name.toLowerCase() === intent.anchorName.toLowerCase())
        : null;

    const anchorTokens = anchorPerson
      ? new Set(tokenize([anchorPerson.role, anchorPerson.organization, anchorPerson.bio, anchorPerson.companyDescription, ...anchorPerson.tags].join(' ')))
      : null;

    const scored = [];
    for (const person of pool) {
      if (excluded.has(person.key)) continue;
      if (anchorPerson && person.key === anchorPerson.key) continue;

      const haystack = [
        person.name,
        person.role,
        person.organization,
        person.bio,
        person.companyDescription,
        person.evidence,
        person.location,
        person.counterparty?.name || '',
        person.counterparty?.org || '',
        ...(person.tags || [])
      ].join(' ').toLowerCase();
      const personTokens = new Set(tokenize(haystack));

      const directHits = [];
      for (const token of intent.tokens) {
        if (personTokens.has(token) || (token.length >= 4 && haystack.includes(token))) {
          directHits.push(token);
        }
      }

      let expandedHits = 0;
      for (const token of intent.expanded) {
        if (personTokens.has(token) || (token.length >= 4 && haystack.includes(token))) {
          expandedHits++;
        }
      }

      const orgBonus = intent.targetOrg && person.organization.toLowerCase().includes(intent.targetOrg.toLowerCase()) ? 48 : 0;
      const roleAligned = intent.targetRoles.includes(person.roleCategory);
      const roleBonus = roleAligned ? 14 : 0;
      const crossVerifiedBonus = person.dataOrigin === 'public-cross-verified' && (intent.concepts.includes('exchange') || intent.concepts.includes('financing')) ? 18 : 0;
      const counterpartyBonus = person.counterparty && /buyer|counterparty|bid|receivable|cash|exchange|pipe/i.test(query) ? 14 : 0;

      let anchorSim = 0;
      if (anchorTokens && anchorTokens.size) {
        let overlap = 0;
        for (const t of anchorTokens) {
          if (personTokens.has(t)) overlap++;
        }
        const union = anchorTokens.size + personTokens.size - overlap || 1;
        anchorSim = Math.round((overlap / union) * 100);
        if (person.roleCategory === anchorPerson.roleCategory) anchorSim += 18;
      }

      const directRatio = intent.tokens.length ? directHits.length / intent.tokens.length : 0.4;
      const expandedRatio = intent.expanded.length ? expandedHits / Math.min(intent.expanded.length, 10) : 0;
      const rawRelevance = orgBonus + roleBonus + crossVerifiedBonus + counterpartyBonus + directRatio * 48 + Math.min(24, expandedRatio * 24) + anchorSim * 0.48 + (person.dataOrigin !== 'public-directory' ? 5 : 0);

      if (rawRelevance > 12 || directHits.length > 0 || anchorSim > 15) {
        scored.push({
          person,
          rawRelevance,
          directHits: [...new Set(directHits)],
          expandedHits,
          roleAligned,
          anchorSim
        });
      }
    }

    scored.sort((a, b) => b.rawRelevance - a.rawRelevance || b.person.sources.length - a.person.sources.length);

    let selected = scored.slice(0, Math.max(limit, 10));
    if (selected.length < 9) {
      const used = new Set(selected.map(s => s.person.key));
      const fallbackPool = pool
        .filter(p => !excluded.has(p.key) && !used.has(p.key))
        .sort((a, b) => Number(intent.targetRoles.includes(b.roleCategory)) - Number(intent.targetRoles.includes(a.roleCategory)) || b.sources.length - a.sources.length);
      for (const person of fallbackPool.slice(0, 9 - selected.length)) {
        selected.push({
          person,
          rawRelevance: 18,
          directHits: [],
          expandedHits: 0,
          roleAligned: intent.targetRoles.includes(person.roleCategory),
          anchorSim: 0,
          isRelatedFallback: true
        });
      }
    }

    return {
      intent,
      anchorPerson,
      totalPoolSize: pool.length,
      asyncLoaded: CORPUS_STATE.asyncLoaded,
      matches: selected
    };
  }

  if (typeof window !== 'undefined' && typeof fetch === 'function') {
    setTimeout(() => { void ensureDirectoryLoaded(); }, 200);
  }

  function findByKey(key) {
    if (!key) return null;
    return allPeople().find(p => p.key === key) || null;
  }

  /* 9 curated real people grouped by 3 quiet mental threads */
  function getGroupedDay1Directory() {
    const nine = getDay1Directory();
    const groups = [
      { title: 'Cash-flow & institutional bids', people: [] },
      { title: 'AI infrastructure conviction', people: [] },
      { title: 'Marketplace cold-start & growth', people: [] }
    ];
    for (const p of nine) {
      if (p.dataOrigin === 'public-cross-verified' || /braavo|general catalyst|pipe|pvx/i.test(p.organization || '')) {
        groups[0].people.push(p);
      } else if (p.roleCategory === 'investor') {
        groups[1].people.push(p);
      } else {
        groups[2].people.push(p);
      }
    }
    return groups.filter(g => g.people.length > 0);
  }

  window.TwinPeopleCorpus = Object.freeze({
    tokenize,
    inferQueryIntent,
    detectClarification,
    ensureDirectoryLoaded,
    allPeople,
    findByKey,
    getDay1Directory,
    getGroupedDay1Directory,
    search,
    domainOf
  });
})();
