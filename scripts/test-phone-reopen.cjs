'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const endpoint='https://phone-reopen-fixture.invalid/v1',store='elsewhere-v01';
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
 assert.ok(['http:','https:'].includes(app.protocol)&&app.hostname==='127.0.0.1','Phone fixture requires a loopback HTTP(S) build');
 const origin=app.origin,seedUrl=new URL('./__phone-reopen-seed',app).href;
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
  const wires=[],errors=[],outside=[];
  let releaseFirst,responseStatus=503;
  const held=new Promise(resolve=>{releaseFirst=resolve;});
  await ctx.route('**/*',async route=>{
   const req=route.request();
   if(req.url()===seedUrl)return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Local fixture state</title>'});
   if(req.url().startsWith(origin+'/'))return route.continue();
   if(req.url()!==endpoint+'/chat/completions'){outside.push(req.url());return route.abort();}
   const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   wires.push(req.postDataJSON().messages.map(m=>m.content).join('\n'));
   if(wires.length===1)await held;
   const text=wires.length===1?'不得归档的迟到回复':'这是手动重试的回复';
   await route.fulfill({status:responseStatus,headers,json:{usage:{prompt_tokens:31,completion_tokens:7,total_tokens:38},choices:[{message:{role:'assistant',content:JSON.stringify({bubbles:[{original:text,zh:text}]})},finish_reason:'stop'}]}}).catch(()=>{});
  });
  // Provider and test browser deliberately ignore local abort for the first
  // phone request. Local deadline/state still must not archive its late data.
  await ctx.addInitScript(endpoint=>{
   const original=window.fetch.bind(window);
   window.fetch=(url,init)=>String(url)===endpoint+'/chat/completions'
    ?original(url,{...init,signal:undefined}):original(url,init);
  },endpoint);
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(seedUrl);await page.clock.install();
  const seed=defaults(),now=Date.now();
  const role=(id)=>{const r=createRole(id,'','职业','谨慎','旧城');r.id=id;r.firstMessageState={status:'ready',updatedAt:now};r.chatTiming={version:1,focused:true,generation:0,pending:[],quietUntil:0};r.diaryMode='off';r.events=[];r.chats=[];r.diaries=[];return r;};
  seed.roles=[role('owner-a'),role('owner-b')];seed.selected=null;
  seed.settings={...seed.settings,mode:'api',endpoint,model:'fixture',autonomousLife:false,proactiveMode:'off'};
  await page.evaluate(({seed,endpoint,store})=>{
   localStorage.setItem(store,JSON.stringify(seed));
   localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'fixture'}));
  },{seed,endpoint,store});
  const wait=async(fn,label)=>{for(let i=0;i<100;i++){if(await fn())return;await new Promise(r=>setTimeout(r,50));}throw Error(label);};
  const snapshot=()=>page.evaluate(store=>JSON.parse(localStorage.getItem(store)).roles,store);
  const ready=()=>page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();
  const chat=async()=>{
   if(await page.locator('#message-input').count())return;
   const card=page.locator('[data-action=enter][data-id=owner-a]');
   if(await card.count())await card.click();
   await page.locator('[data-action=openconversation]').click();
  };
  await page.goto(app.href);await ready();await chat();
  await page.locator('#message-input').fill('REOPEN_TEST 这条原话只发送一次');
  await page.locator('#message-form .send-btn').click();
  await page.clock.fastForward(65000);
  await wait(()=>wires.length===1,'initial send');
  await page.clock.fastForward(95000);
  await wait(async()=>(await snapshot())[0].chatTiming.blocked==='failed','timeout pause');
  responseStatus=200;releaseFirst();
  await page.waitForTimeout(200);
  assert.equal(wires.length,1,'no immediate retry');
  assert.ok(!(await snapshot())[0].chats.some(m=>m.speaker==='char'),'late response was not archived');
  responseStatus=503;
  await page.reload();await ready();
  await wait(()=>wires.length===2,'automatic retry on reopen');
  await wait(async()=>(await snapshot())[0].chatTiming.blocked==='failed','retry pause');
  await page.reload();await ready();await page.clock.fastForward(4000);
  await page.waitForTimeout(200);assert.equal(wires.length,2,'one automatic attempt per pending batch');
  await chat();
  await page.locator('.chat-error-notice summary').click();
  responseStatus=200;
  await page.locator('[data-action=retrychatbatch]').click();
  await wait(()=>wires.length===3,'manual retry');
  await page.clock.fastForward(4000);
  await wait(async()=>(await snapshot())[0].chats.some(m=>m.speaker==='char'&&m.text.includes('手动重试')),'manual response saved');
  for(const wire of wires)assert.match(wire,/REOPEN_TEST/);
  assert.equal((await snapshot())[0].chats.filter(m=>m.speaker==='me').length,1);
  assert.equal((await snapshot())[1].chats.length,0);assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
  await page.reload();await ready();
  const enter=page.locator('[data-action=enter][data-id=owner-a]');
  if(await enter.count())await enter.click();
  if(await page.locator('#message-input').count())await page.locator('[data-action=view][data-view=home]:visible').first().click();
  await page.locator('.dock [data-view=terminal]').click();
  await page.locator('details.terminal-other-settings > summary').click();
  const usageRows=page.locator('#system-log-root .log-row').filter({hasText:'手机聊天 ·'});
  assert.equal(await usageRows.count(),3);
  const usageText=await usageRows.allTextContents();
  assert.match(usageText[0],/输入 31（服务商实报）.*输出 7（服务商实报）.*合计 38（服务商实报）/);
  assert.match(usageText[1],/HTTP 503.*输出 未知.*合计 未知/);
  assert.match(usageText[2],/超时.*本地估算.*输出 未知/);
  const exported=page.waitForEvent('download');
  await page.locator('[data-action=exportlogs]').click();
  const contents=fs.readFileSync(await (await exported).path(),'utf8');
  const diagnostics=JSON.parse(contents).filter(row=>row.type==='api-usage');
  assert.deepEqual(diagnostics.map(row=>row.outcome),['timeout','http-error','received']);
  assert.deepEqual(diagnostics[2].usage.total,{source:'reported',tokens:38});
  assert.doesNotMatch(JSON.stringify(diagnostics),/REOPEN_TEST|不得归档|手动重试的回复|phone-reopen-fixture|fixture|Authorization/);
  await page.locator('[data-action=clearlogs]').click();
  assert.equal(await usageRows.count(),0);
  console.log('PASS 390px phone: late response discarded, reopen one attempt, continued failure stopped, original message reused on explicit retry.');
  console.log(JSON.stringify({passed:1,posts:wires.length}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
