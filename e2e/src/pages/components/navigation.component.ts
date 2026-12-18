import { expect, type Locator, type Page } from '@playwright/test';
import { step } from '../../utils/step';

export type MenuName = 'Organisatie' | 'Bijeenkomsten' | 'Leden';

export const MenuItems = {
  Organisatie: ['Bestuur & Commissies', 'Privacyverklaring'],
  Bijeenkomsten: ['Agenda', 'Archief'],
  Leden: ['Ledenoverzicht', 'Lid Worden', 'Inloggen'],
} as const satisfies Record<MenuName, readonly string[]>;

/** Site header: logo, top-level links, dropdown menus and the mobile hamburger menu. */
export class NavigationComponent {
  readonly root: Locator;
  readonly logoLink: Locator;
  readonly homeLink: Locator;
  readonly contactLink: Locator;
  readonly joinLink: Locator;
  /**
   * The hamburger button has no accessible name (known a11y defect), so it cannot be
   * located by role + name. It is the first button in the header on small viewports.
   * TODO: switch to getByRole('button', { name: 'Menu' }) once an aria-label is added.
   */
  readonly mobileMenuToggle: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation');
    this.logoLink = this.root.getByRole('link', { name: 'UVON Noord-Brabant, naar de homepage' });
    this.homeLink = this.root.getByRole('link', { name: 'Home', exact: true });
    this.contactLink = this.root.getByRole('link', { name: 'Contact', exact: true });
    this.joinLink = this.root.getByRole('link', { name: 'Lid worden', exact: true });
    this.mobileMenuToggle = this.root.getByRole('button').first();
  }

  menuButton(menu: MenuName): Locator {
    return this.root.getByRole('button', { name: menu, exact: true });
  }

  link(name: string): Locator {
    return this.root.getByRole('link', { name, exact: true });
  }

  @step()
  async openMenu(menu: MenuName): Promise<void> {
    await this.menuButton(menu).click();
    await expect(this.link(MenuItems[menu][0])).toBeVisible();
  }

  @step()
  async navigateTo(menu: MenuName, item: string): Promise<void> {
    await this.openMenu(menu);
    await this.link(item).click();
  }

  @step()
  async openMobileMenu(): Promise<void> {
    await this.mobileMenuToggle.click();
    await expect(this.homeLink).toBeVisible();
  }
}
