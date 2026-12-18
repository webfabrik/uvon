import { test, expect } from '../../src/fixtures';
import { ApiEndpoints, Routes } from '../../src/data/routes';
import { Messages } from '../../src/data/messages';

test.describe('Forgotten password', { tag: '@regression' }, () => {
  test.beforeEach(async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.goto();
  });

  test('confirms the request and hides the form', async ({ forgotPasswordPage, apiMock }) => {
    const confirmation =
      'Als dit e-mailadres bij ons bekend is, ontvang je binnen enkele minuten een e-mail.';
    const api = await apiMock.succeed(ApiEndpoints.passwordReset, { message: confirmation });

    await forgotPasswordPage.requestReset('member@example.com');

    await expect(forgotPasswordPage.feedback(confirmation)).toBeVisible();
    await expect(forgotPasswordPage.emailInput).toBeHidden();
    expect(api.lastPayload()).toEqual({ email: 'member@example.com' });
  });

  test('shows the server-provided error message', async ({ forgotPasswordPage, apiMock }) => {
    await apiMock.fail(ApiEndpoints.passwordReset, 429, { error: 'Te veel verzoeken.' });

    await forgotPasswordPage.requestReset('member@example.com');

    await expect(forgotPasswordPage.feedback('Te veel verzoeken.')).toBeVisible();
    await expect(forgotPasswordPage.emailInput).toBeVisible();
  });

  test('falls back to a generic error message on an unexpected server error', async ({
    forgotPasswordPage,
    apiMock,
  }) => {
    await apiMock.fail(ApiEndpoints.passwordReset, 500);

    await forgotPasswordPage.requestReset('member@example.com');

    await expect(forgotPasswordPage.feedback(Messages.genericError)).toBeVisible();
  });

  test('reports a lost connection', async ({ forgotPasswordPage, apiMock }) => {
    await apiMock.networkError(ApiEndpoints.passwordReset);

    await forgotPasswordPage.requestReset('member@example.com');

    await expect(forgotPasswordPage.feedback(Messages.connectionLost)).toBeVisible();
  });

  test('requires a well-formed e-mail address', async ({ forgotPasswordPage, apiMock }) => {
    const api = await apiMock.succeed(ApiEndpoints.passwordReset);

    await forgotPasswordPage.requestReset('not-an-email');

    await expect(forgotPasswordPage.emailInput).toHaveValidity('typeMismatch');
    expect(api.count).toBe(0);
  });

  test('"Terug naar inloggen" returns to the login page', async ({ page, forgotPasswordPage }) => {
    await forgotPasswordPage.backToLoginLink.click();

    await expect(page).toHaveURL(Routes.login);
  });
});
