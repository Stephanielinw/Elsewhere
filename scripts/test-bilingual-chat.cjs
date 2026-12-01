const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
const endpoint='https://bilingual-chat.invalid/v1',at=Date.parse('2026-11-30T22:00:00Z'),key='elsewhere-v01';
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
    assert(body.messages.some(m=>m.content.includes('最终手机回复格式')&&m.content.includes('"original"')&&m.content.includes('"zh"')));
    const previous=body.messages.find(m=>m.role==='assistant'&&typeof m.content==='string'&&m.content.endsWith('\n旧消息'));
    assert.match(previous?.content||'',/【应用消息时间：2026-11-29 13:59 GMT-8/);
    const latest=body.messages.find(m=>m.role==='user'&&typeof m.content==='string'&&m.content.endsWith('晚上好！'));
    assert.match(latest?.content||'',/【应用消息时间：2026-11-30 14:00 GMT-8/);
    assert.match(latest?.content||'',/【本轮回复时钟：2026-11-30 14:/);
    assert.match(latest?.content||'',/距上一条消息 1440 分钟/);
    const content=JSON.stringify({bubbles:[{original:'Good evening.',zh:'晚上好。'},{original:'How was your day?',zh:'今天过得怎么样？'},{original:'[[STICKER: dog-happy]]',zh:''}]});
    return route.fulfill({headers,json:{choices:[{message:{role:'assistant',content},finish_reason:'stop'}]}});
   }
   if(req.method()==='GET'&&(new URL(dest).protocol==='file:'||new URL(dest).origin===new URL(url).origin))return route.continue();
   return route.abort();
  });
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
  await p.clock.install({time:at-60000});await p.clock.pauseAt(at);
  const world=defaults();world.worldTimeZone='America/Los_Angeles';const r=createRole('合成双语角色','','馆员','谨慎','虚构港口'),other=createRole('另一角色','','馆员','安静','虚构港口');
  for(const role of [r,other]){role.chats=[];role.events=[];role.diaries=[];role.diaryTasks=[];role.lifeAt=at;role.lastDiaryCheckDay='2026-11-30';role.firstMessageState={status:'ready',updatedAt:at};}
  r.id='bilingual-fixture';other.id='other-fixture';r.chats=[{id:'legacy',speaker:'char',kind:'chat',text:'旧消息',at:at-86400000-1000,status:'active'}];
  // A historical message otherwise legitimately schedules a diary POST.
  r.diaries=[{id:'prior-diary',speaker:'char',source:'manual',dateKey:'2026-11-29',at:at-86400000,text:'既有测试日记。'}];
  r.proactive={attempts:[{id:'prior-contact',roleId:r.id,topicId:'none',topic:'',topicVersion:'',chatVersion:'',at,status:'skipped'}],sentTopics:[]};
  r.chatTiming={version:1,focused:true,generation:0,pending:[],quietUntil:0};
  world.roles=[r,other];world.selected=null;world.settings={...world.settings,mode:'api',endpoint,model:'mock-bilingual',autonomousLife:false};
  await p.goto(url);await p.evaluate(({key,world,endpoint})=>{localStorage.setItem(key,JSON.stringify(world));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'SYNTHETIC_BILINGUAL'}));},{key,world,endpoint});
  const enter=async()=>{await p.locator('#app[data-storage-state=ready]').waitFor();await p.locator('[data-action=enter][data-id=bilingual-fixture]').click();await p.locator('.dock [data-view=chat]').click();};
  const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await p.reload();await enter();
  assert.equal(await p.locator('.daymark').first().innerText(),'昨天');
  await p.locator('#message-input').fill('晚上好！');await p.locator('#message-form .send-btn').click();
  await p.clock.fastForward(122000);
  await wait(()=>posts.length===1,'single reply POST');
  await wait(async()=>(await saved()).roles[0].chats.some(m=>m.translationZh==='晚上好。'),'first bilingual bubble saved');
  await p.clock.runFor(2000);
  await wait(async()=>(await saved()).roles[0].chats.some(m=>m.sticker==='dog-happy'),'all bubbles delivered');
  const check=async()=>{
   const d=await saved(),role=d.roles[0],rows=role.chats.filter(m=>m.speaker==='char');
   assert.equal(rows.length,4);assert.equal(rows[0].text,'旧消息');assert.equal(rows[0].translationZh,undefined);
   assert.equal(rows[1].text,'Good evening.');assert.equal(rows[1].translationZh,'晚上好。');
   assert.equal(rows[2].text,'How was your day?');assert.equal(rows[2].translationZh,'今天过得怎么样？');
   assert.equal(rows[3].kind,'sticker');assert.equal(rows[3].translationZh,undefined);
   assert.equal(d.roles[1].chats.length,0);
   assert(role.events.some(e=>e.detail==='Good evening.'));assert(!role.events.some(e=>e.detail==='晚上好。'));
   const translations=p.locator('.chat-reading-translation');await translations.first().waitFor();assert.deepEqual(await translations.allTextContents(),['晚上好。','今天过得怎么样？']);
   assert.equal(posts.length,1);
   assert(role.chats.every(m=>!m.text.includes('【应用消息时间：')&&!m.text.includes('【本轮回复时钟：')));
   assert.deepEqual(await p.locator('.daymark').allTextContents(),['昨天','今天']);
  };
  await check();await p.reload();await enter();await check();
  assert.deepEqual(errors,[]);console.log('PASS bilingual phone chat, rich bubbles and reload | POST=1');console.log(JSON.stringify({passed:1,posts:1,failures:0}));
 }finally{await ctx.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
