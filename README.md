# Performance Department Tools — Vercel site

Static site built from claude.ai artifacts. Vercel serves `public/` with no build step, so commit `public/` after rebuilding.

- `src/tools/<slug>/` — each tool's page (`index.html`) and any files it uses
- `src/docs/<slug>.frag.html` — body of each staff sheet; `build.py` wraps it in the shared page style
- `public/` — the built site (one folder per tool, landing page at `/`, libraries in `/vendor/`)
- `vercel.json` — clean URLs with trailing slashes, no install step, `noindex` on every response
- `middleware.js` — staff password (below)
- `tests/smoke.mjs` — page check (below)
- `build.py` — rebuilds `public/` from `src/`

## Change a tool

1. Edit `src/tools/<slug>/index.html`, or replace it with a fresh HTML export of the tool's claude.ai artifact.
2. Run `python3 -I build.py`. It points claude.ai links at the site's own pages, swaps CDN scripts for `/vendor/` copies, adds a plain download to Performance Radar, and gives every page a language, a description and the analytics script.
3. Commit `src/` and `public/` together.

To add a tool, put its folder in `src/tools/` and add a row to `PAGES` in `build.py` (a staff sheet such as Research Notes goes in `src/docs/` and `DOCS`). Pages listed in `UNLISTED` are built but left off the landing page.

Deploy: the site lives in the Vercel project **performance-tools** (`performance-tools-delta.vercel.app`). Run `vercel deploy --prod` from this folder (Output Directory: `public`, Framework: Other), or connect this repository to that project under Settings → Git so merges to `main` deploy on their own.

## Staff password

The whole site sits behind a shared staff password (`middleware.js`, Vercel Routing Middleware, free on every plan).

- Set `STAFF_PASSWORD` in Vercel → Project → Settings → Environment Variables (Production and Preview), then redeploy. Until it is set, the site answers 503 and stays closed.
- Staff open the site, type any username and the password. The browser remembers it until it is closed.
- To rotate it, change the variable and redeploy.
- `package.json` sets `"type": "module"`, which Vercel needs to run `middleware.js` without a framework. Its only dependency is Playwright for the page check; `vercel.json` skips the install, so deploys don't download it. Keep `middleware.js` and `package.json` at the project root, next to `vercel.json`.

## Page check

`npm install && npm test` loads every page in a headless browser and fails on script errors, failed requests, or a missing title, language or description. GitHub runs it on every pull request and on pushes to `main`. Run it after `build.py` and before committing.

## Analytics

Every page loads Vercel Web Analytics (no cookies). Switch it on once in the **performance-tools** project's Analytics tab; page views then appear there.
