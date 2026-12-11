const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs/promises');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
(async()=>{
 const {defaults}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}:undefined);
 const ctx=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block',acceptDownloads:true});
 try{
  const p=await ctx.newPage();p.setDefaultTimeout(4000);let seed=true,posts=0;
  await ctx.route('**/*',route=>{
   const req=route.request();
   if(seed&&req.isNavigationRequest()){seed=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><title>seed</title>'});}
   if(req.method()==='POST')posts++;
   if(req.method()==='GET'&&(new URL(req.url()).protocol==='file:'||new URL(req.url()).origin===new URL(url).origin))return route.continue();
   return route.abort();
  });
  const world=defaults(),snapshot=structuredClone(world),key='elsewhere-nain-preflight-backup-v1:'+world.roles[0].id+':1764500000000';
  snapshot.roles[0].chats=[{id:'old',speaker:'char',text:'OLD_DEMO_FIXTURE',at:1764500000000}];
  await p.goto(url);await p.evaluate(({world,snapshot,key})=>{
   localStorage.setItem('elsewhere-v01',JSON.stringify(world));
   localStorage.setItem(key,JSON.stringify(snapshot));
  },{world,snapshot,key});
  await p.reload();await p.locator('#app[data-storage-state=ready]').waitFor();
  await p.locator('summary').filter({hasText:'旧版奈恩恢复副本'}).click();
  const waiting=p.waitForEvent('download');await p.locator('[data-action=exportnainbackup]').click();
  const exported=JSON.parse(await fs.readFile(await(await waiting).path(),'utf8'));
  assert.equal(exported.roles[0].chats[0].text,'OLD_DEMO_FIXTURE');
  assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).roles[0].chats[0].text,key),'OLD_DEMO_FIXTURE');
  await p.locator('[data-action=enter]').first().click();
  await p.locator('.dock [data-view=home]:visible').first().count() && await p.locator('.dock [data-view=home]:visible').first().click();
  await p.locator('.home-topbar-links [data-view=roleinfo]').click();
  assert.equal(await p.getByRole('button',{name:'更换头像框',exact:true}).count(),1);
  assert.equal(await p.locator('#system-log-root,[data-testid=terminal-frame-asset-manager],[data-action=nainpreflight],#backup-file').count(),0);
  await p.locator('[data-view=home]:visible').first().click();
  await p.locator('.dock [data-view=terminal]').click();
  await p.locator('.terminal-other-settings > summary').click();
  assert.equal(await p.locator('#system-log-root:visible,[data-testid=terminal-frame-asset-manager]:visible').count(),2);
  assert.equal(posts,0);
  console.log('PASS Profile arrangement: owns frame selection; terminal owns diagnostics and asset import; legacy snapshot export preserved.');
 }finally{await ctx.close();await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
