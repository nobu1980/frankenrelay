# FrankenRelay — Requirements

## Introduction
FrankenRelay is a static web app that stitches four incompatible communication
technologies into one resilient messenger: Morse telegraphy (audio beeps),
naval signal lamp (screen flashes), a fax transmission slip (printable paper),
and QR codes (modern smartphone), with speech synthesis on the receiving side.
One message is encoded into all channels at once, so any single surviving
channel can deliver it when networks are congested, voices cannot carry, or
screens are hard to read.

Category: Frankenstein (Kiroween 2026).

## Requirements

### Requirement 1: Message input and encoding
**User story:** As a sender in a loud or network-congested place, I want to type
a short English message and have it encoded into every channel at once.
Acceptance criteria:
1. WHEN the user enters a message using A–Z, 0–9 and basic punctuation and
   presses "STITCH & SEND", THE APP SHALL convert it to Morse code and show
   the Morse representation.
2. WHEN the message contains unsupported characters, THE APP SHALL highlight
   them and refuse to send until they are removed or replaced.
3. THE APP SHALL normalise input to upper case before encoding.

### Requirement 2: Audio and light transmission
**User story:** As a nearby receiver, I want to hear and see the message.
Acceptance criteria:
1. WHEN transmission starts, THE APP SHALL play Morse beeps with Web Audio,
   synchronised with a signal-lamp element flashing the same pattern.
2. THE APP SHALL show a progress meter tied to actual playback position.
3. THE APP SHALL provide a STOP button that immediately halts audio and
   flashing (photosensitivity safety).

### Requirement 3: Fax slip
**User story:** As a sender, I want a paper record I can hand over.
Acceptance criteria:
1. WHEN transmission completes (or on demand), THE APP SHALL render a
   fax-style transmission slip with a scanline reveal animation, containing
   the original message, its Morse encoding, date/time and a transmission ID.
2. THE APP SHALL let the user print the slip via the browser print dialog.

### Requirement 4: QR channel
**User story:** As a receiver with a phone, I want to capture the message as data.
Acceptance criteria:
1. THE APP SHALL render a QR code containing the original message text.
2. IF the QR library fails to load, THE APP SHALL fall back to showing the
   raw message text in a copyable field.

### Requirement 5: Decode and speak
**User story:** As a receiver who captured Morse (by ear, light or paper), I
want the original message back as text and voice.
Acceptance criteria:
1. WHEN the user pastes Morse code (dots, dashes, "/" between words) into
   DECODE mode and presses "REVIVE", THE APP SHALL decode it to plain text.
2. THE APP SHALL read the decoded text aloud using speech synthesis.
3. IF the Morse input contains unknown symbols, THE APP SHALL mark them and
   decode the rest.

### Requirement 6: Round-trip correctness (property)
For any supported message M: decode(encode(M)) == M. This property is the
primary correctness target and must be covered by automated tests.

### Requirement 7: Platform constraints
- Static single-page app: HTML/CSS/JS only, no backend, no build step,
  deployable to GitHub Pages.
- Only external dependency: one QR code library via CDN.
- English UI. No tracking, no API keys, no accounts.
