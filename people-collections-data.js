(() => {
  const focusLabels = {
    AI: 'AI',
    企业自动化: 'Enterprise automation',
    交易平台: 'Transaction platforms',
    数据: 'Data',
    供应链: 'Supply chain',
    医疗健康: 'Healthcare',
    生物: 'Biotech',
    半导体: 'Semiconductors',
    国防: 'Defense',
    金融科技: 'Fintech',
    机器人: 'Robotics',
    气候: 'Climate',
    食品农业: 'Food & agriculture',
    云基础设施: 'Cloud infrastructure',
    营销科技: 'Marketing tech',
    加密: 'Crypto',
    媒体: 'Media',
    消费应用: 'Consumer apps',
    开发者工具: 'Developer tools',
    销售科技: 'Sales tech',
    网络安全: 'Cybersecurity',
    消费品牌: 'Consumer brands',
    未来工作: 'Future of work'
  };

  window.TwinCollectionFacts = {
    'Mark Loranger': [
      ['Best fit', 'App businesses with earned or forecast app-store revenue', 'https://www.getbraavo.com/terms-of-service/'],
      ['Funding', 'Receivables advances, revenue-based financing or structured credit', 'https://www.getbraavo.com/funding/']
    ],
    'Jeff Cohen': [
      ['Best fit', 'Teams scaling paid user acquisition', 'https://pvxpartners.com/faq'],
      ['Repayment', 'Revenue share tied to new user cohorts acquired during financing', 'https://pvxpartners.com/faq']
    ],
    'Pranav Singhvi': [
      ['Best fit', 'Post-PMF businesses funding sales and marketing', 'https://www.generalcatalyst.com/capital'],
      ['Repayment', 'Value from funded customers, capped at an agreed amount', 'https://www.generalcatalyst.com/stories/the-unbundling-of-growth-equity']
    ],
    'Y Combinator': [
      ['Format', 'Free online matching', 'https://www.ycombinator.com/cofounder-matching'],
      ['How it works', 'Approved profiles can invite each other to connect', 'https://www.ycombinator.com/cofounder-matching']
    ],
    'Entrepreneurs First': [
      ['Format', 'In-person founder programs', 'https://www.joinef.com/faqs/'],
      ['Who can apply', 'Individuals can apply before finding a co-founder or idea', 'https://www.joinef.com/faqs/']
    ],
    'South Park Commons': [
      ['Format', 'Member Residency or Founder Fellowship', 'https://www.southparkcommons.com/faq/'],
      ['Best fit', 'Residency for exploration, Fellowship for founders with a clearer direction', 'https://www.southparkcommons.com/faq/']
    ],
    'Antler': [
      ['Format', 'Regional, in-person founder residencies', 'https://us.antler.co/'],
      ['Stage', 'Inception and pre-seed', 'https://us.antler.co/']
    ],
    'Conviction Embed': [
      ['Format', 'Selective program for early AI founders', 'https://embed.conviction.com/'],
      ['Matching', 'Solo founders can request matching before and during the program', 'https://embed.conviction.com/']
    ],
    'Bing Wu': [
      ['Product', 'Real-time voice agents for contact centers', 'https://startup.google.com/alumni/stories/retell/'],
      ['Use case', 'Customer-facing phone workflows', 'https://startup.google.com/alumni/stories/retell/']
    ],
    'Cassidy Dalva': [
      ['Product', 'Expressive text-to-speech foundation models', 'https://www.ycombinator.com/companies/miso-labs'],
      ['Model', 'Miso One', 'https://www.ycombinator.com/companies/miso-labs']
    ],
    'Beknazar Abdikamalov': [
      ['Product', 'Voice agent infrastructure and language-level benchmarking', 'https://www.ycombinator.com/companies/speko'],
      ['Use case', 'Business calls and speech model selection', 'https://www.ycombinator.com/companies/speko']
    ],
    'Kartik Sawhney': [
      ['Product', 'Managed multilingual voice agents', 'https://www.ycombinator.com/companies/samora-ai'],
      ['Use case', 'Inbound and outbound calls with human escalation', 'https://www.ycombinator.com/companies/samora-ai']
    ]
  };

  // Original ranks and focus areas from images 9–11 in the cited post.
  const seedInvestors = [
    [1, 'Antler', 'AI 企业自动化 交易平台'],
    [2, 'Pioneer Fund', 'AI 企业自动化 数据'],
    [3, 'Vento', 'AI 数据 企业自动化'],
    [4, 'Alumni Ventures', 'AI 数据 供应链'],
    [5, 'Rebel Fund', 'AI 企业自动化 数据'],
    [6, 'Right Side Capital Management', '企业自动化 AI 交易平台'],
    [7, 'SFC Capital', '医疗健康 生物 AI'],
    [8, 'SV Angel', 'AI 数据 企业自动化'],
    [9, 'Accel', 'AI 企业自动化 数据'],
    [10, 'General Catalyst', 'AI 数据 企业自动化'],
    [11, 'Transpose Platform', 'AI 企业自动化 半导体'],
    [12, 'Andreessen Horowitz', 'AI 数据 企业自动化'],
    [13, 'Khosla Ventures', 'AI 国防 医疗健康'],
    [14, 'First Peak Ventures', 'AI 数据 金融科技'],
    [15, 'Kima Ventures', 'AI 数据 企业自动化'],
    [16, 'BoxGroup', 'AI 数据 机器人'],
    [17, 'SOSV', '生物 医疗健康 气候'],
    [18, 'CDP Venture Capital SGR', '食品农业 生物 气候'],
    [19, 'FJ Labs', 'AI 企业自动化 数据'],
    [20, 'HTGF', 'AI 气候 供应链'],
    [21, 'Mana Ventures', 'AI 机器人 数据'],
    [22, 'bossa invest', '交易平台 AI 气候'],
    [23, 'DVC', 'AI 数据 云基础设施'],
    [24, 'Orbit Ventures', '交易平台 AI 营销科技'],
    [25, 'Entrepreneurs First', 'AI 企业自动化 数据'],
    [26, 'Long Journey', 'AI 医疗健康 供应链'],
    [27, 'Seedcamp', 'AI 企业自动化 金融科技'],
    [28, 'Sequoia Capital', 'AI 数据 企业自动化'],
    [29, '500 Global', 'AI 企业自动化 交易平台'],
    [30, 'Precursor Ventures', 'AI 数据 交易平台'],
    [31, 'YZi Labs', '金融科技 加密 交易平台'],
    [32, 'Coinbase Ventures', '金融科技 加密 AI'],
    [33, 'Founder Factor', 'AI 数据 企业自动化'],
    [34, 'Kakao Ventures', 'AI 媒体 数据'],
    [35, 'Lightspeed', 'AI 数据 云基础设施'],
    [36, 'Liquid 2 Ventures', 'AI 消费应用 数据'],
    [37, 'Mercia Ventures', '数据 云基础设施 交易平台'],
    [38, '20VC', 'AI 企业自动化 数据'],
    [39, 'Amplify Partners', 'AI 数据 开发者工具'],
    [40, 'IBB Ventures', 'AI 气候 数据'],
    [41, '100IN', '数据 销售科技 AI'],
    [42, 'Angel Invest', '企业自动化 数据 AI'],
    [43, 'Bessemer', 'AI 数据 网络安全'],
    [44, 'Forum Ventures', 'AI 数据 企业自动化'],
    [45, 'Haatch', '数据 企业自动化 供应链'],
    [46, 'Hustle Fund', 'AI 媒体 数据'],
    [47, 'Incubate Fund', '供应链 AI 消费品牌'],
    [48, 'Pear VC', 'AI 医疗健康 未来工作'],
    [49, 'AJVC', 'AI 交易平台 销售科技'],
    [50, 'Founders Future', 'AI 数据 企业自动化']
  ].map(([rank, name, topics]) => ({
    rank,
    name,
    focus: topics.split(' ').map(original => ({ original, label: focusLabels[original] }))
  }));

  window.TwinPeopleCollections = [
    {
      id: 'seed-investors',
      category: 'Investors',
      ranked: true,
      title: '50 most active pre-seed and seed investors',
      description: 'See where 50 investors rank by announced deals over six months, and what they focus on.',
      source: {
        label: 'Original Xiaohongshu post by 华人创业者全球机会Note, images 9–11',
        url: 'https://www.xiaohongshu.com/discovery/item/6b11c8fe0000000026013669?source=webshare&xsec_token=CBFdNufd-XNmmWARuot40FEK-9lG7rKWDlEBBjB8juNes%3D&xsec_source=pc_share',
        note: 'Ranked by the number of announced pre-seed and seed deals in the six months before the post. The author compiled the ranking from overseas public data and did not verify every entry. Focus areas follow the source images.'
      },
      entries: seedInvestors
    },
    {
      id: 'acquisition-financing',
      category: 'Investors',
      title: 'User acquisition financing',
      description: 'Find the people behind funding programs for consumer app and subscription growth.',
      source: {
        label: 'Braavo’s acquisition financing guide',
        url: 'https://www.getbraavo.com/ua-financing/',
        note: 'Roles and financing focus come from company profiles and published program materials. Open each entry to check its source.'
      },
      entries: [
        {
          name: 'Mark Loranger', contactId: 'cashflow',
          detail: 'Braavo Capital · CEO and co-founder',
          metric: 'App growth financing',
          url: 'https://www.prnewswire.com/news-releases/braavo-capital-commits-over-60mm-to-ua-cohort-financing-facilities-302915373.html',
          avatar: 'https://www.getbraavo.com/wp-content/images/Mark_Loranger.png',
          avatarSource: 'https://www.getbraavo.com/cc2018/'
        },
        {
          name: 'Jeff Cohen', contactId: 'pvx',
          detail: 'PvX Partners · Head of Origination',
          metric: 'New-user cohort financing',
          url: 'https://pvxpartners.com/team',
          avatar: 'https://esportsta.org/wp-content/uploads/2021/08/1516851660255.jpeg',
          avatarSource: 'https://esportsta.org/esportsnext-2021-fall/speakers/'
        },
        {
          name: 'Pranav Singhvi', contactId: 'catalyst',
          detail: 'General Catalyst · Managing Director',
          metric: 'Customer Value Fund',
          url: 'https://www.generalcatalyst.com/team/pranav-singhvi',
          avatar: 'https://cdn.prod.website-files.com/69df4e62ff62d7b5568fc591/69df4e62ff62d7b5568fcd7a_Pranav%2520Singvhi4x5-p-500.jpg',
          avatarSource: 'https://www.generalcatalyst.com/team/pranav-singhvi'
        }
      ]
    },
    {
      id: 'cofounder-networks',
      category: 'Partners',
      title: 'Where to meet a co-founder',
      description: 'Explore founder networks, matching platforms and residencies for people deciding what to build together.',
      source: {
        label: 'Y Combinator’s co-founder matching guide',
        url: 'https://www.ycombinator.com/cofounder-matching',
        note: 'Each entry links to its official program page. Application dates and requirements vary by program.'
      },
      entries: [
        {
          name: 'Y Combinator',
          detail: 'Online co-founder matching for founders with or without an idea',
          mark: 'YC',
          url: 'https://www.ycombinator.com/cofounder-matching'
        },
        {
          name: 'Entrepreneurs First',
          detail: 'Founder programs that help individuals meet a co-founder',
          mark: 'EF',
          url: 'https://www.joinef.com/faqs/'
        },
        {
          name: 'South Park Commons',
          detail: 'A residency for technologists exploring what to build next',
          mark: 'SP',
          url: 'https://www.southparkcommons.com/residency'
        },
        {
          name: 'Antler',
          detail: 'A global early-stage investor with regional founder programs',
          url: 'https://www.antler.co/'
        },
        {
          name: 'Conviction Embed',
          detail: 'An early AI founder program with a route for solo founders',
          mark: 'CE',
          url: 'https://embed.conviction.com/'
        }
      ]
    },
    {
      id: 'voice-ai-founders',
      category: 'Project teams',
      title: 'Founders building voice AI',
      description: 'Meet the teams building voice models, business phone agents and multilingual speech tools.',
      source: {
        label: 'Y Combinator company directory',
        url: 'https://www.ycombinator.com/companies/industry/conversational-ai',
        note: 'A selection of founders listed in Y Combinator’s public company directory. Open an entry to see the team’s work and founder profiles.'
      },
      entries: [
        {
          name: 'Bing Wu',
          detail: 'Retell AI · Co-founder and CEO',
          metric: 'Voice agents for contact centers',
          url: 'https://www.ycombinator.com/companies/retell-ai',
          avatar: 'https://bookface-images.s3.amazonaws.com/avatars/a85888a66189b5826753d54caa09e7cb39f69e04.jpg?1700603201',
          avatarSource: 'https://www.ycombinator.com/founders/bing-wu'
        },
        {
          name: 'Cassidy Dalva',
          detail: 'Miso Labs · Co-founder and CEO',
          metric: 'Expressive speech models',
          url: 'https://www.ycombinator.com/companies/miso-labs',
          avatar: 'https://bookface-images.s3.amazonaws.com/avatars/cbab268681c424f56655c22856cef57ab87adee1.jpg?1730406423',
          avatarSource: 'https://www.ycombinator.com/founders/cassidy-dalva'
        },
        {
          name: 'Beknazar Abdikamalov',
          detail: 'Speko · Founder and CEO',
          metric: 'Voice model routing and business calls',
          url: 'https://www.ycombinator.com/companies/speko',
          avatar: 'https://bookface-images.s3.amazonaws.com/avatars/9a75e51d58a4fc108e1eb811218e0697d5c41ffe.jpg?1765883366',
          avatarSource: 'https://www.ycombinator.com/founders/beknazar-abdikamalov'
        },
        {
          name: 'Kartik Sawhney',
          detail: 'Samora AI · Co-founder and CEO',
          metric: 'Multilingual voice agents',
          url: 'https://www.ycombinator.com/companies/samora-ai',
          avatar: 'https://bookface-images.s3.amazonaws.com/avatars/dfdd2b176795b0f6a346d1b07121a3718635ab61.jpg?1674677775',
          avatarSource: 'https://www.ycombinator.com/founders/kartik-sawhney'
        }
      ]
    }
  ];
})();
