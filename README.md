# Brooklyn Pizza Index

Static site plus one small Vercel function. Shop data lives in `public/data.js`; the build sharpens map pins.

- `public/index.html`, `app.js`, `map.css`: map, list and shop details (`/#shop-id` links to a specific shop location)
- `public/calculator.html`, `public/directory.html`
- Map: Google Maps with our own pins. Ratings: Google's Places UI Kit box, shown for shops with a `placeId`, in the shop panel, the list and the map's phone cards. Each box is one request, so list ratings load only for rows that stay on screen, and are kept for the visit. Both use the browser key in `public/app.js`, which is public by design. In Google Cloud it is locked to our web addresses (add a new domain there first) and capped at 320 map loads a day (inside the free tier) and 960 ratings boxes a day (at most about $20 a month). Store place IDs only, never ratings.
- `api/report.js`: "Wrong price?" reports, saved to the private Blob store `pizza-price-reports`. Nothing changes on the site until someone edits `public/data.js`.

To mark a favorite, add `"pick":"One line on why"` to a shop in `public/data.js`. The "Worth it picks" filter appears once there is at least one.

## Pages and search

`npm run build` copies `public/` to `dist/` and runs `pages.js`, which writes one page per shop (`/shops/table-87`), one per neighborhood with two or more shops, `/best-value-pizza-brooklyn`, `/privacy`, `sitemap.xml` and `robots.txt`, all from `public/data.js`. Update `window.CHECKED` in that file whenever you recheck prices. Shops with no price at all get a page marked noindex until they have one. `public/ga.js` loads Google Analytics on bkpizzaindex.com only.

## Stable restaurant and location identifiers

Every entry in `public/data.js` has an explicit `id` (permanent public URL slug), `locationId` (permanent location-specific research identifier), and `brandId` (shared brand identifier). Existing public URLs and map hashes retain their original IDs. For a new branch, choose a unique location-specific ID such as `table-87-gowanus-473-3rd-ave` (example identifier only; verify actual branch details separately). Reuse the appropriate brandId across locations. Never recompute IDs from names or addresses during builds, even if display names or address formatting change. Different physical locations need different IDs and locationIds. If a location is renamed, retain its identifiers and public URL; if intentionally changing a URL, add a permanent redirect and preserve the old hash where relevant. The build fails on missing, malformed or duplicate location/URL identifiers. Price reports and data exports include location identity.

The generated sitemap lists canonical, indexable URLs and omits lastmod until actual per-page significant modification dates are tracked. The dataset snapshot date is not a reliable lastmod for every page. Submit https://bkpizzaindex.com/sitemap.xml in Google Search Console.
