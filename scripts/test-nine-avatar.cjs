const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {createHash}=require('node:crypto');
const url=process.env.TEST_URL||pathToFileURL(path.resolve('dist/Elsewhere_Phase1_Standalone.html')).href;
const expected='750b8fb7cff9f6f27f9dd8d21e922fc910e2c53beb8e34b95799beeee3e722b6';
const key='elsewhere-v01';
(async()=>{
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:undefined);
 let posts=0,passed=0;
 const run=async(name,visit,seed)=>{
  const ctx=await browser.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
  const errors=[],outside=[];let seedPage=Boolean(seed);
  await ctx.route('**/*',route=>{
   const req=route.request();if(seedPage&&req.isNavigationRequest()){seedPage=false;return route.fulfill({body:'<!doctype html><title>fixture</title>',contentType:'text/html'});}
   if(req.method()==='POST')posts++;
   if(req.method()==='GET'&&(new URL(req.url()).protocol==='file:'||new URL(req.url()).origin===new URL(url).origin))return route.continue();
   outside.push(req.url());return route.abort();
  });
  try{
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
   await p.goto(url);
   if(seed){await p.evaluate(({seed,key})=>localStorage.setItem(key,JSON.stringify(seed)),{seed,key});await p.reload();}
   else{await p.locator('[data-storage-create]').click();}
   await p.locator('#app[data-storage-state=ready]').waitFor();
   const snapshot=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   const assertDefault=async image=>{
    await image.waitFor();await image.evaluate(img=>img.decode());
    const info=await image.evaluate(async img=>({src:img.src,width:img.naturalWidth,height:img.naturalHeight,bytes:Array.from(new Uint8Array(await (await fetch(img.src)).arrayBuffer()))}));
    assert.deepEqual([info.width,info.height],[1254,1254]);
    assert.equal(createHash('sha256').update(Buffer.from(info.bytes)).digest('hex'),expected);
   };
   await visit(p,snapshot,assertDefault);
   assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);assert.equal(posts,0);passed++;console.log(`PASS ${name} | POST=0`);
  }finally{await ctx.close();}
 };
 try{
  await run('fresh Nine shows exact bundled JPEG; real upload and refresh preserve override; reset restores default',async(p,snapshot,assertDefault)=>{
   const actor=(await snapshot()).roles[0];const landing=p.locator(`[data-action=enter][data-id="${actor.id}"] .avatar-img`);
   await assertDefault(landing);assert.ok(!actor.avatarMediaId);
   await p.locator(`[data-action=editrole][data-id="${actor.id}"]`).click();
   const preview=p.getByTestId('role-avatar-editor').locator('.avatar-img');
   await assertDefault(preview);
   assert.match(await p.getByTestId('role-avatar-status').innerText(),/内置默认头像/);
   // A generated synthetic PNG avoids using any user image or profile for testing.
   const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').fillRect(0,0,64,64);return c.toDataURL('image/png').split(',')[1];});
   await p.getByTestId('role-avatar-input').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
   await p.locator('[data-avatar-confirm]').click();
   await p.getByTestId('save-role-form-btn').click();
   await p.waitForFunction(key=>Boolean(JSON.parse(localStorage.getItem(key)).roles[0].avatarMediaId),key);
   const id=(await snapshot()).roles[0].avatarMediaId;
   await p.reload();await p.locator('#app[data-storage-state=ready]').waitFor();
   await landing.waitFor();await p.waitForFunction(sel=>document.querySelector(sel)?.src.startsWith('blob:'),`[data-action=enter][data-id="${actor.id}"] .avatar-img`);
   assert.equal((await snapshot()).roles[0].avatarMediaId,id);
   await p.locator(`[data-action=editrole][data-id="${actor.id}"]`).click();
   await p.getByTestId('remove-role-avatar-btn').click();await assertDefault(preview);
   await p.getByTestId('save-role-form-btn').click();
   await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).roles[0].avatarMediaId==='',key);
   await p.reload();await p.locator('#app[data-storage-state=ready]').waitFor();await assertDefault(landing);
  });
  const legacy=defaults(),other=createRole('奈恩','','职业','性格','地点');legacy.roles.push(other);legacy.user.name='奈恩';
  await run('existing built-in uses portrait but a custom same-name role and user retain independent placeholders',async(p,snapshot,assertDefault)=>{
   await assertDefault(p.locator(`[data-action=enter][data-id="${legacy.roles[0].id}"] .avatar-img`));
   assert.equal(await p.locator(`[data-action=enter][data-id="${other.id}"] .avatar-img`).count(),0);
   assert.equal(await p.locator('[data-avatar-box=user] .avatar-img').count(),0);
   assert.ok(!(await snapshot()).roles[0].avatarMediaId);
  },legacy);
  console.log(JSON.stringify({passed,posts}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
