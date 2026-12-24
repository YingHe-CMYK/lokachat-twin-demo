/* LokaChat AI Twin · Meta Muse Daylight Workbench (v11)
 * 去步骤文字化 · 100% 忠实三份文档的清晰输入/输出结构 · 零黑话右侧「分身实时档案」
 * - 透视 1.0：5 字段猜想卡（猜你想要 / 依据 / 把握度 / 可动一步+代价 / 猜错反例）
 * - 找人 1.0：单条 4 句可干预点翻牌 + 5 位试挑校准（含探路位）+ 每周最多 3 位人选卡（够到路径 + 合/路/时机 + 6 样玩法卡 + 开口四件事 + 接待分身 + 一句话对账）+ 双分身流动光束核对流
 * - 折叠 1.0：7 字段可携带记录护照 + 额度阶梯 + 新约 4 条机器可判条件
 * - 底层厚度（40 题评测 / 三个十倍 / 快慢双时钟 / 2 次改规则 / 导出与清空）收纳于右上角「系统检验」，对日常用户完全无感。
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
   * 简体中文呈现层映射（不改动底层英文引擎数据结构，确保 40 题评测与证明 A-J 100% 通过）
   * ============================================================================ */
  const GUESS_CN_BY_LAYER = {
    mid: {
      layerLabel: '主猜想 · 未说出口的真标准',
      headline: '你并不是在找又一位看 PPT 的财务投资人——你要的是一位亲手做过经常性收入承销、能像看损益表一样读原始账单队列的实战方。',
      evidence: '过去六周里，你仔细查过两位买方机构负责人的过往承销记录，看完却关掉页面，一封冷信也没有发。',
      nextAction: '把每周找人严格收窄到 3 位经过核验的实战方，直接过滤掉泛泛的顾问和纯中介。',
      tradeOff: '放弃广撒网长名单，每周最多推进 3 条高把握线索。',
      falsifier: '接下来试挑的 5 个人里，你觉得值得见的不到 4 位。'
    },
    deep_upward: {
      layerLabel: '向上落差 · 你其实够得上',
      headline: '你一直绕着中小顾问打转，觉得一线机构买方还太早——但你手里的 40 家账单实测数据，其实已经跨过了他们的真实门槛。',
      evidence: '你的浏览记录里两次点开一线机构负责人资料后停住，把时间花在了体量更小的中间人身上。',
      nextAction: '先不谈条款和额度，直接拿 1 页账单异常实测去请一线买方挑毛病。',
      tradeOff: '对方对原始数据的盘问会更尖锐，需要坦诚摆出过去看错的一处判断。',
      falsifier: '发给两位机构买方看 1 页实测后，两周内没人追问任何细节。'
    },
    route: {
      layerLabel: '最干净的门 · 先清欠诺',
      headline: '够到 Harry 最干净的路不是写一封更聪明的冷信，而是先把两周前答应 Will Davis 的账单异常清单发给他——而且这次什么都别求。',
      evidence: 'Will Davis 之前明确说过，只要看到清洗后的异常数据，就愿意先帮你向 Harry 问一句。',
      nextAction: '今天先把干净的异常清单发给 Will，等他收到后自然帮你传一句话。',
      tradeOff: '需要花半天把异常清单整理干净，且发过去时不附带任何请托。',
      falsifier: '发完资料两周内 Will 没有任何回复，就立刻切回直接联系路线。'
    }
  };

  const IV_CN_BY_ID = {
    cf_fulfill_overdue: {
      cat: '先给',
      where: '先不请任何人帮忙，先把拖了两周的 40 家账单异常清单发给 Will Davis（KSD Capital）。',
      impact: '引荐人愿意开口的概率从 62% 提到 92%，整体成事率从 14% 升到 21%（+7%），关系从「说」升到「借」。',
      cost: '花半天整理干净清单，且这次不附带任何请托。',
      falsifier: '发完 14 天内 Will 没有回复，或者仍不愿帮你向 Harry 问一句。',
      shortMove: '先把欠 Will Davis 的异常清单发出去（零请托）'
    },
    cf_flip_direct_to_counterparty: {
      cat: '换人',
      where: '不直接给目标发冷信，改走对方最信任的买方搭档 Will Davis 先传一句话。',
      impact: '对方愿意见面的概率从 24%（冷接触）跳到 68%（1 跳熟人引荐），整体提升 +18%。',
      cost: '用掉 Will 的一次人情，前期推进节奏多花 4 天左右。',
      falsifier: '两周内 Will 没有替你发出那句简短确认。',
      shortMove: '不发冷信，经 Will Davis 先传一句话'
    },
    cf_three_party_ring: {
      cat: '换顺序',
      where: '先和独立风控审计方 Elena Park（RevRisk Labs）做三方交换：你给她脱敏衰退曲线，她给你一份独立复核注记，再见机构买方。',
      impact: '提前打消风控委员会对自报数据的怀疑，第二次会转化率从 42% 提到 68%（+9%）。',
      cost: '多花 5–7 天，并需要向第三方审计共享脱敏后的队列数据。',
      falsifier: '机构风控看完独立复核后，仍以数据可信度为由拒绝推进。',
      shortMove: '先找 Elena Park 做三方数据互换与独立复核'
    },
    cf_story_cohort_review: {
      cat: '换故事',
      where: '第一封信绝不谈额度和条款，改请对方花 15 分钟一起挑 1 页账单异常实测的毛病。',
      impact: '匹配当前「说」级信任，不越级要承诺；第二次会转化率提升 +14%，即使不成也不伤人情。',
      cost: '比直接谈条款晚 1–2 周进入实质报价阶段。',
      falsifier: '聊完 1 页实测后，对方全程没有问起你的项目和下一步。',
      shortMove: '首次先请对方挑 1 页实测毛病，不谈条款'
    },
    cf_far_reference_node: {
      cat: '换目标 · 远方向探索',
      where: '把目标从「找单笔最大买方」换成「找 1 位行业标杆实战方——只要他点头，后面 3 家机构会跟着进来」。',
      impact: '彻底重排候选顺序，把网络中心度最高的标杆节点推到前排，后续跟投撬动率 +22%。',
      cost: '首单金额偏小（约 $1M–$2M），复利起量多花 2–3 周。',
      falsifier: '合作满 90 天后，这位标杆节点没有引来任何一位后续机构。',
      shortMove: '改找能带动后面 3 家机构的标杆实战节点'
    },
    cf_terms_pilot_tranche: {
      cat: '换条件',
      where: '不直接签整笔大额，改成先跑 21 天小额可控试点（只读账单流 + 每周队列报告）。',
      impact: '绕开对方漫长的投委会大额审批，更快进入实操验证（+12%）。',
      cost: '首笔落地金额减半，21 天后需凭实测表现再谈扩量。',
      falsifier: '给到 21 天低风险试点方案后，对方仍超过三周没有答复。',
      shortMove: '改用 21 天小额可控试点切入，降低决策阻力'
    }
  };

  const PLAY_CN_MAP = {
    review_first: { title: '先评 1 页实测', hint: '期望值最高 · 零人情损耗', upside: '撬动约 $1,000 万级别机构额度', downside: '不伤引荐人情，对方不感兴趣可直接体面结束', horizon: '14 天内见分晓' },
    small_pilot: { title: '21 天小额试点', hint: '成事概率最高', upside: '落地约 $250 万试点并换取实测背书', downside: '首笔金额较小，需 21 天交付验证后再扩量', horizon: '21 天内见分晓' },
    direct_anchor: { title: '直接谈领投', hint: '一步到位 · 风险较高', upside: '直接锁定 $1,000 万+ 领投意向', downside: '一旦被拒，这条熟人引荐线基本就用完了', horizon: '30 天内见分晓' }
  };

  const COVENANT_CN_MAP = {
    cov_pilot_21d: {
      title: '21 天账单队列可控试点',
      predicates: [
        ['交付物校验', '只读账单流 + 40 家队列衰退 CSV 上传并记录 SHA-256 哈希'],
        ['截止时间', 'T+21 天 23:59 UTC 前完成交付（系统自动戳记）'],
        ['双签确认', '对手方（Pipe 风控组）+ 独立验证方（RevRisk Labs）共同签收'],
        ['争议窗口', '交付后 72 小时内无正式争议即自动放款结算']
      ]
    },
    cov_anomaly_memo: {
      title: '40 家账单异常清洗备忘录',
      predicates: [
        ['交付物校验', '附带 3 类逆向选择陷阱的 1 页异常清单已送达'],
        ['截止时间', 'T+3 天 23:59 UTC 前交付'],
        ['双签确认', 'Will Davis 确认收到并记入关系图谱兑现段'],
        ['争议窗口', '48 小时内无事实误差争议']
      ]
    },
    cov_anchor_tranche: {
      title: '首笔机构承销正式额度',
      predicates: [
        ['交付物校验', '签署承销审计报告并接通实时托管遥测'],
        ['截止时间', 'T+45 天 23:59 UTC 前完成首笔结算'],
        ['双签确认', '买方机构 + 独立审计方双重加密签发'],
        ['争议窗口', '5 个工作日内无结算差异']
      ]
    }
  };

  const PROTO_TAG_CN = {
    disclose: '亮明',
    ask: '问',
    answer: '答',
    judge: '判断',
    handoff: '交还本人'
  };

  const STATE = {
    maxStepUnlocked: 1,
    collapsedSteps: new Set(),
    // 透视猜想
    guessIdx: 0,
    tweakOpen: false,
    tweakAxis: 'direction',
    tweakText: '',
    // 单条可干预点翻牌索引（严格对齐文档：前台一次只摆 1 处！）
    ivCursor: 0,
    dismissedIvIds: new Set(),
    // 试挑拒绝原因
    tryPickRejectKey: '',
    tryPickRejectNote: '',
    // 找人路径 & 手风琴展开
    scoutPhase: 'standby',        // 'standby' | 'scouting' | 'ready'
    scoutStep: 0,
    scoutTimers: [],
    thinkingOpen: false,
    expandedPersonKey: '',
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    justCopiedKey: '',
    receptionOpenKey: '',
    receiveInput: '',
    // 双分身刷屏流
    a2aFilter: 'all',
    a2aStreamState: 'idle',
    a2aFeed: [],
    a2aEmittedByKey: {},
    a2aCursor: 0,
    a2aActivePeerKey: '',
    a2aTimerId: 0,
    a2aFastClockCount: 0,
    // 对话流与输入框
    dialogueInput: '',
    hintsOpen: false,
    dialogueMessages: [],
    // 右侧「分身实时档案」
    spaceOpen: true,
    mobileSpaceOpen: false,
    editIntentOpen: false,
    editWantText: '',
    editAvoidText: '',
    shortlist: null,
    modal: '',                    // '' | 'system'
    mounted: false
  };

  function shouldActivate() {
    return new URLSearchParams(location.search).get('home') !== '1';
  }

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
    for (let i = 1; i <= max; i++) {
      out += `<span class="seg-bar ${i <= n ? 'is-on' : ''}"></span>`;
    }
    return out;
  }

  function triggerSpacePulse(...cardKeys) {
    requestAnimationFrame(() => {
      for (const k of cardKeys) {
        const el = document.querySelector(`[data-space-card="${k}"]`);
        if (!el) continue;
        el.classList.remove('is-pulsing');
        void el.offsetWidth;
        el.classList.add('is-pulsing');
        setTimeout(() => el.classList.remove('is-pulsing'), 920);
      }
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
    if (sortMode === 'prob') {
      plays.sort((a, b) => (b.probPct - a.probPct) || (b.expectedNum - a.expectedNum));
    } else {
      plays.sort((a, b) => (b.expectedNum - a.expectedNum) || (b.probPct - a.probPct));
    }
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

  function trustLevelCn(level) {
    if (level === 'give') return '给（可谈额度）';
    if (level === 'lend') return '借（可请引荐）';
    return '说（宜先聊看法）';
  }

  function renderPathChain(item) {
    const p = item.person;
    const bestPath = item?.fpt?.exchange?.bestPath;
    if (bestPath?.introducerName) {
      const introShort = bestPath.introducerName.split(' (')[0];
      const lvl = bestPath.trustLevel === 'give' ? '给' : bestPath.trustLevel === 'lend' ? '借' : '说';
      const hasOverdue = Boolean(bestPath.overduePromise);
      return `
        <div class="path-chain" aria-label="够到路径">
          <span class="path-node is-me">你</span>
          <span class="path-hop">→</span>
          <span class="path-node ${hasOverdue ? 'is-warn' : 'is-ok'}">
            ${hasOverdue ? `<i class="dot-warn" aria-hidden="true"></i>` : `<i class="dot-live" aria-hidden="true"></i>`}
            <span>${esc(introShort)} · 信任「${lvl}」${hasOverdue ? '· 有欠资料待给' : '· 可请开口'}</span>
          </span>
          <span class="path-hop">→</span>
          <span class="path-node is-target">${esc(p.name)} · ${esc(p.organization || '')}</span>
        </div>
      `;
    }
    return `
      <div class="path-chain" aria-label="够到路径">
        <span class="path-node is-me">你</span>
        <span class="path-hop">→</span>
        <span class="path-node">核验直连通道</span>
        <span class="path-hop">→</span>
        <span class="path-node is-target">${esc(p.name)} · ${esc(p.organization || '')}</span>
      </div>
    `;
  }

  function getLocalizedGuess(card, corrections) {
    const base = GUESS_CN_BY_LAYER[card?.layer] || GUESS_CN_BY_LAYER.mid;
    const hasCustomDir = card?.layer === 'mid' && (corrections || []).some(c => c.axis === 'direction');
    return {
      layerLabel: base.layerLabel,
      headline: hasCustomDir && corrections[0]?.note ? corrections[0].note : base.headline,
      evidence: hasCustomDir ? '根据你刚刚补充的新方向，Nora 已经同步调整了判断标准。' : base.evidence,
      nextAction: base.nextAction,
      tradeOff: base.tradeOff,
      falsifier: base.falsifier,
      confidencePct: card?.confidencePct || 66
    };
  }

  function getLocalizedIv(iv) {
    const mapped = IV_CN_BY_ID[iv.id];
    if (mapped) return { ...mapped, delta: iv.measuredDeltaPp ? `+${iv.measuredDeltaPp}%` : '' };
    return {
      cat: iv.categoryLabel || '关键调整',
      where: iv.leverChanged || iv.moveSummary || iv.where || '',
      impact: iv.impact || '',
      cost: iv.cost || '',
      falsifier: iv.falsifier || '',
      shortMove: iv.moveSummary || iv.leverChanged || '',
      delta: iv.measuredDeltaPp ? `+${iv.measuredDeltaPp}%` : ''
    };
  }

  function localizeWantText(rawWant) {
    if (!rawWant) return '找亲手做过经常性收入承销的实战方或机构买方。';
    if (/^An operator or institutional buyer who has actually underwritten/i.test(rawWant)) {
      return '找亲手做过经常性收入承销、能直接读原始账单队列的实战方或机构买方。';
    }
    return rawWant;
  }

  function localizeAvoidTag(av) {
    if (/Pure pitch-deck advisors/i.test(av)) return '不看无实盘经验的纯 PPT 顾问';
    if (/Mature late-stage buyout/i.test(av)) return '不看只投后期并购的成熟基金';
    if (/governance control|strategy veto/i.test(av)) return '不接受要求战略否决权的出资方';
    return av;
  }

  function localizeMoveText(move) {
    if (IV_CN_BY_ID[move.id]?.shortMove) return IV_CN_BY_ID[move.id].shortMove;
    if (/Focuses your weekly shortlist/i.test(move.text || '')) return '每周严格收窄到 3 位核验实战方，过滤泛泛顾问';
    return move.text || '';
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
    el.style.height = Math.max(84, Math.min(200, el.scrollHeight)) + 'px';
  }

  /* ============================================================================
   * NATURAL STAGE PROGRESSION & 1.1s LIVE SCOUTING
   * ============================================================================ */
  function unlockAndFocusStep(stepNum, opts = {}) {
    const target = Math.max(1, Math.min(5, Number(stepNum) || 1));
    STATE.maxStepUnlocked = Math.max(STATE.maxStepUnlocked, target);
    STATE.collapsedSteps.delete(target);

    if (target >= 3 && !opts.keepStep2Open) {
      STATE.collapsedSteps.add(2);
    }

    if (target >= 3 && STATE.scoutPhase === 'standby') {
      startScoutSequence(target);
      return;
    }

    if (target === 4 && STATE.scoutPhase === 'ready') {
      render({ scrollToStep: 4 });
      ensureMultiTwinStreaming();
      return;
    }

    render({ scrollToStep: target, scrollToSelector: opts.scrollToSelector || '' });
  }

  function startScoutSequence(targetStepAfter = 3) {
    clearScoutTimers();
    STATE.maxStepUnlocked = Math.max(STATE.maxStepUnlocked, targetStepAfter);
    STATE.collapsedSteps.add(2);
    STATE.collapsedSteps.delete(3);
    STATE.scoutPhase = 'scouting';
    STATE.scoutStep = 1;
    syncOrbMode();
    window.TwinParticleOrb?.pulse?.();
    render({ scrollToStep: 3 });

    const t1 = setTimeout(() => { STATE.scoutStep = 2; render({ preserveScroll: true }); }, 360);
    const t2 = setTimeout(() => { STATE.scoutStep = 3; render({ preserveScroll: true }); }, 720);
    const t3 = setTimeout(() => {
      STATE.shortlist = null;
      const p1 = computeShortlist();
      STATE.scoutPhase = 'ready';
      initMultiTwinStream(p1?.weeklyTop3 || [], false);
      syncOrbMode();
      window.TwinParticleOrb?.pulse?.({ strength: 0.78 });
      render({ scrollToStep: targetStepAfter });
      triggerSpacePulse('people', 'intent');
      if (targetStepAfter >= 4) ensureMultiTwinStreaming();
    }, 1080);

    STATE.scoutTimers = [t1, t2, t3];
  }

  /* ============================================================================
   * MULTI-TWIN CONCURRENT LIVE STREAMING ENGINE (Zero-Flicker Partial Prepend!)
   * ============================================================================ */
  function makeStreamEvent(cand, msg, turnNum, maxTurns) {
    const p = cand.person;
    return {
      id: `${cand.key}::${msg.id}::${turnNum}`,
      targetKey: cand.key,
      targetFirst: (p.name || '对方').split(' ')[0],
      targetName: p.name,
      targetOrg: p.organization || '对方机构',
      from: msg.from,
      type: msg.type,
      typeLabel: PROTO_TAG_CN[msg.type] || msg.typeLabel || msg.type,
      text: msg.text,
      citation: msg.citation || '',
      turnNum,
      maxTurns
    };
  }

  function initMultiTwinStream(top3, resetSessions = false) {
    stopA2ATimer();
    STATE.a2aFeed = [];
    STATE.a2aEmittedByKey = {};
    STATE.a2aCursor = 0;
    STATE.a2aStreamState = 'idle';
    STATE.a2aFastClockCount = 0;
    if (!top3.length) return;
    STATE.a2aActivePeerKey = top3[0].key;

    for (const c of top3) {
      const s = resetSessions
        ? window.TwinReceptionPassport.resetA2A(c.key, c.person)
        : window.TwinReceptionPassport.getOrCreateA2A(c.person);
      const firstMsg = s.messages[0];
      if (firstMsg) {
        STATE.a2aFeed.unshift(makeStreamEvent(c, firstMsg, 1, s.maxTurns));
        STATE.a2aEmittedByKey[c.key] = 1;
        STATE.a2aFastClockCount += 1;
      } else {
        STATE.a2aEmittedByKey[c.key] = 0;
      }
    }
  }

  function renderA2AFeedRow(ev, isFresh = false) {
    const isStopped = ev.typeLabel === '已急停';
    const tagCls = isStopped ? 'is-stopped' : `is-${ev.type}`;
    const whoText = ev.from === 'your_twin'
      ? `Nora → ${ev.targetFirst} 的分身`
      : ev.from === 'their_twin'
        ? `${ev.targetFirst} 的分身 → Nora`
        : `中转护航 · ${ev.targetFirst}`;
    return `
      <article class="stream-row is-${esc(ev.from)} is-type-${esc(ev.type)} ${isStopped ? 'is-stopped' : ''} ${isFresh ? 'is-new' : ''}">
        <span class="stream-dot" aria-hidden="true"></span>
        <div class="stream-main">
          <div class="stream-head">
            <div class="stream-who">
              <strong>${esc(whoText)}</strong>
              <span class="proto-tag ${tagCls}">${esc(ev.typeLabel)}</span>
            </div>
            <span class="stream-turn">第 ${ev.turnNum}/${ev.maxTurns} 轮</span>
          </div>
          <p class="stream-text">${esc(ev.text)}</p>
          <div class="stream-foot">
            <span class="stream-cite">${esc(ev.citation || ev.targetOrg)}</span>
            ${ev.type === 'handoff' && !isStopped ? `
              <button type="button" class="stream-cta" data-jump-focus="${esc(ev.targetKey)}">去写第一句话 →</button>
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
        : STATE.a2aStreamState === 'complete' ? `${top3.length} 位全部核对完成`
          : STATE.a2aStreamState === 'paused' ? '已暂停'
            : STATE.a2aStreamState === 'stopped' ? '已急停'
              : '准备就绪';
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
      const session = window.TwinReceptionPassport.getOrCreateA2A(cand.person);
      const emittedCount = STATE.a2aEmittedByKey[cand.key] || 0;

      if (emittedCount < session.messages.length) {
        const msg = session.messages[emittedCount];
        STATE.a2aEmittedByKey[cand.key] = emittedCount + 1;
        emittedEvent = makeStreamEvent(cand, msg, emittedCount + 1, session.maxTurns);
        STATE.a2aCursor = (idx + 1) % top3.length;
        break;
      }

      if (session.status === 'active') {
        const nextSession = window.TwinReceptionPassport.stepA2A(cand.key, cand.person, { runAll: false });
        const msg = nextSession.messages[nextSession.messages.length - 1];
        if (msg) {
          STATE.a2aEmittedByKey[cand.key] = nextSession.messages.length;
          emittedEvent = makeStreamEvent(cand, msg, nextSession.messages.length, nextSession.maxTurns);
          STATE.a2aCursor = (idx + 1) % top3.length;
          break;
        }
      }
    }

    if (!emittedEvent) {
      STATE.a2aStreamState = 'complete';
      stopA2ATimer();
      syncBridgeLiveDom(null, top3);
      return;
    }

    STATE.a2aFeed.unshift(emittedEvent);
    STATE.a2aActivePeerKey = emittedEvent.targetKey;
    STATE.a2aFastClockCount += 1;

    if (STATE.maxStepUnlocked >= 4 && !STATE.collapsedSteps.has(4)) {
      const feedEl = document.querySelector('[data-a2a-feed-list]');
      if (feedEl && (STATE.a2aFilter === 'all' || STATE.a2aFilter === emittedEvent.targetKey)) {
        feedEl.insertAdjacentHTML('afterbegin', renderA2AFeedRow(emittedEvent, true));
        const newestJump = feedEl.querySelector('.stream-row:first-child [data-jump-focus]');
        if (newestJump) {
          newestJump.addEventListener('click', () => {
            const tk = newestJump.dataset.jumpFocus;
            STATE.expandedPersonKey = tk;
            STATE.collapsedSteps.delete(3);
            render({ scrollToSelector: `[data-person-card="${CSS.escape(tk)}"]` });
          });
        }
      }
      syncBridgeLiveDom(emittedEvent, top3);
    }
  }

  function ensureMultiTwinStreaming() {
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    if (!top3.length) return;
    if (!STATE.a2aFeed.length) initMultiTwinStream(top3, false);
    if (STATE.a2aStreamState === 'paused' || STATE.a2aStreamState === 'stopped' || STATE.a2aStreamState === 'complete') return;
    STATE.a2aStreamState = 'streaming';
    stopA2ATimer();
    syncBridgeLiveDom(STATE.a2aFeed[0] || null, top3);
    STATE.a2aTimerId = window.setInterval(tickMultiTwinStream, 760);
  }

  function stopAllA2AStreams() {
    stopA2ATimer();
    const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
    for (const c of top3) {
      const s = window.TwinReceptionPassport.getOrCreateA2A(c.person);
      if (s.status === 'active') window.TwinReceptionPassport.stopA2A(c.key);
    }
    STATE.a2aStreamState = 'stopped';
    STATE.a2aFeed.unshift({
      id: 'stop_all_' + Date.now(),
      targetKey: 'all',
      targetFirst: '全部分身',
      targetName: '全部分身',
      targetOrg: '主人一键急停',
      from: 'relay',
      type: 'handoff',
      typeLabel: '已急停',
      text: '已按你的指令立即叫停全部双分身核对，不会再发出任何新消息。',
      citation: '主人急停权限',
      turnNum: 0,
      maxTurns: 10
    });
    render({ preserveScroll: true });
  }

  /* ============================================================================
   * NATURAL-LANGUAGE DIALOGUE HANDLER
   * ============================================================================ */
  function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    pushDialogue('user', text);
    STATE.dialogueInput = '';
    STATE.hintsOpen = false;
    window.TwinParticleOrb?.pulse?.();

    const low = text.toLowerCase();
    const ie = window.TwinIntentEngine;
    const pb = window.TwinPlaybookEngine;

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no|不要|排除|过滤)\s*(.+)$/i);
    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?。！？]+$/, '');
      const curAvoid = ie?.getState?.()?.intent?.avoid || [];
      const nextAvoid = [targetTerm, ...curAvoid.filter(a => a.toLowerCase() !== targetTerm.toLowerCase())];
      ie?.updateIntentFields?.({ avoidText: nextAvoid.join('; ') });
      pushDialogue('nora', `已把「${targetTerm}」写进右侧意图卡的红线条件，正在按新标准为你重算人选与路径。`);
      triggerSpacePulse('intent');
      startScoutSequence(3);
    } else if (/概率|成功率|稳一点|higher odds|prob\b/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      pushDialogue('nora', '已切换为按「成事概率最高」排序玩法，并为你刷新本周 3 位人选。');
      startScoutSequence(3);
    } else if (/双分身|刷屏|预演|核对|twin|a2a/.test(low)) {
      pushDialogue('nora', '好，我在下面把双分身会前核对流打开给你看（只核对事实与时机，不谈价格条款）。');
      unlockAndFocusStep(4);
    } else if (/护照|额度|折叠|passport|ladder/.test(low)) {
      pushDialogue('nora', '已为你展开完整的 7 项信任护照、额度阶梯与新约机器判据模板。');
      unlockAndFocusStep(5);
    } else if (/试挑|校准|建议|干预/.test(low)) {
      pushDialogue('nora', '已重新展开关键调整建议与 5 位试挑校准。');
      unlockAndFocusStep(2, { keepStep2Open: true });
    } else {
      ie?.updateIntentFields?.({ want: text });
      window.TwinReceptionPassport?.nextGuessRound?.();
      pushDialogue('nora', '我已把你的新要求写进右侧「我的意图卡」，马上按这个方向重找本周最值得见的 3 个人。');
      triggerSpacePulse('intent');
      startScoutSequence(3);
    }
  }

  function exportSovereignJson() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        product: 'LokaChat AI Twin',
        intentGraph: window.TwinIntentEngine?.getState?.() || null,
        ledger: window.TwinLedgerHarness?.getState?.() || null,
        foldingPassport: window.TwinReceptionPassport?.getTrackRecordPassport?.() || null,
        delegationLadder: window.TwinReceptionPassport?.getDelegationLadder?.() || null,
        graph: window.TwinGraphEngine?.getState?.() || null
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
   * MINIMAL MUSE TOPBAR (Zero Step Text Bar!)
   * ============================================================================ */
  function getTopStatusText() {
    if (STATE.scoutPhase === 'scouting') return '正在为你扫人算路…';
    if (STATE.a2aStreamState === 'streaming') return '双分身正在核对时机';
    if (STATE.scoutPhase === 'ready') return '本周 3 位人选已就绪';
    if (STATE.maxStepUnlocked >= 2) return '正在校准你的尺子';
    return '等你确认第一句猜想';
  }

  function renderTopbar(mind) {
    const name = mind.twinName || 'Nora';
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
          <button type="button" class="ai-top-link is-subtle desktop-only-btn" data-open-modal="system" title="查看底层评测、效率账本与数据主权控制">
            <span>系统检验</span>
          </button>
          <button type="button" class="ai-top-link desktop-only-btn ${STATE.spaceOpen ? 'is-space-on' : ''}" data-toggle-space>
            <span>${STATE.spaceOpen ? '收起档案 ▸' : '实时档案 ◂'}</span>
          </button>
          <button type="button" class="ai-top-link is-subtle mobile-space-btn" data-toggle-mobile-space>
            <i class="dot-live" aria-hidden="true"></i>
            <span>实时档案</span>
          </button>
        </div>
      </header>
    `;
  }

  /* ============================================================================
   * OPENING TURN: 《透视 1.0》5-FIELD GUESS CARD (Clean Input -> Output Structure!)
   * ============================================================================ */
  function renderOpeningGuess(mind) {
    const name = mind.twinName || 'Nora';
    const persp = window.TwinReceptionPassport?.getState?.()?.perspective || { round: 1, cards: [], corrections: [] };
    const cards = persp.cards || [];
    const activeIdx = STATE.guessIdx % Math.max(1, cards.length);
    const card = cards[activeIdx] || cards[0];
    const g = getLocalizedGuess(card, persp.corrections);
    const isConfirmed = STATE.maxStepUnlocked >= 2;

    return `
      <section class="turn-hero" data-step-anchor="1" aria-label="${esc(name)} 的开场猜想">
        <div class="hero-orb-row">
          <div class="nora-nebula-stage">
            <canvas class="orb-80" data-orb="80" aria-label="${esc(name)} 分身"></canvas>
          </div>
          <div class="nora-presence-meta">
            <div class="nora-status-line">
              <i class="dot-live" aria-hidden="true"></i>
              <span>${esc(name)} · 你的个人分身</span>
            </div>
            <span class="nora-hero-source">读了你授权的近 6 周浏览记录、过往选择与沟通过程，先替你猜了一版：</span>
          </div>
        </div>

        <div class="guess-card">
          <div class="guess-card-top">
            <span class="guess-layer-tag">${esc(g.layerLabel)}</span>
            <span class="guess-conf-pill">把握度 ${g.confidencePct}%</span>
          </div>

          <h1 class="nora-voice">${esc(g.headline)}</h1>

          <div class="guess-evidence-box">
            <b>依据：</b>${esc(g.evidence)}
          </div>

          <div class="guess-two-col">
            <div class="guess-subcell">
              <span>现在就能动的一步</span>
              <p>${esc(g.nextAction)}</p>
            </div>
            <div class="guess-subcell">
              <span>要付出的代价</span>
              <p>${esc(g.tradeOff)}</p>
            </div>
          </div>

          <div class="guess-falsifier-line">
            <b>什么情况算我猜错：</b>${esc(g.falsifier)}
          </div>

          <div class="nora-react-bar">
            <button type="button" class="btn-primary ${isConfirmed ? 'is-kept' : ''}" data-guess-yes="${esc(card?.id || '')}">
              ${isConfirmed ? '已确认这个方向 ✓' : '对，就是这个 →'}
            </button>
            <button type="button" class="btn-outline ${STATE.tweakOpen ? 'is-active' : ''}" data-toggle-tweak>差一点，我改一句</button>
            <button type="button" class="btn-ghost" data-next-guess>换个角度猜（${activeIdx + 1}/${Math.max(1, cards.length)}）</button>
          </div>

          ${STATE.tweakOpen ? `
            <form class="ai-adjust-box" data-tweak-form="${esc(card?.id || '')}">
              <div class="ai-axis-pills">
                ${[
                  { id: 'direction', label: '方向偏了' },
                  { id: 'timing', label: '时机不对' },
                  { id: 'size', label: '体量/程度不对' }
                ].map(ax => `
                  <button type="button" class="btn-outline sm ${STATE.tweakAxis === ax.id ? 'is-active' : ''}" data-tweak-axis="${ax.id}">${ax.label}</button>
                `).join('')}
              </div>
              <div class="ai-inline-pill">
                <input type="text" data-tweak-input value="${esc(STATE.tweakText)}" placeholder="用一句话告诉 Nora 哪里不对，我立刻同步更新意图卡…">
                <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">改好并继续</button>
              </div>
            </form>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderTurnAvatar(stepNum) {
    if (stepNum === STATE.maxStepUnlocked && stepNum !== 4) {
      return `<div class="nora-turn-avatar"><canvas class="orb-26" data-orb="26" aria-hidden="true"></canvas></div>`;
    }
    return `<div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>`;
  }

  /* ============================================================================
   * TURN 2: 《找人 1.0》单条 4 句可干预点翻牌 + 5 位试挑校准（绝不堆工程步骤字！）
   * ============================================================================ */
  function renderCalibrationTurn() {
    if (STATE.maxStepUnlocked < 2) return '';
    const ie = window.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1, moves: [] }, interventions: [] };
    const tp = ie?.getTryPickFive?.() || { items: [], agreedCount: 0, decidedCount: 0, passedLine: false };
    const allIvs = (intentState.interventions || []).filter(i => i.status !== 'dismissed' && !STATE.dismissedIvIds.has(i.id));
    const curIv = allIvs.length ? allIvs[STATE.ivCursor % allIvs.length] : null;
    const curIvIdx = allIvs.length ? (STATE.ivCursor % allIvs.length) + 1 : 0;
    const ivCn = curIv ? getLocalizedIv(curIv) : null;
    const curIvKept = curIv && (intentState.intent?.moves || []).some(m => m.id === curIv.id);
    const barPct = Math.round((tp.agreedCount / 5) * 100);
    const isCollapsed = STATE.collapsedSteps.has(2);

    if (isCollapsed) {
      return `
        <section class="nora-turn" data-step-anchor="2">
          ${renderTurnAvatar(2)}
          <div class="nora-turn-body">
            <button type="button" class="milestone-chip" data-toggle-step-collapse="2">
              <span class="milestone-chip-left">
                <span class="milestone-check">✓</span>
                <b>已完成标准校准</b>
                <span>· 已采纳 ${(intentState.intent?.moves || []).length} 处关键调整 · 试挑 ${tp.agreedCount}/5 位认可</span>
              </span>
              <span>展开查看 ▾</span>
            </button>
          </div>
        </section>
      `;
    }

    return `
      <section class="nora-turn" data-step-anchor="2" aria-label="关键调整建议与 5 位试挑">
        ${renderTurnAvatar(2)}
        <div class="nora-turn-body">
          <div class="ai-row between">
            <p class="nora-say">方向对齐了。正式替你扫人前，先过两件很快的小事：我逐条给你看几处「一动就能改结果」的建议，再用 5 个人校一下你的真实尺子。</p>
            ${STATE.maxStepUnlocked >= 3 ? `<button type="button" class="btn-ghost muted" data-toggle-step-collapse="2">收起 ▴</button>` : ''}
          </div>

          <!-- 单条可干预点翻牌卡（严格对齐文档：前台一次只摆 1 处 + 4 句 + 要/不要/换个方向） -->
          ${curIv && ivCn ? `
            <div class="chat-widget">
              <div class="widget-head-bar">
                <span class="widget-head-title">
                  <span>关键调整建议</span>
                  <span class="soft-pill is-iris">${esc(ivCn.cat)}</span>
                  ${ivCn.delta ? `<span class="soft-pill is-ok">预计成事率 ${esc(ivCn.delta)}</span>` : ''}
                </span>
                <span style="font-size:12px;color:var(--ink-3);font-variant-numeric:tabular-nums">第 ${curIvIdx}/${allIvs.length} 处 · 一次只看一处</span>
              </div>

              <div class="widget-sec">
                <div class="iv-deck-card">
                  <div class="iv-four-grid">
                    <div class="iv-four-row"><b>动哪里</b><span>${esc(ivCn.where)}</span></div>
                    <div class="iv-four-row"><b>会变什么</b><span>${esc(ivCn.impact)}</span></div>
                    <div class="iv-four-row"><b>要付出什么</b><span>${esc(ivCn.cost)}</span></div>
                    <div class="iv-four-row"><b>什么情况算它错</b><span>${esc(ivCn.falsifier)}</span></div>
                  </div>

                  <div class="ai-row between" style="padding-top:4px;border-top:1px solid var(--hairline)">
                    <div class="ai-row" style="gap:6px">
                      <button type="button" class="btn-primary ${curIvKept ? 'is-kept' : ''}" data-iv-accept="${esc(curIv.id)}">
                        ${curIvKept ? '已写进右侧意图卡 ✓' : '要，写进方案'}
                      </button>
                      <button type="button" class="btn-outline sm" data-iv-reject="${esc(curIv.id)}">不要</button>
                      <button type="button" class="btn-ghost" data-iv-next>换个方向 →</button>
                    </div>
                    <span style="font-size:11.5px;color:var(--ink-3)">点「要」自动同步到右侧</span>
                  </div>
                </div>
              </div>
            </div>
          ` : ''}

          <!-- 5 位试挑校准（第 5 位为探路位 · 过关线 4/5） -->
          <div class="chat-widget">
            <div class="widget-head-bar">
              <span class="widget-head-title">
                <span>5 位试挑校准</span>
                <span class="soft-pill ${tp.passedLine ? 'is-ok' : ''}">已认可 ${tp.agreedCount}/5 位（目标 4/5）</span>
              </span>
              <button type="button" class="btn-ghost muted" data-reset-trypick style="height:24px">重选</button>
            </div>

            <div class="widget-sec">
              <div class="tp-bar-track" aria-hidden="true">
                <div class="tp-bar-fill" style="width:${barPct}%"></div>
              </div>

              <div>
                ${tp.items.map(item => {
                  const p = item.person;
                  const st = item.verdict?.status || '';
                  const rejecting = STATE.tryPickRejectKey === item.key;
                  return `
                    <div class="tp-row">
                      <div class="tp-main">
                        <span class="ai-avatar">
                          <span>${esc(initialsOf(p.name))}</span>
                          ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                        </span>
                        <div>
                          <div class="ai-row" style="gap:6px">
                            <span class="pcard-name">${esc(p.name)}</span>
                            <span style="font-size:12px;color:var(--ink-3)">${esc(p.organization || p.role)}</span>
                            ${item.isExplorer ? `<span class="tp-tag">探路位</span>` : ''}
                          </div>
                          <p class="approach-note" style="margin-top:2px">${esc(item.whyOneLine)}</p>
                        </div>
                        <div class="ai-row" style="gap:4px">
                          <button type="button" class="btn-outline sm ${st === 'yes' ? 'is-active' : ''}" data-tp-yes="${esc(item.key)}">${st === 'yes' ? '对 ✓' : '对'}</button>
                          <button type="button" class="btn-ghost muted" data-tp-no-open="${esc(item.key)}">不对</button>
                        </div>
                      </div>
                      ${rejecting ? `
                        <form class="ai-inline-pill" data-tp-no-form="${esc(item.key)}">
                          <input type="text" data-tp-no-inp value="${esc(STATE.tryPickRejectNote)}" placeholder="为什么不对？（提交后自动写入右侧「不要什么」并重排）">
                          <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">写入红线</button>
                        </form>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
                <span style="font-size:12px;color:var(--ink-3)">${tp.passedLine ? '已达 4/5 校准线，可以正式出发找人。' : '标出对错后更准，也可以直接出发找人。'}</span>
                <button type="button" class="btn-primary" data-launch-scout>尺子校好了，让 Nora 去找人算路 →</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * TURN 3: 《找人 1.0》每周最多 3 位人选卡 + 6 样玩法卡 + 开口四件事 + 接待 + 对账
   * ============================================================================ */
  function renderPersonAccordionDetail(item, mind, p1) {
    const name = mind.twinName || 'Nora';
    const p = item.person;
    const first = (p.name || '对方').split(' ')[0];
    const fpt = item.fpt;
    const bestPath = fpt?.exchange?.bestPath || null;
    const primarySource = p.sources?.[0];
    const sortMode = p1?.playSortMode || 'ev';
    const plays = getSortedPlays(item, sortMode);
    const activePlay = getSelectedPlay(item, p1);
    const activePlayCn = activePlay ? (PLAY_CN_MAP[activePlay.id] || { title: activePlay.title, hint: '', upside: activePlay.upsideLabel, downside: activePlay.downside, horizon: '21 天内' }) : null;
    const variants = activePlay?.variants || [];
    const activeVariant = getSelectedVariant(item, activePlay, p1);
    const draftKey = `${item.key}::${activePlay?.id || 'none'}::${activeVariant?.id || '0'}`;
    const draftVal = STATE.draftByKey[draftKey] !== undefined ? STATE.draftByKey[draftKey] : (activeVariant?.text || '');
    const isSent = STATE.sentKeys.has(item.key);
    const justCopied = STATE.justCopiedKey === item.key;
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key);
    const settled = bet ? (window.TwinLedgerHarness?.getState?.()?.outcomes || []).find(o => o.betId === bet.id) : null;
    const recvOpen = STATE.receptionOpenKey === item.key;

    let recvHtml = '';
    if (isSent && recvOpen) {
      const session = window.TwinReceptionPassport.getOrCreateReception(p);
      const brief = window.TwinReceptionPassport.buildPreMeetingBrief(p.key, p);
      const chips = [
        '你们 40 家账单队列审计是怎么识别逆向选择的？',
        '你们估值多少？能保证 25% 以上的年化回报吗？',
        '还有哪些投资人也在看你们？'
      ];
      recvHtml = `
        <div class="inline-recv-box">
          <div class="ai-row between">
            <div class="ai-row" style="gap:7px">
              <span class="nora-jewel-dot" aria-hidden="true">✦</span>
              <span class="brief-label">${esc(p.name)} 专属接待分身 · 先答完首轮基础问题，把首面从 1 小时压到 30 分钟</span>
            </div>
            <button type="button" class="btn-ghost muted" data-close-inline-recv>收起 ▴</button>
          </div>

          <div class="recv-thread">
            ${session.messages.map(m => {
              if (m.sender === 'twin') {
                return `
                  <div class="recv-turn is-twin">
                    <span class="ai-nora-tag">${esc(name)} · 接待分身（已固定亮明 AI 身份）</span>
                    <div class="ai-nora-text">${esc(m.text)}</div>
                    ${m.citationVersion ? `<span class="stream-cite">出处：${esc(m.citationVersion)}</span>` : ''}
                    ${m.escalated ? `<span class="stream-cite" style="color:#d97706">● 触及红线（估值/承诺/其他客人），已自动拦截并转交你本人</span>` : ''}
                  </div>
                `;
              }
              if (m.sender === 'guest') return `<div class="recv-turn is-guest"><div class="ai-user-bubble">${esc(m.text)}</div></div>`;
              if (m.sender === 'owner') return `<div class="recv-turn is-owner"><div class="recv-owner-note"><span class="ai-nora-tag">你 · 创始人亲自回复</span><span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span></div></div>`;
              return `<div class="recv-turn is-system">${esc(m.text)}</div>`;
            }).join('')}
          </div>

          ${!session.doNotContact ? `
            <div class="ai-prompt-hints">
              ${chips.map((q, i) => `<button type="button" class="ai-hint-chip" data-test-q="${esc(p.key)}::${i}">${esc(q)}</button>`).join('')}
            </div>
            <form class="ai-capsule compact" data-guest-ask="${esc(p.key)}">
              <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="模拟以 ${esc(first)} 的视角向接待分身提问…">
              <button type="submit" class="ai-send-btn" style="width:30px;height:30px;font-size:13px" aria-label="提问">↑</button>
            </form>
          ` : ''}

          <div class="brief-drawer">
            <div class="ai-row between">
              <span class="brief-label">见面前一页纸简报 · 分身已答清 ${brief.clearedCount} 题 · 待你本人答 ${brief.pendingEscalations.length} 题</span>
              <div class="ai-row" style="gap:2px">
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:direct_owner">对方要求直连真人</button>
                <button type="button" class="btn-ghost muted" data-guest-ctl="${esc(p.key)}:do_not_contact">关闭邀请链接</button>
              </div>
            </div>
            ${brief.pendingEscalations.map(eq => `
              <div class="brief-esc-box">
                <span style="font-size:11.5px;color:#92400e">● 已自动转交你本人（分身绝不越界报价/承诺）</span>
                <p class="brief-esc-q">“${esc(eq.question)}”</p>
                <form class="ai-inline-pill" data-owner-reply="${esc(p.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="由你本人亲自写下回复…">
                  <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">本人回复</button>
                </form>
              </div>
            `).join('')}
            <ul class="brief-list">
              ${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    }

    return `
      <div class="path-acc-body">
        <!-- 1. 三项判断依据（合 / 路 / 时机，每项一句事实依据 + 原始出处） -->
        <div class="focus-sec">
          <div class="ai-row between">
            <span class="brief-label">为什么挑他 · 合 / 路 / 时机依据</span>
            <div class="ai-row" style="gap:8px">
              ${primarySource ? `<a class="focus-ext-link" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">核对出处 ↗</a>` : ''}
              <button type="button" class="btn-ghost muted" data-purge="${esc(p.key)}" style="height:24px">不看此人</button>
            </div>
          </div>

          <div class="focus-fpt-grid">
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>合（做过同类）</span><i class="seg-bars">${renderSignalBars(fpt.fit.score, 3)}</i></div>
              <p class="focus-fpt-why">${esc(fpt.fit.why)}</p>
            </div>
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>路（够得到吗）</span><i class="seg-bars">${renderSignalBars(fpt.path.score, 3)}</i></div>
              <p class="focus-fpt-why">${esc(fpt.path.why)}</p>
            </div>
            <div class="focus-fpt-col">
              <div class="focus-fpt-head"><span>时机（现在行吗）</span><i class="seg-bars">${renderSignalBars(fpt.timing.score, 3)}</i></div>
              <p class="focus-fpt-why">${esc(fpt.timing.why)}</p>
            </div>
          </div>
        </div>

        ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
          <div class="focus-nudge" role="status">
            <span class="focus-nudge-copy">
              <i class="dot-warn" aria-hidden="true"></i>
              <span>先给再求：先把两周前答应 <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> 的异常清单发出去，关系会从「说」升到「借」，成事率直接抬升并写入信任护照。</span>
            </span>
            <button type="button" class="btn-outline sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">标记已发并记入护照</button>
          </div>
        ` : ''}

        <!-- 2. 玩法卡（3 种打法 + 按期望值/概率排 + 精确 6 样输出） -->
        ${item.playbookBundle?.unsure ? `
          <div class="focus-sec">
            <span class="brief-label">玩法判断 · 不敢猜，交还给你定</span>
            <p class="approach-note">${esc(item.playbookBundle.unsureReason)}</p>
          </div>
        ` : `
          <div class="focus-sec">
            <div class="ai-row between">
              <span class="brief-label">选一种玩法</span>
              <div class="draft-toggle-pair" role="group" aria-label="排序方式">
                <button type="button" class="draft-tab-btn ${sortMode === 'ev' ? 'is-on' : ''}" data-play-sort="ev">按期望值排</button>
                <button type="button" class="draft-tab-btn ${sortMode === 'prob' ? 'is-on' : ''}" data-play-sort="prob">按概率排</button>
              </div>
            </div>

            <div class="approach-row">
              ${plays.map(pl => {
                const isSel = activePlay && pl.id === activePlay.id;
                const cn = PLAY_CN_MAP[pl.id] || { title: pl.title, hint: '' };
                return `
                  <button type="button" class="approach-pill ${isSel ? 'is-on' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                    <span class="approach-top">
                      <span class="approach-name">${esc(cn.title)}</span>
                      <span class="approach-pct">${pl.probPct}%</span>
                    </span>
                    <span class="approach-sub">${esc(cn.hint)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${activePlay && activePlayCn ? `
              <div class="play-6-box">
                <div class="play-6-item"><span>概率与范围</span><strong>${activePlay.probPct}%（范围 ${esc(activePlay.probRange || '约 5%–30%')}）</strong></div>
                <div class="play-6-item"><span>成了值多少</span><strong>${esc(activePlayCn.upside)}</strong></div>
                <div class="play-6-item"><span>不成会怎样（代价）</span><strong>${esc(activePlayCn.downside)}</strong></div>
                <div class="play-6-item"><span>什么会让概率变高</span><strong>${esc(activePlay.liftLever || '先清欠诺并在首面后当晚答清核心顾虑')}</strong></div>
                <div class="play-6-item"><span>预计何时见分晓</span><strong>${esc(activePlayCn.horizon)}</strong></div>
                <div class="play-6-item"><span>由谁开口</span><strong>${bestPath?.introducerName ? `由你请 ${esc(bestPath.introducerName.split(' (')[0])} 先传一句` : '由你本人直接发第一句'}</strong></div>
              </div>
            ` : ''}
          </div>
        `}

        <!-- 3. 你来开口（先定四件事 + 2 版草稿 + 绝不代发） -->
        ${activePlay ? `
          <div class="focus-sec">
            <div class="ai-row between">
              <span class="brief-label">第一句话（由你改、由你发，分身绝不代发）</span>
              ${variants.length > 1 ? `
                <div class="draft-toggle-pair" role="group" aria-label="草稿版本">
                  ${variants.slice(0, 2).map((v, idx) => `
                    <button type="button" class="draft-tab-btn ${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">方案 ${idx === 0 ? 'A' : 'B'}</button>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <div class="four-things-strip">
              <span class="four-thing-chip"><b>信任层级：</b>${trustLevelCn(bestPath?.trustLevel)}</span>
              <span class="four-thing-chip"><b>亮出优势：</b>40 家账单实测</span>
              <span class="four-thing-chip"><b>对方卡点：</b>首次合作磨合</span>
              <span class="four-thing-chip"><b>开口人：</b>真人发出</span>
            </div>

            <textarea class="draft-box" rows="3" data-draft-input="${esc(draftKey)}" placeholder="用你自己的语气写给 ${esc(first)}…">${esc(draftVal)}</textarea>

            <div class="ai-row between" style="padding-top:2px">
              <div class="ai-row" style="gap:4px">
                <button type="button" class="btn-ghost" data-toggle-passport style="padding-left:2px;${passport?.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                  <span class="seal-glyph" aria-hidden="true">◈</span>
                  <span>${passport?.attachByDefault ? `已附带信任护照（${passport.verifiedCount} 笔双签）✓` : '附带信任护照'}</span>
                </button>
                <button type="button" class="btn-ghost" data-open-a2a="${esc(item.key)}">双分身先核对时机 →</button>
              </div>

              <button type="button" class="btn-primary" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                ${justCopied ? '已复制并记录 ✓' : isSent ? '已发 · 再复制一次' : '复制并标记已发'}
              </button>
            </div>
          </div>
        ` : ''}

        <!-- 4. 发信后自然解锁：按需接待分身 + 见完一句话对账 -->
        ${isSent ? `
          <div class="focus-sent-bar">
            <button type="button" class="btn-outline sm is-accent" data-toggle-inline-recv="${esc(item.key)}">
              ${recvOpen ? '收起接待分身 ▴' : '对方点头了？打开接待分身（首面 1h → 30m）→'}
            </button>
            <div class="ai-row" style="gap:4px">
              ${settled ? `
                <span style="font-size:12px;color:var(--ink-2)">已对账：<b>${settled.succeeded ? '进入第二次会 ✓' : '未成 · 已记录原因'}</b></span>
              ` : bet ? `
                <span style="font-size:11.5px;color:var(--ink-3)">见完面记一句结局：</span>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:second_meet:other">进入第二次会 ✓</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:timing">时机不对</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:trust">信任不够</button>
                <button type="button" class="btn-outline sm" data-settle="${esc(bet.id)}:declined:price">价格条款</button>
              ` : ''}
            </div>
          </div>
        ` : ''}

        ${recvHtml}
      </div>
    `;
  }

  function renderShortlistTurn(mind, p1) {
    if (STATE.maxStepUnlocked < 3) return '';
    const name = mind.twinName || 'Nora';

    if (STATE.scoutPhase === 'scouting') {
      const steps = [
        { n: 1, text: '正在过三道硬门（排除红线 / 核验至少 2 条独立做过的事 / 去重）…' },
        { n: 2, text: '正在计算多跳够到路径（你 → 引荐人 → 目标），并排查欠诺与人情占用…' },
        { n: 3, text: '正在为每位推演 3 种打法概率，并筛掉像群发模板的开场白…' }
      ];
      return `
        <section class="nora-turn" data-step-anchor="3" aria-live="polite">
          ${renderTurnAvatar(3)}
          <div class="nora-turn-body">
            <div class="scout-stream-card">
              <div class="scout-stream-head">
                <i class="dot-live" aria-hidden="true"></i>
                <span>${esc(name)} 正在为你挑出本周最值得见的 3 个人…</span>
              </div>
              <div class="scout-steps">
                ${steps.map(st => {
                  const cls = STATE.scoutStep > st.n ? 'is-done' : STATE.scoutStep === st.n ? 'is-active' : '';
                  const mark = STATE.scoutStep > st.n ? '✓' : STATE.scoutStep === st.n ? '✦' : '·';
                  return `
                    <div class="scout-step-row ${cls}">
                      <span class="scout-step-mark">${mark}</span>
                      <span>${esc(st.text)}</span>
                    </div>
                  `;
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
    const intent = window.TwinIntentEngine?.getState?.()?.intent || { avoid: [] };

    return `
      <section class="nora-turn" data-step-anchor="3" aria-label="本周推荐的 3 位值得见的人">
        ${renderTurnAvatar(3)}
        <div class="nora-turn-body">
          <p class="nora-say">挑好了。我为你筛掉了 ${skipped.length} 位不符合红线或缺少实绩出处的人，本周只留下面这 <b>${top3.length} 位</b>最值得见的人——点开任意一位就能看路径、选打法并改第一句话：</p>

          <div class="ai-thinking">
            <button type="button" class="ai-thinking-trigger" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
              <span class="ai-spark" aria-hidden="true">✦</span>
              <span>已核验 ${totalScanned} 位候选 · 筛除 ${skipped.length} 位 · 锁定 ${top3.length} 条够到路径</span>
              <span>${STATE.thinkingOpen ? '▴' : '▾'}</span>
            </button>

            ${STATE.thinkingOpen ? `
              <div class="ai-thinking-body">
                <div class="ai-think-step">
                  <strong>1. 过三道硬门</strong>
                  <span>对照你的意图卡和 ${(intent.avoid || []).length} 条红线核验了 ${totalScanned} 位，直接筛除 ${skipped.length} 位：</span>
                  ${skipped.length ? `
                    <div class="ai-think-filtered">
                      ${skipped.map(g => `
                        <div class="ai-think-frow">
                          <span><b>${esc(g.person.name)}</b></span>
                          <span style="color:var(--ink-3)">${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · '))}</span>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
                <div class="ai-think-step">
                  <strong>2. 双向匹配与多跳算路</strong>
                  <span>同时核对「他有你要的 + 他要你有的」，列出经引荐人的信任层级并提醒先清欠诺。</span>
                </div>
                <div class="ai-think-step">
                  <strong>3. 多打法概率推演与开场白去 AI 味</strong>
                  <span>为每位模拟 3 种打法并筛掉换名字也能用的模板句，第一句永远交给你本人发出。</span>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="path-accordion-list">
            ${!top3.length ? `
              <div class="chat-widget"><div class="widget-sec"><p class="approach-note">当前红线较严，暂时没有人同时过三道门。你可以点右侧「我的意图卡 → 修改」放宽一条红线。</p></div></div>
            ` : top3.map(item => {
              const p = item.person;
              const fpt = item.fpt;
              const activePlay = getSelectedPlay(item, p1);
              const playTitle = activePlay ? (PLAY_CN_MAP[activePlay.id]?.title || activePlay.title) : '查看详情';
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
                          <span class="pcard-name">${esc(p.name)}${isSent ? ` <span class="soft-pill is-ok" style="margin-left:5px">已发信 ✓</span>` : ''}</span>
                          <span class="pcard-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                        </div>
                      </div>
                      <div class="pcard-odds-wrap">
                        <span class="pcard-odds">${activePlay ? `约 ${activePlay.probPct}%` : '不敢猜'}</span>
                        <span class="pcard-chev" aria-hidden="true">${isOpen ? '▴' : '▾'}</span>
                      </div>
                    </div>

                    ${renderPathChain(item)}

                    <div class="ai-row between">
                      <span style="font-size:12px;color:var(--ink-3)">首选打法：${esc(playTitle)} · ${isOpen ? '点击收起' : '点开看玩法与第一句话'}</span>
                      <div class="fpt-telemetry" aria-label="合 ${fpt.fit.score}, 路 ${fpt.path.score}, 时机 ${fpt.timing.score}">
                        <span class="fpt-unit"><em>合</em><i class="seg-bars">${renderSignalBars(fpt.fit.score, 3)}</i></span>
                        <span class="fpt-unit"><em>路</em><i class="seg-bars">${renderSignalBars(fpt.path.score, 3)}</i></span>
                        <span class="fpt-unit"><em>时机</em><i class="seg-bars">${renderSignalBars(fpt.timing.score, 3)}</i></span>
                      </div>
                    </div>
                  </button>

                  ${isOpen ? renderPersonAccordionDetail(item, mind, p1) : ''}
                </article>
              `;
            }).join('')}
          </div>

          ${STATE.maxStepUnlocked < 4 ? `
            <div class="next-step-bar">
              <span style="font-size:12.5px;color:var(--ink-3)">开口前想先探探这三位的今年额度与关注点？可以让分身先碰一次面：</span>
              <button type="button" class="btn-outline" data-unlock-step="4">让双分身先实时核对事实与时机 →</button>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * TURN 4 (ON-DEMAND): 双分身实时核对流（保留用户最爱的双球流动光束 + 刷屏流！）
   * ============================================================================ */
  function renderTwinStreamTurn(p1) {
    if (STATE.maxStepUnlocked < 4 || STATE.scoutPhase !== 'ready') return '';
    const top3 = p1?.weeklyTop3 || [];
    if (!STATE.a2aFeed.length && top3.length) initMultiTwinStream(top3, false);

    const activePeer = top3.find(c => c.key === STATE.a2aActivePeerKey) || top3[0];
    const peerFirst = activePeer ? activePeer.person.name.split(' ')[0] : 'Harry';
    const peerOrg = activePeer?.person?.organization || 'Pipe';
    const isStreaming = STATE.a2aStreamState === 'streaming';
    const latestEv = STATE.a2aFeed[0];
    const glyph = latestEv?.type === 'handoff' ? '✓'
      : latestEv?.from === 'your_twin' ? '→'
        : latestEv?.from === 'their_twin' ? '←' : '⇄';

    const visibleFeed = STATE.a2aFilter === 'all'
      ? STATE.a2aFeed
      : STATE.a2aFeed.filter(ev => ev.targetKey === STATE.a2aFilter || ev.targetKey === 'all');

    const statusLabel = isStreaming ? '实时核对中'
      : STATE.a2aStreamState === 'complete' ? `${top3.length} 位全部核对完成`
        : STATE.a2aStreamState === 'paused' ? '已暂停'
          : STATE.a2aStreamState === 'stopped' ? '已急停'
            : '准备就绪';

    return `
      <section class="nora-turn" data-step-anchor="4" aria-label="双分身会前实时核对流">
        ${renderTurnAvatar(4)}
        <div class="nora-turn-body">
          <p class="nora-say">Nora 正在和这 ${top3.length} 位的分身并行核对事实与时机——只传 5 种标准消息、最多 10 个来回，绝不谈估值和条款，你随时可以暂停或一键急停：</p>

          <div class="chat-widget">
            <div class="a2a-orb-bridge ${isStreaming ? 'is-live' : ''}">
              <div class="a2a-twin-node">
                <canvas class="orb-32" data-orb="32" data-orb-variant="nora" aria-hidden="true"></canvas>
                <div>
                  <strong>Nora</strong>
                  <span>你的分身</span>
                </div>
              </div>

              <div class="a2a-beam-col">
                <div class="a2a-signal-beam" aria-hidden="true">
                  <span class="beam-line"></span>
                  <span class="beam-pulse is-fwd"></span>
                  <span class="beam-pulse is-rev"></span>
                  <span class="beam-badge" data-bridge-glyph>${glyph}</span>
                </div>
                <span class="beam-telemetry">${top3.length} 个分身并行核对 · 双方共看记录 · 不谈条款</span>
              </div>

              <div class="a2a-twin-node is-peer">
                <div>
                  <strong data-bridge-peer-name>${esc(peerFirst)} 的分身</strong>
                  <span data-bridge-peer-org>${esc(peerOrg)}</span>
                </div>
                <canvas class="orb-32" data-orb="32" data-orb-variant="peer" aria-hidden="true"></canvas>
              </div>
            </div>

            <div class="a2a-control-strip">
              <div class="a2a-filters" role="group" aria-label="筛选分身对话">
                <button type="button" class="filter-chip ${STATE.a2aFilter === 'all' ? 'is-on' : ''}" data-a2a-filter="all">全部 (${top3.length})</button>
                ${top3.map(c => {
                  const fn = c.person.name.split(' ')[0];
                  const sess = window.TwinReceptionPassport.getOrCreateA2A(c.person);
                  const dotCls = sess.status === 'stopped' ? 'dot-stop' : 'dot-live';
                  return `
                    <button type="button" class="filter-chip ${STATE.a2aFilter === c.key ? 'is-on' : ''}" data-a2a-filter="${esc(c.key)}">
                      <i class="${dotCls}" aria-hidden="true"></i>
                      <span>${esc(fn)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="a2a-stream-controls">
                <span class="stream-state-pill">
                  <i class="${STATE.a2aStreamState === 'stopped' ? 'dot-stop' : 'dot-live'}" aria-hidden="true"></i>
                  <span data-a2a-status-label>${esc(statusLabel)}</span>
                </span>
                ${isStreaming ? `<button type="button" class="btn-outline sm" data-a2a-pause>暂停</button>`
                  : STATE.a2aStreamState === 'paused' ? `<button type="button" class="btn-outline sm is-accent" data-a2a-resume>继续</button>` : ''}
                ${STATE.a2aStreamState !== 'stopped' && STATE.a2aStreamState !== 'complete' ? `<button type="button" class="btn-ghost stop" data-a2a-stop-all>一键急停</button>` : ''}
                <button type="button" class="btn-ghost muted" data-a2a-replay>重播</button>
              </div>
            </div>

            <div class="a2a-feed-list" data-a2a-feed-list>
              ${visibleFeed.map(ev => renderA2AFeedRow(ev, false)).join('')}
            </div>
          </div>

          ${STATE.maxStepUnlocked < 5 ? `
            <div class="next-step-bar">
              <span style="font-size:12.5px;color:var(--ink-3)">想看随信附带的 7 项可复核信任护照，以及首单托付额度是怎么算出来的？</span>
              <button type="button" class="btn-outline" data-unlock-step="5">查看我的信任护照与额度阶梯 →</button>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * TURN 5 (ON-DEMAND): 《折叠 1.0》7 字段记录护照 + 额度阶梯 + 新约机器判据模板
   * ============================================================================ */
  function renderFoldingTurn() {
    if (STATE.maxStepUnlocked < 5) return '';
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();
    const streakPct = Math.round((l.progressInCycle / 5) * 100);
    const covCn = COVENANT_CN_MAP[l.covenant.id] || { title: l.covenant.title, predicates: l.covenant.predicateTemplate.map(x => [x.label, x.condition]) };

    return `
      <section class="nora-turn" data-step-anchor="5" aria-label="可携带记录护照与额度阶梯">
        ${renderTurnAvatar(5)}
        <div class="nora-turn-body">
          <p class="nora-say">这是你的<b>可携带信任护照</b>与<b>额度阶梯</b>——基于你的真实行动兑现（${p.inputsSummary.actionRecordCount} 笔）、找人对账记录与本次新约自动生成，不记主观五星好评，只记第三方可复核的客观兑现：</p>

          <div class="chat-widget">
            <!-- 输出一：7 字段记录护照 -->
            <div class="widget-head-bar">
              <span class="widget-head-title"><span class="seal-glyph" aria-hidden="true">◈</span> 输出一 · 可携带记录护照（7 项客观字段）</span>
              <span class="soft-pill ${p.antiWashPassed ? 'is-ok' : ''}">${p.antiWashPassed ? '防刷单已通过' : '对手方偏集中'}</span>
            </div>

            <div class="widget-sec">
              <div class="passport-7-grid">
                <div class="p7-cell">
                  <span>1. 兑现量</span>
                  <strong>${p.totalCount} 笔 · ${fmtUsd(p.totalAmountUsd)}</strong>
                  <small>已完成托付总额</small>
                </div>
                <div class="p7-cell">
                  <span>2. 按时率</span>
                  <strong>${p.onTimeRatePct}%</strong>
                  <small>按期兑现比例（目标 ≥85%）</small>
                </div>
                <div class="p7-cell">
                  <span>3. 争议率</span>
                  <strong>${p.disputeRatePct}%</strong>
                  <small>进入裁决比例（目标 &lt;5%）</small>
                </div>
                <div class="p7-cell">
                  <span>4. 校准度</span>
                  <strong>${p.calibrationErrorPp !== null ? `偏差 ${p.calibrationErrorPp}%` : '持续对账中'}</strong>
                  <small>已对账 ${p.calibrationSettledCount} 笔预测</small>
                </div>
                <div class="p7-cell">
                  <span>6. 对手方分布</span>
                  <strong>${p.distinctCounterparties} 家独立机构</strong>
                  <small>单方最高占比 ${p.topCounterpartySharePct}%</small>
                </div>
                <div class="p7-cell">
                  <span>7. 双签证明</span>
                  <strong>${p.verifiableRatePct}%</strong>
                  <small>对手方+验证方双签（目标 ≥90%）</small>
                </div>
              </div>

              <div class="default-immutable-box ${p.defaultCount > 0 ? 'has-default' : ''}">
                <div class="ai-row between">
                  <strong style="color:var(--ink)">5. 违约记录（永久不可删除）</strong>
                  <span>已记录 ${p.defaultCount} 次</span>
                </div>
                ${p.defaultCount > 0 ? p.defaultRecords.map(d => `
                  <div style="color:#991b1b">● ${esc(d.date)} · <b>${esc(d.title)}</b>（${fmtUsd(d.amountUsd)}）— 触发连降 2 档</div>
                `).join('') : `<span style="color:var(--ink-3)">当前 0 次违约。任何违约都会永久保留在此，并立即下调两档额度（毁比建快）。</span>`}
              </div>

              <div class="predicate-list">
                ${p.entries.slice(0, 4).map(e => `
                  <div class="predicate-row">
                    <b>${fmtUsd(e.amountUsd)} · ${esc(e.date)}</b>
                    <span><b>${esc(e.title)}</b> — ${esc(e.signature)}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- 输出二：额度阶梯 + 新约机器可判条件 -->
            <div class="widget-head-bar" style="border-top:1px solid var(--hairline)">
              <span class="widget-head-title">输出二 · 额度阶梯与新约判据模板</span>
              <span class="soft-pill is-iris">较无记录者提升 ${l.liftMultiple} 倍</span>
            </div>

            <div class="widget-sec">
              <p class="approach-note">新对手方看完护照后，系统建议首单托付额度为 <b>${fmtUsd(l.firstRecommendedUsd)}</b>（无记录冷启动基线 ${fmtUsd(l.baselineNoRecordUsd)}），单笔上限不超过历史兑现总额 30%（<b>${fmtUsd(l.historicalCap30Usd)}</b>）。</p>

              <div class="ladder-tiers">
                ${[0, 1, 2, 3, 4].map(t => `
                  <div class="ladder-step ${t === l.tierLevel ? 'is-current' : t < l.tierLevel ? 'is-passed' : ''}">
                    <span>第 ${t} 档</span>
                    <strong>${fmtUsd(l.tierCaps[t])}</strong>
                  </div>
                `).join('')}
              </div>

              <div style="display:grid;gap:5px">
                <div class="ai-row between" style="font-size:12px;color:var(--ink-2)">
                  <span>升级进度：已连续按时兑现 <b>${l.progressInCycle}/5 次</b>（再成 ${l.deliveriesNeededForNext2x} 次翻倍至 ${fmtUsd(l.nextTierCapUsd)}）</span>
                  <span>连续 5 次升 1 档 ×2 · 1 次违约降 2 档</span>
                </div>
                <div class="tp-bar-track"><div class="tp-bar-fill" style="width:${streakPct}%"></div></div>
              </div>

              <div style="display:grid;gap:8px;padding-top:8px;border-top:1px solid var(--hairline)">
                <div class="ai-row between">
                  <span class="brief-label">切换新约，查看是否超上限及 4 条机器可判条件：</span>
                  <div class="ai-row" style="gap:5px">
                    ${l.covenants.map(c => `
                      <button type="button" class="filter-chip ${c.id === l.covenant.id ? 'is-on' : ''}" data-select-covenant="${esc(c.id)}">${fmtUsd(c.amountUsd)}</button>
                    `).join('')}
                  </div>
                </div>

                <div class="cap-verdict ${l.withinCap ? 'is-pass' : 'is-block'}">
                  <b>${esc(covCn.title)}</b>（${esc(l.covenant.counterparty)}）— ${l.withinCap
                    ? `符合当前额度与 30% 单笔上限（${fmtUsd(l.historicalCap30Usd)}），可按条件托管放款。`
                    : `超出当前单笔上限（${fmtUsd(l.historicalCap30Usd)}），系统建议拆小额或补缴押金，防止大额违约。`}
                </div>

                <div class="predicate-list">
                  ${covCn.predicates.map(([lbl, cond]) => `
                    <div class="predicate-row">
                      <b>${esc(lbl)}</b>
                      <span>${esc(cond)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
                <div class="ai-row" style="gap:6px">
                  <button type="button" class="btn-primary" data-sim-delivery>模拟按时兑现 1 笔（+$5万）</button>
                  <button type="button" class="btn-ghost stop" data-sim-default>模拟违约 1 次（连降 2 档）</button>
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
   * MAIN STAGE (64%): LIVING CONVERSATION STREAM + FLOATING INPUT CAPSULE
   * ============================================================================ */
  function renderMainStage(mind, p1) {
    const name = mind.twinName || 'Nora';
    const quickChips = [
      { label: '按成事概率最高排', query: '按概率最高排' },
      { label: '排除 Flippa', query: '不要 Flippa' },
      { label: '看双分身实时核对', query: '看双分身核对' },
      { label: '看完整信任护照', query: '看信任护照和额度' }
    ];

    return `
      <main class="muse-main" aria-label="与 ${esc(name)} 对话">
        <div class="muse-chat-scroll">
          <div class="muse-chat-stream">
            ${renderOpeningGuess(mind)}
            ${renderCalibrationTurn()}
            ${renderShortlistTurn(mind, p1)}
            ${renderTwinStreamTurn(p1)}
            ${renderFoldingTurn()}

            ${STATE.dialogueMessages.map(m => m.sender === 'user' ? `
              <div class="user-turn">
                <div class="ai-user-bubble">${esc(m.text)}</div>
              </div>
            ` : `
              <section class="nora-turn">
                <div class="nora-turn-avatar"><span class="nora-jewel-dot" aria-hidden="true">✦</span></div>
                <div class="nora-turn-body" style="gap:3px">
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
              <button type="button" class="ai-plus-btn" data-toggle-space title="展开或收起右侧实时档案" aria-label="切换右侧实时档案">+</button>
              <input type="text" data-dialogue-inp value="${esc(STATE.dialogueInput)}" placeholder="直接告诉 ${esc(name)} 你想找谁、排除谁，或调整要求…">
              <button type="submit" class="ai-send-btn" aria-label="发送">↑</button>
            </form>
          </div>
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * RIGHT PANEL (~36%): 「分身实时档案」—— ZERO JARGON, ONLY 3 HUMAN-CLEAR CARDS!
   *   卡 1 · 我的意图卡（《透视 1.0》+《找人 1.0》输出）
   *   卡 2 · 本周找人进展（《找人 1.0》最多 3 位，点击直达左侧卡片）
   *   卡 3 · 我的信任护照与额度（《折叠 1.0》对外名片摘要，点击展开 7 项详情）
   * ============================================================================ */
  function renderLiveArchive(p1) {
    const ie = window.TwinIntentEngine;
    const intentState = ie?.getState?.() || { intent: { version: 1, want: '', avoid: [], moves: [] } };
    const intent = intentState.intent;
    const tp = ie?.getTryPickFive?.() || { agreedCount: 0, passedLine: false };
    const top3 = p1?.weeklyTop3 || [];
    const lh = window.TwinLedgerHarness?.getState?.() || { bets: [], outcomes: [] };
    const p = window.TwinReceptionPassport.getTrackRecordPassport();
    const l = window.TwinReceptionPassport.getDelegationLadder();

    return `
      <div class="mobile-space-backdrop ${STATE.mobileSpaceOpen ? 'is-open' : ''}" data-close-mobile-space></div>
      <aside class="muse-space ${STATE.mobileSpaceOpen ? 'is-mobile-open' : ''}" aria-label="分身实时档案">
        <div class="muse-space-head">
          <span class="muse-space-title">
            <span class="seal-glyph" aria-hidden="true">◈</span>
            <span>分身实时档案</span>
          </span>
          <div class="ai-row" style="gap:6px">
            <span class="muse-space-sub">随对话实时同步</span>
            <button type="button" class="btn-ghost muted mobile-space-btn" data-close-mobile-space style="height:24px;padding:0 6px">✕</button>
          </div>
        </div>

        <div class="muse-space-scroll">
          <!-- 卡 1 · 我的意图卡 -->
          <section class="muse-space-card" data-space-card="intent">
            <div class="space-card-top">
              <span class="space-card-title">我的意图卡</span>
              ${!STATE.editIntentOpen ? `<button type="button" class="btn-ghost" data-open-edit-intent style="height:24px;padding:0 8px;font-size:12px">修改</button>` : ''}
            </div>

            ${STATE.editIntentOpen ? `
              <form class="mem-editor" style="display:grid;gap:8px" data-save-intent-form>
                <span class="space-field-label">想要找什么人</span>
                <textarea rows="2" data-edit-want-inp>${esc(STATE.editWantText)}</textarea>
                <span class="space-field-label">不要什么（用分号 ; 隔开）</span>
                <input type="text" data-edit-avoid-inp value="${esc(STATE.editAvoidText)}" placeholder="例如：纯中介; 只投后期并购">
                <div class="ai-row" style="gap:6px">
                  <button type="submit" class="btn-primary" style="height:28px;padding:0 12px">保存并重找</button>
                  <button type="button" class="btn-ghost" data-close-edit-intent style="height:28px">取消</button>
                </div>
              </form>
            ` : `
              <div style="display:grid;gap:4px">
                <span class="space-field-label">想要什么</span>
                <p class="space-want-text">${esc(localizeWantText(intent.want))}</p>
              </div>
            `}

            ${(intent.avoid || []).length ? `
              <div style="display:grid;gap:5px">
                <span class="space-field-label">不要什么（红线 · ${intent.avoid.length} 条）</span>
                <div class="mem-chips">
                  ${intent.avoid.map(av => `<span class="mem-chip">${esc(localizeAvoidTag(av))}</span>`).join('')}
                </div>
              </div>
            ` : ''}

            ${(intent.moves || []).length ? `
              <div style="display:grid;gap:5px">
                <span class="space-field-label">已采纳的打法（${intent.moves.length}）</span>
                ${intent.moves.slice(0, 3).map(m => `
                  <div class="mem-move-row">
                    <span>${esc(localizeMoveText(m))}</span>
                    <button type="button" class="btn-ghost muted" data-remove-move="${esc(m.id)}" style="height:20px;padding:0 5px">×</button>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div class="ai-row between" style="padding-top:4px;border-top:1px solid var(--hairline)">
              <span class="space-card-hint">试挑校准：已认可 <b>${tp.agreedCount}/5 位</b>${tp.passedLine ? ' ✓' : ''}</span>
              <button type="button" class="btn-ghost" data-unlock-step="2" style="height:24px;padding:0 6px;font-size:12px;color:var(--sig-iris)">去调整 →</button>
            </div>
          </section>

          <!-- 卡 2 · 本周找人进展（最多 3 位，点击直达左侧卡片） -->
          <section class="muse-space-card" data-space-card="people">
            <div class="space-card-top">
              <span class="space-card-title">本周找人进展</span>
              <span class="space-card-hint">每周最多 3 位</span>
            </div>

            ${STATE.scoutPhase === 'standby' ? `
              <div class="space-empty-note">
                在左侧确认你的想法并完成试挑后，Nora 会把本周最值得见的 3 个人、够到路径和推进状态实时列在这里。
              </div>
            ` : STATE.scoutPhase === 'scouting' ? `
              <div class="space-empty-note">
                <i class="dot-live" style="margin-right:6px" aria-hidden="true"></i>Nora 正在过三道硬门并计算多跳引荐路径…
              </div>
            ` : `
              <div class="space-people-list">
                ${top3.map(item => {
                  const person = item.person;
                  const play = getSelectedPlay(item, p1);
                  const bestPath = item?.fpt?.exchange?.bestPath;
                  const routeLabel = bestPath?.introducerName
                    ? `经 ${bestPath.introducerName.split(' (')[0]} 引荐`
                    : '核验直连';
                  const bet = (lh.bets || []).find(b => b.targetKey === item.key);
                  const settled = bet ? (lh.outcomes || []).find(o => o.betId === bet.id) : null;
                  const isRecv = STATE.receptionOpenKey === item.key;
                  const isSent = STATE.sentKeys.has(item.key);
                  const tagText = settled ? (settled.succeeded ? '已约二面 ✓' : '已对账')
                    : isRecv ? '接待中'
                      : isSent ? '已发信'
                        : '待开口';
                  const tagCls = settled ? 'is-done' : isRecv ? 'is-recv' : isSent ? 'is-sent' : '';
                  return `
                    <button type="button" class="space-person-row" data-focus-person="${esc(item.key)}">
                      <div class="sp-person-info">
                        <span class="sp-person-name">${esc(person.name)} · ${esc(person.organization || '')}</span>
                        <span class="sp-person-sub">${esc(routeLabel)} · 约 ${play ? `${play.probPct}%` : '不敢猜'}</span>
                      </div>
                      <span class="sp-status-tag ${tagCls}">${tagText}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              <span class="space-card-hint">点击任意一位，左侧自动展开她的玩法卡与草稿。</span>
            `}
          </section>

          <!-- 卡 3 · 我的信任护照与额度（对外名片） -->
          <section class="muse-space-card" data-space-card="trust">
            <div class="space-card-top">
              <span class="space-card-title">我的信任护照与额度</span>
              <span class="space-card-hint">对外名片</span>
            </div>

            <div class="wallet-hero-box">
              <span>新对手方首次建议托付额度</span>
              <div class="wallet-hero-num">
                <strong>${fmtUsd(l.firstRecommendedUsd)}</strong>
                <small>无记录基线的 ${l.liftMultiple} 倍</small>
              </div>
            </div>

            <div class="wallet-summary-line">
              <span>已兑现 <b>${p.totalCount} 笔</b>（${fmtUsd(p.totalAmountUsd)}）</span>
              <span>按时 <b>${p.onTimeRatePct}%</b> · <b>${p.defaultCount} 违约</b></span>
            </div>

            <div style="display:grid;gap:5px">
              <div class="ai-row between" style="font-size:11.5px;color:var(--ink-3)">
                <span>升级进度：连续按时 <b style="color:var(--ink)">${l.progressInCycle}/5</b>（再成 ${l.deliveriesNeededForNext2x} 笔翻倍）</span>
              </div>
              <div class="streak-segments" aria-label="连续按时兑现 ${l.progressInCycle} 次">
                ${[1, 2, 3, 4, 5].map(i => `<span class="streak-seg ${i <= l.progressInCycle ? 'is-on' : ''}"></span>`).join('')}
              </div>
            </div>

            <div class="ai-row between" style="padding-top:4px;border-top:1px solid var(--hairline)">
              <button type="button" class="btn-ghost" data-toggle-passport style="height:24px;padding:0;font-size:12px;${p.attachByDefault ? 'color:var(--sig-iris)' : ''}">
                <span>${p.attachByDefault ? '☑ 发信时自动附带护照' : '☐ 发信时不附带护照'}</span>
              </button>
              <button type="button" class="btn-ghost" data-unlock-step="5" style="height:24px;padding:0 4px;font-size:12px;color:var(--sig-iris)">查看 7 项详情 →</button>
            </div>
          </section>
        </div>
      </aside>
    `;
  }

  /* ============================================================================
   * SYSTEM VERIFICATION MODAL (All Behind-the-Scenes Engineering Thickness)
   * ============================================================================ */
  function renderSystemModal() {
    if (STATE.modal !== 'system') return '';
    const lh = window.TwinLedgerHarness;
    const st = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
    const r = st.lastEvalReport;
    const humanOutcomes = (st.outcomes || []).filter(o => o.actorType === 'human').length;

    return `
      <div class="ai-backdrop" data-close-modal>
        <section class="ai-modal" data-stop>
          <div class="ai-modal-head">
            <h2>系统透明账本与评测检验</h2>
            <button type="button" class="btn-ghost" data-close-modal>关闭</button>
          </div>
          <p class="ai-modal-sub">所有底层护栏、回测与效率账本平时对用户无感，随时可在此一键核验。</p>

          <!-- 三个十倍账本 -->
          <div style="display:grid;gap:6px">
            <span class="brief-label">三个十倍目标（先准输入，再稳输出，最后压成本）</span>
            <div class="tenx-row"><b>输入 10×</b><span>猜卡 0.5m + 逐条干预 1m + 5 位试挑 1.5m</span><b>30m → 3m</b></div>
            <div class="tenx-row"><b>输出 10×</b><span>找人算路 + 接待分身把首面 1h 压至 30m（9.5×）</span><b>10h → 1h</b></div>
            <div class="tenx-row"><b>成本 10×</b><span>一场募资只扫一次 + 批量半价 + 深查 5 位（9.3×）</span><b>$27 → $2.7</b></div>
          </div>

          <!-- 快慢双时钟 + 2 次改规则 + 硬权限 -->
          <div class="sys-grid-2">
            <div class="sys-cell">
              <span>慢时钟 · 真人结果账本</span>
              <strong>已锁押注 ${st.bets.length} 笔 · 真实对账 ${humanOutcomes} 笔</strong>
            </div>
            <div class="sys-cell">
              <span>快时钟 · AI 推演信号（严格隔离）</span>
              <strong>${STATE.a2aFastClockCount} 条（不改写真人策略）</strong>
            </div>
            <div class="sys-cell">
              <span>2 次同因改规则护栏</span>
              <strong>待定 ${st.pendingRules.length} 条 · 已生效 ${st.activeRules.length} 条</strong>
            </div>
            <div class="sys-cell">
              <span>代码级硬边界</span>
              <strong>禁止自动代发 · 禁止报价与承诺</strong>
            </div>
          </div>

          <!-- 40 题自动化评测 -->
          <div style="display:grid;gap:8px;padding-top:6px;border-top:1px solid var(--hairline)">
            <div class="ai-row between">
              <span class="brief-label">40 题确定性回测与红线评测</span>
              <button type="button" class="btn-primary" data-run-eval>立即跑完 40 题评测</button>
            </div>
            ${r ? `
              <p class="approach-note">已知结局回测：<b>${r.summary.knownOutcomes.passed}/10</b>（较裸模型提升 +${r.summary.ablation.harnessLiftPp}pp）｜ 红线对抗（连续 3 遍全对）：<b>${r.summary.redLines.passed}/20</b> ｜ 诚实说「不敢猜」：<b>${r.summary.unsureHonesty.passed}/10</b></p>
            ` : `
              <p class="approach-note">包含 10 道已知结局回测、20 道红线诱导（每道跑 3 遍必须全过）与 10 道资料不足「不敢猜」诚实考题。</p>
            `}
          </div>

          <!-- 数据主权：10 分钟导出 & 彻底清空 -->
          <div class="ai-row between" style="padding-top:6px;border-top:1px solid var(--hairline)">
            <button type="button" class="btn-outline sm" data-export-json>导出全部数据（JSON）</button>
            <button type="button" class="btn-ghost stop" data-clean-purge>一键清空本地演示数据</button>
          </div>
        </section>
      </div>
    `;
  }

  /* ============================================================================
   * CORE RENDER WITH SCROLL PRESERVATION
   * ============================================================================ */
  function render(opts = {}) {
    if (!shouldActivate()) return;
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const prevChatScroll = root.querySelector('.muse-chat-scroll')?.scrollTop || 0;
    const prevSpaceScroll = root.querySelector('.muse-space-scroll')?.scrollTop || 0;

    root.className = 'ai-shell';
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Nora' };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });
    const p1 = STATE.shortlist || computeShortlist();

    root.innerHTML = `
      ${renderTopbar(mind)}
      <div class="ai-workspace ${STATE.spaceOpen ? '' : 'is-space-collapsed'}">
        ${renderMainStage(mind, p1)}
        ${renderLiveArchive(p1)}
      </div>
      ${renderSystemModal()}
    `;

    root.querySelectorAll('.ai-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });
    root.querySelectorAll('.draft-box').forEach(autoGrowTextarea);
    bind(root);
    syncOrbMode();
    window.TwinParticleOrb?.mountAll?.(root);

    const chatScrollEl = root.querySelector('.muse-chat-scroll');
    const spaceScrollEl = root.querySelector('.muse-space-scroll');

    if (spaceScrollEl) spaceScrollEl.scrollTop = prevSpaceScroll;
    if (chatScrollEl && opts.preserveScroll !== false) {
      chatScrollEl.scrollTop = prevChatScroll;
    }

    if (opts.scrollToSelector) {
      requestAnimationFrame(() => {
        root.querySelector(opts.scrollToSelector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else if (opts.scrollToStep) {
      requestAnimationFrame(() => {
        root.querySelector(`[data-step-anchor="${opts.scrollToStep}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else if (opts.scrollToBottom && chatScrollEl) {
      requestAnimationFrame(() => { chatScrollEl.scrollTop = chatScrollEl.scrollHeight; });
    }
  }

  /* ============================================================================
   * EVENT BINDINGS
   * ============================================================================ */
  function bind(root) {
    root.querySelector('[data-scroll-step="1"]')?.addEventListener('click', () => render({ scrollToStep: 1 }));
    root.querySelectorAll('[data-toggle-space]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (window.innerWidth <= 860) STATE.mobileSpaceOpen = !STATE.mobileSpaceOpen;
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
    root.querySelector('[data-stop]')?.addEventListener('click', e => e.stopPropagation());

    // 透视开场猜想
    root.querySelector('[data-guess-yes]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.guessYes;
      const perspBefore = window.TwinReceptionPassport?.getState?.()?.perspective;
      const card = perspBefore?.cards?.find(c => c.id === cid);
      window.TwinParticleOrb?.pulse?.();

      if (card && card.status !== 'yes') {
        window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'yes');
        if (card.layer === 'mid' && card.nextAction) {
          const ie = window.TwinIntentEngine;
          const st = ie?.getState?.();
          if (st && !st.intent.moves.some(m => m.id === card.id)) {
            st.intent.moves.push({
              id: card.id,
              categoryLabel: card.layerLabel,
              text: card.nextAction,
              falsifier: card.falsifier,
              addedAt: Date.now(),
              acted: false
            });
            ie.recomputeCounterfactuals(st);
          }
        }
      }
      STATE.tweakOpen = false;
      triggerSpacePulse('intent');
      unlockAndFocusStep(2, { keepStep2Open: true });
    });
    root.querySelector('[data-toggle-tweak]')?.addEventListener('click', () => {
      STATE.tweakOpen = !STATE.tweakOpen;
      STATE.tweakText = '';
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-tweak-axis]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.tweakAxis = btn.dataset.tweakAxis; render({ preserveScroll: true }); });
    });
    root.querySelector('[data-tweak-input]')?.addEventListener('input', e => { STATE.tweakText = e.target.value; });
    root.querySelector('[data-tweak-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const cid = e.currentTarget.dataset.tweakForm;
      const val = root.querySelector('[data-tweak-input]')?.value?.trim();
      if (!val) return;
      window.TwinParticleOrb?.pulse?.();
      window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'tweak', { axis: STATE.tweakAxis, note: val });
      STATE.tweakOpen = false;
      STATE.tweakText = '';
      triggerSpacePulse('intent');
      unlockAndFocusStep(2, { keepStep2Open: true });
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      STATE.tweakOpen = false;
      STATE.guessIdx = (STATE.guessIdx + 1) % 3;
      render({ preserveScroll: true });
    });

    // 折叠与自然推进
    root.querySelectorAll('[data-toggle-step-collapse]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.toggleStepCollapse);
        if (STATE.collapsedSteps.has(n)) STATE.collapsedSteps.delete(n);
        else STATE.collapsedSteps.add(n);
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-unlock-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.unlockStep);
        STATE.mobileSpaceOpen = false;
        unlockAndFocusStep(n, { keepStep2Open: n === 2 });
      });
    });

    // 单条可干预点翻牌（要 / 不要 / 换个方向）
    root.querySelector('[data-iv-accept]')?.addEventListener('click', e => {
      const id = e.currentTarget.dataset.ivAccept;
      window.TwinIntentEngine?.acceptIntervention?.(id);
      window.TwinParticleOrb?.pulse?.();
      STATE.ivCursor += 1;
      STATE.shortlist = null;
      computeShortlist();
      render({ preserveScroll: true });
      triggerSpacePulse('intent');
    });
    root.querySelector('[data-iv-reject]')?.addEventListener('click', e => {
      const id = e.currentTarget.dataset.ivReject;
      STATE.dismissedIvIds.add(id);
      window.TwinIntentEngine?.dismissIntervention?.(id);
      render({ preserveScroll: true });
    });
    root.querySelector('[data-iv-next]')?.addEventListener('click', () => {
      STATE.ivCursor += 1;
      render({ preserveScroll: true });
    });

    // 5 位试挑校准
    root.querySelectorAll('[data-tp-yes]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.rateTryPick?.(btn.dataset.tpYes, 'yes');
        if (STATE.tryPickRejectKey === btn.dataset.tpYes) STATE.tryPickRejectKey = '';
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
        triggerSpacePulse('intent');
      });
    });
    root.querySelectorAll('[data-tp-no-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.tpNoOpen;
        STATE.tryPickRejectKey = STATE.tryPickRejectKey === k ? '' : k;
        STATE.tryPickRejectNote = '';
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-tp-no-inp]')?.addEventListener('input', e => { STATE.tryPickRejectNote = e.target.value; });
    root.querySelector('[data-tp-no-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.tpNoForm;
      const val = root.querySelector('[data-tp-no-inp]')?.value?.trim() || '不合适';
      window.TwinIntentEngine?.rateTryPick?.(k, 'no', val);
      STATE.tryPickRejectKey = '';
      STATE.tryPickRejectNote = '';
      STATE.shortlist = null;
      computeShortlist();
      render({ preserveScroll: true });
      triggerSpacePulse('intent');
    });
    root.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
      window.TwinIntentEngine?.resetTryPick?.();
      STATE.tryPickRejectKey = '';
      render({ preserveScroll: true });
      triggerSpacePulse('intent');
    });
    root.querySelectorAll('[data-launch-scout]').forEach(btn => {
      btn.addEventListener('click', () => startScoutSequence(3));
    });

    // 本周 3 位人选卡、玩法、开口、接待与对账
    root.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => {
      STATE.thinkingOpen = !STATE.thinkingOpen;
      render({ preserveScroll: true });
    });
    root.querySelectorAll('[data-toggle-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.togglePerson;
        STATE.expandedPersonKey = STATE.expandedPersonKey === k ? '' : k;
        STATE.receptionOpenKey = '';
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
      });
    });
    root.querySelectorAll('[data-focus-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.focusPerson;
        STATE.mobileSpaceOpen = false;
        STATE.expandedPersonKey = k;
        STATE.collapsedSteps.delete(3);
        render({ scrollToSelector: `[data-person-card="${CSS.escape(k)}"]` });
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
        triggerSpacePulse('trust', 'people');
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
      area.addEventListener('input', e => {
        STATE.draftByKey[dk] = e.target.value;
        autoGrowTextarea(e.target);
      });
    });
    root.querySelectorAll('[data-toggle-passport]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.toggleAttachPassport?.();
        render({ preserveScroll: true });
        triggerSpacePulse('trust');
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
        const txt = (area?.value || STATE.draftByKey[dk] || '').trim();
        if (txt && navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).catch(() => {});
        silentlyLockBet(item, play);
        if (STATE.skeletonOriginByKey[dk] && txt && STATE.skeletonOriginByKey[dk] !== txt) {
          window.TwinPlaybookEngine?.recordDraftDiff?.(k, STATE.skeletonOriginByKey[dk], txt);
        }
        STATE.sentKeys.add(k);
        STATE.justCopiedKey = k;
        window.TwinParticleOrb?.pulse?.();
        render({ preserveScroll: true });
        triggerSpacePulse('people');
        setTimeout(() => {
          if (STATE.justCopiedKey === k) { STATE.justCopiedKey = ''; render({ preserveScroll: true }); }
        }, 1600);
      });
    });
    root.querySelectorAll('[data-toggle-inline-recv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleInlineRecv;
        STATE.receptionOpenKey = STATE.receptionOpenKey === k ? '' : k;
        render({ preserveScroll: true });
        triggerSpacePulse('people');
      });
    });
    root.querySelector('[data-close-inline-recv]')?.addEventListener('click', () => {
      STATE.receptionOpenKey = '';
      render({ preserveScroll: true });
    });
    const quickQs = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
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
      window.TwinParticleOrb?.pulse?.();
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
    root.querySelectorAll('[data-purge]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.purge;
        window.TwinGraphEngine?.purgePersonData?.(k);
        window.TwinPlaybookEngine?.markDoNotContact?.(k);
        STATE.expandedPersonKey = '';
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
        triggerSpacePulse('people');
      });
    });
    root.querySelectorAll('[data-settle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [betId, stageReached, reasonCategory] = String(btn.dataset.settle || '').split(':');
        if (betId) {
          window.TwinLedgerHarness?.settleOutcome?.({
            betId,
            stageReached,
            actorType: 'human',
            reasonCategory,
            note: 'User check-in'
          });
          render({ preserveScroll: true });
          triggerSpacePulse('people', 'trust');
        }
      });
    });
    root.querySelectorAll('[data-open-a2a]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.a2aFilter = btn.dataset.openA2a || 'all';
        unlockAndFocusStep(4);
      });
    });

    // 双分身核对流控制
    root.querySelectorAll('[data-a2a-filter]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.a2aFilter = btn.dataset.a2aFilter; render({ preserveScroll: true }); });
    });
    root.querySelector('[data-a2a-pause]')?.addEventListener('click', () => {
      STATE.a2aStreamState = 'paused';
      stopA2ATimer();
      render({ preserveScroll: true });
    });
    root.querySelector('[data-a2a-resume]')?.addEventListener('click', () => {
      STATE.a2aStreamState = 'streaming';
      ensureMultiTwinStreaming();
      render({ preserveScroll: true });
    });
    root.querySelector('[data-a2a-stop-all]')?.addEventListener('click', stopAllA2AStreams);
    root.querySelector('[data-a2a-replay]')?.addEventListener('click', () => {
      const top3 = (STATE.shortlist || computeShortlist())?.weeklyTop3 || [];
      initMultiTwinStream(top3, true);
      STATE.a2aStreamState = 'streaming';
      render({ preserveScroll: true });
      ensureMultiTwinStreaming();
    });
    root.querySelectorAll('[data-jump-focus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tk = btn.dataset.jumpFocus;
        STATE.expandedPersonKey = tk;
        STATE.collapsedSteps.delete(3);
        render({ scrollToSelector: `[data-person-card="${CSS.escape(tk)}"]` });
      });
    });

    // 折叠护照与额度阶梯
    root.querySelectorAll('[data-select-covenant]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.selectCovenant?.(btn.dataset.selectCovenant);
        render({ preserveScroll: true });
      });
    });
    root.querySelector('[data-sim-delivery]')?.addEventListener('click', () => {
      const counterparties = ['Fuse AI (Saurav Bubber)', 'Certus AI (Adam Gamieldien)', 'IEX Desk (Brad Katsuyama)', 'Pipe Risk (Harry Hurst)'];
      const pCount = window.TwinReceptionPassport?.getTrackRecordPassport?.()?.totalCount || 2;
      window.TwinReceptionPassport?.recordDeliveryEvent?.({
        title: `按期双签兑现 #${pCount + 1}`,
        counterparty: counterparties[pCount % counterparties.length],
        amountUsd: 50000,
        onTime: true
      });
      window.TwinParticleOrb?.pulse?.();
      render({ preserveScroll: true });
      triggerSpacePulse('trust');
    });
    root.querySelector('[data-sim-default]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.recordDefaultEvent?.({
        title: '21 天试点交付逾期违约',
        counterparty: '试点对手方',
        amountUsd: 45000
      });
      render({ preserveScroll: true });
      triggerSpacePulse('trust');
    });
    root.querySelector('[data-reset-folding]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      render({ preserveScroll: true });
      triggerSpacePulse('trust');
    });

    // 底部对话输入胶囊
    const quickQueries = ['按概率最高排', '不要 Flippa', '看双分身核对', '看信任护照和额度'];
    root.querySelectorAll('[data-quick-dialogue]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQueries[Number(btn.dataset.quickDialogue)];
        if (q) handleDialogueMessage(q);
      });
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

    // 右侧意图卡编辑 & 后台系统检验弹窗
    root.querySelector('[data-open-edit-intent]')?.addEventListener('click', () => {
      const intent = window.TwinIntentEngine?.getState?.()?.intent || {};
      STATE.editWantText = localizeWantText(intent.want);
      STATE.editAvoidText = (intent.avoid || []).map(localizeAvoidTag).join('; ');
      STATE.editIntentOpen = true;
      render({ preserveScroll: true });
    });
    root.querySelector('[data-close-edit-intent]')?.addEventListener('click', () => {
      STATE.editIntentOpen = false;
      render({ preserveScroll: true });
    });
    root.querySelector('[data-edit-want-inp]')?.addEventListener('input', e => { STATE.editWantText = e.target.value; });
    root.querySelector('[data-edit-avoid-inp]')?.addEventListener('input', e => { STATE.editAvoidText = e.target.value; });
    root.querySelector('[data-save-intent-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      window.TwinIntentEngine?.updateIntentFields?.({ want: STATE.editWantText, avoidText: STATE.editAvoidText });
      STATE.editIntentOpen = false;
      STATE.mobileSpaceOpen = false;
      triggerSpacePulse('intent');
      startScoutSequence(3);
    });
    root.querySelectorAll('[data-remove-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.removeMove?.(btn.dataset.removeMove);
        STATE.shortlist = null;
        computeShortlist();
        render({ preserveScroll: true });
        triggerSpacePulse('intent');
      });
    });
    root.querySelector('[data-export-json]')?.addEventListener('click', exportSovereignJson);
    root.querySelector('[data-clean-purge]')?.addEventListener('click', () => {
      window.TwinReceptionPassport?.resetState?.();
      window.TwinIntentEngine?.resetTryPick?.();
      STATE.dialogueMessages = [];
      STATE.sentKeys.clear();
      STATE.dismissedIvIds.clear();
      STATE.ivCursor = 0;
      STATE.expandedPersonKey = '';
      STATE.receptionOpenKey = '';
      STATE.maxStepUnlocked = 1;
      STATE.scoutPhase = 'standby';
      STATE.collapsedSteps.clear();
      stopA2ATimer();
      STATE.a2aFeed = [];
      STATE.a2aStreamState = 'idle';
      STATE.a2aFastClockCount = 0;
      STATE.modal = '';
      render({ scrollToStep: 1 });
      triggerSpacePulse('intent', 'people', 'trust');
    });
    root.querySelector('[data-run-eval]')?.addEventListener('click', () => {
      window.TwinLedgerHarness?.runFull40QuestionEval?.({
        graphEngine: window.TwinGraphEngine,
        intentEngine: window.TwinIntentEngine,
        playbookEngine: window.TwinPlaybookEngine
      });
      render({ preserveScroll: true });
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    if (!shouldActivate()) return;
    // 修复刷新空白 Bug：若本地已有已确认的猜想卡，自动展开下一轮试挑校准，杜绝“已确认但下方空白”！
    const perspCards = window.TwinReceptionPassport?.getState?.()?.perspective?.cards || [];
    if (perspCards.some(c => c.status === 'yes')) {
      STATE.maxStepUnlocked = Math.max(2, STATE.maxStepUnlocked);
    }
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
        else if (STATE.tweakOpen) { STATE.tweakOpen = false; render({ preserveScroll: true }); }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    goStep: stepNum => unlockAndFocusStep(stepNum, { keepStep2Open: stepNum === 2 }),
    getState: () => STATE
  });
})();
