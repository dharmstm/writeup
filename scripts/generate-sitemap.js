const { items, base, origin, categories, categoryUrl, esc, write, inventory } = require('./site');
function generate() {
  inventory();
  const urls = [base, ...Object.keys(categories).map(categoryUrl), ...items.map((w) => w.articleUrl)];
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((url) => {
    const date = items.find((w) => w.articleUrl === url)?.updatedDate;
    return `  <url><loc>${origin}${url}</loc>${date ? '<lastmod>' + esc(date) + '</lastmod>' : ''}</url>`;
  })
  .join('\n')}
</urlset>`,
  );
  const recent = [...items].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  write(
    'feed.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>dharmstm | Cybersecurity Writeups</title>
  <link>${origin}${base}</link>
  <description>TryHackMe and Hack The Box notes by Dharmendra Kumar.</description>
  <language>en</language>
  <atom:link href="${origin}${base}feed.xml" rel="self" type="application/rss+xml"/>
${recent
  .map(
    (w) => `  <item>
    <title>${esc(w.title)} — ${esc(w.platform)}</title>
    <link>${origin}${w.articleUrl}</link>
    <guid>${origin}${w.articleUrl}</guid>
    <description>${esc(w.description)}</description>${w.publishedDate ? '\n    <pubDate>' + new Date(w.publishedDate).toUTCString() + '</pubDate>' : ''}
  </item>`,
  )
  .join('\n')}
</channel>
</rss>`,
  );
}
if (require.main === module) generate();
module.exports = generate;
