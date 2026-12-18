import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Routes } from '../data/routes';

export class EventDetailPage extends BasePage {
  readonly backToAgendaLink: Locator;
  readonly descriptionHeading: Locator;
  readonly eventEndedHeading: Locator;
  readonly eventEndedMessage: Locator;
  /** Registration form, shown for upcoming events that are not fully booked. */
  readonly registrationHeading: Locator;
  readonly guestTab: Locator;
  readonly memberTab: Locator;
  readonly guestNameInput: Locator;
  readonly guestEmailInput: Locator;
  readonly submitButton: Locator;
  readonly memberLoginLink: Locator;

  constructor(page: Page) {
    super(page, Routes.events);
    this.backToAgendaLink = this.main.getByRole('link', { name: 'Terug naar de agenda' });
    this.descriptionHeading = this.main.getByRole('heading', { name: 'Programma & Omschrijving' });
    this.eventEndedHeading = this.main.getByRole('heading', { name: 'Bijeenkomst afgelopen' });
    this.eventEndedMessage = this.main.getByText(/Inschrijven is niet meer mogelijk/);
    this.registrationHeading = this.main.getByRole('heading', { name: 'Inschrijven voor bijeenkomst' });
    this.guestTab = this.main.getByRole('button', { name: 'Aanmelden als Gast' });
    this.memberTab = this.main.getByRole('button', { name: 'Aanmelden als Lid' });
    this.guestNameInput = this.main.getByLabel(/^Volledige naam/);
    this.guestEmailInput = this.main.getByLabel(/^E-?mail/i);
    this.submitButton = this.main.getByRole('button', { name: /^Inschrijven/ });
    this.memberLoginLink = this.main.getByRole('link', { name: 'Inloggen om je aan te melden' });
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
