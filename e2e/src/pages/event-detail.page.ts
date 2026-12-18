import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';

export class EventDetailPage extends BasePage {
  readonly backToAgendaLink: Locator;
  readonly descriptionHeading: Locator;
  readonly eventEndedHeading: Locator;
  readonly eventEndedMessage: Locator;

  constructor(page: Page) {
    super(page, Routes.events);
    this.backToAgendaLink = this.main.getByRole('link', { name: 'Terug naar de agenda' });
    this.descriptionHeading = this.main.getByRole('heading', { name: 'Programma & Omschrijving' });
    this.eventEndedHeading = this.main.getByRole('heading', { name: 'Bijeenkomst afgelopen' });
    this.eventEndedMessage = this.main.getByText(/Inschrijven is niet meer mogelijk/);
  }

  /** Factual metadata (Datum / Tijd / Locatie) shown as label + value pairs. */
  detail(label: 'Datum' | 'Tijd' | 'Locatie'): Locator {
    return this.main.getByText(label, { exact: true });
  }

  forEvent(id: string): this {
    this.path = Routes.eventDetail(id);
    return this;
  }
}
