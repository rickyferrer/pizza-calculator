# Brooklyn Pizza Index

Static site plus one small Vercel function. Shop data lives in `public/data.js`; the build sharpens map pins.

- `public/index.html`, `app.js`, `map.css`: map, list and shop details (`/#shop-name` links to a shop)
- `public/calculator.html`, `public/directory.html`
- Map: Google Maps with our own pins. Ratings: Google's Places UI Kit box, shown for shops with a `placeId`. Both use the browser key in `public/app.js`, which is public by design. In Google Cloud it is locked to our web addresses (add a new domain there first) and capped at 320 map loads and 320 ratings boxes a day, inside the free tier. Store place IDs only, never ratings.
- `api/report.js`: "Wrong price?" reports, saved to the private Blob store `pizza-price-reports`. Nothing changes on the site until someone edits `public/data.js`.

To mark a favorite, add `"pick":"One line on why"` to a shop in `public/data.js`. The "Worth it picks" filter appears once there is at least one.
