/* Site settings. Loaded on every page before the app scripts (assets/js/*).

   TASK_TRACKER_URL  Where every enquiry goes: contact / quotation form, job applications, chatbot leads and
                     demo bookings are POSTed here, and already booked demo slots are read from here.

   API_BASE          OPTIONAL address of a separate backend/admin panel (e.g. 'https://api.example.com').
                     Leave it empty (default) to run frontend-only: content comes from assets/data/demo-data.js
                     and the forms talk straight to TASK_TRACKER_URL.
                     If you set it, content is read from API_BASE/api/public and forms are sent to API_BASE/api/lead
                     (the backend is then responsible for forwarding them to Task Tracker). */
window.SITE_CONFIG = {
  TASK_TRACKER_URL: 'https://tasktracker.softwaresiddhi.com/api/public/siddhi',
  API_BASE: ''
};
