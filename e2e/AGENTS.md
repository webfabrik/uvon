# AGENTS.md — e2e/ (Playwright suite)

Read this only when you work on the end-to-end tests. `README.md` in this folder has the full background
(test design, known issues, testability requests); you rarely need it.

## What it is

- Separate npm package (own `package.json`, `tsconfig.json`, ESLint, Prettier). Run every command **inside `e2e/`**.
  The app's root tooling ignores this folder.
- Black-box tests against `BASE_URL`, default `http://localhost:3000`: the app in this repo, on a local database
  seeded with `prisma/seed.ts`. Playwright starts `npm run dev` (CI: `npm run start`) from the repo root if needed.
- Tests may rely on seed data (e.g. member `marieke@vandevenconsultancy.nl` for the logged-in tests). Changing the
  seed can break tests; run the suite after editing `prisma/seed.ts`.
- Form APIs are mocked (`apiMock` fixture) and a **mutation guard** fails any test that makes an un-mocked non-GET
  call to `/api/**`, so the suite is also safe to point at a deployed site via `BASE_URL`.

## Layout

```
src/pages/        page objects (extend BasePage); components/ = navbar, footer, hero carousel
src/fixtures/     test.extend: page objects, apiMock, axe, mutation guard, custom matchers. Import test/expect from here
src/data/         routes.ts, messages.ts (UI copy), factories.ts, pages.ts, known-issues.ts
tests/<area>/     specs: smoke, navigation, home, organisation, events, members, auth, contact, accessibility, seo
```

## When the app changes

- Changed a label, heading, route or form field in `src/` of the app? Update the matching page object in
  `src/pages/` and, for copy, `src/data/messages.ts` / `routes.ts`, in the **same PR**.
- Specs should not need edits for UI changes; locators live in page objects only.
- Fixed a defect listed in `src/data/known-issues.ts`? Its `@known-issue` test (marked `test.fail()`) turns red.
  Remove the `test.fail()` and the registry entry.

## Conventions (ESLint enforces most)

- `getByRole` / `getByLabel` / `getByText`; CSS only where the markup has no semantics.
- Web-first assertions only; no `waitForTimeout`, no `force`, no conditionals in tests.
- Tags: `@smoke`, `@regression`, `@a11y`, `@mobile`, `@known-issue`.

## Commands (inside e2e/)

```bash
# once, from the repo root: docker compose up -d && npx prisma db push && npx tsx prisma/seed.ts
npm ci && npx playwright install chromium
npx playwright test --project=chromium tests/contact   # one area, fastest
npm run test:smoke                                      # critical path
npm run check                                           # typecheck + lint + prettier (CI runs this)
```

Logged-in tests need `MEMBER_EMAIL` / `MEMBER_PASSWORD` (a seeded member; see `.env.example`), otherwise they skip.

CI: `.github/workflows/e2e.yml` on every PR: Postgres service → `prisma db push` → seed → `npm run build` →
Chromium + Mobile Chrome. All browsers: run the workflow manually with "all browsers".
