/* ============================================================================
 * v25/tianshen-tv-app.js — 天神 TV · V1（纯净明亮日间未来电视机）
 * 严格遵守 V1 极简边界：
 *   - 3 大区块（电视大屏本体 ~80% + 右侧极轻圆形人脉轨 + 底部极简遥控器）
 *   - 4 个纯净屏内状态（自主广播 → 点进 Idea → 人⇄人关系桥 → 实时语音通话房 + 小结回流）
 *   - 独立 2-Tab 模型/API 设置弹窗（内置付费模型 | 添加我的模型/接 API）
 *   - 零 V2/V3 冗余噪音（无漏斗、无手印键盘、无 40 题评测、无 60 字回执条）
 * ============================================================================ */
(() => {
  'use strict';

  const root = document.getElementById('tianshenTvApp');
  if (!root) return;

  const CORPUS = window.TwinPeopleCorpus;
  const SCORING = window.TwinScoringEngine;
  const MI = window.MagicModelsAndIdeas;

  /* --------------------------------------------------------------------------
   * 工具函数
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
    const m = url.match(/^(?:\.\/)?(portraits\/.+)$/);
    return m ? `../${m[1]}` : url;
  }

  function initialsOf(name) {
    const parts = String(name || 'AI').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'AI';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function avatarInnerHtml(person) {
    const url = resolveAvatar(person?.avatarUrl);
    const init = esc(person?.initials || initialsOf(person?.name));
    if (url) {
      return `<img src="${esc(url)}" alt="" loading="lazy" onerror="const p=this.parentElement;if(p){this.remove();p.insertAdjacentText('afterbegin',p.getAttribute('data-init')||'AI');}">`;
    }
    return init;
  }

  function avatarHtml(person, cls) {
    const init = esc(person?.initials || initialsOf(person?.name));
    return `<div class="${cls}" data-init="${init}">${avatarInnerHtml(person)}</div>`;
  }

  /* --------------------------------------------------------------------------
   * 精选核心人物（与 2,181 真实人物库自动对齐合并）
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
      whyDefault: '在打扰真人前先帮你无成本挑刺，提前暴露数字与逻辑里的漏洞。',
      voicePitch: 0.80,
      voiceRate: 0.98
    }
  ];

  /* --------------------------------------------------------------------------
   * 电视机屏内滚动/飘动的中文 Idea 节目单（天然携带人⇄人匹配基因！）
   * -------------------------------------------------------------------------- */
  const INITIAL_IDEAS = [
    {
      id: 'idea_will_harry',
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
      title: '用 21 天小额试点破冰大单',
      hook: '先谈 200 万小额试跑，成交概率比直接要大领投高 6 倍。',
      source: '公开热点 · 策略',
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
      title: '拉 Saurav 与 Yuriy 复盘冷启',
      hook: '两位 B2B 增长实战派，刚好覆盖大客体系与创始人直销。',
      source: '人脉库 · 互补匹配',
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
      title: '先请 Elena 给数据签个第三方证',
      hook: '多一道独立核验背书，能直接打消熟人引荐的顾虑。',
      source: '通讯录 · 信任加成',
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
      title: '对接正在签试点合同的 AI 创始人',
      hook: '从 2,181 位真实创始人中筛出已跑通付费留存的同行。',
      source: '公开热点 · 2,181 人库',
      requiredScopes: [],
      why: '闭门造车容易高估自己的痛点；和 2 位正在把 AI 代理试点转成年度续约合同的实战创始人聊 10 分钟，能直接省掉两个月试错。',
      opportunity: '核心机会：一键从 2,181 人库匹配正在做 B2B AI 商业化的实战同行直接连麦。',
      broadcastLine: '人脉库里刚筛出几位正在把 AI 试点转成年度续约的创始人，点进去就能直接拉来连麦交流。',
      query: 'AI agents B2B recurring revenue founder CEO',
      pairKeys: ['dir:fuseai.com:saurav-bubber', 'dir:aisdr.com:yuriy-zaremba'],
      relLeft: '实战同行交流',
      relRight: '复盘试点转续约'
    }
  ];

  /* --------------------------------------------------------------------------
   * 应用状态（严格 4 态：broadcast | focus | match | call）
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
    airingIdx: 0,
    activeIdea: null,
    matchBatchOffset: 0,
    matchedPeople: [],
    // 语音通话房状态
    callGuests: [], // 最多 4 位
    callTopic: '',
    callSeconds: 0,
    callTimer: null,
    activeSpeakerKey: 'nora',
    callLines: [],
    callSummaryOpen: false,
    callSummary: null,
    // 拖拽态
    draggingKey: null,
    dragDepth: 0,
    // 独立弹窗（models | sources | search | add_idea | null）
    modal: null,
    modelsTab: 'paid', // 'paid' | 'byok'
    modelTestResult: null,
    searchQuery: '',
    // 语音与播控定时器
    broadcastTimer: null,
    audioCtx: null,
    speechRecognition: null,
    turnEpoch: 0,
    toast: null,
    toastTimer: null
  };

  /* --------------------------------------------------------------------------
   * 轻量 Web Audio 提示音 + 浏览器语音播报（默认静音，一键开启）
   * -------------------------------------------------------------------------- */
  function playTone(freq1, freq2, dur = 0.16) {
    if (!STATE.soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!STATE.audioCtx) STATE.audioCtx = new AC();
      if (STATE.audioCtx.state === 'suspended') STATE.audioCtx.resume();
      const ctx = STATE.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq1, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq2, ctx.currentTime + dur);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur + 0.02);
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
    STATE.toast = msg;
    clearTimeout(STATE.toastTimer);
    STATE.toastTimer = setTimeout(() => {
      STATE.toast = null;
      const el = root.querySelector('.tv-toast');
      if (el) el.remove();
    }, 2800);
    const old = root.querySelector('.tv-toast');
    if (old) old.remove();
    const div = document.createElement('div');
    div.className = 'tv-toast';
    div.textContent = msg;
    root.appendChild(div);
  }

  /* --------------------------------------------------------------------------
   * 人物解析 & 2,181 真实人物匹配引擎
   * -------------------------------------------------------------------------- */
  function findPerson(keyOrObj) {
    if (!keyOrObj) return null;
    if (typeof keyOrObj === 'object' && keyOrObj.name) return keyOrObj;
    const key = String(keyOrObj);
    const feat = FEATURED_PEOPLE.find(p => p.key === key || p.name === key || p.short === key);
    if (feat) {
      // 同步从已加载的 2,181 库里补全真实头像
      const fromCorpus = CORPUS?.findByKey?.(feat.key);
      if (fromCorpus && fromCorpus.avatarUrl) {
        return { ...feat, avatarUrl: resolveAvatar(fromCorpus.avatarUrl), bio: fromCorpus.bio || fromCorpus.companyDescription || '' };
      }
      return feat;
    }
    const c = CORPUS?.findByKey?.(key);
    if (c) return corpusToPerson(c);
    return null;
  }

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
      whyDefault: (c.companyDescription || c.bio || c.askFirst || '来自 2,181 真实人物库，具备高度相关实战背景。').slice(0, 44),
      bio: c.bio || c.companyDescription || '',
      voicePitch: 0.92 + (Math.abs(String(c.key).length * 7) % 24) / 100,
      voiceRate: 1.02
    };
  }

  function getVisibleIdeas() {
    return STATE.ideas.filter(idea => {
      const req = idea.requiredScopes || [];
      return req.every(sc => STATE.scopes.has(sc));
    });
  }

  function computeMatchesForIdea(idea, offset = 0) {
    const picked = [];
    const seen = new Set();

    // 仅在 offset === 0 时优先放该 Idea 的核心互补搭档；换一批时实时从 2,181 人库切新一批！
    if (offset === 0) {
      for (const pk of (idea.pairKeys || [])) {
        const p = findPerson(pk);
        if (p && !seen.has(p.key)) {
          seen.add(p.key);
          picked.push(p);
        }
      }
    }

    if (CORPUS?.search) {
      try {
        const res = CORPUS.search(idea.query || idea.title, { limit: 18, excludeKeys: [] });
        const scored = SCORING?.scoreCandidates ? SCORING.scoreCandidates(res, { iterationRound: 1 }) : null;
        const rawList = (scored?.candidates || res?.matches || []).map(item => item.person || item).filter(Boolean);
        const sliced = rawList.slice(offset * 3, offset * 3 + 10);
        const pool = sliced.length ? sliced : rawList;
        for (const c of pool) {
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

    // 兜底补齐至 2–3 人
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
        if (results.length >= 16) break;
        const hay = `${c.name || ''} ${c.organization || ''} ${c.role || ''}`.toLowerCase();
        if (hay.includes(q) && !seen.has(c.key)) {
          seen.add(c.key);
          results.push(corpusToPerson(c));
        }
      }
    }
    if (results.length < 8 && CORPUS?.search) {
      try {
        const res = CORPUS.search(query, { limit: 10 });
        for (const m of (res?.matches || [])) {
          if (results.length >= 16) break;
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

  /* --------------------------------------------------------------------------
   * 实时语音通话房逻辑（拖人进屏 / 一键开麦 / <300ms 随时插话）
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

  function buildGuestReply(guest, userPrompt, topic) {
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
      }, idx * 2400);
    });
  }

  function enterCallWithPeople(peopleOrKeys, topic) {
    const arr = Array.isArray(peopleOrKeys) ? peopleOrKeys : [peopleOrKeys];
    const resolved = arr.map(findPerson).filter(Boolean);

    if (STATE.screenState !== 'call') {
      STATE.screenState = 'call';
      STATE.callSeconds = 0;
      STATE.callLines = [];
      STATE.callSummaryOpen = false;
      STATE.callSummary = null;
      STATE.callTopic = topic || STATE.activeIdea?.title || getVisibleIdeas()[STATE.airingIdx]?.title || '即兴头脑风暴';
      startCallTimer();
    }

    const newlyAdded = [];
    for (const p of resolved) {
      if (!STATE.callGuests.some(g => g.key === p.key)) {
        if (STATE.callGuests.length >= 4) {
          STATE.callGuests.shift();
        }
        STATE.callGuests.push(p);
        newlyAdded.push(p);
      }
    }

    playTone(523, 784, 0.22);
    const turns = [];
    if (newlyAdded.length === 0 && STATE.callGuests.length === 0) {
      turns.push({
        speakerKey: 'nora',
        speakerName: `${STATE.twinName}（你的 1:1 分身）`,
        text: `已进入语音房，我们直接聊「${STATE.callTopic}」。随时开口打断我，或者从右边拖任何真人进来一起聊。`,
        pitch: 1.06,
        rate: 1.04
      });
    } else {
      const targets = newlyAdded.length ? newlyAdded : STATE.callGuests.slice(-1);
      targets.forEach(g => {
        turns.push({
          speakerKey: g.key,
          speakerName: `${g.name} · ${g.statusLabel}`,
          text: buildGuestReply(g, '', STATE.callTopic),
          pitch: g.voicePitch || 0.96,
          rate: g.voiceRate || 1.02
        });
      });
      if (STATE.callGuests.length >= 2) {
        const names = STATE.callGuests.map(g => g.short).join(' 和 ');
        turns.push({
          speakerKey: 'nora',
          speakerName: `${STATE.twinName}（你的 1:1 分身）`,
          text: `${names} 都已进房。建议先对齐第一步最小交付，再由你拍板要不要正式发起真人连接。`,
          pitch: 1.06,
          rate: 1.04
        });
      }
    }

    render();
    playCallSequence(turns);
  }

  async function handleUserInterrupt(text) {
    const clean = String(text || '').trim();
    const t0 = performance.now();
    STATE.turnEpoch += 1;
    cancelSpeech();
    playTone(760, 440, 0.09);

    if (!clean) {
      STATE.paused = true;
      showToast(`已打断播报（${Math.max(1, Math.round(performance.now() - t0))}ms），请直接说或输入`);
      render();
      return;
    }

    // 如果当前不在通话房，自动切进与 1:1 分身的语音房响应这次插话！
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

    // 若用户配置了自定义 BYOK API 或已解锁模型，优先调用真实接口并无缝兜底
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
        text: replyText || `收到「${clean.slice(0, 22)}」。我已帮你把方向对准这个切口——你可以直接从右边拖一位熟人进来一起聊，或挂断后把它变成新 Idea 放回电视找人。`,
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
    STATE.airingIdx = 0;
    STATE.callGuests = [];
    STATE.callSummaryOpen = false;
    STATE.screenState = 'broadcast';
    STATE.paused = false;
    showToast('已生成新 Idea 放回电视广播流！');
    render();
  }

  /* --------------------------------------------------------------------------
   * 自主广播时钟（人不动时，电视自己温和运转）
   * -------------------------------------------------------------------------- */
  function startBroadcastLoop() {
    clearInterval(STATE.broadcastTimer);
    STATE.broadcastTimer = setInterval(() => {
      if (STATE.screenState !== 'broadcast' || STATE.paused || STATE.modal) return;
      const list = getVisibleIdeas();
      if (!list.length) return;
      STATE.airingIdx = (STATE.airingIdx + 1) % list.length;
      render();
      if (STATE.soundOn) {
        speakText(list[STATE.airingIdx].broadcastLine, 1.05, 1.02);
      }
    }, 9500);
  }

  /* --------------------------------------------------------------------------
   * 渲染 4 个电视机屏内纯净状态
   * -------------------------------------------------------------------------- */
  function renderIdeaCard(idea, isAiring) {
    const p1 = findPerson(idea.pairKeys?.[0]);
    const p2 = findPerson(idea.pairKeys?.[1]);
    return `
      <button type="button" class="tv-idea-card ${isAiring ? 'is-airing' : ''}" data-open-idea="${esc(idea.id)}">
        <div class="tv-idea-title">${esc(idea.title)}</div>
        <div class="tv-idea-hook">${esc(idea.hook)}</div>
        <div class="tv-idea-foot">
          <span class="tv-idea-source">${isAiring ? '● 正在播报' : esc(idea.source)}</span>
          <span class="tv-idea-pair-preview">
            <span class="tv-mini-stack">
              ${p1 ? avatarHtml(p1, 'tv-mini-av') : ''}
              ${p2 ? avatarHtml(p2, 'tv-mini-av') : ''}
            </span>
            <span>${esc(p1?.short || '')}${p2 ? ` ⇄ ${esc(p2.short)}` : ''}</span>
          </span>
        </div>
      </button>
    `;
  }

  function renderBroadcastState() {
    const list = getVisibleIdeas();
    if (!list.length) {
      return `
        <div class="tv-focus-view">
          <div class="tv-focus-center">
            <h2 class="tv-focus-title">所有数据源已暂停</h2>
            <p class="tv-focus-why">你关闭了全部信息源，电视台不会凭空编造内容。重新打开任意数据源，或直接丢进一个你的 Idea。</p>
            <button type="button" class="tv-primary-cta" data-open-modal="sources">打开数据源设置</button>
          </div>
        </div>
      `;
    }
    const safeIdx = STATE.airingIdx % list.length;
    const airing = list[safeIdx];
    const row1 = list.filter((_, i) => i % 2 === 0);
    const row2 = list.filter((_, i) => i % 2 === 1);
    const r1Cards = (row1.length ? row1 : list).map(it => renderIdeaCard(it, it.id === airing.id)).join('');
    const r2Cards = (row2.length ? row2 : list).map(it => renderIdeaCard(it, it.id === airing.id)).join('');

    return `
      <div class="tv-broadcast-view">
        <div class="tv-screen-top-meta">
          <span class="tv-channel-tag">✦ 实时 Idea 广播流 · 悬停即定格，一键点进找人</span>
          <button type="button" class="tv-add-idea-btn" data-open-modal="add_idea">+ 丢进我的 Idea</button>
        </div>

        <div class="tv-idea-stage">
          <div class="tv-idea-stream-row is-row-1">
            <div class="tv-idea-stream-track">${r1Cards}${r1Cards}</div>
          </div>
          <div class="tv-idea-stream-row is-row-2">
            <div class="tv-idea-stream-track">${r2Cards}${r2Cards}</div>
          </div>
        </div>

        <div class="tv-host-bar">
          <div class="tv-host-orb">
            <canvas class="orb-40" data-orb="40" data-orb-variant="nora" aria-hidden="true"></canvas>
          </div>
          <div class="tv-eq ${!STATE.paused ? 'is-active' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="tv-host-copy">
            <span class="tv-host-label">${esc(STATE.twinName)} 正在为你播报 · 拖右边任意头像进屏可直接开电话</span>
            <span class="tv-host-line">${esc(airing.broadcastLine)}</span>
          </div>
          <button type="button" class="tv-host-cta" data-open-idea="${esc(airing.id)}">点进这条 →</button>
        </div>
      </div>
    `;
  }

  function renderFocusState() {
    const idea = STATE.activeIdea || getVisibleIdeas()[0];
    if (!idea) return renderBroadcastState();
    return `
      <div class="tv-focus-view">
        <div class="tv-view-head">
          <button type="button" class="tv-back-btn" data-back-broadcast>← 回到广播</button>
          <span class="tv-idea-source">${esc(idea.source)}</span>
        </div>

        <div class="tv-focus-center">
          <h1 class="tv-focus-title">${esc(idea.title)}</h1>
          <p class="tv-focus-why">${esc(idea.why)}</p>
          <div class="tv-focus-opp">${esc(idea.opportunity)}</div>

          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:6px">
            <button type="button" class="tv-primary-cta" data-match-idea-now>✦ 一键为这个 Idea 找人匹配</button>
            <button type="button" class="tv-ghost-cta" data-chat-idea-now>🎙 直接和 ${esc(STATE.twinName)} 语音聊聊</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderMatchState() {
    const idea = STATE.activeIdea || getVisibleIdeas()[0];
    const people = STATE.matchedPeople.length ? STATE.matchedPeople : computeMatchesForIdea(idea, 0);
    const pA = people[0];
    const pB = people[1];

    return `
      <div class="tv-match-view">
        <div class="tv-view-head">
          <button type="button" class="tv-back-btn" data-back-focus>← 返回 Idea</button>
          <span style="font-size:13.5px;font-weight:650;color:var(--ink-2)">为「${esc(idea.title)}」匹配到的人 ⇄ 人关系桥</span>
          <button type="button" class="tv-back-btn" data-shuffle-match>↻ 换一批</button>
        </div>

        <div class="tv-match-stage">
          <div class="tv-bridge-visual">
            <div class="tv-bridge-node">
              <div class="tv-bridge-circle is-you">你</div>
              <span class="tv-bridge-name">你 + ${esc(STATE.twinName)}</span>
              <span class="tv-bridge-org">发起方</span>
            </div>

            ${pA ? `
              <div class="tv-bridge-link">
                <span class="tv-bridge-rel">${esc(idea.relLeft || '互补协作')}</span>
                <div class="tv-bridge-line"></div>
              </div>
              <div class="tv-bridge-node">
                ${avatarHtml(pA, 'tv-bridge-circle')}
                <span class="tv-bridge-name">${esc(pA.name)}</span>
                <span class="tv-bridge-org">${esc(pA.org)}</span>
              </div>
            ` : ''}

            ${pB ? `
              <div class="tv-bridge-link">
                <span class="tv-bridge-rel">${esc(idea.relRight || '双人互补')}</span>
                <div class="tv-bridge-line"></div>
              </div>
              <div class="tv-bridge-node">
                ${avatarHtml(pB, 'tv-bridge-circle')}
                <span class="tv-bridge-name">${esc(pB.name)}</span>
                <span class="tv-bridge-org">${esc(pB.org)}</span>
              </div>
            ` : ''}
          </div>

          <div class="tv-match-cards">
            ${people.map(p => `
              <div class="tv-match-card" draggable="true" data-drag-person="${esc(p.key)}">
                <div class="tv-match-card-top">
                  ${avatarHtml(p, 'tv-match-av')}
                  <div style="min-width:0;flex:1">
                    <div style="font-size:14px;font-weight:650;color:var(--ink-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div>
                    <div style="font-size:11.5px;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.role)}</div>
                  </div>
                </div>
                <div class="tv-match-reason">${esc(p.whyDefault)}</div>
                <div class="tv-match-foot">
                  <span class="tv-status-tag">${esc(p.statusLabel)}</span>
                  <button type="button" class="tv-pull-btn" data-pull-to-call="${esc(p.key)}">拉进电话</button>
                </div>
              </div>
            `).join('')}
          </div>

          ${pA && pB ? `
            <button type="button" class="tv-primary-cta" data-call-pair-now>📞 双人一起开麦（3 人圆桌）</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderCallState() {
    if (STATE.callSummaryOpen && STATE.callSummary) {
      const sum = STATE.callSummary;
      return `
        <div class="tv-call-view">
          <div class="tv-call-arena">
            <div class="tv-outcome-card">
              <span class="tv-idea-source" style="align-self:flex-start">通话小结 · 沉淀输出</span>
              <h2 style="margin:0;font-size:21px;font-weight:700">${esc(sum.title)}</h2>
              <p style="margin:0;font-size:14.5px;line-height:1.58;color:var(--ink-2)"><b>核心共识：</b>${esc(sum.consensus)}</p>
              <div style="display:flex;flex-direction:column;gap:6px;font-size:13.5px;color:var(--ink-2)">
                ${sum.nextSteps.map(st => `<div>☐ ${esc(st)}</div>`).join('')}
              </div>
              <div style="display:flex;gap:10px;margin-top:6px;flex-wrap:wrap">
                <button type="button" class="tv-primary-cta" style="height:42px;padding:0 22px;font-size:13.5px" data-recycle-idea>✦ 变成新 Idea 放回电视广播</button>
                <button type="button" class="tv-back-btn" style="height:42px;padding:0 18px" data-back-broadcast>直接回广播</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const mm = String(Math.floor(STATE.callSeconds / 60)).padStart(2, '0');
    const ss = String(STATE.callSeconds % 60).padStart(2, '0');
    const latest = STATE.callLines[STATE.callLines.length - 1];

    return `
      <div class="tv-call-view">
        <div class="tv-view-head">
          <div style="display:flex;align-items:center;gap:10px">
            <span class="tv-live-pill"><span class="tv-live-beacon"></span><span>通话中</span><span class="num-mono" data-call-clock>${mm}:${ss}</span></span>
            <span style="font-size:13px;font-weight:600;color:var(--ink-2)">主题：${esc(STATE.callTopic)}</span>
          </div>
          <button type="button" class="tv-hangup-btn" data-hangup-call>挂断并沉淀</button>
        </div>

        <div class="tv-call-arena">
          <div class="tv-call-ring">
            <div class="tv-call-participant ${STATE.activeSpeakerKey === 'nora' ? 'is-speaking' : ''}">
              <div class="tv-call-avatar-wrap is-orb">
                <canvas class="orb-96" data-orb="96" data-orb-variant="nora" aria-hidden="true"></canvas>
              </div>
              <span class="tv-call-name">${esc(STATE.twinName)}</span>
              <span class="tv-call-role">你的 1:1 分身</span>
            </div>

            ${STATE.callGuests.map(g => `
              <div class="tv-call-participant ${STATE.activeSpeakerKey === g.key ? 'is-speaking' : ''}">
                <div class="tv-call-avatar-wrap" data-init="${esc(g.initials || initialsOf(g.name))}">
                  ${avatarInnerHtml(g)}
                  <button type="button" class="tv-call-eject" data-eject-guest="${esc(g.key)}" title="请出通话">✕</button>
                </div>
                <span class="tv-call-name">${esc(g.name)}</span>
                <span class="tv-call-role">${esc(g.statusLabel)}</span>
              </div>
            `).join('')}
          </div>

          <div class="tv-call-subtitles">
            <span class="tv-call-speaker-pill">${esc(latest?.speakerName || `${STATE.twinName} · 实时语音已接通`)}</span>
            <p class="tv-call-line">${esc(latest?.text || '随时开口打断，或继续把右侧的人拖进电视加入圆桌。')}</p>
          </div>

          <div class="tv-quick-voice-row">
            <button type="button" class="tv-voice-chip" data-quick-say="这个方向最容易踩的坑是什么？">🎙 问问最容易踩的坑</button>
            <button type="button" class="tv-voice-chip" data-quick-say="怎么设计一个低摩擦的小额试跑？">🎙 怎么先低摩擦试跑？</button>
            <button type="button" class="tv-voice-chip" data-quick-add-will>+ 拉 Will 进圆桌</button>
          </div>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
   * 渲染独立轻量弹窗（⚡ 模型/API 2-Tab、⚙ 数据源、🔍 2,181 搜人、+ 丢进 Idea）
   * -------------------------------------------------------------------------- */
  function renderModal() {
    if (!STATE.modal) return '';

    if (STATE.modal === 'models') {
      const mState = MI.getModelsState();
      const allModels = MI.getAvailableModels();
      const plans = [
        { id: 'free_local', name: '免费极速版', price: '¥0 / 月', desc: '本地快模型 · 50 体验额度' },
        { id: 'pro_broadcast', name: 'Pro 深度匹配', price: '¥199 / 月', desc: '解锁 Gemini / GPT / Claude' },
        { id: 'studio_ultra', name: 'Ultra 旗舰圆桌', price: '¥599 / 月', desc: '解锁 Opus 旗舰 · 4,000 额度' }
      ];
      return `
        <div class="tv-scrim" data-close-modal>
          <section class="tv-modal" data-stop role="dialog" aria-modal="true" aria-label="模型与 API 设置">
            <div class="tv-modal-head">
              <div>
                <h2 class="tv-modal-title">⚡ 模型与 API 设置</h2>
                <p class="tv-modal-sub">平时完全隐身不打扰看电视；支持内置付费模型，也可以接你自己的 API Key。</p>
              </div>
              <button type="button" class="tv-close" data-close-modal>✕</button>
            </div>

            <div class="tv-tabs">
              <button type="button" class="tv-tab-btn ${STATE.modelsTab === 'paid' ? 'is-on' : ''}" data-models-tab="paid">内置付费模型</button>
              <button type="button" class="tv-tab-btn ${STATE.modelsTab === 'byok' ? 'is-on' : ''}" data-models-tab="byok">添加我的模型 / 接 API</button>
            </div>

            ${STATE.modelsTab === 'paid' ? `
              <div class="tv-plan-row">
                ${plans.map(pl => `
                  <button type="button" class="tv-plan-card ${mState.planId === pl.id ? 'is-on' : ''}" data-set-plan="${pl.id}">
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
                    <div class="tv-list-row">
                      <div style="min-width:0">
                        <div style="font-size:13.5px;font-weight:650">${esc(m.name)} <span class="num-mono" style="font-size:11px;color:var(--ink-3)">${m.priceInPer1M ? `$${m.priceInPer1M}/1M` : '免费'}</span></div>
                        <div style="font-size:12px;color:var(--ink-3)">${esc(m.tagline)}</div>
                      </div>
                      ${m.unlocked
                        ? `<button type="button" class="tv-pull-btn" style="background:${active ? 'var(--live-deep)' : 'var(--obsidian)'}" data-use-model="${esc(m.id)}">${active ? '使用中 ✓' : '启用'}</button>`
                        : `<button type="button" class="tv-back-btn" data-set-plan="${m.tier === 'ultra' ? 'studio_ultra' : 'pro_broadcast'}">解锁 ${m.tier.toUpperCase()}</button>`}
                    </div>
                  `;
                }).join('')}
              </div>
              <div style="font-size:11.5px;color:var(--ink-3)">当前为 Demo 套餐预览（无真实扣费）· 剩余体验额度：<b class="num-mono">${mState.creditsRemaining}</b></div>
            ` : `
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <button type="button" class="tv-back-btn" data-byok-preset="openai">OpenAI 兼容</button>
                <button type="button" class="tv-back-btn" data-byok-preset="deepseek">DeepSeek</button>
                <button type="button" class="tv-back-btn" data-byok-preset="anthropic">Anthropic</button>
                <button type="button" class="tv-back-btn" data-byok-preset="gemini">Gemini</button>
                <button type="button" class="tv-back-btn" data-byok-preset="ollama">本地 Ollama</button>
              </div>

              <form style="display:flex;flex-direction:column;gap:10px" data-byok-form>
                <div class="tv-form-grid">
                  <input type="text" class="tv-input" name="name" placeholder="显示名称（如：我的 DeepSeek）" required>
                  <select class="tv-input" name="format">
                    <option value="openai">OpenAI 兼容协议</option>
                    <option value="anthropic">Anthropic 协议</option>
                    <option value="gemini">Google Gemini 协议</option>
                    <option value="custom">自定义端点</option>
                  </select>
                  <input type="url" class="tv-input" name="baseUrl" value="https://api.openai.com/v1" placeholder="Base URL" required>
                  <input type="text" class="tv-input" name="modelId" value="gpt-4o-mini" placeholder="模型 ID（如 gpt-4o / deepseek-chat）" required>
                </div>
                <input type="password" class="tv-input" name="apiKey" placeholder="API Key（仅保存在你的浏览器本地，绝不上传）">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                  <button type="button" class="tv-ghost-cta" style="color:var(--coral);padding:0 8px" data-wipe-keys>清空本地 Key</button>
                  <button type="submit" class="tv-primary-cta" style="height:38px;padding:0 20px;font-size:13px">+ 添加并设为默认</button>
                </div>
              </form>

              ${allModels.filter(m => m.isCustom).length ? `
                <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">
                  <div style="font-size:12px;font-weight:650;color:var(--ink-2)">已接入的自有模型</div>
                  ${allModels.filter(m => m.isCustom).map(m => `
                    <div class="tv-list-row">
                      <div style="min-width:0">
                        <div style="font-size:13px;font-weight:650">${esc(m.name)} <span class="num-mono" style="font-size:11px;color:var(--live-deep)">${esc(m.maskedApiKey || '本地无 Key')}</span></div>
                        <div style="font-size:11.5px;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.baseUrl)} · ${esc(m.modelId)}</div>
                      </div>
                      <div style="display:flex;gap:6px;flex:none">
                        <button type="button" class="tv-back-btn" data-test-model="${esc(m.id)}">测通</button>
                        <button type="button" class="tv-pull-btn" data-use-model="${esc(m.id)}">${mState.routes.broadcastHost === m.id ? '使用中 ✓' : '启用'}</button>
                        <button type="button" class="tv-close" style="width:28px;height:28px" data-remove-model="${esc(m.id)}">✕</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}

              ${STATE.modelTestResult ? `
                <div class="tv-list-row" style="background:${STATE.modelTestResult.ok ? 'var(--live-soft)' : 'var(--amber-soft)'};font-size:12.5px">
                  <span><b>${esc(STATE.modelTestResult.modelName || '测通结果')}：</b>${esc(STATE.modelTestResult.message || STATE.modelTestResult.status)}</span>
                </div>
              ` : ''}
            `}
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
        <div class="tv-scrim" data-close-modal>
          <section class="tv-modal" data-stop role="dialog" aria-modal="true" aria-label="数据源与分身设置">
            <div class="tv-modal-head">
              <div>
                <h2 class="tv-modal-title">⚙ 数据源与 1:1 分身</h2>
                <p class="tv-modal-sub">决定电视机为你生成哪些 Idea。只读授权，绝不默认持续录音。</p>
              </div>
              <button type="button" class="tv-close" data-close-modal>✕</button>
            </div>
            <form style="display:flex;gap:8px" data-twin-name-form>
              <input type="text" class="tv-input" name="twinName" value="${esc(STATE.twinName)}" placeholder="给你的 1:1 分身起个名字">
              <button type="submit" class="tv-pull-btn" style="height:38px;padding:0 16px">改名</button>
            </form>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${defs.map(d => {
                const on = STATE.scopes.has(d.id);
                return `
                  <div class="tv-list-row">
                    <div>
                      <div style="font-size:13.5px;font-weight:650">${d.name}</div>
                      <div style="font-size:12px;color:var(--ink-3)">${d.desc}</div>
                    </div>
                    <button type="button" class="tv-pull-btn" style="background:${on ? 'var(--live-deep)' : 'rgba(15,23,42,0.16)'};color:${on ? '#fff' : 'var(--ink-2)'}" data-toggle-scope="${d.id}">${on ? '已开启' : '已暂停'}</button>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'search') {
      const results = searchAllPeople(STATE.searchQuery);
      return `
        <div class="tv-scrim" data-close-modal>
          <section class="tv-modal" data-stop role="dialog" aria-modal="true" aria-label="搜索 2,181 真实人物">
            <div class="tv-modal-head">
              <div>
                <h2 class="tv-modal-title">🔍 搜索人脉库（${STATE.corpusCount.toLocaleString()} 位真实人物）</h2>
                <p class="tv-modal-sub">输入姓名、公司或方向，一键拉进电视机直接语音开聊。</p>
              </div>
              <button type="button" class="tv-close" data-close-modal>✕</button>
            </div>
            <input type="search" class="tv-input" data-people-search-input value="${esc(STATE.searchQuery)}" placeholder="例如：Saurav、Yuriy、Harry、AI、Fintech…">
            <div style="display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto">
              ${results.map(p => `
                <div class="tv-list-row">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0">
                    ${avatarHtml(p, 'tv-match-av')}
                    <div style="min-width:0">
                      <div style="font-size:13.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div>
                      <div style="font-size:12px;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.role)}</div>
                    </div>
                  </div>
                  <button type="button" class="tv-pull-btn" data-pull-to-call="${esc(p.key)}">拉进电视开麦</button>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'add_idea') {
      return `
        <div class="tv-scrim" data-close-modal>
          <section class="tv-modal" data-stop role="dialog" aria-modal="true" aria-label="丢进我的 Idea">
            <div class="tv-modal-head">
              <div>
                <h2 class="tv-modal-title">✦ 丢进一个新的 Idea</h2>
                <p class="tv-modal-sub">它会立刻飘进电视机大屏，并帮你从 2,181 人脉库一键匹配最对味的人。</p>
              </div>
              <button type="button" class="tv-close" data-close-modal>✕</button>
            </div>
            <form style="display:flex;flex-direction:column;gap:12px" data-add-idea-form>
              <input type="text" class="tv-input" name="title" placeholder="一句话写下你的念头（如：找做 AI 语音硬件的实战合伙人）" required>
              <div style="display:flex;justify-content:flex-end;gap:8px">
                <button type="button" class="tv-back-btn" data-close-modal>取消</button>
                <button type="submit" class="tv-primary-cta" style="height:38px;padding:0 20px;font-size:13px">放进电视并立即找人 →</button>
              </div>
            </form>
          </section>
        </div>
      `;
    }

    return '';
  }

  /* --------------------------------------------------------------------------
   * 主渲染（严格 3 大区块）
   * -------------------------------------------------------------------------- */
  function render() {
    root.setAttribute('data-state', STATE.screenState);
    root.setAttribute('data-paused', STATE.paused ? 'true' : 'false');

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
      <header class="tv-topbar">
        <div class="tv-brand-group">
          <div class="tv-brand">
            <span class="tv-brand-dot" aria-hidden="true"></span>
            <span>天神 TV</span>
          </div>
          <button type="button" class="tv-live-pill ${STATE.paused ? 'is-paused' : ''}" data-toggle-pause title="暂停或恢复电视自动广播">
            <span class="tv-live-beacon" aria-hidden="true"></span>
            <span>${STATE.screenState === 'call' ? '通话中' : STATE.paused ? '已暂停' : '直播中'}</span>
          </button>
        </div>

        <div class="tv-top-actions">
          <button type="button" class="tv-icon-pill ${STATE.soundOn ? 'is-on' : ''}" data-toggle-sound>
            <span>${STATE.soundOn ? '🔊' : '🔇'}</span>
            <span class="tv-icon-label">${STATE.soundOn ? '声音已开' : '声音'}</span>
          </button>
          <button type="button" class="tv-icon-pill ${activeM && activeM.id !== 'loka-core-local' ? 'is-accent' : ''}" data-open-modal="models">
            <span>⚡</span>
            <span class="tv-icon-label">${esc(activeMLabel)}</span>
          </button>
          <button type="button" class="tv-icon-pill" data-open-modal="sources">
            <span>⚙</span>
            <span class="tv-icon-label">数据源</span>
          </button>
        </div>
      </header>

      <div class="tv-main-row">
        <!-- 区块 A：未来电视机光学巨幕 -->
        <section class="tv-chassis ${STATE.dragDepth > 0 ? 'is-drag-over' : ''}" data-tv-dropzone aria-label="天神电视机主屏">
          <div class="tv-screen">
            ${screenInner}
            ${STATE.dragDepth > 0 ? `
              <div class="tv-drop-veil">
                <span class="tv-drop-veil-badge">松手拉进电视 · 立刻开启语音通话</span>
                <span class="tv-drop-veil-sub">支持同时拖入多位，秒变实时语音圆桌</span>
              </div>
            ` : ''}
          </div>
          <div class="tv-chin-light" aria-hidden="true"></div>
        </section>

        <!-- 区块 B：极轻圆形可拖拽人脉轨 -->
        <aside class="tv-people-rail" aria-label="可拖拽人脉轨">
          <button type="button" class="tv-search-circle" data-open-modal="search" title="搜索全部 2,181 位真实人物">
            <span>🔍</span>
            <span class="tv-search-badge">${STATE.corpusCount.toLocaleString()}</span>
          </button>
          ${railPeople.map(p => `
            <button type="button" class="tv-rail-person" draggable="true" data-drag-person="${esc(p.key)}" data-pull-to-call="${esc(p.key)}" title="拖进电视机大屏，或轻点立刻语音开聊">
              <div class="tv-rail-av" data-init="${esc(p.initials || initialsOf(p.name))}">
                ${avatarInnerHtml(p)}
                <span class="tv-rail-online" aria-hidden="true"></span>
              </div>
              <span class="tv-rail-name">${esc(p.short)}</span>
            </button>
          `).join('')}
        </aside>
      </div>

      <!-- 区块 C：极简电视遥控器 / 语音底栏 -->
      <footer class="tv-remote-wrap">
        <div class="tv-remote">
          <button type="button" class="tv-mic-btn ${STATE.micActive ? 'is-listening' : ''}" data-toggle-mic title="点击或按空格键随时说话打断">
            <span>🎙</span>
            <span>${STATE.micActive ? '正在听…' : '说话 / 打断'}</span>
          </button>
          <form class="tv-remote-form" data-remote-form>
            <input type="text" class="tv-remote-input" data-remote-input placeholder="随时插句话，或把右边的人直接拖进电视机开麦…">
            <button type="submit" class="tv-send-btn" title="发送插话">↵</button>
          </form>
        </div>
      </footer>

      ${renderModal()}
    `;

    // 挂载 3D 发光散点粒子球
    try { window.TwinParticleOrb?.mountAll?.(root); } catch {}

    if (keepSearchFocus) {
      const inp = root.querySelector('[data-people-search-input]');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    } else if (keepRemoteFocus) {
      const inp = root.querySelector('[data-remote-input]');
      if (inp) { inp.value = remoteVal; inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }

    bindEvents();
  }

  /* --------------------------------------------------------------------------
   * 事件绑定
   * -------------------------------------------------------------------------- */
  function bindEvents() {
    // 电视机整屏拖拽接收（支持任意状态直接拖人进屏开麦！）
    const dropzone = root.querySelector('[data-tv-dropzone]');
    if (dropzone) {
      dropzone.addEventListener('dragenter', (e) => {
        e.preventDefault();
        STATE.dragDepth += 1;
        dropzone.classList.add('is-drag-over');
        if (!dropzone.querySelector('.tv-drop-veil')) {
          const veil = document.createElement('div');
          veil.className = 'tv-drop-veil';
          veil.innerHTML = '<span class="tv-drop-veil-badge">松手拉进电视 · 立刻开启语音通话</span><span class="tv-drop-veil-sub">支持同时拖入多位，秒变实时语音圆桌</span>';
          dropzone.querySelector('.tv-screen')?.appendChild(veil);
        }
      });
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      });
      dropzone.addEventListener('dragleave', () => {
        STATE.dragDepth = Math.max(0, STATE.dragDepth - 1);
        if (STATE.dragDepth === 0) {
          dropzone.classList.remove('is-drag-over');
          dropzone.querySelector('.tv-drop-veil')?.remove();
        }
      });
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        const key = e.dataTransfer?.getData('text/x-tv-person') || e.dataTransfer?.getData('text/plain') || STATE.draggingKey;
        STATE.dragDepth = 0;
        STATE.draggingKey = null;
        if (key) enterCallWithPeople(key);
        else render();
      });
    }

    root.querySelectorAll('[data-drag-person]').forEach(el => {
      el.addEventListener('dragstart', (e) => {
        const key = el.getAttribute('data-drag-person');
        STATE.draggingKey = key;
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'copy';
          e.dataTransfer.setData('text/x-tv-person', key);
          e.dataTransfer.setData('text/plain', key);
        }
      });
      el.addEventListener('dragend', () => {
        STATE.draggingKey = null;
        STATE.dragDepth = 0;
        root.querySelector('[data-tv-dropzone]')?.classList.remove('is-drag-over');
        root.querySelector('.tv-drop-veil')?.remove();
      });
    });

    // 顶栏控制
    root.querySelector('[data-toggle-pause]')?.addEventListener('click', () => {
      STATE.paused = !STATE.paused;
      if (STATE.paused) cancelSpeech();
      render();
    });
    root.querySelector('[data-toggle-sound]')?.addEventListener('click', () => {
      STATE.soundOn = !STATE.soundOn;
      if (STATE.soundOn) {
        playTone(523, 659, 0.16);
        const list = getVisibleIdeas();
        if (STATE.screenState === 'broadcast' && list.length) {
          speakText(list[STATE.airingIdx % list.length].broadcastLine, 1.05, 1.02);
        }
        showToast('已开启电台语音播报');
      } else {
        cancelSpeech();
        showToast('已切回静音字幕模式');
      }
      render();
    });

    // 4 态流转按钮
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
      STATE.matchBatchOffset = (STATE.matchBatchOffset + 1) % 4;
      STATE.matchedPeople = computeMatchesForIdea(STATE.activeIdea, STATE.matchBatchOffset);
      playTone(523, 622, 0.12);
      render();
    });
    root.querySelector('[data-chat-idea-now]')?.addEventListener('click', () => {
      enterCallWithPeople([], STATE.activeIdea?.title);
    });
    root.querySelector('[data-call-pair-now]')?.addEventListener('click', () => {
      const pair = STATE.matchedPeople.slice(0, 2);
      enterCallWithPeople(pair, STATE.activeIdea?.title);
    });
    root.querySelectorAll('[data-pull-to-call]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.getAttribute('data-pull-to-call');
        STATE.modal = null;
        enterCallWithPeople(key, STATE.activeIdea?.title);
      });
    });
    root.querySelectorAll('[data-eject-guest]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.getAttribute('data-eject-guest');
        STATE.callGuests = STATE.callGuests.filter(g => g.key !== key);
        playTone(420, 300, 0.12);
        render();
      });
    });
    root.querySelector('[data-hangup-call]')?.addEventListener('click', hangupCall);
    root.querySelector('[data-recycle-idea]')?.addEventListener('click', recycleCallIntoNewIdea);
    root.querySelectorAll('[data-quick-say]').forEach(btn => {
      btn.addEventListener('click', () => handleUserInterrupt(btn.getAttribute('data-quick-say')));
    });
    root.querySelector('[data-quick-add-will]')?.addEventListener('click', () => {
      enterCallWithPeople('intro:will-davis', STATE.callTopic);
    });

    // 底部极简遥控器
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
      // 无论浏览器是否支持真实麦，先 <50ms 瞬间打断当前播报
      STATE.turnEpoch += 1;
      cancelSpeech();
      playTone(760, 440, 0.09);

      if (!SR) {
        showToast('当前环境无麦克风权限，直接在旁边输入或点快捷语音气泡即可');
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
        showToast('可直接打字插话或把右侧头像拖进电视');
        render();
      }
    });

    // 弹窗开关与内容事件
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

    // 模型 / API 弹窗事件
    root.querySelectorAll('[data-models-tab]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.modelsTab = btn.getAttribute('data-models-tab'); render(); });
    });
    root.querySelectorAll('[data-set-plan]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pl = btn.getAttribute('data-set-plan');
        MI.setPlan(pl);
        showToast('已切换付费模型档位（Demo 预览）');
        render();
      });
    });
    root.querySelectorAll('[data-use-model]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-use-model');
        MI.setRoute('broadcastHost', id);
        MI.setRoute('deepSynthesis', id);
        showToast('已切换当前默认模型');
        render();
      });
    });
    root.querySelectorAll('[data-remove-model]').forEach(btn => {
      btn.addEventListener('click', () => {
        MI.removeCustomModel(btn.getAttribute('data-remove-model'));
        showToast('已移除自定义模型');
        render();
      });
    });
    root.querySelectorAll('[data-test-model]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-test-model');
        STATE.modelTestResult = { modelName: '测试中', message: '正在探测端点延迟…', ok: true };
        render();
        STATE.modelTestResult = await MI.testModelConnection(id);
        render();
      });
    });
    root.querySelector('[data-wipe-keys]')?.addEventListener('click', () => {
      MI.wipeApiKeys();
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
      const res = MI.addCustomModel({
        name: String(fd.get('name') || '').trim(),
        format: String(fd.get('format') || 'openai'),
        baseUrl: String(fd.get('baseUrl') || '').trim(),
        modelId: String(fd.get('modelId') || '').trim(),
        apiKey: String(fd.get('apiKey') || '').trim()
      });
      if (res.ok) {
        MI.setRoute('broadcastHost', res.id);
        MI.setRoute('deepSynthesis', res.id);
        showToast(`已添加并启用「${res.model.name}」`);
        render();
      } else {
        showToast(res.error || '请检查 Base URL 与模型 ID');
      }
    });

    // 数据源 & 改名
    root.querySelectorAll('[data-toggle-scope]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-scope');
        if (STATE.scopes.has(id)) STATE.scopes.delete(id);
        else STATE.scopes.add(id);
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

    // 搜索 2,181 人脉
    root.querySelector('[data-people-search-input]')?.addEventListener('input', (e) => {
      STATE.searchQuery = e.target.value;
      render();
    });

    // 丢进我的 Idea → 立刻放进电视并匹配真人！
    root.querySelector('[data-add-idea-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = new FormData(e.currentTarget).get('title')?.toString().trim();
      if (!title) return;
      const customIdea = {
        id: `idea_user_${Date.now()}`,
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
      STATE.activeIdea = customIdea;
      STATE.matchedPeople = computeMatchesForIdea(customIdea, 0);
      STATE.modal = null;
      STATE.screenState = 'match';
      showToast('已放入电视并完成 2,181 人脉匹配！');
      render();
    });
  }

  /* --------------------------------------------------------------------------
   * 全局快捷键（Esc 返回 / 空格即时打断）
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

  /* --------------------------------------------------------------------------
   * 启动（零阻塞，直接进入电视自主广播态！）
   * -------------------------------------------------------------------------- */
  render();
  startBroadcastLoop();

  if (CORPUS?.ensureDirectoryLoaded) {
    CORPUS.ensureDirectoryLoaded().then(() => {
      STATE.corpusCount = CORPUS.allPeople?.()?.length || 2181;
      render();
    }).catch(() => {});
  }
})();
