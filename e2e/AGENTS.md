# AGENTS.md — e2e/ (Playwright suite)

Read this only when you work on the end-to-end tests. `README.md` in this folder has the full background
(test design, known issues, testability requests); you rarely need it.

## What it is

- Separate npm package (own `package.json`, `tsconfig.json`, ESLint, Prettier). Run every command **inside `e2e/`**.
  The app's root tooling ignores this folder.
- Black-box tests against a running site: `BASE_URL`, default production `https://uvon.vercel.app`.
  `BASE_URL=http://localhost:3000` starts `npm run dev` in the repo root (needs a local seeded database).
- It never sends real mail or data: form APIs are mocked (`apiMock` fixture) and a **mutation guard** fails any test
  that makes an un-mocked non-GET call to `/api/**`. Keep it that way: production is the default target.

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
npm ci && npx playwright install chromium
npx playwright test --project=chromium tests/contact   # one area, fastest
npm run test:smoke                                      # critical path
npm run check                                           # typecheck + lint + prettier (CI runs this)
```

CI: `.github/workflows/e2e.yml`. Chromium on PRs that touch `e2e/`, all browsers nightly against production.
