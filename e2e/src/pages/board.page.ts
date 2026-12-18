import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';

export class BoardPage extends BasePage {
  readonly boardSection: Locator;
  readonly committeeSection: Locator;

  constructor(page: Page) {
    super(page, Routes.board);
    this.boardSection = this.section('Het Bestuur');
    this.committeeSection = this.section('Programma- en PR-commissie');
  }

  /** A content block: the innermost element that wraps the given h2 and its content. */
  private section(title: string): Locator {
    return this.main
      .locator('div')
      .filter({ has: this.page.getByRole('heading', { level: 2, name: title }) })
      .last();
  }

  /**
   * Person cards inside a section. The markup offers no list semantics or test ids,
   * so cards are resolved as the direct children of the section's layout grid.
   */
  personCards(section: Locator): Locator {
    return section.locator('div.grid > div');
  }

  personCard(section: Locator, name: string): Locator {
    return this.personCards(section).filter({
      has: this.page.getByRole('heading', { level: 3, name, exact: true }),
    });
  }

  personNames(section: Locator): Locator {
    return section.getByRole('heading', { level: 3 });
  }
}
