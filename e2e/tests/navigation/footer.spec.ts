import { test, expect } from '../../src/fixtures';
import { ExternalLinks, Routes } from '../../src/data/routes';
import { KnownIssues } from '../../src/data/known-issues';
import { SiteInfo } from '../../src/data/messages';
import type { SocialNetwork } from '../../src/pages/components/footer.component';

const socialLinks: { network: SocialNetwork; href: string }[] = [
  { network: 'Facebook', href: ExternalLinks.facebook },
  { network: 'LinkedIn', href: ExternalLinks.linkedIn },
  { network: 'Instagram', href: ExternalLinks.instagram },
];

const sitemap = [
  { link: 'Home', path: Routes.home },
  { link: 'Bestuur & Commissies', path: Routes.board },
  { link: 'Bijeenkomsten', path: Routes.events },
  { link: 'Ledenoverzicht', path: Routes.members },
  { link: 'Contact', path: Routes.contact },
];

test.describe('Footer', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  for (const { network, href } of socialLinks) {
    test(`${network} link opens the official profile in a new, isolated tab`, async ({ homePage }) => {
      const link = homePage.footer.socialLink(network);

      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    });
  }

  for (const { link, path } of sitemap) {
    test(`sitemap link "${link}" navigates to ${path}`, async ({ page, privacyPage }) => {
      // Start on a page that is not a sitemap target, so every link causes a real navigation.
      await privacyPage.goto();

      await privacyPage.footer.sitemapLink(link).click();

      await expect(page).toHaveURL(path);
    });
  }

  test('shows the association contact and registration details', async ({ homePage }) => {
    const { footer } = homePage;
    await expect(footer.emailLink).toHaveAttribute('href', ExternalLinks.email);
    await expect(footer.root).toContainText(SiteInfo.iban);
    await expect(footer.root).toContainText(`KvK: ${SiteInfo.kvk}`);
  });

  test('shows a copyright notice for the current year', async ({ homePage }) => {
    await expect(homePage.footer.copyright).toContainText(`© ${new Date().getFullYear()}`);
  });

  test('call-to-action leads to the membership application page', async ({ page, homePage }) => {
    await homePage.footer.ctaLink.click();

    await expect(page).toHaveURL(Routes.membershipApplication);
  });

  test('privacy statement link opens the privacy page', async ({ page, homePage }) => {
    await homePage.footer.privacyLink.click();

    await expect(page).toHaveURL(Routes.privacy);
  });

  test('terms & conditions link points to a real page', { tag: '@known-issue' }, async ({ homePage }) => {
    test.fail(true, KnownIssues.TERMS_LINK_DEAD);

    await expect(homePage.footer.termsLink).not.toHaveAttribute('href', '#');
  });
});
