import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';

/** Shared structure of an event card on the agenda and archive overview. */
export class EventCard {
  readonly title: Locator;
  readonly price: Locator;
  readonly detailLink: Locator;

  constructor(
    readonly root: Locator,
    headingLevel: 2 | 3,
  ) {
    this.title = root.getByRole('heading', { level: headingLevel });
    this.price = root.getByText(/^Prijs: € \d+\.\d{2}$/);
    this.detailLink = root.locator('a[href^="/evenementen/"]').first();
  }
}

abstract class EventOverviewPage extends BasePage {
  /** Event cards: children of the layout container (no list semantics available), identified by their title heading. */
  readonly eventCards: Locator;

  constructor(
    page: Page,
    path: string,
    cardContainer: string,
    private readonly headingLevel: 2 | 3,
  ) {
    super(page, path);
    this.eventCards = this.main.locator(cardContainer).filter({
      has: page.getByRole('heading', { level: headingLevel }),
    });
  }

  card(index: number): EventCard {
    return new EventCard(this.eventCards.nth(index), this.headingLevel);
  }

  cardByTitle(title: string): EventCard {
    return new EventCard(
      this.eventCards.filter({
        has: this.page.getByRole('heading', { level: this.headingLevel, name: title, exact: true }),
      }),
      this.headingLevel,
    );
  }
}

export class EventsPage extends EventOverviewPage {
  readonly archiveLinks: Locator;
  readonly emptyState: Locator;

  constructor(page: Page) {
    // Agenda: stacked cards with an h2 title.
    super(page, Routes.events, 'div.space-y-8 > div', 2);
    this.archiveLinks = this.main.getByRole('link', { name: /^Bekijk archief$/i });
    this.emptyState = this.main.getByRole('heading', { name: 'Geen bijeenkomsten gepland' });
  }
}

export class EventsArchivePage extends EventOverviewPage {
  readonly backToAgendaLink: Locator;
  readonly archivedBadges: Locator;

  constructor(page: Page) {
    // Archive: grid cards with an h3 title.
    super(page, Routes.eventsArchive, 'div.grid > div', 3);
    this.backToAgendaLink = this.main.getByRole('link', { name: 'Terug naar actuele agenda' });
    this.archivedBadges = this.main.getByText('Gearchiveerd', { exact: true });
  }
}
