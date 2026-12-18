import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';

export class PrivacyPage extends BasePage {
  readonly lastUpdated: Locator;
  readonly sectionHeadings: Locator;
  readonly contactEmailLinks: Locator;

  constructor(page: Page) {
    super(page, Routes.privacy);
    this.lastUpdated = this.main.getByText(/^Laatst bijgewerkt: \d{1,2} \w+ \d{4}$/);
    this.sectionHeadings = this.main.getByRole('heading', { level: 2 });
    this.contactEmailLinks = this.main.getByRole('link', { name: 'info@uvonnoordbrabant.nl' });
  }
}
