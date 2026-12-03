# ⚡ FrankenRelay

> Four channels. One message. Stitched together.

FrankenRelay is a static web app that encodes any short message into every channel at once:

| Channel | How it works |
|---|---|
| **Morse telegraphy** | 600 Hz beeps via Web Audio API |
| **Signal lamp** | Signal lamp element (120x120 px) flashing the same pattern |
| **Fax slip** | Printable transmission slip with scanline reveal |
| **QR code** | Scannable with any smartphone camera |
| **Speech synthesis** | Decoded Morse read aloud (receive side) |

Built for **Kiroween 2026** in the *Frankenstein* category. MIT licensed.

**Live demo:** https://rawcdn.githack.com/nobu1980/frankenrelay/main/index.html

---

## Running locally

No build step, no server needed. Open `index.html` directly in a browser:

```bash
# Option A — open the file directly
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows

# Option B — tiny local server (avoids ES-module CORS on some browsers)
npx serve .
# or
python3 -m http.server 8080
# then visit http://localhost:8080
```

---

## Deploying to GitHub Pages

1. Push the repository to GitHub (the workspace root **is** the site root — `index.html` is at the top level).
2. Go to **Settings → Pages → Source** and select the branch you pushed to, root `/`.
3. GitHub Pages will serve the static files at `https://<user>.github.io/<repo>/`.

No build step, no CI pipeline needed.

---

## Running the codec tests

```bash
node tests/morse.test.js
```

Output: 43 assertions including a 500-trial property test over random supported strings, all using plain Node with no test framework.

---

## Supported characters

A–Z (normalised from lower case), 0–9, and the following punctuation:

`. , ? ' ! / ( ) & : ; = + - _ " $ @ `

Any other character is highlighted on input and sending is blocked until it is removed.

---

## Architecture

```
index.html          Single page, lab bench layout
styles.css          Frankenstein lab theme + print stylesheet
js/
  morse.js          Pure codec — no DOM (testable in Node)
  player.js         Web Audio + lamp timeline, STOP support
  fax.js            Transmission slip DOM + scanline reveal
  qr.js             QR render (CDN) with text fallback
  decode.js         Morse parse, unknown marking, speech synthesis
  main.js           State machine: IDLE → STITCHING → SENDING → DONE
tests/
  morse.test.js     43-assertion codec test suite (plain Node)
```

### Timing model

| Symbol | Duration |
|---|---|
| Dot | 1 unit = 120 ms |
| Dash | 3 units = 360 ms |
| Intra-character gap | 1 unit |
| Letter gap | 3 units |
| Word gap | 7 units |

Audio and lamp share one precomputed event list (`player.js`), so they never drift apart.

---

## Safety

- **STOP button** immediately cancels all scheduled `setTimeout` calls and stops the Web Audio oscillator — no residual flashing.
- Flashing is entirely player-driven (no CSS animations on the lamp).
- Photosensitivity note: the lamp flashes at Morse rate, never faster than ~4.2 Hz at standard 120 ms unit.

---

## Constraints

- Static site only: vanilla HTML/CSS/JS, no frameworks, no build step.
- One external dependency: [qrcode.js](https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js) loaded from a CDN. If it fails to load, a copyable text field is shown instead.
- No tracking, no analytics, no API keys, no accounts.
- English UI only.
