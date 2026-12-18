import { test, expect } from '../../src/fixtures';
import { PublicPages } from '../../src/data/pages';
import { KnownAxeViolations, KnownIssues } from '../../src/data/known-issues';
import { Routes } from '../../src/data/routes';

/**
 * Automated WCAG 2.1 A/AA scan with axe-core.
 * Known, reported violations are excluded so the scan catches NEW regressions;
 * the known ones are asserted separately with test.fail() so their fix is noticed.
 */
test.describe('Accessibility (WCAG 2.1 AA)', { tag: '@a11y' }, () => {
  for (const { name, path } of PublicPages) {
    test(`${name} has no new axe violations`, async ({ page, makeAxeBuilder }, testInfo) => {
      await page.goto(path);
      await expect(page.getByRole('main')).toBeVisible();
      const knownRules = [...KnownAxeViolations['*'], ...(KnownAxeViolations[path] ?? [])];

      const results = await makeAxeBuilder().disableRules(knownRules).analyze();

      await testInfo.attach('axe-results', {
        body: JSON.stringify(results.violations, null, 2),
        contentType: 'application/json',
      });
      expect(
        results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) – ${v.help}`),
      ).toEqual([]);
    });
  }

  test('keyboard users can reach the main navigation with Tab', async ({ page, homePage }) => {
    await homePage.goto();

    await page.keyboard.press('Tab');

    await expect(homePage.navigation.logoLink).toBeFocused();
  });

  test('all images on the home page have alternative text', async ({ page, homePage }) => {
    await homePage.goto();

    const imagesWithoutAlt = page.locator('img:not([alt])');
    await expect(imagesWithoutAlt).toHaveCount(0);
  });
});

test.describe('Accessibility – known violations', { tag: ['@a11y', '@known-issue'] }, () => {
  test('text colour contrast meets WCAG AA', async ({ page, makeAxeBuilder }) => {
    test.fail(true, KnownIssues.COLOR_CONTRAST);
    await page.goto(Routes.home);

    const results = await makeAxeBuilder().withRules(['color-contrast']).analyze();

    expect(results.violations).toEqual([]);
  });

  test('member directory form controls are labelled', async ({ page, makeAxeBuilder }) => {
    test.fail(true, KnownIssues.SECTOR_FILTER_NO_LABEL);
    await page.goto(Routes.members);

    const results = await makeAxeBuilder().withRules(['select-name']).analyze();

    expect(results.violations).toEqual([]);
  });
});
