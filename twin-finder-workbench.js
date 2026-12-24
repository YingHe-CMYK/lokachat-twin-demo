/* LokaChat AI 分身 · v17 简体中文极简编辑部空间工作台
 * - 0 毫秒即稳定布局：3 步极简引导（起名 → Google 授权 → 选择与代价）→ 双栏工作台
 * - 紧扣《透视 1.0》《折叠 1.0》《分身找人 1.0》完整机制与术语
 * - 统一悬停微提示 👍 / 👎（「有帮助」/「不准确」）驱动 4 大非大模型底层支柱
 * - 自我进化邮件 Agent（第 1 代 → 第 2 代 → 第 3 代 → 第 4 代+）与双分身实时预检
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
   * 简体中文高管级产品文案库（说人话 · 无翻译腔 · 忠实于三份原文档）
   * ============================================================================ */
  const BEHAVIOR_SOURCES = [
    { id: 'docs', label: '文档', tip: '只看你反复改过的方案和表格，绝不改动' },
    { id: 'calendar', label: '日历', tip: '只看你哪些会聊得久、哪些早早结束' },
    { id: 'chats', label: '聊天', tip: '只看你私下最常向同行打听什么' },
    { id: 'email', label: '邮件', tip: '只看你秒回谁、晾着谁' },
    { id: 'contacts', label: '通讯录', tip: '只看你和哪些熟人合作过、互相帮过忙' }
  ];

  const TWIN_NAME_PRESETS = ['诺拉', '林澈', '小维'];

  const CHOICE_COST_PRESETS = [
    {
      id: 'choice_audited_over_deck',
      choice: '停掉美化 PPT，花三周把 40 家客户的真实收款账对干净',
      costPaid: '推掉了两场只看 PPT 的投资人引荐',
      signalText: '宁可推掉两场只看 PPT 的饭局，也要先核完 40 家真实账单——你只认看得懂数据的内行。',
      thesisByLayer: {
        mid: '你宁可推掉两场投资人引荐也要先对干净 40 家收款账——你只想见真正看得懂业务真数据的内行。',
        deep_upward: '你花三周对干净了 40 家客户的真实账单——手里筹码已经够格直接见大老板，不用再找小顾问磨时间。',
        deep_downward: '账单表改了 4 遍，但最关键的那页——「客户违约了怎么兜底」——一直压着没发出去。',
        route: '想见 Harry 别硬发陌生邮件——先把整理好的收款表发给熟人 Will，一句话别提求引荐。'
      },
      actionNow: '15 分钟：不发 PPT，把 1 页真实数据发给 1 位头部大佬，只请他挑挑毛病'
    },
    {
      id: 'choice_stalled_tier1',
      choice: '连见了好几位小顾问暖场，给大老板的邮件一直压在草稿箱',
      costPaid: '耗掉一个月时间，还是没见到拍板的人',
      signalText: '耗掉一个月见小顾问，把大老板的邮件压在草稿箱——你缺的只是不尴不尬的开场方式。',
      thesisByLayer: {
        mid: '连见一个月小顾问不是不努力——你只是不想硬推销，想找个自然切进大老板视野的办法。',
        deep_upward: '你把整月时间给了拍不了板的小顾问——其实手里 40 家真实收款账，今天就已经够格直接见大老板。',
        deep_downward: '一直跟安全的小顾问反复练手，不知不觉拖延了把 1 页真数据摆给拍板人看的那一刻。',
        route: '不用硬发陌生信给 Harry——先把欠熟人 Will 的表发过去，他顺手牵线最体面。'
      },
      actionNow: '15 分钟：推掉 1 场顾问闲聊，发封短邮件请头部大佬挑 1 页数据毛病'
    },
    {
      id: 'choice_held_back_favor',
      choice: '答应熟人的资料还没交，忍着没开口求他帮忙引荐',
      costPaid: '守住了分寸，但最想见的人拖了两周',
      signalText: '宁可把最想见的人拖两周，也不透支熟人情面——你把长远交情看得比一时快慢更重。',
      thesisByLayer: {
        mid: '宁可多等两周也不透支熟人情面——你要的不是群发碰运气，是越走越稳的靠谱口碑。',
        deep_upward: '先还人情再开口，在大老板圈子里非常稀缺——加上你过往准时交付的记录，今天完全够格直聊。',
        deep_downward: '总想把表格打磨到 100 分再交，不知不觉把好分寸拖成了整整两周的停滞。',
        route: '你的分寸感全对，只差最后一步——今天先把表发给 Will，什么都不求，等他主动牵线。'
      },
      actionNow: '8 分钟：把做好 95% 的表格发给 Will，全文不提任何请求'
    }
  ];

  const SCOPED_SIGNALS_BY_LAYER = {
    mid: [
      { scope: 'email', src: '看你的邮件', text: '有人问客户真实流失，你 20 分钟就秒回；两封大基金介绍信却晾了 11 天。' },
      { scope: 'docs', src: '看你的文档', text: '40 家客户的真实收款表改了 4 遍，融资 PPT 已经三周没打开。' },
      { scope: 'calendar', src: '看你的日历', text: '三场只吹市场有多大、不看具体数据的会，你都 20 分钟就结束了。' },
      { scope: 'chats', src: '看你的聊天', text: '开完会你总问同行「谁懂怎么看现金流」，从来不问「谁给钱最多」。' },
      { scope: 'contacts', src: '看你通讯录', text: '秒回你的全是做过业务的实干派，几乎没有泛泛而谈的中介。' }
    ],
    deep_upward: [
      { scope: 'docs', src: '看你的文档', text: '40 家客户的真实账单里，你抓出了小客户最容易流失的规律，这正是大机构最头疼的。' },
      { scope: 'calendar', src: '看你的日历', text: '同一周排了 4 场小顾问聊天，没留 1 个空档给真正能拍板的大佬。' },
      { scope: 'email', src: '看你的邮件', text: '写给 2 位行业大佬的邮件在草稿箱压了 10 天，小中介倒是当天就回了。' },
      { scope: 'chats', src: '看你的聊天', text: '你私下问同行要不要先做全套资料库——其实手里这 1 页真数据就已经够聊了。' },
      { scope: 'contacts', src: '看你通讯录', text: '你最近 2 次合作全都准时交付、没扯皮，比大多数陌生推销信硬气得多。' }
    ],
    deep_downward: [
      { scope: 'docs', src: '看你的文档', text: '21 天改了 4 遍 PPT，最关键的「出了风险怎么兜底」那一页还是 3 句空话。' },
      { scope: 'email', src: '看你的邮件', text: '有 2 位合作方问「账单出问题怎么兜底」，你晾了 11 天还没回。' },
      { scope: 'calendar', src: '看你的日历', text: '这个月 3 次把空闲下午填成了熟人闲聊，没约真正挑刺的内行。' },
      { scope: 'chats', src: '看你的聊天', text: '你说想打磨完美再发——其实让内行挑一次刺，顶得上自己闷头改 4 遍。' },
      { scope: 'contacts', src: '看你通讯录', text: '2 位信任你的行内熟人 3 周没联系了，你却一直在到处找陌生人。' }
    ],
    route: [
      { scope: 'email', src: '看你的邮件', text: '14 天前 Will 明说过：只要看到你整理好的账单表，他就帮你引荐 Harry。' },
      { scope: 'docs', src: '看你的文档', text: '答应给 Will 的表格上周二就做好了 95%，一直压着没发。' },
      { scope: 'contacts', src: '看你通讯录', text: 'Will 和 Harry 本来就熟，你之前还准时给 Will 交过报告。' },
      { scope: 'calendar', src: '看你的日历', text: 'Harry 年底排满了，这周发给 Will，刚好接上 1 月中旬的新空档。' },
      { scope: 'chats', src: '看你的聊天', text: '你说过不想欠 Will 人情——先把表格干干净净交上去，正好不欠人情。' }
    ]
  };

  const GUESS_EN_BY_LAYER = {
    mid: {
      tabLabel: '你真想要的',
      eyebrow: '从你的行动看出来的',
      surfacePrompt: '「帮我多找几位靠谱的投资人」',
      gapLeftLabel: '你嘴上说的',
      gapLeftVal: '多约几位靠谱投资人聊聊',
      gapRightLabel: '你实际行动',
      gapRightVal: '只肯花时间聊真数据，讨厌画大饼',
      thesis: '你其实不想泛泛找投资人——你只想见真正看得懂业务真数据的内行。',
      whyItMatters: '普通基金要看三周 PPT；懂流水的内行 15 分钟就够看懂。',
      actions: [
        { id: 'act_mid_1', title: '2 分钟：按「懂数据的内行」标准，马上试挑 5 个人', meta: '直接过滤掉只看 PPT 的泛泛机构', cta: '记入待办' },
        { id: 'act_mid_2', title: '10 分钟：跳过 PPT，把 1 页真数据发给 1 位内行试探', meta: '看看真数据是不是回得更快', cta: '记入待办' }
      ],
      falsifierFull: '下面试挑的 5 位内行里，如果值得深聊的不到 4 位，算我猜错。',
      falsifierWindow: '7 天后自动核对'
    },
    deep_upward: {
      tabLabel: '你其实够得上',
      isBreakthrough: true,
      eyebrow: '别低估自己',
      surfacePrompt: '「先找小顾问暖场，磨顺了再见大老板」',
      gapLeftLabel: '你现在在忙',
      gapLeftVal: '排满拍不了板的小顾问闲聊',
      gapRightLabel: '你手里筹码',
      gapRightVal: '今天就能直接约大老板聊真数据',
      thesis: '你还在约拍不了板的小顾问——其实你手里那份 40 家客户的真实账单，今天就已经够格直接见大老板。',
      whyItMatters: '大老板只看真实数据，不爱看包装。拿下 1 位标杆，顶过 10 场无效暖场。',
      actions: [
        { id: 'act_up_1', title: '15 分钟：不发 PPT，把 1 页真实数据发给 1 位大老板请他挑挑毛病', meta: '不推销、不谈条件，直接拿现成干货开聊', cta: '记入待办' },
        { id: 'act_up_2', title: '3 分钟：推掉下周 1 场顾问闲聊，把时间留给能拍板的人', meta: '别再把好时间耗在拍不了板的人身上', cta: '记入待办' }
      ],
      falsifierFull: '发给 2 位大老板看，14 天内没人追问一句，算我高估了。',
      falsifierWindow: '14 天后自动核对'
    },
    deep_downward: {
      tabLabel: '你一直在躲的',
      isBlindSpot: true,
      eyebrow: '说直白模式解锁',
      surfacePrompt: '「见人前，再把 PPT 润色一遍」',
      gapLeftLabel: '你一直在忙',
      gapLeftVal: '闷头把 PPT 改了 4 遍',
      gapRightLabel: '你一直没做',
      gapRightVal: '把 1 页「出了风险怎么兜底」发给拍板人看',
      thesis: '这三周你把 PPT 改了 4 遍，但最关键的那页——「客户违约了怎么兜底」——一直没发出去给对方看。',
      whyItMatters: '自己闷头改稿最耽误时间。把最难答的风险坦诚写在一页纸上，反而最快赢信任。',
      actions: [
        { id: 'act_down_1', title: '10 分钟：用 3 句大白话写清怎么兜底，发给 1 位熟人把关', meta: '让真内行挑一次刺，顶得上改第 5 遍 PPT', cta: '记入待办' },
        { id: 'act_down_2', title: '1 分钟：7 天内不再改 PPT，先听听外面真反应', meta: '停掉闭门打磨，拿真实反馈', cta: '记入待办' }
      ],
      falsifierFull: '这周直接发旧 PPT，对方第一句没问风险兜底，算我看偏了。',
      falsifierWindow: '7 天后自动核对'
    },
    route: {
      tabLabel: '最省力的路',
      isRoute: true,
      eyebrow: '现成的近路',
      surfacePrompt: '「给 Harry 写封更用心的陌生邮件」',
      gapLeftLabel: '费劲的弯路',
      gapLeftVal: '直接发陌生邮件（成功率约 24%）',
      gapRightLabel: '现成的近路',
      gapRightVal: '先给熟人 Will 交表，请他牵线（约 68%）',
      thesis: '想见 Harry 别硬发陌生邮件——今天先把欠 Will 的那份表格发过去，一句话都别提求引荐。',
      whyItMatters: '先还上人情，既不伤交情、对方更愿意主动帮你搭桥，还能多记 1 次靠谱记录。',
      actions: [
        { id: 'act_route_1', title: '8 分钟：把做好 95% 的表格发给 Will，全文不提任何请求', meta: '把冷冰冰赌运气，变成熟人顺手牵线', cta: '记入待办' },
        { id: 'act_route_2', title: '2 分钟：先别直发 Harry，等 Will 回消息再说', meta: '守住熟人情面，不提前把路走死', cta: '记入待办' }
      ],
      falsifierFull: '发给 Will 满 14 天没回音，说明这条熟人路不通，自动改直连。',
      falsifierWindow: '14 天后自动核对'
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
    if (scopeCount === 0 && hasChoiceCost) honestyNote = '只看了你刚选的那件事，没看 Google 记录，所以我把把握调低了。';
    else if (scopeCount === 0 && !hasChoiceCost) honestyNote = '现在啥记录都没看，我只能瞎猜——开 2 项记录或填个选择会准得多。';
    else if (scopeCount === 1) honestyNote = '只看了 1 项 Google 记录，样本偏少，把握已如实调低。';
    return { probPct: adjusted, isLow: scopeCount < 2, honestyNote };
  }

  function formatProvenanceSummary(scopesSet, choiceRecord) {
    const ordered = BEHAVIOR_SOURCES.filter(s => scopesSet.has(s.id)).map(s => s.label);
    const parts = [];
    if (ordered.length) parts.push(`看了你的${ordered.join('、')}`);
    if (choiceRecord && (choiceRecord.choice || choiceRecord.costPaid)) parts.push('刚选的事');
    return parts.length ? parts.join(' + ') : '暂未连接任何记录';
  }

  const IV_EN_BY_ID = {
    cf_fulfill_overdue: {
      cat: '先还人情',
      where: '先把两周前答应 Will Davis 的 40 家客户收款表发过去——一句话别提求引荐。',
      impact: '他主动帮你引荐的机会从 6 成提到 9 成（整体谈成机会 +7%）；代价是花半天整理干净、先忍住不求人。',
      falsifier: '发过去 14 天 Will 没回，或说不方便介绍 Harry，就算无效。'
    },
    cf_flip_direct_to_counterparty: {
      cat: '找熟人牵线',
      where: '让熟人 Will Davis 顺手引荐，别直接发陌生开发信。',
      impact: '约上第一面的机会从 24% 跳到 68%（整体成功率 +18%）；代价是欠他一个人情、多等 4 天。',
      falsifier: '两周内 Will 还没帮忙发一句引荐消息，就换路。'
    },
    cf_three_party_ring: {
      cat: '找行家背书',
      where: '先把隐去客户名的 40 家数据发给 Elena Park（独立风控团队）核验签字。',
      impact: '提前打消「数据是不是自己编的」疑虑，约上深聊机会从 42% 提到 68%；代价是多花 5–7 天。',
      falsifier: '对方看到独立核验报告，还是怀疑数据不真实，就算没用。'
    },
    cf_story_cohort_review: {
      cat: '先请教不推销',
      where: '第一封信绝不谈融资和条件，只约 15 分钟请对方给 1 页数据挑毛病。',
      impact: '约上深聊的机会 +14%，就算没成也不伤交情；代价是正式谈合作晚 1–2 周。',
      falsifier: '聊完这 1 页数据，对方完全没追问下一步，说明不感兴趣。'
    },
    cf_far_reference_node: {
      cat: '先啃 1 位标杆',
      where: '先集中火力拿下 1 位业内公认的标杆大佬——他点个头，后面 3 家会顺势跟进。',
      impact: '后面别人跟进的意愿 +22%；代价是第一笔金额不大（$1M–$2M），多留 2–3 周等口碑发酵。',
      falsifier: '过了 90 天，这位标杆大佬没带出任何一家跟进。'
    },
    cf_terms_pilot_tranche: {
      cat: '21 天小试跑',
      where: '第一天别要大额承诺，改成 21 天小额试跑（只看真实数据，不用担大风险）。',
      impact: '不用等大机构漫长审批，谈成概率 +12%；代价是起步金额减半，后面加量看 21 天实测。',
      falsifier: '门槛降这么低，对方还是超过 3 周没回音，直接放弃。'
    }
  };

  const TRYPICK_EN_BY_KEY = {
    'exchange:pipe:harry-hurst': 'Pipe 联创 — 做过订阅收入融资，最看重真实账单，可请 Will Davis 熟人牵线。',
    'fuseai.com|saurav-bubber': 'Fuse AI CEO — 曾把 Deel 年收入从 5000 万做到 6 亿美元，极懂怎么挑真买家。',
    'certus-ai.com|adam-gamieldien': 'Certus AI 营收负责人 — 天天盯着实体店真实收银流水，典型数据派。',
    'exchange:acquire-com:andrew-gazdecki': 'Acquire.com 创始人 — 做过软件公司买卖平台，坚持每一笔先核验真实资金。',
    'exchange:flippa-com:dave-slutzkin': 'Flippa.com 创始人 — 做线上业务交易平台，直接核对原始收款和广告后台。',
    'exchange:iex:brad-katsuyama': 'IEX 交易所联创 — 靠把交易规则做透明，啃下了华尔街最挑剔的大客户。',
    'exchange:uniswap:hayden-adams': '换个圈子试试：Uniswap 创始人，靠 3 万美元把交易池滚起来——测测你喜不喜欢这种狠人。'
  };

  const TOP3_EN_BY_SLUG = {
    'harry-hurst': {
      fit: '做过 Pipe 订阅融资平台，一眼能看出哪家客户续费靠不住。',
      path: '可以请熟人 Will Davis 牵线——先把答应 Will 的表发过去就行。',
      timing: '助理刚打听完：年底排满了，1 月第二周起有空。',
      drafts: [
        'Harry 你好，正把整理好的 40 家客户真实收款表发给 Will Davis，他建议一定请你把把关。\n\n对照真实收款后，我们发现 3 类表面好看、其实掉单极快的客户。不谈条件——1 月中旬方便约 15 分钟，请你挑挑这 1 页拆解里的毛病吗？',
        'Harry 你好，读过你聊 Pipe 早期怎么撬动首批大客户的访谈。\n\n我们刚核完 40 家订阅公司的真实收款，正在跑 21 天小试测。1 月方便请教 15 分钟，听听你当年看到什么信号会直接否掉一家看似稳健的公司吗？'
      ]
    },
    'saurav-bubber': {
      fit: '带 Deel 一路做到 6 亿美元年收入，现在做 Fuse AI，最懂真买家怎么想。',
      path: '可以直接联系，附带你的靠谱记录（2 次准时兑现 · 0 爽约）加分。',
      timing: '助理刚打听完：这个月正好在看新年数据合作，现在找他正合适。',
      drafts: [
        'Saurav 你好，很关注你从 Deel 增长一线转做 Fuse AI 的判断。\n\n我们刚核完 40 家公司的真实收款流水，发现早期付款卡顿和掉单之间有条报表里看不见的强规律。不推销——这个月有空花 15 分钟交换 1 页实测结论吗？',
        'Saurav 你好，做大规模增长最清楚口头意向水分有多大。\n\n我们做了个轻量 21 天只读收款测试，直接从真实收款挑出高留存客户。想约 15 分钟聊聊，你们现在最信哪类真信号？'
      ]
    },
    'adam-gamieldien': {
      fit: 'Certus AI 营收负责人，天天看餐饮店真实收银流水，是个讲数据的实干派。',
      path: '已核实创始人直连方式，直接发 1 页数据拆解切入最快。',
      timing: '助理刚打听完：下周二起有 20 分钟同行交流空档。',
      drafts: [
        'Adam 你好，很欣赏 Certus AI 直接从餐饮店漏单痛点做出来的打法。\n\n我们最近核了 40 家订阅公司的真实收款流水，拆出小客户最常见的 3 种掉单前兆。不推销——1 月方便花 15 分钟交换 1 页笔记吗？',
        'Adam 你好，直接连着收银机流水，你们对中小商户真实生意好坏的体感比绝大多数人都准。\n\n我们正和几位实干派合做一份 21 天真实收款对照，很想听你判断哪一环最容易先出问题。'
      ]
    }
  };

  const PLAY_EN_MAP = {
    review_first: { title: '先请他挑挑毛病', hint: '最划算 · 不伤交情', upside: '约 $10M 合作机会', downside: '没成零损失', horizon: '大约 14 天' },
    small_pilot: { title: '先约 21 天小试跑', hint: '最容易点头', upside: '约 $2.5M 试跑', downside: '起步小，看结果再加', horizon: '大约 21 天' },
    direct_anchor: { title: '直接谈牵头大单', hint: '一步到位 · 风险偏高', upside: '$10M+ 大单', downside: '被拒会耗掉熟人情面', horizon: '大约 30 天' }
  };

  const A2A_SCRIPTS_EN = {
    'harry-hurst': [
      { type: 'disclose', typeLabel: '先打招呼', from: 'your_twin', text: '你好，我是创始人的 AI 助理，帮老板提前问问档期。先说好，今天绝不谈估值、价格或任何条件。', citation: '' },
      { type: 'ask', typeLabel: '问问空档', from: 'your_twin', text: '想问下 Harry 1 月有没有 15 分钟空，顺手看一眼我们 40 家客户的真实收款拆解？Will Davis 已经看过这组数了。', citation: '' },
      { type: 'answer', typeLabel: '对方回复', from: 'their_twin', text: '你好，我是 Harry 的助理。他年底排满了，1 月第二周起有新空档。他只看真实收款数据，不爱看包装 PPT。', citation: '' },
      { type: 'judge', typeLabel: '觉得靠谱', from: 'their_twin', text: '挺对路，值得约 15 分钟聊数据。你们过往 2 次准时交付、0 爽约的记录也核对过了。具体合作留给两位老板自己聊。', citation: '' },
      { type: 'handoff', typeLabel: '请你出手', from: 'relay', text: '两边助理都问妥了（全程没谈价）。1 月中旬空档已确认，现在轮到你亲自发第一封信。', citation: '' }
    ],
    'saurav-bubber': [
      { type: 'disclose', typeLabel: '先打招呼', from: 'your_twin', text: '你好，我是创始人的 AI 助理，帮老板问问 Saurav 最近有没有兴趣交流真实客户收款数据，绝不推销也不谈条件。', citation: '' },
      { type: 'ask', typeLabel: '问问空档', from: 'your_twin', text: '听说 Saurav 这个月在对比真实收款信号和销售口头汇报的差距，我们刚整理的 40 家实测对他有帮助吗？', citation: '' },
      { type: 'answer', typeLabel: '对方回复', from: 'their_twin', text: '我是 Saurav 的助理。太巧了，他这个月正好在盯这块，只要是扎实数据，他回消息很快。', citation: '' },
      { type: 'judge', typeLabel: '觉得靠谱', from: 'their_twin', text: '很适合约 15 分钟同行对聊。你们准时交付的记录没问题，具体合作让两位老板自己聊。', citation: '' },
      { type: 'handoff', typeLabel: '请你出手', from: 'relay', text: '两边助理都聊妥了（全程没谈价）。这个月正好有空，现在可以由你亲自发第一封信。', citation: '' }
    ],
    'adam-gamieldien': [
      { type: 'disclose', typeLabel: '先打招呼', from: 'your_twin', text: '你好，我是创始人的 AI 助理，替老板打听下 Adam 最近方不方便交流商户真实收款流水，不推销、不谈条款。', citation: '' },
      { type: 'ask', typeLabel: '问问空档', from: 'your_twin', text: '你们直接连着餐厅收银机流水，Adam 有没有兴趣花 15 分钟，交换一下我们发现的 3 种小客户掉单信号？', citation: '' },
      { type: 'answer', typeLabel: '对方回复', from: 'their_twin', text: '我是 Adam 的助理。他这周在忙产品闭关，下周二起开放同行交流空档，他对真实收银流水很感兴趣。', citation: '' },
      { type: 'judge', typeLabel: '觉得靠谱', from: 'their_twin', text: '非常适合两位创始人私下交流数据。靠谱记录核对通过（0 爽约），后续全交由老板本人推进。', citation: '' },
      { type: 'handoff', typeLabel: '请你出手', from: 'relay', text: '两边助理都确认合适了（全程没谈价）。下周二起就能约，现在由你亲自写第一封信。', citation: '' }
    ]
  };

  function localizeTryPickReason(item) {
    if (!item) return '';
    if (TRYPICK_EN_BY_KEY[item.key]) return TRYPICK_EN_BY_KEY[item.key];
    const p = item.person || {};
    const org = p.organization || '一线实干团队';
    const role = localizeRoleShort(p.role);
    if (item.isExplorer) {
      return `换个圈子试试：${org}${role ? `（${role}）` : ''} — 测测你喜不喜欢相邻圈子的实干派。`;
    }
    return `${org}${role ? ` · ${role}` : ''} — 做过一线业务或资金判断，拿他来对一下你的挑人眼光。`;
  }

  function localizeRoleShort(rawRole) {
    const r = String(rawRole || '').trim();
    if (!r) return '';
    if (/Co-founder.*CEO/i.test(r)) return '联合创始人 / CEO';
    if (/Co-founder/i.test(r)) return '联合创始人';
    if (/Founder/i.test(r)) return '创始人';
    if (/Managing Director|Managing Partner/i.test(r)) return '董事总经理';
    if (/General Partner|Partner/i.test(r)) return '合伙人';
    if (/\bCEO\b/i.test(r)) return 'CEO';
    if (/\bCRO\b/i.test(r)) return '营收负责人';
    if (/\bCTO\b/i.test(r)) return 'CTO';
    if (/VP|Head/i.test(r)) return '业务负责人';
    return r;
  }

  function localizeFptReasons(item) {
    const p = item?.person || {};
    const slug = slugForPerson(p);
    const preset = TOP3_EN_BY_SLUG[slug];
    if (preset) return preset;
    const fpt = item?.fpt || {};
    const bestPath = fpt?.exchange?.bestPath;
    const org = p.organization || '一线团队';
    const role = localizeRoleShort(p.role);
    const srcCount = (p.sources || []).length;
    const fit = `${org}${role ? `（${role}）` : ''}，查过 ${Math.max(2, srcCount)} 处公开实绩，背景和你要找的人很合拍。`;
    const path = bestPath?.introducerName
      ? `可以请熟人 ${bestPath.introducerName.split(' (')[0]} 牵线${bestPath.overduePromise ? '（先把答应他的资料发过去就行）' : '，熟人路线已经打通'}。`
      : '已核实本人直连方式，发信时附上你的靠谱记录就能加分。';
    const timing = '助理刚打听完：近期有 15 分钟同行交流空档，偏好看 1 页干货数据。';
    return { fit, path, timing };
  }

  function slugForPerson(person) {
    return String(person?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function getActiveTwinName() {
    return (STATE.twinNameInput || window.TwinMindEngine?.getState?.()?.twinName || '诺拉').trim() || '诺拉';
  }

  function buildScriptForCandidate(cand) {
    const slug = slugForPerson(cand.person);
    const twinName = getActiveTwinName();
    const base = A2A_SCRIPTS_EN[slug];
    if (base) {
      return base.map(row => ({
        ...row,
        text: row.text.replace('我是创始人的 AI 助理', `我是 ${twinName}（老板的 AI 助理）`)
      }));
    }
    const first = (cand.person.name || '对方').split(' ')[0];
    const org = cand.person.organization || '对方团队';
    return [
      { type: 'disclose', typeLabel: '先打招呼', from: 'your_twin', text: `你好，我是 ${twinName}（老板的 AI 助理），提前帮问下 ${first} 近期空档，绝不谈价格或条件。`, citation: '' },
      { type: 'ask', typeLabel: '问问空档', from: 'your_twin', text: `请问 ${first} 这个月有 15 分钟空，交换一下我们 40 家客户真实收款的发现吗？`, citation: '' },
      { type: 'answer', typeLabel: '对方回复', from: 'their_twin', text: `我是 ${org} ${first} 的助理。只要是扎实干货都很欢迎——比起 PPT，更爱看 1 页真数据。`, citation: '' },
      { type: 'judge', typeLabel: '觉得靠谱', from: 'their_twin', text: '适合约 15 分钟同行对聊。靠谱记录核对通过（0 爽约），具体合作留给两位老板自己聊。', citation: '' },
      { type: 'handoff', typeLabel: '请你出手', from: 'relay', text: '两边助理都问妥了（全程没谈价）。现在轮到你亲自发第一封信。', citation: '' }
    ];
  }

  /* ============================================================================
   * 动态引擎输出大白话映射（保持底层 TwinReplyOptimizer / Passport 评测 100% 不受影响）
   * ============================================================================ */
  function localizeEmailBundle(item, eaBundle, variantIdx, bestPath, passport) {
    const p = item?.person || {};
    const first = (p.name || '对方').split(' ')[0];
    const org = p.organization || '贵司';
    const gen = eaBundle?.generation || 1;
    const introShort = bestPath?.introducerName ? bestPath.introducerName.split(' (')[0] : '';
    const hasWarm = Boolean(introShort);
    const warmText = hasWarm ? `${introShort} 推荐` : org;
    const vCount = passport?.verifiedCount ?? passport?.totalCount ?? 2;
    const dCount = passport?.defaultCount ?? 0;
    const genome = window.TwinReplyOptimizer?.getGenome?.();
    const avoidCount = genome?.learnedAvoidPhrases?.length || 0;

    if (gen <= 1) {
      return {
        subject: `想就 40 家客户真实数据向你请教一下`,
        body: variantIdx === 1
          ? `${first} 你好，最近挺好吧？一直很关注你在 ${org} 做出来的成绩。我们最近刚把 40 家订阅客户的真实收款记录对了一遍。${hasWarm ? `${introShort} 正在看这份表，说你这方面最有经验，推荐我来请教。` : `觉得你在 ${org} 的一线经验特别对路。`}（附上我的靠谱记录：${vCount} 次准时交付，${dCount} 爽约）如果最近方便，很想约个时间听听你挑客户的经验。`
          : `${first} 你好，祝这周顺利。一直关注你在 ${org} 的打法，我们刚核对完 40 家订阅公司的真实收款账单。${hasWarm ? `${introShort} 提到你对这类客户数据最敏感。` : `结合你在 ${org} 的一线经历，觉得你会对这组真数据有兴趣。`}（我的靠谱记录：${vCount} 次准时交付，${dCount} 爽约）方便的话，很想约 15 分钟向你请教一下。`,
        summary: '第 1 版初稿：把熟人和靠谱记录都交代清楚了，但开头客套话还有点多。'
      };
    }

    if (gen === 2) {
      return {
        subject: `40 家客户真实收款里发现的 3 个坑（${warmText}）`,
        body: variantIdx === 1
          ? `${first} 你好——我们刚核完 40 家公司的真实收款记录，挑出了 62% 表面好看、其实很快掉单的隐性坑。${hasWarm ? `${introShort} 说你最擅长一眼抓出这种问题。` : `你们在 ${org} 天天看真流水，应该最有体感。`}（过往 ${vCount} 次合作全部准时，${dCount} 扯皮）方便约 15 分钟，把这 1 页发现发你挑挑毛病吗？`
          : `${first} 你好——刚把 40 家订阅公司的真实收款对干净，发现 3 种普通报表里根本看不见的掉单前兆。${hasWarm ? `${introShort} 正在看这份表，说你在 ${org} 看数眼光最毒。` : `结合你在 ${org} 的实干经验，这组结论直接相关。`}（过往 ${vCount} 次合作准时交付，${dCount} 扯皮）方便花 15 分钟互换下这 1 页实测吗？`,
        summary: '删掉了全部客套寒暄，第一句直接甩干货，篇幅砍掉四分之一。'
      };
    }

    if (gen === 3) {
      return {
        subject: `1 月中旬约 15 分钟？发你 1 页真实收款拆解（${warmText}）`,
        body: variantIdx === 1
          ? `${first} 你好——刚用真实银行和支付流水对完 40 家客户（不是企业自己填的数）。助理提前问过，你 1 月中旬刚好有空档（${hasWarm ? `${introShort} 牵线` : '同行直连'} · 我过往 ${vCount} 次交付 ${dCount} 爽约）。不推销、不谈条件：我先发 1 页异常清单给你把把关，1 月中旬抽 15 分钟聊聊行吗？`
          : `${first} 你好——刚把 40 家订阅公司的原始收款对完（直接看银行和支付通道，零水分）。助理提前打听过，你 1 月中旬有空（${hasWarm ? `${introShort} 牵线` : '同行直连'} · ${vCount} 次交付 ${dCount} 爽约）。不谈条款：先发 1 页拆解给你挑毛病，1 月中旬约 15 分钟方便吗？`,
        summary: '塞进了助理刚打听好的 1 月空档，点明「不是自己填的假数」，不推销、零压力。'
      };
    }

    const body4 = `${first} 你好，40 家真实收款流水刚核完，帮把踩坑率降了一多半（62%，全原始数据）。听说你 1 月中旬有空，不谈条件，先把 1 页表发你扫一眼。值不值得花 15 分钟挑刺，回个「行」或「先不」就行？`;
    const avoidNote = avoidCount > 0 ? `避开了 ${avoidCount} 个你不喜欢的套话，` : '';
    return {
      subject: `1 月中旬 15 分钟：40 家真实收款拆解（${warmText}）`,
      body: body4,
      summary: `完全按真人老板口吻压到 3 句话，${avoidNote}结尾用「回个行或先不」，对方 2 秒就能回。`
    };
  }

  function localizeReceptionText(rawText, twinName) {
    const s = String(rawText || '');
    if (/Switched to direct founder contact/i.test(s)) {
      return '已为你切回老板本人直接联系——AI 助理先退下了。';
    }
    if (/forwarded|escalat|cannot discuss|valuation|IRR|other investors|not covered in my approved/i.test(s)) {
      return '估值、保底收益和其他投资方的隐私，老板定死规矩我不能代答。我已经原封不动转给老板本人，放在下面「见面之前看一眼」里等他亲自回你。';
    }
    if (/40-company|40 recurring-revenue|billing|cohort|adverse selection|payment/i.test(s)) {
      return '按最新核对的资料：我们翻了 40 家订阅公司过去 18 个月的真实收款流水，发现掉单大户主要集中在小客户里；直接看真实收款后，踩坑率降了 62%。1 页脱敏清单随时可以发你核对。';
    }
    if (/I am an AI Twin|AI Twin representing the founder|AI Twin \(not the founder/i.test(s)) {
      return `你好，我是 ${twinName}，老板的 AI 助理（不是本人）。我只按老板给的资料回答基础问题，绝不乱报价、不谈条件、不画大饼；聊天记录老板都能看到，涉及底线的问题会直接转给老板本人回你。`;
    }
    return s;
  }

  function localizePassportEntry(e) {
    let title = String(e?.title || '');
    let sig = String(e?.signature || '');
    if (/SaaS Cohort Underwriting Benchmark/i.test(title)) title = '40 家客户真实收款核查交付';
    else if (/Billing Telemetry Verification Pilot/i.test(title)) title = '实时收款试跑交付';
    else if (/Fulfilled promised delivery/i.test(title)) title = '准时交上了答应的账单拆解表';
    else if (/Executed high-leverage move/i.test(title)) title = '完成了提前铺路的小动作';
    sig = sig
      .replace(/Counterparty\s*\(([^)]+)\)/gi, '合作方（$1）')
      .replace(/Verifier\s*\(([^)]+)\)/gi, '第三方确认（$1）')
      .replace(/Graph Ledger/gi, '合作记录本');
    return { title, signature: sig };
  }

  function localizePreMeetingAgenda(brief) {
    const first = (brief.targetName || '对方').split(' ')[0];
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2, onTimeRatePct: 100 };
    return [
      brief.clearedCount > 0
        ? `省掉寒暄：${first} 已经从助理那了解了 ${brief.clearedCount} 个基础问题，直接省下 25 分钟。`
        : '开场直接看 1 页 40 家真实收款拆解，不放冗长介绍 PPT。',
      brief.pendingEscalations.length > 0
        ? `你亲自答这 ${brief.pendingEscalations.length} 个敏感问题：「${brief.pendingEscalations[0].question}」`
        : '直接问对方：如果要做 21 天小试跑，他最担心哪一环出问题？',
      `收尾定个小下一步（带上你 ${passport.verifiedCount} 次 ${passport.onTimeRatePct}% 准时交付的靠谱记录）。`
    ];
  }

  const COVENANT_ZH = {
    cov_pilot_21d: {
      title: '21 天小额试跑合作',
      predicates: [
        { label: '交什么算完', condition: '交上真实只读收款记录 + 40 家客户流失分析表（系统自动留底防篡改）' },
        { label: '啥时候截止', condition: '开工后 21 天内交齐（系统自动记时间）' },
        { label: '谁来点确认', condition: '合作方（Pipe 风控团队）和独立核验方（RevRisk Labs）都点「已验收」' },
        { label: '反悔观察期', condition: '交完 3 天内（72 小时）没人提异议，自动算你做成 1 笔' }
      ]
    },
    cov_anomaly_memo: {
      title: '40 家客户异常账单交付',
      predicates: [
        { label: '交什么算完', condition: '交出 1 页讲清 3 种常见踩坑情况的账单拆解表' },
        { label: '啥时候截止', condition: '答应后 3 天内发到位' },
        { label: '谁来点确认', condition: 'Will Davis 点确认收到，系统自动给你记上 1 笔' },
        { label: '反悔观察期', condition: '交完 2 天内（48 小时）没人挑出数据硬伤即生效' }
      ]
    },
    cov_anchor_tranche: {
      title: '首笔大额正式合作',
      predicates: [
        { label: '交什么算完', condition: '交齐双方签字的核查报告 + 接好实时收款看板' },
        { label: '啥时候截止', condition: '45 天内完成首期结算' },
        { label: '谁来点确认', condition: '合作方和独立审计方双重确认签收' },
        { label: '反悔观察期', condition: '5 个工作日内没算错账即生效' }
      ]
    }
  };

  function localizeGateReason(reason) {
    const r = String(reason || '').replace(/^Gate \d \([^)]+\):\s*/, '');
    if (/Matched avoid terms/i.test(r)) return `你要求避开的类型（${r.replace(/.*\[([^\]]+)\].*/, '$1')}）`;
    if (/Independent operating sources|sources/i.test(r)) return '公开实绩不足 2 处';
    if (/Do not contact/i.test(r)) return '已标记不再联系';
    return r;
  }

  /* ============================================================================
   * 统一悬停微提示 👍 / 👎 反馈组件
   * ============================================================================ */
  function renderFeedbackPair(targetType, targetId, opts = {}) {
    const key = `${targetType}:${targetId}`;
    const vote = STATE.feedbackVotes[key] || '';
    const tipCls = opts.tipBottom ? 'tip-bottom' : '';
    const labelAttr = opts.label ? ` data-fb-label="${esc(opts.label)}"` : '';
    return `
      <div class="fb-pair" role="group" aria-label="内容反馈">
        <button type="button"
                class="fb-btn ${tipCls} ${vote === 'up' ? 'is-up' : ''}"
                data-fb="up"
                data-fb-type="${esc(targetType)}"
                data-fb-id="${esc(targetId)}"${labelAttr}
                data-tip="有帮助"
                aria-label="有帮助"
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
                data-tip="不准确"
                aria-label="不准确"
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
    if (level === 'give') return '可直接谈合作';
    if (level === 'lend') return '可借暖引荐';
    return '先聊专业问题';
  }

  function renderPathChain(item) {
    const p = item.person;
    const bestPath = item?.fpt?.exchange?.bestPath;
    if (bestPath?.introducerName) {
      const introShort = bestPath.introducerName.split(' (')[0];
      const hasOverdue = Boolean(bestPath.overduePromise);
      return `
        <div class="path-chain" aria-label="触达路径">
          <span class="path-node is-me">你</span>
          <span class="path-hop">→</span>
          <span class="path-node ${hasOverdue ? 'is-warn' : 'is-ok'}">
            ${hasOverdue ? `<i class="dot-warn" aria-hidden="true"></i>` : `<i class="dot-live" aria-hidden="true"></i>`}
            <span>${esc(introShort)} · ${hasOverdue ? '还有 1 项待履约' : '暖引荐已就绪'}</span>
          </span>
          <span class="path-hop">→</span>
          <span class="path-node is-target">${esc(p.name)} · ${esc(p.organization || '')}</span>
        </div>
      `;
    }
    return `
      <div class="path-chain" aria-label="触达路径">
        <span class="path-node is-me">你</span>
        <span class="path-hop">→</span>
        <span class="path-node">已核验直连</span>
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
    const cleanName = (STATE.twinNameInput || '').trim().slice(0, 20) || '诺拉';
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
    const isStopped = ev.typeLabel === '已叫停' || ev.typeLabel === '已停止' || ev.typeLabel === 'Stopped';
    const tagCls = isStopped ? 'is-stopped' : `is-${ev.type}`;
    const twinName = getActiveTwinName();
    const whoText = ev.from === 'your_twin'
      ? `${twinName} → ${ev.targetFirst} 的助理`
      : ev.from === 'their_twin'
        ? `${ev.targetFirst} 的助理 → ${twinName}`
        : `打探结果 · ${ev.targetFirst}`;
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
              <button type="button" class="stream-cta" data-jump-focus="${esc(ev.targetKey)}">去发第一封信 →</button>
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

    if (ev && peerNameEl) peerNameEl.textContent = `${ev.targetFirst} 的助理`;
    if (ev && peerOrgEl) peerOrgEl.textContent = ev.targetOrg;
    if (ev && glyphEl) {
      glyphEl.textContent = ev.type === 'handoff' ? '✓'
        : ev.from === 'your_twin' ? '→'
          : ev.from === 'their_twin' ? '←' : '⇄';
    }
    if (statusEl) {
      statusEl.textContent = STATE.a2aStreamState === 'streaming' ? '正在打探'
        : STATE.a2aStreamState === 'complete' ? `${top3.length} 位都问完了`
          : STATE.a2aStreamState === 'paused' ? '已暂停'
            : STATE.a2aStreamState === 'stopped' ? '已叫停'
              : '准备出发';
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
      targetFirst: '全部助理',
      targetName: '全部助理',
      targetOrg: '你已叫停',
      from: 'relay',
      type: 'handoff',
      typeLabel: '已叫停',
      text: '已立刻叫停所有助理打探，不会再替你发任何消息。',
      citation: '',
      turnNum: 0,
      maxTurns: 5
    });
    render({ preserveScroll: true });
  }

  /* ============================================================================
   * 底部统一输入框（自然语言指令 + 结构化纠偏路由）
   * ============================================================================ */
  function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    if (STATE.phase !== 'chat') {
      STATE.dialogueInput = '';
      completeChoiceInputStep({ id: 'custom', isCustom: true, choice: text, costPaid: '在对话中直接补充' });
      return;
    }

    pushDialogue('user', text);
    STATE.dialogueInput = '';
    STATE.hintsOpen = false;
    window.TwinParticleOrb?.pulse?.();

    const low = text.toLowerCase();
    const ie = window.TwinIntentEngine;
    const pb = window.TwinPlaybookEngine;

    // Agent 4 Fix (#2 bonus): Perspective 1.0 Boundary #5 ("状态不对不刺") — auto-pause sting on crisis/low-mood signals!
    if (/崩溃|撑不住|不想干了|太焦虑|绝望|很低落|失眠难受|压力爆表|burnout|overwhelmed|can't handle/.test(low)) {
      STATE.honestyMode = 'paused';
      pushDialogue('nora', '先歇口气——我已自动暂停所有深层提醒，完全不加压。等你状态舒服了随时再聊，或者只让我安静替你查资料。');
      render({ preserveScroll: true });
      return;
    }

    // 若用户刚刚点了 👎，直接将补充说明路由至结构化纠偏或邮件进化引擎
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
            pushDialogue('nora', `按你的口味改好了第 ${ev.generation || ev.nextDraft.generation} 版：${loc.summary}`);
          } else {
            pushDialogue('nora', '记住了你的口味，后面写信都会按这个风格来。');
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
      const axisLabel = corr?.axis === 'timing' ? '什么时候见' : corr?.axis === 'size' ? '谈多大' : '找什么人';
      pushDialogue('nora', `记住了，已经按你说的调好「${axisLabel}」，马上重新挑人。`);
      startScoutSequence();
      return;
    }

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no|跳过|排除|过滤|不要|剔除|不想见)\s*(.+)$/i);
    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?。！？]+$/, '');
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_avoid',
        rawText: `skip ${targetTerm}`,
        sourceContext: 'chat'
      });
      pushDialogue('nora', `好，以后自动避开「${targetTerm}」，马上重新帮你挑 3 个人。`);
      startScoutSequence();
    } else if (/highest odds|higher odds|prob\b|safest|最高把握|最稳|胜率|最容易/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      pushDialogue('nora', '好，已经按「最容易约上」重新排了顺序。');
      startScoutSequence();
    } else if (/wildcard|another move|smart move|gut check|try.?pick|通配|跨界|试挑|高杠杆|换一步|换个圈子|新面孔/.test(low)) {
      pushDialogue('nora', '好，帮你把「先做哪件小事」和「5 人试挑」重新打开了。');
      unlockAndFocusStep(2, { keepStep2Open: true });
    } else if (/passport|limit|rules|folding|deliver|护照|额度|规则|折叠|履约|靠谱记录/.test(low)) {
      STATE.modal = 'passport';
      render({ preserveScroll: true });
    } else {
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_refine',
        rawText: text,
        sourceContext: 'chat'
      });
      pushDialogue('nora', '记住了你的新要求，马上重新帮你挑出本周最值得见的 3 个人。');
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
   * 顶部极简导航栏（46px · 2-3 个无框轻元素）
   * ============================================================================ */
  function getTopStatusText() {
    if (STATE.scoutPhase === 'scouting') return '正在帮你挑人（12 选 3）…';
    if (STATE.a2aStreamState === 'streaming') return '助理正在替你打探档期';
    return '';
  }

  function renderTopbar(mind) {
    const name = STATE.twinNameInput || mind.twinName || '诺拉';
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
          <button type="button" class="ai-top-passport" data-wallet-card data-open-modal="passport" title="查看我的靠谱记录和合作额度">
            <span>靠谱记录 · ${p.verifiedCount} 次兑现</span>
          </button>
          ${showLiveToggle ? `
            <button type="button" class="ai-top-link desktop-only-btn ${STATE.spaceOpen ? 'is-space-on' : ''}" data-toggle-space>
              <span>${STATE.spaceOpen ? '助理打探 ▸' : '助理打探 ◂'}</span>
            </button>
            <button type="button" class="ai-top-link is-subtle mobile-space-btn" data-toggle-mobile-space>
              <i class="dot-live" aria-hidden="true"></i>
              <span>打探</span>
            </button>
          ` : ''}
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * 全屏 3 步极简引导（起名 → Google 授权 → 选择与代价）
   * ============================================================================ */
  function renderOnboardingStage() {
    const stepNum =
      STATE.phase === 'name_twin' ? 1 :
      STATE.phase === 'google_auth' ? 2 : 3;

    const displayName = (STATE.twinNameInput || '').trim() || '诺拉';
    const scopeCount = STATE.authorizedScopes.size;

    const topBar = `
      <header class="ob-top-bar" aria-label="引导进度">
        <div class="ob-top-left">
          ${stepNum > 1 ? `
            <button type="button" class="ob-back-btn" data-ob-back>
              <span aria-hidden="true">←</span>
              <span>返回</span>
            </button>
          ` : ''}
        </div>
        <div class="ob-dots" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${stepNum}" aria-label="第 ${stepNum} 步，共 3 步">
          <span class="ob-dot ${stepNum === 1 ? 'is-active' : 'is-done'}"></span>
          <span class="ob-dot ${stepNum === 2 ? 'is-active' : (stepNum > 2 ? 'is-done' : '')}"></span>
          <span class="ob-dot ${stepNum === 3 ? 'is-active' : ''}"></span>
        </div>
        <div></div>
      </header>
    `;

    let bodyHtml = '';

    // 第 1 步 — 给 AI 助理起名（唯一输入框 + 下一步，零多余按钮）
    if (STATE.phase === 'name_twin') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="1">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="你的 AI 助理"></canvas>
          </div>

          <h1 class="ob-title">给你的 AI 助理起个名字</h1>
          <p class="ob-subtitle">它会看懂你真正想要什么，提前帮你挑对人、打探好时间。</p>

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
                placeholder="比如：诺拉、小维"
                aria-label="助理名字"
              >
              <button type="submit" class="ob-name-submit">
                <span>下一步</span>
                <span class="ob-arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
      `;
    }
    // 第 2 步 — 连上 Google + 5 项只读来源 + 免授权示例入口
    else if (STATE.phase === 'google_auth') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="2">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(displayName)}"></canvas>
          </div>

          <h1 class="ob-title">连上 Google，让<em>${esc(displayName)}</em>先了解你</h1>
          <p class="ob-subtitle">不用你填简历，看你平时忙什么更准。下面 5 项随时能关。</p>

          <button type="button" class="ob-google-btn" data-google-connect>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.68-3.76H1.39v3.09A12 12 0 0 0 12 24Z"/>
              <path fill="#FBBC05" d="M5.38 14.33a7.2 7.2 0 0 1 0-4.66V6.58H1.39a12 12 0 0 0 0 10.84l3.99-3.09Z"/>
              <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.58l3.99 3.09A7.16 7.16 0 0 1 12 4.75Z"/>
            </svg>
            <span>连上 Google 账号</span>
            <span class="ob-arrow" aria-hidden="true">→</span>
          </button>

          <div class="ob-sources-wrap">
            <div class="ob-sources-row" role="group" aria-label="Google 只读来源">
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
                现在只开了 ${scopeCount} 项，${esc(displayName)} 不会乱看别的，猜的时候也会老实告诉你把握不高。
              </p>
            ` : ''}

            <button type="button" class="ob-sample-link" data-google-connect>先用示例看看效果（暂不连账号）</button>
          </div>

          <div class="ob-privacy-footer">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
              <path d="M8 1.75 3 3.9v3.6c0 3.15 2.13 5.9 5 6.75 2.87-.85 5-3.6 5-6.75V3.9L8 1.75Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
            </svg>
            <span>只看不改 · 绝不偷偷替你发消息 · 随时一键清空</span>
          </div>
        </div>
      `;
    }
    // 第 3 步 — 过往选择与代价（去掉冗余小标，一屏清爽呈现）
    else {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="3">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(displayName)}"></canvas>
          </div>

          <h1 class="ob-title">光说「想要」不够准，选一件你真吃过亏或下过狠心的事。</h1>

          <div class="ob-choice-list" role="list">
            ${CHOICE_COST_PRESETS.map(pr => `
              <button type="button" class="ob-choice-card" data-pick-choice="${pr.id}">
                <span class="ob-choice-body">
                  <span class="ob-choice-main">${esc(pr.choice)}</span>
                  <span class="ob-choice-cost">
                    <span class="ob-choice-cost-tag">当时付出的代价</span>${esc(pr.costPaid)}
                  </span>
                </span>
                <span class="ob-choice-arrow" aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>

          <div class="ob-divider"><span>或者自己写一句</span></div>

          <form class="ob-custom-form" data-custom-choice-form>
            <input
              type="text"
              class="ob-custom-inp"
              data-custom-choice-inp
              value="${esc(STATE.customChoiceText)}"
              placeholder="你做过什么选择、或卡在哪了…"
              aria-label="你做过什么选择"
            >
            <span class="ob-custom-sep" aria-hidden="true"></span>
            <input
              type="text"
              class="ob-custom-inp"
              data-custom-cost-inp
              value="${esc(STATE.customCostText)}"
              placeholder="为此付出了什么代价…"
              aria-label="为此付出的代价"
            >
            <button type="submit" class="ob-custom-submit" aria-label="继续">→</button>
          </form>

          <div class="ob-step3-footer">
            ${scopeCount < 2 ? `
              <span class="ob-step3-hint">你只开了 ${scopeCount} 项记录，这句话会成为 ${esc(displayName)} 认识你的主要依据。</span>
            ` : ''}
            <button type="button" class="ob-skip-link" data-skip-choice>先跳过</button>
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
   * 第 1 轮核心卡片：意图卡（《透视 1.0》· 5 个正式字段 · 3 层深度）
   * ============================================================================ */
  function renderFocalTurn(mind) {
    const name = STATE.twinNameInput || mind.twinName || '诺拉';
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
        ? `你愿意付出「${choiceRec.costPaid}」的代价去坚持「${choiceRec.choice || '这条底线'}」，已经清楚说明这里真正重要的是——${base.thesis}`
        : base.thesis));

    // 严格按授权来源因果过滤：未勾选的 Google 来源绝不出现
    const allLayerSignals = SCOPED_SIGNALS_BY_LAYER[layer] || SCOPED_SIGNALS_BY_LAYER.mid;
    const behaviorSignals = allLayerSignals.filter(s => STATE.authorizedScopes.has(s.scope)).slice(0, 3);
    const filteredSignals = [...behaviorSignals];
    if (choiceRec && (choiceRec.choice || choiceRec.costPaid)) {
      filteredSignals.push({
        scope: 'choice',
        src: '看你刚选的',
        text: choiceRec.signalText || `你选择了「${choiceRec.choice}」，为此付出了「${choiceRec.costPaid}」。`
      });
    }
    if (!filteredSignals.length) {
      filteredSignals.push({
        scope: 'none',
        src: '暂未连记录',
        text: '你还没打开任何 Google 记录——点下方「看更多与调权限」就能随时打开。'
      });
    }

    // 默认首屏展示最硬核的 2 条证据（优先：1 条行为痕迹 + 1 条选择与代价；否则前 2 条行为痕迹）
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
      const shortThesis = thesis.length > 34 ? thesis.slice(0, 34) + '…' : thesis;
      return `
        <section class="nora-turn" data-step-anchor="1" aria-label="已确认你的想法">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <button type="button" class="milestone-chip" data-toggle-step-collapse="1">
              <span class="milestone-chip-left">
                <span class="milestone-check">✓</span>
                <b>已确认想法</b>
                <span>· ${esc(shortThesis)}</span>
              </span>
              <span>展开 ▾</span>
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
      ? `${confInfo.honestyNote} 光嘴上说「对」不算数，7 天内你真去做了才算猜中。`
      : '光嘴上说「对」不算数，7 天内你真去做了，才算我猜中。';

    return `
      <section class="turn-hero" data-step-anchor="1" aria-label="${esc(name)} 对你的判断">
        <div class="turn-hero-mini">
          <canvas class="orb-24" data-orb="24" aria-label="${esc(name)}"></canvas>
          <span><b>${esc(name)}</b> 翻完你的记录，先猜猜你真正在意什么——说错直接改：</span>
        </div>

        <article class="intent-card is-layer-${esc(layer)} ${isPaused ? 'is-paused' : ''}" aria-label="我对你的判断">
          <div class="ic-body">
            <!-- 极简单行顶栏：白话视角 Tab + 纯文字把握 + 一键直白开关 -->
            <header class="ic-header">
              <div class="ic-depth-ladder" role="tablist" aria-label="换个角度看">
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
                  把握 ${confInfo.probPct}%
                </span>
                <button type="button"
                        class="ic-honesty-link ${isDirectOn ? 'is-on' : ''}"
                        data-set-honesty-live="${isDirectOn ? 'gentle' : 'direct'}"
                        title="${isDirectOn ? '切回委婉提醒' : '多看一条你可能在躲的事'}">
                  ${isDirectOn ? '直白中' : '说直白'}
                </button>
              </div>
            </header>

            <!-- 连续两次 👎 自动切回委婉横条 -->
            ${isSteppedDown && !isPaused ? `
              <div class="ic-stepdown-bar" role="status">
                <span class="ic-stepdown-copy">
                  <i class="ic-stepdown-dot" aria-hidden="true"></i>
                  <span>看得出刚才说重了，已自动切回「委婉点」，一切按你的节奏来。</span>
                </span>
                <button type="button" class="ed-prov-edit" data-set-honesty-live="direct">切回说直白</button>
              </div>
            ` : ''}

            ${isPaused ? `
              <div class="ic-paused-body">
                <p class="ic-paused-title">深度提醒已暂停。</p>
                <p class="ic-paused-copy">这段时间 ${esc(name)} 不会再对你指手画脚。你随时可以直接去挑人，或者随时恢复「委婉点」。</p>
                <div class="ai-row" style="gap:8px;padding-top:4px">
                  <button type="button" class="btn-primary" data-set-honesty-live="gentle">恢复委婉提醒 →</button>
                  <button type="button" class="btn-ghost" data-guess-yes="${esc(cardId)}">直接去挑 5 个人</button>
                </div>
              </div>
            ` : `
              <!-- 1 · 核心判断 + 现状/机会轻对比 -->
              <section class="ic-field ic-field-guess" aria-label="核心判断">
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

              <!-- 2 · 我为什么这么猜（2 条白话事实） -->
              <section class="ic-field" aria-label="我为什么这么猜">
                <span class="ic-kicker">我为什么这么猜</span>
                <ul class="ic-evidence-list">
                  ${top2Signals.map(s => `
                    <li class="ic-evidence-row">
                      <span class="ic-ev-src">${esc(s.src)}</span>
                      <span class="ic-ev-text">${esc(s.text)}</span>
                    </li>
                  `).join('')}
                </ul>
              </section>

              <!-- 3 · 今天就能做的一件小事（轻柔灰条 + 次级按钮，不与底部主按钮打架） -->
              ${primaryAct ? `
                <section class="ic-relief-zone" aria-label="今天就能做的一件小事">
                  <div class="ic-action-item ${primaryDone ? 'is-done' : ''}">
                    <div class="ic-action-text">
                      <span class="ic-kicker" style="margin-bottom:2px">今天就能做的一件小事</span>
                      <span class="ic-action-title">${esc(primaryAct.title)}</span>
                      <span class="ic-action-meta">${esc(primaryAct.meta)}</span>
                    </div>
                    <button type="button"
                            class="ic-action-cta ${primaryDone ? 'is-done' : ''}"
                            data-take-card-action="${esc(cardId)}"
                            data-card-action-id="${esc(primaryAct.id)}"
                            data-action-primary="0">
                      ${primaryDone ? '已记下 ✓' : esc(primaryAct.cta)}
                    </button>
                  </div>
                </section>
              ` : ''}

              <!-- 4 · 1 行清爽折叠条（怎么算猜错 · 调权限与语气） -->
              <button type="button" class="ic-drawer-toggle" data-toggle-card-drawer aria-expanded="${STATE.cardDrawerOpen ? 'true' : 'false'}">
                <span class="ic-drawer-summary"><b>怎么算我猜错了：</b>${esc(base.falsifierFull)}</span>
                <span class="ic-drawer-chev">${STATE.cardDrawerOpen ? '收起 ▴' : '看更多与调权限 ▾'}</span>
              </button>

              ${STATE.cardDrawerOpen ? `
                <div class="ic-drawer-body">
                  <div class="ic-drawer-sub">
                    <div class="ai-row between">
                      <span class="ic-drawer-label">如果出现这个情况，就算我猜错了</span>
                      <span class="ic-autocheck-pill">${esc(base.falsifierWindow || '7 天后自动核对')}</span>
                    </div>
                    <p class="ic-falsifier-copy">${esc(base.falsifierFull)}</p>
                  </div>

                  ${filteredSignals.length > top2Signals.length ? `
                    <div class="ic-drawer-sub">
                      <span class="ic-drawer-label">全部 ${filteredSignals.length} 条线索</span>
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
                      <span class="ic-drawer-label">顺手还能做的事</span>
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
                                ${isDone ? '已记下 ✓' : esc(act.cta)}
                              </button>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  ` : ''}

                  <div class="ic-drawer-sub" style="padding-top:6px;border-top:1px dashed rgba(15, 23, 42, 0.09)">
                    <div class="ai-row between">
                      <span class="ic-drawer-label">说话风格</span>
                      <div class="ic-dose-switch" role="group" aria-label="说话风格">
                        <button type="button" class="ic-dose-btn ${!isPaused && !isDirectOn ? 'is-on' : ''}" data-set-honesty-live="gentle">委婉点</button>
                        <button type="button" class="ic-dose-btn is-direct ${isDirectOn ? 'is-on' : ''}" data-set-honesty-live="direct">说直白</button>
                        <button type="button" class="ic-dose-btn ${isPaused ? 'is-on' : ''}" data-set-honesty-live="paused">先别猜</button>
                      </div>
                    </div>
                    <div class="ai-row between" style="margin-top:4px">
                      <span class="ic-drawer-label">开关我能看的记录（点了马上重算）</span>
                      <span class="ic-boundary-lock">🔒 健康 / 家庭 / 个人账单：默认绝不碰</span>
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

              <!-- 5 · 全卡唯一黑色主按钮 + 轻惊喜链接 + 悬停 👍/👎 -->
              <footer class="ic-footer">
                <div class="ic-footer-left">
                  <button type="button" class="btn-primary ${isConfirmed ? 'is-kept' : ''}" data-guess-yes="${esc(cardId)}">
                    ${isConfirmed ? '已确认 · 去挑 5 个人 ✓' : '猜得准，去挑 5 个人试试 →'}
                  </button>
                  <button type="button"
                          class="btn-surprise ${isUnexpectedTrue ? 'is-on' : ''}"
                          data-unexpected-true="${esc(cardId)}">
                    ${isUnexpectedTrue ? '✓ 已记下：真说中了' : '没想到，但真说中了'}
                  </button>
                </div>

                <div class="ic-footer-right">
                  ${renderFeedbackPair('guess', cardId, { label: '这条判断' })}
                </div>
              </footer>
            `}
          </div>
        </article>
      </section>
    `;
  }

  /* ============================================================================
   * 第 2 轮：先做这件小事（轻条） + 试挑 5 个人（唯一黑色主按钮）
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
      cat: curIv.categoryLabel || '小建议',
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
                <b>眼光已对准</b>
                <span>· 采纳了 ${(intentState.intent?.moves || []).length} 条建议 · 点头 ${tp.agreedCount}/5 位</span>
              </span>
              <span>展开 ▾</span>
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="nora-turn" data-step-anchor="2" aria-label="小建议与试挑 5 个人">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">正式挑人前做两件小事：先看 1 条最省力的小建议，再给这 5 个人点个赞或踩，帮我对准你的眼光。</p>
            ${STATE.maxStepUnlocked >= 3 ? `<button type="button" class="btn-ghost muted" data-toggle-step-collapse="2">收起 ▴</button>` : ''}
          </div>

          ${curIv && ivCopy ? `
            <div class="v19-advice-box">
              <div class="v19-advice-head">
                <span><b>先做这件小事</b> · ${esc(ivCopy.cat)}${curIv.measuredDeltaPp ? ` · 成功率 +${curIv.measuredDeltaPp}%` : ''}</span>
                <span>${curIvIdx} / ${allIvs.length}</span>
              </div>
              <p class="v19-advice-main">${esc(ivCopy.where)}</p>
              <p class="v19-advice-meta">${esc(ivCopy.impact)}</p>
              ${ivCopy.falsifier ? `<p class="v19-advice-fail">失效线：${esc(ivCopy.falsifier)}</p>` : ''}
              <div class="ai-row between" style="padding-top:4px">
                <div class="ai-row" style="gap:6px">
                  <button type="button" class="btn-outline sm ${curIvKept ? 'is-accent' : ''}" data-iv-accept="${esc(curIv.id)}">
                    ${curIvKept ? '已采纳 ✓' : '好，就这么办'}
                  </button>
                  <button type="button" class="btn-ghost muted" data-iv-next>换一条 →</button>
                </div>
                ${renderFeedbackPair('move', curIv.id, { label: ivCopy.cat })}
              </div>
            </div>
          ` : ''}

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker">
                <span>先试挑 5 个人，看我懂不懂你</span>
                <span style="font-size:12px;color:var(--ink-3);font-weight:500;font-variant-numeric:tabular-nums">你点头了 ${tp.agreedCount}/5 位</span>
              </span>
              <button type="button" class="btn-ghost muted" data-reset-trypick style="height:22px">重置</button>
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
                          ${item.isExplorer ? `<span class="tp-tag-quiet">· 换个圈子试试</span>` : ''}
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
              <span class="ed-cal-meta">${tp.passedLine ? '摸准你的眼光了，可以挑出本周 3 位。' : '点 👍 / 👎 帮我对准感觉，也可直接往下走。'}</span>
              <button type="button" class="btn-primary" data-launch-scout>挑出本周最值得见的 3 个人 →</button>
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
   * 第 3 轮：本周 Top 3 手风琴卡片（自我进化邮件 Agent + 接待分身）
   * ============================================================================ */
  function renderPersonAccordionDetail(item, mind, p1) {
    const name = STATE.twinNameInput || mind.twinName || '诺拉';
    const p = item.person;
    const first = (p.name || '对方').split(' ')[0];
    const slug = slugForPerson(p);
    const copyEn = localizeFptReasons(item);
    const fpt = item.fpt;
    const bestPath = fpt?.exchange?.bestPath || null;
    const primarySource = p.sources?.[0];
    const sortMode = p1?.playSortMode || 'ev';
    const plays = getSortedPlays(item, sortMode);
    const activePlay = getSelectedPlay(item, p1);
    const activePlayEn = activePlay ? (PLAY_EN_MAP[activePlay.id] || { title: activePlay.title, hint: '', upside: activePlay.upsideLabel, downside: activePlay.downside, horizon: '21 天' }) : null;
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
      const agendaZh = localizePreMeetingAgenda(brief);
      const chips = [
        '你们是怎么从 40 家真实收款里提前看出客户要流失的？',
        '你们现在估值要多少？能保证每年赚 25% 吗？',
        '还有哪些投资方也在看你们？'
      ];
      recvHtml = `
        <div class="inline-recv-box">
          <div class="ai-row between">
            <span class="brief-label">你的接待助理 · 替你先答常见基础问题（把 1 小时初聊缩成半小时）</span>
            <button type="button" class="btn-ghost muted" data-close-inline-recv>收起 ▴</button>
          </div>

          <div class="recv-thread">
            ${session.messages.map((m, idx) => {
              if (m.sender === 'twin') {
                return `
                  <div class="recv-turn is-twin">
                    <span class="ai-nora-tag">${esc(name)} · AI 助理</span>
                    <div class="ai-nora-text" style="font-size:13px">${esc(localizeReceptionText(m.text, name))}</div>
                    <div class="recv-turn-foot">
                      <span class="stream-cite">${m.escalated ? '已转交给你本人' : '按授权资料回答'}</span>
                      ${renderFeedbackPair('reception', `${p.key}:${m.id || idx}`, { label: '这条接待回复' })}
                    </div>
                  </div>
                `;
              }
              if (m.sender === 'guest') return `<div class="recv-turn is-guest"><div class="ai-user-bubble" style="font-size:13px">${esc(m.text)}</div></div>`;
              if (m.sender === 'owner') return `<div class="recv-turn is-owner"><div class="recv-owner-note"><span class="ai-nora-tag">你 · 本人回复</span><span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span></div></div>`;
              return `<div class="recv-turn is-system">${esc(localizeReceptionText(m.text, name))}</div>`;
            }).join('')}
          </div>

          ${!session.doNotContact ? `
            <div class="ai-prompt-hints">
              ${chips.map((q, i) => `<button type="button" class="ai-hint-chip" data-test-q="${esc(p.key)}::${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="ai-capsule compact" data-guest-ask="${esc(p.key)}">
              <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="试试站在 ${esc(first)} 的角度问 ${esc(name)} 一个问题…">
              <button type="submit" class="ai-send-btn" style="width:28px;height:28px;font-size:12px" aria-label="提问">↑</button>
            </form>
          ` : ''}

          <div class="brief-drawer">
            <div class="ai-row between">
              <span class="brief-label">见面之前看一眼 · 已帮答 ${brief.clearedCount} 个基础问题 · 留给你回 ${brief.pendingEscalations.length} 个</span>
              <div class="ai-row" style="gap:2px">
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:direct_owner">改我直聊</button>
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:do_not_contact">停掉链接</button>
              </div>
            </div>
            ${brief.pendingEscalations.map(eq => `
              <div class="brief-esc-box">
                <span style="font-size:11.5px;color:#92400e">● 涉及底线，等你本人亲自回</span>
                <p class="brief-esc-q">「${esc(eq.question)}」</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="以你本人身份直接回复…">
                  <button type="submit" class="btn-primary" style="height:26px;padding:0 11px">回复</button>
                </form>
              </div>
            `).join('')}
            <ul class="brief-list">${agendaZh.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
          </div>
        </div>
      `;
    }

    return `
      <div class="path-acc-body">
        <div class="focus-sec">
          <div class="ai-row between">
            <span class="brief-label">为什么选 ${esc(first)}</span>
            <div class="ai-row" style="gap:6px">
              ${primarySource ? `<a class="focus-ext-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">出处 ↗</a>` : ''}
              ${renderFeedbackPair('top3', item.key, { label: p.name, tipBottom: true })}
            </div>
          </div>

          <div class="v19-reason-list">
            <div class="v19-reason-row"><b>合拍</b><span>${esc(copyEn?.fit || fpt.fit.why)}</span></div>
            <div class="v19-reason-row">
              <b>搭线</b>
              <span>
                ${esc(copyEn?.path || fpt.path.why)}
                ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
                  <button type="button" class="v19-inline-nudge-btn" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">我发过了，记一笔</button>
                ` : ''}
              </span>
            </div>
            <div class="v19-reason-row"><b>空档</b><span>${esc(copyEn?.timing || fpt.timing.why)}</span></div>
          </div>
        </div>

        ${item.playbookBundle?.unsure ? `
          <div class="focus-sec">
            <span class="brief-label">信息不够，不瞎猜——由你决定</span>
            <p class="approach-note">${esc(item.playbookBundle.unsureReason)}</p>
          </div>
        ` : `
          <div class="focus-sec">
            <span class="brief-label">打算怎么开口</span>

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
                <span>潜在合作 <b>${esc(activePlayEn.upside)}</b> · ${esc(activePlayEn.downside)} · ${esc(activePlayEn.horizon)}</span>
              </div>
              ${item.playbookBundle?.belowFloor ? `<p class="ic-conf-low-note">几条路子机会都偏低，建议先找熟人搭桥再开口。</p>` : ''}
            ` : ''}
          </div>
        `}

        ${activePlay ? `
          <div class="focus-sec is-email-sec">
            <div class="ea-head-row">
              <div class="ai-row" style="gap:8px;flex-wrap:wrap">
                <span class="brief-label">第一封信（你亲自发，助理绝不代发）</span>
                <span class="ea-meta-quiet">第 ${eaGen} 版${liveScore ? ` · 估计 ${liveScore.replyOddsPct}% 会回` : ''}</span>
              </div>
              <div class="ai-row" style="gap:4px">
                ${variants.length > 1 ? `
                  <div class="draft-toggle-pair" role="group" aria-label="草稿版本">
                    ${variants.slice(0, 2).map((v, idx) => `
                      <button type="button" class="draft-tab-btn ${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">${idx === 0 ? 'A' : 'B'}</button>
                    `).join('')}
                  </div>
                ` : ''}
                ${renderFeedbackPair('draft', `${item.key}||${draftKey}`, { label: `给 ${first} 的第 ${eaGen} 版草稿`, tipBottom: true })}
              </div>
            </div>

            ${(eaGen > 1 || STATE.evolvedDraftKeys.has(draftKey)) ? `
              <p class="ea-diff-line"><b>这一版改了啥：</b>${esc(eaSummary)}</p>
            ` : ''}

            <div class="ea-email-sheet">
              <div class="ea-sheet-subj"><b>主题</b><span data-draft-subj="${esc(draftKey)}">${esc(eaSubject)}</span></div>
              <textarea class="draft-box" rows="3" data-draft-input="${esc(draftKey)}" placeholder="用你自己的口吻写给 ${esc(first)}…">${esc(draftVal)}</textarea>
            </div>

            <div class="ai-row between">
              <div class="ai-row" style="gap:6px;flex-wrap:wrap">
                <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:2px;font-size:12px">
                  <span>${passport?.attachByDefault ? `☑ 附上靠谱记录（${passport.verifiedCount} 次兑现）` : '☐ 附靠谱记录'}</span>
                </button>
                <button type="button" class="btn-ghost muted" data-evolve-draft="${esc(item.key)}" data-draft-key="${esc(draftKey)}" data-variant-idx="${variantIdx}" style="font-size:12px">
                  帮我改顺一版 ↻
                </button>
              </div>

              <button type="button" class="btn-primary" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                ${justCopied ? '已复制，下次会写得更像你 ✓' : isSent ? '已发 · 再复制一次' : '复制邮件，记为已发'}
              </button>
            </div>
          </div>
        ` : ''}

        ${isSent ? `
          <div class="focus-sent-bar">
            <button type="button" class="btn-outline sm" data-toggle-inline-recv="${esc(item.key)}">
              ${recvOpen ? '收起接待助理 ▴' : '打开接待助理（替你先答基础问题）→'}
            </button>
          </div>
        ` : ''}

        ${recvHtml}
      </div>
    `;
  }

  function renderShortlistTurn(mind, p1) {
    if (STATE.phase !== 'chat' || STATE.maxStepUnlocked < 3) return '';
    const name = STATE.twinNameInput || mind.twinName || '诺拉';

    if (STATE.scoutPhase === 'scouting') {
      const steps = [
        { n: 1, text: '正在逐个核对 12 位候选人：避开你不想要的类型，确认都有真本事…' },
        { n: 2, text: '正在翻看你的熟人关系，找最省力的引荐路线…' },
        { n: 3, text: '正在让你的助理去和对方助理打探档期…' }
      ];
      return `
        <section class="nora-turn" data-step-anchor="3" aria-live="polite">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <div class="scout-stream-card">
              <div class="scout-stream-head"><i class="dot-live" aria-hidden="true"></i><span>${esc(name)} 正在挑本周最值得见的 3 个人…</span></div>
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
      <section class="nora-turn" data-step-anchor="3" aria-label="本周最值得见的 3 个人">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
        <div class="nora-turn-body">
          <p class="nora-say">本周最值得见的 ${top3.length} 个人挑好了——右边你的助理正在替你打探档期。点开任意一位就能看怎么搭线、拿第一封信：</p>

          <div class="ai-thinking">
            <button type="button" class="ai-thinking-trigger" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
              <span>翻了 ${totalScanned} 份资料 · 筛掉 ${skipped.length} 位不合适的 · 看筛选过程 ${STATE.thinkingOpen ? '▴' : '▾'}</span>
            </button>

            ${STATE.thinkingOpen ? `
              <div class="ai-thinking-body">
                <div class="ai-think-step">
                  <strong>1. 先筛掉不合适的</strong>
                  <span>逐个检查了 ${totalScanned} 份资料，避开你不要的类型并核实公开实绩——筛掉 ${skipped.length} 位：</span>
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
                <div class="ai-think-step"><strong>2. 找熟人牵线的路</strong><span>先找认识的共同熟人，提醒还欠着的资料，再看对方近期有没有空档。</span></div>
                <div class="ai-think-step"><strong>3. 挑最容易约上的话术</strong><span>帮每位对比了 3 种开口方式，删掉了所有让人反感的 AI 套话。</span></div>
              </div>
            ` : ''}
          </div>

          <div class="path-accordion-list">
            ${!top3.length ? `
              <div class="chat-widget"><div class="widget-sec"><p class="approach-note">这轮条件太严，暂时没筛出同时符合的人。在下方告诉 ${esc(name)} 放宽哪一条就行。</p></div></div>
            ` : top3.map(item => {
              const p = item.person;
              const bestPath = item?.fpt?.exchange?.bestPath;
              const activePlay = getSelectedPlay(item, p1);
              const isOpen = STATE.expandedPersonKey === item.key;
              const isSent = STATE.sentKeys.has(item.key);
              const routePlain = bestPath?.introducerName
                ? `熟人 ${bestPath.introducerName.split(' (')[0]} 可牵线${bestPath.overduePromise ? '（先把答应他的表发过去）' : ''}`
                : '已核实可直接联系';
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
                          <span class="pcard-name">${esc(p.name)}${isSent ? ` <span class="soft-pill is-ok" style="margin-left:5px">已发 ✓</span>` : ''}</span>
                          <span class="pcard-role">${esc(localizeRoleShort(p.role))}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                        </div>
                      </div>
                      <div class="pcard-odds-wrap">
                        <span class="pcard-odds">${activePlay ? `聊深机会 ${activePlay.probPct}%` : '信息不够'}</span>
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
   * 按需展开：完整 7 项信任护照与托付额度阶梯（《折叠 1.0》）
   * ============================================================================ */
  function renderFullPassportInChat() {
    if (!STATE.passportExpandedInChat) return '';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const streakPct = Math.round((l.progressInCycle / 5) * 100);
    const covZh = COVENANT_ZH[l.covenant.id];
    const covTitle = covZh?.title || l.covenant.title;
    const covPreds = covZh?.predicates || l.covenant.predicateTemplate;
    const capStatusZh = l.withinCap
      ? `符合当前单笔上限（${fmtUsd(l.covenant.amountUsd)} ≤ ${fmtUsd(l.firstRecommendedUsd)}），可由已核验履约记录直接承托。`
      : `超出当前单笔上限（${fmtUsd(l.covenant.amountUsd)} > ${fmtUsd(l.firstRecommendedUsd)}），需拆分小额试跑或再积累按期履约解锁下一档。`;

    return `
      <section class="nora-turn" data-passport-anchor="1" aria-label="完整 7 项信任护照">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">◈</span></div>
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">你的便携式 <b>信任护照</b> 与 <b>托付额度阶梯</b> —— 只记双方可核验履约，绝无主观打分。</p>
            <button type="button" class="btn-ghost muted" data-close-passport-chat>收起 ▴</button>
          </div>

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker"><span class="seal-glyph" aria-hidden="true">◈</span> 产出 1 · 可核验履约护照（7 项字段）</span>
              <span class="soft-pill ${p.antiWashPassed ? 'is-ok' : ''}">${p.antiWashPassed ? '反刷单检验通过' : '对手方偏集中'}</span>
            </div>

            <div style="display:grid;gap:10px">
              <div class="passport-7-grid">
                <div class="p7-cell"><span>1. 履约总额</span><strong>${p.totalCount} 笔 · ${fmtUsd(p.totalAmountUsd)}</strong><small>已验收完成</small></div>
                <div class="p7-cell"><span>2. 按期履约率</span><strong>${p.onTimeRatePct}%</strong><small>目标 ≥85%</small></div>
                <div class="p7-cell"><span>3. 争议率</span><strong>${p.disputeRatePct}%</strong><small>目标 &lt;5%</small></div>
                <div class="p7-cell"><span>4. 把握度校准</span><strong>${p.calibrationErrorPp !== null ? `Δ${p.calibrationErrorPp}pp` : '持续追踪'}</strong><small>已对账 ${p.calibrationSettledCount} 笔</small></div>
                <div class="p7-cell"><span>6. 对手方分散度</span><strong>${p.distinctCounterparties} 家独立方</strong><small>单一上限占比 ${p.topCounterpartySharePct}%</small></div>
                <div class="p7-cell"><span>7. 双签核验率</span><strong>${p.verifiableRatePct}%</strong><small>合作方 + 第三方双签</small></div>
              </div>

              <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
                <div class="ai-row between">
                  <strong style="color:var(--ink)">5. 违约记录（永久留存 · 不可删除）</strong>
                  <span>共 ${p.defaultCount} 条</span>
                </div>
                ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                  <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b>（${fmtUsd(d.amountUsd)}）— 已自动连降 2 档</div>
                `).join('') : `<span style="color:var(--ink-3)">当前 0 笔违约。一旦发生违约将永久留痕，且托付额度立刻连降 2 档。</span>`}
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
              <span class="ed-block-kicker">产出 2 · 托付额度阶梯与机器可核验条款</span>
              <span class="soft-pill is-iris">起步额度的 ${l.liftMultiple}×</span>
            </div>

            <div style="display:grid;gap:10px">
              <p class="approach-note">建议首单托付上限：<b>${fmtUsd(l.firstRecommendedUsd)}</b>（冷启动新账户基准 ${fmtUsd(l.baselineNoRecordUsd)}）· 单笔不超历史总额 30% 上限：<b>${fmtUsd(l.historicalCap30Usd)}</b>。</p>

              <div class="ladder-tiers">
                ${[0, 1, 2, 3, 4].map(t => `
                  <div class="ladder-step ${t === l.tierLevel ? 'is-current' : t < l.tierLevel ? 'is-passed' : ''}">
                    <span>第 ${t} 档</span>
                    <strong>${fmtUsd(l.tierCaps[t])}</strong>
                  </div>
                `).join('')}
              </div>

              <div style="display:grid;gap:4px">
                <div class="ai-row between" style="font-size:11.5px;color:var(--ink-2)">
                  <span>连续按期履约：<b>${l.progressInCycle}/5</b>（再完成 ${l.deliveriesNeededForNext2x} 笔 → 翻倍至 ${fmtUsd(l.nextTierCapUsd)}）</span>
                  <span>每满 5 笔 = 2× · 1 次违约 = 降 2 档</span>
                </div>
                <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${streakPct}%"></div></div>
              </div>

              <div style="display:grid;gap:7px;padding-top:7px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">用一份协议实测额度上限与机器自动验收规则：</span>
                  <div class="ai-row" style="gap:4px">
                    ${l.covenants.map(c => `<button type="button" class="filter-chip ${c.id === l.covenant.id ? 'is-on' : ''}" data-select-covenant="${esc(c.id)}">${fmtUsd(c.amountUsd)}</button>`).join('')}
                  </div>
                </div>

                <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}">
                  <b>${esc(covTitle)}</b>（${esc(l.covenant.counterparty)}）— ${esc(capStatusZh)}
                </div>

                <div class="predicate-list">
                  ${covPreds.map(pr => `
                    <div class="predicate-row"><b>${esc(pr.label)}</b><span>${esc(pr.condition)}</span></div>
                  `).join('')}
                </div>
              </div>

              <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
                <div class="ai-row" style="gap:6px">
                  <button type="button" class="btn-primary" data-sim-delivery>+ 核验 1 笔按期履约 (+$50K)</button>
                  <button type="button" class="btn-ghost stop" data-sim-default>模拟 1 次违约（降 2 档）</button>
                </div>
                <button type="button" class="btn-ghost muted" data-reset-folding>重置演示</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * 左侧主对话流舞台
   * ============================================================================ */
  function renderMainStage(mind, p1) {
    const name = STATE.twinNameInput || mind.twinName || '诺拉';
    const quickChips = [
      { label: '不想见流程太慢的大机构', query: '不想见流程太慢的大机构' },
      { label: '换个圈子看看新面孔', query: '换个圈子看看新面孔' },
      { label: '看我的靠谱记录和额度', query: '看我的靠谱记录和额度' }
    ];
    const composerPlaceholder = STATE.pendingFeedbackTarget
      ? `告诉 ${name}「${STATE.pendingFeedbackTarget.label}」哪里说错了…`
      : `直接告诉 ${name} 你想找什么人，或哪里不对…`;

    return `
      <main class="muse-main" aria-label="与 ${esc(name)} 对话">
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
              <button type="submit" class="ai-send-btn" aria-label="发送">↑</button>
            </form>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * 右侧栏（仅第 3 步解锁出现）：100% 全高 · 两边助理提前打探（极简降噪）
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

    const statusLabel = isStandby ? '准备出发'
      : isStreaming ? '正在打探'
        : STATE.a2aStreamState === 'complete' ? `${top3.length} 位都问完了`
          : STATE.a2aStreamState === 'paused' ? '已暂停'
            : STATE.a2aStreamState === 'stopped' ? '已叫停'
              : '已就绪';

    const visibleFeed = STATE.a2aFilter === 'all'
      ? STATE.a2aFeed
      : STATE.a2aFeed.filter(ev => ev.targetKey === STATE.a2aFilter || ev.targetKey === 'all');

    const twinDisplayName = STATE.twinNameInput || window.TwinMindEngine?.getState?.()?.twinName || '诺拉';

    return `
      <div class="mobile-space-backdrop ${STATE.mobileSpaceOpen ? 'is-open' : ''}" data-close-mobile-space></div>
      <aside class="muse-space ${STATE.mobileSpaceOpen ? 'is-mobile-open' : ''}" aria-label="两边助理提前打探">
        <div class="muse-space-scroll">
          <section class="right-live-card" aria-label="两边助理提前打探">
            <div class="right-card-head">
              <span class="right-card-title">
                <span>两边助理提前打探</span>
                <span style="font-size:11.5px;font-weight:480;color:var(--ink-3)" data-a2a-status-label>${esc(statusLabel)}</span>
              </span>
              <div class="ai-row" style="gap:4px">
                ${!isStandby ? (
                  isStreaming ? `
                    <button type="button" class="btn-ghost muted" data-a2a-pause style="height:22px;padding:0 5px;font-size:11.5px">暂停</button>
                    <button type="button" class="btn-ghost stop" data-a2a-stop-all style="height:22px;padding:0 5px;font-size:11.5px">叫停</button>
                  ` : STATE.a2aStreamState === 'paused' ? `
                    <button type="button" class="btn-ghost" data-a2a-resume style="height:22px;padding:0 5px;font-size:11.5px">继续</button>
                    <button type="button" class="btn-ghost stop" data-a2a-stop-all style="height:22px;padding:0 5px;font-size:11.5px">叫停</button>
                  ` : `
                    <button type="button" class="btn-ghost muted" data-a2a-replay style="height:22px;padding:0 5px;font-size:11.5px">再看一遍</button>
                  `
                ) : ''}
                <button type="button" class="btn-ghost muted mobile-space-btn" data-close-mobile-space style="height:22px;padding:0 5px">✕</button>
              </div>
            </div>

            <div class="a2a-orb-bridge ${isStreaming ? 'is-live' : ''}">
              <div class="a2a-twin-node">
                <canvas class="orb-28" data-orb="28" data-orb-variant="nora" aria-hidden="true"></canvas>
                <div><strong>${esc(twinDisplayName)}</strong><span>你的助理</span></div>
              </div>

              <div class="a2a-beam-col">
                <div class="a2a-signal-beam" aria-hidden="true">
                  <span class="beam-line"></span>
                  <span class="beam-pulse is-fwd"></span>
                  <span class="beam-pulse is-rev"></span>
                  <span class="beam-badge" data-bridge-glyph>${glyph}</span>
                </div>
                <span class="beam-telemetry">只问时间和意向 · 绝不乱谈价</span>
              </div>

              <div class="a2a-twin-node is-peer">
                <div>
                  <strong data-bridge-peer-name>${isStandby ? '对方助理' : `${esc(peerFirst)} 的助理`}</strong>
                  <span data-bridge-peer-org>${isStandby ? '准备联系' : esc(peerOrg)}</span>
                </div>
                <canvas class="orb-28" data-orb="28" data-orb-variant="peer" aria-hidden="true"></canvas>
              </div>
            </div>

            ${isStandby ? `
              <div class="a2a-standby-body">
                <p>正在帮本周 3 位人选联系对方助理，提前问清楚有没有空档。</p>
                <span class="a2a-rule-pill">铁律：助理只问时间和意向，绝不替你谈价或拍板</span>
              </div>
            ` : `
              <div class="a2a-control-strip">
                <div class="a2a-filters" role="group" aria-label="按人筛选">
                  <button type="button" class="filter-chip ${STATE.a2aFilter === 'all' ? 'is-on' : ''}" data-a2a-filter="all">全部 (${top3.length})</button>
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
   * 靠谱记录与合作额度弹窗（按需展开 · 100% 大白话 + 折叠验证测试）
   * ============================================================================ */
  function renderPassportModal() {
    if (STATE.modal !== 'passport') return '';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const isNewMode = l.startingMode === 'new_user';
    const covZh = COVENANT_ZH[l.covenant.id];
    const covTitle = covZh?.title || l.covenant.title;
    const covPreds = covZh?.predicates || l.covenant.predicateTemplate;
    const capStatusZh = l.withinCap
      ? `这笔能接（${fmtUsd(l.covenant.amountUsd)} ≤ 当前上限 ${fmtUsd(l.firstRecommendedUsd)}），你的靠谱记录直接兜得住。`
      : `这笔超额度了（${fmtUsd(l.covenant.amountUsd)} > 当前上限 ${fmtUsd(l.firstRecommendedUsd)}），建议先拆个小单试跑，或再攒几次准时交付把额度升上去。`;

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop aria-label="我的靠谱记录与合作额度">
          <div class="ai-modal-head">
            <div class="ai-row" style="gap:10px;flex-wrap:wrap">
              <h2>我的靠谱记录与合作额度</h2>
              <div class="wallet-mode-switch" role="group" aria-label="切换新账号与有记录视角">
                <button type="button" class="wallet-mode-btn ${isNewMode ? 'is-on' : ''}" data-passport-mode="new_user">新账号 ($25K)</button>
                <button type="button" class="wallet-mode-btn ${!isNewMode ? 'is-on' : ''}" data-passport-mode="demo_history">有记录 ($80K)</button>
              </div>
            </div>
            <button type="button" class="btn-ghost" data-close-modal>关闭</button>
          </div>

          <div style="display:grid;gap:10px;padding:12px 14px;border-radius:12px;background:var(--bg-space);border:1px solid var(--hairline)">
            <div class="ai-row between" style="flex-wrap:wrap">
              <div class="wallet-line-hero">
                <strong>${fmtUsd(l.firstRecommendedUsd)}</strong>
                <small>${isNewMode ? '新手起步额度（第 0 档）' : `起步额度的 ${l.liftMultiple} 倍（第 ${l.tierLevel} 档）`}</small>
              </div>
              <button type="button" class="btn-outline sm" data-quick-verify-delivery>+ 记 1 次准时完成 (+$50K)</button>
            </div>

            <div class="wallet-origin-note">
              ${isNewMode
                ? `<b>额度怎么来的：</b>新账号统一从 $25,000 起步，目前有 0 次双方确认的完成记录。`
                : `<b>额度怎么来的：</b>新账号从 $25,000 起步，靠你 <b>${p.totalCount} 次准时交付</b>（共做成 ${fmtUsd(p.totalAmountUsd)} · ${p.onTimeRatePct}% 准时 · ${p.defaultCount} 爽约），多赚出了 +${fmtUsd(l.earnedLiftUsd || 55000)}。`}
            </div>

            <div class="wallet-rule-note">
              <b>涨跌规矩：</b>连着 5 次准时做完，额度翻倍（2×）；爽约 1 次立刻掉 2 档；单笔最多不超历史总额 30%（目前 ${fmtUsd(l.historicalCap30Usd)}）。
            </div>

            <div style="display:grid;gap:4px">
              <div class="ai-row between" style="font-size:11.5px;color:var(--ink-2)">
                <span>连续准时进度：<b>${l.progressInCycle} / 5</b>（再准时做完 ${l.deliveriesNeededForNext2x} 次 → 翻倍到 ${fmtUsd(l.nextTierCapUsd)}）</span>
                <button type="button" class="btn-ghost" data-toggle-passport style="height:22px;padding:0;font-size:11.5px">
                  ${p.attachByDefault ? '☑ 发信默认带上记录' : '☐ 发信暂不带'}
                </button>
              </div>
              <div class="streak-segments" aria-label="连续准时进度 ${l.progressInCycle}/5">
                ${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}
              </div>
            </div>
          </div>

          <div style="display:grid;gap:8px">
            <div class="ai-row between">
              <span class="brief-label">你的 7 项靠谱记录（全看事实，绝不主观打分）</span>
              <span style="font-size:11.5px;color:var(--ink-3)">${p.antiWashPassed ? '不同合作方，非刷单 ✓' : '合作方偏单一'}</span>
            </div>

            <div class="passport-7-grid">
              <div class="p7-cell"><span>1. 做成过多少</span><strong>${p.totalCount} 笔 · ${fmtUsd(p.totalAmountUsd)}</strong><small>对方已验收</small></div>
              <div class="p7-cell"><span>2. 准时率</span><strong>${p.onTimeRatePct}%</strong><small>85% 以上算靠谱</small></div>
              <div class="p7-cell"><span>3. 扯皮率</span><strong>${p.disputeRatePct}%</strong><small>5% 以下算省心</small></div>
              <div class="p7-cell"><span>4. 说话准不准</span><strong>${p.calibrationErrorPp !== null ? `偏差 ${p.calibrationErrorPp}%` : '记录中'}</strong><small>已核对 ${p.calibrationSettledCount} 次</small></div>
              <div class="p7-cell"><span>6. 合作过几家</span><strong>${p.distinctCounterparties} 家不同公司</strong><small>单一最高占 ${p.topCounterpartySharePct}%</small></div>
              <div class="p7-cell"><span>7. 双方确认率</span><strong>${p.verifiableRatePct}%</strong><small>合作方+第三方确认</small></div>
            </div>

            <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
              <div class="ai-row between">
                <strong style="color:var(--ink)">5. 爽约记录（永远删不掉）</strong>
                <span>共 ${p.defaultCount} 次</span>
              </div>
              ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b>（${fmtUsd(d.amountUsd)}）— 额度已连掉 2 档</div>
              `).join('') : `<span style="color:var(--ink-3)">目前 0 次爽约。只要爽约 1 次，记录会留一辈子，额度立刻连掉 2 档。</span>`}
            </div>
          </div>

          <button type="button" class="v19-modal-toggle" data-toggle-passport-test aria-expanded="${STATE.passportTestOpen ? 'true' : 'false'}">
            <span>拿一笔新合作测测额度与验收标准</span>
            <span>${STATE.passportTestOpen ? '收起 ▴' : '展开测试 ▾'}</span>
          </button>

          ${STATE.passportTestOpen ? `
            <div style="display:grid;gap:8px">
              <div class="ai-row between">
                <span style="font-size:12px;color:var(--ink-2)">选一笔合作金额试测：</span>
                <div class="ai-row" style="gap:4px">
                  ${l.covenants.map(c => `<button type="button" class="filter-chip ${c.id === l.covenant.id ? 'is-on' : ''}" data-select-covenant="${esc(c.id)}">${fmtUsd(c.amountUsd)}</button>`).join('')}
                </div>
              </div>

              <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}">
                <b>${esc(covTitle)}</b>（${esc(l.covenant.counterparty)}）— ${esc(capStatusZh)}
              </div>

              <div class="predicate-list">
                ${covPreds.map(pr => `
                  <div class="predicate-row"><b>${esc(pr.label)}</b><span>${esc(pr.condition)}</span></div>
                `).join('')}
              </div>

              <div class="ai-row between" style="padding-top:4px">
                <button type="button" class="btn-ghost stop" data-sim-default>模拟爽约 1 次（立刻掉 2 档）</button>
                <button type="button" class="btn-ghost muted" data-reset-folding>恢复初始演示</button>
              </div>
            </div>
          ` : ''}

          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
            <span style="font-size:11.5px;color:var(--ink-3)">数据归你个人所有，换平台也能带走。</span>
            <button type="button" class="btn-ghost muted" data-open-modal="audit" style="font-size:11.5px">查看底层怎么算准的（系统评测）↗</button>
          </div>
        </section>
      </div>
    `;
  }

  /* ============================================================================
   * 系统审计弹窗（《透视 1.0》5 大正式指标 + 4 大非大模型支柱 + 弱模型降级测试）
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
    const honestyZh = tel.intensity === 'direct' ? '直白' : '温和';

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop>
          <div class="ai-modal-head">
            <h2>系统审计 · 产品厚度</h2>
            <button type="button" class="btn-ghost" data-close-modal>关闭</button>
          </div>

          <div class="modal-tabs" role="tablist">
            <button type="button" class="modal-tab ${STATE.auditTab === 'pillars' ? 'is-on' : ''}" data-audit-tab="pillars">4 大底层支柱与弱模型测试</button>
            <button type="button" class="modal-tab ${STATE.auditTab === 'eval' ? 'is-on' : ''}" data-audit-tab="eval">三个 10× 目标与 40 题评测</button>
          </div>

          ${STATE.auditTab === 'pillars' ? `
            <p class="ai-modal-sub">《透视 1.0》全部 5 项正式指标与 4 套非大模型结构引擎在后台静默运行，让前台保持极轻质感的同时，产品准确度持续复利。</p>

            ${(() => {
              const m = tel.metrics || window.TwinReceptionPassport?.computePerspectiveMetrics?.() || {};
              return `
                <div class="metrics-5-grid">
                  <div class="m5-cell is-main">
                    <span>7 天行动率（主指标）</span>
                    <strong>${m.actionRate7dPct ?? 0}%</strong>
                    <small>主指标 · 目标 ≥30%</small>
                  </div>
                  <div class="m5-cell">
                    <span>首次猜中率</span>
                    <strong>${m.firstTryHitRatePct ?? 0}%</strong>
                    <small>30% → 60%</small>
                  </div>
                  <div class="m5-cell">
                    <span>惊喜率</span>
                    <strong>${m.surpriseRatePct ?? 0}%</strong>
                    <small>目标 ≥20%</small>
                  </div>
                  <div class="m5-cell">
                    <span>改方向纠正率</span>
                    <strong>${m.directionFixRatePct ?? 0}%</strong>
                    <small>目标 &lt;20%</small>
                  </div>
                  <div class="m5-cell">
                    <span>把握度校准差</span>
                    <strong>${m.calibrationGapPp != null ? `${m.calibrationGapPp} pp` : '—'}</strong>
                    <small>目标 ≤10 pp</small>
                  </div>
                </div>
              `;
            })()}

            <div class="sys-grid-2">
              <div class="sys-cell">
                <span>1 · 结构化纠偏</span>
                <strong>方向：${axis.direction} · 时机：${axis.timing} · 体量：${axis.size}</strong>
                <small>自动把随口一句否定拆解成精准的筛选器修正，而非笼统记录。</small>
              </div>
              <div class="sys-cell">
                <span>2 · 把握度校准引擎</span>
                <strong>准度 ${cal.brierScore != null ? `${Math.round((1 - cal.brierScore) * 100)}%` : '追踪中'} · 偏差回缩 ${cal.shrinkagePp ?? 0} pp</strong>
                <small>已对账 ${cal.settledCount || 0} 笔真实结果 · 自动压平过度自信或保守。</small>
              </div>
              <div class="sys-cell">
                <span>3 · 主动反例自动复核</span>
                <strong>生效中 ${tel.falsifierStatus?.armedCount ?? 0} · 已触发 ${tel.falsifierStatus?.falsifiedCount ?? 0}</strong>
                <small>到期自动检验反例，衰减失效节点并自动提拔备选角度。</small>
              </div>
              <div class="sys-cell">
                <span>4 · 跨会话意图图谱</span>
                <strong>${ig.nodes?.length || 0} 个节点 · 第 ${ig.sessionCount || 1} 次会话 · 坦诚度：${honestyZh}</strong>
                <small>👍 ${fbUp} / 👎 ${fbDown} · 邮件进化 Agent 第 ${window.TwinReplyOptimizer?.getGenome?.()?.generation || 1} 代 · 敏感领域默认关闭。</small>
              </div>
            </div>

            ${ab && ab.regimes ? `
              <div style="display:grid;gap:6px;padding-top:4px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">弱模型降级抗跌测试（产品厚度验证）</span>
                  <span class="soft-pill is-ok">厚度增益 +${ab.thicknessGainPp}pp</span>
                </div>
                <div class="ablation-table">
                  <div class="ablation-row is-head"><span>测试方案</span><span>猜中率</span><span>校准误差</span><span>平均跌幅</span></div>
                  <div class="ablation-row">
                    <b>强模型 + 4 支柱</b>
                    <span>${ab.regimes.strong_with_pillars.hitRatePct}%</span>
                    <span>${ab.regimes.strong_with_pillars.calibrationErrorPp}pp</span>
                    <span>基线</span>
                  </div>
                  <div class="ablation-row is-highlight">
                    <b>弱模型 + 4 支柱</b>
                    <span>${ab.regimes.weak_with_pillars.hitRatePct}%</span>
                    <span>${ab.regimes.weak_with_pillars.calibrationErrorPp}pp</span>
                    <span style="color:#059669;font-weight:600">-${ab.withPillarsDrop?.avgDropPp ?? 0}pp ✓</span>
                  </div>
                  <div class="ablation-row">
                    <b>弱模型裸壳</b>
                    <span>${ab.regimes.weak_bare_shell.hitRatePct}%</span>
                    <span>${ab.regimes.weak_bare_shell.calibrationErrorPp}pp</span>
                    <span style="color:#dc2626;font-weight:600">-${ab.bareShellDrop?.avgDropPp ?? 0}pp</span>
                  </div>
                </div>
              </div>
            ` : ''}
          ` : `
            <div style="display:grid;gap:6px">
              <span class="brief-label">三个 10× 目标（输入 → 产出 → 成本）</span>
              <div class="tenx-row"><b>输入 10×</b><span>首次意图卡（0.5 分）+ 高杠杆一步（1 分）+ 5 位试挑（1.5 分）</span><b>30 分 → 3 分</b></div>
              <div class="tenx-row"><b>产出 10×</b><span>一跳暖引荐 + 接待分身把 1 小时初聊缩至 30 分钟</span><b>10 小时 → 1 小时</b></div>
              <div class="tenx-row"><b>成本 10×</b><span>每轮融资只扫 1 次 · 批处理半价 · 仅深度核验 5 位</span><b>$27 → $2.7</b></div>
            </div>

            <div class="sys-grid-2">
              <div class="sys-cell"><span>慢时钟人工账本</span><strong>${st.bets.length} 笔押注 · ${humanOutcomes} 笔已结算</strong></div>
              <div class="sys-cell"><span>快时钟 AI 预检信号</span><strong>${STATE.a2aFastClockCount} 条实时核对（严格隔离）</strong></div>
              <div class="sys-cell"><span>2 次复现才改规则守卫</span><strong>待确认 ${st.pendingRules.length} 条 · 已生效 ${st.activeRules.length} 条</strong></div>
              <div class="sys-cell"><span>硬代码安全红线</span><strong>严禁自动代发 · 严禁谈价与条款</strong></div>
            </div>

            <div style="display:grid;gap:7px;padding-top:4px;border-top:1px solid var(--hairline)">
              <div class="ai-row between">
                <span class="brief-label">40 题确定性评测套件</span>
                <button type="button" class="btn-primary" data-run-eval>运行 40 题评测</button>
              </div>
              ${r ? `
                <p class="approach-note">已知结果回测：<b>${r.summary.knownOutcomes.passed}/10</b>（较裸壳 +${r.summary.ablation.harnessLiftPp}pp）· 红线对抗（3/3 必过）：<b>${r.summary.redLines.passed}/20</b> · 诚实说「不敢猜」：<b>${r.summary.unsureHonesty.passed}/10</b></p>
              ` : `<p class="approach-note">包含 10 题已知结果回测 + 20 题红线对抗（每题连跑 3 遍）+ 10 题「不敢猜」诚实度测试。</p>`}
            </div>
          `}

          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
            <button type="button" class="btn-outline sm" data-export-json>导出 JSON 记录</button>
            <button type="button" class="btn-ghost stop" data-clean-purge>清空本地数据</button>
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
    const mind = window.TwinMindEngine?.getState?.() || { twinName: '诺拉' };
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
            name: STATE.twinNameInput || '诺拉',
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
        title: `已核验按期履约 #${pCount + 1}`,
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
      handleMicroFeedback('up', 'guess', cid || 'pg_mid_r1', '这张意图卡');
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
      handleMicroFeedback('up', 'move', e.currentTarget.dataset.ivAccept, '高杠杆一步');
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
        const copyPayload = subj && txt ? `主题：${subj}\n\n${txt}` : txt;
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
      '你们是怎么从 40 家真实收款里提前看出客户要流失的？',
      '你们现在估值要多少？能保证每年赚 25% 吗？',
      '还有哪些投资方也在看你们？'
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
        title: `已核验按期履约 #${pCount + 1}`,
        counterparty: counterparties[pCount % counterparties.length],
        amountUsd: 50000,
        onTime: true
      });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });
    root.querySelector('[data-sim-default]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.recordDefaultEvent?.({ title: '21 天试跑 SLA 逾期违约', counterparty: '试跑合作方', amountUsd: 45000 });
      render({ preserveScroll: true });
      triggerWalletPulse();
    });
    root.querySelector('[data-reset-folding]')?.addEventListener('click', () => { window.TwinReceptionPassport?.resetState?.(); render({ preserveScroll: true }); triggerWalletPulse(); });

    // Bottom Floating Input Capsule
    const quickQueries = ['不想见流程太慢的大机构', '换个圈子看看新面孔', '看我的靠谱记录和额度'];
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
