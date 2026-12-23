# Siddhi Softwares website

Static site (HTML, CSS, JavaScript). No build step and no backend of its own.

## Folders
- `*.html` - main pages (home, list, detail, contact, schedule, 404)
- `<service-name>/index.html` - SEO landing pages
- `blog/` - articles
- `assets/css/` - styles
- `assets/js/` - scripts; `content.js` holds the text of the dynamic pages
- `assets/img/` - `brand`, `photos`, `clients`, `tech`, `thumbs`, `transport`
- `config.js` - Task Tracker address (all forms post there)
- `seo-config.js` - domain, analytics and business details
- `.htaccess`, `robots.txt`, `sitemap.xml` - hosting and search files

## Publishing
Upload the whole folder to the web root. After changing CSS or JS, raise the `?v=` number.
