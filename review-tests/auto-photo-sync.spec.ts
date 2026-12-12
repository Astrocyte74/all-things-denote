import { openGallery, openSharingMenu } from '../tests/hunt-controls';
import { test, expect, type Page, type APIRequestContext } from '@playwright/test';
const API='http://127.0.0.1:8788';
type Access={eventId:string;token:string};let created:Access[]=[];
test.beforeEach(()=>{created=[];});test.afterEach(async({request})=>{for(const a of created)await request.delete(`${API}/events/${a.eventId}`,{headers:{Authorization:`Bearer ${a.token}`}});});
async function make(request:APIRequestContext,baseURL:string,autoUploadDefault=true){const r=await request.post(`${API}/events`,{headers:{'CF-Connecting-IP':crypto.randomUUID()},data:{title:'Discoveries live',packId:'christmas',autoUploadDefault}});expect(r.status()).toBe(201);const e=await r.json();created.push(e.access);return {...e,invite:`${baseURL}#event=${e.access.eventId}&join=${e.snapshot.joinToken}`,leader:`${baseURL}#event=${e.access.eventId}&leader=${e.access.token}`};}
async function state(request:APIRequestContext,a:Access){const r=await request.get(`${API}/events/${a.eventId}`,{headers:{Authorization:`Bearer ${a.token}`}});expect(r.ok()).toBeTruthy();return r.json();}
async function openSharing(page:Page){if(!await page.getByRole('dialog',{name:'Photo sharing',exact:true}).isVisible())await openSharingMenu(page);}
async function closeSharing(page:Page){if(await page.getByRole('button',{name:'Close photo sharing',exact:true}).isVisible())await page.getByRole('button',{name:'Close photo sharing',exact:true}).click();}
const sharing=(page:Page)=>page.getByRole('switch',{name:'Send photos as we go',exact:true});
async function join(page:Page,invite:string,off=false){await page.goto(invite);await expect(sharing(page)).toBeChecked();if(off)await sharing(page).click();await page.getByRole('button',{name:'Use my own name',exact:true}).click();await page.getByRole('textbox',{name:/Your own name/}).fill('Discovery team');await page.getByRole('button',{name:'Join & start hunt',exact:true}).click();await expect(page.getByRole('button',{name:'Start the hunt on Path A',exact:true})).toBeVisible();await page.getByRole('button',{name:'Start the hunt on Path A',exact:true}).click();await expect(page.getByRole('button',{name:'Hunt menu',exact:true})).toBeVisible();}
const image=(color='gold')=>({name:'test.svg',mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480"><rect width="360" height="480" fill="${color}"/></svg>`)});
async function dbRows(page:Page,store='photos'):Promise<Array<{id:string;attempts?:number;error?:string}>>{return page.evaluate(store=>new Promise((resolve,reject)=>{const r=indexedDB.open('ScavengerHuntPhotos');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,tx=db.transaction(store);const q=tx.objectStore(store).getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);tx.oncomplete=()=>db.close();};}),store);}
async function capture(page:Page,color='gold'){await closeSharing(page);const before=(await dbRows(page)).length;await page.getByLabel('Take photo',{exact:true}).setInputFiles(image(color));await expect.poll(async()=>(await dbRows(page)).length).toBe(before+1);}
const refresh=(page:Page)=>page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
async function openViewer(page:Page){await openGallery(page);await page.getByRole('button',{name:/View photo for .*full screen/}).first().click();}

test('automatic captures, retakes and offline deletions update the leader while device copies remain local',async({page,browser,request,baseURL},info)=>{
 const e=await make(request,baseURL!);const ctx=await browser.newContext({baseURL,viewport:{width:1280,height:900}}),leader=await ctx.newPage();
 try{
  await join(page,e.invite);await capture(page);await expect.poll(async()=>(await state(request,e.access)).photos.length).toBe(1);const first=(await state(request,e.access)).photos[0];expect((await dbRows(page)).length).toBe(1);
  await leader.goto(e.leader);await expect(leader.getByRole('list',{name:'Teams',exact:true})).toContainText('1 photo');
  await page.screenshot({path:info.outputPath('auto-send-hunt-phone.png')});
  await openViewer(page);
  await page.evaluate(()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args:Parameters<typeof put>){const r=put.apply(this,args);if(this.name==='photos'){IDBObjectStore.prototype.put=put;r.addEventListener('success',()=>this.transaction.abort());}return r;};});
  await page.getByRole('button',{name:'Retake photo',exact:true}).click();await page.getByLabel('Retake photo file',{exact:true}).setInputFiles(image('red'));await expect(page.getByText('Couldn’t save the retake. Your previous photo is still here. Try again.')).toBeVisible();expect((await dbRows(page))[0].id).toBe(first.localPhotoId);expect((await state(request,e.access)).photos[0].id).toBe(first.id);expect((await dbRows(page,'photoSyncJobs')).length).toBe(0);
  await page.getByRole('button',{name:'Retake photo',exact:true}).click();await page.getByLabel('Retake photo file',{exact:true}).setInputFiles(image('skyblue'));
  await expect.poll(async()=>(await dbRows(page))[0]?.id).not.toBe(first.localPhotoId);await expect.poll(async()=>{const s=await state(request,e.access);return s.photos.length===1&&s.photos[0].localPhotoId!==first.localPhotoId;}).toBe(true);expect((await dbRows(page)).length).toBe(1);
  // Delete from the gallery while offline; the queued deletion survives a reload.
  await page.getByRole('button',{name:/View photo for .*full screen/}).first().click();await page.evaluate(()=>navigator.serviceWorker.ready);await page.context().setOffline(true);await page.getByRole('button',{name:'Delete photo',exact:true}).click();await expect(page.getByText(/also removes the leader’s cloud copy/)).toBeVisible();await page.getByRole('button',{name:'Delete',exact:true}).click();await expect.poll(async()=>(await dbRows(page)).length).toBe(0);expect((await state(request,e.access)).photos.length).toBe(1);await page.reload();await page.context().setOffline(false);
  await expect.poll(async()=>(await state(request,e.access)).photos.length).toBe(0);await expect.poll(async()=>(await dbRows(page,'photoSyncJobs')).length).toBe(0);
  await refresh(leader);await expect(leader.getByRole('list',{name:'Teams',exact:true})).toContainText('0 photos');
 }finally{await page.context().setOffline(false);await ctx.close();}
});

test('team override, new captures only, queued upload cancellation and event-default edits preserve the choice',async({page,request,baseURL})=>{
 const e=await make(request,baseURL!);await join(page,e.invite,true);await capture(page);expect((await state(request,e.access)).photos.length).toBe(0);
 await openSharing(page);await sharing(page).click();await expect(sharing(page)).toBeChecked();expect((await dbRows(page,'photoSyncJobs')).length).toBe(0);await capture(page,'pink');await expect.poll(async()=>(await state(request,e.access)).photos.length).toBe(1);expect((await dbRows(page)).length).toBe(2);
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.context().setOffline(true);await capture(page,'green');await expect.poll(async()=>(await dbRows(page,'photoSyncJobs')).length).toBe(1);await openSharing(page);await sharing(page).click();await expect.poll(async()=>(await dbRows(page,'photoSyncJobs')).length).toBe(0);await page.reload();await openSharing(page);await expect(sharing(page)).not.toBeChecked();await page.context().setOffline(false);expect((await state(request,e.access)).photos.length).toBe(1);
 await page.getByRole('button',{name:/Event & photos/}).click();await expect(sharing(page)).not.toBeChecked();await page.getByRole('button',{name:'Send 2 photos',exact:true}).click();await expect.poll(async()=>(await state(request,e.access)).photos.length).toBe(3);
 await page.goto(e.leader);
 await page.getByRole('button',{name:'Edit event',exact:true}).first().click();
 const editor=page.getByRole('dialog',{name:'Edit event',exact:true});
 await expect(editor).toBeVisible();
 await editor.getByRole('switch',{name:'Send photos as we go',exact:true}).click();await page.getByRole('button',{name:'Save changes',exact:true}).click();expect((await state(request,e.access)).event.autoUploadDefault).toBe(false);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('sharedReviews:v1')!));const team=saved.find((entry:{access:Access&{role:string}})=>entry.access.role==='team').access;await page.goto(`${baseURL}#event=${team.eventId}&team=${team.token}`);await expect(sharing(page)).not.toBeChecked();
});

test('lost upload reply and leader deletion never resurrect a photo; closing uploads pauses sending but permits deletion',async({page,request,baseURL})=>{
 const e=await make(request,baseURL!);await join(page,e.invite);
 // WebKit service-worker XHR bypasses page.route; lose the real success callback.
 await page.evaluate(()=>{const send=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.send=function(body){if(body instanceof FormData&&body.has('photo')){XMLHttpRequest.prototype.send=send;this.onload=()=>this.onerror?.call(this,new ProgressEvent('error'));}return send.call(this,body);};});
 await capture(page);await expect.poll(async()=>(await state(request,e.access)).photos.length).toBe(1);await expect.poll(async()=>(await dbRows(page,'photoSyncJobs'))[0]?.attempts).toBe(1);
 const photo=(await state(request,e.access)).photos[0];await request.delete(`${API}/events/${e.access.eventId}/photos/${photo.id}`,{headers:{Authorization:`Bearer ${e.access.token}`}});
 await openSharing(page);await page.getByRole('button',{name:'Retry',exact:true}).click();await expect.poll(async()=>(await dbRows(page,'photoSyncJobs')).length).toBe(0);expect((await state(request,e.access)).photos.length).toBe(0);expect((await dbRows(page)).length).toBe(1);
 await request.patch(`${API}/events/${e.access.eventId}`,{headers:{Authorization:`Bearer ${e.access.token}`},data:{closed:true}});await capture(page,'purple');await expect.poll(async()=>(await dbRows(page,'photoSyncJobs'))[0]?.error).toContain('closed');
 await request.patch(`${API}/events/${e.access.eventId}`,{headers:{Authorization:`Bearer ${e.access.token}`},data:{closed:false}});await openSharing(page);await page.getByRole('button',{name:'Retry',exact:true}).click();await expect.poll(async()=>(await state(request,e.access)).photos.length).toBe(1);
});

test('wizard defaults on and a failed join-time opt-out never becomes an automatic opt-in',async({page,request,baseURL})=>{
 await page.goto('./');await page.getByRole('button',{name:'Start an event',exact:true}).click();await page.getByRole('radio',{name:/Christmas story/}).locator('..').click();await page.getByRole('button',{name:'Next',exact:true}).click();await page.getByRole('textbox',{name:'Event name',exact:true}).fill('Wizard default');await page.getByRole('button',{name:'Next',exact:true}).click();await expect(sharing(page)).toBeChecked();
 const e=await make(request,baseURL!);await page.goto(e.invite);await sharing(page).click();await page.getByRole('button',{name:'Use my own name',exact:true}).click();await page.getByRole('textbox',{name:/Your own name/}).fill('Opt-out team');
 // Fail the first settings transaction, not registration or photo storage.
 await page.evaluate(()=>{const original=IDBDatabase.prototype.transaction;let once=true;IDBDatabase.prototype.transaction=function(...args:Parameters<typeof original>){if(once&&String(args[0]).includes('photoSyncSettings')&&args[1]==='readwrite'){once=false;throw new DOMException('Synthetic settings failure','QuotaExceededError');}return original.apply(this,args);};});
 await page.getByRole('button',{name:'Join & start hunt',exact:true}).click();await expect(page.getByRole('alert')).toContainText('You’re in as');expect((await state(request,e.access)).teams.length).toBe(1);await page.getByRole('button',{name:'Start the hunt',exact:true}).click();await expect(sharing(page)).not.toBeChecked();await page.getByRole('button',{name:'Start the hunt on Path A',exact:true}).click();await capture(page);expect((await state(request,e.access)).photos.length).toBe(0);expect((await dbRows(page,'photoSyncJobs')).length).toBe(0);
});

test('a failed sharing choice signals the closed menu and retry clears it without changing the choice', async ({ page, request, baseURL }) => {
  const e = await make(request, baseURL!); await join(page, e.invite); await openSharing(page);
  await page.evaluate(() => {
    const original = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = function(...args: Parameters<typeof original>) {
      if (String(args[0]).includes('photoSyncSettings') && args[1] === 'readwrite') throw new DOMException('Synthetic settings failure', 'QuotaExceededError');
      return original.apply(this, args);
    };
    window.addEventListener('restore-test-photo-settings', () => { IDBDatabase.prototype.transaction = original; }, { once: true });
  });
  await sharing(page).click();
  await expect(page.getByText(/Couldn’t save this choice/)).toBeVisible();
  await closeSharing(page);
  await expect(page.getByRole('button', { name: 'Hunt menu', exact: true })).toHaveAccessibleDescription('Photo sharing needs attention');
  await openSharing(page);
  await page.evaluate(() => window.dispatchEvent(new Event('restore-test-photo-settings')));
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(sharing(page)).not.toBeChecked();
  await expect(page.getByText('Off · you choose what to send', { exact: true })).toBeVisible();
  await closeSharing(page);
  await expect(page.getByRole('button', { name: 'Hunt menu', exact: true })).not.toHaveAttribute('aria-describedby');
  await capture(page); expect((await state(request, e.access)).photos.length).toBe(0);
});

test('a rejected photo stays on the phone while the next photo reaches the leader', async ({page, request, baseURL}) => {
  const event = await make(request, baseURL!);
  await join(page, event.invite);
  await page.evaluate(() => {
    const send = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(body) {
      if (body instanceof FormData && body.has('photo')) {
        XMLHttpRequest.prototype.send = send;
        body.set('photo', new Blob(['invalid JPEG'], {type:'image/jpeg'}), 'broken.jpg');
      }
      return send.call(this, body);
    };
  });
  await capture(page);
  await expect.poll(async () => (await dbRows(page, 'photoSyncJobs'))[0]?.error).toContain('Clue 1');
  await page.getByRole('button', {name:'Next clue', exact:true}).click();
  await capture(page, 'pink');
  await expect.poll(async () => (await state(request, event.access)).photos.map((photo: {challengeNumber:number}) => photo.challengeNumber)).toEqual([2]);
  await expect.poll(async () => (await dbRows(page, 'photoSyncJobs')).map(job => job.attempts)).toEqual([1]);
  expect(await dbRows(page)).toHaveLength(2);
});

for (const reconnect of [true, false]) {
  test(reconnect ? 'reconnecting retries a network failure immediately and preserves the original upload ID'
    : 'a lost reply retries on a still-online phone before the next dashboard refresh', async ({page, request, baseURL}) => {
    const event = await make(request, baseURL!);
    await join(page, event.invite);
    // Lose the response after storage succeeds. A new request must reuse the same ID.
    await page.evaluate(() => {
      const send = XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.send = function(body) {
        if (body instanceof FormData && body.has('photo')) {
          XMLHttpRequest.prototype.send = send;
          this.onload = () => this.onerror?.call(this, new ProgressEvent('error'));
        }
        return send.call(this, body);
      };
    });
    await capture(page);
    await expect.poll(async () => (await dbRows(page, 'photoSyncJobs'))[0]?.attempts).toBe(1);
    if (reconnect) {
      await page.context().setOffline(true);
      await page.context().setOffline(false);
    }
    await expect.poll(async () => (await dbRows(page, 'photoSyncJobs')).length, {timeout:reconnect ? 8000 : 16000}).toBe(0);
    const photos = (await state(request, event.access)).photos;
    expect(photos).toHaveLength(1);
    expect(photos[0].localPhotoId).toBe((await dbRows(page))[0].id);
  });
}

test('a new manual photo starts selected and an explicitly skipped one stays unchecked after reload', async ({page, request, baseURL}) => {
  const event = await make(request, baseURL!);
  await join(page, event.invite, true);
  await capture(page);
  await page.getByRole('button', {name:'Next clue', exact:true}).click();
  await capture(page, 'pink');
  const openPicker = async () => {
    await openSharing(page);
    await page.getByRole('button', {name:/Event & photos/}).click();
  };
  await openPicker();
  await page.getByRole('button', {name:/^#1 .*selected$/}).click();
  await page.getByRole('button', {name:'Send 1 photo', exact:true}).click();
  await expect(page.getByText('0 of 1 unsent photo selected')).toBeVisible();
  await page.getByRole('button', {name:'Open team hunt', exact:true}).click();
  await page.getByRole('button', {name:'Next clue', exact:true}).click();
  await capture(page, 'green');
  await openPicker();
  await page.reload();
  await expect(page.getByText('1 of 2 unsent photos selected')).toBeVisible();
  await expect(page.getByRole('button', {name:/^#1 /})).toHaveAttribute('aria-pressed','false');
  await expect(page.getByRole('button', {name:/^#3 /})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button', {name:'Send 1 photo', exact:true}).click();
  await expect.poll(async () => (await state(request, event.access)).photos.map((photo: {challengeNumber:number}) => photo.challengeNumber)).toEqual([2,3]);
});

test('closed uploads pause later photos together and still let the team delete a cloud copy', async ({page, request, baseURL}) => {
  const event = await make(request, baseURL!);
  const setClosed = async (closed: boolean) => {
    const response = await request.patch(`${API}/events/${event.access.eventId}`, {
      headers:{Authorization:`Bearer ${event.access.token}`}, data:{closed},
    });
    expect(response.ok()).toBe(true);
  };
  await join(page, event.invite);
  await capture(page);
  await expect.poll(async () => (await state(request, event.access)).photos.length).toBe(1);
  await setClosed(true);
  await page.getByRole('button', {name:'Next clue', exact:true}).click();
  await capture(page, 'purple');
  await expect.poll(async () => (await dbRows(page, 'photoSyncJobs'))[0]?.error).toContain('closed');
  await page.getByRole('button', {name:'Next clue', exact:true}).click();
  await capture(page, 'blue');
  await openGallery(page);
  await page.getByRole('button', {name:'Delete photo #1', exact:true}).click();
  await page.getByRole('button', {name:'Delete', exact:true}).click();
  await expect.poll(async () => (await state(request, event.access)).photos.length).toBe(0);
  await expect.poll(async () => (await dbRows(page, 'photoSyncJobs')).map(job => job.attempts).sort()).toEqual([0,1]);
  await setClosed(false);
  await page.getByRole('button', {name:'Close photo gallery', exact:true}).click();
  await openSharing(page);
  await page.getByRole('button', {name:'Retry', exact:true}).click();
  await expect.poll(async () => (await state(request, event.access)).photos.map((photo: {challengeNumber:number}) => photo.challengeNumber)).toEqual([2,3]);
});

test('a photo that cannot fit the remaining space can be retried after a smaller photo is sent', async ({page, request, baseURL}) => {
  const event = await make(request, baseURL!);
  await join(page, event.invite);
  // The Worker suite exercises the byte boundary. Return its partial-capacity
  // response once here so the following upload and manual retry use the real API.
  await page.evaluate(() => {
    const send = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(body) {
      if (body instanceof FormData && body.has('photo')) {
        XMLHttpRequest.prototype.send = send;
        Object.defineProperty(this, 'status', {value:409});
        Object.defineProperty(this, 'responseText', {value:JSON.stringify({
          code:'PHOTO_EXCEEDS_REMAINING_STORAGE', error:'This photo needs more space than the event has left. Smaller photos can still send. Ask the leader to free space before retrying.',
        })});
        this.dispatchEvent(new ProgressEvent('load'));
        this.dispatchEvent(new ProgressEvent('loadend'));
        return;
      }
      return send.call(this, body);
    };
  });
  await capture(page, 'maroon');
  await expect.poll(async () => (await dbRows(page, 'photoSyncJobs'))[0]?.error).toContain('Smaller photos can still send');
  await page.getByRole('button', {name:'Next clue', exact:true}).click();
  await capture(page, 'white');
  await expect.poll(async () => (await state(request, event.access)).photos.map((photo: {challengeNumber:number}) => photo.challengeNumber)).toEqual([2]);
  await openSharing(page);
  await page.getByRole('button', {name:'Retry', exact:true}).click();
  await expect.poll(async () => (await state(request, event.access)).photos.map((photo: {challengeNumber:number}) => photo.challengeNumber)).toEqual([1,2]);
});

test('five phones join together, one finishes offline and catches up without duplicate photos', async ({ page, browser, request, baseURL }, info) => {
  const event = await make(request, baseURL!);
  const contexts = await Promise.all(Array.from({ length: 5 }, () => browser.newContext({ viewport: { width: 360, height: 720 } })));
  try {
    await page.goto(event.leader + '&show=invite');
    const qr = page.getByRole('dialog', { name: 'Invite QR code' });
    await expect(qr).toContainText('0 teams joined');
    const phones = await Promise.all(contexts.map(context => context.newPage()));
    const names = ['Rocky Road', 'Bluebirds', 'Mountain Goats', 'Orchard Crew', 'Fireflies'];
    await Promise.all(phones.map(async (phone, i) => {
      await phone.goto(event.invite);
      await phone.getByRole('button', { name: 'Use my own name' }).click();
      await phone.getByPlaceholder(/Lost Sheep/).fill(names[i]);
    }));
    await Promise.all(phones.map(async phone => {
      await phone.getByRole('button', { name: 'Join & start hunt' }).click();
      await phone.getByRole('button', { name: /Start the hunt on Path/ }).click();
      await expect(phone.getByRole('button', { name: 'Hunt menu' })).toBeVisible();
      await phone.evaluate(() => navigator.serviceWorker.ready);
    }));
    await expect(qr).toContainText('5 teams joined');
    await page.screenshot({path:info.outputPath('five-joined.png')});
    await qr.getByRole('button', { name: 'Close QR code' }).click();
    const first = phones[0];
    await contexts[0].setOffline(true);
    await Promise.all(phones.map(phone => capture(phone)));
    await expect.poll(async () => (await state(request, event.access)).photos.length).toBe(4);
    for (let i = 1; i < 12; i++) {
      await first.getByRole('button', { name: 'Next clue', exact: true }).click();
      await first.getByRole('button', { name: 'Mark as done', exact: true }).click();
    }
    await expect(first.getByRole('heading', { name: 'Hunt complete!' })).toBeVisible();
    await expect(first.getByText('Offline · 1 photo update waiting')).toBeInViewport();
    await first.screenshot({path:info.outputPath('waiting-at-finish.png')});
    await contexts[0].setOffline(false);
    await expect(first.getByText('On · all caught up')).toBeVisible();
    await expect.poll(async () => (await state(request,event.access)).teams.find((t:{name:string}) => t.name === names[0]).progress?.completedChallengeIds.length).toBe(12);
    const { teams, photos } = await state(request, event.access);
    expect(teams).toHaveLength(5);
    expect(new Set(teams.map((team:{pathId:string}) => team.pathId)).size).toBe(5);
    expect(photos).toHaveLength(5);
    for (const team of teams) {
      expect(photos.find((photo:{teamId:string}) => photo.teamId === team.id)?.teamName).toBe(team.name);
    }
    await refresh(page);
    await expect(page.getByRole('list', {name:'Teams',exact:true})).toContainText('All clues done');
    await page.setViewportSize({width:375,height:812});
    await page.getByRole('button', {name:/Team progress ↓/}).click();
    await expect(page.getByRole('list', {name:'Teams',exact:true})).toBeInViewport({ ratio: 1 });
    await page.screenshot({path:info.outputPath('five-teams.png')});
    await page.getByRole('button', {name:/Compare photos ↓/}).click();
    const compare = page.getByRole('heading', {name:'Compare by clue'});
    await expect.poll(() => compare.evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(24);
    await expect(compare).toBeInViewport({ratio: 1});
    await page.screenshot({path:info.outputPath('five-compare.png')});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await Promise.all(contexts.map(context => context.close()));
  }
});
