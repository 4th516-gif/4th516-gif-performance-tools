# Performance Department Tools — Vercel site

Static site built from claude.ai artifacts. No build step: Vercel serves `public/`.

- `public/` — the site (one folder per tool, landing page at `/`, libraries in `/vendor/`)
- `content/` — hand-written pages (Research Notes) rendered into `public/` by `build.py`
- `middleware.js` — staff login for the whole site (see below)
- `vercel.json` — clean URLs with trailing slashes; no install step
- `build.py` — `python3 -I build.py --refresh` re-applies page fixes (language, description, analytics)
  and rebuilds the landing page and `content/` pages. Plain `build.py` regenerates everything from
  the original artifact downloads and only runs in the original session.
- `tests/smoke.mjs` — `npm install && npm test` loads every page in a headless browser and fails on
  script errors, failed requests, or a missing title/language/description. Runs on every pull request.

## Staff login

Every page asks for one shared username and password (HTTP Basic auth in `middleware.js`).
Set both in Vercel → project **performance-tools** → Settings → Environment Variables, for
Production and Preview:

- `SITE_USER`
- `SITE_PASSWORD` (mark as Sensitive)

Then redeploy. Until both are set, the site shows "locked" instead of opening up.
To change the password, edit the variable and redeploy.

## Analytics

Every page loads Vercel Web Analytics. Turn it on once in the project's **Analytics** tab;
no cookies, and page views appear there.

Deploy: `vercel deploy --prod` from this folder (Output Directory: `public`, Framework: Other).
