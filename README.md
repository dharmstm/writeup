<div align="center">

<img src="./assets/images/shield-640.webp" width="340" alt="">

# Cybersecurity Writeups

**TryHackMe &amp; Hack The Box lab notes by [Dharmendra Kumar](https://dharmstm.github.io/portfolio/)**

<a href="https://dharmstm.github.io/writeup/"><img alt="Browse the library" src="https://img.shields.io/badge/Browse_the_library-0369A1?style=for-the-badge"></a>
<a href="https://dharmstm.github.io/writeup/tryhackme/"><img alt="TryHackMe" src="https://img.shields.io/badge/TryHackMe-B91C1C?style=for-the-badge&amp;logo=tryhackme&amp;logoColor=white"></a>
<a href="https://dharmstm.github.io/writeup/hackthebox/"><img alt="Hack The Box" src="https://img.shields.io/badge/Hack_The_Box-142332?style=for-the-badge&amp;logo=hackthebox&amp;logoColor=9FEF00"></a>
<a href="https://dharmstm.github.io/writeup/feed.xml"><img alt="RSS feed" src="https://img.shields.io/badge/RSS-C2410C?style=for-the-badge&amp;logo=rss&amp;logoColor=white"></a>

</div>

## 📚 Library overview

Browse **11 writeups across 99 PDF pages**. Each article has a permanent link, an in-browser reader and a downloadable copy of the original PDF.

| Collection | Writeups | Pages | Original files |
| --- | ---: | ---: | --- |
| TryHackMe | 5 | 74 | [Browse PDFs](./THM/) |
| Hack The Box | 6 | 25 | [Browse PDFs](./HTB/) |

## 🔎 Using the library

- **Find a writeup.** Press `Ctrl+K` or `⌘K` to search. Filter by platform, difficulty or operating system. Switch between grid and list views.
- **Share a selection.** Copy the filtered URL or use an article’s permanent link. For example, [view Easy Hack The Box writeups](https://dharmstm.github.io/writeup/?platform=hackthebox&difficulty=Easy#writeups).
- **Read a PDF.** Use the arrow keys inside the reader to turn pages, zoom in or switch to full screen. Search matches selectable PDF text. Text embedded in screenshots is outside the search index.
- **Resume later.** The browser remembers bookmarks, the last 12 articles opened, the last page of each PDF and the selected theme.

The footer’s visit count is local to the browser. It does not measure total site traffic. Bookmarks and reading history stay on the current browser and origin, so a shared bookmarks link shows the recipient’s own saved articles.

## 💻 Run locally

The repository includes the generated site. Previewing it requires only a static HTTP server. Rebuilding and validating it requires **Node.js 22 or later** and uses only built-in Node modules.

Clone the repository into your web server’s document root. For XAMPP on Windows, run these commands from `C:\xampp\htdocs`.

```sh
git clone https://github.com/dharmstm/writeup.git
cd writeup
```

Start Apache and open [localhost/writeup/](http://localhost/writeup/). With another HTTP server, serve the parent directory so the project is available at `/writeup/`. Opening HTML files directly bypasses the HTTP environment required by the JavaScript modules and PDF worker.

## ✍️ Add a writeup

1. Place the original PDF in [THM](./THM/) or [HTB](./HTB/). Keep existing filenames and capitalization intact to preserve published links.
2. Add a wide WebP cover to [the thumbnails directory](./assets/images/thumbnails/). Use an aspect ratio near 2.3:1 and provide descriptive alt text.
3. Copy a record in [data/writeups.json](./data/writeups.json) and update its fields. Use a unique ID and a lowercase, hyphenated slug. Store the raw PDF path with spaces intact.
4. Set `articleUrl` to `/writeup/tryhackme/<slug>/` or `/writeup/hackthebox/<slug>/`. Record the actual page count and the UTC addition time in `addedAt`. Use `null` for unknown publication dates, reading time, difficulty or operating system.
5. Rebuild and validate from the repository root.

```sh
node scripts/generate-pages.js
node scripts/validate-links.js
```

The generator checks PDF inventory and rebuilds the homepage, platform archives, articles, 404 page, bundled stylesheet, sitemap and RSS feed. The validator checks internal paths and casing, fragments, metadata and feed membership.

Before publishing, open the article on desktop and mobile. Check the cover, first and last PDF pages, search and download link. See [local test results](./docs/QA.md) for the scope of previous checks.

## 🗂️ Project structure

| Path | Purpose |
| --- | --- |
| [data/writeups.json](./data/writeups.json) | Source catalog for articles, filters and sorting |
| [scripts/](./scripts/) | Page templates, build scripts and validation |
| [assets/js/](./assets/js/) | Library controls, browser preferences and PDF reader |
| [assets/css/](./assets/css/) | Component styles and the generated `site.css` bundle |
| [assets/images/](./assets/images/) | Branding, illustrations and article covers |
| [tryhackme/](./tryhackme/) and [hackthebox/](./hackthebox/) | Generated platform archives and article pages |

## 🚀 GitHub Pages

The site targets [dharmstm.github.io/writeup/](https://dharmstm.github.io/writeup/). Edit the templates and CSS sources, then commit the generated files alongside the source changes. The build runs locally and does not publish anything.

For a different deployment path, review [site configuration](./scripts/site.js), root-relative browser links and [the web manifest](./site.webmanifest). After deployment, check the [sitemap](https://dharmstm.github.io/writeup/sitemap.xml) and [RSS feed](https://dharmstm.github.io/writeup/feed.xml). Crawlers read `robots.txt` at the domain root.

## 🤝 Credits

The site hosts [PDF.js](./assets/vendor/pdfjs/LICENSE), [Inter](./assets/fonts/LICENSE.txt) and [Lucide](./assets/icons/LICENSE.txt) locally. Keep the PDF.js library, worker and standard fonts together when updating the reader. See [artwork credits](./docs/artwork.md) for illustration details.

**Maintained by Dharmendra Kumar** · [Portfolio](https://dharmstm.github.io/portfolio/) · [LinkedIn](https://www.linkedin.com/in/dharmstm/) · [SurfaceHunter](https://dharmstm.github.io/SurfaceHunter/) · [ThreatMatrix](https://dharmstm.github.io/Threat-Matrix/)

These writeups document educational labs. Practice only in environments where you have permission.
