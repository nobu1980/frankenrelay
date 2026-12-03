/**
 * js/qr.js — QR code panel.
 *
 * renderQR(container, text)
 *   Attempts to render a QR code using the qrcode.js CDN library.
 *   Falls back to a copyable <textarea> if the library is unavailable.
 */

/**
 * @param {HTMLElement} container  — cleared and populated
 * @param {string}      text       — the message to encode
 */
export function renderQR(container, text) {
  container.innerHTML = '';

  // Try the CDN library (QRCode global, loaded via <script> in index.html).
  if (typeof window !== 'undefined' && typeof window.QRCode !== 'undefined') {
    try {
      const wrapper = document.createElement('div');
      wrapper.className = 'qr-canvas-wrapper';
      container.appendChild(wrapper);

      new window.QRCode(wrapper, {
        text: text,
        width:  200,
        height: 200,
        colorDark:  '#00ff41',
        colorLight: '#0a0a0a',
        correctLevel: window.QRCode.CorrectLevel.M,
      });

      const caption = document.createElement('p');
      caption.className = 'qr-caption';
      caption.textContent = 'Scan to receive message';
      container.appendChild(caption);
      return;
    } catch (err) {
      console.warn('QRCode render error:', err);
    }
  }

  // Fallback: copyable text field.
  showFallback(container, text);
}

function showFallback(container, text) {
  container.innerHTML = '';

  const notice = document.createElement('p');
  notice.className = 'qr-fallback-notice';
  notice.textContent = 'QR library unavailable — copy the message below:';

  const area = document.createElement('textarea');
  area.className = 'qr-fallback-text';
  area.readOnly = true;
  area.value = text;
  area.setAttribute('aria-label', 'Message text for manual copy');
  area.rows = 4;

  const btn = document.createElement('button');
  btn.className = 'btn btn--secondary';
  btn.textContent = 'Copy to clipboard';
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy to clipboard'; }, 2000);
    }).catch(() => {
      area.select();
      document.execCommand('copy');
    });
  });

  container.appendChild(notice);
  container.appendChild(area);
  container.appendChild(btn);
}
