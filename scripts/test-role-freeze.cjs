const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
const endpoint='https://role-freeze.invalid/v1',at=Date.parse('2026-11-30T22:00:00Z'),key='elsewhere-v01';
const wait=async(f,label)=>{const end=Date.now()+8000;while(Date.now()<end){if(await f())return;await new Promise(r=>setTimeout(r,25));}throw Error('Timed out: '+label);};
(async()=>{
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 let passed=0,allPosts=0;
 try{
 for(const scenario of ['immediate','scheduled','farewell']){
  const ctx=await browser.newContext({viewport:{width:scenario==='scheduled'?320:390,height:844},isMobile:true,hasTouch:true,timezoneId:'America/Los_Angeles',ignoreHTTPSErrors:true,serviceWorkers:'block'});
  const posts=[],errors=[];let seed=true;
  try{
   await ctx.route('**/*',async route=>{
    const req=route.request(),dest=req.url();
    if(seed&&req.isNavigationRequest()){seed=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><title>seed</title>'});}
    if(dest===endpoint+'/chat/completions'){
     const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
     if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
     assert.equal(req.method(),'POST');const body=req.postDataJSON();posts.push(body);
     const original=posts.length===1?'I need to leave for a while.':'I am back.';
     return route.fulfill({headers,json:{choices:[{message:{role:'assistant',content:JSON.stringify({bubbles:[{original,zh:posts.length===1?'我要暂时离开。':'我回来了。'}]})},finish_reason:'stop'}]}});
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
   if(scenario==='scheduled')world.theme='night';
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
   if(scenario==='immediate'){
    await chat();await p.locator('#message-input').fill('待回复的消息');await p.locator('#message-form .send-btn').click();
    await home();await settings();await p.locator('[data-action=freeze-now]').click();
    assert.equal((await role()).freeze.frozenAt,at);
    assert.equal((await role()).chatTiming.pending.length,0);
    assert((await role()).chats.some(m=>m.text==='待回复的消息'));
    await p.reload();await enter();await chat();
    await p.locator('[data-action=freeze-resume]').waitFor();assert.equal(await p.locator('#message-form').count(),0);
    await p.clock.fastForward(120000);assert.equal(posts.length,0);
    await resume();await p.locator('#message-form').waitFor();
    assert.equal((await role()).freeze.frozenAt,undefined);assert.equal((await role()).freeze.reconnect.from,at);
   }else if(scenario==='scheduled'){
    await p.locator('.home-topbar-button[data-view=roleinfo]').click();
    assert.equal(await p.locator('#role-freeze-form,[data-action=remote-toggle]').count(),0,'role info must not duplicate status controls');
    await p.locator('.back-btn[data-view=home]').click();
    await settings();
    assert.equal(await p.locator('html').getAttribute('data-theme'),'night');
    assert.equal(await p.locator('[data-role-status]').innerText(),'当前：正常互动');
    assert.equal(await p.getByRole('region',{name:'不见面模式',exact:true}).count(),1);
    assert.equal(await p.getByRole('region',{name:'角色冻结',exact:true}).count(),1);
    const stacked=await p.locator('#role-freeze-form').evaluate(form=>{
      const [time,flag,save]=[...form.children].map(el=>el.getBoundingClientRect());
      const entry=form.querySelector('input[type=datetime-local]').getBoundingClientRect();
      return time.bottom<=flag.top&&flag.bottom<=save.top&&entry.left>=0&&entry.right<=innerWidth+1;
    });
    assert.equal(stacked,true,'date field, farewell and submit stack without overflow on 320px');
    await schedule('2026-11-30T14:10',false);
    assert.equal((await role()).freeze.schedule.at,at+600000);
    await p.locator('[data-action=freeze-cancel]').click();assert.equal((await role()).freeze.schedule,undefined);
    await schedule('2026-11-30T14:20',false);
    await p.reload();await enter();await chat();
    await p.clock.fastForward(1200000);
    await p.locator('[data-action=freeze-resume]').waitFor();
    assert.equal((await role()).freeze.frozenAt,at+1200000);assert.equal(posts.length,0);
    await p.reload();await enter();await chat();await p.locator('[data-action=freeze-resume]').waitFor();
   }else{
    await settings();await schedule('2026-11-30T14:40',true);
    await p.clock.fastForward(11*60000);
    await wait(()=>posts.length===1,'farewell POST');
    await wait(async()=>Boolean((await role()).freeze.schedule.farewellText),'saved farewell');
    assert((await role()).chats.some(m=>m.text==='I need to leave for a while.'&&m.translationZh==='我要暂时离开。'));
    await p.clock.fastForward(29*60000);
    await p.locator('[data-action=freeze-resume]').waitFor();
    assert.equal(posts.length,1);await resume();
    await p.reload();await enter();await chat();
    await p.locator('#message-input').fill('你回来了吗？');await p.locator('#message-form .send-btn').click();
    await p.clock.runFor(2000);
    await wait(async()=>Number.isFinite((await role()).chatTiming.replyDueAt),'persisted normal-mode reconnect deadline');
    const due=(await role()).chatTiming.replyDueAt;
    const current=await p.evaluate(()=>Date.now());
    assert(due-current>=4*60000,'freeze resets hot mode, normal reconnect must wait');
    await p.clock.fastForward(Math.max(0,due-current-1000));assert.equal(posts.length,1);
    await p.clock.fastForward(2000);
    await wait(()=>posts.length===2,'reconnect POST');
    await wait(async()=>Boolean((await role()).freeze.reconnect.explanation),'saved reconnect');
    assert(posts[1].messages.some(m=>typeof m.content==='string'&&m.content.includes('不是对方疏远你')));
    assert((await role()).chats.some(m=>m.text==='I am back.'&&m.translationZh==='我回来了。'));
   }
   const d=await saved();assert.equal(d.roles[1].freeze,undefined);assert.deepEqual(d.roles[1].chats.map(m=>m.text),['另一个角色的消息']);assert(d.roles[0].chats.some(m=>m.id==='legacy'));
   assert.deepEqual(errors,[]);assert.equal(posts.length,scenario==='farewell'?2:0);
   passed++;allPosts+=posts.length;console.log('PASS freeze '+scenario+' | POST='+posts.length);
  }finally{await ctx.close();}
 }
 console.log(JSON.stringify({passed,posts:allPosts,failures:0}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
