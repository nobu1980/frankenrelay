/**
 * js/player.js — Shared audio + light timeline.
 *
 * Precomputes a list of on/off events from the encoded Morse string, then
 * drives both the Web Audio oscillator and the DOM lamp element from the
 * same event list so they never drift apart.
 *
 * Public API:
 *   play(morseString, lampEl, progressEl, onDone)
 *   stop()
 */

// Timing constants (milliseconds)
const UNIT       = 120;  // base unit
const DOT        = 1 * UNIT;
const DASH       = 3 * UNIT;
const INTRA_GAP  = 1 * UNIT;  // gap between symbols within a letter
const LETTER_GAP = 3 * UNIT;  // gap between letters within a word
const WORD_GAP   = 7 * UNIT;  // gap between words

let _audioCtx = null;
let _oscillator = null;
let _gainNode = null;
let _timers = [];
let _animFrame = null;
let _startTime = 0;
let _totalDuration = 0;
let _playing = false;

/**
 * Build a flat event list [{t, on}] from a Morse string.
 * Words are separated by ' / ', letters by ' '.
 */
function buildTimeline(morseString) {
  const events = [];
  let t = 0;
  const words = morseString.split(' / ');

  for (let w = 0; w < words.length; w++) {
    const letters = words[w].trim().split(' ');

    for (let l = 0; l < letters.length; l++) {
      const symbols = letters[l].split('');

      for (let s = 0; s < symbols.length; s++) {
        const sym = symbols[s];
        const duration = sym === '.' ? DOT : sym === '-' ? DASH : 0;
        if (!duration) continue;

        events.push({ t, on: true });
        t += duration;
        events.push({ t, on: false });

        // Gap after symbol (except last symbol in letter)
        if (s < symbols.length - 1) t += INTRA_GAP;
      }

      // Gap after letter (except last letter in word)
      if (l < letters.length - 1) t += LETTER_GAP;
    }

    // Gap after word (except last word)
    if (w < words.length - 1) t += WORD_GAP;
  }

  return { events, totalDuration: t };
}

/**
 * Returns (or lazily creates) an AudioContext.
 * Must be called from a user-gesture handler.
 */
function getAudioCtx() {
  if (!_audioCtx || _audioCtx.state === 'closed') {
    _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (_audioCtx.state === 'suspended') _audioCtx.resume();
  return _audioCtx;
}

/** Cancel all pending timers and animation frame. */
function cancelAll() {
  for (const id of _timers) clearTimeout(id);
  _timers = [];
  if (_animFrame) { cancelAnimationFrame(_animFrame); _animFrame = null; }
}

/** Stop the oscillator cleanly. */
function stopOscillator() {
  if (_oscillator) {
    try {
      _gainNode.gain.setValueAtTime(0, _audioCtx.currentTime);
      _oscillator.stop(_audioCtx.currentTime + 0.01);
    } catch (_) { /* already stopped */ }
    _oscillator = null;
    _gainNode = null;
  }
}

/**
 * Immediately stop all playback.
 * @param {HTMLElement} lampEl
 * @param {HTMLElement} progressEl
 */
export function stop(lampEl, progressEl) {
  _playing = false;
  cancelAll();
  stopOscillator();
  if (lampEl) {
    lampEl.classList.remove('lamp-on');
    lampEl.setAttribute('aria-label', 'Signal lamp — off');
  }
  if (progressEl) {
    progressEl.style.width = '0%';
    progressEl.setAttribute('aria-valuenow', '0');
  }
}

/**
 * Play a Morse string.
 * @param {string}      morseString  — output of encode()
 * @param {HTMLElement} lampEl       — the lamp DOM element
 * @param {HTMLElement} progressEl   — the progress bar fill element
 * @param {Function}    onDone       — callback when playback completes
 */
export function play(morseString, lampEl, progressEl, onDone) {
  stop(lampEl, progressEl);           // ensure clean state
  if (!morseString) { onDone && onDone(); return; }

  const { events, totalDuration } = buildTimeline(morseString);
  if (!events.length) { onDone && onDone(); return; }

  _totalDuration = totalDuration;
  _playing = true;

  // ── Audio setup ──────────────────────────────────────────────────────────
  let ctx;
  try {
    ctx = getAudioCtx();
  } catch (e) {
    console.warn('Web Audio unavailable:', e);
    ctx = null;
  }

  if (ctx) {
    _gainNode = ctx.createGain();
    _gainNode.gain.setValueAtTime(0, ctx.currentTime);
    _gainNode.connect(ctx.destination);

    _oscillator = ctx.createOscillator();
    _oscillator.type = 'sine';
    _oscillator.frequency.setValueAtTime(600, ctx.currentTime);
    _oscillator.connect(_gainNode);
    _oscillator.start(ctx.currentTime);

    // Schedule audio gain changes from the event list.
    const startAudio = ctx.currentTime;
    for (const ev of events) {
      const when = startAudio + ev.t / 1000;
      _gainNode.gain.setValueAtTime(ev.on ? 0.4 : 0, when);
    }
    // Silence at end
    _gainNode.gain.setValueAtTime(0, startAudio + totalDuration / 1000 + 0.01);
  }

  // ── Lamp + progress via setTimeout ──────────────────────────────────────
  _startTime = performance.now();

  for (const ev of events) {
    const id = setTimeout(() => {
      if (!_playing) return;
      if (ev.on) {
        lampEl.classList.add('lamp-on');
        lampEl.setAttribute('aria-label', 'Signal lamp — on');
      } else {
        lampEl.classList.remove('lamp-on');
        lampEl.setAttribute('aria-label', 'Signal lamp — off');
      }
    }, ev.t);
    _timers.push(id);
  }

  // Turn lamp off at end, then call onDone.
  const doneId = setTimeout(() => {
    if (!_playing) return;
    lampEl.classList.remove('lamp-on');
    lampEl.setAttribute('aria-label', 'Signal lamp — off');
    _playing = false;
    if (progressEl) {
      progressEl.style.width = '100%';
      progressEl.setAttribute('aria-valuenow', '100');
    }
    onDone && onDone();
  }, totalDuration + 50);
  _timers.push(doneId);

  // ── Progress meter (rAF loop) ────────────────────────────────────────────
  function tickProgress() {
    if (!_playing) return;
    const elapsed = performance.now() - _startTime;
    const pct = Math.min(100, (elapsed / _totalDuration) * 100);
    if (progressEl) {
      progressEl.style.width = `${pct.toFixed(1)}%`;
      progressEl.setAttribute('aria-valuenow', Math.round(pct).toString());
    }
    _animFrame = requestAnimationFrame(tickProgress);
  }
  _animFrame = requestAnimationFrame(tickProgress);
}
