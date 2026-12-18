import { test, expect } from '../../src/fixtures';
import { PublicPages } from '../../src/data/pages';

/**
 * Smoke: every public page is reachable, renders its primary content and layout,
 * and raises no uncaught JavaScript errors. Viewport-agnostic (runs on desktop and mobile).
 */
test.describe('Public pages are available', { tag: '@smoke' }, () => {
  for (const { name, path, heading } of PublicPages) {
    test(`${name} (${path}) loads without errors`, async ({ page, pageErrors }) => {
      const response = await page.goto(path);

      expect(response?.status(), 'HTTP status').toBe(200);
      await expect(page.getByRole('main').getByRole('heading', { name: heading })).toBeVisible();
      await expect(page.getByRole('navigation')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
      expect(pageErrors, 'uncaught page errors').toEqual([]);
    });
  }
});
