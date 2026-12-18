import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';
import { step } from '../utils/step';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly joinLink: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(page: Page) {
    super(page, Routes.login);
    this.emailInput = this.main.getByLabel('E-mailadres');
    this.passwordInput = this.main.getByLabel('Wachtwoord', { exact: true });
    this.submitButton = this.main.getByRole('button', { name: 'Inloggen' });
    this.joinLink = this.main.getByRole('link', { name: 'Meld je hier aan' });
    this.forgotPasswordLink = this.main.getByRole('link', {
      name: 'Wachtwoord vergeten of nog geen wachtwoord?',
    });
  }

  /** The login page uses an h2 as its primary heading (no h1 – reported as an a11y/SEO finding). */
  override get heading(): Locator {
    return this.main.getByRole('heading', {
      name: 'Log in om uw profiel en verenigingsdocumenten te beheren',
    });
  }

  feedback(text: string): Locator {
    return this.main.getByText(text, { exact: true });
  }

  @step()
  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  @step()
  async loginAndExpectSuccess(email: string, password: string): Promise<void> {
    await this.login(email, password);
    await expect(this.page).not.toHaveURL(/\/leden\/login/);
  }
}
