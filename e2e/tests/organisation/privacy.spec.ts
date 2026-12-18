import { test, expect } from '../../src/fixtures';
import { ExternalLinks } from '../../src/data/routes';
import { parseDutchDate } from '../../src/utils/dates';

test.describe('Privacyverklaring', { tag: '@regression' }, () => {
  test.beforeEach(async ({ privacyPage }) => {
    await privacyPage.goto();
  });

  test('shows a "last updated" date that is not in the future', async ({ privacyPage }) => {
    await expect(privacyPage.lastUpdated).toBeVisible();
    const updated = parseDutchDate((await privacyPage.lastUpdated.textContent()) ?? '');

    expect(updated.getTime()).toBeLessThanOrEqual(Date.now());
  });

  test('sections are numbered sequentially and cover the GDPR essentials', async ({ privacyPage }) => {
    const headings = await privacyPage.sectionHeadings.allTextContents();

    headings.forEach((heading, index) => expect(heading).toMatch(new RegExp(`^${index + 1}\\. `)));
    expect(headings.join(' | ')).toMatch(/Persoonsgegevens die wij verwerken/);
    expect(headings.join(' | ')).toMatch(/bewaren/);
    expect(headings.join(' | ')).toMatch(/inzien, aanpassen of verwijderen/);
    expect(headings.join(' | ')).toMatch(/Beveiliging/);
  });

  test('offers an e-mail address to exercise privacy rights', async ({ privacyPage }) => {
    await expect(privacyPage.contactEmailLinks.first()).toHaveAttribute('href', ExternalLinks.email);
  });
});
