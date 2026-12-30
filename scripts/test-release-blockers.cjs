// Run with node --import tsx; Playwright can be supplied through PLAYWRIGHT_MODULE.
const {chromium,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=process.cwd(),out=path.join(root,'artifacts/test-results/RELEASE-BLOCKERS-01');fs.mkdirSync(out,{recursive:true});
const url=process.env.TEST_URL||pathToFileURL(path.join(root,'public/Elsewhere_Phase1_Standalone.html')).href,label=process.env.TEST_LABEL||'offline',now=Date.parse('2026-11-04T22:00:00Z');
const bounded=async(promise,why)=>{let timer;try{return await Promise.race([promise,new Promise((_ok,bad)=>timer=setTimeout(()=>bad(Error('Timed out: '+why)),8000))]);}finally{clearTimeout(timer);}};
const wait=async(f,why)=>{const until=Date.now()+8000;while(Date.now()<until){if(await f())return;await new Promise(r=>setTimeout(r,20));}throw Error('Timed out: '+why);};
(async()=>{
 const {defaults,createRole}=await import(pathToFileURL(path.join(root,'src/core/defaults.ts')));
 const bundle=(await require('esbuild').build({entryPoints:[path.join(root,'src/core/lifeBudget.ts')],bundle:true,write:false,format:'iife',globalName:'budgetTest'})).outputFiles[0].text;
 const b=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})}),results=[],contexts=[],errors=[];let current;const deadline=setTimeout(()=>{console.error('Timed out: suite deadline, last completed case:',results.at(-1)?.case);void b.close();process.exitCode=1;},180000);
 async function setup({delay=false,failure='',roles=1,legacy=false,meeting=false}={}){
  const d=defaults();d.roles=[];for(let i=0;i<roles;i++){const r=createRole('合成记录者'+i,'','守档者','谨慎','虚构海港');r.id='actor'+i;r.profile='整理已有记录';r.chats=[];r.events=[];r.diaries=[];r.diaryTasks=[];r.meetings=[];r.lifeAt=now;r.lastDiaryCheckDay='2026-11-04';r.firstMessageState={status:'ready',updatedAt:now-4*3600000};r.proactive={attempts:[{id:'prior',roleId:r.id,topicId:'none',topic:'',topicVersion:'',chatVersion:'',at:now,status:'skipped'}],sentTopics:[]};d.roles.push(r);}
  if(meeting){const r=d.roles[0];r.chats=[{id:'near',speaker:'me',text:'我想可能马上就到了，我还在船上。',at:now-300000},{id:'waiting',speaker:'char',text:'我已经到海岸边了，我在这里等你，你慢着点上岸。',at:now-200000}];r.chatTiming={version:1,focused:true,generation:0,pending:[],quietUntil:0};}
  d.selected=d.roles[0].id;d.settings={...d.settings,autonomousLife:!meeting,mode:'api',endpoint:'https://mock.example.invalid/v1',model:'mock'};
  if(legacy)d.roles[0].lifeTasks=[{id:'life:actor0:2026-11-04',roleId:'actor0',dateKey:'2026-11-04',at:now-3600000,from:now-3*3600000,to:now-3600000,status:'failed'}];
  const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844},timezoneId:'America/Los_Angeles'});contexts.push(c);const wire=[],trace=[];let fixtureBoot=true,release;const gate=new Promise(r=>release=r);
  await c.exposeBinding('recordBlocker',(_source,e)=>trace.push(e));
  await c.addInitScript(({d,failure})=>{const doc=crypto.randomUUID(),old=Storage.prototype.setItem,log=(kind,extra={})=>window.recordBlocker({doc,kind,at:Date.now(),...extra});window.__elsewhereStorageTrace=[];
   Storage.prototype.setItem=function(k,v){const data=k==='elsewhere-v01'?JSON.parse(v):null;try{if(failure==='app-save'&&data?.roles.some(r=>r.lifeTasks?.length)||failure==='legacy-save'&&k==='elsewhere-life-budget-v1'||failure==='archive-save'&&data?.roles.some(r=>r.events.some(e=>e.lifeRecord))||failure==='scene-save'&&window.blockSceneSave&&data?.roles.some(r=>r.scene))throw Error('synthetic write failure');old.call(this,k,v);if(data)log('app-saved',{tasks:data.roles.flatMap(r=>r.lifeTasks||[]).map(t=>({id:t.id,status:t.status})),archives:data.roles.reduce((n,r)=>n+r.events.filter(e=>e.lifeRecord).length,0)});}catch(e){if(data?.roles.some(r=>r.scene))window.sceneFailureHits=(window.sceneFailureHits||0)+1;log('save-failed',{key:k});throw e}};
   if(failure==='idb-open'){const open=indexedDB.open.bind(indexedDB);indexedDB.open=(name,...args)=>{if(name==='elsewhere-life-budget-v1')throw Error('synthetic IDB failure');return open(name,...args);};}
   if(failure==='idb-commit'){const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,...args){if(this.transaction.db.name==='elsewhere-life-budget-v1'&&v?.tasks?.length)throw Error('synthetic transaction abort');return put.call(this,v,...args);};}
   if(failure==='no-locks')Object.defineProperty(navigator,'locks',{value:undefined});
   const native=fetch;window.fetch=async(...args)=>{if(String(args[0]).includes('mock.example.invalid'))log('fetch');const r=await native(...args);if(String(args[0]).includes('mock.example.invalid'))log('response',{status:r.status});return r;};
  },{d,failure});
  await c.route('**/*',async route=>{const req=route.request(),u=new URL(req.url());if(req.isNavigationRequest()&&req.frame()===req.frame().page().mainFrame()&&fixtureBoot){fixtureBoot=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><div id="app" data-storage-state="fixture">Fixture setup</div>'});}if(u.hostname==='mock.example.invalid'){if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'}});const body=req.postDataJSON();if(meeting){assert.match(body.messages[0].content,/sceneId\":\"/);wire.push({kind:'scene'});if(delay)await gate;return route.fulfill({json:{choices:[{message:{role:'assistant',content:'看见你了。\n你站稳些，把手给我，这里礁石滑。'},finish_reason:'stop'}]},headers:{'access-control-allow-origin':'*'}}).catch(()=>{});}
   assert.ok(body.messages[0].content.includes('[Elsewhere Daily Monitor]'));const task=JSON.parse(body.messages.at(-1).content);const held=await c.pages()[0].evaluate(async id=>new Promise((ok,bad)=>{const q=indexedDB.open('elsewhere-life-budget-v1');q.onerror=()=>bad(Error('claim unavailable before POST'));q.onsuccess=()=>{const db=q.result,tx=db.transaction('journal','readonly'),r=tx.objectStore('journal').get('current');tx.oncomplete=()=>{db.close();ok(r.result?.tasks?.some(t=>t.id===id))};};}),task.requestId);assert.equal(held,true,'durable receipt must precede actual POST');wire.push({id:task.requestId,roleId:task.roleId,at:task.currentTime,claimPersisted:true});if(delay)await gate;return route.fulfill({status:failure==='network'?503:200,json:failure==='network'?{error:{message:'synthetic'}}:{choices:[{message:{role:'assistant',content:JSON.stringify({requestId:task.requestId,roleId:task.roleId,life:task.windows.map(([from,to],i)=>({id:'slot'+i,from,to,action:'rest',activity:'休息片刻',scene:'在自己的房间安静地休息。'}))})},finish_reason:'stop'}]},headers:{'access-control-allow-origin':'*'}}).catch(()=>{});}if(u.protocol==='file:'||u.hostname==='127.0.0.1')return route.continue();throw Error('Unexpected remote request: '+u.origin);});
  const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(8000);p.on('pageerror',e=>errors.push(e.message));await p.clock.install({time:now-60000});await p.clock.pauseAt(now);await p.goto(url);await p.evaluate(d=>{localStorage.setItem('elsewhere-v01',JSON.stringify(d));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint:d.settings.endpoint,key:'SYNTHETIC_KEY'}));},d);await p.reload();
  // A cold-start timeout must distinguish blocked storage from a crashed bundle.
  try{await wait(async()=>await p.locator('#app').getAttribute('data-storage-state')==='ready','app storage ready');}
  catch(error){
   const state=await p.locator('#app').getAttribute('data-storage-state').catch(()=>null),access=await p.locator('#app').getAttribute('data-write-access').catch(()=>null);
   console.error('Offline boot checkpoint:',JSON.stringify({state,access,fixtureBoot,scriptErrors:errors.slice(-3).map(e=>String(e).slice(0,200))}));
   throw error;
  }
  await p.clock.runFor(1800);
  const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('elsewhere-v01'))),archives=async()=>(await data()).roles.reduce((n,r)=>n+r.events.filter(e=>e.lifeRecord).length,0);
  const claims=()=>p.evaluate(async()=>{if(!(await indexedDB.databases()).some(d=>d.name==='elsewhere-life-budget-v1'))return [];return await new Promise((ok,bad)=>{const q=indexedDB.open('elsewhere-life-budget-v1');q.onerror=()=>bad(Error('read claims'));q.onsuccess=()=>{const db=q.result,tx=db.transaction('journal','readonly'),r=tx.objectStore('journal').get('current');tx.oncomplete=()=>{db.close();ok(r.result?.tasks||[])};tx.onabort=()=>bad(Error('read claims aborted'));};});});
  async function reload(n){for(let i=0;i<n;i++){trace.push({kind:'reload',i});await p.reload();await wait(async()=>await p.locator('#app').getAttribute('data-storage-state')==='ready','app ready after reload');await p.clock.runFor(1200);await bounded(p.evaluate(()=>new Promise(resolve=>{if(!navigator.locks)return resolve();navigator.locks.request('elsewhere-life-budget-v1',()=>resolve());})),'budget coordination after reload');}}
  async function openMonitor(){
   if(await p.locator('[data-action=enter]').count())await p.locator('[data-action=enter]').filter({hasText:'合成记录者0'}).click();
   else if(await p.locator('[data-action=view][data-view=home]:visible').count())await p.locator('[data-action=view][data-view=home]:visible').first().click();
   await p.locator('[data-home-page="1"]').click();await p.getByRole('button',{name:'打开监控',exact:true}).click();
  }
  assert.equal(wire.length,0,'boot cannot dispatch life requests');
  if(!meeting&&!legacy)await openMonitor();
  current={c,p,wire,trace,data,archives,claims,reload,release};return current;
 }
 function done(name,t,receiptCount,posts,archives){return(async()=>{const n=(await t.claims()).length,a=await t.archives();assert.equal(n,receiptCount,name+' claims');assert.equal(t.wire.length,posts,name+' actual POSTs');assert.equal(a,archives,name+' archives');results.push({case:name,claims:n,posts:t.wire.length,archives:a});fs.writeFileSync(path.join(out,label+'-stress-progress.json'),JSON.stringify({results,errors},null,2));await t.c.close();})();}
 try{
  let t=await setup();await wait(async()=>await t.archives()===1,'initial life commit');await t.reload(10);assert.equal(t.wire.length,1);await t.reload(20);await t.p.evaluate(()=>{for(let i=0;i<10;i++){window.dispatchEvent(new Event('pageshow'));document.dispatchEvent(new Event('visibilitychange'));}});await t.p.clock.runFor(1800);await done('10 then30 completed refreshes and repeated lifecycle events',t,1,1,1);
  t=await setup({delay:true});await wait(()=>t.wire.length===1,'in-flight request');assert.equal((await t.claims()).length,1);await t.reload(10);t.release();await t.reload(20);await done('in-flight refresh never reissues uncertain response',t,1,1,0);
  for(const failure of ['network','app-save','legacy-save','idb-open','idb-commit','no-locks','archive-save']){
   t=await setup({failure});if(['network','archive-save'].includes(failure))await wait(async()=>(await t.data()).roles[0].lifeTasks?.[0]?.status==='failed','network failure persisted');
   // These cases exercise a completed durable claim followed by a failed
   // mirror/app write, not navigation that interrupts the claim transaction.
   if(failure==='legacy-save'||failure==='app-save'){
    const failedKey=failure==='legacy-save'?'elsewhere-life-budget-v1':'elsewhere-v01';
    await wait(async()=>t.trace.some(e=>e.kind==='save-failed'&&e.key===failedKey)&&(await t.claims()).length===1,failure+' durable claim and simulated write failure');
    assert.equal(t.wire.length,0,failure+' must not send before reload');
   }
   await t.reload(10);await done(failure+' safe failure',t,['idb-open','idb-commit','no-locks'].includes(failure)?0:1,['network','archive-save'].includes(failure)?1:0,0);
  }
  t=await setup({legacy:true});await t.reload(10);await done('legacy failed receipt is not automatically reissued at boot',t,0,0,0);
  t=await setup();await wait(async()=>await t.archives()===1,'archive before stale view');await t.p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('elsewhere-v01'));delete d.roles[0].lifeTasks;localStorage.setItem('elsewhere-v01',JSON.stringify(d));localStorage.removeItem('elsewhere-life-budget-v1');});await t.reload(30);await done('stale localStorage cannot refund immutable receipt or duplicate archive',t,1,1,1);
  t=await setup({roles:3});await wait(async()=>await t.archives()===1,'opened role archive');await t.p.clock.fastForward(61000);await t.p.clock.runFor(1800);await t.p.clock.fastForward(61000);await t.p.clock.runFor(1800);await t.reload(10);await done('three roles: only opened monitor gets a request',t,1,1,1);
  t=await setup({delay:true});await wait(()=>t.wire.length===1,'first page request');const p2=await t.c.newPage();p2.on('pageerror',e=>errors.push(e.message));await p2.clock.install({time:now-60000});await p2.clock.pauseAt(now);await p2.goto(url);await p2.clock.runFor(2000);assert.equal(t.wire.length,1);t.release();await wait(async()=>await t.archives()===1,'competing page archive');await done('two app pages cannot dispatch same task',t,1,1,1);
  // Exercise our actual transaction with no Web Lock: each winner would dispatch one request.
  t=await setup({failure:'legacy-save'});await t.p.addScriptTag({content:bundle});const atomic=await t.p.evaluate(async at=>{const task=(role)=>({id:'life:'+role+':2026-11-06',roleId:role,dateKey:'2026-11-06',at,from:at-7200000,to:at,status:'attempted'});const same=await Promise.all(Array.from({length:20},()=>budgetTest.reserveLifeAttempt(task('atomic'),[])));const others=await Promise.all(Array.from({length:20},(_,i)=>budgetTest.reserveLifeAttempt(task('other'+i),[])));return {same:same.filter(Boolean).length,others:others.filter(Boolean).length};},Date.parse('2026-11-06T22:00:00Z'));assert.deepEqual(atomic,{same:1,others:1});results.push({case:'atomic readwrite:20 same-role and20 competing-role claims without Web Locks',...atomic});await t.c.close();
  async function chat(t){await t.p.locator('[data-action=enter]').filter({hasText:'合成记录者0'}).click();await t.p.locator('.dock [data-view=chat]').click();}
  async function chooseScene(t){
   await chat(t);
   for(const text of ['我看见你了！','记录者！']){
    await t.p.locator('#message-input').fill(text);await t.p.locator('#message-form .send-btn').click();await t.p.clock.runFor(100);
   }
   await t.p.locator('[data-action=offline-round]').click();await t.p.clock.fastForward(61000);
  }
  async function finishScene(t){
   await wait(()=>t.wire.length===1,'one Scene request');t.release();
   await wait(async()=>(await t.data()).roles[0].scene?.opening?.status==='archived','response durably archived');
  }
  t=await setup({meeting:true,delay:true});await chooseScene(t);await finishScene(t);
  const saved=(await t.data()).roles[0];await t.reload(30);
  assert.equal((await t.data()).roles[0].scene?.id,saved.scene.id);assert.deepEqual((await t.data()).roles[0].chats,saved.chats);
  assert.equal(t.wire.length,1);results.push({case:'A: successfully persisted Scene restores across30 reloads with unchanged phone history',posts:1});await t.c.close();
  t=await setup({meeting:true,delay:true,failure:'scene-save'});await t.p.evaluate(()=>window.blockSceneSave=true);await chooseScene(t);
  await wait(async()=>await t.p.evaluate(()=>window.sceneFailureHits>0)&&(await t.data()).roles[0].chatTiming.blocked==='failed','confirmed Scene write failure and original round still present');
  const failed=(await t.data()).roles[0];assert.equal(failed.scene,null);assert.equal(failed.chats.length,4);assert.equal(failed.chatTiming.pending.length,2);assert.ok(!failed.events.some(e=>e.sceneChange));
  await t.reload(3);assert.equal((await t.data()).roles[0].scene,null);assert.equal(t.wire.length,0);
  await chat(t);await t.p.locator('.chat-error-notice summary').click();await t.p.locator('[data-action=retrychatbatch]').click();await t.p.clock.runFor(1000);
  await finishScene(t);const restored=(await t.data()).roles[0];assert.deepEqual(restored.chats,failed.chats);assert.equal(restored.scene.opening.roundId,failed.chatTiming.round.id);
  await t.reload(3);assert.equal((await t.data()).roles[0].scene.id,restored.scene.id);assert.equal(t.wire.length,1);
  results.push({case:'B/C: Scene save failure keeps same round; explicit continuation makes exactly one POST',posts:1});await t.c.close();
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,label+'-stress.json'),JSON.stringify({url,results,errors},null,2));console.log(JSON.stringify({label,passed:results.length,results}));
 }catch(e){if(current&&!current.p.isClosed())fs.writeFileSync(path.join(out,label+'-stress-failure.json'),JSON.stringify({error:e.message,trace:current.trace,posts:current.wire,stored:await current.data().catch(()=>null)},null,2));throw e;}finally{clearTimeout(deadline);await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
