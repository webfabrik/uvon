import { test, expect } from '../../src/fixtures';
import { MenuItems, type MenuName } from '../../src/pages/components/navigation.component';
import { Routes } from '../../src/data/routes';
import { KnownIssues } from '../../src/data/known-issues';

const menuDestinations: { menu: MenuName; item: string; path: string; heading: string }[] = [
  { menu: 'Organisatie', item: 'Bestuur & Commissies', path: Routes.board, heading: 'Bestuur & Commissies' },
  { menu: 'Organisatie', item: 'Privacyverklaring', path: Routes.privacy, heading: 'Privacyverklaring' },
  { menu: 'Bijeenkomsten', item: 'Agenda', path: Routes.events, heading: 'Bijeenkomsten & Agenda' },
  { menu: 'Bijeenkomsten', item: 'Archief', path: Routes.eventsArchive, heading: 'Archief Bijeenkomsten' },
  { menu: 'Leden', item: 'Ledenoverzicht', path: Routes.members, heading: 'Ledenoverzicht' },
  { menu: 'Leden', item: 'Lid Worden', path: Routes.membershipApplication, heading: 'Lid worden van UVON' },
  {
    menu: 'Leden',
    item: 'Inloggen',
    path: Routes.login,
    heading: 'Log in om uw profiel en verenigingsdocumenten te beheren',
  },
];

test.describe('Header navigation (desktop)', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('shows the logo, top-level links and dropdown menus', async ({ homePage }) => {
    const nav = homePage.navigation;
    await expect(nav.logoLink).toBeVisible();
    await expect(nav.homeLink).toBeVisible();
    await expect(nav.contactLink).toBeVisible();
    await expect(nav.joinLink).toBeVisible();
    for (const menu of Object.keys(MenuItems) as MenuName[]) {
      await expect(nav.menuButton(menu)).toBeVisible();
    }
  });

  for (const [menu, items] of Object.entries(MenuItems) as [MenuName, readonly string[]][]) {
    test(`"${menu}" dropdown is collapsed by default and reveals its items on click`, async ({
      homePage,
    }) => {
      const nav = homePage.navigation;
      await expect(nav.link(items[0])).toBeHidden();

      await nav.openMenu(menu);

      for (const item of items) await expect(nav.link(item)).toBeVisible();
    });
  }

  for (const { menu, item, path, heading } of menuDestinations) {
    test(`"${menu} › ${item}" navigates to ${path}`, async ({ page, homePage }) => {
      await homePage.navigation.navigateTo(menu, item);

      await expect(page).toHaveURL(path);
      await expect(page.getByRole('main').getByRole('heading', { name: heading })).toBeVisible();
    });
  }

  test('opening one dropdown closes the other', async ({ homePage }) => {
    const nav = homePage.navigation;
    await nav.openMenu('Organisatie');

    await nav.openMenu('Leden');

    await expect(nav.link('Bestuur & Commissies')).toBeHidden();
    await expect(nav.link('Ledenoverzicht')).toBeVisible();
  });

  test('dropdown closes when clicking outside of it', async ({ homePage }) => {
    const nav = homePage.navigation;
    await nav.openMenu('Organisatie');

    await homePage.heading.click();

    await expect(nav.link('Bestuur & Commissies')).toBeHidden();
  });

  test('dropdown opens on hover', async ({ homePage }) => {
    await homePage.navigation.menuButton('Bijeenkomsten').hover();

    await expect(homePage.navigation.link('Archief')).toBeVisible();
  });

  test('logo navigates back to the home page', async ({ page, contactPage }) => {
    await contactPage.goto();

    await contactPage.navigation.logoLink.click();

    await expect(page).toHaveURL(Routes.home);
  });

  test('top-level "Contact" and "Lid worden" links navigate to their pages', async ({ page, homePage }) => {
    await homePage.navigation.contactLink.click();
    await expect(page).toHaveURL(Routes.contact);

    await homePage.navigation.joinLink.click();
    await expect(page).toHaveURL(Routes.membershipApplication);
  });
});

test.describe('Header navigation – accessibility defects', { tag: ['@regression', '@known-issue'] }, () => {
  test('dropdown buttons expose their expanded state', async ({ homePage }) => {
    test.fail(true, KnownIssues.DROPDOWN_NO_ARIA_EXPANDED);
    await homePage.goto();
    const button = homePage.navigation.menuButton('Organisatie');
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await button.click();

    await expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  test('current page is marked with aria-current', async ({ contactPage }) => {
    test.fail(true, KnownIssues.NAV_NO_ARIA_CURRENT);
    await contactPage.goto();

    await expect(contactPage.navigation.contactLink).toHaveAttribute('aria-current', 'page');
  });
});
