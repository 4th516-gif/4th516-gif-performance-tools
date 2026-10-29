# Performance Department Tools — Vercel site

Static site built from claude.ai artifacts. No build step: Vercel serves `public/`.

- `public/` — the site (one folder per tool, landing page at `/`, libraries in `/vendor/`)
- `vercel.json` — clean URLs with trailing slashes
- `build.py` — regenerates `public/` from the downloaded artifacts (only runs in the original session)

Deploy: `vercel deploy` from this folder (Output Directory: `public`, Framework: Other).
