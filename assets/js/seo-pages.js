/* Small helper for the static SEO pages: mobile menu + saved dark mode (same key as the main site). */
(function () {
  try {
    if (localStorage.th === 'dark') document.documentElement.dataset.theme = 'dark';
  } catch (e) {}
  var b = document.getElementById('bg'),
    n = document.getElementById('nav');
  if (b && n)
    b.addEventListener('click', function () {
      n.classList.toggle('on');
      b.setAttribute('aria-expanded', n.classList.contains('on'));
    });
  var t = document.getElementById('th');
  if (t)
    t.addEventListener('click', function () {
      var d = document.documentElement.dataset.theme === 'dark';
      if (d) delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = 'dark';
      try {
        localStorage.th = d ? 'light' : 'dark';
      } catch (e) {}
    });
})();
