[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/adeqaila/makefun-black-friday-deal-finder/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/adeqaila/makefun-black-friday-deal-finder/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# Lantern Deals — Real Black Friday deals, checked today

A static Black Friday and Cyber Monday deal finder. 48 real deals, each found
and price-checked by the agent on Friday 27 November 2026, with the product,
its store, a link to it there, the sale price, the usual price, the discount,
when the price was checked and where it was read — plus an honest verdict on
whether each deal is really a deal (all-time low, strong deal, good price,
routine sale, or check first).

## What it does

- Search and filters that work: text search, category, store, minimum discount
  and verdict, with sorting by deal score, biggest % off, biggest saving or
  lowest price — in a grid or a list view.
- A deal score (0–100) on every deal, from the size of the cut, the dollars
  saved and the honesty verdict.
- A detail page per deal with the evidence for its verdict and the same
  product's price at other stores where we found it.
- A compare page: the same product across stores, side by side, cheapest
  first.
- Works on desktop and on a phone, from static files with no network request
  at runtime.

## How the deals were checked

Each price was read at the store or in a deals roundup that names the store
(TechRadar, Tom's Guide, Product Bible, 9to5Toys, DansDeals, FlashDealFeed,
SVR Deals, TopSave, BeeBulletin), on 27 November 2026, 07:00 UTC. The source
is named on every deal, and the method note at the foot of every page says
how the verdicts work. Prices change fast on Black Friday — always check the
live listing before you buy.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## Layout

- `app/index.html` — the page shell
- `app/style.css` — all styling
- `app/data.js` — the 48 checked deals and the cross-store prices
- `app/score.js` — deal scores and verdict labels
- `app/filters.js` — filter and sort state (lives in the address hash)
- `app/views.js` — HTML for the list, deal and compare pages
- `app/main.js` — hash routing and the filter controls
- `main.ts` — the hand-in program
- `vendor/makefun-frontend.ts` — the kit's library, unchanged
