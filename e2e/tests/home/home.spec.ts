import { test, expect } from '../../src/fixtures';
import { Routes } from '../../src/data/routes';

test.describe('Home page', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('introduces the network with its three core benefits', async ({ homePage }) => {
    await expect(homePage.benefitsHeading).toBeVisible();
    await expect(homePage.benefits).toHaveText([
      'Dynamisch Netwerk',
      "Inspirerende Thema's",
      'Halen & Brengen',
    ]);
  });

  test('hero "Bekijk onze agenda" opens the agenda', async ({ page, homePage }) => {
    await homePage.agendaCta.click();

    await expect(page).toHaveURL(Routes.events);
  });

  test('hero "Lid worden" opens the membership application', async ({ page, homePage }) => {
    await homePage.heroJoinCta.click();

    await expect(page).toHaveURL(Routes.membershipApplication);
  });

  test('agenda teaser shows upcoming events or an explanatory empty state', async ({ homePage }) => {
    await expect(homePage.upcomingEventsHeading).toBeVisible();
    // Live data: either upcoming events are listed, or the empty state explains why not.
    await expect(homePage.upcomingEventLinks.first().or(homePage.noUpcomingEventsMessage)).toBeVisible();
  });

  test('"Bekijk alle bijeenkomsten" opens the agenda', async ({ page, homePage }) => {
    await homePage.allEventsLink.click();

    await expect(page).toHaveURL(Routes.events);
  });

  test('membership call-to-action links to application and contact', async ({ homePage }) => {
    await expect(homePage.applyForMembershipCta).toHaveAttribute('href', Routes.membershipApplication);
    await expect(homePage.contactCta).toHaveAttribute('href', Routes.contact);
  });
});

test.describe('Home page – hero carousel', { tag: '@regression' }, () => {
  const TOTAL_SLIDES = 15;

  test.beforeEach(async ({ page, homePage }) => {
    // Freeze time so autoplay cannot interfere with manual navigation assertions;
    // tests that need autoplay advance the clock explicitly.
    const now = new Date();
    await page.clock.install({ time: now });
    await page.clock.pauseAt(new Date(now.getTime() + 1_000));
    await homePage.goto();
  });

  test('starts on the first slide with one dot per slide', async ({ homePage }) => {
    const { carousel } = homePage;

    await expect(carousel.dots).toHaveCount(TOTAL_SLIDES);
    await carousel.expectActiveSlide(1, TOTAL_SLIDES);
    await expect(carousel.activeSlide.getByRole('img')).toHaveAccessibleName(/.+/);
  });

  test('"Volgende foto" advances to the next slide', async ({ homePage }) => {
    await homePage.carousel.nextButton.click();

    await homePage.carousel.expectActiveSlide(2, TOTAL_SLIDES);
  });

  test('"Vorige foto" on the first slide wraps around to the last slide', async ({ homePage }) => {
    await homePage.carousel.previousButton.click();

    await homePage.carousel.expectActiveSlide(TOTAL_SLIDES, TOTAL_SLIDES);
  });

  test('"Volgende foto" on the last slide wraps around to the first slide', async ({ homePage }) => {
    await homePage.carousel.goToSlide(TOTAL_SLIDES);

    await homePage.carousel.nextButton.click();

    await homePage.carousel.expectActiveSlide(1, TOTAL_SLIDES);
  });

  test('a dot jumps directly to its slide', async ({ homePage }) => {
    await homePage.carousel.goToSlide(5);

    await homePage.carousel.expectActiveSlide(5, TOTAL_SLIDES);
  });

  test('autoplay advances to the next slide after a few seconds', async ({ page, homePage }) => {
    await homePage.carousel.expectActiveSlide(1, TOTAL_SLIDES);

    await page.clock.runFor(6_000);

    await homePage.carousel.expectActiveSlide(2, TOTAL_SLIDES);
  });
});
