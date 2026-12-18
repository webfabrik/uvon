import { test, expect } from '../../src/fixtures';
import { Routes } from '../../src/data/routes';
import { parseDutchDate } from '../../src/utils/dates';

test.describe('Agenda', { tag: '@regression' }, () => {
  test.beforeEach(async ({ eventsPage }) => {
    await eventsPage.goto();
  });

  test('lists the upcoming events', async ({ eventsPage }) => {
    // prisma/seed.ts always creates upcoming events (dates relative to the day of seeding).
    await expect(eventsPage.eventCards.first()).toBeVisible();
    await expect(eventsPage.emptyState).toBeHidden();
  });

  test('archive link opens the archive', async ({ page, eventsPage }) => {
    await eventsPage.archiveLinks.first().click();

    await expect(page).toHaveURL(Routes.eventsArchive);
  });
});

test.describe('Archief', { tag: '@regression' }, () => {
  test.beforeEach(async ({ eventsArchivePage }) => {
    await eventsArchivePage.goto();
  });

  test('every archived event shows title, archived badge, date, price and a review link', async ({
    eventsArchivePage,
  }) => {
    const cards = eventsArchivePage.eventCards;
    await expect(cards).not.toHaveCount(0);
    await expect(eventsArchivePage.archivedBadges).toHaveCount(await cards.count());

    for (let i = 0; i < (await cards.count()); i++) {
      const card = eventsArchivePage.card(i);
      await expect(card.title).not.toBeEmpty();
      await expect(card.root).toContainText(/\d{1,2} \w+ \d{4}/);
      await expect(card.root).toContainText(/\d{2}:\d{2} - \d{2}:\d{2} uur/);
      await expect(card.price).toBeVisible();
      await expect(card.detailLink).toHaveText('Terugblik bekijken');
    }
  });

  test('only contains events from the past', async ({ eventsArchivePage }) => {
    const texts = await eventsArchivePage.eventCards.allInnerTexts();
    const today = new Date();

    for (const text of texts) expect(parseDutchDate(text).getTime()).toBeLessThan(today.getTime());
  });

  test('is sorted from most recent to oldest', async ({ eventsArchivePage }) => {
    const dates = (await eventsArchivePage.eventCards.allInnerTexts()).map((t) =>
      parseDutchDate(t).getTime(),
    );

    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  test('"Terug naar actuele agenda" returns to the agenda', async ({ page, eventsArchivePage }) => {
    await eventsArchivePage.backToAgendaLink.click();

    await expect(page).toHaveURL(Routes.events);
  });
});

test.describe('Event detail', { tag: '@regression' }, () => {
  test('opening an archived event shows its details and that registration is closed', async ({
    page,
    eventsArchivePage,
    eventDetailPage,
  }) => {
    await eventsArchivePage.goto();
    const card = eventsArchivePage.card(0);
    const title = (await card.title.textContent())?.trim() ?? '';

    await card.detailLink.click();

    await expect(page).toHaveURL(/\/evenementen\/[0-9a-f-]{36}$/);
    await expect(eventDetailPage.heading).toHaveText(title);
    for (const label of ['Datum', 'Tijd', 'Locatie'] as const) {
      await expect(eventDetailPage.detail(label)).toBeVisible();
    }
    await expect(eventDetailPage.descriptionHeading).toBeVisible();
    await expect(eventDetailPage.eventEndedHeading).toBeVisible();
    await expect(eventDetailPage.eventEndedMessage).toBeVisible();
  });

  test('opening an upcoming event shows its details and the registration form', async ({
    page,
    eventsPage,
    eventDetailPage,
  }) => {
    await eventsPage.goto();
    const card = eventsPage.card(0);
    const title = (await card.title.textContent())?.trim() ?? '';

    await card.detailLink.click();

    await expect(page).toHaveURL(/\/evenementen\/[0-9a-f-]{36}$/);
    await expect(eventDetailPage.heading).toHaveText(title);
    await expect(eventDetailPage.eventEndedHeading).toBeHidden();
    await expect(eventDetailPage.registrationHeading).toBeVisible();
    await expect(eventDetailPage.guestNameInput).toBeVisible();
    await expect(eventDetailPage.guestEmailInput).toBeVisible();
    await expect(eventDetailPage.submitButton).toBeEnabled();
  });

  test('members who are not logged in are sent to the login page to register', async ({
    eventsPage,
    eventDetailPage,
  }) => {
    await eventsPage.goto();
    await eventsPage.card(0).detailLink.click();

    await eventDetailPage.memberTab.click();

    await expect(eventDetailPage.memberLoginLink).toBeVisible();
    await expect(eventDetailPage.memberLoginLink).toHaveAttribute(
      'href',
      /^\/leden\/login\?callbackUrl=%2Fevenementen%2F[0-9a-f-]{36}$/,
    );
    await expect(eventDetailPage.submitButton).toBeHidden();
  });

  test('"Terug naar de agenda" returns to the agenda', async ({
    page,
    eventsArchivePage,
    eventDetailPage,
  }) => {
    await eventsArchivePage.goto();
    await eventsArchivePage.card(0).detailLink.click();

    await eventDetailPage.backToAgendaLink.click();

    await expect(page).toHaveURL(Routes.events);
  });

  test('an unknown event id responds with 404', async ({ page }) => {
    const response = await page.goto(Routes.eventDetail('00000000-0000-0000-0000-000000000000'));

    expect(response?.status()).toBe(404);
  });
});
