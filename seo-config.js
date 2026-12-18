/* Siddhi Softwares: ONE place for all SEO settings.
   Used by the browser (window.SEO) and by the static page builder (node seo/build-seo.js).
   - PROD_URL is the only address ever written into canonical, Open Graph, sitemap and schema URLs.
   - A site opened on any other address (GitHub Pages test, localhost, preview) is automatically set to noindex,nofollow.
   Change only the values marked "EDIT" below. */
(function (root) {
  var SEO = {
    PROD_URL: 'https://siddhisoftwares.com' /* EDIT only if the final domain changes */,
    PROD_HOSTS: ['siddhisoftwares.com', 'www.siddhisoftwares.com'],
    /* Add these after you create the accounts (leave empty until then; nothing is loaded while empty).
     GA4 ID looks like G-XXXXXXXXXX, Search Console code is the content value of the google-site-verification tag.
     They can also be set from Admin > Settings > SEO (gaId, gscVerify). */
    GA4_ID: '',
    GSC_VERIFY: '',
    BUSINESS: {
      name: 'Siddhi Softwares',
      legalType: 'ProfessionalService',
      phone: '+919039065247',
      phoneDisplay: '+91 90390 65247',
      email: 'support@siddhisoftwares.com',
      logo: '/assets/logo.png',
      address: {
        street: 'Office # 17, 1st Floor, Nagar Nigam Commercial Complex, Rajkishore Nagar Chowk',
        locality: 'Bilaspur',
        region: 'Chhattisgarh',
        postal: '495006',
        country: 'IN'
      },
      sameAs: [
        'https://www.facebook.com/profile.php?id=61596450758800',
        'https://www.instagram.com/siddhisoftwareofficial/',
        'https://www.youtube.com/@Siddhisof',
        'https://www.linkedin.com/in/siddhi-softwares-2b77868b/',
        'https://twitter.com/SoftwaresS73292'
      ],
      /* Switch to true ONLY after you have confirmed the exact values (they are then added to the schema). */
      useGeo: false,
      geo: { lat: '', lng: '' },
      useHours: false,
      hours: 'Mo-Sa 10:00-19:00'
    },
    /* Real office = Bilaspur. The other places are SERVICE AREAS, never described as offices. */
    AREAS: ['Bilaspur', 'Raipur', 'Durg', 'Bhilai', 'Korba', 'Raigarh'],
    STATE: 'Chhattisgarh',
    HOME: {
      title: 'Siddhi Softwares | Software Development Company in Bilaspur, Chhattisgarh',
      desc: 'Siddhi Softwares provides custom software development, transport management software, school management software, hospital management solutions, website development and mobile application development services in Bilaspur, Raipur and across Chhattisgarh.'
    }
  };
  SEO.host = function (h) {
    return String(h || '')
      .toLowerCase()
      .replace(/:\d+$/, '');
  };
  SEO.isProd = function (h) {
    return SEO.PROD_HOSTS.indexOf(SEO.host(h)) > -1;
  };
  SEO.abs = function (u) {
    return !u ? '' : /^(https?:)?\/\//.test(u) ? u : SEO.PROD_URL + '/' + String(u).replace(/^\//, '');
  };
  SEO.orgId = function () {
    return SEO.PROD_URL + '/#organization';
  };
  SEO.areaServed = function () {
    return SEO.AREAS.map(function (c) {
      return { '@type': 'City', name: c };
    }).concat([{ '@type': 'AdministrativeArea', name: SEO.STATE }]);
  };
  /* The business entity (ProfessionalService). Verified details only: no rating, no review count, no invented coordinates or hours. */
  SEO.entity = function (extra) {
    var b = SEO.BUSINESS,
      o = {
        '@context': 'https://schema.org',
        '@type': b.legalType,
        '@id': SEO.orgId(),
        name: b.name,
        url: SEO.PROD_URL + '/',
        logo: SEO.abs(b.logo),
        image: SEO.abs(b.logo),
        telephone: b.phone,
        email: b.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: b.address.street,
          addressLocality: b.address.locality,
          addressRegion: b.address.region,
          postalCode: b.address.postal,
          addressCountry: b.address.country
        },
        areaServed: SEO.areaServed(),
        sameAs: b.sameAs
      };
    if (b.useGeo && b.geo.lat && b.geo.lng)
      o.geo = { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng };
    if (b.useHours && b.hours) o.openingHours = b.hours;
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  };
  SEO.website = function () {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': SEO.PROD_URL + '/#website',
      url: SEO.PROD_URL + '/',
      name: SEO.BUSINESS.name,
      inLanguage: 'en-IN',
      publisher: { '@id': SEO.orgId() }
    };
  };
  SEO.breadcrumb = function (items) {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map(function (a, i) {
        return { '@type': 'ListItem', position: i + 1, name: a[0], item: a[1] };
      })
    };
  };
  /* Browser only: keep every non-production address out of Google. */
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    SEO.live = SEO.isProd(location.hostname);
    if (!SEO.live) {
      var m = document.createElement('meta');
      m.name = 'robots';
      m.content = 'noindex,nofollow';
      m.setAttribute('data-seo', 'env');
      document.head.appendChild(m);
    }
    window.SEO = SEO;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = SEO;
})(this);
