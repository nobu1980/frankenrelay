/**
 * js/main.js — Application state machine and input validation.
 *
 * States: IDLE → STITCHING → SENDING → DONE
 * DECODE panel is independent.
 */

import { encode, decode, unsupportedChars, CHAR_TO_MORSE } from './morse.js';
import { play, stop }                                       from './player.js';
import { buildSlip, printSlip }                             from './fax.js';
import { renderQR }                                         from './qr.js';
import { initDecodePanel }                                  from './decode.js';

// ── DOM references ────────────────────────────────────────────────────────────
const messageInput    = document.getElementById('message-input');
const sendBtn         = document.getElementById('send-btn');
const stopBtn         = document.getElementById('stop-btn');
const morseDisplay    = document.getElementById('morse-display');
const lampEl          = document.getElementById('signal-lamp');
const progressFill    = document.getElementById('progress-fill');
const progressBar     = document.getElementById('progress-bar');
const faxContainer    = document.getElementById('fax-container');
const printBtn        = document.getElementById('print-btn');
const qrContainer     = document.getElementById('qr-container');
const validationMsg   = document.getElementById('validation-msg');
const decodePanel     = document.getElementById('decode-panel');
const charCount       = document.getElementById('char-count');

// ── State ─────────────────────────────────────────────────────────────────────
const STATES = { IDLE: 'IDLE', STITCHING: 'STITCHING', SENDING: 'SENDING', DONE: 'DONE' };
let state = STATES.IDLE;

function setState(s) {
  state = s;
  document.body.dataset.state = s;

  sendBtn.disabled    = (s !== STATES.IDLE && s !== STATES.DONE);
  stopBtn.disabled    = (s !== STATES.SENDING);
  stopBtn.setAttribute('aria-disabled', stopBtn.disabled.toString());

  if (s === STATES.SENDING) {
    progressBar.setAttribute('aria-valuenow', '0');
    progressBar.removeAttribute('aria-label');
  }
}

// ── Input validation ──────────────────────────────────────────────────────────
function validateInput() {
  const raw = messageInput.value;
  const upper = raw.toUpperCase();
  const bad = unsupportedChars(upper);

  // Update char count
  if (charCount) charCount.textContent = `${raw.length} char${raw.length !== 1 ? 's' : ''}`;

  // Auto-normalise silently to uppercase in the field if caret allows it.
  // We do it on input so the field always shows upper case.
  const sel = messageInput.selectionStart;
  if (raw !== upper) {
    messageInput.value = upper;
    messageInput.selectionStart = sel;
    messageInput.selectionEnd   = sel;
  }

  if (bad.length > 0) {
    validationMsg.textContent =
      `Unsupported character${bad.length > 1 ? 's' : ''}: ${bad.map((c) => `"${c}"`).join(', ')} — please remove ${bad.length > 1 ? 'them' : 'it'} to send.`;
    validationMsg.style.display = 'block';
    sendBtn.disabled = true;
    highlightBadChars(upper, bad);
    return false;
  } else {
    validationMsg.style.display = 'none';
    validationMsg.textContent   = '';
    if (state === STATES.IDLE || state === STATES.DONE) {
      sendBtn.disabled = upper.trim() === '';
    }
    clearHighlight();
    return true;
  }
}

/** Wrap unsupported chars in the morseDisplay area (not the textarea). */
function highlightBadChars(upper, bad) {
  // We highlight in the validation message; the textarea cannot render HTML.
  // Also visually signal the textarea.
  messageInput.classList.toggle('input--invalid', bad.length > 0);
}

function clearHighlight() {
  messageInput.classList.remove('input--invalid');
}

// ── Send ──────────────────────────────────────────────────────────────────────
function transmit() {
  const msg = messageInput.value.trim();
  if (!msg) return;
  if (!validateInput()) return;

  const encoded = encode(msg);

  setState(STATES.STITCHING);

  // Show Morse
  morseDisplay.textContent = encoded;

  // Render fax slip
  buildSlip(faxContainer, { message: msg, morse: encoded });

  // Render QR
  renderQR(qrContainer, msg);

  // Brief stitching pause (scanline reveal starts), then start sending.
  setTimeout(() => {
    setState(STATES.SENDING);
    play(encoded, lampEl, progressFill, () => setState(STATES.DONE));
  }, 600);
}

// ── Stop ──────────────────────────────────────────────────────────────────────
function handleStop() {
  stop(lampEl, progressFill);
  setState(STATES.DONE);
}

// ── Wire events ───────────────────────────────────────────────────────────────
messageInput.addEventListener('input', validateInput);

sendBtn.addEventListener('click', () => {
  if (state === STATES.IDLE || state === STATES.DONE) transmit();
});

stopBtn.addEventListener('click', handleStop);

if (printBtn) {
  printBtn.addEventListener('click', printSlip);
}

messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) transmit();
  }
});

// ── Decode panel ──────────────────────────────────────────────────────────────
if (decodePanel) {
  initDecodePanel(decodePanel);
}

// ── Init ──────────────────────────────────────────────────────────────────────
setState(STATES.IDLE);
validateInput();
