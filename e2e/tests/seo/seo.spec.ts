import { test, expect } from '../../src/fixtures';
import { GENERIC_TITLE, PublicPages } from '../../src/data/pages';
import { KnownIssues } from '../../src/data/known-issues';
import { Routes } from '../../src/data/routes';
import { SiteInfo } from '../../src/data/messages';

test.describe('SEO & document metadata', { tag: '@regression' }, () => {
  for (const { name, path, title } of PublicPages) {
    test(`${name} has the expected title, language and meta description`, async ({ page }) => {
      await page.goto(path);

      await expect(page).toHaveTitle(title);
      await expect(page.locator('html')).toHaveAttribute('lang', SiteInfo.language);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
    });
  }

  const subPages = PublicPages.filter((p) => p.path !== Routes.home);

  for (const { name, path } of subPages.filter((p) => p.hasUniqueTitle)) {
    test(`${name} has a page-specific title`, async ({ page }) => {
      await page.goto(path);

      await expect(page).not.toHaveTitle(GENERIC_TITLE);
    });
  }

  for (const { name, path } of subPages.filter((p) => !p.hasUniqueTitle)) {
    test(`${name} has a page-specific title`, { tag: '@known-issue' }, async ({ page }) => {
      test.fail(true, KnownIssues.DUPLICATE_PAGE_TITLES);
      await page.goto(path);

      await expect(page).not.toHaveTitle(GENERIC_TITLE);
    });
  }

  for (const { name, path } of PublicPages.filter((p) => p.path !== Routes.login)) {
    test(`${name} has exactly one h1`, async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    });
  }

  test('Inloggen has exactly one h1', { tag: '@known-issue' }, async ({ page }) => {
    test.fail(true, KnownIssues.LOGIN_NO_H1);
    await page.goto(Routes.login);

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });

  test('serves a favicon', async ({ page, request }) => {
    await page.goto(Routes.home);
    const href = await page.locator('link[rel="icon"]').first().getAttribute('href');

    const response = await request.get(href!);

    expect(response.ok()).toBe(true);
  });
});
