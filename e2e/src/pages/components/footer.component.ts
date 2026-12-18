import type { Locator, Page } from '@playwright/test';

export type SocialNetwork = 'Facebook' | 'LinkedIn' | 'Instagram';

/** Site footer: CTA, social links, sitemap, contact details and legal links. */
export class FooterComponent {
  readonly root: Locator;
  readonly ctaLink: Locator;
  readonly emailLink: Locator;
  readonly privacyLink: Locator;
  readonly termsLink: Locator;
  readonly copyright: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('contentinfo');
    this.ctaLink = this.root.getByRole('link', { name: 'Lees meer & Meld je aan' });
    this.emailLink = this.root.getByRole('link', { name: 'info@uvonnoordbrabant.nl' });
    this.privacyLink = this.root.getByRole('link', { name: 'Privacyverklaring' });
    this.termsLink = this.root.getByRole('link', { name: 'Algemene Voorwaarden' });
    this.copyright = this.root.getByText(/© \d{4} UVON Noord-Brabant/);
  }

  socialLink(network: SocialNetwork): Locator {
    return this.root.getByRole('link', { name: network, exact: true });
  }

  sitemapLink(name: string): Locator {
    return this.root.getByRole('listitem').getByRole('link', { name, exact: true });
  }
}
