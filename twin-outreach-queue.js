/* First-contact review windows use the current tab's Gmail connection. */
(() => {
  const reviewWindow = 30 * 60 * 1000;
  const busyDelay = 2000;
  const introSubject = 'Quick introduction';
  const mailbox = value => typeof value === 'string' ? value.trim().toLowerCase() : '';

  function create({ bench, service, gmail, policy, onUpdate = () => {}, onSent = () => {} }) {
    let timer;
    let runningKey = null;
    let draining = false;
    const held = new Set();
    const waitingForAccount = new Set();

    function delegated(key) {
      const { authority } = policy.get(key);
      return ['auto', 'first', 'routine'].includes(authority);
    }

    function firstMessage(thread, context) {
      return Boolean(thread && context && !thread.archived && !thread.sample
        && !thread.records.some(record => !record.simulated)
        && context.delivery === 'email' && context.replyToId == null
        && context.to === thread.name && mailbox(context.destination)
        && !service.hasConflictingOutreach?.(bench, thread.key, context.destination)
        && !context.providerUncertain && !context.requiresOwner
        && typeof context.text === 'string' && context.text.trim());
    }

    function next(key) {
      const schedule = bench.get(key)?.outreachSchedule;
      if (!schedule) return null;
      const status = schedule.status === 'scheduled' && mailbox(gmail.account()) !== mailbox(schedule.from)
        ? 'awaiting-account' : schedule.status;
      const { at, from, destination, reason } = schedule;
      return { at, from, destination, status, reason };
    }

    function wake(delay) {
      clearTimeout(timer);
      let soonest = Infinity;
      const sender = mailbox(gmail.account());
      for (const thread of bench.list()) {
        const schedule = thread.outreachSchedule;
        if (schedule?.status === 'scheduled' && !held.has(thread.key) && sender && mailbox(schedule.from) === sender) {
          soonest = Math.min(soonest, schedule.at);
        }
      }
      if (Number.isFinite(soonest)) timer = setTimeout(drain, Math.max(delay || 0, soonest - Date.now()));
    }

    function announce(key) {
      const result = next(key);
      queueMicrotask(() => onUpdate(key, result));
    }

    function update(thread, fields) {
      if (fields) {
        thread.outreachSchedule = { ...thread.outreachSchedule, ...fields };
      } else {
        delete thread.outreachSchedule;
        held.delete(thread.key);
        waitingForAccount.delete(thread.key);
      }
      bench.save();
      announce(thread.key);
    }

    function validDraft(thread, schedule) {
      const current = service.peekOutreach(bench, thread.key, null);
      if (!firstMessage(thread, current) || mailbox(current.destination) !== mailbox(schedule.destination)) return null;
      return current;
    }

    function queue(context) {
      const thread = bench.get(context?.key);
      if (!firstMessage(thread, context) || !delegated(context.key) || !gmail.account()) return null;
      if (thread.outreachSchedule) return next(thread.key);
      const current = validDraft(thread, context);
      if (!current || current.text !== context.text) return null;
      update(thread, {
        at: Date.now() + (policy.get(thread.key).authority === 'auto' ? 0 : reviewWindow),
        from: gmail.account(),
        destination: current.destination,
        text: current.text,
        status: 'scheduled'
      });
      wake();
      return next(thread.key);
    }

    function cancel(key) {
      const thread = bench.get(key);
      const schedule = thread?.outreachSchedule;
      if (!schedule || runningKey === key || schedule.status === 'uncertain' || schedule.status === 'sending') return false;
      update(thread, null);
      wake();
      return true;
    }

    function revise(context) {
      const thread = bench.get(context?.key);
      const schedule = thread?.outreachSchedule;
      if (schedule?.status !== 'scheduled' || !delegated(thread.key)) return false;
      const current = validDraft(thread, schedule);
      if (!current || current.text !== context.text || mailbox(context.destination) !== mailbox(schedule.destination)) return false;
      update(thread, { text: current.text });
      return true;
    }

    function hold(key, active) {
      const schedule = bench.get(key)?.outreachSchedule;
      if (active) {
        if (runningKey === key || schedule?.status === 'sending' || schedule?.status === 'uncertain') return false;
        if (schedule?.status === 'scheduled') held.add(key);
      } else {
        held.delete(key);
      }
      wake();
      return true;
    }

    async function drain() {
      if (draining) return;
      draining = true;
      clearTimeout(timer);
      let retryDelay;
      try {
        for (const thread of bench.list()) {
          const schedule = thread.outreachSchedule;
          if (schedule?.status !== 'scheduled') continue;
          const draft = validDraft(thread, schedule);
          if (!delegated(thread.key) || !draft || draft.text !== schedule.text) {
            update(thread, { status: 'failed', reason: 'The draft or outreach rules changed. Review the message again.' });
            continue;
          }
          if (held.has(thread.key) || schedule.at > Date.now()) continue;
          if (mailbox(gmail.account()) !== mailbox(schedule.from)) {
            if (!waitingForAccount.has(thread.key)) {
              waitingForAccount.add(thread.key);
              announce(thread.key);
            }
            continue;
          }
          waitingForAccount.delete(thread.key);
          runningKey = thread.key;
          update(thread, { status: 'sending' });
          let receipt;
          try {
            receipt = await gmail.send({
              from: schedule.from, to: schedule.destination, text: draft.text, subject: introSubject
            });
            service.recordGmailOutreach(bench, draft, introSubject, receipt);
            update(thread, null);
            queueMicrotask(() => onSent(thread.key));
          } catch (error) {
            if (error?.code === 'busy' || error?.code === 'not_connected' || error?.code === 'sender_changed') {
              update(thread, { status: 'scheduled' });
              retryDelay = busyDelay;
            } else if (receipt || error?.code === 'delivery_uncertain') {
              service.markOutreachUncertain(bench, draft);
              update(thread, { status: 'uncertain', reason: 'Check Gmail Sent before starting another message.' });
            } else {
              update(thread, { status: 'failed', reason: 'Gmail could not send the message. Your draft is still here.' });
            }
          } finally {
            runningKey = null;
          }
        }
      } finally {
        draining = false;
        wake(retryDelay);
      }
    }

    for (const thread of bench.list()) {
      const schedule = thread.outreachSchedule;
      if (schedule?.status === 'sending') {
        const recorded = thread.records.some(record => record.provider === 'gmail' && record.direction === 'sent'
          && mailbox(record.from) === mailbox(schedule.from) && mailbox(record.destination) === mailbox(schedule.destination)
          && record.text === schedule.text && record.at >= schedule.at);
        if (recorded) {
          update(thread, null);
          continue;
        }
        service.markOutreachUncertain(bench, { key: thread.key, replyToId: null });
        update(thread, { status: 'uncertain', reason: 'Check Gmail Sent before starting another message.' });
      }
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) drain(); });
    window.addEventListener('focus', drain);
    wake();
    return Object.freeze({ queue, cancel, next, revise, hold, drain });
  }

  window.TwinOutreachQueue = Object.freeze({ create });
})();
