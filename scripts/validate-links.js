const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { base, origin, items, root, categories, categoryUrl, inventory, pdf } = require('./site');

inventory();
const site = origin + base;
const pages = [base, ...Object.keys(categories).map(categoryUrl), ...items.map((w) => w.articleUrl)];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const directory = new Map();
function check(value, from = site) {
  const url = new URL(value.replaceAll('&amp;', '&'), from);
  if (url.origin !== origin || ['/portfolio/', '/SurfaceHunter/', '/Threat-Matrix/'].includes(url.pathname)) return;
  assert(url.pathname.startsWith(base), 'Wrong base: ' + value);
  let file = decodeURIComponent(url.pathname.slice(base.length));
  if (url.pathname.endsWith('/')) file += 'index.html';
  let dir = root;
  for (const part of file.split('/')) {
    if (!directory.has(dir)) directory.set(dir, fs.readdirSync(dir));
    assert(directory.get(dir).includes(part), `Missing or case mismatch: ${file} from ${from}`);
    dir = path.join(dir, part);
  }
  if (url.hash && /\.(html|svg)$/.test(file))
    assert(read(file).includes('id="' + url.hash.slice(1) + '"'), 'Missing fragment: ' + url);
}
const sitemap = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.deepEqual(sitemap.sort(), pages.map((p) => origin + p).sort());
const rss = [...read('feed.xml').matchAll(/<guid>([^<]+)<\/guid>/g)].map((m) => m[1]);
assert.deepEqual(rss.sort(), items.map((w) => origin + w.articleUrl).sort());
const titles = new Set(),
  descriptions = new Set();
for (const p of [...pages, base + '404.html']) {
  const url = origin + p;
  check(url);
  const html = read(p.slice(base.length) + (p.endsWith('/') ? 'index.html' : ''));
  assert.equal(html.match(/<h1\b/g)?.length, 1, p);
  for (const [set, regex] of [
    [titles, /<title>(.+)<\/title>/],
    [descriptions, /<meta name="description" content="([^"]+)"/],
  ]) {
    const value = html.match(regex)?.[1];
    assert(value && !set.has(value), 'Missing or duplicate metadata: ' + p);
    set.add(value);
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'Duplicate id: ' + p);
  if (p.endsWith('404.html')) assert(html.includes('noindex'));
  else {
    assert(html.includes(`rel="canonical" href="${url}"`), p);
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
    assert.equal(data['@context'], 'https://schema.org');
    assert(data['@graph'].every((n) => n['@type']));
  }
  assert(html.includes(`property="og:url" content="${url}"`));
  assert(html.includes('property="og:image" content="' + site + 'assets/images/branding/og-image.png"'));
  for (const [, href] of html.matchAll(/\s(?:href|action|src)="([^"]+)"/g)) check(href, url);
  for (const [, srcset] of html.matchAll(/srcset="([^"]+)"/g))
    for (const entry of srcset.split(',')) check(entry.trim().split(' ')[0], url);
  const item = items.find((w) => w.articleUrl === p);
  if (item) assert(html.includes(`href="${pdf(item)}"`), p);
}
for (const icon of JSON.parse(read('site.webmanifest')).icons) check(icon.src);
for (const file of fs.readdirSync(path.join(root, 'assets/css')))
  for (const [, src] of read('assets/css/' + file).matchAll(/url\(([^)]+)\)/g))
    check(src, site + 'assets/css/' + file);
for (const file of ['pdf.min.js', 'pdf.worker.min.js']) check('assets/vendor/pdfjs/' + file);
console.log(
  `Verified ${pages.length} indexable pages, 404, ${items.length} PDFs, assets, internal links, fragments, metadata and feed membership.`,
);
