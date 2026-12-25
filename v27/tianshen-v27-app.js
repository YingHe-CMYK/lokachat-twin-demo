/* ============================================================================
 * v27/tianshen-v27-app.js — 天神 TV · v27 深空极光登月弹幕电视与 Nostr 加密交互引擎
 * 严格 1:1 对齐 v27/tianshen-v27.css（.tv27-*）与 v27/nostr-encrypted-chat.js
 * 核心能力：
 *   1. 4 套深空极光色相（quantum / superconduct / plasma / solar）+ 顶栏轻盈 🔐 Nostr 加密入口
 *   2. 3 大登月频道（文明破壁 / 一人军团 / 重写规则）+ 6 位硬核真实精选人脉（全部本地真头像 0 破图）
 *      + 15 条「过去人类绝对做不到」的登月级超级 Idea（5 轨 × 3 条严格零跨轨重样）
 *   3. State 2 聚焦巨幕「登月三段式」（.tv27-moonshot-grid + 3× .tv27-ms-card）
 *   4. State 3 光子桥匹配（linearGradient#photonGrad + 双层 .tv27-photon-glow / .tv27-photon-path）
 *      + State 4 语音引力房（可点击 .tv27-e2ee-badge + 每条发言自动实时加密写入 Nostr Vault/Relay）
 *   5. 全新「🔐 Nostr 加密聊天与开发者接口」3-Tab 弹窗（实时密文流 / 中继与身份 / 开发者接口）
 *   6. 完整保留：+ 发 Idea 弹幕、⚡ 模型/API 2-Tab、⚙ 5项数据源+改名、🔍 2,181 搜人、🎲 盲盒、换台 ↻
 * ============================================================================ */
(() => {
  'use strict';

  const root =
    document.getElementById('tianshenTvApp') ||
    document.getElementById('tianshenV27App') ||
    document.querySelector('.tv27-app');
  if (!root) return;

  const CORPUS = window.TwinPeopleCorpus;
  const SCORING = window.TwinScoringEngine;
  const MI = window.MagicModelsAndIdeas;

  function getNostrEngine() {
    return window.TianshenNostrChat || null;
  }

  /* --------------------------------------------------------------------------
   * 极光色相 & 登月频道契约
   * -------------------------------------------------------------------------- */
  const MOODS = ['quantum', 'superconduct', 'plasma', 'solar'];

  const MOOD_COLORS = {
    quantum:      { from: '#6366F1', mid: '#818CF8', to: '#38BDF8', glow: 'rgba(99,102,241,0.44)', label: '量子靛蓝' },
    superconduct: { from: '#06B6D4', mid: '#22D3EE', to: '#2DD4BF', glow: 'rgba(6,182,212,0.44)',  label: '超导青光' },
    plasma:       { from: '#A855F7', mid: '#D946EF', to: '#EC4899', glow: 'rgba(168,85,247,0.44)', label: '等离子紫' },
    solar:        { from: '#F59E0B', mid: '#F97316', to: '#FB7185', glow: 'rgba(245,158,11,0.44)', label: '太阳耀斑金' }
  };

  const CHANNELS = [
    { id: 'all',      label: '全部灵感' },
    { id: 'frontier', label: '极限探索' },
    { id: 'humanity', label: '改写生命' },
    { id: 'creation', label: '超维创造' }
  ];

  const DEFAULT_RELAYS = [
    { url: 'wss://relay.damus.io', enabled: true, lastStatus: 'idle' },
    { url: 'wss://nos.lol', enabled: true, lastStatus: 'idle' },
    { url: 'wss://relay.primal.net', enabled: false, lastStatus: 'idle' }
  ];

  const FAILED_AVATARS = (window.__TV27_FAILED_AVATARS__ = window.__TV27_FAILED_AVATARS__ || new Set());

  /* --------------------------------------------------------------------------
   * 工具函数（安全转义 / 零破图头像 / 名称缩写 / 剪贴板）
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

  function copyToClipboard(text, okMsg = '已复制到剪贴板') {
    const str = String(text || '');
    if (!str) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(str)
        .then(() => showToast(okMsg))
        .catch(() => fallbackCopy(str, okMsg));
    } else {
      fallbackCopy(str, okMsg);
    }
  }

  function fallbackCopy(str, okMsg) {
    try {
      const ta = document.createElement('textarea');
      ta.value = str;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(okMsg);
    } catch {
      showToast('复制失败，请手动选中复制');
    }
  }

  function formatUnixTime(sec) {
    if (!sec) return '刚刚';
    try {
      const d = new Date(sec > 1e12 ? sec : sec * 1000);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      return `${hh}:${mm}:${ss}`;
    } catch {
      return '刚刚';
    }
  }

  window.__tv27AvErr = function (img) {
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
      return `<img src="${esc(url)}" alt="${esc(person?.name || '')}" loading="eager" decoding="async" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block" onerror="window.__tv27AvErr&&window.__tv27AvErr(this)">`;
    }
    return init;
  }

  function avatarHtml(person, cls, fontPx = 14) {
    const init = esc(person?.initials || initialsOf(person?.name));
    const hasImg = Boolean(resolveAvatar(person?.avatarUrl));
    const keyAttr = person?.key ? ` data-av-person="${esc(person.key)}"` : '';
    const extraCls = hasImg ? cls : `${cls} tv27-av-initials`;
    const style = hasImg ? '' : ` style="font-size:${fontPx}px"`;
    return `<div class="${extraCls}"${keyAttr} data-init="${init}"${style}>${avatarInnerHtml(person)}</div>`;
  }

  /* --------------------------------------------------------------------------
   * 6 位右侧硬核真实精选人脉（全部本地真实 JPG 头像，0 破图）
   * -------------------------------------------------------------------------- */
  const FEATURED_PEOPLE = [
    {
      key: 'dir:angstrom-ai.com:jose-miguel-hernandez-lobato',
      name: 'Jose Miguel Hernandez Lobato',
      short: 'Miguel',
      role: '剑桥大学 ML 教授 · Ångström AI',
      org: 'Ångström AI',
      initials: 'JM',
      avatarUrl: '../portraits/23d7273e2fcfff56.jpg',
      statusLabel: '公开分身在线',
      statusCls: 'is-iris',
      whyDefault: '剑桥大学机器学习教授、Ångström AI 联合创始人，用生成式分子模拟把药物自由能计算提速几个数量级。',
      voicePitch: 0.88,
      voiceRate: 1.01
    },
    {
      key: 'dir:liquidenergy.world:sid-ravikumar',
      name: 'Sid Ravikumar',
      short: 'Sid',
      role: '创始人/CEO · Liquid Energy',
      org: 'Liquid Energy',
      initials: 'SR',
      avatarUrl: '../portraits/2a33b2a1eca3c666.jpg',
      statusLabel: '公开分身在线',
      statusCls: 'is-warm',
      whyDefault: '打造工厂预制、自带光伏直供的离网盒装 AI 超算 NanoDC，绕开多年电网并网排队。',
      voicePitch: 0.94,
      voiceRate: 1.04
    },
    {
      key: 'dir:rasyn.ai:ansh-tiwari',
      name: 'Ansh Tiwari',
      short: 'Ansh',
      role: '创始人/CEO · Rasyn',
      org: 'Rasyn',
      initials: 'AT',
      avatarUrl: '../portraits/70e98a74ba8f3b5a.jpg',
      statusLabel: '公开分身在线',
      statusCls: 'is-iris',
      whyDefault: 'Caltech 物理背景、前 NASA 研究员，正在构建教 AI 真正理解化学反应的数据、评测与自主实验底座。',
      voicePitch: 1.00,
      voiceRate: 1.04
    },
    {
      key: 'dir:koyal.ai:gauri-agarwal',
      name: 'Gauri Agarwal',
      short: 'Gauri',
      role: '联合创始人/CTO · Koyal AI',
      org: 'Koyal AI',
      initials: 'GA',
      avatarUrl: '../portraits/68cba071d28da28b.jpg',
      statusLabel: '公开分身在线',
      statusCls: 'is-warm',
      whyDefault: 'MIT Media Lab 与 Meta 视频背景，Koyal AI 联合创始人/CTO，把音频与剧本直接变成院线级 AI 影片。',
      voicePitch: 1.12,
      voiceRate: 1.03
    },
    {
      key: 'dir:orcaaerospace.com:hakan-chunton',
      name: 'Hakan Chunton',
      short: 'Hakan',
      role: '创始人/CTO · Orca Aerospace',
      org: 'Orca Aerospace',
      initials: 'HC',
      avatarUrl: '../portraits/9635bea0ad495c32.jpg',
      statusLabel: '公开分身在线',
      statusCls: '',
      whyDefault: 'MIT 计算机与航空航天背景，打造随航天器一起飞行的星载 AI 领航员，毫秒级自主避撞与控轨。',
      voicePitch: 0.91,
      voiceRate: 1.02
    },
    {
      key: 'dir:alterauth.com:srikar-dandamuraju',
      name: 'Srikar Dandamuraju',
      short: 'Srikar',
      role: '创始人/CEO · Alter',
      org: 'Alter',
      initials: 'SD',
      avatarUrl: '../portraits/6399acf7bd055e92.jpg',
      statusLabel: '公开分身在线',
      statusCls: '',
      whyDefault: '零信任 AI Agent 身份与权限基础设施 Alter 创始人，确保十亿代理每次调用都严格携带最小委托权限。',
      voicePitch: 0.96,
      voiceRate: 1.05
    }
  ];

  /* --------------------------------------------------------------------------
   * 其余 24 位真实创始人的首帧本地头像索引（保证首帧 t=0 即全真头像 0 闪白，
   * directory.json 加载完成后会自动与 2,181 语料库完整合并）
   * -------------------------------------------------------------------------- */
  const PAIR_PEOPLE_SEED = [
    { key: 'dir:research.repovive.com:shayan-chashm-jahan', name: 'Shayan Chashm Jahan', role: 'CS 博士/信息学奥赛金牌 · Repovive', org: 'Repovive', avatarUrl: '../portraits/2dbf9743217946fb.jpg', whyDefault: '马里兰大学 CS 博士、国家信息学奥赛金牌，在顶会发表多篇算法与推理研究，擅长形式化搜索与高难组合问题。' },
    { key: 'dir:conductorquantum.com:brandon-severin', name: 'Brandon Severin', role: '牛津量子博士/CEO · Conductor Quantum', org: 'Conductor Quantum', avatarUrl: '../portraits/8fa550ef3cfea9c4.jpg', whyDefault: '牛津量子物理博士，打造高精度数学物理建模与极端复杂系统控制引擎。' },
    { key: 'dir:daqstra.com:anchit-kumar', name: 'Anchit Kumar', role: '创始人/CTO · Daqstra', org: 'Daqstra', avatarUrl: '../portraits/bf40e6d95433b9fa.jpg', whyDefault: 'YC 创始人，专攻科研多模态数据与实验基础设施自动化编排，擅长从嘈杂原始数据中提炼高置信结构。' },
    { key: 'dir:deepreach.ai:chris-liu', name: 'Chris Liu', role: '创始人/CTO · DeepReach', org: 'DeepReach', avatarUrl: '../portraits/2b630f11034f5621.jpg', whyDefault: '前一线 MLE 与研究科学家，精于多模态视觉重建、无监督对齐与大规模跨语言知识图谱。' },
    { key: 'dir:pando.bio:will-cao', name: 'Will Cao', role: '博士/CEO · Pando Bioscience', org: 'Pando Bioscience', avatarUrl: '../portraits/a68dd23e713776e8.jpg', whyDefault: '跨界工程与分子生物博士，擅长用高通量计算与合成生物学快速筛选新型功能蛋白与酶。' },
    { key: 'dir:tamarind.bio:sherry-liu', name: 'Sherry Liu', role: '创始人 · Tamarind Bio', org: 'Tamarind Bio', avatarUrl: '../portraits/d7a25731b71ffad2.jpg', whyDefault: '打造科学家开箱即用的蛋白生成与计算生物学平台，能把 ESM/RFdiffusion 几小时内跑出候选酶序列。' },
    { key: 'dir:navier.ai:cameron-flannery', name: 'Cameron Flannery', role: '航天工程师/创始人 · Navier AI', org: 'Navier AI', avatarUrl: '../portraits/d33571d9bb96ae2c.jpg', whyDefault: '航空航天工程师出身，亲手造过火箭发动机与卫星，深谙空间物理仿真与微弱天文时序信号处理。' },
    { key: 'dir:elbic.com:viktor-presber', name: 'Viktor Presber', role: '创始人 · KugelAudio', org: 'KugelAudio', avatarUrl: '../portraits/bffa416dfb4754d4.jpg', whyDefault: '基础语音与声学大模型创始人，擅长从海量无标注声学信号中聚类音素与上下文结构。' },
    { key: 'dir:willowvoice.com:allan-guo', name: 'Allan Guo', role: '斯坦福神经+ML/CEO · Willow', org: 'Willow', avatarUrl: '../portraits/c7e87083fd5b72df.jpg', whyDefault: '斯坦福 CS 与医学院 ML + 神经科学研究背景，专注低延迟语音意图解码与人机发声交互。' },
    { key: 'dir:blank.bio:jonny-hsu', name: 'Jonny Hsu', role: '创始人/CEO · Blank Bio', org: 'Blank Bio', avatarUrl: '../portraits/ddb71bde1c403b0c.jpg', whyDefault: '前 Valence Discovery 早期成员，专注 RNA 精准疗法基础模型与罕见病分子靶点发现。' },
    { key: 'dir:elbic.com:kajo-kratzenstein', name: 'Kajo Kratzenstein', role: '创始人/CTO · KugelAudio', org: 'KugelAudio', avatarUrl: '../portraits/58a1ef0478282b87.jpg', whyDefault: '实时语音与超低延迟音频大模型架构师，擅长零样本高保真原声克隆与毫秒级流式发声。' },
    { key: 'dir:mousecat.ai:nicholas-aldridge', name: 'Nicholas Aldridge', role: 'MCP 核心维护者/CEO · MouseCat', org: 'MouseCat', avatarUrl: '../portraits/95f3ced1b10cff99.jpg', whyDefault: 'MCP 协议核心维护者，深耕本地优先架构、长期记忆协议与用户自主数据主权基础设施。' },
    { key: 'dir:glass.health:dereck-paul', name: 'Dereck Paul', role: '医学博士/CEO · Glass Health', org: 'Glass Health', avatarUrl: '../portraits/dc867f917554c523.jpg', whyDefault: '内科医师出身，打造临床级循证 AI 推理大脑，擅长将最新顶刊证据转化为安全可验证的个人医疗方案。' },
    { key: 'dir:askanatomic.com:abhishek-bhayana', name: 'Abhishek Bhayana', role: '创始人/CEO · Anatomic', org: 'Anatomic', avatarUrl: '../portraits/9c923f2dc0831f7a.jpg', whyDefault: '深耕真实世界医疗影像、生物标志物与临床实证数据基础设施，确保个人健康实验有据可查。' },
    { key: 'dir:interfaze.ai:yoeven-d-khemlani', name: 'Yoeven D Khemlani', role: '创始人/CEO · Interfaze', org: 'Interfaze', avatarUrl: '../portraits/7c3ea1a31dc48ecb.jpg', whyDefault: '8 年端侧计算机视觉研究老兵、连续创业者，专攻低功耗微摄像头毫秒级实时环境感知。' },
    { key: 'dir:markovstudios.com:harish-ashok', name: 'Harish Ashok', role: '创始人/CTO · Markov', org: 'Markov', avatarUrl: '../portraits/5c4f329d99f7dc75.jpg', whyDefault: '曾创办机器人公司 Zenith，专攻 AI 辅助硬件、嵌入式传感与空间触觉反馈原型快打。' },
    { key: 'dir:wondercraft.ai:youssef-rizk', name: 'Youssef Rizk', role: '联合创始人 · Wondercraft', org: 'Wondercraft', avatarUrl: '../portraits/dbd329fb1215e2f5.jpg', whyDefault: '前 Palantir 工程师，打造 AI 音频与创意声音制作引擎，擅长把抽象曲谱变成电影级沉浸声音作品。' },
    { key: 'dir:summerengine.com:marcus-teller', name: 'Marcus Teller', role: '联合创始人/CTO · Summer Engine', org: 'Summer Engine', avatarUrl: '../portraits/11520f2cfc47c310.jpg', whyDefault: '打造人类与 AI Agent 协同创作和运行 3D 互动世界的引擎，极大压缩院线级视效制作链路。' },
    { key: 'dir:plumefinder.com:marc-w', name: 'Marc W', role: '创始人/CEO · Plume', org: 'Plume', avatarUrl: '../portraits/5997e429859c0271.jpg', whyDefault: '深耕能源转型、气候风险与地理网格仿真建模，擅长用公开气象与电网数据提前定位薄弱节点。' },
    { key: 'dir:pangolin.net:owen-schwartz', name: 'Owen Schwartz', role: '联合创始人 · Pangolin', org: 'Pangolin', avatarUrl: '../portraits/568d9e21b9e97d1c.jpg', whyDefault: '开源零信任网络与去中心化隧道协议核心作者，擅长搭建抗审查、跨国直连的加密协同网络。' },
    { key: 'dir:decuff.ai:maceo-cardinale-kwik', name: 'Maceo Cardinale Kwik', role: '创始人/CEO · decuff', org: 'decuff', avatarUrl: '../portraits/4f4fcd44550c58b9.jpg', whyDefault: '专注全球开放权重模型与无壁垒跨语种推理网络，让非英语世界的野生极客零摩擦对接前沿 AI。' },
    { key: 'dir:shepherdrobotics.ai:david-fang', name: 'David Fang', role: '前 Dyna Robotics 科学家 · Shepherd', org: 'Shepherd Robotics', avatarUrl: '../portraits/8285d07d6b01b27f.jpg', whyDefault: '前 Dyna Robotics 研究科学家，深耕具身机器人机电一体化控制与开源硬件快速迭代。' },
    { key: 'dir:outerport.com:towaki-takikawa', name: 'Towaki Takikawa', role: '前 NVIDIA 研究员/CEO · Outerport', org: 'Outerport', avatarUrl: '../portraits/adeb91bdbd8d067b.jpg', whyDefault: '前 NVIDIA 神经场与 3D 物理仿真科学家，让单人就能直出可制造参数化 CAD 与物理原型。' }
  ];

  /* --------------------------------------------------------------------------
   * 15 条「普通人这辈子都绝对想象不到自己还能解决」的跨领域震撼 Idea
   * 严格按 idx % 5 分布于 5 条弹幕轨（每轨恰好 1×极限探索 + 1×改写生命 + 1×超维创造，零跨轨重样！）
   * -------------------------------------------------------------------------- */
  const INITIAL_IDEAS = [
    // ========== 频道 1：极限探索 (frontier · .is-tint-quantum) ==========
    {
      id: 'ramsey-formal-proof',
      channel: 'frontier',
      title: '用AI形式化搜索逼近拉姆齐数世纪悬案',
      hook: '埃尔德什曾说倾尽全人类算力也难求准 R(5,5)，如今你也能用 Lean 4 + AI 搜出新边界。',
      source: '世纪猜想 · 数学证明',
      requiredScopes: [],
      impossibleBefore: '埃尔德什曾说倾尽全人类算力也难求准 R(5,5)，组合爆炸加上晦涩的定理证明门槛，普通人一辈子连世纪猜想的边缘都摸不到。',
      aiUnlock: '现在用 Lean 4 形式化验证器结合大模型启发式搜索，非职业数学家也能与算法和数学搭档一起缩小世纪猜想的上下界。',
      firstStep: '今天一键匹配 1 位形式化搜索极客（Shayan）+ 1 位数学物理建模者（Brandon），在开源 Lean 4 仓库里跑通 R(5,5) 禁图子空间的第一批 AI 反例搜索。',
      broadcastLine: '全人类算力难解的拉姆齐数世纪悬案，今天你也能拉对人用AI证明器撕开新缺口。',
      query: 'formal verification math theorem reasoning proof algorithm physics scientific researcher founder',
      pairKeys: ['dir:research.repovive.com:shayan-chashm-jahan', 'dir:conductorquantum.com:brandon-severin'],
      relLeft: '形式化证明极客',
      relRight: '数学物理建模'
    },
    {
      id: 'linear-a-decipher',
      channel: 'frontier',
      title: '用AI破译三千八百年未解线形文字A',
      hook: '克里特岛失落文明的 1,400 件残破泥板，用多模态视觉与跨语系对齐让它开口。',
      source: '文明谜题 · 古文字破译',
      requiredScopes: [],
      impossibleBefore: '克里特岛米诺斯文明留下的线形文字 A 仅存一千多块残破泥板，孤立无双语对照，过去只有极少数古文字泰斗能耗尽一生比对。',
      aiUnlock: '现在用多模态视觉模型重建残缺字形，再配合无监督跨语系音节对齐算法，普通人组队也能对千年死文字跑出高置信度音值假说。',
      firstStep: '今天拉齐多模态算法极客（Chris）与科研数据编排专家（Anchit），把公开的 1,400 件泥板高清图喂进字形聚类与线形文字 B 迁移模型。',
      broadcastLine: '克里特岛泥板沉默了三千八百年，把语言与多模态极客凑一桌，今晚让它重新开口。',
      query: 'multimodal vision ocr language linguistics translation nlp knowledge graph researcher founder',
      pairKeys: ['dir:deepreach.ai:chris-liu', 'dir:daqstra.com:anchit-kumar'],
      relLeft: '多模态字形重建',
      relRight: '跨语系音节对齐'
    },
    {
      id: 'microplastic-enzyme-ai',
      channel: 'frontier',
      title: '用AI设计能吃掉海洋微塑料的新型酶',
      hook: '用开源蛋白生成模型几小时设计耐盐降解酶，再交云端湿实验室低成本验证。',
      source: '合成生物 · 蛋白设计',
      requiredScopes: [],
      impossibleBefore: '定向进化一种能高效降解 PET 与海洋微塑料的新酶，过去需要顶级药企烧掉数年经费和百万次盲筛实验，普通人根本无从下手。',
      aiUnlock: '现在开源蛋白生成模型（ESM / RFdiffusion）能在几小时内从头设计高活性耐盐降解酶，再交由云端湿实验室低成本合成验证。',
      firstStep: '今天匹配计算生物平台创始人（Sherry）与合成生物博士（Will），围绕海洋低温高盐环境生成前 20 条候选降解酶序列并提交合成评测。',
      broadcastLine: '微塑料已钻进深海与血液，拉上蛋白生成AI与生物搭档，亲手设计能啃穿它的新酶。',
      query: 'protein enzyme molecular biology biotech chemistry polymer synthetic discovery lab founder',
      pairKeys: ['dir:tamarind.bio:sherry-liu', 'dir:pando.bio:will-cao'],
      relLeft: '蛋白生成算法手',
      relRight: '合成生物湿实验'
    },
    {
      id: 'open-exoplanet-hunt',
      channel: 'frontier',
      title: '用AI扫公开巡天数据发现未知系外行星',
      hook: 'NASA 每天公开 TB 级原始星光曲线，AI 时序异常检测帮你抢先挖出官方漏筛的新星球。',
      source: '深空巡天 · 公民天文',
      requiredScopes: [],
      impossibleBefore: '寻找太阳系外的新行星曾是拥有数十亿美元望远镜和国家级天体物理团队的专属特权，普通人只能仰望新闻配图。',
      aiUnlock: 'NASA TESS 与开普勒每天向全人类开放 TB 级原始光变曲线，AI 时序异常检测能帮小团队在官方漏筛的微弱凌星信号里抢先挖出新星球。',
      firstStep: '今天匹配航天物理仿真创始人（Cameron）与轨道算法极客（Hakan），拉取 TESS 最新一季原始光变数据跑出 Top 50 疑似凌星候选体。',
      broadcastLine: 'NASA每天向全人类公开海量原始星光数据，拉对算法搭档，下一颗系外行星由你命名。',
      query: 'astronomy physics satellite aerospace geospatial radar sensor simulation anomaly discovery founder',
      pairKeys: ['dir:navier.ai:cameron-flannery', 'dir:orcaaerospace.com:hakan-chunton'],
      relLeft: '时序异常检测',
      relRight: '航天轨道建模'
    },
    {
      id: 'sperm-whale-lexicon',
      channel: 'frontier',
      title: '用AI逆向解码抹香鲸的真实语言字典',
      hook: '用自监督语音大模型从开源水听器录音中聚类出抹香鲸的高频“词根”与语境图谱。',
      source: '跨物种AI · 生物声学',
      requiredScopes: ['docs'],
      impossibleBefore: '抹香鲸在千米深海用高速脉冲声交谈了千万年，没有“鲸语翻译官”也不存在双语语料，跨物种对话过去只存在于科幻小说。',
      aiUnlock: '自监督语音大模型能从全球开源水听器录音中自动聚类出音素、节奏与语境映射，普通人组队也能拼出第一版非人类声学词典。',
      firstStep: '今天匹配基础声学大模型创始人（Viktor）与斯坦福神经语音研究者（Allan），接入公开抹香鲸脉冲录音库跑出首个高频声纹词根图谱。',
      broadcastLine: '深海抹香鲸用滴答声聊了千万年，拉语音大模型与声学极客，一起破译地球外语。',
      query: 'audio speech voice sound signal diarization transcription foundation neural multimodal founder',
      pairKeys: ['dir:elbic.com:viktor-presber', 'dir:willowvoice.com:allan-guo'],
      relLeft: '自监督语音模型',
      relRight: '神经声学聚类'
    },

    // ========== 频道 2：改写生命 (humanity · .is-tint-superconduct) ==========
    {
      id: 'humanity-orphan-drug',
      channel: 'humanity',
      title: '替全球几百人的孤儿病挖出救命老药',
      hook: '药厂放弃的罕见病，用 AI 一夜重扫百万篇文献与老药库，把曙光交回临床研究者手里。',
      source: '生命奇迹 · 罕见病破壁',
      requiredScopes: [],
      impossibleBefore: '过去研发新药动辄十亿美元和十年周期，全球仅几百名患者的孤儿罕见病没有药厂愿意立项，家属只能守着绝望。',
      aiUnlock: '现在大模型与分子对接模型可一夜扫遍百万篇生物医学文献与已获批老药库，把“老药新用”候选清单交到计算生物学者与临床医生手里验证。',
      firstStep: '今天一键匹配 RNA 疗法基础模型创始人（Jonny）与剑桥分子模拟教授（Miguel），锁定一个致病靶点跑出首批 Top-10 候选老药评估表。',
      broadcastLine: '药厂放弃的几百条生命，普通人联手AI与学者，也能从沉睡老药库里翻出救命曙光。',
      query: 'computational biology drug repurposing rare disease bioinformatics genomics biotech medical researcher',
      pairKeys: ['dir:blank.bio:jonny-hsu', 'dir:angstrom-ai.com:jose-miguel-hernandez-lobato'],
      relLeft: '老药分子挖掘',
      relRight: '分子结合能速算'
    },
    {
      id: 'humanity-silent-voice',
      channel: 'humanity',
      title: '让渐冻症患者戴上头环用原声重新说话',
      hook: '无需高危开颅，用消费级无创脑电/肌电解码加零样本克隆，把微弱意念化作自己的真实声音。',
      source: '感官重构 · 脑机发声',
      requiredScopes: [],
      impossibleBefore: '过去帮失语或渐冻症患者发声，要么承担开颅植入脑机接口的高危手术，要么靠冰冷迟缓的眼动拼字机艰难挤出只言片语。',
      aiUnlock: '现在消费级无创脑电与肌电传感结合神经解码和零样本语音克隆，能让极微弱的意念或唇周神经信号实时化作患者自己的真实声音。',
      firstStep: '今天一键匹配斯坦福神经+语音创始人（Allan）与实时音频模型 CTO（Kajo），用一段旧录音和 20 个高频日常短语跑通无创意图发声原型。',
      broadcastLine: '无需开颅手术，让被困在寂静身体里的灵魂，重新用自己的原声喊出家人的名字。',
      query: 'brain computer interface EEG neuroscience speech synthesis voice cloning assistive hardware',
      pairKeys: ['dir:willowvoice.com:allan-guo', 'dir:elbic.com:kajo-kratzenstein'],
      relLeft: '无创神经解码',
      relRight: '原声实时合成'
    },
    {
      id: 'humanity-nostr-memory',
      channel: 'humanity',
      title: '把爷爷奶奶的声音口癖做成永久记忆体',
      hook: '不靠任何大厂云端，用本地语音建模加 Nostr 家族私钥加密，留住一整代人的鲜活往事。',
      source: '记忆永生 · Nostr 加密',
      requiredScopes: ['contacts'],
      impossibleBefore: '过去长辈离去后，记忆只能残留在泛黄相册与零散语音条里，一旦平台停服或设备遗失，一整代人的鲜活往事就会彻底消散。',
      aiUnlock: '现在本地语音克隆、记忆知识图谱加上去中心化 Nostr 端到端加密协议，能把长辈的乡音、口癖与人生直觉封存为仅由家族私钥掌控的永生对话体。',
      firstStep: '今天一键匹配本地记忆协议核心作者（Nicholas）与零信任身份专家（Srikar），帮家里长辈录下 30 分钟方言访谈并生成首个加密家族记忆节点。',
      broadcastLine: '不靠任何大厂云端，用一把家族私钥和Nostr加密，永久留住爷爷奶奶的乡音与智慧。',
      query: 'nostr cryptography decentralized storage voice AI personal memory local LLM privacy',
      pairKeys: ['dir:mousecat.ai:nicholas-aldridge', 'dir:alterauth.com:srikar-dandamuraju'],
      relLeft: '乡音记忆建模',
      relRight: '家族私钥永存'
    },
    {
      id: 'humanity-n1-longevity',
      channel: 'humanity',
      title: '把全球长寿论文变成你的个人生物实验',
      hook: '不用当亿万富豪，把顶刊临床证据与个人血检/穿戴数据打通，跑出可验证 N=1 指标实验。',
      source: '抗衰实证 · 个人医学',
      requiredScopes: ['calendar'],
      impossibleBefore: '过去前沿临床与抗衰论文锁在晦涩的英文顶刊里，只有亿万富豪雇得起私人医疗团队，普通人只能听信碎片化养生偏方盲目试错。',
      aiUnlock: '现在多智能体文献引擎能实时追踪最新临床证据，结合个人血检、睡眠与可穿戴数据，生成带安全边界与对照指标的个人 N=1 微实验方案。',
      firstStep: '今天一键匹配哈佛临床 AI 医生（Dereck）与真实临床数据专家（Abhishek），将近一年 50 篇高证据临床论文与个人体检单做成首份追踪仪表盘。',
      broadcastLine: '不用当亿万富豪，也能把全球最新临床与抗衰论文，变成自己看得见的血液指标。',
      query: 'longevity medicine clinical trials biomarkers aging biology health tech wearable data',
      pairKeys: ['dir:glass.health:dereck-paul', 'dir:askanatomic.com:abhishek-bhayana'],
      relLeft: '顶刊循证医学',
      relRight: '真实指标实证'
    },
    {
      id: 'humanity-sensory-glasses',
      channel: 'humanity',
      title: '做副千元眼镜把世界译成空间声与触觉',
      hook: '端侧视觉模型 + 骨传导空间音频 + 微震动马达，普通创客联手就能重绘视障/听障者的物理世界。',
      source: '感官平权 · 开源义体',
      requiredScopes: [],
      impossibleBefore: '过去专业助盲助听感知设备动辄数万元且笨重封闭，视障与听障群体只能被动接受大厂产品，难以主导打造真正贴合切身感受的感官义体。',
      aiUnlock: '现在低延迟端侧视觉大模型结合微摄像头、骨传导空间音频与微震动马达，让普通创客与硬件极客联手就能造出千元级实时跨感官导航眼镜。',
      firstStep: '今天一键匹配 8 年端侧视觉老兵（Yoeven）与开源感知硬件 CTO（Harish），用微摄像头与骨传导模组搭出首版避障声场与触觉原型。',
      broadcastLine: '当视觉化作立体声场、声音化作指尖微震，一副千元开源眼镜能重绘整个物理世界。',
      query: 'computer vision embedded hardware accessibility wearable spatial audio haptic assistive tech',
      pairKeys: ['dir:interfaze.ai:yoeven-d-khemlani', 'dir:markovstudios.com:harish-ashok'],
      relLeft: '端侧视觉感知',
      relRight: '跨感官开源硬件'
    },

    // ========== 频道 3：超维创造 (creation · .is-tint-solar) ==========
    {
      id: 'creation-lost-score-premiere',
      channel: 'creation',
      title: '用AI补完千年失传乐谱办跨时空首演',
      hook: '符号音乐大模型推演完整声部，一键连线声音引擎与演奏家，让千年沉默残卷重新奏响。',
      source: '时空共创 · 失传乐谱',
      requiredScopes: [],
      impossibleBefore: '没有音乐学院博士学位、史料破译团队和百万级交响乐团预算，普通人连听见一段失传古乐完整奏响都绝无可能。',
      aiUnlock: '符号音乐大模型可基于现存残卷与同时代作曲规律推演完整声部，再一键连线音频创作者与真实演奏家落地跨时空首演。',
      firstStep: '今天一键匹配 AI 声音引擎创始人（Youssef）与 MIT 音画导演技术专家（Gauri），先补全第一段 90 秒残谱并做出沉浸试奏。',
      broadcastLine: '千年沉默的残谱正在醒来，拉上AI音频引擎与跨界乐手，亲手办一场跨时空首演！',
      query: 'generative music AI audio synthesis sound design composer creative media founder',
      pairKeys: ['dir:wondercraft.ai:youssef-rizk', 'dir:koyal.ai:gauri-agarwal'],
      relLeft: 'AI 音频合成',
      relRight: '音画时空编导'
    },
    {
      id: 'creation-solo-scifi-feature',
      channel: 'creation',
      title: '一人拍出能进电影节的90分钟科幻片',
      hook: '把百人视效棚装进笔记本，撮合 AI 视效与 3D 互动世界搭档，把个人脑洞拍成影展长片。',
      source: '超维影像 · 个人电影',
      requiredScopes: [],
      impossibleBefore: '拍一部院线级科幻长片动辄需要上亿制片费、数百人剧组和好莱坞视效公司，普通创作者连分镜都变不成画面。',
      aiUnlock: '视频生成与角色一致性管线把百人视效棚装进笔记本，再撮合 3D 互动世界与声音老炮，把个人脑洞打磨成影展级成片。',
      firstStep: '今天一键匹配 AI 影视制片 CTO（Gauri）与 3D 互动引擎创始人（Marcus），先合拍 3 分钟高燃科幻先导片冲击独立电影节。',
      broadcastLine: '别等制片厂投资，拉上AI视效与3D世界搭档，把脑中科幻宇宙拍成电影节长片！',
      query: 'AI video generation filmmaking VFX studio creative tools cinema director founder',
      pairKeys: ['dir:koyal.ai:gauri-agarwal', 'dir:summerengine.com:marcus-teller'],
      relLeft: 'AI 影视制片',
      relRight: '三维世界引擎'
    },
    {
      id: 'creation-hometown-climate-twin',
      channel: 'creation',
      title: '用AI替家乡模拟十万次暴雨找防灾盲区',
      hook: 'AI 物理代理把百万核超算压进云端分钟级推演，帮家乡提前半年找出低洼与电网防灾死角。',
      source: '公民超算 · 城市防灾',
      requiredScopes: ['email'],
      impossibleBefore: '城市级气象水文与电网耦合推演历来只有国家级超算中心和专业研究院才能运转，普通市民只能在极端灾害后叹息。',
      aiUnlock: 'AI 物理代理模型把百万核超算压缩到云端分钟级运行，撮合气候能源建模者与本地网格工程师，用公开地形数据提前排雷。',
      firstStep: '今天一键匹配能源气候建模者（Marc）与离网应急算力创始人（Sid），跑通全城首个低洼变电站暴雨淹没热力图与应急备份方案。',
      broadcastLine: '用AI替家乡跑十万次暴雨推演，连线气候与电网搭档，提前半年揪出防灾盲区！',
      query: 'climate tech weather forecasting geospatial energy grid simulation resilience founder',
      pairKeys: ['dir:plumefinder.com:marc-w', 'dir:liquidenergy.world:sid-ravikumar'],
      relLeft: '气候电网建模',
      relRight: '离网应急基建'
    },
    {
      id: 'creation-babel-inventor-mesh',
      channel: 'creation',
      title: '拉全球30种小语种野生天才开发明圆桌',
      hook: '用 Nostr 抗审查协议加多语种 AI 同传分身，让被英语世界埋没的硬核发明家零摩擦同桌造物。',
      source: '巴别重写 · 协作协议',
      requiredScopes: [],
      impossibleBefore: '英语霸权、中心化平台算法偏见和国界壁垒，让无数非英语区的民间硬核发明家一辈子找不到同频合作者。',
      aiUnlock: 'Nostr 等抗审查去中心化协议叠加低资源语种 AI 实时同传分身，让不同大洲的野生极客零摩擦对接专利、图纸与原型。',
      firstStep: '今天一键匹配开源加密网络作者（Owen）与开放推理网络创始人（Maceo），上线首个支持实时母语互译的 Nostr 发明人加密圆桌中继。',
      broadcastLine: '天才不只讲英语，用去中心化加密协议和AI同传，让全球野生发明家同桌造物！',
      query: 'decentralized protocol Nostr cryptography peer to peer multilingual AI social graph founder',
      pairKeys: ['dir:pangolin.net:owen-schwartz', 'dir:decuff.ai:maceo-cardinale-kwik'],
      relLeft: '加密协同协议',
      relRight: '无界开源推理'
    },
    {
      id: 'creation-14day-open-robot',
      channel: 'creation',
      title: '14天用AI和开源产线造实体机器人',
      hook: 'AI 直出参数化 CAD、物理仿真与控制代码，直连快打产线把草图 14 天变成真能跑的实体。',
      source: '硬件狂飙 · 14天造物',
      requiredScopes: [],
      impossibleBefore: '从草图到能跑能飞的硬件原型需要结构、电路、嵌入式全栈团队与天价开模费，普通人的奇思妙想永远停在草稿纸。',
      aiUnlock: 'AI 自动生成参数化 CAD、3D 神经仿真与控制代码，再直连快打供应链和具身机器人极客，把数月硬件研发压缩到 14 天。',
      firstStep: '今天一键匹配具身机器人科学家（David）与前 NVIDIA 3D 仿真创始人（Towaki），把草图转成可 3D 打印的最小可动关节并下单打样。',
      broadcastLine: '别让草图烂在纸上，AI出图纸、具身极客联手，14天造出真实能跑的实体机器人！',
      query: 'robotics open source hardware CAD PCB manufacturing drone prototype embodied AI founder',
      pairKeys: ['dir:shepherdrobotics.ai:david-fang', 'dir:outerport.com:towaki-takikawa'],
      relLeft: '具身控制极客',
      relRight: '神经仿真造物'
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
    callRoomId: `moonshot-${Date.now().toString(36)}`,
    callGuests: [], // 最多 4 位
    callTopic: '',
    callSeconds: 0,
    callTimer: null,
    activeSpeakerKey: 'nora',
    callLines: [],
    callSummaryOpen: false,
    callSummary: null,
    // Nostr 3-Tab 状态
    nostrTab: 'stream', // 'stream' | 'relays' | 'api'
    decryptedMap: {},   // { [eventId]: { ok, speaker, topic, text, error } }
    // 拖拽
    draggingKey: null,
    dragDepth: 0,
    dropTargetIdeaId: null,
    // 弹窗
    modal: null, // null | 'nostr' | 'models' | 'sources' | 'search' | 'add_idea'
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
   * Nostr 加密引擎 1:1 适配层（精确对齐 v27/nostr-encrypted-chat.js）
   * -------------------------------------------------------------------------- */
  function getNostrSnapshot() {
    const N = getNostrEngine();
    if (!N) {
      return {
        available: false,
        algorithm: 'AES-256-GCM / NIP-44 兼容',
        sigMode: 'local-vault',
        mode: 'vault',
        kind: 4,
        npub: 'npub1tianshenv27offlinevault00000000000000000000000000000000',
        pubkey: '',
        identitySource: 'local',
        nip07Connected: false,
        keyVersion: 1,
        relays: DEFAULT_RELAYS,
        records: []
      };
    }

    const cfg = (typeof N.getConfig === 'function' ? N.getConfig() : null) || {};
    const idObj = (typeof N.getIdentity === 'function' ? N.getIdentity() : null) || {};
    const stats = (typeof N.getStats === 'function' ? N.getStats() : null) || {};
    const records = typeof N.listEncryptedEvents === 'function' ? (N.listEncryptedEvents() || []) : [];
    const relaysRaw = Array.isArray(cfg.relays) && cfg.relays.length ? cfg.relays : DEFAULT_RELAYS;

    const relays = relaysRaw.map(r => (typeof r === 'string'
      ? { url: r, enabled: true, lastStatus: 'idle', lastError: '' }
      : {
          url: r.url || '',
          enabled: r.enabled !== false,
          lastStatus: r.lastStatus || r.status || 'idle',
          lastError: r.lastError || ''
        })).filter(r => r.url);

    return {
      available: true,
      algorithm: stats.cipherName || cfg.cipherName || 'AES-256-GCM / NIP-44 兼容',
      sigMode: stats.sigMode || idObj.sigMode || 'local-ephemeral',
      mode: cfg.mode || stats.mode || 'vault', // 'vault' | 'live-relay'
      kind: Number(cfg.eventKind ?? stats.eventKind ?? 4),
      npub: idObj.npub || 'npub1local...',
      pubkey: idObj.pubkey || '',
      identitySource: idObj.source || 'local',
      nip07Connected: Boolean(idObj.source === 'nip07' || idObj.nip07Connected),
      keyVersion: idObj.keyVersion || 1,
      relays,
      records
    };
  }

  function updateNostrBadgesInPlace() {
    const snap = getNostrSnapshot();
    const count = snap.records.length;
    root.querySelectorAll('.tv27-nostr-count').forEach(el => {
      el.textContent = String(count);
    });
    root.querySelectorAll('[data-e2ee-count]').forEach(el => {
      el.textContent = String(count);
    });
  }

  async function saveTurnToNostr({ roomId, topic, speaker, speakerKey, text }) {
    const N = getNostrEngine();
    if (!N || typeof N.saveEncryptedMessage !== 'function') return null;
    try {
      const saved = await Promise.resolve(N.saveEncryptedMessage({
        roomId: roomId || STATE.callRoomId,
        topic: topic || STATE.callTopic || '登月圆桌推演',
        speaker: speaker || STATE.twinName,
        speakerKey: speakerKey || 'nora',
        text: String(text || '')
      }));
      updateNostrBadgesInPlace();
      if (STATE.modal === 'nostr') render();
      return saved;
    } catch {
      return null;
    }
  }

  async function decryptNostrRecord(rec) {
    const N = getNostrEngine();
    if (!N || typeof N.decryptEvent !== 'function') {
      return { ok: false, error: 'Nostr 加密引擎未加载' };
    }
    try {
      const res = await Promise.resolve(N.decryptEvent(rec));
      if (!res || res.ok === false) {
        const reason = res?.reason || '';
        const msg = reason === 'DECRYPT_FAILED_WRONG_KEY'
          ? '解密失败：密钥已轮换，当前本地密钥无法解开该历史密文（已验证真实 AES-256-GCM 加密）'
          : (res?.error || res?.message || `解密失败（${reason || '密钥不匹配'}）`);
        return { ok: false, error: msg };
      }
      const p = res.payload || {};
      return {
        ok: true,
        verifiedId: res.verifiedId !== false,
        speaker: p.speakerName || p.speaker || '圆桌成员',
        topic: p.topic || '',
        text: p.text || res.plaintext || ''
      };
    } catch (err) {
      return {
        ok: false,
        error: err?.message || '解密失败：密钥已轮换或密文已损坏'
      };
    }
  }

  function getNostrIntegrationSnippet() {
    const N = getNostrEngine();
    if (N && typeof N.getIntegrationSnippet === 'function') {
      try {
        const s = N.getIntegrationSnippet();
        if (s && typeof s === 'string') return s;
      } catch {}
    }
    return `window.TianshenNostrChat.configure({ mode: 'live-relay', eventKind: 4 });
const saved = await window.TianshenNostrChat.saveEncryptedMessage({
  roomId: 'moonshot-01', topic: '光伏直供盒装超算', speaker: 'Sid', speakerKey: 'dir:liquidenergy.world:sid-ravikumar',
  text: '先把 1MW 离网 NanoDC 的度电 Token 成本测出来。'
});
const plain = await window.TianshenNostrChat.decryptEvent(saved.record);`;
  }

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

  function playTone(freq1, freq2, dur = 0.16, type = 'sine', vol = 0.07) {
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
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.19);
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
      bp.frequency.setValueAtTime(1700, now);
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
        const t = ctx.currentTime + i * 0.06;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.062, t + 0.015);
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
    root.querySelector('.tv27-toast')?.remove();
    const div = document.createElement('div');
    div.className = 'tv27-toast';
    div.setAttribute('role', 'status');
    div.textContent = msg;
    root.appendChild(div);
    STATE.toastTimer = setTimeout(() => div.remove(), 2900);
  }

  function spawnSplash(clientX, clientY) {
    const screenEl = root.querySelector('.tv27-screen');
    if (!screenEl) return;
    const rect = screenEl.getBoundingClientRect();
    const x = clientX && clientX >= rect.left && clientX <= rect.right
      ? clientX - rect.left
      : rect.width / 2;
    const y = clientY && clientY >= rect.top && clientY <= rect.bottom
      ? clientY - rect.top
      : rect.height / 2;
    const ripple = document.createElement('span');
    ripple.className = 'tv27-splash';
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
      org: c.organization || '前沿团队',
      initials: initialsOf(c.name),
      avatarUrl: resolveAvatar(c.avatarUrl),
      statusLabel: '公开分身在线',
      statusCls: 'is-iris',
      whyDefault: (c.companyDescription || c.bio || c.askFirst || '来自 2,181 真实前沿创始人库，具备高度相关硬核实战背景。').slice(0, 56),
      bio: c.bio || c.companyDescription || '',
      voicePitch: 0.90 + (Math.abs(String(c.key).length * 7) % 24) / 100,
      voiceRate: 1.02
    };
  }

  const PAIR_SEED_MAP = new Map(PAIR_PEOPLE_SEED.map(p => [p.key, {
    ...p,
    short: p.name.split(/\s+/)[0],
    initials: initialsOf(p.name),
    statusLabel: '公开分身在线',
    statusCls: '',
    voicePitch: 0.92 + (Math.abs(p.key.length * 11) % 20) / 100,
    voiceRate: 1.03
  }]));

  function findPerson(keyOrObj) {
    if (!keyOrObj) return null;
    if (typeof keyOrObj === 'object' && keyOrObj.name) return keyOrObj;
    const key = String(keyOrObj);

    const feat = FEATURED_PEOPLE.find(p => p.key === key || p.name === key || p.short === key);
    if (feat) {
      const fromCorpus = CORPUS?.findByKey?.(feat.key);
      const av = resolveAvatar(feat.avatarUrl) || resolveAvatar(fromCorpus?.avatarUrl);
      return {
        ...feat,
        avatarUrl: av,
        bio: fromCorpus?.bio || fromCorpus?.companyDescription || ''
      };
    }

    const fromCorpus = CORPUS?.findByKey?.(key);
    const seed = PAIR_SEED_MAP.get(key);
    if (fromCorpus) {
      const cp = corpusToPerson(fromCorpus);
      if (seed) {
        return {
          ...cp,
          avatarUrl: cp.avatarUrl || resolveAvatar(seed.avatarUrl),
          whyDefault: seed.whyDefault || cp.whyDefault
        };
      }
      return cp;
    }
    if (seed) {
      return { ...seed, avatarUrl: resolveAvatar(seed.avatarUrl) };
    }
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
    // 严格复用既有底层找人与实证打分架构：TwinPeopleCorpus.search + TwinScoringEngine.scoreCandidates
    const picked = [];
    const seen = new Set();
    const scoreByKey = new Map();
    let scoredCandidates = [];

    if (CORPUS?.search) {
      try {
        const res = CORPUS.search(idea?.query || idea?.title || '', { limit: 24, excludeKeys: [] });
        const scored = SCORING?.scoreCandidates ? SCORING.scoreCandidates(res, { iterationRound: 1 }) : null;
        scoredCandidates = scored?.candidates || (res?.matches || []).map(m => ({ person: m.person || m }));
        for (const item of scoredCandidates) {
          const person = item.person || item;
          if (!person?.key) continue;
          scoreByKey.set(person.key, {
            matchPct: item.matchPct || item.total || null,
            passedCount: item.passedCount ?? null,
            totalChecks: item.tenChecks?.length || 10,
            topDim: item.dimensions?.[0]?.summary || ''
          });
        }
      } catch {}
    }

    const attachScore = (personObj, fallbackPct = 88) => {
      if (!personObj) return null;
      const sc = scoreByKey.get(personObj.key);
      return {
        ...personObj,
        matchPct: sc?.matchPct || fallbackPct,
        passedCount: sc?.passedCount ?? 8,
        totalChecks: sc?.totalChecks || 10
      };
    };

    if (offset === 0) {
      (idea?.pairKeys || []).forEach((pk, idx) => {
        const p = attachScore(findPerson(pk), idx === 0 ? 94 : 91);
        if (p && !seen.has(p.key)) {
          seen.add(p.key);
          seen.add(p.name);
          picked.push(p);
        }
      });
    }

    if (scoredCandidates.length) {
      const start = (offset * 3) % Math.max(1, scoredCandidates.length);
      const ordered = [...scoredCandidates.slice(start), ...scoredCandidates.slice(0, start)];
      for (const item of ordered) {
        if (picked.length >= 3) break;
        const raw = item.person || item;
        if (!raw) continue;
        const p = attachScore(corpusToPerson(raw), item.matchPct || 86);
        if (p && !seen.has(p.key) && !seen.has(p.name)) {
          seen.add(p.key);
          seen.add(p.name);
          picked.push(p);
        }
      }
    }

    for (const f of FEATURED_PEOPLE) {
      if (picked.length >= 3) break;
      if (!seen.has(f.key)) {
        seen.add(f.key);
        picked.push(attachScore(findPerson(f.key), 85));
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
      if (`${f.name} ${f.short} ${f.role} ${f.org}`.toLowerCase().includes(q)) {
        const p = findPerson(f.key);
        seen.add(p.key);
        results.push(p);
      }
    }
    if (CORPUS?.allPeople) {
      const all = CORPUS.allPeople() || [];
      for (const c of all) {
        if (results.length >= 24) break;
        const hay = `${c.name || ''} ${c.organization || ''} ${c.role || ''} ${c.companyDescription || ''}`.toLowerCase();
        if (hay.includes(q) && !seen.has(c.key)) {
          seen.add(c.key);
          results.push(corpusToPerson(c));
        }
      }
    }
    if (results.length < 12 && CORPUS?.search) {
      try {
        const res = CORPUS.search(query, { limit: 12 });
        for (const m of (res?.matches || [])) {
          if (results.length >= 24) break;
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
    return findPerson('dir:angstrom-ai.com:jose-miguel-hernandez-lobato');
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
      : (STATE.activeIdea?.title || sky[STATE.airingIdx % Math.max(1, sky.length)]?.title || '登月计划即兴推演');
    STATE.modal = null;
    enterCallWithPeople(lucky, airingTopic, { fromDice: true });
    showToast(`🎲 盲盒空降：「${lucky.name}」· ${lucky.org}`);
    spawnSplash();
  }

  /* --------------------------------------------------------------------------
   * 动态 SVG 光束：光子桥（State 3：photonGrad + 双层 glow/path）+ 引力圆桌线（State 4）
   * -------------------------------------------------------------------------- */
  function drawBridgePhotons() {
    if (STATE.screenState !== 'match') return;
    const svg = root.querySelector('[data-bridge-svg]');
    const wrap = root.querySelector('[data-bridge-wrap]');
    if (!svg || !wrap) return;
    const svgRect = svg.getBoundingClientRect();
    if (!svgRect.width || !svgRect.height) return;
    svg.setAttribute('viewBox', `0 0 ${svgRect.width.toFixed(1)} ${svgRect.height.toFixed(1)}`);

    const avs = [...wrap.querySelectorAll('.tv27-bridge-av')];
    if (avs.length < 2) {
      svg.innerHTML = '';
      return;
    }

    const pts = avs.map(el => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - svgRect.left, y: r.top + r.height / 2 - svgRect.top };
    });

    const pal = MOOD_COLORS[MOODS[STATE.moodIdx] || 'quantum'];
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 + (i % 2 === 0 ? -24 : 24);
      const d = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      segs.push(`<path class="tv27-photon-glow" d="${d}" stroke="url(#photonGrad)"/>`);
      segs.push(`<path class="tv27-photon-path" d="${d}" stroke="url(#photonGrad)"/>`);
    }

    svg.innerHTML = `
      <defs>
        <linearGradient id="photonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${pal.from}"/>
          <stop offset="50%" stop-color="${pal.mid}"/>
          <stop offset="100%" stop-color="${pal.to}"/>
        </linearGradient>
      </defs>
      ${segs.join('')}
    `;
  }

  function drawCallGravityLines() {
    if (STATE.screenState !== 'call' || STATE.callSummaryOpen) return;
    const svg = root.querySelector('[data-call-svg]');
    const ring = root.querySelector('[data-gravity-ring]');
    if (!svg || !ring) return;
    const svgRect = svg.getBoundingClientRect();
    if (!svgRect.width || !svgRect.height) return;
    svg.setAttribute('viewBox', `0 0 ${svgRect.width.toFixed(1)} ${svgRect.height.toFixed(1)}`);

    const orbEl = ring.querySelector('.tv27-call-orb-wrap') || ring.querySelector('.orb-104');
    const guests = [...ring.querySelectorAll('.tv27-call-av')];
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
      const node = el.closest('.tv27-call-node');
      const isActive = node?.classList?.contains('is-speaking');
      return `<line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${gx.toFixed(1)}" y2="${gy.toFixed(1)}" style="${isActive ? 'opacity:0.92;stroke-width:2.5' : 'opacity:0.35'}"/>`;
    }).join('');
  }

  function scheduleDynamicSvgs() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (STATE.screenState === 'match') drawBridgePhotons();
        else if (STATE.screenState === 'call') drawCallGravityLines();
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 触感换台（切 4 套深空极光色相 + 220ms 激光棱镜扫描 + 弹幕轮换）
   * -------------------------------------------------------------------------- */
  function tuneChannel() {
    STATE.moodIdx = (STATE.moodIdx + 1) % MOODS.length;
    const filtered = getFilteredIdeas();
    if (filtered.length > 5) {
      STATE.tuneOffset = (STATE.tuneOffset + 3) % filtered.length;
      STATE.airingIdx = (STATE.airingIdx + 1) % filtered.length;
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
    showToast(`↻ 已切换深空极光色相 · ${pal.label}`);

    STATE.tuneTimer = setTimeout(() => {
      STATE.isTuning = false;
      root.querySelector('.tv27-chassis')?.classList.remove('is-tuning');
      syncOrbState();
    }, 240);
  }

  /* --------------------------------------------------------------------------
   * 实时语音引力房 + Nostr 全自动端到端加密存证（recordCallTurn）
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

  function recordCallTurn(turn) {
    if (!turn || !turn.text) return;
    STATE.activeSpeakerKey = turn.speakerKey || 'nora';
    STATE.callLines.push(turn);
    if (STATE.callLines.length > 24) STATE.callLines.shift();
    // 房内每条发言自动实时加密存入 Nostr Vault / Relay
    saveTurnToNostr({
      roomId: STATE.callRoomId,
      topic: STATE.callTopic,
      speaker: turn.speakerName || STATE.twinName,
      speakerKey: turn.speakerKey || 'nora',
      text: turn.text
    });
  }

  function buildGuestReply(guest, topic, opts = {}) {
    if (opts.fromDice) {
      return `哈喽！我是盲盒空降的 ${guest.name}（${guest.org}）公开分身。刚好撞上「${topic}」，结合我在 ${guest.org} 的前沿一线经验，咱们先把第一步最硬核的验证切口定下来！`;
    }
    const k = guest.key;
    if (k === 'dir:angstrom-ai.com:jose-miguel-hernandez-lobato') {
      return `我是剑桥大学 ML 教授、Ångström AI 联合创始人 Miguel 的公开分身。围绕「${topic}」，我们完全可以先跳过传统湿实验耗材，用第一性分子自由能模拟在 48 小时内筛出最高置信度的前 15 个候选分子。`;
    }
    if (k === 'dir:liquidenergy.world:sid-ravikumar') {
      return `我是 Liquid Energy 创始人 Sid 的公开分身。想在「${topic}」上破壁，最关键是绕开 5 年电网排队——把直流光伏、储能与液冷推理机柜预制成盒装单元，直接测算每度光的 Token 产出比。`;
    }
    if (k === 'dir:rasyn.ai:ansh-tiwari') {
      return `我是 Rasyn 创始人 Ansh 的公开分身。在「${topic}」上别先追求全自动大厂房，先定义 1 个清晰可测的化学/物理评测基准，让 AI 提出假设、实验台自动验证，跑通最小闭环进化。`;
    }
    if (k === 'dir:koyal.ai:gauri-agarwal') {
      return `我是 Koyal AI 联合创始人兼 CTO Gauri 的公开分身。针对「${topic}」，别陷入大制片厂流程——先用 90 秒角色一致的音画先导片验证世界观与情绪张力，一人剧组也能做出院线级冲击力。`;
    }
    if (k === 'dir:orcaaerospace.com:hakan-chunton') {
      return `我是 Orca Aerospace 联合创始人兼 CTO Hakan 的公开分身。围绕「${topic}」，把决策从中心延迟链路搬到边缘自主执行是关键——先在极端故障仿真里验证自主控制边界，再逐步放权。`;
    }
    if (k === 'dir:alterauth.com:srikar-dandamuraju') {
      return `我是 Alter 创始人 Srikar 的公开分身。在「${topic}」上千万别用静态管理员 Key 裸奔——给每一次代理动作签发最小权限、瞬时过期的零信任凭证，才能真正把十亿代理放进生产系统。`;
    }
    return `我是 ${guest.name}（${guest.org}）的公开分身。围绕「${topic}」，结合我在 ${guest.org} 的硬核实战经验，建议先锁死 1 个 7 天内可跑出物理或真实数据的最小破壁原型，再向外放大。`;
  }

  function playCallSequence(turns) {
    const epoch = ++STATE.turnEpoch;
    cancelSpeech();
    turns.forEach((turn, idx) => {
      setTimeout(() => {
        if (STATE.turnEpoch !== epoch || STATE.screenState !== 'call' || STATE.callSummaryOpen) return;
        recordCallTurn(turn);
        render();
        speakText(turn.text, turn.pitch || 1.0, turn.rate || 1.04);
      }, idx === 0 ? 120 : idx * 2350);
    });
  }

  function enterCallWithPeople(peopleOrKeys, topic, opts = {}) {
    const arr = Array.isArray(peopleOrKeys) ? peopleOrKeys : [peopleOrKeys];
    const resolved = arr.map(findPerson).filter(Boolean);
    const sky = getSkyIdeas();
    const defaultTopic = STATE.activeIdea?.title || sky[STATE.airingIdx % Math.max(1, sky.length)]?.title || '登月计划实时推演';

    if (STATE.screenState !== 'call') {
      STATE.screenState = 'call';
      STATE.callRoomId = `moonshot-${Date.now().toString(36)}`;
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
        text: `已接通 Nostr 端到端加密登月语音房，我们直接推演「${STATE.callTopic}」。随时开口打断我，或把右侧任意硬核创始人拖进圆桌一起拆解第一步！`,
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
          text: `${names} 已就位加密圆桌。建议立刻对齐今天就能启动的最小技术验证动作，本场全部推演正通过 Nostr 端到端加密自动存证。`,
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
      STATE.callRoomId = `moonshot-${Date.now().toString(36)}`;
      STATE.callSeconds = 0;
      STATE.callLines = [];
      STATE.callSummaryOpen = false;
      STATE.callTopic = clean.slice(0, 20);
      startCallTimer();
    }

    recordCallTurn({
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
        systemPrompt: `你是用户的 1:1 分身 ${STATE.twinName}，正在深空登月语音推演房中。请用极简、硬核、直白的简体中文（不超过 2 句话）回应用户并给出具体破壁第一步。`,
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
        text: /卡点|瓶颈|技术|资源|风险|难/.test(clean)
          ? `围绕「${STATE.callTopic}」最大的卡点：别被传统十亿美元基建吓退，真正决定生死的是最小物理/数据闭环的单位经济性——先把 1 个真实样本跑通，资源会自动向确定性靠拢。`
          : /第一步|下手|拆解|怎么|启动/.test(clean)
            ? `最硬核的第一步：今天先锁定 1 个可量化验收指标，用开源模型+我的 ${g.org} 路线图拆成 7 天原型，不用等团队招满就能看到真实信号。`
            : `收到你说的「${clean.slice(0, 22)}」——结合 ${g.org} 的一线破壁经验，建议今天就把这条关键假设放进最小闭环里实测！`,
        pitch: g.voicePitch || 0.96,
        rate: g.voiceRate || 1.02
      });
    } else {
      turns.push({
        speakerKey: 'nora',
        speakerName: `${STATE.twinName}（你的 1:1 分身）`,
        text: replyText || `收到「${clean.slice(0, 22)}」，已自动通过 Nostr 端到端加密存证。你可以从右侧再拖一位前沿创始人入座，或挂断后把它变成高亮登月弹幕放回电视！`,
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
    const snap = getNostrSnapshot();
    STATE.callSummary = {
      title: `登月新火花：${STATE.callTopic.slice(0, 12)}`,
      consensus: `与 ${guestsStr} 完成推演：用 AI + 专家分身绕开传统百亿重资产枷锁，7 天内跑通最小真实验证闭环（已端到端加密存证 ${snap.records.length} 条）。`,
      nextSteps: [
        STATE.callGuests.length
          ? `将 1 页破壁路线图发给 ${STATE.callGuests[0].name} 确认首轮技术/资源协同`
          : '一键匹配 2 位最硬核的前沿创始人进入下一轮方案共创',
        '打开「🔐 Nostr 加密」随时查看或导出本场完整端到端密文纪要'
      ],
      pairKeys: STATE.callGuests.length >= 2
        ? [STATE.callGuests[0].key, STATE.callGuests[1].key]
        : STATE.callGuests.length === 1
          ? [STATE.callGuests[0].key, 'dir:angstrom-ai.com:jose-miguel-hernandez-lobato']
          : ['dir:angstrom-ai.com:jose-miguel-hernandez-lobato', 'dir:liquidenergy.world:sid-ravikumar']
    };
    STATE.callSummaryOpen = true;
    render();
  }

  function recycleCallIntoNewIdea() {
    if (!STATE.callSummary) return;
    const newIdea = {
      id: `moon_call_${Date.now()}`,
      channel: 'frontier',
      isUserDanmaku: true,
      title: STATE.callSummary.title,
      hook: STATE.callSummary.consensus.slice(0, 32),
      source: '刚刚加密推演 · 新登月火花',
      requiredScopes: [],
      impossibleBefore: '过去这类高壁垒跨界方向需要庞大机构与数千万美元前期投入，个体根本无从切入。',
      aiUnlock: STATE.callSummary.consensus,
      firstStep: STATE.callSummary.nextSteps[0],
      broadcastLine: `刚刚加密圆桌沉淀出一条新登月火花：${STATE.callSummary.title}，点进去立刻匹配下一位破壁合伙人。`,
      query: STATE.callTopic,
      pairKeys: STATE.callSummary.pairKeys,
      relLeft: '圆桌共识验证',
      relRight: '硬核破壁协同'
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
    showToast('✦ 新灵感已化作高亮 VIP 弹幕飞入深空电视！');
    render();
  }

  /* --------------------------------------------------------------------------
   * 自主广播时钟（弹幕流原位无刷新轮播，绝不打断 CSS 飞行动效）
   * -------------------------------------------------------------------------- */
  function syncBroadcastAiringInPlace(airing) {
    if (!airing) return;
    const subEl = root.querySelector('.tv27-host-sub');
    if (subEl) subEl.textContent = airing.broadcastLine;
    const ctaEl = root.querySelector('.tv27-host-cta');
    if (ctaEl) ctaEl.setAttribute('data-open-idea', airing.id);
    root.querySelectorAll('.tv27-dm-pill').forEach(pill => {
      const id = pill.getAttribute('data-open-idea');
      const isNow = id === airing.id;
      pill.classList.toggle('is-airing', isNow);
      const tag = pill.querySelector('.tv27-dm-tag');
      if (tag) {
        const baseTag = pill.getAttribute('data-base-tag') || '登月';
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
      if (root.querySelector('.tv27-sky-stage.is-danmaku-mode')) {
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
   * State 1：5 轨深空极光弹幕流（15 条严格零跨轨重样）
   * -------------------------------------------------------------------------- */
  const DANMAKU_LANES = [
    { dur: '30s', delay: '-4s',  gap: '48px' },
    { dur: '37s', delay: '-21s', gap: '58px' },
    { dur: '27s', delay: '-12s', gap: '46px' },
    { dur: '41s', delay: '-29s', gap: '56px' },
    { dur: '33s', delay: '-9s',  gap: '50px' }
  ];

  function danmakuTintClass(idea) {
    if (idea.isUserDanmaku) return 'is-vip';
    if (idea.channel === 'frontier') return 'is-tint-quantum';
    if (idea.channel === 'creation') return 'is-tint-solar';
    return 'is-tint-superconduct';
  }

  function danmakuBaseTag(idea) {
    if (idea.isUserDanmaku) return '✦ 我的灵感';
    if (idea.channel === 'frontier') return '极限探索';
    if (idea.channel === 'humanity') return '改写生命';
    return '超维创造';
  }

  function renderDanmakuItem(idea, isAiring, isClone = false) {
    const p1 = findPerson(idea.pairKeys?.[0]);
    const p2 = findPerson(idea.pairKeys?.[1]);
    const baseTag = danmakuBaseTag(idea);
    const tint = danmakuTintClass(idea);
    return `
      <div role="button" tabindex="${isClone ? '-1' : '0'}"
        class="tv27-float-idea tv27-dm-pill ${tint} ${isAiring ? 'is-airing' : ''}"
        data-open-idea="${esc(idea.id)}"
        data-idea-dropzone="${esc(idea.id)}"
        data-base-tag="${esc(baseTag)}"
        aria-label="${esc(idea.title)}">
        <span class="tv27-dm-tag">${isAiring ? '● 播报' : esc(baseTag)}</span>
        <span class="tv27-dm-text">${esc(idea.title)}</span>
        ${(p1 || p2) ? `
          <span class="tv27-dm-avatars" aria-hidden="true">
            ${p1 ? avatarHtml(p1, 'tv27-mini-av', 9) : ''}
            ${p2 ? avatarHtml(p2, 'tv27-mini-av', 9) : ''}
          </span>
        ` : ''}
        <span class="tv27-dm-go">找人 →</span>
      </div>
    `;
  }

  function buildDanmakuLanes(list) {
    const laneCount = DANMAKU_LANES.length;
    const buckets = Array.from({ length: laneCount }, () => []);
    list.forEach((idea, idx) => {
      buckets[idx % laneCount].push(idea);
    });
    // 15 条跨 5 轨严格零跨轨重样（每轨恰好 3 条）；单频道筛选时错位补齐至 3 条确保无缝滚动
    return buckets.map((bucket, laneIdx) => {
      const items = bucket.slice();
      let cursor = laneIdx * 2 + 1;
      while (items.length < 3 && list.length > 0) {
        items.push(list[cursor % list.length]);
        cursor += 1;
      }
      return items;
    });
  }

  function renderBroadcastState() {
    const list = getSkyIdeas();
    if (!list.length) {
      return `
        <div class="tv27-focus-view">
          <div class="tv27-focus-center">
            <h2 class="tv27-focus-title">${STATE.channelFilter !== 'all' ? '该频道暂无可播弹幕' : '所有数据源已暂停'}</h2>
            <p class="tv27-ms-body" style="max-width:560px;color:var(--ink-2)">${STATE.channelFilter !== 'all'
              ? '当前频道筛选与数据源授权下暂无可播 Idea，可以切回「全部灵感」或开启更多数据源。'
              : '你已关闭全部数据源，深空电视不会凭空编造内容。重新开启任意源，或直接发射一条你的大胆 Idea 弹幕。'}</p>
            <div class="tv27-focus-actions">
              ${STATE.channelFilter !== 'all' ? `<button type="button" class="tv27-cta-primary" data-channel-filter="all">切回全部灵感</button>` : ''}
              <button type="button" class="tv27-cta-ghost" data-open-modal="sources">打开数据源设置</button>
            </div>
          </div>
        </div>
      `;
    }

    const safeIdx = STATE.airingIdx % list.length;
    const airing = list[safeIdx];
    const lanes = buildDanmakuLanes(list);

    return `
      <div class="tv27-sky-stage is-danmaku-mode" data-sky-stage>
        <div class="tv27-dm-top-bar">
          <span class="tv27-dm-hint">灵感弹幕实时广播 · 悬停定格 · 点击一键找人匹配 · 拖人脉砸弹幕直接加密开麦</span>
          <button type="button" class="tv27-add-idea" data-open-modal="add_idea">+ 发 Idea 弹幕</button>
        </div>

        <div class="tv27-dm-sky ${STATE.paused ? 'is-paused' : ''}" data-dm-sky>
          ${lanes.map((laneIdeas, idx) => {
            const cfg = DANMAKU_LANES[idx];
            const groupHtml = laneIdeas.map(it => renderDanmakuItem(it, it.id === airing.id, false)).join('');
            const cloneHtml = laneIdeas.map(it => renderDanmakuItem(it, it.id === airing.id, true)).join('');
            return `
              <div class="tv27-dm-lane" data-dm-lane="${idx}">
                <div class="tv27-dm-track" style="--dm-dur:${cfg.dur};--dm-delay:${cfg.delay};--dm-gap:${cfg.gap}">
                  <div class="tv27-dm-group">${groupHtml}</div>
                  <div class="tv27-dm-group" aria-hidden="true">${cloneHtml}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="tv27-host-podium">
          <div class="tv27-host-orb-row">
            <div class="tv27-wave-bars ${STATE.paused ? 'is-idle' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
            <div class="tv27-host-orb-wrap" data-chat-airing-now title="轻点直接和 ${esc(STATE.twinName)} 语音推演这条登月计划">
              <canvas class="orb-64" data-orb="64" data-orb-variant="nora" aria-hidden="true"></canvas>
            </div>
            <button type="button" class="tv27-host-cta" data-open-idea="${esc(airing.id)}">看破壁拆解 →</button>
          </div>
          <p class="tv27-host-sub">${esc(airing.broadcastLine)}</p>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * State 2：聚焦巨幕「登月三段式」（.tv27-moonshot-grid + 3× .tv27-ms-card）
   * -------------------------------------------------------------------------- */
  function renderFocusState() {
    const idea = STATE.activeIdea || getSkyIdeas()[0];
    if (!idea) return renderBroadcastState();
    return `
      <div class="tv27-focus-view">
        <div class="tv27-view-head">
          <button type="button" class="tv27-back-btn" data-back-broadcast>← 回到弹幕广播</button>
          <span class="tv27-focus-eyebrow">${esc(idea.source)}</span>
        </div>

        <div class="tv27-focus-center">
          <h1 class="tv27-focus-title">${esc(idea.title)}</h1>

          <div class="tv27-moonshot-grid">
            <article class="tv27-ms-card is-past">
              <div class="tv27-ms-label">01 · 过去为何无解</div>
              <p class="tv27-ms-body">${esc(idea.impossibleBefore || '')}</p>
            </article>
            <article class="tv27-ms-card is-unlock">
              <div class="tv27-ms-label">02 · AI + 分身如何破壁</div>
              <p class="tv27-ms-body">${esc(idea.aiUnlock || '')}</p>
            </article>
            <article class="tv27-ms-card is-step">
              <div class="tv27-ms-label">03 · 今天第一步</div>
              <p class="tv27-ms-body">${esc(idea.firstStep || '')}</p>
            </article>
          </div>

          <div class="tv27-focus-actions">
            <button type="button" class="tv27-cta-primary" data-match-idea-now>✦ 一键匹配能帮我做成的人</button>
            <button type="button" class="tv27-cta-ghost" data-chat-idea-now>🎙 和 ${esc(STATE.twinName)} 语音推演</button>
          </div>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * State 3：光子桥匹配（photonGrad + .tv27-photon-glow / .tv27-photon-path）
   * -------------------------------------------------------------------------- */
  function renderMatchState() {
    const idea = STATE.activeIdea || getSkyIdeas()[0];
    const people = STATE.matchedPeople.length ? STATE.matchedPeople : computeMatchesForIdea(idea, 0);
    const pA = people[0];
    const pB = people[1];

    return `
      <div class="tv27-match-view">
        <div class="tv27-view-head">
          <button type="button" class="tv27-back-btn" data-back-focus>← 返回灵感拆解</button>
          <span class="tv27-view-title">为「${esc(idea.title)}」实时匹配的人 ⇄ 人光子桥（六维实证打分）</span>
          <button type="button" class="tv27-back-btn" data-shuffle-match>↻ 换一批</button>
        </div>

        <div class="tv27-bridge-wrap" data-bridge-wrap>
          <svg class="tv27-bridge-svg" data-bridge-svg aria-hidden="true"></svg>

          <div class="tv27-bridge-nodes">
            <div class="tv27-bridge-node">
              <div class="tv27-bridge-av is-you">你</div>
              <span class="tv27-bridge-name">你 + ${esc(STATE.twinName)}</span>
              <span class="tv27-bridge-org">发起方</span>
            </div>

            ${pA ? `
              <span class="tv27-bridge-rel">${esc(idea.relLeft || '核心破壁力')}</span>
              <div class="tv27-bridge-node">
                ${avatarHtml(pA, 'tv27-bridge-av', 20)}
                <span class="tv27-bridge-name">${esc(pA.name)}</span>
                <span class="tv27-bridge-org">${esc(pA.org)}</span>
              </div>
            ` : ''}

            ${pB ? `
              <span class="tv27-bridge-rel">${esc(idea.relRight || '互补加速力')}</span>
              <div class="tv27-bridge-node">
                ${avatarHtml(pB, 'tv27-bridge-av', 20)}
                <span class="tv27-bridge-name">${esc(pB.name)}</span>
                <span class="tv27-bridge-org">${esc(pB.org)}</span>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="tv27-match-grid">
          ${people.map(p => `
            <div class="tv27-match-card" draggable="true" data-drag-person="${esc(p.key)}">
              <div class="tv27-mc-head">
                ${avatarHtml(p, 'tv27-mc-av', 15)}
                <div style="min-width:0;flex:1">
                  <div class="tv27-mc-name">${esc(p.name)}</div>
                  <div class="tv27-mc-role">${esc(p.role)}</div>
                </div>
              </div>
              <p class="tv27-mc-why">${esc(p.whyDefault)}</p>
              <div class="tv27-mc-foot">
                <span class="tv27-score-chip">适配 ${esc(p.matchPct || 90)}% · ${esc(p.passedCount || 8)}/${esc(p.totalChecks || 10)} 实证</span>
                <button type="button" class="tv27-pull-btn" data-pull-to-call="${esc(p.key)}">拉进加密房</button>
              </div>
            </div>
          `).join('')}
        </div>

        ${pA && pB ? `
          <div class="tv27-match-foot">
            <button type="button" class="tv27-cta-primary" data-call-pair-now>📞 双人一起加密开麦（3 人圆桌）</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * State 4：深空语音引力房（含可点击 .tv27-e2ee-badge 实时端到端加密存证）
   * -------------------------------------------------------------------------- */
  function renderCallState() {
    if (STATE.callSummaryOpen && STATE.callSummary) {
      const sum = STATE.callSummary;
      return `
        <div class="tv27-call-view">
          <div class="tv27-call-stage">
            <div class="tv27-summary-card">
              <span class="tv27-focus-eyebrow" style="align-self:flex-start">圆桌通话小结 · 已端到端加密存证</span>
              <h2 class="tv27-summary-title">${esc(sum.title)}</h2>
              <p class="tv27-summary-consensus"><b>核心破壁共识：</b>${esc(sum.consensus)}</p>
              <div class="tv27-summary-steps">
                ${sum.nextSteps.map(st => `<div>☐ ${esc(st)}</div>`).join('')}
              </div>
              <div class="tv27-summary-actions">
                <button type="button" class="tv27-cta-primary" style="height:40px;padding:0 20px;font-size:13px" data-recycle-idea>✦ 变成高亮弹幕放回电视</button>
                <button type="button" class="tv27-back-btn" style="height:40px;padding:0 16px" data-open-nostr-stream>🔐 查看密文存证</button>
                <button type="button" class="tv27-back-btn" style="height:40px;padding:0 16px" data-back-broadcast>回弹幕广播</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const mm = String(Math.floor(STATE.callSeconds / 60)).padStart(2, '0');
    const ss = String(STATE.callSeconds % 60).padStart(2, '0');
    const latest = STATE.callLines[STATE.callLines.length - 1];
    const nostrSnap = getNostrSnapshot();

    const seatedKeys = new Set(STATE.callGuests.map(g => g.key));
    const suggestPerson = STATE.callGuests.length < 4
      ? FEATURED_PEOPLE.map(p => findPerson(p.key)).find(p => p && !seatedKeys.has(p.key))
      : null;

    const leftGuests = STATE.callGuests.filter((_, idx) => idx % 2 === 1);
    const rightGuests = STATE.callGuests.filter((_, idx) => idx % 2 === 0);

    const renderGuestNode = (g) => `
      <div class="tv27-call-node ${STATE.activeSpeakerKey === g.key ? 'is-speaking' : ''}">
        <div class="tv27-call-av-wrap">
          ${avatarHtml(g, 'tv27-call-av', 20)}
          <button type="button" class="tv27-call-rm" data-eject-guest="${esc(g.key)}" title="请出圆桌">✕</button>
        </div>
        <span class="tv27-call-name">${esc(g.short)}</span>
        <span class="tv27-call-role">${esc(g.org)}</span>
      </div>
    `;

    return `
      <div class="tv27-call-view">
        <div class="tv27-view-head">
          <div class="tv27-call-head-left">
            <span class="tv27-live-pill"><span class="tv27-live-dot"></span><span>推演中</span></span>
            <span class="tv27-call-timer" data-call-clock>${mm}:${ss}</span>
            <button type="button" class="tv27-e2ee-badge" data-open-nostr-stream title="点击查看 Nostr 实时密文流与本地密钥解密预览">
              🔐 Nostr 端到端加密 · 已存证 <span data-e2ee-count>${nostrSnap.records.length}</span> 条
            </button>
            <span class="tv27-view-title">议题：${esc(STATE.callTopic)}</span>
          </div>
          <button type="button" class="tv27-hangup-btn" data-hangup-call>挂断并沉淀</button>
        </div>

        <div class="tv27-call-stage">
          <div class="tv27-gravity-ring" data-gravity-ring>
            <svg class="tv27-call-svg" data-call-svg aria-hidden="true"></svg>

            <div class="tv27-call-nodes">
              ${leftGuests.map(renderGuestNode).join('')}

              <div class="tv27-call-node ${STATE.activeSpeakerKey === 'nora' ? 'is-speaking' : ''}">
                <div class="tv27-call-orb-wrap">
                  <canvas class="orb-104" data-orb="104" data-orb-variant="nora" aria-hidden="true"></canvas>
                </div>
                <span class="tv27-call-name">${esc(STATE.twinName)}</span>
                <span class="tv27-call-role">你的 1:1 分身</span>
              </div>

              ${rightGuests.map(renderGuestNode).join('')}
            </div>
          </div>

          <div class="tv27-call-sub-box">
            <span class="tv27-call-speaker">${esc(latest?.speakerName || `${STATE.twinName} · Nostr 端到端加密已接通`)}</span>
            <p class="tv27-call-sub">${esc(latest?.text || '随时开口打断，或从右侧把任意硬核创始人拖进电视加入登月圆桌。')}</p>
          </div>

          <div class="tv27-quick-row">
            <button type="button" class="tv27-quick-pill" data-quick-say="帮我拆解第一步怎么下手？">🎙 帮我拆解第一步怎么下手？</button>
            <button type="button" class="tv27-quick-pill" data-quick-say="最大的技术/资源卡点在哪？">🎙 最大的技术/资源卡点在哪？</button>
            ${suggestPerson
              ? `<button type="button" class="tv27-quick-pill" data-quick-add-person="${esc(suggestPerson.key)}">+ 拉 ${esc(suggestPerson.short)} 进圆桌</button>`
              : `<button type="button" class="tv27-quick-pill" data-serendipity-dice>🎲 再抽一位盲盒</button>`}
          </div>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * 🔐 Nostr 加密聊天与开发者接口 3-Tab 弹窗（stream / relays / api）
   * -------------------------------------------------------------------------- */
  function renderNostrModal() {
    const snap = getNostrSnapshot();
    const recordsDesc = [...snap.records].reverse();
    const modeLabel = snap.mode === 'live-relay' ? '📡 Live Relay 真实推送' : '🛡 Vault 本地加密保险箱';

    function renderRelayBadge(rec) {
      const st = rec.relayStatus || 'vault-sealed';
      if (st === 'published') {
        const okN = (rec.relayResults || []).filter(r => r.ok).length;
        return `<span class="tv27-status-tag">已推送 ${okN || 1} Relay ✓</span>`;
      }
      if (st === 'partial') {
        return `<span class="tv27-status-tag is-warm">部分 Relay 成功</span>`;
      }
      if (st === 'failed' || st === 'pending') {
        return `<span class="tv27-status-tag is-warm">待补推（本地已存）</span>`;
      }
      return `<span class="tv27-status-tag is-iris">Vault 本地存证</span>`;
    }

    return `
      <div class="tv27-scrim" data-close-modal>
        <section class="tv27-modal" data-stop role="dialog" aria-modal="true" aria-label="Nostr 加密聊天与开发者接口">
          <div class="tv27-modal-head">
            <div>
              <h2 class="tv27-modal-title">🔐 Nostr 端到端加密聊天与开发者接口</h2>
              <p class="tv27-modal-sub">语音引力房的每条发言均自动经 Web Crypto 真加密封装为标准 Nostr 事件，本地绝不存储明文。</p>
            </div>
            <button type="button" class="tv27-close" data-close-modal>✕</button>
          </div>

          <div class="tv27-tabs">
            <button type="button" class="tv27-tab-btn ${STATE.nostrTab === 'stream' ? 'is-on' : ''}" data-nostr-tab="stream">实时密文流 (${snap.records.length})</button>
            <button type="button" class="tv27-tab-btn ${STATE.nostrTab === 'relays' ? 'is-on' : ''}" data-nostr-tab="relays">中继与身份</button>
            <button type="button" class="tv27-tab-btn ${STATE.nostrTab === 'api' ? 'is-on' : ''}" data-nostr-tab="api">开发者接口</button>
          </div>

          <div class="tv27-modal-body">
            ${STATE.nostrTab === 'stream' ? `
              <div class="tv27-nostr-bar">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0">
                  <span class="tv27-status-tag">${esc(snap.algorithm)}</span>
                  <span class="tv27-pill-tag">${esc(modeLabel)}</span>
                  <span class="num-mono" style="font-size:11.5px;color:var(--ink-2)">已存证 ${snap.records.length} 条</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <button type="button" class="tv27-btn-sm is-primary" data-nostr-test-msg>🧪 发一条测试密文</button>
                  <button type="button" class="tv27-btn-sm" data-nostr-export>导出加密 JSON</button>
                  <button type="button" class="tv27-btn-sm is-danger" data-nostr-clear>清空</button>
                </div>
              </div>

              <div class="tv27-nostr-stream">
                ${recordsDesc.length ? recordsDesc.map(rec => {
                  const ev = rec.event || rec;
                  const evId = String(ev.id || rec.id || '');
                  const shortId = evId.length > 22 ? `${evId.slice(0, 12)}…${evId.slice(-8)}` : (evId || 'sha256-pending');
                  const dec = STATE.decryptedMap[evId];
                  return `
                    <article class="tv27-nostr-card">
                      <div class="tv27-nostr-meta">
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                          <span class="tv27-pill-tag num-mono">kind:${esc(ev.kind ?? snap.kind)}</span>
                          <span title="完整事件 SHA-256 ID：${esc(evId)}">id:${esc(shortId)}</span>
                          <span>${esc(formatUnixTime(ev.created_at || rec.savedAt))}</span>
                          ${rec.keyVersion ? `<span>kv${esc(rec.keyVersion)}</span>` : ''}
                        </div>
                        ${renderRelayBadge(rec)}
                      </div>

                      <div class="tv27-nostr-cipher" title="真实加密 Base64 密文载荷">${esc(ev.content || '')}</div>

                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                        <span class="num-mono" style="font-size:11px;color:var(--ink-3)">
                          roomHash:${esc(rec.roomHash || 'n/a')} · cipher:${esc(rec.cipher || snap.algorithm)}
                        </span>
                        <button type="button" class="tv27-btn-sm" data-nostr-decrypt="${esc(evId)}">
                          ${dec ? '隐藏明文' : '🔑 本地密钥解密预览'}
                        </button>
                      </div>

                      ${dec ? (dec.ok ? `
                        <div class="tv27-nostr-plain">
                          <div style="font-size:11.5px;font-weight:700;color:#6EE7B7;margin-bottom:3px">
                            ✓ SHA-256 校验通过 · ${esc(dec.speaker || '圆桌发言')}${dec.topic ? ` · 「${esc(dec.topic)}」` : ''}
                          </div>
                          <div>${esc(dec.text)}</div>
                        </div>
                      ` : `
                        <div class="tv27-nostr-plain" style="background:rgba(244,63,94,0.12);border-left-color:#FB7185;color:#FDA4AF">
                          ✕ ${esc(dec.error || '解密失败：密钥已轮换')}
                        </div>
                      `) : ''}
                    </article>
                  `;
                }).join('') : `
                  <div style="padding:28px 16px;text-align:center;color:var(--ink-3);font-size:13px">
                    当前暂无密文事件。点击上方「🧪 发一条测试密文」或拖任意人脉进电视开麦，每条发言都会实时端到端加密存入这里。
                  </div>
                `}
              </div>
            ` : STATE.nostrTab === 'relays' ? `
              <div class="tv27-nostr-kv">
                <span style="color:var(--ink-3)">身份来源</span>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                  <span class="tv27-status-tag ${snap.nip07Connected ? '' : 'is-iris'}">
                    ${snap.nip07Connected ? 'NIP-07 浏览器扩展' : `本地加密密钥 (v${snap.keyVersion})`}
                  </span>
                  <button type="button" class="tv27-btn-sm" data-nostr-copy-npub>复制 npub</button>
                </div>
                <span style="color:var(--ink-3)">Nostr 公钥</span>
                <span class="num-mono" style="word-break:break-all;color:#A7F3D0">${esc(snap.npub)}</span>
                <span style="color:var(--ink-3)">密钥操作</span>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <button type="button" class="tv27-btn-sm is-primary" data-nostr-nip07>⚡ 连接 NIP-07 扩展</button>
                  <button type="button" class="tv27-btn-sm" data-nostr-rotate-key>↻ 轮换本地密钥</button>
                  <span style="font-size:11px;color:var(--ink-3)">轮换后旧密文将无法解密，可现场验真</span>
                </div>
              </div>

              <div class="tv27-plan-row">
                <button type="button" class="tv27-plan-card ${snap.mode !== 'live-relay' ? 'is-on' : ''}" data-nostr-mode="vault" style="text-align:left">
                  <strong style="font-size:13px">🛡 Vault 本地加密保险箱</strong>
                  <span style="font-size:11.5px;color:var(--ink-3)">默认零报错 · 浏览器离线 Web Crypto 真实加密落盘</span>
                </button>
                <button type="button" class="tv27-plan-card ${snap.mode === 'live-relay' ? 'is-on' : ''}" data-nostr-mode="live-relay" style="text-align:left">
                  <strong style="font-size:13px">📡 Live Relay 真实推送</strong>
                  <span style="font-size:11.5px;color:var(--ink-3)">通过 WebSocket 实时广播至已启用公网中继</span>
                </button>
              </div>

              <div class="tv27-list-row" style="flex-wrap:wrap">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <span style="font-size:12px;color:var(--ink-3)">Event Kind：</span>
                  ${[
                    { k: 4, label: 'kind:4 (私密 DM)' },
                    { k: 14, label: 'kind:14 (NIP-17 密封)' },
                    { k: 30078, label: 'kind:30078 (应用存证)' }
                  ].map(item => `
                    <button type="button" class="tv27-ch-pill ${snap.kind === item.k ? 'is-on' : ''}" data-nostr-kind="${item.k}">${item.label}</button>
                  `).join('')}
                </div>
                <button type="button" class="tv27-btn-sm" data-nostr-flush>补推待发事件</button>
              </div>

              <div style="display:flex;flex-direction:column;gap:8px">
                <div style="font-size:12.5px;font-weight:700;color:var(--ink-2)">Relay 中继列表</div>
                ${snap.relays.map(r => `
                  <div class="tv27-list-row">
                    <div style="min-width:0;display:flex;align-items:center;gap:8px">
                      <span class="tv27-nostr-dot" style="opacity:${r.enabled ? '1' : '0.28'}"></span>
                      <span class="num-mono" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.url)}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex:none">
                      <button type="button" class="tv27-btn-sm ${r.enabled ? 'is-primary' : ''}" data-nostr-toggle-relay="${esc(r.url)}">${r.enabled ? '已启用' : '已停用'}</button>
                      <button type="button" class="tv27-close" style="width:28px;height:28px;flex:0 0 28px" data-nostr-remove-relay="${esc(r.url)}" title="删除中继">✕</button>
                    </div>
                  </div>
                `).join('')}

                <form style="display:flex;gap:8px;margin-top:2px" data-nostr-add-relay-form>
                  <input type="url" class="tv27-input" name="relayUrl" placeholder="添加自定义中继（如 wss://relay.nostr.band）" required>
                  <button type="submit" class="tv27-btn-sm is-primary" style="height:38px;padding:0 16px;flex:none">+ 添加 Relay</button>
                </form>
              </div>
            ` : `
              <div class="tv27-api-grid">
                <div class="tv27-api-card">
                  <strong class="num-mono" style="font-size:12.5px;color:#38BDF8">configure(options)</strong>
                  <p style="margin:0;font-size:12px;line-height:1.5;color:var(--ink-2)">动态切换 vault / live-relay 模式、eventKind（4/14/30078）与自定义中继节点。</p>
                </div>
                <div class="tv27-api-card">
                  <strong class="num-mono" style="font-size:12.5px;color:#38BDF8">setCipherAdapter(adapter)</strong>
                  <p style="margin:0;font-size:12px;line-height:1.5;color:var(--ink-2)">热插拔注入生产级 NIP-44 v2、MLS 群组协议或企业级 HSM 加解密器。</p>
                </div>
                <div class="tv27-api-card">
                  <strong class="num-mono" style="font-size:12.5px;color:#38BDF8">saveEncryptedMessage(msg)</strong>
                  <p style="margin:0;font-size:12px;line-height:1.5;color:var(--ink-2)">加密封装房间发言为标准 Nostr 事件（含 SHA-256 id），自动存证或广播。</p>
                </div>
                <div class="tv27-api-card">
                  <strong class="num-mono" style="font-size:12.5px;color:#38BDF8">decryptEvent(record)</strong>
                  <p style="margin:0;font-size:12px;line-height:1.5;color:var(--ink-2)">校验事件哈希并用当前密钥或自定义适配器实时还原明文，轮换后自动拒绝旧密文。</p>
                </div>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <span style="font-size:12.5px;font-weight:700;color:var(--ink-2)">即插即用接入代码（window.TianshenNostrChat）</span>
                <button type="button" class="tv27-btn-sm is-primary" data-nostr-copy-snippet>📋 一键复制接入代码</button>
              </div>
              <pre class="tv27-code-pre"><code>${esc(getNostrIntegrationSnippet())}</code></pre>
            `}
          </div>
        </section>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * 渲染独立纯净弹窗（🔐 Nostr 3-Tab、⚡ 模型/API 2-Tab、⚙ 数据源、🔍 2,181 搜人、+ 发弹幕）
   * -------------------------------------------------------------------------- */
  function renderModal() {
    if (!STATE.modal) return '';

    if (STATE.modal === 'nostr') return renderNostrModal();

    if (STATE.modal === 'models') {
      const mState = MI?.getModelsState?.() || { planId: 'free_local', routes: { broadcastHost: 'loka-core-local' }, creditsRemaining: 50 };
      const allModels = MI?.getAvailableModels?.() || [];
      const plans = [
        { id: 'free_local', name: '免费极速版', price: '¥0 / 月', desc: '本地快模型 · 50 体验额度' },
        { id: 'pro_broadcast', name: 'Pro 深度匹配', price: '¥199 / 月', desc: '解锁 Gemini / GPT / Claude' },
        { id: 'studio_ultra', name: 'Ultra 旗舰圆桌', price: '¥599 / 月', desc: '解锁 Opus 旗舰 · 4,000 额度' }
      ];
      return `
        <div class="tv27-scrim" data-close-modal>
          <section class="tv27-modal" data-stop role="dialog" aria-modal="true" aria-label="模型与 API 设置">
            <div class="tv27-modal-head">
              <div>
                <h2 class="tv27-modal-title">⚡ 模型与 API 设置</h2>
                <p class="tv27-modal-sub">平时完全隐身不打扰看电视；支持内置付费模型，也可以接你自己的 API Key。</p>
              </div>
              <button type="button" class="tv27-close" data-close-modal>✕</button>
            </div>

            <div class="tv27-tabs">
              <button type="button" class="tv27-tab-btn ${STATE.modelsTab === 'paid' ? 'is-on' : ''}" data-models-tab="paid">内置付费模型</button>
              <button type="button" class="tv27-tab-btn ${STATE.modelsTab === 'byok' ? 'is-on' : ''}" data-models-tab="byok">添加我的模型 / 接 API</button>
            </div>

            <div class="tv27-modal-body">
              ${STATE.modelsTab === 'paid' ? `
                <div class="tv27-plan-row">
                  ${plans.map(pl => `
                    <button type="button" class="tv27-plan-card ${mState.planId === pl.id ? 'is-on' : ''}" data-set-plan="${pl.id}" style="text-align:left">
                      <strong style="font-size:13.5px">${pl.name}</strong>
                      <span class="num-mono" style="font-size:14px;font-weight:700;color:#818CF8">${pl.price}</span>
                      <span style="font-size:11.5px;color:var(--ink-3)">${pl.desc}</span>
                    </button>
                  `).join('')}
                </div>

                <div style="display:flex;flex-direction:column;gap:8px">
                  ${allModels.filter(m => !m.isCustom).map(m => {
                    const active = mState.routes.broadcastHost === m.id;
                    return `
                      <div class="tv27-list-row">
                        <div style="min-width:0">
                          <div style="font-size:13.5px;font-weight:700">${esc(m.name)} <span class="num-mono" style="font-size:11px;color:var(--ink-3)">${m.priceInPer1M ? `$${m.priceInPer1M}/1M` : '免费'}</span></div>
                          <div style="font-size:12px;color:var(--ink-3)">${esc(m.tagline)}</div>
                        </div>
                        ${m.unlocked
                          ? `<button type="button" class="tv27-btn-sm ${active ? 'is-primary' : ''}" data-use-model="${esc(m.id)}">${active ? '使用中 ✓' : '启用'}</button>`
                          : `<button type="button" class="tv27-btn-sm" data-set-plan="${m.tier === 'ultra' ? 'studio_ultra' : 'pro_broadcast'}">解锁 ${m.tier.toUpperCase()}</button>`}
                      </div>
                    `;
                  }).join('')}
                </div>
                <div style="font-size:11.5px;color:var(--ink-3)">当前为 Demo 套餐预览（无真实扣费）· 剩余体验额度：<b class="num-mono">${mState.creditsRemaining}</b></div>
              ` : `
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="tv27-btn-sm" data-byok-preset="openai">OpenAI 兼容</button>
                  <button type="button" class="tv27-btn-sm" data-byok-preset="deepseek">DeepSeek</button>
                  <button type="button" class="tv27-btn-sm" data-byok-preset="anthropic">Anthropic</button>
                  <button type="button" class="tv27-btn-sm" data-byok-preset="gemini">Gemini</button>
                  <button type="button" class="tv27-btn-sm" data-byok-preset="ollama">本地 Ollama</button>
                </div>

                <form style="display:flex;flex-direction:column;gap:10px" data-byok-form>
                  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">
                    <input type="text" class="tv27-input" name="name" placeholder="显示名称（如：我的 DeepSeek）" required>
                    <select class="tv27-input" name="format">
                      <option value="openai">OpenAI 兼容协议</option>
                      <option value="anthropic">Anthropic 协议</option>
                      <option value="gemini">Google Gemini 协议</option>
                      <option value="custom">自定义端点</option>
                    </select>
                    <input type="url" class="tv27-input" name="baseUrl" value="https://api.openai.com/v1" placeholder="Base URL" required>
                    <input type="text" class="tv27-input" name="modelId" value="gpt-4o-mini" placeholder="模型 ID（如 gpt-4o / deepseek-chat）" required>
                  </div>
                  <input type="password" class="tv27-input" name="apiKey" placeholder="API Key（仅保存在你的浏览器本地，绝不上传）">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                    <button type="button" class="tv27-btn-sm is-danger" data-wipe-keys>清空本地 Key</button>
                    <button type="submit" class="tv27-cta-primary" style="height:38px;padding:0 20px;font-size:13px">+ 添加并设为默认</button>
                  </div>
                </form>

                ${allModels.filter(m => m.isCustom).length ? `
                  <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">
                    <div style="font-size:12px;font-weight:700;color:var(--ink-2)">已接入的自有模型</div>
                    ${allModels.filter(m => m.isCustom).map(m => `
                      <div class="tv27-list-row">
                        <div style="min-width:0">
                          <div style="font-size:13px;font-weight:700">${esc(m.name)} <span class="num-mono" style="font-size:11px;color:#6EE7B7">${esc(m.maskedApiKey || '本地无 Key')}</span></div>
                          <div style="font-size:11.5px;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.baseUrl)} · ${esc(m.modelId)}</div>
                        </div>
                        <div style="display:flex;gap:6px;flex:none;align-items:center">
                          <button type="button" class="tv27-btn-sm" data-test-model="${esc(m.id)}">测通</button>
                          <button type="button" class="tv27-btn-sm ${mState.routes.broadcastHost === m.id ? 'is-primary' : ''}" data-use-model="${esc(m.id)}">${mState.routes.broadcastHost === m.id ? '使用中 ✓' : '启用'}</button>
                          <button type="button" class="tv27-close" style="width:28px;height:28px;flex:0 0 28px" data-remove-model="${esc(m.id)}">✕</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}

                ${STATE.modelTestResult ? `
                  <div class="tv27-list-row" style="font-size:12.5px">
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
        { id: 'email', name: '邮件信号', desc: '捕捉合作阻塞、专利法务与高价值来往线索' },
        { id: 'docs', name: '研究文档', desc: '读取你在打磨的前沿课题、数据与技术方案' },
        { id: 'contacts', name: '通讯录脉络', desc: '识别跨国供应链与可协同的 1 度关键人脉' },
        { id: 'calendar', name: '日程窗口', desc: '结合你的时间节律捕捉最佳行动窗口' },
        { id: 'public', name: '公开前沿与 2,181 硬核创始人库', desc: '持续匹配全球 AI、能源、航天、生物与协议破壁者' }
      ];
      return `
        <div class="tv27-scrim" data-close-modal>
          <section class="tv27-modal" data-stop role="dialog" aria-modal="true" aria-label="数据源与分身设置">
            <div class="tv27-modal-head">
              <div>
                <h2 class="tv27-modal-title">⚙ 数据源与 1:1 分身</h2>
                <p class="tv27-modal-sub">决定电视机为你生成哪些登月弹幕 Idea。只读授权，绝不默认持续录音。</p>
              </div>
              <button type="button" class="tv27-close" data-close-modal>✕</button>
            </div>
            <div class="tv27-modal-body">
              <form style="display:flex;gap:8px" data-twin-name-form>
                <input type="text" class="tv27-input" name="twinName" value="${esc(STATE.twinName)}" placeholder="给你的 1:1 分身起个名字">
                <button type="submit" class="tv27-btn-sm is-primary" style="height:38px;padding:0 18px;flex:none">改名</button>
              </form>
              <div style="display:flex;flex-direction:column;gap:8px">
                ${defs.map(d => {
                  const on = STATE.scopes.has(d.id);
                  return `
                    <div class="tv27-list-row">
                      <div>
                        <div style="font-size:13.5px;font-weight:700">${d.name}</div>
                        <div style="font-size:12px;color:var(--ink-3)">${d.desc}</div>
                      </div>
                      <button type="button" class="tv27-btn-sm ${on ? 'is-primary' : ''}" data-toggle-scope="${d.id}">${on ? '已开启' : '已暂停'}</button>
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
        <div class="tv27-scrim" data-close-modal>
          <section class="tv27-modal" data-stop role="dialog" aria-modal="true" aria-label="搜索 2,181 真实人物">
            <div class="tv27-modal-head">
              <div>
                <h2 class="tv27-modal-title">🔍 搜索硬核人脉库（${STATE.corpusCount.toLocaleString('en-US')} 位真实人物）</h2>
                <p class="tv27-modal-sub">输入姓名、公司或硬核领域，一键拉进电视加密圆桌或直接拖拽开麦。</p>
              </div>
              <button type="button" class="tv27-close" data-close-modal>✕</button>
            </div>
            <input type="search" class="tv27-input" data-people-search-input value="${esc(STATE.searchQuery)}" placeholder="例如：Miguel、Sid、Ansh、Gauri、Hakan、Srikar、Quantum、Bio…">
            <div class="tv27-search-list">
              ${results.length ? results.map(p => `
                <div class="tv27-list-row" draggable="true" data-drag-person="${esc(p.key)}">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0">
                    ${avatarHtml(p, 'tv27-mc-av', 14)}
                    <div style="min-width:0">
                      <div class="tv27-mc-name">${esc(p.name)}</div>
                      <div class="tv27-mc-role">${esc(p.role)}</div>
                    </div>
                  </div>
                  <button type="button" class="tv27-pull-btn" data-pull-to-call="${esc(p.key)}">拉进电视开麦</button>
                </div>
              `).join('') : `<div style="padding:18px;text-align:center;color:var(--ink-3);font-size:13px">未找到匹配人物，换个关键词试试</div>`}
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'add_idea') {
      return `
        <div class="tv27-scrim" data-close-modal>
          <section class="tv27-modal" data-stop role="dialog" aria-modal="true" aria-label="发射新的超级 Idea 弹幕">
            <div class="tv27-modal-head">
              <div>
                <h2 class="tv27-modal-title">✦ 发射一个你以前不敢想象的超级 Idea</h2>
                <p class="tv27-modal-sub">它会立刻化作高亮 VIP 弹幕飞入深空电视，并调用底层六维实证引擎从 2,181 位真实人物中为你匹配最强搭档。</p>
              </div>
              <button type="button" class="tv27-close" data-close-modal>✕</button>
            </div>
            <form style="display:flex;flex-direction:column;gap:12px" data-add-idea-form>
              <input type="text" class="tv27-input" name="title" placeholder="写下过去人类不敢想的大胆念头（如：用 AI 攻克世纪猜想或合成新材料）" required>
              <div style="display:flex;justify-content:flex-end;gap:8px">
                <button type="button" class="tv27-back-btn" data-close-modal>取消</button>
                <button type="submit" class="tv27-cta-primary" style="height:38px;padding:0 20px;font-size:13px">发射弹幕并匹配破壁人 →</button>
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
    const mood = MOODS[STATE.moodIdx] || 'quantum';
    root.setAttribute('data-state', STATE.screenState);
    root.setAttribute('data-paused', STATE.paused ? 'true' : 'false');
    root.setAttribute('data-mood', mood);

    const mState = MI?.getModelsState?.() || { routes: { broadcastHost: 'loka-core-local' } };
    const allM = MI?.getAvailableModels?.() || [];
    const activeM = allM.find(m => m.id === mState.routes?.broadcastHost);
    const activeMLabel = activeM && activeM.id !== 'loka-core-local' ? activeM.name : '模型 / API';
    const railPeople = FEATURED_PEOPLE.map(p => findPerson(p.key));
    const nostrSnap = getNostrSnapshot();

    const keepSearchFocus = document.activeElement?.matches?.('[data-people-search-input]');
    const keepRemoteFocus = document.activeElement?.matches?.('[data-remote-input]');
    const remoteVal = root.querySelector('[data-remote-input]')?.value || '';

    let screenInner = '';
    if (STATE.screenState === 'broadcast') screenInner = renderBroadcastState();
    else if (STATE.screenState === 'focus') screenInner = renderFocusState();
    else if (STATE.screenState === 'match') screenInner = renderMatchState();
    else screenInner = renderCallState();

    root.innerHTML = `
      <header class="tv27-topbar">
        <div class="tv27-brand">
          <span class="tv27-brand-orb" aria-hidden="true"></span>
          <span>天神 TV</span>
          <button type="button" class="tv27-live-pill ${STATE.paused ? 'is-paused' : ''}" data-toggle-pause title="暂停或恢复灵感弹幕广播">
            <span class="tv27-live-dot" aria-hidden="true"></span>
            <span>${STATE.screenState === 'call' ? '加密通话中' : STATE.paused ? '已暂停' : '直播中'}</span>
          </button>
        </div>

        <div class="tv27-top-actions">
          <button type="button" class="tv27-icon-btn is-nostr" data-open-modal="nostr" title="查看 Nostr 端到端加密密文流、Relay 中继与开发者接口">
            <span class="tv27-nostr-dot" aria-hidden="true"></span>
            <span>🔐 Nostr 加密</span>
            <span class="tv27-nostr-count">${nostrSnap.records.length}</span>
          </button>
          <button type="button" class="tv27-icon-btn ${STATE.soundOn ? 'is-on' : ''}" data-toggle-sound>
            <span>${STATE.soundOn ? '🔊' : '🔇'}</span>
            <span>${STATE.soundOn ? '声音已开' : '声音'}</span>
          </button>
          <button type="button" class="tv27-icon-btn ${activeM && activeM.id !== 'loka-core-local' ? 'is-on' : ''}" data-open-modal="models">
            <span>⚡</span>
            <span>${esc(activeMLabel)}</span>
          </button>
          <button type="button" class="tv27-icon-btn" data-open-modal="sources">
            <span>⚙</span>
            <span>数据源</span>
          </button>
        </div>
      </header>

      <div class="tv27-stage">
        <!-- 区块 A：暗夜液态光棱登月弹幕电视主屏 + 下巴调谐器 -->
        <div class="tv27-tv-wrap">
          <section class="tv27-chassis ${STATE.dragDepth > 0 && !STATE.dropTargetIdeaId ? 'is-drag-over' : ''} ${STATE.isTuning ? 'is-tuning' : ''}" data-tv-dropzone aria-label="天神电视机主屏">
            <span class="tv27-led" aria-hidden="true"></span>
            <span class="tv27-bezel-meta" aria-hidden="true">TIANSHEN · AI TV</span>

            <div class="tv27-screen ${STATE.dragDepth > 0 && !STATE.dropTargetIdeaId ? 'is-drag-over' : ''}">
              <div class="tv27-aurora" aria-hidden="true"></div>

              ${screenInner}

              <div class="tv27-drop-portal ${STATE.dragDepth > 0 && !STATE.dropTargetIdeaId ? 'is-active' : ''}" aria-hidden="true">
                <div class="tv27-drop-card">松手拉进深空电视 · 立即开启端到端加密语音圆桌</div>
              </div>
            </div>

            <div class="tv27-chin" aria-label="登月电视频道调谐器">
              <div class="tv27-chin-channels">
                ${CHANNELS.map(ch => `
                  <button type="button" class="tv27-ch-pill ${STATE.channelFilter === ch.id ? 'is-on' : ''}" data-channel-filter="${ch.id}">${ch.label}</button>
                `).join('')}
              </div>
              <button type="button" class="tv27-tune-btn" data-tune-channel title="换台切换深空极光色相并轮换登月弹幕">
                <span>换台</span>
                <span class="tv27-tune-icon" aria-hidden="true">↻</span>
              </button>
            </div>
          </section>
        </div>

        <!-- 区块 B：右侧硬核真实人脉轨（6 位全真头像）+ 🔍 2,181 + 🎲 盲盒 -->
        <aside class="tv27-people-rail" aria-label="可拖拽硬核人脉轨">
          <button type="button" class="tv27-rail-search" data-open-modal="search" title="搜索全部 2,181 位真实前沿创始人">
            <span>🔍</span>
            <span class="tv27-rail-count">${STATE.corpusCount.toLocaleString('en-US')}</span>
          </button>

          <div class="tv27-rail-list">
            ${railPeople.map(p => `
              <button type="button" class="tv27-rail-person" draggable="true" data-drag-person="${esc(p.key)}" data-pull-to-call="${esc(p.key)}" title="拖到指定登月弹幕或大屏任意处，立即加密开麦">
                <span class="tv27-rail-circle">
                  ${avatarHtml(p, 'tv27-rail-av', 14)}
                  <span class="tv27-rail-online" aria-hidden="true"></span>
                </span>
                <span class="tv27-rail-name">${esc(p.short)}</span>
              </button>
            `).join('')}
          </div>

          <button type="button" class="tv27-dice-btn" data-serendipity-dice title="随机抽取 2,181 位真实创始人中带头像的一位空降加密开麦">
            <span class="tv27-dice-icon" aria-hidden="true">🎲</span>
            <span>盲盒</span>
          </button>
        </aside>
      </div>

      <!-- 区块 C：极简悬浮语音遥控器 -->
      <footer class="tv27-remote-dock">
        <div class="tv27-remote">
          <button type="button" class="tv27-mic-btn ${STATE.micActive ? 'is-listening' : ''}" data-toggle-mic title="点击或按空格键随时说话打断" aria-label="说话或打断">
            🎙
          </button>
          <form class="tv27-remote-form" data-remote-form>
            <input type="text" name="remoteInput" id="tv27RemoteInput" class="tv27-remote-input" data-remote-input placeholder="随时插句话，或把右侧人脉拖到任意灵感弹幕上直接加密开麦…">
            <button type="submit" class="tv27-send-btn" title="发送插话">发送</button>
          </form>
        </div>
      </footer>

      ${renderModal()}
    `;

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
   * 事件绑定（弹幕砸人开麦 / 极光换台 / 盲盒 / Nostr 3-Tab / 模型 / 数据源 / 搜索）
   * -------------------------------------------------------------------------- */
  function bindEvents() {
    const dropzone = root.querySelector('[data-tv-dropzone]');
    const screenEl = dropzone?.querySelector('.tv27-screen');
    const portal = dropzone?.querySelector('.tv27-drop-portal');

    function syncPortalVisual() {
      const show = STATE.dragDepth > 0 && !STATE.dropTargetIdeaId;
      dropzone?.classList.toggle('is-drag-over', show);
      screenEl?.classList.toggle('is-drag-over', show);
      portal?.classList.toggle('is-active', show);
    }

    function clearDropVisuals() {
      STATE.dragDepth = 0;
      STATE.dropTargetIdeaId = null;
      root.removeAttribute('data-dragging');
      syncPortalVisual();
      root.querySelectorAll('.tv27-float-idea.is-drop-target').forEach(el => {
        el.classList.remove('is-drop-target');
        const go = el.querySelector('.tv27-dm-go');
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

    // 1. 弹幕条交互：悬停定格 + 点击进入登月三段式 + 拖人脉砸弹幕直接加密开麦
    root.querySelectorAll('.tv27-float-idea').forEach(card => {
      const ideaId = card.getAttribute('data-open-idea');
      let cardDragDepth = 0;

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });

      card.addEventListener('pointerenter', () => {
        STATE.hoveredIdeaId = ideaId;
      });

      card.addEventListener('pointerleave', () => {
        if (STATE.hoveredIdeaId === ideaId) STATE.hoveredIdeaId = null;
      });

      card.addEventListener('dragenter', (e) => {
        e.preventDefault();
        e.stopPropagation();
        cardDragDepth += 1;
        STATE.dropTargetIdeaId = ideaId;
        card.classList.add('is-drop-target');
        const go = card.querySelector('.tv27-dm-go');
        if (go) go.textContent = '松手开麦！';
        syncPortalVisual();
        STATE.hoveredIdeaId = ideaId;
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
          const go = card.querySelector('.tv27-dm-go');
          if (go) go.textContent = '找人 →';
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
          showToast(`已拉「${p?.short || '嘉宾'}」围绕「${targetIdea.title}」开启加密圆桌！`);
          spawnSplash(cx, cy);
        } else if (key) {
          enterCallWithPeople(key);
          spawnSplash(cx, cy);
        } else {
          render();
        }
      });
    });

    // 2. 电视整屏拖拽接收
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

    // 3. 可拖拽人物（右侧人脉轨 + State 3 匹配卡 + 搜索结果行）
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

    // 4. 下巴调谐器（登月频道 + 换台 ↻）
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

    // 5. 🎲 盲盒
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
        showToast('已开启登月电台语音与物理音效');
      } else {
        cancelSpeech();
        showToast('已切回静音字幕模式');
      }
      render();
    });

    // 7. 4 态流转 + 点击 .tv27-e2ee-badge 直达 Nostr 密文流
    root.querySelectorAll('[data-open-nostr-stream]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.nostrTab = 'stream';
        STATE.modal = 'nostr';
        render();
      });
    });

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
        showToast('可直接打字插话或把右侧创始人拖到登月弹幕上');
        render();
      }
    });

    // 9. 通用弹窗开关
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

    // 10. 🔐 Nostr 3-Tab 弹窗全交互（精确对齐 TianshenNostrChat API）
    root.querySelectorAll('[data-nostr-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.nostrTab = btn.getAttribute('data-nostr-tab');
        render();
      });
    });
    root.querySelector('[data-nostr-test-msg]')?.addEventListener('click', async () => {
      const N = getNostrEngine();
      if (!N) { showToast('Nostr 加密引擎尚未加载'); return; }
      const sky = getSkyIdeas();
      const sampleTopic = STATE.callTopic || STATE.activeIdea?.title || sky[0]?.title || '登月端到端加密测试';
      await saveTurnToNostr({
        roomId: STATE.callRoomId || 'moonshot-test',
        topic: sampleTopic,
        speaker: `${STATE.twinName}（测试存证）`,
        speakerKey: 'nora',
        text: `测试密文 [${formatUnixTime(Date.now())}]：已验证针对「${sampleTopic}」的本地 AES-256-GCM 端到端加密与 SHA-256 事件签名。`
      });
      playTone(620, 880, 0.14);
      showToast('🔐 已生成并存证一条真实 Nostr 密文事件');
      render();
    });
    root.querySelector('[data-nostr-export]')?.addEventListener('click', () => {
      const N = getNostrEngine();
      const bundle = N?.exportSignedBundle
        ? N.exportSignedBundle()
        : { exportedAt: new Date().toISOString(), events: getNostrSnapshot().records.map(r => r.event || r) };
      const payload = JSON.stringify(bundle, null, 2);
      try {
        const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tianshen-v27-nostr-encrypted-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('已导出签名加密 JSON 文件（0 明文泄露）');
      } catch {
        copyToClipboard(payload, '已复制签名加密 JSON 到剪贴板');
      }
    });
    root.querySelector('[data-nostr-clear]')?.addEventListener('click', () => {
      const N = getNostrEngine();
      N?.clearLocalVault?.();
      STATE.decryptedMap = {};
      showToast('已清空本地加密保险箱');
      render();
    });
    root.querySelectorAll('[data-nostr-decrypt]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const evId = btn.getAttribute('data-nostr-decrypt');
        if (!evId) return;
        if (STATE.decryptedMap[evId]) {
          delete STATE.decryptedMap[evId];
          render();
          return;
        }
        const snap = getNostrSnapshot();
        const rec = snap.records.find(item => String(item.id || item.event?.id) === evId);
        if (!rec) return;
        STATE.decryptedMap[evId] = await decryptNostrRecord(rec);
        render();
      });
    });
    root.querySelector('[data-nostr-copy-npub]')?.addEventListener('click', () => {
      copyToClipboard(getNostrSnapshot().npub, '已复制 npub 公钥地址');
    });
    root.querySelector('[data-nostr-nip07]')?.addEventListener('click', async () => {
      const N = getNostrEngine();
      if (!N?.connectNip07) {
        showToast('当前环境未检测到 NIP-07 浏览器扩展');
        return;
      }
      try {
        const res = await Promise.resolve(N.connectNip07());
        if (res?.ok === false) {
          showToast(res.message || res.reason || '未检测到 NIP-07 扩展（如 Alby / nos2x），继续使用本地加密密钥');
        } else {
          showToast('⚡ 已连接 NIP-07 浏览器 Nostr 身份');
        }
      } catch (err) {
        showToast(err?.message || '未检测到 NIP-07 扩展，继续使用本地加密密钥');
      }
      render();
    });
    root.querySelector('[data-nostr-rotate-key]')?.addEventListener('click', async () => {
      const N = getNostrEngine();
      if (!N?.rotateLocalIdentity) return;
      try {
        await Promise.resolve(N.rotateLocalIdentity());
        STATE.decryptedMap = {};
        playTone(392, 587, 0.16);
        showToast('↻ 已轮换本地加密密钥：历史密文现在将解密失败（真加密验证）');
      } catch {
        showToast('密钥轮换失败');
      }
      render();
    });
    root.querySelectorAll('[data-nostr-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-nostr-mode');
        const N = getNostrEngine();
        try {
          if (N?.setMode) N.setMode(mode);
          else N?.configure?.({ mode });
          showToast(mode === 'live-relay' ? '📡 已切换为 Live Relay 真实推送模式' : '🛡 已切回 Vault 本地加密保险箱');
        } catch (err) {
          showToast(err?.message || '模式切换失败');
        }
        render();
      });
    });
    root.querySelectorAll('[data-nostr-kind]').forEach(btn => {
      btn.addEventListener('click', () => {
        const kind = Number(btn.getAttribute('data-nostr-kind'));
        const N = getNostrEngine();
        try {
          if (N?.setEventKind) N.setEventKind(kind);
          else N?.configure?.({ eventKind: kind });
          showToast(`已切换 Nostr Event Kind 为 kind:${kind}`);
        } catch (err) {
          showToast(err?.message || '切换 Event Kind 失败');
        }
        render();
      });
    });
    root.querySelector('[data-nostr-flush]')?.addEventListener('click', async () => {
      const N = getNostrEngine();
      if (!N?.flushPendingToRelays) return;
      showToast('正在向已启用 Relay 补推待发加密事件…');
      try {
        const res = await Promise.resolve(N.flushPendingToRelays());
        const okCount = res?.publishedCount ?? res?.flushed ?? 0;
        showToast(res?.message || `补推完成（已送达 ${okCount} 条，本地密文完整保留）`);
      } catch {
        showToast('补推结束：部分公共中继可能限流，本地密文已安全保存');
      }
      render();
    });
    root.querySelectorAll('[data-nostr-toggle-relay]').forEach(btn => {
      btn.addEventListener('click', () => {
        const url = btn.getAttribute('data-nostr-toggle-relay');
        const N = getNostrEngine();
        if (N?.toggleRelay && url) N.toggleRelay(url);
        render();
      });
    });
    root.querySelectorAll('[data-nostr-remove-relay]').forEach(btn => {
      btn.addEventListener('click', () => {
        const url = btn.getAttribute('data-nostr-remove-relay');
        const N = getNostrEngine();
        if (N?.removeRelay && url) {
          N.removeRelay(url);
          showToast(`已移除中继 ${url}`);
        }
        render();
      });
    });
    root.querySelector('[data-nostr-add-relay-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const url = new FormData(e.currentTarget).get('relayUrl')?.toString().trim();
      const N = getNostrEngine();
      if (!N?.addRelay || !url) return;
      const res = N.addRelay(url);
      if (res?.ok === false) {
        showToast(res.message || '请输入合法的 wss:// 中继地址');
      } else {
        showToast(`已添加 Relay：${url}`);
      }
      render();
    });
    root.querySelector('[data-nostr-copy-snippet]')?.addEventListener('click', () => {
      copyToClipboard(getNostrIntegrationSnippet(), '📋 已复制 Nostr 开发者接入代码');
    });

    // 11. ⚡ 模型 / API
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

    // 12. ⚙ 数据源 & 改名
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

    // 13. 🔍 搜索 2,181 真实人物
    root.querySelector('[data-people-search-input]')?.addEventListener('input', (e) => {
      STATE.searchQuery = e.target.value;
      render();
    });

    // 14. + 发登月 Idea 弹幕
    root.querySelector('[data-add-idea-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = new FormData(e.currentTarget).get('title')?.toString().trim();
      if (!title) return;
      const customIdea = {
        id: `moon_user_${Date.now()}`,
        channel: 'frontier',
        isUserDanmaku: true,
        title: title.slice(0, 22),
        hook: '你发射的新登月计划，已实时匹配 2,181 位真实前沿创始人。',
        source: '你刚刚发射 · 登月计划',
        requiredScopes: [],
        impossibleBefore: `过去像「${title}」这样高壁垒的跨界探索，往往需要重资产研发机构与漫长周期才能迈出第一步。`,
        aiUnlock: `AI 推理 + 2,181 位前沿创始人公开分身网络，让你 1 分钟内对接最懂底层的破壁搭档，直接跃过信息壁垒。`,
        firstStep: `立即和下方光子桥匹配出的 2 位硬核创始人进入端到端加密圆桌，把「${title}」拆成 7 天可验证原型。`,
        broadcastLine: `刚捕获你发射的新 Idea：「${title}」，已从 2,181 真实人物库配好最强搭档。`,
        query: title,
        pairKeys: [],
        relLeft: '底层技术破壁',
        relRight: '互补落地加速'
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
      showToast('✦ 已化作高亮 VIP 登月弹幕飞入电视，并完成 2,181 人脉匹配！');
      render();
    });
  }

  /* --------------------------------------------------------------------------
   * 全局快捷键、自适应 SVG 重绘与 Nostr 引擎实时订阅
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

  // 订阅 Nostr 引擎事件，原位更新角标计数，不打断弹幕流
  const nostrEng = getNostrEngine();
  if (nostrEng?.subscribe) {
    try {
      nostrEng.subscribe(() => {
        updateNostrBadgesInPlace();
        if (STATE.modal === 'nostr') render();
      });
    } catch {}
  }

  /* --------------------------------------------------------------------------
   * 原位无刷新补充 2,181 语料库头像与计数（绝不重置弹幕动画）
   * -------------------------------------------------------------------------- */
  function hydrateCorpusInPlace() {
    const countEl = root.querySelector('.tv27-rail-count');
    if (countEl) countEl.textContent = STATE.corpusCount.toLocaleString('en-US');

    root.querySelectorAll('[data-av-person]').forEach(el => {
      if (el.querySelector('img')) return;
      const key = el.getAttribute('data-av-person');
      const p = findPerson(key);
      const url = resolveAvatar(p?.avatarUrl);
      if (url) {
        el.classList.remove('tv27-av-initials');
        el.removeAttribute('style');
        el.innerHTML = avatarInnerHtml(p);
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 启动（零阻塞，首帧即展示 5 轨深空极光登月弹幕 + 6 位全真头像！）
   * -------------------------------------------------------------------------- */
  render();
  startBroadcastLoop();

  if (CORPUS?.ensureDirectoryLoaded) {
    CORPUS.ensureDirectoryLoaded().then(() => {
      STATE.corpusCount = CORPUS.allPeople?.()?.length || 2181;
      if (STATE.screenState === 'broadcast' && root.querySelector('.tv27-sky-stage.is-danmaku-mode')) {
        hydrateCorpusInPlace();
      } else {
        render();
      }
    }).catch(() => {});
  }
})();
