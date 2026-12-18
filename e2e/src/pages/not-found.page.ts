import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class NotFoundPage extends BasePage {
  readonly message: Locator;

  constructor(page: Page) {
    super(page, '/this-page-does-not-exist');
    this.message = this.main.getByRole('heading', { level: 2, name: 'This page could not be found.' });
  }
}
