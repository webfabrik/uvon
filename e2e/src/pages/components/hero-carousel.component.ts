import { expect, type Locator, type Page } from '@playwright/test';
import { step } from '../../utils/step';

/**
 * Home page photo carousel (WAI-ARIA carousel pattern).
 * Inactive slides are `aria-hidden`, so `getByRole('group')` only ever resolves the visible slide.
 */
export class HeroCarouselComponent {
  readonly root: Locator;
  readonly activeSlide: Locator;
  readonly nextButton: Locator;
  readonly previousButton: Locator;
  readonly dots: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('region', { name: "Foto's van UVON-bijeenkomsten" });
    this.activeSlide = this.root.getByRole('group');
    this.nextButton = this.root.getByRole('button', { name: 'Volgende foto' });
    this.previousButton = this.root.getByRole('button', { name: 'Vorige foto' });
    this.dots = this.root.getByRole('button', { name: /^Ga naar foto \d+$/ });
  }

  dot(slideNumber: number): Locator {
    return this.root.getByRole('button', { name: `Ga naar foto ${slideNumber}`, exact: true });
  }

  @step()
  async goToSlide(slideNumber: number): Promise<void> {
    await this.dot(slideNumber).click();
  }

  async expectActiveSlide(slideNumber: number, total: number): Promise<void> {
    await expect(this.activeSlide).toHaveAccessibleName(`Foto ${slideNumber} van ${total}`);
    await expect(this.dot(slideNumber)).toHaveAttribute('aria-current', 'true');
  }
}
