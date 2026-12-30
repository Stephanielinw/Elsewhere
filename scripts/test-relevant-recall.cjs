'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const endpoint='https://canon-fixture.invalid/v1',store='elsewhere-v01';
// Keep this phone-only recall fixture away from midnight and the independent diary queue.
const fixtureTime=Date.parse('2026-11-30T20:00:00Z');
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/seed')return res.end('<!doctype html><title>Local fixture state</title>');
 const served=pathname.startsWith('/Elsewhere/')?pathname.slice('/Elsewhere'.length):pathname;
 const source=path.join(dist,served==='/'?'index.html':served);
 if(!source.startsWith(dist+path.sep)||!fs.existsSync(source)||!fs.statSync(source).isFile()){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[path.extname(source)]||'application/octet-stream');fs.createReadStream(source).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles',serviceWorkers:'block'});
  const wires=[],errors=[],outside=[];
  await context.route('**/*',async route=>{
   const req=route.request();
   if(req.url().startsWith(origin))return route.continue();
   if(req.url()!==endpoint+'/chat/completions'){outside.push(req.url());return route.abort();}
   const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   const messages=req.postDataJSON().messages;
   wires.push(messages);
   const text=wires.length===2?'是旧灯塔那次，还是旧码头那次？我猜是码头。':'我听见了。';
   return route.fulfill({json:{choices:[{message:{role:'assistant',content:JSON.stringify({bubbles:[{original:text,zh:text}]} )},finish_reason:'stop'}]},headers});
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(9000);
  await page.clock.install({time:fixtureTime});
  await page.goto(origin+'/seed');
  const seed=defaults(),r=createRole('角色','','职业','谨慎','旧城'),day=86400000,now=fixtureTime;
  r.id='recall-fixture';r.firstMessageState={status:'ready',updatedAt:now};r.chatTiming={version:1,focused:true,generation:0,pending:[],quietUntil:0};r.events=[];r.chats=[];r.diaries=[];
  const make=(id,where,ago,text)=>{
   const at=now-ago*day;
   return {id,where,startedAt:at,endedAt:at+10000,messages:[
    {id:id+'-anchor',at:at+1,speaker:'char',text},
    {id:id+'-private',at:at+2,speaker:'me',text:'我心里想：PRIVATE_HIDDEN_BODY'},
   ]};
  };
  r.meetings=[make('old-tower','旧灯塔',80,'塔底修灯的那次，灯芯进水了。TOWER_ORIGINAL'),make('old-pier','旧码头',55,'船边修灯的那次，换了玻璃罩。PIER_ORIGINAL'),make('old-noise','山地',40,'你记得那次见面吗？NOISE_ORIGINAL')];
  seed.roles=[r];seed.selected=null;seed.settings={...seed.settings,mode:'api',endpoint,model:'fixture-model',autonomousLife:false,proactiveMode:'off'};
  await page.evaluate(({seed,endpoint,store})=>{
   localStorage.setItem(store,JSON.stringify(seed));
   localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'synthetic-key'}));
  },{seed,endpoint,store});
  const enter=async()=>{
   await page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();
   await page.locator('[data-action=enter][data-id=recall-fixture]').click();
   await page.locator('[data-action=openconversation]').click();
  };
  const send=async text=>{
   const n=wires.length;
   const before=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).roles[0].chats.filter(m=>m.speaker==='char').length,store);
   await page.locator('#message-input').fill(text);
   await page.locator('#message-form .send-btn').click();
   await page.clock.fastForward(130000);
   for(let i=0;i<120&&wires.length===n;i++)await new Promise(resolve=>setTimeout(resolve,100));
   assert.equal(wires.length,n+1);
   await page.waitForFunction(({store,before})=>JSON.parse(localStorage.getItem(store)).roles[0].chats.filter(m=>m.speaker==='char').length>before,{store,before});
   const wire=wires.at(-1);
   assert.match(wire.at(-1).content,new RegExp(text.replace(/[?？。]/g,'.')));
   return wire.map(m=>m.content).join('\n');
  };
  await page.goto(origin);await enter();
  const ordinary=await send('早上好，吃什么？');
  assert.doesNotMatch(ordinary,/TOWER_ORIGINAL|PIER_ORIGINAL|NOISE_ORIGINAL/);
  const ambiguous=await send('你还记得那次修灯吗？');
  assert.match(ambiguous,/Scene=old-tower.*消息=old-tower-anchor/s);assert.match(ambiguous,/Scene=old-pier.*消息=old-pier-anchor/s);
  assert.match(ambiguous,/TOWER_ORIGINAL/);assert.match(ambiguous,/PIER_ORIGINAL/);assert.doesNotMatch(ambiguous,/NOISE_ORIGINAL|PRIVATE_HIDDEN_BODY/);
  const unresolved=await send('对，那次后来怎样了？');
  assert.match(unresolved,/TOWER_ORIGINAL/);assert.match(unresolved,/PIER_ORIGINAL/);
  const explicit=await send('是旧灯塔那次。');
  assert.match(explicit,/TOWER_ORIGINAL/);assert.doesNotMatch(explicit,/PIER_ORIGINAL/);
  await page.reload();await enter();
  const afterReload=await send('那次后来怎样了？');
  assert.match(afterReload,/TOWER_ORIGINAL/);assert.doesNotMatch(afterReload,/PIER_ORIGINAL|NOISE_ORIGINAL|PRIVATE_HIDDEN_BODY/);
  assert.equal(wires.length,5);
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
  console.log('PASS actual client wire: no unrelated recall; two dated sources; guessed + vague yes stays unresolved; explicit choice survives reload; five messages, five mock requests');
  console.log(JSON.stringify({passed:1,posts:wires.length}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
