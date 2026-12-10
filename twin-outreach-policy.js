(() => {
  const defaults = Object.freeze({ authority: 'auto', notify: 'key', replyRounds: 'one' });
  const options = {
    authority: {
      auto: { label: 'Auto-send first email', description: 'Twin sends the first email when you choose to contact someone and Gmail is connected. Replies wait for review.' },
      draft: {
        label: 'Draft only',
        description: 'Twin writes the message and saves it for you.'
      },
      review: {
        label: 'Ask before sending',
        description: 'Twin prepares messages and waits for your approval each time.'
      },
      first: {
        label: 'Send first message',
        description: 'When you ask Twin to contact someone, you have 30 minutes to edit or cancel. Gmail must stay connected in this tab.'
      },
      routine: {
        label: 'Send first message and handle introductions',
        description: 'You have 30 minutes to review the first message. With reply sync on, Twin can also acknowledge one introduction. Other replies come to you.'
      }
    },
    replyRounds: {
      zero: { label: '0 rounds', description: 'Twin prepares replies for your review.' },
      one: { label: '1 round', description: 'If automatic introductions are enabled, Twin may acknowledge one introduction.' }
    },
    notify: {
      key: {
        label: 'Meetings and decisions',
        description: 'Twin brings you in when there’s a meeting to arrange or a decision to make.'
      },
      all: {
        label: 'Every reply',
        description: 'Twin brings you in whenever the person writes back.'
      }
    }
  };
  const exampleAuthority = {
    auto: { label: 'Auto-send sample email to matches', description: 'Twin sends a sample email to verified search matches. Replies wait for review.' },
    first: { label: 'Confirm the first message', description: 'Review and confirm the first sample message. Replies stay in review.' },
    routine: { label: 'Automatically acknowledge introductions', description: 'Confirm the first sample message. Twin may then acknowledge one introduction automatically. Terms and commitments go to you.' }
  };
  const mountedViews = new WeakMap();
  let nextId = 0;

  function validOverrides(value) {
    const rules = {};
    for (const [key, choices] of Object.entries(options)) {
      if (typeof value?.[key] === 'string' && Object.hasOwn(choices, value[key])) rules[key] = value[key];
    }
    return rules;
  }

  function create(ownerKey) {
    const storageKey = ownerKey ? 'loka-outreach-policy:' + encodeURIComponent(ownerKey) : '';
    let accountRules = { ...defaults };
    const contactRules = new Map();
    if (storageKey) {
      try {
        const stored = JSON.parse(sessionStorage.getItem(storageKey));
        accountRules = { ...defaults, ...validOverrides(stored?.defaults) };
        for (const [key, rules] of Object.entries(stored?.contacts || {})) {
          const custom = validOverrides(rules);
          if (key && Object.keys(custom).length) contactRules.set(key, custom);
        }
      } catch {}
    }

    function get(contactKey) {
      return { ...accountRules, ...contactRules.get(contactKey) };
    }

    function persist() {
      if (!storageKey) return;
      try {
        sessionStorage.setItem(storageKey, JSON.stringify({
          defaults: accountRules,
          contacts: Object.fromEntries(contactRules)
        }));
      } catch {}
    }

    const views = new Set();
    function updateViews() {
      for (const view of views) {
        if (view.block.isConnected) view.refresh();
        else views.delete(view);
      }
    }
    const controller = {
      get,
      override(contactKey) {
        const rules = contactRules.get(contactKey);
        return rules ? { ...rules } : null;
      },
      save(values, contactKey) {
        const changes = validOverrides(values);
        if (!Object.keys(changes).length) return get(contactKey);
        if (contactKey) contactRules.set(contactKey, { ...contactRules.get(contactKey), ...changes });
        else accountRules = { ...accountRules, ...changes };
        persist();
        updateViews();
        return get(contactKey);
      },
      inherit(contactKey) {
        if (contactRules.delete(contactKey)) {
          persist();
          updateViews();
        }
        return get(contactKey);
      }
    };
    mountedViews.set(controller, views);
    return controller;
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function mount(root, controller, { contactKey, name, onChange, example = false, deferred = false } = {}) {
    const id = 'twin-outreach-policy-' + ++nextId;
    const block = element('section', '', 'twin-outreach-policy');
    const title = contactKey ? (name ? 'Outreach for ' + name : 'Outreach for this contact') : 'Outreach defaults';
    const heading = element('h3', title);
    heading.id = id + '-heading';
    block.setAttribute('aria-labelledby', heading.id);
    const status = element('p', '', 'twin-outreach-policy-status');
    status.setAttribute('role', 'status');
    const reset = element('button', 'Use my defaults', 'twin-outreach-policy-reset');
    reset.type = 'button';
    const header = element('div', '', 'twin-outreach-policy-header');
    header.append(heading, reset);
    block.append(header, status);
    const controls = element('div', '', 'twin-outreach-policy-controls');
    const fields = {};
    const choices = example ? { ...options, authority: { ...options.authority, ...exampleAuthority } } : options;

    function field(key, label) {
      const wrap = element('div', '', 'twin-outreach-policy-field');
      wrap.dataset.policyField = key;
      const caption = element('label', label);
      const select = element('select');
      const description = element('p');
      select.id = id + '-' + key;
      description.id = select.id + '-help';
      caption.htmlFor = select.id;
      select.setAttribute('aria-describedby', description.id);
      for (const [value, { label: wording }] of Object.entries(choices[key])) {
        const option = element('option', wording);
        option.value = value;
        select.append(option);
      }
      select.onchange = () => {
        const values = controller.save({ [key]: select.value }, contactKey);
        update(values, deferred ? 'Apply with Save changes.' : contactKey ? 'Settings saved for this contact.' : 'Outreach defaults saved.');
        onChange?.(values);
      };
      wrap.append(caption, select, description);
      controls.append(wrap);
      fields[key] = { select, description };
    }

    function update(values, notice) {
      for (const key of Object.keys(fields)) {
        const { select, description } = fields[key];
        select.value = values[key];
        description.textContent = choices[key][values[key]].description;
      }
      const custom = Boolean(contactKey && controller.override(contactKey));
      reset.hidden = !custom;
      status.textContent = notice || (contactKey
        ? (custom ? 'Custom settings for this contact.' : 'Using your outreach defaults.')
        : 'Applies to contacts who use your defaults.');
    }

    reset.onclick = () => {
      const values = controller.inherit(contactKey);
      update(values, 'Using your outreach defaults.');
      fields.authority.select.focus({ preventScroll: true });
      onChange?.(values);
    };
    field('authority', 'How far can Twin go?');
    field('notify', 'When should Twin bring you in?');
    field('replyRounds', 'Automatic reply rounds');
    block.append(controls, element('p', 'You always handle valuation, deal terms and commitments.', 'twin-outreach-policy-limit'));
    root.append(block);
    update(controller.get(contactKey));
    const views = mountedViews.get(controller);
    if (views) {
      for (const view of views) if (!view.block.isConnected) views.delete(view);
      views.add({ block, refresh: () => update(controller.get(contactKey)) });
    }
    return block;
  }

  const authorityLabel = (authority, example = false) =>
    (example && exampleAuthority[authority]?.label) || options.authority[authority]?.label || options.authority.review.label;
  window.TwinOutreachPolicy = Object.freeze({ create, mount, authorityLabel });
})();
