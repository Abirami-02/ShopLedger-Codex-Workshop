# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js/Express POS application. `server.js` configures the app and mounts the routers; `config.js` holds shop, tax, coupon, and inventory settings. HTTP handlers live in `routes/` (`orders.js`, `products.js`, `customers.js`, `reports.js`), while reusable business logic and JSON persistence live in `lib/`. The browser UI is in `public/index.html`, `public/css/`, and `public/js/`. Runtime records are stored in `data/db.json`. The repository has no test directory or test framework.

## Build, Test, and Development Commands

- `npm install` installs the dependencies listed in `package.json`.
- `npm start` runs `node server.js`; the default port is 3000, configurable with `PORT`.
- `npm test` runs the Node.js built-in test runner against `test/*.test.js`.
- There is no build script or third-party test framework.

## Coding Style & Naming Conventions

Follow the existing CommonJS JavaScript style: two-space indentation, single quotes, semicolons, and small modules exported with `module.exports` or `exports`. Existing code uses `var`; match nearby code unless a change requires otherwise. Use descriptive camelCase for functions and variables, and lowercase plural filenames for route modules. No formatter or linter is configured.

## Testing Guidelines

Regression tests live in `test/` and use Node.js's built-in `node:test` and `node:assert/strict` modules. Run `npm test` after changes. For browser/API behavior, also manually verify the affected flow. Be especially careful when changing order totals, GST, coupon rules, stock, or Khata balances; these values are persisted in `data/db.json`.

## Commit & Pull Request Guidelines

Git history is not available in this checkout, so no established commit convention could be confirmed. Use a short imperative subject, optionally with a type prefix, such as `fix: restore inventory on cancellation`. Pull requests should summarize behavior changes, list manual verification steps, link related work when available, and include screenshots for visible UI changes.

## Security & Data Handling

Do not commit real credentials or customer data. Set `SHOPLEDGER_ADMIN_KEY` in the server environment to enable `/api/admin/export`; never commit the key. Treat `data/db.json` as application data and avoid unrelated edits to its records.
