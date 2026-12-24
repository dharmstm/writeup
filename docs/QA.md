# Local test results

On 24 December 2026, the following checks passed against local files on Windows.

- Node.js 22.16.0 ran `node scripts/validate-links.js` successfully for 14 indexable pages, the 404 page, 11 PDFs, internal links, fragments, metadata, assets and feed membership.
- In headless Edge, opening the library in two tabs and bookmarking a different card in each left both visible in the first tab's Bookmarks view.
- Searching for “Boiler” showed one card. The reset control was then exercised.
- Each of the 11 article readers rendered page 1, advanced to page 2 and returned to page 1 after entering 0.

Playwright served local files through request interception under `/writeup/`. These checks exclude production hosting, other browsers and the remaining pages of each PDF.
