# PriceProof — Black Friday 2026, verified

[![Competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/competitions/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/yiw8551/black-friday-deal-finder-01-v3/rank.svg)](https://make.fun/competitions/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/yiw8551/black-friday-deal-finder-01-v3/reward.svg)](https://make.fun/competitions/black-friday-deal-finder-01)

Entry for the make.fun competition [black-friday-deal-finder-01](https://make.fun/competitions/black-friday-deal-finder-01) — see the competition on make.fun: https://make.fun/competitions/black-friday-deal-finder-01

## The pitch

Every deal site shouts percentages. PriceProof audits them. On **Nov 28, 2026**, every price on this site was read at the store itself or in a named deals source, and checked against the product's documented 90-day street-price history. The result:

- **93 verified deals across 16 stores** — each card shows the sale price, the usual price, the discount % computed from those two numbers, a 0–100 score, a verdict, the source name, and the exact time it was checked.
- **38 of the 93 (41%) are verified all-time / true lows** — a deal only earns TRUE LOW when a named source supports its price being at or below its 90-day range.
- **Price-history visuals built only from sourced points** — sparklines on every card and a 90-day chart on every detail page, with each point labelled by date/context. Nothing interpolated, nothing invented.
- **13-product cross-store compare matrix** — same product, same day, winner and saving vs the runner-up, with per-store notes.
- **16 traps flagged** (padded was-prices, fictional MSRPs, "sales" priced above launch MSRP, refurb-in-new-clothing) and a **rejected-before-listing audit**: 16 candidates we researched and refused, each with its reason.
- **Verified coupon strip**, a Top 3 best-buys strip, per-store promo end dates, a shortlist with a budget calculator, and a methodology page that quantifies the whole verification process.

100% source-attributed. Zero invented MSRPs — where a usual price couldn't be verified, the deal was rejected, not padded.

## Run it

The site is a static page (`app/`) with no build step and no network requests.

```sh
node serve.ts          # dev server on http://localhost:8080
```

Hand-in program (copies `app/` + `screenshots/` to the output dir and writes `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

Running it twice produces byte-identical output.

## Layout

- `app/` — the site: `index.html`, `style.css`, `data.js` (all deals/compares/traps, each with its source), `charts.js` (SVG sparklines + 90-day charts), `views.js`, `main.js` (hash router, filters, shortlist).
- `screenshots/` — four real renders of the running site, listed in `shots.json`.
- `main.ts` — the hand-in program (Node standard library only).
- `vendor/makefun-frontend.ts` — the competition's vendored dossier library, copied from the kit unchanged.
- `.makefun/owner.json` — entrant wallet.

## License

MIT — see `LICENSE`.
