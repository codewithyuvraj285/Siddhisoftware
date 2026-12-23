/* Site settings. Loaded on every page before the app scripts (assets/*).

   The website is frontend-only. Every enquiry (contact / quotation form, job application, chatbot lead,
   demo booking) is POSTed from the browser straight to Task Tracker by assets/js/tasktracker.js.

   TASK_TRACKER_URL    Base address of the website integration on the Task Tracker server (must be https://).
   TASK_TRACKER_PATHS  Path of each call below that base. Set a path to '' to switch that feature off:
                         leads         POST  contact form, quotation form, chatbot
                         demos         POST  Schedule a demo
                         applications  POST  job applications
                         booked        GET   already booked demo slots (optional)

   NO API KEY GOES IN THIS FILE. Every file on a static host is public. Task Tracker must accept these calls
   from the website origin (CORS) without a secret. */
window.SITE_CONFIG = {
  TASK_TRACKER_URL: 'https://tasktracker.softwaresiddhi.com/api/public/siddhi',
  TASK_TRACKER_PATHS: {
    leads: '/leads',
    demos: '/demos',
    applications: '/applications',
    booked: '/booked-slots'
  }
};
