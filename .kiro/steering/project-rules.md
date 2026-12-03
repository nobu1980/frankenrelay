# FrankenRelay steering

- Static site only: vanilla HTML/CSS/JS, no frameworks, no build step, no backend.
- The only permitted external dependency is a QR code library loaded from a CDN.
- Keep js/morse.js pure (no DOM, no globals) so it stays unit/property testable.
- English UI copy only. No tracking, no analytics, no API keys, no accounts.
- Flashing elements must always be stoppable: every animation that flashes the
  lamp is driven by the player, and STOP must cancel it immediately.
- Decorative lab styling must stay tied to function (lamp = signal, meter =
  progress, stitches = panel boundaries between the stitched technologies).
