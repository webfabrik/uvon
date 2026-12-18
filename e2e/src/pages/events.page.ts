import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';

/** Shared structure of an event card on the agenda and archive overview. */
export class EventCard {
  readonly title: Locator;
  readonly price: Locator;
  readonly detailLink: Locator;

  constructor(readonly root: Locator) {
    this.title = root.getByRole('heading', { level: 3 });
    this.price = root.getByText(/^Prijs: € \d+\.\d{2}$/);
    this.detailLink = root.locator('a[href^="/evenementen/"]');
  }
}

abstract class EventOverviewPage extends BasePage {
  /** Event cards are the children of the layout grid (no list semantics available). */
  readonly eventCards: Locator;

  constructor(page: Page, path: string) {
    super(page, path);
    this.eventCards = this.main.locator('div.grid > div').filter({
      has: page.getByRole('heading', { level: 3 }),
    });
  }

  card(index: number): EventCard {
    return new EventCard(this.eventCards.nth(index));
  }

  cardByTitle(title: string): EventCard {
    return new EventCard(
      this.eventCards.filter({ has: this.page.getByRole('heading', { level: 3, name: title, exact: true }) }),
    );
  }
}

export class EventsPage extends EventOverviewPage {
  readonly archiveLinks: Locator;
  readonly emptyState: Locator;

  constructor(page: Page) {
    super(page, Routes.events);
    this.archiveLinks = this.main.getByRole('link', { name: /^Bekijk archief$/i });
    this.emptyState = this.main.getByRole('heading', { name: 'Geen bijeenkomsten gepland' });
  }
}

export class EventsArchivePage extends EventOverviewPage {
  readonly backToAgendaLink: Locator;
  readonly archivedBadges: Locator;

  constructor(page: Page) {
    super(page, Routes.eventsArchive);
    this.backToAgendaLink = this.main.getByRole('link', { name: 'Terug naar actuele agenda' });
    this.archivedBadges = this.main.getByText('Gearchiveerd', { exact: true });
  }
}
