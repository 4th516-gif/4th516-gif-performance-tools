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
