/* Site settings.
   API_BASE = address of the BACKEND (the admin panel lives there). The whole website reads its content,
   texts, images, videos, hero, fonts, SEO, chatbot and schedule rules from  API_BASE/api/public,
   and every form / chatbot / demo booking is sent to  API_BASE/api/lead  (the backend then mails you
   and forwards it to Task Tracker).
   Local testing  : opens automatically with the backend on port 3000 of the same computer.
   Live website   : write your backend address in PROD_API below, e.g. 'https://api.siddhisoftwares.com'.
   Leave PROD_API empty = no backend: the site shows demo content and forms use the old direct route. */
(function(){
  var PROD_API='';
  var h=location.hostname,local=/^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)$/.test(h);
  window.SITE_CONFIG={API_BASE:local?(location.protocol+'//'+h+':3000'):PROD_API};
})();
