/* Site settings.
   API_BASE : old backend address. Leave EMPTY: the site now runs without a backend (content from assets/demo-data.js).
   LEAD_URL : where contact form, chatbot and demo bookings are sent. It is a small server-side proxy (api/lead)
              that adds the Task Tracker API key, so the key is never visible in the browser.
              Set it to '' to switch sending off (demo mode). */
(function(){
  window.SITE_CONFIG={API_BASE:'',LEAD_URL:'/api/lead'};
})();
