import { test, expect, type Page } from '@playwright/test';
import { christmasAdventurePack as game } from '../src/data/packs/christmasAdventurePack';
import { huntGoals, reachedGoals } from '../src/lib/huntGoals';
import { leaveHunt, openMoreOptions } from './hunt-controls';

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const click = (page: Page, name: string | RegExp) => button(page,name).click();

async function start(page: Page) {
  await page.goto('./');
  await expect(page.getByText(/Ready for offline hunting/).first()).toBeVisible();
  await click(page, /Play on this device/);
  await click(page, game.title);
  await click(page, 'Start the hunt');
  await expect(page.getByText('Pick your path')).toHaveCount(0);
  await page.getByRole('textbox', {name:/Team name/}).fill('The Carolers');
  await click(page,'How to play');
  await click(page,'Choose activities');
  await expect(page.getByText('0 of 5 categories explored')).toBeVisible();
}

test('all 38 ideas are available and only the first activity in a category adds progress', async ({page},info) => {
  const goals = huntGoals(game);
  expect(goals.map(g => g.ids.length)).toEqual([6,11,7,7,7]);
  expect(reachedGoals(goals, [...goals[3].ids, 'unknown']).size).toBe(1);
  expect(reachedGoals(goals, goals.flatMap(g => g.ids)).size).toBe(5);
  await start(page);
  await page.setViewportSize({width:320,height:568});
  await page.screenshot({path:info.outputPath('choice-board.png'),fullPage:true});
  for (const category of game.categories) {
    await click(page,new RegExp(category.title));
    for (const idea of category.challenges) {
      await expect(page.getByText(idea.title,{exact:true})).toBeVisible();
      await expect(page.getByText(idea.preview!,{exact:true})).toBeVisible();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await click(page,'All categories');
  }
  await click(page,/Spread Christmas cheer/);
  await click(page,/Joy to the ward/);
  await expect(page.locator('input[type=file]')).toHaveCount(0);
  await click(page,'Back to ideas');
  await click(page,/Share the joy/);
  await click(page,'We did it');
  await click(page,'More ideas in this category');
  await click(page,/Carol remix/);
  await click(page,'We did it');
  await click(page,'Choose another category');
  await expect(page.getByText('1 of 5 categories explored')).toBeVisible();
  await leaveHunt(page);
  await expect(page.getByRole('progressbar',{name:game.title+' progress'})).toHaveAttribute('aria-valuenow','1');
  await click(page,'Continue '+game.title);
  await click(page,/Spread Christmas cheer/);
  for (const [name,remaining] of [[/Carol remix/,1],[/Share the joy/,0]] as const) {
    await click(page,name);
    await click(page,'Undo');
    await click(page,'Back to ideas');
    await click(page,'All categories');
    await expect(page.getByText(remaining+' of 5 categories explored')).toBeVisible();
    if (remaining) await click(page,/Spread Christmas cheer/);
  }
});

test('choice game works offline, resumes, finishes with optional photos and still accepts extras',async ({page,context},info)=>{
  await start(page);
  await context.setOffline(true);
  for(const [i,index] of [3,1,4,0,2].entries()){
    const group = game.categories[index];
    const activity = group.challenges[0];
    await click(page,new RegExp(group.title));
    await click(page,new RegExp(activity.title));
    if(i===0){
      await page.reload();
      await expect(page.getByText(activity.photoTarget,{exact:true})).toBeVisible();
      await page.locator('input[type=file]').setInputFiles({name:'test.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="gold"/></svg>')});
      await expect(button(page,'View photos')).toBeVisible();
    }else await click(page,'We did it');
    await expect(page.getByText(activity.gospelConnection,{exact:true})).toBeVisible();
    if(i<4){
      await expect(button(page,'Share a memory')).toHaveCount(0);
      await click(page,'Choose another category');
    }
  }
  await click(page,'Share a memory');
  await expect(page.getByText(game.discussionPrompt!)).toBeVisible();
  await page.screenshot({path:info.outputPath('choice-memories.png'),fullPage:true});
  await click(page,'Keep exploring');
  await click(page,/Get creative together/);
  await click(page,/Christmas album cover/);
  await click(page,'We did it');
  await click(page,'Share a memory');
  await expect(button(page,'Christmas album cover')).toBeVisible();
  await expect(button(page,'A living Nativity')).toBeVisible();
  await click(page,'Back to home');
  await expect(page.getByRole('progressbar',{name:game.title+' progress'})).toHaveAttribute('aria-valuenow','5');
  await click(page,'Continue '+game.title);
  await expect(page.getByRole('heading',{name:'Our memories'})).toBeVisible();
  await openMoreOptions(page);
  await page.getByRole('menuitem',{name:'Start over'}).click();
  await click(page,/^Reset progress/);
  await click(page,'How to play');
  await click(page,'Choose activities');
  await expect(page.getByText('0 of 5 categories explored')).toBeVisible();
});
