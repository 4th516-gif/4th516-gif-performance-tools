# Performance Department Tools — Vercel site

Static site built from claude.ai artifacts. Vercel serves `public/` with no build step, so commit `public/` after rebuilding.

- `src/tools/<slug>/` — each tool's page (`index.html`) and any files it uses
- `src/docs/<slug>.frag.html` — body of each staff sheet; `build.py` wraps it in the shared page style
- `public/` — the built site (one folder per tool, landing page at `/`, libraries in `/vendor/`)
- `vercel.json` — clean URLs with trailing slashes
- `build.py` — rebuilds `public/` from `src/`

## Change a tool

1. Edit `src/tools/<slug>/index.html`, or replace it with a fresh HTML export of the tool's claude.ai artifact.
2. Run `python3 -I build.py`. It points claude.ai links at the site's own pages, swaps CDN scripts for `/vendor/` copies and adds a plain download to Performance Radar.
3. Commit `src/` and `public/` together.

To add a tool, put its folder in `src/tools/` and add a row to `PAGES` in `build.py` (a staff sheet goes in `src/docs/` and `DOCS`).

Deploy: `vercel deploy` from this folder (Output Directory: `public`, Framework: Other).

## Staff password

The whole site sits behind a shared staff password (`middleware.js`, Vercel Routing Middleware, free on every plan).

- Set `STAFF_PASSWORD` in Vercel → Project → Settings → Environment Variables (Production and Preview), then redeploy. Until it is set, the site answers 503 and stays closed.
- Staff open the site, type any username and the password. The browser remembers it until it is closed.
- To rotate it, change the variable and redeploy.
- `package.json` only sets `"type": "module"`, which Vercel needs to run `middleware.js` without a framework. Keep `middleware.js` and `package.json` at the project root, next to `vercel.json`.
