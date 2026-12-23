/* Quiet Editorial In-App Messages Drawer: Silent background reply learning + Compact Playable Voice Strip (Option 2B). */
(() => {
  const THREADS_KEY = 'loka.day1.messages.v1';
  const TWIN_LINE = {
    number: '+1 (415) 555-0194',
    disclaimer: 'Monday voice preview · no live carrier call'
  };
  const WAVE_HEIGHTS = [10, 18, 26, 16, 28, 22, 14, 24, 28, 18, 26, 14, 22, 27, 16, 24, 18, 12, 22, 26, 16, 12, 20, 14];

  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';

  const STATE = {
    open: false,
    view: 'list',          // 'list' | 'thread'
    activeKey: null,
    callAuthOpen: false,
    callGoalDraft: '',
    draftText: '',
    currentGoal: '',
    playingCallId: null,
    playingLineIdx: -1,
    playToken: 0,
    onEvolvedCallback: null
  };

  function readThreads() {
    try {
      const parsed = JSON.parse(localStorage.getItem(THREADS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveThreads(threads) {
    try { localStorage.setItem(THREADS_KEY, JSON.stringify(threads)); } catch {}
    syncTopbarCount();
    return threads;
  }

  function getThread(candidateKey) {
    return readThreads().find(t => t.candidateKey === candidateKey) || null;
  }

  function ensureThread(person) {
    const threads = readThreads();
    let thread = threads.find(t => t.candidateKey === person.key);
    if (!thread) {
      thread = {
        threadId: 'thr_' + person.key,
        candidateKey: person.key,
        person: {
          key: person.key,
          name: person.name,
          role: person.role || '',
          organization: person.organization || '',
          avatarUrl: person.avatarUrl || '',
          bio: person.bio || '',
          askFirst: person.askFirst || '',
          roleCategory: person.roleCategory || 'founder',
          counterparty: person.counterparty || null,
          channel: person.contactWaterfall?.selectedChannel || 'LokaChat'
        },
        status: 'ready',
        updatedAt: Date.now(),
        messages: []
      };
      threads.unshift(thread);
      saveThreads(threads);
    }
    return thread;
  }

  function updateThread(candidateKey, mutator) {
    const threads = readThreads();
    const idx = threads.findIndex(t => t.candidateKey === candidateKey);
    if (idx < 0) return null;
    mutator(threads[idx]);
    threads[idx].updatedAt = Date.now();
    const updated = threads.splice(idx, 1)[0];
    threads.unshift(updated);
    saveThreads(threads);
    return updated;
  }

  function stopVoicePlayback({ rerender = false } = {}) {
    STATE.playToken++;
    STATE.playingCallId = null;
    STATE.playingLineIdx = -1;
    try { window.speechSynthesis?.cancel(); } catch {}
    if (rerender && STATE.open) render();
  }

  function playSoftChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.028, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      gain.connect(ctx.destination);
      [440, 554].forEach(freq => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.36);
      });
      setTimeout(() => ctx.close().catch(() => {}), 500);
    } catch {}
  }

  function speakVoiceLine(line, token) {
    return new Promise(resolve => {
      const fallbackMs = Math.max(2000, Math.min(4200, (line.text || '').length * 40));
      if (!('speechSynthesis' in window)) {
        setTimeout(resolve, fallbackMs);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(line.text);
        u.lang = 'en-US';
        u.rate = 1.05;
        u.pitch = line.speaker === 'Nora' ? 1.08 : 0.9;
        let settled = false;
        const done = () => { if (!settled) { settled = true; resolve(); } };
        u.onend = done;
        u.onerror = done;
        window.speechSynthesis.speak(u);
        setTimeout(() => { if (token === STATE.playToken) done(); }, fallbackMs + 2600);
      } catch {
        setTimeout(resolve, fallbackMs);
      }
    });
  }

  function updateVoiceStripDom(callId, activeIdx, totalLines, isPlaying) {
    const card = document.querySelector(`[data-voice-card="${CSS.escape(callId)}"]`);
    if (!card) return;
    const playBtn = card.querySelector('[data-play-voice]');
    const timeEl = card.querySelector('[data-voice-time]');
    const bars = card.querySelectorAll('.voice-bar');
    const lines = card.querySelectorAll('.voice-line');

    if (playBtn) {
      playBtn.textContent = isPlaying ? '❚❚' : '▶';
      playBtn.setAttribute('aria-label', isPlaying ? 'Pause voice preview' : 'Play voice preview');
    }
    if (timeEl) {
      if (!isPlaying) {
        timeEl.textContent = '0:15';
      } else {
        const sec = Math.min(15, Math.max(3, Math.round(((activeIdx + 1) / Math.max(1, totalLines)) * 15)));
        timeEl.textContent = `0:${String(sec).padStart(2, '0')}`;
      }
    }

    const limit = isPlaying && activeIdx >= 0
      ? Math.round(((activeIdx + 1) / Math.max(1, totalLines)) * bars.length)
      : 0;

    bars.forEach((bar, i) => {
      bar.classList.remove('is-nora', 'is-agent');
      if (isPlaying && i < limit) {
        const currentSpeaker = lines[activeIdx]?.dataset?.speaker || 'Nora';
        bar.classList.add(currentSpeaker === 'Nora' ? 'is-nora' : 'is-agent');
      }
    });

    lines.forEach((el, i) => {
      el.classList.toggle('is-speaking', isPlaying && i === activeIdx);
    });
  }

  async function togglePlayVoiceStrip(thread, callId) {
    if (STATE.playingCallId === callId) {
      stopVoicePlayback();
      updateVoiceStripDom(callId, -1, 4, false);
      return;
    }

    const record = (thread.messages || []).find(m => m.id === callId);
    const transcript = record?.transcript || [];
    if (!transcript.length) return;

    stopVoicePlayback();
    const token = STATE.playToken;
    STATE.playingCallId = callId;
    playSoftChime();

    for (let i = 0; i < transcript.length; i++) {
      if (token !== STATE.playToken) return;
      STATE.playingLineIdx = i;
      updateVoiceStripDom(callId, i, transcript.length, true);
      await speakVoiceLine(transcript[i], token);
    }

    if (token !== STATE.playToken) return;
    STATE.playingCallId = null;
    STATE.playingLineIdx = -1;
    updateVoiceStripDom(callId, -1, transcript.length, false);
  }

  function syncTopbarCount() {
    const badge = document.getElementById('quietMsgCount');
    const threads = readThreads().filter(t => t.messages.length > 0);
    if (badge) {
      badge.textContent = String(threads.length);
      badge.hidden = threads.length === 0;
    }
    document.querySelectorAll('[data-card-message-btn]').forEach(btn => {
      const k = btn.dataset.cardMessageBtn;
      const t = threads.find(item => item.candidateKey === k);
      if (!t || !t.messages.length) {
        btn.textContent = 'Message';
        btn.classList.remove('is-replied', 'is-sent');
      } else if (t.status === 'replied') {
        btn.textContent = 'Replied';
        btn.classList.add('is-replied');
        btn.classList.remove('is-sent');
      } else if (t.status === 'agent_handoff') {
        btn.textContent = 'Introduced';
        btn.classList.add('is-replied');
        btn.classList.remove('is-sent');
      } else {
        btn.textContent = 'Sent';
        btn.classList.add('is-sent');
        btn.classList.remove('is-replied');
      }
    });
  }

  function ensureDrawerRoot() {
    let root = document.getElementById('twinMessagesDrawer');
    if (root) return root;
    root = document.createElement('aside');
    root.id = 'twinMessagesDrawer';
    root.className = 'quiet-drawer quiet-msg-drawer';
    root.setAttribute('aria-label', 'Messages');
    root.hidden = true;
    document.body.append(root);

    let backdrop = document.getElementById('twinDrawerBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'twinDrawerBackdrop';
      backdrop.className = 'quiet-backdrop';
      backdrop.hidden = true;
      backdrop.addEventListener('click', close);
      document.body.append(backdrop);
    }
    return root;
  }

  function openInbox() {
    stopVoicePlayback();
    STATE.open = true;
    STATE.view = 'list';
    STATE.callAuthOpen = false;
    render();
  }

  function openThread(person, { goal = '', customDraft = '', onEvolved = null } = {}) {
    stopVoicePlayback();
    const thread = ensureThread(person);
    STATE.open = true;
    STATE.view = 'thread';
    STATE.activeKey = thread.candidateKey;
    STATE.currentGoal = goal || STATE.currentGoal;
    STATE.onEvolvedCallback = onEvolved || STATE.onEvolvedCallback;
    STATE.callAuthOpen = false;

    const dirs = window.TwinMindEngine?.getOutreachDirectives?.() || { style: 'Concise', judgment: 'evidence' };
    // Reply optimizer runs silently in background to sharpen each draft automatically (zero UI clutter)
    const draft = window.TwinReplyOptimizer.composeDraft(thread.person, {
      goal: STATE.currentGoal,
      style: dirs.style,
      judgment: dirs.judgment
    });
    STATE.draftText = customDraft || (thread.messages.length ? '' : draft.text);
    STATE.callGoalDraft = thread.person.askFirst || `Explore how ${thread.person.organization} approached this.`;
    render();
  }

  function close() {
    stopVoicePlayback();
    STATE.open = false;
    const root = document.getElementById('twinMessagesDrawer');
    const backdrop = document.getElementById('twinDrawerBackdrop');
    if (root) root.hidden = true;
    if (backdrop) backdrop.hidden = true;
  }

  function formatTime(ms) {
    try {
      return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(ms);
    } catch {
      return '';
    }
  }

  function renderListView(threads) {
    const activeThreads = threads.filter(t => t.messages.length > 0);
    return `
      <div class="drawer-sheet-handle" aria-hidden="true"></div>
      <div class="drawer-head">
        <h3>Messages</h3>
        <button type="button" class="quiet-close" data-close-drawer aria-label="Close messages">×</button>
      </div>
      <div class="drawer-scroll">
        ${activeThreads.length ? activeThreads.map(t => {
          const last = t.messages.at(-1);
          const preview = last?.kind === 'agent_call_summary'
            ? `Voice intro · ${last.outcome?.suggestedSlot || 'Open to talk'}`
            : (last?.text || '').slice(0, 88);
          const statusLabel = t.status === 'replied' ? 'Replied' : t.status === 'agent_handoff' ? 'Introduced' : 'Sent';
          return `
            <button type="button" class="inbox-row" data-open-existing="${esc(t.candidateKey)}">
              <span class="q-avatar sm" aria-hidden="true">
                <span>${esc(initialsOf(t.person.name))}</span>
                ${t.person.avatarUrl ? `<img src="${esc(t.person.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
              </span>
              <span class="inbox-copy">
                <span class="inbox-top">
                  <strong>${esc(t.person.name)}</strong>
                  <span class="inbox-status is-${esc(t.status)}">${esc(statusLabel)}</span>
                </span>
                <span class="inbox-org">${esc(t.person.role)}${t.person.organization ? ' · ' + esc(t.person.organization) : ''}</span>
                <span class="inbox-preview">${esc(preview)}</span>
              </span>
            </button>
          `;
        }).join('') : `
          <div class="inbox-empty">
            <p>No threads yet. Open any match to write.</p>
          </div>
        `}
      </div>
    `;
  }

  function renderVoiceStrip(m, first) {
    const isPlaying = STATE.playingCallId === m.id;
    const transcript = m.transcript || [];
    const slot = m.outcome?.suggestedSlot || 'Thu 2:00 PM PT';

    return `
      <div class="voice-strip-card" data-voice-card="${esc(m.id)}">
        <div class="voice-strip-head">
          <strong>Nora ↔ ${esc(first)}’s agent</strong>
          <span class="voice-strip-num">${esc(TWIN_LINE.number)}</span>
        </div>

        <div class="voice-player-bar">
          <button type="button" class="voice-play-btn" data-play-voice="${esc(m.id)}" aria-label="${isPlaying ? 'Pause voice preview' : 'Play voice preview'}">${isPlaying ? '❚❚' : '▶'}</button>
          <div class="voice-wave" aria-hidden="true">
            ${WAVE_HEIGHTS.map(h => `<span class="voice-bar" style="height:${h}px"></span>`).join('')}
          </div>
          <span class="voice-time" data-voice-time>0:15</span>
        </div>

        <div class="voice-transcript-compact">
          ${transcript.map((line, i) => `
            <div class="voice-line ${isPlaying && STATE.playingLineIdx === i ? 'is-speaking' : ''}" data-speaker="${esc(line.speaker)}">
              <strong class="${line.speaker === 'Nora' ? 'spk-nora' : 'spk-agent'}">${esc(line.speaker)}:</strong>
              <span>${esc(line.text)}</span>
            </div>
          `).join('')}
        </div>

        <div class="voice-strip-foot">
          <div class="voice-strip-outcome">
            <span class="voice-slot">✓ Open to ${esc(slot)}</span>
            <small>${esc(TWIN_LINE.disclaimer)}</small>
          </div>
          ${m.outcome?.followUpDraft ? `
            <button type="button" class="q-text-btn strong" data-use-a2a-followup="${esc(m.id)}">Use follow-up draft →</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderThreadView(thread) {
    const dirs = window.TwinMindEngine?.getOutreachDirectives?.() || { style: 'Concise', toneLabel: 'Brief', judgment: 'evidence' };
    const first = thread.person.name.split(' ')[0];
    const hasReply = thread.messages.some(m => m.sender === 'them');

    return `
      <div class="drawer-sheet-handle" aria-hidden="true"></div>
      <div class="drawer-head">
        <div class="drawer-head-left">
          <button type="button" class="quiet-back" data-back-inbox aria-label="Back to messages">←</button>
          <span class="q-avatar sm" aria-hidden="true">
            <span>${esc(initialsOf(thread.person.name))}</span>
            ${thread.person.avatarUrl ? `<img src="${esc(thread.person.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
          </span>
          <div class="drawer-person-meta">
            <h3>${esc(thread.person.name)}</h3>
            <p>${esc(thread.person.role)}${thread.person.organization ? ' · ' + esc(thread.person.organization) : ''}</p>
          </div>
        </div>
        <button type="button" class="quiet-close" data-close-drawer aria-label="Close messages">×</button>
      </div>

      <div class="msg-stream-body" id="quietMsgStream">
        ${thread.messages.length === 0 ? `
          <div class="msg-context-note">
            Nora drafted an opener grounded in ${esc(thread.person.organization || 'verified public work')}.
          </div>
        ` : ''}

        ${thread.messages.map(m => {
          if (m.kind === 'twin_note') return '';
          if (m.kind === 'agent_call_summary') return renderVoiceStrip(m, first);
          const isMe = m.sender === 'you';
          return `
            <div class="q-msg-row ${isMe ? 'is-me' : 'is-them'}">
              <div class="q-msg-bubble">${esc(m.text)}</div>
              <span class="q-msg-meta">${formatTime(m.createdAt)}${m.provenance === 'demo_simulated' ? ' · Simulated reply preview' : m.provenance === 'self_reported' ? ' · Logged reply' : ''}</span>
            </div>
          `;
        }).join('')}

        ${STATE.callAuthOpen ? `
          <div class="a2a-auth-card">
            <strong>Let Nora introduce you first</strong>
            <div class="a2a-auth-rows">
              <div><small>From</small><span>Nora · ${esc(TWIN_LINE.number)}</span></div>
              <div><small>To</small><span>${esc(first)}’s agent</span></div>
            </div>
            <label class="a2a-auth-field">
              <small>Question to bring</small>
              <input type="text" data-a2a-goal value="${esc(STATE.callGoalDraft)}">
            </label>
            <p class="a2a-boundary">Checks interest only. Shares no private terms and books nothing without you. ${esc(TWIN_LINE.disclaimer)}.</p>
            <div class="a2a-auth-btns">
              <button type="button" class="q-text-btn" data-cancel-a2a>Cancel</button>
              <button type="button" class="q-btn-navy sm" data-authorize-a2a>Approve &amp; generate voice intro</button>
            </div>
          </div>
        ` : ''}
      </div>

      <div class="msg-drawer-bottom">
        <div class="msg-subtle-actions">
          ${!hasReply ? `<button type="button" class="q-text-btn" data-preview-reply>Preview if they reply →</button>` : '<span></span>'}
          ${!STATE.callAuthOpen ? `<button type="button" class="q-text-btn" data-open-a2a>Have Nora introduce you → <em>Voice intro · Monday preview</em></button>` : ''}
        </div>
        <form class="q-msg-composer" data-msg-form>
          <textarea rows="3" data-msg-input placeholder="Write to ${esc(first)}…" aria-label="Message text">${esc(STATE.draftText)}</textarea>
          <div class="q-msg-composer-foot">
            <span class="q-voice-label">${esc(dirs.toneLabel || 'Brief')}</span>
            <button type="submit" class="q-btn-navy sm">Send</button>
          </div>
        </form>
      </div>
    `;
  }

  function render() {
    const root = ensureDrawerRoot();
    const backdrop = document.getElementById('twinDrawerBackdrop');
    if (!STATE.open) {
      root.hidden = true;
      if (backdrop) backdrop.hidden = true;
      return;
    }
    root.hidden = false;
    if (backdrop) backdrop.hidden = false;

    const threads = readThreads();
    const active = STATE.activeKey ? threads.find(t => t.candidateKey === STATE.activeKey) : null;
    if (STATE.view === 'thread' && active) {
      root.innerHTML = renderThreadView(active);
    } else {
      STATE.view = 'list';
      root.innerHTML = renderListView(threads);
    }

    root.querySelectorAll('.q-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });

    bindDrawerEvents(root, active);
    const stream = document.getElementById('quietMsgStream');
    if (stream) stream.scrollTop = stream.scrollHeight;
    syncTopbarCount();
  }

  function runSilentReplyEvolution(thread) {
    const dirs = window.TwinMindEngine?.getOutreachDirectives?.() || { style: 'Concise', judgment: 'evidence' };
    if (!thread.messages.some(m => m.sender === 'you')) {
      const initial = STATE.draftText.trim() || window.TwinReplyOptimizer.composeDraft(thread.person, {
        goal: STATE.currentGoal,
        style: dirs.style,
        judgment: dirs.judgment
      }).text;
      updateThread(thread.candidateKey, t => {
        t.messages.push({ id: 'm_' + Date.now(), kind: 'text', sender: 'you', text: initial, provenance: 'user_sent', createdAt: Date.now() - 1000 });
        t.status = 'sent';
      });
      window.TwinReplyOptimizer.recordSend(thread.person, { channel: thread.person.channel, provenance: 'demo_simulated' });
    }

    const replyText = window.TwinReplyOptimizer.generateSimulatedReply(thread.person);
    // Silent background learning: updates reply-rate model & future drafts invisibly
    const evolved = window.TwinReplyOptimizer.recordReply(thread.person, {
      provenance: 'demo_simulated',
      channel: thread.person.channel
    });

    updateThread(thread.candidateKey, t => {
      t.messages.push({
        id: 'm_' + Date.now(),
        kind: 'text',
        sender: 'them',
        text: replyText,
        provenance: 'demo_simulated',
        createdAt: Date.now()
      });
      t.status = 'replied';
    });

    window.TwinMindEngine?.ingestEvent?.({ type: 'message_replied', person: thread.person });

    STATE.draftText = `Thanks ${thread.person.name.split(' ')[0]} — Thursday works well. I’ll send a 2-bullet note beforehand so we can jump straight in.`;
    render();
    if (typeof STATE.onEvolvedCallback === 'function') STATE.onEvolvedCallback(evolved);
  }

  function runVoiceIntroPreview(thread) {
    STATE.callAuthOpen = false;
    const first = thread.person.name.split(' ')[0];
    const org = thread.person.organization || 'their team';
    const goal = STATE.callGoalDraft.trim() || `Ask about ${org}’s approach`;
    const callId = 'call_' + Date.now();

    const record = {
      id: callId,
      kind: 'agent_call_summary',
      sender: 'twin',
      createdAt: Date.now(),
      transcript: [
        { speaker: 'Nora', text: `Hi, this is Nora calling from ${TWIN_LINE.number} regarding ${org}. Checking interest only — no confidential terms shared.` },
        { speaker: `${first}’s agent`, text: 'Scope verified. What specific question are you bringing?' },
        { speaker: 'Nora', text: goal },
        { speaker: `${first}’s agent`, text: `Direct fit. ${first} is open to a 15-min slot Thu 2:00 PM PT, or a brief note in Messages.` }
      ],
      outcome: {
        suggestedSlot: 'Thu 2:00 PM PT',
        followUpDraft: `Hi ${first}, Nora just checked in with your agent — thanks for being open to a quick 15-min chat Thu at 2:00 PM PT. Here’s the short context: ${goal}`
      }
    };

    const updated = updateThread(thread.candidateKey, t => {
      t.messages.push(record);
      t.status = 'agent_handoff';
    });
    window.TwinMindEngine?.ingestEvent?.({ type: 'a2a_handoff', person: thread.person });
    render();
    // Auto-start playback right after approval so the voice strip feels immediately alive
    if (updated) void togglePlayVoiceStrip(updated, callId);
  }

  function bindDrawerEvents(root, activeThread) {
    root.querySelector('[data-close-drawer]')?.addEventListener('click', close);
    root.querySelector('[data-back-inbox]')?.addEventListener('click', () => {
      stopVoicePlayback();
      STATE.view = 'list';
      STATE.callAuthOpen = false;
      render();
    });
    root.querySelectorAll('[data-open-existing]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = getThread(btn.dataset.openExisting);
        if (t) openThread(t.person);
      });
    });

    if (!activeThread) return;

    root.querySelector('[data-preview-reply]')?.addEventListener('click', () => runSilentReplyEvolution(activeThread));
    root.querySelector('[data-open-a2a]')?.addEventListener('click', () => { STATE.callAuthOpen = true; render(); });
    root.querySelector('[data-cancel-a2a]')?.addEventListener('click', () => { STATE.callAuthOpen = false; render(); });
    root.querySelector('[data-a2a-goal]')?.addEventListener('input', e => { STATE.callGoalDraft = e.target.value; });
    root.querySelector('[data-authorize-a2a]')?.addEventListener('click', () => runVoiceIntroPreview(activeThread));

    root.querySelectorAll('[data-play-voice]').forEach(btn => {
      btn.addEventListener('click', () => {
        void togglePlayVoiceStrip(activeThread, btn.dataset.playVoice);
      });
    });

    root.querySelectorAll('[data-use-a2a-followup]').forEach(btn => {
      btn.addEventListener('click', () => {
        const msg = activeThread.messages.find(m => m.id === btn.dataset.useA2aFollowup);
        if (msg?.outcome?.followUpDraft) {
          STATE.draftText = msg.outcome.followUpDraft;
          render();
          root.querySelector('[data-msg-input]')?.focus();
        }
      });
    });

    const input = root.querySelector('[data-msg-input]');
    input?.addEventListener('input', e => { STATE.draftText = e.target.value; });

    root.querySelector('[data-msg-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const text = (input?.value || '').trim();
      if (!text) return;
      updateThread(activeThread.candidateKey, t => {
        t.messages.push({ id: 'm_' + Date.now(), kind: 'text', sender: 'you', text, provenance: 'user_sent', createdAt: Date.now() });
        if (t.status === 'ready') t.status = 'sent';
      });
      window.TwinReplyOptimizer.recordSend(activeThread.person, { channel: activeThread.person.channel, provenance: 'user_sent' });
      window.TwinMindEngine?.ingestEvent?.({ type: 'message_sent', person: activeThread.person, channel: activeThread.person.channel });
      STATE.draftText = '';
      render();
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && STATE.open) close();
  });

  window.TwinMessagesDrawer = Object.freeze({
    TWIN_LINE,
    openInbox,
    openThread,
    close,
    syncTopbarCount,
    getThread,
    readThreads
  });
})();
