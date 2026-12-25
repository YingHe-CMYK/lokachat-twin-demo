/* ============================================================================
 * v26/tianshen-v26-app.js — 天神 TV · V2 空间陶瓷玻璃未来电视机（物理交互旗舰版）
 * 严格对齐 v26/tianshen-v26.css（Apple VisionOS × Teenage Engineering × Dieter Rams）
 * 5 大颠覆式交互升级：
 *   1. 自由浮空 3D 灵感星空（.tv26-sky-stage + SLOTS_6 中心坐标 + --rx/--ry 3D 视差倾斜
 *      + .tv26-tether-svg 动态聚光光束）+ 下巴触感调谐器（.tv26-chin + 换台 ↻ .is-tuning）
 *   2. 直拖任意人物头像到具体某张浮空 Idea（.is-drop-target → 以该人+该 Idea 直接开麦）
 *      或拖至电视任意空白处（.tv26-drop-portal 雷达 + .tv26-splash 液态水波纹）
 *   3. 右侧人脉轨「🎲 盲盒」（.tv26-rail-circle.is-dice）：从 2,181 真实人物库随机抽
 *      拥有真实头像的创始人，播放上行琶音空降电视语音通话房
 *   4. 空间光子桥（State 3：.tv26-photon-path 动态虚线）+ 声场引力圆桌（State 4：
 *      中央 104px 3D 粒子球 + 1–4 环绕头像 + .tv26-call-svg 连线 + 动态未入座嘉宾建议
 *      + <300ms 瞬时打断 + .tv26-outcome-card 一键回流新 Idea）
 *   5. 独立纯净弹窗（⚡ 模型/API 2-Tab、⚙ 5项数据源+改名、🔍 2,181 搜人、+ 丢 Idea）
 * ============================================================================ */
(() => {
  'use strict';

  const root =
    document.getElementById('tianshenTvApp') ||
    document.getElementById('tianshenV26App') ||
    document.querySelector('.tv26-app');
  if (!root) return;

  const CORPUS = window.TwinPeopleCorpus;
  const SCORING = window.TwinScoringEngine;
  const MI = window.MagicModelsAndIdeas;

  /* --------------------------------------------------------------------------
   * 常量契约：6 槽位非重叠浮空中心坐标（适配 translate(-50%, -50%)，零遮挡 + 留白）
   * -------------------------------------------------------------------------- */
  const SLOTS_6 = [
    { fx: '18%', fy: '27%', fdur: '6.4s', fdelay: '0s' },
    { fx: '50%', fy: '24%', fdur: '7.2s', fdelay: '-1.8s' },
    { fx: '82%', fy: '28%', fdur: '6.8s', fdelay: '-3.2s' },
    { fx: '20%', fy: '58%', fdur: '7.6s', fdelay: '-0.9s' },
    { fx: '50%', fy: '55%', fdur: '6.2s', fdelay: '-2.6s' },
    { fx: '80%', fy: '59%', fdur: '7.1s', fdelay: '-4.1s' }
  ];

  const MOODS = ['iris', 'cyan', 'emerald', 'amber'];

  const MOOD_COLORS = {
    iris:    { from: '#4F46E5', mid: '#6366F1', to: '#0EA5E9', glow: 'rgba(79,70,229,0.40)', label: '极光靛' },
    cyan:    { from: '#0284C7', mid: '#0EA5E9', to: '#06B6D4', glow: 'rgba(14,165,233,0.40)', label: '晴空青' },
    emerald: { from: '#059669', mid: '#10B981', to: '#0EA5E9', glow: 'rgba(16,185,129,0.40)', label: '晨露绿' },
    amber:   { from: '#D97706', mid: '#F59E0B', to: '#4F46E5', glow: 'rgba(217,119,6,0.38)', label: '琥珀暖' }
  };

  const CHANNELS = [
    { id: 'all',    label: '全部灵感' },
    { id: 'silent', label: '沉默提醒' },
    { id: 'match',  label: '人脉撮合' },
    { id: 'trend',  label: '趋势机会' }
  ];

  const FAILED_AVATARS = new Set();

  /* --------------------------------------------------------------------------
   * 工具函数（安全转义 / 零破图头像兜底 / 名称缩写）
   * -------------------------------------------------------------------------- */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isEditable(el) {
    if (!el) return false;
    const t = (el.tagName || '').toUpperCase();
    return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || el.isContentEditable;
  }

  function resolveAvatar(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed || FAILED_AVATARS.has(trimmed)) return '';
    const m = trimmed.match(/^(?:\.\/)?(portraits\/.+)$/);
    const resolved = m ? `../${m[1]}` : trimmed;
    if (FAILED_AVATARS.has(resolved)) return '';
    if (!/^(?:\.\.\/portraits\/|https?:\/\/|data:image\/)/i.test(resolved)) return '';
    return resolved;
  }

  function initialsOf(name) {
    const clean = String(name || 'AI').trim();
    if (!clean) return 'AI';
    if (/^[\u4e00-\u9fff]{2,}$/.test(clean)) return clean.slice(0, 2);
    const parts = clean.split(/\s+/).filter(Boolean);
    if (!parts.length) return 'AI';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // 全局头像失败回调：永久记录失效 URL 并优雅退化为首字母，保证 0 破图
  window.__tv26AvErr = function (img) {
    try {
      const src = img?.getAttribute?.('src');
      if (src) FAILED_AVATARS.add(src);
      const p = img?.parentElement;
      if (p) {
        img.remove();
        if (!p.textContent.trim()) {
          p.insertAdjacentText('afterbegin', p.getAttribute('data-init') || 'AI');
        }
      }
    } catch {}
  };

  function avatarInnerHtml(person) {
    const url = resolveAvatar(person?.avatarUrl);
    const init = esc(person?.initials || initialsOf(person?.name));
    if (url) {
      return `<img src="${esc(url)}" alt="${esc(person?.name || '')}" loading="eager" decoding="async" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block" onerror="window.__tv26AvErr&&window.__tv26AvErr(this)">`;
    }
    return init;
  }

  function avatarHtml(person, cls, fontPx = 14) {
    const init = esc(person?.initials || initialsOf(person?.name));
    const hasImg = Boolean(resolveAvatar(person?.avatarUrl));
    const fallbackStyle = hasImg
      ? 'overflow:hidden;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0'
      : `overflow:hidden;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;font-size:${fontPx}px;font-weight:700;color:var(--iris);letter-spacing:-0.02em`;
    return `<div class="${cls}" data-init="${init}" style="${fallbackStyle}">${avatarInnerHtml(person)}</div>`;
  }

  /* --------------------------------------------------------------------------
   * 精选核心人物（与 2,181 真实人物库自动对齐补全）
   * -------------------------------------------------------------------------- */
  const FEATURED_PEOPLE = [
    {
      key: 'intro:will-davis',
      name: 'Will Davis',
      short: 'Will',
      role: '机构买方 · KSD Capital',
      org: 'KSD Capital',
      initials: 'WD',
      avatarUrl: '',
      statusLabel: '可暖引荐',
      statusCls: 'is-warm',
      whyDefault: '你 14 天前答应给他的 40 家账单表，交付后可直接帮引荐 Harry。',
      voicePitch: 0.86,
      voiceRate: 1.0
    },
    {
      key: 'exchange:pipe:harry-hurst',
      name: 'Harry Hurst',
      short: 'Harry',
      role: '联合创始人 · Pipe',
      org: 'Pipe',
      initials: 'HH',
      avatarUrl: '',
      statusLabel: '授权分身在线',
      statusCls: '',
      whyDefault: '做过订阅现金流竞价平台，一眼能看穿原始账单数据里的坏账漏洞。',
      voicePitch: 0.94,
      voiceRate: 1.04
    },
    {
      key: 'dir:fuseai.com:saurav-bubber',
      name: 'Saurav Bubber',
      short: 'Saurav',
      role: '创始人/CEO · Fuse AI',
      org: 'Fuse AI',
      initials: 'SB',
      avatarUrl: '../portraits/09a830c544ae89a6.jpg',
      statusLabel: '授权分身在线',
      statusCls: '',
      whyDefault: '曾在 Deel 操盘从 5,000 万到 6 亿美元 ARR 的实战增长体系。',
      voicePitch: 1.02,
      voiceRate: 1.06
    },
    {
      key: 'dir:aisdr.com:yuriy-zaremba',
      name: 'Yuriy Zaremba',
      short: 'Yuriy',
      role: '创始人/CEO · AiSDR',
      org: 'AiSDR',
      initials: 'YZ',
      avatarUrl: '../portraits/0269f7b683a13828.jpg',
      statusLabel: '授权分身在线',
      statusCls: '',
      whyDefault: '两度 YC 创始人，从 0 到 200 万美元全靠创始人亲自跑通首批大客户。',
      voicePitch: 0.90,
      voiceRate: 1.02
    },
    {
      key: 'expert:cohort-auditor',
      name: 'Elena Park',
      short: 'Elena',
      role: '独立数据核验 · RevRisk',
      org: 'RevRisk Labs',
      initials: 'EP',
      avatarUrl: '',
      statusLabel: '独立核验分身',
      statusCls: 'is-iris',
      whyDefault: '第三方独立签核账单队列数据，能把机构买家对自报数据的疑虑降到最低。',
      voicePitch: 1.12,
      voiceRate: 1.0
    },
    {
      key: 'ai:underwriting-skeptic',
      name: '风控挑战官',
      short: '风控官',
      role: 'AI 专家视角 · 魔鬼代言人',
      org: '模拟视角',
      initials: '风控',
      avatarUrl: '',
      statusLabel: 'AI 专家视角',
      statusCls: 'is-iris',
      whyDefault: '在打扰真人前先帮你无成本挑刺，提前暴露数字与逻辑里的漏洞。',
      voicePitch: 0.80,
      voiceRate: 0.98
    }
  ];

  /* --------------------------------------------------------------------------
   * 12 条立体浮空中文 Idea 节目单（频道筛选 + 换台 ↻ 惊喜轮换）
   * -------------------------------------------------------------------------- */
  const INITIAL_IDEAS = [
    {
      id: 'idea_will_harry',
      channel: 'silent',
      title: '先还 Will 账单表，撬开 Harry',
      hook: '把两周前答应的表零索取发出去，顺势拿到 1 月暖引荐。',
      source: '邮件 · 沉默提醒',
      requiredScopes: ['email', 'docs'],
      why: '你在文档里打磨了 18 天 40 家客户的原始账单表，但一直没发给两周前答应好的 Will Davis；而 Harry Hurst 刚好在 1 月第 2 周开放 15 分钟评审窗口。',
      opportunity: '核心机会：先零索取兑现对 Will 的承诺，请他一句暖引荐直连 Harry，不消耗任何人情。',
      broadcastLine: '刚扫到一条高价值机会：把答应 Will 的 40 家账单表先发出去，能顺势拿到 Harry 的 1 月暖引荐。',
      query: 'Pipe recurring revenue underwriting KSD Capital Harry Hurst',
      pairKeys: ['intro:will-davis', 'exchange:pipe:harry-hurst'],
      relLeft: '先交付兑现',
      relRight: '1 度暖引荐'
    },
    {
      id: 'idea_raw_billing',
      channel: 'trend',
      title: '用原始账单替代 PPT 找买家',
      hook: '近期机构买家跳过融资 PPT，只看真实回款与留存曲线。',
      source: '文档 · 趋势发现',
      requiredScopes: ['docs'],
      why: '过去两个月的记录显示，实战派机构买家普遍对精美路演 PPT 免疫，但对“原始支付流和真实队列衰减数据”的回复率高出 3 倍以上。',
      opportunity: '核心机会：别再花两周改 PPT，直接带 1 页原始账单异常表和第三方核验人一起上场。',
      broadcastLine: '提醒你一个趋势拐点：买家现在不看精美 PPT，直接拿 1 页原始账单数据更容易约到正面聊。',
      query: 'recurring revenue billing cohort audit Pipe underwriting',
      pairKeys: ['exchange:pipe:harry-hurst', 'expert:cohort-auditor'],
      relLeft: '提供原始数据',
      relRight: '独立背书核验'
    },
    {
      id: 'idea_21d_pilot',
      channel: 'trend',
      title: '用 21 天小额试点破冰大单',
      hook: '先谈 200 万小额试跑，成交概率比直接要大领投高 6 倍。',
      source: '公开热点 · 趋势',
      requiredScopes: [],
      why: '冷启动阶段直接向顶级决策者要千万级领投，对方决策成本太高；拆成 21 天可验证小额试跑，既保住关系又能在 3 周内跑出真实履约记录。',
      opportunity: '核心机会：把大目标拆成一个低心理负担的 21 天试点方案，先一起拉风控视角过一遍。',
      broadcastLine: '比起一上来谈千万级领投，先抛一个 21 天小额试跑方案，更容易让对方点下第一次头。',
      query: 'fintech credit capital pilot tranche institutional SaaS',
      pairKeys: ['exchange:pipe:harry-hurst', 'ai:underwriting-skeptic'],
      relLeft: '先过风控挑刺',
      relRight: '小额试点破冰'
    },
    {
      id: 'idea_gtm_pair',
      channel: 'match',
      title: '拉 Saurav 与 Yuriy 复盘冷启',
      hook: '两位 B2B 增长实战派，刚好覆盖大客体系与创始人直销。',
      source: '人脉库 · 撮合',
      requiredScopes: [],
      why: 'Saurav 操盘过 Deel 从 5,000 万到 6 亿美元 ARR 的增长架构，Yuriy 靠创始人亲自冷启跑通首批 200 万美元收入——把两人凑进同一个圆桌刚好互补。',
      opportunity: '核心机会：把两位不同阶段的实战创始人拉进 5 分钟圆桌，直接对齐你的冷启动打法。',
      broadcastLine: '在 2,181 人库里为你配到一对互补创始人：Saurav 懂体系增长，Yuriy 懂冷启破冰，很适合拉进圆桌。',
      query: 'Fuse AI Saurav Bubber AiSDR Yuriy Zaremba GTM sales',
      pairKeys: ['dir:fuseai.com:saurav-bubber', 'dir:aisdr.com:yuriy-zaremba'],
      relLeft: '体系化增长',
      relRight: '创始人冷启破冰'
    },
    {
      id: 'idea_elena_ring',
      channel: 'silent',
      title: '先请 Elena 给数据签第三方证',
      hook: '多一道独立核验背书，能直接打消熟人引荐的顾虑。',
      source: '通讯录 · 沉默提醒',
      requiredScopes: ['contacts'],
      why: '熟人帮你做高规格引荐时，最怕押上自己的信用背书；先让 Elena Park 从第三方风控视角做一次抽样确认，引荐人转发时心里更有底。',
      opportunity: '核心机会：用独立核验报告帮引荐人兜底，把暖引荐成功率再抬高一截。',
      broadcastLine: '在开口请熟人引荐之前，先请 Elena 给数据做一次独立抽检，能帮引荐人省去一半心理负担。',
      query: 'cohort audit underwriting verification RevRisk KSD',
      pairKeys: ['expert:cohort-auditor', 'intro:will-davis'],
      relLeft: '第三方数据核验',
      relRight: '放心做暖引荐'
    },
    {
      id: 'idea_ai_founders',
      channel: 'match',
      title: '对接签年度合同的 AI 创始人',
      hook: '从 2,181 位真实创始人中筛出已跑通付费留存的同行。',
      source: '公开热点 · 撮合',
      requiredScopes: [],
      why: '闭门造车容易高估自己的痛点；和 2 位正在把 AI 代理试点转成年度续约合同的实战创始人聊 10 分钟，能直接省掉两个月试错。',
      opportunity: '核心机会：一键从 2,181 人库匹配正在做 B2B AI 商业化的实战同行直接连麦。',
      broadcastLine: '人脉库里刚筛出几位正在把 AI 试点转成年度续约的创始人，点进去就能直接拉来连麦交流。',
      query: 'AI agents B2B recurring revenue founder CEO',
      pairKeys: ['dir:fuseai.com:saurav-bubber', 'dir:aisdr.com:yuriy-zaremba'],
      relLeft: '实战同行交流',
      relRight: '复盘试点转续约'
    },
    // —— 换台后轮换涌现的第二批惊喜灵感 ——
    {
      id: 'idea_calendar_slot',
      channel: 'silent',
      title: '趁 1 月第 2 周空档锁 15 分钟',
      hook: 'Harry 与 Will 下周二上午刚好有 40 分钟重叠窗口。',
      source: '日程 · 沉默提醒',
      requiredScopes: ['calendar'],
      why: '日程信号显示下周二上午双方都处于空档期；如果本周五前把 1 页摘要发出去，无需来回改期就能敲定 15 分钟快聊。',
      opportunity: '核心机会：踩准对方低负荷日程窗口，一句短邮件把会议锁定在下周二。',
      broadcastLine: '刚发现一个黄金时间窗：下周二上午双方刚好有空档，本周五前发摘要最省事。',
      query: 'executive calendar meeting Pipe KSD Capital',
      pairKeys: ['intro:will-davis', 'exchange:pipe:harry-hurst'],
      relLeft: '提前 3 天预热',
      relRight: '锁 15 分钟快聊'
    },
    {
      id: 'idea_devil_rehearsal',
      channel: 'silent',
      title: '见投资人前先让风控官挑 3 刺',
      hook: '零社交成本预演最刁钻的留存与坏账口径追问。',
      source: '文档 · 沉默提醒',
      requiredScopes: ['docs'],
      why: '把没经过压力测试的数据直接端上正式饭局，很容易在 90 天留存折损上卡壳；先拉 AI 风控挑战官彩排 3 分钟能提前堵住漏洞。',
      opportunity: '核心机会：先把最难回答的 3 个问题打磨成一句话反杀，再正式联系真人。',
      broadcastLine: '别等坐上谈判桌才被问住，先拉风控挑战官无成本模拟 3 个最刁钻问题。',
      query: 'risk underwriting credit audit cohort churn',
      pairKeys: ['ai:underwriting-skeptic', 'expert:cohort-auditor'],
      relLeft: '压力测试挑刺',
      relRight: '修正口径漏洞'
    },
    {
      id: 'idea_voice_agent_wave',
      channel: 'trend',
      title: '语音代理正在吃掉传统预约 SaaS',
      hook: '能闭环成交的电话 AI 客单价是纯工具软件的 4 倍。',
      source: '公开热点 · 趋势',
      requiredScopes: [],
      why: '近期 B2B 买家从“按席位买工具”转向“按结果买 AI 同事”，在高频电话预约、应收催收和客服场景里留存曲线远超通用聊天框。',
      opportunity: '核心机会：从 2,181 人库找一位刚跑通语音 AI 商业化的创始人验证你的定价模型。',
      broadcastLine: '给你换个行业频道：按结果付费的语音 AI 同事，客单价正在甩开传统席位工具。',
      query: 'voice AI phone agent SaaS revenue founder',
      pairKeys: ['dir:aisdr.com:yuriy-zaremba', 'dir:fuseai.com:saurav-bubber'],
      relLeft: '结果定价验证',
      relRight: '标杆客户复制'
    },
    {
      id: 'idea_credit_marketplace',
      channel: 'match',
      title: '找做过现金流交易所的操盘手',
      hook: '冷启动双边流动性最怕先有卖家没买家，先问前辈。',
      source: '人脉库 · 撮合',
      requiredScopes: [],
      why: '双边市场冷启动的死亡谷在于第一批真实买单；Pipe 当年先锁机构买方资金池、再导高质量订阅卖家的顺序极具参考价值。',
      opportunity: '核心机会：一键连接交易所与结构化金融实操派，少踩半年冷启动弯路。',
      broadcastLine: '做双边撮合最难的是第一批买家，我把懂流动性冷启的实操派放到你手边了。',
      query: 'marketplace receivables liquidity exchange founder investor',
      pairKeys: ['exchange:pipe:harry-hurst', 'intro:will-davis'],
      relLeft: '买方资金池先启',
      relRight: '精选卖家上量'
    },
    {
      id: 'idea_zero_ask_memo',
      channel: 'trend',
      title: '把冷开发信改成 1 页零索取观察',
      hook: '直接给对手方看一条真洞察，打开率提升 5 倍以上。',
      source: '邮件 · 趋势',
      requiredScopes: ['email'],
      why: '决策者每天收到上百封索取会议的模板信；换成一页带真实数据切片、且明确写着“无需回复”的观察备忘录，反而更容易被主动转发。',
      opportunity: '核心机会：和 Yuriy 的公开分身共创一封 80 字的极短高回复破冰备忘录。',
      broadcastLine: '换个思路发邮件：去掉“求聊 30 分钟”，只寄 1 页真洞察，对方反而会主动找你。',
      query: 'outbound sales cold email personalization founder CEO',
      pairKeys: ['dir:aisdr.com:yuriy-zaremba', 'intro:will-davis'],
      relLeft: '极简洞察开场',
      relRight: '自然触发回复'
    },
    {
      id: 'idea_auditor_founder',
      channel: 'match',
      title: '撮合增长派 × 核验派同桌对焦',
      hook: '一边讲得出大叙事，一边拿得稳硬底表，胜率翻倍。',
      source: '通讯录 · 撮合',
      requiredScopes: ['contacts'],
      why: '很多创始人要么光顾着冲增长忽略口径严谨度，要么死磕表格错失市场节奏；让增长架构师和独立核验人同桌 5 分钟能互补短板。',
      opportunity: '核心机会：立即组建 3 人互补圆桌，把故事线与数据证据一次性咬合。',
      broadcastLine: '我刚把“会冲增长的”和“懂风控核验的”配成一对，同桌聊 5 分钟最容易出真方案。',
      query: 'growth SaaS ARR audit underwriting fintech',
      pairKeys: ['dir:fuseai.com:saurav-bubber', 'expert:cohort-auditor'],
      relLeft: '增长叙事升级',
      relRight: '硬数据兜底'
    },
    {
      id: 'idea_founder_dinner',
      channel: 'match',
      title: '攒一场 4 人订阅金融小局',
      hook: '比起一对一约咖啡，小桌闭门局的到场率高出 3 倍。',
      source: '人脉库 · 撮合',
      requiredScopes: [],
      why: '顶级操盘手往往拒绝泛泛的 1v1 介绍会，但对“4 位同频创始人互相交换真实数据”的闭门短局极少拒绝。',
      opportunity: '核心机会：把 Will、Harry 与 Saurav 凑进一场 20 分钟闭门小桌，信息密度最高。',
      broadcastLine: '与其挨个约咖啡，不如借主题攒一个 4 人高密度闭门小局，对方点头率高得多。',
      query: 'SaaS founder dinner fintech investor recurring revenue',
      pairKeys: ['intro:will-davis', 'dir:fuseai.com:saurav-bubber'],
      relLeft: '闭门话题牵头',
      relRight: '高质量同频局'
    },
    {
      id: 'idea_pricing_upgrade',
      channel: 'trend',
      title: '把按席位收费改成按成交分成',
      hook: 'AI 原生团队正在靠结果分成拿到 3 倍毛利空间。',
      source: '公开热点 · 趋势',
      requiredScopes: [],
      why: '企业客户对纯工具订阅越来越敏感，但如果能直接挂钩回款或线索转化，预算审批链路会从 2 个月缩成 1 周。',
      opportunity: '核心机会：拉两位正在做结果定价的实战创始人直接验证你的分成比例。',
      broadcastLine: '行业定价范式在变：与其卖按月工具席位，不如试试把核心价值绑定到成交结果。',
      query: 'AI outcome based pricing B2B SaaS revenue founder',
      pairKeys: ['dir:aisdr.com:yuriy-zaremba', 'exchange:pipe:harry-hurst'],
      relLeft: '结果分成设计',
      relRight: '缩短采购决策'
    },
    {
      id: 'idea_warm_followup',
      channel: 'silent',
      title: '把 3 周前聊过的 2 位投资人重新点亮',
      hook: '带着一条最新数据进展回访，比冷启新名单省 80% 精力。',
      source: '邮件 · 沉默提醒',
      requiredScopes: ['email'],
      why: '邮件记录里有两位曾给出正向反馈但因节点未到而搁置的联系；现在带着最新留存数字回一句 30 字更新，转化效率最高。',
      opportunity: '核心机会：先给老线索发一条零压迫感的进展更新，自然触发二次对话。',
      broadcastLine: '别只盯着陌生名单，3 周前给过正向反馈的两位熟人，带一条新进展回去最容易重启。',
      query: 'investor update follow up warm intro traction SaaS',
      pairKeys: ['intro:will-davis', 'expert:cohort-auditor'],
      relLeft: '带新进展回访',
      relRight: '重启沉睡暖线'
    }
  ];

  /* --------------------------------------------------------------------------
   * 应用状态
   * -------------------------------------------------------------------------- */
  const STATE = {
    twinName: 'Nora',
    screenState: 'broadcast', // 'broadcast' | 'focus' | 'match' | 'call'
    paused: false,
    soundOn: false,
    micActive: false,
    corpusCount: 2181,
    scopes: new Set(['calendar', 'contacts', 'email', 'docs', 'public']),
    ideas: [...INITIAL_IDEAS],
    channelFilter: 'all',
    moodIdx: 0,
    tuneOffset: 0,
    isTuning: false,
    tuneTimer: null,
    airingIdx: 0,
    hoveredIdeaId: null,
    activeIdea: null,
    matchBatchOffset: 0,
    matchedPeople: [],
    // 语音通话房
    callGuests: [], // 最多 4 位
    callTopic: '',
    callSeconds: 0,
    callTimer: null,
    activeSpeakerKey: 'nora',
    callLines: [],
    callSummaryOpen: false,
    callSummary: null,
    // 拖拽
    draggingKey: null,
    dragDepth: 0,
    dropTargetIdeaId: null,
    // 弹窗
    modal: null,
    modelsTab: 'paid',
    modelTestResult: null,
    searchQuery: '',
    // 运行态
    broadcastTimer: null,
    audioCtx: null,
    speechRecognition: null,
    turnEpoch: 0,
    toastTimer: null,
    lastDiceKey: null
  };

  /* --------------------------------------------------------------------------
   * Web Audio 触感音效 + 浏览器语音播报（默认静音，一键开启）
   * -------------------------------------------------------------------------- */
  function ensureAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!STATE.audioCtx) STATE.audioCtx = new AC();
    if (STATE.audioCtx.state === 'suspended') STATE.audioCtx.resume();
    return STATE.audioCtx;
  }

  function playTone(freq1, freq2, dur = 0.16, type = 'sine', vol = 0.075) {
    if (!STATE.soundOn) return;
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq1, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq2, ctx.currentTime + dur);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur + 0.02);
    } catch {}
  }

  function playTuneSound() {
    if (!STATE.soundOn) return;
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(290, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(460, now + 0.19);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);

      const len = Math.floor(ctx.sampleRate * 0.055);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.022, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now);
    } catch {}
  }

  function playSparkleArpeggio() {
    if (!STATE.soundOn) return;
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const t = ctx.currentTime + i * 0.062;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.065, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    } catch {}
  }

  function cancelSpeech() {
    try { window.speechSynthesis?.cancel?.(); } catch {}
  }

  function speakText(text, pitch = 1.0, rate = 1.04) {
    if (!STATE.soundOn || !text || typeof window.speechSynthesis === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).slice(0, 140));
      u.lang = /[\u4e00-\u9fff]/.test(text) ? 'zh-CN' : 'en-US';
      u.pitch = pitch;
      u.rate = rate;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function showToast(msg) {
    clearTimeout(STATE.toastTimer);
    root.querySelector('.tv26-toast')?.remove();
    const div = document.createElement('div');
    div.className = 'tv26-toast';
    div.setAttribute('role', 'status');
    div.textContent = msg;
    root.appendChild(div);
    STATE.toastTimer = setTimeout(() => div.remove(), 2800);
  }

  function spawnSplash(clientX, clientY) {
    const screenEl = root.querySelector('.tv26-screen');
    if (!screenEl) return;
    const rect = screenEl.getBoundingClientRect();
    const x = clientX && clientX >= rect.left && clientX <= rect.right
      ? clientX - rect.left
      : rect.width / 2;
    const y = clientY && clientY >= rect.top && clientY <= rect.bottom
      ? clientY - rect.top
      : rect.height / 2;
    const ripple = document.createElement('span');
    ripple.className = 'tv26-splash';
    ripple.style.left = `${Math.round(x)}px`;
    ripple.style.top = `${Math.round(y)}px`;
    ripple.setAttribute('aria-hidden', 'true');
    screenEl.appendChild(ripple);
    setTimeout(() => ripple.remove(), 780);
  }

  function syncOrbState() {
    const api = window.TwinParticleOrb;
    if (!api?.setState) return;
    if (STATE.screenState === 'call') {
      if (STATE.callSummaryOpen) api.setState('idle');
      else if (STATE.activeSpeakerKey === 'you') api.setState('listening');
      else if (STATE.activeSpeakerKey === 'nora') api.setState('resonance');
      else api.setState('receiving');
    } else if (STATE.screenState === 'match') {
      api.setState('thinking');
    } else if (STATE.isTuning) {
      api.setState('resonance');
    } else {
      api.setState(STATE.paused ? 'listening' : 'idle');
    }
  }

  /* --------------------------------------------------------------------------
   * 人物解析 & 2,181 真实人物匹配引擎 & 🎲 盲盒
   * -------------------------------------------------------------------------- */
  function corpusToPerson(c) {
    const first = String(c.name || 'Founder').split(/\s+/)[0];
    return {
      key: c.key,
      name: c.name || 'Founder',
      short: first,
      role: `${c.role || '创始人'} · ${c.organization || ''}`.replace(/\s*·\s*$/, ''),
      org: c.organization || '独立团队',
      initials: initialsOf(c.name),
      avatarUrl: resolveAvatar(c.avatarUrl),
      statusLabel: '公开分身可聊',
      statusCls: '',
      whyDefault: (c.companyDescription || c.bio || c.askFirst || '来自 2,181 真实人物库，具备高度相关实战背景。').slice(0, 48),
      bio: c.bio || c.companyDescription || '',
      voicePitch: 0.92 + (Math.abs(String(c.key).length * 7) % 24) / 100,
      voiceRate: 1.02
    };
  }

  function findPerson(keyOrObj) {
    if (!keyOrObj) return null;
    if (typeof keyOrObj === 'object' && keyOrObj.name) return keyOrObj;
    const key = String(keyOrObj);
    const feat = FEATURED_PEOPLE.find(p => p.key === key || p.name === key || p.short === key);
    if (feat) {
      const fromCorpus = CORPUS?.findByKey?.(feat.key);
      if (fromCorpus && fromCorpus.avatarUrl) {
        const av = resolveAvatar(fromCorpus.avatarUrl);
        if (av) return { ...feat, avatarUrl: av, bio: fromCorpus.bio || fromCorpus.companyDescription || '' };
      }
      return { ...feat, avatarUrl: resolveAvatar(feat.avatarUrl) };
    }
    const c = CORPUS?.findByKey?.(key);
    if (c) return corpusToPerson(c);
    return null;
  }

  function getFilteredIdeas() {
    return STATE.ideas.filter(idea => {
      const req = idea.requiredScopes || [];
      if (!req.every(sc => STATE.scopes.has(sc))) return false;
      if (STATE.channelFilter !== 'all' && idea.channel !== STATE.channelFilter) return false;
      return true;
    });
  }

  function getSkyIdeas() {
    const filtered = getFilteredIdeas();
    if (!filtered.length) return [];
    const offset = STATE.tuneOffset % filtered.length;
    const out = [];
    for (let i = 0; i < filtered.length; i++) {
      out.push(filtered[(offset + i) % filtered.length]);
    }
    return out;
  }

  function computeMatchesForIdea(idea, offset = 0) {
    const picked = [];
    const seen = new Set();

    if (offset === 0) {
      for (const pk of (idea?.pairKeys || [])) {
        const p = findPerson(pk);
        if (p && !seen.has(p.key)) {
          seen.add(p.key);
          picked.push(p);
        }
      }
    }

    if (CORPUS?.search) {
      try {
        const res = CORPUS.search(idea?.query || idea?.title || '', { limit: 24, excludeKeys: [] });
        const scored = SCORING?.scoreCandidates ? SCORING.scoreCandidates(res, { iterationRound: 1 }) : null;
        const rawList = (scored?.candidates || res?.matches || []).map(item => item.person || item).filter(Boolean);
        const start = (offset * 3) % Math.max(1, rawList.length);
        const ordered = [...rawList.slice(start), ...rawList.slice(0, start)];
        for (const c of ordered) {
          if (picked.length >= 3) break;
          const p = corpusToPerson(c);
          if (!seen.has(p.key) && !seen.has(p.name)) {
            seen.add(p.key);
            seen.add(p.name);
            picked.push(p);
          }
        }
      } catch {}
    }

    for (const f of FEATURED_PEOPLE) {
      if (picked.length >= 3) break;
      if (!seen.has(f.key)) {
        seen.add(f.key);
        picked.push(findPerson(f.key));
      }
    }
    return picked.slice(0, 3);
  }

  function searchAllPeople(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return FEATURED_PEOPLE.map(p => findPerson(p.key));
    const results = [];
    const seen = new Set();

    for (const f of FEATURED_PEOPLE) {
      if (`${f.name} ${f.role} ${f.org}`.toLowerCase().includes(q)) {
        const p = findPerson(f.key);
        seen.add(p.key);
        results.push(p);
      }
    }
    if (CORPUS?.allPeople) {
      const all = CORPUS.allPeople() || [];
      for (const c of all) {
        if (results.length >= 20) break;
        const hay = `${c.name || ''} ${c.organization || ''} ${c.role || ''}`.toLowerCase();
        if (hay.includes(q) && !seen.has(c.key)) {
          seen.add(c.key);
          results.push(corpusToPerson(c));
        }
      }
    }
    if (results.length < 10 && CORPUS?.search) {
      try {
        const res = CORPUS.search(query, { limit: 12 });
        for (const m of (res?.matches || [])) {
          if (results.length >= 20) break;
          const c = m.person || m;
          if (c && !seen.has(c.key)) {
            seen.add(c.key);
            results.push(corpusToPerson(c));
          }
        }
      } catch {}
    }
    return results;
  }

  function pickRandomPortraitFounder() {
    const inRoom = new Set(STATE.callGuests.map(g => g.key));
    const all = CORPUS?.allPeople?.() || [];
    const withLocal = all.filter(c => {
      if (!c || !c.key || !c.name) return false;
      if (inRoom.has(c.key) || c.key === STATE.lastDiceKey) return false;
      const av = resolveAvatar(c.avatarUrl);
      return Boolean(av && av.startsWith('../portraits/'));
    });

    if (withLocal.length) {
      const chosen = withLocal[Math.floor(Math.random() * withLocal.length)];
      STATE.lastDiceKey = chosen.key;
      return corpusToPerson(chosen);
    }

    const withAny = all.filter(c => c && c.key && c.name && !inRoom.has(c.key) && Boolean(resolveAvatar(c.avatarUrl)));
    if (withAny.length) {
      const chosen = withAny[Math.floor(Math.random() * withAny.length)];
      STATE.lastDiceKey = chosen.key;
      return corpusToPerson(chosen);
    }

    const featFallback = FEATURED_PEOPLE
      .map(p => findPerson(p.key))
      .filter(p => p && !inRoom.has(p.key) && p.avatarUrl);
    if (featFallback.length) {
      const chosen = featFallback[Math.floor(Math.random() * featFallback.length)];
      STATE.lastDiceKey = chosen.key;
      return chosen;
    }
    return findPerson('dir:fuseai.com:saurav-bubber');
  }

  async function triggerSerendipityDice() {
    if (CORPUS?.ensureDirectoryLoaded && (CORPUS.allPeople?.()?.length || 0) < 100) {
      try { await CORPUS.ensureDirectoryLoaded(); } catch {}
    }
    const lucky = pickRandomPortraitFounder();
    if (!lucky) return;
    playSparkleArpeggio();
    const sky = getSkyIdeas();
    const airingTopic = STATE.screenState === 'call'
      ? STATE.callTopic
      : (STATE.activeIdea?.title || sky[STATE.airingIdx % Math.max(1, sky.length)]?.title || '即兴创业脑暴');
    STATE.modal = null;
    enterCallWithPeople(lucky, airingTopic, { fromDice: true });
    showToast(`🎲 盲盒空降：「${lucky.name}」· ${lucky.org}`);
    spawnSplash();
  }

  /* --------------------------------------------------------------------------
   * 实时动态 SVG 光束：聚光 Tether（State 1）+ 光子桥（State 3）+ 声场引力线（State 4）
   * -------------------------------------------------------------------------- */
  function drawSpotlightTether() {
    if (STATE.screenState !== 'broadcast') return;
    const svg = root.querySelector('[data-tether-svg]');
    if (!svg) return;
    if (root.querySelector('.tv26-sky-stage.is-danmaku-mode')) {
      svg.innerHTML = '';
      return;
    }
    const svgRect = svg.getBoundingClientRect();
    if (!svgRect.width || !svgRect.height || window.innerWidth <= 860) {
      svg.innerHTML = '';
      return;
    }
    svg.setAttribute('viewBox', `0 0 ${svgRect.width.toFixed(1)} ${svgRect.height.toFixed(1)}`);

    const orbEl = root.querySelector('.tv26-host-orb-wrap canvas') || root.querySelector('.tv26-host-orb-wrap');
    const escapedId = STATE.hoveredIdeaId && window.CSS?.escape ? CSS.escape(STATE.hoveredIdeaId) : STATE.hoveredIdeaId;
    const targetCard =
      (escapedId && root.querySelector(`.tv26-float-idea[data-open-idea="${escapedId}"]`)) ||
      root.querySelector('.tv26-float-idea.is-airing') ||
      root.querySelector('.tv26-float-idea');

    if (!orbEl || !targetCard) {
      svg.innerHTML = '';
      return;
    }

    const orbRect = orbEl.getBoundingClientRect();
    const cardRect = targetCard.getBoundingClientRect();

    const x1 = orbRect.left + orbRect.width / 2 - svgRect.left;
    const y1 = orbRect.top + orbRect.height * 0.25 - svgRect.top;
    const x2 = cardRect.left + cardRect.width / 2 - svgRect.left;
    const y2 = cardRect.bottom - svgRect.top - 2;

    const dy = Math.max(46, Math.abs(y1 - y2) * 0.54);
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 - dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 + dy * 0.72).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    const pal = MOOD_COLORS[MOODS[STATE.moodIdx] || 'iris'];

    svg.innerHTML = `
      <path class="tv26-tether-glow" d="${d}" stroke="${pal.from}"/>
      <path d="${d}"/>
      <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4" fill="${pal.to}" opacity="0.95"/>
      <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="9" fill="${pal.to}" opacity="0.22"/>
    `;
  }

  function drawBridgePhotons() {
    if (STATE.screenState !== 'match') return;
    const svg = root.querySelector('[data-bridge-svg]');
    const wrap = root.querySelector('[data-bridge-wrap]');
    if (!svg || !wrap) return;
    const svgRect = svg.getBoundingClientRect();
    if (!svgRect.width || !svgRect.height) return;
    svg.setAttribute('viewBox', `0 0 ${svgRect.width.toFixed(1)} ${svgRect.height.toFixed(1)}`);

    const avs = [...wrap.querySelectorAll('.tv26-bridge-av')];
    if (avs.length < 2) {
      svg.innerHTML = '';
      return;
    }

    const pts = avs.map(el => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - svgRect.left, y: r.top + r.height / 2 - svgRect.top };
    });

    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 + (i % 2 === 0 ? -24 : 24);
      const d = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      segs.push(`<path class="tv26-photon-path" d="${d}"/>`);
    }
    svg.innerHTML = segs.join('');
  }

  function drawCallGravityLines() {
    if (STATE.screenState !== 'call' || STATE.callSummaryOpen) return;
    const svg = root.querySelector('[data-call-svg]');
    const ring = root.querySelector('[data-gravity-ring]');
    if (!svg || !ring) return;
    const svgRect = svg.getBoundingClientRect();
    if (!svgRect.width || !svgRect.height) return;
    svg.setAttribute('viewBox', `0 0 ${svgRect.width.toFixed(1)} ${svgRect.height.toFixed(1)}`);

    const orbEl = ring.querySelector('.orb-104');
    const guests = [...ring.querySelectorAll('.tv26-call-av')];
    if (!orbEl || !guests.length) {
      svg.innerHTML = '';
      return;
    }

    const oRect = orbEl.getBoundingClientRect();
    const ox = oRect.left + oRect.width / 2 - svgRect.left;
    const oy = oRect.top + oRect.height / 2 - svgRect.top;

    svg.innerHTML = guests.map(el => {
      const r = el.getBoundingClientRect();
      const gx = r.left + r.width / 2 - svgRect.left;
      const gy = r.top + r.height / 2 - svgRect.top;
      const node = el.closest('.tv26-call-node');
      const isActive = node?.classList?.contains('is-speaking');
      return `<line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${gx.toFixed(1)}" y2="${gy.toFixed(1)}" style="${isActive ? 'opacity:0.88;stroke-width:2.5' : 'opacity:0.32'}"/>`;
    }).join('');
  }

  function scheduleDynamicSvgs() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (STATE.screenState === 'broadcast') drawSpotlightTether();
        else if (STATE.screenState === 'match') drawBridgePhotons();
        else if (STATE.screenState === 'call') drawCallGravityLines();
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 触感换台（调谐器：260ms .is-tuning 扫描闪烁 + 昼光色相切换 + 新灵感轮换）
   * -------------------------------------------------------------------------- */
  function tuneChannel() {
    STATE.moodIdx = (STATE.moodIdx + 1) % MOODS.length;
    const filtered = getFilteredIdeas();
    if (filtered.length > 6) {
      STATE.tuneOffset = (STATE.tuneOffset + 3) % filtered.length;
      STATE.airingIdx = (STATE.airingIdx + 1) % 6;
    } else if (filtered.length > 0) {
      STATE.airingIdx = (STATE.airingIdx + 1) % filtered.length;
    }
    STATE.hoveredIdeaId = null;

    STATE.isTuning = true;
    clearTimeout(STATE.tuneTimer);
    playTuneSound();
    try { window.TwinParticleOrb?.pulse?.(); } catch {}

    render();

    const pal = MOOD_COLORS[MOODS[STATE.moodIdx]];
    showToast(`↻ 已换台 · ${pal.label} 频道`);

    STATE.tuneTimer = setTimeout(() => {
      STATE.isTuning = false;
      root.querySelector('.tv26-chassis')?.classList.remove('is-tuning');
      syncOrbState();
    }, 260);
  }

  /* --------------------------------------------------------------------------
   * 实时语音通话房逻辑（拖入指定 Idea / 盲盒空降 / <300ms 瞬时打断）
   * -------------------------------------------------------------------------- */
  function startCallTimer() {
    clearInterval(STATE.callTimer);
    STATE.callTimer = setInterval(() => {
      if (STATE.screenState !== 'call' || STATE.callSummaryOpen) return;
      STATE.callSeconds += 1;
      const el = root.querySelector('[data-call-clock]');
      if (el) {
        const mm = String(Math.floor(STATE.callSeconds / 60)).padStart(2, '0');
        const ss = String(STATE.callSeconds % 60).padStart(2, '0');
        el.textContent = `${mm}:${ss}`;
      }
    }, 1000);
  }

  function buildGuestReply(guest, topic, opts = {}) {
    if (opts.fromDice) {
      return `哈喽！我是盲盒空降的 ${guest.name}（${guest.org}）公开分身。刚好撞上「${topic}」，以我在 ${guest.org} 的一线经验，咱们先从最小可验证切口碰撞一轮！`;
    }
    const k = guest.key;
    if (k === 'intro:will-davis') {
      return `我是 Will Davis 的授权分身（仅基于公开与过往协作记录）。围绕「${topic}」，只要先把那份 40 家账单表发过来，我就能在 1 月第 2 周直接帮引荐 Harry，完全不用走冷邮件。`;
    }
    if (k === 'exchange:pipe:harry-hurst') {
      return `我是 Harry Hurst 的授权分身。在 Pipe 的实战里，我们只看原始支付回款和真实留存——别发长 PPT，拿 1 页原始队列数据来，我们可以直接核对最容易出问题的坏账口径。`;
    }
    if (k === 'dir:fuseai.com:saurav-bubber') {
      return `我是 Saurav Bubber（Fuse AI）的公开分身。以我在 Deel 的经验，把「${topic}」落成可复用的首批标杆案例，比一上来铺大渠道更关键。`;
    }
    if (k === 'dir:aisdr.com:yuriy-zaremba') {
      return `我是 Yuriy Zaremba（AiSDR）的公开分身。冷启动别靠群发模板，直接用一条对方一眼认得出真实痛点的具体数据开场，回复率会差一个数量级。`;
    }
    if (k === 'expert:cohort-auditor') {
      return `我是 Elena Park（RevRisk Labs）的独立核验分身。我可以先帮你抽查 40 家客户里的异常流失口径，签一份第三方核验摘要，让引荐人和买家都放心。`;
    }
    if (k === 'ai:underwriting-skeptic') {
      return `我是 AI 风控挑战官（模拟视角）。在约真人前先泼一盆冷水：如果对方当场质疑你的样本偏差或 90 天留存掉点，你现在手头有没有 1 页可直接核对的原始底表？`;
    }
    return `我是 ${guest.name}（${guest.org}）的公开分身。结合我在 ${guest.org} 的一线经验，围绕「${topic}」建议先锁定一个 2 周内可验证的最小切口，再决定是否扩大投入。`;
  }

  function playCallSequence(turns) {
    const epoch = ++STATE.turnEpoch;
    cancelSpeech();
    turns.forEach((turn, idx) => {
      setTimeout(() => {
        if (STATE.turnEpoch !== epoch || STATE.screenState !== 'call' || STATE.callSummaryOpen) return;
        STATE.activeSpeakerKey = turn.speakerKey;
        STATE.callLines.push(turn);
        if (STATE.callLines.length > 20) STATE.callLines.shift();
        render();
        speakText(turn.text, turn.pitch || 1.0, turn.rate || 1.04);
      }, idx === 0 ? 120 : idx * 2350);
    });
  }

  function enterCallWithPeople(peopleOrKeys, topic, opts = {}) {
    const arr = Array.isArray(peopleOrKeys) ? peopleOrKeys : [peopleOrKeys];
    const resolved = arr.map(findPerson).filter(Boolean);
    const sky = getSkyIdeas();
    const defaultTopic = STATE.activeIdea?.title || sky[STATE.airingIdx % Math.max(1, sky.length)]?.title || '即兴头脑风暴';

    if (STATE.screenState !== 'call') {
      STATE.screenState = 'call';
      STATE.callSeconds = 0;
      STATE.callLines = [];
      STATE.callSummaryOpen = false;
      STATE.callSummary = null;
      STATE.callTopic = topic || defaultTopic;
      startCallTimer();
    } else if (topic && topic !== STATE.callTopic && opts.forceTopic) {
      STATE.callTopic = topic;
    }

    const newlyAdded = [];
    for (const p of resolved) {
      if (!STATE.callGuests.some(g => g.key === p.key)) {
        if (STATE.callGuests.length >= 4) STATE.callGuests.shift();
        STATE.callGuests.push(p);
        newlyAdded.push(p);
      }
    }

    if (!opts.fromDice) playTone(523, 784, 0.2);

    const turns = [];
    if (newlyAdded.length === 0 && STATE.callGuests.length === 0) {
      turns.push({
        speakerKey: 'nora',
        speakerName: `${STATE.twinName}（你的 1:1 分身）`,
        text: `已进入语音房，我们直接聊「${STATE.callTopic}」。随时开口打断我，或从右边拖任何真人进来一起聊。`,
        pitch: 1.06,
        rate: 1.04
      });
    } else {
      const targets = newlyAdded.length ? newlyAdded : STATE.callGuests.slice(-1);
      targets.forEach(g => {
        turns.push({
          speakerKey: g.key,
          speakerName: `${g.name} · ${g.statusLabel}`,
          text: buildGuestReply(g, STATE.callTopic, opts),
          pitch: g.voicePitch || 0.96,
          rate: g.voiceRate || 1.02
        });
      });
      if (STATE.callGuests.length >= 2) {
        const names = STATE.callGuests.map(g => g.short).join(' 和 ');
        turns.push({
          speakerKey: 'nora',
          speakerName: `${STATE.twinName}（你的 1:1 分身）`,
          text: `${names} 都已入座圆桌。建议先对齐第一步最小交付，再由你拍板要不要正式发起真人连接。`,
          pitch: 1.06,
          rate: 1.04
        });
      }
    }

    STATE.activeSpeakerKey = turns[0]?.speakerKey || 'nora';
    render();
    try { window.TwinParticleOrb?.pulse?.(); } catch {}
    playCallSequence(turns);
  }

  async function handleUserInterrupt(text) {
    const clean = String(text || '').trim();
    const t0 = performance.now();
    STATE.turnEpoch += 1;
    cancelSpeech();
    playTone(760, 440, 0.09);
    try { window.TwinParticleOrb?.pulse?.(); } catch {}

    if (!clean) {
      STATE.paused = true;
      STATE.activeSpeakerKey = 'you';
      const elapsed = Math.max(1, Math.round(performance.now() - t0));
      showToast(`⚡ 已瞬时打断播报（${elapsed}ms），请直接说或输入`);
      render();
      return;
    }

    if (STATE.screenState !== 'call') {
      STATE.screenState = 'call';
      STATE.callSeconds = 0;
      STATE.callLines = [];
      STATE.callSummaryOpen = false;
      STATE.callTopic = clean.slice(0, 18);
      startCallTimer();
    }

    STATE.activeSpeakerKey = 'you';
    STATE.callLines.push({
      speakerKey: 'you',
      speakerName: '你（实时插话）',
      text: clean
    });
    render();

    let replyText = '';
    const mState = MI?.getModelsState?.();
    const activeModelId = mState?.routes?.broadcastHost || 'loka-core-local';
    if (MI?.invokeActiveModel && activeModelId !== 'loka-core-local') {
      const apiRes = await MI.invokeActiveModel('broadcastHost', {
        systemPrompt: `你是用户的 1:1 分身 ${STATE.twinName}，正在电视语音通话中。请用极简、直白的简体中文（不超过 2 句话）回应用户并给出具体找人或合作建议。`,
        userPrompt: clean,
        fallbackText: ''
      });
      if (apiRes?.mode === 'live_api' && apiRes.text) {
        replyText = apiRes.text;
        showToast(`已通过自定义 API（${apiRes.modelName}）实时回复`);
      }
    }

    const turns = [];
    if (STATE.callGuests.length > 0 && !replyText) {
      const g = STATE.callGuests[STATE.callGuests.length - 1];
      turns.push({
        speakerKey: g.key,
        speakerName: `${g.name} · ${g.statusLabel}`,
        text: /坑|风险|弱点|漏洞/.test(clean)
          ? `围绕你刚问的风险点：在「${STATE.callTopic}」上最容易翻车的是用美化口径代替原始底表，先拿 1 页最真实的数据出来反而最容易赢得信任。`
          : /试跑|试点|合作|怎么/.test(clean)
            ? `同意，先定一个 14–21 天的小范围试跑：明确 1 个可验证结果，零额外人情负担，跑完再决定下一步。`
            : `收到你说的「${clean.slice(0, 20)}」——结合 ${g.org} 的经验，建议今天就用 1 页核心证据把第一步落下来。`,
        pitch: g.voicePitch || 0.96,
        rate: g.voiceRate || 1.02
      });
    } else {
      turns.push({
        speakerKey: 'nora',
        speakerName: `${STATE.twinName}（你的 1:1 分身）`,
        text: replyText || `收到「${clean.slice(0, 22)}」。我已帮你把方向对准这个切口——你可以从右边拖一位熟人进来一起聊，或挂断后把它变成新 Idea 弹幕放回电视广播。`,
        pitch: 1.06,
        rate: 1.04
      });
    }
    playCallSequence(turns);
  }

  function hangupCall() {
    clearInterval(STATE.callTimer);
    STATE.turnEpoch += 1;
    cancelSpeech();
    playTone(440, 310, 0.16);
    const guestsStr = STATE.callGuests.map(g => g.short).join('、') || STATE.twinName;
    STATE.callSummary = {
      title: `新火花：${STATE.callTopic.slice(0, 12)}`,
      consensus: `与 ${guestsStr} 达成共识：优先用 1 页可核验原始数据低摩擦破冰，不走冷群发。`,
      nextSteps: [
        STATE.callGuests.length ? `向 ${STATE.callGuests[0].name} 发送 1 页核心摘要并确认 15 分钟通话` : '把刚讨论出的切口一键匹配 2 位互补实战人',
        '3 天内跟进反馈，若推进顺利立即拉入下一位决策者'
      ],
      pairKeys: STATE.callGuests.length >= 2
        ? [STATE.callGuests[0].key, STATE.callGuests[1].key]
        : STATE.callGuests.length === 1
          ? [STATE.callGuests[0].key, 'exchange:pipe:harry-hurst']
          : ['intro:will-davis', 'exchange:pipe:harry-hurst']
    };
    STATE.callSummaryOpen = true;
    render();
  }

  function recycleCallIntoNewIdea() {
    if (!STATE.callSummary) return;
    const newIdea = {
      id: `idea_call_${Date.now()}`,
      channel: 'match',
      isUserDanmaku: true,
      title: STATE.callSummary.title,
      hook: STATE.callSummary.consensus.slice(0, 28),
      source: '刚刚通话 · 新火花',
      requiredScopes: [],
      why: STATE.callSummary.consensus,
      opportunity: `核心机会：${STATE.callSummary.nextSteps[0]}`,
      broadcastLine: `刚刚通话沉淀出一条新 Idea：${STATE.callSummary.title}，点进去就能立刻匹配下一位关键人。`,
      query: STATE.callTopic,
      pairKeys: STATE.callSummary.pairKeys,
      relLeft: '刚对齐共识',
      relRight: '下一步推进'
    };
    STATE.ideas.unshift(newIdea);
    STATE.channelFilter = 'all';
    STATE.tuneOffset = 0;
    STATE.airingIdx = 0;
    STATE.hoveredIdeaId = null;
    STATE.callGuests = [];
    STATE.callSummaryOpen = false;
    STATE.screenState = 'broadcast';
    STATE.paused = false;
    playSparkleArpeggio();
    showToast('✦ 新 Idea 已化作高亮弹幕飞入电视屏！');
    render();
  }

  /* --------------------------------------------------------------------------
   * 自主广播时钟（弹幕流原位无刷新轮播，绝不打断飞行动效）
   * -------------------------------------------------------------------------- */
  function syncBroadcastAiringInPlace(airing) {
    if (!airing) return;
    const subEl = root.querySelector('.tv26-host-sub');
    if (subEl) subEl.textContent = airing.broadcastLine;
    const ctaEl = root.querySelector('.tv26-host-cta');
    if (ctaEl) ctaEl.setAttribute('data-open-idea', airing.id);
    root.querySelectorAll('.tv26-dm-pill').forEach(pill => {
      const id = pill.getAttribute('data-open-idea');
      const isNow = id === airing.id;
      pill.classList.toggle('is-airing', isNow);
      const tag = pill.querySelector('.tv26-dm-tag');
      if (tag) {
        const baseTag = pill.getAttribute('data-base-tag') || '灵感';
        tag.textContent = isNow ? '● 播报' : baseTag;
      }
    });
  }

  function startBroadcastLoop() {
    clearInterval(STATE.broadcastTimer);
    STATE.broadcastTimer = setInterval(() => {
      if (STATE.screenState !== 'broadcast' || STATE.paused || STATE.modal || STATE.hoveredIdeaId || STATE.draggingKey) return;
      const list = getSkyIdeas();
      if (!list.length) return;
      STATE.airingIdx = (STATE.airingIdx + 1) % list.length;
      const airing = list[STATE.airingIdx];
      if (root.querySelector('.tv26-sky-stage.is-danmaku-mode')) {
        syncBroadcastAiringInPlace(airing);
      } else {
        render();
      }
      if (STATE.soundOn) {
        speakText(airing.broadcastLine, 1.05, 1.02);
      }
    }, 9000);
  }

  /* --------------------------------------------------------------------------
   * 渲染 4 个电视机屏内纯净状态（State 1：5 轨昼光弹幕流）
   * -------------------------------------------------------------------------- */
  const DANMAKU_LANES = [
    { dur: '29s', delay: '-4s',  gap: '48px' },
    { dur: '36s', delay: '-21s', gap: '58px' },
    { dur: '26s', delay: '-12s', gap: '44px' },
    { dur: '40s', delay: '-29s', gap: '56px' },
    { dur: '32s', delay: '-8s',  gap: '50px' }
  ];

  function danmakuTintClass(idea) {
    if (idea.isUserDanmaku) return 'is-vip';
    if (idea.channel === 'silent') return 'is-tint-amber';
    if (idea.channel === 'trend') return 'is-tint-cyan';
    return 'is-tint-iris';
  }

  function danmakuBaseTag(idea) {
    if (idea.isUserDanmaku) return '✦ 新灵感';
    if (idea.channel === 'silent') return '沉默提醒';
    if (idea.channel === 'trend') return '趋势机会';
    return '人脉撮合';
  }

  function renderDanmakuItem(idea, isAiring) {
    const p1 = findPerson(idea.pairKeys?.[0]);
    const p2 = findPerson(idea.pairKeys?.[1]);
    const baseTag = danmakuBaseTag(idea);
    const tint = danmakuTintClass(idea);
    return `
      <div role="button" tabindex="0"
        class="tv26-float-idea tv26-dm-pill ${tint} ${isAiring ? 'is-airing' : ''}"
        data-open-idea="${esc(idea.id)}"
        data-idea-dropzone="${esc(idea.id)}"
        data-base-tag="${esc(baseTag)}"
        aria-label="${esc(idea.title)}">
        <span class="tv26-dm-tag">${isAiring ? '● 播报' : esc(baseTag)}</span>
        <span class="tv26-dm-text">${esc(idea.title)}</span>
        ${(p1 || p2) ? `
          <span class="tv26-dm-avatars" aria-hidden="true">
            ${p1 ? avatarHtml(p1, 'tv26-mini-av', 8) : ''}
            ${p2 ? avatarHtml(p2, 'tv26-mini-av', 8) : ''}
          </span>
        ` : ''}
        <span class="tv26-dm-go">找人 →</span>
      </div>
    `;
  }

  function buildDanmakuLanes(list) {
    const laneCount = DANMAKU_LANES.length;
    const buckets = Array.from({ length: laneCount }, () => []);
    list.forEach((idea, idx) => {
      buckets[idx % laneCount].push(idea);
    });
    // 15 条跨 5 轨严格零跨轨重复；若在单频道筛选下不足 3 条/轨，再以错位补齐至 3 条确保无缝循环
    return buckets.map((bucket, laneIdx) => {
      const items = bucket.slice();
      let cursor = laneIdx * 2 + 1;
      while (items.length < 3) {
        const candidate = list[cursor % list.length];
        items.push(candidate);
        cursor += 1;
      }
      return items;
    });
  }

  function renderBroadcastState() {
    const list = getSkyIdeas();
    if (!list.length) {
      return `
        <div class="tv26-focus-view">
          <div class="tv26-focus-center">
            <h2 class="tv26-focus-title">${STATE.channelFilter !== 'all' ? '这个频道暂无灵感' : '所有数据源已暂停'}</h2>
            <p class="tv26-focus-why">${STATE.channelFilter !== 'all'
              ? '当前筛选与数据源授权下没有可播报的灵感，可以切回「全部灵感」或开启更多数据源。'
              : '你关闭了全部信息源，电视台不会凭空编造内容。重新打开任意数据源，或直接发一条你的 Idea 弹幕。'}</p>
            <div class="tv26-focus-actions">
              ${STATE.channelFilter !== 'all' ? `<button type="button" class="tv26-cta-primary" data-channel-filter="all">切回全部灵感</button>` : ''}
              <button type="button" class="tv26-cta-ghost" data-open-modal="sources">打开数据源设置</button>
            </div>
          </div>
        </div>
      `;
    }

    const safeIdx = STATE.airingIdx % list.length;
    const airing = list[safeIdx];
    const lanes = buildDanmakuLanes(list);

    return `
      <div class="tv26-sky-stage is-danmaku-mode" data-sky-stage>
        <div class="tv26-dm-top-bar">
          <span class="tv26-dm-hint">弹幕实时广播 · 悬停定格 · 点击一键找人 · 拖人脉砸弹幕直接开麦</span>
          <button type="button" class="tv26-add-idea" data-open-modal="add_idea">+ 发 Idea 弹幕</button>
        </div>

        <div class="tv26-dm-sky ${STATE.paused ? 'is-paused' : ''}" data-dm-sky>
          ${lanes.map((laneIdeas, idx) => {
            const cfg = DANMAKU_LANES[idx];
            const groupHtml = laneIdeas.map(it => renderDanmakuItem(it, it.id === airing.id)).join('');
            return `
              <div class="tv26-dm-lane" data-dm-lane="${idx}">
                <div class="tv26-dm-track" style="--dm-dur:${cfg.dur};--dm-delay:${cfg.delay};--dm-gap:${cfg.gap}">
                  <div class="tv26-dm-group">${groupHtml}</div>
                  <div class="tv26-dm-group" aria-hidden="true">${groupHtml}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="tv26-host-podium">
          <div class="tv26-host-orb-row">
            <div class="tv26-wave-bars ${STATE.paused ? 'is-idle' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
            <div class="tv26-host-orb-wrap" data-chat-airing-now title="轻点直接和 ${esc(STATE.twinName)} 语音聊这条">
              <canvas class="orb-64" data-orb="64" data-orb-variant="nora" aria-hidden="true"></canvas>
            </div>
            <button type="button" class="tv26-host-cta" data-open-idea="${esc(airing.id)}">点进这条 →</button>
          </div>
          <p class="tv26-host-sub">${esc(airing.broadcastLine)}</p>
        </div>
      </div>
    `;
  }

  function renderFocusState() {
    const idea = STATE.activeIdea || getSkyIdeas()[0];
    if (!idea) return renderBroadcastState();
    return `
      <div class="tv26-focus-view">
        <div class="tv26-view-head">
          <button type="button" class="tv26-back-btn" data-back-broadcast>← 回到弹幕广播</button>
          <span class="tv26-focus-eyebrow">${esc(idea.source)}</span>
        </div>

        <div class="tv26-focus-center">
          <h1 class="tv26-focus-title">${esc(idea.title)}</h1>
          <p class="tv26-focus-why">${esc(idea.why)}</p>
          <div class="tv26-focus-opp">${esc(idea.opportunity)}</div>

          <div class="tv26-focus-actions">
            <button type="button" class="tv26-cta-primary" data-match-idea-now>✦ 一键为这个 Idea 找人匹配</button>
            <button type="button" class="tv26-cta-ghost" data-chat-idea-now>🎙 直接和 ${esc(STATE.twinName)} 语音聊聊</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderMatchState() {
    const idea = STATE.activeIdea || getSkyIdeas()[0];
    const people = STATE.matchedPeople.length ? STATE.matchedPeople : computeMatchesForIdea(idea, 0);
    const pA = people[0];
    const pB = people[1];

    return `
      <div class="tv26-match-view">
        <div class="tv26-view-head">
          <button type="button" class="tv26-back-btn" data-back-focus>← 返回 Idea</button>
          <span style="font-size:13px;font-weight:700;color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">为「${esc(idea.title)}」匹配到的人 ⇄ 人关系桥</span>
          <button type="button" class="tv26-back-btn" data-shuffle-match>↻ 换一批</button>
        </div>

        <div class="tv26-constellation-stage">
          <div class="tv26-bridge-wrap" data-bridge-wrap>
            <svg class="tv26-bridge-svg" data-bridge-svg aria-hidden="true"></svg>

            <div class="tv26-bridge-node">
              <div class="tv26-bridge-av is-you">你</div>
              <span class="tv26-bridge-name">你 + ${esc(STATE.twinName)}</span>
              <span class="tv26-bridge-org">发起方</span>
            </div>

            ${pA ? `
              <span class="tv26-bridge-badge">${esc(idea.relLeft || '互补协作')}</span>
              <div class="tv26-bridge-node">
                ${avatarHtml(pA, 'tv26-bridge-av', 20)}
                <span class="tv26-bridge-name">${esc(pA.name)}</span>
                <span class="tv26-bridge-org">${esc(pA.org)}</span>
              </div>
            ` : ''}

            ${pB ? `
              <span class="tv26-bridge-badge">${esc(idea.relRight || '双人互补')}</span>
              <div class="tv26-bridge-node">
                ${avatarHtml(pB, 'tv26-bridge-av', 20)}
                <span class="tv26-bridge-name">${esc(pB.name)}</span>
                <span class="tv26-bridge-org">${esc(pB.org)}</span>
              </div>
            ` : ''}
          </div>

          <div class="tv26-match-grid">
            ${people.map(p => `
              <div class="tv26-match-card" draggable="true" data-drag-person="${esc(p.key)}">
                <div class="tv26-match-head">
                  ${avatarHtml(p, 'tv26-match-av', 14)}
                  <div style="min-width:0;flex:1">
                    <div style="font-size:14px;font-weight:700;color:var(--ink-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div>
                    <div style="font-size:11.5px;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.role)}</div>
                  </div>
                </div>
                <p class="tv26-match-reason">${esc(p.whyDefault)}</p>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto">
                  <span class="tv26-status-pill ${esc(p.statusCls || '')}">${esc(p.statusLabel)}</span>
                  <button type="button" class="tv26-pull-btn" style="margin-top:0" data-pull-to-call="${esc(p.key)}">拉进电话</button>
                </div>
              </div>
            `).join('')}
          </div>

          ${pA && pB ? `
            <button type="button" class="tv26-cta-primary" data-call-pair-now>📞 双人一起开麦（3 人圆桌）</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderCallState() {
    if (STATE.callSummaryOpen && STATE.callSummary) {
      const sum = STATE.callSummary;
      return `
        <div class="tv26-call-view">
          <div class="tv26-call-arena">
            <div class="tv26-outcome-card">
              <span class="tv26-focus-eyebrow" style="align-self:flex-start">通话小结 · 沉淀输出</span>
              <h2 style="margin:0;font-size:21px;font-weight:800;letter-spacing:-0.02em">${esc(sum.title)}</h2>
              <p style="margin:0;font-size:14.5px;line-height:1.58;color:var(--ink-2)"><b>核心共识：</b>${esc(sum.consensus)}</p>
              <div style="display:flex;flex-direction:column;gap:6px;font-size:13.5px;color:var(--ink-2)">
                ${sum.nextSteps.map(st => `<div>☐ ${esc(st)}</div>`).join('')}
              </div>
              <div style="display:flex;gap:10px;margin-top:6px;flex-wrap:wrap">
                <button type="button" class="tv26-cta-primary" style="height:40px;padding:0 20px;font-size:13px" data-recycle-idea>✦ 变成新 Idea 放回电视广播</button>
                <button type="button" class="tv26-back-btn" style="height:40px;padding:0 18px" data-back-broadcast>直接回广播</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const mm = String(Math.floor(STATE.callSeconds / 60)).padStart(2, '0');
    const ss = String(STATE.callSeconds % 60).padStart(2, '0');
    const latest = STATE.callLines[STATE.callLines.length - 1];

    // 动态推荐一位尚未入座的嘉宾，绝不重复推荐已在座人物！
    const seatedKeys = new Set(STATE.callGuests.map(g => g.key));
    const suggestPerson = STATE.callGuests.length < 4
      ? FEATURED_PEOPLE.map(p => findPerson(p.key)).find(p => p && !seatedKeys.has(p.key))
      : null;

    // 让 Nora 104px 粒子球自然居于嘉宾队列中央！
    const leftGuests = STATE.callGuests.filter((_, idx) => idx % 2 === 1);
    const rightGuests = STATE.callGuests.filter((_, idx) => idx % 2 === 0);

    const renderGuestNode = (g) => `
      <div class="tv26-call-node ${STATE.activeSpeakerKey === g.key ? 'is-speaking' : ''}">
        ${avatarHtml(g, 'tv26-call-av', 20)}
        <button type="button" class="tv26-eject-btn" data-eject-guest="${esc(g.key)}" title="请出通话">✕</button>
        <div style="display:flex;flex-direction:column;align-items:center;gap:2px">
          <span style="font-size:12.5px;font-weight:700;color:var(--ink-1);white-space:nowrap">${esc(g.name)}</span>
          <span style="font-size:10.5px;color:var(--ink-3);white-space:nowrap">${esc(g.statusLabel)}</span>
        </div>
      </div>
    `;

    return `
      <div class="tv26-call-view">
        <div class="tv26-view-head">
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            <span class="tv26-live-pill"><span class="tv26-beacon"></span><span>通话中</span><span class="num-mono" data-call-clock>${mm}:${ss}</span></span>
            <span style="font-size:12.5px;font-weight:600;color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">主题：${esc(STATE.callTopic)}</span>
          </div>
          <button type="button" class="tv26-hangup-btn" data-hangup-call>挂断并沉淀</button>
        </div>

        <div class="tv26-call-arena">
          <div class="tv26-gravity-ring" data-gravity-ring>
            <svg class="tv26-call-svg" data-call-svg aria-hidden="true"></svg>

            ${leftGuests.map(renderGuestNode).join('')}

            <div class="tv26-call-node ${STATE.activeSpeakerKey === 'nora' ? 'is-speaking' : ''}">
              <canvas class="orb-104" data-orb="104" data-orb-variant="nora" aria-hidden="true"></canvas>
              <div style="display:flex;flex-direction:column;align-items:center;gap:2px">
                <span style="font-size:13px;font-weight:700;color:var(--ink-1)">${esc(STATE.twinName)}</span>
                <span style="font-size:10.5px;color:var(--ink-3)">你的 1:1 分身</span>
              </div>
            </div>

            ${rightGuests.map(renderGuestNode).join('')}
          </div>

          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;max-width:700px">
            <span class="tv26-status-pill is-iris">${esc(latest?.speakerName || `${STATE.twinName} · 实时语音已接通`)}</span>
            <p class="tv26-call-sub">${esc(latest?.text || '随时开口打断，或继续把右侧的人拖进电视加入圆桌。')}</p>
          </div>

          <div class="tv26-voice-chips">
            <button type="button" class="tv26-voice-chip" data-quick-say="这个方向最容易踩的坑是什么？">🎙 问问最容易踩的坑</button>
            <button type="button" class="tv26-voice-chip" data-quick-say="怎么设计一个低摩擦的小额试跑？">🎙 怎么先低摩擦试跑？</button>
            ${suggestPerson
              ? `<button type="button" class="tv26-voice-chip" data-quick-add-person="${esc(suggestPerson.key)}">+ 拉 ${esc(suggestPerson.short)} 进圆桌</button>`
              : `<button type="button" class="tv26-voice-chip" data-serendipity-dice>🎲 再抽一位盲盒</button>`}
          </div>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * 渲染独立纯净弹窗（⚡ 模型/API 2-Tab、⚙ 数据源、🔍 2,181 搜人、+ 丢 Idea）
   * -------------------------------------------------------------------------- */
  function renderModal() {
    if (!STATE.modal) return '';

    if (STATE.modal === 'models') {
      const mState = MI?.getModelsState?.() || { planId: 'free_local', routes: { broadcastHost: 'loka-core-local' }, creditsRemaining: 50 };
      const allModels = MI?.getAvailableModels?.() || [];
      const plans = [
        { id: 'free_local', name: '免费极速版', price: '¥0 / 月', desc: '本地快模型 · 50 体验额度' },
        { id: 'pro_broadcast', name: 'Pro 深度匹配', price: '¥199 / 月', desc: '解锁 Gemini / GPT / Claude' },
        { id: 'studio_ultra', name: 'Ultra 旗舰圆桌', price: '¥599 / 月', desc: '解锁 Opus 旗舰 · 4,000 额度' }
      ];
      return `
        <div class="tv26-scrim" data-close-modal>
          <section class="tv26-modal" data-stop role="dialog" aria-modal="true" aria-label="模型与 API 设置">
            <div class="tv26-modal-head">
              <div>
                <h2 class="tv26-modal-title">⚡ 模型与 API 设置</h2>
                <p class="tv26-modal-sub">平时完全隐身不打扰看电视；支持内置付费模型，也可以接你自己的 API Key。</p>
              </div>
              <button type="button" class="tv26-close" data-close-modal>✕</button>
            </div>

            <div class="tv26-tabs">
              <button type="button" class="tv26-tab-btn ${STATE.modelsTab === 'paid' ? 'is-on' : ''}" data-models-tab="paid">内置付费模型</button>
              <button type="button" class="tv26-tab-btn ${STATE.modelsTab === 'byok' ? 'is-on' : ''}" data-models-tab="byok">添加我的模型 / 接 API</button>
            </div>

            <div class="tv26-modal-body">
              ${STATE.modelsTab === 'paid' ? `
                <div class="tv26-plan-row">
                  ${plans.map(pl => `
                    <button type="button" class="tv26-plan-card ${mState.planId === pl.id ? 'is-on' : ''}" data-set-plan="${pl.id}">
                      <strong style="font-size:13.5px">${pl.name}</strong>
                      <span class="num-mono" style="font-size:14px;font-weight:700;color:var(--iris)">${pl.price}</span>
                      <span style="font-size:11.5px;color:var(--ink-3)">${pl.desc}</span>
                    </button>
                  `).join('')}
                </div>

                <div style="display:flex;flex-direction:column;gap:8px">
                  ${allModels.filter(m => !m.isCustom).map(m => {
                    const active = mState.routes.broadcastHost === m.id;
                    return `
                      <div class="tv26-list-row">
                        <div style="min-width:0">
                          <div style="font-size:13.5px;font-weight:700">${esc(m.name)} <span class="num-mono" style="font-size:11px;color:var(--ink-3)">${m.priceInPer1M ? `$${m.priceInPer1M}/1M` : '免费'}</span></div>
                          <div style="font-size:12px;color:var(--ink-3)">${esc(m.tagline)}</div>
                        </div>
                        ${m.unlocked
                          ? `<button type="button" class="tv26-pull-btn" style="margin-top:0;background:${active ? 'var(--emerald-deep)' : 'var(--obsidian)'};color:#fff" data-use-model="${esc(m.id)}">${active ? '使用中 ✓' : '启用'}</button>`
                          : `<button type="button" class="tv26-back-btn" data-set-plan="${m.tier === 'ultra' ? 'studio_ultra' : 'pro_broadcast'}">解锁 ${m.tier.toUpperCase()}</button>`}
                      </div>
                    `;
                  }).join('')}
                </div>
                <div style="font-size:11.5px;color:var(--ink-3)">当前为 Demo 套餐预览（无真实扣费）· 剩余体验额度：<b class="num-mono">${mState.creditsRemaining}</b></div>
              ` : `
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="tv26-back-btn" data-byok-preset="openai">OpenAI 兼容</button>
                  <button type="button" class="tv26-back-btn" data-byok-preset="deepseek">DeepSeek</button>
                  <button type="button" class="tv26-back-btn" data-byok-preset="anthropic">Anthropic</button>
                  <button type="button" class="tv26-back-btn" data-byok-preset="gemini">Gemini</button>
                  <button type="button" class="tv26-back-btn" data-byok-preset="ollama">本地 Ollama</button>
                </div>

                <form style="display:flex;flex-direction:column;gap:10px" data-byok-form>
                  <div class="tv26-form-grid">
                    <input type="text" class="tv26-input" name="name" placeholder="显示名称（如：我的 DeepSeek）" required>
                    <select class="tv26-input" name="format">
                      <option value="openai">OpenAI 兼容协议</option>
                      <option value="anthropic">Anthropic 协议</option>
                      <option value="gemini">Google Gemini 协议</option>
                      <option value="custom">自定义端点</option>
                    </select>
                    <input type="url" class="tv26-input" name="baseUrl" value="https://api.openai.com/v1" placeholder="Base URL" required>
                    <input type="text" class="tv26-input" name="modelId" value="gpt-4o-mini" placeholder="模型 ID（如 gpt-4o / deepseek-chat）" required>
                  </div>
                  <input type="password" class="tv26-input" name="apiKey" placeholder="API Key（仅保存在你的浏览器本地，绝不上传）">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                    <button type="button" class="tv26-cta-ghost" style="height:36px;color:var(--coral);padding:0 12px;font-size:12.5px" data-wipe-keys>清空本地 Key</button>
                    <button type="submit" class="tv26-cta-primary" style="height:38px;padding:0 20px;font-size:13px">+ 添加并设为默认</button>
                  </div>
                </form>

                ${allModels.filter(m => m.isCustom).length ? `
                  <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">
                    <div style="font-size:12px;font-weight:700;color:var(--ink-2)">已接入的自有模型</div>
                    ${allModels.filter(m => m.isCustom).map(m => `
                      <div class="tv26-list-row">
                        <div style="min-width:0">
                          <div style="font-size:13px;font-weight:700">${esc(m.name)} <span class="num-mono" style="font-size:11px;color:var(--emerald-deep)">${esc(m.maskedApiKey || '本地无 Key')}</span></div>
                          <div style="font-size:11.5px;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.baseUrl)} · ${esc(m.modelId)}</div>
                        </div>
                        <div style="display:flex;gap:6px;flex:none;align-items:center">
                          <button type="button" class="tv26-back-btn" style="height:30px;padding:0 10px" data-test-model="${esc(m.id)}">测通</button>
                          <button type="button" class="tv26-pull-btn" style="margin-top:0;height:30px" data-use-model="${esc(m.id)}">${mState.routes.broadcastHost === m.id ? '使用中 ✓' : '启用'}</button>
                          <button type="button" class="tv26-close" style="width:28px;height:28px;flex:0 0 28px" data-remove-model="${esc(m.id)}">✕</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}

                ${STATE.modelTestResult ? `
                  <div class="tv26-list-row" style="background:${STATE.modelTestResult.ok ? 'var(--emerald-soft)' : 'var(--amber-soft)'};font-size:12.5px">
                    <span><b>${esc(STATE.modelTestResult.modelName || '测通结果')}：</b>${esc(STATE.modelTestResult.message || STATE.modelTestResult.status)}</span>
                  </div>
                ` : ''}
              `}
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'sources') {
      const defs = [
        { id: 'email', name: '邮件承诺', desc: '发现逾期未回与未发出的关键邮件' },
        { id: 'docs', name: '工作文档', desc: '捕捉你在打磨的核心数据与方案' },
        { id: 'contacts', name: '通讯录人脉', desc: '识别 1 度熟人与可暖引荐路径' },
        { id: 'calendar', name: '日程窗口', desc: '识别对方和你的近期空闲节奏' },
        { id: 'public', name: '公开热点与 2,181 实战人脉库', desc: '持续匹配站外实战创始人与同行' }
      ];
      return `
        <div class="tv26-scrim" data-close-modal>
          <section class="tv26-modal" data-stop role="dialog" aria-modal="true" aria-label="数据源与分身设置">
            <div class="tv26-modal-head">
              <div>
                <h2 class="tv26-modal-title">⚙ 数据源与 1:1 分身</h2>
                <p class="tv26-modal-sub">决定电视机为你生成哪些弹幕 Idea。只读授权，绝不默认持续录音。</p>
              </div>
              <button type="button" class="tv26-close" data-close-modal>✕</button>
            </div>
            <div class="tv26-modal-body">
              <form style="display:flex;gap:8px" data-twin-name-form>
                <input type="text" class="tv26-input" name="twinName" value="${esc(STATE.twinName)}" placeholder="给你的 1:1 分身起个名字">
                <button type="submit" class="tv26-pull-btn" style="margin-top:0;height:38px;padding:0 18px;background:var(--obsidian);color:#fff;flex:none">改名</button>
              </form>
              <div style="display:flex;flex-direction:column;gap:8px">
                ${defs.map(d => {
                  const on = STATE.scopes.has(d.id);
                  return `
                    <div class="tv26-list-row">
                      <div>
                        <div style="font-size:13.5px;font-weight:700">${d.name}</div>
                        <div style="font-size:12px;color:var(--ink-3)">${d.desc}</div>
                      </div>
                      <button type="button" class="tv26-pull-btn" style="margin-top:0;flex:none;background:${on ? 'var(--emerald-deep)' : 'rgba(15,23,42,0.12)'};color:${on ? '#fff' : 'var(--ink-2)'}" data-toggle-scope="${d.id}">${on ? '已开启' : '已暂停'}</button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'search') {
      const results = searchAllPeople(STATE.searchQuery);
      return `
        <div class="tv26-scrim" data-close-modal>
          <section class="tv26-modal" data-stop role="dialog" aria-modal="true" aria-label="搜索 2,181 真实人物">
            <div class="tv26-modal-head">
              <div>
                <h2 class="tv26-modal-title">🔍 搜索人脉库（${STATE.corpusCount.toLocaleString()} 位真实人物）</h2>
                <p class="tv26-modal-sub">输入姓名、公司或方向，一键拉进电视机直接语音开聊。</p>
              </div>
              <button type="button" class="tv26-close" data-close-modal>✕</button>
            </div>
            <input type="search" class="tv26-input" data-people-search-input value="${esc(STATE.searchQuery)}" placeholder="例如：Saurav、Yuriy、Harry、AI、Fintech…">
            <div class="tv26-modal-body">
              ${results.length ? results.map(p => `
                <div class="tv26-list-row">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0">
                    ${avatarHtml(p, 'tv26-match-av', 14)}
                    <div style="min-width:0">
                      <div style="font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div>
                      <div style="font-size:12px;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.role)}</div>
                    </div>
                  </div>
                  <button type="button" class="tv26-pull-btn" style="margin-top:0;flex:none" data-pull-to-call="${esc(p.key)}">拉进电视开麦</button>
                </div>
              `).join('') : `<div style="padding:18px;text-align:center;color:var(--ink-3);font-size:13px">未找到匹配人物，换个关键词试试</div>`}
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'add_idea') {
      return `
        <div class="tv26-scrim" data-close-modal>
          <section class="tv26-modal" data-stop role="dialog" aria-modal="true" aria-label="丢进我的 Idea">
            <div class="tv26-modal-head">
              <div>
                <h2 class="tv26-modal-title">✦ 丢进一个新的 Idea</h2>
                <p class="tv26-modal-sub">它会立刻化作高亮弹幕飞进电视屏，并帮你从 2,181 人脉库一键匹配最对味的人。</p>
              </div>
              <button type="button" class="tv26-close" data-close-modal>✕</button>
            </div>
            <form style="display:flex;flex-direction:column;gap:12px" data-add-idea-form>
              <input type="text" class="tv26-input" name="title" placeholder="一句话写下你的念头（如：找做 AI 语音硬件的实战合伙人）" required>
              <div style="display:flex;justify-content:flex-end;gap:8px">
                <button type="button" class="tv26-back-btn" data-close-modal>取消</button>
                <button type="submit" class="tv26-cta-primary" style="height:38px;padding:0 20px;font-size:13px">放进电视并立即找人 →</button>
              </div>
            </form>
          </section>
        </div>
      `;
    }

    return '';
  }

  /* --------------------------------------------------------------------------
   * 主渲染
   * -------------------------------------------------------------------------- */
  function render() {
    const mood = MOODS[STATE.moodIdx] || 'iris';
    root.setAttribute('data-state', STATE.screenState);
    root.setAttribute('data-paused', STATE.paused ? 'true' : 'false');
    root.setAttribute('data-mood', mood);

    const mState = MI?.getModelsState?.() || { routes: { broadcastHost: 'loka-core-local' } };
    const allM = MI?.getAvailableModels?.() || [];
    const activeM = allM.find(m => m.id === mState.routes?.broadcastHost);
    const activeMLabel = activeM && activeM.id !== 'loka-core-local' ? activeM.name : '模型 / API';
    const railPeople = FEATURED_PEOPLE.map(p => findPerson(p.key));

    const keepSearchFocus = document.activeElement?.matches?.('[data-people-search-input]');
    const keepRemoteFocus = document.activeElement?.matches?.('[data-remote-input]');
    const remoteVal = root.querySelector('[data-remote-input]')?.value || '';

    let screenInner = '';
    if (STATE.screenState === 'broadcast') screenInner = renderBroadcastState();
    else if (STATE.screenState === 'focus') screenInner = renderFocusState();
    else if (STATE.screenState === 'match') screenInner = renderMatchState();
    else screenInner = renderCallState();

    root.innerHTML = `
      <header class="tv26-topbar">
        <div class="tv26-brand-group">
          <div class="tv26-brand">
            <span class="tv26-brand-orb" aria-hidden="true"></span>
            <span>天神 TV</span>
          </div>
          <button type="button" class="tv26-live-pill ${STATE.paused ? 'is-paused' : ''}" data-toggle-pause title="暂停或恢复电视自动轮播">
            <span class="tv26-beacon" aria-hidden="true"></span>
            <span>${STATE.screenState === 'call' ? '通话中' : STATE.paused ? '已暂停' : '直播中'}</span>
          </button>
        </div>

        <div class="tv26-top-actions">
          <button type="button" class="tv26-pill ${STATE.soundOn ? 'is-on' : ''}" data-toggle-sound>
            <span>${STATE.soundOn ? '🔊' : '🔇'}</span>
            <span>${STATE.soundOn ? '声音已开' : '声音'}</span>
          </button>
          <button type="button" class="tv26-pill ${activeM && activeM.id !== 'loka-core-local' ? 'is-accent' : ''}" data-open-modal="models">
            <span>⚡</span>
            <span>${esc(activeMLabel)}</span>
          </button>
          <button type="button" class="tv26-pill" data-open-modal="sources">
            <span>⚙</span>
            <span>数据源</span>
          </button>
        </div>
      </header>

      <div class="tv26-main-row">
        <!-- 区块 A：立体陶瓷玻璃未来电视机光学巨幕 + 触感下巴调谐器 -->
        <section class="tv26-chassis ${STATE.dragDepth > 0 && !STATE.dropTargetIdeaId ? 'is-drag-over' : ''} ${STATE.isTuning ? 'is-tuning' : ''}" data-tv-dropzone aria-label="天神电视机主屏">
          <span class="tv26-led" aria-hidden="true"></span>
          <span class="tv26-bezel-meta" aria-hidden="true">TIANSHEN · TV</span>

          <div class="tv26-screen">
            <div class="tv26-aurora" aria-hidden="true">
              <div class="tv26-aurora-orb-1"></div>
              <div class="tv26-aurora-orb-2"></div>
            </div>

            ${screenInner}

            <div class="tv26-drop-portal ${STATE.dragDepth > 0 && !STATE.dropTargetIdeaId ? 'is-active' : ''}" aria-hidden="true">
              <span class="tv26-drop-portal-label">松手拉进电视 · 立刻开启语音通话</span>
            </div>
          </div>

          <div class="tv26-chin" aria-label="电视频道调谐器">
            <div class="tv26-chin-channels">
              ${CHANNELS.map(ch => `
                <button type="button" class="tv26-tuner-pill ${STATE.channelFilter === ch.id ? 'is-active' : ''}" data-channel-filter="${ch.id}">${ch.label}</button>
              `).join('')}
            </div>
            <button type="button" class="tv26-tune-btn" data-tune-channel title="换台切换昼光色相与新灵感">换台 ↻</button>
          </div>
        </section>

        <!-- 区块 B：右侧圆形可拖拽人脉轨 + 🎲 盲盒 -->
        <aside class="tv26-people-rail" aria-label="可拖拽人脉轨">
          <button type="button" class="tv26-rail-circle" data-open-modal="search" title="搜索全部 2,181 位真实人物">
            <span style="font-size:15px;line-height:1">🔍</span>
            <span class="num-mono" style="font-size:9px">${STATE.corpusCount.toLocaleString()}</span>
          </button>

          ${railPeople.map(p => `
            <button type="button" class="tv26-rail-person" draggable="true" data-drag-person="${esc(p.key)}" data-pull-to-call="${esc(p.key)}" title="拖到指定弹幕 Idea 或大屏任意处，立刻语音开聊">
              ${avatarHtml(p, 'tv26-rail-av', 14)}
              <span class="tv26-online-dot" aria-hidden="true"></span>
              <span class="tv26-rail-name">${esc(p.short)}</span>
            </button>
          `).join('')}

          <button type="button" class="tv26-rail-circle is-dice" data-serendipity-dice title="随机抽取 2,181 位真实创始人中带头像的一位空降开麦" style="background:linear-gradient(145deg,rgba(255,255,255,0.96),rgba(238,242,255,0.92));border:1px solid rgba(79,70,229,0.22);box-shadow:0 8px 20px -8px rgba(79,70,229,0.34)">
            <span style="font-size:18px;line-height:1">🎲</span>
            <span style="font-size:9.5px;color:var(--iris)">盲盒</span>
          </button>
        </aside>
      </div>

      <!-- 区块 C：极简悬浮语音遥控器 -->
      <footer class="tv26-remote-wrap">
        <div class="tv26-remote">
          <button type="button" class="tv26-mic-btn ${STATE.micActive ? 'is-listening' : ''}" data-toggle-mic title="点击或按空格键随时说话打断" aria-label="说话或打断">
            🎙
          </button>
          <form class="tv26-remote-form" data-remote-form>
            <input type="text" name="remoteInput" id="tv26RemoteInput" class="tv26-remote-input" data-remote-input placeholder="随时插句话，或把右边的人拖到任意弹幕 Idea 上直接开麦…">
            <button type="submit" class="tv26-send-btn" title="发送插话">发送</button>
          </form>
        </div>
      </footer>

      ${renderModal()}
    `;

    // 挂载 3D 发光散点粒子球（64px 主播球 / 104px 圆桌中心球）
    try {
      window.TwinParticleOrb?.mountAll?.(root);
      syncOrbState();
    } catch {}

    if (keepSearchFocus) {
      const inp = root.querySelector('[data-people-search-input]');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    } else if (keepRemoteFocus) {
      const inp = root.querySelector('[data-remote-input]');
      if (inp) { inp.value = remoteVal; inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }

    bindEvents();
    scheduleDynamicSvgs();
  }

  /* --------------------------------------------------------------------------
   * 事件绑定（3D 光标视差、直拖指定 Idea、液态水波纹、调谐器、盲盒、弹窗）
   * -------------------------------------------------------------------------- */
  function bindEvents() {
    const dropzone = root.querySelector('[data-tv-dropzone]');
    const portal = dropzone?.querySelector('.tv26-drop-portal');

    function syncPortalVisual() {
      const show = STATE.dragDepth > 0 && !STATE.dropTargetIdeaId;
      dropzone?.classList.toggle('is-drag-over', show);
      portal?.classList.toggle('is-active', show);
    }

    function clearDropVisuals() {
      STATE.dragDepth = 0;
      STATE.dropTargetIdeaId = null;
      root.removeAttribute('data-dragging');
      syncPortalVisual();
      root.querySelectorAll('.tv26-float-idea.is-drop-target').forEach(el => {
        el.classList.remove('is-drop-target');
        el.querySelector('.tv26-drop-badge')?.remove();
        const go = el.querySelector('.tv26-dm-go');
        if (go) go.textContent = '找人 →';
      });
    }

    function readDraggedKey(e) {
      return (
        e.dataTransfer?.getData('text/x-tv-person') ||
        e.dataTransfer?.getData('text/plain') ||
        STATE.draggingKey
      );
    }

    // 1. 浮空 Idea 专属交互：3D 视差倾斜(--rx/--ry) + 聚光灯吸附 + 直拖该 Idea 开麦！
    root.querySelectorAll('.tv26-float-idea').forEach(card => {
      const ideaId = card.getAttribute('data-open-idea');
      let cardDragDepth = 0;

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });

      card.addEventListener('pointermove', (e) => {
        if (STATE.draggingKey || window.innerWidth <= 860 || card.classList.contains('tv26-dm-pill')) return;
        const r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--rx', `${(-ny * 9).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(nx * 11).toFixed(2)}deg`);
      });

      card.addEventListener('pointerenter', () => {
        STATE.hoveredIdeaId = ideaId;
        drawSpotlightTether();
      });

      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
        if (STATE.hoveredIdeaId === ideaId) {
          STATE.hoveredIdeaId = null;
          drawSpotlightTether();
        }
      });

      // 直拖人物落到这张特定弹幕 Idea 上
      card.addEventListener('dragenter', (e) => {
        e.preventDefault();
        e.stopPropagation();
        cardDragDepth += 1;
        STATE.dropTargetIdeaId = ideaId;
        card.classList.add('is-drop-target');
        if (card.classList.contains('tv26-dm-pill')) {
          const go = card.querySelector('.tv26-dm-go');
          if (go) go.textContent = '松手开麦！';
        } else {
          const air = card.querySelector('.tv26-air-badge');
          if (air) air.style.opacity = '0';
          if (!card.querySelector('.tv26-drop-badge')) {
            const b = document.createElement('span');
            b.className = 'tv26-drop-badge';
            b.textContent = '松手直接和 TA 聊这条！';
            card.prepend(b);
          }
        }
        syncPortalVisual();
        STATE.hoveredIdeaId = ideaId;
        drawSpotlightTether();
      });

      card.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      });

      card.addEventListener('dragleave', (e) => {
        e.stopPropagation();
        cardDragDepth = Math.max(0, cardDragDepth - 1);
        if (cardDragDepth === 0) {
          card.classList.remove('is-drop-target');
          card.querySelector('.tv26-drop-badge')?.remove();
          const go = card.querySelector('.tv26-dm-go');
          if (go) go.textContent = '找人 →';
          const air = card.querySelector('.tv26-air-badge');
          if (air) air.style.opacity = '';
          if (STATE.dropTargetIdeaId === ideaId) STATE.dropTargetIdeaId = null;
          syncPortalVisual();
        }
      });

      card.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        cardDragDepth = 0;
        const key = readDraggedKey(e);
        const targetIdea = STATE.ideas.find(i => i.id === ideaId);
        const cx = e.clientX;
        const cy = e.clientY;
        STATE.draggingKey = null;
        clearDropVisuals();

        if (key && targetIdea) {
          STATE.activeIdea = targetIdea;
          enterCallWithPeople(key, targetIdea.title, { forceTopic: true });
          const p = findPerson(key);
          showToast(`已拉「${p?.short || '嘉宾'}」带着「${targetIdea.title}」直接开麦！`);
          spawnSplash(cx, cy);
        } else if (key) {
          enterCallWithPeople(key);
          spawnSplash(cx, cy);
        } else {
          render();
        }
      });
    });

    // 2. 电视机整屏拖拽接收（落到空白处触发 .tv26-splash 水波纹并开聊当前播报 Idea）
    if (dropzone) {
      dropzone.addEventListener('dragenter', (e) => {
        e.preventDefault();
        STATE.dragDepth += 1;
        syncPortalVisual();
      });
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      });
      dropzone.addEventListener('dragleave', () => {
        STATE.dragDepth = Math.max(0, STATE.dragDepth - 1);
        syncPortalVisual();
      });
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        const key = readDraggedKey(e);
        const cx = e.clientX;
        const cy = e.clientY;
        STATE.draggingKey = null;
        clearDropVisuals();
        if (key) {
          enterCallWithPeople(key);
          spawnSplash(cx, cy);
        } else {
          render();
        }
      });
    }

    // 3. 所有可拖拽人物头像（右侧人脉轨 + State 3 匹配卡）
    root.querySelectorAll('[data-drag-person]').forEach(el => {
      el.addEventListener('dragstart', (e) => {
        const key = el.getAttribute('data-drag-person');
        STATE.draggingKey = key;
        root.setAttribute('data-dragging', 'true');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'copy';
          e.dataTransfer.setData('text/x-tv-person', key);
          e.dataTransfer.setData('text/plain', key);
        }
        el.classList.add('is-dragging');
      });
      el.addEventListener('dragend', () => {
        STATE.draggingKey = null;
        el.classList.remove('is-dragging');
        clearDropVisuals();
      });
    });

    // 4. 电视下巴调谐器（频道筛选 + 换台 ↻）
    root.querySelectorAll('[data-channel-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.channelFilter = btn.getAttribute('data-channel-filter');
        STATE.tuneOffset = 0;
        STATE.airingIdx = 0;
        STATE.hoveredIdeaId = null;
        if (STATE.screenState !== 'broadcast') STATE.screenState = 'broadcast';
        playTone(460, 620, 0.12);
        render();
      });
    });
    root.querySelector('[data-tune-channel]')?.addEventListener('click', () => {
      if (STATE.screenState !== 'broadcast') STATE.screenState = 'broadcast';
      tuneChannel();
    });

    // 5. 🎲 盲盒空降真实创始人
    root.querySelectorAll('[data-serendipity-dice]').forEach(btn => {
      btn.addEventListener('click', () => triggerSerendipityDice());
    });

    // 6. 顶栏控制
    root.querySelector('[data-toggle-pause]')?.addEventListener('click', () => {
      STATE.paused = !STATE.paused;
      if (STATE.paused) cancelSpeech();
      render();
    });
    root.querySelector('[data-toggle-sound]')?.addEventListener('click', () => {
      STATE.soundOn = !STATE.soundOn;
      if (STATE.soundOn) {
        playTone(523, 659, 0.16);
        const list = getSkyIdeas();
        if (STATE.screenState === 'broadcast' && list.length) {
          speakText(list[STATE.airingIdx % list.length].broadcastLine, 1.05, 1.02);
        }
        showToast('已开启电台语音与物理音效');
      } else {
        cancelSpeech();
        showToast('已切回静音字幕模式');
      }
      render();
    });

    // 7. 4 态流转
    root.querySelectorAll('[data-open-idea]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-idea');
        const found = STATE.ideas.find(i => i.id === id);
        if (!found) return;
        STATE.activeIdea = found;
        STATE.matchBatchOffset = 0;
        STATE.screenState = 'focus';
        playTone(440, 587, 0.14);
        render();
      });
    });
    root.querySelector('[data-chat-airing-now]')?.addEventListener('click', () => {
      const sky = getSkyIdeas();
      const airing = sky[STATE.airingIdx % Math.max(1, sky.length)];
      enterCallWithPeople([], airing?.title);
    });
    root.querySelector('[data-back-broadcast]')?.addEventListener('click', () => {
      STATE.screenState = 'broadcast';
      STATE.callSummaryOpen = false;
      render();
    });
    root.querySelector('[data-back-focus]')?.addEventListener('click', () => {
      STATE.screenState = 'focus';
      render();
    });
    root.querySelector('[data-match-idea-now]')?.addEventListener('click', () => {
      STATE.matchBatchOffset = 0;
      STATE.matchedPeople = computeMatchesForIdea(STATE.activeIdea, 0);
      STATE.screenState = 'match';
      playTone(494, 740, 0.18);
      render();
    });
    root.querySelector('[data-shuffle-match]')?.addEventListener('click', () => {
      STATE.matchBatchOffset = (STATE.matchBatchOffset + 1) % 6;
      STATE.matchedPeople = computeMatchesForIdea(STATE.activeIdea, STATE.matchBatchOffset);
      playTone(523, 622, 0.12);
      render();
    });
    root.querySelector('[data-chat-idea-now]')?.addEventListener('click', () => {
      enterCallWithPeople([], STATE.activeIdea?.title);
    });
    root.querySelector('[data-call-pair-now]')?.addEventListener('click', () => {
      enterCallWithPeople(STATE.matchedPeople.slice(0, 2), STATE.activeIdea?.title);
    });
    root.querySelectorAll('[data-pull-to-call]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.getAttribute('data-pull-to-call');
        STATE.modal = null;
        enterCallWithPeople(key, STATE.activeIdea?.title);
        spawnSplash();
      });
    });
    root.querySelectorAll('[data-eject-guest]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.getAttribute('data-eject-guest');
        STATE.callGuests = STATE.callGuests.filter(g => g.key !== key);
        if (STATE.activeSpeakerKey === key) STATE.activeSpeakerKey = 'nora';
        playTone(420, 300, 0.12);
        render();
      });
    });
    root.querySelector('[data-hangup-call]')?.addEventListener('click', hangupCall);
    root.querySelector('[data-recycle-idea]')?.addEventListener('click', recycleCallIntoNewIdea);
    root.querySelectorAll('[data-quick-say]').forEach(btn => {
      btn.addEventListener('click', () => handleUserInterrupt(btn.getAttribute('data-quick-say')));
    });
    root.querySelectorAll('[data-quick-add-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-quick-add-person');
        if (key) enterCallWithPeople(key, STATE.callTopic);
      });
    });

    // 8. 底部遥控器
    root.querySelector('[data-remote-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = root.querySelector('[data-remote-input]');
      const val = inp?.value || '';
      if (inp) inp.value = '';
      handleUserInterrupt(val);
    });
    root.querySelector('[data-toggle-mic]')?.addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (STATE.micActive) {
        try { STATE.speechRecognition?.stop?.(); } catch {}
        STATE.micActive = false;
        render();
        return;
      }
      const t0 = performance.now();
      STATE.turnEpoch += 1;
      cancelSpeech();
      playTone(760, 440, 0.09);

      if (!SR) {
        showToast(`已打断（${Math.max(1, Math.round(performance.now() - t0))}ms），可直接输入或点快捷语音气泡`);
        root.querySelector('[data-remote-input]')?.focus();
        render();
        return;
      }
      try {
        const rec = new SR();
        rec.lang = 'zh-CN';
        rec.interimResults = false;
        rec.onresult = (ev) => {
          const txt = ev.results?.[0]?.[0]?.transcript || '';
          STATE.micActive = false;
          if (txt) handleUserInterrupt(txt);
          else render();
        };
        rec.onerror = () => {
          STATE.micActive = false;
          showToast('麦克风未开启，可直接打字插话或点快捷语音气泡');
          render();
        };
        rec.onend = () => {
          STATE.micActive = false;
          render();
        };
        STATE.speechRecognition = rec;
        STATE.micActive = true;
        rec.start();
        render();
      } catch {
        STATE.micActive = false;
        showToast('可直接打字插话或把右侧头像拖到弹幕 Idea 上');
        render();
      }
    });

    // 9. 弹窗开关
    root.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.modal = btn.getAttribute('data-open-modal');
        STATE.modelTestResult = null;
        render();
      });
    });
    root.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', () => { STATE.modal = null; render(); });
    });
    root.querySelectorAll('[data-stop]').forEach(el => {
      el.addEventListener('click', (e) => e.stopPropagation());
    });

    // 10. ⚡ 模型 / API
    root.querySelectorAll('[data-models-tab]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.modelsTab = btn.getAttribute('data-models-tab'); render(); });
    });
    root.querySelectorAll('[data-set-plan]').forEach(btn => {
      btn.addEventListener('click', () => {
        MI?.setPlan?.(btn.getAttribute('data-set-plan'));
        showToast('已切换付费模型档位（Demo 预览）');
        render();
      });
    });
    root.querySelectorAll('[data-use-model]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-use-model');
        MI?.setRoute?.('broadcastHost', id);
        MI?.setRoute?.('deepSynthesis', id);
        showToast('已切换当前默认模型');
        render();
      });
    });
    root.querySelectorAll('[data-remove-model]').forEach(btn => {
      btn.addEventListener('click', () => {
        MI?.removeCustomModel?.(btn.getAttribute('data-remove-model'));
        showToast('已移除自定义模型');
        render();
      });
    });
    root.querySelectorAll('[data-test-model]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-test-model');
        STATE.modelTestResult = { modelName: '测试中', message: '正在探测端点延迟…', ok: true };
        render();
        STATE.modelTestResult = await MI?.testModelConnection?.(id);
        render();
      });
    });
    root.querySelector('[data-wipe-keys]')?.addEventListener('click', () => {
      MI?.wipeApiKeys?.();
      STATE.modelTestResult = null;
      showToast('已清空本地全部 API Key');
      render();
    });
    root.querySelectorAll('[data-byok-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-byok-preset');
        const form = root.querySelector('[data-byok-form]');
        if (!form) return;
        const map = {
          openai: { name: '我的 OpenAI', format: 'openai', baseUrl: 'https://api.openai.com/v1', modelId: 'gpt-4o-mini' },
          deepseek: { name: '我的 DeepSeek', format: 'openai', baseUrl: 'https://api.deepseek.com/v1', modelId: 'deepseek-chat' },
          anthropic: { name: '我的 Claude', format: 'anthropic', baseUrl: 'https://api.anthropic.com/v1', modelId: 'claude-sonnet-4-6' },
          gemini: { name: '我的 Gemini', format: 'gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', modelId: 'gemini-2.5-pro' },
          ollama: { name: '本地 Ollama', format: 'openai', baseUrl: 'http://localhost:11434/v1', modelId: 'qwen2.5:14b' }
        }[p];
        if (!map) return;
        form.querySelector('[name="name"]').value = map.name;
        form.querySelector('[name="format"]').value = map.format;
        form.querySelector('[name="baseUrl"]').value = map.baseUrl;
        form.querySelector('[name="modelId"]').value = map.modelId;
      });
    });
    root.querySelector('[data-byok-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const res = MI?.addCustomModel?.({
        name: String(fd.get('name') || '').trim(),
        format: String(fd.get('format') || 'openai'),
        baseUrl: String(fd.get('baseUrl') || '').trim(),
        modelId: String(fd.get('modelId') || '').trim(),
        apiKey: String(fd.get('apiKey') || '').trim()
      });
      if (res?.ok) {
        MI?.setRoute?.('broadcastHost', res.id);
        MI?.setRoute?.('deepSynthesis', res.id);
        showToast(`已添加并启用「${res.model.name}」`);
        render();
      } else {
        showToast(res?.error || '请检查 Base URL 与模型 ID');
      }
    });

    // 11. ⚙ 数据源 & 改名
    root.querySelectorAll('[data-toggle-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-scope');
        if (STATE.scopes.has(id)) STATE.scopes.delete(id);
        else STATE.scopes.add(id);
        STATE.tuneOffset = 0;
        STATE.airingIdx = 0;
        render();
      });
    });
    root.querySelector('[data-twin-name-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = new FormData(e.currentTarget).get('twinName')?.toString().trim();
      if (val) {
        STATE.twinName = val;
        showToast(`1:1 分身已更名为 ${val}`);
        render();
      }
    });

    // 12. 🔍 搜索 2,181 真实人物
    root.querySelector('[data-people-search-input]')?.addEventListener('input', (e) => {
      STATE.searchQuery = e.target.value;
      render();
    });

    // 13. + 丢进我的 Idea
    root.querySelector('[data-add-idea-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = new FormData(e.currentTarget).get('title')?.toString().trim();
      if (!title) return;
      const customIdea = {
        id: `idea_user_${Date.now()}`,
        channel: 'match',
        isUserDanmaku: true,
        title: title.slice(0, 18),
        hook: '你刚刚丢进电视的新念头，已匹配 2,181 真实人脉。',
        source: '你刚刚提出',
        requiredScopes: [],
        why: `你主动提出了「${title}」，系统已实时扫描 2,181 位真实创始人与投资人背景。`,
        opportunity: '核心机会：直接挑出 2 位背景最互补的实战人，一键拉进电视语音聊透。',
        broadcastLine: `刚收到你的新 Idea：「${title}」，已为你配好最对味的实战人选。`,
        query: title,
        pairKeys: [],
        relLeft: '方向互补',
        relRight: '实战落地'
      };
      STATE.ideas.unshift(customIdea);
      STATE.channelFilter = 'all';
      STATE.tuneOffset = 0;
      STATE.airingIdx = 0;
      STATE.activeIdea = customIdea;
      STATE.matchedPeople = computeMatchesForIdea(customIdea, 0);
      STATE.modal = null;
      STATE.screenState = 'match';
      playSparkleArpeggio();
      showToast('已化作高亮弹幕飞入电视屏，并完成 2,181 人脉匹配！');
      render();
    });
  }

  /* --------------------------------------------------------------------------
   * 全局快捷键 & 自适应重绘 SVG 光束
   * -------------------------------------------------------------------------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (STATE.modal) { STATE.modal = null; render(); return; }
      if (STATE.screenState === 'match') { STATE.screenState = 'focus'; render(); return; }
      if (STATE.screenState === 'focus') { STATE.screenState = 'broadcast'; render(); return; }
      return;
    }
    if (e.key === ' ' && !isEditable(e.target) && !STATE.modal) {
      e.preventDefault();
      handleUserInterrupt('');
    }
  });

  window.addEventListener('resize', () => {
    scheduleDynamicSvgs();
  });

  /* --------------------------------------------------------------------------
   * 启动（零阻塞，直接进入立体浮空星空直播态！）
   * -------------------------------------------------------------------------- */
  render();
  startBroadcastLoop();

  if (CORPUS?.ensureDirectoryLoaded) {
    CORPUS.ensureDirectoryLoaded().then(() => {
      STATE.corpusCount = CORPUS.allPeople?.()?.length || 2181;
      if (STATE.screenState === 'broadcast' && root.querySelector('.tv26-sky-stage.is-danmaku-mode')) {
        const countEl = root.querySelector('.tv26-rail-count');
        if (countEl) countEl.textContent = STATE.corpusCount.toLocaleString('en-US');
      } else {
        render();
      }
    }).catch(() => {});
  }
})();
