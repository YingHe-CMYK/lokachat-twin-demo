/* Editable search criteria stay in Twin's conversation until you confirm them. */
(() => {
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(label, style, handler) {
    const control = element('button', label, 'people-button ' + style);
    control.type = 'button';
    if (handler) control.addEventListener('click', handler);
    return control;
  }

  function mount(root, { criteria = [], entity, onChange, onSearch }) {
    const company = entity === 'company';
    const entries = criteria.map(({ id, text, required }) => ({ id, text, required }));
    let nextId = entries.length + 1;
    const copy = () => entries.map(entry => ({ ...entry }));

    const plan = element('div', '', 'people-plan');
    const introduction = company
      ? 'I’ll check the Exchange catalog against your conditions and show what supports each match.'
      : 'I’ll check the profiles available to Twin against your conditions and show what supports each match.';
    plan.append(element('p', introduction, 'people-plan-intro'));

    const form = element('form', '', 'people-plan-card');
    form.setAttribute('aria-label', 'Search criteria');
    const header = element('div', '', 'people-plan-header');
    header.append(
      element('h4', 'Search criteria'),
      element('p', 'Required conditions need evidence. Preferences help rank the results.', 'people-quiet')
    );
    const rows = element('div', '', 'people-plan-rows');
    const error = element('p', '', 'people-plan-error');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const actions = element('div', '', 'people-plan-actions');
    const add = button('Add criterion', 'quiet', () => {
      let id;
      do { id = 'criterion-added-' + nextId++; } while (entries.some(entry => entry.id === id));
      entries.push({ id, text: '', required: false });
      change();
      drawRows();
      rows.lastElementChild.querySelector('textarea').focus();
    });
    const submit = button(company ? 'Search companies' : 'Search people', 'primary');
    submit.type = 'submit';
    actions.append(add, submit);
    form.append(header, rows, error, actions);
    plan.append(form);
    root.append(plan);

    function change() {
      error.hidden = true;
      for (const field of rows.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
      onChange?.(copy());
    }

    function drawRows() {
      rows.replaceChildren();
      entries.forEach((entry, index) => {
        const number = index + 1;
        const row = element('div', '', 'people-plan-row');
        const field = element('textarea');
        field.rows = 2;
        field.maxLength = 320;
        field.value = entry.text;
        field.placeholder = 'Describe a requirement or preference';
        field.setAttribute('aria-label', 'Criterion ' + number);
        field.addEventListener('input', () => {
          entry.text = field.value;
          change();
        });

        const priority = element('select', '', 'people-plan-priority');
        priority.setAttribute('aria-label', 'Priority for criterion ' + number);
        for (const [value, label] of [['required', 'Required'], ['preferred', 'Preferred']]) {
          const option = element('option', label);
          option.value = value;
          priority.append(option);
        }
        priority.value = entry.required ? 'required' : 'preferred';
        priority.addEventListener('change', () => {
          entry.required = priority.value === 'required';
          change();
        });

        const remove = button('×', 'quiet people-plan-remove', () => {
          entries.splice(index, 1);
          change();
          drawRows();
          const remaining = rows.children[Math.min(index, entries.length - 1)];
          (remaining?.querySelector('textarea') || add).focus();
        });
        remove.setAttribute('aria-label', 'Remove criterion ' + number);
        row.append(field, priority, remove);
        rows.append(row);
      });
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      const confirmed = entries.map(entry => ({ ...entry, text: entry.text.trim() }));
      const firstBlank = confirmed.findIndex(entry => !entry.text);
      if (!confirmed.length || firstBlank !== -1) {
        error.textContent = confirmed.length ? 'Complete or remove the empty criterion.' : 'Add at least one criterion to search.';
        error.hidden = false;
        const empty = rows.children[firstBlank]?.querySelector('textarea');
        empty?.setAttribute('aria-invalid', 'true');
        (empty || add).focus();
        return;
      }
      onSearch(confirmed);
    });
    drawRows();
  }

  window.TwinPeoplePlan = { mount };
})();
