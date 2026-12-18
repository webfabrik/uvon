import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';
import type { ContactMessage } from '../data/factories';
import { step } from '../utils/step';

export type ContactField = keyof ContactMessage;

export class ContactPage extends BasePage {
  readonly contactDetailsHeading: Locator;
  readonly emailLink: Locator;
  readonly formHeading: Locator;
  readonly fields: Record<ContactField, Locator>;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page, Routes.contact);
    this.contactDetailsHeading = this.main.getByRole('heading', { name: 'Contactgegevens' });
    this.emailLink = this.main.getByRole('link', { name: 'info@uvonnoordbrabant.nl' });
    this.formHeading = this.main.getByRole('heading', { name: 'Stuur ons een bericht' });
    this.fields = {
      name: this.main.getByLabel('Naam'),
      email: this.main.getByLabel('E-mailadres'),
      subject: this.main.getByLabel('Onderwerp'),
      message: this.main.getByLabel('Bericht'),
    };
    this.submitButton = this.main.getByRole('button', { name: /Bericht verzenden|Verzenden\.\.\./ });
  }

  feedback(text: string): Locator {
    return this.main.getByText(text, { exact: true });
  }

  @step()
  async fillForm(data: Partial<ContactMessage>): Promise<void> {
    for (const [field, value] of Object.entries(data) as [ContactField, string | undefined][]) {
      if (value !== undefined) await this.fields[field].fill(value);
    }
  }

  @step()
  async submit(data: Partial<ContactMessage>): Promise<void> {
    await this.fillForm(data);
    await this.submitButton.click();
  }
}
