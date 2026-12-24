const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const items = require('../data/writeups.json');
const base = '/writeup/';
const origin = 'https://dharmstm.github.io';
const categories = { TryHackMe: 'tryhackme', 'Hack The Box': 'hackthebox' };
const categoryUrl = (name) => base + categories[name] + '/';
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const pdf = (item) => base + item.pdfPath.split('/').map(encodeURIComponent).join('/');
function write(file, content) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content.trim() + '\n');
}
function inventory() {
  const files = ['THM', 'HTB'].flatMap((dir) =>
    fs
      .readdirSync(path.join(root, dir), { recursive: true })
      .filter((f) => /\.pdf$/i.test(f))
      .map((f) => dir + '/' + f.replaceAll('\\', '/')),
  );
  for (const f of files) {
    if (!items.some((w) => w.pdfPath === f)) throw Error('Missing metadata: ' + f);
  }
  for (const key of ['id', 'articleUrl', 'pdfPath']) {
    if (new Set(items.map((w) => w[key])).size !== items.length) throw Error('Duplicate ' + key);
  }
  for (const w of items) {
    if (
      !files.includes(w.pdfPath) ||
      !Object.hasOwn(categories, w.platform) ||
      typeof w.id !== 'string' ||
      !/^[a-z0-9-]+$/.test(w.id) ||
      !/^[a-z0-9-]+$/.test(w.slug) ||
      w.articleUrl !== categoryUrl(w.platform) + w.slug + '/'
    )
      throw Error('Check paths for ' + w.title);
    if (!fs.existsSync(path.join(root, w.thumbnail))) throw Error('Missing cover: ' + w.thumbnail);
  }
}
module.exports = { root, items, base, origin, categories, categoryUrl, esc, pdf, write, inventory };
