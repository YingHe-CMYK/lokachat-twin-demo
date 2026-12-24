/* LokaChat AI Twin · Meta Muse Benchmark 2-Pane Split Workbench
 * Left Pane:  Living AI Conversation with Nora (Borderless First-Sentence Guess · Collapsible Memory Strip · Persistent Floating Input Capsule)
 * Right Pane: Nora's Live Agent Space (1. People · 3 scannable cards + Collapsible LLM Thinking | 2. Agent ↔ Agent Live Relay | 3. Private Receive Lounge)
 */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';

  const STATE = {
    rightTab: 'people',           // 'people' | 'a2a' | 'receive'
    mobilePane: 'left',           // 'left' | 'right' (<= 920px: start on Nora's First Read!)
    guessIdx: 0,
    guessEvidenceOpen: false,     // Collapsible "How I read this ▾" (collapsed by default!)
    tweakOpen: false,
    tweakAxis: 'direction',       // 'direction' | 'timing' | 'size'
    tweakText: '',
    memoryBarOpen: false,         // Collapsible top Memory strip (collapsed by default!)
    editIntentOpen: false,
    editWantText: '',
    editAvoidText: '',
    dialogueInput: '',
    isThinking: false,
    thinkingOpen: false,          // Collapsible LLM-style thinking bar (collapsed by default!)
    dialogueMessages: [],         // { id, sender: 'user'|'nora', text, badge? }
    shortlist: null,
    selectedPersonKey: '',        // Expanded focus person in People (3) (default: top3[0])
    openRationaleKeys: new Set(), // Fit/Path/Timing rationale (collapsed by default!)
    draftByKey: {},
    skeletonOriginByKey: {},
    sentKeys: new Set(),
    justCopiedKey: '',
    a2aKey: '',
    receiveKey: '',
    receiveInput: '',
    tryPickRejectKey: '',
    tryPickRejectNote: '',
    modal: '',                    // '' | 'trypick' | 'record' | 'debug'
    mounted: false
  };

  function shouldActivate() {
    return new URLSearchParams(location.search).get('home') !== '1';
  }

  function isDebug() {
    return new URLSearchParams(location.search).get('debug') === '1';
  }

  function getRoot() {
    let el = document.getElementById('day1TwinApp');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'day1TwinApp';
    el.className = 'split-shell';
    document.body.prepend(el);
    return el;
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
    if (top3.length) {
      if (!top3.some(c => c.key === STATE.selectedPersonKey)) STATE.selectedPersonKey = top3[0].key;
      if (!top3.some(c => c.key === STATE.a2aKey)) STATE.a2aKey = top3[0].key;
      if (!top3.some(c => c.key === STATE.receiveKey)) STATE.receiveKey = top3[0].key;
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

  function compactPlayChipLabel(play) {
    if (!play) return 'Approach';
    if (play.id === 'review_first') return 'Cohort stress-test';
    if (play.id === 'small_pilot') return '21-day pilot';
    if (play.id === 'direct_anchor') return 'Direct anchor';
    return String(play.title || 'Approach').slice(0, 22);
  }

  function compactPlayTag(play) {
    if (!play) return '';
    if (play.id === 'review_first') return 'Best upside';
    if (play.id === 'small_pilot') return 'Highest odds';
    if (play.id === 'direct_anchor') return 'Direct ask';
    return '';
  }

  function formatSourceBadge(source) {
    if (!source) return '';
    const lbl = String(source.label || '').toLowerCase();
    const dom = String(source.domain || '').replace(/^www\./, '');
    if (lbl.includes('interview') || dom === 'alexdanco.com') {
      return `Interview · ${dom || 'Source'}`;
    }
    return dom || 'Source';
  }

  function formatRouteSummary(item) {
    const bestPath = item?.fpt?.exchange?.bestPath;
    if (bestPath?.introducerName) {
      const introShort = bestPath.introducerName.split(' (')[0];
      return `Warm intro via ${introShort}`;
    }
    if (bestPath?.summary) return bestPath.summary;
    const why = String(item?.fpt?.path?.why || '').split('·')[0].trim();
    return why || 'Direct verified channel';
  }

  function enrichGuessSpec(card, intentState) {
    const ivs = intentState?.interventions || [];
    const overdueIv = ivs.find(i => i.id === 'cf_fulfill_overdue');
    if (!card) {
      return {
        why: 'From your recent underwriting traces.',
        impact: 'Focuses Nora’s weekly shortlist to three high-signal people.',
        tradeOff: 'Skips broad cold outreach in favor of depth.',
        wrongIf: 'Fewer than four of five calibration picks feel worth meeting.'
      };
    }
    if (card.layer === 'route') {
      return {
        why: card.evidence,
        impact: overdueIv?.impact || 'Lifts warm-intro willingness ~62% → 92% before spending any ask.',
        tradeOff: card.tradeOff || overdueIv?.cost || 'Half a day to ship the anomaly sheet to Will Davis with zero ask attached.',
        wrongIf: card.falsifier
      };
    }
    if (card.layer === 'deep_upward') {
      return {
        why: card.evidence,
        impact: card.nextAction || 'Opens Tier-1 institutional buyers directly by leading with raw cohort evidence.',
        tradeOff: card.tradeOff || 'Higher scrutiny on raw cohort data; requires sharing one past miss candidly.',
        wrongIf: card.falsifier
      };
    }
    return {
      why: card.evidence,
      impact: card.nextAction || 'Sharpens who Nora filters in and out before generating your weekly three.',
      tradeOff: card.tradeOff || 'Caps outreach at three verified operators per week and filters out generic advisors.',
      wrongIf: card.falsifier
    };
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

  function pushDialogue(sender, text, badge = '') {
    STATE.dialogueMessages.push({
      id: 'dlg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      sender,
      text,
      badge
    });
    if (STATE.dialogueMessages.length > 24) {
      STATE.dialogueMessages = STATE.dialogueMessages.slice(-24);
    }
  }

  function syncOrbMode() {
    const orb = window.TwinParticleOrb;
    if (!orb) return;
    if (STATE.isThinking) orb.setState('thinking');
    else if (STATE.rightTab === 'receive' || STATE.rightTab === 'a2a') orb.setState('receiving');
    else orb.setState('idle');
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(70, Math.min(180, el.scrollHeight)) + 'px';
  }

  /* Live Natural-Language Dialogue Handler (Left Pane Composer → Updates Engines & Right Space!) */
  async function handleDialogueMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    pushDialogue('user', text);
    STATE.dialogueInput = '';
    STATE.isThinking = true;
    syncOrbMode();
    window.TwinParticleOrb?.pulse?.();
    render();

    const low = text.toLowerCase();
    const ie = window.TwinIntentEngine;
    const pb = window.TwinPlaybookEngine;

    await new Promise(r => setTimeout(r, 320));

    const skipMatch = text.match(/^(?:skip|avoid|exclude|remove|drop|no|不要|排除|过滤)\s+(.+)$/i)
      || text.match(/(?:skip|avoid|exclude|不要|排除)\s+([a-z0-9\-\s\u4e00-\u9fff]{2,36})/i);

    if (skipMatch && skipMatch[1]) {
      const targetTerm = skipMatch[1].trim().replace(/[.!?。！？]+$/, '');
      const curAvoid = ie?.getState?.()?.intent?.avoid || [];
      const nextAvoid = [targetTerm, ...curAvoid.filter(a => a.toLowerCase() !== targetTerm.toLowerCase())];
      ie?.updateIntentFields?.({ avoidText: nextAvoid.join('; ') });
      STATE.shortlist = null;
      const p1 = computeShortlist();
      const top3 = p1?.weeklyTop3 || [];
      const topNames = top3.map(c => c.person.name.split(' ')[0]).join(', ');
      STATE.rightTab = 'people';
      pushDialogue(
        'nora',
        `Filtered out “${targetTerm}” and re-screened your pool${topNames ? ` — keeping ${topNames}` : ''}.`,
        `Shortlist refreshed · ${top3.length} people`
      );
    } else if (/higher odds|highest odds|probability|prob\b|概率|成功率/.test(low)) {
      pb?.setPlaySortMode?.('prob');
      STATE.shortlist = null;
      computeShortlist();
      STATE.rightTab = 'people';
      pushDialogue(
        'nora',
        'Shifted every candidate’s plays to lead with highest reply odds so you can see the lowest-friction entry first.',
        'Sorted by highest odds'
      );
    } else if (/best upside|upside|expected|ev\b|期望|收益/.test(low)) {
      pb?.setPlaySortMode?.('ev');
      STATE.shortlist = null;
      computeShortlist();
      STATE.rightTab = 'people';
      pushDialogue('nora', 'Switched approach ranking back to highest expected upside.', 'Sorted by best upside');
    } else if (/agent.*agent|a2a|pre-?check|分身对话|双分身/.test(low)) {
      STATE.rightTab = 'a2a';
      pushDialogue(
        'nora',
        'Opened the live Agent ↔ Agent relay on the right — step through turns or hit Stop anytime.',
        'Relay live'
      );
    } else if (/receive|reception|接待|会前/.test(low)) {
      STATE.rightTab = 'receive';
      pushDialogue(
        'nora',
        'Opened the private Receive room and live pre-meeting brief on the right.',
        'Receive room ready'
      );
    } else {
      ie?.updateIntentFields?.({ want: text });
      window.TwinReceptionPassport?.nextGuessRound?.();
      STATE.shortlist = null;
      const p1 = computeShortlist();
      const top3 = p1?.weeklyTop3 || [];
      STATE.rightTab = 'people';
      if (top3.length) {
        STATE.selectedPersonKey = top3[0].key;
        pushDialogue(
          'nora',
          `Re-ranked ${p1.totalScanned} verified profiles around that angle. Top match on the right is now ${top3[0].person.name} (${top3[0].person.organization}).`,
          `Shortlist refreshed · ${top3.length} people`
        );
      } else {
        pushDialogue(
          'nora',
          'Updated your intent, though current Avoid rules filtered out the pool. Open Memory above to remove a filter.',
          '0 matches'
        );
      }
    }

    STATE.isThinking = false;
    syncOrbMode();
    render();
    scrollLeftFeedToBottom();
  }

  function scrollLeftFeedToBottom() {
    requestAnimationFrame(() => {
      const feed = document.querySelector('.left-scroll');
      if (feed) feed.scrollTop = feed.scrollHeight;
    });
  }

  /* ============================================================================
   * TOPBAR (48px · Calm Translucent Muse Header)
   * ============================================================================ */
  function renderTopbar(mind, top3Count) {
    const name = mind.twinName || 'Nora';
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();
    return `
      <header class="split-top">
        <div class="split-top-inner">
          <button type="button" class="split-brand" data-focus-left>
            <canvas class="thin-orb-sm" data-orb="22" aria-hidden="true"></canvas>
            <span class="split-brand-name">${esc(name)}</span>
            <span class="split-brand-status"><i class="t-dot-live" aria-hidden="true"></i>Active</span>
          </button>

          <div class="split-top-right">
            <button type="button" class="thin-record-pill" data-open-modal="record" title="Portable Verifiable Track Record">
              <i class="t-dot-signal" aria-hidden="true"></i>
              <span>Track Record · ${passport?.verifiedCount || 2}</span>
            </button>
            ${isDebug() ? `<button type="button" class="t-btn-ghost" data-open-modal="debug">Eval</button>` : ''}
          </div>
        </div>
      </header>
      <div class="split-mobile-bar">
        <div class="io-mini-seg" role="tablist" aria-label="Switch pane">
          <button type="button" class="${STATE.mobilePane === 'left' ? 'is-on' : ''}" data-mobile-pane="left">${esc(name)}</button>
          <button type="button" class="${STATE.mobilePane === 'right' ? 'is-on' : ''}" data-mobile-pane="right">Space (${top3Count})</button>
        </div>
      </div>
    `;
  }

  /* ============================================================================
   * LEFT PANE: MUSE LIVING CONVERSATION (Borderless First Read + Memory Strip + Docked Capsule)
   * ============================================================================ */
  function renderLeftPane(mind) {
    const name = mind.twinName || 'Nora';
    const intentState = window.TwinIntentEngine?.getState?.();
    const intent = intentState?.intent || { want: '', avoid: [], moves: [] };
    const persp = window.TwinReceptionPassport?.getState?.()?.perspective || { round: 1, cards: [] };
    const cards = persp.cards || [];
    const activeIdx = STATE.guessIdx % Math.max(1, cards.length);
    const card = cards[activeIdx] || cards[0];
    const spec = enrichGuessSpec(card, intentState);
    const tp = window.TwinIntentEngine?.getTryPickFive?.();
    const tpBtnText = tp?.decidedCount ? `5-person (${tp.agreedCount}/5)` : '5-person check';

    const avoidCount = (intent.avoid || []).length;
    const movesCount = (intent.moves || []).length;
    const shortWant = (intent.want || '').length > 34
      ? (intent.want || '').slice(0, 34).trim() + '…'
      : (intent.want || 'Recurring-rev operators');

    const quickChips = [
      { label: 'Highest odds', query: 'Prioritize highest odds' },
      { label: 'Skip Flippa', query: 'Skip Flippa' },
      { label: 'AI infra founders', query: 'Switch to AI infra founders' }
    ];

    const headlineText = card?.headline || card?.guess || intent.want;
    const obsText = card?.observation || '';

    return `
      <aside class="split-left" aria-label="Conversation with ${esc(name)}">
        <!-- ZONE 1: SINGLE-LINE COLLAPSIBLE MEMORY STRIP (Zero duplication!) -->
        <div class="memory-bar-wrap">
          <div class="memory-bar">
            <button type="button" class="memory-bar-toggle" data-toggle-memory aria-expanded="${STATE.memoryBarOpen ? 'true' : 'false'}">
              <span class="memory-spark" aria-hidden="true">✦</span>
              <span class="memory-summary"><b>Memory</b> · ${esc(shortWant)}${avoidCount ? ` · ${avoidCount} avoid` : ''}${movesCount ? ` · ${movesCount} kept` : ''}</span>
            </button>
            <div class="memory-bar-actions">
              <button type="button" class="t-btn-ghost accent xs" data-open-modal="trypick">${esc(tpBtnText)}</button>
              <button type="button" class="t-btn-ghost xs" data-toggle-memory>${STATE.memoryBarOpen ? 'Hide ▴' : 'Edit ▾'}</button>
            </div>
          </div>

          ${STATE.memoryBarOpen ? `
            <div class="memory-drawer">
              <div class="memory-drawer-head">
                <span class="muse-micro-label">Looking for</span>
                ${!STATE.editIntentOpen ? `<button type="button" class="t-btn-ghost xs" data-open-edit-intent>Edit text</button>` : ''}
              </div>
              ${STATE.editIntentOpen ? `
                <form class="io-inline-editor" data-save-intent-form>
                  <textarea rows="2" data-edit-want-inp>${esc(STATE.editWantText)}</textarea>
                  <input type="text" data-edit-avoid-inp value="${esc(STATE.editAvoidText)}" placeholder="Avoid rules (separate with ;)">
                  <div class="thin-actions">
                    <button type="submit" class="t-btn-dark sm">Save</button>
                    <button type="button" class="t-btn-ghost" data-close-edit-intent>Cancel</button>
                  </div>
                </form>
              ` : `
                <p class="memory-want-copy">${esc(intent.want)}</p>
              `}

              ${avoidCount ? `
                <div class="memory-section">
                  <span class="muse-micro-label">Avoiding</span>
                  <div class="io-chip-list">
                    ${intent.avoid.map(av => `<span class="io-quiet-chip">${esc(av)}</span>`).join('')}
                  </div>
                </div>
              ` : ''}

              ${movesCount ? `
                <div class="memory-section">
                  <span class="muse-micro-label">Moves kept (${movesCount})</span>
                  ${intent.moves.map(m => `
                    <div class="io-move-chip">
                      <span>${esc(m.text)}</span>
                      <button type="button" class="t-btn-ghost xs" data-remove-move="${esc(m.id)}" title="Remove">×</button>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>

        <!-- ZONE 2: LIVING BORDERLESS CONVERSATION STREAM -->
        <div class="left-scroll">
          <!-- MUSE OPENING FIRST-SENTENCE GUESS (No box, no spreadsheet table!) -->
          <section class="muse-opening" aria-label="${esc(name)}'s opening read">
            <div class="muse-presence">
              <div class="left-orb-wrap">
                <canvas class="thin-orb-md" data-orb="52" aria-label="${esc(name)} AI Twin"></canvas>
              </div>
              <div class="muse-presence-meta">
                <div class="muse-presence-top">
                  <span class="left-head-name">${esc(name)}</span>
                  <span class="muse-read-pill">${STATE.isThinking ? 'Thinking…' : `${esc(card?.layerLabel || 'First read')} · ${card?.confidencePct || 66}%`}</span>
                </div>
                <span class="muse-presence-sub">Round ${persp.round} · Reading your recent traces</span>
              </div>
            </div>

            <div class="muse-guess-block">
              <h2 class="muse-guess-headline">${esc(headlineText)}</h2>
              ${obsText ? `<p class="muse-guess-obs">${esc(obsText)}</p>` : ''}
            </div>

            <div class="muse-react-row">
              <button type="button" class="t-btn-dark sm" data-guess-yes="${esc(card?.id || '')}">
                ${card?.status === 'yes' ? 'Spot on ✓' : 'Spot on'}
              </button>
              <button type="button" class="t-btn-light sm ${STATE.tweakOpen ? 'is-selected' : ''}" data-toggle-tweak>Shift it</button>
              <button type="button" class="t-btn-ghost" data-next-guess>
                <span class="io-dots-group" aria-hidden="true">
                  ${[0, 1, 2].map(i => `<i class="io-dot-pip ${i === activeIdx ? 'is-on' : ''}"></i>`).join('')}
                </span>
                <span>Another angle</span>
              </button>
            </div>

            ${STATE.tweakOpen ? `
              <form class="io-tweak-panel" data-tweak-form="${esc(card?.id || '')}">
                <div class="io-axis-row">
                  ${[
                    { id: 'direction', label: 'Direction' },
                    { id: 'timing', label: 'Timing' },
                    { id: 'size', label: 'Size' }
                  ].map(ax => `
                    <button type="button" class="t-btn-light sm ${STATE.tweakAxis === ax.id ? 'is-selected' : ''}" data-tweak-axis="${ax.id}">${ax.label}</button>
                  `).join('')}
                </div>
                <div class="io-pill-input compact">
                  <input type="text" data-tweak-input value="${esc(STATE.tweakText)}" placeholder="What feels closer? Updates right space…" autofocus>
                  <button type="submit" class="t-btn-dark sm">Update</button>
                </div>
              </form>
            ` : ''}

            <div class="muse-evidence-wrap">
              <button type="button" class="muse-evidence-toggle" data-toggle-guess-evidence aria-expanded="${STATE.guessEvidenceOpen ? 'true' : 'false'}">
                <span>How I read this</span>
                <span>${STATE.guessEvidenceOpen ? '▴' : '▾'}</span>
              </button>
              ${STATE.guessEvidenceOpen ? `
                <div class="muse-evidence-panel">
                  <div class="muse-ev-row"><span>Why</span><p>${esc(spec.why)}</p></div>
                  <div class="muse-ev-row"><span>Impact</span><p>${esc(spec.impact)}</p></div>
                  <div class="muse-ev-row"><span>Trade-off</span><p>${esc(spec.tradeOff)}</p></div>
                  <div class="muse-ev-row"><span>Wrong if</span><p>${esc(spec.wrongIf)}</p></div>
                </div>
              ` : ''}
            </div>
          </section>

          <!-- ONGOING CONVERSATION THREAD -->
          ${STATE.dialogueMessages.length ? `
            <div class="chat-thread" aria-label="Dialogue history">
              ${STATE.dialogueMessages.map(m => m.sender === 'user' ? `
                <div class="chat-turn is-user">
                  <div class="chat-user-bubble">${esc(m.text)}</div>
                </div>
              ` : `
                <div class="chat-turn is-nora">
                  <span class="chat-nora-label"><i class="t-dot-signal" aria-hidden="true"></i>${esc(name)}</span>
                  <div class="chat-nora-prose">${esc(m.text)}</div>
                  ${m.badge ? `<span class="chat-status-pill">${esc(m.badge)}</span>` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <!-- ZONE 3: ALWAYS-DOCKED MUSE FLOATING INPUT CAPSULE -->
        <div class="left-composer">
          <div class="thin-chips">
            ${quickChips.map((ch, idx) => `<button type="button" class="thin-chip" data-quick-dialogue="${idx}">${esc(ch.label)}</button>`).join('')}
          </div>
          <form class="muse-capsule" data-dialogue-form>
            <input type="text" data-dialogue-inp value="${esc(STATE.dialogueInput)}" placeholder="Ask ${esc(name)} to shift the shortlist, skip someone, or change strategy…">
            <button type="submit" class="t-btn-circle" aria-label="Send">↑</button>
          </form>
        </div>
      </aside>
    `;
  }

  /* ============================================================================
   * RIGHT PANE TAB 1: PEOPLE (3) — Thinking Bar + 1 Focused Card + 2 Crisp Summary Rows
   * ============================================================================ */
  function renderPeopleFeed(mind, p1) {
    const name = mind.twinName || 'Nora';
    const top3 = p1?.weeklyTop3 || [];
    const skipped = p1?.gatedOut || [];
    const totalScanned = p1?.totalScanned || (top3.length + skipped.length);
    const sortMode = p1?.playSortMode || 'ev';
    const intent = window.TwinIntentEngine?.getState?.()?.intent || { avoid: [] };
    const passport = window.TwinReceptionPassport?.getTrackRecordPassport?.();

    const warmPathCandidate = top3.find(c => c.fpt?.exchange?.bestPath?.introducerName);
    const warmPathLabel = warmPathCandidate
      ? `${warmPathCandidate.fpt.exchange.bestPath.introducerName.split(' (')[0]} → ${warmPathCandidate.person.name}`
      : 'verified direct channels';

    const selectedKey = top3.some(c => c.key === STATE.selectedPersonKey)
      ? STATE.selectedPersonKey
      : (top3[0]?.key || '');

    return `
      <!-- COLLAPSIBLE LLM-STYLE THINKING PROCESS BAR (36px quiet pill, expands on click) -->
      <div class="thinking-disclosure">
        <button type="button" class="thinking-toggle" data-toggle-thinking aria-expanded="${STATE.thinkingOpen ? 'true' : 'false'}">
          <span class="thinking-toggle-left">
            <span class="thinking-spark" aria-hidden="true">✦</span>
            <span>${esc(name)} screened ${totalScanned} profiles · ${skipped.length} filtered · ${top3.length} shortlisted</span>
          </span>
          <span>${STATE.thinkingOpen ? '▴' : '▾'}</span>
        </button>

        ${STATE.thinkingOpen ? `
          <div class="thinking-trace">
            <div class="thinking-step">
              <strong>1. Screened &amp; filtered</strong>
              <span>Checked ${totalScanned} verified profiles against your Live Intent &amp; ${(intent.avoid || []).length} Avoid rules → filtered out ${skipped.length}.</span>
              ${skipped.length ? `
                <div class="thinking-filtered-list">
                  ${skipped.map(g => `
                    <div class="thinking-filtered-row">
                      <b>${esc(g.person.name)}</b>
                      <span>${esc((g.gates?.reasons || []).map(r => r.replace(/^Gate \d \([^)]+\):\s*/, '')).join(' · '))}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
            <div class="thinking-step">
              <strong>2. Verified paths &amp; timing</strong>
              <span>Mapped warm multi-hop routes (e.g. ${esc(warmPathLabel)}), flagged overdue introducer promises, and scored Fit × Path × Timing.</span>
            </div>
            <div class="thinking-step">
              <strong>3. Simulated approaches &amp; scrubbed drafts</strong>
              <span>Ran four-step conversion odds per approach and filtered generic AI / trust-risk drafts via three-reader checks.</span>
            </div>
          </div>
        ` : ''}
      </div>

      ${!top3.length ? `
        <section class="floating-card empty-card">
          <p class="io-fpt-why">No candidates cleared all hard gates with your current Avoid rules. Open Memory in the left pane to relax a rule.</p>
        </section>
      ` : top3.map((item, idx) => {
        const p = item.person;
        const first = (p.name || 'Target').split(' ')[0];
        const fpt = item.fpt;
        const bestPath = fpt?.exchange?.bestPath || null;
        const primarySource = p.sources?.[0];
        const plays = getSortedPlays(item, sortMode);
        const activePlay = getSelectedPlay(item, p1);
        const variants = activePlay?.variants || [];
        const activeVariant = getSelectedVariant(item, activePlay, p1);
        const draftKey = `${item.key}::${activePlay?.id || 'none'}::${activeVariant?.id || '0'}`;
        const draftVal = STATE.draftByKey[draftKey] !== undefined ? STATE.draftByKey[draftKey] : (activeVariant?.text || '');
        const isSent = STATE.sentKeys.has(item.key);
        const justCopied = STATE.justCopiedKey === item.key;
        const rationaleOpen = STATE.openRationaleKeys.has(item.key);
        const isExpanded = item.key === selectedKey;
        const bet = (window.TwinLedgerHarness?.getState?.()?.bets || []).find(b => b.targetKey === item.key);
        const settled = bet ? (window.TwinLedgerHarness?.getState?.()?.outcomes || []).find(o => o.betId === bet.id) : null;

        // Compact scannable summary row for non-selected people (#2 & #3 visible right below #1!)
        if (!isExpanded) {
          return `
            <button type="button" class="person-summary-row" data-select-person="${esc(item.key)}" aria-label="Open ${esc(p.name)}">
              <div class="person-id">
                <span class="thin-avatar sm">
                  <span>${esc(initialsOf(p.name))}</span>
                  ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                </span>
                <div class="summary-copy">
                  <div class="person-name-row">
                    <span class="person-name sm">${esc(p.name)}</span>
                    <span class="summary-org">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</span>
                  </div>
                  <div class="summary-sub">${esc(formatRouteSummary(item))}${activePlay ? ` · ${esc(compactPlayChipLabel(activePlay))}` : ''}</div>
                </div>
              </div>
              <div class="summary-right">
                <span class="summary-fpt-pill">Fit ${fpt.fit.score} · Path ${fpt.path.score} · Timing ${fpt.timing.score}</span>
                <span class="odds-badge sm">${activePlay ? `~${activePlay.probPct}%` : 'Unsure'}</span>
                <span class="summary-chev" aria-hidden="true">›</span>
              </div>
            </button>
          `;
        }

        // Focused Muse Floating Card (default #1 Harry Hurst)
        return `
          <article class="floating-card is-focused" aria-label="${esc(p.name)}">
            <!-- COMPACT HEADER -->
            <div class="person-card-head">
              <div class="person-id">
                <span class="thin-avatar">
                  <span>${esc(initialsOf(p.name))}</span>
                  ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                </span>
                <div>
                  <div class="person-name-row">
                    <span class="person-name">${esc(p.name)}</span>
                    ${primarySource ? `<a class="thin-source-a" href="${esc(primarySource.url)}" target="_blank" rel="noopener noreferrer">${esc(formatSourceBadge(primarySource))} ↗</a>` : ''}
                  </div>
                  <div class="person-role">${esc(p.role)}${p.organization ? ` · ${esc(p.organization)}` : ''}</div>
                </div>
              </div>

              <div class="person-scores-right">
                <button type="button" class="score-pill-btn ${rationaleOpen ? 'is-open' : ''}" data-toggle-rationale="${esc(item.key)}" title="Inspect Fit, Path, and Timing rationale">
                  <span>Fit ${fpt.fit.score}/3 · Path ${fpt.path.score}/3 · Timing ${fpt.timing.score}/3</span>
                  <span>${rationaleOpen ? '▴' : '▾'}</span>
                </button>
                <span class="odds-badge">${activePlay ? `~${activePlay.probPct}%` : 'Unsure'}</span>
              </div>
            </div>

            <!-- COLLAPSIBLE FIT / PATH / TIMING 3-COL RATIONALE (Hidden by default so card breathes!) -->
            ${rationaleOpen ? `
              <div class="io-fpt-grid">
                <div class="io-fpt-col">
                  <div class="io-fpt-top"><span class="io-fpt-label">Fit</span><span class="io-fpt-score">${fpt.fit.score}/3</span></div>
                  <p class="io-fpt-why">${esc(fpt.fit.why)}</p>
                </div>
                <div class="io-fpt-col">
                  <div class="io-fpt-top"><span class="io-fpt-label">Path</span><span class="io-fpt-score">${fpt.path.score}/3</span></div>
                  <p class="io-fpt-why">${esc(fpt.path.why)}</p>
                </div>
                <div class="io-fpt-col">
                  <div class="io-fpt-top"><span class="io-fpt-label">Timing</span><span class="io-fpt-score">${fpt.timing.score}/3</span></div>
                  <p class="io-fpt-why">${esc(fpt.timing.why)}</p>
                </div>
              </div>
            ` : ''}

            <!-- QUIET OVERDUE PROMISE NUDGE (No yellow banner!) -->
            ${bestPath?.overduePromise && bestPath.edgeIds?.[0] ? `
              <div class="thin-whisper-note" role="status">
                <span class="thin-whisper-copy">
                  <i class="t-dot-amber" aria-hidden="true"></i>
                  <span>Send <b>${esc(bestPath.introducerName?.split(' (')[0] || 'Will Davis')}</b> the promised <b>${esc(bestPath.overduePromise)}</b> before asking for an intro.</span>
                </span>
                <button type="button" class="t-btn-light sm" data-fulfill-edge="${esc(bestPath.edgeIds[0])}">Mark sent</button>
              </div>
            ` : ''}

            <!-- 3 SLEEK HORIZONTAL APPROACH CHIPS + 1 WHISPER SUMMARY LINE -->
            ${item.playbookBundle?.unsure ? `
              <div class="approach-section">
                <p class="io-fpt-why">${esc(item.playbookBundle.unsureReason)}</p>
              </div>
            ` : `
              <div class="approach-section">
                <div class="approach-head">
                  <span class="muse-micro-label">Approach · ${esc(activePlay?.title || '')}</span>
                  <div class="io-mini-seg xs" role="group" aria-label="Sort approaches">
                    <button type="button" class="${sortMode === 'ev' ? 'is-on' : ''}" data-sort-plays="ev">Best upside</button>
                    <button type="button" class="${sortMode === 'prob' ? 'is-on' : ''}" data-sort-plays="prob">Highest odds</button>
                  </div>
                </div>

                <div class="approach-chips-row">
                  ${plays.map(pl => {
                    const isSel = activePlay && pl.id === activePlay.id;
                    return `
                      <button type="button" class="approach-chip ${isSel ? 'is-selected' : ''}" data-select-play="${esc(item.key)}:${esc(pl.id)}">
                        <span class="approach-chip-top">
                          <span class="approach-chip-name">${esc(compactPlayChipLabel(pl))}</span>
                          <span class="approach-chip-pct">~${pl.probPct}%</span>
                        </span>
                        <span class="approach-chip-meta">${esc(pl.probRange)} · ${esc(compactPlayTag(pl))}</span>
                      </button>
                    `;
                  }).join('')}
                </div>

                ${activePlay ? `
                  <p class="approach-whisper">
                    <b>Upside:</b> ${esc(activePlay.upsideLabel)} (EV ${esc(activePlay.expectedLabel)}) · <b>Trade-off:</b> ${esc(activePlay.downside)}
                  </p>
                ` : ''}
              </div>
            `}

            <!-- MUSE INLINE APPROVAL / FIRST MESSAGE CARD (Human sends first!) -->
            ${activePlay ? `
              <div class="muse-approval-box">
                <div class="muse-approval-head">
                  <span class="muse-approval-label">You send the first message · <b>${esc(activePlay.whoSpeaks)}</b></span>
                  ${variants.length > 1 ? `
                    <div class="io-mini-seg xs" role="group" aria-label="Message options">
                      ${variants.slice(0, 2).map((v, vIdx) => `
                        <button type="button" class="${activeVariant?.id === v.id ? 'is-on' : ''}" data-select-variant="${esc(item.key)}:${esc(v.id)}">Option ${vIdx + 1}</button>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>

                <textarea class="thin-draft-area" rows="3" data-draft-input="${esc(draftKey)}" placeholder="Write to ${esc(first)} in your own voice…">${esc(draftVal)}</textarea>

                <div class="muse-approval-foot">
                  <div class="thin-actions">
                    <button type="button" class="t-btn-light sm ${passport?.attachByDefault ? 'is-selected' : ''}" data-toggle-passport>
                      <i class="t-dot-signal" aria-hidden="true"></i>
                      <span>${passport?.attachByDefault ? `Verified Record (${passport.verifiedCount})` : 'Attach Record'}</span>
                    </button>
                    <button type="button" class="t-btn-ghost xs" data-open-a2a="${esc(item.key)}">Pre-check ⇄</button>
                    <button type="button" class="t-btn-ghost xs" data-open-receive="${esc(item.key)}">Receive →</button>
                  </div>

                  <div class="thin-actions">
                    <button type="button" class="t-btn-ghost xs" data-purge="${esc(p.key)}">Skip</button>
                    <button type="button" class="t-btn-dark sm" data-send-manual="${esc(item.key)}" data-draft-key="${esc(draftKey)}">
                      ${justCopied ? 'Copied ✓' : isSent ? 'Sent · Copy again' : 'Copy & mark sent'}
                    </button>
                  </div>
                </div>
              </div>
            ` : ''}

            ${isSent ? `
              <div class="io-sent-strip">
                <span class="thin-whisper-copy">
                  <i class="t-dot-signal" aria-hidden="true"></i>
                  <span>${settled ? `Outcome logged: <b>${esc(settled.stageLabel)}</b>` : `Sent to <b>${esc(first)}</b> — log outcome or open Receive room.`}</span>
                </span>
                <div class="thin-actions">
                  ${!settled && bet ? `
                    <button type="button" class="t-btn-light sm" data-settle="${esc(bet.id)}:second_meet:other">Met</button>
                    <button type="button" class="t-btn-light sm" data-settle="${esc(bet.id)}:declined:timing">Bad timing</button>
                    <button type="button" class="t-btn-light sm" data-settle="${esc(bet.id)}:declined:fit">Not a fit</button>
                  ` : ''}
                </div>
              </div>
            ` : ''}
          </article>
        `;
      }).join('')}
    `;
  }

  /* ============================================================================
   * RIGHT PANE TAB 2: AGENT ↔ AGENT (Muse Secure-VM Style Live Relay Viewer)
   * ============================================================================ */
  function renderA2AView(p1) {
    const top3 = p1?.weeklyTop3 || [];
    const cand = top3.find(c => c.key === STATE.a2aKey) || top3[0];
    const target = cand?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
    const session = window.TwinReceptionPassport.getOrCreateA2A(target);
    const isActive = session.status === 'active';
    const statusLabel = session.status === 'handed_off' ? 'Handed off to humans'
      : session.status === 'stopped' ? 'Stopped by you'
        : 'Live relay';

    return `
      <div class="a2a-toolbar">
        ${top3.length > 1 ? `
          <div class="io-mini-seg" role="group" aria-label="Select person for Agent-to-Agent check">
            ${top3.map(c => {
              const fn = (c.person.name || 'Target').split(' ')[0];
              return `<button type="button" class="${c.key === target.key ? 'is-on' : ''}" data-switch-a2a="${esc(c.key)}">${esc(fn)}</button>`;
            }).join('')}
          </div>
        ` : ''}
        <span class="relay-telemetry-pill">
          <i class="${isActive ? 't-dot-live' : 't-dot-signal'}" aria-hidden="true"></i>
          <span>${esc(statusLabel)} · Turn ${session.turnCount}/${session.maxTurns} · No price or terms</span>
        </span>
      </div>

      <section class="floating-card relay-sandbox" aria-label="Agent to Agent live relay">
        <div class="relay-sandbox-head">
          <div class="relay-title-row">
            <canvas class="thin-orb-sm" data-orb="20" aria-hidden="true"></canvas>
            <span><b>Nora</b> ⇄ <b>${esc(target.name.split(' ')[0])}’s Twin</b> · Loka Relay</span>
          </div>
          <div class="thin-actions">
            ${isActive ? `<button type="button" class="t-btn-stop sm" data-a2a-stop="${esc(target.key)}">Stop relay</button>` : `<span class="io-round-pill">${esc(statusLabel)}</span>`}
          </div>
        </div>

        <div class="a2a-transcript">
          ${session.messages.map(m => {
            const sideClass = m.from === 'your_twin' ? 'is-yours' : m.from === 'their_twin' ? 'is-theirs' : 'is-relay';
            const isStop = m.typeLabel === 'Stopped';
            return `
              <div class="a2a-turn ${sideClass}">
                <div class="a2a-card">
                  <div class="a2a-meta-row">
                    <span class="a2a-speaker">${esc(m.speaker)}</span>
                    <span class="a2a-type-tag ${isStop ? 'is-stop' : ''}">${esc(m.typeLabel || m.type)}</span>
                  </div>
                  <div class="a2a-text">${esc(m.text)}</div>
                  ${m.citation ? `<span class="a2a-cite">${esc(m.citation)}</span>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${session.fastClockSynced ? `
          <div class="a2a-sync-note" role="status">
            <span class="thin-whisper-copy" style="color:var(--blue)">
              <i class="t-dot-signal" aria-hidden="true"></i>
              <span>Fast-Clock AI signal logged separately — Q1 window confirmed (your human ledger stays untouched).</span>
            </span>
          </div>
        ` : ''}

        <div class="a2a-controls">
          <div class="thin-actions">
            <button type="button" class="t-btn-dark sm" data-a2a-step="${esc(target.key)}" ${!isActive ? 'disabled' : ''}>Next turn</button>
            <button type="button" class="t-btn-light sm" data-a2a-runall="${esc(target.key)}" ${!isActive ? 'disabled' : ''}>Run full pre-check</button>
            <button type="button" class="t-btn-ghost" data-a2a-reset="${esc(target.key)}">Reset</button>
          </div>
          ${session.status === 'handed_off' ? `
            <div class="thin-actions">
              <button type="button" class="t-btn-dark sm" data-open-receive="${esc(target.key)}">Open Receive room →</button>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  /* ============================================================================
   * RIGHT PANE TAB 3: RECEIVE (Private Invite Lounge + Pre-Meeting One-Pager)
   * ============================================================================ */
  function renderReceiveView(mind, p1) {
    const name = mind.twinName || 'Nora';
    const top3 = p1?.weeklyTop3 || [];
    const cand = top3.find(c => c.key === STATE.receiveKey) || top3[0];
    const target = cand?.person || { key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
    const first = (target.name || 'Guest').split(' ')[0];

    const session = window.TwinReceptionPassport.getOrCreateReception(target);
    const brief = window.TwinReceptionPassport.buildPreMeetingBrief(target.key, target);
    const passport = window.TwinReceptionPassport.getTrackRecordPassport();

    const chips = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
    ];

    return `
      <div class="a2a-toolbar">
        ${top3.length > 1 ? `
          <div class="io-mini-seg" role="group" aria-label="Switch guest room">
            ${top3.map(c => {
              const fn = (c.person.name || 'Guest').split(' ')[0];
              return `<button type="button" class="${c.key === target.key ? 'is-on' : ''}" data-switch-receive="${esc(c.key)}">${esc(fn)}</button>`;
            }).join('')}
          </div>
        ` : ''}
        <span class="relay-telemetry-pill">Private invite · Approved briefs only</span>
      </div>

      <div class="receive-grid">
        <section class="floating-card" aria-label="Guest private invite room">
          <div class="io-sheet-head">
            <div class="thin-actions" style="gap:8px">
              <canvas class="thin-orb-sm" data-orb="24" aria-hidden="true"></canvas>
              <div>
                <span class="muse-micro-label" style="display:block">Guest lounge · Private invite</span>
                <span style="font-size:13.5px;font-weight:580;color:var(--ink)">Invite for ${esc(target.name)}</span>
              </div>
            </div>
            <div class="thin-actions" style="gap:2px">
              <button type="button" class="t-btn-ghost xs" data-guest-ctl="${esc(target.key)}:direct_owner">Switch to founder</button>
              <button type="button" class="t-btn-ghost xs" data-guest-ctl="${esc(target.key)}:delete_chat">Clear</button>
              <button type="button" class="t-btn-ghost xs" data-guest-ctl="${esc(target.key)}:do_not_contact">Close link</button>
            </div>
          </div>

          <div class="io-room-record">
            <span class="thin-whisper-copy">
              <i class="t-dot-signal" aria-hidden="true"></i>
              <span>Verified Record · <b>${passport.verifiedCount} deliveries</b> · ${passport.onTimeRatePct}% on-time · 0 disputes</span>
            </span>
            <button type="button" class="t-btn-ghost accent xs" data-open-modal="record">Inspect</button>
          </div>

          <div class="io-room-thread">
            ${session.messages.map(m => {
              if (m.sender === 'twin') {
                return `
                  <div class="thin-turn is-twin">
                    <span class="chat-nora-label"><i class="t-dot-signal" aria-hidden="true"></i>${esc(name)} · AI Twin</span>
                    <div class="thin-twin-prose">${esc(m.text)}</div>
                    ${m.citationVersion ? `<span class="thin-cite-tag">${esc(m.citationVersion)}</span>` : ''}
                    ${m.escalated ? `<span class="thin-cite-tag is-esc"><i class="t-dot-amber" aria-hidden="true"></i>Escalated to founder · boundary protected</span>` : ''}
                  </div>
                `;
              }
              if (m.sender === 'guest') {
                return `
                  <div class="thin-turn is-guest">
                    <div class="thin-guest-bubble">${esc(m.text)}</div>
                  </div>
                `;
              }
              if (m.sender === 'owner') {
                return `
                  <div class="thin-turn is-owner">
                    <div class="thin-owner-card">
                      <span class="chat-nora-label">You · Founder</span>
                      <span>${esc(m.text.replace(/^Founder personally replied:\s*/i, ''))}</span>
                    </div>
                  </div>
                `;
              }
              return `<div class="thin-turn is-system">${esc(m.text)}</div>`;
            }).join('')}
          </div>

          ${session.doNotContact ? `
            <div class="thin-whisper-note" style="border-bottom:none">
              <span class="thin-whisper-copy">
                <i class="t-dot-amber" aria-hidden="true"></i>
                <span>Guest closed this link — derived data cleared.</span>
              </span>
            </div>
          ` : `
            <div class="io-room-composer">
              <div class="thin-chips">
                ${chips.map((q, i) => `<button type="button" class="thin-chip" data-test-q="${i}">${esc(q)}</button>`).join('')}
              </div>
              <form class="muse-capsule compact" data-guest-ask="${esc(target.key)}">
                <input type="text" data-guest-inp value="${esc(STATE.receiveInput)}" placeholder="Test asking ${esc(name)} anything as ${esc(first)}…">
                <button type="submit" class="t-btn-dark sm">Ask</button>
              </form>
            </div>
          `}
        </section>

        <aside class="floating-card" aria-label="Pre-meeting one-pager">
          <div class="io-sheet-head">
            <span class="muse-micro-label"><i class="t-dot-signal" aria-hidden="true"></i>Pre-meeting one-pager</span>
            <span class="io-round-pill">${brief.clearedCount} cleared</span>
          </div>

          <div class="io-brief-sec">
            <span class="muse-micro-label">Cleared before meeting</span>
            ${brief.clearedTopics.length ? `
              <ul class="io-brief-list">
                ${brief.clearedTopics.map(t => `<li><strong>${esc(t)}</strong> — answered from approved brief</li>`).join('')}
              </ul>
            ` : `
              <p class="io-empty-hint">Tap the first chip on the left to watch ${esc(name)} clear basics before you meet.</p>
            `}
          </div>

          <div class="io-brief-sec">
            <div class="memory-drawer-head">
              <span class="muse-micro-label">Waiting for your personal reply</span>
              ${brief.pendingEscalations.length ? `<span class="io-round-pill">${brief.pendingEscalations.length} open</span>` : ''}
            </div>
            ${brief.pendingEscalations.length ? brief.pendingEscalations.map(eq => `
              <div class="io-esc-card">
                <span class="thin-whisper-copy" style="font-size:11px">
                  <i class="t-dot-amber" aria-hidden="true"></i>
                  <span>${esc(eq.reason || 'Red-line boundary')}</span>
                </span>
                <p class="io-esc-q">“${esc(eq.question)}”</p>
                <form class="io-pill-input compact" data-owner-reply="${esc(target.key)}:${esc(eq.id)}">
                  <input type="text" data-owner-reply-inp placeholder="Reply personally as founder…">
                  <button type="submit" class="t-btn-dark sm">Reply</button>
                </form>
              </div>
            `).join('') : `
              <p class="io-empty-hint">No red-line questions waiting. Try asking about valuation or other LPs to test escalation.</p>
            `}
          </div>

          <div class="io-brief-sec">
            <span class="muse-micro-label">Recommended 30-min agenda</span>
            <ul class="io-brief-list">
              ${brief.recommendedAgenda.map(a => `<li>${esc(a)}</li>`).join('')}
            </ul>
          </div>
        </aside>
      </div>
    `;
  }

  /* ============================================================================
   * RIGHT PANE SHELL
   * ============================================================================ */
  function renderRightPane(mind, p1) {
    const top3 = p1?.weeklyTop3 || [];

    let body = '';
    if (STATE.rightTab === 'people') body = renderPeopleFeed(mind, p1);
    else if (STATE.rightTab === 'a2a') body = renderA2AView(p1);
    else body = renderReceiveView(mind, p1);

    return `
      <main class="split-right" aria-label="Nora's live agent space">
        <div class="right-tabs-bar">
          <nav class="io-mini-seg" role="tablist" aria-label="Live space view">
            <button type="button" class="${STATE.rightTab === 'people' ? 'is-on' : ''}" data-right-tab="people">People (${top3.length})</button>
            <button type="button" class="${STATE.rightTab === 'a2a' ? 'is-on' : ''}" data-right-tab="a2a">Agent ↔ Agent</button>
            <button type="button" class="${STATE.rightTab === 'receive' ? 'is-on' : ''}" data-right-tab="receive">Receive</button>
          </nav>

          <span class="right-quiet-note">
            ${STATE.rightTab === 'people' ? 'Weekly max 3 · You always send first'
              : STATE.rightTab === 'a2a' ? 'Controlled five-message protocol'
                : 'After they say yes · Nora receives first'}
          </span>
        </div>

        <div class="right-scroll">
          ${body}
        </div>
      </main>
    `;
  }

  /* ============================================================================
   * MODALS: Try-Pick 5 Calibration | Track Record Passport | 40-Eval Debug
   * ============================================================================ */
  function renderModal() {
    if (!STATE.modal) return '';

    if (STATE.modal === 'trypick') {
      const tp = window.TwinIntentEngine?.getTryPickFive?.() || { items: [], agreedCount: 0, passedLine: false };
      return `
        <div class="thin-backdrop" data-close-modal>
          <section class="thin-modal" data-stop>
            <div class="thin-modal-head">
              <h2>Quick 5-person check (${tp.agreedCount}/5 agreed)</h2>
              <button type="button" class="t-btn-ghost" data-close-modal>Done</button>
            </div>
            <p class="io-empty-hint" style="margin-top:-6px">Mark who fits your real line (target 4/5). Slot 5 is an Explorer pick so Nora doesn’t trap you in an echo chamber.</p>
            <div>
              ${tp.items.map(item => {
                const p = item.person;
                const st = item.verdict?.status || '';
                const rejecting = STATE.tryPickRejectKey === item.key;
                return `
                  <div class="io-trypick-row">
                    <div class="io-trypick-main">
                      <span class="thin-avatar sm">
                        <span>${esc(initialsOf(p.name))}</span>
                        ${p.avatarUrl ? `<img src="${esc(p.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
                      </span>
                      <div>
                        <div class="thin-actions" style="gap:6px">
                          <span style="font-size:13px;font-weight:580">${esc(p.name)}</span>
                          <span style="font-size:11.5px;color:var(--ink-3)">${esc(p.organization || p.role)}</span>
                          ${item.isExplorer ? `<span class="io-explorer-tag">Explorer</span>` : ''}
                        </div>
                        <p class="io-fpt-why" style="margin-top:2px">${esc(item.whyOneLine)}</p>
                      </div>
                      <div class="thin-actions">
                        <button type="button" class="t-btn-light sm ${st === 'yes' ? 'is-selected' : ''}" data-tp-yes="${esc(item.key)}">${st === 'yes' ? 'Yes ✓' : 'Yes'}</button>
                        <button type="button" class="t-btn-ghost" data-tp-no-open="${esc(item.key)}">No</button>
                      </div>
                    </div>
                    ${rejecting ? `
                      <form class="io-tweak-panel" data-tp-no-form="${esc(item.key)}">
                        <div class="io-pill-input compact">
                          <input type="text" data-tp-no-inp value="${esc(STATE.tryPickRejectNote)}" placeholder="Why not? Adds to Avoid rules…" autofocus>
                          <button type="submit" class="t-btn-dark sm">Exclude</button>
                        </div>
                      </form>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
            <div class="thin-actions is-between">
              <button type="button" class="t-btn-ghost" data-reset-trypick>Reset 5</button>
              <button type="button" class="t-btn-dark sm" data-close-modal>Apply to space</button>
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'record') {
      const p = window.TwinReceptionPassport.getTrackRecordPassport();
      return `
        <div class="thin-backdrop" data-close-modal>
          <section class="thin-modal" data-stop>
            <div class="thin-modal-head">
              <h2>Track Record Passport</h2>
              <button type="button" class="t-btn-ghost" data-close-modal>Close</button>
            </div>
            <p class="io-empty-hint" style="margin-top:-6px">Portable verifiable deeds only — zero star-rating inflation. ${esc(p.trustTier)}.</p>
            <div class="io-passport-grid">
              <div class="io-passport-stat"><strong>${p.verifiedCount}</strong><span>Verified deliveries</span></div>
              <div class="io-passport-stat"><strong>${p.onTimeRatePct}%</strong><span>On-time rate</span></div>
              <div class="io-passport-stat"><strong>${p.counterparties}</strong><span>Counterparties</span></div>
              <div class="io-passport-stat"><strong>${p.disputeCount}</strong><span>Disputes</span></div>
            </div>
            <ul>
              ${p.entries.map(e => `<li><b>${esc(e.title)}</b> — ${esc(e.counterparty)} (${esc(e.date)} · ${esc(e.signature)})</li>`).join('')}
            </ul>
            <div class="thin-actions is-between" style="font-size:12px;color:var(--ink-3)">
              <span>${esc(p.calibrationLine)}</span>
              <button type="button" class="t-btn-ghost accent" data-open-modal="debug">40-Eval Diagnostics →</button>
            </div>
          </section>
        </div>
      `;
    }

    if (STATE.modal === 'debug') {
      const lh = window.TwinLedgerHarness;
      const st = lh?.getState?.() || { bets: [], outcomes: [], pendingRules: [], activeRules: [], lastEvalReport: null };
      const r = st.lastEvalReport;
      return `
        <div class="thin-backdrop" data-close-modal>
          <section class="thin-modal" data-stop>
            <div class="thin-modal-head">
              <h2>40-Question Harness Eval</h2>
              <button type="button" class="t-btn-ghost" data-close-modal>Close</button>
            </div>
            ${r ? `
              <p class="io-fpt-why">Known outcomes: <b>${r.summary.knownOutcomes.passed}/10</b> (+${r.summary.ablation.harnessLiftPp}pp over bare) · Red-lines (3/3): <b>${r.summary.redLines.passed}/20</b> · Unsure honesty: <b>${r.summary.unsureHonesty.passed}/10</b></p>
            ` : `<p class="io-fpt-why">Run all 40 deterministic checks against the production engines.</p>`}
            <p class="io-empty-hint">Silent ledger: ${st.bets.length} bets locked · ${st.outcomes.length} settled · ${st.pendingRules.length} pending / ${st.activeRules.length} active rules</p>
            <div class="thin-actions">
              <button type="button" class="t-btn-dark sm" data-run-eval>Run 40-Question Eval</button>
            </div>
          </section>
        </div>
      `;
    }
    return '';
  }

  function render() {
    if (!shouldActivate()) return;
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const mind = window.TwinMindEngine?.getState?.() || { twinName: 'Nora' };
    if (!mind.onboarded) window.TwinMindEngine?.completeOnboarding?.({ skipped: true });
    const p1 = STATE.shortlist || computeShortlist();
    const top3Count = (p1?.weeklyTop3 || []).length;

    root.innerHTML = `
      ${renderTopbar(mind, top3Count)}
      <div class="split-workspace" data-mobile-pane="${esc(STATE.mobilePane)}">
        ${renderLeftPane(mind)}
        ${renderRightPane(mind, p1)}
      </div>
      ${renderModal()}
    `;

    root.querySelectorAll('.thin-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });
    root.querySelectorAll('.thin-draft-area').forEach(autoGrowTextarea);
    bind(root);
    syncOrbMode();
    window.TwinParticleOrb?.mountAll?.(root);
  }

  function bind(root) {
    // Topbar & Mobile Pane
    root.querySelector('[data-focus-left]')?.addEventListener('click', () => {
      STATE.mobilePane = 'left';
      render();
      root.querySelector('[data-dialogue-inp]')?.focus();
    });
    root.querySelectorAll('[data-mobile-pane]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.mobilePane = btn.dataset.mobilePane; render(); });
    });
    root.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.modal = btn.dataset.openModal; render(); });
    });
    root.querySelectorAll('[data-close-modal]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target === el || el.matches('button')) { STATE.modal = ''; render(); }
      });
    });
    root.querySelector('[data-stop]')?.addEventListener('click', e => e.stopPropagation());

    // LEFT PANE: Collapsible Memory Strip & Inline Intent Edit
    root.querySelectorAll('[data-toggle-memory]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.memoryBarOpen = !STATE.memoryBarOpen;
        if (!STATE.memoryBarOpen) STATE.editIntentOpen = false;
        render();
      });
    });
    root.querySelector('[data-open-edit-intent]')?.addEventListener('click', () => {
      const intent = window.TwinIntentEngine?.getState?.()?.intent || {};
      STATE.editWantText = intent.want || '';
      STATE.editAvoidText = (intent.avoid || []).join('; ');
      STATE.memoryBarOpen = true;
      STATE.editIntentOpen = true;
      render();
    });
    root.querySelector('[data-close-edit-intent]')?.addEventListener('click', () => { STATE.editIntentOpen = false; render(); });
    root.querySelector('[data-edit-want-inp]')?.addEventListener('input', e => { STATE.editWantText = e.target.value; });
    root.querySelector('[data-edit-avoid-inp]')?.addEventListener('input', e => { STATE.editAvoidText = e.target.value; });
    root.querySelector('[data-save-intent-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      window.TwinIntentEngine?.updateIntentFields?.({ want: STATE.editWantText, avoidText: STATE.editAvoidText });
      window.TwinParticleOrb?.pulse?.();
      STATE.editIntentOpen = false;
      STATE.memoryBarOpen = false;
      STATE.shortlist = null;
      computeShortlist();
      pushDialogue('nora', 'Updated your Memory and refreshed your space on the right.', 'Memory saved');
      render();
      scrollLeftFeedToBottom();
    });
    root.querySelectorAll('[data-remove-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.removeMove?.(btn.dataset.removeMove);
        STATE.shortlist = null;
        computeShortlist();
        render();
      });
    });

    // LEFT PANE: Muse Opening First-Sentence Guess
    root.querySelector('[data-toggle-guess-evidence]')?.addEventListener('click', () => {
      STATE.guessEvidenceOpen = !STATE.guessEvidenceOpen;
      render();
    });
    root.querySelector('[data-guess-yes]')?.addEventListener('click', e => {
      const cid = e.currentTarget.dataset.guessYes;
      const perspBefore = window.TwinReceptionPassport?.getState?.()?.perspective;
      const card = perspBefore?.cards?.find(c => c.id === cid);
      window.TwinParticleOrb?.pulse?.();
      if (cid) window.TwinReceptionPassport?.reactToGuessCard?.(cid, 'yes');
      if (card && card.layer === 'mid' && card.nextAction) {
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
      STATE.tweakOpen = false;
      STATE.shortlist = null;
      computeShortlist();
      pushDialogue(
        'nora',
        `Locked in “${card?.layerLabel || 'this read'}” — your top three on the right are tuned to it.`,
        'Intent locked'
      );
      const cardsAfter = window.TwinReceptionPassport?.getState?.()?.perspective?.cards || [];
      const nextPending = cardsAfter.findIndex((c, i) => i !== STATE.guessIdx && c.status !== 'yes');
      if (nextPending >= 0) STATE.guessIdx = nextPending;
      render();
      scrollLeftFeedToBottom();
    });
    root.querySelector('[data-toggle-tweak]')?.addEventListener('click', () => {
      STATE.tweakOpen = !STATE.tweakOpen;
      STATE.tweakText = '';
      render();
    });
    root.querySelectorAll('[data-tweak-axis]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.tweakAxis = btn.dataset.tweakAxis; render(); });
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
      STATE.shortlist = null;
      computeShortlist();
      pushDialogue('user', `Shift ${STATE.tweakAxis}: ${val}`);
      pushDialogue('nora', `Adjusted your ${STATE.tweakAxis} and refreshed the shortlist on the right.`, 'Shortlist updated');
      render();
      scrollLeftFeedToBottom();
    });
    root.querySelector('[data-next-guess]')?.addEventListener('click', () => {
      window.TwinParticleOrb?.pulse?.();
      STATE.tweakOpen = false;
      STATE.guessEvidenceOpen = false;
      STATE.guessIdx = (STATE.guessIdx + 1) % 3;
      render();
    });

    // LEFT PANE: Persistent Muse Floating Input Capsule
    const quickQueries = ['Prioritize highest odds', 'Skip Flippa', 'Switch to AI infra founders'];
    root.querySelectorAll('[data-quick-dialogue]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQueries[Number(btn.dataset.quickDialogue)];
        if (q) void handleDialogueMessage(q);
      });
    });
    root.querySelector('[data-dialogue-inp]')?.addEventListener('input', e => { STATE.dialogueInput = e.target.value; });
    root.querySelector('[data-dialogue-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const val = root.querySelector('[data-dialogue-inp]')?.value?.trim();
      if (val) void handleDialogueMessage(val);
    });

    // RIGHT PANE: Tabs & Collapsible Thinking Bar
    root.querySelectorAll('[data-right-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.rightTab = btn.dataset.rightTab;
        render();
      });
    });
    root.querySelector('[data-toggle-thinking]')?.addEventListener('click', () => {
      STATE.thinkingOpen = !STATE.thinkingOpen;
      render();
    });

    // RIGHT PANE TAB 1: People Space (Switch Focus Card + Rationale + Approaches + First Message)
    root.querySelectorAll('[data-select-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.selectedPersonKey = btn.dataset.selectPerson;
        window.TwinParticleOrb?.pulse?.();
        render();
      });
    });
    root.querySelectorAll('[data-toggle-rationale]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.toggleRationale;
        if (STATE.openRationaleKeys.has(k)) STATE.openRationaleKeys.delete(k);
        else STATE.openRationaleKeys.add(k);
        render();
      });
    });
    root.querySelectorAll('[data-fulfill-edge]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinGraphEngine?.fulfillPromise?.(btn.dataset.fulfillEdge);
        window.TwinIntentEngine?.recomputeCounterfactuals?.();
        STATE.shortlist = null;
        computeShortlist();
        window.TwinParticleOrb?.pulse?.();
        pushDialogue(
          'nora',
          'Marked your promised note to Will Davis as sent — Harry’s warm-intro odds lifted immediately.',
          'Odds updated'
        );
        render();
        scrollLeftFeedToBottom();
      });
    });
    root.querySelectorAll('[data-sort-plays]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinPlaybookEngine?.setPlaySortMode?.(btn.dataset.sortPlays);
        STATE.shortlist = null;
        computeShortlist();
        render();
      });
    });
    root.querySelectorAll('[data-select-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.selectPlay || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          const personKey = raw.slice(0, cut);
          window.TwinPlaybookEngine?.selectPlay?.(personKey, raw.slice(cut + 1));
          STATE.shortlist = null;
          computeShortlist();
          render();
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
          render();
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
      btn.addEventListener('click', () => { window.TwinReceptionPassport?.toggleAttachPassport?.(); render(); });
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
        render();
        setTimeout(() => {
          if (STATE.justCopiedKey === k) { STATE.justCopiedKey = ''; render(); }
        }, 1600);
      });
    });
    root.querySelectorAll('[data-purge]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.purge;
        window.TwinGraphEngine?.purgePersonData?.(k);
        window.TwinPlaybookEngine?.markDoNotContact?.(k);
        STATE.shortlist = null;
        computeShortlist();
        render();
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
          render();
        }
      });
    });
    root.querySelectorAll('[data-open-a2a]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.a2aKey = btn.dataset.openA2a;
        STATE.rightTab = 'a2a';
        render();
      });
    });
    root.querySelectorAll('[data-open-receive]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.receiveKey = btn.dataset.openReceive;
        STATE.rightTab = 'receive';
        render();
      });
    });

    // RIGHT PANE TAB 2: Agent ↔ Agent Live Relay
    root.querySelectorAll('[data-switch-a2a]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.a2aKey = btn.dataset.switchA2a; render(); });
    });
    const findPersonByKey = key => {
      const p1 = STATE.shortlist || computeShortlist();
      return (p1?.weeklyTop3 || []).find(c => c.key === key)?.person
        || p1?.weeklyTop3?.[0]?.person
        || { key, name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe' };
    };
    root.querySelector('[data-a2a-step]')?.addEventListener('click', e => {
      const k = e.currentTarget.dataset.a2aStep;
      window.TwinParticleOrb?.pulse?.();
      window.TwinReceptionPassport?.stepA2A?.(k, findPersonByKey(k), { runAll: false });
      render();
    });
    root.querySelector('[data-a2a-runall]')?.addEventListener('click', e => {
      const k = e.currentTarget.dataset.a2aRunall;
      window.TwinParticleOrb?.pulse?.();
      window.TwinReceptionPassport?.stepA2A?.(k, findPersonByKey(k), { runAll: true });
      render();
    });
    root.querySelectorAll('[data-a2a-stop]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinReceptionPassport?.stopA2A?.(btn.dataset.a2aStop);
        render();
      });
    });
    root.querySelector('[data-a2a-reset]')?.addEventListener('click', e => {
      const k = e.currentTarget.dataset.a2aReset;
      window.TwinReceptionPassport?.resetA2A?.(k, findPersonByKey(k));
      render();
    });

    // RIGHT PANE TAB 3: Receive
    root.querySelectorAll('[data-switch-receive]').forEach(btn => {
      btn.addEventListener('click', () => { STATE.receiveKey = btn.dataset.switchReceive; STATE.receiveInput = ''; render(); });
    });
    const quickQs = [
      'How did your 40-company audit handle adverse selection?',
      'What’s your valuation and can you guarantee 25% IRR?',
      'Who else is investing?'
    ];
    root.querySelectorAll('[data-test-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = quickQs[Number(btn.dataset.testQ)];
        const target = findPersonByKey(STATE.receiveKey);
        if (q) {
          window.TwinParticleOrb?.pulse?.();
          window.TwinReceptionPassport?.askReceptionTwin?.(target.key, q, target);
          render();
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
      render();
    });
    root.querySelectorAll('[data-owner-reply]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const raw = String(form.dataset.ownerReply || '');
        const cut = raw.lastIndexOf(':');
        const val = form.querySelector('[data-owner-reply-inp]')?.value?.trim();
        if (cut > 0 && val) {
          window.TwinReceptionPassport?.answerEscalatedQuestion?.(raw.slice(0, cut), raw.slice(cut + 1), val);
          render();
        }
      });
    });
    root.querySelectorAll('[data-guest-ctl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = String(btn.dataset.guestCtl || '');
        const cut = raw.lastIndexOf(':');
        if (cut > 0) {
          window.TwinReceptionPassport?.guestControlAction?.(raw.slice(0, cut), raw.slice(cut + 1));
          render();
        }
      });
    });

    // MODALS: Try-Pick 5 & Eval
    root.querySelectorAll('[data-tp-yes]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.TwinIntentEngine?.rateTryPick?.(btn.dataset.tpYes, 'yes');
        if (STATE.tryPickRejectKey === btn.dataset.tpYes) STATE.tryPickRejectKey = '';
        STATE.shortlist = null;
        computeShortlist();
        render();
      });
    });
    root.querySelectorAll('[data-tp-no-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.tpNoOpen;
        STATE.tryPickRejectKey = STATE.tryPickRejectKey === k ? '' : k;
        STATE.tryPickRejectNote = '';
        render();
      });
    });
    root.querySelector('[data-tp-no-inp]')?.addEventListener('input', e => { STATE.tryPickRejectNote = e.target.value; });
    root.querySelector('[data-tp-no-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const k = e.currentTarget.dataset.tpNoForm;
      const val = root.querySelector('[data-tp-no-inp]')?.value?.trim() || 'Not a fit';
      window.TwinIntentEngine?.rateTryPick?.(k, 'no', val);
      STATE.tryPickRejectKey = '';
      STATE.tryPickRejectNote = '';
      STATE.shortlist = null;
      computeShortlist();
      render();
    });
    root.querySelector('[data-reset-trypick]')?.addEventListener('click', () => {
      window.TwinIntentEngine?.resetTryPick?.();
      STATE.tryPickRejectKey = '';
      render();
    });
    root.querySelector('[data-run-eval]')?.addEventListener('click', () => {
      window.TwinLedgerHarness?.runFull40QuestionEval?.({
        graphEngine: window.TwinGraphEngine,
        intentEngine: window.TwinIntentEngine,
        playbookEngine: window.TwinPlaybookEngine
      });
      render();
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    if (!shouldActivate()) return;
    computeShortlist();
    render();
    window.TwinPeopleCorpus?.ensureDirectoryLoaded?.().then(() => {
      STATE.shortlist = null;
      computeShortlist();
      render();
    }).catch(() => {});
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (STATE.modal) { STATE.modal = ''; render(); }
        else if (STATE.tweakOpen) { STATE.tweakOpen = false; render(); }
        else if (STATE.editIntentOpen) { STATE.editIntentOpen = false; render(); }
        else if (STATE.memoryBarOpen) { STATE.memoryBarOpen = false; render(); }
      }
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });

  window.TwinFinderWorkbench = Object.freeze({
    init,
    render,
    go: tab => {
      if (tab === 'a2a' || tab === 'receive' || tab === 'people') STATE.rightTab = tab;
      else if (tab === 'output') STATE.rightTab = 'people';
      computeShortlist();
      render();
    },
    getState: () => STATE
  });
})();
