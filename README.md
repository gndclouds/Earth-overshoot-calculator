# 🌍 Earth Overshoot Calculator

Enter your birthday and see how far **Earth Overshoot Day** — the date each year
when humanity has used up everything the planet can regenerate in twelve
months — has moved in your lifetime, told with little pixelated Earths.

- **Birth year vs. today**: two pixel Earths side by side, each greyed out by
  the fraction of that year lived "beyond budget", plus the overshoot date and
  how many Earths humanity's demand required (e.g. 1.73 Earths in 2026).
- **Born before 1971?** You get a whole, healthy Earth — the world wasn't in
  overshoot yet.
- **Projected mode**: a slider extrapolates a naive linear trend (fit on
  2010–2026) out to 2060. Clearly labeled as *not* an official forecast.

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Data

Dates come from [Global Footprint Network's "Past Earth Overshoot Days"](https://overshoot.footprintnetwork.org/newsroom/past-earth-overshoot-days/)
(recalculated with the National Footprint & Biocapacity Accounts, 2025
edition) and the [official 2026 announcement (July 30)](https://footprintnetwork.org/2026/06/05/announcement-earth-overshoot-day-2026-falls-on-july-30/).

Two honest caveats, both surfaced in the app's footer:

1. Only a subset of years (roughly every 5th year plus 2020–2026) is entered
   verbatim from GFN publications; the years in between are linearly
   interpolated and shown with a `~`. To make every year exact, paste the full
   table from the GFN page into `ANCHORS` in [`lib/overshoot.ts`](lib/overshoot.ts).
2. GFN recalculates **all** past dates every year as its accounts improve, so
   dates are only comparable within a single edition. (That's also why the
   2026 date is *later* than 2025's — an ocean-carbon data revision, not an
   actual improvement.)

## Stack

Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · TypeScript. No backend,
no API — the dataset is a few dozen `[year, month, day]` tuples.
