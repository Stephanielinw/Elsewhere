const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/dist/Elsewhere_Phase1_Standalone.html').href;
(async()=>{
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 try{
  for(const theme of ['cream','night']){
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,ignoreHTTPSErrors:true,serviceWorkers:'block'});
   try{
    let seed=true;const unexpected=[],errors=[];
    await ctx.route('**/*', route=>{
     const req=route.request(),dest=new URL(req.url());
     if(seed&&req.isNavigationRequest()){seed=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><title>fixture</title>'});}
     if(req.method()==='GET'&&(dest.protocol==='file:'||dest.origin===new URL(url).origin))return route.continue();
     unexpected.push(req.method()+' '+dest.hostname);return route.abort();
    });
    const page=await ctx.newPage();page.setDefaultTimeout(7000);page.on('pageerror',e=>errors.push(e.message));
    const world=defaults(),role=createRole('合成角色','','馆员','安静','虚构港口'),now=Date.now();
    role.id='tool-fixture';role.firstMessageState={status:'ready',updatedAt:now};role.lifeAt=now;role.lastDiaryCheckDay=new Date(now).toLocaleDateString('sv-SE');role.chats=[];
    world.roles=[role];world.selected=null;world.theme=theme==='night'?'night':world.theme;world.settings={...world.settings,mode:'api',endpoint:'',model:'',autonomousLife:false};
    await page.goto(url);await page.evaluate(w=>localStorage.setItem('elsewhere-v01',JSON.stringify(w)),world);
    await page.reload();await page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();
    await page.locator('[data-action=enter][data-id=tool-fixture]').click();
    assert.equal(await page.locator('.dock [data-view=focus]').count(),1);
    assert.equal(await page.locator('.dock [data-view=drama]').count(),1);
    await page.locator('.dock [data-view=chat]').click();
    assert.equal(await page.locator('[data-action=offline-round]').count(),1);
    await page.locator('#message-input').fill('尚未发送的合成草稿');
    const toggle=page.locator('[data-action=chatpanel][data-panel=more]');
    await toggle.click();
    const drawer=page.locator('.chat-drawer'),track=drawer.locator('.chat-tool-pages'),panels=track.locator('.chat-tool-grid'),dots=drawer.locator('[data-chat-tool-page]');
    assert.deepEqual(await panels.nth(0).locator('button span').allTextContents(),['语音','语音通话','视频通话','照片','表情包','红包']);
    assert.deepEqual(await panels.nth(1).locator('button span').allTextContents(),['定位']);
    assert.equal(await drawer.locator('[data-action=meet],[data-view=focus],[data-view=drama],[data-action=chatvoice]').count(),0);
    assert.equal(await dots.count(),2);
    assert.equal(await dots.nth(0).getAttribute('aria-current'),'page');
    const grid=await panels.nth(0).evaluate(el=>({cols:getComputedStyle(el).gridTemplateColumns.split(' ').length,rows:getComputedStyle(el).gridTemplateRows.split(' ').length,height:el.clientHeight}));
    assert.equal(grid.cols,3);assert.equal(grid.rows,2);
    assert.equal(await panels.nth(1).evaluate(el=>el.clientHeight),grid.height);
    const box=await track.boundingBox(),cdp=await ctx.newCDPSession(page);
    const y=Math.round(box.y+box.height/2),start=Math.round(box.x+box.width*.84),end=Math.round(box.x+box.width*.15);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:start,y}]});
    for(let i=1;i<=12;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:Math.round(start+(end-start)*i/12),y}]});await page.waitForTimeout(20);}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(()=>document.querySelector('[data-chat-tool-page="1"]')?.getAttribute('aria-current')==='page');
    await page.waitForFunction(()=>{const e=document.querySelector('.chat-tool-pages');return Math.abs(e.scrollLeft-e.clientWidth)<2;});
    assert.equal(await page.locator('#message-input').inputValue(),'尚未发送的合成草稿');
    await drawer.locator('[data-action=openlocationcomposer]').click();
    await page.getByRole('heading',{name:'发送模拟定位'}).waitFor();
    await page.locator('dialog[open] [data-location-close]').click();
    await dots.nth(0).click();
    await page.waitForFunction(()=>document.querySelector('.chat-tool-pages').scrollLeft<2);
    await drawer.locator('[data-panel=photo]').click();
    await page.getByRole('region',{name:'发送照片'}).waitFor();
    await page.locator('[data-action=closepanel]').click();
    await toggle.click();
    assert.equal(await dots.nth(0).getAttribute('aria-current'),'page');
    assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
    console.log('PASS '+theme+' | POST=0');
   }finally{await ctx.close();}
  }
  console.log(JSON.stringify({passed:2,posts:0,failures:0}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
