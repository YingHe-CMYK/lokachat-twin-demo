/* Keep connection state in the local server. The browser receives public profiles and capabilities. */
(() => {
  const authorizationOrigins = {
    linkedin: 'https://www.linkedin.com',
    x: 'https://x.com'
  };
  const empty = () => ({ configured: false, profile: null, messaging: false });

  function create(endpoint) {
    const enabled = endpoint === '/api/twin/social';
    let status = { linkedin: empty(), x: empty() };
    let pending = null;

    async function request(path, payload, writing = false) {
      const options = { credentials: 'same-origin', cache: 'no-store', redirect: 'error' };
      if (payload) Object.assign(options, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      let response;
      try { response = await fetch(path, options); }
      catch (error) {
        if (writing) throw Object.assign(new Error('The message status is unknown. Check X before trying again.'), { code: 'delivery_uncertain' });
        throw error;
      }
      const result = await response.json().catch(() => null);
      if (!response.ok || !result) {
        if (writing && (!result?.code && response.status >= 500 || response.ok && !result)) {
          throw Object.assign(new Error('The message status is unknown. Check X before trying again.'), { code: 'delivery_uncertain' });
        }
        throw Object.assign(new Error(result?.error || 'The connection is unavailable.'), { code: result?.code });
      }
      return result;
    }

    async function refresh() {
      if (!enabled) return status;
      const next = await request(endpoint + '/status');
      status = { linkedin: next.linkedin || empty(), x: next.x || empty() };
      return status;
    }

    async function authorize(provider, purpose = 'profile') {
      if (!enabled || !Object.hasOwn(authorizationOrigins, provider)) throw new Error('This connection needs a configured local server.');
      if (pending) throw new Error('Finish the open authorization window first.');
      const popup = window.open('about:blank', 'TwinSocialAuthorization', 'popup,width=560,height=700');
      if (!popup) throw new Error('Allow pop-ups for this site to connect an account.');
      pending = popup;
      try {
        const { authorizationUrl } = await request(endpoint + '/connect', { provider, purpose });
        const target = new URL(authorizationUrl);
        if (target.origin !== authorizationOrigins[provider] || target.username || target.password) {
          throw new Error('The provider returned an unexpected authorization page.');
        }
        popup.location.replace(target.href);
        await new Promise((resolve, reject) => {
          const finish = (ok, message) => {
            clearInterval(watch);
            clearTimeout(timeout);
            window.removeEventListener('message', receive);
            if (ok) resolve();
            else reject(new Error(message));
          };
          const receive = event => {
            if (event.origin !== window.location.origin || event.source !== popup || event.data?.type !== 'twin-social-complete' ||
                event.data.provider !== provider) return;
            finish(event.data.ok === true, 'The account was not connected. You can try again.');
          };
          const watch = setInterval(async () => {
            if (!popup.closed) return;
            clearInterval(watch);
            try {
              await refresh();
              const account = status[provider];
              finish(Boolean(purpose === 'messaging' ? account.messaging : account.profile),
                'Authorization closed. You can try again.');
            } catch (error) { finish(false, error.message); }
          }, 350);
          const timeout = setTimeout(() => finish(false, 'Authorization timed out. Open it again to continue.'), 300000);
          window.addEventListener('message', receive);
        });
        await refresh();
        return status[provider];
      } finally {
        pending = null;
        if (!popup.closed) popup.close();
      }
    }

    async function disconnect(provider) {
      await request(endpoint + '/disconnect', { provider });
      return refresh();
    }

    const account = provider => status[provider] || empty();
    return Object.freeze({ enabled, account, refresh, authorize, disconnect,
      xSend: payload => request('/api/twin/x-message/send', payload, true),
      xReplies: async threadId => (await request('/api/twin/x-message/replies?' + new URLSearchParams({ threadId }))).replies
    });
  }

  window.TwinSocialConnections = Object.freeze({ create });
})();
