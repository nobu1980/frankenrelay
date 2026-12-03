/**
 * js/morse.js — Pure Morse codec. No DOM access.
 *
 * Supported characters: A–Z, 0–9, and the punctuation listed in CHAR_TO_MORSE.
 * encode(str) → Morse string, letters separated by spaces, words by " / ".
 * decode(morse) → plain-text string, unknown symbols replaced with "?".
 *
 * Round-trip guarantee: for any supported message M,
 *   decode(encode(M.toUpperCase())) === M.toUpperCase()
 */

const CHAR_TO_MORSE = {
  A: '.-',    B: '-...',  C: '-.-.',  D: '-..',   E: '.',
  F: '..-.',  G: '--.',   H: '....',  I: '..',    J: '.---',
  K: '-.-',   L: '.-..',  M: '--',    N: '-.',    O: '---',
  P: '.--.',  Q: '--.-',  R: '.-.',   S: '...',   T: '-',
  U: '..-',   V: '...-',  W: '.--',   X: '-..-',  Y: '-.--',
  Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.',
  '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-',
  '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
  '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.',
  '$': '...-..-', '@': '.--.-.', ' ': 'SPACE',
};

// Build the reverse map once.
const MORSE_TO_CHAR = {};
for (const [ch, code] of Object.entries(CHAR_TO_MORSE)) {
  if (code !== 'SPACE') MORSE_TO_CHAR[code] = ch;
}

/**
 * Returns the set of characters in `str` that are not in CHAR_TO_MORSE.
 * @param {string} str — already upper-cased
 * @returns {string[]} unique unsupported characters
 */
function unsupportedChars(str) {
  const bad = new Set();
  for (const ch of str) {
    if (!(ch in CHAR_TO_MORSE)) bad.add(ch);
  }
  return [...bad];
}

/**
 * Encodes an upper-cased plain-text string to Morse.
 * Words separated by ' / ', letters within a word by ' '.
 * @param {string} str — upper-cased text
 * @returns {string} Morse string
 */
function encode(str) {
  const words = str.split(' ');
  return words
    .map((word) =>
      word
        .split('')
        .map((ch) => {
          const code = CHAR_TO_MORSE[ch];
          return code !== undefined ? code : '';
        })
        .filter(Boolean)
        .join(' ')
    )
    .filter(Boolean)
    .join(' / ');
}

/**
 * Decodes a Morse string to plain text.
 * Words separated by ' / ', letters within a word by ' '.
 * Unknown symbols are replaced with '?'.
 * @param {string} morse
 * @returns {string} decoded text
 */
function decode(morse) {
  if (!morse.trim()) return '';
  const words = morse.split(' / ');
  return words
    .map((word) =>
      word
        .trim()
        .split(' ')
        .map((symbol) => {
          if (!symbol) return '';
          return MORSE_TO_CHAR[symbol] !== undefined ? MORSE_TO_CHAR[symbol] : '?';
        })
        .join('')
    )
    .join(' ');
}

// Export for Node (tests) and as a browser module.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CHAR_TO_MORSE, MORSE_TO_CHAR, encode, decode, unsupportedChars };
} else {
  // Browser: export to window for non-module scripts, or as ES module.
  // main.js imports this via <script type="module">, so we use export.
}

export { CHAR_TO_MORSE, MORSE_TO_CHAR, encode, decode, unsupportedChars };
