const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
const endpoint='https://role-remote.invalid/v1',at=Date.parse('2026-11-30T22:00:00Z'),key='elsewhere-v01';
const wait=async(f,label)=>{const end=Date.now()+8000;while(Date.now()<end){if(await f())return;await new Promise(r=>setTimeout(r,25));}throw Error('Timed out: '+label);};
(async()=>{
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 let passed=0,allPosts=0;
 try{
 for(const scenario of ['remote']){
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
     const value=posts.length===1?{reason:'图书馆安排外派整理档案。',original:'I have to work out of town.',zh:'我得去外地工作。'}:posts.length===2?{bubbles:[{original:'I can still text you.',zh:'我仍然可以和你发消息。'}]}:{reason:'外派工作已经结束。',original:'I am back in town.',zh:'我回城了。'};
     return route.fulfill({headers,json:{choices:[{message:{role:'assistant',content:JSON.stringify(value)},finish_reason:'stop'}]}});
    }
    if(req.method()==='GET'&&(new URL(dest).protocol==='file:'||new URL(dest).origin===new URL(url).origin))return route.continue();
    return route.abort();
   });
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
   await p.clock.install({time:at-60000});await p.clock.pauseAt(at);
   const world=defaults(),r=createRole('冻结测试角色','','馆员','谨慎','虚构港口'),other=createRole('独立角色','','馆员','安静','虚构港口');
   for(const role of [r,other]){role.chats=[];role.events=[];role.diaries=[];role.diaryTasks=[];role.lifeAt=at;role.lastDiaryCheckDay='2026-11-30';role.firstMessageState={status:'ready',updatedAt:at};}
   r.id='freeze-fixture';other.id='other-fixture';r.chats=[{id:'legacy',speaker:'char',kind:'chat',text:'原有消息',at:at-1000,status:'active'}];
   other.chats=[{id:'other-legacy',speaker:'char',kind:'chat',text:'另一个角色的消息',at:at-1000,status:'active'}];
   r.chatTiming={version:1,focused:true,generation:0,pending:[],quietUntil:0};
   world.roles=[r,other];world.selected=null;world.settings={...world.settings,mode:'api',endpoint,model:'mock-freeze',autonomousLife:false};
   await p.goto(url);await p.evaluate(({key,world,endpoint})=>{localStorage.setItem(key,JSON.stringify(world));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'SYNTHETIC_FREEZE'}));},{key,world,endpoint});
   const enter=async()=>{await p.locator('#app[data-storage-state=ready]').waitFor();await p.locator('[data-action=enter][data-id=freeze-fixture]').click();};
   const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   const role=async()=>(await saved()).roles[0];
   const chat=()=>p.locator('.dock [data-view=chat]').click();
   const home=()=>p.locator('.chat-back').click();
   const settings=async()=>{await p.locator('[data-home-page="1"]').click();await p.getByRole('button',{name:'打开状态',exact:true}).click();await p.getByRole('heading',{name:'状态',exact:true}).waitFor();};
   const resume=()=>p.locator('[data-action=freeze-resume]').click();
   const schedule=async(value,farewell)=>{await p.locator('#role-freeze-form [name=start]').fill(value);await p.locator('#role-freeze-form [name=farewell]').setChecked(farewell);await p.locator('#role-freeze-form button').click();};
   p.on('dialog',d=>d.accept());
   await p.reload();await enter();
   await settings();await p.locator('[data-action=remote-toggle]').click();
   assert.equal(await p.locator('[data-role-status]').innerText(),'当前：仅限线上互动');
   await wait(()=>posts.length===1,'start event POST');
   await wait(async()=>(await role()).remote?.events.at(-1)?.status==='confirmed','start event saved');
   assert.equal((await role()).remote.enabled,true);
   assert.equal((await role()).remote.events[0].reason,'图书馆安排外派整理档案。');
   assert((await role()).chats.some(m=>m.text==='I have to work out of town.'&&m.translationZh==='我得去外地工作。'));
   await p.reload();await enter();await chat();
   assert.equal((await role()).remote.enabled,true);assert.equal(posts.length,1);
   await p.locator('#message-input').fill('你还好吗？');await p.locator('#message-form .send-btn').click();
   await p.clock.fastForward(122000);
   await wait(()=>posts.length===2,'normal chat POST');
   await wait(async()=>(await role()).chats.some(m=>m.text==='I can still text you.'),'normal reply');
   assert(posts[1].messages.some(m=>m.content.includes('图书馆安排外派整理档案。')));
   assert.equal((await role()).scene,null);
   await home();await settings();await p.locator('[data-action=remote-toggle]').click();
   await wait(()=>posts.length===3,'return event POST');
   await wait(async()=>(await role()).remote?.events.at(-1)?.status==='confirmed','return event saved');
   assert.equal((await role()).remote.enabled,false);
   assert.equal(await p.locator('[data-role-status]').innerText(),'当前：正常互动');
   assert.equal((await role()).remote.events.length,2);
   assert(posts[2].messages.some(m=>m.content.includes('图书馆安排外派整理档案。')));
   const d=await saved();assert.equal(d.roles[1].remote,undefined);assert.deepEqual(d.roles[1].chats.map(m=>m.text),['另一个角色的消息']);
   assert((await role()).chats.some(m=>m.text==='I am back in town.'&&m.translationZh==='我回城了。'));
   assert.deepEqual(errors,[]);assert.equal(posts.length,3);passed++;allPosts+=posts.length;console.log('PASS remote start, persisted chat, return and isolation | POST='+posts.length);
  }finally{await ctx.close();}
 }
 console.log(JSON.stringify({passed,posts:allPosts,failures:0}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
