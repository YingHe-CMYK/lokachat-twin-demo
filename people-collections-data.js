(() => {
  const seedInvestors = [
    ["Y Combinator", "Accelerator", "United States", "2,823", "y-combinator"],
    ["Techstars", "Accelerator", "United States", "1,671", "techstars"],
    ["500 Global", "VC", "United States", "958", "500-global"],
    ["Plug and Play", "Accelerator", "United States", "486", "plug-and-play"],
    ["Andreessen Horowitz", "VC", "United States", "415", "andreessen-horowitz"],
    ["General Catalyst", "VC", "United States", "399", "general-catalyst"],
    ["Antler", "Accelerator", "United States", "362", "antler"],
    ["SOSV", "Accelerator", "United States", "352", "sosv"],
    ["Alumni Ventures", "VC", "United States", "348", "alumni-ventures"],
    ["Soma Capital", "VC", "United States", "293", "soma-capital"],
    ["FJ Labs", "VC", "United States", "263", "fj-labs"],
    ["Sequoia Capital", "VC", "United States", "250", "sequoia-capital"],
    ["Accel", "VC", "United States", "231", "accel"],
    ["Lightspeed Venture Partners", "VC", "United States", "217", "lightspeed-vp"],
    ["SV Angel", "Angel Group", "United States", "212", "sv-angel"],
    ["Pioneer Fund", "VC", "United States", "186", "pioneer-fund"],
    ["Khosla Ventures", "VC", "United States", "174", "khosla-ventures"],
    ["Global Founders Capital", "VC", "Germany", "174", "global-founders-capital"],
    ["First Round Capital", "VC", "United States", "170", "first-round-capital"],
    ["Kima Ventures", "VC", "France", "165", "kima-ventures"],
    ["BoxGroup", "VC", "United States", "163", "boxgroup"],
    ["Founders Fund", "VC", "United States", "153", "founders-fund"],
    ["Lerer Hippeau", "VC", "United States", "144", "lerer-hippeau"],
    ["GV", "Corporate VC", "United States", "139", "gv"],
    ["Liquid 2 Ventures", "VC", "United States", "138", "liquid-2-ventures"],
    ["New Enterprise Associates", "VC", "United States", "137", "new-enterprise-associates"],
    ["Goodwater Capital", "VC", "United States", "137", "goodwater-capital"],
    ["Precursor Ventures", "VC", "United States", "134", "precursor-ventures"],
    ["Greycroft", "VC", "United States", "128", "greycroft"],
    ["Index Ventures", "VC", "United States", "121", "index-ventures"],
    ["Seedcamp", "VC", "United Kingdom", "121", "seedcamp"],
    ["True Ventures", "VC", "United States", "119", "true-ventures"],
    ["Slow Ventures", "VC", "United States", "118", "slow-ventures"],
    ["Gaingels", "Angel Group", "United States", "118", "gaingels"],
    ["Initialized Capital", "VC", "United States", "117", "initialized-capital"],
    ["(ERA) Entrepreneurs Roundtable Accelerator", "Accelerator", "United States", "113", "era-entrepreneurs-roundtable-accelerator"],
    ["LocalGlobe", "VC", "United Kingdom", "112", "localglobe"],
    ["NFX", "VC", "United States", "111", "nfx"],
    ["Foundation Capital", "VC", "United States", "103", "foundation-capital"],
    ["Draper Associates", "VC", "United States", "103", "draper-associates"],
    ["468 Capital", "VC", "Germany", "103", "468-capital"],
    ["Speedinvest", "VC", "Austria", "102", "speedinvest"],
    ["Bessemer Venture Partners", "VC", "United States", "100", "bessemer-vp"],
    ["Pear VC", "VC", "United States", "99", "pear-vc"],
    ["Felicis Ventures", "VC", "United States", "98", "felicis-ventures"],
    ["Right Side Capital", "VC", "United States", "96", "right-side-capital"],
    ["8VC", "VC", "United States", "94", "8vc"],
    ["Rebel Fund", "VC", "United States", "94", "rebel-fund"],
    ["FundersClub", "VC", "United States", "94", "fundersclub"],
    ["Bloomberg Beta", "Corporate VC", "United States", "91", "bloomberg-beta"],
  ].map(([name, kind, country, rounds, slug]) => ({
    name,
    detail: kind + ' · ' + country,
    metric: rounds + ' seed rounds',
    url: 'https://indexed.vc/investors/' + slug
  }));

  window.TwinPeopleCollections = [
    {
      id: 'seed-investors',
      category: 'Investors',
      ranked: true,
      title: '50 most active seed investors',
      description: 'Browse venture firms, accelerators and angel groups ranked by documented seed rounds.',
      source: {
        label: 'Indexed.vc seed investor ranking',
        url: 'https://indexed.vc/reports/most-active-investors/seed',
        note: 'December 2026 snapshot. Indexed.vc ranks investors by documented seed-round participation in its database.'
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
          name: 'Mark Loranger',
          detail: 'Braavo Capital · CEO and co-founder',
          metric: 'App growth financing',
          url: 'https://www.prnewswire.com/news-releases/braavo-capital-commits-over-60mm-to-ua-cohort-financing-facilities-302915373.html',
          avatar: 'https://www.getbraavo.com/wp-content/images/Mark_Loranger.png',
          avatarSource: 'https://www.getbraavo.com/cc2018/'
        },
        {
          name: 'Jeff Cohen',
          detail: 'PvX Partners · Head of Origination',
          metric: 'New-user cohort financing',
          url: 'https://pvxpartners.com/team',
          avatar: 'https://esportsta.org/wp-content/uploads/2021/08/1516851660255.jpeg',
          avatarSource: 'https://esportsta.org/esportsnext-2021-fall/speakers/'
        },
        {
          name: 'Pranav Singhvi',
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
          url: 'https://www.ycombinator.com/companies/retell-ai'
        },
        {
          name: 'Cassidy Dalva',
          detail: 'Miso Labs · Co-founder and CEO',
          metric: 'Expressive speech models',
          url: 'https://www.ycombinator.com/companies/miso-labs'
        },
        {
          name: 'Beknazar Abdikamalov',
          detail: 'Speko · Founder and CEO',
          metric: 'Voice model routing and business calls',
          url: 'https://www.ycombinator.com/companies/speko'
        },
        {
          name: 'Kartik Sawhney',
          detail: 'Samora AI · Co-founder and CEO',
          metric: 'Multilingual voice agents',
          url: 'https://www.ycombinator.com/companies/samora-ai'
        }
      ]
    }
  ];
})();
