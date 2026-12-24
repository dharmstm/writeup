const fs = require('node:fs');
const path = require('node:path');
const {
  base,
  origin,
  root,
  items,
  categories,
  categoryUrl,
  esc,
  pdf,
  write,
  inventory,
} = require('./site');
const { page, icon, photo, portfolio, about, socials } = require('./layout');
const reader = require('./reader');
const generateSitemap = require('./generate-sitemap');
const levels = ['Easy', 'Medium', 'Hard', 'Insane'];
const hero = `<section class="hero" id="hero">
  <div class="intro"><div class="kicker">// Dharmendra Kumar</div>
    <h1>Cybersecurity Writeups <span>&amp; Walkthroughs</span></h1>
    <p>Practical lab notes from TryHackMe and Hack The Box.</p>
    <div class="actions"><a class="btn primary" href="#writeups">Explore Writeups ${icon('arrow-down')}</a>
    <a class="btn" href="${portfolio}">View Portfolio ${icon('arrow-up-right')}</a>${socials}</div>
  </div>
  <picture class="shield"><source media="(max-width:680px)" srcset="${base}assets/images/shield-640.webp"><img src="${base}assets/images/shield-1280.webp" srcset="${base}assets/images/shield-640.webp 640w, ${base}assets/images/shield-1280.webp 1280w" sizes="(max-width: 640px) 90vw, 52vw" alt="" width="1280" height="640" fetchpriority="high"></picture>
</section>`;
function stats(list) {
  const total = (key, name) => list.filter((w) => w[key] === name).length;
  const groups = [
    ['file-text', 'Total Writeups', list.length],
    ...Object.keys(categories).map((p, i) => [i ? 'box' : 'cloud', p, total('platform', p)]),
  ];
  return `<div class="strip"><div class="stats" aria-label="Writeup statistics" role="group">${groups.map(([id, label, n]) => `<div>${icon(id)}<strong>${n}</strong> ${label}</div>`).join('')}</div>
    <div class="levels">${levels
      .filter((d) => d !== 'Insane' || total('difficulty', d))
      .map((d) => `<span class="${d}"><b>${total('difficulty', d)}</b> ${d}</span>`)
      .join(
        '',
      )}${list.some((w) => !w.difficulty) ? `<span>${total('difficulty', null)} Unrated</span>` : ''}</div></div>`;
}
function image(w, lazy = false) {
  const small = w.thumbnail.replace(/\.webp$/, '-small.webp');
  const responsive = w.thumbnailWidth && small !== w.thumbnail && fs.existsSync(path.join(root, small));
  const img = `<img class="cover" src="${base + esc(w.thumbnail)}"${responsive ? ` srcset="${base + esc(small)} 480w, ${base + esc(w.thumbnail)} ${w.thumbnailWidth}w" sizes="(max-width:640px) 94vw, (max-width:960px) 45vw, 400px"` : ''} alt="${esc(w.alt || w.title)}" width="800" height="350"${lazy ? ' loading="lazy" fetchpriority="low"' : ''}>`;
  return responsive && lazy
    ? `<picture><source media="(max-width:480px)" srcset="${base + esc(small)}">${img}</picture>`
    : img;
}
function badge(w) {
  const thm = w.platform === 'TryHackMe';
  return `<div class="badges"><span class="platform ${thm ? 'thm' : 'htb'}">${icon(thm ? 'cloud' : 'box')} ${w.platform}</span><span class="difficulty ${w.difficulty || ''}">${w.difficulty || 'Unrated'}</span></div>`;
}
function byline(w, full = false) {
  return `<div class="byline">${full ? photo(28) : icon('user')} ${esc(w.author)}${w.readingTime ? `<span>${icon('clock')} ` + '≈ ' + w.readingTime + ' min</span>' : ''}${w.publishedDate ? `<time datetime="${w.publishedDate}">${w.publishedDate}</time>` : ''}${full && w.updatedDate ? 'Updated ' + w.updatedDate : ''}</div>`;
}
const tags = (w) =>
  `<div class="tags">${[w.operatingSystem, ...w.tags]
    .filter(Boolean)
    .map((tag) => `<span>${esc(tag)}</span>`)
    .join('')}</div>`;
const bookmark = (w) =>
  `<button class="tool save" data-save="${w.id}" aria-label="Bookmark ${esc(w.title)}" aria-pressed="false" title="Bookmark">${icon('bookmark')}</button>`;
const copy = (w) =>
  `<button class="tool" data-copy="${w.articleUrl}" aria-label="Copy link to ${esc(w.title)}" title="Copy link">${icon('link-2')}</button>`;
function card(w) {
  const keywords = [
    w.title,
    w.slug,
    w.platform,
    w.difficulty || 'Unrated',
    w.operatingSystem,
    w.description,
    ...w.tags,
    ...w.tools,
    w.author,
    w.publishedDate,
    w.updatedDate,
    w.readingTime,
    w.platform === 'TryHackMe' ? 'THM' : 'HTB',
    'dharmstm',
    w.platform.replaceAll(' ', ''),
  ]
    .filter(Boolean)
    .join(' ');
  return `<article class="card" data-id="${w.id}" data-platform="${categories[w.platform]}" data-level="${w.difficulty || 'Unrated'}" data-os="${esc(w.operatingSystem || 'Unknown')}" data-keywords="${esc(keywords)}" data-added="${w.addedAt}" data-minutes="${w.readingTime || ''}">
    <div class="art"><a href="${w.articleUrl}" tabindex="-1" aria-label="${esc(w.title)}">${image(w, true)}</a>${bookmark(w)}</div>
    <div class="card-body">
      ${badge(w)}
      <h3><a href="${w.articleUrl}">${esc(w.title)}</a></h3>
      ${tags(w)}
      <p>${esc(w.description)}</p>
      ${byline(w)}
      <div class="card-actions"><a class="read" href="${w.articleUrl}" aria-label="Read writeup: ${esc(w.title)}">Read writeup ${icon('arrow-right')}</a>
        ${copy(w)}<a class="tool" href="${pdf(w)}" download aria-label="Download ${esc(w.title)} PDF" title="Download PDF">${icon('download')}</a></div>
    </div></article>`;
}
function select(name, label, options) {
  return `<label class="select"><select id="${name}" aria-label="${label}">${options.map(([key, text]) => `<option value="${key}">${text}</option>`).join('')}</select>${icon('chevron-down')}</label>`;
}
function library(list, platform) {
  list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  const sort = [
    ['', 'Featured'],
    ['new', 'Newest'],
    ['old', 'Oldest'],
    ['az', 'A–Z'],
    ['za', 'Z–A'],
    ['difficulty', 'Difficulty'],
  ];
  if (list.some((w) => w.readingTime)) sort.push(['time', 'Reading time']);
  const tabs = [
    ['', 'All'],
    ['tryhackme', 'TryHackMe'],
    ['hackthebox', 'Hack The Box'],
  ];
  return `<section id="writeups" data-category="${categories[platform] || ''}" aria-labelledby="library-title">
    <div class="library-head">
      <h2 id="library-title">${platform ? 'All writeups' : 'Writeup Library'}</h2>
      <div class="filters">
        <div class="search">${icon('search')}<input id="q" type="search" autocomplete="off" aria-label="Search writeups" placeholder="Search writeups…"><button id="clear" class="tool" aria-label="Clear search" hidden>${icon('x')}</button></div>
        ${select('difficulty', 'Difficulty', [['', 'Difficulty'], ...levels.map((d) => [d, d]), ...(list.some((w) => !w.difficulty) ? [['Unrated', 'Unrated']] : [])])}
        ${select('os', 'Operating system', [['', 'OS'], ['Linux', 'Linux'], ['Windows', 'Windows'], ['Other', 'Other'], ...(list.some((w) => !w.operatingSystem) ? [['Unknown', 'Unknown']] : [])])}
        ${select('sort', 'Sort by', sort)}
      </div>
    </div>
    <div class="library-bar">
      <div class="tabs" role="group" aria-label="Filter by platform">${tabs.map(([key, label]) => `<button data-platform-filter="${key}" aria-pressed="${key === (categories[platform] || '')}">${label}</button>`).join('')}</div>
      <div class="options">
        <span role="status" id="count">${list.length} writeups</span>
        <button id="reset" hidden>Reset</button>
        <button class="tool" id="saved" aria-pressed="false" aria-label="Bookmarks" title="Bookmarks">${icon('bookmark')}</button>
        <button class="tool" id="recent" aria-pressed="false" aria-label="Recently viewed" title="Recently viewed">${icon('history')}</button>
        <div class="views"><button class="tool" data-view="grid" aria-label="Grid view" aria-pressed="true" title="Grid view">${icon('layout-grid')}</button>
        <button class="tool" data-view="list" aria-label="List view" aria-pressed="false" title="List view">${icon('list')}</button></div>
      </div>
    </div>
    <div class="grid" id="cards">${list.map(card).join('\n')}</div>
    <div id="empty" hidden>${icon('file-search')}<h3>No writeups found</h3><p>Try a different search or clear your filters.</p><button class="btn" id="reset-empty">Reset filters</button></div>
  </section>`;
}
function article(w, i) {
  const others = items.filter((x) => x !== w && x.platform === w.platform);
  const prev = items.at(i - 1),
    next = items[(i + 1) % items.length];
  return `<article>
  <div class="overview"><div>
    ${badge(w)}
    <h1>${esc(w.title)} Writeup</h1>
    ${byline(w, true)}
    <p>${esc(w.description)}</p>${tags(w)}
    <div class="actions"><a class="btn primary" download href="${pdf(w)}">${icon('download')} Download PDF</a>
    ${bookmark(w)}${copy(w)}<button hidden data-share class="tool" aria-label="Share writeup" title="Share">${icon('share-2')}</button>
    <a class="tool" href="mailto:?subject=${encodeURIComponent(w.title + ' writeup')}&amp;body=${encodeURIComponent(origin + w.articleUrl)}" aria-label="Share by email" title="Share by email">${icon('mail')}</a></div>
  </div>${image(w)}</div>
  ${reader(w, icon)}
  <nav class="adjacent" aria-label="Writeup navigation"><a href="${prev.articleUrl}">${icon('arrow-left')} ${esc(prev.title)}</a>
  <a href="${base}#writeups">All writeups</a><a href="${next.articleUrl}">${esc(next.title)} ${icon('arrow-right')}</a></nav>
  </article>
  <section class="related"><h2>Related writeups</h2><div class="grid">${others.slice(0, 3).map(card).join('\n')}</div></section>`;
}
inventory();
// Preserve separate component sources but send a single stylesheet on the critical path.
const styles = ['theme', 'main', 'components', 'responsive']
  .map((name) => fs.readFileSync(path.join(root, 'assets/css', name + '.css'), 'utf8'))
  .join('\n');
write(
  'assets/css/site.css',
  '/* Generated by scripts/generate-pages.js */\n' +
    styles.replace(/\s+/g, ' ').replace(/ ?([{};,]) ?/g, '$1'),
);
write(
  'index.html',
  page({
    path: base,
    title: 'Cybersecurity Writeups | HTB & TryHackMe – Dharmendra Kumar',
    description:
      'Explore cybersecurity writeups, Hack The Box and TryHackMe walkthroughs, and practical security learning notes by Dharmendra Kumar (dharmstm).',
    active: 'Home',
    list: items,
    content: hero + stats(items) + library(items) + about,
  }),
);
for (const platform of Object.keys(categories)) {
  const list = items.filter((w) => w.platform === platform),
    url = categoryUrl(platform);
  write(
    categories[platform] + '/index.html',
    page({
      path: url,
      title: platform + ' Writeups | Dharmendra Kumar',
      active: platform,
      description: `Browse ${platform} lab notes and original PDF walkthroughs by Dharmendra Kumar, with filters for difficulty and operating system.`,
      crumbs: [
        [base, 'Home'],
        [url, platform],
      ],
      list,
      content: `<h1>${platform} Writeups</h1>` + stats(list) + library(list, platform),
    }),
  );
}
items.forEach((w, i) =>
  write(
    w.articleUrl.slice(base.length) + 'index.html',
    page({
      path: w.articleUrl,
      title: `${w.title} Writeup – ${w.platform} | Dharmendra Kumar`,
      description: w.description + ' Read the original ' + w.platform + ' PDF by ' + w.author + '.',
      active: w.platform,
      item: w,
      crumbs: [
        [base, 'Home'],
        [categoryUrl(w.platform), w.platform],
        [w.articleUrl, w.title],
      ],
      content: article(w, i),
    }),
  ),
);
write(
  '404.html',
  page({
    path: base + '404.html',
    title: 'Page not found | dharmstm',
    description: 'Find the cybersecurity writeup you were looking for.',
    error: true,
    content: `<section class="error">${photo(96)}<h1>404 · Page not found</h1><p>This page may have moved. Search the library for a machine or platform.</p>
  <form action="${base}#writeups" role="search"><input name="q" placeholder="Search writeups…" aria-label="Search writeups" required><button class="btn primary">Search</button></form>
  <div class="actions"><a class="btn" href="${base}">Home</a><a class="btn" href="${base}#writeups">Explore Writeups ${icon('arrow-right')}</a></div></section>`,
  }),
);
generateSitemap();
console.log(
  `Generated ${items.length} articles, ${Object.keys(categories).length} categories, homepage, 404, sitemap and RSS.`,
);
