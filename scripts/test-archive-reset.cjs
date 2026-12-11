const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
(async()=>{
 const {defaults}=await import('../src/core/defaults.ts');
 const {makePortfolioEntry,switchPortfolio}=await import('../src/core/portfolio.ts');
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}:undefined);
 const ctx=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
 try{
  const p=await ctx.newPage();
  let seed=true,net=0,inputs=[],dialogs=[];
  await ctx.route('**/*',route=>{
   const req=route.request();
   if(seed&&req.isNavigationRequest()){seed=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><title>seed</title>'});}
   if(req.method()==='GET'&&(new URL(req.url()).protocol==='file:'||new URL(req.url()).origin===new URL(url).origin))return route.continue();
   net++;return route.abort();
  });
  await ctx.addInitScript(()=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==='elsewhere-v01'&&window.resetFault)throw Error('synthetic write failure');
    return set.call(this,k,v);
   };
  });
  p.on('dialog',async d=>{
   dialogs.push(d.type());
   const input=inputs.shift();
   await (input===false?d.dismiss():d.accept(typeof input==='string'?input:undefined));
  });
  const initial=defaults();
  initial.user.name='First private identity';
  initial.user.avatarMediaId='private-avatar';
  initial.roles[0].chats=[{id:'old',speaker:'char',text:'PRIVATE CHAT',at:Date.now()}];
  let data=switchPortfolio(initial,makePortfolioEntry({kind:'self',name:'Second private identity',work:'',era:''}));
  data.theme='night';
  data.wallpaperMediaId='kept-wallpaper';
  data.settings={...data.settings,model:'local-reset-mock'};
  await p.goto(url);
  await p.evaluate(async data=>{
   localStorage.setItem('elsewhere-v01',JSON.stringify(data));
   localStorage.setItem('elsewhere-device-api-key-v1','FAKE_TEST_KEY');
   localStorage.setItem('elsewhere-nain-preflight-backup-v1:test','private local snapshot');
   localStorage.setItem('parallel-unrelated-fixture','do not touch');
   sessionStorage.setItem('elsewhere-draft-v1:synthetic','unsent private draft');
   await new Promise((resolve,reject)=>{
    const r=indexedDB.open('elsewhere-media-v1',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('blobs');
    r.onerror=()=>reject(r.error);
    r.onsuccess=()=>{
     const db=r.result,tx=db.transaction('blobs','readwrite'),s=tx.objectStore('blobs');
     for(const id of ['private-avatar','kept-wallpaper'])s.put(new Blob(['test']),id);
     tx.oncomplete=()=>{db.close();resolve();};tx.onabort=()=>reject(tx.error);
    };
   });
  },data);
  const ready=()=>p.locator('#app[data-storage-state=ready]').waitFor();
  const saved=()=>p.evaluate(()=>localStorage.getItem('elsewhere-v01'));
  const keys=()=>p.evaluate(()=>new Promise((resolve,reject)=>{
   const r=indexedDB.open('elsewhere-media-v1',1);
   r.onerror=()=>reject(r.error);
   r.onsuccess=()=>{const db=r.result; const q=db.transaction('blobs').objectStore('blobs').getAllKeys();q.onsuccess=()=>{db.close();resolve(q.result);};q.onerror=()=>reject(q.error);};
  }));
  await p.reload();await ready();
  const reset=p.getByRole('button',{name:'清空全部存档',exact:true}),before=await saved();
  inputs=[false];await reset.click();assert.equal(await saved(),before);
  assert.deepEqual(dialogs,['confirm']);
  inputs=[true,'输错'];await reset.click();assert.equal(await saved(),before);
  assert.deepEqual(await keys(),['kept-wallpaper','private-avatar']);
  await p.evaluate(()=>{window.resetFault=true;});
  inputs=[true,'清空存档'];await reset.click();assert.equal(await saved(),before);
  assert.deepEqual(await keys(),['kept-wallpaper','private-avatar']);
  await p.evaluate(()=>{window.resetFault=false;});
  inputs=[true,'清空存档',true];
  await Promise.all([p.waitForEvent('load'),reset.click()]);await ready();
  assert.deepEqual(dialogs,['confirm','confirm','prompt','confirm','prompt','confirm','prompt','alert']);
  const after=JSON.parse(await saved());assert.equal(after.portfolio,undefined);
  assert.equal(after.user.name,'');assert.equal(after.roles[0].name,'奈恩');
  assert.deepEqual(after.roles[0].chats,[]);
  assert.equal(after.theme,'night');
  assert.equal(after.settings.model,'local-reset-mock');
  assert.deepEqual(await keys(),['kept-wallpaper']);
  assert.deepEqual(await p.evaluate(()=>[
    localStorage.getItem('elsewhere-device-api-key-v1'),localStorage.getItem('parallel-unrelated-fixture'),
    localStorage.getItem('elsewhere-nain-preflight-backup-v1:test'),sessionStorage.getItem('elsewhere-draft-v1:synthetic'),
  ]),['FAKE_TEST_KEY','do not touch',null,null]);
  assert.equal(net,0);
  console.log('PASS Archive reset: cancellation, wrong text, write fault, multiple archives wiped, theme/API/media retained, no API traffic.');
 }finally{await ctx.close();await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
