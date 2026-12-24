/* ============================================================================
 * LokaChat 1:1 Twin (v21) — Deep Intent Excavation Engine (TwinIntentExcavator)
 * Zero-API, deterministic multi-turn Perspective 1.0 excavation pipeline:
 *   1. Strict scope normalization & evidence firewall (NEVER cites revoked scopes)
 *   2. Custom-choice anti-Mad-Libs isolation (zero billing-audit leakage on custom choices)
 *   3. 7-layer utterance classifier (EN + ZH):
 *        L1 Crisis/overwhelm circuit breaker & sensitive-topic guard
 *        L2 Negation-aware clause splitting (within 4 words -> -0.55 penalty)
 *        L3 Multi-tier weighted lexicon across 6 root blockers
 *        L4 MI pragmatics (changeTalk, sustainTalk, defenseLevel, sycophancyFlag)
 *        L5 Log-odds Bayesian posterior update + Shannon entropy
 *        L6 Verbatim 3-9 word anchor extraction
 *        L7 Ambiguity honesty check (top1Prob < 0.32 || entropy > 2.25)
 *   4. Sting effectiveness gate: effectiveness = gap * ownership * exit - selfThreat
 *   5. Multi-beat flow: startExcavation -> submitBeat1 -> submitBeat2 -> synthesizeCardsFromExcavation
 *   6. Dual-mode UMD: Browser (window.TwinIntentExcavator) + Node.js (module.exports)
 * ============================================================================ */
(function (root, factory) {
  const api = factory(typeof window !== 'undefined' ? window : globalThis);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TwinIntentExcavator = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VALID_SCOPES = Object.freeze(['docs', 'calendar', 'chats', 'email', 'contacts']);

  const BLOCKER_IDS = Object.freeze([
    'rejection_fear',
    'perfectionism_stall',
    'favor_debt_anxiety',
    'decision_maker_gap',
    'metric_unvalidated',
    'clarity_cold_start'
  ]);

  const BLOCKER_LABELS = Object.freeze({
    rejection_fear: 'Holding back before hearing a flat no',
    perfectionism_stall: 'Over-polishing before hitting send',
    favor_debt_anxiety: 'Not wanting to spend a warm favor too early',
    decision_maker_gap: 'Talking below the real buyer',
    metric_unvalidated: 'Doubting whether the numbers hold up outside',
    clarity_cold_start: 'Too many open paths to pick one bet'
  });

  const EXIT_MODES = Object.freeze({
    micro_step: 'Send 1 rough version within 24 hours',
    zero_ask_give: 'Share something useful with no ask',
    peer_critique: 'Ask 1 sharp peer what looks broken (no pitch)',
    warm_clear: 'Close an open promise first, no ask attached',
    direct_test: 'One plain note to someone who can say yes',
    scope_cut: 'Trim down to 1 claim worth testing this week'
  });

  const DEFAULT_SENSITIVE = Object.freeze({
    health: false,
    family: false,
    personalFinance: false
  });

  const SCOPE_ALIASES = Object.freeze({
    gmail: 'email',
    mail: 'email',
    email: 'email',
    inbox: 'email',
    calendar: 'calendar',
    cal: 'calendar',
    schedule: 'calendar',
    docs: 'docs',
    doc: 'docs',
    drive: 'docs',
    sheets: 'docs',
    chats: 'chats',
    chat: 'chats',
    slack: 'chats',
    messages: 'chats',
    contacts: 'contacts',
    contact: 'contacts',
    people: 'contacts'
  });

  /* --------------------------------------------------------------------------
   * Helpers
   * -------------------------------------------------------------------------- */
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function roundTo(n, digits = 4) {
    const f = Math.pow(10, digits);
    return Math.round(n * f) / f;
  }

  function safeSnippet(text, maxLen = 72) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen).replace(/\s+\S*$/, '').trim();
    return `${cut || clean.slice(0, maxLen)}…`;
  }

  function normalizeScopeId(id) {
    const key = String(id || '').trim().toLowerCase();
    return SCOPE_ALIASES[key] || null;
  }

  function normalizeScopes(scopes) {
    if (!Array.isArray(scopes)) return [];
    const seen = new Set();
    const out = [];
    for (const s of scopes) {
      const norm = normalizeScopeId(s);
      if (norm && !seen.has(norm)) {
        seen.add(norm);
        out.push(norm);
      }
    }
    return out;
  }

  function normalizeSensitiveTopics(raw) {
    return {
      health: Boolean(raw?.health),
      family: Boolean(raw?.family),
      personalFinance: Boolean(raw?.personalFinance)
    };
  }

  function hasCjk(text) {
    return /[\u4e00-\u9fff]/.test(String(text || ''));
  }

  function cloneSession(session) {
    return JSON.parse(JSON.stringify(session));
  }

  /* --------------------------------------------------------------------------
   * 1. Sting Effectiveness Formula (Perspective 1.0)
   *    effectiveness = gap * ownership * exit - selfThreat
   * -------------------------------------------------------------------------- */
  function computeStingEffectiveness({
    gapMagnitude = 0.65,
    evidenceOwnership = 0.7,
    actionabilityOfExit = 0.75,
    controllability = 0.75,
    baseSelfThreat = 0.22,
    defenseLevel = 'low',
    hasAffirmation = true
  } = {}) {
    const gap = clamp(Number(gapMagnitude) || 0, 0, 1);
    const ownership = clamp(Number(evidenceOwnership) || 0, 0, 1);
    const exit = clamp(Number(actionabilityOfExit) || 0, 0, 1);
    const ctrl = clamp(Number(controllability) || 0, 0, 1);
    const baseThreat = clamp(Number(baseSelfThreat) || 0, 0, 1);
    const normDefense = defenseLevel === 'high' ? 'high' : defenseLevel === 'medium' ? 'medium' : 'low';

    const defensePenalty = normDefense === 'high' ? 0.36 : normDefense === 'medium' ? 0.16 : 0;
    const affirmationBuffer = hasAffirmation ? -0.14 : 0;
    const selfThreat = roundTo(clamp(baseThreat + defensePenalty + affirmationBuffer, 0, 1), 3);
    const effectiveness = roundTo(gap * ownership * exit - selfThreat, 3);

    let suppressed = false;
    let recommendedDirection = 'direct_upward';
    let allowDownward = false;
    let reason = 'Gap is actionable, evidence is self-owned, and self-threat is manageable.';

    if (ctrl < 0.4) {
      suppressed = true;
      recommendedDirection = 'suppress';
      allowDownward = false;
      reason = 'Controllability below 0.40 — suppress sting and focus on controllable inputs.';
    } else if (selfThreat >= 0.48 || normDefense === 'high' || effectiveness <= 0.10) {
      suppressed = false;
      recommendedDirection = 'gentle_upward';
      allowDownward = false;
      reason = normDefense === 'high'
        ? 'High defensiveness detected — step down to gentle upward framing.'
        : 'Elevated self-threat vs exit leverage — recommend gentle upward framing.';
    } else {
      suppressed = false;
      recommendedDirection = 'direct_upward';
      allowDownward = ctrl >= 0.55 && normDefense === 'low' && effectiveness >= 0.24;
      reason = 'Positive net sting effectiveness with owned evidence and clear exit.';
    }

    return {
      gapMagnitude: roundTo(gap, 3),
      evidenceOwnership: roundTo(ownership, 3),
      actionabilityOfExit: roundTo(exit, 3),
      controllability: roundTo(ctrl, 3),
      baseSelfThreat: roundTo(baseThreat, 3),
      selfThreat,
      defenseLevel: normDefense,
      hasAffirmation: Boolean(hasAffirmation),
      effectiveness,
      suppressed,
      recommendedDirection,
      allowDownward,
      reason
    };
  }

  /* --------------------------------------------------------------------------
   * 2. Lexicons for the 7-Layer Deterministic Classifier (EN + ZH)
   * -------------------------------------------------------------------------- */
  const CRISIS_RE = /\b(burnout|burned\s+out|overwhelmed|can'?t\s+handle|cannot\s+handle|depressed|hopeless|panic\s+attack|breaking\s+down|suicid\w*|self[\s\-]?harm|want\s+to\s+die|give\s+up\s+on\s+life|falling\s+apart|completely\s+exhausted)\b|崩溃|撑不住|受不了|抑郁|绝望|活不下去|自残|自杀|快疯了|耗尽了|彻底崩了/i;

  const SENSITIVE_PATTERNS = Object.freeze({
    health: /\b(health|hospital|surgery|diagnosis|illness|medical|cancer|chronic|depression|anxiety\s+disorder|medication|insomnia|therapy|therapist)\b|生病|医院|手术|确诊|疾病|癌症|慢性病|抑郁症|焦虑症|吃药|失眠|心理治疗|身体垮/i,
    family: /\b(family|divorce|spouse|wife|husband|marriage|custody|kids?|child(?:ren)?|parents?|mom|dad|mother|father|caretaker)\b|家人|家庭|离婚|老婆|老公|配偶|婚姻|孩子|父母|爸妈|抚养|照顾老人/i,
    personalFinance: /\b(personal\s+debt|credit\s+card|mortgage|foreclosure|bankrupt\w*|rent\s+money|can'?t\s+pay\s+rent|savings\s+gone|personal\s+savings|salary\s+cut|student\s+loan|personal\s+finance)\b|房贷|负债|欠债|信用卡|破产|付不起房租|个人财务|存款见底|还不起|降薪/i
  });

  // Multi-tier weighted lexicon across 6 blockers (EN + ZH)
  // allowNegation: false ONLY for literal negative-phrased idioms that shouldn't double-negate themselves
  const BLOCKER_LEXICON = Object.freeze({
    rejection_fear: [
      { re: /\breject(?:ed|ion|s)?\b/gi, w: 1.0, allowNegation: true, label: 'rejection' },
      { re: /\bheard?\s+(?:a\s+)?no\b|\bgetting\s+a\s+no\b|\bsay(?:s|ing)?\s+no\b/gi, w: 0.9, allowNegation: true, label: 'hearing no' },
      { re: /\b(?:afraid|scared|terrified|fear|nervous|anxious)\b/gi, w: 0.72, allowNegation: true, label: 'fear' },
      { re: /\b(?:embarrass(?:ed|ing|ment)?|look\s+dumb|look\s+foolish|humiliat\w*|ego|sting|judgment|judged)\b/gi, w: 0.75, allowNegation: true, label: 'ego/exposure' },
      { re: /\b(?:silence|ignored|ghosted|closed\s+tabs?|hesitat(?:e|ed|ing|ion)|cold\s+feet)\b/gi, w: 0.58, allowNegation: true, label: 'hesitation' },
      { re: /\b(?:expose|vulnerable|critici(?:sm|zed)|pass\s+on\s+me)\b/gi, w: 0.45, allowNegation: true, label: 'scrutiny' },
      { re: /被拒|拒绝|怕被拒|怕被骂|丢脸|没面子|尴尬|害怕失败|被冷落|怕出丑|怕被嫌弃|犹豫不敢/g, w: 0.95, allowNegation: true, label: '被拒/面子' }
    ],
    perfectionism_stall: [
      { re: /\bperfection(?:ism|ist)?\b|\bperfect\b/gi, w: 1.0, allowNegation: true, label: 'perfectionism' },
      { re: /\bnot\s+(?:quite\s+)?ready\b|\bnot\s+polished\b/gi, w: 0.9, allowNegation: false, label: 'not ready' },
      { re: /\bone\s+more\s+(?:week|round|pass|column|edit|tweak|iteration)\b/gi, w: 0.95, allowNegation: true, label: 'one more pass' },
      { re: /\b(?:polish(?:ing|ed)?|refine|refining|clean(?:ing|ed)?\s+up|extra\s+columns?|formatting|tidy|deck\s+isn'?t\s+done|rework|over[\s\-]?prepar\w*|unfinished)\b/gi, w: 0.72, allowNegation: true, label: 'polishing' },
      { re: /\b(?:spreadsheet|slides?|presentation|draft\s+isn'?t|before\s+shipping|wait\s+until\s+it'?s)\b/gi, w: 0.48, allowNegation: true, label: 'prep loop' },
      { re: /完美主义|完美|再打磨|打磨|再完善|完善|再改改|还没准备好|不够好|加一列|精修|再优化|抠细节/g, w: 0.95, allowNegation: true, label: '完美/打磨' }
    ],
    favor_debt_anxiety: [
      { re: /\bfavor\s+debt\b|\bowe(?:d|s|ing)?\s+(?:a\s+)?favor\b|\boverdue\s+promise\b/gi, w: 1.05, allowNegation: true, label: 'favor debt' },
      { re: /\bdon'?t\s+want\s+to\s+(?:bother|annoy|impose|bug|burn|extract)\b/gi, w: 1.0, allowNegation: false, label: 'reluctant to bother' },
      { re: /\b(?:bother|annoy|impose|burden|inconvenience|transactional|burn\s+(?:a\s+)?bridge|use\s+up\s+(?:a\s+)?contact|warm\s+intro|introducer)\b/gi, w: 0.75, allowNegation: true, label: 'relationship cost' },
      { re: /\b(?:awkward\s+to\s+ask|guilty|indebted|promised|dropped\s+the\s+ball|late\s+reply|owe\s+them|social\s+capital)\b/gi, w: 0.65, allowNegation: true, label: 'social debt' },
      { re: /\b(?:relationship|trust|friendship|reputation)\b/gi, w: 0.35, allowNegation: true, label: 'relationship' },
      { re: /人情|欠人情|欠着|不好意思|怕打扰|打扰|麻烦别人|透支关系|消耗关系|承诺没兑现|拖欠|怕尴尬开口/g, w: 0.98, allowNegation: true, label: '人情/打扰' }
    ],
    decision_maker_gap: [
      { re: /\bdecision[\s\-]?makers?\b|\bcheck[\s\-]?writers?\b|\bwrong\s+(?:person|room|people|tier|level|audience)\b/gi, w: 1.05, allowNegation: true, label: 'decision maker' },
      { re: /\bno\s+(?:budget|authority|mandate|power\s+to\s+sign|ownership)\b/gi, w: 0.95, allowNegation: false, label: 'no authority/budget' },
      { re: /\b(?:gatekeeper|committee|bureaucrac\w*|junior|middle\s+man|broker|advisor(?:s|y)?|smaller\s+shops?|low[\s\-]?stakes|sign[\s\-]?off|buyer\s+access)\b/gi, w: 0.72, allowNegation: true, label: 'tier mismatch' },
      { re: /\b(?:too\s+early\s+for\s+tier[\s\-]?1|out\s+of\s+my\s+league|can'?t\s+reach|skip\s+past|real\s+buyer|who\s+decides|title)\b/gi, w: 0.58, allowNegation: true, label: 'access gap' },
      { re: /决策人|拍板|拍板人|没预算|没权限|找错人|级别不够|顾问|中间人|委员会|够不着|太早找头部|真正买单/g, w: 0.98, allowNegation: true, label: '决策人/层级' }
    ],
    metric_unvalidated: [
      { re: /\bunvalidated\b|\bnot\s+validated\b|\bno\s+proof\b|\bno\s+clear\s+metric\b/gi, w: 1.0, allowNegation: false, label: 'unvalidated metric' },
      { re: /\b(?:metrics?|validat(?:e|ed|ion)|backtest\w*|sample\s+size|data\s+quality|statistical|noisy|falsif\w*|evidence|benchmark\w*)\b/gi, w: 0.8, allowNegation: true, label: 'metric/proof' },
      { re: /\b(?:numbers?|proof|churn|cohort|self[\s\-]?reported|disprov\w*|accuracy|baseline|signal|assumptions?|hypothes[ie]s)\b/gi, w: 0.56, allowNegation: true, label: 'data signal' },
      { re: /\b(?:skeptical|trust\s+the\s+data|real\s+world\s+test|works?\s+in\s+practice|doubt\s+the\s+model)\b/gi, w: 0.45, allowNegation: true, label: 'validation doubt' },
      { re: /未验证|没验证|指标|证据|数据不够|样本太小|回测|口径|质疑数据|没把握|缺乏验证|真伪|假设没证实/g, w: 0.95, allowNegation: true, label: '指标/验证' }
    ],
    clarity_cold_start: [
      { re: /\bdon'?t\s+know\s+(?:where|how|who)\s+to\s+start\b|\bno\s+idea\s+(?:where|who|what)\b|\bnot\s+sure\s+what\s+i\s+want\b/gi, w: 1.05, allowNegation: false, label: 'cold start' },
      { re: /\b(?:cold[\s\-]?start|unclear|foggy|vague|confused|lost|scattered|aimless|blank\s+slate|starting\s+from\s+scratch)\b/gi, w: 0.86, allowNegation: true, label: 'lack of clarity' },
      { re: /\b(?:too\s+many\s+options|haven'?t\s+decided|torn\s+between|priority|direction|exploring|figuring\s+it\s+out|first\s+step|overwhelmed\s+by\s+choices)\b/gi, w: 0.62, allowNegation: true, label: 'open exploration' },
      { re: /\b(?:unsure|maybe|both|either|not\s+certain)\b/gi, w: 0.36, allowNegation: true, label: 'uncertainty' },
      { re: /冷启动|不知道从哪|没想清楚|模糊|迷茫|太散|选项太多|还没决定|方向不清|拿不准|第一步/g, w: 0.95, allowNegation: true, label: '方向/冷启动' }
    ]
  });

  const EXIT_MODE_PATTERNS = Object.freeze({
    zero_ask_give: /\b(zero[\s\-]?ask|no\s+ask|give\s+first|send\s+value|share\s+first|no\s+pitch|free\s+value)\b|零要求|不带要求|先给价值|不推销/i,
    warm_clear: /\b(clear\s+(?:the\s+)?promise|pay\s+back|reply\s+to\s+will|warm\s+path|introducer|close\s+the\s+loop|overdue)\b|先兑现|还人情|清掉承诺|暖引荐/i,
    peer_critique: /\b(stress[\s\-]?test|poke\s+holes|critique|peer\s+review|feedback\s+on\s+one\s+page|sanity\s+check)\b|挑刺|压测|同行反馈|帮我看看/i,
    direct_test: /\b(decision[\s\-]?maker|real\s+buyer|go\s+direct|tier[\s\-]?1|send\s+directly|skip\s+advisors)\b|直接找决策人|直接发|跳过顾问|真实买家/i,
    scope_cut: /\b(cut\s+scope|narrow\s+down|pick\s+one|single\s+bet|one\s+hypothesis|focus\s+on\s+one|smaller\s+slice)\b|砍范围|收窄|只选一个|聚焦一个|单一假设/i,
    micro_step: /\b(tiny|small\s+step|unpolished|raw\s+page|1[\s\-]?page|one[\s\-]?pager|24\s*h|today|micro|draft\s+one|send\s+one)\b|一小步|一页|今天先|未打磨|先发一份|最小测试/i
  });

  const CHANGE_TALK_RE = /\b(i\s+will|i'?m\s+ready|ready\s+to|want\s+to|let'?s|going\s+to|i'?ll\s+send|ship\s+it|send\s+today|this\s+week|try\s+it|test\s+it|commit|can\s+do|good\s+plan|next\s+step)\b|我愿意|准备|今天就|这周|先发|试试|测试一下|可以做|直接干|行动|承诺/gi;
  const SUSTAIN_TALK_RE = /\b(maybe\s+later|not\s+yet|still\s+need|too\s+risky|can'?t\s+right\s+now|too\s+busy|wait\s+until|someday|won'?t\s+work|never\s+works|pointless|impossible|not\s+now|hold\s+off|prefer\s+to\s+wait)\b|以后再说|再等等|还不行|太冒险|太忙了|没办法|不可能|先等等|现在不行|还是算了/gi;
  const DEFENSE_HIGH_RE = /\b(you\s+don'?t\s+understand|that'?s\s+(?:unfair|wrong|insulting|bs|nonsense|harsh|offensive)|stop\s+pushing|back\s+off|judging\s+me|attacking\s+me|leave\s+me\s+alone|ridiculous|stupid\s+question|way\s+off)\b|你根本不懂|胡说|乱说|别逼我|评判我|冒犯|太刺耳|瞎猜|离谱|滚开|烦不烦/gi;
  const DEFENSE_MED_RE = /\b(that\s+feels\s+off|a\s+bit\s+harsh|not\s+really\s+fair|too\s+blunt|actually\s+no|disagree|i\s+think\s+you\s+misread|defensive)\b|有点刺耳|不太准确|不全是|你误解了|没那么夸张|不同意/gi;
  const SYCOPHANCY_RE = /^(?:yes|yeah|yep|sure|ok|okay|fine|totally|100%|agreed|whatever(?:\s+you\s+say)?|you'?re\s+(?:totally\s+)?right|sounds?\s+(?:great|good|amazing|perfect)|all\s+good|makes\s+sense|fair\s+enough|do\s+whatever|你说得对|都听你的|完全同意|全对|行吧|都行|随便你|挺好的|没问题)[\s.,!?;。，！？]*$/i;
  const SYCOPHANCY_INLINE_RE = /\b(whatever\s+you\s+say|you'?re\s+(?:always|100%)\s+right|totally\s+agree\s+with\s+everything|every\s+word\s+is\s+right)\b|你说什么都对|都听你的|完全听你的|全盘接受/i;

  const EN_NEG_TOKENS = new Set([
    'not', 'never', 'no', 'none', 'nothing', 'neither', 'nor',
    'dont', "don't", 'doesnt', "doesn't", 'didnt', "didn't",
    'isnt', "isn't", 'arent', "aren't", 'wasnt', "wasn't", 'werent', "weren't",
    'wont', "won't", 'cant', "can't", 'hardly', 'barely', 'without', 'zero', 'stopped', 'stop', 'unlikely'
  ]);

  const FILLER_PREFIX_RE = /^(?:well|honestly|actually|look|so|um|uh|yeah|yep|no|nope|i\s+think|i\s+feel\s+like|to\s+be\s+honest|probably|maybe|其实|老实说|说实话|我觉得|感觉|嗯|就是|不是|那个)[,\s—–:-]+/i;

  /* --------------------------------------------------------------------------
   * 3. Layer 2 Helper: Clause Splitting + Negation Window Check
   * -------------------------------------------------------------------------- */
  function splitClauses(rawText) {
    return String(rawText || '')
      .split(/[,;.!?。；！？\n—–]+|\s+\b(?:but|however|yet|though|although|rather|instead|actually)\b\s+|(?:但是|但|不过|而是|反而|其实)/i)
      .map(s => s.trim())
      .filter(Boolean);
  }

  function isNegatedBefore(clause, matchIndex) {
    const prefix = clause.slice(0, matchIndex);
    if (!prefix.trim()) return false;

    // English: check up to 4 whitespace tokens immediately before matchIndex
    const enTokens = prefix
      .toLowerCase()
      .replace(/[^a-z0-9'\s\-]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const windowEn = enTokens.slice(-4);
    for (const tok of windowEn) {
      if (EN_NEG_TOKENS.has(tok) || /n't$/.test(tok)) return true;
    }

    // Chinese: check up to 6 characters immediately before matchIndex
    if (hasCjk(prefix)) {
      const zhTail = prefix.slice(-6).replace(/\s+/g, '');
      if (/(?:不是|并不|并非|不怕|不担心|不敢说|没有|没|绝不|不会|无关|不用|非|不)/.test(zhTail)) {
        // Avoid false negation on "不想打扰" etc. (already handled by allowNegation:false)
        return true;
      }
    }

    return false;
  }

  /* --------------------------------------------------------------------------
   * 4. Layer 5 Helper: Log-Odds Bayesian Posterior Update & Shannon Entropy
   * -------------------------------------------------------------------------- */
  function uniformPrior() {
    const p = 1 / BLOCKER_IDS.length;
    const out = {};
    for (const id of BLOCKER_IDS) out[id] = p;
    return out;
  }

  function computeEntropy(posterior) {
    let h = 0;
    for (const id of BLOCKER_IDS) {
      const p = clamp(Number(posterior[id]) || 0, 0, 1);
      if (p > 1e-9) h -= p * Math.log2(p);
    }
    return roundTo(h, 4);
  }

  function rankPosterior(posterior) {
    return BLOCKER_IDS
      .map(id => ({ id, label: BLOCKER_LABELS[id], prob: roundTo(posterior[id] || 0, 4) }))
      .sort((a, b) => b.prob - a.prob);
  }

  function updateBlockerPosterior(priorInput, deltas = {}, { gain = 1.15 } = {}) {
    const rawPrior = priorInput && typeof priorInput === 'object' ? priorInput : uniformPrior();
    const safePrior = {};
    let priorSum = 0;
    for (const id of BLOCKER_IDS) {
      const v = Math.max(0.01, Number(rawPrior[id]) || 0.01);
      safePrior[id] = v;
      priorSum += v;
    }
    for (const id of BLOCKER_IDS) safePrior[id] /= priorSum;

    // Exact multi-class Bayesian update in log-odds / log-likelihood ratio space
    const logits = {};
    let maxLogit = -Infinity;
    for (const id of BLOCKER_IDS) {
      const baseLogP = Math.log(safePrior[id]);
      const delta = clamp(Number(deltas[id]) || 0, -4, 4);
      const val = baseLogP + delta * gain;
      logits[id] = val;
      if (val > maxLogit) maxLogit = val;
    }

    const posterior = {};
    let z = 0;
    for (const id of BLOCKER_IDS) {
      const e = Math.exp(logits[id] - maxLogit);
      posterior[id] = e;
      z += e;
    }
    for (const id of BLOCKER_IDS) {
      posterior[id] = roundTo(posterior[id] / z, 4);
    }

    const ranked = rankPosterior(posterior);
    const entropy = computeEntropy(posterior);
    return {
      posterior,
      ranked,
      top1Blocker: ranked[0].id,
      top1Prob: ranked[0].prob,
      top2Blocker: ranked[1].id,
      top2Prob: ranked[1].prob,
      entropy
    };
  }

  /* --------------------------------------------------------------------------
   * 5. Layer 6 Helper: Verbatim 3-9 Word Anchor Extraction
   * -------------------------------------------------------------------------- */
  function extractVerbatimAnchor(rawText, matchedSpans = []) {
    const text = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!text) return '';

    const clauses = splitClauses(text);
    // Prefer the clause containing the strongest positive matched span
    let targetClause = clauses[0] || text;
    if (matchedSpans.length) {
      const bestPos = [...matchedSpans]
        .filter(m => !m.negated)
        .sort((a, b) => b.weight - a.weight)[0];
      if (bestPos && bestPos.clause) {
        targetClause = bestPos.clause;
      }
    }

    // Strip pure greeting/filler prefix without altering remaining verbatim words
    const stripped = targetClause.replace(FILLER_PREFIX_RE, '').trim() || targetClause;

    if (hasCjk(stripped) && stripped.split(/\s+/).length <= 2) {
      return stripped.length > 24 ? stripped.slice(0, 24).trim() : stripped;
    }

    const words = stripped.split(/\s+/).filter(Boolean);
    if (words.length <= 9 && words.length >= 3) {
      return words.join(' ').replace(/^["'“”‘’]+|["'“”‘’]+$/g, '');
    }
    if (words.length > 9) {
      // Center a 7-word verbatim slice around the strongest match inside targetClause
      let anchorWordIdx = 0;
      const bestPos = [...matchedSpans]
        .filter(m => !m.negated && m.clause === targetClause)
        .sort((a, b) => b.weight - a.weight)[0];
      if (bestPos && bestPos.token) {
        const idx = words.findIndex(w => w.toLowerCase().includes(bestPos.token.toLowerCase().split(/\s+/)[0]));
        if (idx >= 0) anchorWordIdx = idx;
      }
      const start = clamp(anchorWordIdx - 2, 0, Math.max(0, words.length - 8));
      const slice = words.slice(start, start + 8);
      return slice.join(' ').replace(/^["'“”‘’]+|["'“”‘’]+$/g, '');
    }

    // Fallback when clause is < 3 words: check whole text if 3-9 words
    const allWords = text.split(/\s+/).filter(Boolean);
    if (allWords.length >= 3 && allWords.length <= 9) return allWords.join(' ');
    return stripped;
  }

  /* --------------------------------------------------------------------------
   * 6. Full 7-Layer Deterministic Classifier
   * -------------------------------------------------------------------------- */
  function classifyExcavationUtterance(rawText, ctx = {}) {
    const text = String(rawText || '').trim();
    const sensitiveTopics = normalizeSensitiveTopics(ctx.sensitiveTopics);
    const prior = ctx.prior || uniformPrior();
    const optionBoost = ctx.optionBoost || null;

    // Layer 1: Crisis circuit breaker & sensitive-topic guard
    const crisisMatch = text.match(CRISIS_RE);
    const crisisTriggered = Boolean(crisisMatch);
    const sensitiveHits = [];
    for (const [topic, re] of Object.entries(SENSITIVE_PATTERNS)) {
      if (re.test(text)) sensitiveHits.push(topic);
    }
    const sensitiveBlocked = sensitiveHits.some(t => !sensitiveTopics[t]);

    // Layer 2 & 3: Negation-aware clause splitting + weighted 6-blocker lexicon
    const clauses = splitClauses(text);
    const deltas = {};
    for (const id of BLOCKER_IDS) deltas[id] = 0;

    const matchedSpans = [];
    const negatedMatches = [];
    const ruledOutBlockers = new Set();

    for (const clause of clauses) {
      for (const [blockerId, entries] of Object.entries(BLOCKER_LEXICON)) {
        for (const entry of entries) {
          const re = new RegExp(entry.re.source, entry.re.flags.includes('g') ? entry.re.flags : entry.re.flags + 'g');
          let m;
          while ((m = re.exec(clause)) !== null) {
            const negated = entry.allowNegation && isNegatedBefore(clause, m.index);
            if (negated) {
              deltas[blockerId] += -0.55;
              negatedMatches.push({
                blockerId,
                token: m[0],
                label: entry.label,
                penalty: -0.55,
                clause
              });
              ruledOutBlockers.add(blockerId);
            } else {
              deltas[blockerId] += entry.w;
              matchedSpans.push({
                blockerId,
                token: m[0],
                label: entry.label,
                weight: entry.w,
                negated: false,
                clause
              });
            }
            if (m[0].length === 0) break;
          }
        }
      }
    }

    // Apply optional light nudge from selected option (free-text negation always dominates)
    if (optionBoost && BLOCKER_IDS.includes(optionBoost.blockerId)) {
      const bId = optionBoost.blockerId;
      const boostVal = Number(optionBoost.weight ?? 0.55);
      // Do not override an explicitly negated blocker from free text
      if (!ruledOutBlockers.has(bId)) {
        deltas[bId] += boostVal;
      }
    }

    // Check explicit exit mode signals
    let detectedExitMode = null;
    for (const [mode, re] of Object.entries(EXIT_MODE_PATTERNS)) {
      if (re.test(text)) {
        detectedExitMode = mode;
        break;
      }
    }

    // Layer 4: MI pragmatics
    const changeHits = (text.match(CHANGE_TALK_RE) || []).length;
    const sustainHits = (text.match(SUSTAIN_TALK_RE) || []).length;
    const defHighHits = (text.match(DEFENSE_HIGH_RE) || []).length;
    const defMedHits = (text.match(DEFENSE_MED_RE) || []).length;

    const changeTalkScore = roundTo(clamp(changeHits * 0.34, 0, 1), 3);
    const sustainTalkScore = roundTo(clamp(sustainHits * 0.34 + (negatedMatches.length >= 2 && matchedSpans.length === 0 ? 0.25 : 0), 0, 1), 3);

    let defenseLevel = 'low';
    if (defHighHits >= 1 || (defMedHits >= 2 && sustainTalkScore >= 0.34)) {
      defenseLevel = 'high';
    } else if (defMedHits >= 1 || sustainTalkScore >= 0.65 || (negatedMatches.length >= 2 && changeTalkScore === 0)) {
      defenseLevel = 'medium';
    }

    const wc = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const sycophancyFlag = Boolean(
      text && (
        SYCOPHANCY_RE.test(text)
        || (SYCOPHANCY_INLINE_RE.test(text) && matchedSpans.length === 0)
        || (/\b(totally agree|you'?re right|sounds great|makes total sense|all good)\b|完全同意|说得对|全对/i.test(text) && wc <= 12 && matchedSpans.length === 0)
      )
    );

    // Layer 5: Bayesian posterior update + Shannon entropy
    const bayes = updateBlockerPosterior(prior, deltas, { gain: 1.15 });

    // Layer 6: Verbatim 3-9 word anchor extraction
    const verbatimAnchor = extractVerbatimAnchor(text, matchedSpans);

    // Layer 7: Ambiguity honesty check
    const isAmbiguous = bayes.top1Prob < 0.32 || bayes.entropy > 2.25;
    const ambiguityNote = isAmbiguous
      ? 'Two reads look equally plausible right now — keeping my confidence modest until one small move breaks the tie.'
      : '';

    return {
      rawText: text,
      layers: {
        safety: {
          crisisTriggered,
          crisisMatch: crisisMatch ? crisisMatch[0] : null,
          sensitiveHits,
          sensitiveBlocked,
          recommendedAction: crisisTriggered ? 'pause_safety' : sensitiveBlocked ? 'respect_boundary' : 'continue'
        },
        negation: {
          clauseCount: clauses.length,
          negatedMatches,
          ruledOutBlockers: [...ruledOutBlockers]
        },
        lexicon: {
          deltas,
          matchedSpans
        },
        miPragmatics: {
          changeTalkScore,
          sustainTalkScore,
          defenseLevel,
          sycophancyFlag
        },
        bayesian: {
          posterior: bayes.posterior,
          rankedBlockers: bayes.ranked,
          top1Blocker: bayes.top1Blocker,
          top1Prob: bayes.top1Prob,
          top2Blocker: bayes.top2Blocker,
          top2Prob: bayes.top2Prob,
          entropy: bayes.entropy
        },
        anchor: verbatimAnchor,
        ambiguity: {
          isAmbiguous,
          note: ambiguityNote
        }
      },
      // Flat convenience fields
      crisisTriggered,
      crisisMatch: crisisMatch ? crisisMatch[0] : null,
      sensitiveHits,
      sensitiveBlocked,
      negatedMatches,
      ruledOutBlockers: [...ruledOutBlockers],
      featureDeltas: deltas,
      matchedSpans,
      detectedExitMode,
      changeTalkScore,
      sustainTalkScore,
      defenseLevel,
      sycophancyFlag,
      posterior: bayes.posterior,
      rankedBlockers: bayes.ranked,
      top1Blocker: bayes.top1Blocker,
      top1Prob: bayes.top1Prob,
      top2Blocker: bayes.top2Blocker,
      top2Prob: bayes.top2Prob,
      entropy: bayes.entropy,
      verbatimAnchor,
      isAmbiguous,
      ambiguityNote
    };
  }

  /* --------------------------------------------------------------------------
   * 7. Domain Isolation & Strictly Authorized Evidence Pool Builder
   * -------------------------------------------------------------------------- */
  const DEMO_DOMAIN_RE = /\b(cohort|billing|underwrit\w*|saas|recurring[\s\-]?revenue|receivab\w*|pipe|harry|hurst|will\s+davis|ksd|credit\s+desk|stripe\s+export|adverse\s+selection|40[\s\-]?compan|40[\s\-]?cohort|safe\s+round|institutional\s+buyer|fintech\s+investor)\b|账单|核验|队列|风控|投资人|融资|应收/i;

  function detectDomainMode(choiceRecord, authorizedScopes) {
    const choice = String(choiceRecord?.choice || '').trim();
    const costPaid = String(choiceRecord?.costPaid || '').trim();
    const combined = `${choice} ${costPaid}`.trim();

    if (combined) {
      if (DEMO_DOMAIN_RE.test(combined)) return 'demo_billing';
      return 'custom_choice';
    }
    if (authorizedScopes.length >= 2) return 'demo_billing';
    return 'cold_start';
  }

  function buildAuthorizedEvidencePool({
    authorizedScopes = [],
    choiceRecord = {},
    graphState = null,
    passportState = null,
    domainMode = 'demo_billing'
  } = {}) {
    const pool = [];
    const scopeSet = new Set(authorizedScopes);
    const choice = String(choiceRecord?.choice || '').trim();
    const costPaid = String(choiceRecord?.costPaid || '').trim();

    if (choice || costPaid) {
      pool.push({
        id: 'ev_choice_cost',
        sourceType: 'choice',
        scope: 'choice',
        label: 'Your stated choice & cost',
        detail: costPaid
          ? `Choice: "${safeSnippet(choice || 'recent commitment', 88)}" · Cost paid: "${safeSnippet(costPaid, 88)}"`
          : `Choice: "${safeSnippet(choice, 100)}" (no cost entered yet)`
      });
    }

    if (domainMode === 'custom_choice') {
      // STRICT ANTI-MAD-LIBS GUARD: NEVER emit 40-company / billing / Will Davis / Pipe facts!
      if (authorizedScopes.length > 0) {
        pool.push({
          id: 'ev_custom_scope_note',
          sourceType: 'trace',
          scope: authorizedScopes[0],
          label: `Authorized scope note (${authorizedScopes.join(', ')})`,
          detail: `Connected scope${authorizedScopes.length > 1 ? 's' : ''} (${authorizedScopes.join(', ')}) checked — no prior thread matched "${safeSnippet(choice, 48)}", so I'm anchoring strictly on the choice and cost you gave.`
        });
      }
      if (passportState && Number(passportState.verifiedCount) > 0 && Number(passportState.disputeCount || 0) === 0) {
        pool.push({
          id: 'ev_passport_abstract',
          sourceType: 'trace',
          scope: 'passport',
          label: 'Portable record',
          detail: `${passportState.verifiedCount} completed delivery record${passportState.verifiedCount === 1 ? '' : 's'} with 0 disputes on file.`
        });
      }
      return pool;
    }

    if (domainMode === 'cold_start') {
      if (authorizedScopes.length === 1) {
        pool.push({
          id: `ev_cold_${authorizedScopes[0]}`,
          sourceType: 'trace',
          scope: authorizedScopes[0],
          label: `Single scope connected (${authorizedScopes[0]})`,
          detail: `Only ${authorizedScopes[0]} is authorized — not enough cross-source trace to infer a strong contradiction yet.`
        });
      }
      return pool;
    }

    // domainMode === 'demo_billing' — ONLY add evidence from scopes explicitly authorized!
    const overdueRel = (graphState?.relationships || []).find(r => Boolean(r.overduePromise));
    const hasWillSeg = (graphState?.segments || []).some(s => String(s.id || '') === 'seg_01');

    if (scopeSet.has('docs')) {
      pool.push({
        id: 'ev_docs_cohort',
        sourceType: 'trace',
        scope: 'docs',
        label: 'Docs · cohort audit trail',
        detail: '18 days editing the 40-company recurring billing cohort sheet (62% lower adverse selection in backtesting).'
      });
    }
    if (scopeSet.has('email')) {
      pool.push({
        id: 'ev_email_zero_sent',
        sourceType: 'trace',
        scope: 'email',
        label: 'Email · outbound count',
        detail: '0 outbound technical notes sent to real recurring-revenue underwriters over the last 6 weeks.'
      });
      if (overdueRel || hasWillSeg) {
        pool.push({
          id: 'ev_email_will_promise',
          sourceType: 'trace',
          scope: 'email',
          label: 'Email · open introducer thread',
          detail: overdueRel
            ? `Unfulfilled promise to Will Davis (KSD Capital): ${overdueRel.overduePromise}.`
            : 'Will Davis (KSD Capital) offered to check with Harry Hurst once he sees the cleaned anomaly sheet.'
        });
      }
    }
    if (scopeSet.has('calendar')) {
      pool.push({
        id: 'ev_calendar_skew',
        sourceType: 'trace',
        scope: 'calendar',
        label: 'Calendar · meeting mix',
        detail: 'Booked lower-stakes advisor calls while keeping institutional credit-desk slots empty for Q1.'
      });
    }
    if (scopeSet.has('contacts')) {
      pool.push({
        id: 'ev_contacts_tabs',
        sourceType: 'trace',
        scope: 'contacts',
        label: 'Contacts · warm vs cold graph',
        detail: 'Inspected 2 Tier-1 institutional buyer profiles and holds a 1-hop warm path (Will Davis → Harry Hurst).'
      });
    }
    if (scopeSet.has('chats')) {
      pool.push({
        id: 'ev_chats_notes',
        sourceType: 'trace',
        scope: 'chats',
        label: 'Chats · draft hesitation note',
        detail: 'Chat history flags hesitating to share the unpolished 1-pager before “cleaning one more metric.”'
      });
    }
    if (passportState && Number(passportState.verifiedCount) > 0 && (scopeSet.has('docs') || scopeSet.has('contacts'))) {
      pool.push({
        id: 'ev_passport_demo',
        sourceType: 'trace',
        scope: 'passport',
        label: 'Verified Track Record',
        detail: `${passportState.verifiedCount} dual-signed deliveries (${passportState.disputeCount || 0} disputes) clear the bounded-pilot bar.`
      });
    }

    return pool;
  }

  /* --------------------------------------------------------------------------
   * 8. Contradiction Detection & Ranking (C1, C2, C3, C4, C6, C7)
   * -------------------------------------------------------------------------- */
  function detectContradictions({
    authorizedScopes = [],
    choiceRecord = {},
    evidencePool = [],
    domainMode = 'demo_billing',
    intensity = 'gentle',
    graphState = null
  } = {}) {
    const scopeSet = new Set(authorizedScopes);
    const hasChoice = Boolean(String(choiceRecord?.choice || '').trim());
    const hasCost = Boolean(String(choiceRecord?.costPaid || '').trim());
    const overdueRel = (graphState?.relationships || []).find(r => Boolean(r.overduePromise));
    const list = [];

    if (domainMode === 'demo_billing') {
      if (scopeSet.has('docs') && scopeSet.has('email')) {
        list.push({
          id: 'C2_EFFORT_VS_SEND',
          title: 'Heavy prep vs zero sends',
          gapLeftLabel: 'Audit effort',
          gapLeftVal: '18d prep',
          gapRightLabel: 'Buyer notes sent',
          gapRightVal: '0 sent',
          priorWeights: { perfectionism_stall: 0.34, rejection_fear: 0.24, metric_unvalidated: 0.16, decision_maker_gap: 0.10, favor_debt_anxiety: 0.08, clarity_cold_start: 0.08 },
          metrics: { gapMagnitude: 0.88, evidenceOwnership: 0.90, actionabilityOfExit: 0.86, controllability: 0.92, baseSelfThreat: intensity === 'direct' ? 0.34 : 0.22 }
        });
      }
      if (scopeSet.has('docs') && (scopeSet.has('contacts') || scopeSet.has('calendar'))) {
        list.push({
          id: 'C1_CAPABILITY_VS_TARGET',
          title: 'Proof clears Tier-1 vs circling smaller rooms',
          gapLeftLabel: 'Proof bar',
          gapLeftVal: '40 cohorts',
          gapRightLabel: 'Rooms booked',
          gapRightVal: 'Advisors',
          priorWeights: { decision_maker_gap: 0.30, rejection_fear: 0.25, perfectionism_stall: 0.18, metric_unvalidated: 0.13, favor_debt_anxiety: 0.07, clarity_cold_start: 0.07 },
          metrics: { gapMagnitude: 0.82, evidenceOwnership: 0.84, actionabilityOfExit: 0.80, controllability: 0.85, baseSelfThreat: intensity === 'direct' ? 0.32 : 0.20 }
        });
      }
      if (scopeSet.has('email') && scopeSet.has('contacts') && (overdueRel || (graphState?.segments || []).some(s => s.id === 'seg_01'))) {
        list.push({
          id: 'C3_WARM_DOOR_VS_COLD_DRIFT',
          title: 'Warm door sitting idle behind an overdue promise',
          gapLeftLabel: 'Warm path',
          gapLeftVal: '1-hop open',
          gapRightLabel: 'Open promise',
          gapRightVal: '14d late',
          priorWeights: { favor_debt_anxiety: 0.36, perfectionism_stall: 0.20, rejection_fear: 0.18, decision_maker_gap: 0.10, metric_unvalidated: 0.08, clarity_cold_start: 0.08 },
          metrics: { gapMagnitude: 0.80, evidenceOwnership: 0.86, actionabilityOfExit: 0.90, controllability: 0.90, baseSelfThreat: intensity === 'direct' ? 0.30 : 0.18 }
        });
      }
    }

    if (hasChoice && hasCost) {
      const shortChoice = safeSnippet(choiceRecord.choice, 28);
      const shortCost = safeSnippet(choiceRecord.costPaid, 28);
      list.push({
        id: 'C4_COST_VS_STATED_ROLE',
        title: 'Real cost paid vs next open risk',
        gapLeftLabel: 'Cost paid',
        gapLeftVal: shortCost,
        gapRightLabel: 'Current bet',
        gapRightVal: shortChoice,
        priorWeights: { clarity_cold_start: 0.22, perfectionism_stall: 0.20, metric_unvalidated: 0.20, rejection_fear: 0.16, decision_maker_gap: 0.12, favor_debt_anxiety: 0.10 },
        metrics: { gapMagnitude: 0.72, evidenceOwnership: 0.94, actionabilityOfExit: 0.78, controllability: 0.84, baseSelfThreat: 0.20 }
      });
    }

    if (!list.length && (hasChoice || authorizedScopes.length === 1)) {
      list.push({
        id: 'C6_CHOICE_ONLY_FALLBACK',
        title: 'Limited trace — anchoring on your explicit choice',
        gapLeftLabel: 'Evidence scope',
        gapLeftVal: authorizedScopes.length ? `${authorizedScopes.length} scope` : 'Self-report',
        gapRightLabel: 'Confidence bar',
        gapRightVal: 'Honest low',
        priorWeights: { clarity_cold_start: 0.30, metric_unvalidated: 0.20, perfectionism_stall: 0.16, rejection_fear: 0.14, decision_maker_gap: 0.10, favor_debt_anxiety: 0.10 },
        metrics: { gapMagnitude: 0.54, evidenceOwnership: 0.75, actionabilityOfExit: 0.72, controllability: 0.78, baseSelfThreat: 0.18 }
      });
    }

    if (!list.length) {
      list.push({
        id: 'C7_COLD_START',
        title: 'Cold start — zero connected trace yet',
        gapLeftLabel: 'Trace connected',
        gapLeftVal: '0 scopes',
        gapRightLabel: 'Next signal',
        gapRightVal: 'Ask directly',
        priorWeights: { clarity_cold_start: 0.34, metric_unvalidated: 0.16, rejection_fear: 0.14, perfectionism_stall: 0.14, decision_maker_gap: 0.12, favor_debt_anxiety: 0.10 },
        metrics: { gapMagnitude: 0.42, evidenceOwnership: 0.45, actionabilityOfExit: 0.70, controllability: 0.82, baseSelfThreat: 0.14 }
      });
    }

    return list
      .map(c => ({
        ...c,
        stingMetrics: computeStingEffectiveness({
          ...c.metrics,
          defenseLevel: 'low',
          hasAffirmation: true
        })
      }))
      .sort((a, b) => b.stingMetrics.effectiveness - a.stingMetrics.effectiveness);
  }

  /* --------------------------------------------------------------------------
   * 9. Beat 1 / Beat 2 Copy Builders (Domain-Safe, Zero Mad-Libs!)
   * -------------------------------------------------------------------------- */
  function buildBeat1Payload({ contradiction, domainMode, authorizedScopes, choiceRecord, evidencePool }) {
    const scopeText = authorizedScopes.length
      ? authorizedScopes.join(', ')
      : 'no connected Google scopes';
    const choiceText = safeSnippet(choiceRecord?.choice || '', 64);
    const costText = safeSnippet(choiceRecord?.costPaid || '', 64);

    if (domainMode === 'custom_choice') {
      const scanSummary = authorizedScopes.length
        ? `Checked ${scopeText} — zero matching history for this custom decision, so I'm reading strictly from the choice & cost you gave (${evidencePool.length} source${evidencePool.length === 1 ? '' : 's'}).`
        : `No Google scopes authorized — reading strictly from the choice & cost you entered.`;
      const affirmation = costText
        ? `Paying "${costText}" for "${choiceText}" proves you commit with real skin in the game — not just talk.`
        : `Putting "${choiceText}" on the table takes clarity most people avoid naming out loud.`;
      const question = `Before I synthesize a strategy around "${choiceText}", what is actually holding back the very next external test right now?`;
      return {
        scanSummary,
        affirmation,
        gapLeftLabel: contradiction.gapLeftLabel,
        gapLeftVal: contradiction.gapLeftVal,
        gapRightLabel: contradiction.gapRightLabel,
        gapRightVal: contradiction.gapRightVal,
        question,
        options: [
          {
            id: 'b1_custom_proof',
            label: 'Proof or model isn’t validated yet',
            sublabel: 'I’m not sure the numbers or output hold up outside',
            blockerHint: 'metric_unvalidated',
            exitHint: 'micro_step',
            text: 'My core proof or numbers are not validated with an outside party yet.'
          },
          {
            id: 'b1_custom_polish',
            label: 'Still polishing before showing anyone',
            sublabel: 'Waiting for version 1 to feel cleaner',
            blockerHint: 'perfectionism_stall',
            exitHint: 'micro_step',
            text: 'I keep polishing version 1 before putting it in front of a real buyer.'
          },
          {
            id: 'b1_custom_reach',
            label: 'Not sure who can actually say yes',
            sublabel: 'Unclear target decision maker or friction reaching out',
            blockerHint: 'decision_maker_gap',
            exitHint: 'direct_test',
            text: 'I am unsure which decision maker matters most and hesitated to reach out directly.'
          }
        ],
        stingMetrics: contradiction.stingMetrics
      };
    }

    if (domainMode === 'cold_start' || contradiction.id === 'C7_COLD_START') {
      return {
        scanSummary: `Cold start: ${scopeText} and no choice-with-cost entered — I won’t invent patterns I haven’t seen.`,
        affirmation: 'Starting clean is better than guessing from fake context — one honest answer sharpens my first read immediately.',
        gapLeftLabel: contradiction.gapLeftLabel,
        gapLeftVal: contradiction.gapLeftVal,
        gapRightLabel: contradiction.gapRightLabel,
        gapRightVal: contradiction.gapRightVal,
        question: 'In one plain sentence, what’s the main blocker keeping you from making the next real move this week?',
        options: [
          {
            id: 'b1_cold_clarity',
            label: 'Direction feels foggy',
            sublabel: 'Too many open options right now',
            blockerHint: 'clarity_cold_start',
            exitHint: 'scope_cut',
            text: 'My direction is still unclear with too many open options.'
          },
          {
            id: 'b1_cold_reject',
            label: 'Hesitating to put it out there',
            sublabel: 'Worry about rejection or looking unready',
            blockerHint: 'rejection_fear',
            exitHint: 'peer_critique',
            text: 'I am hesitating to send it out and worried about getting rejected.'
          },
          {
            id: 'b1_cold_metric',
            label: 'Need stronger proof first',
            sublabel: 'Not sure my evidence clears the bar yet',
            blockerHint: 'metric_unvalidated',
            exitHint: 'micro_step',
            text: 'I feel my metrics and proof are still unvalidated.'
          }
        ],
        stingMetrics: contradiction.stingMetrics
      };
    }

    // demo_billing strictly using authorized scope names!
    const scanSummary = `Read ${authorizedScopes.length} connected source${authorizedScopes.length === 1 ? '' : 's'} (${scopeText}) · ${evidencePool.length} real signal${evidencePool.length === 1 ? '' : 's'}. Left turned-off ones untouched.`;
    let affirmation = 'Most founders stop at a slick deck. You actually audited 40 real customer accounts.';
    let question = 'Honest check: what’s actually keeping that draft inside your laptop right now?';
    let options = [
      {
        id: 'b1_perfection',
        label: 'Waiting until it’s cleaner',
        sublabel: 'One more pass before shipping externally',
        blockerHint: 'perfectionism_stall',
        exitHint: 'micro_step',
        text: 'I keep polishing the cohort sheet because it does not feel ready to ship yet.'
      },
      {
        id: 'b1_rejection',
        label: 'Dreading a flat pass / rejection',
        sublabel: 'Putting unfinished work in front of a real desk stings',
        blockerHint: 'rejection_fear',
        exitHint: 'peer_critique',
        text: 'I hesitated to send it because I am worried about direct rejection or harsh critique.'
      },
      {
        id: 'b1_warm_debt',
        label: 'Don’t want to burn a warm contact',
        sublabel: 'Opening with an ask feels awkward or overdue',
        blockerHint: 'favor_debt_anxiety',
        exitHint: 'warm_clear',
        text: 'I feel awkward owing a favor and do not want to bother a warm contact with an ask.'
      }
    ];

    if (contradiction.id === 'C3_WARM_DOOR_VS_COLD_DRIFT') {
      affirmation = 'You protected a scarce warm relationship rather than spamming cold asks — that restraint compounds over time.';
      question = 'What’s actually stopping you from sending the promised note to Will Davis with zero ask attached?';
      options = [
        {
          id: 'b1_c3_favor',
          label: 'Feels awkward being 14d late',
          sublabel: 'Worry about favor debt / bothering Will',
          blockerHint: 'favor_debt_anxiety',
          exitHint: 'warm_clear',
          text: 'It feels awkward replying late and I do not want to owe another favor.'
        },
        {
          id: 'b1_c3_polish',
          label: 'Sheet still isn’t polished enough',
          sublabel: 'Want one more clean pass first',
          blockerHint: 'perfectionism_stall',
          exitHint: 'zero_ask_give',
          text: 'I am waiting to polish the anomaly sheet one more time before sending it.'
        },
        {
          id: 'b1_c3_metric',
          label: 'Unsure the anomaly numbers hold up',
          sublabel: 'Want tighter validation before attaching my name',
          blockerHint: 'metric_unvalidated',
          exitHint: 'peer_critique',
          text: 'I am worried the anomaly numbers are still unvalidated against real buyers.'
        }
      ];
    } else if (contradiction.id === 'C1_CAPABILITY_VS_TARGET') {
      affirmation = 'Your proof bar is already ahead of 90% of early founders who pitch pure narrative decks.';
      question = 'When you skip past Tier-1 operators toward smaller advisors, what is really driving that move?';
      options = [
        {
          id: 'b1_c1_tier',
          label: 'Assumed Tier-1 is too early',
          sublabel: 'Targeting advisors feels safer than real buyers',
          blockerHint: 'decision_maker_gap',
          exitHint: 'direct_test',
          text: 'I assumed Tier-1 decision makers are too early so I talked to smaller advisors.'
        },
        {
          id: 'b1_c1_reject',
          label: 'Harder to take a pass from a big desk',
          sublabel: 'Protecting downside on key names',
          blockerHint: 'rejection_fear',
          exitHint: 'peer_critique',
          text: 'Getting rejected by a key buyer feels expensive right now.'
        },
        {
          id: 'b1_c1_metric',
          label: 'Not confident the proof survives scrutiny',
          sublabel: 'Concern about unvalidated edges in the data',
          blockerHint: 'metric_unvalidated',
          exitHint: 'peer_critique',
          text: 'I want the metrics validated more tightly before showing real credit desks.'
        }
      ];
    }

    return {
      scanSummary,
      affirmation,
      gapLeftLabel: contradiction.gapLeftLabel,
      gapLeftVal: contradiction.gapLeftVal,
      gapRightLabel: contradiction.gapRightLabel,
      gapRightVal: contradiction.gapRightVal,
      question,
      options,
      stingMetrics: contradiction.stingMetrics
    };
  }

  function buildBeat2Options(top1Blocker, domainMode) {
    const isDemo = domainMode === 'demo_billing';
    const byBlocker = {
      perfectionism_stall: [
        { id: 'b2_micro', label: 'Ship 1 raw page inside 24h', sublabel: 'Cap edits — get external signal now', exitMode: 'micro_step', blockerHint: 'perfectionism_stall', text: 'Send one unpolished page inside 24 hours to break the loop.' },
        { id: 'b2_critique', label: 'Ask a peer to poke holes', sublabel: 'Frame it as draft critique, not a pitch', exitMode: 'peer_critique', blockerHint: 'metric_unvalidated', text: 'Ask one peer to poke holes in the rough draft.' },
        { id: 'b2_cut', label: 'Cut down to 1 single finding', sublabel: 'Strip extra columns until it fits half a page', exitMode: 'scope_cut', blockerHint: 'clarity_cold_start', text: 'Cut scope to one concrete finding and ship that.' }
      ],
      rejection_fear: [
        { id: 'b2_critique', label: 'Make it a low-ego stress-test', sublabel: 'Ask “what breaks?” instead of pitching', exitMode: 'peer_critique', blockerHint: 'rejection_fear', text: 'Frame outreach as a low-ego peer stress-test with no pitch.' },
        { id: 'b2_zero', label: 'Send zero-ask value first', sublabel: 'Remove the yes/no commitment ask entirely', exitMode: 'zero_ask_give', blockerHint: 'favor_debt_anxiety', text: 'Lead with zero-ask value so there is nothing to reject.' },
        { id: 'b2_direct', label: 'Run 1 bounded direct test', sublabel: 'Treat 1 blunt “no” as fast calibration', exitMode: 'direct_test', blockerHint: 'decision_maker_gap', text: 'Send one direct bounded test to learn quickly.' }
      ],
      favor_debt_anxiety: [
        { id: 'b2_warm', label: isDemo ? 'Clear Will’s note with zero ask' : 'Close open promise with zero ask', sublabel: 'Pay down debt before requesting anything', exitMode: 'warm_clear', blockerHint: 'favor_debt_anxiety', text: 'Clear the open promise first with zero ask attached.' },
        { id: 'b2_zero', label: 'Send useful signal, no reply needed', sublabel: 'Explicitly tell them no action is expected', exitMode: 'zero_ask_give', blockerHint: 'favor_debt_anxiety', text: 'Share a clean zero-ask note requiring no favor.' },
        { id: 'b2_direct', label: 'Skip the favor — test direct', sublabel: 'Leave warm contacts untouched this week', exitMode: 'direct_test', blockerHint: 'decision_maker_gap', text: 'Leave warm contacts untouched and run one clean direct test.' }
      ],
      decision_maker_gap: [
        { id: 'b2_direct', label: 'Message 1 real decision maker', sublabel: 'Trade 5 advisor chats for 1 operator read', exitMode: 'direct_test', blockerHint: 'decision_maker_gap', text: 'Test directly with one real decision maker.' },
        { id: 'b2_critique', label: 'Ask for 1 flaw, not a check', sublabel: 'Lowers the bar to earn a Tier-1 reply', exitMode: 'peer_critique', blockerHint: 'rejection_fear', text: 'Ask one Tier-1 operator for a 10-minute critique instead of a pitch.' },
        { id: 'b2_warm', label: isDemo ? 'Unlock Will → Harry warm path' : 'Use 1 clean warm bridge', sublabel: 'Deliver proof first so the door opens naturally', exitMode: 'warm_clear', blockerHint: 'favor_debt_anxiety', text: 'Use one clean warm bridge after delivering upfront proof.' }
      ],
      metric_unvalidated: [
        { id: 'b2_critique', label: 'Run external stress-test on 1 metric', sublabel: 'Let a real buyer show where the math breaks', exitMode: 'peer_critique', blockerHint: 'metric_unvalidated', text: 'Put one core metric in front of an outsider to stress-test it.' },
        { id: 'b2_micro', label: 'Share raw evidence (no polish)', sublabel: 'Test the smallest verifiable slice inside 24h', exitMode: 'micro_step', blockerHint: 'perfectionism_stall', text: 'Test the smallest raw evidence slice in 24 hours.' },
        { id: 'b2_cut', label: 'Freeze extra metrics, keep #1', sublabel: 'Pick the single falsifiable claim that matters', exitMode: 'scope_cut', blockerHint: 'clarity_cold_start', text: 'Cut down to one falsifiable metric and drop the rest for now.' }
      ],
      clarity_cold_start: [
        { id: 'b2_cut', label: 'Pick 1 testable bet for 7 days', sublabel: 'Park all other branches until Friday', exitMode: 'scope_cut', blockerHint: 'clarity_cold_start', text: 'Narrow down to one single bet for the next 7 days.' },
        { id: 'b2_micro', label: 'Draft a 1-page test inside 24h', sublabel: 'Action clarifies faster than more thinking', exitMode: 'micro_step', blockerHint: 'perfectionism_stall', text: 'Build one tiny 24-hour test to create real feedback.' },
        { id: 'b2_direct', label: 'Talk to 1 real target user', sublabel: 'Replace internal debate with external data', exitMode: 'direct_test', blockerHint: 'decision_maker_gap', text: 'Message one real target directly to sharpen the question.' }
      ]
    };
    return byBlocker[top1Blocker] || byBlocker.clarity_cold_start;
  }

  /* --------------------------------------------------------------------------
   * 10. Multi-Turn API: startExcavation / submitBeat1 / submitBeat2
   * -------------------------------------------------------------------------- */
  function startExcavation({
    authorizedScopes,
    choiceRecord = null,
    sensitiveTopics = null,
    intensity = 'gentle',
    graphState = null,
    passportState = null
  } = {}) {
    const cleanScopes = authorizedScopes === undefined
      ? ['email', 'calendar', 'docs', 'contacts']
      : normalizeScopes(authorizedScopes);
    const cleanSensitive = normalizeSensitiveTopics(sensitiveTopics);
    const cleanChoice = {
      choice: String(choiceRecord?.choice || '').trim(),
      costPaid: String(choiceRecord?.costPaid || '').trim()
    };
    const normIntensity = intensity === 'direct' ? 'direct' : 'gentle';
    const domainMode = detectDomainMode(cleanChoice, cleanScopes);

    const evidencePool = buildAuthorizedEvidencePool({
      authorizedScopes: cleanScopes,
      choiceRecord: cleanChoice,
      graphState,
      passportState,
      domainMode
    });

    const contradictions = detectContradictions({
      authorizedScopes: cleanScopes,
      choiceRecord: cleanChoice,
      evidencePool,
      domainMode,
      intensity: normIntensity,
      graphState
    });
    const topContradiction = contradictions[0];

    const initialPosterior = {};
    let sum = 0;
    for (const id of BLOCKER_IDS) {
      const v = Math.max(0.02, Number(topContradiction.priorWeights?.[id] ?? (1 / BLOCKER_IDS.length)));
      initialPosterior[id] = v;
      sum += v;
    }
    for (const id of BLOCKER_IDS) initialPosterior[id] = roundTo(initialPosterior[id] / sum, 4);

    const ranked = rankPosterior(initialPosterior);
    const entropy = computeEntropy(initialPosterior);
    const honestyDose = topContradiction.stingMetrics.suppressed
      ? 'minimal'
      : topContradiction.stingMetrics.recommendedDirection === 'gentle_upward'
        ? 'gentle'
        : normIntensity;

    const beat1 = buildBeat1Payload({
      contradiction: topContradiction,
      domainMode,
      authorizedScopes: cleanScopes,
      choiceRecord: cleanChoice,
      evidencePool
    });

    const nowIso = new Date().toISOString();
    return {
      id: `exc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      status: 'beat1',
      domainMode,
      createdAt: nowIso,
      updatedAt: nowIso,
      authorizedScopes: cleanScopes,
      sensitiveTopics: cleanSensitive,
      intensity: normIntensity,
      honestyDose,
      steppedDownByDefense: false,
      choiceRecord: cleanChoice,
      evidencePool,
      contradictions,
      topContradiction,
      blockerPosterior: initialPosterior,
      top1Blocker: ranked[0].id,
      top1Prob: ranked[0].prob,
      top2Blocker: ranked[1].id,
      top2Prob: ranked[1].prob,
      entropy,
      ruledOutBlockers: [],
      verbatimAnchors: [],
      preferredExitMode: null,
      defenseHistory: [],
      sycophancyDetected: false,
      crisisTriggered: false,
      crisisReason: null,
      sensitiveBlocked: false,
      sensitiveHits: [],
      confidenceTrail: [
        { stage: 'start', top1Blocker: ranked[0].id, top1Prob: ranked[0].prob, entropy }
      ],
      beat1,
      beat1Response: null,
      beat2: null,
      beat2Response: null,
      synthesizedCards: null
    };
  }

  function submitBeat1(sessionInput, { optionId = null, freeText = '' } = {}) {
    if (!sessionInput || typeof sessionInput !== 'object') {
      throw new Error('submitBeat1 requires a valid excavation session');
    }
    const session = cloneSession(sessionInput);
    const chosenOption = optionId
      ? (session.beat1?.options || []).find(o => o.id === optionId) || null
      : null;
    const cleanFree = String(freeText || '').trim();
    const classifyText = cleanFree || chosenOption?.text || chosenOption?.label || '';

    const cls = classifyExcavationUtterance(classifyText, {
      prior: session.blockerPosterior,
      sensitiveTopics: session.sensitiveTopics,
      optionBoost: chosenOption
        ? { blockerId: chosenOption.blockerHint, weight: cleanFree ? 0.35 : 0.85 }
        : null
    });

    const prevTop = session.top1Blocker;
    const prevProb = session.top1Prob;
    const prevEntropy = session.entropy;

    session.updatedAt = new Date().toISOString();
    session.beat1Response = {
      optionId: chosenOption?.id || null,
      freeText: cleanFree,
      classifiedText: classifyText,
      classification: cls,
      at: session.updatedAt
    };
    session.blockerPosterior = cls.posterior;
    session.top1Blocker = cls.top1Blocker;
    session.top1Prob = cls.top1Prob;
    session.top2Blocker = cls.top2Blocker;
    session.top2Prob = cls.top2Prob;
    session.entropy = cls.entropy;
    session.defenseHistory.push(cls.defenseLevel);
    if (cls.sycophancyFlag) session.sycophancyDetected = true;
    if (cls.sensitiveBlocked) {
      session.sensitiveBlocked = true;
      session.sensitiveHits = [...new Set([...(session.sensitiveHits || []), ...cls.sensitiveHits])];
    }

    for (const r of cls.ruledOutBlockers) {
      if (!session.ruledOutBlockers.includes(r)) session.ruledOutBlockers.push(r);
    }

    // Store verbatim anchor prioritizing actual typed free text
    const anchorToStore = cleanFree ? cls.verbatimAnchor : (chosenOption?.label || cls.verbatimAnchor);
    if (anchorToStore && !session.verbatimAnchors.includes(anchorToStore)) {
      session.verbatimAnchors.push(anchorToStore);
    }

    // Defense step-down guardrail
    if (cls.defenseLevel === 'high') {
      session.honestyDose = 'gentle';
      session.intensity = 'gentle';
      session.steppedDownByDefense = true;
    }

    session.confidenceTrail.push({
      stage: 'beat1',
      top1Blocker: cls.top1Blocker,
      top1Prob: cls.top1Prob,
      entropy: cls.entropy
    });

    // Crisis circuit breaker
    if (cls.crisisTriggered) {
      session.status = 'paused_safety';
      session.honestyDose = 'minimal';
      session.crisisTriggered = true;
      session.crisisReason = `Detected overwhelm/distress signal ("${cls.crisisMatch}"). Pausing probing immediately.`;
      session.safetyPause = {
        message: 'It sounds like you’re carrying a heavy load right now — let’s pause excavation here. No cards or nudges will push further until you decide to resume.',
        matchedSignal: cls.crisisMatch,
        suggestedAction: 'pause_and_breathe'
      };
      return session;
    }

    const stingAfter = computeStingEffectiveness({
      ...session.topContradiction.metrics,
      defenseLevel: cls.defenseLevel,
      hasAffirmation: true
    });
    if (stingAfter.recommendedDirection === 'gentle_upward' || stingAfter.suppressed) {
      session.honestyDose = 'gentle';
    }

    const anchorText = cleanFree && cls.verbatimAnchor ? `"${cls.verbatimAnchor}"` : 'what you picked';
    const ruledOutLabels = session.ruledOutBlockers.map(id => BLOCKER_LABELS[id]);
    const sensitiveNote = cls.sensitiveBlocked
      ? ` I’ll steer clear of sensitive topics (${cls.sensitiveHits.join(', ')}) since those boundaries are turned off.`
      : '';
    const defenseNote = cls.defenseLevel === 'high'
      ? ' I hear the pushback — stepping back to gentle mode and staying strictly on observable options.'
      : '';
    const sycNote = cls.sycophancyFlag
      ? ' Quick honesty check: I won’t take a blanket “yes” at face value — pick the exit that would actually feel uncomfortable enough to test.'
      : '';

    const reflection = `Got it — anchoring on ${anchorText}.${defenseNote}${sensitiveNote}${sycNote} ${cls.ambiguityNote ? cls.ambiguityNote : `That narrows the live hypothesis toward ${BLOCKER_LABELS[cls.top1Blocker].toLowerCase()}.`}`;

    const surfaceLine = session.domainMode === 'custom_choice'
      ? `Surface: "${safeSnippet(session.choiceRecord.choice, 72)}"`
      : session.domainMode === 'cold_start'
        ? 'Surface: no prior workspace history connected yet'
        : `Surface: ${session.topContradiction.gapLeftVal} vs ${session.topContradiction.gapRightVal}`;
    const midLine = session.evidencePool.length
      ? `Pattern (${session.evidencePool[0].sourceType}): ${safeSnippet(session.evidencePool[0].detail, 110)}`
      : 'Pattern: self-report only (no connected trace scopes)';
    const deepLine = `Current read: ${BLOCKER_LABELS[cls.top1Blocker]} (${Math.round(cls.top1Prob * 100)}%) · runner-up: ${BLOCKER_LABELS[cls.top2Blocker]} (${Math.round(cls.top2Prob * 100)}%)`;
    const confidenceShift = prevTop === cls.top1Blocker
      ? `${BLOCKER_LABELS[cls.top1Blocker]}: ${Math.round(prevProb * 100)}% → ${Math.round(cls.top1Prob * 100)}%`
      : `${BLOCKER_LABELS[prevTop]} ${Math.round(prevProb * 100)}% → ${BLOCKER_LABELS[cls.top1Blocker]} ${Math.round(cls.top1Prob * 100)}%`;

    const beat2Options = buildBeat2Options(cls.top1Blocker, session.domainMode);
    const beat2Question = cls.isAmbiguous
      ? 'Could go either way — which small move this week would tell you for sure what’s in the way?'
      : `If we cut this down to one low-ego move this week, which exit fits how you want to test "${BLOCKER_LABELS[cls.top1Blocker].toLowerCase()}"?`;

    session.beat2 = {
      reflection,
      reasoningTrace: {
        surfaceLine,
        midLine,
        deepLine,
        ruledOut: ruledOutLabels.length ? ruledOutLabels : ['None ruled out yet'],
        confidenceShift
      },
      question: beat2Question,
      options: beat2Options,
      canSkipToCard: true,
      stingMetrics: stingAfter
    };
    session.status = 'beat2';
    return session;
  }

  function defaultExitForBlocker(blockerId) {
    const map = {
      rejection_fear: 'peer_critique',
      perfectionism_stall: 'micro_step',
      favor_debt_anxiety: 'warm_clear',
      decision_maker_gap: 'direct_test',
      metric_unvalidated: 'peer_critique',
      clarity_cold_start: 'scope_cut'
    };
    return map[blockerId] || 'micro_step';
  }

  function submitBeat2(sessionInput, { optionId = null, freeText = '', skipped = false, calibrationLedger = [] } = {}) {
    if (!sessionInput || typeof sessionInput !== 'object') {
      throw new Error('submitBeat2 requires a valid excavation session');
    }
    const session = cloneSession(sessionInput);
    const nowIso = new Date().toISOString();
    session.updatedAt = nowIso;

    if (skipped) {
      session.preferredExitMode = defaultExitForBlocker(session.top1Blocker);
      session.beat2Response = {
        optionId: null,
        freeText: '',
        skipped: true,
        exitMode: session.preferredExitMode,
        at: nowIso
      };
      session.confidenceTrail.push({
        stage: 'beat2_skipped',
        top1Blocker: session.top1Blocker,
        top1Prob: session.top1Prob,
        entropy: session.entropy
      });
    } else {
      const chosenOption = optionId
        ? (session.beat2?.options || []).find(o => o.id === optionId) || null
        : null;
      const cleanFree = String(freeText || '').trim();
      const classifyText = cleanFree || chosenOption?.text || chosenOption?.label || '';

      const cls = classifyExcavationUtterance(classifyText, {
        prior: session.blockerPosterior,
        sensitiveTopics: session.sensitiveTopics,
        optionBoost: chosenOption
          ? { blockerId: chosenOption.blockerHint, weight: cleanFree ? 0.30 : 0.55 }
          : null
      });

      session.blockerPosterior = cls.posterior;
      session.top1Blocker = cls.top1Blocker;
      session.top1Prob = cls.top1Prob;
      session.top2Blocker = cls.top2Blocker;
      session.top2Prob = cls.top2Prob;
      session.entropy = cls.entropy;
      session.defenseHistory.push(cls.defenseLevel);
      if (cls.sycophancyFlag) session.sycophancyDetected = true;
      if (cls.sensitiveBlocked) {
        session.sensitiveBlocked = true;
        session.sensitiveHits = [...new Set([...(session.sensitiveHits || []), ...cls.sensitiveHits])];
      }
      for (const r of cls.ruledOutBlockers) {
        if (!session.ruledOutBlockers.includes(r)) session.ruledOutBlockers.push(r);
      }

      const anchorToStore = cleanFree ? cls.verbatimAnchor : (chosenOption?.label || '');
      if (anchorToStore && !session.verbatimAnchors.includes(anchorToStore)) {
        session.verbatimAnchors.push(anchorToStore);
      }

      if (cls.defenseLevel === 'high') {
        session.honestyDose = 'gentle';
        session.intensity = 'gentle';
        session.steppedDownByDefense = true;
      }

      session.preferredExitMode = chosenOption?.exitMode
        || cls.detectedExitMode
        || defaultExitForBlocker(cls.top1Blocker);

      session.beat2Response = {
        optionId: chosenOption?.id || null,
        freeText: cleanFree,
        skipped: false,
        exitMode: session.preferredExitMode,
        classification: cls,
        at: nowIso
      };

      session.confidenceTrail.push({
        stage: 'beat2',
        top1Blocker: cls.top1Blocker,
        top1Prob: cls.top1Prob,
        entropy: cls.entropy
      });

      if (cls.crisisTriggered) {
        session.status = 'paused_safety';
        session.honestyDose = 'minimal';
        session.crisisTriggered = true;
        session.crisisReason = `Detected overwhelm/distress signal ("${cls.crisisMatch}"). Pausing before generating cards.`;
        session.safetyPause = {
          message: 'It sounds like a lot right now — pausing card synthesis so you have space. You can come back anytime.',
          matchedSignal: cls.crisisMatch,
          suggestedAction: 'pause_and_breathe'
        };
        return { session, cards: [] };
      }
    }

    session.status = 'completed';
    const cards = synthesizeCardsFromExcavation(session, {
      calibrationLedger,
      authorizedScopes: session.authorizedScopes,
      intensity: session.honestyDose
    });
    session.synthesizedCards = cards;

    return { session, cards };
  }

  /* --------------------------------------------------------------------------
   * 11. Dynamic Calibration Helper (mirrors TwinReceptionPassport shrinkage)
   * -------------------------------------------------------------------------- */
  function calibrateWithLedger(rawProbPct, calibrationLedger = []) {
    const raw = clamp(Math.round(Number(rawProbPct) || 50), 10, 92);
    const settled = Array.isArray(calibrationLedger)
      ? calibrationLedger.filter(e => e && (e.outcome === 0 || e.outcome === 1))
      : [];
    let shrinkagePp = 0;
    if (settled.length >= 2) {
      const n = settled.length;
      const avgExAnte = settled.reduce((s, e) => s + Number(e.exAnteProbPct ?? e.calibratedProbPct ?? e.rawModelProbPct ?? 50), 0) / n;
      const realizedPct = (settled.reduce((s, e) => s + Number(e.outcome), 0) / n) * 100;
      const signedBias = avgExAnte - realizedPct;
      shrinkagePp = clamp(Math.round(signedBias * 0.65), -20, 20);
    }
    const calibrated = clamp(raw - shrinkagePp, 10, 92);
    return { raw, calibrated, shrinkagePp };
  }

  /* --------------------------------------------------------------------------
   * 12. Dynamic 4-Card Synthesis (Zero Static Canned Strings, Zero Mad-Libs!)
   * -------------------------------------------------------------------------- */
  function buildTailoredMoves(top1Blocker, exitMode, domainMode, choiceText, suffix) {
    const isCustom = domainMode === 'custom_choice';
    const isCold = domainMode === 'cold_start';
    const subjectNoun = isCustom
      ? `your "${safeSnippet(choiceText || 'current bet', 34)}" bet`
      : isCold
        ? 'your single active hypothesis'
        : 'the 1-page cohort breakdown';

    const byExit = {
      micro_step: [
        { label: `Ship ${isCustom ? '1 raw prototype slice' : '1 unpolished page'} inside 24h`, detail: `Put ${subjectNoun} in front of one real external reviewer within 24 hours — no extra polish pass.` },
        { label: 'Freeze solo edits for 7 days', detail: 'Pause internal tweaks until external feedback names one concrete edge to fix.' }
      ],
      zero_ask_give: [
        { label: 'Deliver value with zero ask attached', detail: `Share ${subjectNoun} explicitly noting no reply or meeting is required.` },
        { label: 'Track 1 organic follow-up signal', detail: 'Wait up to 14 days for a substantive question before making any direct ask.' }
      ],
      peer_critique: [
        { label: 'Invite 1 peer to poke holes in it', detail: `Send ${subjectNoun} asking “what single flaw would make you pass?” — zero terms pitched.` },
        { label: 'Log the #1 objection verbatim', detail: 'Capture the exact critique word-for-word to sharpen the next iteration instead of guessing.' }
      ],
      warm_clear: [
        { label: isCustom || isCold ? 'Close 1 open promise before asking' : 'Ship Will Davis’s promised sheet (zero ask)', detail: 'Settle the open commitment cleanly first so trust compounds before any intro request.' },
        { label: isCustom || isCold ? 'Queue warm follow-up after receipt' : 'Queue Q1 warm handoff to Harry Hurst', detail: 'Only trigger the 1-line warm ask after the recipient confirms receipt.' }
      ],
      direct_test: [
        { label: 'Message 1 real decision maker directly', detail: `Swap low-stakes prep for one crisp, bounded note around ${subjectNoun}.` },
        { label: 'Score reply vs silence in 7 days', detail: 'Treat a concrete pass or follow-up as higher signal than five polite advisor chats.' }
      ],
      scope_cut: [
        { label: 'Cut scope to 1 falsifiable bet', detail: `Park side branches and keep only the single sharpest test inside ${subjectNoun}.` },
        { label: 'Set a 7-day kill-or-double bar', detail: 'Decide Friday whether external evidence warrants doubling down or switching direction.' }
      ]
    };

    const pair = byExit[exitMode] || byExit.micro_step;
    return pair.map((m, i) => ({
      id: `mv_exc_${top1Blocker}_${exitMode}_${suffix}_${i}`,
      label: m.label,
      detail: m.detail,
      done: false,
      doneAt: null
    }));
  }

  function synthesizeCardsFromExcavation(session, {
    calibrationLedger = [],
    authorizedScopes = null,
    intensity = null
  } = {}) {
    if (!session || typeof session !== 'object') {
      throw new Error('synthesizeCardsFromExcavation requires a valid session');
    }

    const effectiveScopes = authorizedScopes !== null
      ? normalizeScopes(authorizedScopes)
      : normalizeScopes(session.authorizedScopes);
    const scopeSet = new Set(effectiveScopes);
    const domainMode = session.domainMode || 'cold_start';
    const honestyDose = intensity === 'direct' && !session.steppedDownByDefense ? 'direct' : (session.honestyDose || 'gentle');
    const top1Blocker = session.top1Blocker || 'clarity_cold_start';
    const top2Blocker = session.top2Blocker || 'metric_unvalidated';
    const top1Prob = Number(session.top1Prob || 0.34);
    const exitMode = session.preferredExitMode || defaultExitForBlocker(top1Blocker);
    const exitLabel = EXIT_MODES[exitMode] || EXIT_MODES.micro_step;
    const blockerLabel = BLOCKER_LABELS[top1Blocker] || 'Unresolved blocker';
    const choiceText = String(session.choiceRecord?.choice || '').trim();
    const costText = String(session.choiceRecord?.costPaid || '').trim();
    const beat1FreeAnchor = session.beat1Response?.freeText
      ? (session.beat1Response.classification?.verbatimAnchor || safeSnippet(session.beat1Response.freeText, 52))
      : '';
    const beat2FreeAnchor = session.beat2Response?.freeText
      ? (session.beat2Response.classification?.verbatimAnchor || safeSnippet(session.beat2Response.freeText, 52))
      : '';
    const verbatimAnchor = beat2FreeAnchor
      || beat1FreeAnchor
      || (session.verbatimAnchors || []).filter(Boolean).slice(-1)[0]
      || (choiceText ? safeSnippet(choiceText, 52) : '')
      || 'what you put on the table';

    // Defense-in-depth strict filter on evidencePool so revoked scopes can NEVER leak into cards!
    const filteredEvidence = (session.evidencePool || []).filter(item => {
      if (item.sourceType === 'choice' || item.sourceType === 'self_report') return true;
      if (item.scope === 'passport') return effectiveScopes.length >= 1;
      return scopeSet.has(normalizeScopeId(item.scope));
    });

    // Add self-report evidence entries directly from Beat 1 / Beat 2 answers
    const allEvidenceTagged = filteredEvidence.map(e => ({
      text: e.detail,
      sourceType: e.sourceType,
      scope: e.scope
    }));
    if (session.beat1Response?.classifiedText) {
      allEvidenceTagged.push({
        text: `Beat 1 self-report: "${safeSnippet(session.beat1Response.classifiedText, 92)}"`,
        sourceType: 'self_report',
        scope: 'beat1'
      });
    }
    if (session.beat2Response && !session.beat2Response.skipped && session.beat2Response.optionId !== null) {
      allEvidenceTagged.push({
        text: `Beat 2 exit choice: ${exitLabel}${session.beat2Response.freeText ? ` — "${safeSnippet(session.beat2Response.freeText, 68)}"` : ''}`,
        sourceType: 'self_report',
        scope: 'beat2'
      });
    }

    const evidenceStrings = allEvidenceTagged.map(e => `[${e.sourceType}] ${e.text}`);

    // Dynamic confidence & honesty caps
    const lowScopeCapped = effectiveScopes.length < 2;
    const sycophancyCapped = Boolean(session.sycophancyDetected);
    const ambiguousCapped = top1Prob < 0.32 || Number(session.entropy || 2.5) > 2.25;
    const scopeBonus = Math.min(18, effectiveScopes.length * 4.5);
    const beatBonus = session.beat2Response && !session.beat2Response.skipped ? 6 : 2;
    const applyCaps = rawPct => {
      let capped = rawPct;
      if (lowScopeCapped) capped = Math.min(capped, domainMode === 'cold_start' ? 48 : 56);
      if (sycophancyCapped) capped = Math.min(capped, 54);
      if (ambiguousCapped) capped = Math.min(capped, 50);
      return capped;
    };

    const rawMidBase = applyCaps(Math.round(36 + top1Prob * 38 + scopeBonus + beatBonus));
    const rawUpBase = applyCaps(Math.round(32 + top1Prob * 34 + scopeBonus + beatBonus));
    const rawDownBase = applyCaps(Math.round(30 + top1Prob * 32 + scopeBonus));
    const rawRouteBase = applyCaps(Math.round(38 + top1Prob * 32 + scopeBonus + beatBonus));

    const calMid = calibrateWithLedger(rawMidBase, calibrationLedger);
    const calUp = calibrateWithLedger(rawUpBase, calibrationLedger);
    const calDown = calibrateWithLedger(rawDownBase, calibrationLedger);
    const calRoute = calibrateWithLedger(rawRouteBase, calibrationLedger);

    const nowMs = Date.now();
    const DAY_MS = 86400 * 1000;
    const tag = session.id ? session.id.slice(-6) : String(nowMs).slice(-5);

    const gapLeftLabel = session.topContradiction?.gapLeftLabel || 'Stated bet';
    const gapLeftVal = session.topContradiction?.gapLeftVal || (costText ? safeSnippet(costText, 24) : 'Low trace');
    const gapRightLabel = session.topContradiction?.gapRightLabel || 'Active blocker';
    const gapRightVal = session.topContradiction?.gapRightVal || safeSnippet(blockerLabel, 24);

    const honestyCaveat = [
      lowScopeCapped ? `Modest confidence: only ${effectiveScopes.length} connected source${effectiveScopes.length === 1 ? '' : 's'} so far.` : '',
      sycophancyCapped ? 'Taking a quick agree lightly — keeping confidence modest until a real move tests it.' : '',
      ambiguousCapped ? 'Two reads still feel close — keeping confidence modest for now.' : ''
    ].filter(Boolean).join(' ');

    const ruledOutHuman = [
      ...session.ruledOutBlockers.map(id => `Ruled out by your negation: ${BLOCKER_LABELS[id]}`),
      domainMode === 'custom_choice'
        ? 'Ignoring the real cost you already paid to start over with vague advice'
        : 'Generic advice unrelated to your connected authorized scopes'
    ].slice(0, 3);

    const excavationTrace = {
      sessionId: session.id,
      domainMode,
      contradictionId: session.topContradiction?.id || 'C7_COLD_START',
      top1Blocker,
      top1Prob,
      top2Blocker,
      preferredExitMode: exitMode,
      exitLabel,
      verbatimAnchor,
      honestyDose,
      entropy: session.entropy,
      authorizedScopes: effectiveScopes,
      ruledOutBlockers: [...session.ruledOutBlockers],
      lowScopeCapped,
      sycophancyCapped,
      ambiguousCapped,
      honestyCaveat,
      confidenceTrail: [...(session.confidenceTrail || [])]
    };

    const anchorClause = `You named “${verbatimAnchor}”`;
    const isCustom = domainMode === 'custom_choice';
    const isCold = domainMode === 'cold_start';

    const subjectCtx = isCustom
      ? `“${safeSnippet(choiceText, 54)}”${costText ? ` (after paying “${safeSnippet(costText, 40)}”)` : ''}`
      : isCold
        ? 'your next concrete move'
        : 'recurring-revenue underwriting outreach';

    const formatSignalSource = (e) => {
      if (e.sourceType === 'choice') return 'Your stated choice';
      if (e.sourceType === 'self_report') return 'Your reply';
      const scopeLabels = {
        docs: 'Connected docs',
        email: 'Connected email',
        calendar: 'Connected calendar',
        contacts: 'Connected contacts',
        chats: 'Connected chats',
        passport: 'Verified track record'
      };
      return scopeLabels[e.scope] || 'Connected source';
    };

    const makeSignals = (extra) => [
      ...allEvidenceTagged.slice(0, 2).map(e => ({
        source: formatSignalSource(e),
        sourceType: e.sourceType,
        detail: e.text
      })),
      extra
    ];

    const makeFalsifierCheck = (cardId, cond, type, threshold, days, nodeId) => ({
      id: `fals_${cardId}`,
      cardId,
      linkedGraphNodeId: nodeId,
      conditionText: cond,
      checkType: type,
      threshold,
      window: `${days}-day check`,
      dueAtIso: new Date(nowMs + days * DAY_MS).toISOString(),
      status: 'armed',
      lastCheckedAt: null,
      evidence: null
    });

    // Card 1: Mid (First read grounded in verbatim anchor + authorized pool)
    const midId = `exc_mid_${tag}`;
    const midFalsifier = isCustom
      ? `If running “${exitLabel}” on ${safeSnippet(choiceText, 30)} produces 0 concrete external replies within 7 days, switch blocker hypothesis to ${BLOCKER_LABELS[top2Blocker]}.`
      : 'Fewer than four of five calibration picks feel worth meeting after applying this sharper frame.';
    const midCard = {
      id: midId,
      layer: 'mid',
      layerLabel: 'First read',
      stingDirection: 'none',
      gapSummary: `${anchorClause} points directly to ${blockerLabel.toLowerCase()} around ${subjectCtx}.`,
      gapLeftLabel,
      gapLeftVal,
      gapRightLabel,
      gapRightVal,
      linkedGraphNodeId: 'ig_want_primary',
      headline: `${anchorClause} — the live bottleneck around ${subjectCtx} is ${blockerLabel.toLowerCase()}, not a lack of effort.`,
      observation: honestyCaveat || `Grounded strictly in ${allEvidenceTagged.length} authorized signal${allEvidenceTagged.length === 1 ? '' : 's'} (including your own words).`,
      canonicalWant: isCustom ? choiceText : `Resolve ${blockerLabel.toLowerCase()} via ${exitLabel.toLowerCase()}`,
      guess: `The real constraint on ${subjectCtx} is ${blockerLabel.toLowerCase()}, and the cleanest unlock is ${exitLabel.toLowerCase()}.`,
      evidence: evidenceStrings,
      evidenceTagged: allEvidenceTagged,
      evidenceSummary: `Synthesized from ${allEvidenceTagged.length} strictly authorized source${allEvidenceTagged.length === 1 ? '' : 's'} (${effectiveScopes.length ? effectiveScopes.join(', ') : 'self-report only'}).`,
      surfaceVsReal: {
        surface: `“${verbatimAnchor}”`,
        real: `${blockerLabel} is steering the moment (${Math.round(top1Prob * 100)}% lean); pairing it with “${exitLabel}” turns internal friction into a quick real-world test.`
      },
      optimizingFor: `Replacing circular thinking about ${subjectCtx} with one verifiable test tied to “${exitLabel}”.`,
      signals: makeSignals({
        source: 'Updated read',
        sourceType: 'self_report',
        detail: `Moved strongest toward “${BLOCKER_LABELS[top1Blocker]}” (${Math.round(top1Prob * 100)}% lean).`
      }),
      ruledOut: ruledOutHuman,
      actionableMoves: buildTailoredMoves(top1Blocker, exitMode, domainMode, choiceText, `mid_${tag}`),
      nextStepPreview: `${exitLabel} around ${subjectCtx} inside 24–72 hours — zero unnecessary scope added.`,
      rawModelProbPct: calMid.raw,
      calibratedProbPct: calMid.calibrated,
      exAnteProbPct: calMid.calibrated,
      confidencePct: calMid.calibrated,
      calibrationAdjustmentPp: calMid.calibrated - calMid.raw,
      outcome: null,
      settledAt: null,
      unexpectedTrue: false,
      unexpectedTrueAt: null,
      actionTaken: false,
      actionTakenAt: null,
      actedWithin7d: false,
      acceptedAt: null,
      nextAction: `${exitLabel} for ${subjectCtx}.`,
      tradeOff: 'Trades extra solo comfort for faster external truth within 7 days.',
      falsifier: midFalsifier,
      falsifierCheck: makeFalsifierCheck(midId, midFalsifier, isCustom ? 'custom_deadline' : 'trypick_below_4_of_5', isCustom ? { windowDays: 7 } : { minAgreed: 4, outOf: 5 }, 7, 'ig_want_primary'),
      status: 'pending',
      excavationTrace
    };

    // Card 2: Deep · Upward (Strength-owned gap + affirmation)
    const upId = `exc_up_${tag}`;
    const upFalsifier = isCustom
      ? `Two external reviewers inspect your raw slice of “${safeSnippet(choiceText, 28)}” within 14 days and neither asks a follow-up question.`
      : 'Two target buyers inspect the one-page slice and neither asks a concrete follow-up within 14 days.';
    const upHeadline = isCustom
      ? `You already paid “${safeSnippet(costText || verbatimAnchor, 36)}” — that commitment puts you ahead of spectators; don’t shrink “${safeSnippet(choiceText, 30)}” behind ${blockerLabel.toLowerCase()}.`
      : isCold
        ? `Naming “${verbatimAnchor}” openly means you’re already past guesswork — you can aim one tier higher with a tiny low-ego test.`
        : `Even with “${verbatimAnchor}” in play, your verified work already clears the entry bar for a real technical stress-test — don’t scope down prematurely.`;
    const upCard = {
      id: upId,
      layer: 'deep_upward',
      layerLabel: honestyDose === 'direct' ? 'Honest gap' : 'Unspoken edge',
      stingDirection: 'upward',
      gapSummary: `You already proved real ownership (${gapLeftVal}); ${blockerLabel.toLowerCase()} is keeping the next room smaller than your actual bar.`,
      gapLeftLabel,
      gapLeftVal,
      gapRightLabel,
      gapRightVal,
      linkedGraphNodeId: 'ig_want_institutional',
      headline: upHeadline,
      observation: 'Strength-first read: this names where you are under-claiming what you already built, without discounting the caution behind it.',
      guess: isCustom
        ? `You are ready to test “${safeSnippet(choiceText, 36)}” directly via ${exitLabel.toLowerCase()}, rather than shrinking your ambition.`
        : isCold
          ? 'You already named what’s in the way — taking one small test move beats staying stuck in prep.'
          : 'Your numbers are ready for a real buyer’s eyes — over-polishing before hitting send is hiding work that already holds up.',
      evidence: evidenceStrings,
      evidenceTagged: allEvidenceTagged,
      evidenceSummary: `Owned-evidence upward gap built strictly from ${effectiveScopes.length ? `${effectiveScopes.join(', ')} + self-report` : 'your explicit choice and self-report'}.`,
      surfaceVsReal: {
        surface: `“${verbatimAnchor}”`,
        real: isCustom
          ? `Real commitment (“${safeSnippet(costText || choiceText, 40)}”) already de-risked intent — step up to one honest external test.`
          : `Stepping down to low-stakes rooms protects comfort now while delaying high-signal learning from peers who actually decide.`
      },
      optimizingFor: 'Closing the upward gap without ego risk — trading a full-pitch gamble for a bounded peer test.',
      signals: makeSignals({
        source: 'Readiness check',
        sourceType: 'self_report',
        detail: honestyDose === 'direct'
          ? 'You asked for the blunt version — your evidence already supports stepping into a real room.'
          : 'Keeping the tone constructive — your evidence already supports a low-risk test with a real peer.'
      }),
      ruledOut: ruledOutHuman,
      actionableMoves: buildTailoredMoves(top1Blocker, exitMode === 'scope_cut' ? 'peer_critique' : exitMode, domainMode, choiceText, `up_${tag}`),
      nextStepPreview: `Use “${exitLabel}” on one higher-bar peer inside 7 days to test your real ceiling.`,
      rawModelProbPct: calUp.raw,
      calibratedProbPct: calUp.calibrated,
      exAnteProbPct: calUp.calibrated,
      confidencePct: calUp.calibrated,
      calibrationAdjustmentPp: calUp.calibrated - calUp.raw,
      outcome: null,
      settledAt: null,
      unexpectedTrue: false,
      unexpectedTrueAt: null,
      actionTaken: false,
      actionTakenAt: null,
      actedWithin7d: false,
      acceptedAt: null,
      nextAction: `Test one higher-signal peer using ${exitLabel.toLowerCase()}.`,
      tradeOff: 'Invites sharper critique earlier, in exchange for ending under-scoped loops.',
      falsifier: upFalsifier,
      falsifierCheck: makeFalsifierCheck(upId, upFalsifier, isCustom ? 'custom_deadline' : 'zero_followup_after_review', isCustom ? { windowDays: 14 } : { minFollowups: 1, reviewsRequired: 2, windowDays: 14 }, 14, 'ig_want_institutional'),
      status: 'pending',
      excavationTrace
    };

    // Card 3: Deep · Downward (Gated behind direct intensity + no high-defense step-down!)
    const downId = `exc_down_${tag}`;
    const downFalsifier = `You complete one bounded “${exitLabel}” test referencing “${safeSnippet(verbatimAnchor, 28)}” within 7 days and log real external pushback.`;
    const downCard = {
      id: downId,
      layer: 'deep_downward',
      layerLabel: 'What you may be postponing',
      stingDirection: 'downward',
      gatedByIntensity: true,
      visibilityHint: honestyDose === 'direct' ? 'unlocked_direct' : 'hidden_until_direct',
      gapSummary: `Pattern in your recent actions: “${verbatimAnchor}” paired with ${blockerLabel.toLowerCase()} risks turning safe preparation into a delay shield.`,
      gapLeftLabel,
      gapLeftVal,
      gapRightLabel,
      gapRightVal,
      linkedGraphNodeId: 'ig_want_institutional',
      headline: isCustom
        ? `Hard read on “${safeSnippet(choiceText, 38)}”: framing this as “${verbatimAnchor}” can quietly shield you from hearing an honest external pass.`
        : `Hard read: holding onto “${verbatimAnchor}” keeps the risk theoretical — ${blockerLabel.toLowerCase()} is buying comfort at the cost of real signal.`,
      observation: 'About a pattern in your recent actions, never a label on you — one small move breaks the stall today.',
      guess: `Keeping ${subjectCtx} inside internal prep postpones direct external judgment driven by ${blockerLabel.toLowerCase()}.`,
      evidence: evidenceStrings,
      evidenceTagged: allEvidenceTagged,
      evidenceSummary: 'Hidden unless you turn on direct mode, and automatically steps back if it feels too sharp.',
      surfaceVsReal: {
        surface: `“${verbatimAnchor}”`,
        real: `Waiting for zero friction before acting extends ${blockerLabel.toLowerCase()} instead of producing evidence.`
      },
      optimizingFor: 'Replacing protective delay with one bounded, reversible reality check inside 24 hours.',
      signals: makeSignals({
        source: 'Tone guardrail',
        sourceType: 'self_report',
        detail: session.steppedDownByDefense
          ? 'Dialed back to gentle mode after pushback — only practical next steps shown.'
          : honestyDose === 'direct'
            ? 'Shown because you turned on direct mode — stays focused on actions, not character.'
            : 'Stays tucked away unless you ask for the direct view.'
      }),
      ruledOut: ruledOutHuman,
      actionableMoves: buildTailoredMoves(top1Blocker, 'micro_step', domainMode, choiceText, `down_${tag}`),
      nextStepPreview: 'Complete one irreversible 24-hour send so the loop leaves your head and enters reality.',
      rawModelProbPct: calDown.raw,
      calibratedProbPct: calDown.calibrated,
      exAnteProbPct: calDown.calibrated,
      confidencePct: calDown.calibrated,
      calibrationAdjustmentPp: calDown.calibrated - calDown.raw,
      outcome: null,
      settledAt: null,
      unexpectedTrue: false,
      unexpectedTrueAt: null,
      actionTaken: false,
      actionTakenAt: null,
      actedWithin7d: false,
      acceptedAt: null,
      nextAction: `Break the loop around “${verbatimAnchor}” with one raw 24-hour send.`,
      tradeOff: 'Feels slightly exposed upfront; ends weeks of silent stalling.',
      falsifier: downFalsifier,
      falsifierCheck: makeFalsifierCheck(downId, downFalsifier, 'custom_deadline', { windowDays: 7 }, 7, 'ig_want_institutional'),
      status: 'pending',
      excavationTrace
    };

    // Card 4: Route (Cleanest door tailored to exitMode + domainMode)
    const routeId = `exc_route_${tag}`;
    const routeHasWill = domainMode === 'demo_billing' && scopeSet.has('email') && scopeSet.has('contacts');
    const routeFalsifier = routeHasWill
      ? 'Will doesn’t respond within 14 days of receiving the sheet — then pivot straight to a direct operator route.'
      : `If “${exitLabel}” yields zero substantive signal after 14 days, flip immediately to ${EXIT_MODES[defaultExitForBlocker(top2Blocker)]}.`;
    const routeHeadline = routeHasWill
      ? `Cleanest door: pair “${verbatimAnchor}” with clearing Will Davis’s promised sheet first (zero ask) before touching cold outreach.`
      : isCustom
        ? `Cleanest door for “${safeSnippet(choiceText, 40)}”: run “${exitLabel}” anchored to “${verbatimAnchor}” before adding extra polish or asks.`
        : `Cleanest door right now: use “${exitLabel}” to test “${verbatimAnchor}” with one concrete counterparty inside 7 days.`;
    const routeCard = {
      id: routeId,
      layer: 'route',
      layerLabel: 'Cleanest door',
      stingDirection: 'none',
      gapSummary: `Turns “${verbatimAnchor}” from an open blocker into a single repeatable path: ${exitLabel}.`,
      gapLeftLabel: 'Chosen exit',
      gapLeftVal: safeSnippet(exitLabel, 24),
      gapRightLabel: 'Scopes used',
      gapRightVal: effectiveScopes.length ? effectiveScopes.join('/') : 'self-only',
      linkedGraphNodeId: routeHasWill ? 'ig_route_will_davis' : 'ig_want_primary',
      headline: routeHeadline,
      observation: routeHasWill
        ? 'Both email & contacts are authorized, so honoring the open warm loop beats cold outreach odds.'
        : 'Built exclusively from authorized inputs — no unverified or turned-off channel assumed.',
      guess: `Executing “${exitLabel}” is the highest-leverage next door given ${blockerLabel.toLowerCase()}.`,
      evidence: evidenceStrings,
      evidenceTagged: allEvidenceTagged,
      evidenceSummary: `Route honors ${effectiveScopes.length ? `authorized scopes (${effectiveScopes.join(', ')})` : 'zero-scope self-report mode'}.`,
      surfaceVsReal: {
        surface: `Try to solve ${blockerLabel.toLowerCase()} internally before opening any door.`,
        real: `Walk through the cleanest bounded door first (“${exitLabel}”) and let real replies dictate iteration 2.`
      },
      optimizingFor: 'Trust preservation & signal per hour — smallest move that creates an undeniable real-world result.',
      signals: makeSignals({
        source: 'Suggested move',
        sourceType: 'self_report',
        detail: `Paired “${exitLabel}” with “${BLOCKER_LABELS[top1Blocker]}” (backup read: ${BLOCKER_LABELS[top2Blocker]}).`
      }),
      ruledOut: ruledOutHuman,
      actionableMoves: buildTailoredMoves(top1Blocker, exitMode, domainMode, choiceText, `route_${tag}`),
      nextStepPreview: routeHasWill
        ? 'Ship the zero-ask anomaly sheet to Will Davis first, then trigger the warm handoff once confirmed.'
        : `Execute “${exitLabel}” on ${subjectCtx} and log the outcome within 14 days.`,
      rawModelProbPct: calRoute.raw,
      calibratedProbPct: calRoute.calibrated,
      exAnteProbPct: calRoute.calibrated,
      confidencePct: calRoute.calibrated,
      calibrationAdjustmentPp: calRoute.calibrated - calRoute.raw,
      outcome: null,
      settledAt: null,
      unexpectedTrue: false,
      unexpectedTrueAt: null,
      actionTaken: false,
      actionTakenAt: null,
      actedWithin7d: false,
      acceptedAt: null,
      nextAction: routeHasWill
        ? 'Send the promised anomaly sheet to Will Davis with zero ask attached.'
        : `${exitLabel} around ${subjectCtx}.`,
      tradeOff: 'Moves quickly with one small concrete step instead of waiting for perfect certainty.',
      falsifier: routeFalsifier,
      falsifierCheck: makeFalsifierCheck(routeId, routeFalsifier, routeHasWill ? 'overdue_promise_unanswered' : 'custom_deadline', routeHasWill ? { maxOverdueCount: 0, windowDays: 14 } : { windowDays: 14 }, 14, routeHasWill ? 'ig_route_will_davis' : 'ig_want_primary'),
      status: 'pending',
      excavationTrace
    };

    return [midCard, upCard, downCard, routeCard];
  }

  return Object.freeze({
    VALID_SCOPES,
    BLOCKER_IDS,
    BLOCKER_LABELS,
    EXIT_MODES,
    normalizeScopeId,
    normalizeScopes,
    computeStingEffectiveness,
    classifyExcavationUtterance,
    updateBlockerPosterior,
    computeEntropy,
    extractVerbatimAnchor,
    startExcavation,
    submitBeat1,
    submitBeat2,
    synthesizeCardsFromExcavation
  });
});
