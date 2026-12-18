import { test, expect } from '../../src/fixtures';

const REQUIRED_BOARD_ROLES = ['Voorzitter', 'Penningmeester', 'Secretaris'];

test.describe('Bestuur & Commissies', { tag: '@regression' }, () => {
  test.beforeEach(async ({ boardPage }) => {
    await boardPage.goto();
  });

  test('lists the board and the programme/PR committee', async ({ boardPage }) => {
    await expect(boardPage.boardSection).toBeVisible();
    await expect(boardPage.committeeSection).toBeVisible();
  });

  test('board contains the legally required roles', async ({ boardPage }) => {
    // Dutch associations must have at least a chair, treasurer and secretary.
    for (const role of REQUIRED_BOARD_ROLES) {
      await expect(
        boardPage.personCards(boardPage.boardSection).getByText(role, { exact: true }),
      ).toHaveCount(1);
    }
  });

  test('every board member has a name, a role and a photo with matching alt text', async ({ boardPage }) => {
    const cards = boardPage.personCards(boardPage.boardSection);
    await expect(cards).not.toHaveCount(0);

    for (const card of await cards.all()) {
      const name = (await card.getByRole('heading', { level: 3 }).textContent())?.trim() ?? '';
      expect(name, 'board member name').not.toBe('');
      await expect(card.getByRole('img', { name, exact: true })).toBeVisible();
      await expect(card).toContainText(/Voorzitter|Penningmeester|Secretaris|Algemeen bestuurslid/);
    }
  });

  test('every committee member has a name and a photo with matching alt text', async ({ boardPage }) => {
    const cards = boardPage.personCards(boardPage.committeeSection);
    await expect(cards).not.toHaveCount(0);

    for (const card of await cards.all()) {
      const name = (await card.getByRole('heading', { level: 3 }).textContent())?.trim() ?? '';
      await expect(card.getByRole('img', { name, exact: true })).toBeVisible();
    }
  });

  test('people are listed only once per section', async ({ boardPage }) => {
    for (const section of [boardPage.boardSection, boardPage.committeeSection]) {
      const names = await boardPage.personNames(section).allTextContents();
      expect(new Set(names).size, `duplicate names: ${names.join(', ')}`).toBe(names.length);
    }
  });
});
