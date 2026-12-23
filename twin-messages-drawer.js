/* Day-1 In-App Message Drawer: Direct conversations, self-evolving Outreach Agent pill, and Twin Line A2A preview. */
(() => {
  const THREADS_KEY = 'loka.day1.messages.v1';
  const TWIN_LINE = {
    number: '+1 (415) 555-0194',
    label: 'Twin Line · +1 (415) 555-0194',
    disclaimer: 'Agent-to-Agent Preview · No live carrier call placed'
  };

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
    evoExpanded: false,
    showCompare: false,
    callAuthOpen: false,
    callGoalDraft: '',
    callRunning: false,
    draftText: '',
    currentGoal: '',
    openTranscriptIds: new Set(),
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
        status: 'ready', // 'ready' | 'sent' | 'replied' | 'agent_handoff'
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
    const badge = document.getElementById('day1MsgCount');
    const threads = readThreads().filter(t => t.messages.length > 0);
    if (badge) {
      badge.textContent = String(threads.length);
      badge.hidden = threads.length === 0;
    }
    // Also update any visible card Message buttons
    document.querySelectorAll('[data-card-message-btn]').forEach(btn => {
      const k = btn.dataset.cardMessageBtn;
      const t = threads.find(item => item.candidateKey === k);
      if (!t || !t.messages.length) {
        btn.textContent = 'Message';
        btn.classList.remove('is-replied', 'is-sent');
      } else if (t.status === 'replied' || t.status === 'agent_handoff') {
        btn.textContent = t.status === 'agent_handoff' ? 'Message · Handoff' : 'Message · Replied';
        btn.classList.add('is-replied');
        btn.classList.remove('is-sent');
      } else {
        btn.textContent = 'Message · Sent';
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
    root.className = 'day1-msg-drawer';
    root.setAttribute('aria-label', 'In-app messages');
    root.hidden = true;
    document.body.append(root);

    let backdrop = document.getElementById('twinDrawerBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'twinDrawerBackdrop';
      backdrop.className = 'day1-drawer-backdrop';
      backdrop.hidden = true;
      backdrop.addEventListener('click', close);
      document.body.append(backdrop);
    }
    return root;
  }

  function openInbox() {
    STATE.open = true;
    STATE.view = 'list';
    STATE.callAuthOpen = false;
    render();
  }

  function openThread(person, { goal = '', onEvolved = null } = {}) {
    const thread = ensureThread(person);
    STATE.open = true;
    STATE.view = 'thread';
    STATE.activeKey = thread.candidateKey;
    STATE.currentGoal = goal || STATE.currentGoal;
    STATE.onEvolvedCallback = onEvolved || STATE.onEvolvedCallback;
    STATE.callAuthOpen = false;
    STATE.evoExpanded = false;
    STATE.showCompare = false;

    const profile = window.TwinIterationStore?.getProfile?.() || { style: 'Concise', judgment: 'evidence' };
    const draft = window.TwinReplyOptimizer.composeDraft(thread.person, {
      goal: STATE.currentGoal,
      style: profile.style,
      judgment: profile.judgment
    });
    STATE.draftText = thread.messages.length ? '' : draft.text;
    STATE.callGoalDraft = thread.person.askFirst || `Explore how ${thread.person.organization} approached ${STATE.currentGoal || 'this problem'}.`;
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
      <div class="msg-drawer-head">
        <div>
          <h3>Messages</h3>
          <p class="msg-head-sub">In-app threads & Personal Agent handoffs</p>
        </div>
        <button type="button" class="msg-icon-close" data-close-drawer aria-label="Close messages">×</button>
      </div>
      <div class="msg-list-scroll">
        ${activeThreads.length ? activeThreads.map(t => {
          const last = t.messages.at(-1);
          const preview = last?.kind === 'agent_call_summary'
            ? `Agent handoff · ${last.outcome?.suggestedSlot || 'Interested'}`
            : (last?.text || '').slice(0, 88);
          const statusLabel = t.status === 'replied' ? 'Replied' : t.status === 'agent_handoff' ? 'Agent preview' : 'Sent';
          return `
            <button type="button" class="msg-inbox-row" data-open-existing="${esc(t.candidateKey)}">
              <span class="day1-avatar sm" aria-hidden="true">
                <span>${esc(initialsOf(t.person.name))}</span>
                ${t.person.avatarUrl ? `<img src="${esc(t.person.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
              </span>
              <span class="msg-inbox-copy">
                <span class="msg-inbox-top">
                  <strong>${esc(t.person.name)}</strong>
                  <span class="msg-status-pill status-${esc(t.status)}">${esc(statusLabel)}</span>
                </span>
                <small class="msg-inbox-org">${esc(t.person.role)}${t.person.organization ? ' · ' + esc(t.person.organization) : ''}</small>
                <span class="msg-inbox-preview">${esc(preview)}</span>
              </span>
            </button>
          `;
        }).join('') : `
          <div class="msg-empty-state">
            <p>No conversations yet.</p>
            <small>Click <strong>Message</strong> on any person to let Nora draft a verified opener or preview a Personal Agent call.</small>
          </div>
        `}
      </div>
      <div class="msg-drawer-foot">
        <small>Stored locally in this browser · Direct in-app messages (no LinkedIn redirect).</small>
      </div>
    `;
  }

  function renderThreadView(thread) {
    const profile = window.TwinIterationStore?.getProfile?.() || { style: 'Concise', judgment: 'evidence' };
    const evo = window.TwinReplyOptimizer.getEvolutionCard(thread.person, {
      goal: STATE.currentGoal,
      style: profile.style,
      judgment: profile.judgment
    });
    const hasSent = thread.messages.some(m => m.sender === 'you');
    const hasReply = thread.messages.some(m => m.sender === 'them');

    return `
      <div class="msg-drawer-head">
        <div class="msg-thread-id">
          <button type="button" class="msg-back-btn" data-back-inbox aria-label="Back to messages">←</button>
          <span class="day1-avatar sm" aria-hidden="true">
            <span>${esc(initialsOf(thread.person.name))}</span>
            ${thread.person.avatarUrl ? `<img src="${esc(thread.person.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
          </span>
          <div class="msg-thread-meta">
            <h3>${esc(thread.person.name)}</h3>
            <p class="msg-head-sub">${esc(thread.person.role)}${thread.person.organization ? ' · ' + esc(thread.person.organization) : ''}</p>
          </div>
        </div>
        <button type="button" class="msg-icon-close" data-close-drawer aria-label="Close messages">×</button>
      </div>

      <div class="msg-evo-bar">
        <button type="button" class="msg-evo-pill ${evo.generation > 1 ? 'is-evolved' : ''}" data-toggle-evo aria-expanded="${STATE.evoExpanded}">
          <span class="msg-evo-spark" aria-hidden="true">✦</span>
          <span>${esc(evo.pillText)}</span>
          <svg class="day1-chevron ${STATE.evoExpanded ? 'is-open' : ''}" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
        </button>

        ${STATE.evoExpanded ? `
          <div class="msg-evo-card">
            <div class="msg-evo-line"><strong>What’s winning</strong><span>${esc(evo.winningInsight)}</span></div>
            <div class="msg-evo-line"><strong>Applied to draft</strong><span>${esc(evo.appliedChange)}</span></div>
            <div class="msg-evo-actions">
              <button type="button" class="day1-btn-xs" data-toggle-compare>${STATE.showCompare ? 'Hide v1 vs v2' : 'Compare v1 vs v2'}</button>
              <button type="button" class="day1-btn-xs primary" data-sim-evolve>Simulate reply &amp; evolve next draft</button>
            </div>
            ${STATE.showCompare ? `
              <div class="msg-evo-diff">
                <div class="diff-old"><small>Generic v1</small><p>${esc(evo.beforeAfter.before)}</p></div>
                <div class="diff-new"><small>Evolved Gen ${evo.generation}</small><p>${esc(evo.beforeAfter.after)}</p></div>
              </div>
            ` : ''}
            <small class="msg-evo-disclaimer">Demo learning loop · Local browser simulation; kept separate from live outreach.</small>
          </div>
        ` : ''}
      </div>

      <div class="msg-stream" id="day1MsgStream">
        ${thread.messages.length === 0 ? `
          <div class="msg-twin-bubble">
            <div class="msg-twin-sender"><span class="mini-n">N</span> Nora · Your Twin</div>
            <p>${esc(evo.appliedChange)}</p>
            <p class="msg-twin-tip">I’ve pre-filled the message below so you can edit or send it directly — or let me contact ${esc(thread.person.name.split(' ')[0])}’s Personal Agent first.</p>
          </div>
        ` : ''}

        ${thread.messages.map(m => {
          if (m.kind === 'twin_note') {
            return `
              <div class="msg-twin-bubble">
                <div class="msg-twin-sender"><span class="mini-n">N</span> Nora · Updated from reply</div>
                <p>${esc(m.text)}</p>
              </div>
            `;
          }
          if (m.kind === 'agent_call_summary') {
            return `
              <div class="msg-a2a-card">
                <div class="msg-a2a-head">
                  <strong>Personal Agent Handoff</strong>
                  <span class="msg-a2a-tag">${esc(TWIN_LINE.disclaimer)}</span>
                </div>
                <div class="msg-a2a-meta">${esc(TWIN_LINE.number)} → ${esc(m.targetAgent)}</div>
                <ul class="msg-a2a-steps">
                  ${(m.steps || []).map(s => `<li class="step-${esc(s.state)}"><span>${s.state === 'done' ? '✓' : '…'}</span><div><strong>${esc(s.label)}</strong><small>${esc(s.detail)}</small></div></li>`).join('')}
                </ul>
                ${m.transcript?.length ? `
                  <div class="msg-a2a-transcript">
                    <button type="button" class="day1-link-btn" data-toggle-transcript="${esc(m.id)}">${STATE.openTranscriptIds.has(m.id) ? 'Hide agent transcript' : `View agent transcript (${m.transcript.length} lines)`}</button>
                    <div class="msg-a2a-lines" id="transcript-${esc(m.id)}" ${STATE.openTranscriptIds.has(m.id) ? '' : 'hidden'}>
                      ${m.transcript.map(line => `<p><strong>${esc(line.speaker)}:</strong> ${esc(line.text)}</p>`).join('')}
                    </div>
                  </div>
                ` : ''}
                ${m.outcome?.followUpDraft ? `
                  <div class="msg-a2a-actions">
                    <button type="button" class="day1-btn-xs primary" data-use-a2a-followup="${esc(m.id)}">Draft follow-up in Message</button>
                  </div>
                ` : ''}
              </div>
            `;
          }
          const isMe = m.sender === 'you';
          return `
            <div class="msg-row ${isMe ? 'is-me' : 'is-them'}">
              <div class="msg-bubble">${esc(m.text)}</div>
              <span class="msg-meta">${formatTime(m.createdAt)}${m.provenance === 'demo_simulated' ? ' · Simulated reply (Demo)' : m.provenance === 'self_reported' ? ' · Logged reply' : ''}</span>
            </div>
          `;
        }).join('')}

        ${STATE.callAuthOpen ? `
          <div class="msg-twin-bubble is-auth">
            <div class="msg-twin-sender"><span class="mini-n">N</span> Authorize Twin Call · Preview</div>
            <div class="msg-auth-kv">
              <div><small>Calling from</small><strong>${esc(TWIN_LINE.label)} (Preview)</strong></div>
              <div><small>Target</small><strong>${esc(thread.person.name)}’s Personal Agent</strong></div>
            </div>
            <label class="msg-auth-field">
              <small>Core question Nora will present</small>
              <input type="text" data-a2a-goal value="${esc(STATE.callGoalDraft)}">
            </label>
            <p class="msg-auth-bound">Boundary: Introduce your project context and check interest. Never share confidential terms or lock a meeting without you.</p>
            <div class="msg-auth-actions">
              <button type="button" class="day1-btn-xs" data-cancel-a2a>Cancel</button>
              <button type="button" class="day1-btn-xs primary" data-authorize-a2a ${STATE.callRunning ? 'disabled' : ''}>${STATE.callRunning ? 'Connecting…' : 'Authorize Twin call (Preview)'}</button>
            </div>
          </div>
        ` : ''}
      </div>

      ${hasSent && !hasReply ? `
        <div class="msg-sim-bar">
          <button type="button" class="day1-btn-xs" data-sim-evolve>Simulate reply &amp; evolve next draft</button>
          <button type="button" class="day1-btn-xs" data-log-external-reply>Log external reply</button>
        </div>
      ` : ''}

      <div class="msg-composer-wrap">
        ${!STATE.callAuthOpen ? `
          <button type="button" class="msg-a2a-trigger" data-open-a2a>
            <span class="msg-a2a-dot" aria-hidden="true"></span>
            <span><strong>Call ${esc(thread.person.name.split(' ')[0])}’s Personal Agent</strong> <small>via ${esc(TWIN_LINE.number)} · Preview</small></span>
            <span aria-hidden="true">→</span>
          </button>
        ` : ''}
        <form class="msg-composer" data-msg-form>
          <textarea rows="3" data-msg-input placeholder="Write a message to ${esc(thread.person.name)}…" aria-label="Message text">${esc(STATE.draftText)}</textarea>
          <div class="msg-composer-foot">
            <small>Editable draft · ${esc(profile.style)} voice</small>
            <button type="submit" class="day1-btn-primary sm">Send</button>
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

    root.querySelectorAll('.day1-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });

    bindDrawerEvents(root, active);
    const stream = document.getElementById('day1MsgStream');
    if (stream) stream.scrollTop = stream.scrollHeight;
    syncTopbarCount();
  }

  function runSimulateAndEvolve(thread) {
    const profile = window.TwinIterationStore?.getProfile?.() || { style: 'Concise', judgment: 'evidence' };
    // Ensure a sent message exists if user clicked from evolution card directly
    if (!thread.messages.some(m => m.sender === 'you')) {
      const initial = STATE.draftText.trim() || window.TwinReplyOptimizer.composeDraft(thread.person, {
        goal: STATE.currentGoal,
        style: profile.style,
        judgment: profile.judgment
      }).text;
      updateThread(thread.candidateKey, t => {
        t.messages.push({ id: 'm_' + Date.now(), kind: 'text', sender: 'you', text: initial, provenance: 'user_sent', createdAt: Date.now() - 1000 });
        t.status = 'sent';
      });
      window.TwinReplyOptimizer.recordSend(thread.person, { channel: thread.person.channel, provenance: 'demo_simulated' });
    }

    const replyText = window.TwinReplyOptimizer.generateSimulatedReply(thread.person);
    const evolvedSummary = window.TwinReplyOptimizer.recordReply(thread.person, {
      provenance: 'demo_simulated',
      channel: thread.person.channel
    });
    const nextDraft = window.TwinReplyOptimizer.composeDraft(thread.person, {
      goal: STATE.currentGoal,
      style: profile.style,
      judgment: profile.judgment,
      generation: evolvedSummary.generation
    });

    updateThread(thread.candidateKey, t => {
      t.messages.push(
        { id: 'm_' + Date.now(), kind: 'text', sender: 'them', text: replyText, provenance: 'demo_simulated', createdAt: Date.now() },
        { id: 'n_' + (Date.now() + 1), kind: 'twin_note', sender: 'twin', text: `Outreach Agent evolved to Gen ${evolvedSummary.generation} (+${evolvedSummary.liftPp}% reply lift). I’ve tightened your next opener to lead with verified work + 1 direct question, and boosted similar reachable profiles in your shortlist.`, createdAt: Date.now() + 1 }
      );
      t.status = 'replied';
    });

    STATE.draftText = `Thanks ${thread.person.name.split(' ')[0]}! Thursday works well — I’ll send a 3-bullet brief beforehand so we can jump straight into specifics.`;
    STATE.evoExpanded = true;
    render();
    if (typeof STATE.onEvolvedCallback === 'function') {
      STATE.onEvolvedCallback(evolvedSummary);
    }
  }

  function runAgentToAgentPreview(thread) {
    STATE.callRunning = true;
    STATE.callAuthOpen = false;
    const first = thread.person.name.split(' ')[0];
    const org = thread.person.organization || 'their team';
    const goal = STATE.callGoalDraft.trim() || `Ask about ${org}’s approach`;
    const callId = 'call_' + Date.now();
    const targetAgent = `${thread.person.name}’s Personal Agent`;

    const summaryRecord = {
      id: callId,
      kind: 'agent_call_summary',
      sender: 'twin',
      targetAgent,
      createdAt: Date.now(),
      steps: [
        { state: 'done', label: 'Identity & scope verified', detail: `Nora presented your Founder brief via ${TWIN_LINE.number} (Preview)` },
        { state: 'done', label: 'Core question delivered', detail: goal },
        { state: 'done', label: 'Personal Agent responded', detail: `${first} is open to a 15-min chat Thu 2:00 PM PT, or a quick note here first.` }
      ],
      transcript: [
        { speaker: 'Nora (Your Twin)', text: `Calling via ${TWIN_LINE.number} (Preview). Verified Founder inquiry regarding ${org}.` },
        { speaker: `${first}’s Personal Agent`, text: 'Identity & boundary confirmed. What is the specific question?' },
        { speaker: 'Nora (Your Twin)', text: goal },
        { speaker: `${first}’s Personal Agent`, text: `Relevant fit. ${first} prefers a quick intro in Messages or a 15-min slot Thu 2:00 PM PT.` }
      ],
      outcome: {
        suggestedSlot: 'Thu 2:00 PM PT',
        followUpDraft: `Hi ${first}, Nora just connected with your Personal Agent — thanks for being open to a quick 15-min chat Thu at 2:00 PM PT. Here’s the short context before we speak: ${goal}`
      }
    };

    updateThread(thread.candidateKey, t => {
      t.messages.push(summaryRecord);
      t.status = 'agent_handoff';
    });
    STATE.callRunning = false;
    render();
  }

  function bindDrawerEvents(root, activeThread) {
    root.querySelector('[data-close-drawer]')?.addEventListener('click', close);
    root.querySelector('[data-back-inbox]')?.addEventListener('click', () => {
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

    root.querySelector('[data-toggle-evo]')?.addEventListener('click', () => {
      STATE.evoExpanded = !STATE.evoExpanded;
      render();
    });

    root.querySelector('[data-toggle-compare]')?.addEventListener('click', () => {
      STATE.showCompare = !STATE.showCompare;
      render();
    });

    root.querySelectorAll('[data-sim-evolve]').forEach(btn => {
      btn.addEventListener('click', () => runSimulateAndEvolve(activeThread));
    });

    root.querySelector('[data-log-external-reply]')?.addEventListener('click', () => {
      const evolved = window.TwinReplyOptimizer.recordReply(activeThread.person, {
        provenance: 'self_reported',
        channel: activeThread.person.channel
      });
      updateThread(activeThread.candidateKey, t => {
        t.messages.push({
          id: 'm_' + Date.now(),
          kind: 'text',
          sender: 'them',
          text: 'Marked as replied externally (self-reported).',
          provenance: 'self_reported',
          createdAt: Date.now()
        });
        t.status = 'replied';
      });
      render();
      if (typeof STATE.onEvolvedCallback === 'function') STATE.onEvolvedCallback(evolved);
    });

    root.querySelector('[data-open-a2a]')?.addEventListener('click', () => {
      STATE.callAuthOpen = true;
      render();
    });

    root.querySelector('[data-cancel-a2a]')?.addEventListener('click', () => {
      STATE.callAuthOpen = false;
      render();
    });

    root.querySelector('[data-a2a-goal]')?.addEventListener('input', e => {
      STATE.callGoalDraft = e.target.value;
    });

    root.querySelector('[data-authorize-a2a]')?.addEventListener('click', () => {
      runAgentToAgentPreview(activeThread);
    });

    root.querySelectorAll('[data-toggle-transcript]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleTranscript;
        if (STATE.openTranscriptIds.has(id)) STATE.openTranscriptIds.delete(id);
        else STATE.openTranscriptIds.add(id);
        render();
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
    input?.addEventListener('input', e => {
      STATE.draftText = e.target.value;
    });

    root.querySelector('[data-msg-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const text = (input?.value || '').trim();
      if (!text) return;
      updateThread(activeThread.candidateKey, t => {
        t.messages.push({
          id: 'm_' + Date.now(),
          kind: 'text',
          sender: 'you',
          text,
          provenance: 'user_sent',
          createdAt: Date.now()
        });
        if (t.status === 'ready') t.status = 'sent';
      });
      window.TwinReplyOptimizer.recordSend(activeThread.person, {
        channel: activeThread.person.channel,
        provenance: 'user_sent'
      });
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
