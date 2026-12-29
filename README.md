# JARVIS performance tools

A static site of sport-science tools for strength staff. There is no build step: edit the files in `public/` and check them.

## Layout

- `public/` is the site, one folder per page. Most tools are a small `index.html` that loads `app.html` from the same folder; edit `app.html`.
- `public/vendor/` holds the chart, PDF and Word libraries, so no page depends on an outside script host.
- `public/glass/glass.js` adds the shared header, menu and look. `public/bg/hub.css` styles the hub pages.
- `tests/` holds the formula checks and the page check.
- `tools/pull_stats.py` refreshes match stats. `tools/restore_private.py` puts the private files back after a fresh clone.

## Reports

| Report | Staff version | Coach version |
|---|---|---|
| GPS | `/gps/` (Quick read and Detail views) | `/gps-condensed/` |
| ForceDecks + NordBord | `/vald/`, Staff format | `/vald/`, Plain format |
| Performance Radar | `/radar/` | same PDF |
| Block comparison | `/stats-lab/compare/` | none |

`/gps-option3/` and `/gps-option4/` now open `/gps/`. `/radar-prepost/` opens `/radar/`.

## Flag rules

Every athlete is read against their own baseline and their own test noise (CV).

- **Green**: within 1.5 × CV.
- **Amber**: past 1.5 × CV in the wrong direction. Recheck.
- **Red, ForceDecks and NordBord**: the same marker past 2 × CV on two tests in a row, or two markers past 2 × CV on one day.
- **Red, GPS**: two key metrics together past 2 × CV twice in a row, or past 3 × CV once.
- A flagged last result stays out of the baseline, so a real change cannot hide itself. Lines are slightly wider while the baseline is short.
- ACWR is shown as context only and never flags.

Group changes use paired statistics with a 95% CI. Holm correction applies when several tests are run. The Field Guide explains each statistic.

## Private files

This repository is public. The match-stats data (named athletes) and the intern manual are **not** in it. `private-files.json` lists them and `.gitignore` keeps them out. After a fresh clone:

    python3 tools/restore_private.py path/to/jarvis-private-files.zip

Do not deploy without them: the Match Stats pages and the manual download would break.

To refresh match stats:

    python3 tools/pull_stats.py --config public/match-stats/sports.config.json --out public/match-stats/data

## Checks

`npm install && npm test` runs:

- `tests/stats.mjs`: the formulas against reference values, plus simulations of how often an unchanged athlete reads Red.
- `tests/smoke.mjs`: every page in a headless browser. It fails on script errors, missing files, unexpected outside requests, or a page without a title or language.

GitHub runs both on every pull request.

## Hosting

Two Vercel projects are connected to this repository: `performance-tools` (this site) and `sc-programming-tools` (a different site). A push to `main` would replace both, without the private files, so `vercel.json` turns Git deployments off. Leave that in place until `sc-programming-tools` is disconnected and the site has moved.

The site is on Vercel now (`vercel.json`) and will move to Cloudflare behind a staff sign-in. `middleware.js` is a shared-password gate for Vercel. If it is deployed without `STAFF_PASSWORD` set, the site stays closed.
