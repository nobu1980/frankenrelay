/**
 * js/fax.js — Fax transmission slip renderer.
 *
 * buildSlip(container, { message, morse, timestamp, txId })
 *   Clears `container`, renders the slip DOM, starts the scanline animation.
 *
 * printSlip()
 *   Opens the browser print dialog (the print stylesheet in styles.css
 *   isolates only the slip).
 */

/**
 * Generate a random transmission ID, e.g. "TX-7E3A-C12F".
 */
function generateTxId() {
  const hex = () => Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
  return `TX-${hex()}-${hex()}`;
}

/**
 * Format a Date as a human-readable string for the slip.
 */
function formatTimestamp(date) {
  return date.toLocaleString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });
}

/**
 * Render the fax slip into `container`.
 * @param {HTMLElement} container
 * @param {{ message: string, morse: string, txId?: string }} opts
 */
export function buildSlip(container, { message, morse, txId }) {
  const now = new Date();
  const id = txId || generateTxId();
  const ts = formatTimestamp(now);

  // Wrap morse into ~50-char lines for readability on the slip.
  function wrapMorse(morseStr, width = 50) {
    const words = morseStr.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      if (line && (line + ' ' + w).length > width) {
        lines.push(line);
        line = w;
      } else {
        line = line ? line + ' ' + w : w;
      }
    }
    if (line) lines.push(line);
    return lines.join('\n');
  }

  container.innerHTML = '';

  const slip = document.createElement('div');
  slip.className = 'fax-slip';
  slip.setAttribute('role', 'region');
  slip.setAttribute('aria-label', 'Fax transmission slip');

  slip.innerHTML = `
    <div class="fax-header">
      <span class="fax-logo">⚡ FRANKENRELAY TRANSMISSION SLIP</span>
    </div>
    <div class="fax-scanline-mask">
      <div class="fax-body">
        <div class="fax-row">
          <span class="fax-label">DATE / TIME</span>
          <span class="fax-value">${ts}</span>
        </div>
        <div class="fax-row">
          <span class="fax-label">TX ID</span>
          <span class="fax-value fax-txid">${id}</span>
        </div>
        <div class="fax-row fax-row--message">
          <span class="fax-label">MESSAGE</span>
          <span class="fax-value fax-message-text">${escapeHtml(message)}</span>
        </div>
        <div class="fax-row fax-row--morse">
          <span class="fax-label">MORSE</span>
          <pre class="fax-morse">${escapeHtml(wrapMorse(morse))}</pre>
        </div>
        <div class="fax-footer-line">
          — TRANSMISSION COMPLETE — ALL CHANNELS ACTIVE —
        </div>
      </div>
    </div>
  `;

  container.appendChild(slip);

  // Start scanline reveal animation by adding class after one frame.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const mask = slip.querySelector('.fax-scanline-mask');
      if (mask) mask.classList.add('fax-reveal');
    });
  });

  return id;
}

/**
 * Open the browser print dialog. The print stylesheet ensures only
 * the .fax-slip is visible.
 */
export function printSlip() {
  window.print();
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
