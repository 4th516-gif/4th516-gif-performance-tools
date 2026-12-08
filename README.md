# Performance Department Tools — Vercel site

Static site built from claude.ai artifacts. No build step: Vercel serves `public/`.

- `public/` — the site (one folder per tool, landing page at `/`, libraries in `/vendor/`)
- `vercel.json` — clean URLs with trailing slashes
- `build.py` — regenerates `public/` from the downloaded artifacts (only runs in the original session)

Deploy: `vercel deploy` from this folder (Output Directory: `public`, Framework: Other).

## Staff password

The whole site sits behind a shared staff password (`middleware.js`, Vercel Routing Middleware, free on every plan).

- Set `STAFF_PASSWORD` in Vercel → Project → Settings → Environment Variables (Production and Preview), then redeploy. Until it is set, the site answers 503 and stays closed.
- Staff open the site, type any username and the password. The browser remembers it until it is closed.
- To rotate it, change the variable and redeploy.
- `package.json` only sets `"type": "module"`, which Vercel needs to run `middleware.js` without a framework. Keep `middleware.js` and `package.json` at the project root, next to `vercel.json`.
