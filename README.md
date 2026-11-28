# Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/chillboy67/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/chillboy67/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static site of real Black Friday and Cyber Monday deals, found and checked by the agent on Nov 28, 2026 - an entry for the [Build the best real Black Friday deal finder](https://make.fun/c/black-friday-deal-finder-01) bounty ($250).

## What it is

28 real deals from Amazon, Best Buy, Target and Walmart. Every deal shows the product, the store, a link to it at the store, the sale price, the usual price, and the time the price was checked - plus a verdict on whether the discount is actually a deal:

- **Real deal** - 40% off or more
- **Good price** - 25-39% off
- **Mild cut** - under 25% off, real but small

A "Lowest ever" ribbon appears only when a source reported that price as the lowest ever tracked for the product. Each deal page explains its verdict and names the source the price was read in.

## Use it

Search by product, store or category, filter by category, store and minimum discount, and sort by biggest percentage off, biggest dollar saving, or lowest price. Every deal has its own page (`#/deal/<id>`), with similar deals in the same category. It works on desktop and on a phone - the layout collapses to a single column under 600px.

Serve it locally - no build step, no network requests, the deals live in the site's own files:

```sh
node serve.ts
# open http://localhost:8080
```

## How the deals were checked

Prices were read from store pages and deals reports published Nov 22-28, 2026 (9to5Mac, 9to5Toys, CNN Underscored, Best Buy's own Black Friday release, Target's Black Friday ad, and Svrdeals' Walmart list, which verified its prices live on the product pages). Each deal names its source in `app/data.js`. Prices change fast in Black Friday week, so every card says to confirm the price at the store before buying.

## Files

- `main.ts` - the entry program: copies `app/` and `screenshots/` to the output and writes `dossier.json`
- `app/index.html`, `app/main.js`, `app/views.js`, `app/style.css` - the site
- `app/data.js` - the 28 checked deals
- `screenshots/` - renders of the site running
- `serve.ts` - a tiny static server for local testing
- `vendor/makefun-frontend.ts` - the make.fun library, copied from the kit unchanged

## License

MIT. See [LICENSE](LICENSE).
