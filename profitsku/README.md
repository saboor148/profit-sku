# ProfitSKU

SKU-level profitability analytics. Know what every product actually earns —
revenue, real cost, margin, and a profitability score — built for e-commerce
and retail sellers who need answers, not spreadsheets.

## What's in this version (MVP)

This is a deliberately scoped first version, built to get in front of real
sellers fast rather than to ship every feature from the original product plan.

**Included:**
- Add / edit / delete SKUs with full cost breakdown (purchase, packaging,
  shipping, marketplace fee, payment gateway fee, ads, returns, other)
- Automatic profit, margin, and 0–100 profitability score per SKU
- Executive dashboard: total sales, net profit, margin, best/worst SKU, profit
  chart by product
- Product table: sortable, searchable, CSV export
- Discount simulator: before/after profit impact of a price cut
- Data persists locally in the browser (localStorage) — no backend required
  to try it
- PKR and USD currency support

**Deliberately not included yet** (see "Roadmap" below): AI advisor, sales
channel integrations (Shopify/Daraz/Amazon), multi-user roles, mobile app,
billing. These need real user feedback before they're worth building —
adding them now would mean months of work before any seller sees the product.

## Tech stack

- React 18 + Vite
- Tailwind CSS
- Recharts (charts)
- No backend yet — data lives in `localStorage` in the user's browser

This keeps the app deployable as a static site (Vercel, Netlify, GitHub
Pages) with zero infrastructure cost while you validate the idea.

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

Build for production:

```bash
npm run build
npm run preview   # sanity-check the production build locally
```

The build output goes to `dist/`.

## Deploying

### Vercel
1. Push this folder to a GitHub repo.
2. Import the repo in Vercel.
3. Framework preset: **Vite**. Build command: `npm run build`. Output
   directory: `dist`.
4. Deploy — no environment variables needed for this version.

### Netlify
1. Push to GitHub, "Add new site" → "Import an existing project."
2. Build command: `npm run build`. Publish directory: `dist`.

## Project structure

```
src/
  lib/
    profitEngine.js   # All profit/margin/score math — pure functions, no UI.
                       # Move this to a backend unchanged when you add one.
    csv.js             # CSV export
  hooks/
    useSKUStore.js     # Data layer — currently localStorage.
                       # Swap internals for API calls later; the interface
                       # (addSKU, updateSKU, deleteSKU...) can stay the same.
  components/
    Dashboard.jsx
    ProductTable.jsx
    SKUFormModal.jsx
    DiscountSimulator.jsx
    ScoreStamp.jsx     # The profitability score badge
    EmptyState.jsx
  App.jsx
```

The split between `profitEngine.js` (pure logic) and components (UI) is
intentional — when you're ready to add a real backend, the calculation logic
moves over almost unchanged, and you only rewrite the data layer.

## Roadmap (post-MVP, in suggested order)

1. **Bulk CSV import** — sellers will not hand-type 50+ SKUs. This is the
   single highest-leverage next feature.
2. **Backend + auth** — Node.js/Postgres, so data isn't stuck in one browser.
3. **Sales channel comparison** — once multiple channels' data can actually
   be pulled in (manually or via integration), not before.
4. **AI Profit Advisor** — pattern-based suggestions (e.g. "ads cost is over
   X% of margin") before reaching for an LLM; frame any AI output as a
   suggestion, not a verdict.
5. **Shopify / Daraz / Amazon integrations** — for automatic sales + fee data.
6. **Multi-user roles & billing** — once there's a paying customer asking
   for them.

## Profitability score

Score (0–100) is derived from unit margin %, mapped so a –50% margin scores 0
and a +60% margin scores 100. Tiers:

| Score | Tier | Meaning |
|---|---|---|
| 80–100 | 🔥 Excellent | Strong, healthy margin |
| 60–80 | 🟢 Good | Profitable, room to optimize |
| 40–60 | 🟡 Warning | Thin margin, watch closely |
| 0–40 | 🔴 Loss risk | Losing money or close to it |

This formula is intentionally simple and transparent for v1. It's documented
in `src/lib/profitEngine.js` (`profitabilityScore`) if you want to tune the
curve once you have real seller data to calibrate against.
