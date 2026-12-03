/**
 * js/decode.js — Morse decode panel logic.
 *
 * initDecodePanel(panelEl)
 *   Wires up the DECODE panel: parse input, mark unknowns, show result,
 *   speak via Web Speech API when available.
 */

import { decode, MORSE_TO_CHAR } from './morse.js';

/**
 * Parse a Morse input string and return an array of tokens, each annotated
 * as known or unknown, so the UI can render highlighted spans.
 *
 * @param {string} morseInput
 * @returns {{ words: Array<Array<{ symbol: string, char: string, known: boolean }>> }}
 */
function parseAnnotated(morseInput) {
  const rawWords = morseInput.trim().split(/\s*\/\s*/);
  const words = rawWords
    .filter((w) => w.trim() !== '')
    .map((word) => {
      const symbols = word.trim().split(/\s+/);
      return symbols
        .filter((s) => s !== '')
        .map((symbol) => {
          const char = MORSE_TO_CHAR[symbol];
          return {
            symbol,
            char:  char !== undefined ? char : '?',
            known: char !== undefined,
          };
        });
    });
  return words;
}

/**
 * Render the annotated parse into a container element.
 * Unknown symbols get a warning class.
 */
function renderAnnotated(container, words) {
  container.innerHTML = '';

  if (!words.length) {
    container.textContent = '';
    return;
  }

  for (let w = 0; w < words.length; w++) {
    if (w > 0) {
      const space = document.createElement('span');
      space.className = 'decode-word-sep';
      space.textContent = ' ';
      container.appendChild(space);
    }
    for (const token of words[w]) {
      const span = document.createElement('span');
      span.className = token.known ? 'decode-char' : 'decode-char decode-char--unknown';
      span.textContent = token.char;
      span.title = token.known ? token.symbol : `Unknown: ${token.symbol}`;
      container.appendChild(span);
    }
  }
}

/**
 * Returns the flat decoded string from an annotated words array.
 */
function flatText(words) {
  return words.map((w) => w.map((t) => t.char).join('')).join(' ');
}

/**
 * Speak text via Web Speech API.
 * @param {string} text
 * @param {HTMLElement} speakBtn — button to disable while speaking
 */
function speak(text, speakBtn) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'en-US';
  utt.rate = 0.9;
  if (speakBtn) {
    speakBtn.disabled = true;
    utt.onend = () => { speakBtn.disabled = false; };
    utt.onerror = () => { speakBtn.disabled = false; };
  }
  window.speechSynthesis.speak(utt);
}

/**
 * Wire up the decode panel.
 * @param {HTMLElement} panelEl
 */
export function initDecodePanel(panelEl) {
  const input       = panelEl.querySelector('#decode-input');
  const reviveBtn   = panelEl.querySelector('#decode-revive-btn');
  const resultEl    = panelEl.querySelector('#decode-result');
  const speakBtn    = panelEl.querySelector('#decode-speak-btn');
  const speakNote   = panelEl.querySelector('#decode-speak-note');

  // Show or hide speak capability note.
  if (!window.speechSynthesis) {
    if (speakNote)   speakNote.style.display = 'block';
    if (speakBtn)    speakBtn.style.display = 'none';
  }

  // Store last decoded words for speak button.
  let lastWords = [];

  function runDecode() {
    const raw = input.value;
    if (!raw.trim()) {
      resultEl.innerHTML = '';
      if (speakBtn) speakBtn.disabled = true;
      return;
    }
    lastWords = parseAnnotated(raw);
    renderAnnotated(resultEl, lastWords);
    if (speakBtn) speakBtn.disabled = false;
  }

  reviveBtn.addEventListener('click', runDecode);

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) runDecode();
  });

  if (speakBtn) {
    speakBtn.addEventListener('click', () => {
      const text = flatText(lastWords);
      if (text) speak(text, speakBtn);
    });
  }
}
