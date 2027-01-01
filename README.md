# Brooklyn Pizza Index

Static site plus one small Vercel function. Shop data lives in `public/data.js`; the build sharpens map pins.

- `public/index.html`, `app.js`, `map.css`: map, list and shop details (`/#shop-name` links to a shop)
- `public/calculator.html`, `public/directory.html`
- `api/place.js`: live Google rating, hours and phone for one shop at a time. Set `GOOGLE_PLACES_API_KEY` in Vercel to turn it on. Never save what it returns: Google's terms allow storing place IDs only.
- `api/report.js`: "Wrong price?" reports, saved to the private Blob store `pizza-price-reports`. Nothing changes on the site until someone edits `public/data.js`.

To mark a favorite, add `"pick":"One line on why"` to a shop in `public/data.js`. The "Worth it picks" filter appears once there is at least one.
