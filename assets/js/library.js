export function initLibrary(saved, recent) {
  const $ = (selector) => document.querySelector(selector);
  const library = $('#writeups'),
    grid = $('#cards'),
    category = library.dataset.category;
  const cards = [...grid.children];
  const params = new URLSearchParams(location.search);
  const fields = ['q', 'difficulty', 'os', 'sort'].map((id) => $('#' + id));
  const [q, difficulty, os, sort] = fields;
  const platforms = [...document.querySelectorAll('[data-platform-filter]')];
  const views = [...document.querySelectorAll('[data-view]')];
  const levels = ['Easy', 'Medium', 'Hard', 'Insane', 'Unrated'];
  let platform =
    category ||
    (['tryhackme', 'hackthebox'].includes(params.get('platform')) ? params.get('platform') : '');
  let view = params.get('view') === 'list' ? 'list' : 'grid';
  let subset = params.has('saved') ? 'saved' : params.has('recent') ? 'recent' : '';
  const title = $('#library-title'),
    original = title.textContent;
  for (const field of fields) {
    field.value = params.get(field.id) || '';
    if (!field.value) field.value = '';
  }

  function updateUrl() {
    const url = new URL(location.href);
    url.search = '';
    for (const f of fields) if (f.value) url.searchParams.set(f.id, f.value);
    if (!category && platform) url.searchParams.set('platform', platform);
    if (view === 'list') url.searchParams.set('view', view);
    if (subset) url.searchParams.set(subset, '1');
    if (url.search && url.hash !== '#top') url.hash = 'writeups';
    if (url.href !== location.href) history.replaceState(null, '', url);
  }
  function refresh(historyList) {
    if (historyList) recent = historyList;
    const words = q.value.trim().toLowerCase().split(/\s+/);
    const matches = [];
    for (const node of cards) {
      const d = node.dataset;
      node.hidden = !!(
        (platform && d.platform !== platform) ||
        (difficulty.value && d.level !== difficulty.value) ||
        (os.value && d.os !== os.value) ||
        (subset === 'saved' && !saved.has(d.id)) ||
        (subset === 'recent' && !recent.includes(d.id)) ||
        !words.every((word) => d.keywords.toLowerCase().includes(word))
      );
      if (!node.hidden) matches.push(node);
    }
    const name = (el) => el.querySelector('h3').textContent;
    const order = {
      new: (a, b) => b.dataset.added.localeCompare(a.dataset.added),
      old: (a, b) => a.dataset.added.localeCompare(b.dataset.added),
      az: (a, b) => name(a).localeCompare(name(b)),
      za: (a, b) => name(b).localeCompare(name(a)),
      difficulty: (a, b) => levels.indexOf(a.dataset.level) - levels.indexOf(b.dataset.level),
      time: (a, b) => Number(a.dataset.minutes || Infinity) - Number(b.dataset.minutes || Infinity),
    };
    if (sort.value) matches.sort(order[sort.value]);
    else if (subset === 'recent')
      matches.sort((a, b) => recent.indexOf(a.dataset.id) - recent.indexOf(b.dataset.id));
    const rendered = [...grid.children].filter((n) => !n.hidden);
    if (matches.some((n, i) => n !== rendered[i])) grid.append(...matches);
    title.textContent = { saved: 'Bookmarks', recent: 'Recently viewed' }[subset] || original;
    sort.toggleAttribute(
      'data-long',
      sort.value === 'time' ||
        sort.value === 'difficulty' ||
        (subset === 'recent' && !sort.value) ||
        os.value === 'Unknown',
    );
    $('#sort option').textContent = subset === 'recent' ? 'Last viewed' : 'Featured';
    $('#count').textContent = matches.length + ' writeup' + (matches.length === 1 ? '' : 's');
    $('#clear').hidden = !q.value;
    $('#reset').hidden = !fields.some((f) => f.value) && !subset && platform === category;
    $('#empty').hidden = !!matches.length;
    $('#empty h3').textContent =
      subset === 'saved' && !saved.size
        ? 'No bookmarks yet'
        : subset === 'recent' && !recent.length
          ? 'No recently viewed writeups'
          : 'No writeups found';
    $('#empty p').textContent =
      subset === 'saved' && !saved.size
        ? 'Use the bookmark on any cover to save it here.'
        : subset === 'recent' && !recent.length
          ? 'Open a writeup to see it here.'
          : 'Try a different search or clear your filters.';
    for (const tab of platforms) tab.setAttribute('aria-pressed', tab.dataset.platformFilter === platform);
    for (const button of views) button.setAttribute('aria-pressed', button.dataset.view === view);
    for (const key of ['recent', 'saved']) $('#' + key).setAttribute('aria-pressed', subset === key);
    grid.classList.toggle('list', view === 'list');
    updateUrl();
  }
  function focusSearch() {
    if (location.hash === '#top') history.replaceState(null, '', '#writeups');
    library.scrollIntoView({ block: 'start' });
    q.focus({ preventScroll: true });
    q.select();
  }
  for (const field of fields) field.addEventListener('input', () => refresh());
  for (const tab of platforms)
    tab.onclick = () => {
      const next = tab.dataset.platformFilter;
      if (category && category !== next) {
        const url = new URL(location.href);
        url.pathname = '/writeup/' + (next ? next + '/' : '');
        url.hash = 'writeups';
        location.assign(url);
      } else {
        platform = next;
        refresh();
      }
    };
  for (const btn of views)
    btn.onclick = () => {
      view = btn.dataset.view;
      refresh();
    };
  for (const key of ['saved', 'recent'])
    $('#' + key).onclick = () => {
      subset = subset === key ? '' : key;
      refresh();
    };
  $('#clear').onclick = () => {
    q.value = '';
    refresh();
    q.focus();
  };
  $('#reset').onclick = $('#reset-empty').onclick = () => {
    fields.forEach((f) => (f.value = ''));
    platform = category;
    subset = '';
    refresh();
    focusSearch();
  };
  refresh();
  if (params.has('search')) focusSearch();
  return { refresh, focusSearch };
}
