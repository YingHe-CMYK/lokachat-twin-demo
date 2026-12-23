/* Quiet In-App Messages Drawer: Pure direct messaging with silent background reply-rate learning (Zero voice/phone clutter). */
(() => {
  const THREADS_KEY = 'loka.day1.messages.v1';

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
    draftText: '',
    currentGoal: '',
    onEvolvedCallback: null
  };

  function getTwinName() {
    return window.TwinMindEngine?.getTwinName?.() || 'Nora';
  }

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
    STATE.open = true;
    STATE.view = 'list';
    render();
  }

  function openThread(person, { goal = '', customDraft = '', onEvolved = null } = {}) {
    const thread = ensureThread(person);
    STATE.open = true;
    STATE.view = 'thread';
    STATE.activeKey = thread.candidateKey;
    STATE.currentGoal = goal || STATE.currentGoal;
    STATE.onEvolvedCallback = onEvolved || STATE.onEvolvedCallback;

    const dirs = window.TwinMindEngine?.getOutreachDirectives?.() || { style: 'Concise', judgment: 'evidence' };
    // Background reply-rate engine quietly sharpens drafts with zero UI clutter
    const draft = window.TwinReplyOptimizer.composeDraft(thread.person, {
      goal: STATE.currentGoal,
      style: dirs.style,
      judgment: dirs.judgment
    });
    STATE.draftText = customDraft || (thread.messages.length ? '' : draft.text);
    render();
  }

  function close() {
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
          const preview = (last?.text || '').slice(0, 88);
          const statusLabel = t.status === 'replied' ? 'Replied' : 'Sent';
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

  function renderThreadView(thread) {
    const dirs = window.TwinMindEngine?.getOutreachDirectives?.() || { style: 'Concise', toneLabel: 'Brief', judgment: 'evidence' };
    const twinName = getTwinName();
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
            ${esc(twinName)} drafted an opener grounded in ${esc(thread.person.organization || 'verified public work')}.
          </div>
        ` : ''}

        ${thread.messages.filter(m => m.kind === 'text').map(m => {
          const isMe = m.sender === 'you';
          return `
            <div class="q-msg-row ${isMe ? 'is-me' : 'is-them'}">
              <div class="q-msg-bubble">${esc(m.text)}</div>
              <span class="q-msg-meta">${formatTime(m.createdAt)}${m.provenance === 'demo_simulated' ? ' · Simulated reply preview' : m.provenance === 'self_reported' ? ' · Logged reply' : ''}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div class="msg-drawer-bottom">
        ${!hasReply ? `
          <div class="msg-subtle-actions">
            <button type="button" class="q-text-btn" data-preview-reply>Preview if they reply →</button>
          </div>
        ` : ''}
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

  function bindDrawerEvents(root, activeThread) {
    root.querySelector('[data-close-drawer]')?.addEventListener('click', close);
    root.querySelector('[data-back-inbox]')?.addEventListener('click', () => {
      STATE.view = 'list';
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
    openInbox,
    openThread,
    close,
    syncTopbarCount,
    getThread,
    readThreads
  });
})();
