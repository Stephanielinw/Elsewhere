const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
const endpoint='https://photos.invalid/v1',at=Date.parse('2026-11-30T22:00:00Z'),key='elsewhere-v01';
const wait=async(f,label)=>{const end=Date.now()+8000;while(Date.now()<end){if(await f())return;await new Promise(r=>setTimeout(r,25));}throw Error('Timed out: '+label);};
(async()=>{
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles',ignoreHTTPSErrors:true,serviceWorkers:'block'});
 const posts=[],errors=[];let seed=true;
 try{
  await ctx.route('**/*',async route=>{
   const req=route.request(),dest=req.url();
   if(seed&&req.isNavigationRequest()){seed=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><title>seed</title>'});}
   if(dest===endpoint+'/chat/completions'){
    const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
    assert.equal(req.method(),'POST');const body=req.postDataJSON();posts.push(body);
    const images=body.messages.flatMap(m=>Array.isArray(m.content)?m.content.filter(p=>p.type==='image_url'):[]);
    assert.equal(images.length,posts.length===1?1:0);assert(images.every(p=>p.image_url.url.startsWith('data:image/jpeg;base64,')));
    assert(body.messages.some(m=>typeof m.content==='string'&&m.content.includes('虚拟照片')));
    const content=JSON.stringify({bubbles:posts.length===1?[{original:'[[PHOTO: 桌上放着一杯咖啡。]]',zh:''},{original:'Good evening.',zh:'晚上好。'}]:[{original:'See you.',zh:'再见。'}]});
    return route.fulfill({headers,json:{choices:[{message:{role:'assistant',content},finish_reason:'stop'}]}});
   }
   if(req.method()==='GET'&&(new URL(dest).protocol==='file:'||new URL(dest).origin===new URL(url).origin))return route.continue();
   return route.abort();
  });
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
  await p.clock.install({time:at-60000});await p.clock.pauseAt(at);
  const world=defaults(),r=createRole('合成照片角色','','馆员','谨慎','虚构港口');
  Object.assign(r,{id:'photo-fixture',chats:[{id:'legacy',speaker:'char',kind:'chat',text:'旧消息',at:at-1000,status:'active'}],events:[],diaries:[],diaryTasks:[],lifeAt:at,lastDiaryCheckDay:'2026-11-30',firstMessageState:{status:'ready',updatedAt:at},chatTiming:{version:1,focused:true,generation:0,pending:[],quietUntil:0}});
  world.roles=[r];world.selected=null;world.settings={...world.settings,mode:'api',endpoint,model:'mock-photos',autonomousLife:false};
  await p.goto(url);await p.evaluate(({key,world,endpoint})=>{localStorage.setItem(key,JSON.stringify(world));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'SYNTHETIC_PHOTOS'}));},{key,world,endpoint});
  const enter=async()=>{await p.locator('#app[data-storage-state=ready]').waitFor();await p.locator('[data-action=enter][data-id=photo-fixture]').click();await p.locator('.dock [data-view=chat]').click();};
  const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const drawer=async()=>{await p.locator('[data-action=chatpanel][data-panel=more]').click();await p.locator('[data-action=chatpanel][data-panel=photo]').click();};
  await p.reload();await enter();await drawer();
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const x=c.getContext('2d');x.fillStyle='#eebbee';x.fillRect(0,0,16,16);return c.toDataURL('image/png').split(',')[1];});
  await p.locator('#photo-upload').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  const preview=p.getByRole('dialog',{name:'照片预览'}),send=preview.locator('[data-photo-send]');
  await preview.waitFor();assert.equal(posts.length,0);
  // Use a two-file batch so the first write really enters the browser transaction.
  await preview.locator('[data-photo-cancel]').click();
  const bytes=Buffer.from(png,'base64');
  await p.locator('#photo-upload').setInputFiles([{name:'first.png',mimeType:'image/png',buffer:bytes},{name:'second.png',mimeType:'image/png',buffer:bytes}]);
  await preview.waitFor();
  const before=(await saved()).roles[0].chats;
  await p.evaluate(()=>{
   const add=IDBObjectStore.prototype.add;let count=0;
   window.restorePhotoAdd=()=>{IDBObjectStore.prototype.add=add;};
   IDBObjectStore.prototype.add=function(...args){
    if(this.transaction.db.name==='elsewhere-media-v1'&&this.name==='blobs'&&++count===2)throw new DOMException('SYNTHETIC_PRIVATE_ERROR','QuotaExceededError');
    return add.apply(this,args);
   };
  });
  await send.click();
  await wait(async()=>/媒体暂存失败/.test(await p.locator('.toast').allTextContents()),'photo quota warning');
  const advice=(await p.locator('.toast').allTextContents()).join(' ');
  assert.match(advice,/空间不足/);
  assert.doesNotMatch(advice,/SYNTHETIC_PRIVATE_ERROR/);
  assert.deepEqual((await saved()).roles[0].chats,before);
  assert.equal(posts.length,0);
  assert.equal(await preview.locator('img').count(),2);
  assert.equal(await p.evaluate(()=>new Promise((resolve,reject)=>{
   const open=indexedDB.open('elsewhere-media-v1',1);
   open.onerror=()=>reject(open.error);open.onsuccess=()=>{
    const db=open.result,tx=db.transaction('blobs','readonly'),req=tx.objectStore('blobs').count();
    tx.oncomplete=()=>{db.close();resolve(req.result);};tx.onabort=()=>{db.close();reject(tx.error);};
   };
  })),0,'no partial media batch must survive');
  await p.evaluate(()=>window.restorePhotoAdd());
  // Keep the existing single-photo reply/reload assertions for the normal send.
  await preview.locator('[data-photo-remove="1"]').click();
  await send.click();
  await wait(async()=>(await saved()).roles[0].chats.some(m=>m.photoKind==='gallery'),'photo persisted');
  await p.clock.fastForward(122000);await wait(()=>posts.length===1,'vision POST');await wait(async()=>(await saved()).roles[0].chats.some(m=>m.photoKind==='virtual'&&m.speaker==='char'),'virtual photo received');await p.clock.runFor(2000);
  const open=async m=>p.locator('[data-action=openbubbleactions][data-id="'+m.id+'"]').click();
  let d=await saved(),photos=d.roles[0].chats.filter(m=>m.kind==='photo');
  assert.equal(photos.length,2);assert.equal(photos[1].photoDescription,'桌上放着一杯咖啡。');assert.equal(photos[1].translationZh,undefined);
  await open(photos[1]);assert.equal(await p.locator('.photo-description-paper').textContent(),photos[1].photoDescription);await p.locator('[data-photo-close]').click();
  await drawer();await p.locator('[data-action=virtualphoto]').click();await p.locator('[data-photo-description]').fill('窗边的阳光。');await p.locator('[data-photo-send]').click();
  await p.clock.fastForward(122000);await wait(()=>posts.length===2,'text-only virtual reply POST');
  await wait(async()=>(await saved()).roles[0].chats.some(m=>m.text==='See you.'),'second reply saved');
  await p.reload();await enter();d=await saved();photos=d.roles[0].chats.filter(m=>m.kind==='photo');assert.equal(photos.length,3);
  await open(photos[0]);await p.locator('.full-chat-photo').waitFor();await p.locator('[data-photo-close]').click();
  await open(photos[2]);assert.equal(await p.locator('.photo-description-paper').textContent(),'窗边的阳光。');await p.locator('[data-photo-close]').click();
  assert.equal(posts.length,2);assert.deepEqual(errors,[]);console.log('PASS real gallery, virtual photos, source-bounded vision and reload | POST=2');console.log(JSON.stringify({passed:1,posts:2,failures:0}));
 }finally{await ctx.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
