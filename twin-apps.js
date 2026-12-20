(() => {
  function mount(popover, apps) {
    const search = popover.querySelector('input');
    const list = popover.querySelector('.twin-apps-scroll');
    const searchRow = search.closest('.twin-apps-search');
    const recent = [];
    let anchor;

    function element(tag, text = '', className = '') {
      const node = document.createElement(tag);
      node.textContent = text;
      if (className) node.className = className;
      return node;
    }

    function appButton(app, compact) {
      const button = element('button', '', 'twin-app-entry');
      button.type = 'button';
      button.setAttribute('aria-label', app.name);
      const icon = element('img', '', 'twin-app-icon');
      icon.src = 'source-icons/' + app.icon + '.svg';
      icon.alt = '';
      const copy = element('span', '', 'twin-app-copy');
      copy.append(element('strong', app.name));
      if (!compact) copy.append(element('small', app.description));
      button.append(icon, copy);
      button.onclick = () => {
        const fromComposer = anchor?.id === 'composerApps';
        const index = recent.indexOf(app);
        if (index >= 0) recent.splice(index, 1);
        recent.unshift(app);
        if (recent.length > 3) recent.pop();
        popover.hidePopover();
        app.open(fromComposer);
      };
      const row = element('div', '', 'twin-app-row');
      const productLink = element('a', '↗', 'twin-app-product-link');
      productLink.href = app.productUrl;
      productLink.target = '_blank';
      productLink.rel = 'noopener noreferrer';
      const label = 'Open ' + app.name + ' product page (new tab)';
      productLink.setAttribute('aria-label', label);
      productLink.title = label;
      row.append(button, productLink);
      return row;
    }

    function addGroup(title, rows, compact = false) {
      if (!rows.length) return;
      const group = element('section', '', compact ? 'twin-apps-group twin-apps-recent' : 'twin-apps-group');
      const entries = element('div', '', 'twin-apps-entries');
      group.append(element('h2', title), entries);
      entries.append(...rows.map(app => appButton(app, compact)));
      list.append(group);
    }

    function render() {
      const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const matches = apps.filter(app => {
        const label = [app.name, app.description, app.keywords].join(' ').toLowerCase();
        return terms.every(term => label.includes(term));
      });
      list.replaceChildren();
      if (terms.length) {
        if (matches.length) list.append(...matches.map(app => appButton(app, false)));
        else list.append(element('p', 'No matching apps.', 'twin-app-empty'));
      } else {
        if (apps.length > 1) addGroup('Recently used', recent, true);
        addGroup('Connected apps', apps);
      }
      list.scrollTop = 0;
    }

    function position() {
      if (!anchor || !popover.matches(':popover-open')) return;
      const trigger = anchor.getBoundingClientRect();
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop || 0;
      const left = viewport?.offsetLeft || 0;
      const width = viewport?.width || document.documentElement.clientWidth;
      const height = viewport?.height || innerHeight;
      const margin = 12;
      const above = trigger.top - top - 8;
      const below = top + height - trigger.bottom - 8;
      const placeAbove = above >= below;
      const available = Math.max(0, placeAbove ? above : below);
      popover.style.setProperty('--apps-height', Math.min(Math.max(available, 190), height - 2 * margin, 520) + 'px');
      const y = placeAbove ? trigger.top - 8 - popover.offsetHeight : trigger.bottom + 8;
      const x = Math.min(trigger.left, left + width - popover.offsetWidth - margin);
      popover.style.setProperty('--apps-top', Math.max(top + margin, Math.min(y, top + height - popover.offsetHeight - margin)) + 'px');
      popover.style.setProperty('--apps-left', Math.max(left + margin, x) + 'px');
    }

    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-twin-apps]');
      if (!trigger) return;
      event.preventDefault();
      if (anchor === trigger && popover.matches(':popover-open')) {
        popover.hidePopover();
        return;
      }
      anchor?.setAttribute('aria-expanded', 'false');
      anchor = trigger;
      searchRow.hidden = trigger.id === 'composerApps' && apps.length === 1;
      search.value = '';
      render();
      if (!popover.matches(':popover-open')) popover.showPopover({ source: trigger });
      trigger.setAttribute('aria-expanded', 'true');
      position();
      if (event.detail === 0 || matchMedia('(pointer: fine)').matches) {
        (searchRow.hidden ? list.querySelector('button') : search)?.focus({ preventScroll: true });
      }
    });
    popover.addEventListener('beforetoggle', event => {
      if (event.newState !== 'closed') return;
      anchor?.setAttribute('aria-expanded', 'false');
      anchor = undefined;
    });
    popover.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      const trigger = anchor;
      popover.hidePopover();
      trigger?.focus({ preventScroll: true });
    });
    search.addEventListener('input', () => { render(); position(); });
    search.addEventListener('keydown', event => {
      const choices = list.querySelectorAll('button');
      if (event.key === 'ArrowDown' && choices.length) {
        event.preventDefault();
        choices[0].focus();
      } else if (event.key === 'Enter' && choices.length === 1) {
        event.preventDefault();
        choices[0].click();
      }
    });
    window.addEventListener('resize', position);
    window.visualViewport?.addEventListener('resize', position);
  }

  const capabilityIcons = {
    trend: 'M3 17l6-6 4 4 7-8M15 7h5v5',
    sprout: 'M12 21v-8m0 2C6 15 4 11 4 6c5 0 8 3 8 7 0-5 3-8 8-8 0 5-3 8-8 8',
    target: 'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 8-8m-5 0h5v5',
    layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5',
    flag: 'M5 21V4m0 1c5-5 9 5 14 0v10c-5 5-9-5-14 0',
    handshake: 'm3 12 4-5 4 1m10 4-4-5-4 1-3 4 2 2 3-2 4 4m-13-3 5 5 2-1m1 2 4-3',
    link: 'M10 14l4-4m-6 3-2 2a3 3 0 0 0 4 4l3-3m3-5 2-2a3 3 0 0 0-4-4l-3 3',
    people: 'M15 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m14-6a4 4 0 0 1 4 4v2M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm4-3a3 3 0 0 1 0 6',
    'person-check': 'M3 20v-2a4 4 0 0 1 4-4h4m1-7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm2 10 2 2 5-5',
    sparkles: 'M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2Zm7 13v6m-3-3h6',
    message: 'M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9ZM8 9h8m-8 4h5',
    contact: 'M4 6h16v14H4zm4 10c0-2 2-3 4-3s4 1 4 3m-2-6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM8 6V4m8 2V4',
    chart: 'M4 4v16h16M8 15v-4m4 4V7m4 8v-6',
    report: 'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6'
  };

  function capabilityIcon(name) {
    const namespace = 'http://www.w3.org/2000/svg';
    const icon = document.createElementNS(namespace, 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    icon.classList.add('app-capability-icon');
    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', capabilityIcons[name]);
    icon.append(path);
    return icon;
  }

  function capabilities({ heading, suggestions, badge, input, onChange, onRun }) {
    let app, category, skill;
    function button(label, handler, icon) {
      const control = document.createElement('button');
      control.type = 'button';
      control.textContent = label;
      if (icon) control.prepend(capabilityIcon(icon));
      control.onclick = handler;
      return control;
    }
    const chinese = new URLSearchParams(location.search).get('lang') === 'zh' || navigator.language.startsWith('zh');
    function drawSuggestions() {
      const skills = app.groups[category][2];
      const suggested = app.professionalSearch && !heading.querySelector('details')?.open;
      const prompts = suggested ? [chinese ? '试用的人多，付费的人少' : 'Many people start a trial but few convert to paid.'] : skills[skill ?? 0][2];
      suggestions.replaceChildren(...prompts.map(prompt => {
        const option = button(prompt, () => {
          if (app.runSuggestions) { onRun(prompt); return; }
          input.value = prompt;
          input.focus({ preventScroll: true });
          onChange();
        });
        const arrow = document.createElement('span');
        arrow.textContent = '↗';
        arrow.setAttribute('aria-hidden', 'true');
        option.append(arrow);
        return option;
      }));
      badge.hidden = skill == null;
      badge.replaceChildren();
      if (skill != null) {
        const [label, icon] = skills[skill];
        badge.append(capabilityIcon(icon), document.createTextNode(label + ' ×'));
      }
      badge.setAttribute('aria-label', skill == null ? 'Clear skill' : 'Clear ' + skills[skill][0] + ' skill');
    }
    function drawSkills() {
      const row = heading.querySelector('.app-skill-options');
      row.replaceChildren(...app.groups[category][2].map(([label, icon], index) => {
        const control = button(label, () => {
          skill = skill === index ? null : index;
          drawSkills();
          row.children[index].focus({ preventScroll: true });
        }, icon);
        control.setAttribute('aria-pressed', String(skill === index));
        return control;
      }));
      drawSuggestions();
    }
    return {
      open(next) {
        app = next;
        category = 0;
        skill = null;
        const title = document.createElement('h1');
        title.id = 'appCapabilityTitle';
        title.tabIndex = -1;
        title.textContent = app.title;
        const categories = document.createElement('div');
        categories.className = 'app-category-options';
        categories.setAttribute('role', 'group');
        categories.setAttribute('aria-label', 'App capabilities');
        app.groups.forEach(([label, icon], index) => {
          const control = button(label, () => {
            if (category === index) return;
            category = index;
            skill = null;
            Array.from(categories.children).forEach((item, i) => {
              item.setAttribute('aria-pressed', String(i === index));
            });
            drawSkills();
          }, icon);
          control.setAttribute('aria-pressed', String(index === category));
          categories.append(control);
        });
        const skills = document.createElement('div');
        skills.className = 'app-skill-options';
        skills.setAttribute('role', 'group');
        skills.setAttribute('aria-label', 'Skills');
        title.hidden = !app.showTitle;
        heading.replaceChildren(title);
        if (app.description) {
          const description = document.createElement('p');
          description.className = 'app-capability-description';
          description.textContent = app.description;
          if (app.professionalSearch) {
            const link = document.createElement('a');
            description.textContent = chinese ? '说一句你的目标，我来帮你找人。' : app.description;
            link.textContent = chinese ? '单独打开 ↗' : 'Open separately ↗';
            link.href = chinese ? 'scout.html?lang=zh&v=people22' : 'scout.html?v=people22';
            link.style.cssText = 'display:inline-block;margin-left:.5em;color:#245577;text-underline-offset:3px';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            description.append(' ', link);
          }
          heading.append(description);
        }
        if (app.professionalSearch) {
          const options = document.createElement('details');
          options.className = 'people-directions';
          const summary = document.createElement('summary');
          summary.textContent = chinese ? '浏览找人方向' : 'Explore by role';
          options.append(summary, categories, skills);
          options.ontoggle = () => {
            if (app !== next || !options.isConnected) return;
            if (!options.open) {
              skill = null;
              drawSkills();
            } else drawSuggestions();
          };
          heading.append(options);
        } else heading.append(categories, skills);
        heading.hidden = suggestions.hidden = false;
        input.placeholder = app.professionalSearch && chinese ? '比如，餐厅高峰期总漏接电话' : app.placeholder;
        badge.onclick = () => {
          skill = null;
          drawSkills();
          input.focus({ preventScroll: true });
        };
        drawSkills();
        onChange();
        title.focus({ preventScroll: true });
      },
      category() { return category; },
      close() {
        heading.hidden = suggestions.hidden = badge.hidden = true;
      }
    };
  }

  window.TwinApps = Object.freeze({ mount, capabilities });
})();
