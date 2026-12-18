import { test, expect } from '../../src/fixtures';
import { buildContactMessage, type ContactMessage } from '../../src/data/factories';
import { ApiEndpoints, ExternalLinks } from '../../src/data/routes';
import { Messages, SiteInfo } from '../../src/data/messages';
import type { ContactField } from '../../src/pages/contact.page';

const REQUIRED_FIELDS: ContactField[] = ['name', 'email', 'subject', 'message'];
const INVALID_EMAILS = ['plainaddress', 'missing-at-sign.nl', '@no-local-part.nl'];

test.describe('Contact – details', { tag: '@regression' }, () => {
  test('shows e-mail, bank and chamber of commerce details', async ({ contactPage }) => {
    await contactPage.goto();

    await expect(contactPage.contactDetailsHeading).toBeVisible();
    await expect(contactPage.emailLink).toHaveAttribute('href', ExternalLinks.email);
    await expect(contactPage.main).toContainText(SiteInfo.iban);
    await expect(contactPage.main).toContainText(SiteInfo.kvk);
  });
});

test.describe('Contact – message form', { tag: '@regression' }, () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.goto();
  });

  test('sends a message and confirms it', { tag: '@smoke' }, async ({ contactPage, apiMock }) => {
    const api = await apiMock.succeed(ApiEndpoints.contact);
    const message = buildContactMessage();

    await contactPage.submit(message);

    await expect(contactPage.feedback(Messages.contactSuccess)).toBeVisible();
    expect(api.count).toBe(1);
    expect(api.lastPayload<ContactMessage>()).toEqual(message);
  });

  test('clears the form after the message is sent', async ({ contactPage, apiMock }) => {
    await apiMock.succeed(ApiEndpoints.contact);

    await contactPage.submit(buildContactMessage());

    await expect(contactPage.feedback(Messages.contactSuccess)).toBeVisible();
    for (const field of Object.values(contactPage.fields)) await expect(field).toHaveValue('');
  });

  test('preserves special characters and line breaks in the message', async ({ contactPage, apiMock }) => {
    const api = await apiMock.succeed(ApiEndpoints.contact);
    const message = buildContactMessage({
      name: 'Zoë van der Heijden-’t Hart',
      message: 'Regel 1\nRegel 2 – met € en <b>geen HTML</b> & "quotes"',
    });

    await contactPage.submit(message);

    await expect(contactPage.feedback(Messages.contactSuccess)).toBeVisible();
    expect(api.lastPayload()).toEqual(message);
  });

  for (const field of REQUIRED_FIELDS) {
    test(`is not sent when required field "${field}" is empty`, async ({ contactPage, apiMock }) => {
      const api = await apiMock.succeed(ApiEndpoints.contact);

      await contactPage.submit(buildContactMessage({ [field]: '' }));

      await expect(contactPage.fields[field]).toHaveValidity('valueMissing');
      expect(api.count).toBe(0);
    });
  }

  test('whitespace-only input passes client-side validation (server must validate)', async ({
    contactPage,
    apiMock,
  }) => {
    const api = await apiMock.succeed(ApiEndpoints.contact);

    await contactPage.submit(buildContactMessage({ name: '   ' }));

    // Characterisation test: native `required` accepts whitespace, so the request IS sent.
    // The API therefore has to trim/validate input itself.
    await expect.poll(() => api.count).toBe(1);
    expect(api.lastPayload()).toMatchObject({ name: '   ' });
  });

  for (const email of INVALID_EMAILS) {
    test(`rejects malformed e-mail address "${email}"`, async ({ contactPage, apiMock }) => {
      const api = await apiMock.succeed(ApiEndpoints.contact);

      await contactPage.submit(buildContactMessage({ email }));

      await expect(contactPage.fields.email).toHaveValidity('valid', false);
      expect(api.count).toBe(0);
    });
  }

  test('shows the server-provided error message and keeps the input', async ({ contactPage, apiMock }) => {
    const serverError = 'Te veel berichten verstuurd. Probeer het later opnieuw.';
    await apiMock.fail(ApiEndpoints.contact, 429, { error: serverError });
    const message = buildContactMessage();

    await contactPage.submit(message);

    await expect(contactPage.feedback(serverError)).toBeVisible();
    await expect(contactPage.fields.message).toHaveValue(message.message);
  });

  test('falls back to a generic error message on an unexpected server error', async ({
    contactPage,
    apiMock,
  }) => {
    await apiMock.fail(ApiEndpoints.contact, 500);

    await contactPage.submit(buildContactMessage());

    await expect(contactPage.feedback(Messages.genericError)).toBeVisible();
  });

  test('shows a loading state and prevents double submission', async ({ contactPage, apiMock }) => {
    const api = await apiMock.respond(ApiEndpoints.contact, { delayMs: 1_500 });

    await contactPage.submit(buildContactMessage());

    await expect(contactPage.submitButton).toHaveText(Messages.contactSending);
    await expect(contactPage.submitButton).toBeDisabled();
    await expect(contactPage.feedback(Messages.contactSuccess)).toBeVisible();
    expect(api.count).toBe(1);
  });
});
