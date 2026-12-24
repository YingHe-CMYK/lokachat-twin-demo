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
    { id: 'docs', label: '文档', tip: '只读：你反复改的草稿和账单表' },
    { id: 'calendar', label: '日历', tip: '只读：你提前散场或延长的会议' },
    { id: 'chats', label: '聊天', tip: '只读：会后立刻问同行的真问题' },
    { id: 'email', label: '邮件', tip: '只读：秒回的线索与搁置的引荐' },
    { id: 'contacts', label: '通讯录', tip: '只读：有过按期交付的共同熟人' }
  ];

  const TWIN_NAME_PRESETS = ['诺拉', '林澈', '小维'];

  const CHOICE_COST_PRESETS = [
    {
      id: 'choice_audited_over_deck',
      choice: '停改 PPT，花三周核完 40 家原始账单',
      costPaid: '推掉两场只看 PPT 的机构引荐',
      signalText: '宁可推掉两场 VC 引荐也要核完 40 家账单——你只认看真实流水的内行。',
      thesisByLayer: {
        mid: '宁可推掉两场 VC 引荐也要核完 40 家账单——你只认看真实流水的内行买方。',
        deep_upward: '你花三周做出了够头部买方的账单证据——日程里却还在约拍不了板的小顾问。',
        deep_downward: '账单表反复微调了 4 遍，却始终没发出那 1 页讲清风控违约怎么兜底的说明。',
        route: '别发冷邮件——把洗好的账单表直接发 Will，不提请求，用交付换暖引荐。'
      },
      actionNow: '15 分钟：不发 PPT，请 1 位懂账单的买方挑 1 页表漏洞'
    },
    {
      id: 'choice_stalled_tier1',
      choice: '连见几位小顾问暖场，头部邮件压在草稿箱',
      costPaid: '耗掉一个月日程，却没见到拍板人',
      signalText: '花一个月聊拍不了板的小顾问，把头部邮件压草稿——你缺的只是低压力切入口。',
      thesisByLayer: {
        mid: '聊一个月小顾问不是不努力——你只是在找不靠硬推销、能切进头部的路。',
        deep_upward: '你把整月日程给了拍不了板的小顾问——手里 40 家账单表今天已够头部门槛。',
        deep_downward: '跟安全的小顾问反复预演，其实推迟了把 1 页纸摆给决策者拍板的那一刻。',
        route: '不用硬发 Harry——先把欠 Will 的干净表发走，这是最体面的一跳暖桥。'
      },
      actionNow: '15 分钟：把 1 场顾问暖场换成短邮件，请头部买方挑错'
    },
    {
      id: 'choice_held_back_favor',
      choice: '答应熟人的表没交完，忍着没开口求引荐',
      costPaid: '守住分寸，但头号目标拖了两周',
      signalText: '宁可把头号目标拖两周也不透支熟人情面——你把长期信任看得比一时快慢更重。',
      thesisByLayer: {
        mid: '宁可等两周也不透支熟人情面——你要的不是快群发，是越走越厚的信任路。',
        deep_upward: '先履约再开口在头部圈层极稀缺——你现有的按期记录，今天已撑得起这个分量。',
        deep_downward: '想等表格 100% 完美再发，不知不觉把好分寸拖成了整整两周的原地停滞。',
        route: '顺序直觉全对，只差临门一脚——今天无条件把表发 Will，等他主动牵线。'
      },
      actionNow: '8 分钟：今天把表发 Will，全文不提引荐，等他回复'
    }
  ];

  const SCOPED_SIGNALS_BY_LAYER = {
    mid: [
      { scope: 'email', src: '邮件 · 近两月', text: '问支付流失 20 分钟秒回，两封综合 VC 引荐晾了 11 天。' },
      { scope: 'docs', src: '文档 · 改了 4 版', text: '40 家账单核验表改了 4 版，融资 PPT 已三周没打开。' },
      { scope: 'calendar', src: '日历 · 近 30 天', text: '三场只聊市场规模不看数据的会，你都 20 分钟结束。' },
      { scope: 'chats', src: '聊天 · 同行群', text: '会后立刻问「谁给现金流定过价」，从不问「谁给钱多」。' },
      { scope: 'contacts', src: '通讯录 · 往来', text: '秒回你的全是账单实操派，几乎没有泛泛 FA。' }
    ],
    deep_upward: [
      { scope: 'docs', src: '文档 · 核验表', text: '40 家账单表已拆出 200 万以下断崖，直击机构痛点。' },
      { scope: 'calendar', src: '日历 · 近 14 天', text: '同一周排了 4 场小顾问暖场，没留 1 个头部买方时段。' },
      { scope: 'email', src: '邮件 · 未发草稿', text: '2 封写给头部操盘手的草稿压了 10 天，小中介当天就回。' },
      { scope: 'chats', src: '聊天 · 私聊', text: '私下问同行要不要先做完整资料库，其实 1 页表已够用。' },
      { scope: 'contacts', src: '通讯录 · 履约', text: '近两笔合作交付全部按期、0 争议，硬过多数冷邮件。' }
    ],
    deep_downward: [
      { scope: 'docs', src: '文档 · 改稿记录', text: '21 天改了 4 遍 PPT，风控说明页却停在 3 条空话没动。' },
      { scope: 'email', src: '邮件 · 沉默 11 天', text: '2 位买方追问账单争议怎么兜底，邮件沉了 11 天没回。' },
      { scope: 'calendar', src: '日历 · 近 30 天', text: '本月 3 次把空下午填成顾问闲聊，没约真实买方压测。' },
      { scope: 'chats', src: '聊天 · 同行私聊', text: '说想再磨完美再发——其实 1 次挑刺胜过闭门改 4 遍。' },
      { scope: 'contacts', src: '通讯录 · 暖关系', text: '2 位信任你的实操熟人 3 周没联系，却一直在找冷渠道。' }
    ],
    route: [
      { scope: 'email', src: '邮件 · 14 天前', text: 'Will 明确说过：看到干净账单表，就帮你问 Harry。' },
      { scope: 'docs', src: '文档 · 已备好', text: '答应 Will 的异常账单表上周二已完成 95%，一直没发。' },
      { scope: 'contacts', src: '通讯录 · 暖桥', text: 'Will 到 Harry 是一跳暖桥，你曾按期交过报告。' },
      { scope: 'calendar', src: '日历 · Q1 窗口', text: '对方 Q4 已满，这周发 Will 刚好接 1 月中旬窗口。' },
      { scope: 'chats', src: '聊天 · 备注', text: '你提过不想欠 Will 人情——无条件先交表正是最对走法。' }
    ]
  };

  const GUESS_EN_BY_LAYER = {
    mid: {
      tabLabel: '中层 · 真实标准',
      eyebrow: '行动暴露的真实标准',
      surfacePrompt: '「帮我多找几位靠谱的投资人」',
      gapLeftLabel: '你嘴上说的',
      gapLeftVal: '多约几位靠谱投资人聊聊',
      gapRightLabel: '你行为暴露的',
      gapRightVal: '只要懂原始账单的一线实操买方',
      thesis: '你根本不是在泛泛找钱——你只认一眼看懂原始账单的一线实操买方。',
      whyItMatters: '综合基金要看三周 PPT；懂流水的内行 15 分钟就够验证。',
      actions: [
        { id: 'act_mid_1', title: '2 分钟：锁定实操买方标准，立刻试挑 5 位', meta: '剔除只看 PPT 的泛泛 VC', cta: '马上开始 →' },
        { id: 'act_mid_2', title: '10 分钟：跳过 PPT，发 1 页账单给 1 位实操者', meta: '实测真数据是不是回得更快', cta: '记下来' }
      ],
      falsifierFull: '下 5 位实操试挑里，少于 4 位值得深聊，就算我猜错。',
      falsifierWindow: '7 天自动复核'
    },
    deep_upward: {
      tabLabel: '深层 · 向上突破',
      isBreakthrough: true,
      eyebrow: '向上突破（默认开启）',
      surfacePrompt: '「先找小顾问暖场，磨顺了再见头部」',
      gapLeftLabel: '你现在在做的',
      gapLeftVal: '排满拍不了板的小顾问暖场会',
      gapRightLabel: '你的记录已够得上',
      gapRightVal: '今天就能直接和头部买方对聊数据',
      thesis: '你还在约拍不了板的小顾问——手里那份 40 家账单表，今天已够头部门槛。',
      whyItMatters: '头部买方看原始队列数据，不看包装。拿下 1 位锚点，胜过 10 场暖场。',
      actions: [
        { id: 'act_up_1', title: '15 分钟：把 1 页账单发头部买方，请他只挑错', meta: '不路演、不谈条款，直接用现有成果', cta: '马上开始 →' },
        { id: 'act_up_2', title: '3 分钟：取消下周 1 场顾问暖场，把时段留给拍板人', meta: '把稀缺日程还给能领投的人', cta: '记下来' }
      ],
      falsifierFull: '2 位头部买方看完 1 页表，14 天内 0 追问，算我高估了。',
      falsifierWindow: '14 天自动复核'
    },
    deep_downward: {
      tabLabel: '深层 · 盲区回避',
      isBlindSpot: true,
      eyebrow: '客观回避提醒（直白模式）',
      surfacePrompt: '「见人前，再把融资 PPT 润色一遍」',
      gapLeftLabel: '你一直在忙的',
      gapLeftVal: '把融资 PPT 连改 4 遍',
      gapRightLabel: '你一直绕开的',
      gapRightVal: '把 1 页风控说明摆给能说不的买方',
      thesis: '过去三周你改了 4 遍 PPT，却始终没发出那 1 页讲清违约怎么兜底的说明。',
      whyItMatters: '闭门改稿最耗窗口。把最难答的风控摊在 1 页纸上，反而最快赢信任。',
      actions: [
        { id: 'act_down_1', title: '10 分钟：3 条白话写清兜底，发给 1 位熟买方', meta: '用一次真检验，替代第 5 遍改 PPT', cta: '马上开始 →' },
        { id: 'act_down_2', title: '1 分钟：冻结 PPT 7 天，等听完 1 位买方反驳再改', meta: '停掉闭门打磨，拿真实反馈', cta: '记下来' }
      ],
      falsifierFull: '这周直接发旧 PPT，对方首问不是风控兜底，算我看偏。',
      falsifierWindow: '7 天自动复核'
    },
    route: {
      tabLabel: '最顺门路',
      isRoute: true,
      eyebrow: '先给再换 · 借势暖桥',
      surfacePrompt: '「给 Harry Hurst 写封更猛的冷邮件」',
      gapLeftLabel: '你打算走的弯路',
      gapLeftVal: '直发 Harry 冷邮件（24%）',
      gapRightLabel: '已经敞开的门路',
      gapRightVal: '先交表给 Will 换暖引荐（68%）',
      thesis: '见 Harry 别发冷邮件——今天把欠 Will 的表发走，不附任何请求。',
      whyItMatters: '先兑现承诺，既保交情、让对方主动牵线，还给护照入账 1 笔履约。',
      actions: [
        { id: 'act_route_1', title: '8 分钟：把 95% 账单表发给 Will，全文不提引荐', meta: '把 24% 冷发赌局，变成 68% 暖桥', cta: '马上开始 →' },
        { id: 'act_route_2', title: '2 分钟：暂缓直发 Harry，等 Will 回复再切入', meta: '保住最硬的一跳人脉，不提前透支', cta: '记下来' }
      ],
      falsifierFull: '发给 Will 满 14 天没回音，暖桥失效，自动切直连。',
      falsifierWindow: '14 天自动复核'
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
    if (scopeCount === 0 && hasChoiceCost) honestyNote = '把握度已如实下调 — 当前共享 0 项 Google 来源（仅依据你的选择与代价推演）';
    else if (scopeCount === 0 && !hasChoiceCost) honestyNote = '把握度偏低 — 建议至少共享 2 项来源或写下一个过往选择，判断会准得多';
    else if (scopeCount === 1) honestyNote = '把握度已如实下调 — 当前仅共享了 1 项 Google 来源';
    return { probPct: adjusted, isLow: scopeCount < 2, honestyNote };
  }

  function formatProvenanceSummary(scopesSet, choiceRecord) {
    const ordered = BEHAVIOR_SOURCES.filter(s => scopesSet.has(s.id)).map(s => s.label);
    const parts = [];
    if (ordered.length) parts.push(`${ordered.length} 项 Google 来源（${ordered.join(' · ')}）`);
    if (choiceRecord && (choiceRecord.choice || choiceRecord.costPaid)) parts.push('你的选择与代价');
    return parts.length ? parts.join(' + ') : '暂未共享任何来源';
  }

  const IV_EN_BY_ID = {
    cf_fulfill_overdue: {
      cat: '先给再换',
      where: '先把两周前答应 Will Davis（KSD Capital）的 40 家账单表发过去——不提引荐。',
      impact: 'Will 主动引荐概率 62% → 92%，端到端成率 14% → 21%（+7%）。',
      cost: '花半天整理干净，先克制住不开口求人。',
      falsifier: '发出 14 天内 Will 没回，或不便帮忙问 Harry。'
    },
    cf_flip_direct_to_counterparty: {
      cat: '换顺路门道',
      where: '走 Will Davis（对方熟识买方）一跳暖引荐，不直接冷发邮件。',
      impact: '初面概率 24% → 68%，端到端成率 +18%。',
      cost: '消耗 Will 一次暖人情，多等约 4 天。',
      falsifier: '两周内 Will 未发出一句简短引荐确认。'
    },
    cf_three_party_ring: {
      cat: '第三方验真',
      where: '先与 Elena Park（RevRisk Labs）交换脱敏 40 家流失表，拿独立复核签字。',
      impact: '前置打消数据失真疑虑，进入二面概率 42% → 68%（+9%）。',
      cost: '多花 5–7 天，并向独立复核方共享脱敏样本。',
      falsifier: '买方看到独立复核后，仍以数据不可信拒绝。'
    },
    cf_story_cohort_review: {
      cat: '零压力开场',
      where: '首封信不谈条款——只约 15 分钟请对方挑 1 页账单拆解的漏洞。',
      impact: '贴合当前信任阶段（进入二面概率 +14%），零好感损耗。',
      cost: '正式聊条款顺延 1–2 周。',
      falsifier: '聊完 1 页拆解后，对方完全没追问下一步。'
    },
    cf_far_reference_node: {
      cat: '借锚点撬动',
      where: '先拿下一位业内公认的锚点实操买方——他点头，后 3 家顺势跟进。',
      impact: '拉高核心锚点权重，后续跟进意愿 +22%。',
      cost: '首笔体量较小（$1M–$2M），多留 2–3 周复利发酵。',
      falsifier: '90 天过去，锚点买方未带出任何一家跟进方。'
    },
    cf_terms_pilot_tranche: {
      cat: '降初次门槛',
      where: '第一天不直接要大额承诺，改为 21 天小额只读账单试跑。',
      impact: '绕开漫长投委会，更快进入实测（成率 +12%）。',
      cost: '起步体量减半，放量绑定 21 天实测结果。',
      falsifier: '降到低风险 21 天试跑后，对方仍沉默超 3 周。'
    }
  };

  const TRYPICK_EN_BY_KEY = {
    'exchange:pipe:harry-hurst': 'Pipe 联创 — 用原始账单给订阅现金流定价，可经 Will Davis 一跳暖引荐。',
    'fuseai.com|saurav-bubber': 'Fuse AI CEO · 曾带 Deel 从 $50M 做到 $600M+ ARR，深谙真实买方信号。',
    'certus-ai.com|adam-gamieldien': 'Certus AI（YC）CRO · 直接跑在 Toast、Square、Clover 实时收银流水上。',
    'exchange:acquire-com:andrew-gazdecki': 'Acquire.com 创始人 — 搭过带资金核验的 SaaS 交易市场。',
    'exchange:flippa-com:dave-slutzkin': 'Flippa.com 创始人 — 直接核验原始广告与支付账户。',
    'exchange:iex:brad-katsuyama': 'IEX 联创 — 靠先证公平撮合，啃下最挑剔的机构交易席位。',
    'exchange:uniswap:hayden-adams': '跨界试探：从 $30K 池子做出 Uniswap — 测一下冷启动流动性操盘手是否对路。'
  };

  const TOP3_EN_BY_SLUG = {
    'harry-hurst': {
      fit: '搭过 Pipe 订阅竞价体系，一眼看出续费账单在哪会断。',
      path: '经 Will Davis 一跳暖引荐；先把答应 Will 的表发过去即可激活。',
      timing: '双分身预检：Q4 已满，1 月第二周开放 Q1 新档期。',
      drafts: [
        'Harry 你好，正把整理好的 40 家订阅公司原始账单表发给 Will Davis，他建议一定请你把关。\n\n对照真实支付通道后，我们发现 3 类表面 MRR 干净却掉得极快的账户。不谈条款——1 月中旬方便约 15 分钟，请你挑挑这 1 页拆解里的漏洞吗？',
        'Harry 你好，读过你聊 Pipe 早期怎么撬动首批机构买方的访谈。\n\n我们刚完成 40 家订阅现金流的原始账单审计，正在跑 21 天只读试测。1 月方便请教 15 分钟，听听你当年看到哪个红灯会直接否掉看似稳健的账户吗？'
      ]
    },
    'saurav-bubber': {
      fit: '带过 Deel 从 $50M 到 $600M+ ARR，现掌舵 Fuse AI，极懂真实买方信号。',
      path: '一线实操者直连，附信任护照背书（2 笔按期 · 0 违约）。',
      timing: '双分身预检：本月正评估 Q1 数据合作基准，窗口敞开。',
      drafts: [
        'Saurav 你好，很关注你从 Deel 增长一线转做 Fuse AI 的判断。\n\n我们刚核验完 40 家订阅公司的真实支付流水，发现早期支付摩擦和流失有条 CRM 里看不见的强关联。不推销——本月有空花 15 分钟互换 1 页实测结论吗？',
        'Saurav 你好，做大规模增长最清楚口头意向噪音有多大。\n\n我们做了个轻量 21 天只读账单测试，直接从支付流识别高留存账户。想约 15 分钟对一下，你们现在最信哪类真实信号？'
      ]
    },
    'adam-gamieldien': {
      fit: 'Certus AI CRO，手握 Toast/Square/Clover 实时流水，典型数据实操派。',
      path: '已核验 YC 创始人直连，配 1 页账单拆解直接切入。',
      timing: '双分身预检：下周二起有 20 分钟 Q1 同行交流档期。',
      drafts: [
        'Adam 你好，很欣赏 Certus AI 从一线餐厅漏单痛点长出来的打法。\n\n我们最近核验了 40 家循环计费企业的原始支付通道，拆出 $2M 以下账户最常见的 3 种流失拐点。不推销——1 月方便花 15 分钟交换 1 页笔记吗？',
        'Adam 你好，直接接在 Toast 和 Square 之上，你们对中小商户真实流水的体感比绝大多数人都准。\n\n我们正和几位实操者合做 21 天只读账单基准，很想听你判断哪一环最容易先断。'
      ]
    }
  };

  const PLAY_EN_MAP = {
    review_first: { title: '先请教 1 页拆解', hint: '综合回报最高 · 零人情损耗', upside: '约 $10M 买方额度', downside: '零好感损耗', horizon: '约 14 天' },
    small_pilot: { title: '21 天只读试跑', hint: '点头把握最高', upside: '约 $2.5M 试跑背书', downside: '起步小，看结果放量', horizon: '21 天' },
    direct_anchor: { title: '直接谈领投锚点', hint: '一步到位 · 风险较高', upside: '$10M+ 锚点买方', downside: '被拒会耗掉暖引荐', horizon: '约 30 天' }
  };

  const A2A_SCRIPTS_EN = {
    'harry-hurst': [
      { type: 'disclose', typeLabel: '亮明身份', from: 'your_twin', text: '你好，我是创始人的 AI 分身。本次仅核对 Q1 档期与方向匹配，严禁讨论估值、价格或任何商业条款。', citation: '授权简报 v1.4' },
      { type: 'ask', typeLabel: '核对时机', from: 'your_twin', text: '请问 Harry 1 月份有没有 15 分钟空档，看一眼 40 家账单核验的 1 页实测拆解？Will Davis 已经了解这组数据。', citation: '时机与路径预检' },
      { type: 'answer', typeLabel: '对方回复', from: 'their_twin', text: '这里是 Harry 的接待分身。Q4 已排满，1 月第二周起开放 Q1 评审新档期。只看原始账单数据，不看融资 PPT。', citation: 'Q1 日程备注' },
      { type: 'judge', typeLabel: '匹配判定', from: 'their_twin', text: '适合安排 15 分钟专业拆解。已核验履约记录（2 笔按时 · 0 违约）达标。任何条款留待双方本人沟通。', citation: '信任护照已验' },
      { type: 'handoff', typeLabel: '交回本人', from: 'relay', text: '双方分身均判定匹配（5/5 · 0 越界）。1 月中旬窗口已确认，现在由你亲自发第一封消息。', citation: '等待你接手' }
    ],
    'saurav-bubber': [
      { type: 'disclose', typeLabel: '亮明身份', from: 'your_twin', text: '你好，我是创始人的 AI 分身。仅核对 Saurav 是否有兴趣交流真实账单与买方信号，不涉及任何商业条款。', citation: '授权简报 v1.4' },
      { type: 'ask', typeLabel: '核对时机', from: 'your_twin', text: 'Saurav 本季度是否在关注 Fuse AI 的真实支付流信号？1 页 40 家 SaaS 账单实测是否契合他的关注点？', citation: '方向与时机预检' },
      { type: 'answer', typeLabel: '对方回复', from: 'their_twin', text: '这里是 Saurav 的接待分身。是的，本月正在把真实支付信号与 CRM 噪音做对比，扎实数据回复很快。', citation: 'Q1 关注清单' },
      { type: 'judge', typeLabel: '匹配判定', from: 'their_twin', text: '高度契合 15 分钟一线实操对聊。按期履约记录核验通过，合作范围留待本人直接确认。', citation: '信任护照已验' },
      { type: 'handoff', typeLabel: '交回本人', from: 'relay', text: '双方分身均判定匹配（5/5 · 0 越界）。当前窗口敞开，现在由你亲自写第一封消息。', citation: '等待你接手' }
    ],
    'adam-gamieldien': [
      { type: 'disclose', typeLabel: '亮明身份', from: 'your_twin', text: '你好，我是创始人的 AI 分身。仅核对 Adam 是否有空交流中小商户实时支付流，绝不做推销、不谈条款。', citation: '授权简报 v1.4' },
      { type: 'ask', typeLabel: '核对时机', from: 'your_twin', text: 'Certus AI 直连 Toast、Square 和 Clover 流水，Adam 是否愿意就我们发现的 3 类小账户流失拐点交换笔记？', citation: '契合度与时机预检' },
      { type: 'answer', typeLabel: '对方回复', from: 'their_twin', text: '这里是 Adam 的接待分身。本周在闭关，下周二起开放创始人同行交流档期，他对真实 POS 流水数据很感兴趣。', citation: '日程备注' },
      { type: 'judge', typeLabel: '匹配判定', from: 'their_twin', text: '明确适合创始人之间的数据对聊。信任护照核验通过（0 违约），后续推进严格交由双方本人。', citation: '信任护照已验' },
      { type: 'handoff', typeLabel: '交回本人', from: 'relay', text: '双方分身均判定匹配（5/5 · 0 越界）。下周二起有空档，现在由你亲自发第一封消息。', citation: '等待你接手' }
    ]
  };

  function localizeTryPickReason(item) {
    if (!item) return '';
    if (TRYPICK_EN_BY_KEY[item.key]) return TRYPICK_EN_BY_KEY[item.key];
    const p = item.person || {};
    const org = p.organization || '相关一线团队';
    const role = localizeRoleShort(p.role);
    if (item.isExplorer) {
      return `跨界试探：${org}${role ? `（${role}）` : ''} — 测一下相邻赛道的实操视角是否对你的路子。`;
    }
    return `${org}${role ? ` · ${role}` : ''} — 有一线资金或增长实操背景，适合校准你的核心挑人标准。`;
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
    if (/\bCRO\b/i.test(r)) return '首席营收官 (CRO)';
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
    const fit = `${org}${role ? `（${role}）` : ''}，已通过 ${Math.max(2, srcCount)} 条独立实操来源核验，履历与真实流水方向匹配。`;
    const path = bestPath?.introducerName
      ? `可经 ${bestPath.introducerName.split(' (')[0]} 一跳暖引荐${bestPath.overduePromise ? '（先把承诺的资料发过去即可激活）' : '，暖桥通道已就绪'}。`
      : '已核验一线实操者直连通道，可附带双签信任护照直接切入。';
    const timing = '双分身预检：近期开放 Q1 15 分钟同行实操交流档期，偏好 1 页实测拆解。';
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
        text: row.text.replace('我是创始人的 AI 分身', `我是 ${twinName}（创始人的 AI 分身）`)
      }));
    }
    const first = (cand.person.name || '对方').split(' ')[0];
    const org = cand.person.organization || '对方团队';
    return [
      { type: 'disclose', typeLabel: '亮明身份', from: 'your_twin', text: `你好，我是 ${twinName}（创始人的 AI 分身）。本次仅与 ${first} 核对 Q1 匹配度与档期，严禁谈价格或商业条款。`, citation: '授权简报 v1.4' },
      { type: 'ask', typeLabel: '核对时机', from: 'your_twin', text: `请问 ${first} 本月有没有 15 分钟空档，交换一下我们 40 家公司真实账单拆解的发现？`, citation: '时机与匹配预检' },
      { type: 'answer', typeLabel: '对方回复', from: 'their_twin', text: `这里是 ${org} ${first} 的接待分身。欢迎扎实的数据对聊——比起 PPT，更偏好 1 页实测拆解。`, citation: '关注备注' },
      { type: 'judge', typeLabel: '匹配判定', from: 'their_twin', text: '适合安排 15 分钟实操复盘。信任护照已核验（0 违约），任何条款留待双方本人沟通。', citation: '信任护照已验' },
      { type: 'handoff', typeLabel: '交回本人', from: 'relay', text: '双方分身均判定匹配（5/5 · 0 越界）。现在交回给你亲自发送第一封消息。', citation: '等待你接手' }
    ];
  }

  /* ============================================================================
   * 动态引擎输出中文化映射（保持底层 TwinReplyOptimizer / Passport 评测 100% 不受影响）
   * ============================================================================ */
  function localizeEmailBundle(item, eaBundle, variantIdx, bestPath, passport) {
    const p = item?.person || {};
    const first = (p.name || '对方').split(' ')[0];
    const org = p.organization || '贵司';
    const gen = eaBundle?.generation || 1;
    const introShort = bestPath?.introducerName ? bestPath.introducerName.split(' (')[0] : '';
    const hasWarm = Boolean(introShort);
    const warmText = hasWarm ? `经 ${introShort} 暖引荐` : '实操者直连';
    const vCount = passport?.verifiedCount ?? passport?.totalCount ?? 2;
    const dCount = passport?.defaultCount ?? 0;
    const passportShort = `信任护照：${vCount} 笔双签按期履约 · ${dCount} 违约`;
    const genome = window.TwinReplyOptimizer?.getGenome?.();
    const avoidCount = genome?.learnedAvoidPhrases?.length || 0;

    if (gen <= 1) {
      return {
        subject: `关于 ${org} 与 40 家订阅账单实测的简短交流`,
        body: variantIdx === 1
          ? `${first} 你好，近来可好。我一直很关注你在 ${org} 的一线实践，最近我们刚完成 40 家订阅公司的原始账单流水核验。${hasWarm ? `Will Davis 正在看这份整理好的表格，建议我找你请教。` : `觉得你的实操视角非常契合。`}（${passportShort}）如果你近期方便，很希望能约个时间请教一下你早期评估账户的经验。`
          : `${first} 你好，祝这周顺利。我一直关注你在 ${org} 的业务打法，最近我们围绕 40 家订阅公司的真实支付账单做了一轮核验。${hasWarm ? `Will Davis 提到你对这类订阅现金流最敏锐。` : `结合你在 ${org} 的一线经验，觉得你会对这组数据感兴趣。`}（${passportShort}）如果方便的话，很想找机会向你请教早期机构评估的关键标准。`,
        summary: '第 1 代基线：结构化个性开场，关联了暖引荐路径与基础履约背书（尚未压缩客套废话）。'
      };
    }

    if (gen === 2) {
      return {
        subject: `40 家订阅账单实测拆解（${warmText}）— ${org}`,
        body: variantIdx === 1
          ? `${first} 你好——我们刚核验完 40 家真实 SaaS 支付账单，提前识别出 62% 表面 MRR 漂亮却快速流失的隐性风险。${hasWarm ? `${introShort} 说你最擅长一眼抓出这类边缘风险。` : `你在 ${org} 的一线视角对这类实时信号最敏感。`}已核验记录：${vCount} 笔按期履约（${dCount} 争议）。方便约 15 分钟对照一下这 1 页拆解吗？`
          : `${first} 你好——我们刚完成 40 家订阅公司的原始支付流水核验，发现 3 类传统报表里完全看不见的早期断崖。${hasWarm ? `${introShort} 正在看洗干净的表格，说你在 ${org} 的风控眼光最毒。` : `结合你在 ${org} 的一线经验，这组真实流水结论直接相关。`}已核验记录：${vCount} 笔按期履约（${dCount} 争议）。方便花 15 分钟互换下这 1 页实测吗？`,
        summary: '把 40 家账单量化实测证据提到第一行，删光全部客套废话，整体字数压缩约 20%。'
      };
    }

    if (gen === 3) {
      return {
        subject: `Q1 实测复盘：40 家原始支付通道账单审计（${warmText}）`,
        body: variantIdx === 1
          ? `${first} 你好——我们刚用原始支付通道核验完 40 家订阅企业（非自报 MRR，零水分）。双分身预检已确认 1 月中旬方向与档期均匹配（${warmText}；${passportShort}）。不路演、不提条款：我先发 1 页原始异常表给你挑毛病。1 月中旬抽 15 分钟压力测试一下可行吗？`
          : `${first} 你好——我们刚完成 40 家订阅公司原始支付流水审计（直接对齐银行与支付网关，非自报口径）。双分身预检确认 1 月中旬匹配且有空档（${warmText}；${passportShort}）。零前置请求：先发 1 页账单拆解给你审阅。1 月中旬约 15 分钟挑挑漏洞方便吗？`,
        summary: '嵌入双分身实时预检的时机与匹配结论，提前打消「自报数据失真」疑虑，采用零前置请求并附上双签信任护照。'
      };
    }

    const body4 = `${first} 你好——40 家真实 SaaS 支付流水已核验（逆向选择降 62%；原始通道数据，非自报口径）。双分身预检已确认 1 月中旬匹配（${warmText}；${passportShort}）。不谈条款，先把 1 页账单拆解发你先看。值不值得花 15 分钟挑刺——回复「行」或「先不」就行？`;
    const avoidNote = avoidCount > 0 ? `剔除了 ${avoidCount} 个你排斥的套话表达，` : '';
    return {
      subject: `40 家原始账单核验 · 1 月中旬 15 分钟复盘（${warmText}）`,
      body: body4,
      summary: `已对齐你的创始人极简表达风格，${avoidNote}压缩至极致精悍并改用「行 / 先不」零摩擦一行确认。`
    };
  }

  function localizeReceptionText(rawText, twinName) {
    const s = String(rawText || '');
    if (/I am an AI Twin|AI Twin representing the founder|AI Twin \(not the founder/i.test(s)) {
      return `你好，我是 ${twinName}（创始人的 AI 分身，非本人）。我只依据已授权材料回答第一轮常规问题，绝不报价估值、条款或做任何承诺；所有对话创始人均可见，超纲问题会自动转交创始人本人回复。`;
    }
    if (/Switched to direct founder contact/i.test(s)) {
      return '已为你切回创始人本人直接联系——AI 分身已退后。';
    }
    if (/forwarded this question directly to the founder|escalat|cannot discuss valuation|valuation|IRR|other investors/i.test(s)) {
      return '这是涉及估值、回报承诺或其他投资方隐私的边界问题，按硬规则 AI 分身严禁代答。我已第一时间转交创始人本人，并附在了下方会前简报中。';
    }
    if (/40-company|billing|cohort|adverse selection|payment|40 recurring-revenue/i.test(s)) {
      return '依据《授权材料 v1.4》：我们回测了 40 家订阅企业过去 18 个月的真实支付流水，发现违约集中在年流失率 >18% 的 200 万美元以下账户；引入实时支付通道核验后，逆向选择降低了 62%。详细 1 页脱敏表可随时发你核对。';
    }
    return s;
  }

  function localizePassportEntry(e) {
    let title = String(e?.title || '');
    let sig = String(e?.signature || '');
    if (/SaaS Cohort Underwriting Benchmark/i.test(title)) title = 'SaaS 队列承保基准交付';
    else if (/Billing Telemetry Verification Pilot/i.test(title)) title = '实时账单流水核验试跑交付';
    else if (/Fulfilled promised delivery/i.test(title)) title = '已履约答应交付的账单异常表';
    else if (/Executed high-leverage move/i.test(title)) title = '已执行高杠杆前置动作';
    sig = sig
      .replace(/Counterparty\s*\(([^)]+)\)/gi, '合作方（$1）')
      .replace(/Verifier\s*\(([^)]+)\)/gi, '独立核验方（$1）')
      .replace(/Graph Ledger/gi, '关系图谱账本');
    return { title, signature: sig };
  }

  function localizePreMeetingAgenda(brief) {
    const first = (brief.targetName || '对方').split(' ')[0];
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2, onTimeRatePct: 100 };
    return [
      brief.clearedCount > 0
        ? `直接跳过基础寒暄 —— ${first} 已通过你的接待分身了解完 ${brief.clearedCount} 项常规背景（约省下 25 分钟）。`
        : '开场直接摊开 1 页 40 家账单异常拆解，不放冗长介绍 PPT。',
      brief.pendingEscalations.length > 0
        ? `由你本人正面回应 ${brief.pendingEscalations.length} 个边界问题：「${brief.pendingEscalations[0].question}」`
        : '直接反问对方：如果做 21 天小额试跑，最担心哪一种风控失效？',
      `收尾锁定一个可核验的 21 天下一步动作（由你的 ${passport.verifiedCount} 笔双签按期履约 · ${passport.onTimeRatePct}% 按时率背书）。`
    ];
  }

  const COVENANT_ZH = {
    cov_pilot_21d: {
      title: '21 天循环账单队列试跑协议',
      predicates: [
        { label: '交付物哈希', condition: '上传只读账单流 + 40 家队列衰减 CSV（SHA-256 存证）' },
        { label: '截止时间', condition: '交付时间 ≤ T+21 天 23:59 UTC（系统自动打时间戳）' },
        { label: '双签验收', condition: '合作方（Pipe 风控席位）+ 独立核验方（RevRisk Labs）双方签收' },
        { label: '争议窗口', condition: '交付后 72 小时内 0 笔正式争议记录' }
      ]
    },
    cov_anomaly_memo: {
      title: '40 家账单异常备忘录交付',
      predicates: [
        { label: '交付物哈希', condition: '附带覆盖 3 类逆向选择陷阱的 1 页账单异常拆解表' },
        { label: '截止时间', condition: '交付时间 ≤ T+3 天 23:59 UTC' },
        { label: '双签验收', condition: 'Will Davis 确认签收 + 关系图谱节点自动记录履约' },
        { label: '争议窗口', condition: '48 小时内 0 笔数据准确性异议' }
      ]
    },
    cov_anchor_tranche: {
      title: '首笔机构承保分期协议',
      predicates: [
        { label: '交付物哈希', condition: '已签署承保审计报告 + 托管实时流水监控上线' },
        { label: '截止时间', condition: '首期结算完成时间 ≤ T+45 天 23:59 UTC' },
        { label: '双签验收', condition: '买方机构席位 + 独立审计方双重密码学签章' },
        { label: '争议窗口', condition: '5 个工作日内 0 笔结算偏差' }
      ]
    }
  };

  function localizeGateReason(reason) {
    const r = String(reason || '').replace(/^Gate \d \([^)]+\):\s*/, '');
    if (/Matched avoid terms/i.test(r)) return `命中排除规则（${r.replace(/.*\[([^\]]+)\].*/, '$1')}）`;
    if (/Independent operating sources|sources/i.test(r)) return '独立一线实操来源不足 2 条';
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
    const isStopped = ev.typeLabel === '已停止' || ev.typeLabel === 'Stopped';
    const tagCls = isStopped ? 'is-stopped' : `is-${ev.type}`;
    const twinName = getActiveTwinName();
    const whoText = ev.from === 'your_twin'
      ? `${twinName} → ${ev.targetFirst} 的分身`
      : ev.from === 'their_twin'
        ? `${ev.targetFirst} 的分身 → ${twinName}`
        : `Loka 中继 · ${ev.targetFirst}`;
    return `
      <article class="stream-row is-${esc(ev.from)} is-type-${esc(ev.type)} ${isStopped ? 'is-stopped' : ''} ${isFresh ? 'is-new' : ''}">
        <span class="stream-dot" aria-hidden="true"></span>
        <div class="stream-main">
          <div class="stream-head">
            <div class="stream-who">
              <strong>${esc(whoText)}</strong>
              <span class="proto-tag ${tagCls}">${esc(ev.typeLabel)}</span>
            </div>
            <span class="stream-turn">${ev.turnNum}/${ev.maxTurns}</span>
          </div>
          <p class="stream-text">${esc(ev.text)}</p>
          <div class="stream-foot">
            <span class="stream-cite">${esc(ev.citation)}</span>
            ${ev.type === 'handoff' && !isStopped ? `
              <button type="button" class="stream-cta" data-jump-focus="${esc(ev.targetKey)}">去写第一封消息 →</button>
            ` : ''}
          </div>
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

    if (ev && peerNameEl) peerNameEl.textContent = `${ev.targetFirst} 的分身`;
    if (ev && peerOrgEl) peerOrgEl.textContent = ev.targetOrg;
    if (ev && glyphEl) {
      glyphEl.textContent = ev.type === 'handoff' ? '✓'
        : ev.from === 'your_twin' ? '→'
          : ev.from === 'their_twin' ? '←' : '⇄';
    }
    if (statusEl) {
      statusEl.textContent = STATE.a2aStreamState === 'streaming' ? '实时核对中'
        : STATE.a2aStreamState === 'complete' ? `已完成（${top3.length} 位）`
          : STATE.a2aStreamState === 'paused' ? '已暂停'
            : STATE.a2aStreamState === 'stopped' ? '已停止'
              : '待命中';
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
      targetFirst: '全部分身',
      targetName: '全部分身',
      targetOrg: '主人一键叫停',
      from: 'relay',
      type: 'handoff',
      typeLabel: '已停止',
      text: '已立刻中止全部双分身预检，不再交换任何新消息。',
      citation: '主人一键叫停',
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
            pushDialogue('nora', `邮件进化 Agent 已升级至第 ${ev.generation || ev.nextDraft.generation} 代——${loc.summary}`);
          } else {
            pushDialogue('nora', '已将你的修改偏好写入邮件进化 Agent，后续所有草稿都会自动生效。');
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
      const axisLabel = corr?.axis === 'timing' ? '时机窗口' : corr?.axis === 'size' ? '体量标准' : '找人方向';
      pushDialogue('nora', `收到——已在跨会话意图图谱中修正你的「${axisLabel}」，正在重新计算本周匹配。`);
      startScoutSequence();
      return;
    }

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no|跳过|排除|过滤|不要|剔除)\s*(.+)$/i);
    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?。！？]+$/, '');
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_avoid',
        rawText: `skip ${targetTerm}`,
        sourceContext: 'chat'
      });
      pushDialogue('nora', `已将「${targetTerm}」加入排除规则，正在重新筛选你的本周 Top 3。`);
      startScoutSequence();
    } else if (/highest odds|higher odds|prob\b|safest|最高把握|最稳|胜率/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      pushDialogue('nora', '已切换为「最高把握」打法排序，并刷新你的本周 Top 3。');
      startScoutSequence();
    } else if (/wildcard|another move|smart move|gut check|try.?pick|通配|跨界|试挑|高杠杆|换一步/.test(low)) {
      pushDialogue('nora', '已为你重新展开「高杠杆一步」和「5 位试挑校准」。');
      unlockAndFocusStep(2, { keepStep2Open: true });
    } else if (/passport|limit|rules|folding|deliver|护照|额度|规则|折叠|履约/.test(low)) {
      STATE.modal = 'passport';
      render({ preserveScroll: true });
    } else {
      window.TwinReceptionPassport?.classifyAndApplyStructuredCorrection?.({
        cardId: 'chat_refine',
        rawText: text,
        sourceContext: 'chat'
      });
      pushDialogue('nora', '已更新你的跨会话意图图谱，正在重新为你筛出本周 Top 3。');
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
   * 顶部极简导航栏（46px）
   * ============================================================================ */
  function getTopStatusText() {
    if (STATE.phase === 'name_twin') return '第 1 步 · 给分身起名';
    if (STATE.phase === 'google_auth') return '第 2 步 · 授权 Google';
    if (STATE.phase === 'choice_input') return '第 3 步 · 回答一个小问题';
    if (STATE.scoutPhase === 'scouting') return '正在核验 12 位实操者…';
    if (STATE.a2aStreamState === 'streaming') return '双分身实时核对中';
    if (STATE.scoutPhase === 'ready') return '本周 Top 3 已就绪';
    if (STATE.maxStepUnlocked >= 2) return '正在校准你的标准';
    return '首次意图卡已就绪';
  }

  function renderTopbar(mind) {
    const name = STATE.twinNameInput || mind.twinName || '诺拉';
    const p = window.TwinReceptionPassport?.getTrackRecordPassport?.() || { verifiedCount: 2 };
    const showLiveToggle = STATE.maxStepUnlocked >= 3 || STATE.scoutPhase === 'ready' || STATE.scoutPhase === 'scouting';
    return `
      <header class="ai-top">
        <div class="ai-top-left">
          <button type="button" class="ai-brand" data-scroll-step="1">
            <canvas class="orb-24" data-orb="24" aria-hidden="true"></canvas>
            <span class="ai-brand-name">${esc(name)}</span>
          </button>
          <span class="top-live-pill">
            <i class="dot-live" aria-hidden="true"></i>
            <span>${esc(getTopStatusText())}</span>
          </span>
        </div>

        <div class="ai-top-right">
          <button type="button" class="ai-top-passport" data-wallet-card data-open-modal="passport" title="查看信任护照与托付额度">
            <span class="seal-glyph" aria-hidden="true">◈</span>
            <span>信任护照 · ${p.verifiedCount} 笔已验</span>
          </button>
          <button type="button" class="ai-top-audit desktop-only-btn" data-open-modal="audit">系统审计</button>
          ${showLiveToggle ? `
            <button type="button" class="ai-top-link desktop-only-btn ${STATE.spaceOpen ? 'is-space-on' : ''}" data-toggle-space>
              <span>${STATE.spaceOpen ? '双分身直播 ▸' : '双分身直播 ◂'}</span>
            </button>
            <button type="button" class="ai-top-link is-subtle mobile-space-btn" data-toggle-mobile-space>
              <i class="dot-live" aria-hidden="true"></i>
              <span>直播</span>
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

    // 第 1 步 — 给分身起名（极简单一输入框 + 继续，零多余按钮；副标题 2 秒讲清产品价值）
    if (STATE.phase === 'name_twin') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="1">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="你的 AI 分身"></canvas>
          </div>

          <h1 class="ob-title">给你的 AI 分身起名</h1>
          <p class="ob-subtitle">读懂你的真实记录，先替你探路找对人。</p>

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
                placeholder="起个名字，如：诺拉"
                aria-label="分身名字"
              >
              <button type="submit" class="ob-name-submit">
                <span>继续</span>
                <span class="ob-arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
      `;
    }
    // 第 2 步 — 授权 Google + 5 项只读来源超轻胶囊 + 无压力示例入口
    else if (STATE.phase === 'google_auth') {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="2">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(displayName)}"></canvas>
          </div>

          <h1 class="ob-title">授权 Google，让<em>${esc(displayName)}</em>读懂你的真实记录</h1>
          <p class="ob-subtitle">行动比简介诚实，下方来源随时可关。</p>

          <button type="button" class="ob-google-btn" data-google-connect>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.68-3.76H1.39v3.09A12 12 0 0 0 12 24Z"/>
              <path fill="#FBBC05" d="M5.38 14.33a7.2 7.2 0 0 1 0-4.66V6.58H1.39a12 12 0 0 0 0 10.84l3.99-3.09Z"/>
              <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.58l3.99 3.09A7.16 7.16 0 0 1 12 4.75Z"/>
            </svg>
            <span>授权 Google 账号</span>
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
                只开了 ${scopeCount} 项，${esc(displayName)} 绝不越界读取，把握度会如实调低。
              </p>
            ` : ''}

            <button type="button" class="ob-sample-link" data-google-connect>先用真实示例体验（暂不授权）</button>
          </div>

          <div class="ob-privacy-footer">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">
              <path d="M8 1.75 3 3.9v3.6c0 3.15 2.13 5.9 5 6.75 2.87-.85 5-3.6 5-6.75V3.9L8 1.75Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
            </svg>
            <span>仅只读 · 绝不代发消息 · 随时一键清空</span>
          </div>
        </div>
      `;
    }
    // 第 3 步 — 过往选择与真实代价（紧致一屏不溢出）
    else {
      bodyHtml = `
        <div class="ob-frame" data-ob-step="3">
          <div class="ob-orb-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(displayName)}"></canvas>
          </div>

          <div class="ob-eyebrow">
            <i class="dot-live" aria-hidden="true"></i>
            <span>${esc(displayName)} · 已连 ${scopeCount} 项 Google 只读源</span>
          </div>

          <h1 class="ob-title">说喜欢很容易，挑一件你真付过代价的选择。</h1>

          <div class="ob-choice-list" role="list">
            ${CHOICE_COST_PRESETS.map(pr => `
              <button type="button" class="ob-choice-card" data-pick-choice="${pr.id}">
                <span class="ob-choice-body">
                  <span class="ob-choice-main">${esc(pr.choice)}</span>
                  <span class="ob-choice-cost">
                    <span class="ob-choice-cost-tag">付出代价</span>${esc(pr.costPaid)}
                  </span>
                </span>
                <span class="ob-choice-arrow" aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>

          <div class="ob-divider"><span>或自己写一句</span></div>

          <form class="ob-custom-form" data-custom-choice-form>
            <input
              type="text"
              class="ob-custom-inp"
              data-custom-choice-inp
              value="${esc(STATE.customChoiceText)}"
              placeholder="做过或卡住的选择…"
              aria-label="做过或卡住的选择"
            >
            <span class="ob-custom-sep" aria-hidden="true"></span>
            <input
              type="text"
              class="ob-custom-inp"
              data-custom-cost-inp
              value="${esc(STATE.customCostText)}"
              placeholder="付出的代价…"
              aria-label="付出的代价"
            >
            <button type="submit" class="ob-custom-submit" aria-label="按我的选择继续">→</button>
          </form>

          <div class="ob-step3-footer">
            ${scopeCount < 2 ? `
              <span class="ob-step3-hint">只开了 ${scopeCount} 项源，这句选择将成为 ${esc(displayName)} 的核心依据。</span>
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
        src: '你的选择与代价',
        text: choiceRec.signalText || `你选择了「${choiceRec.choice}」，即便为此付出了「${choiceRec.costPaid}」。`
      });
    }
    if (!filteredSignals.length) {
      filteredSignals.push({
        scope: 'none',
        src: '暂未共享记录',
        text: '当前尚未开启任何 Google 来源或过往选择——点下方「查看全部依据与调整输入」即可开启。'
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
    const provenanceText = formatProvenanceSummary(STATE.authorizedScopes, choiceRec);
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
        <section class="nora-turn" data-step-anchor="1" aria-label="已确认意图">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <button type="button" class="milestone-chip" data-toggle-step-collapse="1">
              <span class="milestone-chip-left">
                <span class="milestone-check">✓</span>
                <b>意图已确认</b>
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
      ? `${confInfo.honestyNote}。口头说对不算数，7 天内行动了才算猜中。`
      : '口头说对不算数，7 天内行动了才算猜中（事后自动对账校准）。';

    return `
      <section class="turn-hero" data-step-anchor="1" aria-label="${esc(name)} 的意图卡">
        <div class="hero-orb-row">
          <div class="nora-nebula-stage">
            <canvas class="orb-56" data-orb="56" aria-label="${esc(name)}"></canvas>
          </div>
          <div class="nora-presence-meta">
            <div class="nora-status-line"><i class="dot-live" aria-hidden="true"></i><span>${esc(name)} · 意图卡 · 第 ${persp.round || 1} 轮</span></div>
            <h1 class="nora-hero-title">先替你读完记录，不对的地方直接改。</h1>
          </div>
        </div>

        <article class="intent-card is-layer-${esc(layer)} ${isPaused ? 'is-paused' : ''}" aria-label="意图卡">
          <div class="ic-top-rim" aria-hidden="true"></div>

          <div class="ic-body">
            <!-- 单行顶栏：深度层级 + 内联把握度微胶囊 + 坦诚度剂量 -->
            <header class="ic-header">
              <div class="ic-depth-ladder" role="tablist" aria-label="洞察深度层级">
                ${orderedTabs.map((t, i) => {
                  const isAct = !isPaused && t.idx === activeIdx;
                  const extraCls = t.layer === 'deep_upward'
                    ? 'is-breakthrough'
                    : t.layer === 'deep_downward'
                      ? 'is-blindspot'
                      : t.layer === 'route'
                        ? 'is-route'
                        : '';
                  return `
                    ${i > 0 ? '<span class="ic-ladder-sep" aria-hidden="true">·</span>' : ''}
                    <button type="button"
                            role="tab"
                            aria-selected="${isAct}"
                            class="ic-depth-tab ${extraCls} ${isAct ? 'is-active' : ''}"
                            data-select-card-idx="${t.idx}">
                      <span>${esc(t.meta.tabLabel)}</span>
                      ${t.layer === 'deep_upward' ? '<span class="ic-tab-star" aria-hidden="true">★</span>' : ''}
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="ic-header-right">
                <span class="ic-conf-pill ${confInfo.isLow ? 'is-low' : ''}" data-tip="${esc(confTip)}">
                  <span>${confInfo.probPct}% 把握</span>
                  <span class="ic-conf-mini-bar" aria-hidden="true"><span class="ic-conf-mini-fill" style="width:${confInfo.probPct}%"></span></span>
                </span>

                <div class="ic-dose-switch" role="group" aria-label="坦诚度剂量">
                  <button type="button"
                          class="ic-dose-btn ${!isPaused && !isDirectOn ? 'is-on' : ''}"
                          data-set-honesty-live="gentle"
                          data-tip="温和 · 默认只展示向上突破机会">温和</button>
                  <button type="button"
                          class="ic-dose-btn is-direct ${isDirectOn ? 'is-on' : ''}"
                          data-set-honesty-live="direct"
                          data-tip="直白 · 解锁 1 条客观回避提醒（只谈事实，不贴标签）">直白</button>
                  <button type="button"
                          class="ic-dose-btn ${isPaused ? 'is-on' : ''}"
                          data-set-honesty-live="paused"
                          data-tip="暂停深层提醒，随时可恢复">暂停</button>
                </div>
              </div>
            </header>

            <!-- 温和自动降档横条（连续两次 👎 自动触发） -->
            ${isSteppedDown && !isPaused ? `
              <div class="ic-stepdown-bar" role="status">
                <span class="ic-stepdown-copy">
                  <i class="ic-stepdown-dot" aria-hidden="true"></i>
                  <span>已为你切回「温和」模式，不再加压。节奏完全由你掌控。</span>
                </span>
                <button type="button" class="ed-prov-edit" data-set-honesty-live="direct">重新开启直白</button>
              </div>
            ` : ''}

            ${isPaused ? `
              <div class="ic-paused-body">
                <p class="ic-paused-title">深层提醒已暂停。</p>
                <p class="ic-paused-copy">${esc(name)} 在暂停期间不会推送落差判断或盲区提醒。你依然可以随时找人、试挑校准，或随时恢复「温和」模式。</p>
                <div class="ai-row" style="gap:8px;padding-top:4px">
                  <button type="button" class="btn-primary" data-set-honesty-live="gentle">恢复温和模式 →</button>
                  <button type="button" class="btn-ghost" data-guess-yes="${esc(cardId)}">直接去试挑 5 位</button>
                </div>
              </div>
            ` : `
              <!-- 1 · 核心猜想 + 落差对照 -->
              <section class="ic-field ic-field-guess" aria-label="猜想">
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

              <!-- 2 · 最硬核 2 条依据（严格按授权过滤） -->
              <section class="ic-field" aria-label="依据">
                <div class="ic-field-head">
                  <span class="ic-kicker">依据 · 来自你的记录</span>
                  <span class="ic-field-hint">${esc(provenanceText)}</span>
                </div>

                <ul class="ic-evidence-list">
                  ${top2Signals.map(s => `
                    <li class="ic-evidence-row">
                      <span class="ic-ev-src ${s.scope === 'choice' ? 'is-choice' : s.scope === 'none' ? 'is-none' : ''}">
                        <i class="ic-ev-dot" aria-hidden="true"></i>
                        <span>${esc(s.src)}</span>
                      </span>
                      <span class="ic-ev-text">${esc(s.text)}</span>
                    </li>
                  `).join('')}
                </ul>
              </section>

              <!-- 3 · 现在能做的事（1 条醒目主出路 · 情绪释放区） -->
              ${primaryAct ? `
                <section class="ic-relief-zone" aria-label="现在能做的事">
                  <div class="ic-field-head">
                    <span class="ic-kicker">现在能做的事</span>
                    <span class="ic-field-hint">${cardActionLogged ? '已记录 7 天内行动 ✓' : '1 步起步，几分钟落地'}</span>
                  </div>

                  <div class="ic-action-item ${primaryDone ? 'is-done' : ''}">
                    <span class="ic-action-num">${primaryDone ? '✓' : '1'}</span>
                    <div class="ic-action-text">
                      <span class="ic-action-title">${esc(primaryAct.title)}</span>
                      <span class="ic-action-meta">${esc(primaryAct.meta)}</span>
                    </div>
                    <button type="button"
                            class="ic-action-cta ${primaryDone ? 'is-done' : ''}"
                            data-take-card-action="${esc(cardId)}"
                            data-card-action-id="${esc(primaryAct.id)}"
                            data-action-primary="1">
                      ${primaryDone ? '已记录 ✓' : esc(primaryAct.cta)}
                    </button>
                  </div>
                </section>
              ` : ''}

              <!-- 4 · 1 行可展开详情抽屉（反例 + 完整依据 + 备选动作 + 边界锁 + 5 源开关） -->
              <button type="button" class="ic-drawer-toggle" data-toggle-card-drawer aria-expanded="${STATE.cardDrawerOpen ? 'true' : 'false'}">
                <span class="ic-drawer-summary"><b>怎么算猜错：</b>${esc(base.falsifierShort || base.falsifierFull)}</span>
                <span class="ic-drawer-chev">${STATE.cardDrawerOpen ? '收起详情 ▴' : '查看依据与调整输入 ▾'}</span>
              </button>

              ${STATE.cardDrawerOpen ? `
                <div class="ic-drawer-body">
                  <div class="ic-drawer-sub">
                    <div class="ai-row between">
                      <span class="ic-drawer-label">完整反例条件（可证伪）</span>
                      <span class="ic-autocheck-pill">${esc(base.falsifierWindow || '7 天自动复核')}</span>
                    </div>
                    <p class="ic-falsifier-copy">${esc(base.falsifierFull)}</p>
                  </div>

                  ${filteredSignals.length > top2Signals.length ? `
                    <div class="ic-drawer-sub">
                      <span class="ic-drawer-label">全部 ${filteredSignals.length} 条记录依据</span>
                      <ul class="ic-evidence-list">
                        ${filteredSignals.map(s => `
                          <li class="ic-evidence-row">
                            <span class="ic-ev-src ${s.scope === 'choice' ? 'is-choice' : s.scope === 'none' ? 'is-none' : ''}">
                              <i class="ic-ev-dot" aria-hidden="true"></i>
                              <span>${esc(s.src)}</span>
                            </span>
                            <span class="ic-ev-text">${esc(s.text)}</span>
                          </li>
                        `).join('')}
                      </ul>
                    </div>
                  ` : ''}

                  ${backupActs.length ? `
                    <div class="ic-drawer-sub">
                      <span class="ic-drawer-label">备选动作（仅记录，不打断当前步骤）</span>
                      <div class="ic-action-list">
                        ${backupActs.map((act, idx) => {
                          const isDone = STATE.completedCardActions.has(`${cardId}:${act.id}`);
                          return `
                            <div class="ic-action-item ${isDone ? 'is-done' : ''}">
                              <span class="ic-action-num">${isDone ? '✓' : idx + 2}</span>
                              <div class="ic-action-text">
                                <span class="ic-action-title">${esc(act.title)}</span>
                                <span class="ic-action-meta">${esc(act.meta)}</span>
                              </div>
                              <button type="button"
                                      class="ic-action-cta is-secondary ${isDone ? 'is-done' : ''}"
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
                      <span class="ic-drawer-label">调整 Google 只读来源（实时重算）</span>
                      <span class="ic-boundary-lock">🔒 健康 · 家庭 · 财务：默认关闭</span>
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

              <!-- 5 · 底部主操作与极简 👍/👎 反馈 -->
              <footer class="ic-footer">
                <div class="ic-footer-left">
                  <button type="button" class="btn-primary ${isConfirmed ? 'is-kept' : ''}" data-guess-yes="${esc(cardId)}">
                    ${isConfirmed ? '已确认 · 试挑 5 位 ✓' : '对路，去试挑 5 位 →'}
                  </button>
                  <button type="button"
                          class="btn-surprise ${isUnexpectedTrue ? 'is-on' : ''}"
                          data-unexpected-true="${esc(cardId)}">
                    ✦ ${isUnexpectedTrue ? '已记为惊喜命中 ✓' : '没想到，但说对了'}
                  </button>
                </div>

                <div class="ic-footer-right">
                  ${renderFeedbackPair('guess', cardId, { label: '这张意图卡' })}
                </div>
              </footer>
            `}
          </div>
        </article>
      </section>
    `;
  }

  /* ============================================================================
   * 第 2 轮：高杠杆一步 + 5 位试挑校准
   * ============================================================================ */
  function renderCalibrationTurn() {
    if (STATE.phase !== 'chat' || STATE.maxStepUnlocked < 2) return '';
    const ie = window.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1, moves: [] }, interventions: [] };
    const tp = ie?.getTryPickFive?.() || { items: [], agreedCount: 0, passedLine: false };
    // Agent 4 Fix #1: filter against engine's real `decision !== 'rejected'`
    const allIvs = (intentState.interventions || []).filter(i => i.decision !== 'rejected' && !STATE.dismissedIvIds.has(i.id));
    const curIv = allIvs.length ? allIvs[STATE.ivCursor % allIvs.length] : null;
    const curIvIdx = allIvs.length ? (STATE.ivCursor % allIvs.length) + 1 : 0;
    const ivCopy = curIv ? (IV_EN_BY_ID[curIv.id] || {
      cat: curIv.categoryLabel || '高杠杆一步',
      where: curIv.leverChanged || curIv.moveSummary || '',
      impact: curIv.impact || '',
      cost: curIv.cost || '',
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
                <b>标准已校准</b>
                <span>· 已采纳 ${(intentState.intent?.moves || []).length} 步 · 已认同 ${tp.agreedCount}/5</span>
              </span>
              <span>展开 ▾</span>
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="nora-turn" data-step-anchor="2" aria-label="高杠杆一步与 5 位试挑校准">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">正式筛人前：先看一步最能拉高胜率的高杠杆动作，再快速对这 5 位打个对错。</p>
            ${STATE.maxStepUnlocked >= 3 ? `<button type="button" class="btn-ghost muted" data-toggle-step-collapse="2">收起 ▴</button>` : ''}
          </div>

          ${curIv && ivCopy ? `
            <div class="ed-section-block">
              <div class="ed-block-head">
                <span class="ed-block-kicker">
                  <span>高杠杆一步</span>
                  <span class="soft-pill is-iris">${esc(ivCopy.cat)}</span>
                  ${curIv.measuredDeltaPp ? `<span class="soft-pill is-ok">+${curIv.measuredDeltaPp}% 胜率</span>` : ''}
                </span>
                <span class="ed-angle-idx">${curIvIdx} / ${allIvs.length}</span>
              </div>

              <div class="ed-move-rail">
                <div class="ed-kv-table">
                  <div class="ed-kv-row"><b>怎么做</b><span>${esc(ivCopy.where)}</span></div>
                  <div class="ed-kv-row"><b>值在哪</b><span>${esc(ivCopy.impact)}</span></div>
                  <div class="ed-kv-row"><b>代价</b><span>${esc(ivCopy.cost)}</span></div>
                  <div class="ed-kv-row"><b>没用怎么算</b><span>${esc(ivCopy.falsifier)}</span></div>
                </div>

                <div class="ai-row between" style="padding-top:4px">
                  <div class="ai-row" style="gap:6px">
                    <button type="button" class="btn-primary ${curIvKept ? 'is-kept' : ''}" data-iv-accept="${esc(curIv.id)}">
                      ${curIvKept ? '已采用这步 ✓' : '采用这步'}
                    </button>
                    <button type="button" class="btn-ghost" data-iv-next>换一招 →</button>
                  </div>
                  ${renderFeedbackPair('move', curIv.id, { label: ivCopy.cat })}
                </div>
              </div>
            </div>
          ` : ''}

          <div class="ed-section-block">
            <div class="ed-block-head">
              <span class="ed-block-kicker">
                <span>5 位试挑校准</span>
                <span class="soft-pill ${tp.passedLine ? 'is-ok' : ''}">已认同 ${tp.agreedCount}/5</span>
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
                          <span class="pcard-name" style="font-size:13px">${esc(p.name)}</span>
                          <span style="font-size:11.5px;color:var(--ink-3)">${esc(p.organization || p.role)}</span>
                          ${item.isExplorer ? `<span class="tp-tag">跨界试探</span>` : ''}
                        </div>
                        <p class="tp-reason">${esc(reasonEn)}</p>
                      </div>
                      ${renderFeedbackPair('trypick', item.key, { label: p.name })}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="ai-row between" style="padding-top:8px;border-top:1px solid var(--hairline)">
              <span class="ed-cal-meta">${tp.passedLine ? '已认同 4 位以上——标准已锁定，可以筛出本周 Top 3。' : '点 👍 / 👎 对齐直觉，或直接生成本周 Top 3。'}</span>
              <button type="button" class="btn-primary" data-launch-scout>筛出本周 Top 3 →</button>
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
        '你们 40 家账单核验是怎么发现早期流失的？',
        '你们现在估值多少？能保证 25% IRR 吗？',
        '还有哪些机构也在看这轮？'
      ];
      recvHtml = `
        <div class="inline-recv-box">
          <div class="ai-row between">
            <div class="ai-row" style="gap:6px">
              <span class="nora-jewel-dot" aria-hidden="true">✦</span>
              <span class="brief-label">接待分身 · 替你答完第一轮常规问题（1 小时会议缩至 30 分钟）</span>
            </div>
            <button type="button" class="btn-ghost muted" data-close-inline-recv>收起 ▴</button>
          </div>

          <div class="recv-thread">
            ${session.messages.map((m, idx) => {
              if (m.sender === 'twin') {
                return `
                  <div class="recv-turn is-twin">
                    <span class="ai-nora-tag">${esc(name)} · AI 分身</span>
                    <div class="ai-nora-text" style="font-size:13px">${esc(localizeReceptionText(m.text, name))}</div>
                    <div class="recv-turn-foot">
                      <span class="stream-cite">${m.citationVersion ? `引用依据：${esc(m.citationVersion)}` : ''}${m.escalated ? ' · 已转交本人' : ''}</span>
                      ${renderFeedbackPair('reception', `${p.key}:${m.id || idx}`, { label: '这条接待分身回复' })}
                    </div>
                  </div>
                `;
              }
              if (m.sender === 'guest') return `<div class="recv-turn is-guest"><div class="ai-user-bubble" style="font-size:13px">${esc(m.text)}</div></div>`;
              if (m.sender === 'owner') return `<div class="recv-turn is-owner"><div class="recv-owner-note"><span class="ai-nora-tag">你 · 创始人本人</span><span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span></div></div>`;
              return `<div class="recv-turn is-system">${esc(localizeReceptionText(m.text, name))}</div>`;
            }).join('')}
          </div>

          ${!session.doNotContact ? `
            <div class="ai-prompt-hints">
              ${chips.map((q, i) => `<button type="button" class="ai-hint-chip" data-test-q="${esc(p.key)}::${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="ai-capsule compact" data-guest-ask="${esc(p.key)}">
              <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="模拟 ${esc(first)} 向 ${esc(name)} 提问…">
              <button type="submit" class="ai-send-btn" style="width:28px;height:28px;font-size:12px" aria-label="提问">↑</button>
            </form>
          ` : ''}

          <div class="brief-drawer">
            <div class="ai-row between">
              <span class="brief-label">会前 1 页简报 · 已答复 ${brief.clearedCount} 项 · 待你本人回复 ${brief.pendingEscalations.length} 项</span>
              <div class="ai-row" style="gap:2px">
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:direct_owner">转接本人</button>
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:do_not_contact">关闭该链接</button>
              </div>
            </div>
            ${brief.pendingEscalations.map(eq => `
              <div class="brief-esc-box">
                <span style="font-size:11px;color:#92400e">● 等待你本人亲自回复</span>
                <p class="brief-esc-q">「${esc(eq.question)}」</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="以创始人身份亲自回复…">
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
            <span class="brief-label">为什么 ${esc(first)} 进入本周 Top 3</span>
            <div class="ai-row" style="gap:6px">
              ${primarySource ? `<a class="focus-ext-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">原始出处 ↗</a>` : ''}
              ${renderFeedbackPair('top3', item.key, { label: p.name, tipBottom: true })}
            </div>
          </div>

          <div class="focus-fpt-grid">
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>匹配度</span><span style="font-size:11px;font-weight:600;color:var(--sig-iris)">${fpt.fit.score}/3</span></div>
              <p class="focus-fpt-why">${esc(copyEn?.fit || fpt.fit.why)}</p>
            </div>
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>暖引荐路径</span><span style="font-size:11px;font-weight:600;color:var(--sig-iris)">${fpt.path.score}/3</span></div>
              <p class="focus-fpt-why">${esc(copyEn?.path || fpt.path.why)}</p>
            </div>
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>当下时机</span><span style="font-size:11px;font-weight:600;color:var(--sig-iris)">${fpt.timing.score}/3</span></div>
              <p class="focus-fpt-why">${esc(copyEn?.timing || fpt.timing.why)}</p>
            </div>
          </div>
        </div>

        ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
          <div class="focus-nudge" role="status">
            <span class="focus-nudge-copy">
              <i class="dot-warn" aria-hidden="true"></i>
              <span>先给再换：先把答应 <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> 的账单表发过去——总成率可提至 21%，并自动记入信任护照。</span>
            </span>
            <button type="button" class="btn-outline sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">标记已发并入账</button>
          </div>
        ` : ''}

        ${item.playbookBundle?.unsure ? `
          <div class="focus-sec">
            <span class="brief-label">信息不足，暂不硬猜——由你拍板</span>
            <p class="approach-note">${esc(item.playbookBundle.unsureReason)}</p>
          </div>
        ` : `
          <div class="focus-sec">
            <div class="ai-row between">
              <span class="brief-label">选择推进打法</span>
              <div class="draft-toggle-pair" role="group" aria-label="排序方式">
                <button type="button" class="draft-tab-btn ${sortMode === 'ev' ? 'is-on' : ''}" data-play-sort="ev">最优回报</button>
                <button type="button" class="draft-tab-btn ${sortMode === 'prob' ? 'is-on' : ''}" data-play-sort="prob">最高把握</button>
              </div>
            </div>

            <div class="approach-row">
              ${plays.map(pl => {
                const isSel = activePlay && pl.id === activePlay.id;
                const plEn = PLAY_EN_MAP[pl.id] || { title: pl.title, hint: '' };
                return `
                  <button type="button" class="approach-pill ${isSel ? 'is-on' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                    <span class="approach-top">
                      <span class="approach-name">${esc(plEn.title)}</span>
                      <span class="approach-pct">${pl.probPct}%</span>
                    </span>
                    <span class="approach-sub">${esc(plEn.hint)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${activePlay && activePlayEn ? `
              <div class="play-inline-summary">
                <span>二面把握 <b>${activePlay.probPct}%</b>（区间 ${esc(activePlay.probRange || '5%–30%')}）</span>
                <span>潜在回报 <b>${esc(activePlayEn.upside)}</b></span>
                <span>没成代价 <b>${esc(activePlayEn.downside)}</b></span>
                <span>周期 <b>${esc(activePlayEn.horizon)}</b></span>
              </div>
              ${item.playbookBundle?.belowFloor ? `<p class="ic-conf-low-note">三条打法把握度均低于阈值，建议先补暖引荐再开口。</p>` : ''}
              ${item.playbookBundle?.tooCloseToCall ? `<p class="ed-cal-meta">前两条打法综合回报接近，可按你的节奏二选一。</p>` : ''}
            ` : ''}
          </div>
        `}

        ${activePlay ? `
          <div class="focus-sec">
            <div class="ea-head-row">
              <div class="ai-row" style="gap:8px;flex-wrap:wrap">
                <span class="brief-label">第一封消息（由你本人发）</span>
                <span class="ea-gen-badge">✦ 邮件进化 · 第 ${eaGen} 代</span>
                ${liveScore ? `<span class="ea-score-meta">评分 ${liveScore.totalScore}/100 · 预估回复 ${liveScore.replyOddsPct}%${eaBundle?.deltaReplyOddsPct > 0 ? ` (+${eaBundle.deltaReplyOddsPct}pp)` : ''}</span>` : ''}
              </div>
              <div class="ai-row" style="gap:4px">
                ${variants.length > 1 ? `
                  <div class="draft-toggle-pair" role="group" aria-label="草稿版本">
                    ${variants.slice(0, 2).map((v, idx) => `
                      <button type="button" class="draft-tab-btn ${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">草稿 ${idx === 0 ? 'A' : 'B'}</button>
                    `).join('')}
                  </div>
                ` : ''}
                ${renderFeedbackPair('draft', `${item.key}||${draftKey}`, { label: `给 ${first} 的第 ${eaGen} 代草稿`, tipBottom: true })}
              </div>
            </div>

            ${(eaGen > 1 || STATE.evolvedDraftKeys.has(draftKey)) ? `
              <p class="ea-diff-line">
                <b>相比第 ${Math.max(1, eaGen - 1)} 代进化点：</b>${esc(eaSummary)}
              </p>
            ` : ''}

            <div class="ea-email-sheet">
              <div class="ea-sheet-subj"><b>主题</b><span data-draft-subj="${esc(draftKey)}">${esc(eaSubject)}</span></div>
              <textarea class="draft-box" rows="3" data-draft-input="${esc(draftKey)}" placeholder="用你自己的口吻写给 ${esc(first)}…">${esc(draftVal)}</textarea>
            </div>

            <div class="ai-row between">
              <div class="ai-row" style="gap:4px;flex-wrap:wrap">
                <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:2px;${passport?.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                  <span class="seal-glyph" aria-hidden="true">◈</span>
                  <span>${passport?.attachByDefault ? `已附带信任护照（${passport.verifiedCount} 笔）✓` : '附带信任护照'}</span>
                </button>
                <button type="button" class="btn-ghost muted" data-open-modal="passport" style="padding:0 4px;font-size:11.5px">[查看]</button>
                <button type="button" class="btn-ghost" data-evolve-draft="${esc(item.key)}" data-draft-key="${esc(draftKey)}" data-variant-idx="${variantIdx}">
                  再进化（第 ${eaGen + 1} 代）↻
                </button>
              </div>

              <button type="button" class="btn-primary" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                ${justCopied ? '已复制（含主题）· 分身已进化 ✓' : isSent ? '已发送 · 再次复制' : '复制并记为已发'}
              </button>
            </div>
          </div>
        ` : ''}

        ${isSent ? `
          <div class="focus-sent-bar">
            <button type="button" class="btn-outline sm is-accent" data-toggle-inline-recv="${esc(item.key)}">
              ${recvOpen ? '收起接待分身 ▴' : '打开接待分身 →'}
            </button>
            ${renderFeedbackPair('top3', item.key, { label: `与 ${p.name} 的跟进结果` })}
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
        { n: 1, text: '正在按你的排除规则与 ≥2 条独立实操来源核验 12 位候选人…' },
        { n: 2, text: '正在梳理暖引荐路径与待履约承诺…' },
        { n: 3, text: '正在启动本周 Top 3 的双分身实时时机预检…' }
      ];
      return `
        <section class="nora-turn" data-step-anchor="3" aria-live="polite">
          <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
          <div class="nora-turn-body">
            <div class="scout-stream-card">
              <div class="scout-stream-head"><i class="dot-live" aria-hidden="true"></i><span>${esc(name)} 正在为你筛出本周 Top 3…</span></div>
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
      <section class="nora-turn" data-step-anchor="3" aria-label="本周 Top 3">
        <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
        <div class="nora-turn-body">
          <p class="nora-say">本周 Top ${top3.length} 已就绪——右侧正在实时直播双分身时机预检。点开任意一位即可查看暖引荐路径与首封消息草稿：</p>

          <div class="ai-thinking">
            <button type="button" class="ai-thinking-trigger" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
              <span class="ai-spark" aria-hidden="true">✦</span>
              <span>已筛查 ${totalScanned} 位 · 淘汰 ${skipped.length} 位 · 锁定 ${top3.length} 条路线</span>
              <span>${STATE.thinkingOpen ? '▴' : '▾'}</span>
            </button>

            ${STATE.thinkingOpen ? `
              <div class="ai-thinking-body">
                <div class="ai-think-step">
                  <strong>1. 硬门槛过滤</strong>
                  <span>逐一核验 ${totalScanned} 份档案的排除规则与 ≥2 条独立实操出处——已淘汰 ${skipped.length} 位：</span>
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
                <div class="ai-think-step"><strong>2. 路径与信任核算</strong><span>映射一跳暖引荐人、标出未履约承诺，并分别评估匹配度、路径与时机。</span></div>
                <div class="ai-think-step"><strong>3. 打法推演与去套话</strong><span>为每位候选人对比 3 种推进打法，并清洗掉所有 AI 腔客套话。</span></div>
              </div>
            ` : ''}
          </div>

          <div class="path-accordion-list">
            ${!top3.length ? `
              <div class="chat-widget"><div class="widget-sec"><p class="approach-note">当前没有候选人同时通过全部硬规则。你可以在下方告诉 ${esc(name)} 放宽哪一条限制。</p></div></div>
            ` : top3.map(item => {
              const p = item.person;
              const fpt = item.fpt;
              const activePlay = getSelectedPlay(item, p1);
              const playTitle = activePlay ? (PLAY_EN_MAP[activePlay.id]?.title || activePlay.title) : '展开方案';
              const isOpen = STATE.expandedPersonKey === item.key;
              const isSent = STATE.sentKeys.has(item.key);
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
                          <span class="pcard-name">${esc(p.name)}${isSent ? ` <span class="soft-pill is-ok" style="margin-left:5px">已标记发送 ✓</span>` : ''}</span>
                          <span class="pcard-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                        </div>
                      </div>
                      <div class="pcard-odds-wrap">
                        <span class="pcard-odds">${activePlay ? `二面把握 ${activePlay.probPct}%` : '信息不足，暂不硬猜'}</span>
                        <span class="pcard-chev" aria-hidden="true">▾</span>
                      </div>
                    </div>

                    ${renderPathChain(item)}

                    <div class="ai-row between">
                      <span style="font-size:11.5px;color:var(--ink-3)">${esc(playTitle)} · ${isOpen ? '收起' : '展开方案与草稿'}</span>
                      <span style="font-size:11px;color:var(--ink-3);font-variant-numeric:tabular-nums">匹配度 ${fpt.fit.score}/3 · 路径 ${fpt.path.score}/3 · 时机 ${fpt.timing.score}/3</span>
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
      { label: '过滤节奏慢的大基金', query: '过滤节奏慢的大基金' },
      { label: '看看跨界试探人选', query: '看看跨界试探人选' },
      { label: '查看信任护照与额度', query: '查看信任护照与额度' }
    ];
    const composerPlaceholder = STATE.pendingFeedbackTarget
      ? `可补充告诉 ${name}「${STATE.pendingFeedbackTarget.label}」哪里不准确…`
      : `直接问 ${name}，或随时调整找人条件…`;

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
   * 右侧栏（仅第 3 步解锁出现）：100% 全高 · 双分身实时预检直播流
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

    const statusLabel = isStandby ? '准备中'
      : isStreaming ? '实时核对中'
        : STATE.a2aStreamState === 'complete' ? `已完成（${top3.length} 位）`
          : STATE.a2aStreamState === 'paused' ? '已暂停'
            : STATE.a2aStreamState === 'stopped' ? '已停止'
              : '已就绪';

    const visibleFeed = STATE.a2aFilter === 'all'
      ? STATE.a2aFeed
      : STATE.a2aFeed.filter(ev => ev.targetKey === STATE.a2aFilter || ev.targetKey === 'all');

    const twinDisplayName = STATE.twinNameInput || window.TwinMindEngine?.getState?.()?.twinName || '诺拉';

    return `
      <div class="mobile-space-backdrop ${STATE.mobileSpaceOpen ? 'is-open' : ''}" data-close-mobile-space></div>
      <aside class="muse-space ${STATE.mobileSpaceOpen ? 'is-mobile-open' : ''}" aria-label="双分身实时预检直播">
        <div class="muse-space-scroll">
          <section class="right-live-card" aria-label="双分身实时预检">
            <div class="right-card-head">
              <span class="right-card-title">
                <i class="${STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
                <span>双分身实时预检</span>
              </span>
              <div class="ai-row" style="gap:5px">
                <span class="soft-pill ${isStreaming ? 'is-iris' : ''}" data-a2a-status-label>${esc(statusLabel)}</span>
                <button type="button" class="btn-ghost muted mobile-space-btn" data-close-mobile-space style="height:22px;padding:0 5px">✕</button>
              </div>
            </div>

            <div class="a2a-orb-bridge ${isStreaming ? 'is-live' : ''}">
              <div class="a2a-twin-node">
                <canvas class="orb-28" data-orb="28" data-orb-variant="nora" aria-hidden="true"></canvas>
                <div><strong>${esc(twinDisplayName)}</strong><span>你的分身</span></div>
              </div>

              <div class="a2a-beam-col">
                <div class="a2a-signal-beam" aria-hidden="true">
                  <span class="beam-line"></span>
                  <span class="beam-pulse is-fwd"></span>
                  <span class="beam-pulse is-rev"></span>
                  <span class="beam-badge" data-bridge-glyph>${glyph}</span>
                </div>
                <span class="beam-telemetry">${isStandby ? '正在连接对方分身' : `共 ${top3.length} 组 · 严禁谈价`}</span>
              </div>

              <div class="a2a-twin-node is-peer">
                <div>
                  <strong data-bridge-peer-name>${isStandby ? '对方分身' : `${esc(peerFirst)} 的分身`}</strong>
                  <span data-bridge-peer-org>${isStandby ? '等待接入' : esc(peerOrg)}</span>
                </div>
                <canvas class="orb-28" data-orb="28" data-orb-variant="peer" aria-hidden="true"></canvas>
              </div>
            </div>

            ${isStandby ? `
              <div class="a2a-standby-body">
                <p>正在为本周 Top 3 发起双分身实时核对，确认 Q1 档期与匹配度。</p>
                <span class="a2a-rule-pill">硬规则：分身绝不谈估值、价格或商业条款</span>
              </div>
            ` : `
              <div class="a2a-control-strip">
                <div class="a2a-filters" role="group" aria-label="筛选分身对话">
                  <button type="button" class="filter-chip ${STATE.a2aFilter === 'all' ? 'is-on' : ''}" data-a2a-filter="all">全部 (${top3.length})</button>
                  ${top3.map(c => `
                    <button type="button" class="filter-chip ${STATE.a2aFilter === c.key ? 'is-on' : ''}" data-a2a-filter="${esc(c.key)}">
                      <i class="${STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
                      <span>${esc(c.person.name.split(' ')[0])}</span>
                    </button>
                  `).join('')}
                </div>

                <div class="a2a-stream-controls">
                  ${isStreaming ? `<button type="button" class="btn-outline sm" data-a2a-pause>暂停</button>`
                    : STATE.a2aStreamState === 'paused' ? `<button type="button" class="btn-outline sm is-accent" data-a2a-resume>继续</button>` : ''}
                  ${STATE.a2aStreamState !== 'stopped' && STATE.a2aStreamState !== 'complete' ? `<button type="button" class="btn-ghost stop" data-a2a-stop-all style="height:24px;padding:0 6px">停止</button>` : ''}
                  <button type="button" class="btn-ghost muted" data-a2a-replay style="height:24px;padding:0 6px">重播</button>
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
   * 信任护照与托付额度弹窗（按需从顶栏或写信处打开 · 不打扰第 1 轮阅读）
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
      ? `符合当前单笔上限（${fmtUsd(l.covenant.amountUsd)} ≤ ${fmtUsd(l.firstRecommendedUsd)}），可由已核验履约记录直接承托。`
      : `超出当前单笔上限（${fmtUsd(l.covenant.amountUsd)} > ${fmtUsd(l.firstRecommendedUsd)}），建议先拆小额试跑或再攒按期履约解锁下一档。`;

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop aria-label="信任护照与托付额度">
          <div class="ai-modal-head">
            <div class="ai-row" style="gap:10px;flex-wrap:wrap">
              <h2><span class="seal-glyph" aria-hidden="true">◈</span> 信任护照与托付额度</h2>
              <div class="wallet-mode-switch" role="group" aria-label="切换新账户与已验证视角">
                <button type="button" class="wallet-mode-btn ${isNewMode ? 'is-on' : ''}" data-passport-mode="new_user">新账户 ($25K)</button>
                <button type="button" class="wallet-mode-btn ${!isNewMode ? 'is-on' : ''}" data-passport-mode="demo_history">已验证 ($80K)</button>
              </div>
            </div>
            <button type="button" class="btn-ghost" data-close-modal>关闭</button>
          </div>

          <div style="display:grid;gap:10px;padding:12px 14px;border-radius:12px;background:var(--bg-space);border:1px solid var(--hairline)">
            <div class="ai-row between" style="flex-wrap:wrap">
              <div class="wallet-line-hero">
                <strong>${fmtUsd(l.firstRecommendedUsd)}</strong>
                <small>${isNewMode ? '新账户起步额度（第 0 档）' : `起步额度的 ${l.liftMultiple}×（第 ${l.tierLevel} 档）`}</small>
              </div>
              <button type="button" class="btn-primary" data-quick-verify-delivery>+ 核验 1 笔履约 (+$50K)</button>
            </div>

            <div class="wallet-origin-note">
              ${isNewMode
                ? `<b>额度来源：</b>新账户从 $25,000 起步，当前 0 笔已核验按期履约。`
                : `<b>额度来源：</b>新账户从 $25,000 起步，<b>${p.totalCount} 笔双签按期履约</b>（累计 ${fmtUsd(p.totalAmountUsd)} · ${p.onTimeRatePct}% 按时 · ${p.defaultCount} 违约）为你赚取 +${fmtUsd(l.earnedLiftUsd || 55000)}。`}
            </div>

            <div class="wallet-rule-note">
              <b>增长规则：</b>每连续 5 笔按期履约额度翻倍（2×）；1 次违约立刻降 2 档；单笔上限不超过历史兑现总额 30%（当前 ${fmtUsd(l.historicalCap30Usd)}）。
            </div>

            <div style="display:grid;gap:4px">
              <div class="ai-row between" style="font-size:11.5px;color:var(--ink-2)">
                <span>连续按期进度：<b>${l.progressInCycle} / 5</b>（再完 ${l.deliveriesNeededForNext2x} 笔 → 翻倍至 ${fmtUsd(l.nextTierCapUsd)}）</span>
                <button type="button" class="btn-ghost" data-toggle-passport style="height:22px;padding:0;font-size:11.5px;${p.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                  ${p.attachByDefault ? '☑ 写信默认附带护照' : '☐ 暂不附带护照'}
                </button>
              </div>
              <div class="streak-segments" aria-label="连续履约进度 ${l.progressInCycle}/5">
                ${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}
              </div>
            </div>
          </div>

          <div style="display:grid;gap:8px">
            <div class="ai-row between">
              <span class="brief-label">可核验履约护照（7 项字段 · 绝无主观打分）</span>
              <span class="soft-pill ${p.antiWashPassed ? 'is-ok' : ''}">${p.antiWashPassed ? '反刷单检验通过' : '对手方偏集中'}</span>
            </div>

            <div class="passport-7-grid">
              <div class="p7-cell"><span>1. 兑现量</span><strong>${p.totalCount} 笔 · ${fmtUsd(p.totalAmountUsd)}</strong><small>已完成验收</small></div>
              <div class="p7-cell"><span>2. 按时率</span><strong>${p.onTimeRatePct}%</strong><small>目标 ≥85%</small></div>
              <div class="p7-cell"><span>3. 争议率</span><strong>${p.disputeRatePct}%</strong><small>目标 &lt;5%</small></div>
              <div class="p7-cell"><span>4. 校准度</span><strong>${p.calibrationErrorPp !== null ? `Δ${p.calibrationErrorPp}pp` : '追踪中'}</strong><small>已对账 ${p.calibrationSettledCount} 笔</small></div>
              <div class="p7-cell"><span>6. 对手方分布</span><strong>${p.distinctCounterparties} 家独立方</strong><small>单一上限 ${p.topCounterpartySharePct}%</small></div>
              <div class="p7-cell"><span>7. 双签核验率</span><strong>${p.verifiableRatePct}%</strong><small>合作方 + 第三方</small></div>
            </div>

            <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
              <div class="ai-row between">
                <strong style="color:var(--ink)">5. 违约记录（不可删除）</strong>
                <span>共 ${p.defaultCount} 条</span>
              </div>
              ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b>（${fmtUsd(d.amountUsd)}）— 已连降 2 档</div>
              `).join('') : `<span style="color:var(--ink-3)">当前 0 违约。发生违约将永久留痕，且托付额度立刻连降 2 档。</span>`}
            </div>
          </div>

          <div style="display:grid;gap:7px;padding-top:8px;border-top:1px solid var(--hairline)">
            <div class="ai-row between">
              <span class="brief-label">用一份新约测试额度上限与机器判据</span>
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
            <button type="button" class="btn-ghost stop" data-sim-default>模拟 1 次违约（降 2 档）</button>
            <button type="button" class="btn-ghost muted" data-reset-folding>重置演示</button>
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
      '你们 40 家账单核验是怎么发现早期流失的？',
      '你们现在估值多少？能保证 25% IRR 吗？',
      '还有哪些机构也在看这轮？'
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
    const quickQueries = ['过滤节奏慢的大基金', '看看跨界试探人选', '查看信任护照与额度'];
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
