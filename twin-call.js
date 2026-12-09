/* An in-app voice conversation. Speech and ringing are handled by the browser. */
(() => {
  const signalNames = {
    incoming: 'Incoming call', connecting: 'Connecting…', speaking: 'Speaking',
    requesting: 'Waiting for microphone…', listening: 'Listening',
    waiting: 'Thinking…', ready: 'Your turn', muted: 'Microphone muted', ended: 'Call ended'
  };
  const recognitionNotes = {
    'not-allowed': 'Allow microphone access in your browser to listen again.',
    'service-not-allowed': 'Speech recognition is unavailable here.',
    'audio-capture': 'A microphone could not be found. Check your audio input and try again.',
    'network': 'The browser’s speech service is unavailable. Start listening again to retry.',
    'no-speech': 'No speech was detected. Start listening to try again.',
    'language-not-supported': 'Speech recognition is unavailable for this language.'
  };

  function el(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function control(action, label) {
    const button = el('button', 'twin-call-control');
    button.type = 'button';
    button.dataset.action = action;
    const icon = el('span', 'twin-call-icon', { decline: '×', answer: '☎︎', mute: '◌', listen: '▷', end: '×', close: '×' }[action]);
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon, el('span', 'twin-call-control-label', label));
    button.setAttribute('aria-label', label);
    return button;
  }

  function layout() {
    const dialog = el('dialog', 'twin-call');
    dialog.id = 'twinCallDialog';
    dialog.setAttribute('aria-labelledby', 'twinCallTitle');
    dialog.setAttribute('aria-describedby', 'twinCallStatus twinCallNote');
    const surface = el('section', 'twin-call-surface');
    const avatar = el('div', 'twin-call-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    const title = el('h2', 'twin-call-title');
    title.id = 'twinCallTitle';
    const status = el('p', 'twin-call-status');
    status.id = 'twinCallStatus';
    status.setAttribute('role', 'status');
    const timer = el('output', 'twin-call-timer', '00:00');
    timer.setAttribute('aria-label', 'Call duration');
    timer.setAttribute('aria-live', 'off');
    const memory = el('label', 'twin-call-memory');
    const consent = el('input');
    consent.id = 'twinCallMemory';
    consent.type = 'checkbox';
    const memoryText = el('span', '', 'Save transcript to Memory');
    memoryText.append(el('small', '', 'Saved text can inform later chats in this tab.'));
    memory.append(consent, memoryText);
    const caption = el('div', 'twin-call-caption');
    const captionSpeaker = el('span', 'twin-call-caption-speaker');
    const captionText = el('span', 'twin-call-caption-text');
    caption.append(captionSpeaker, captionText);
    const note = el('p', 'twin-call-note');
    note.id = 'twinCallNote';
    note.setAttribute('aria-live', 'polite');
    const actions = el('div', 'twin-call-actions');
    const buttons = {
      decline: control('decline', 'Decline'), answer: control('answer', 'Answer'),
      mute: control('mute', 'Mute microphone'), listen: control('listen', 'Start listening'),
      end: control('end', 'End call'), close: control('close', 'Close')
    };
    const type = el('button', 'twin-call-type', 'Type instead');
    type.type = 'button';
    actions.append(...Object.values(buttons));
    surface.append(avatar, title, status, timer, caption, note, memory, type, actions);
    dialog.append(surface);
    return { dialog, avatar, title, status, timer, memory, consent, caption, captionSpeaker, captionText, note, type, buttons };
  }

  function duration(milliseconds) {
    const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
    return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  }

  function create(options = {}) {
    const { dialog, avatar, title, status, timer, memory, consent, caption, captionSpeaker, captionText, note, type, buttons } = layout();
    const platform = options.platform || {};
    const browser = (key, fallback) => Object.hasOwn(platform, key) ? platform[key] : window[key] || window[fallback];
    const Audio = browser('AudioContext', 'webkitAudioContext');
    const Recognition = browser('SpeechRecognition', 'webkitSpeechRecognition');
    const speech = browser('speechSynthesis');
    const Utterance = browser('SpeechSynthesisUtterance');
    let current;

    function active(call) {
      return Boolean(call && current === call && call.state !== 'ended');
    }

    function environmentValue(value, fallback) {
      try { return (typeof value === 'function' ? value() : value) || fallback; } catch { return fallback; }
    }

    function label(button, name) {
      button.querySelector('.twin-call-control-label').textContent = name;
      button.setAttribute('aria-label', name);
    }

    function draw(call) {
      const { state, activity, muted } = call;
      const focused = document.activeElement;
      dialog.dataset.state = state;
      dialog.dataset.activity = activity;
      const statusText = call.status || signalNames[activity];
      if (status.textContent !== statusText) status.textContent = statusText;
      const speaker = call.captionSpeaker === 'user' ? 'You' : call.name;
      if (captionSpeaker.textContent !== speaker) captionSpeaker.textContent = speaker;
      if (captionText.textContent !== (call.caption || '')) captionText.textContent = call.caption || '';
      caption.hidden = !call.caption;
      const explanation = state === 'ringing'
        ? ['Your browser’s speech service may process your audio online. Twin saves only text if selected.', call.note].filter(Boolean).join(' ')
        : call.note;
      if (note.textContent !== (explanation || '')) note.textContent = explanation || '';
      note.hidden = !explanation;
      memory.hidden = state !== 'ringing';
      timer.hidden = !call.answeredAt;
      timer.textContent = duration(call.elapsedMs ?? (call.answeredAt ? Date.now() - call.answeredAt : 0));
      buttons.answer.hidden = buttons.decline.hidden = state !== 'ringing';
      buttons.end.hidden = !['connected', 'connecting'].includes(state);
      buttons.close.hidden = state !== 'ended';
      buttons.mute.hidden = state !== 'connected' || !Recognition || call.microphoneUnavailable;
      buttons.mute.setAttribute('aria-pressed', String(muted));
      label(buttons.mute, muted ? 'Unmute microphone' : 'Mute microphone');
      buttons.listen.hidden = buttons.end.hidden || (state === 'connected' && !call.spoken && !call.request && (!Recognition || call.microphoneUnavailable));
      buttons.listen.disabled = muted && !call.spoken && !call.request;
      type.hidden = state !== 'connected' || !call.offerTyping || typeof options.onType !== 'function';
      const listenLabel = call.spoken
        ? (call.spoken.kind === 'greeting' ? 'Skip greeting' : 'Skip reply')
        : call.request ? (call.request.kind === 'greeting' ? 'Skip greeting' : 'Skip reply')
          : call.capture && !call.capture.stopping ? 'Skip listening' : 'Start listening';
      label(buttons.listen, listenLabel);
      if (dialog.open && (focused === buttons.listen || focused === buttons.mute) && focused.hidden) {
        const next = type.hidden ? buttons.end : type;
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest' });
      }
    }

    function transition(call, activity, explanation = '', statusText = '') {
      call.activity = activity;
      call.note = explanation;
      call.status = statusText;
      if (current === call) draw(call);
      try { options.presence?.(activity); } catch { /* A visual observer must not interrupt a call. */ }
    }

    function clearPulse(call) {
      if (!call.pulse) return;
      const { gain, tones } = call.pulse;
      call.pulse = null;
      for (const tone of tones) {
        try { tone.stop(); } catch { /* It may already have stopped. */ }
        try { tone.disconnect(); } catch { /* A native output can have disconnected on close. */ }
      }
      try { gain.disconnect(); } catch { /* The context may already be closed. */ }
    }

    function ringPulse(call, audio) {
      clearPulse(call);
      if (!active(call) || call.state !== 'ringing' || call.ringer !== audio) return;
      const gain = audio.createGain();
      const tones = [440, 480].map(frequency => {
        const oscillator = audio.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        oscillator.connect(gain);
        return oscillator;
      });
      call.pulse = { gain, tones };
      gain.connect(audio.destination);
      const start = audio.currentTime;
      for (const offset of [0, .88]) {
        const at = start + offset;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(.07, at + .02);
        gain.gain.setValueAtTime(.07, at + .61);
        gain.gain.linearRampToValueAtTime(0, at + .66);
      }
      for (const tone of tones) {
        tone.start(start);
        tone.stop(start + 1.55);
      }
    }

    function stopRinging(call) {
      clearTimeout(call.noAnswer);
      clearInterval(call.ringTimer);
      clearPulse(call);
      const audio = call.ringer;
      call.ringer = null;
      if (audio && audio.state !== 'closed') {
        try { Promise.resolve(audio.close()).catch(() => {}); } catch { /* Silent cleanup. */ }
      }
    }

    function startRinging(call) {
      call.noAnswer = setTimeout(() => end(call, 'missed'), options.ringTimeout ?? 45000);
      const silent = () => {
        if (!active(call) || call.state !== 'ringing') return;
        clearInterval(call.ringTimer);
        clearPulse(call);
        transition(call, 'incoming', 'Ringing sound is unavailable. You can still answer.');
      };
      if (!Audio) { silent(); return; }
      try {
        const audio = new Audio();
        call.ringer = audio;
        // Request resume in the opening click handler while it has user activation.
        const permission = audio.state === 'running' ? undefined : audio.resume();
        Promise.resolve(permission).then(() => {
          if (!active(call) || call.state !== 'ringing' || call.ringer !== audio) return;
          function pulse() {
            try { ringPulse(call, audio); } catch { silent(); }
          }
          call.ringTimer = setInterval(pulse, 3400);
          pulse();
        }).catch(silent);
      } catch { silent(); }
    }

    function appendTurn(call, speaker, text) {
      call.turns.push({ speaker, text, atMs: Math.max(0, Date.now() - call.answeredAt) });
      call.caption = text;
      call.captionSpeaker = speaker;
    }

    function releaseCapture(call, capture) {
      if (capture.finished) return;
      capture.finished = true;
      clearTimeout(capture.startTimer);
      clearTimeout(capture.releaseTimer);
      if (call.capture === capture) call.capture = null;
      capture.recognition.onstart = capture.recognition.onresult = capture.recognition.onerror = capture.recognition.onend = null;
      capture.resolve();
    }

    function stopListening(call) {
      const capture = call.capture;
      if (!capture) return Promise.resolve();
      if (!capture.stopping) {
        capture.stopping = true;
        capture.releaseTimer = setTimeout(() => releaseCapture(call, capture), 650);
        try { capture.recognition.abort(); } catch { releaseCapture(call, capture); }
      }
      return capture.done;
    }

    function ready(call, message = '') {
      if (!active(call)) return;
      transition(call, call.muted ? 'muted' : 'ready', message);
    }

    function voiceUnavailable(call, message, statusText, canRetry = true) {
      if (!active(call)) return;
      call.offerTyping = true;
      if (!canRetry) call.microphoneUnavailable = true;
      transition(call, 'ready', message, statusText);
    }

    function startListening(call, retainedNote = '') {
      if (!active(call) || call.muted || call.spoken || call.request) return;
      if (call.capture) {
        if (call.capture.stopping) call.capture.done.then(() => startListening(call, retainedNote));
        return;
      }
      if (!Recognition || call.microphoneUnavailable) {
        voiceUnavailable(call, [retainedNote, 'Speech recognition is unavailable here.'].filter(Boolean).join(' '),
          'Microphone unavailable', false);
        return;
      }
      let recognition;
      try { recognition = new Recognition(); } catch {
        voiceUnavailable(call, 'Speech recognition is unavailable here.', 'Microphone unavailable', false);
        return;
      }
      recognition.lang = call.language;
      recognition.continuous = false;
      recognition.interimResults = false;
      if (typeof options.canListenOffline === 'boolean' && options.canListenOffline) {
        if (!('processLocally' in recognition)) {
          voiceUnavailable(call, 'This browser doesn’t support on-device speech recognition.', 'Microphone unavailable', false);
          return;
        }
        recognition.processLocally = true;
      }

      const capture = { recognition };
      capture.done = new Promise(resolve => { capture.resolve = resolve; });
      call.capture = capture;
      recognition.onstart = () => {
        clearTimeout(capture.startTimer);
        if (active(call) && call.capture === capture && !capture.stopping) transition(call, 'listening', retainedNote);
      };
      recognition.onresult = ({ results, resultIndex }) => {
        if (!active(call) || call.capture !== capture || capture.stopping) return;
        const text = Array.from(results || []).slice(resultIndex || 0).filter(result => result.isFinal)
          .map(result => result[0]?.transcript || '').join(' ').trim().slice(0, 4000);
        if (!text) return;
        const released = stopListening(call);
        appendTurn(call, 'user', text);
        requestTurn(call, 'reply', released, text);
      };
      recognition.onerror = ({ error }) => {
        if (!active(call) || call.capture !== capture || capture.stopping) return;
        stopListening(call);
        const canRetry = !['service-not-allowed', 'language-not-supported'].includes(error);
        voiceUnavailable(call, recognitionNotes[error] || 'Start listening to try another turn.',
          error === 'not-allowed' ? 'Microphone access is off' : canRetry ? 'Listening paused' : 'Microphone unavailable', canRetry);
      };
      recognition.onend = () => {
        if (capture.finished) return;
        const stopped = capture.stopping;
        releaseCapture(call, capture);
        if (!stopped && active(call)) voiceUnavailable(call, recognitionNotes['no-speech'], 'Listening paused');
      };
      call.offerTyping = false;
      transition(call, 'requesting', retainedNote);
      capture.startTimer = setTimeout(() => {
        if (!active(call) || call.capture !== capture || capture.stopping) return;
        stopListening(call);
        voiceUnavailable(call, 'Check browser permissions, then try starting the microphone again.', 'Microphone didn’t start');
      }, 15000);
      try { recognition.start(); } catch {
        releaseCapture(call, capture);
        voiceUnavailable(call, 'Start listening to try again.', 'Microphone didn’t start');
      }
    }

    function stopSpeech(call, cancel = true) {
      const spoken = call.spoken;
      if (!spoken) return;
      call.spoken = null;
      clearTimeout(spoken.timeout);
      spoken.utterance.onend = spoken.utterance.onerror = null;
      if (cancel) {
        try { speech.cancel(); } catch { /* The browser may already have ended speaking. */ }
      }
    }

    function speakTurn(call, kind, text) {
      if (!active(call)) return;
      appendTurn(call, 'twin', text);
      call.state = 'connected';
      if (!speech || !Utterance) {
        startListening(call, 'Spoken playback is unavailable. You can read Twin’s message here.');
        if (call.muted) ready(call, 'Spoken playback is unavailable. You can read Twin’s message here.');
        return;
      }
      let spoken;
      function complete(failed = false) {
        if (!active(call) || call.spoken !== spoken) return;
        stopSpeech(call, failed);
        const explanation = failed ? 'Spoken playback stopped. You can read Twin’s message here.' : '';
        if (call.muted) ready(call, explanation);
        else startListening(call, explanation);
      }
      try {
        const utterance = new Utterance(text);
        utterance.lang = /[\u3400-\u9fff]/.test(text) && !/^zh/i.test(call.language) ? 'zh-CN' : call.language;
        spoken = { kind, utterance };
        call.spoken = spoken;
        utterance.onend = () => complete();
        utterance.onerror = () => complete(true);
        spoken.timeout = setTimeout(() => complete(true), Math.min(60000, Math.max(9000, text.length * 140 + 2500)));
        transition(call, 'speaking');
        speech.speak(utterance);
      } catch {
        if (spoken) complete(true);
        else if (call.muted) ready(call, 'Spoken playback is unavailable. You can read Twin’s message here.');
        else startListening(call, 'Spoken playback is unavailable. You can read Twin’s message here.');
      }
    }

    function stopRequest(call) {
      const request = call.request;
      if (!request) return;
      call.request = null;
      clearTimeout(request.timeout);
      request.controller.abort();
    }

    function requestTurn(call, kind, released, text = '') {
      const controller = new AbortController();
      const request = { kind, controller };
      call.request = request;
      const context = {
        name: call.name, language: call.language, signal: controller.signal,
        turns: call.turns.map(turn => ({ ...turn }))
      };
      transition(call, kind === 'greeting' ? 'connecting' : 'waiting');
      const fallback = kind === 'greeting' ? 'Hi, it’s ' + call.name + '. What’s on your mind?' : 'What would you like to think through next?';
      function failed() {
        if (!active(call) || call.request !== request) return;
        stopRequest(call);
        call.state = 'connected';
        if (kind === 'greeting') released.then(() => { if (active(call)) speakTurn(call, kind, fallback); });
        else ready(call, 'Twin couldn’t finish that reply. You can start listening and try another turn.');
      }
      request.timeout = setTimeout(failed, options.replyTimeout ?? 22000);
      try {
        const outcome = kind === 'greeting' ? options.greet?.(context) : options.reply?.(text, context);
        Promise.all([outcome, released]).then(([value]) => {
          if (!active(call) || call.request !== request) return;
          clearTimeout(request.timeout);
          call.request = null;
          const line = typeof value === 'string' ? value.trim() : value?.text?.trim?.() || '';
          speakTurn(call, kind, (line || fallback).slice(0, 2000));
        }).catch(failed);
      } catch { failed(); }
    }

    function answer(call) {
      if (!active(call) || call.state !== 'ringing') return;
      stopRinging(call);
      call.saveToMemory = consent.checked;
      call.answeredAt = Date.now();
      call.state = 'connecting';
      call.clockTimer = setInterval(() => {
        if (active(call)) timer.textContent = duration(Date.now() - call.answeredAt);
      }, 1000);
      requestTurn(call, 'greeting', Promise.resolve());
      buttons.end.focus({ preventScroll: true });
    }

    function end(call, reason) {
      if (!active(call)) return call.result;
      call.state = 'ended';
      call.elapsedMs = call.answeredAt ? Date.now() - call.answeredAt : 0;
      stopRinging(call);
      clearInterval(call.clockTimer);
      stopRequest(call);
      stopSpeech(call);
      stopListening(call);
      const heard = Boolean(call.answeredAt && call.turns.some(turn => turn.speaker === 'user'));
      const result = {
        name: call.name, reason, connected: Boolean(call.answeredAt), durationMs: call.elapsedMs,
        turns: call.turns.map(turn => ({ ...turn })),
        saveToMemory: heard && call.saveToMemory
      };
      call.caption = '';
      const statusText = reason === 'missed' ? 'Call not answered' : reason === 'declined' ? 'Call declined' : 'Call ended';
      transition(call, 'ended', result.saveToMemory ? 'Saving the transcript…' : heard ? 'Transcript not saved.' : '', statusText);
      if (reason === 'missed') buttons.close.focus({ preventScroll: true });
      let completion;
      try { completion = options.onFinish?.(result); } catch (error) { completion = Promise.reject(error); }
      Promise.resolve(completion).then(value => {
        if (result.saveToMemory && current === call && dialog.open) {
          call.note = !options.onFinish || value === false || value?.saved === false
            ? 'The transcript wasn’t saved.' : 'Transcript saved to Memory.';
          draw(call);
        }
        call.resolve(result);
      }, () => {
        if (result.saveToMemory && current === call && dialog.open) {
          call.note = 'The transcript couldn’t be saved.';
          draw(call);
        }
        call.resolve(result);
      });
      return call.result;
    }

    function close(reason = 'dismissed') {
      if (!current) return Promise.resolve(null);
      const call = current;
      const result = end(call, reason);
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
      return result;
    }

    function open() {
      if (current && active(current)) return current.result;
      const call = {
        name: environmentValue(options.name, 'My Twin'),
        language: environmentValue(options.language, window.navigator.language || 'en-US'),
        state: 'ringing', activity: 'incoming', turns: [], offerTyping: false
      };
      call.result = new Promise(resolve => { call.resolve = resolve; });
      current = call;
      consent.checked = true;
      title.textContent = call.name;
      avatar.textContent = [...String(call.name).trim()].slice(0, 1).join('').toUpperCase() || 'T';
      if (!dialog.isConnected) (options.host || document.body).append(dialog);
      transition(call, 'incoming');
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      }
      buttons.answer.focus({ preventScroll: true });
      startRinging(call);
      return call.result;
    }

    buttons.answer.onclick = () => answer(current);
    buttons.decline.onclick = () => close('declined');
    buttons.end.onclick = () => {
      end(current, 'hung-up');
      buttons.close.focus({ preventScroll: true });
    };
    buttons.close.onclick = () => close();
    type.onclick = () => {
      if (!active(current) || type.hidden) return;
      close('typed');
      options.onType?.();
    };
    buttons.mute.onclick = () => {
      const call = current;
      if (!active(call) || call.state !== 'connected') return;
      call.muted = !call.muted;
      if (call.muted) {
        stopListening(call);
        if (call.spoken || call.request) draw(call);
        else ready(call);
      } else if (call.spoken || call.request) draw(call);
      else startListening(call);
    };
    buttons.listen.onclick = () => {
      const call = current;
      if (!active(call)) return;
      if (call.spoken || call.request) {
        stopSpeech(call);
        stopRequest(call);
        call.state = 'connected';
        if (call.muted) ready(call);
        else startListening(call);
      } else if (call.capture && !call.capture.stopping) {
        stopListening(call);
        ready(call);
      } else startListening(call);
    };
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.addEventListener('close', () => { if (current && !dialog.open) end(current, 'dismissed'); });
    window.addEventListener('pagehide', () => close('left page'));
    return Object.freeze({ open, close });
  }

  window.TwinCall = Object.freeze({ create });
})();
