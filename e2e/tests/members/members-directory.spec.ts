import { test, expect } from '../../src/fixtures';
import { Messages } from '../../src/data/messages';
import { KnownIssues } from '../../src/data/known-issues';

/**
 * The directory shows live data, so expectations are derived from what the page renders
 * (e.g. a member's own name) instead of hard-coding member records.
 */
test.describe('Ledenoverzicht – member directory', { tag: '@regression' }, () => {
  test.beforeEach(async ({ membersPage }) => {
    await membersPage.goto();
  });

  test('shows all members with a result count that matches the cards', async ({ membersPage }) => {
    await expect(membersPage.memberCards).not.toHaveCount(0);
    const total = await membersPage.memberCards.count();

    await membersPage.expectResultCount(total);
    await expect(membersPage.sectorFilter).toHaveValue('');
  });

  test('search by full name returns that member', async ({ membersPage }) => {
    const name = (await membersPage.memberNames.first().textContent())!.trim();

    await membersPage.search(name);

    await expect(membersPage.memberNames).toContainText([name]);
    await expect(membersPage.memberNames.filter({ hasText: name })).toHaveCount(1);
  });

  test('search is case-insensitive and matches partial terms', async ({ membersPage }) => {
    const name = (await membersPage.memberNames.first().textContent())!.trim();
    const partialUpperCase = name.split(' ')[0].toUpperCase();

    await membersPage.search(partialUpperCase);

    await expect(membersPage.memberNames.filter({ hasText: name })).toHaveCount(1);
  });

  test('search without matches shows a helpful empty state', async ({ membersPage }) => {
    await membersPage.search('zzz-no-member-matches-this-zzz');

    await expect(membersPage.noResultsMessage).toHaveText(Messages.noMembersFound);
    await expect(membersPage.memberCards).toHaveCount(0);
  });

  test('clearing the search restores the full list', async ({ membersPage }) => {
    const total = await membersPage.memberCards.count();
    await membersPage.search('zzz-no-member-matches-this-zzz');
    await expect(membersPage.memberCards).toHaveCount(0);

    await membersPage.search('');

    await membersPage.expectResultCount(total);
  });

  test('sector filter only shows members of the selected sector', async ({ membersPage }) => {
    const total = await membersPage.memberCards.count();
    const sectors = await membersPage.sectorOptions();
    expect(sectors.length).toBeGreaterThan(0);
    let filteredTotal = 0;

    for (const sector of sectors) {
      await test.step(`filter on "${sector}"`, async () => {
        await membersPage.filterBySector(sector);

        await expect(membersPage.resultCount).toBeVisible();
        const cards = await membersPage.memberCards.all();
        for (const card of cards) await expect(card).toContainText(sector);
        await membersPage.expectResultCount(cards.length);
        filteredTotal += cards.length;
      });
    }

    // Every member belongs to exactly one sector: the filtered sets partition the full list.
    expect(filteredTotal).toBe(total);
  });

  test('"Alle Sectoren" resets the sector filter', async ({ membersPage }) => {
    const total = await membersPage.memberCards.count();
    const [firstSector] = await membersPage.sectorOptions();
    await membersPage.filterBySector(firstSector);

    await membersPage.filterBySector('Alle Sectoren');

    await membersPage.expectResultCount(total);
  });

  test('search and sector filter are combined (AND)', async ({ membersPage }) => {
    const sectors = await membersPage.sectorOptions();
    await membersPage.filterBySector(sectors[0]);
    const nameInSector = (await membersPage.memberNames.first().textContent())!.trim();
    await membersPage.filterBySector(sectors[1]);

    await membersPage.search(nameInSector);

    await expect(membersPage.noResultsMessage).toBeVisible();
  });

  test('external member links open in a new, isolated tab', async ({ membersPage }) => {
    const links = membersPage.main.getByRole('link', { name: /Website bezoeken|LinkedIn Profiel/ });
    await expect(links).not.toHaveCount(0);

    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /^https:\/\//);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('sector filter has an accessible name', { tag: '@known-issue' }, async ({ membersPage }) => {
    test.fail(true, KnownIssues.SECTOR_FILTER_NO_LABEL);

    await expect(membersPage.sectorFilter).toHaveAccessibleName(/sector/i);
  });
});
