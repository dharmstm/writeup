import { initLibrary } from './library.js';

const $ = (selector) => document.querySelector(selector);
const menu = $('#menu'),
  navigation = $('#navigation');
const notice = $('#notice');
let timeout;
function notify(message) {
  clearTimeout(timeout);
  notice.textContent = message;
  timeout = setTimeout(() => (notice.textContent = ''), 3000);
}

const cache = new Map();
function read(key, fallback) {
  try {
    const value = cache.get(key) ?? JSON.parse(localStorage.getItem('dharmstm:' + key));
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : fallback;
  } catch {
    return cache.get(key) ?? fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem('dharmstm:' + key, JSON.stringify(value));
    cache.delete(key);
  } catch {
    cache.set(key, value);
    notify('Storage is unavailable. Changes will not persist.');
  }
}

const projects = $('.projects');
function toggleMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.onclick = () => {
  const open = !navigation.classList.contains('open');
  toggleMenu(open);
  if (open) navigation.querySelector('a').focus();
};
document.addEventListener('click', (e) => {
  if (!projects.contains(e.target) || e.target.closest('.project-link')) projects.open = false;
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('focusin', (e) => {
  if (!projects.contains(e.target)) projects.open = false;
  if (!e.target.closest('.site-header')) toggleMenu(false);
});
matchMedia('(min-width: 1051px)').addEventListener('change', () => {
  projects.open = false;
  toggleMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && projects.open) {
    projects.open = false;
    projects.querySelector('summary').focus();
  }
  if (e.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !$('dialog[open]')) {
    e.preventDefault();
    $('[data-search]').click();
  }
});

if ($('#hero')) {
  const links = [...navigation.querySelectorAll('a')];
  const highlight = () => {
    const section = $('#writeups').getBoundingClientRect().top < 120 ? '#writeups' : '';
    for (const link of links) {
      if (link.hash === section && link.pathname === '/writeup/')
        link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  addEventListener('scroll', highlight, { passive: true });
  addEventListener('hashchange', highlight);
  highlight();
}

$('#year').textContent = new Date().getFullYear();
try {
  const key = 'dharmstm:writeup:visits';
  let visits = Number(localStorage.getItem(key));
  if (!Number.isSafeInteger(visits) || visits < 1) visits = 0;
  if (!visits || !sessionStorage.getItem(key)) {
    localStorage.setItem(key, String(++visits));
    sessionStorage.setItem(key, '1');
  }
  $('#visits').textContent = 'Visits in this browser: ' + visits;
  $('#visits').hidden = false;
} catch {
  // Leave the counter hidden when browser storage is unavailable.
}
const theme = $('#theme');
function labelTheme() {
  const light = document.documentElement.dataset.theme === 'light';
  theme.title = 'Use ' + (light ? 'dark' : 'light') + ' theme';
  theme.setAttribute('aria-label', theme.title);
  $('meta[name=theme-color]').content = light ? '#f7fafc' : '#040c16';
}
labelTheme();
theme.onclick = () => {
  const html = document.documentElement;
  html.dataset.theme = html.dataset.theme === 'light' ? 'dark' : 'light';
  labelTheme();
  try {
    localStorage.setItem('dharmstm:theme', html.dataset.theme);
  } catch {
    notify('Theme will only apply to this page.');
  }
};

const article = document.body.dataset.article;
if (article && navigator.share) $('[data-share]').hidden = false;
if (article) save('recent', [article, ...read('recent', []).filter((id) => id !== article)].slice(0, 12));
const saved = new Set(read('saved', []));
function sync() {
  for (const button of document.querySelectorAll('[data-save]')) {
    const selected = saved.has(button.dataset.save);
    button.setAttribute('aria-pressed', selected);
    button.title = selected ? 'Remove bookmark' : 'Bookmark';
  }
}
sync();
const library = $('#writeups') ? initLibrary(saved, read('recent', [])) : null;
function reloadSaved() {
  saved.clear();
  read('saved', []).forEach((id) => saved.add(id));
}
function refreshPreferences() {
  reloadSaved();
  sync();
  library?.refresh(read('recent', []));
  try {
    document.documentElement.dataset.theme = localStorage.getItem('dharmstm:theme') || 'dark';
  } catch {}
  labelTheme();
}
addEventListener('pageshow', (event) => {
  if (event.persisted) refreshPreferences();
});
addEventListener('storage', ({ key, storageArea }) => {
  if (storageArea !== localStorage || (key && !key.startsWith('dharmstm:'))) return;
  if (key === null) cache.clear();
  else cache.delete(key.slice('dharmstm:'.length));
  if (key === null || ['dharmstm:saved', 'dharmstm:recent', 'dharmstm:theme'].includes(key))
    refreshPreferences();
});
async function copy(url) {
  try {
    await navigator.clipboard.writeText(url);
    notify('Link copied');
  } catch {
    window.prompt('Copy the permanent link:', url);
  }
}
document.addEventListener('click', async (e) => {
  const button = e.target.closest('button,a');
  if (!button) return;
  if (button.hasAttribute('data-search') && library) {
    e.preventDefault();
    library.focusSearch();
  }
  const id = button.dataset.save;
  if (id) {
    reloadSaved();
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    notify(saved.has(id) ? 'Bookmark saved' : 'Bookmark removed');
    save('saved', [...saved]);
    sync();
    library?.refresh();
    if (button.closest('[hidden]')) $('#saved').focus();
  }
  if (button.dataset.copy) copy(new URL(button.dataset.copy, location.origin).href);
  if (button.hasAttribute('data-share')) {
    const url = new URL($('[data-copy]').dataset.copy, location.origin).href;
    if (!navigator.share) return copy(url);
    try {
      await navigator.share({ title: document.title, url });
    } catch (error) {
      if (error.name !== 'AbortError') copy(url);
    }
  }
});

const footerDetails = $('.site-footer details');
footerDetails.addEventListener('toggle', () => {
  if (footerDetails.open) footerDetails.scrollIntoView({ block: 'nearest' });
});
