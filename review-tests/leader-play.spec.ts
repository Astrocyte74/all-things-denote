import { test, expect, type Page } from '@playwright/test';
import { PACKS } from '../src/data/packs';

const events = 'http://127.0.0.1:8788/events';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const dashboard = (page: Page) => page.getByRole('menuitem', { name: 'Leader dashboard' });

async function join(page: Page) {
  await page.getByRole('radio').first().locator('..').click();
  await button(page, 'Join & start hunt').click();
}

for (const pack of PACKS) {
  test(`a leader plays and resumes one team in ${pack.title}`, async ({ page, request }, info) => {
    const click = (name: string) => button(page, name).click();
    const title = 'Youth night';
    const headers = { 'CF-Connecting-IP': crypto.randomUUID() };
    const create = async () => {
      if (pack.id === 'christmas') {
        await page.route(events, route => route.continue({ headers: { ...route.request().headers(), ...headers } }));
        await page.goto('./');
        await click('Start an event');
        await page.getByRole('radio', { name: /Christmas story/ }).locator('..').click();
        await click('Next');
        await page.getByRole('textbox', { name: 'Event name', exact: true }).fill(title);
        await click('Next');
        const created = page.waitForResponse(r => r.url() === events && r.request().method() === 'POST');
        await click('Create event & show QR');
        return (await created).json();
      }
      const response = await request.post(events, { headers, data: { title, packId: pack.id } });
      expect(response.status()).toBe(201);
      return response.json();
    };
    const { access, snapshot } = await create();
    const endpoint = events + '/' + access.eventId;
    const auth = { headers: { Authorization: 'Bearer ' + access.token } };
    const state = async () => (await request.get(endpoint, auth)).json();
    try {
      if (pack.id !== 'christmas') await page.goto(`./#event=${access.eventId}&leader=${access.token}&show=invite`);
      const dialog = page.getByRole('dialog', { name: 'Invite QR code' });
      await expect(dialog.getByRole('button', { name: 'Play as a team' })).toBeInViewport();
      if (pack.id === 'christmas') {
        await page.setViewportSize({ width: 320, height: 568 });
        await expect(dialog.getByRole('img')).toBeVisible();
        await page.screenshot({ path: info.outputPath('play-invite.png') });
      }
      await click('Play as a team');
      await expect(button(page, 'Join & start hunt')).toBeVisible();
      expect(new URL(page.url()).hash).toBe(`#event=${access.eventId}&join=${snapshot.joinToken}`);
      await click('Leader dashboard');
      await expect(button(page, 'Play as a team')).toBeVisible();
      expect((await state()).teams).toHaveLength(0);
      if (pack.id === 'christmas') await page.screenshot({ path: info.outputPath('play-dashboard.png') });
      await click('Play as a team');
      await join(page);
      const start = pack.playMode === 'choice' ? 'Choose activities' : 'Start the hunt on Path A';
      await expect(button(page, start)).toBeVisible();
      await click('Leader dashboard');
      await click('Resume my hunt');
      await click(start);
      if (pack.playMode === 'choice') {
        await page.getByRole('button', { name: /Spread Christmas cheer/ }).click();
        await page.getByRole('button', { name: /Joy to the ward/ }).click();
        await click('We did it');
      } else if (pack.id === 'christmas') {
        await page.locator('input[type=file]').setInputFiles({
          name: 'gold.svg', mimeType: 'image/svg+xml',
          buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="gold"/></svg>'),
        });
        await expect.poll(async () => (await state()).photos.length).toBe(1);
      } else await click('Mark as done');
      await expect.poll(async () => (await state()).teams[0]?.progress?.completedChallengeIds.length).toBe(1);
      await click('Hunt menu');
      await dashboard(page).click();
      await expect(page.getByRole('progressbar', { name: /1 of / })).toBeVisible();
      await page.reload();
      await click('Resume my hunt');
      if (pack.playMode === 'choice') await expect(button(page, 'Undo')).toBeVisible();
      else await expect(page.getByRole('status', { name: /1 of \d+ clues done/ })).toBeAttached();
      if (pack.id === 'christmas') {
        await page.context().setOffline(true);
        await click('Hunt menu');
        await dashboard(page).click();
        await click('Resume my hunt');
        await expect(page.getByRole('status', { name: /1 of \d+ clues done/ })).toBeAttached();
        await page.context().setOffline(false);
        expect((await request.patch(endpoint, { ...auth, data: { closed: true } })).ok()).toBeTruthy();
      }
      await click('Hunt menu');
      await dashboard(page).click();
      await expect(button(page, 'Resume my hunt')).toBeVisible();
      expect((await state()).teams).toHaveLength(1);
      await click('All events');
      await click('Remove Youth night (team) from this device');
      await click('Open Youth night');
      await expect(page.getByText('Leader view', { exact: true })).toBeVisible();
      if (pack.id === 'christmas') await expect(button(page, 'Play as a team')).toHaveCount(0);
    } finally {
      await request.delete(endpoint, auth);
    }
  });
}

test('leading another event gives no leader controls on a team invite', async ({ page, request }) => {
  const created = [];
  try {
    for (const title of ['My event', 'Other event']) {
      const response = await request.post(events, {
        headers: { 'CF-Connecting-IP': crypto.randomUUID() }, data: { title, packId: 'christmas' },
      });
      created.push(await response.json());
    }
    const [mine, other] = created;
    await page.goto(`./#event=${mine.access.eventId}&leader=${mine.access.token}`);
    await expect(button(page, 'Play as a team')).toBeVisible();
    await page.goto(`./#event=${other.access.eventId}&join=${other.snapshot.joinToken}`);
    await join(page);
    await button(page, 'Start the hunt on Path A').click();
    await button(page, 'Hunt menu').click();
    await expect(page.getByRole('menuitem', { name: 'Photo sharing' })).toBeVisible();
    await expect(dashboard(page)).toHaveCount(0);
  } finally {
    for (const { access } of created) await request.delete(events + '/' + access.eventId, { headers: { Authorization: 'Bearer ' + access.token } });
  }
});
