import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { HeroCarouselComponent } from './components/hero-carousel.component';
import { Routes } from '../data/routes';

export class HomePage extends BasePage {
  readonly carousel: HeroCarouselComponent;
  readonly agendaCta: Locator;
  readonly heroJoinCta: Locator;
  readonly benefitsHeading: Locator;
  readonly benefits: Locator;
  readonly upcomingEventsHeading: Locator;
  readonly allEventsLink: Locator;
  readonly noUpcomingEventsMessage: Locator;
  /** Links to individual event detail pages (`/evenementen/<id>`) in the agenda teaser. */
  readonly upcomingEventLinks: Locator;
  readonly applyForMembershipCta: Locator;
  readonly contactCta: Locator;

  constructor(page: Page) {
    super(page, Routes.home);
    this.carousel = new HeroCarouselComponent(page);
    this.agendaCta = this.carousel.root.getByRole('link', { name: 'Bekijk onze agenda' });
    this.heroJoinCta = this.carousel.root.getByRole('link', { name: 'Lid worden' });
    this.benefitsHeading = this.main.getByRole('heading', { name: 'Waarom kiezen voor UVON Noord-Brabant?' });
    this.benefits = this.main.getByRole('heading', { level: 3 }).filter({
      hasText: /Dynamisch Netwerk|Inspirerende Thema's|Halen & Brengen/,
    });
    this.upcomingEventsHeading = this.main.getByRole('heading', { name: 'Onze komende bijeenkomsten' });
    this.allEventsLink = this.main.getByRole('link', { name: 'Bekijk alle bijeenkomsten' });
    this.noUpcomingEventsMessage = this.main.getByRole('heading', { name: 'Geen geplande bijeenkomsten' });
    this.upcomingEventLinks = this.main.locator('a[href^="/evenementen/"]');
    this.applyForMembershipCta = this.main.getByRole('link', { name: 'Lidmaatschap aanvragen' });
    this.contactCta = this.main.getByRole('link', { name: 'Neem contact op' });
  }
}
