/* Public project discovery for the Cash Flow Exchange plugin. */
(() => {
  const exchangeUrl = 'https://loka-round-exchange.pages.dev/';
  const endpoint = new URL('api/discovery', exchangeUrl).href;
  const directoryUrl = exchangeUrl + '#new-projects';
  const demoUrl = 'https://loka-cashflow-terminal.advaita-3828.chatgpt.site/app.html';
  const snapshotDate = '2026-12-07';

  // Short project summaries and disclosure links from the public directory on the snapshot date.
  const snapshot = [
    ['gojiberry.ai', 'Gojiberry AI', 'AI products', 'Uses intent signals to find prospective customers and run personalized outreach.', 'https://www.ycombinator.com/launches/Pm3-gojiberryai-ai-gtm-brain-that-detects-buying-intent-runs-conversations-and-books-qualified-demos-automatically', '2026-03-25'],
    ['sembly.ai', 'Sembly AI', 'AI agents', 'Creates meeting notes and turns client conversations into work for professional services teams.', 'https://www.sec.gov/Archives/edgar/data/1779131/000166516025000861/offeringmemoformc.pdf#page=4', '2024-12'],
    ['rezora.io', 'Rezora IO', 'AI agents', 'Voice receptionists answer calls, qualify jobs and book appointments for home service businesses.', 'https://www.ycombinator.com/launches/Xi8-rezora-io-the-self-improving-ai-receptionist-actually-built-for-nontechnical-users', '2026-11-17'],
    ['larkagents.com', 'Lark', 'AI agents', 'Connects to distributor systems to automate purchasing, inventory, order entry and sales.', 'https://www.ycombinator.com/launches/W5s-lark-ai-agents-for-distributors', '2026-10-22'],
    ['screenpipe.com', 'screenpipe', 'AI products', 'Turns daily work into searchable AI memory and identifies recurring workflows.', 'https://www.linkedin.com/posts/louis030195_screenpipe-just-went-from-15k-to-50k-mrr-activity-7432061796900855809-JfKr', '2026-02-24'],
    ['patientdesk.ai', 'Patientdesk.ai', 'AI products', 'Answers calls and books patients in practice management systems for dental clinics.', 'https://www.ycombinator.com/launches/Pka-patientdesk-ai-ai-native-operating-system-for-dental-clinics', '2026-03-21', 'https://www.patientdesk.ai/'],
    ['glean.com', 'Glean', 'AI products', 'Connects workplace knowledge sources for enterprise search and agents grounded in company information.', 'https://www.glean.com/press/glean-surpasses-300m-arr-unrivaled-enterprise-context-fuels-ai-adoption', '2026-05-28', 'https://www.glean.com/'],
    ['sierra.ai', 'Sierra', 'AI products', 'Helps businesses deploy customer-facing AI agents.', 'https://sierra.ai/blog/our-customers-ambition-is-accelerating-our-growth', '2026-10-30'],
    ['elevenlabs.io', 'ElevenLabs', 'AI products', 'Provides voice generation and tools for deploying voice and chat agents.', 'https://elevenlabs.io/blog/500m-arr-and-new-investors', '2026-05-05'],
    ['kolbo.ai', 'Kolbo.AI', 'AI products', 'Combines AI video, image, music and voice generation in a single creative workspace.', 'https://www.linkedin.com/posts/zohar-vanunu-a6b62828b_im-honored-to-be-speaking-at-the-next-event-activity-7505518654982094849-I6Lm', '2026-09-15'],
    ['localrank.so', 'LocalRank', 'AI search visibility', 'Tracks local search performance and citations in AI search.', 'https://localrank.so/open/', '2026-12-07'],
    ['moltsets.com', 'MoltSets', 'Agent infrastructure', 'Provides business search and data enrichment for AI workflows.', 'https://moltsets.baremetrics.com/stats/mrr?end_date=2026-12-07&start_date=2026-10-31', '2026-12-07'],
    ['userscom.com', 'Userscom', 'AI customer support', 'Offers a shared customer inbox with AI ticketing and assistance writing replies.', 'https://www.userscom.com/open', '2026-12-07', 'https://www.userscom.com/'],
    ['pingo.ai', 'Pingo', 'AI products', 'Lets language learners practice real conversations in more than 25 languages.', 'https://www.ycombinator.com/launches/O6R-pingo-ai-ai-companion-that-helps-you-learn-languages', '2025-07'],
    ['rightnowai.co', 'RightNow', 'AI products', 'Optimizes models down to the GPU kernel and hosts them on private infrastructure.', null, null, 'https://www.rightnowai.co/'],
    ['e2b.dev', 'E2B', 'AI products', 'Provides cloud infrastructure for enterprise AI agents.'],
    ['braintrust.dev', 'Braintrust', 'AI products', 'Provides observability and evaluation tools for AI applications.'],
    ['dify.ai', 'Dify', 'AI agents', 'Lets teams build, deploy and monitor AI agents with configurable models and access controls.', null, null, 'https://dify.ai/zh'],
    ['mem0.ai', 'Mem0', 'AI agents', 'Adds memory to agents so they can carry user context across sessions.'],
    ['anchorhead.ai', 'Anchorhead', 'Agent infrastructure', 'Builds custom real-world evaluations with domain experts for product teams.', null, null, 'https://www.anchorhead.ai/'],
    ['genfootage.com', 'GenFootage', 'Creative AI', 'Offers AI-created video and images and exposes its media library to agents.'],
    ['vapi.ai', 'Vapi', 'Agent infrastructure', 'Gives developers tools to build and run voice AI agents.'],
    ['browserbase.com', 'Browserbase', 'AI products', 'Provides cloud browsers that let agents navigate websites and complete tasks.', null, null, 'https://www.browserbase.com/'],
    ['composio.dev', 'Composio', 'AI products', 'Connects AI agents to external apps with authenticated tools.'],
  ];

  const topics = [
    ['voice AI', /\b(?:voice|audio|call centers?|phone calls?|receptionists?)\b/i, ['voice agents', 'speech', 'call center', '语音', '电话', '呼叫中心']],
    ['creative tools', /\b(?:creative ai|video|footage|image generation|photo edit|animation)\b/i, ['video generation', 'media', 'design', '视频', '创作', '图像']],
    ['cloud compute', /\b(?:gpu|kernels?|cloud (?:browsers?|infrastructure|compute)|virtual machines?|compute)\b/i, ['GPU', 'data center', 'hosting', 'AI infrastructure', '算力', '云计算', '数据中心']],
    ['developer tools', /\b(?:developers?|evaluations?|observability|framework|source code|building and running|build, deploy and monitor|authenticated tools)\b/i, ['API', 'observability', 'agent evaluation', 'developer tooling', '开发工具', '评测', '工程']],
    ['knowledge and memory', /\b(?:enterprise search|knowledge sources|searchable|memory|context across sessions|document automation|meeting notes)\b/i, ['knowledge management', 'personal AI', 'Twin', 'documents', 'productivity', '知识库', '记忆', '分身', '文档']],
    ['customer service', /\b(?:customer (?:service|support|inbox)|customer-facing|ticketing|receptionists?)\b/i, ['support', 'help desk', 'CX', '客服', '支持', '服务台']],
    ['sales and outreach', /\b(?:outreach|lead generation|intent signals|enrichment|prospect(?:ive|ing)?)\b/i, ['GTM', 'lead generation', 'sales pipeline', 'find people', '获客', '找人', '销售', '外联']],
    ['business operations', /\b(?:inventory|order entry|workflows|practice management|purchasing|enterprise agents)\b/i, ['automation', 'business workflow', 'enterprise', '运营', '库存', '企业流程', '自动化']],
    ['healthcare', /\b(?:dental|patients?|healthcare|clinical)\b/i, ['clinic', 'practice', '医疗', '牙科', '医院']],
    ['education', /\b(?:langua(?:ge|ges) learn|language learners?|education|tutoring|students?)\b/i, ['language learning', 'edtech', '学习', '教育', '语言']],
    ['search visibility', /\b(?:search performance|search visibility|local search|citations in AI search)\b/i, ['SEO', 'AEO', 'search marketing', '搜索优化', '搜索排名', '流量']],
  ];

  const commercialChecks = {
    'voice AI': 'What are margins after telephony and inference costs at actual call volumes?',
    'creative tools': 'How do repeat usage and model costs affect margins on paid creative work?',
    'cloud compute': 'How do contracted capacity, actual utilization and hosting costs affect cash flow?',
    'developer tools': 'What proportion of active developer teams renew or expand their paid usage?',
    'knowledge and memory': 'How do teams renew as user seats and stored data grow?',
    'customer service': 'How do paid volumes and customer retention change once a trial ends?',
    'sales and outreach': 'How often do paying customers renew after measuring qualified pipeline?',
    'business operations': 'How much of revenue comes from repeat usage versus one-time implementation?',
    healthcare: 'Are receipts from recurring clinic customers or one-time deployment contracts?',
    education: 'How many paid learners continue beyond the first subscription period?',
    'search visibility': 'Do customers renew after measuring the impact of ongoing search tracking?'
  };

  function safeUrl(value) {
    try {
      const parsed = new URL(value);
      return ['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password ? parsed.href : '';
    } catch { return ''; }
  }

  function publicProject(row) {
    if (!row || typeof row.domain !== 'string' || !/^[a-z0-9.-]+\.[a-z]+$/i.test(row.domain) || typeof row.name !== 'string' || !row.name.trim()) return null;
    const { name, domain } = row;
    const category = typeof row.category === 'string' && row.category.trim() ? row.category.trim() : 'AI project';
    const summary = typeof row.description === 'string' ? row.description.trim().slice(0, 480) : '';
    const topicMatches = topics.filter(([, pattern]) => pattern.test([name, category, summary].join(' ')));
    const disclosureUrl = safeUrl(row.metric_source);
    const disclosureDate = typeof row.metric_date === 'string' && /^\d{4}-\d{2}(?:-\d{2})?$/.test(row.metric_date) ? row.metric_date : '';
    const firstTopic = topicMatches[0]?.[0];
    return {
      key: domain, name: name.trim(), category,
      summary: summary || 'See the exchange profile for the project overview.',
      tags: topicMatches.map(([tag]) => tag),
      aliases: Object.fromEntries(topicMatches.map(([tag, , aliases]) => [tag, aliases])),
      revenueModel: 'Check pricing and revenue mix with the company.',
      checks: [
        commercialChecks[firstTopic] || 'What do customers pay for, and how much revenue is recurring?',
        'Can recent cash collections and retention be verified from dated records?',
        'Is the team open to discussing financing, and what terms would it consider?'
      ],
      sourceKind: 'exchange',
      sourceUrl: exchangeUrl + '#company/' + encodeURIComponent(domain),
      officialUrl: safeUrl(row.url) || 'https://' + domain + '/',
      ...(disclosureUrl && disclosureDate ? { disclosureUrl, disclosureDate } : {})
    };
  }

  const savedProjects = snapshot.map(([domain, name, category, description, metric_source, metric_date, url]) =>
    publicProject({ domain, name, category, description, metric_source, metric_date, url }));

  // These six project examples are the fictional gallery entries in Loka Alpha.
  const demoProjects = [
    ['Northstar Compute', 'AI data center', 'Contracted compute capacity', ['GPU', 'data center', 'contracted compute', 'infrastructure', 'equipment financing'], 'Contracted compute', ['How concentrated is buyer revenue?', 'What take-or-pay or minimum usage is documented?', 'Are equipment liens and costs disclosed?']],
    ['WeaveDocs', 'AI software', 'Enterprise document tooling', ['document automation', 'B2B SaaS', 'enterprise subscriptions', 'recurring revenue', 'growth capital'], 'Enterprise subscriptions', ['What renewals are due in the next six months?', 'How do credits and refunds affect net receipts?', 'Which customers account for most subscription revenue?']],
    ['Harbor Compute', 'AI data center', 'GPU capacity for on-demand rentals', ['GPU', 'cloud compute', 'on-demand rentals', 'infrastructure', 'utilization'], 'On-demand GPU rentals', ['How does utilization change month to month?', 'What receipts follow each billed rental?', 'What happens to cash flow at lower occupancy?']],
    ['Soundshore AI', 'AI software', 'Voice AI with billing based on usage', ['voice AI', 'audio', 'usage-based billing', 'call volume', 'growth capital'], 'Usage-based billing', ['How volatile is billable call volume?', 'Are there customer minimums in writing?', 'What are gross margins after call and inference charges?']],
    ['Farfield Hosting', 'AI data center', 'Hosting capacity sold through colocation contracts', ['colocation', 'hosting', 'power', 'infrastructure', 'contracted revenue'], 'Colocation contracts', ['Who bears changes in power costs?', 'What obligations are included in colocation contracts?', 'What receipts can be reconciled to those contracts?']],
    ['Daybreak Assistant', 'AI software', 'A subscription assistant priced per seat', ['AI assistant', 'productivity', 'per-seat subscriptions', 'recurring revenue', 'retention'], 'Per-seat subscriptions', ['How have paid seat counts moved?', 'What is customer retention by cohort?', 'Does billed subscription revenue match cash collected?']],
  ].map(([name, category, summary, tags, revenueModel, checks], index) => ({
    key: 'demo-' + (index + 1), name, category, summary, tags, revenueModel, checks,
    aliases: Object.fromEntries(topics.filter(([tag]) => tags.includes(tag)).map(([tag, , values]) => [tag, values])),
    sourceKind: 'demo', sourceUrl: demoUrl + '#project/demo-' + (index + 1)
  }));

  async function load(proxyEndpoint) {
    try {
      const target = proxyEndpoint ? new URL(proxyEndpoint, window.location.href) : new URL(endpoint);
      if (target.href !== endpoint && target.origin !== window.location.origin) throw new Error('Unsupported directory endpoint');
      const response = await fetch(target, {
        credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store',
        signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) throw new Error('Directory unavailable');
      const { projects: rows } = await response.json();
      if (!Array.isArray(rows)) throw new Error('Directory response is invalid');
      const knownDomains = new Set(savedProjects.map(project => project.key));
      const priority = rows.filter(row => knownDomains.has(row?.domain) || row?.metric_source);
      const unique = new Map();
      for (const row of [...priority, ...rows]) {
        const project = publicProject(row);
        if (project && !unique.has(project.key)) unique.set(project.key, project);
        if (unique.size >= 240) break;
      }
      if (unique.size) return { projects: [...unique.values()], origin: 'exchange', sourceUrl: directoryUrl };
    } catch { /* Use the dated public snapshot when the exchange endpoint cannot be reached. */ }
    return { projects: savedProjects, origin: 'snapshot', sourceUrl: directoryUrl, snapshotDate };
  }

  Object.defineProperties(demoProjects, { load: {value: load}, publicSnapshot: {value: savedProjects} });
  window.TwinCashflowCatalog = demoProjects;
})();
