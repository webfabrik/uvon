import { expect, type Locator, type Page } from '@playwright/test';
import { FooterComponent } from './components/footer.component';
import { NavigationComponent } from './components/navigation.component';
import { step } from '../utils/step';

/**
 * Shared behaviour of every page: layout components (header / footer),
 * navigation and a common "page is ready" contract.
 */
export abstract class BasePage {
  readonly navigation: NavigationComponent;
  readonly footer: FooterComponent;
  readonly main: Locator;

  /**
   * @param page Playwright page
   * @param path Relative URL of the page (see `Routes`)
   */
  constructor(
    readonly page: Page,
    public path: string,
  ) {
    this.navigation = new NavigationComponent(page);
    this.footer = new FooterComponent(page);
    this.main = page.getByRole('main');
  }

  /** The page's primary heading. Override when a page does not use an h1. */
  get heading(): Locator {
    return this.main.getByRole('heading', { level: 1 });
  }

  @step()
  async goto(): Promise<void> {
    await this.page.goto(this.path);
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(this.urlPattern());
    await expect(this.heading).toBeVisible();
  }

  protected urlPattern(): RegExp {
    const escaped = this.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`${escaped}/?(\\?.*)?$`);
  }
}
