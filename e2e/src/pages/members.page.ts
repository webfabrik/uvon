import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';
import { step } from '../utils/step';

export class MemberCard {
  readonly name: Locator;
  readonly websiteLink: Locator;
  readonly linkedInLink: Locator;

  constructor(readonly root: Locator) {
    this.name = root.getByRole('heading', { level: 3 });
    this.websiteLink = root.getByRole('link', { name: 'Website bezoeken' });
    this.linkedInLink = root.getByRole('link', { name: 'LinkedIn Profiel' });
  }
}

/** Public member directory with free-text search and sector filter. */
export class MembersPage extends BasePage {
  readonly searchInput: Locator;
  readonly sectorFilter: Locator;
  readonly resultCount: Locator;
  readonly noResultsMessage: Locator;
  /** Member cards are the children of the results grid (no list semantics available). */
  readonly memberCards: Locator;
  readonly memberNames: Locator;

  constructor(page: Page) {
    super(page, Routes.members);
    this.searchInput = this.main.getByRole('textbox', { name: 'Zoek op naam, bedrijf of omschrijving...' });
    this.sectorFilter = this.main.getByRole('combobox');
    this.resultCount = this.main.getByText(/^\d+ (lid|leden) gevonden\.$/);
    this.noResultsMessage = this.main.getByText('Geen leden gevonden die voldoen aan de zoekcriteria.');
    this.memberCards = this.main.locator('div.grid > div').filter({
      has: page.getByRole('heading', { level: 3 }),
    });
    this.memberNames = this.memberCards.getByRole('heading', { level: 3 });
  }

  memberCard(name: string): MemberCard {
    return new MemberCard(
      this.memberCards.filter({ has: this.page.getByRole('heading', { level: 3, name, exact: true }) }),
    );
  }

  @step()
  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
  }

  @step()
  async filterBySector(sector: string): Promise<void> {
    await this.sectorFilter.selectOption({ label: sector });
  }

  /** Real sector options (excluding the "Alle Sectoren" reset option). */
  async sectorOptions(): Promise<string[]> {
    const labels = await this.sectorFilter.getByRole('option').allTextContents();
    return labels.map((label) => label.trim()).filter((label) => label !== 'Alle Sectoren');
  }

  async expectResultCount(count: number): Promise<void> {
    await expect(this.memberCards).toHaveCount(count);
    await expect(this.resultCount).toHaveText(`${count} ${count === 1 ? 'lid' : 'leden'} gevonden.`);
  }
}
