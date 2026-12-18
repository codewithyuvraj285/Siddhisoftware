# Siddhi Softwares: SEO guide (v120)

## How it works
- `config/seo.js` is the single place for SEO settings: production URL, business details, GA4 ID, Search Console code.
- Any address other than siddhisoftwares.com / www (GitHub Pages, localhost, previews) is automatically `noindex,nofollow`. Canonical, Open Graph, schema and sitemap URLs always point to https://siddhisoftwares.com.
- `scripts/build-seo.js` (page text in `content/`) builds 10 landing pages, a blog hub with 6 articles, `404.html`, `sitemap.xml` and `robots.txt` as plain HTML (no JavaScript needed to read them). After editing content or adding admin items run:
  `cd frontend && node scripts/build-seo.js && node scripts/validate.js`   (or `npm run seo`)
- All links in generated pages are relative, so they work on a GitHub Pages sub-path and on the final domain.

## Keyword to page map (one primary keyword per page; no search volumes are claimed, check them in Google Search Console / Keyword Planner)
| Page | Primary | Secondary |
|---|---|---|
| / | software development company in Bilaspur Chhattisgarh | custom software, website and app development |
| /software-company-bilaspur/ | software company in Bilaspur | IT company in Bilaspur, software development services Bilaspur |
| /software-development-company-chhattisgarh/ | software development company in Chhattisgarh | custom software Chhattisgarh, IT company Chhattisgarh |
| /software-company-raipur/ | software company in Raipur (service area) | software development services Raipur, website development Raipur |
| /transport-management-software/ | transport management software | transport management system, fleet management software, logistics management software, transport billing software, transport software in Chhattisgarh |
| /school-management-software/ | school management software | school ERP software, school fee management software, school attendance management system |
| /hospital-management-software/ | hospital management software | hospital ERP software, patient management system |
| /clinic-management-software/ | clinic management software | clinic software, patient appointment software |
| /custom-software-development/ | custom software development company | custom application development, software development services |
| /website-development/ | website development company in Bilaspur | web development company in Chhattisgarh, custom website development, e-commerce website development |
| /mobile-app-development/ | Android app development | mobile app development company in Bilaspur |
Existing product pages (detail.html?t=product&s=for-transport-industries etc.) stay; they target "industry solution" wording and link to the new pages to avoid cannibalisation.

## Schema (JSON-LD)
ProfessionalService (one @id, same on all pages) + WebSite on home; Service + BreadcrumbList on landing pages and service/solution/product pages; Article + BreadcrumbList on blog and case studies. FAQPage is NOT used: Google shows FAQ rich results only for government and health sites, so FAQs stay as visible content. No rating, review count, geo or opening hours are output (see "To confirm" below).

## Deploy and test on GitHub Pages
```
git checkout -b seo-v120
git add -A && git commit -m "SEO: landing pages, blog, schema, sitemap, noindex on test site"
git push origin seo-v120      # test the branch, then merge to main
```
Settings > Pages > deploy from the branch/folder that contains these files (the frontend folder content must be the site root). `.nojekyll` is included. Do NOT add a CNAME file until go-live. GitHub Pages test site = noindex automatically.

## Go live on https://siddhisoftwares.com
1. Upload the frontend folder content to the domain root (keep `.htaccess` for Apache/cPanel: it forces https + non-www). On Vercel/Netlify set the domain redirect www -> apex in the dashboard.
2. Set `PROD_API` in `config/site.js` to the backend address.
3. Open https://siddhisoftwares.com/robots.txt and /sitemap.xml and check they load.
4. Search Console: add the property, paste the verification code in `config/seo.js` (`GSC_VERIFY`) or Admin > Settings, submit https://siddhisoftwares.com/sitemap.xml.
5. GA4: put the ID (G-XXXXXXXXXX) in `GA4_ID`. It loads only on the live domain, with Google signals and ad personalisation off. Add a cookie/consent notice if your privacy policy requires it.
6. If you move from GitHub Pages: keep the same URL structure, then add the CNAME file.

## To confirm by you
- Address and postal code come from your existing Admin settings. Confirm they are exact. Set `useGeo` / `useHours` in `config/seo.js` to true only after confirming coordinates and opening hours.
- Create/verify the Google Business Profile with the same name, phone and address, then add its link to `sameAs`. No Google Maps embed was added (only after the exact pin is confirmed).
- Page text is written from your existing product facts. Read each page once and remove anything you do not offer (especially hospital software scope).
- Backend `/sitemap.xml` and `/robots.txt` belong to the API domain: do not submit them to Google.
- Admin-added items are not in sitemap.xml until you rebuild it (or later replace it with a dynamic one).
