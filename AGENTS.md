# ShopLedger instructions for Codex

## Stack

- Node.js CommonJS application.
- Express 4.17.1 with body-parser 1.19.0.
- Vanilla HTML, CSS, and JavaScript frontend in `public/`.
- JSON file persistence in `data/db.json`.
- No configured test framework.

## Module map

- `server.js`: Express entry point, static frontend, route mounting, invoice route.
- `routes/products.js`: product and coupon APIs.
- `routes/orders.js`: order creation, listing, and cancellation APIs.
- `routes/customers.js`: customer listing and Khata settlement API.
- `routes/reports.js`: dashboard, GST reconciliation, pricing preview, and admin export APIs.
- `lib/store.js`: reads, writes, and audits `data/db.json`.
- `lib/inventory.js`: product lookup, sellable-stock checks, stock reservation/release, summaries.
- `lib/orders.js`: order creation, lookup, cancellation, and filtering.
- `lib/pricing.js`, `lib/tax.js`, `lib/coupons.js`: totals, GST slabs, and coupon rules.
- `lib/ledger.js`: customer credit and settlements.
- `lib/reports.js`: dashboard and GST reconciliation calculations.
- `lib/invoice.js`: printable invoice rendering.
- `lib/dates.js`: date normalization and fiscal-year helpers.
- `config.js`: port, shop, tax, inventory, and coupon configuration.

## Commands

```text
npm start             Start the Express app on the configured port.
npm test              Currently exits with an error; no test suite is configured.
node --check <file>   Check JavaScript syntax without starting the app.
```

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module the ticket is about.
3. Tests never touch `data/db.json`.
4. Add no dependencies.
