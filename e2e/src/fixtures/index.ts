import { test as base } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { BoardPage } from '../pages/board.page';
import { ContactPage } from '../pages/contact.page';
import { EventDetailPage } from '../pages/event-detail.page';
import { EventsArchivePage, EventsPage } from '../pages/events.page';
import { ForgotPasswordPage } from '../pages/forgot-password.page';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { MembersPage } from '../pages/members.page';
import { MembershipApplicationPage } from '../pages/membership-application.page';
import { NotFoundPage } from '../pages/not-found.page';
import { PrivacyPage } from '../pages/privacy.page';
import { ApiMock } from '../mocks/api-mock';

interface PageObjects {
  homePage: HomePage;
  boardPage: BoardPage;
  privacyPage: PrivacyPage;
  eventsPage: EventsPage;
  eventsArchivePage: EventsArchivePage;
  eventDetailPage: EventDetailPage;
  membersPage: MembersPage;
  membershipApplicationPage: MembershipApplicationPage;
  loginPage: LoginPage;
  forgotPasswordPage: ForgotPasswordPage;
  contactPage: ContactPage;
  notFoundPage: NotFoundPage;
}

interface TestFixtures extends PageObjects {
  apiMock: ApiMock;
  /** Pre-configured axe-core scanner (WCAG 2.1 A/AA). */
  makeAxeBuilder: () => AxeBuilder;
  /** Uncaught JavaScript errors raised by the page during the test. */
  pageErrors: Error[];
  /** Auto fixture: blocks any un-mocked state-changing API call (see README "Test data & side effects"). */
  mutationGuard: void;
}

export const test = base.extend<TestFixtures>({
  // --- Page objects (lazily created only when a test asks for them) ---
  homePage: async ({ page }, use) => use(new HomePage(page)),
  boardPage: async ({ page }, use) => use(new BoardPage(page)),
  privacyPage: async ({ page }, use) => use(new PrivacyPage(page)),
  eventsPage: async ({ page }, use) => use(new EventsPage(page)),
  eventsArchivePage: async ({ page }, use) => use(new EventsArchivePage(page)),
  eventDetailPage: async ({ page }, use) => use(new EventDetailPage(page)),
  membersPage: async ({ page }, use) => use(new MembersPage(page)),
  membershipApplicationPage: async ({ page }, use) => use(new MembershipApplicationPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  forgotPasswordPage: async ({ page }, use) => use(new ForgotPasswordPage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),
  notFoundPage: async ({ page }, use) => use(new NotFoundPage(page)),

  // --- Infrastructure ---
  apiMock: async ({ page }, use) => use(new ApiMock(page)),

  makeAxeBuilder: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']));
  },

  pageErrors: async ({ page }, use) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    await use(errors);
  },

  mutationGuard: [
    async ({ context }, use, testInfo) => {
      const blocked: string[] = [];
      // Context routes have lower priority than page routes, so explicit mocks in a test win.
      await context.route('**/api/**', async (route) => {
        const request = route.request();
        const isAuth = new URL(request.url()).pathname.startsWith('/api/auth/');
        if (request.method() === 'GET' || isAuth) return route.fallback();
        blocked.push(`${request.method()} ${request.url()}`);
        return route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: '{"error":"blocked by e2e"}',
        });
      });
      await use();
      if (blocked.length > 0) {
        testInfo.annotations.push({ type: 'blocked-mutation', description: blocked.join('\n') });
        throw new Error(
          `Test attempted un-mocked state-changing request(s) against a live environment:\n${blocked.join('\n')}\n` +
            'Mock them with the `apiMock` fixture.',
        );
      }
    },
    { auto: true },
  ],
});

export { expect } from './matchers';
