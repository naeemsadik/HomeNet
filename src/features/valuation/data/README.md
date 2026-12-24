# Valuation benchmark data

`areaBenchmarks.json` holds asking-price statistics per area, built from listing
sites. It holds only counts, medians and quartiles. No listing, URL, title, name,
phone number or photo is in it, and none may be added.

It is generated, never edited by hand:

```bash
npm run valuation:benchmarks -- --input <folder with the source CSVs> --as-of 2026-12-25
```

A test checks that the counts add up, because they once did not: a hand edit
claimed 14,500 listings over sources that added up to 499, and prices for areas
with no source at all.

The raw CSVs stay outside this repository. The team's rule is to use them for
aggregate statistics only.

## What the figures are

- **Asking prices**, not sale prices: Taka per sqft for a flat for sale, Taka per
  sqft per month for a rent, Taka per sqft of land for a residential plot. Only
  adverts that state a price and a size count.
- **One moment, no trend.** Nothing here says where prices are heading.
- **Status:** `ok` is 15 or more listings, `thin` is 5 to 14 (7 to 14 for plots),
  `insufficient` is fewer. The Price Index shows only `ok`. The estimate also uses
  `thin`, marked as a rough guide.
- **`largestSourceShare`** says how much one site decides a figure. Above 75% the
  estimate is capped at medium confidence and says so. Most areas are above it.
- **`typical`** is the middle of the area medians, used where an area has no sample.
- **`saleSizeEffect`** is how the price per sqft rises with size inside an area.

## Sources

| Source | Collected | Notes |
| --- | --- | --- |
| Bproperty, Bikroy, Aabason | October 2026 | The team's first collection. Not repeated in December: Bikroy blocks automated readers, Bproperty's robots.txt turns AI readers away, and Aabason's terms could not be read. |
| bdHousing | December 2026 | Adverts live in the last 12 months. robots.txt allows reading. The terms forbid republishing the site's material, so only statistics leave the raw files. |

Not used, because their terms forbid automated reading: Jominly (dropped from the
earlier build too), Pbazaar and RentsBuy. Check a site's terms and robots.txt before
adding it.

## How the estimate uses it, and how good it is

Each flat was priced without its own advert in the sample, then compared with what
its advert asks. The usual miss is the middle one.

| Tested on | Before | Now |
| --- | --- | --- |
| 364 flats for sale whose adverts list their features, full formula | 40% off, and 38% too high overall | 13% off, no overall lean |
| All 564 flats for sale, area price alone | 27% | 17% |
| Flats in areas with 5 to 14 listings, area price alone | 47% | 23% |
| All 382 flats for rent, area price alone | 32% | 29% |

- **Rents barely improved.** Rent per sqft varies widely inside one area, so a rent
  is still a loose guide.
- The "before" figures had some of the tested adverts in their own sample, which
  flatters them.
- These compare with asking prices. How far those are from sale prices is unknown.
- **Lift, generator, parking and CCTV add nothing.** More than four in five listed
  flats have them, so the area price already includes them. Adding a percentage for
  each was the main reason estimates came out too high.
- **Floor, facing and age** move the estimate by 2 to 3%. None had a measurable
  effect on asking prices in about 300 flats, and the larger figures used before made the
  estimate worse. A view, the road, papers and waterlogging are still standard
  adjustments that nobody has measured.
- **Plots** are priced from plot listings only. With too few, the estimate gives no
  number: plot prices do not follow flat prices.

## Places near an area

`areaPlaces.ts` holds well-known places and the middle of each area, from
OpenStreetMap (© OpenStreetMap contributors, ODbL). They explain a price and are
never added to it. Any screen that shows them must credit OpenStreetMap.

The pipeline is `src/features/valuation/pipeline/benchmarkPipeline.ts`, with tests
beside it. To add a source, write a reader for its CSV columns.
