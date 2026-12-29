// Wording mode: open the local preview with ?edit at the end of the address
// (http://localhost:8000/?edit) and every piece of copy is highlighted and
// editable in place. Changes stay in this browser only; nothing is saved to the
// files and nothing runs on the public site.

const isLocal = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);

if (isLocal && new URLSearchParams(location.search).has('edit')) {
  const STORE = 'wording-draft';
  const fields = [...document.querySelectorAll(
    '.wordmark, .header-link, h1, h2, main p, dt, dd, blockquote, figcaption b, .ref li, .steps li, .button, .closing-alt a, .site-footer p'
  )].filter((el) => !el.closest('dialog'));

  // Elements nested inside another field (the link inside "Prefer to write first?")
  // are edited as part of their parent.
  const editable = fields.filter((el) => !fields.some((other) => other !== el && other.contains(el)));
  const originals = editable.map((el) => el.innerHTML);
  const saved = JSON.parse(localStorage.getItem(STORE) || '[]');

  editable.forEach((el, i) => {
    el.classList.add('wording-field');
    el.contentEditable = 'true';
    el.spellcheck = true;
    if (saved[i] != null && saved[i] !== originals[i]) {
      el.innerHTML = saved[i];
      el.classList.add('wording-changed');
    }
    el.addEventListener('input', () => {
      el.classList.toggle('wording-changed', el.innerHTML !== originals[i]);
      localStorage.setItem(STORE, JSON.stringify(editable.map((f) => f.innerHTML)));
      updateCount();
    });
  });

  // Links and booking buttons should take a cursor, not navigate or open the calendar.
  window.addEventListener('click', (event) => {
    if (event.target.closest('.wording-field, a')) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  const style = document.createElement('style');
  style.textContent = `
    .wording-field { outline: 2px dashed #e0a100; outline-offset: 4px; background: rgb(255 214 102 / 0.25); border-radius: 4px; cursor: text; }
    .wording-field:hover { background: rgb(255 214 102 / 0.45); }
    .wording-field:focus { outline: 2px solid #e0a100; background: rgb(255 214 102 / 0.55); }
    .wording-changed { outline-color: #2f9e44; background: rgb(140 233 154 / 0.3); }
    .wording-panel { position: fixed; right: 1rem; bottom: 1rem; z-index: 1000; display: flex; gap: 0.5rem; align-items: center;
      padding: 0.6rem 0.8rem; border-radius: 0.6rem; background: #1d1d1f; color: #fff; font: 14px/1.3 system-ui, sans-serif;
      box-shadow: 0 6px 24px rgb(0 0 0 / 0.25); }
    .wording-panel button { padding: 0.35rem 0.7rem; border: 0; border-radius: 0.4rem; background: #fff; color: #1d1d1f; font: inherit; cursor: pointer; }
  `;
  document.head.append(style);

  const panel = document.createElement('div');
  panel.className = 'wording-panel';
  panel.innerHTML = `<span data-count></span>
    <button type="button" data-copy>Copy changes</button>
    <button type="button" data-reset>Reset</button>`;
  document.body.append(panel);

  const count = panel.querySelector('[data-count]');
  function updateCount() {
    const n = editable.filter((el, i) => el.innerHTML !== originals[i]).length;
    count.textContent = n ? `${n} changed` : 'Wording mode: click any highlighted text';
  }
  updateCount();

  panel.addEventListener('click', async (event) => {
    event.stopPropagation();
    const button = event.target.closest('button');
    if (!button) return;
    if ('copy' in button.dataset) {
      const text = editable
        .map((el, i) => el.innerHTML !== originals[i]
          ? `BEFORE: ${originals[i].trim()}\nAFTER:  ${el.innerHTML.trim()}`
          : null)
        .filter(Boolean)
        .join('\n\n');
      await navigator.clipboard.writeText(text || 'No changes yet.');
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy changes'; }, 1500);
    } else if ('reset' in button.dataset) {
      editable.forEach((el, i) => { el.innerHTML = originals[i]; el.classList.remove('wording-changed'); });
      localStorage.removeItem(STORE);
      updateCount();
    }
  }, true);
}
