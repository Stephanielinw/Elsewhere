'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const endpoint='https://reply-clock-fixture.invalid/v1',store='elsewhere-v01';
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const served=pathname.startsWith('/Elsewhere/')?pathname.slice('/Elsewhere'.length):pathname;
 const source=path.join(dist,served==='/'?'index.html':served);
 if(!source.startsWith(dist+path.sep)||!fs.existsSync(source)||!fs.statSync(source).isFile()){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[path.extname(source)]||'application/octet-stream');fs.createReadStream(source).pipe(res);
});
(async()=>{
 if(!process.env.TEST_URL)await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const app=new URL(process.env.TEST_URL||'http://127.0.0.1:'+server.address().port+'/Elsewhere/');
 assert.equal(app.hostname,'127.0.0.1');
 const seedUrl=new URL('./__clock-seed',app).href;
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const {claimMonitorTask,prepareMonitorSchedule,commitMonitorSchedule}=await import('../src/core/monitorSchedule.ts');
 const {enqueueChat,chatTiming}=await import('../src/core/chatScheduler.ts');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles',ignoreHTTPSErrors:true,serviceWorkers:'block'});
 const wires=[],errors=[],outside=[];
 try{
  await ctx.route('**/*',async route=>{
   const req=route.request();
   if(req.url()===seedUrl)return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Isolated clock fixture</title>'});
   if(req.url().startsWith(app.origin+'/'))return route.continue();
   if(req.url()!==endpoint+'/chat/completions'){outside.push(req.url());return route.abort();}
   const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   wires.push(req.postDataJSON());return route.fulfill({headers,json:{choices:[{message:{role:'assistant',content:JSON.stringify({bubbles:[{original:'CLOCK_FIRST',zh:''},{original:'CLOCK_SECOND',zh:''}]})},finish_reason:'stop'}]}});
  });
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  const day=Date.parse('2026-12-30T08:00:00Z'),minute=60000,sent=day+900*minute,due=sent+24*minute,reopen=sent+60*minute;
  await page.clock.install({time:reopen});await page.goto(seedUrl);
  const seed=defaults();seed.worldTimeZone='America/Los_Angeles';
  const r=createRole('测试角色','','记录员','自然','旧城');Object.assign(r,{id:'clock-role',chats:[],events:[],diaries:[],diaryMode:'off',firstMessageState:{status:'ready',updatedAt:sent-3600000}});
  seed.roles=[r];seed.selected=null;seed.settings={...seed.settings,mode:'api',endpoint,model:'fixture',autonomousLife:true,proactiveMode:'off'};
  const task=claimMonitorTask(seed,r,sent-3600000,[],false),prepared=prepareMonitorSchedule(seed,r,task,[]);
  const life=[{id:'pre',from:0,to:900,action:'rest',where:'住所',activity:'休息',scene:'在住所休息。'},{id:'due',from:900,to:930,action:'read',where:'旧城图书馆',activity:'阅读旧书',scene:'翻阅旧书。'},{id:'later',from:930,to:1440,action:'work',where:'未来工作间',activity:'整理新案卷',scene:'整理新案卷。'}];
  commitMonitorSchedule(seed,r,task,prepared,JSON.stringify({requestId:task.id,roleId:r.id,life}),sent-3600000);
  r.chats.push({id:'input',speaker:'me',text:'现在做什么？',at:sent});enqueueChat(r,'input',sent);chatTiming(r).replyDueAt=due;chatTiming(r).paceActivityKey='idle:old';
  await page.evaluate(({seed,endpoint,store})=>{localStorage.setItem(store,JSON.stringify(seed));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'SYNTHETIC_ONLY'}));},{seed,endpoint,store});
  await page.goto(app.href);const ready=()=>page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();await ready();
  const snap=()=>page.evaluate(store=>JSON.parse(localStorage.getItem(store)).roles[0],store);
  const wait=async(fn,label)=>{for(let i=0;i<120;i++){if(await fn())return;await new Promise(r=>setTimeout(r,50));}throw Error(label);};
  await wait(()=>wires.length===1,'due message dispatches on reopen');
  await page.clock.fastForward(3000);await wait(async()=>(await snap()).chats.filter(m=>m.speaker==='char').length===2,'two bubbles saved');
  const logs=await page.evaluate(()=>JSON.parse(localStorage.getItem('elsewhere-model-diagnostics-v1')||'[]'));
  const calls=logs.filter(row=>row.task==='chat');assert.equal(calls.length,1);assert.ok(calls[0].at>=reopen,'API log retains the actual dispatch time');
  const rows=(await snap()).chats.filter(m=>m.speaker==='char');
  assert.equal(rows[0].at,due);assert.equal(rows[1].at,due+240);
  const wire=JSON.stringify(wires[0].messages);assert.match(wire,/旧城图书馆/);assert.match(wire,/阅读旧书/);assert.match(wire,/2026-12-30T23:24:00.000Z/);assert.ok(!wire.includes('未来工作间'));
  await page.locator('[data-action=enter][data-id=clock-role]').click();await page.locator('[data-action=openconversation]').click();
  const chatText=await page.locator('#scroll-area').innerText();assert.match(chatText,/15:24/);assert.ok(chatText.includes('CLOCK_FIRST'));
  await page.reload();await ready();await page.clock.fastForward(10000);
  const after=(await snap()).chats.filter(m=>m.speaker==='char');assert.deepEqual(after,rows);assert.equal(wires.length,1);
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
  console.log('PASS overdue reply retains 15:24 time and schedule | POST=1');
  console.log(JSON.stringify({passed:1,posts:1}));
 }finally{await ctx.close();await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
