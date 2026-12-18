/**
 * Registry of open defects found by this suite.
 *
 * Tests covering these defects are tagged `@known-issue` and marked with `test.fail()`,
 * so the suite stays green while the bug exists and turns red as soon as it is fixed –
 * the signal to remove the `test.fail()` and the entry below.
 */
export const KnownIssues = {
  MOBILE_MENU_BUTTON_NO_NAME: 'Mobile hamburger button has no accessible name (WCAG 4.1.2)',
  DROPDOWN_NO_ARIA_EXPANDED: 'Header dropdown buttons do not expose aria-expanded (WCAG 4.1.2)',
  NAV_NO_ARIA_CURRENT: 'Active navigation link is only indicated visually, no aria-current (WCAG 1.3.1)',
  TERMS_LINK_DEAD: 'Footer link "Algemene Voorwaarden" points to "#"',
  FORM_FEEDBACK_NOT_ANNOUNCED: 'Form success/error messages lack role="status"/"alert" (WCAG 4.1.3)',
  SECTOR_FILTER_NO_LABEL: 'Member sector <select> has no accessible name (axe: select-name)',
  COLOR_CONTRAST: 'Small uppercase "eyebrow" labels fail colour contrast (axe: color-contrast)',
  DUPLICATE_PAGE_TITLES: 'Several pages reuse the generic home page <title>',
  LOGIN_NO_H1: 'Login page has no h1 heading',
} as const;

/** axe rule ids that currently fail site-wide; excluded from the regression scan, asserted separately. */
export const KnownAxeViolations: Record<string, string[]> = {
  '*': ['color-contrast'],
  '/leden': ['select-name'],
};
