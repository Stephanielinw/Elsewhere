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
 const response={status:'matched',confidence:'high',candidates:[{name:'ROBIN',work:'样例原作',era:'第二章结束前'}]};
 async function run(name,visit,{api=true,reply=response,hold=false,httpError=false}={}){
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',isMobile:true,hasTouch:true,ignoreHTTPSErrors:true});
  const requests=[],outside=[],errors=[];let release;
  const gate=new Promise(resolve=>{release=resolve;});
  await context.route('**/*',async route=>{
   const req=route.request(),url=req.url();
   if(url.startsWith(origin))return route.continue();
   if(url!==endpoint+'/chat/completions'){outside.push(url);return route.abort();}
   const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   const wire=req.postDataJSON(),identify=wire.messages.some(m=>m.content.includes('本次只做身份识别'));
   requests.push({identify,wire});
   if(hold&&identify)await gate;
   if(httpError&&identify)return route.fulfill({status:503,headers,body:'offline'}).catch(()=>{});
   const text=identify?JSON.stringify(reply):'{"bubbles":[{"original":"刚收到你的消息。","zh":"刚收到你的消息。"}]}';
   return route.fulfill({json:{choices:[{message:{role:'assistant',content:text},finish_reason:'stop'}]},headers}).catch(()=>{});
  });
  try{
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
   await page.goto(origin+'/seed');
   const seed=defaults(),old=createRole('历史角色','','职业','有主见','旧城');
   old.id='old-role';old.chats=[{id:'old-chat',speaker:'me',text:'旧角色历史仍在',at:Date.now()-9000,status:'active'}];
   seed.roles=[old];seed.selected=null;seed.settings={...seed.settings,mode:api?'api':'demo',endpoint:api?endpoint:'',model:api?'fixture-model':'',autonomousLife:false};
   await page.evaluate(({seed,api,endpoint,store})=>{
    localStorage.setItem(store,JSON.stringify(seed));
    if(api)localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'synthetic-key'}));
   },{seed,api,endpoint,store});
   await page.goto(origin);await page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();
   await page.getByTestId('create-role-btn').click();
   const form=page.locator('#role-form'),find=n=>form.locator('[name="'+n+'"]');
   const fill=async()=>{
    await find('name').fill('Robin');await find('canonWork').fill('样例原作');await find('canonEra').fill('第二章结束前');
   };
   const submit=()=>page.getByTestId('save-role-form-btn').click();
   const roles=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).roles,store);
   const created=async()=>{await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).roles.length===2,store);return(await roles())[1];};
   const identifyCount=()=>requests.filter(x=>x.identify).length;
   const waitIdentify=async()=>{for(let i=0;i<80&&!identifyCount();i++)await new Promise(resolve=>setTimeout(resolve,20));assert.equal(identifyCount(),1);};
   await visit({page,form,find,fill,submit,roles,created,identifyCount,waitIdentify,release,requests});
   assert.equal((await roles())[0].chats[0].text,'旧角色历史仍在');
   assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
   console.log('PASS '+name);
  }finally{release();await context.close();}
 }
 try{
  await run('three required fields then exactly one identification, opening uses selected cutoff',async t=>{
   await t.find('name').fill('Robin');await t.submit();assert.equal(t.identifyCount(),0);
   assert.equal(await t.form.locator('details').getAttribute('open'),null);
   await t.fill();await t.submit();const r=await t.created();
   assert.equal(t.identifyCount(),1);assert.equal(r.name,'ROBIN');assert.equal(r.relationship,'刚刚建立联系');
   assert.equal(r.canonIdentity.source,'model');assert.equal(r.canonIdentity.era,'第二章结束前');
   for(let i=0;i<160&&!t.requests.some(x=>!x.identify);i++)await new Promise(resolve=>setTimeout(resolve,20));
   const opening=t.requests.find(x=>!x.identify);
   assert.match(JSON.stringify(opening?.wire||''),/角色只知道在该节点之前/);
   assert.match(JSON.stringify(opening?.wire||''),/第二章结束前/);
  });
  await run('ambiguous options remain uncommitted; explicit choice and authored relationship only',async t=>{
   await t.fill();await t.find('relationship').fill('同事');await t.submit();
   await t.page.getByTestId('canon-role-candidate').first().waitFor();
   assert.equal((await t.roles()).length,1);
   await t.page.getByTestId('canon-role-candidate').nth(1).click();
   const r=await t.created();assert.equal(r.canonIdentity.work,'另一个版本');assert.equal(r.relationship,'同事');assert.equal(t.identifyCount(),1);
  },{reply:{status:'ambiguous',confidence:'low',candidates:[response.candidates[0],{name:'罗宾',work:'另一个版本',era:'第二章'}]}});
  await run('high confidence work or era change still requires explicit confirmation',async t=>{
   await t.fill();await t.submit();
   await t.page.getByText(/与填写内容不同/).waitFor();assert.equal((await t.roles()).length,1);
   await t.page.getByTestId('canon-role-candidate').click();
   const r=await t.created();
   assert.equal(r.canonIdentity.work,'样例原作·改编版');assert.equal(r.canonIdentity.requestedEra,'第二章结束前');assert.equal(t.identifyCount(),1);
  },{reply:{status:'matched',confidence:'high',candidates:[{name:'罗宾',work:'样例原作·改编版',era:'第三章'}]}});
  await run('HTTP failure no automatic retry; explicit manual continue',async t=>{
   await t.fill();await t.submit();
   await t.page.getByText('识别未完成，没有创建角色。可手动重新提交，或按填写资料创建。').waitFor();
   assert.equal((await t.roles()).length,1);assert.equal(t.identifyCount(),1);
   await t.page.getByTestId('canon-role-manual-btn').click();
   assert.equal((await t.created()).canonIdentity.source,'manual');assert.equal(t.identifyCount(),1);
  },{httpError:true});
  await run('draft edits discard a delayed match',async t=>{
   await t.fill();await t.submit();await t.waitIdentify();await t.find('canonEra').fill('改到第四章前');t.release();
   await t.page.getByText('角色资料或 API 已改变，没有采用上次识别结果。请重新提交。').waitFor();
   assert.equal((await t.roles()).length,1);assert.equal(t.identifyCount(),1);
  },{hold:true});
  await run('explicit cancel discards a delayed match',async t=>{
   await t.fill();await t.submit();await t.waitIdentify();await t.page.getByTestId('cancel-role-form-btn').click();t.release();
   await t.page.getByTestId('create-role-btn').waitFor();assert.equal((await t.roles()).length,1);assert.equal(t.identifyCount(),1);
  },{hold:true});
  await run('without API manual canon path creates no model request',async t=>{
   await t.fill();await t.submit();const r=await t.created();
   assert.equal(r.canonIdentity.source,'manual');assert.equal(t.requests.length,0);
  },{api:false});
  await run('original entry opens name-only author form',async t=>{
   await t.page.getByTestId('create-original-role-btn').click();
   assert.equal(await t.find('canonWork').count(),0);
   await t.find('name').fill('原创甲');await t.submit();assert.equal((await t.created()).name,'原创甲');assert.equal(t.requests.length,0);
  },{api:false});
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
