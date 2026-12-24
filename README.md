# dharmstm · Cybersecurity Writeups

[Website](https://dharmstm.github.io/writeup/) · [Portfolio](https://dharmstm.github.io/portfolio/) · [Security research](https://dharmstm.github.io/portfolio/#blog) · [LinkedIn](https://www.linkedin.com/in/dharmstm/) · [RSS](./feed.xml)

Dharmendra Kumar (dharmstm) is an eJPT v2 Certified Penetration Tester & Security Researcher. He completed a six-month hands-on VAPT internship at Terra System Labs Pvt. Ltd. His research credits include 18 **assigned** CVE IDs across three software vendors and four Hall of Fame recognitions. Assigned IDs are not a count of published records.

- Selected credits: CVE-2026-30502 and CVE-2026-30503 (OpenKM); NASA, Ulta Beauty and Dreamscape Hall of Fame.
- Additional training: NPTEL Cybersecurity and Privacy; CNPen, CNSP and CAP mock exams.
- Other projects: ThreatMatrix and SurfaceHunter. See the [portfolio projects](https://dharmstm.github.io/portfolio/#projects).
- Practice: TryHackMe, Hack The Box and PortSwigger Academy. These notes are for education and authorized labs only.

## Library

[TryHackMe](./tryhackme/) · [Hack The Box](./hackthebox/) · [Original THM files](./THM/) · [Original HTB files](./HTB/)

The site is static HTML, CSS and browser JavaScript. Every article has its own directory, canonical URL, preview metadata and direct PDF links. The optional reader loads a local PDF.js worker only on an article near the viewport. No external viewer, API, build service, tracking or runtime Node server is required.

**Keyboard:** Ctrl/Cmd+K focuses the library search. In the reader use left/right for pages, +/− for zoom and Ctrl/Cmd+F to search the document. Escape closes search, fullscreen or the reader. Text search reads the PDF text layer, not text inside screenshots. Use the original PDF for complete document printing. The article print stylesheet shows the current page.

Bookmarks, up to 12 recently opened articles, last page per document and theme are local to this browser and origin. Copy link shares a clean article URL. Filter URLs share the search, platform, difficulty, OS, order and view; a saved/recent filter uses the recipient’s own local history.

## Build and preview

Generated files are checked into the site tree. Do not hand-edit generated HTML, sitemap or RSS. Use Node.js 22 or later for the build scripts; they use only built-in modules and do not require npm install.

```sh
node scripts/generate-pages.js
node scripts/validate-links.js
```

The first command builds the homepage, platform archives, articles, branded 404, sitemap and RSS. To regenerate only the two XML files, use `node scripts/generate-sitemap.js`. The validator checks inventory, path casing, internal URLs and fragments, metadata and feed membership. See [local test results](./docs/QA.md).

Serve this folder at **/writeup/**, not the domain root or a file URL. With XAMPP Apache running, open [localhost/writeup/](http://localhost/writeup/). In another environment, serve the parent directory containing the folder named `writeup`. Modules, workers, same-origin PDF requests and root-relative links require HTTP(S). GitHub Pages should publish the generated tree at the project root, preserving capitalization and the original directories.

## Adding a writeup

1. Put the original PDF in [THM](./THM/) or [HTB](./HTB/). Do not rename existing PDFs: direct links are permanent. The inventory check scans both trees recursively and stops the build on omitted or duplicated files.
2. Put original or licensed artwork in [thumbnails](./assets/images/thumbnails/). Prefer a wide WebP around 2.3:1. Optionally add a 480 px wide variant ending in `-small.webp` and set `thumbnailWidth` to the full-size width.
3. Copy a record in [writeups.json](./data/writeups.json). Give it a unique safe ID, title, lower-case hyphenated slug, platform (`TryHackMe` or `Hack The Box`), accurate description, author, tags and tools, descriptive artwork alt text, thumbnail path, page count and featured flag. Use the **raw** case-sensitive PDF path with spaces, e.g. `THM/Goldeneye THM.pdf`. The generator encodes each path component. The corresponding articleUrl must be `/writeup/tryhackme/<slug>/` or `/writeup/hackthebox/<slug>/`.
4. Record `addedAt` as an ISO UTC timestamp of addition to this collection. Use null for unknown publication/update dates, reading time in minutes, difficulty or operating system. Keep the four filter groups Easy, Medium, Hard and Insane; beginner “Very Easy” entries are grouped under Easy. An unknown OS is not a claim of a particular operating system. Featured records come first, in JSON order. Sorts based on time put missing estimates last.
5. Run both commands above. Check the new article at its permanent URL, including search, the first and last PDF pages, the original download and mobile layout. Keep generated pages, assets, data, scripts, sitemap and feed together. No push or publication is part of the build.

### Data provenance

Addition times follow the PDF upload commits in the [public repository history](https://github.com/dharmstm/writeup/commits/main/), not PDF creation or lab completion dates. The five original cards supplied their existing time estimates and group labels. Other metadata comes from the documents and library classifications. Unverified original publication and revision dates are omitted from visible pages, structured data, RSS dates and sitemap lastmod. No published CVE total is asserted.

## Search engines and hosting

[Project robots.txt](./robots.txt) accompanies the sitemap, but crawlers consult **https://dharmstm.github.io/robots.txt**. In the separate origin site, merge these rules into its existing configuration, preserving other directives. Add the Allow line to the applicable user-agent group rather than replacing an existing file. If no file exists, the complete minimum is:

```text
User-agent: *
Allow: /writeup/

Sitemap: https://dharmstm.github.io/writeup/sitemap.xml
```

After publishing with authorization, verify that [sitemap.xml](https://dharmstm.github.io/writeup/sitemap.xml) returns the generated XML and submit that URL to the verified property in Google Search Console. The origin repository was not changed. A local Apache server does not automatically route missing URLs to GitHub Pages’ [404.html](./404.html).

## Implementation and credits

- [Generator](./scripts/generate-pages.js), [layout and metadata](./scripts/layout.js), [shared paths and inventory](./scripts/site.js), [reader markup](./scripts/reader.js), [index feeds](./scripts/generate-sitemap.js) and [validator](./scripts/validate-links.js).
- [Styles](./assets/css/) and [browser modules](./assets/js/) are local. The build joins theme, main, components and responsive styles into a single generated site.css. Edit the sources and rebuild; reader.css loads only on articles. [Inter](./assets/fonts/LICENSE.txt) and [Lucide](./assets/icons/LICENSE.txt) are hosted locally.
- [PDF.js 4.10.38](./assets/vendor/pdfjs/LICENSE) from pdfjs-dist. The matching build and worker modules use .js filenames to avoid .mjs MIME issues on static servers. Keep the pair in sync, along with standard fonts and their license files, on updates.
- The author-supplied 160×160 portrait is preserved as a lossless [logo](./assets/images/branding/logo.webp). Larger app icons are resampled from this original. [Illustration provenance and prompts](./docs/artwork.md).
