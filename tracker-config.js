/* ==========================================================================================
   TEMPORARY TASK TRACKER CONFIG  (frontend-only testing)
   ------------------------------------------------------------------------------------------
   WARNING: every file on GitHub Pages is PUBLIC. Anyone can open this file and read the API
   key, then create fake leads in Task Tracker. Use this ONLY for testing.
   Before production: move the call to a secure backend / serverless proxy that keeps the key
   in an environment variable (the ready-made /api/lead proxy in this project does that),
   rotate this key, and delete it from this file and from the Git history.
   Task Tracker must allow CORS (header X-API-Key) for the website's domain, otherwise the
   browser blocks the request.
   ========================================================================================== */
window.TRACKER_CONFIG = {
  URL: 'https://tasktracker.softwaresiddhi.com/api/integrations/siddhi/leads',
  API_KEY: 'API_KEY_PLACEHOLDER'   /* <-- paste the Task Tracker key here (testing only) */
};
