# friend-site

A plain static site: no build step.

- **Hosting:** Render static site, defined in `render.yaml` (Render → New → Blueprint → this repo).
- **Analytics:** PostHog. Paste the project API key (`phc_...`) into `analytics.js`. Until then, nothing is sent.
- **Preview locally:** `python3 -m http.server 8000`, then open http://localhost:8000.
