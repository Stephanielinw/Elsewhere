const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
const endpoint='https://phone-calls.invalid/v1',at=Date.parse('2026-11-30T22:00:00Z'),key='elsewhere-v01';
const ready=p=>p.locator('#app[data-storage-state=ready]').waitFor();
const wait=async(f,label)=>{const end=Date.now()+8000;while(Date.now()<end){if(await f())return;await new Promise(r=>setTimeout(r,25));}throw Error('Timed out: '+label);};
(async()=>{
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const results=[];
 try{
  for(const scenario of ['voice','video','cancel']){
   const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles',ignoreHTTPSErrors:true,serviceWorkers:'block'});
   const posts=[],errors=[];let seed=true,release;const gate=new Promise(r=>release=r);
   try{
    await ctx.route('**/*',async route=>{
     const req=route.request(),dest=req.url();
     if(seed&&req.isNavigationRequest()){seed=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><title>seed</title>'});}
     if(dest===endpoint+'/chat/completions'){
      const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
      assert.equal(req.method(),'POST');const body=req.postDataJSON();posts.push(body);const n=posts.length;
      assert(body.messages.some(m=>m.content.includes('最终输出契约')&&m.content.includes('中文译文')));
      if(scenario==='cancel')await gate;
      const content=JSON.stringify({action:n===1?'accept':scenario==='video'?'hangup':'speak',original:n===1?'Hello.':'See you.',zh:n===1?'你好。':'再见。',description:scenario==='video'?'他轻轻挥了挥手。':'电话中传来轻微的风声。'});
      return route.fulfill({headers,json:{choices:[{message:{role:'assistant',content},finish_reason:'stop'}]}}).catch(()=>{});
     }
     if(req.method()==='GET'&&(new URL(dest).protocol==='file:'||new URL(dest).origin===new URL(url).origin))return route.continue();
     return route.abort();
    });
    const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
    await p.clock.install({time:at-60000});await p.clock.pauseAt(at);
    const world=defaults(),r=createRole('合成通话角色','','馆员','谨慎','虚构港口'),other=createRole('另一角色','','馆员','安静','虚构港口');
    for(const role of [r,other]){role.chats=[];role.events=[];role.diaries=[];role.diaryTasks=[];role.lifeAt=at;role.lastDiaryCheckDay='2026-11-30';role.firstMessageState={status:'ready',updatedAt:at};}
    r.id='phone-fixture';other.id='other-fixture';world.roles=[r,other];world.selected=null;world.settings={...world.settings,mode:'api',endpoint,model:'mock-call',autonomousLife:false};
    await p.goto(url);await p.evaluate(({key,world,endpoint})=>{localStorage.setItem(key,JSON.stringify(world));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'SYNTHETIC_PHONE_CALL'}));},{key,world,endpoint});
    const enter=async()=>{await ready(p);await p.locator('[data-action=enter][data-id=phone-fixture]').click();await p.locator('.dock [data-view=chat]').click();};
    const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    await p.reload();await enter();
    await p.locator('[data-action=chatpanel][data-panel=more]').click();
    await p.locator('[data-action=startphonecall][data-panel='+ (scenario==='video'?'videocall':'voicecall')+']').click();
    await wait(()=>posts.length===1,'opening POST');
    const dialog=p.locator('dialog.phone-call-dialog');
    if(scenario==='cancel'){
     await dialog.locator('[data-call-action=hangup]').click();release();
     await wait(async()=>(await saved()).roles[0].chats.some(m=>m.callRecord?.status==='cancelled'),'cancel saved');
     await p.clock.runFor(500);
     assert.equal((await saved()).roles[0].chats.filter(m=>m.callTurn).length,0);
     assert.equal(posts.length,1);
    }else{
     await dialog.locator('[data-call-action=speak]:not([disabled])').waitFor();
     assert.equal(await dialog.locator('.phone-call-original').textContent(),'Hello.');
     assert.equal(await dialog.locator('.phone-call-translation').textContent(),'你好。');
     await p.clock.runFor(1500);
     if(scenario==='video')await dialog.locator('[data-call-visual]').fill('我举起一杯咖啡。');
     else await dialog.locator('[data-call-draft]').fill('你好啊。');
     await dialog.locator('[data-call-action=speak]').click();
     await wait(async()=>(await saved()).roles[0].chats.filter(m=>m.callTurn).length===3,'committed round');
     assert.equal(posts.length,2);
     if(scenario==='video'){await dialog.locator('[data-call-action=close]').click();}
     else await dialog.locator('[data-call-action=hangup]').click();
     let d=await saved();assert.equal(d.roles[0].chats.find(m=>m.callRecord).callRecord.status,'ended');assert.equal(d.roles[1].chats.length,0);
     assert.equal(d.roles[0].chats.filter(m=>m.callTurn).length,3);
     await p.reload();await enter();
     await p.locator('[data-action=openphonecallrecord]').click();
     assert.equal(await p.locator('.phone-call-archive .phone-call-turn').count(),3);
     assert((await p.locator('.phone-call-archive').textContent()).includes('再见。'));
     await p.locator('[data-call-close]').click();assert.equal(posts.length,2);
    }
    assert.deepEqual(errors,[]);results.push({scenario,posts:posts.length});console.log('PASS '+scenario+' | POST='+posts.length);
   }finally{release();await ctx.close();}
  }
  console.log(JSON.stringify({passed:results.length,posts:results.reduce((n,r)=>n+r.posts,0),failures:0,results}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
