# Siddhi Softwares: website (frontend)

Static website: plain HTML, CSS and JavaScript. No framework and no build step is needed to run it.
All enquiries (contact / quotation form, job applications, chatbot leads, demo bookings) are sent to the
**Task Tracker** server.

## Run locally
```
npm start            # http://localhost:4000  (PORT=5000 npm start to change the port)
```
Any static host works too (Vercel, GitHub Pages, Apache/cPanel). `vercel.json`, `.htaccess` and `.nojekyll` hold the
cache and redirect rules for those hosts.

## Folder structure
```
index.html, list.html, detail.html, contact.html, schedule.html   Entry pages. Content is rendered by assets/app.js
404.html                                                           Generated (seo/build-seo.js)
<service-slug>/index.html, blog/**                                 Generated static SEO landing pages and articles
assets/
  style.css (main, theme variables at the top), hero.css, seo-pages.css
  app.js (pages, sections, SEO tags), hero.js, chatbot.js, schedule.js, tasktracker.js (Task Tracker client),
  transport-showcase.js + card-graphics.js (extra demo-content blocks), seo-pages.js (menu for static pages)
  demo-data.js (site content used when no backend is configured; large generated file, do not hand-edit)
  img/, clients/, tech/, videos/, logo.png, favicon.png
config.js       Task Tracker URL and optional backend address
seo-config.js   Production URL, business details, GA4 / Search Console IDs
seo/            Text of the generated SEO pages and blog articles, plus build-seo.js, validate.js, bump-version.js
SEO-GUIDE.md    SEO notes
server.js   Tiny local static server
```

## Where the data goes
`assets/tasktracker.js` is the only code that sends data out. It POSTs to `TASK_TRACKER_URL` (`config.js`):

| Form | Endpoint (relative to `TASK_TRACKER_URL`) |
|---|---|
| Contact / Quotation, chatbot | `POST /leads` |
| Job application | `POST /applications` |
| Schedule a demo | `POST /demos` (booked slots are read from `GET /booked-slots`) |

Every submission carries a stable `id`, so a retry after a network error never creates a duplicate. The hidden
`website` field is a honeypot against bots. To point the site at another Task Tracker, change only `TASK_TRACKER_URL`.

`API_BASE` in `config.js` is optional and empty by default. Only set it if a separate backend/admin panel exists;
leads are then sent to that backend instead and it must forward them to Task Tracker.

## Everyday tasks
- **Change content / text:** the home, list and detail pages read `assets/demo-data.js`; static SEO pages come from `seo/`.
- **Change colours / fonts:** variables at the top of `assets/style.css`.
- **Demo availability** (days, hours, break): `SCH` at the top of `assets/schedule.js`.
- **Regenerate SEO pages, sitemap, robots, 404:** `npm run seo` (builds, then validates titles, canonicals, JSON-LD, links, sitemap).
- **Release:** after editing anything in `assets/` or `config/`, run `npm run bump`. It raises the `?v=` cache-busting number on
  every page and rebuilds the generated pages.

## Notes
- Code is formatted with Prettier (`.prettierrc`); `.editorconfig` is included.
- Canonical URLs always use the production domain from `seo-config.js`; any other address (localhost, preview) is automatically `noindex`.
- Optional MP4 files for the video cards go in `assets/videos/` (see the README there). Without them the YouTube player is used.
