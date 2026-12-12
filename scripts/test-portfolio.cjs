const assert=require('node:assert/strict');
const {chromium,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs/promises');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
const key='elsewhere-v01',endpoint='https://portfolio-mock.invalid/v1',at=Date.parse('2026-11-30T22:00:00Z');
const avatarBytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==','base64');
const wait=async(fn,phase)=>{const until=Date.now()+10000;while(Date.now()<until){const result=await fn();if(result)return result;await new Promise(r=>setTimeout(r,25));}throw Error('Timeout: '+phase);};
(async()=>{
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const ctx=await browser.newContext({...devices['iPhone 13'],ignoreHTTPSErrors:true,serviceWorkers:'block',acceptDownloads:true});
 const p=await ctx.newPage(),errors=[],posts=[],dialogs=[];p.setDefaultTimeout(10000);
 let seed=true,finishOpening;const openingGate=new Promise(resolve=>{finishOpening=resolve;});
 p.on('pageerror',error=>errors.push(error.message));
 p.on('dialog',async d=>{dialogs.push(d.message());await d.accept();});
 try{
  await ctx.addInitScript(key=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k===key&&window.portfolioWriteFault&&v.includes(window.portfolioWriteFault))throw Error('synthetic quota failure');
    return set.call(this,k,v);
   };
  },key);
  await ctx.route('**/*',async route=>{
   const req=route.request(),dest=req.url();
   if(seed&&req.isNavigationRequest()){seed=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><title>seed</title>'});}
   if(dest===endpoint+'/chat/completions'){
    const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
    assert.equal(req.method(),'POST');posts.push(req.postDataJSON());
    await openingGate;
    const content=JSON.stringify({bubbles:[{original:'NEW_OPENING',zh:'另一条开场。'}]});
    return route.fulfill({headers,json:{choices:[{message:{role:'assistant',content},finish_reason:'stop'}]}});
   }
   if(req.method()==='GET'&&(new URL(dest).protocol==='file:'||new URL(dest).origin===new URL(url).origin))return route.continue();
   return route.abort();
  });
  const world=defaults(),r=createRole('同名伴侣','','图书馆员','谨慎','旧港口',at);
  Object.assign(r,{id:'original-counterpart',relationship:'PRIVATE_RELATIONSHIP',notes:'PRIVATE_ROLE_OVERRIDE',chats:[{id:'old-chat',speaker:'char',text:'PRIVATE_OLD_CHAT',at:at-5000}],
   diaries:[{id:'old-diary',speaker:'me',date:'2026-11-30',text:'PRIVATE_OLD_DIARY',at:at-1000}],events:[],lifeAt:at,diaryMode:'off',
   firstMessageState:{status:'ready',updatedAt:at}});
  world.roles=[r];world.selected=null;Object.assign(world.user,{name:'旧身份',identity:'PRIVATE_OLD_IDENTITY',avatarMediaId:'portfolio-test-avatar'});
  world.settings={...world.settings,mode:'api',endpoint,model:'portfolio-model',autonomousLife:false};
  await p.clock.install({time:at-60000});await p.clock.pauseAt(at);
  await p.goto(url);
  await p.evaluate(async ({world,key,endpoint,avatarBytes})=>{
   localStorage.setItem(key,JSON.stringify(world));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'PORTFOLIO_MOCK_KEY'}));
   await new Promise((resolve,reject)=>{
    const req=indexedDB.open('elsewhere-media-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('blobs');req.onerror=reject;
    req.onsuccess=()=>{const db=req.result,tx=db.transaction('blobs','readwrite');tx.objectStore('blobs').put(new Blob([Uint8Array.from(avatarBytes)],{type:'image/png'}),'portfolio-test-avatar');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=reject;};
   });
  },{world,key,endpoint,avatarBytes:[...avatarBytes]});
  const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const ready=()=>p.locator('#app[data-storage-state=ready]').waitFor();
  const edit=()=>p.getByRole('button',{name:'编辑资料',exact:true}).click();
  const create=p.locator('#portfolio-create-form');
  const switcherRoot=p.getByTestId('landing-portfolio');
  const profileCard=p.getByTestId('card-my-profile');
  const summary=switcherRoot.locator('summary');
  const select=async id=>{
   if((await switcherRoot.getAttribute('open'))===null)await summary.click();
   return switcherRoot.locator(`[data-id="${id}"]`);
  };
  await p.reload();await ready();
  assert.equal((await switcherRoot.innerText()).trim(),'旧身份','a single identity is visible without a dropdown');
  assert.equal(await summary.count(),0);
  assert.doesNotMatch(await profileCard.innerText(),/切换身份/);
  await p.locator('[data-action=enter][data-id=original-counterpart]').click();
  await p.locator('.dock [data-view=chat]').click();
  await p.locator('#message-input').fill('PRIVATE_UNSENT_DRAFT');
  await p.locator('[data-action=view][data-view=home]:visible').first().click();
  await p.getByRole('button',{name:'切换角色',exact:true}).click();
  await edit();
  await p.locator('summary').filter({hasText:'新增身份'}).click();
  await create.locator('[name=name]').fill('我的原作玩家');
  await create.locator('[name=playerKind]').selectOption('canon');
  await create.locator('[name=playerWork]').fill('合成作品');
  await create.locator('[name=playerEra]').fill('第二部以后');
  const beforeFault=await saved();
  await p.evaluate(()=>window.portfolioWriteFault='我的原作玩家');
  await create.getByRole('button',{name:'保存并切换到此身份'}).click();
  assert.deepEqual(await saved(),beforeFault,'quota failure must not change the original save');
  await p.evaluate(()=>window.portfolioWriteFault='');
  await Promise.all([p.waitForEvent('load'),create.getByRole('button',{name:'保存并切换到此身份'}).click()]);
  await ready();
  const created=await saved(),newId=created.portfolio.activeId;
  assert.equal(created.user.name,'我的原作玩家');assert.equal(created.settings.model,'portfolio-model');
  assert.deepEqual(created.roles,[]);
  assert.equal(created.portfolio.inactive[0].world.roles[0].chats[0].text,'PRIVATE_OLD_CHAT');
  assert.notEqual(created.draftWorldId,beforeFault.draftWorldId);
  assert.equal(await p.locator('[data-action=enter]').count(),0);
  assert.match(await summary.innerText(),/我的原作玩家/);
  const button=await summary.boundingBox(),header=await p.locator('.landing-heading').boundingBox();
  assert.ok(button.width>=44&&button.height>=44&&button.x>header.x+header.width/2,'top-right trigger is touch-sized');
  await summary.click();
  assert.equal(await switcherRoot.getByText('旧身份',{exact:true}).isVisible(),true);
  await p.keyboard.press('Escape');
  assert.equal(await switcherRoot.getByText('旧身份',{exact:true}).isVisible(),false);
  await summary.click();
  await p.getByRole('heading',{name:'欢迎回来。'}).click();
  assert.equal(await switcherRoot.getByText('旧身份',{exact:true}).isVisible(),false);
  assert.doesNotMatch(await profileCard.innerText(),/切换身份/);
  await edit();
  assert.doesNotMatch(await p.locator('#app').innerText(),/切换身份/);
  await p.getByRole('button',{name:'取消修改并返回'}).click();

  await p.getByTestId('create-role-btn').click();
  const roleForm=p.locator('#role-form');
  await roleForm.locator('[name=name]').fill('同名伴侣');
  await p.getByRole('button',{name:'3. 初次互动',exact:true}).click();
  await roleForm.locator('[name=relationshipStart]').selectOption('known');
  await p.getByTestId('save-role-form-btn').click();
  await p.locator('[data-action=enter]').filter({hasText:'同名伴侣'}).click();
  await wait(()=>posts.length===1,'same-name counterpart opening request');
  const request=posts[0].messages.map(m=>m.content).join('\n');
  assert.match(request,/我的原作玩家/);assert.match(request,/合成作品/);assert.match(request,/第二部以后/);
  assert.doesNotMatch(request,/PRIVATE_/,'new profile API sees no old chat, identity, relationship or private override');
  await p.locator('[data-action=view][data-view=home]').first().click();
  await p.getByRole('button',{name:'切换角色',exact:true}).click();
  await (await select('legacy')).click();
  assert.equal((await saved()).portfolio.activeId,newId,'do not switch while an API request is active');
  finishOpening();
  const opening=await wait(async()=>{const d=await saved();return d.roles[0]?.chats.some(m=>m.text==='NEW_OPENING')?d:null;},'mock opening stays in new counterpart');
  const newRoleId=opening.roles[0].id;
  assert.notEqual(newRoleId,r.id);assert.match(opening.roles[0].relationship,/你们已经认识/);
  let switcher=await select('legacy');
  await Promise.all([p.waitForEvent('load'),switcher.click()]);await ready();
  const restored=await saved();assert.equal(restored.user.name,'旧身份');
  assert.equal(restored.roles[0].notes,'PRIVATE_ROLE_OVERRIDE');assert.equal(restored.roles[0].relationship,'PRIVATE_RELATIONSHIP');
  assert.equal(restored.roles[0].chats[0].text,'PRIVATE_OLD_CHAT');assert.equal(restored.roles[0].diaries[0].text,'PRIVATE_OLD_DIARY');
  assert.equal(restored.portfolio.inactive[0].world.roles[0].id,newRoleId);
  await p.locator('[data-action=enter][data-id=original-counterpart]').click();
  await p.locator('.dock [data-view=chat]').click();
  assert.equal(await p.locator('#message-input').inputValue(),'PRIVATE_UNSENT_DRAFT');
  await p.locator('[data-action=view][data-view=home]:visible').first().click();
  await p.getByRole('button',{name:'切换角色',exact:true}).click();
  switcher=await select(newId);await Promise.all([p.waitForEvent('load'),switcher.click()]);await ready();
  const download=p.waitForEvent('download');await p.locator('[data-action=export]:visible').click();
  const path=await (await download).path(),backup=JSON.parse(await fs.readFile(path,'utf8'));
  assert.equal(backup._media.length,1,'export includes inactive only media');
  assert.equal(backup._media[0].id,'portfolio-test-avatar');
  assert.equal(backup._media[0].data.split(',')[1],avatarBytes.toString('base64'));
  assert.doesNotMatch(JSON.stringify(backup),/PORTFOLIO_MOCK_KEY/);
  await p.locator('#landing-backup-file').setInputFiles({name:'portfolio-fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
  const recovered=await wait(async()=>{const d=await saved();return d.portfolio.inactive[0].world.user.avatarMediaId!=='portfolio-test-avatar'?d:null;},'both worlds restore with remapped media');
  assert.equal(recovered.portfolio.activeId,newId);
  assert.equal(recovered.portfolio.inactive[0].world.roles[0].chats[0].text,'PRIVATE_OLD_CHAT');
  assert.match(dialogs.at(-1),/2 个身份、2 个角色和 1 个附件/);
  assert.deepEqual(errors,[]);
  console.log('PASS Portfolio UI: failed-write rollback; touch-sized creation/switch; mock-provider isolation and busy guard; scoped draft; inactive media backup/restore.');
 }finally{finishOpening();await ctx.close();await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
