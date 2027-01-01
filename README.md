# Brooklyn Pizza Index

Static site plus one small Vercel function. Shop data lives in `public/data.js`; the build sharpens map pins.

- `public/index.html`, `app.js`, `map.css`: map, list and shop details (`/#shop-name` links to a shop)
- `public/calculator.html`, `public/directory.html`
- Map: Google Maps with our own pins. Ratings: Google's Places UI Kit box, shown for shops with a `placeId`, in the shop panel, the list and the map's phone cards. Each box is one request, so list ratings load only for rows that stay on screen, and are kept for the visit. Both use the browser key in `public/app.js`, which is public by design. In Google Cloud it is locked to our web addresses (add a new domain there first) and capped at 320 map loads a day (inside the free tier) and 960 ratings boxes a day (at most about $20 a month). Store place IDs only, never ratings.
- `api/report.js`: "Wrong price?" reports, saved to the private Blob store `pizza-price-reports`. Nothing changes on the site until someone edits `public/data.js`.

To mark a favorite, add `"pick":"One line on why"` to a shop in `public/data.js`. The "Worth it picks" filter appears once there is at least one.

## Pages and search

`npm run build` copies `public/` to `dist/` and runs `pages.js`, which writes one page per shop (`/shops/table-87`), one per neighborhood with two or more shops, `/best-value-pizza-brooklyn`, `/privacy`, `sitemap.xml` and `robots.txt`, all from `public/data.js`. Update `window.CHECKED` in that file whenever you recheck prices. Shops with no price at all get a page marked noindex until they have one. `public/ga.js` loads Google Analytics on bkpizzaindex.com only.
