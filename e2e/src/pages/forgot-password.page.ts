import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';
import { step } from '../utils/step';

export class ForgotPasswordPage extends BasePage {
  readonly emailInput: Locator;
  readonly submitButton: Locator;
  readonly backToLoginLink: Locator;

  constructor(page: Page) {
    super(page, Routes.forgotPassword);
    this.emailInput = this.main.getByLabel('E-mailadres');
    this.submitButton = this.main.getByRole('button', { name: 'Stuur mij een link' });
    this.backToLoginLink = this.main.getByRole('link', { name: 'Terug naar inloggen' });
  }

  feedback(text: string): Locator {
    return this.main.getByText(text, { exact: true });
  }

  @step()
  async requestReset(email: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.submitButton.click();
  }
}
