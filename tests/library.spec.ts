import { openChecklist, openMoreOptions } from './hunt-controls';
import { test, expect, type Page } from '@playwright/test';
import { christmasPack } from '../src/data/packs/christmasPack';
import { PACKS } from '../src/data/packs';
import { scriptureFreezeFramesPack } from '../src/data/packs/scriptureFreezeFramesPack';
import { scriptureDetectivesPack } from '../src/data/packs/scriptureDetectivesPack';
import { createPaths, validatePacks } from '../src/data/packs/defineThemePack';

const detectiveClues = scriptureDetectivesPack.categories.flatMap(category => category.challenges);

async function play(page: Page, title: string, path = 'A') {
  const device = page.getByRole('button', { name: /Play on this device/ });
  if (await device.getAttribute('aria-expanded') === 'false') await device.click();
  await page.getByRole('button', { name: title, exact: true }).click();
  await page.getByRole('button', { name: 'Playing with several teams?', exact: true }).click();
  await page.getByRole('button', { name: new RegExp(`Path ${path}`) }).first().click();
  await page.getByRole('button', { name: `Let's go on Path ${path}` }).click();
  await page.getByRole('button', { name: 'Start the hunt', exact: true }).click();
}

async function library(page: Page) {
  await openChecklist(page);
  await openMoreOptions(page);
  await page.getByRole('menuitem', { name: 'Back to home' }).click();await page.getByRole('button',{name:'Go to home',exact:true}).click();
}

test('library presents every registered game and opens every detail page on phone and desktop', async ({ page }, info) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Hunt together' })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 568 });
  for (const name of ['Join an event', 'Start an event']) {
    await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator('.gl-card')).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('event-first-phone.png'), fullPage: true, animations: 'disabled' });
  await expect(page.getByText('Discover what they teach about Christ.', { exact: false })).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: /Play on this device/ }).click();
  await expect(page.locator('.gl-card')).toHaveCount(PACKS.length);
  await expect(page.getByRole('button', { name: PACKS[0].title, exact: true })).toBeInViewport({ ratio: 1 });
  for (const pack of PACKS) {
    const device = page.getByRole('button', { name: /Play on this device/ });
    if (await device.getAttribute('aria-expanded') === 'false') await device.click();
    await page.getByRole('button', { name: pack.title, exact: true }).click();
    await expect(page.getByText(pack.blurb, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'All games', exact: true }).click();
    // Back from a game's page, the games are still open and in view.
    await expect(page.locator('.gl-card').first()).toBeInViewport();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('chooser-phone.png'), fullPage: true, animations: 'disabled' });
  await page.setViewportSize({ width: 1280, height: 1000 });
  await expect.poll(() => page.locator('.gl-card').evaluateAll(cards => cards[0].getBoundingClientRect().top === cards[1].getBoundingClientRect().top)).toBe(true);
  await page.screenshot({ path: info.outputPath('chooser-desktop.png'), fullPage: true, animations: 'disabled' });
  expect(await page.locator('button button').count()).toBe(0);
});

test('Christmas paths spread teams across six departments and keep each pair of clues together', () => {
  const { paths, categories } = christmasPack;
  expect(paths.map(path => path.id)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
  expect(categories).toHaveLength(6);
  const departments = categories.flatMap(group => group.challenges.map(() => group.title));
  for (let step = 0; step < 12; step += 2) {
    const stops = paths.map(path => departments[path.order[step] - 1]);
    expect(new Set(stops).size).toBe(6);
    for (const [i, path] of paths.entries()) {
      expect(departments[path.order[step + 1] - 1]).toBe(stops[i]);
      if (step === 0) expect(path.name).toContain(stops[i]);
    }
  }
});

test('switching games preserves independent progress, paths, and the viewed clue', async ({ page }) => {
  await page.goto('./');
  await play(page, christmasPack.title, 'B');
  await page.getByRole('button', { name: 'Mark as done', exact: true }).click();
  await library(page);
  await expect(page.getByRole('progressbar', { name: 'Christmas Store Hunt progress' })).toHaveAttribute('aria-valuenow', '1');
  await play(page, 'Scripture Detectives', 'D');
  await page.getByRole('button', { name: 'Mark as done', exact: true }).click();
  await page.getByRole('button', { name: 'Next clue', exact: true }).last().click();
  await library(page);
  await page.getByRole('button', { name: 'Continue Christmas Store Hunt', exact: true }).click();
  await expect(page.locator('h3')).toHaveText(christmasPack.categories[1].challenges[0].title);
  await expect(page.getByText('Groceries', { exact: true })).toBeVisible();
  await expect(page.getByText('Nailed it!', { exact: true })).toBeVisible();
  await library(page);
  await page.getByRole('button', { name: 'Continue Scripture Detectives', exact: true }).click();
  await expect(page.locator('h3')).toHaveText(detectiveClues[2].title);
  await expect(page.getByText('Nailed it!', { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(page.locator('h3')).toHaveText(detectiveClues[2].title);
});

test('freeze frame story ideas stay folded until requested and disappear when a team finishes the scene', async ({ page, context }) => {
  await page.goto('./');
  await expect(page.getByText(/Ready for offline hunting/).first()).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await play(page, scriptureFreezeFramesPack.title);
  const toggle = page.getByText('Need a story idea?', { exact: true });
  const scenes = scriptureFreezeFramesPack.categories.flatMap(category => category.challenges);
  expect(scenes).toHaveLength(6);
  for (const scene of scenes) {
    await expect(page.getByRole('heading', { name: scene.title, exact: true })).toBeVisible();
    const ideas = scene.teamStoryIdeas ?? [];
    expect(ideas).toHaveLength(3);
    for (const idea of ideas) await expect(page.getByText(idea, { exact: true })).toBeHidden();
    await toggle.click();
    for (const idea of ideas) await expect(page.getByText(idea, { exact: true })).toBeVisible();
    if (scene.number === 1) {
      await page.getByRole('button', { name: 'Next clue', exact: true }).click();
      await page.getByRole('button', { name: 'Previous clue', exact: true }).click();
      await expect(page.getByText(ideas[0], { exact: true })).toBeHidden();
      await toggle.click();
    }
    await page.getByRole('button', { name: 'Mark as done', exact: true }).click();
    await expect(toggle).toHaveCount(0);
    if (scene.number < scenes.length) await page.getByRole('button', { name: 'Next clue', exact: true }).click();
  }
});

test('scripture clues work offline before completion, then reveal discussion; route crosses categories', async ({ page, context }, info) => {
  await page.goto('./');
  await expect(page.getByText('Ready for offline hunting', { exact: false })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await play(page, 'Scripture Detectives', 'D');
  const first = scriptureDetectivesPack.categories[0].challenges[0];
  await expect(page.getByRole('region', { name: `Scripture clue: ${first.title}` })).toContainText(first.scriptureClue!.excerpt);
  await expect(page.getByRole('link', { name: /Read the full passage/ })).toHaveAttribute('href', first.scriptureClue!.url);
  await expect(page.getByText(first.gospelConnection, { exact: true })).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('scripture-phone.png'), animations: 'disabled' });
  await page.locator('input[type=file]').setInputFiles({ name: 'clue.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="gold"/></svg>') });
  await expect(page.getByText(first.gospelConnection, { exact: true })).toBeVisible();
  for (const number of [3, 5, 7, 9, 11, 2]) {
    await page.getByRole('button', { name: 'Next clue', exact: true }).last().click();
    await expect(page.locator('h3')).toHaveText(detectiveClues[number - 1].title);
  }
  await page.reload();
  await expect(page.locator('h3')).toHaveText(detectiveClues[1].title);
});

test('12 challenge games show correct results, bonus totals, and library results action', async ({ page }) => {
  await page.goto('./');
  const pack = scriptureDetectivesPack;
  await page.evaluate(({ id, ids }) => {
    localStorage.setItem('activePackId', JSON.stringify(id));
    localStorage.setItem('pathByPack', JSON.stringify({ [id]: 'A' }));
    localStorage.setItem('startedByPack', JSON.stringify({ [id]: true }));
    localStorage.setItem('completedChallenges:' + id, JSON.stringify(ids));
  }, { id: pack.id, ids: pack.categories.flatMap(category => category.challenges.map(challenge => challenge.id)) });
  await page.reload();
  await page.getByRole('button', { name: 'View Scripture Detectives results', exact: true }).click();
  await expect(page.getByText('You finished all 12 clues.', { exact: false })).toBeVisible();
  await expect(page.getByText(pack.discussionPrompt!, { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'You Did All 12!' })).toBeAttached();
  await expect(page.getByText('3 more discoveries for your team.', { exact: false })).toBeAttached();
  await expect(page.getByText('All 15!', { exact: false })).toHaveCount(0);
});

test('pack registry rejects unsafe identities and routes; future counts generate complete routes', () => {
  expect(() => validatePacks(PACKS)).not.toThrow();
  for (const count of [1, 7, 12, 15, 20]) {
    for (const path of createPaths(count)) expect([...path.order].sort((a, b) => a - b)).toEqual(Array.from({ length: count }, (_, i) => i + 1));
  }
  const badRoute = structuredClone(scriptureDetectivesPack);
  badRoute.paths[0].order[1] = badRoute.paths[0].order[0];
  expect(() => validatePacks([badRoute])).toThrow(/exactly once/);
  const badId = structuredClone(scriptureDetectivesPack);
  badId.categories[0].challenges[1].id = badId.categories[0].challenges[0].id;
  expect(() => validatePacks([badId])).toThrow(/Duplicate challenge/);
  const clues = scriptureDetectivesPack.categories.flatMap(category => category.challenges);
  expect(clues.filter(clue => clue.scriptureClue?.collection === 'Bible')).toHaveLength(6);
  expect(clues.filter(clue => clue.scriptureClue?.collection === 'Book of Mormon')).toHaveLength(6);
});

for (const pack of PACKS.filter(game => game.playMode !== 'choice')) {
  test(`${pack.title} reveals each discussion and all bonus questions`, async ({ page }) => {
    await page.goto('./');
    await play(page, pack.title);
    const clues = pack.categories.flatMap(category => category.challenges);
    for (const [index, clue] of clues.entries()) {
      await expect(page.getByRole('heading', { name: clue.title, exact: true })).toBeVisible();
      await expect(page.getByText(clue.photoTarget!, { exact: true })).toBeVisible();
      await expect(page.getByText(clue.gospelConnection, { exact: true })).toHaveCount(0);
      if (clue.photoHint) {
        const hint = page.getByText(clue.photoHint, { exact: true });
        await expect(hint).toBeHidden();
        await page.getByText('Need a hint?', { exact: true }).click();
        await expect(hint).toBeVisible();
        await expect(page.getByText(clue.gospelConnection, { exact: true })).toHaveCount(0);
      }
      await page.getByRole('button', { name: 'Mark as done', exact: true }).click();
      await expect(page.getByText('Need a hint?', { exact: true })).toHaveCount(0);
      await expect(page.getByText(clue.gospelConnection, { exact: true })).toBeVisible();
      // Finish out of order so the final discussion must follow the team’s actual last clue.
      if (index === 0) await page.getByRole('button', { name: 'Undo', exact: true }).click();
      if (index < clues.length - 1) await page.getByRole('button', { name: 'Next clue', exact: true }).click();
    }
    await page.getByRole('button', { name: `Next unfinished clue: ${clues[0].title}`, exact: true }).click();
    const last = page.getByRole('region', { name: 'Last discovery' });
    if (pack.id === 'christmas') {
      await page.locator('input[type=file]').setInputFiles({
        name: 'last.svg', mimeType: 'image/svg+xml',
        buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="gold"/></svg>'),
      });
      await expect(last.getByRole('img', { name: `Your find for ${clues[0].title}` })).toBeVisible();
    } else {
      await page.getByRole('button', { name: 'Mark as done', exact: true }).click();
      await expect(last.getByRole('img')).toHaveCount(0);
    }
    await expect(last.getByText(clues[0].gospelConnection, { exact: true })).toBeVisible();
    await expect(page.getByText(pack.discussionPrompt!, { exact: true })).toBeVisible();
    for (const bonus of pack.bonusItems) {
      const card = page.getByRole('button', { name: bonus.title, exact: true });
      await expect(card).toHaveAccessibleDescription(bonus.hint);
      await card.click();
      await expect(card).toHaveAccessibleDescription(bonus.connection);
      await expect(card).toHaveAttribute('aria-expanded', 'true');
    }
  });
}
