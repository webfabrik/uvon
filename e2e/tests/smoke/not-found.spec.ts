import { test, expect } from '../../src/fixtures';
import { Routes } from '../../src/data/routes';

test.describe('Unknown URLs', { tag: ['@regression', '@smoke'] }, () => {
  test('respond with a 404 page that keeps the site navigation', async ({ page, notFoundPage }) => {
    const response = await page.goto(notFoundPage.path);

    expect(response?.status()).toBe(404);
    await expect(notFoundPage.heading).toHaveText('404');
    await expect(notFoundPage.message).toBeVisible();
    await expect(notFoundPage.navigation.logoLink).toBeVisible();
  });

  test('visitors can return home from the 404 page', async ({ page, notFoundPage }) => {
    await page.goto(notFoundPage.path);

    await notFoundPage.navigation.logoLink.click();

    await expect(page).toHaveURL(Routes.home);
  });
});
