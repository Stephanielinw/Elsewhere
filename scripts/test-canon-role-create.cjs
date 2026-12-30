'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const endpoint='https://canon-fixture.invalid/v1',store='elsewhere-v01';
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
 let total=0,passed=0;
 async function run(name,visit,{failFirst=false}={}){
  const context=await browser.newContext({viewport:{width:320,height:700},serviceWorkers:'block',isMobile:true,hasTouch:true});
  const requests=[],outside=[],errors=[];
  await context.route('**/*',async route=>{
   const req=route.request(),url=req.url();
   if(url.startsWith(origin))return route.continue();
   if(url!==endpoint+'/chat/completions'){outside.push(url);return route.abort();}
   const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   const wire=req.postDataJSON(),plain=wire.messages.map(m=>m.content).join('\n');
   const history=plain.includes('你在整理虚构角色的历史');
   requests.push({history,plain});
   if(history&&failFirst&&requests.length===1)return route.fulfill({status:503,headers,body:'offline'});
   const text=history?JSON.stringify({entries:[{category:'共同经历',summary:'在白塔旧书店认识。',keywords:['白塔旧书店'],sources:[1,2]}]}):
     plain.includes('现在写短开场')?'渡轮到港。旅伴把地图折起来，看向检票口。':'{"bubbles":[{"original":"刚收到你的消息。","zh":"刚收到你的消息。"}]}';
   return route.fulfill({json:{choices:[{message:{role:'assistant',content:text},finish_reason:'stop'}]},headers});
  });
  try{
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
   await page.goto(origin+'/seed');
   const seed=defaults(),old=createRole('历史角色','','职业','有主见','旧城');
   old.id='old-role';old.chats=[{id:'old-chat',speaker:'me',text:'旧角色历史仍在',at:Date.now()-9000,status:'active'}];old.diaryMode='off';
   seed.roles=[old];seed.selected=null;seed.settings={...seed.settings,mode:'api',endpoint,model:'fixture-model',autonomousLife:false,proactiveMode:'off'};
   await page.evaluate(({seed,endpoint,store})=>{
    localStorage.setItem(store,JSON.stringify(seed));
    localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'synthetic-key'}));
   },{seed,endpoint,store});
   const ready=()=>page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();
   await page.goto(origin);await ready();await page.getByTestId('create-role-btn').click();
   const form=page.locator('#role-form'),find=n=>form.locator('[name="'+n+'"]');
   const tab=i=>page.getByRole('button',{name:new RegExp('^'+i+'\\.')}).click();
   const roles=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).roles,store);
   const saved=async()=>{await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).roles.length===2,store);return (await roles())[1];};
   const create=async(relationship,route,opening)=>{
    await tab(3);await find('relationshipStart').selectOption(relationship);
    if(route)await find('openingRoute').selectOption(route);
    if(opening)await find('firstMeetingOpening').fill(opening);
    await page.getByTestId('save-role-form-btn').click();
    const r=await saved();assert.equal(requests.length,0,requests.map(x=>x.plain.slice(0,500)).join(' '));assert.equal(r.activation.state,'waiting');assert.equal(r.chats.length,0);
    return r;
   };
   const enter=async()=>{const r=await saved();await page.locator('[data-action=enter][data-id="'+r.id+'"]').click();};
   await find('name').fill('Robin');
   await visit({page,find,tab,create,enter,ready,saved,requests});
   assert.equal((await roles())[0].chats[0].text,'旧角色历史仍在');
   assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);passed++;total+=requests.length;
   console.log('PASS '+name+' | POST='+requests.length);
  }finally{await context.close();}
 }
 try{
  await run('three tabs and canon fields persist; known route opens automatically only on entry',async t=>{
   assert.equal(await t.find('age').isVisible(),true);
   await t.find('isCanon').check();assert.equal(await t.find('age').isVisible(),false);
   await t.find('canonWork').fill('样例原作');await t.find('canonEra').fill('第二章结束前');
   await t.tab(2);await t.tab(1);assert.equal(await t.find('canonEra').inputValue(),'第二章结束前');
   const r=await t.create('known');assert.equal(r.canonIdentity.era,'第二章结束前');
   await t.page.reload();await t.ready();assert.equal(t.requests.length,0);
   await t.enter();await t.page.getByText('刚收到你的消息。',{exact:true}).first().waitFor();
   assert.equal(t.requests.length,1);assert.match(t.requests[0].plain,/第二章结束前/);
  });
  await run('history failure stops opening across reload; one successful retry archives only selected transcript',async t=>{
   await t.tab(2);await t.find('roleHistory').fill('我们曾在白塔旧书店认识。');
   const row=(profile_id,character_id,text)=>({profile_id,character_id,text,mode:'chat',sender:'ai',engine:'live'});
   const backup={format:'parallel-portable-backup',schemaVersion:1,data:{profiles:[{id:'p',name:'Lin'}],connection:{api_key:'SECRET'},messages:[row('p','a','白塔那天下雨'),row('p','b','不属于这个角色')]},chatPhotoFiles:[{data:'private-image'}]};
   await t.page.locator('#role-history-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
   await t.page.locator('#role-history-choice').selectOption('0');
   await t.page.getByText('白塔那天下雨',{exact:false}).waitFor();
   await t.create('known');await t.enter();
   await t.page.getByRole('button',{name:'重试整理',exact:true}).waitFor();
   assert.equal(t.requests.length,1);assert.equal((await t.saved()).chats.length,0);
   await t.page.reload();await t.ready();await t.enter();
   await t.page.getByRole('button',{name:'重试整理',exact:true}).click();
   await t.page.getByText('刚收到你的消息。',{exact:true}).first().waitFor();
   assert.deepEqual(t.requests.map(x=>x.history),[true,true,false]);
   const r=await t.saved();assert.equal(r.activation,undefined);assert.equal(r.importedHistory[0].keywords[0],'白塔旧书店');assert.equal(r.creationHistoryOriginals.length,2);assert.ok(r.creationHistoryOriginals.some(x=>x.text==='白塔那天下雨'));
   assert.match(t.requests[2].plain,/白塔旧书店/);
   for(const x of t.requests)assert.doesNotMatch(x.plain,/SECRET|private-image|不属于这个角色|旧角色历史仍在/);
   assert.equal(r.chats.some(x=>x.text.includes('下雨')),false);
  },{failFirst:true});
  await run('strangers can use a user-written online opening without a model call',async t=>{
   await t.create('stranger','online','你好，  你也在找这本书？');await t.enter();
   const r=await t.saved();assert.equal(r.chats[0].text,'你好，  你也在找这本书？');
   assert.equal(r.scene,null);assert.equal(t.requests.length,0);
  });
  await run('strangers selecting face-to-face get an AI scene without a phone greeting',async t=>{
   await t.create('stranger','face');await t.enter();
   await t.page.getByText('渡轮到港。旅伴把地图折起来，看向检票口。',{exact:false}).first().waitFor();
   const r=await t.saved();assert.equal(r.chats.length,0);assert.equal(t.requests.length,1);
   assert.ok(r.scene.messages.some(m=>m.text.includes('渡轮到港')));
  });
  console.log(JSON.stringify({passed,posts:total}));
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
