/* Backend address (admin panel + API). Used for live content, demo bookings, chatbot and contact forms.

   >>> The ONLY line you need to change when the production API is ready is API_BASE below. <<<
   For now it points to the local backend:  cd backend && node server.js   (http://localhost:3000)
   When the new production API is ready, replace it with that address, e.g. 'https://your-new-api.example.com'.
   Use https:// if the website itself is https://. If the backend is not reachable, demo content is shown
   and bookings / enquiries are NOT saved. */
(function(){
  var API_BASE='http://localhost:3000';
  window.SITE_CONFIG={API_BASE:API_BASE};
})();
