import { test, expect } from '../../src/fixtures';
import { Routes } from '../../src/data/routes';

const protectedRoutes = [
  { name: 'member profile', path: Routes.profile },
  { name: 'admin area', path: Routes.admin },
];

test.describe('Access control for anonymous visitors', { tag: ['@regression', '@smoke'] }, () => {
  for (const { name, path } of protectedRoutes) {
    test(`${name} (${path}) redirects to the login page`, async ({ page, loginPage }) => {
      await page.goto(path);

      await expect(page).toHaveURL(Routes.login);
      await expect(loginPage.heading).toBeVisible();
    });
  }

  test('no session cookie is set for anonymous visitors', async ({ page, context }) => {
    await page.goto(Routes.home);

    const cookies = await context.cookies();
    expect(cookies.map((cookie) => cookie.name)).not.toContainEqual(expect.stringMatching(/session-token/));
  });
});
