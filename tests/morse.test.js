/**
 * tests/morse.test.js — Automated tests for js/morse.js
 *
 * Run with:  node tests/morse.test.js
 * No external test-framework dependency.
 */

// Node CommonJS: morse.js checks for module.exports and handles both.
// Because morse.js uses `export` at the bottom we need to load it as an
// ES module. Use dynamic import via a wrapper.

import { encode, decode, unsupportedChars, CHAR_TO_MORSE } from '../js/morse.js';

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    console.log(`  ✓  ${label}`);
    passed++;
  } else {
    console.error(`  ✗  ${label}`);
    failed++;
  }
}

function assertEqual(a, b, label) {
  const ok = a === b;
  if (!ok) console.error(`      got: ${JSON.stringify(a)}\n      exp: ${JSON.stringify(b)}`);
  assert(ok, label);
}

// ── 1. Spot-check individual characters ──────────────────────────────────────
console.log('\n── 1. Individual character encoding ──');
assertEqual(encode('A'), '.-',      'A → .-');
assertEqual(encode('E'), '.',       'E → .');
assertEqual(encode('T'), '-',       'T → -');
assertEqual(encode('S'), '...',     'S → ...');
assertEqual(encode('O'), '---',     'O → ---');
assertEqual(encode('0'), '-----',   '0 → -----');
assertEqual(encode('9'), '----.',   '9 → ----.');

// ── 2. Word encoding ─────────────────────────────────────────────────────────
console.log('\n── 2. Word encoding ──');
assertEqual(encode('SOS'),     '... --- ...',      'SOS');
assertEqual(encode('HI'),      '.... ..',          'HI');
assertEqual(encode('HELLO'),   '.... . .-.. .-.. ---', 'HELLO');

// ── 3. Multi-word encoding ───────────────────────────────────────────────────
console.log('\n── 3. Multi-word encoding ──');
assertEqual(
  encode('HELLO WORLD'),
  '.... . .-.. .-.. --- / .-- --- .-. .-.. -..',
  'HELLO WORLD'
);

// ── 4. Decode spot checks ─────────────────────────────────────────────────────
console.log('\n── 4. Decode spot checks ──');
assertEqual(decode('.-'),           'A',      'decode .- → A');
assertEqual(decode('... --- ...'),  'SOS',    'decode SOS');
assertEqual(decode('.... . .-.. .-.. ---'), 'HELLO', 'decode HELLO');
assertEqual(
  decode('.... . .-.. .-.. --- / .-- --- .-. .-.. -..'),
  'HELLO WORLD',
  'decode HELLO WORLD'
);

// ── 5. Round-trip: fixed strings ─────────────────────────────────────────────
console.log('\n── 5. Round-trip: fixed strings ──');
const fixtures = [
  'A', 'Z', '0', '9', 'SOS', 'HELLO WORLD',
  'THE QUICK BROWN FOX',
  'PACK MY BOX WITH FIVE DOZEN LIQUOR JUGS',
  'CQ CQ CQ DE W1AW',
  'MAYDAY MAYDAY MAYDAY',
  '73 DE K1ABC',
  'TESTING 1 2 3',
];
for (const msg of fixtures) {
  assertEqual(decode(encode(msg)), msg, `round-trip: "${msg}"`);
}

// ── 6. Round-trip: punctuation ────────────────────────────────────────────────
console.log('\n── 6. Round-trip: punctuation ──');
const punctFixtures = [
  'HELLO.',
  'WHAT?',
  'YES,NO',
  'AT@SIGN',
];
for (const msg of punctFixtures) {
  assertEqual(decode(encode(msg)), msg, `round-trip punct: "${msg}"`);
}

// ── 7. Unknown symbols in decode ─────────────────────────────────────────────
console.log('\n── 7. Unknown symbols in decode ──');
// '......' is not a valid Morse symbol
const withUnknown = decode('.... . .-.. .-.. --- / ...... --- .-. .-.. -..');
assert(withUnknown.includes('?'), 'unknown symbol renders as ?');
assert(withUnknown.startsWith('HELLO'), 'known symbols still decoded around unknown');

// ── 8. unsupportedChars utility ──────────────────────────────────────────────
console.log('\n── 8. unsupportedChars utility ──');
assert(unsupportedChars('HELLO').length === 0, 'HELLO has no unsupported chars');
const bad = unsupportedChars('HÉLLO');
assert(bad.includes('É'), 'É is unsupported');
assert(unsupportedChars('ABC 123').length === 0, 'ABC 123 all supported');

// ── 9. Property-style test: random supported strings ─────────────────────────
console.log('\n── 9. Property-style test: 500 random supported strings ──');

const SUPPORTED = Object.keys(CHAR_TO_MORSE).filter((c) => c !== ' ');
// Include space separately as word separator
const SUPPORTED_WITH_SPACE = [...SUPPORTED, ' '];

function randomSupportedString(len) {
  let s = '';
  for (let i = 0; i < len; i++) {
    s += SUPPORTED_WITH_SPACE[Math.floor(Math.random() * SUPPORTED_WITH_SPACE.length)];
  }
  // Trim leading/trailing spaces, collapse multiple spaces
  return s.trim().replace(/  +/g, ' ') || 'A';
}

// Seed a simple deterministic PRNG (xorshift32) so the test is reproducible.
let seed = 0xdeadbeef;
function rand() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 0xffffffff;
}
function randSupportedString(len) {
  let s = '';
  for (let i = 0; i < len; i++) {
    s += SUPPORTED_WITH_SPACE[Math.floor(rand() * SUPPORTED_WITH_SPACE.length)];
  }
  return s.trim().replace(/  +/g, ' ') || 'A';
}

let propFailed = 0;
const TRIALS = 500;
for (let i = 0; i < TRIALS; i++) {
  const len = 1 + Math.floor(rand() * 40); // 1–40 chars
  const msg = randSupportedString(len);
  const roundTripped = decode(encode(msg));
  if (roundTripped !== msg) {
    console.error(`  ✗  property fail at trial ${i}: input=${JSON.stringify(msg)} got=${JSON.stringify(roundTripped)}`);
    propFailed++;
    failed++;
    if (propFailed >= 5) { console.error('  (stopping after 5 failures)'); break; }
  }
}
if (propFailed === 0) {
  console.log(`  ✓  all ${TRIALS} random round-trips passed`);
  passed++;
}

// ── 10. Edge cases ────────────────────────────────────────────────────────────
console.log('\n── 10. Edge cases ──');
assertEqual(encode('A B'), '.- / -...', 'single-letter words A B');
assertEqual(decode('.- / -...'), 'A B', 'decode single-letter words A B');
assertEqual(encode('E T'), '. / -', 'single-letter words E T');
assertEqual(decode('. / -'), 'E T',  'decode single-letter words E T');
assertEqual(decode(''), '',           'decode empty string');
assertEqual(encode(''), '',           'encode empty string');

// ── Summary ───────────────────────────────────────────────────────────────────
console.log(`\n${'─'.repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
