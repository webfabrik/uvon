import { test, expect } from '../../src/fixtures';
import { buildMembershipApplication, type MembershipApplication } from '../../src/data/factories';
import { ApiEndpoints } from '../../src/data/routes';
import { Messages, SiteInfo } from '../../src/data/messages';
import { KnownIssues } from '../../src/data/known-issues';
import type { MembershipField } from '../../src/pages/membership-application.page';

const REQUIRED_FIELDS: MembershipField[] = [
  'name',
  'email',
  'phone',
  'companyName',
  'businessSector',
  'description',
];
const INVALID_EMAILS = ['plainaddress', 'missing-at-sign.nl', '@no-local-part.nl', 'two@@at.nl'];
const INVALID_URLS = ['www.no-scheme.nl', 'just text'];

test.describe('Lid worden – information', { tag: '@regression' }, () => {
  test('explains benefits, target audience and the annual fee', async ({ membershipApplicationPage }) => {
    await membershipApplicationPage.goto();

    await expect(membershipApplicationPage.benefitsHeading).toBeVisible();
    await expect(membershipApplicationPage.main.getByRole('heading', { name: 'Voor wie?' })).toBeVisible();
    await expect(membershipApplicationPage.feeInformation).toContainText(SiteInfo.annualFee);
    await expect(membershipApplicationPage.formHeading).toBeVisible();
  });
});

test.describe('Lid worden – application form', { tag: '@regression' }, () => {
  test.beforeEach(async ({ membershipApplicationPage }) => {
    await membershipApplicationPage.goto();
  });

  test('submits a complete application and confirms receipt', async ({
    membershipApplicationPage,
    apiMock,
  }) => {
    const api = await apiMock.succeed(ApiEndpoints.membershipApplication);
    const application = buildMembershipApplication();

    await membershipApplicationPage.submit(application);

    await expect(membershipApplicationPage.feedback(Messages.membershipSuccess)).toBeVisible();
    expect(api.count).toBe(1);
    expect(api.lastPayload<MembershipApplication>()).toEqual(application);
  });

  test('optional website and LinkedIn fields may be left empty', async ({
    membershipApplicationPage,
    apiMock,
  }) => {
    const api = await apiMock.succeed(ApiEndpoints.membershipApplication);
    const application = buildMembershipApplication({ website: undefined, linkedin: undefined });

    await membershipApplicationPage.submit(application);

    await expect(membershipApplicationPage.feedback(Messages.membershipSuccess)).toBeVisible();
    expect(api.lastPayload()).toMatchObject({ website: '', linkedin: '' });
  });

  test('clears the form after a successful submission', async ({ membershipApplicationPage, apiMock }) => {
    await apiMock.succeed(ApiEndpoints.membershipApplication);

    await membershipApplicationPage.submit(buildMembershipApplication());

    await expect(membershipApplicationPage.feedback(Messages.membershipSuccess)).toBeVisible();
    for (const field of Object.values(membershipApplicationPage.fields)) await expect(field).toHaveValue('');
  });

  for (const field of REQUIRED_FIELDS) {
    test(`is not submitted when required field "${field}" is empty`, async ({
      membershipApplicationPage,
      apiMock,
    }) => {
      const api = await apiMock.succeed(ApiEndpoints.membershipApplication);

      await membershipApplicationPage.submit(buildMembershipApplication({ [field]: '' }));

      await expect(membershipApplicationPage.fields[field]).toHaveValidity('valueMissing');
      expect(api.count).toBe(0);
    });
  }

  for (const email of INVALID_EMAILS) {
    test(`rejects malformed e-mail address "${email}"`, async ({ membershipApplicationPage, apiMock }) => {
      const api = await apiMock.succeed(ApiEndpoints.membershipApplication);

      await membershipApplicationPage.submit(buildMembershipApplication({ email }));

      await expect(membershipApplicationPage.fields.email).toHaveValidity('valid', false);
      expect(api.count).toBe(0);
    });
  }

  for (const url of INVALID_URLS) {
    test(`rejects malformed website URL "${url}"`, async ({ membershipApplicationPage, apiMock }) => {
      const api = await apiMock.succeed(ApiEndpoints.membershipApplication);

      await membershipApplicationPage.submit(buildMembershipApplication({ website: url }));

      await expect(membershipApplicationPage.fields.website).toHaveValidity('typeMismatch');
      expect(api.count).toBe(0);
    });
  }

  test('shows the server-provided error message when the application is rejected', async ({
    membershipApplicationPage,
    apiMock,
  }) => {
    const serverError = 'Dit e-mailadres is al bekend bij ons.';
    await apiMock.fail(ApiEndpoints.membershipApplication, 409, { error: serverError });

    await membershipApplicationPage.submit(buildMembershipApplication());

    await expect(membershipApplicationPage.feedback(serverError)).toBeVisible();
    await expect(membershipApplicationPage.feedback(Messages.membershipSuccess)).toBeHidden();
  });

  test('falls back to a generic error message on an unexpected server error', async ({
    membershipApplicationPage,
    apiMock,
  }) => {
    await apiMock.fail(ApiEndpoints.membershipApplication, 500);
    const application = buildMembershipApplication();

    await membershipApplicationPage.submit(application);

    await expect(membershipApplicationPage.feedback(Messages.genericError)).toBeVisible();
    await expect(membershipApplicationPage.fields.name).toHaveValue(application.name);
  });

  test('disables the submit button while the application is being sent', async ({
    membershipApplicationPage,
    apiMock,
  }) => {
    const api = await apiMock.respond(ApiEndpoints.membershipApplication, { delayMs: 1_500 });

    await membershipApplicationPage.submit(buildMembershipApplication());

    await expect(membershipApplicationPage.main.getByRole('button', { name: 'Verwerken...' })).toBeDisabled();
    await expect(membershipApplicationPage.feedback(Messages.membershipSuccess)).toBeVisible();
    expect(api.count).toBe(1);
  });

  test(
    'announces the result to assistive technology',
    { tag: '@known-issue' },
    async ({ membershipApplicationPage, apiMock }) => {
      test.fail(true, KnownIssues.FORM_FEEDBACK_NOT_ANNOUNCED);
      await apiMock.succeed(ApiEndpoints.membershipApplication);

      await membershipApplicationPage.submit(buildMembershipApplication());

      await expect(
        membershipApplicationPage.main
          .getByRole('status')
          .or(membershipApplicationPage.main.getByRole('alert')),
      ).toContainText(Messages.membershipSuccess);
    },
  );
});
