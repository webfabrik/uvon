import { test, expect } from '../../src/fixtures';
import { Routes } from '../../src/data/routes';
import { KnownIssues } from '../../src/data/known-issues';

test.describe('Mobile navigation', { tag: '@mobile' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('collapses the menu behind a toggle button', async ({ homePage }) => {
    const nav = homePage.navigation;
    await expect(nav.logoLink).toBeVisible();
    await expect(nav.mobileMenuToggle).toBeVisible();
    await expect(nav.homeLink).toBeHidden();
  });

  test('toggle reveals all top-level navigation entries', async ({ homePage }) => {
    const nav = homePage.navigation;

    await nav.openMobileMenu();

    await expect(nav.homeLink).toBeVisible();
    await expect(nav.contactLink).toBeVisible();
    await expect(nav.joinLink).toBeVisible();
    await expect(nav.menuButton('Organisatie')).toBeVisible();
    await expect(nav.menuButton('Bijeenkomsten')).toBeVisible();
    await expect(nav.menuButton('Leden')).toBeVisible();
  });

  test('navigating via a sub-menu opens the page and closes the menu', async ({ page, homePage }) => {
    const nav = homePage.navigation;
    await nav.openMobileMenu();

    await nav.navigateTo('Leden', 'Ledenoverzicht');

    await expect(page).toHaveURL(Routes.members);
    await expect(nav.contactLink).toBeHidden();
  });

  test('toggle button has an accessible name', { tag: '@known-issue' }, async ({ homePage }) => {
    test.fail(true, KnownIssues.MOBILE_MENU_BUTTON_NO_NAME);

    await expect(homePage.navigation.mobileMenuToggle).toHaveAccessibleName(/menu/i);
  });
});
