# Siddhi Softwares: FRONTEND (static HTML / CSS / JS)
No build step. Pages: index.html, list.html?t=service, detail.html?t=post&s=slug, contact.html.
- Backend address: config.js (API_BASE). Empty = demo content from assets/demo-data.js.
- Look and colours: assets/style.css (variables at the top). Layout/sections: assets/app.js.
- Preview: `node server.js` (http://localhost:4000) or upload the folder to any static hosting.
- Chatbot: assets/chatbot.js (answers from site content; every chat is saved to the backend and shown in Admin > Chat sheets).
- Images used by demo content are in assets/ (clients, img, tech). Uploaded images from admin come from the backend.
- demo-data.js is generated from ../backend/seed.js:
  node -e "const d=require('../backend/seed');require('fs').writeFileSync('assets/demo-data.js','window.DEMO='+JSON.stringify({settings:d.settings,items:d.items})+';')"

## v3 additions (all editable from Admin)
- Products section (Admin > Products): title, short text, icon key (code, web, app, truck, billing, school, iot, chat) or upload your own image.
- Hero slider (Admin > Hero slider): add 1 to 3 or more slides. Each slide = image, or a video (MP4/WebM upload up to 50 MB, or paste a link). Auto-plays, muted, loops.
- Moving technology strip (Admin > Technologies): logo + name. Add Java, Node.js, CSS, HTML, OS etc.
- Moving client logos and "Work delivered for companies" (Admin > Clients): logo + name + what you built. Logos show without any white box.
- Floating buttons: WhatsApp, Email and the Siddhi logo (chatbot). Email = Admin > Settings > Brand and contact. Icons can be replaced in Settings > Homepage sections and floating buttons.
- Tip: upload client / technology logos as PNG with transparent background (or WebP) so no white box shows.

## v6
- Menu is capital letters; only one dropdown stays open at a time (click or hover); click outside / Esc closes it.
- Hero (v7): large slider panel (about 1480x730 on desktop). Only the headline and one button sit on the panel; the badge, coloured line, paragraph and 'See plans & pricing' button were removed. The hero title (Admin > Settings > Hero headline) is centred on the panel. Slides: Admin > Hero slider (image only needed; title/text of a slide are no longer shown).
- Products now show a cover image on the card. Add/edit in Admin > Products (Main image + content + FAQs).

## v9
- SEO fields from Admin are now applied on the pages: meta description, keywords, canonical, noindex, Open Graph / Twitter tags, Search Console / Bing codes, Organization JSON-LD, Google Analytics and custom head code (GA and custom code are skipped on localhost).
- The site always fetches fresh data from the backend (no 15 s cache). If the backend is not running on localhost, a red bar tells you instead of silently showing demo content.

## v10
- New hero: "Choose your business" solution picker (assets/app.js, `HX` list at the top of the hero code). Edit business names, sample numbers and benefit lines there. It auto-plays every 5 s, pauses on hover, and links to the matching product. The old image slider is no longer shown on the home page.
- Lighter type (300/400 weights) and Deloitte-style white cards: short title, 3-line description, tag line, image at the bottom. Long descriptions are auto-trimmed in app.js (`cut`).

## v16
- 22 new blog posts in demo-data.js (one per product and case study), each with an FAQ, SEO fields and a related product/case-study link. With the backend running, these come from /api/public; demo-data.js is the no-backend fallback.

## v17
- Creative Infosys-style SVG images in `assets/img/creative/`: 19 product images, 3 case-study images and a stylized `Siddhi` hero wordmark. The hero shows the wordmark image when `heroWordImage` is set in Admin > Settings; clear it to fall back to text.

## v18
- 15 supplied tech PNGs in `assets/img/user-tech/` are used as product cover images. The hero now uses `assets/img/creative/glossy-orange-siddhi-wordmark.png`. Asset URLs use `?v=18` for cache busting.

## v19
- Long, point-wise descriptions for every product and all 7 Industries, matching the Mobile App Development format. The hero "Siddhi" wordmark is now smaller and sits beside the Siddhi Softwares logo. Asset URLs use `?v=19` for cache busting.

## v20
- Labels, list headings, contact forms, section visibility and the chatbot are all driven by admin settings. See backend README for the full key list. The frontend keeps safe defaults in code so static/demo mode still looks complete.
- The chatbot reads `chatText`, `chatKB` and `chatShow` from `window.SITE_DB.settings` and refreshes on the `sitedata` event; no code edit is needed to change its name, answers or quick replies.
- Hidden homepage sections use the `hidden` attribute plus `[hidden]{display:none!important}` in `style.css`.
- All script/style tags use `?v=20` so browsers pick up the new files.

## v21
- The hero wordmark now uses the single-colour orange logo at `assets/img/siddhi-orange-wordmark.png` instead of the older two-colour `glossy-orange-siddhi-wordmark.png`. Both the backend seed and the server migration set `heroWordImage` to the new file; Admin > Settings can still override it.
- The Ready solutions section has its own `showSolutions` checkbox in Admin > Settings, unchecked by default.

## v31
- Official links added: Instagram, Facebook, YouTube (footer buttons + Organization schema), phone +91 9039065247, email support@siddhisoftwares.com. All editable in Admin > Settings > Social and trust / Brand and contact. Existing databases get these values once on first start; later edits in Admin are kept.
- Faster and safer loading: first-paint loader, 8 s backend timeout (falls back to demo content), demo-data.js is loaded only when the backend is unreachable, images below the top of the page load lazily, a render error shows a Reload button instead of a blank page.
- Responsive fixes for small phones (320 px+), tablets and laptops: no sideways scrolling, mobile menu scrolls and opens dropdowns inline, "Quotation" moved into the mobile menu, footer links stack on phones.
- Logo, favicon and hero wordmark compressed (about 1.2 MB less per visit), no visible change.

## v36: landing pages instead of long product blogs
- The 4 products (Transport Industry, Power Sector, Educational Sector, Hotel Booking Engines) now open as landing pages: hero with image and floating chips, 4-step workflow, laptop dashboard (numbers count up, chart draws), "Our Industry Solutions" cards, "See It in Action" video banner, then FAQs. All with scroll motion; motion is switched off for visitors who prefer reduced motion.
- Thumbnails / hero images: `assets/img/landing/transport.jpg, power.jpg, education.jpg, hotel.jpg` (or change from Admin > Products > Main image). The hotel thumbnail is currently the hospital photo, replace it.
- Video: Admin > Products > edit > "LANDING PAGE VIDEO" (upload MP4/WebM or paste a link, YouTube works). Every Watch Video / play button opens it in a pop-up. Empty = "Video coming soon" pop-up.
- The old long text is still saved in "Content (HTML)" but is not shown on these pages.
- Home "Products" section and the Products list page use the same new cards plus a "View all products" button.
- Code: `landing()`, `lcard()` and `wireLanding()` in app.js; styles at the end of style.css (`.lp-*`); data in `../backend/landing-v36.js`.

## v50: one landing design for every page
- All pages (products, services, solutions, industries, case studies, blog posts, jobs, About, locations, list pages, Contact, Schedule) now use the Transport-Industry landing design: hero with photo and floating chips, 4-step cards, laptop dashboard, cards, "Ready to start" banner. Code: `landing()` + `derive()` in app.js (service/industry/solution steps and chips are read from the existing page content automatically; product/case-study fields from Admin still win).
- Images: all "creative" SVG covers and the old tech PNGs were removed. Real photos were cropped to 16:10 into `assets/img/p/`. `backend/images-v50.js` maps them to every item (Admin-uploaded images are kept).
- Fonts: only Plus Jakarta Sans (light uppercase headings; the header menu, buttons and labels use the "PRODUCT" label style). Teko / Caladea / Outfit removed.
- New footer (contact cards, social icon buttons, moving words band). Careers section removed from the Home page (menu and footer links stay). The sliding light beam and scroll line in the hero were removed.
- Cache version is `?v=50`.

## v51: everything controlled from the backend
- Labels that were still in code (Call us / Email us / Visit us, Learn more, contact + schedule headings, chips and every text of the Schedule a Demo calendar) now come from Admin > Settings > "Website labels" (`siteText`). Missing keys fall back to the built-in English text.
- Schedule a Demo availability (demo length, weekdays, working hours, break, days ahead, minimum notice, time-zone list) comes from Admin > Settings > "Schedule a Demo". `assets/schedule.js` keeps defaults only as a safety net.
- Contact page and Schedule page pictures: Admin > Settings > Schedule section (`contactImage`, `scheduleImage`).
- Cache version is `?v=51`.

## v61
- Home page: the Insights (blog) section was removed; Case studies now sits in its place (after About, before FAQ). Blog posts are still reachable from the menu/footer and the Blog list page.
- 40+ labels that were hard-coded (section kickers like "Products / Services / Case studies", landing-page headings, "Schedule a Demo", "Watch Video", "Video coming soon" etc.) are now lines in Admin > Settings > Website labels. New settings: `subService` (services sub-text) and `ctaDemo` (bottom band 2nd button).
- Cache version is `?v=61`.

## v62
- Fixed: long page titles (for example "IOT APPLICATION DEVELOPMENTS") no longer break in the middle of a word on service/product/solution pages; hero title size scales with the screen.
- Tested in a real browser (Chromium) at 375 / 768 / 1440 px: all list and detail pages, contact form, chatbot, Schedule a Demo booking, header dropdowns, hero picker, mobile menu, Admin login and every Admin tab. No JS errors, no broken images, no sideways scrolling.
- Cache version is `?v=62`.

## v75: text content for Products and empty pages
- `backend/content-v75.js` writes text in the same format as the IT Consultancy page (lead line, chips, 4 cards, "How we work" steps) for the 4 Products (Transport Industry, Power Sector, Educational Sector, Hotel Booking Engines), the Energy And Power and Healthcare And Clinics industries, the 5 job pages, the Bilaspur location page and the Privacy Policy (stays unpublished).
- It runs once (flag `content75` in db.json); later Admin edits are kept. Old long text of replaced pages is saved in `backend/data/body-backup-v75.json`.
- `assets/demo-data.js` was regenerated so the no-backend demo shows the same text.

## v76: medium-length text for Services, Industries and Insights
- `backend/content-v76.js` adds sections (nothing is removed) to 7 thin Services (IoT, Offline, Hosting, Cloud, Bulk SMS, SaaS, Offshore), all 7 Industries ("Who we work with" + "Problems we solve" + a link to the matching product) and 37 short Insights (2 extra sections + a "Read next" link; the 12 short `-guide` posts get 1).
- Runs once (flag `content76` in db.json); later Admin edits are kept. `assets/demo-data.js` was regenerated.
- Hosting, Cloud and Bulk SMS services are still unpublished (Admin > Services > Published) - their text is ready.

## v94: "See iTrans at work" on the transport pages
- Transport Industry product and the iTrans solution page now show: Freight Payment Voucher screenshot + text, Daily Dispatch & Chalan Entry screenshot + text, and a dashboard with graphs (trips, load mix, top routes, freight billed vs paid) with text beside it, then a 4-step "weighbridge to payment" list.
- Code: `backend/content-v77.js` (runs once, flag `content77`; edit the text in Admin afterwards). Screenshots: `assets/img/transport/`. Styles: `.tx-*` at the end of style.css. Dashboard figures are sample data (labelled on the page).
- Cache version is `?v=94`.

## v95: pictures on Service and Solution cards
- iTrans "Services included in iTrans": Freight management (voucher screen), Customised design (dispatch entry screen), Multi-user and multi-branch and Customer support (dashboard-style graphics).
- Every other card grid on Service and Solution pages has a small dashboard graphic on top of each card. Code: `backend/content-v78.js` (runs once, flag `content78`); styles `.tx-thumb` at the end of style.css. Cache version is `?v=95`.

## v96: Schedule a Demo page
- Left panel (date step) now has written content: what happens in the demo, who should join, what to keep ready, and a free/no-obligation note. All lines are labels (`schedAboutH, schedA1-3, schedWhoH, schedWho, schedReadyH, schedR1-2, schedFree`) so they can be changed from Admin > Settings > Website labels; defaults are in `assets/schedule.js`. Cache version is `?v=96`.

## v98: lighter and faster
- Removed unused files: 2 hero wave images, 6 old industry photos (`p/ind-*.jpg`, replaced by `ind2-*`), `sol2-booking.jpg`. Pointers in `backend/images-v50.js` / `industries-v51.js` now use `ind2-*`.
- All photos recompressed (same file names, max 1400 px wide, YouTube thumbnails 960 px). About 4 MB smaller.
- Google Fonts request trimmed to the fonts the site really uses (Caladea 700, DM Sans, Noto Sans Devanagari, Plus Jakarta Sans). Fonts chosen in Admin > Fonts still load on demand.
- `content-v77/78.js` load only on `detail.html`.
- Both servers send gzip (backend `/api/public` about 500 KB -> about 90 KB, 5 s memo); frontend preview server caches images for a week. `.htaccess` added for Apache/cPanel hosting (gzip + browser cache). On nginx enable `gzip on;` and `expires 30d;` for images.
- Cache version is `?v=98`.

## v99: no backend needed, leads go straight to Task Tracker
- The old Node backend is not used any more (`config.js`: `API_BASE` is empty, content comes from `assets/demo-data.js`). Contact form, chatbot enquiries and Schedule-a-Demo bookings are POSTed to `/api/lead` (`LEAD_URL` in `config.js`), a tiny server-side proxy that adds the Task Tracker key and forwards to `https://tasktracker.softwaresiddhi.com/api/integrations/siddhi/leads`. The key never reaches the browser.
- Sources sent: `contact form`, `chatbot`, `schedule demo` (demo = `type: demo` with `meeting_start/end` in UTC and `customer_timezone`). Duplicates (200 + `duplicate`) count as success; a 5xx is retried once with the same `external_id`.
- Pick ONE hosting route (key = env var `TASKTRACKER_API_KEY`, never put it in a file you upload to a public repo):
  - **Vercel**: import this folder; `api/lead.js` becomes `/api/lead`. Project Settings > Environment Variables > `TASKTRACKER_API_KEY`.
  - **Netlify**: `netlify.toml` + `netlify/functions/lead.js` are ready. Site settings > Environment variables > `TASKTRACKER_API_KEY`.
  - **cPanel / any PHP host**: upload the folder; `.htaccess` maps `/api/lead` to `api/lead.php`. Copy `api/config.sample.php` to `api/config.php` and paste the key.
- Local test: `TASKTRACKER_API_KEY=... node server.js`.
- Known change: there is no shared "already booked" list any more, so two visitors can pick the same slot; the Task Tracker side sees both meetings. No confirmation e-mail is sent by the website (the old backend did that).

## v99 responsive fixes
- 320px: "How Siddhi Softwares helps you" tabs wrap (no clipped pills); footer "Verify certificate" box fits the screen with side padding.
- Tablet (<1060px): hero quadrant stat blocks are hidden so they no longer overlap "Tap to explore".

## v100
- If `config.js` has no `LEAD_URL` (old or cached file), the site now defaults to `/api/lead` instead of showing "Demo mode". Cache version `?v=100`.

## v102
- Schedule page: left/right panels can shrink (no clipped text on 320-420px). Tabs text smaller, active tab black.
- Speed: demo content is preloaded in parallel with app.js; `vercel.json` / `netlify.toml` add long browser caching for images, CSS and JS.

## v103: leads reach Task Tracker (fix)
- Contact/Quotation form, chatbot and Schedule a Demo now send through `window.sendLead()` (in `config.js`): first `/api/lead` (proxy), and if that fails and `TRACKER_KEY` is set in `config.js`, straight to Task Tracker.
- Local test: copy `.env.example` to `.env`, paste the key, run `node server.js`, open http://localhost:4000. The terminal prints a warning if the key is missing (missing key = "Could not send" / "booking server had a problem").
- Real status of every failed send is logged in the browser Console as `[lead] ...`.
- Cache version `?v=103`.

## v104
- `/api/lead` now has a health check: open https://YOUR-SITE/api/lead in the browser. It shows keySet true/false (never the key). POST errors now say why (missing key / Tracker rejected key / cannot reach Tracker) and the browser Console prints `[lead] server said: ...`.
- Key lookup accepts TASKTRACKER_API_KEY (also TASK_TRACKER_API_KEY, TRACKER_KEY) and ignores stray quotes/spaces.
- Cache version `?v=104`.

## v105: direct Task Tracker integration (GitHub Pages, no backend) - TESTING ONLY
- Files: `tracker-config.js` (URL + API key, the ONLY place for the key), `assets/tracker.js` (logic). Loaded on every page before `app.js`. `config.js` now has `LEAD_URL:''` (no proxy).
- Contact/Quotation form -> `source: contact form`; chatbot -> `source: chatbot` (only after the visitor confirms name + phone, never for greetings); Schedule a Demo -> `type: demo` with `meeting_start/meeting_end` in UTC (`toISOString()`, the booked time is unchanged) and `customer_timezone` (`Asia/Calcutta` is sent as `Asia/Kolkata`).
- One stable `external_id` per submission (same content within 15 min reuses it), a send already in progress is never repeated, buttons are disabled while sending.
- 200/201 = success (also `duplicate:true`); 400 = not retried; 401 = logged as a configuration error (key never printed); 429 = one retry after 60 s; 5xx / network = one retry with the same payload. Nothing sensitive is written to the console.
- SECURITY: on GitHub Pages `tracker-config.js` is public. Anyone can read the key and create fake leads. Use only for testing. For production use a backend/serverless proxy (`api/lead.js`, `netlify/functions/lead.js` or `api/lead.php` are still in the project: set `LEAD_URL` back to `/api/lead`), rotate the key, and remove it from Git history. Task Tracker must allow CORS (header `X-API-Key`) for your site's domain.
- Cache version `?v=105`.

## v106: frontend only (no backend files)
- Removed: `api/`, `netlify/`, `netlify.toml`, the proxy in `server.js`, PHP rules in `.htaccess`. The old `backend/` folder is not part of this package.
- Enquiries (Contact/Quotation form, chatbot, Schedule a Demo) go straight from the browser to Task Tracker (`tracker-config.js` + `assets/tracker.js`). Nothing else is called.
- `tracker-config.js` holds the API key for TESTING. It is public on GitHub Pages: rotate it and move to a secure proxy before production.
- Local test: `node server.js` -> http://localhost:4000 (or just upload the folder to GitHub Pages).

## v108: leads go to Google Sheets
- Task Tracker integration and its API key are removed. See `google-apps-script/SETUP.md`; paste the Web App URL in `sheet-config.js`. Older notes above about Task Tracker no longer apply.

## v120: SEO
See SEO-GUIDE.md. Landing pages, blog, sitemap, robots, 404 are generated by `node seo/build-seo.js`; SEO settings live in `seo-config.js`; non-production addresses are noindex automatically.
