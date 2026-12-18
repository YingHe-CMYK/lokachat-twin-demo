/* Exchange hands off a company domain. Recipient details come from the public Exchange directory. */
(() => {
  const origin = 'https://loka-round-exchange.pages.dev';
  const profileKey = 'loka:exchange:active-profile:v1';
  const domainPattern = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
  function requestedCompany(url) {
    const params = new URL(url).searchParams;
    const company = (params.get('company') || '').trim().toLowerCase();
    if (params.get('action') !== 'contact') return null;
    return domainPattern.test(company) || /^id\d{8,12}$/.test(company) ? company : '';
  }
  function currentProfile() {
    for (const store of [sessionStorage, localStorage]) {
      try {
        const p = JSON.parse(store.getItem(profileKey));
        if (p?.id && p.name && p.number) return p;
      } catch {}
    }
    return null;
  }
  function rememberProfile(name, number, email, current) {
    const p = {id: current?.id || crypto.randomUUID(), name, number, email:email || ''};
    for (const store of [sessionStorage, localStorage]) {
      try { store.setItem(profileKey, JSON.stringify(p)); } catch {}
    }
    return p;
  }
  // Only Exchange conversations are retained across tabs. Each Twin has its own store.
  function contactStore(id) {
    const prefix = 'loka:exchange:contact:v1:' + id + ':';
    const previous = new Map();
    function load() {
      const rows = [];
      try {
        for (const key of Object.keys(localStorage)) {
          if (!key.startsWith(prefix)) continue;
          const value = localStorage.getItem(key);
          const row = JSON.parse(value);
          if (row?.exchangeTwinId !== id || !row.key || !Array.isArray(row.records)) continue;
          previous.set(row.key, value);
          rows.push(row);
        }
      } catch {}
      return rows;
    }
    function save(threads) {
      for (const row of threads) {
        if (row.exchangeTwinId !== id) continue;
        const next = JSON.stringify(row);
        if (next === previous.get(row.key)) continue;
        try {
          localStorage.setItem(prefix + row.key, next);
          previous.set(row.key, next);
        } catch { return false; }
      }
      return true;
    }
    return {load, save};
  }
  function safeLink(raw) {
    try {
      const url = new URL(raw);
      return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url : null;
    } catch { return null; }
  }
  function socialProfile(kind, value) {
    const url = safeLink(value);
    if (!url || url.port) return '';
    const host = url.hostname.toLowerCase();
    if (kind === 'linkedin' && /^(?:(?:www|[a-z]{2})\.)?linkedin\.com$/.test(host)) {
      const match = /^\/(in|company)\/([^/]+)(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/?$/i.exec(url.pathname);
      return match ? 'https://www.linkedin.com/' + match[1].toLowerCase() + '/' + match[2] : '';
    }
    if (kind === 'x' && /^(?:www\.)?(?:x|twitter)\.com$/.test(host)) {
      const match = /^\/([a-z0-9_]{1,15})\/?$/i.exec(url.pathname);
      const reserved = /^(home|settings|intent|explore|search|login|signup|i|messages|notifications|share|compose|privacy|tos|about)$/i;
      if (match && !reserved.test(match[1])) return 'https://x.com/' + match[1];
    }
    return '';
  }
  function contactFor(company, record) {
    if (record?.domain !== company || !record.name || !record.contact) return null;
    const {kind, value, label, sourceUrl} = record.contact;
    const channel = {email:'Email', linkedin:'LinkedIn', x:'X'}[kind];
    if (!channel || typeof value !== 'string' || /[\s\\]/.test(value)) return null;
    const email = kind === 'email' && /^[^\s@<>,;:?&#]+@[^\s@<>,;:?&#]+\.[a-z]{2,}$/i.test(value) ? value : '';
    const profile = kind !== 'email' ? socialProfile(kind, value) : '';
    if (!email && !profile) return null;
    const inbox = label === 'Support inbox' ? ' support' : ' team';
    let name = email ? record.name + inbox : label || record.name + ' team';
    if (!email && (kind === 'linkedin' && profile.includes('/company/') || /^(company linkedin|company x)$/i.test(label || ''))) name = record.name + ' team';
    if (kind === 'x' && /^public x profile$/i.test(label || '')) name = '@' + new URL(profile).pathname.slice(1);
    const source = safeLink(sourceUrl);
    return {
      key: 'exchange:' + company + ':' + kind + ':' + (email || profile).toLowerCase(),
      name, role: email ? 'Project contact' : 'Public project contact', organization: record.name, platform:channel,
      goal: 'Contact the project team at ' + record.name, purpose:'projects', knownContact:true,
      sourceLabel:'Round Exchange', evidence:'Public contact listed by Round Exchange.',
      links:[['Project on Round Exchange', origin + '/#company/' + encodeURIComponent(company)],
        ...(source ? [['Public contact source',source.href]] : [])],
      draftSeed:'Hi ' + name + ', I found ' + record.name + ' on Loka Round Exchange. Would you be open to a conversation about the business?',
      ...(email ? {email} : {profile, channels:[{name:channel, url:profile}]})
    };
  }
  async function lookup(domain) {
    const apiOrigin = typeof location !== 'undefined' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname) ? location.origin : origin;
    const response = await fetch(apiOrigin + '/api/twin-contact/' + encodeURIComponent(domain), {
      credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(12000)
    });
    if (response.status === 404) return null;
    if (!response.ok) throw Error('Could not reach Round Exchange.');
    const record = await response.json();
    if (record.domain !== domain) throw Error('The contact record did not match this company.');
    return {person:contactFor(domain,record), name:record.name, contactPage:safeLink(record.contactPage)?.href};

  }
  window.ExchangeTwinContacts = {requestedCompany,currentProfile,rememberProfile,contactStore,contactFor,socialProfile,lookup};
})();
