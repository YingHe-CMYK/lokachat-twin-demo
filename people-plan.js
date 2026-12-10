/* Editable search criteria stay in Twin's conversation until you confirm them. */
(() => {
  let nextErrorId = 0;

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

  function mount(root, { criteria = [], entity, onChange, onEditCriterion, onSearch }) {
    const company = entity === 'company';
    const entries = criteria.map(({ id, text, required }) => ({ id, text, required }));
    const copy = () => entries.map(entry => ({ ...entry }));

    const plan = element('div', '', 'people-plan');
    if (company) plan.append(element('p',
      'I’ll check the Exchange catalog against your conditions and show what supports each match.', 'people-plan-intro'));

    const form = element('form', '', 'people-plan-card');
    form.setAttribute('aria-label', 'Search criteria');
    const header = element('div', '', 'people-plan-header');
    const heading = element(company ? 'h4' : 'h3', 'Search criteria');
    header.append(
      heading,
      element('p', 'Required conditions filter results. Preferences rank them.', 'people-quiet')
    );
    const rows = element('div', '', 'people-plan-rows');
    const error = element('p', '', 'people-plan-error');
    error.id = 'people-plan-error-' + ++nextErrorId;
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const actions = element('div', '', 'people-plan-actions');
    const add = button('Add criterion', 'quiet', () => {
      const entry = { id: 'criterion-added-' + crypto.randomUUID(), text: '', required: false };
      entries.push(entry);
      change();
      drawRows();
      onEditCriterion({ ...entry }, entries.length - 1);
    });
    const submit = button(company ? 'Search companies' : 'Search people', 'primary');
    submit.type = 'submit';
    if (onEditCriterion) actions.append(add);
    actions.append(submit);
    form.append(header, rows, error, actions);
    plan.append(form);
    root.append(plan);

    function change() {
      error.hidden = true;
      for (const field of rows.querySelectorAll('[aria-invalid]')) {
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
      }
      onChange?.(copy());
    }

    function drawRows() {
      rows.replaceChildren();
      entries.forEach((entry, index) => {
        const number = index + 1;
        const row = element('div', '', 'people-plan-row');
        const caption = entry.text.trim() || 'Describe a requirement or preference';
        const field = onEditCriterion ? button('', 'people-plan-criterion', () => onEditCriterion({ ...entry }, index))
          : element('span', '', 'people-plan-criterion');
        field.append(element('span', caption));
        if (onEditCriterion) {
          field.setAttribute('aria-label', 'Edit criterion ' + number);
          field.setAttribute('aria-description', caption);
          field.title = 'Edit criterion';
          const editIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          editIcon.setAttribute('viewBox', '0 0 16 16');
          editIcon.setAttribute('aria-hidden', 'true');
          editIcon.setAttribute('class', 'people-plan-edit-icon');
          const pencil = document.createElementNS(editIcon.namespaceURI, 'path');
          pencil.setAttribute('d', 'M3 10.5 10.4 3a1.5 1.5 0 0 1 2.1 2.1L5 12.6l-2.6.7.6-2.8ZM9.4 4l2.1 2.1');
          editIcon.append(pencil);
          field.append(editIcon);
        }

        const priority = element('select', '', 'people-plan-priority');
        const priorityControl = element('span', '', 'people-plan-priority-control');
        priority.setAttribute('aria-label', 'Priority for criterion ' + number);
        priority.setAttribute('aria-description', caption);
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
        priorityControl.append(priority);

        const remove = button('×', 'quiet people-plan-remove', () => {
          entries.splice(index, 1);
          change();
          drawRows();
          const remaining = rows.children[Math.min(index, entries.length - 1)];
          (remaining?.querySelector('button.people-plan-criterion, select') || (onEditCriterion ? add : submit)).focus();
        });
        remove.setAttribute('aria-label', 'Remove criterion ' + number);
        row.append(field, priorityControl, remove);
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
        const empty = rows.children[firstBlank]?.querySelector('button.people-plan-criterion');
        if (empty) {
          empty.setAttribute('aria-invalid', 'true');
          empty.setAttribute('aria-describedby', error.id);
        }
        (empty || (onEditCriterion ? add : submit)).focus();
        return;
      }
      onSearch(confirmed);
    });
    drawRows();
    return heading;
  }

  window.TwinPeoplePlan = { mount };
})();
