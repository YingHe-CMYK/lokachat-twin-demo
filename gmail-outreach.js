/* The Gmail connection is opt-in and lives only in the current page. */
(() => {
  const sendScope = 'https://www.googleapis.com/auth/gmail.send';
  const readScope = 'https://www.googleapis.com/auth/gmail.readonly';
  const emailScope = 'https://www.googleapis.com/auth/userinfo.email';
  const userInfoUrl = 'https://openidconnect.googleapis.com/v1/userinfo';
  const gmailUrl = 'https://gmail.googleapis.com/gmail/v1/users/me';
  const sendUrl = gmailUrl + '/messages/send';
  const encoder = new TextEncoder();
  const mailboxPattern = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
  const providerIdPattern = /^[a-z0-9_-]{1,180}$/i;
  const internetIdPattern = /^<[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9][a-z0-9.-]*>$/i;
  const bodyLimit = 8000;
  const referenceLimit = 12;

  function failure(code, message) {
    return Object.assign(new Error(message), { code });
  }

  function mailbox(value) {
    if (typeof value !== 'string' || /[\r\n]/.test(value)) return '';
    const address = value.trim();
    return address.length <= 254 && address.indexOf('@') <= 64 && mailboxPattern.test(address)
      ? address
      : '';
  }

  function providerId(value) {
    return typeof value === 'string' && providerIdPattern.test(value) && !/\s/.test(value);
  }

  function internetId(value) {
    return typeof value === 'string' && value.length <= 250 && internetIdPattern.test(value) && !/\s/.test(value);
  }

  function sameMailbox(left, right) {
    return left.toLowerCase() === right.toLowerCase();
  }

  function subjectLine(value) {
    return typeof value === 'string' && Boolean(value.trim()) && value.length <= 200 && !/[\u0000-\u001f\u007f]/.test(value);
  }

  function base64(value) {
    let bytes = '';
    for (const byte of encoder.encode(value)) bytes += String.fromCharCode(byte);
    return btoa(bytes);
  }

  function encodeSubject(subject) {
    const chunks = [];
    let chunk = '';
    for (const character of subject) {
      if (encoder.encode(chunk + character).length > 42) {
        chunks.push(chunk);
        chunk = '';
      }
      chunk += character;
    }
    chunks.push(chunk);
    return chunks.map(part => '=?UTF-8?B?' + base64(part) + '?=').join('\r\n ');
  }

  function encodeMessage({ from, to, subject, text, inReplyTo, references }) {
    const body = base64(text.replace(/\r\n|\r|\n/g, '\r\n'));
    const headers = [
      'From: ' + from,
      'To: ' + to,
      'Subject: ' + encodeSubject(subject)
    ];
    if (inReplyTo) headers.push('In-Reply-To: ' + inReplyTo, 'References: ' + references.join('\r\n '));
    const message = [
      ...headers,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      ...body.match(/.{1,76}/g)
    ].join('\r\n');
    return base64(message).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function requestToken(oauth, clientId, scope, expectedSender) {
    const permission = scope === sendScope ? 'Gmail sending' : 'Gmail reply sync';
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(failure('authorization_timeout',
        'Gmail authorization timed out. Close the authorization window and try again.')), 120000);
      const finish = (settle, value) => {
        clearTimeout(timer);
        settle(value);
      };
      try {
        oauth.initTokenClient({
          client_id: clientId,
          scope: 'openid ' + emailScope + ' ' + scope,
          include_granted_scopes: false,
          ...(expectedSender && { login_hint: expectedSender }),
          callback: result => {
            if (result?.error === 'access_denied') {
              finish(reject, failure('permission_denied', permission + ' was not approved.'));
            } else if (result?.error || typeof result?.access_token !== 'string' || !result.access_token
              || !oauth.hasGrantedAllScopes(result, scope)) {
              finish(reject, failure('authorization_failed', permission + ' still needs Google authorization. Reconnect to try again.'));
            } else {
              finish(resolve, result);
            }
          },
          error_callback: error => {
            const closed = error?.type === 'popup_closed';
            finish(reject, failure(closed ? 'authorization_cancelled' : 'authorization_failed', closed
              ? 'Gmail authorization was closed.'
              : 'Google authorization could not open. Allow pop-ups for this page and try again.'));
          }
        }).requestAccessToken({ prompt: expectedSender ? 'consent' : 'select_account' });
      } catch {
        finish(reject, failure('authorization_failed', 'Google authorization could not open. Try connecting Gmail again.'));
      }
    });
  }

  function fetchGoogle(url, token, options = {}) {
    return fetch(url, {
      ...options,
      headers: { ...options.headers, Authorization: 'Bearer ' + token },
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(20000)
    });
  }

  async function senderAddress(token) {
    try {
      const response = await fetchGoogle(userInfoUrl, token);
      const profile = response.ok ? await response.json() : null;
      const address = profile?.email_verified === true && mailbox(profile.email);
      if (address) return address;
    } catch {
      // A verified sender address is required before a draft can be approved.
    }
    throw failure('identity_unavailable', 'Twin could not verify the sending address. Reconnect Gmail and approve access to your email address.');
  }

  function uncertainDelivery() {
    return failure('delivery_uncertain', 'Gmail’s send status is unknown. Check your Sent folder for this message before trying again.');
  }

  function headerValue(part, name) {
    const fields = Array.isArray(part?.headers) ? part.headers : [];
    const values = fields.filter(field => field?.name?.toLowerCase?.() === name);
    const value = values.length === 1 ? values[0].value : '';
    return typeof value === 'string' && value.length <= 8192 ? value.replace(/\r?\n[ \t]+/g, ' ').trim() : '';
  }

  function decodeBytes(binary, charset) {
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    return new TextDecoder(charset).decode(bytes);
  }

  function decodedSubject(value) {
    const decoded = value.replace(/(\?=)[ \t]+(?==\?)/g, '$1')
      .replace(/=\?([a-z0-9._-]+)\?([bq])\?([^?]+)\?=/gi, (word, charset, encoding, encoded) => {
        try {
          const binary = encoding.toLowerCase() === 'b' ? atob(encoded)
            : encoded.replace(/_/g, ' ').replace(/=([a-f0-9]{2})/gi, (_, byte) => String.fromCharCode(parseInt(byte, 16)));
          return decodeBytes(binary, charset);
        } catch {
          return word;
        }
      });
    return subjectLine(decoded) ? decoded.trim() : '';
  }

  function extractMailbox(value) {
    const nameAddress = value.match(/^(?:"(?:[^"\\]|\\.)*"|[^<>,@"]*)\s*<([^<>]+)>$/);
    return mailbox(nameAddress ? nameAddress[1] : value);
  }

  function decodePlainText(part) {
    const data = part.body?.data;
    if (typeof data !== 'string' || !data) return '';
    const encoded = data.slice(0, Math.ceil(bodyLimit / 3) * 16).replace(/-/g, '+').replace(/_/g, '/');
    if (!/^[a-z0-9+/]+={0,2}$/i.test(encoded)) return '';
    const charset = headerValue(part, 'content-type').match(/(?:^|;)\s*charset\s*=\s*"?([a-z0-9._-]+)/i)?.[1] || 'utf-8';
    try {
      const binary = atob(encoded);
      let text;
      try {
        text = decodeBytes(binary, charset);
      } catch {
        text = decodeBytes(binary, 'utf-8');
      }
      return text.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, bodyLimit);
    } catch {
      return '';
    }
  }

  function plainText(payload) {
    const parts = [payload];
    for (let inspected = 0; parts.length && inspected < 128; inspected += 1) {
      const part = parts.pop();
      if (!part || part.filename || /^attachment\b/i.test(headerValue(part, 'content-disposition'))) continue;
      const type = typeof part.mimeType === 'string' ? part.mimeType.toLowerCase() : '';
      if (type === 'text/plain') {
        const text = decodePlainText(part);
        if (text) return text;
      }
      if (type.startsWith('multipart/') && Array.isArray(part.parts)) {
        parts.push(...part.parts.slice(0, 128 - inspected).reverse());
      }
    }
    return '';
  }

  function threadMessages(thread, threadId) {
    const rows = new Map();
    for (const message of thread.messages) {
      if (!message || message.threadId !== threadId || !providerId(message.id)
        || (Array.isArray(message.labelIds) && message.labelIds.includes('DRAFT'))) continue;
      const from = extractMailbox(headerValue(message.payload, 'from'));
      const at = Number(message.internalDate);
      if (!from || !Number.isSafeInteger(at) || at <= 0) continue;
      const text = plainText(message.payload);
      if (!text) continue;
      const id = headerValue(message.payload, 'message-id');
      const references = (headerValue(message.payload, 'references').match(/<[^<>]{1,248}>/g) || [])
        .filter(internetId).slice(-referenceLimit);
      rows.set(message.id, {
        id: message.id,
        threadId,
        from,
        text,
        subject: decodedSubject(headerValue(message.payload, 'subject')),
        at,
        internetId: internetId(id) ? id : '',
        references
      });
    }
    return [...rows.values()].sort((left, right) => left.at - right.at);
  }

  function create({ clientId = '', loadIdentity } = {}) {
    const identifier = typeof clientId === 'string' ? clientId.trim() : '';
    const configured = Boolean(identifier && typeof loadIdentity === 'function');
    let session = null;
    let connecting = null;
    let syncSession = null;
    let connectingSync = null;
    let sending = false;
    let connectionVersion = 0;
    const verifiedThreads = new Map();

    function currentSession() {
      if (session && session.expiresAt <= Date.now()) session = null;
      return session;
    }

    function account() {
      return currentSession()?.from || '';
    }

    function disconnect() {
      connectionVersion += 1;
      session = null;
      syncSession = null;
      verifiedThreads.clear();
    }

    async function authorize(scope, expectedSender = '') {
      let oauth;
      try {
        oauth = await loadIdentity();
      } catch {
        throw failure('authorization_unavailable', 'Google authorization did not load. Check your connection and try again.');
      }
      if (typeof oauth?.initTokenClient !== 'function' || typeof oauth.hasGrantedAllScopes !== 'function') {
        throw failure('authorization_unavailable', 'Google authorization did not load. Try connecting Gmail again.');
      }
      const result = await requestToken(oauth, identifier, scope, expectedSender);
      const lifetime = Number(result.expires_in);
      if (!(Number.isFinite(lifetime) && lifetime > 30)) {
        throw failure('not_connected', 'Gmail authorization has expired. Connect again to continue.');
      }
      const expiresAt = Date.now() + (lifetime - 30) * 1000;
      const from = await senderAddress(result.access_token);
      if (expiresAt <= Date.now()) throw failure('not_connected', 'Gmail authorization has expired. Connect again to continue.');
      return { token: result.access_token, from, expiresAt };
    }

    async function connect() {
      if (!configured) throw failure('not_configured', 'Gmail is not available on this deployment.');
      if (account()) return account();
      if (!connecting) {
        const version = connectionVersion;
        connecting = authorize(sendScope).then(next => {
          if (version !== connectionVersion) throw failure('authorization_cancelled', 'The Gmail connection was closed.');
          syncSession = null;
          verifiedThreads.clear();
          session = next;
          return next.from;
        }).finally(() => { connecting = null; });
      }
      return connecting;
    }

    function currentSyncSession() {
      const sender = account();
      if (syncSession && (!sender || !sameMailbox(sender, syncSession.from) || syncSession.expiresAt <= Date.now())) {
        syncSession = null;
      }
      return syncSession;
    }

    function canSync() {
      return Boolean(currentSyncSession());
    }

    async function connectSync() {
      const sender = currentSession();
      if (!sender) throw failure('not_connected', 'Connect your sending account before enabling Gmail reply sync.');
      if (canSync()) return sender.from;
      if (!connectingSync) {
        connectingSync = authorize(readScope, sender.from).then(next => {
          if (currentSession() !== sender) throw failure('authorization_cancelled', 'The Gmail connection changed. Reconnect reply sync.');
          if (!sameMailbox(next.from, sender.from)) {
            throw failure('sender_changed', 'Select ' + sender.from + ' to sync replies for your sending account.');
          }
          syncSession = next;
          return sender.from;
        }).finally(() => { connectingSync = null; });
      }
      return connectingSync;
    }

    async function readThread(threadId) {
      if (!providerId(threadId)) throw failure('invalid_thread_id', 'This Gmail conversation could not be identified.');
      const active = currentSyncSession();
      if (!active) throw failure('sync_not_connected', 'Connect Gmail reply sync to check this conversation.');
      let response;
      try {
        response = await fetchGoogle(gmailUrl + '/threads/' + encodeURIComponent(threadId) + '?format=full', active.token);
      } catch {
        throw failure('thread_read_failed', 'Gmail did not return this conversation. Try syncing again.');
      }
      if (response.status === 401 || response.status === 403) {
        if (syncSession === active) syncSession = null;
        throw failure('sync_not_connected', 'Reconnect Gmail reply sync to check this conversation.');
      }
      if (response.status === 404) throw failure('thread_unavailable', 'Gmail could not find this conversation in your account.');
      const thread = response.ok ? await response.json().catch(() => null) : null;
      if (thread?.id !== threadId || !Array.isArray(thread.messages)) {
        throw failure('thread_read_failed', 'Gmail did not confirm this conversation. Try syncing again.');
      }
      if (currentSyncSession() !== active) throw failure('sync_not_connected', 'The reply sync connection changed. Try syncing again.');
      const rows = threadMessages(thread, threadId);
      const known = new Map(rows.filter(row => row.internetId && row.subject)
        .map(row => [row.internetId, { from: row.from, subject: row.subject, references: [...row.references] }]));
      verifiedThreads.delete(threadId);
      verifiedThreads.set(threadId, known);
      if (verifiedThreads.size > 80) verifiedThreads.delete(verifiedThreads.keys().next().value);
      return rows;
    }

    function replyHeaders(threadId, inReplyTo, references, to, subject) {
      if (!providerId(threadId) || !internetId(inReplyTo)
        || (references !== undefined && (!Array.isArray(references) || references.length > referenceLimit || !references.every(internetId)))) {
        throw failure('invalid_reply', 'This reply needs a confirmed Gmail conversation and original message.');
      }
      const known = verifiedThreads.get(threadId)?.get(inReplyTo);
      if (!known) throw failure('reply_context_unavailable', 'Sync this Gmail conversation before sending the reply.');
      if (!sameMailbox(to, known.from) || subject !== known.subject
        || (references && references.join(' ') !== known.references.join(' '))) {
        throw failure('reply_context_changed', 'The recipient, subject, or reply references changed. Review the original message.');
      }
      return {
        inReplyTo,
        references: [...new Set([...known.references.filter(id => id !== inReplyTo), inReplyTo])].slice(-(referenceLimit + 1))
      };
    }

    async function send({ to, subject, text, from, threadId, inReplyTo, references } = {}) {
      const active = currentSession();
      if (!active) throw failure('not_connected', 'Connect Gmail to send this message.');
      if (sending) throw failure('busy', 'Twin is already waiting for Gmail to confirm a message.');
      const recipient = mailbox(to);
      if (!recipient) throw failure('invalid_recipient', 'This contact needs one valid email address.');
      if (from !== undefined && !sameMailbox(mailbox(from), active.from)) {
        throw failure('sender_changed', 'The sending account changed. Review the recipient and message again.');
      }
      if (!subjectLine(subject) || typeof text !== 'string' || !text.trim() || text.length > 4000) {
        throw failure('invalid_message', 'Review the subject and message before sending.');
      }
      const threaded = threadId !== undefined || inReplyTo !== undefined || references !== undefined;
      const reply = threaded ? replyHeaders(threadId, inReplyTo, references, recipient, subject.trim()) : {};
      const raw = encodeMessage({ from: active.from, to: recipient, subject: subject.trim(), text, ...reply });
      sending = true;
      try {
        let response;
        try {
          response = await fetchGoogle(sendUrl, active.token, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(threaded ? { raw, threadId } : { raw })
          });
        } catch {
          throw uncertainDelivery();
        }
        if (response.status === 401) {
          if (session === active) disconnect();
          throw failure('not_connected', 'The Gmail connection expired. Reconnect and review the message.');
        }
        if (response.status === 403) {
          throw failure('permission_denied', 'Gmail refused to send this message. Check the sending permissions for your account.');
        }
        if (response.status === 429) {
          throw failure('rate_limited', 'Gmail is limiting sends for this account. Wait before trying again.');
        }
        if (response.status >= 500 || response.status === 408) throw uncertainDelivery();
        if (!response.ok) throw failure('send_rejected', 'Gmail rejected the request. Check the recipient and message.');
        const result = await response.json().catch(() => null);
        if (!providerId(result?.id) || !providerId(result?.threadId) || (threaded && result.threadId !== threadId)) {
          throw uncertainDelivery();
        }
        return { id: result.id, threadId: result.threadId, from: active.from };
      } finally {
        sending = false;
      }
    }

    return Object.freeze({ configured, account, connect, send, disconnect, canSync, connectSync, readThread });
  }

  window.TwinGmailOutreach = Object.freeze({ create });
})();
