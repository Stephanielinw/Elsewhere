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
  const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles',ignoreHTTPSErrors:true,serviceWorkers:'block'});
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
   await route.fulfill({status:responseStatus,headers,json:responseStatus===503?{error:{message:'SYNTHETIC_GATEWAY_ERROR'}}:{usage:{prompt_tokens:31,completion_tokens:7,total_tokens:38},choices:[{message:{role:'assistant',content:JSON.stringify({bubbles:[{original:text,zh:text}]})},finish_reason:'stop'}]}}).catch(()=>{});
  });
  // Provider and test browser deliberately ignore local abort for the first
  // phone request. Local deadline/state still must not archive its late data.
  await ctx.addInitScript(endpoint=>{
   const original=window.fetch.bind(window);
   window.fetch=(url,init)=>String(url)===endpoint+'/chat/completions'
    ?original(url,{...init,signal:undefined}):original(url,init);
  },endpoint);
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  const fixtureAt=Date.parse('2026-11-30T07:57:30Z');
  await page.clock.install({time:fixtureAt});await page.goto(seedUrl);
  const seed=defaults(),now=fixtureAt;seed.worldTimeZone='America/Los_Angeles';
  const role=(id)=>{const r=createRole(id,'','职业','谨慎','旧城');r.id=id;r.firstMessageState={status:'ready',updatedAt:now};r.chatTiming={version:1,focused:true,generation:0,pending:[],quietUntil:0};r.diaryMode='off';r.events=[];r.chats=[];r.diaries=[];return r;};
  seed.roles=[role('owner-a'),role('owner-b')];seed.selected=null;
  seed.settings={...seed.settings,mode:'api',endpoint,model:'fixture',autonomousLife:false,proactiveMode:'off'};
  await page.evaluate(({seed,endpoint,store})=>{
   localStorage.setItem(store,JSON.stringify(seed));
   localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'SYNTHETIC_PHONE_REOPEN_API_SECRET'}));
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
  await page.locator('details.terminal-log-settings > summary').click();
  await page.getByText('独立本地数据库', {exact:false}).waitFor();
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
  assert.equal(await page.locator('[data-log-date]').inputValue(),'all');
  const localDay=row=>new Date(row.at).toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'});
  assert.notEqual(localDay(diagnostics[0]),localDay(diagnostics[2]),'default all-date view keeps calls across midnight');
  assert.deepEqual(diagnostics[2].usage.total,{source:'reported',tokens:38});
  assert.match(JSON.stringify(diagnostics[2].request_payload),/REOPEN_TEST/);
  assert.match(JSON.stringify(diagnostics[2].raw_response),/手动重试的回复/);
  assert.equal(diagnostics[2].model,'fixture');
  assert.equal(diagnostics[2].character_id,'owner-a');
  assert.equal(diagnostics[2].headers_masked.Authorization,'Bearer ***REDACTED***');
  assert.doesNotMatch(JSON.stringify(diagnostics),/SYNTHETIC_PHONE_REOPEN_API_SECRET|不得归档的迟到回复/);
  assert.match(JSON.stringify(diagnostics[1].raw_response),/SYNTHETIC_GATEWAY_ERROR/);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.copiedLog=value;}},configurable:true}));
  await usageRows.first().locator('[data-action=copy-request-log]').click();
  await page.waitForFunction(()=>!!window.copiedLog);
  assert.deepEqual(JSON.parse(await page.evaluate(()=>window.copiedLog)),diagnostics[2]);
  assert.doesNotMatch(await page.evaluate(()=>localStorage.getItem('elsewhere-v01')),/request_payload|headers_masked|raw_response/);
  await usageRows.first().locator('[data-action=show-request-log]').click();
  assert.match(await page.locator('.model-log-detail').innerText(),/实际发送的 Request Payload/);
  assert.match(await page.locator('.model-log-detail').innerText(),/模型原始返回 Raw Response JSON/);
  await page.locator('[data-action=clearlogs]').click();
  await usageRows.first().waitFor({state:'detached'});assert.equal(await usageRows.count(),0);
  await wait(async()=>page.evaluate(()=>new Promise(resolve=>{const q=indexedDB.open('elsewhere-model-diagnostics-detail-v1',1);q.onsuccess=()=>{const db=q.result,tx=db.transaction('rows'),r=tx.objectStore('rows').count();tx.oncomplete=()=>{db.close();resolve(r.result===0)};};q.onerror=()=>resolve(false);})), 'clear persisted details');
  console.log('PASS 390px phone: late response discarded, reopen one attempt, continued failure stopped, original message reused on explicit retry.');
  console.log(JSON.stringify({passed:1,posts:wires.length}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
