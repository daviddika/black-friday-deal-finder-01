# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/daviddika/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/daviddika/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealBeacon — Black Friday Deal Finder: 59 real Black Friday deals from 7 stores, each checked on 27 Nov 2026 with its sale price, usual price, discount and a signal (New Low / Strong Deal / Routine Sale) that says whether the deal is really a deal. Search, filter by category, store and minimum discount, sort by biggest saving, and open any deal at its store. A static site that runs offline from its own files — no build step, no network requests.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop or phone browser.

## Files

- `app/` — the static site: `index.html`, `style.css`, `main.js` (hash router + filter state), `views.js` (list, detail and card renderers), `data.js` (the 59 checked deals)
- `main.ts` — the entry program (Node 22, stdlib only): copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the site (deal list, biggest-discount deal, Kitchen category, phone-size list)
- `shots.json` — which view each screenshot was taken of
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `serve.ts` — a tiny static server for local testing

---

<sub>Entered on [make.fun](https://make.fun/?ref=dika-david&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
