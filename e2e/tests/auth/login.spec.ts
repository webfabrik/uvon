import { test, expect } from '../../src/fixtures';
import { ApiEndpoints, Routes } from '../../src/data/routes';
import { Messages } from '../../src/data/messages';
import { env } from '../../src/utils/env';

/**
 * The production login endpoint is rate-limited (brute-force protection), so UI behaviour is
 * verified against a mocked NextAuth response. A single real round-trip runs in
 * "Member login – live backend" below.
 */
test.describe('Member login', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('shows the login form with a masked password field', async ({ loginPage }) => {
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.submitButton).toBeEnabled();
  });

  test('sends the credentials with a CSRF token', async ({ loginPage, apiMock }) => {
    const auth = await apiMock.authFailure(ApiEndpoints.credentialsLogin, Messages.invalidCredentials);

    await loginPage.login('member@example.com', 'Secret-123!');

    await expect.poll(() => auth.count).toBe(1);
    expect(auth.lastPayload()).toMatchObject({
      email: 'member@example.com',
      password: 'Secret-123!',
      csrfToken: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
  });

  test('rejects wrong credentials with a generic message and stays on the page', async ({
    page,
    loginPage,
    apiMock,
  }) => {
    await apiMock.authFailure(ApiEndpoints.credentialsLogin, Messages.invalidCredentials);

    await loginPage.login('member@example.com', 'Wrong-Password-1!');

    await expect(loginPage.feedback(Messages.invalidCredentials)).toBeVisible();
    await expect(page).toHaveURL(Routes.login);
    await expect(loginPage.submitButton).toBeEnabled();
  });

  test('informs the user when too many attempts were made', async ({ loginPage, apiMock }) => {
    await apiMock.authFailure(ApiEndpoints.credentialsLogin, Messages.loginRateLimited);

    await loginPage.login('member@example.com', 'Wrong-Password-1!');

    await expect(loginPage.feedback(Messages.loginRateLimited)).toBeVisible();
  });

  test('shows a loading state while signing in', async ({ loginPage, apiMock }) => {
    await apiMock.authFailure(ApiEndpoints.credentialsLogin, Messages.invalidCredentials, { delayMs: 1_500 });

    await loginPage.login('member@example.com', 'Wrong-Password-1!');

    await expect(loginPage.main.getByRole('button', { name: 'Inloggen...' })).toBeDisabled();
    await expect(loginPage.feedback(Messages.invalidCredentials)).toBeVisible();
  });

  test('does not call the auth API when fields are empty', async ({ loginPage, apiMock }) => {
    const auth = await apiMock.authFailure(ApiEndpoints.credentialsLogin, Messages.invalidCredentials);

    await loginPage.submitButton.click();

    await expect(loginPage.emailInput).toHaveValidity('valueMissing');
    expect(auth.count).toBe(0);
  });

  test('requires a password', async ({ loginPage }) => {
    await loginPage.emailInput.fill('member@example.com');

    await loginPage.submitButton.click();

    await expect(loginPage.passwordInput).toHaveValidity('valueMissing');
  });

  test('requires a well-formed e-mail address', async ({ loginPage }) => {
    await loginPage.login('not-an-email', 'whatever');

    await expect(loginPage.emailInput).toHaveValidity('typeMismatch');
  });

  test('links to the membership application', async ({ page, loginPage }) => {
    await loginPage.joinLink.click();

    await expect(page).toHaveURL(Routes.membershipApplication);
  });

  test('links to the forgotten-password flow', async ({ page, loginPage }) => {
    await loginPage.forgotPasswordLink.click();

    await expect(page).toHaveURL(Routes.forgotPassword);
  });
});

test.describe('Member login – live backend', { tag: ['@regression', '@smoke'] }, () => {
  // One real attempt per suite run: repeated failed logins trigger the server's rate limiter.
  test.skip(
    ({ browserName, isMobile }) => browserName !== 'chromium' || isMobile,
    'Runs once, on desktop Chromium',
  );

  test('rejects unknown credentials without creating a session', async ({ page, context, loginPage }) => {
    await loginPage.goto();

    await loginPage.login('e2e-unknown-user@example.com', 'Definitely-Wrong-Password-1!');

    // Either answer proves the backend refused the login; the rate-limit message appears
    // when the suite ran repeatedly from the same IP within 15 minutes.
    await expect(
      loginPage.feedback(Messages.invalidCredentials).or(loginPage.feedback(Messages.loginRateLimited)),
    ).toBeVisible();
    await expect(page).toHaveURL(Routes.login);
    const cookieNames = (await context.cookies()).map((cookie) => cookie.name);
    expect(cookieNames).not.toContainEqual(expect.stringMatching(/session-token/));
  });
});

test.describe('Member login with a real test account', { tag: '@regression' }, () => {
  test.skip(!env.hasMemberCredentials, 'Set MEMBER_EMAIL and MEMBER_PASSWORD to run authenticated tests');

  test('a member can log in and reach the protected profile page', async ({ page, loginPage }) => {
    await loginPage.goto();

    await loginPage.loginAndExpectSuccess(env.memberEmail, env.memberPassword);
    await page.goto(Routes.profile);

    await expect(page).toHaveURL(Routes.profile);
  });
});
