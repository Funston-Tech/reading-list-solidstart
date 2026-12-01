# Shelf

Shelf is a small personal reading list built with SolidStart and TypeScript. It keeps books in the browser and provides a responsive interface for adding, editing, removing, and tracking them as **To read**, **Reading**, or **Finished**.

Three synthetic books appear on the first visit. After that, the saved list is used exactly as it is—including an empty list after the last book is removed. Clearing the site's browser storage starts fresh and restores the three sample books. No account, application API, or hosted data service is used.

## Run locally

Use Node.js 20 or newer and npm:

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Changes are saved to local storage in the current browser and device. They are not shared between browsers.

## Checks

Install the exact dependency versions from `package-lock.json` with `npm ci`, then run:

```sh
npm run typecheck
npm test
npm run build
```

The unit tests cover first-use seeding, data round trips, all reading statuses, malformed saved data, and persistence of an empty list.

The browser test exercises the full interface: first-use seeding, adding a book, editing its details, changing status, reloading, deleting every book, and reloading the empty list. To install Playwright Chromium in the project's ignored cache and run it:

```sh
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e
```

To serve the production build locally:

```sh
npm run start
```

## Verified checks

The following checks completed successfully:

- `npm run typecheck`
- `npm test` — 4 unit tests passed
- `npm run build`
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e` — the browser round trip passed against both the development server and the production build

## Project layout

- `src/routes/index.tsx` — page state and book operations
- `src/components/` — add/edit form and book cards
- `src/lib/books.ts` — book types, seed data, and local-storage helpers
- `src/lib/books.test.ts` — storage unit tests
- `tests/reading-list.spec.ts` — browser round-trip test

Generated dependencies, builds, test results, and local caches are excluded by `.gitignore`.
