(() => {
  'use strict';

  const source = 'Twin call';
  const recallRequest = /\b(?:last|earlier|previous|our)\s+(?:phone\s+)?calls?\b|\bremember\b.*\b(?:phone|call)\b|上次.{0,8}(?:通话|电话)|记得.{0,10}(?:通话|电话)/iu;
  const currentCallRequest = /\b(?:this call|just say|just told you|say earlier)\b|(?:刚才|这次通话).{0,8}(?:说|提到)/iu;
  const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  const ignoredWords = new Set(['about', 'from', 'have', 'help', 'tell', 'that', 'their', 'think', 'this', 'what', 'when', 'with', 'would', 'your']);

  function key(owner) {
    return 'loka.private-call-transcripts.v1.' + encodeURIComponent(owner);
  }

  function entryFrom(record) {
    const { id, at, durationMs, turns, archived } = record;
    if (typeof id !== 'string' || !Number.isFinite(at) || at <= 0 || !Array.isArray(turns)) return null;
    const clean = turns.filter(turn => ['user', 'twin'].includes(turn?.speaker) && typeof turn.text === 'string' && turn.text.trim())
      .map(({ speaker, text }) => ({ speaker, text: text.trim() }));
    const userTurns = clean.filter(turn => turn.speaker === 'user').map(turn => turn.text);
    if (!userTurns.length) return null;
    return {
      name: 'Call · ' + dateLabel.format(at),
      text: userTurns[0].length > 180 ? userTurns[0].slice(0, 177) + '…' : userTurns[0],
      raw: clean.map(turn => (turn.speaker === 'user' ? 'You' : 'Twin') + ': ' + turn.text).join('\n\n'),
      source,
      call: { id, at, durationMs, turns: clean, archived: Boolean(archived) },
      userTurns
    };
  }

  function save(owner, entries) {
    try {
      sessionStorage.setItem(key(owner), JSON.stringify(entries.filter(entry => entry.call).map(entry => entry.call)));
      return true;
    } catch {
      return false;
    }
  }

  function load(owner) {
    try {
      const records = JSON.parse(sessionStorage.getItem(key(owner)) || '[]');
      return Array.isArray(records) ? records.map(entryFrom).filter(Boolean) : [];
    } catch {
      return [];
    }
  }

  function make({ turns, durationMs }) {
    return entryFrom({ id: crypto.randomUUID(), at: Date.now(), turns, durationMs });
  }

  function matchWords(text) {
    const normalized = text.toLowerCase();
    const english = [...normalized.matchAll(/[a-z0-9][a-z0-9-]{3,}/g)].map(match => match[0]).filter(word => !ignoredWords.has(word));
    const chinese = [...normalized.matchAll(/[\u3400-\u9fff]{2,}/g)].flatMap(match => {
      return Array.from({ length: match[0].length - 1 }, (_, index) => match[0].slice(index, index + 2));
    });
    return [...new Set([...english, ...chinese])];
  }

  function recall(entries, query, { explicit = false } = {}) {
    const calls = entries.filter(entry => entry.call);
    const askedToRecall = recallRequest.test(query);
    const terms = matchWords(query);
    if (askedToRecall) {
      const entry = calls.at(-1);
      return entry ? { entry, text: entry.userTurns.at(-1) } : null;
    }
    if (explicit || terms.length === 0) return null;
    let best = null;
    for (const entry of calls) {
      for (const text of entry.userTurns) {
        const textLower = text.toLowerCase();
        const score = terms.reduce((total, term) => total + Number(textLower.includes(term)), 0);
        if (score >= 2 && (!best || score >= best.score)) best = { entry, text, score };
      }
    }
    return best;
  }

  function inCall(turns, query) {
    const spoken = turns.slice(0, -1).filter(turn => turn.speaker === 'user').map(turn => turn.text);
    if (currentCallRequest.test(query)) return spoken.at(-1) || '';
    const terms = matchWords(query);
    return spoken.findLast(text => terms.filter(term => text.toLowerCase().includes(term)).length >= 2) || '';
  }

  window.TwinCallMemory = Object.freeze({ make, save, load, recall, recallRequest, inCall });
})();
