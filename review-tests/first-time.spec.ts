import { test, expect, type Page } from '@playwright/test';

const API = 'http://127.0.0.1:8788';
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const photo = { name: 'find.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="gold"/></svg>') };

test('each event screen leads with the next thing to do, from invite to presentation', async ({ page, browser, request, baseURL }) => {
  const response = await request.post(`${API}/events`, { headers: { 'CF-Connecting-IP': crypto.randomUUID() }, data: { title: 'First time', packId: 'christmas', autoUploadDefault: true } });
  expect(response.status()).toBe(201);
  const { access, snapshot } = await response.json();
  const headers = { Authorization: `Bearer ${access.token}` };
  const context = await browser.newContext({ baseURL, viewport: { width: 375, height: 620 } });
  try {
    // Before anyone joins: the code, and none of the empty statistics.
    await page.goto(`${baseURL}#event=${access.eventId}&leader=${access.token}`);
    await expect(page.getByText('Waiting for teams', { exact: true })).toBeVisible();
    await expect(page.getByRole('img', { name: /QR code to join/ })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('heading', { name: 'Team progress' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Compare by clue' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Download ZIP/ })).toHaveCount(0);

    // A leader who opens the code while waiting keeps it as teams arrive.
    const team = await context.newPage();
    await team.goto(`${baseURL}#event=${access.eventId}&join=${snapshot.joinToken}`);
    await expect(button(team, 'Join & start hunt')).toBeInViewport({ ratio: 1 });
    await team.getByRole('radio').first().locator('..').click();
    await button(team, 'Join & start hunt').click();
    await button(team, 'Start the hunt on Path A').click();
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(page.getByRole('heading', { name: 'Team progress' })).toBeVisible();
    await expect(page.getByRole('img', { name: /QR code to join/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Every team is done!' })).toHaveCount(0);
    await page.reload();
    await expect(page.getByText('Invite another team', { exact: true })).toBeVisible();
    await expect(page.getByRole('img', { name: /QR code to join/ })).not.toBeVisible();

    // The camera is the main action, then the next clue is.
    await expect(button(team, 'Mark as done')).toBeInViewport({ ratio: 1 });
    await team.getByLabel('Take photo', { exact: true }).setInputFiles(photo);
    await expect(button(team, 'Add another photo')).toBeInViewport({ ratio: 1 });
    await expect(button(team, 'Mark as done')).toHaveCount(0);
    const next = await button(team, 'Next clue').boundingBox();
    const another = await button(team, 'Add another photo').boundingBox();
    expect(next!.width).toBeGreaterThan(another!.width);
    expect(another!.y).toBeGreaterThanOrEqual(next!.y + next!.height);
    for (let i = 1; i < 12; i++) {
      await button(team, 'Next clue').click();
      await button(team, 'Mark as done').click();
    }
    await expect(team.getByRole('heading', { name: 'Hunt complete!' })).toBeVisible();
    await expect(team.getByText('On · all caught up')).toBeVisible();
    // Everything arrived, so nothing asks the team to send photos.
    await expect(team.getByText(/Still sending|Pick your favorites/)).toHaveCount(0);
    await expect(button(team, 'Back to event')).toBeVisible();

    await expect.poll(async () => (await (await request.get(`${API}/events/${access.eventId}`, { headers })).json()).teams[0].progress?.completedChallengeIds.length).toBe(12);
    await page.reload();
    await button(page, 'Present photos').click();
    await expect(page.getByRole('dialog', { name: 'Presenting clue 1', exact: true })).toBeVisible();
  } finally {
    await context.close();
    await request.delete(`${API}/events/${access.eventId}`, { headers });
  }
});

test('a finished team sending photos by hand is offered the choice', async ({ page, request, baseURL }) => {
  const response = await request.post(`${API}/events`, { headers: { 'CF-Connecting-IP': crypto.randomUUID() }, data: { title: 'By hand', packId: 'christmas', autoUploadDefault: false } });
  const { access, snapshot } = await response.json();
  try {
    await page.goto(`${baseURL}#event=${access.eventId}&join=${snapshot.joinToken}`);
    await page.getByRole('radio').first().locator('..').click();
    await button(page, 'Join & start hunt').click();
    await button(page, 'Start the hunt on Path A').click();
    await page.getByLabel('Take photo', { exact: true }).setInputFiles(photo);
    for (let i = 1; i < 12; i++) {
      await button(page, 'Next clue').click();
      await button(page, 'Mark as done').click();
    }
    await button(page, 'Choose photos to send').click();
    await expect(page.getByRole('heading', { name: 'Choose photos to send' })).toBeVisible();
  } finally {
    await request.delete(`${API}/events/${access.eventId}`, { headers: { Authorization: `Bearer ${access.token}` } });
  }
});
