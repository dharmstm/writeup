const reader = document.querySelector('#reader');
const find = (selector) => reader.querySelector(selector);
const button = (name) => find(`[data-action="${name}"]`);
const shell = find('.pdf-shell'),
  dialog = find('dialog');
const viewport = find('.viewport'),
  sheet = find('.sheet');
const message = find('.message'),
  field = find('#number');
const progress = find('progress'),
  form = find('form');
const query = form.querySelector('input'),
  result = form.querySelector('[role=status]');
const url = new URL(reader.dataset.pdf, document.baseURI).href;
const key = 'dharmstm:page:' + new URL(url).pathname;
const library = new URL('../vendor/pdfjs/', import.meta.url);
let api, doc, task, layer, currentText;
let number = 1,
  zoom = 1,
  mode = 'width',
  revision = 0;
let hit = -1,
  request = 0,
  term = '',
  matches = [],
  index = [];
let active = false,
  failed = false;

function status(text, error = false) {
  failed = error;
  message.hidden = !text;
  message.querySelector('p').textContent = text;
  button('retry').hidden = !error;
  viewport.setAttribute('aria-busy', String(!!text && !error));
}
async function load() {
  active = true;
  status('Loading PDF…');
  try {
    api = await import(new URL('pdf.min.js', library).href);
    api.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.js', library).href;
    doc = await api.getDocument({
      url,
      isEvalSupported: false,
      standardFontDataUrl: new URL('standard_fonts/', library).href,
    }).promise;
    try {
      number = parseInt(localStorage.getItem(key), 10) || 1;
    } catch {}
    field.max = progress.max = doc.numPages;
    find('#total').textContent = '/ ' + doc.numPages;
    field.disabled = false;
    for (const name of ['width', 'page', 'search']) button(name).disabled = false;
    go(number);
  } catch {
    status('The PDF could not be loaded. Retry or use the original file.', true);
  }
}
function go(target) {
  if (!doc) return;
  if (Number.isFinite(target)) number = Math.max(1, Math.min(Math.trunc(target), doc.numPages));
  field.value = number;
  button('prev').disabled = number === 1;
  button('next').disabled = number === doc.numPages;
  draw();
}
async function draw() {
  if (!doc || shell.hidden) return;
  const version = ++revision;
  task?.cancel();
  layer?.cancel();
  currentText = null;
  sheet.hidden = true;
  status('Rendering page ' + number + '…');
  try {
    const page = await doc.getPage(number);
    if (version !== revision) return;
    const unit = page.getViewport({ scale: 1 });
    const width = (viewport.clientWidth - 16) / unit.width,
      height = (viewport.clientHeight - 16) / unit.height;
    if (mode === 'width') zoom = width;
    if (mode === 'page') zoom = Math.min(width, height);
    zoom = Math.max(0.1, Math.min(5, zoom));
    const view = page.getViewport({ scale: zoom });
    // Bound canvas memory even on high-DPI screens at maximum zoom.
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(12e6 / (view.width * view.height)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(view.width * ratio);
    canvas.height = Math.floor(view.height * ratio);
    canvas.setAttribute('aria-hidden', 'true');
    const text = document.createElement('div');
    text.className = 'pdf-text';
    sheet.replaceChildren(canvas, text);
    sheet.style.width = view.width + 'px';
    sheet.style.height = view.height + 'px';
    sheet.style.setProperty('--scale-factor', zoom);
    sheet.hidden = false;
    viewport.scrollTo(0, 0);
    find('#zoom').textContent = Math.round(zoom * 100) + '%';
    button('in').disabled = zoom >= 5;
    button('out').disabled = zoom <= 0.1;
    for (const name of ['width', 'page']) button(name).setAttribute('aria-pressed', String(mode === name));
    task = page.render({
      canvasContext: canvas.getContext('2d'),
      viewport: view,
      transform: [ratio, 0, 0, ratio, 0, 0],
    });
    await task.promise;
    if (version !== revision) return;
    progress.value = number;
    find('.note [role=status]').textContent = `Page ${number} of ${doc.numPages}`;
    try {
      localStorage.setItem(key, String(number));
    } catch {}
    status('');
    try {
      const content = await page.getTextContent();
      if (version !== revision) return;
      layer = new api.TextLayer({ textContentSource: content, container: text, viewport: view });
      await layer.render();
      if (version !== revision) return;
      currentText = content.items;
      highlight();
    } catch {
      /* Keep the canvas visible when no selectable layer is available. */
    }
  } catch {
    if (version === revision)
      status('This page could not be displayed. Retry or open the original PDF.', true);
  }
}
function clearHighlights() {
  sheet.querySelectorAll('.pdf-hit').forEach((mark) => mark.remove());
}
function resetMatches() {
  request++;
  hit = -1;
  term = '';
  matches = [];
  result.textContent = '';
  clearHighlights();
}
function showSearch(open) {
  form.hidden = !open;
  button('search').setAttribute('aria-expanded', String(open));
  if (open) {
    query.focus();
    query.select();
  } else {
    resetMatches();
    button('search').focus();
  }
}
async function search(direction) {
  const input = query.value.trim().toLowerCase();
  if (!input || !doc) return;
  if (term !== input) {
    resetMatches();
    const id = request,
      found = [];
    try {
      // Index only text, one page at a time, on the first explicit search.
      for (let n = 1; n <= doc.numPages; n++) {
        if (id !== request) return;
        result.textContent = `Searching ${n}/${doc.numPages}…`;
        if (index[n] === undefined) {
          const content = await (await doc.getPage(n)).getTextContent();
          index[n] = content.items
            .map((item) => item.str + (item.hasEOL ? ' ' : ''))
            .join('')
            .toLowerCase();
        }
        for (let i = index[n].indexOf(input); i >= 0; i = index[n].indexOf(input, i + input.length))
          found.push({ page: n, start: i, end: i + input.length });
      }
    } catch {
      if (id === request) result.textContent = 'Could not search the document. Try again.';
      return;
    }
    if (id !== request) return;
    term = input;
    matches = found;
    hit = direction === 1 ? -1 : 0;
  }
  if (!matches.length) {
    result.textContent = 'No matches in searchable text';
    return;
  }
  hit = (hit + direction + matches.length) % matches.length;
  const match = matches[hit];
  result.textContent = `${hit + 1} of ${matches.length} · Page ${match.page}`;
  if (match.page !== number) go(match.page);
  else highlight();
}
// Translate character offsets to screen rectangles without altering the PDF text.
function highlight() {
  clearHighlights();
  const match = matches[hit];
  if (!currentText || !match || number !== match.page) return;
  let offset = 0;
  const box = sheet.getBoundingClientRect();
  for (const [i, item] of currentText.entries()) {
    const end = offset + item.str.length;
    const node = layer.textDivs[i]?.firstChild;
    if (offset >= match.end) break;
    if (node && end > match.start) {
      const range = new Range();
      range.setStart(node, Math.max(0, match.start - offset));
      range.setEnd(node, Math.min(item.str.length, match.end - offset));
      const rect = range.getBoundingClientRect();
      const mark = document.createElement('span');
      mark.className = 'pdf-hit';
      Object.assign(mark.style, {
        left: rect.left - box.left + 'px',
        top: rect.top - box.top + 'px',
        width: rect.width + 'px',
        height: rect.height + 'px',
      });
      sheet.append(mark);
    }
    offset = end + (item.hasEOL ? 1 : 0);
  }
  const mark = sheet.querySelector('.pdf-hit');
  if (mark) {
    viewport.scrollTop = mark.offsetTop - viewport.clientHeight / 2;
    viewport.scrollLeft = mark.offsetLeft - viewport.clientWidth / 2;
  }
}
function fullscreen(open) {
  if (dialog.open === open) return;
  button('full').hidden = open;
  button('exit').hidden = !open;
  if (open) {
    dialog.append(shell);
    dialog.showModal();
    button('exit').focus();
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    dialog.close();
    reader.insertBefore(shell, dialog);
    if (document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(() => {});
    button('full').focus();
  }
}
function collapse(close) {
  if (dialog.open) fullscreen(false);
  if (!form.hidden) showSearch(false);
  shell.hidden = close;
  find('.closed').hidden = !close;
  if (close) button('open').focus();
  else {
    if (!active) load();
    else if (doc) draw();
    viewport.focus();
  }
}
function resize(name) {
  mode = name;
  if (name === 'in') zoom *= 1.2;
  if (name === 'out') zoom /= 1.2;
  draw();
}
reader.addEventListener('click', (event) => {
  const name = event.target.closest('[data-action]')?.dataset.action;
  switch (name) {
    case 'prev':
      go(number - 1);
      break;
    case 'next':
      go(number + 1);
      break;
    case 'out':
    case 'in':
    case 'width':
    case 'page':
      resize(name);
      break;
    case 'full':
    case 'exit':
      fullscreen(!dialog.open);
      break;
    case 'open':
    case 'close':
      collapse(name === 'close');
      break;
    case 'retry':
      if (doc) draw();
      else load();
      break;
    case 'search':
    case 'dismiss':
      showSearch(form.hidden);
      break;
    case 'back':
      search(-1);
      break;
  }
});
field.addEventListener('change', () => go(field.valueAsNumber));
field.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') field.blur();
});
query.addEventListener('input', resetMatches);
form.addEventListener('submit', (e) => {
  e.preventDefault();
  search(1);
});
dialog.addEventListener('cancel', (e) => {
  e.preventDefault();
  fullscreen(false);
});
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && dialog.open) fullscreen(false);
});
shell.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!form.hidden) showSearch(false);
    else if (dialog.open) fullscreen(false);
    else collapse(true);
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && doc) showSearch(true);
  else if (e.target === query && e.key === 'Enter' && e.shiftKey) search(-1);
  else if (e.target.matches('input') || e.ctrlKey || e.metaKey || e.altKey) return;
  else if (e.key === 'ArrowLeft') go(number - 1);
  else if (e.key === 'ArrowRight') go(number + 1);
  else if (e.key === '+' || e.key === '=') resize('in');
  else if (e.key === '-') resize('out');
  else return;
  e.preventDefault();
  e.stopPropagation();
});
let timer;
new ResizeObserver(() => {
  clearTimeout(timer);
  if (doc && !failed && !shell.hidden && (mode === 'width' || mode === 'page'))
    timer = setTimeout(draw, 120);
}).observe(viewport);
const observer = new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    if (!active && !shell.hidden) load();
  },
  { rootMargin: '350px' },
);
observer.observe(reader);
