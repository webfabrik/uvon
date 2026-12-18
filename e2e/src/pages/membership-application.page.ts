import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';
import type { MembershipApplication } from '../data/factories';
import { step } from '../utils/step';

export type MembershipField = keyof MembershipApplication;

export class MembershipApplicationPage extends BasePage {
  readonly benefitsHeading: Locator;
  readonly feeInformation: Locator;
  readonly formHeading: Locator;
  readonly fields: Record<MembershipField, Locator>;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page, Routes.membershipApplication);
    this.benefitsHeading = this.main.getByRole('heading', { name: 'Wat biedt UVON jou?' });
    this.feeInformation = this.main.getByText(/Het lidmaatschap bedraagt € \d+ per kalenderjaar/);
    this.formHeading = this.main.getByRole('heading', { name: 'Meld je aan als lid' });
    this.fields = {
      name: this.main.getByLabel('Volledige naam'),
      email: this.main.getByLabel('E-mailadres'),
      phone: this.main.getByLabel('Telefoonnummer'),
      companyName: this.main.getByLabel('Bedrijfsnaam'),
      businessSector: this.main.getByLabel('Branche / Sector'),
      website: this.main.getByLabel('Website URL'),
      linkedin: this.main.getByLabel('LinkedIn Profiel URL'),
      description: this.main.getByLabel('Korte omschrijving van jezelf en je onderneming'),
    };
    this.submitButton = this.main.getByRole('button', { name: 'Lidmaatschap aanvragen' });
  }

  feedback(text: string): Locator {
    return this.main.getByText(text, { exact: true });
  }

  @step()
  async fillForm(data: Partial<MembershipApplication>): Promise<void> {
    for (const [field, value] of Object.entries(data) as [MembershipField, string | undefined][]) {
      if (value !== undefined) await this.fields[field].fill(value);
    }
  }

  @step()
  async submit(data: Partial<MembershipApplication>): Promise<void> {
    await this.fillForm(data);
    await this.submitButton.click();
  }
}
