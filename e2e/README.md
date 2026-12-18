# UVON Noord-Brabant – E2E test suite

End-to-end tests for the UVON Noord-Brabant site in this repo, built with **Playwright + TypeScript**
using the **Page Object Model**.

## Quick start

Everything below runs inside `e2e/`; it is a separate npm package from the app.

```bash
docker compose up -d                  # from the repo root: Postgres for the app
npx prisma db push && npx tsx prisma/seed.ts   # from the repo root: schema + seed data
cd e2e
npm ci
npx playwright install --with-deps   # browsers + OS libraries (WebKit needs the OS libraries)
cp .env.example .env                  # seeded member account for the logged-in tests / other BASE_URL
npm test                              # all projects
npm run test:chromium                 # one browser, fastest feedback
npm run report                        # open the last HTML report
```

| Script                           | Purpose                                                 |
| -------------------------------- | ------------------------------------------------------- |
| `npm run test:smoke`             | Critical-path checks (`@smoke`)                         |
| `npm run test:regression`        | Full functional coverage (`@regression`)                |
| `npm run test:a11y`              | axe-core WCAG 2.1 AA scans (`@a11y`)                    |
| `npm run test:mobile`            | Mobile Chrome + Mobile Safari                           |
| `npm run test:ui` / `test:debug` | Playwright UI mode / inspector                          |
| `npm run check`                  | Type-check + ESLint (incl. Playwright rules) + Prettier |

## Project layout

```
src/
  pages/                 Page objects (one class per page, extend BasePage)
    components/          Reusable parts: header navigation, footer, hero carousel
  fixtures/              test.extend: page-object injection, apiMock, axe, mutation guard, custom matchers
  mocks/                 ApiMock – network test doubles for the form APIs
  data/                  Routes, UI copy, test-data builders, page catalogue, known-issue registry
  utils/                 @step decorator, env access, Dutch date parsing
tests/
  smoke/  navigation/  home/  organisation/  events/  members/  auth/  contact/  accessibility/  seo/
```

## Conventions & best practices applied

- **Page Object Model**: locators and user actions live in page objects; tests read as specifications
  (Arrange / Act / Assert). Page objects are injected through **fixtures** (`async ({ contactPage }) => …`),
  so there's no `new XxxPage(page)` boilerplate in the tests.
- **User-facing locators** (`getByRole`, `getByLabel`, `getByText`) everywhere. CSS is used only where the
  markup offers no semantics (event/member cards → see "Testability requests").
- **Web-first assertions** only (auto-retrying `expect(locator)`), no fixed waits. ESLint enforces
  `no-wait-for-timeout`, `no-force-option`, `no-conditional-in-test`, `prefer-web-first-assertions`, ….
- **Boxed `@step` decorator** on page-object actions: reports show business steps, and failures point at the test line.
- **Custom matcher** `toHaveValidity('valueMissing' | 'typeMismatch' | …)` checks native form validation
  state, independent of browser and locale message texts.
- **Data-driven tests** generated from tables (`PublicPages`, menu destinations, required fields, invalid input).
- **Test isolation**: every test gets a fresh context; data comes from builders (`buildContactMessage()`) with
  unique values; no test depends on another.
- **Deterministic time**: the carousel tests use `page.clock` to control autoplay.
- **Live-data resilience**: expectations on the member directory and event archive come from what the page
  renders (e.g. search for a member's own name), not hard-coded records.
- **Cross-browser / device** projects: Chromium, Firefox, WebKit, Pixel 7, iPhone 15.
  Mobile projects run `@smoke` + `@mobile` only.
- **CI** (`.github/workflows/e2e.yml` in the repo root), on every PR: static checks, then a production build of the
  PR against a freshly seeded Postgres, tested in Chromium + Mobile Chrome (all browsers on manual runs); traces,
  videos and HTML report uploaded as artifacts; JUnit output for dashboards.

### Test design techniques

| Technique                | Where                                                                    |
| ------------------------ | ------------------------------------------------------------------------ |
| Equivalence partitioning | Invalid e-mail / URL classes for the forms                               |
| Boundary values          | Carousel wrap-around (first ↔ last slide)                                |
| State transitions        | Dropdowns (open/close/switch), mobile menu, form idle → loading → result |
| Decision table           | Search × sector filter combinations in the member directory              |
| Error guessing           | Whitespace input, special characters, double submit, network loss        |
| Contract checks          | Payload sent by each form equals what the user entered                   |
| Characterisation tests   | Document current behaviour where it is ambiguous (whitespace-only input) |

## Test data & side effects (important)

By default the suite runs against the app in this repo with **seed data** (`prisma/seed.ts`). It can also be
pointed at a deployed site with `BASE_URL`, so it must never send real e-mails, membership applications or
password-reset mails:

- All form submissions go through the **`apiMock`** fixture (`/api/contact`, `/api/members/apply`,
  `/api/members/password-reset`, NextAuth credentials callback).
- An automatic **mutation guard** fixture blocks every un-mocked non-GET call to `/api/**` and **fails the
  test** that attempted it.
- The login endpoint is **rate-limited** ("Te veel inlogpogingen…"). Login UI behaviour is therefore tested
  with mocked auth responses; only **one** real failed-login round-trip runs per suite (desktop Chromium).
- Authenticated tests run only when `MEMBER_EMAIL` / `MEMBER_PASSWORD` are set: a seeded member locally (`.env`)
  and in CI (set in the workflow, no secrets needed).

## Known issues found by the suite

These tests are tagged `@known-issue` and marked `test.fail()`. The suite stays green while a defect
exists and **turns red when it gets fixed**. That's the signal to remove the `test.fail()` and the entry in
`src/data/known-issues.ts`.

| Area          | Defect                                                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| Accessibility | Mobile menu (hamburger) button has no accessible name                                                |
| Accessibility | Header dropdown buttons do not expose `aria-expanded`                                                |
| Accessibility | Active navigation link lacks `aria-current="page"`                                                   |
| Accessibility | Form success/error messages are not announced (`role="status"`/`"alert"` missing)                    |
| Accessibility | Member sector `<select>` has no label (axe `select-name`, critical)                                  |
| Accessibility | Small uppercase labels fail colour contrast on every page (axe `color-contrast`)                     |
| Content / SEO | "Algemene Voorwaarden" footer link points to `#`                                                     |
| SEO           | Lid worden, Inloggen, Wachtwoord vergeten and Contact reuse the home page `<title>`                  |
| SEO           | Login page has no `h1`                                                                               |
| Config        | NextAuth callback-url cookie contains placeholder `https://your-domain.nl` (observed, not automated) |

### Testability requests for the dev team

Event cards, member cards and board cards have no list semantics or test ids, so the page objects scope them
via the layout grid (`div.grid > div`). Adding `role="list"`/`listitem`, or `data-testid` attributes,
would make these locators fully semantic (and helps screen-reader users too).
