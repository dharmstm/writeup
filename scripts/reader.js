const { pdf } = require('./site');
module.exports = function reader(item, icon) {
  const button = (action, label, id, text = '', attrs = '') =>
    `<button type="button" data-action="${action}" title="${label}" aria-label="${label}" ${attrs}>${id ? icon(id) : ''}${text}</button>`;
  const links = `<a target="_blank" rel="noopener" href="${pdf(item)}">Open PDF</a><a download href="${pdf(item)}">Download PDF</a>`;
  return `<section id="reader" aria-label="PDF reader">
    <div class="pdf-shell">
      <div class="pdf-toolbar">
        <div role="group" aria-label="Page navigation">
          ${button('prev', 'Previous page', 'chevron-left', '', 'disabled')}
          <input type="number" id="number" aria-label="Jump to page" min="1" inputmode="numeric" disabled>
          <span id="total"></span>${button('next', 'Next page', 'chevron-right', '', 'disabled')}
        </div>
        <div role="group" aria-label="Zoom controls">
          ${button('out', 'Zoom out', 'minus', '', 'disabled')}<output id="zoom" aria-label="Zoom level">—</output>${button('in', 'Zoom in', 'plus', '', 'disabled')}
          ${button('width', 'Fit width', null, 'Fit width', 'disabled aria-pressed="true"')}
          ${button('page', 'Fit page', null, 'Fit page', 'disabled aria-pressed="false"')}
        </div>
        <div role="group" aria-label="Document controls">
          ${button('search', 'Search within PDF', 'search', '', 'disabled aria-expanded="false" aria-controls="find"')}
          <a href="${pdf(item)}" target="_blank" rel="noopener" title="Open PDF in new tab" aria-label="Open PDF in new tab">${icon('external-link')}</a>
          <a download href="${pdf(item)}" aria-label="Download original PDF" title="Download original PDF">${icon('download')}</a>
          ${button('full', 'Enter fullscreen', 'maximize')}${button('exit', 'Exit fullscreen', 'minimize', '', 'hidden')}
          ${button('close', 'Close PDF reader', 'x')}
        </div>
      </div>
      <form id="find" role="search" aria-label="Search PDF" hidden>
        <input type="search" aria-label="Find text in PDF" placeholder="Find in PDF…" required>
        <button aria-label="Next match" title="Next match">${icon('arrow-down')}</button>
        ${button('back', 'Previous match', 'arrow-up')}${button('dismiss', 'Close search', 'x')}<span role="status"></span>
      </form>
      <progress aria-label="Reading progress"></progress>
      <div class="stage">
        <div class="viewport" role="region" tabindex="0" aria-label="Document, use left and right arrows to change pages"><div class="sheet" hidden></div></div>
        <div class="message"><p role="status">Preparing the reader…</p><div>${links}</div>${button('retry', 'Retry loading PDF', 'refresh-cw', 'Retry', 'hidden')}</div>
      </div>
      <div class="note"><span>Use ← and → to turn pages</span><span role="status"></span></div>
    </div>
    <div class="closed" hidden>${button('open', 'Open PDF reader', 'book-open', 'Open reader')}${links}</div>
    <dialog aria-label="Fullscreen PDF reader"></dialog>
  </section>`;
};
