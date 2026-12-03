# FrankenRelay — Design

## Architecture (all client-side, vanilla JS modules)
- `index.html` — single page: lab bench layout with SEND panel, signal lamp,
  fax slip area, QR panel, DECODE panel.
- `styles.css` — Frankenstein laboratory theme: near-black background,
  electric-green accents, stitched-border motifs. Decorative elements are
  functional: the lamp IS the signal lamp; the meter IS playback progress.
- `js/morse.js` — pure codec: CHAR_TO_MORSE / MORSE_TO_CHAR maps, encode(),
  decode(). No DOM access (testable, property-test target).
- `js/player.js` — Web Audio oscillator beeps + lamp flash scheduler driven
  by one shared timeline so audio and light never drift. STOP cancels all
  scheduled events.
- `js/fax.js` — builds the transmission slip DOM, scanline reveal via CSS
  animation, print stylesheet isolates the slip.
- `js/qr.js` — wraps the CDN QR library; on error, shows fallback text field.
- `js/decode.js` — Morse input parsing, unknown-symbol marking, speech
  synthesis playback.
- `js/main.js` — state machine: IDLE -> STITCHING -> SENDING -> DONE;
  DECODE is an independent panel state.

## Timing model
Morse unit = 120 ms default. Dot = 1 unit on, dash = 3 units on,
intra-character gap = 1 unit off, letter gap = 3 units off, word gap = 7
units off. Player precomputes the full on/off event list from the codec
output so audio and lamp share identical timing.

## Error handling
- Unsupported input characters: inline list, send disabled.
- AudioContext requires a user gesture: transmission starts from the button
  click, so this is satisfied by design.
- Speech synthesis unavailable: decoded text is still shown; a note replaces
  the speak button.
