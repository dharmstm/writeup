const { base, origin, esc, categories, categoryUrl } = require('./site');
const portfolio = origin + '/portfolio/';
const github = 'https://github.com/dharmstm';
const linkedin = 'https://www.linkedin.com/in/dharmstm/';
const email = 'mailto:dharmendracyberhack@gmail.com';
const logo = base + 'assets/images/branding/logo.webp';
const preview = origin + base + 'assets/images/branding/og-image.png';
const icon = (name) =>
  `<svg class="icon" aria-hidden="true" width="20" height="20"><use href="${base}assets/icons/icons.svg#${name}"></use></svg>`;
const photo = (size, alt = '') =>
  `<img class="avatar" src="${size <= 44 ? logo.replace('logo.webp', 'logo-88.webp') : logo}" width="${size}" height="${size}" alt="${alt}"${size === 116 ? ' loading="lazy"' : ''}>`;
const brand = `<a class="brand" href="${base}">${photo(42)}<span>dharmstm<small>Cybersecurity Writeups</small></span></a>`;
const social = [
  [github, 'GitHub', 'github'],
  [linkedin, 'LinkedIn', 'linkedin'],
  [email, 'Email', 'mail'],
];
const socials = `<div class="socials">${social.map(([url, label, id]) => `<a class="tool" href="${url}" aria-label="${label}" title="${label}">${icon(id)}</a>`).join('')}</div>`;
const platforms = Object.keys(categories).map((p) => [categoryUrl(p), p]);
const links = [
  [base, 'Home'],
  [base + '#writeups', 'Writeups'],
  ...platforms,
  [base + '#about', 'About'],
  [base + '#contact', 'Contact'],
];
const search = base + '?search=1#writeups';
function header(active) {
  return `<a class="skip" href="#main">Skip to main content</a>
<header class="site-header"><div class="wrap nav-row">${brand}
  <nav id="navigation" aria-label="Main">${links.map(([url, label]) => `<a href="${url}"${active === label ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    <a class="mobile-link" href="${github}">GitHub ${icon('github')}</a><a class="mobile-link" href="${portfolio}">Portfolio ${icon('arrow-up-right')}</a>
  </nav>
  <div class="nav-actions">
    <a class="tool" data-search href="${search}" aria-label="Search writeups" title="Search (Ctrl or Cmd + K)">${icon('search')}</a>
    <button class="tool" id="theme" aria-label="Switch theme" title="Switch theme">${icon('sun')}${icon('moon')}</button>
    <a class="tool nav-github" href="${github}" aria-label="GitHub" title="GitHub">${icon('github')}</a>
    <a class="btn portfolio" href="${portfolio}">Portfolio ${icon('arrow-up-right')}</a>
    <button class="tool" id="menu" aria-label="Open menu" aria-expanded="false" aria-controls="navigation">${icon('menu')}${icon('x')}</button>
  </div>
</div></header>`;
}
function column(title, list) {
  return `<div><h2>${title}</h2>${list.map(([href, label]) => `<a href="${href}"${href === search ? ' data-search' : ''}>${label}</a>`).join('')}</div>`;
}
const footer = `<footer class="site-footer"><div class="wrap">
  <div class="footer-grid"><div>${brand}<p>Practical lab notes by Dharmendra Kumar, eJPT v2 certified penetration tester and security researcher.</p>${socials}</div>
  ${column('Quick links', [links[0], [base + '#writeups', 'All writeups'], ...links.slice(-2), [portfolio, 'Portfolio']])}
  ${column('Platforms', [...platforms, [github + '/writeup', 'GitHub repository']])}
  ${column('Resources', [
    [search, 'Search'],
    [base + '?saved=1#writeups', 'Bookmarks'],
    [base + 'sitemap.xml', 'Sitemap'],
    [base + 'feed.xml', 'RSS feed'],
    ['#top', 'Back to top ↑'],
  ])}</div>
  <div class="legal"><span>© <span id="year">${new Date().getFullYear()}</span> Dharmendra Kumar. All rights reserved.</span><span>For education only. Test only systems you have permission to use.</span></div>
</div></footer>
<div id="notice" role="status"></div>`;
const about = `<section id="about" class="profile">
  ${photo(116, 'Dharmendra Kumar')}
  <div><div class="kicker">// About the author</div><h2>Dharmendra Kumar</h2>
  <strong>eJPT v2 Certified Penetration Tester &amp; Security Researcher</strong>
  <p>I document what I learn in cybersecurity labs. I completed a six-month VAPT internship at Terra System Labs Pvt. Ltd. My research has earned 18 assigned CVE IDs across three software vendors and four Hall of Fame recognitions.</p>
  <details id="skills"><summary>Skills and research credits</summary>
    <p>Web application security, Linux, Python and C. My toolkit includes Burp Suite, Nmap, Wireshark, Metasploit, Gobuster, Hydra, CyberChef and ExifTool.</p>
    <p>Research credits include CVE-2026-30502 and CVE-2026-30503 in OpenKM. Hall of Fame recognitions include NASA, Ulta Beauty and Dreamscape.</p>
  </details>
  <div class="research"><a href="${portfolio}#blog">Security research ${icon('arrow-up-right')}</a><a href="${portfolio}">Portfolio ${icon('arrow-up-right')}</a></div></div>
  <div id="contact"><h2>Contact</h2>${social.map(([url, label, id]) => `<a href="${url}">${icon(id)}${label}</a>`).join('')}</div>
</section>`;
const person = {
  '@type': 'Person',
  '@id': origin + base + '#author',
  name: 'Dharmendra Kumar',
  alternateName: 'dharmstm',
  url: portfolio,
  image: origin + logo,
  sameAs: [github, linkedin],
  jobTitle: 'Penetration Tester & Security Researcher',
};
function schema(url, title, description, list, crumbs, item) {
  const graph = [
    person,
    {
      '@type': 'WebSite',
      '@id': origin + base + '#website',
      url: origin + base,
      name: 'dharmstm | Cybersecurity Writeups',
      author: { '@id': person['@id'] },
    },
  ];
  if (list)
    graph.push(
      { '@type': 'Blog', name: title, url, description, author: { '@id': person['@id'] } },
      {
        '@type': 'ItemList',
        itemListElement: list.map((w, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: w.title,
          url: origin + w.articleUrl,
        })),
      },
    );
  if (item)
    graph.push({
      '@type': ['Article', 'BlogPosting'],
      headline: item.title + ' Writeup',
      description: item.description,
      articleSection: item.platform,
      image: origin + base + item.thumbnail,
      url,
      mainEntityOfPage: url,
      author: { '@id': person['@id'] },
      datePublished: item.publishedDate || undefined,
      dateModified: item.updatedDate || undefined,
    });
  if (crumbs)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([href, name], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: origin + href,
      })),
    });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}
function page({ path, title, description, active, content, crumbs, list, item, error }) {
  const url = origin + path;
  const headTitle = esc(title),
    desc = esc(description);
  const styles = ['site', ...(item ? ['reader'] : [])];
  return `<!doctype html>
<html lang="en" id="top">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${headTitle}</title>
  <meta name="description" content="${desc}">
  <meta name="author" content="Dharmendra Kumar">
  <meta name="theme-color" content="#040c16">
  ${error ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
  <meta property="og:type" content="${item ? 'article' : 'website'}">
  <meta property="og:site_name" content="dharmstm">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${headTitle}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${preview}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Cybersecurity Writeups by Dharmendra Kumar">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${headTitle}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${preview}">
  <link rel="icon" href="${base}favicon.ico" sizes="any">
  ${[16, 32, 48].map((n) => `<link rel="icon" type="image/png" sizes="${n}x${n}" href="${base}assets/icons/favicon-${n}x${n}.png">`).join('\n  ')}
  <link rel="apple-touch-icon" href="${base}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="${base}site.webmanifest">
  <link rel="alternate" type="application/rss+xml" title="Cybersecurity Writeups" href="${base}feed.xml">
  ${path === base ? `<link rel="preload" as="image" href="${base}assets/images/shield-640.webp" media="(max-width:680px)" fetchpriority="high">` : ''}
  <link rel="preload" href="${base}assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <script src="${base}assets/js/theme.js"></script>
  ${styles.map((name) => `<link rel="stylesheet" href="${base}assets/css/${name}.css">`).join('\n  ')}
  ${error ? '' : `<script type="application/ld+json">${schema(url, title, description, list, crumbs, item)}</script>`}
  <link rel="modulepreload" href="${base}assets/js/library.js">
  <script type="module" src="${base}assets/js/main.js"></script>
  ${item ? `<script type="module" src="${base}assets/js/pdf-reader.js"></script>` : ''}
</head>
<body${item ? ` data-article="${item.id}"` : ''}>
${header(active)}
<main id="main" tabindex="-1" class="wrap">
${crumbs ? `<nav class="crumbs" aria-label="Breadcrumb">${crumbs.map(([href, label], i) => (i === crumbs.length - 1 ? `<span aria-current="page">${esc(label)}</span>` : `<a href="${href}">${esc(label)}</a>${icon('chevron-right')}`)).join('')}</nav>` : ''}
${content}
</main>
${footer}
</body>
</html>`;
}
module.exports = { icon, page, about, photo, portfolio, socials };
