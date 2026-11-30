# ShopLedger project guide

## Stack

- Node.js with CommonJS modules and Express 4.
- Browser UI uses plain HTML, CSS, and JavaScript.
- Application data is stored in `data/db.json` and read/written by `lib/store.js`.

## Module map

- `server.js`: Express setup, static files, API route registration, and invoice page.
- `routes/`: product, order, customer, pricing, and report API endpoints.
- `lib/`: order, inventory, pricing, coupon, tax, ledger, invoice, report, date, and JSON-store logic.
- `public/`: browser UI (`index.html`, `js/app.js`, `css/style.css`).
- `config.js`: shop, tax, inventory, and coupon configuration.
- `data/db.json`: local application data.

## Commands

- `npm start`: starts the app with `node server.js` (default port 3000; configurable with `PORT`).
- `npm test`: currently a placeholder that exits with an error; no test runner is configured.

## Change rules

- Write characterization tests before changing behavior.
- Change only the module the ticket is about.
- Tests must never read or write `data/db.json`.
- Do not add dependencies.
