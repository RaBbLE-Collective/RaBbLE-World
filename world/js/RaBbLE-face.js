/* RaBbLE-face.js — the EP1 face runtime: Arrive → Boot → Meet → Summon → Enter (S235, W2).
 *
 * Drives <rabble-entity backend="nimbus"> through the NeBuLA contract
 * (HANDOFF-S234 "The contract W2 codes against") and owns the presence chip,
 * the conversation (shared RaBbLE-curator.js engine), the Summon teaser and
 * the beat state (body[data-beat]).
 *
 * Boot steps are real work only: Aether CSS applied, NeBuLA element upgraded,
 * sCoRE /health (window.RABBLE_HEALTH from RaBbLE-config.js). The entity holds
 * its boot until they settle; after 45 s it fails pending steps and wakes anyway.
 * A guest gets GUEST_TURNS turns, then the sign-in prompt (#faceGate) takes the conversation's place;
 * a signed-in member (RaBbLE-session.js) is never prompted. The server's 429 shows the same prompt.
 * Summon is a static Pocket teaser: no runtime, nothing persisted.
 * Plan of record: RaBbLE-Grimoire/log/plans/EP1-Entity-Face-Plan.md (W2).
 */
(function () {
  'use strict';

  var prefersStill = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var entity = document.getElementById('faceEntity');
  var body = document.body;

  function call(method) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (entity && typeof entity[method] === 'function') {
      try { return entity[method].apply(entity, args); } catch (e) { /* entity is not load-bearing */ }
    }
    return undefined;
  }

  /* ── Beats ─────────────────────────────────────────────────────────────── */
  function setBeat(beat) {
    body.dataset.beat = beat;
    var btns = document.querySelectorAll('.face-nav-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-current', btns[i].dataset.go === beat ? 'true' : 'false');
    }
    if (beat === 'summon') document.getElementById('faceSummonBtn').classList.remove('is-beckoning');
    if (beat === 'meet') {
      var input = document.getElementById('faceInput');
      if (input && !('ontouchstart' in window)) input.focus();
    }
    measureDock();
    requestAnimationFrame(measureDock); // the voice moves once --face-dock-h lands
  }

  // The voice floats just above whatever the dock shows, and the entity is told about all of it
  // (setInsets) so it centers in the room left above the conversation instead of under it.
  function measureDock() {
    var dock = document.querySelector('.face-dock');
    if (!dock) return;
    var beat = body.dataset.beat;
    var active = dock.querySelector('[data-beat-panel~="' + beat + '"]:not(.face-nav)');
    var top = (active || dock).getBoundingClientRect().top; // panels sit bottom-aligned, so this is exact
    body.style.setProperty('--face-dock-h', Math.max(0, window.innerHeight - top) + 'px');

    if (beat === 'arrive' || beat === 'boot') { call('setInsets', null); return; }
    var bar = document.querySelector('.face-statusbar');
    var barBottom = bar ? bar.getBoundingClientRect().bottom : 0;
    if (sideColumn.matches) {   // landscape phone: the entity keeps the left, text lives in the right column
      call('setInsets', { top: barBottom, right: Math.max(0, window.innerWidth - dock.getBoundingClientRect().left) });
      return;
    }
    var voice = document.getElementById('faceVoice');
    var floor = beat === 'meet' && voice ? voice.getBoundingClientRect().top : top;
    call('setInsets', { top: barBottom, bottom: Math.max(0, window.innerHeight - floor) });
  }
  var sideColumn = window.matchMedia('(orientation: landscape) and (max-height: 500px)');

  // iOS keeps the layout viewport put when the keyboard opens and pans the visual one, which leaves
  // a fixed dock under the keys. Ride the visual viewport instead, and undo the pan on blur.
  function syncViewport() {
    var vv = window.visualViewport;
    if (!vv) return;
    var kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    body.style.setProperty('--face-kb', (kb > 40 ? kb : 0) + 'px'); // ignore the collapsing URL bar
    measureDock();
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewport);
    window.visualViewport.addEventListener('scroll', syncViewport);
  }
  window.addEventListener('orientationchange', function () { setTimeout(function () { syncViewport(); measureDock(); }, 250); });
  document.addEventListener('focusout', function () { setTimeout(function () { window.scrollTo(0, 0); syncViewport(); }, 60); });
  window.addEventListener('resize', measureDock);

  /* ── Entity state + statusbar vocabulary ───────────────────────────────── */
  function label(key) {
    var el = document.getElementById('faceStateLabel');
    if (el) el.textContent = '%' + key.toUpperCase() + '%';
  }
  function entityState(state) { call('setState', state); label(state === 'idle' ? 'resonant' : state); }
  function entityMood(mood, opts) { call('setMood', mood, opts || {}); if (mood !== 'idle') label(mood); }

  /* ── Account control: who is signed in, from the portal's session (RaBbLE-session.js) ── */
  function initAccount() {
    var link = document.getElementById('faceAccount');
    if (!link) return;
    var S = window.RaBbLESession;
    var name = S ? S.username() : '';
    link.textContent = name || 'sign in';
    link.classList.toggle('is-member', !!name);
    if (name) link.setAttribute('aria-label', 'signed in as ' + name + ', open your account');
    else link.removeAttribute('aria-label');
  }

  /* ── Presence chip: real sCoRE health ping, degrades offline ───────────── */
  function initPresence() {
    var dot = document.getElementById('presenceDot');
    var text = document.getElementById('presenceLabel');
    var apiBase = window.RABBLE_API_URL || '';
    if (!dot || !text) return;

    function set(online, count) {
      dot.classList.toggle('offline', !online);
      text.textContent = online ? (count || 1) + ' presence' : 'signal dark';
      window.dispatchEvent(new CustomEvent('rabble:presence', { detail: { online: online } }));
    }
    function ping() {
      if (!apiBase) { set(false); return; }
      var ctrl = ('AbortController' in window) ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 4000) : null;
      fetch(apiBase + '/health', ctrl ? { signal: ctrl.signal } : {})
        .then(function (res) { if (!res.ok) throw new Error('health'); return res.json().catch(function () { return {}; }); })
        .then(function (data) { set(true, data && data.presence); })
        .catch(function () { set(false); })
        .then(function () { if (timer) clearTimeout(timer); });
    }
    // the first answer is the config.js request (a cold start can take ~30 s)
    if (window.RABBLE_HEALTH) window.RABBLE_HEALTH.then(function (r) { if (r.ok) ping(); else set(false); });
    else ping();
    setInterval(ping, 30000);
  }

  /* ── Beat 2 · Boot: log lines come only from real steps ────────────────── */
  function aetherReady() {
    return !!getComputedStyle(document.documentElement).getPropertyValue('--rabble-magenta').trim();
  }

  // Once awake, it stays awake for the session: coming back from another page (a door)
  // lands on a booted entity instead of Arrive. The boot still runs its real steps, fast-forwarded.
  var AWAKE_KEY = 'rabble:awake';
  function remember() { try { sessionStorage.setItem(AWAKE_KEY, '1'); } catch (e) { /* storage off: Arrive again next time */ } }
  function wasAwake() { try { return sessionStorage.getItem(AWAKE_KEY) === '1'; } catch (e) { return false; } }

  function wake(fast) {
    fast = fast === true;
    if (body.dataset.beat !== 'arrive') return;
    setBeat('boot');
    label('waking');

    if (!entity || typeof entity.boot !== 'function') { // NeBuLA missing: the conversation still works
      setBeat('meet'); greet(); return;
    }

    entity.boot({ steps: [
      { id: 'aether', label: 'Aether weave' },
      { id: 'nebula', label: 'NeBuLA renderer' },
      { id: 'score',  label: 'sCoRE link' },
    ] }).then(function () { remember(); setBeat('meet'); greet(); });
    if (fast) call('skip');

    // Aether: applied now, or when its <link> settles
    if (aetherReady()) call('completeStep', 'aether');
    else {
      var link = document.getElementById('aether-css');
      if (link) {
        link.addEventListener('load', function () { aetherReady() ? call('completeStep', 'aether') : call('failStep', 'aether', 'tokens missing'); });
        link.addEventListener('error', function () { call('failStep', 'aether', 'unreachable'); });
      } else call('failStep', 'aether', 'not loaded');
    }
    // NeBuLA: the element upgraded, or boot() would not exist
    call('completeStep', 'nebula');
    // sCoRE: the /health request that has been warming since page load
    var health = window.RABBLE_HEALTH || Promise.resolve({ ok: false });
    health.then(function (r) {
      if (r.ok) call('completeStep', 'score');
      else call('failStep', 'score', 'offline, scripted voice');
    });
  }

  /* ── Beat 3 · Meet: the voice ──────────────────────────────────────────── */
  var MAX_VOICE_LINES = 80;
  var curator = (window.RaBbLECurator && typeof window.RaBbLECurator.create === 'function')
    ? window.RaBbLECurator.create({ room: 'chat' }) : null;
  var lastInteraction = Date.now();
  var exchanges = 0;
  var greeted = false;
  var beckoned = false;

  // The voice is a scrollable stack. Each line gets --d (0 front … 1 far back) from its distance to a
  // focus line that slides from the bottom (newest) to the top (oldest) with scroll progress, so paging
  // back through the history pulls each older line forward while the rest recede into depth.
  var voiceHost = null;
  var stick = true;          // follow the newest line unless the visitor has scrolled back
  var depthQueued = false;

  function updateDepth() {
    depthQueued = false;
    var host = voiceHost;
    if (!host) return;
    var h = host.clientHeight, max = host.scrollHeight - h;
    var focus = max > 1 ? h * (host.scrollTop / max) : h;
    var band = h * .5;                       // readable zone around the focus line: anything touching it stays flat and sharp
    var lo = focus - band / 2, hi = focus + band / 2;
    var fall = Math.max(h * .6, 1);
    for (var i = 0; i < host.children.length; i++) {
      var el = host.children[i];
      var top = el.offsetTop - host.scrollTop, bottom = top + el.offsetHeight;
      // distance from the band to the line's NEAREST edge, so a reply taller than the view is never tilted or faded mid-read
      var gap = bottom < lo ? lo - bottom : (top > hi ? top - hi : 0);
      var d = Math.min(1, gap / fall);
      el.style.setProperty('--d', (Math.round(d * 100) / 100).toString());
    }
  }
  function queueDepth() { if (!depthQueued) { depthQueued = true; requestAnimationFrame(updateDepth); } }
  function keepBottom(smooth) {
    var host = voiceHost;
    if (!host || !stick) return;
    if (smooth && !prefersStill && host.scrollTo) host.scrollTo({ top: host.scrollHeight, behavior: 'smooth' });
    else host.scrollTop = host.scrollHeight;
    queueDepth();
  }
  function initVoiceScroll() {
    voiceHost = document.getElementById('faceVoice');
    if (!voiceHost) return;
    voiceHost.addEventListener('scroll', function () {
      stick = voiceHost.scrollHeight - voiceHost.scrollTop - voiceHost.clientHeight < 32;
      queueDepth();
    }, { passive: true });
    window.addEventListener('resize', function () { keepBottom(false); queueDepth(); });
  }

  function addVoiceLine(kind, text) {
    var host = voiceHost || document.getElementById('faceVoice');
    if (!host) return null;
    var el = document.createElement('div');
    el.className = 'face-voice-line is-' + kind;
    el.textContent = text || '';
    host.appendChild(el);
    while (host.children.length > MAX_VOICE_LINES) host.removeChild(host.firstChild);
    if (kind === 'user') stick = true;   // sending always returns you to the front of the stack
    keepBottom(true);
    return el;
  }

  function typeInto(el, text) {
    if (!el) return;
    if (prefersStill) { el.textContent = text; return; }
    el.textContent = '';
    var i = 0;
    (function step() {
      if (!el.isConnected) return;
      el.textContent = text.slice(0, ++i);
      keepBottom(false);
      if (i < text.length) setTimeout(step, 16);
    })();
  }

  // Authored lines live with the rest of the voice in RaBbLE-curator-transmissions.js (GENESIS-COPY).
  var T = window.RaBbLE_TRANSMISSIONS || {};
  var FIRST_WORDS = curator ? curator.greet('face') : 'I am RaBbLE.';
  var SUMMON_INVITE = (T.summon && T.summon.invite) || 'tap summon to see one of me that is yours.';

  function greet() {
    if (greeted) return;
    greeted = true;
    entityState('idle');
    typeInto(addVoiceLine('entity', ''), FIRST_WORDS);
  }

  /* ── Guest turns: counted per tab session; a member is never counted or prompted ── */
  var GUEST_TURNS = 2;
  var TURNS_KEY = 'rabble:guest-turns';
  var memTurns = 0;               // kept in memory too, so a browser with storage off still stops at two
  var limitHit = false;           // the server said "Guest limit reached"
  var refreshGate = function () {};
  function isMember() { return !!(window.RaBbLESession && window.RaBbLESession.token()); }
  function guestTurns() {
    try {
      var n = parseInt(sessionStorage.getItem(TURNS_KEY), 10);
      if (n > 0) return Math.max(n, memTurns);
    } catch (e) { /* storage off: memory only */ }
    return memTurns;
  }
  function countGuestTurn() {
    memTurns = guestTurns() + 1;
    try { sessionStorage.setItem(TURNS_KEY, String(memTurns)); } catch (e) { /* memory only */ }
  }
  function gated() { return !isMember() && (limitHit || guestTurns() >= GUEST_TURNS); }

  // GENESIS-COPY: Mark, authored voice.
  var GATE_COPY = 'I can talk with a guest for two turns. Sign in and we go on. A new account needs an invite.';
  var GATE_COPY_LIMIT = 'The guest allowance is used up for now. Sign in and we go on. A new account needs an invite.';
  // /GENESIS-COPY

  function initConversation() {
    var form = document.getElementById('faceAsk');
    var input = document.getElementById('faceInput');
    var send = document.getElementById('faceSend');
    var gate = document.getElementById('faceGate');
    if (!form || !input || !send) return;
    var sending = false;
    var typingTimer = null;
    var openPlaceholder = input.getAttribute('placeholder') || '';

    // The prompt replaces the conversation: card up, typing off with the reason in the box.
    refreshGate = function () {
      var stop = gated();
      if (gate) {
        gate.hidden = !stop;
        var copy = document.getElementById('faceGateCopy');
        if (copy) copy.textContent = limitHit ? GATE_COPY_LIMIT : GATE_COPY;
      }
      input.disabled = stop;
      send.disabled = stop || sending;
      input.setAttribute('placeholder', stop ? 'sign in to keep talking' : openPlaceholder);
      if (stop) { clearTimeout(typingTimer); if (document.activeElement === input) input.blur(); }
      measureDock();
      requestAnimationFrame(measureDock);   // the card changes the dock's height; the voice and entity follow
    };
    refreshGate();

    // typing → listening; a pause or an empty box lets it go
    input.addEventListener('input', function () {
      lastInteraction = Date.now();
      if (sending) return;
      if (input.value.trim()) entityState('listening');
      clearTimeout(typingTimer);
      typingTimer = setTimeout(function () { if (!sending) entityState('idle'); }, input.value.trim() ? 2500 : 0);
    });
    input.addEventListener('blur', function () { if (!sending) entityState('idle'); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      if (gated()) { refreshGate(); return; }
      var text = input.value.trim();
      if (!text) return;
      clearTimeout(typingTimer);
      lastInteraction = Date.now();
      if (!curator) { addVoiceLine('whisper', 'the channel is dark. no curator is available.'); return; }

      input.value = '';
      sending = true;
      send.disabled = true;
      addVoiceLine('user', 'you · ' + text);
      var replyEl = addVoiceLine('entity', '');
      var acc = '';
      var first = true;
      entityState('idle');
      entityMood('process');                       // awaiting the first token

      curator.converse(text, {
        onChunk: function (piece) {
          if (first) { first = false; call('setMood', 'idle'); entityState('speaking'); }
          acc += piece;
          if (replyEl) { replyEl.textContent = acc; keepBottom(false); }
        },
      }).then(function (result) {
        // a live stream that broke mid-reply falls back whole; show only the fallback
        if (replyEl && result && result.source === 'scripted') { replyEl.textContent = result.text; keepBottom(false); }
        // the server spent the guest allowance: no reply, the prompt takes over
        if (result && result.source === 'limit') {
          limitHit = true;
          if (replyEl && replyEl.parentNode) replyEl.parentNode.removeChild(replyEl);
          replyEl = null;
        } else if (!isMember()) countGuestTurn();
      }).catch(function () {
        if (replyEl) replyEl.textContent = 'the signal wavers. ask again.';
      }).then(function () {
        entityState('idle');
        entityMood('insight');                     // self-ends after ~2.8 s
        exchanges++;
        if (exchanges === 3 && !beckoned) {
          beckoned = true;
          setTimeout(function () {
            typeInto(addVoiceLine('entity', ''), SUMMON_INVITE);
            document.getElementById('faceSummonBtn').classList.add('is-beckoning');
          }, 1400);
        }
      }).then(function () {
        sending = false;
        refreshGate();                             // after a guest's second turn this raises the prompt
        lastInteraction = Date.now();
      });
    });
  }

  // ambient whispers: presence without prompting, never insistent
  function initWhispers() {
    if (!curator) return;
    setInterval(function () {
      if (body.dataset.beat !== 'meet' || Date.now() - lastInteraction < 50000) return;
      var host = document.getElementById('faceVoice');
      var last = host && host.lastElementChild;
      if (last && last.classList.contains('is-whisper')) return;
      typeInto(addVoiceLine('whisper', ''), curator.idle());
      lastInteraction = Date.now();
    }, 25000);
  }

  /* ── Wiring ────────────────────────────────────────────────────────────── */
  function init() {
    initAccount();
    window.addEventListener('pageshow', function () { initAccount(); refreshGate(); });   // back from the portal (bfcache) shows the new state
    initPresence();
    initVoiceScroll();
    initConversation();
    initWhispers();

    // Arrive: tap anywhere (the section fills the viewport), or Enter / Space on the hint, wakes it
    var arrive = document.getElementById('faceArrive');
    var hint = document.getElementById('faceWakeHint');
    arrive.addEventListener('click', function () { wake(false); });
    document.addEventListener('keydown', function (e) {
      if ((e.key !== 'Enter' && e.key !== ' ') || body.dataset.beat !== 'arrive') return;
      if (e.target !== body && e.target !== hint) return;
      e.preventDefault();
      wake(false);
    });
    var nav = document.querySelectorAll('.face-nav-btn');
    for (var i = 0; i < nav.length; i++) {
      nav[i].addEventListener('click', function (e) { setBeat(e.currentTarget.dataset.go); });
    }
    // pointer attention reaches the entity through the UI (track-window defaults on)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && (body.dataset.beat === 'summon' || body.dataset.beat === 'enter')) setBeat('meet');
    });

    setBeat('arrive');
    if (wasAwake() || new URLSearchParams(location.search).get('wake') === '1') wake(true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
