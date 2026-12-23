/* Day-1 Single-Canvas 1:1 Twin People Discovery Experience (No Sidebar, Proactive Bubbles, 5-Dim Cross-Verification). */
(() => {
  const esc = v => String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const initialsOf = name => String(name || '?').trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase() || '?';

  const truncateCopy = (text, max = 124) => {
    const clean = String(text || '').trim();
    if (clean.length <= max) return clean;
    return clean.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '…';
  };

  const STATE = {
    mode: 'home',            // 'home' | 'clarify' | 'results'
    query: '',
    anchorKey: '',
    anchorName: '',
    clarification: null,     // { originalQuery, question, options }
    searchResult: null,
    scored: null,
    iterationNum: 1,
    expandedCardKey: null,
    offTargetKey: null,
    trainPopoverOpen: false,
    linePopoverOpen: false,
    twinBannerNote: '',
    searching: false,
    mounted: false
  };

  function getRoot() {
    let root = document.getElementById('day1TwinApp');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'day1TwinApp';
    root.className = 'day1-app';
    document.body.prepend(root);
    return root;
  }

  function shouldActivateDay1() {
    const params = new URLSearchParams(location.search);
    // Keep ?home=1 landing page accessible when explicitly requested
    if (params.get('home') === '1') return false;
    return true;
  }

  function renderTopbar(profile) {
    const lens = window.TwinIterationStore.LENS_META[profile.judgment] || window.TwinIterationStore.LENS_META.evidence;
    const threadCount = (window.TwinMessagesDrawer?.readThreads?.() || []).filter(t => t.messages.length > 0).length;
    const lineNum = window.TwinMessagesDrawer?.TWIN_LINE?.number || '+1 (415) 555-0194';

    return `
      <header class="day1-topbar">
        <div class="day1-topbar-inner">
          <button type="button" class="day1-brand" data-go-home aria-label="LokaChat Nora home">
            <span class="day1-brand-mark" aria-hidden="true">N</span>
            <span class="day1-brand-name">LokaChat</span>
            <span class="day1-brand-sep" aria-hidden="true">/</span>
            <span class="day1-brand-twin">Nora</span>
          </button>

          <div class="day1-topbar-right">
            <div class="day1-popover-anchor">
              <button type="button" class="day1-pill day1-line-pill" data-toggle-line aria-expanded="${STATE.linePopoverOpen}">
                <i class="day1-dot-line" aria-hidden="true"></i>
                <span class="day1-line-text">Twin Line · ${esc(lineNum)}</span>
              </button>
              ${STATE.linePopoverOpen ? `
                <div class="day1-popover day1-line-popover" role="dialog" aria-label="Twin AI line preview">
                  <strong>Your Twin’s AI Line · Preview</strong>
                  <p>Nora uses <strong>${esc(lineNum)}</strong> to introduce your question to another person’s Personal Agent — always after your explicit approval.</p>
                  <small>Preview line · No live carrier calls placed in this demo.</small>
                </div>
              ` : ''}
            </div>

            <div class="day1-popover-anchor">
              <button type="button" class="day1-pill day1-train-pill" data-toggle-train aria-expanded="${STATE.trainPopoverOpen}">
                <i class="day1-dot-live" aria-hidden="true"></i>
                <span class="day1-lens-short">${esc(lens.shortLabel)}</span>
                <span class="day1-pill-sep" aria-hidden="true"></span>
                <strong>Train</strong>
              </button>
              ${STATE.trainPopoverOpen ? renderTrainPopover(profile) : ''}
            </div>

            <button type="button" class="day1-pill day1-msg-pill" data-open-inbox aria-label="Open messages">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>
              <span>Messages</span>
              <span class="day1-count-badge" id="day1MsgCount" ${threadCount ? '' : 'hidden'}>${threadCount}</span>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  function renderTrainPopover(profile) {
    return `
      <div class="day1-popover day1-train-popover" role="dialog" aria-label="Train your 1:1 Twin">
        <div class="train-pop-head">
          <div>
            <strong>Train Nora (1:1 Twin)</strong>
            <small>Your choices immediately reshape recommendations, scoring, and drafts.</small>
          </div>
          <button type="button" class="msg-icon-close sm" data-close-popovers aria-label="Close">×</button>
        </div>

        <div class="train-group">
          <span class="train-label">Identity</span>
          <div class="train-chips">
            ${['Founder', 'Investor', 'Operator'].map(id => `
              <button type="button" class="train-chip ${profile.identity === id ? 'is-active' : ''}" data-set-identity="${id}">${id}</button>
            `).join('')}
          </div>
        </div>

        <div class="train-group">
          <span class="train-label">Judgment preference</span>
          <div class="train-chips stack">
            ${Object.values(window.TwinIterationStore.LENS_META).map(l => `
              <button type="button" class="train-chip ${profile.judgment === l.id ? 'is-active' : ''}" data-set-judgment="${l.id}">
                <strong>${esc(l.label)}</strong>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="train-group">
          <span class="train-label">Outreach voice</span>
          <div class="train-chips">
            ${['Concise', 'Warm', 'Direct'].map(st => `
              <button type="button" class="train-chip ${profile.style === st ? 'is-active' : ''}" data-set-style="${st}">${st}</button>
            `).join('')}
          </div>
        </div>

        <div class="train-group">
          <span class="train-label">What Nora learned</span>
          <ul class="train-lessons">
            ${(profile.lessons || []).slice(0, 4).map(l => `<li>${esc(l)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  function renderHome(profile) {
    const lens = window.TwinIterationStore.LENS_META[profile.judgment] || window.TwinIterationStore.LENS_META.evidence;
    const directory = window.TwinPeopleCorpus.getDay1Directory();
    const threads = window.TwinMessagesDrawer?.readThreads?.() || [];

    return `
      <section class="day1-hero">
        <div class="twin-bubble-wrap">
          <div class="twin-sender-row">
            <span class="mini-n" aria-hidden="true">N</span>
            <strong>Nora · Your 1:1 Twin</strong>
            ${STATE.twinBannerNote ? `<span class="twin-learned-tag">${esc(STATE.twinBannerNote)}</span>` : `<span class="twin-subtle-tag">Active for ${esc(profile.identity)}</span>`}
          </div>
          <div class="twin-bubble">
            <p class="twin-bubble-lead">Hi — I’m Nora, your personal Twin. Tell me the problem you want to solve, and I’ll run parallel public research, cross-verify outcomes, find a working contact path, and draft your message.</p>
            <p class="twin-bubble-sub">${esc(lens.twinNote)}</p>
          </div>
        </div>

        <div class="twin-cognition-strip" role="group" aria-label="Twin working lens">
          <span class="cog-label">Working lens:</span>
          ${Object.values(window.TwinIterationStore.LENS_META).map(l => `
            <button type="button" class="cog-chip ${profile.judgment === l.id ? 'is-active' : ''}" data-set-judgment="${l.id}">${esc(l.label)}</button>
          `).join('')}
          <span class="cog-divider" aria-hidden="true"></span>
          <button type="button" class="cog-chip subtle" data-cycle-style title="Switch outreach voice">Voice: <strong>${esc(profile.style)}</strong></button>
        </div>

        <div class="twin-action-grid" role="group" aria-label="Nora's recommended next moves">
          ${lens.actions.map((act, idx) => `
            <button type="button" class="twin-action-card" data-run-action="${idx}">
              <span class="action-tag">${esc(act.tag)}</span>
              <strong class="action-title">${esc(act.title)}</strong>
              <span class="action-detail">${esc(act.detail)}</span>
              <span class="action-arrow" aria-hidden="true">→</span>
            </button>
          `).join('')}
        </div>

        <form class="day1-composer" data-search-form>
          <textarea rows="2" data-search-input placeholder="Describe the problem you’re trying to solve — e.g., “We’re building a cash-flow exchange and need founders who unlocked institutional bids”…" aria-label="Describe the problem you want your Twin to solve"></textarea>
          <div class="day1-composer-foot">
            <span class="composer-hint">Parallel check · Web, interviews, press, LinkedIn &amp; X · No platform pre-selection needed</span>
            <button type="submit" class="day1-btn-primary">Ask Nora <span aria-hidden="true">↑</span></button>
          </div>
        </form>
      </section>

      <section class="day1-directory" aria-label="Recommended people to explore">
        <div class="day1-dir-head">
          <div>
            <h2>People Nora suggests exploring</h2>
            <p>9 public profiles with verified work records. Click <strong>Message</strong> to open a direct conversation or <strong>Find similar</strong> to cross-search.</p>
          </div>
        </div>

        <div class="day1-dir-grid" role="list">
          ${directory.map(person => {
            const existing = threads.find(t => t.candidateKey === person.key && t.messages.length > 0);
            const msgLabel = !existing ? 'Message' : existing.status === 'replied' ? 'Message · Replied' : existing.status === 'agent_handoff' ? 'Message · Handoff' : 'Message · Sent';
            return `
              <article class="day1-person-card" role="listitem">
                <div class="day1-person-top">
                  <span class="day1-avatar" aria-hidden="true">
                    <span>${esc(initialsOf(person.name))}</span>
                    ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}
                  </span>
                  <div class="day1-person-id">
                    <h3>${esc(person.name)}</h3>
                    <p>${esc(person.role)}${person.organization ? ' · <strong>' + esc(person.organization) + '</strong>' : ''}</p>
                  </div>
                </div>
                <p class="day1-person-bio">${esc(truncateCopy(person.bio || person.companyDescription || '', 122))}</p>
                ${person.counterparty ? `<div class="day1-cp-hint">Includes buyer cross-check · ${esc(person.counterparty.name)} (${esc(person.counterparty.org)})</div>` : ''}
                <div class="day1-person-actions">
                  <button type="button" class="day1-btn-primary sm ${existing ? (existing.status === 'replied' || existing.status === 'agent_handoff' ? 'is-replied' : 'is-sent') : ''}" data-card-message-btn="${esc(person.key)}" data-msg-person="${esc(person.key)}">${esc(msgLabel)}</button>
                  <button type="button" class="day1-btn-soft sm" data-similar-person="${esc(person.key)}">Find similar</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderClarifyView() {
    const c = STATE.clarification;
    if (!c) return '';
    return `
      <section class="day1-stream">
        <div class="day1-user-bubble">${esc(c.originalQuery)}</div>

        <div class="twin-bubble-wrap">
          <div class="twin-sender-row">
            <span class="mini-n" aria-hidden="true">N</span>
            <strong>Nora · Quick clarification</strong>
          </div>
          <div class="twin-bubble">
            <p class="twin-bubble-lead">${esc(c.question)}</p>
          </div>
        </div>

        <div class="twin-action-grid" role="group" aria-label="Clarifying choices">
          ${c.options.map((opt, idx) => `
            <button type="button" class="twin-action-card" data-pick-clarify="${idx}">
              <span class="action-tag">${esc(opt.tag)}</span>
              <strong class="action-title">${esc(opt.title)}</strong>
              <span class="action-detail">${esc(opt.detail)}</span>
              <span class="action-arrow" aria-hidden="true">→</span>
            </button>
          `).join('')}
        </div>

        <form class="day1-composer compact" data-clarify-form>
          <textarea rows="1" data-clarify-input placeholder="Or add one detail in your own words…" aria-label="Clarify your request"></textarea>
          <div class="day1-composer-foot">
            <button type="button" class="day1-link-btn" data-skip-clarify>Search broadly anyway</button>
            <button type="submit" class="day1-btn-primary sm">Continue ↑</button>
          </div>
        </form>
      </section>
    `;
  }

  function renderCandidateRow(item, profile) {
    const { person, rank, rankDelta, total, totalDelta, dimensions } = item;
    const isOpen = STATE.expandedCardKey === item.key;
    const isOffOpen = STATE.offTargetKey === item.key;
    const fb = profile.feedback?.[item.key];
    const wf = person.contactWaterfall;
    const buckets = person.evidenceBuckets || { interviews: [], press: [], official: [] };
    const thread = window.TwinMessagesDrawer?.getThread?.(item.key);
    const hasHistory = thread && thread.messages.length > 0;
    const msgLabel = !hasHistory ? 'Message' : thread.status === 'replied' ? 'Message · Replied' : thread.status === 'agent_handoff' ? 'Message · Handoff' : 'Message · Sent';

    return `
      <article class="day1-result-card ${item.tier === 'related' ? 'is-related' : ''}" data-result-key="${esc(item.key)}">
        <div class="res-head">
          <div class="res-id">
            <div class="res-rank">
              <span>${String(rank).padStart(2, '0')}</span>
              ${rankDelta > 0 ? `<em class="mv-up" title="Moved up ${rankDelta}">↑${rankDelta}</em>` : rankDelta < 0 ? `<em class="mv-down">↓${Math.abs(rankDelta)}</em>` : ''}
            </div>
            <span class="day1-avatar" aria-hidden="true">
              <span>${esc(initialsOf(person.name))}</span>
              ${person.avatarUrl ? `<img src="${esc(person.avatarUrl)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}
            </span>
            <div class="res-title">
              <h3>${esc(person.name)}</h3>
              <p>${esc(person.role)}${person.organization ? ' · <strong>' + esc(person.organization) + '</strong>' : ''}</p>
            </div>
          </div>

          <div class="res-right">
            <button type="button" class="day1-score-pill" data-toggle-card="${esc(item.key)}" aria-expanded="${isOpen}" title="Inspect 5 verification scores & sources">
              <strong>${total}</strong>
              ${totalDelta ? `<em class="${totalDelta > 0 ? 'mv-up' : 'mv-down'}">${totalDelta > 0 ? '+' : ''}${totalDelta}</em>` : ''}
              <svg class="day1-chevron ${isOpen ? 'is-open' : ''}" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>
            </button>
            <button type="button" class="day1-btn-primary sm ${hasHistory ? (thread.status === 'replied' || thread.status === 'agent_handoff' ? 'is-replied' : 'is-sent') : ''}" data-card-message-btn="${esc(item.key)}" data-msg-person="${esc(item.key)}">${esc(msgLabel)}</button>
          </div>
        </div>

        <p class="res-bio">${esc(truncateCopy(person.bio || person.companyDescription || '', 205))}</p>

        <div class="res-mini-bars" aria-label="5 verification dimensions">
          ${dimensions.map(d => `
            <span class="mini-bar-item" title="${esc(d.label)}: ${d.score}/100">
              <span class="mini-bar-label">${esc(d.shortLabel)}</span>
              <span class="mini-bar-track"><i style="width:${d.score}%"></i></span>
            </span>
          `).join('')}
        </div>

        <div class="res-waterfall-line">
          <span class="wf-dot tier-${esc(wf.verificationTier)}" aria-hidden="true"></span>
          <span><strong>Contact route:</strong> ${esc(wf.summaryLine)}</span>
        </div>

        ${person.counterparty && !isOpen ? `
          <div class="res-cp-teaser">
            <span>Counterparty cross-check available: <strong>${esc(person.counterparty.name)}</strong> (${esc(person.counterparty.org)})</span>
            <button type="button" class="day1-link-btn" data-toggle-card="${esc(item.key)}">Inspect buyer view →</button>
          </div>
        ` : ''}

        ${isOpen ? `
          <div class="res-deep-drawer">
            <div class="deep-section">
              <div class="deep-head"><strong>5-dimension verification breakdown</strong><small>Click Prioritize to re-rank by any dimension</small></div>
              <div class="deep-5dim-list">
                ${dimensions.map(d => `
                  <div class="deep-dim-row">
                    <div class="deep-dim-top">
                      <strong>${esc(d.label)}</strong>
                      <span class="deep-dim-right">
                        <span class="deep-dim-score">${d.score}</span>
                        <button type="button" class="day1-btn-xs ${profile.focusDimension === d.key ? 'primary' : ''}" data-focus-dim="${esc(d.key)}">${profile.focusDimension === d.key ? 'Focused' : 'Prioritize'}</button>
                      </span>
                    </div>
                    <div class="deep-dim-track"><i style="width:${d.score}%"></i></div>
                    <p class="deep-dim-summary">${esc(d.summary)}</p>
                    ${d.gap ? `<small class="deep-dim-gap">Check next: ${esc(d.gap)}</small>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="deep-section">
              <div class="deep-head"><strong>Cross-verification sources</strong><small>Independent records checked in parallel</small></div>
              <div class="deep-sources-grid">
                <div>
                  <span class="src-col-label">First-person interviews</span>
                  ${buckets.interviews.length ? buckets.interviews.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join('') : '<span class="src-none">None indexed</span>'}
                </div>
                <div>
                  <span class="src-col-label">Third-party press</span>
                  ${buckets.press.length ? buckets.press.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join('') : '<span class="src-none">None indexed</span>'}
                </div>
                <div>
                  <span class="src-col-label">Official &amp; platform records</span>
                  ${buckets.official.length ? buckets.official.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join('') : '<span class="src-none">None indexed</span>'}
                </div>
              </div>
              ${person.askFirst ? `<p class="deep-ask-first"><strong>Suggested first question:</strong> ${esc(person.askFirst)}</p>` : ''}
            </div>

            ${person.counterparty ? `
              <div class="deep-section deep-counterparty">
                <div class="deep-head">
                  <strong>Counterparty cross-check · ${esc(person.counterparty.name)} (${esc(person.counterparty.org)})</strong>
                  <span class="cp-badge">Buyer-side verification</span>
                </div>
                <p>${esc(person.counterparty.why)}</p>
                <p class="deep-ask-first"><strong>Ask the buyer:</strong> ${esc(person.counterparty.ask)}</p>
                <div class="cp-actions">
                  ${person.counterparty.proofUrl ? `<a class="day1-btn-xs" href="${esc(person.counterparty.proofUrl)}" target="_blank" rel="noopener noreferrer">${esc(person.counterparty.proofLabel || 'Buyer interview')} ↗</a>` : ''}
                  <button type="button" class="day1-btn-xs primary" data-msg-counterparty="${esc(item.key)}">Message ${esc(person.counterparty.name)}</button>
                </div>
              </div>
            ` : ''}

            <div class="deep-section">
              <div class="deep-head"><strong>Contact Waterfall</strong><small>Automatic fallback chain — if one route misses, AI tries the next</small></div>
              <ol class="wf-steps">
                ${(wf.steps || []).map(st => `
                  <li class="wf-step wf-${esc(st.status)}">
                    <span class="wf-icon">${st.status === 'hit' ? '✓' : st.status === 'unverified' ? '~' : '×'}</span>
                    <div><strong>${esc(st.label)}</strong><small>${esc(st.detail)}</small></div>
                  </li>
                `).join('')}
              </ol>
            </div>
          </div>
        ` : ''}

        <div class="res-foot">
          <button type="button" class="day1-link-btn" data-toggle-card="${esc(item.key)}">${isOpen ? 'Hide verification details' : 'Why this match · 5 scores & sources ▾'}</button>
          <div class="res-foot-right">
            <button type="button" class="day1-fb-btn ${fb?.verdict === 'good' ? 'is-active' : ''}" data-fb-good="${esc(item.key)}">Useful</button>
            <button type="button" class="day1-fb-btn ${fb?.verdict === 'bad' ? 'is-bad' : ''}" data-fb-bad="${esc(item.key)}">Off-target</button>
            <button type="button" class="day1-fb-btn" data-similar-person="${esc(item.key)}">Find similar</button>
          </div>
        </div>

        ${isOffOpen ? `
          <div class="res-off-strip">
            <span>Teach Nora why:</span>
            ${['Not hands-on', 'Weak proof', 'Hard to reach'].map(reason => `
              <button type="button" class="day1-btn-xs" data-fb-reason="${esc(reason)}" data-card-key="${esc(item.key)}">${esc(reason)}</button>
            `).join('')}
          </div>
        ` : ''}
      </article>
    `;
  }

  function renderResults(profile) {
    if (!STATE.scored) return '';
    const { candidates } = STATE.scored;
    const verified = candidates.filter(c => c.tier === 'verified');
    const related = candidates.filter(c => c.tier !== 'verified');
    const lens = window.TwinIterationStore.LENS_META[profile.judgment] || window.TwinIterationStore.LENS_META.evidence;
    const counterpartyCount = candidates.filter(c => c.person.counterparty).length;
    const evo = window.TwinReplyOptimizer.summarize();

    const altLens = profile.judgment === 'evidence' ? 'demand' : 'evidence';
    const altMeta = window.TwinIterationStore.LENS_META[altLens];

    return `
      <section class="day1-stream">
        <div class="day1-user-bubble">${esc(STATE.query)}</div>

        <div class="twin-bubble-wrap">
          <div class="twin-sender-row">
            <span class="mini-n" aria-hidden="true">N</span>
            <strong>Nora · Your Twin</strong>
            <span class="twin-subtle-tag">${esc(lens.shortLabel)} · Iteration #${STATE.iterationNum}</span>
          </div>
          <div class="twin-bubble">
            <div class="twin-scan-receipt">
              <span>✓ Parallel scan · Web, interviews, press, GitHub, LinkedIn &amp; X (${STATE.searchResult?.totalPoolSize || candidates.length} records)</span>
              <span>✓ Cross-checked ${candidates.length} candidates · ${verified.length} verified matches${counterpartyCount ? ` · ${counterpartyCount} counterparty check` : ''}${evo.generation > 1 ? ` · Outreach Agent Gen ${evo.generation}` : ''}</span>
            </div>
            <p class="twin-bubble-lead">
              ${STATE.twinBannerNote
                ? esc(STATE.twinBannerNote)
                : `I prioritized <strong>${verified.length} verified matches</strong> using your <strong>${esc(lens.shortLabel)}</strong> lens${STATE.anchorName ? ` similar to <strong>${esc(STATE.anchorName)}</strong>` : ''}. Click any score to inspect cross-verification sources and contact waterfall steps, or click <strong>Message</strong> to start talking.`}
            </p>
          </div>
        </div>

        <div class="twin-action-grid two-col" role="group" aria-label="Next suggestions from Nora">
          <button type="button" class="twin-action-card compact" data-set-judgment="${altLens}">
            <span class="action-tag">Switch lens</span>
            <strong class="action-title">${esc(altMeta.label)}</strong>
            <span class="action-detail">Re-rank this shortlist immediately using a different Twin priority.</span>
            <span class="action-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" class="twin-action-card compact" data-focus-dim="contactability">
            <span class="action-tag">Direct reach</span>
            <strong class="action-title">${profile.focusDimension === 'contactability' ? 'Reset to balanced 5-dim order' : 'Bring verified direct emails to the top'}</strong>
            <span class="action-detail">Prioritize candidates whose contact waterfall resolved a direct channel.</span>
            <span class="action-arrow" aria-hidden="true">→</span>
          </button>
        </div>

        <div class="day1-focus-bar" role="group" aria-label="Focus ranking on a verification dimension">
          <span class="focus-label">Focus:</span>
          <button type="button" class="focus-pill ${!profile.focusDimension ? 'is-active' : ''}" data-focus-dim="">Balanced</button>
          ${window.TwinScoringEngine.DIMENSIONS.map(d => `
            <button type="button" class="focus-pill ${profile.focusDimension === d.key ? 'is-active' : ''}" data-focus-dim="${esc(d.key)}">${esc(d.shortLabel)}</button>
          `).join('')}
        </div>

        ${verified.length ? `
          <div class="day1-group-head">
            <span class="group-dot verified" aria-hidden="true"></span>
            <h2>Verified matches <span>${verified.length}</span></h2>
            <small>Strong domain alignment &amp; corroborated public evidence</small>
          </div>
          <div class="day1-results-list">
            ${verified.map(c => renderCandidateRow(c, profile)).join('')}
          </div>
        ` : ''}

        ${related.length ? `
          <div class="day1-group-head related">
            <span class="group-dot related" aria-hidden="true"></span>
            <h2>Related people <span>${related.length}</span></h2>
            <small>Adjacent experience — confirm exact overlap before outreach</small>
          </div>
          <div class="day1-results-list">
            ${related.map(c => renderCandidateRow(c, profile)).join('')}
          </div>
        ` : ''}

        <form class="day1-composer sticky-followup" data-search-form>
          <textarea rows="1" data-search-input placeholder="Follow up or redirect Nora — e.g., “Only show people with verified email” or ask a new problem…" aria-label="Follow up with Nora"></textarea>
          <div class="day1-composer-foot">
            <button type="button" class="day1-link-btn" data-go-home>← Back to 9 recommended people</button>
            <button type="submit" class="day1-btn-primary sm">Ask Nora ↑</button>
          </div>
        </form>
      </section>
    `;
  }

  async function runSearch(query, { anchorKey = '', anchorName = '', bypassClarify = false } = {}) {
    const cleaned = String(query || '').trim();
    if (!cleaned) return;

    // Natural-language live preference redirects when already viewing results
    if (STATE.mode === 'results' && !anchorKey && !bypassClarify) {
      if (/\b(?:direct email|verified email|easier to reach|fast reply)\b|公开邮箱|直邮|容易联系/i.test(cleaned) && cleaned.length < 70) {
        window.TwinIterationStore.setFocusDimension('contactability');
        STATE.twinBannerNote = 'Updated: prioritized verified direct contact paths and re-ranked your shortlist.';
        rescoreCurrent();
        return;
      }
      if (/\b(?:hands[- ]on|personal contribution|founder only|decision[- ]maker)\b|亲自做过|本人负责/i.test(cleaned) && cleaned.length < 70) {
        window.TwinIterationStore.setFocusDimension('contribution');
        STATE.twinBannerNote = 'Updated: prioritized firsthand personal contribution and decision-makers.';
        rescoreCurrent();
        return;
      }
      if (/\b(?:more proof|cross[- ]verify|verified evidence|counterparty)\b|交叉验证|更多证据/i.test(cleaned) && cleaned.length < 70) {
        window.TwinIterationStore.setFocusDimension('crossVerify');
        STATE.twinBannerNote = 'Updated: prioritized multi-source cross-verified profiles and counterparty checks.';
        rescoreCurrent();
        return;
      }
    }

    if (!bypassClarify && !anchorKey) {
      const clarify = window.TwinPeopleCorpus.detectClarification(cleaned);
      if (clarify) {
        STATE.mode = 'clarify';
        STATE.clarification = { originalQuery: cleaned, ...clarify };
        STATE.twinBannerNote = '';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    STATE.searching = true;
    STATE.query = cleaned;
    STATE.anchorKey = anchorKey;
    STATE.anchorName = anchorName;
    STATE.clarification = null;
    STATE.expandedCardKey = null;
    STATE.offTargetKey = null;
    STATE.twinBannerNote = '';

    await window.TwinPeopleCorpus.ensureDirectoryLoaded();

    const profile = window.TwinIterationStore.getProfile();
    window.TwinIterationStore.rememberQuery(cleaned);
    const result = window.TwinPeopleCorpus.search(cleaned, {
      limit: 10,
      anchorKey,
      excludeKeys: profile.dismissed || []
    });
    STATE.searchResult = result;

    const prevSnap = window.TwinIterationStore.getSnapshot(cleaned);
    const scored = window.TwinScoringEngine.scoreCandidates(result, {
      weights: window.TwinIterationStore.activeWeights(),
      focusDimension: profile.focusDimension,
      preferences: profile.tags || {},
      previousSnapshot: prevSnap
    });
    STATE.scored = scored;
    const saved = window.TwinIterationStore.saveSnapshot(cleaned, scored);
    STATE.iterationNum = saved.iteration;
    STATE.mode = 'results';
    STATE.searching = false;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function rescoreCurrent(customNote = '') {
    if (!STATE.searchResult || !STATE.query) {
      render();
      return;
    }
    const profile = window.TwinIterationStore.getProfile();
    const prevSnap = window.TwinIterationStore.getSnapshot(STATE.query);
    const scored = window.TwinScoringEngine.scoreCandidates(STATE.searchResult, {
      weights: window.TwinIterationStore.activeWeights(),
      focusDimension: profile.focusDimension,
      preferences: profile.tags || {},
      previousSnapshot: prevSnap
    });
    STATE.scored = scored;
    const saved = window.TwinIterationStore.saveSnapshot(STATE.query, scored);
    STATE.iterationNum = saved.iteration;
    if (customNote) STATE.twinBannerNote = customNote;
    render();
  }

  function render() {
    if (!shouldActivateDay1()) return;
    document.body.classList.add('day1-twin-shell');
    const root = getRoot();
    const profile = window.TwinIterationStore.getProfile();

    root.innerHTML = `
      ${renderTopbar(profile)}
      <main class="day1-canvas">
        ${STATE.mode === 'home' ? renderHome(profile) : STATE.mode === 'clarify' ? renderClarifyView() : renderResults(profile)}
      </main>
    `;

    root.querySelectorAll('.day1-avatar img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });

    bindEvents(root, profile);
    window.TwinMessagesDrawer?.syncTopbarCount?.();
  }

  function bindEvents(root, profile) {
    root.querySelectorAll('[data-go-home]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.mode = 'home';
        STATE.trainPopoverOpen = false;
        STATE.linePopoverOpen = false;
        STATE.twinBannerNote = '';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    root.querySelector('[data-toggle-train]')?.addEventListener('click', e => {
      e.stopPropagation();
      STATE.trainPopoverOpen = !STATE.trainPopoverOpen;
      STATE.linePopoverOpen = false;
      render();
    });

    root.querySelector('[data-toggle-line]')?.addEventListener('click', e => {
      e.stopPropagation();
      STATE.linePopoverOpen = !STATE.linePopoverOpen;
      STATE.trainPopoverOpen = false;
      render();
    });

    root.querySelector('[data-close-popovers]')?.addEventListener('click', () => {
      STATE.trainPopoverOpen = false;
      STATE.linePopoverOpen = false;
      render();
    });

    root.querySelector('[data-open-inbox]')?.addEventListener('click', () => {
      STATE.trainPopoverOpen = false;
      STATE.linePopoverOpen = false;
      window.TwinMessagesDrawer?.openInbox();
    });

    // Twin continuous training controls
    root.querySelectorAll('[data-set-identity]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.setIdentity;
        window.TwinIterationStore.updateProfile({ identity: id }, `Identity set to ${id}`);
        STATE.twinBannerNote = `Updated identity to ${id}`;
        render();
      });
    });

    root.querySelectorAll('[data-set-judgment]').forEach(btn => {
      btn.addEventListener('click', () => {
        const j = btn.dataset.setJudgment;
        const meta = window.TwinIterationStore.LENS_META[j];
        window.TwinIterationStore.updateProfile({ judgment: j }, `Switched judgment lens to ${meta?.label || j}`);
        STATE.trainPopoverOpen = false;
        if (STATE.mode === 'results') {
          rescoreCurrent(`Switched to "${meta?.label}" — re-ranked shortlist and updated outreach tone.`);
        } else {
          STATE.twinBannerNote = `Lens updated · ${meta?.shortLabel}`;
          render();
        }
      });
    });

    root.querySelectorAll('[data-set-style]').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = btn.dataset.setStyle;
        window.TwinIterationStore.updateProfile({ style: st }, `Outreach voice set to ${st}`);
        STATE.twinBannerNote = `Voice saved · ${st}`;
        render();
      });
    });

    root.querySelector('[data-cycle-style]')?.addEventListener('click', () => {
      const order = ['Concise', 'Warm', 'Direct'];
      const next = order[(order.indexOf(profile.style) + 1) % order.length];
      window.TwinIterationStore.updateProfile({ style: next }, `Outreach voice set to ${next}`);
      STATE.twinBannerNote = `Voice updated · ${next}`;
      render();
    });

    // Action cards on home
    root.querySelectorAll('[data-run-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lens = window.TwinIterationStore.LENS_META[profile.judgment] || window.TwinIterationStore.LENS_META.evidence;
        const act = lens.actions[Number(btn.dataset.runAction)];
        if (act?.query) void runSearch(act.query, { bypassClarify: true });
      });
    });

    // Clarification choices
    root.querySelectorAll('[data-pick-clarify]').forEach(btn => {
      btn.addEventListener('click', () => {
        const opt = STATE.clarification?.options?.[Number(btn.dataset.pickClarify)];
        if (opt?.query) void runSearch(opt.query, { bypassClarify: true });
      });
    });

    root.querySelector('[data-skip-clarify]')?.addEventListener('click', () => {
      if (STATE.clarification?.originalQuery) {
        void runSearch(STATE.clarification.originalQuery, { bypassClarify: true });
      }
    });

    root.querySelector('[data-clarify-form]')?.addEventListener('submit', e => {
      e.preventDefault();
      const extra = root.querySelector('[data-clarify-input]')?.value?.trim() || '';
      const combined = [STATE.clarification?.originalQuery, extra].filter(Boolean).join(' — ');
      if (combined) void runSearch(combined, { bypassClarify: true });
    });

    // Main search / follow-up form
    root.querySelectorAll('[data-search-form]').forEach(form => {
      const area = form.querySelector('[data-search-input]');
      area?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          form.requestSubmit();
        }
      });
      form.addEventListener('submit', e => {
        e.preventDefault();
        const val = area?.value?.trim() || '';
        if (val) void runSearch(val);
      });
    });

    // Focus 5-dimension pills
    root.querySelectorAll('[data-focus-dim]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dimKey = btn.dataset.focusDim;
        if (!dimKey) {
          window.TwinIterationStore.updateProfile({ focusDimension: '' });
          rescoreCurrent('Restored balanced 5-dimension weights.');
        } else {
          const next = window.TwinIterationStore.setFocusDimension(dimKey);
          const meta = window.TwinScoringEngine.DIMENSIONS.find(d => d.key === dimKey);
          rescoreCurrent(next.focusDimension
            ? `Prioritized "${meta?.label || dimKey}" — shortlist re-ranked with live position deltas.`
            : 'Restored balanced 5-dimension weights.');
        }
      });
    });

    // Expand / collapse 5-dim verification drawer
    root.querySelectorAll('[data-toggle-card]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggleCard;
        STATE.expandedCardKey = STATE.expandedCardKey === key ? null : key;
        render();
      });
    });

    // Feedback (Useful / Off-target)
    root.querySelectorAll('[data-fb-good]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cand = STATE.scored?.candidates?.find(c => c.key === btn.dataset.fbGood);
        if (!cand) return;
        STATE.offTargetKey = null;
        const { lesson } = window.TwinIterationStore.recordFeedback(cand, 'good');
        rescoreCurrent(`Learned: ${lesson}.`);
      });
    });

    root.querySelectorAll('[data-fb-bad]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.fbBad;
        STATE.offTargetKey = STATE.offTargetKey === key ? null : key;
        render();
      });
    });

    root.querySelectorAll('[data-fb-reason]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cand = STATE.scored?.candidates?.find(c => c.key === btn.dataset.cardKey);
        if (!cand) return;
        STATE.offTargetKey = null;
        const { lesson } = window.TwinIterationStore.recordFeedback(cand, 'bad', btn.dataset.fbReason);
        rescoreCurrent(`Learned (${btn.dataset.fbReason}): ${lesson}. Shortlist re-ranked.`);
      });
    });

    // Find similar
    root.querySelectorAll('[data-similar-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.similarPerson;
        const person = window.TwinPeopleCorpus.allPeople().find(p => p.key === key);
        if (!person) return;
        void runSearch(`Find people similar to ${person.name} at ${person.organization}.`, {
          anchorKey: person.key,
          anchorName: person.name,
          bypassClarify: true
        });
      });
    });

    // Direct Message button (opens in-app drawer — no View LinkedIn)
    root.querySelectorAll('[data-msg-person]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.msgPerson;
        const person = window.TwinPeopleCorpus.allPeople().find(p => p.key === key);
        if (!person) return;
        window.TwinMessagesDrawer.openThread(person, {
          goal: STATE.query || `${person.organization} experience`,
          onEvolved: (evolved) => {
            if (STATE.mode === 'results') {
              rescoreCurrent(`Outreach Agent evolved to Gen ${evolved.generation} (+${evolved.liftPp}% reply lift) — boosted reachable high-proof matches.`);
            }
          }
        });
      });
    });

    // Counterparty buyer Message button (e.g., Will Davis / KSD Capital)
    root.querySelectorAll('[data-msg-counterparty]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cand = STATE.scored?.candidates?.find(c => c.key === btn.dataset.msgCounterparty);
        const cp = cand?.person?.counterparty;
        if (!cp) return;
        const cpPerson = {
          key: 'counterparty:' + cp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: cp.name,
          role: cp.role || 'Institutional Buyer',
          organization: cp.org,
          bio: cp.why,
          askFirst: cp.ask,
          roleCategory: 'investor',
          contactWaterfall: { selectedChannel: 'LokaChat' }
        };
        window.TwinMessagesDrawer.openThread(cpPerson, {
          goal: `Counterparty verification of ${cand.person.organization}`
        });
      });
    });
  }

  function init() {
    if (STATE.mounted) return;
    STATE.mounted = true;
    if (!shouldActivateDay1()) return;

    // Pick up any search handed off from ?home=1 landing page
    let pending = '';
    try {
      pending = sessionStorage.getItem('loka.pendingPeopleSearch') || '';
      if (pending) sessionStorage.removeItem('loka.pendingPeopleSearch');
    } catch {}

    render();
    if (pending) {
      setTimeout(() => { void runSearch(pending, { bypassClarify: true }); }, 60);
    }

    // Close popovers on outside click
    document.addEventListener('click', e => {
      if (!e.target.closest('.day1-popover-anchor') && (STATE.trainPopoverOpen || STATE.linePopoverOpen)) {
        STATE.trainPopoverOpen = false;
        STATE.linePopoverOpen = false;
        render();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    setTimeout(init, 0);
  }

  window.TwinFinderWorkbench = Object.freeze({
    init,
    runSearch,
    render,
    renderHomeDirectory: () => {},
    getState: () => STATE
  });
})();
