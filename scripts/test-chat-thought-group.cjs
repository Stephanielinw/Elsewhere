'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const store='elsewhere-v01';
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
 const seedUrl=new URL('./__thought-seed',app).href;
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const {attachThoughts}=await import('../src/core/worldTimeline.ts');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const results=[];
 try{
  for(const [theme,viewport] of [['coffee',{width:390,height:844}],['night',{width:330,height:550}],['coffee',{width:1280,height:800}]]){
   const ctx=await browser.newContext({viewport,hasTouch:viewport.width<500,isMobile:viewport.width<500,deviceScaleFactor:viewport.width<500?3:1,timezoneId:'America/Los_Angeles',ignoreHTTPSErrors:true,serviceWorkers:'block'});
   const errors=[],outside=[];
   try{
    await ctx.route('**/*',route=>{
     if(route.request().url()===seedUrl)return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Isolated thought fixture</title>'});
     if(route.request().url().startsWith(app.origin+'/'))return route.continue();
     outside.push(route.request().url());return route.abort();
    });
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
    const at=Date.parse('2026-12-30T22:00:00Z');await page.clock.install({time:at});await page.goto(seedUrl);
    const seed=defaults(),r=createRole('测试角色','','记录员','自然','旧城');
    Object.assign(r,{id:'thought-role',chats:[],events:[],diaries:[],diaryMode:'off',firstMessageState:{status:'ready',updatedAt:at}});
    seed.roles=[r];seed.selected=null;seed.theme=theme;seed.settings={...seed.settings,autonomousLife:false,proactiveMode:'off'};
    const make=(id,turn,i)=>({id,speaker:'char',text:'消息 '+id,replyTurnId:turn,at:at-90000+i});
    const group=Array.from({length:5},(_,i)=>make('g'+i,'round-one',i)),other=make('other','round-two',6),other2=make('short-b','round-two',7);
    r.chats=[{id:'input',speaker:'me',text:'你好',at:at-120000},...group,{id:'input2',speaker:'me',text:'新一轮',at:at-89995},other,other2];
    attachThoughts(r,group,{requestId:'req1',roleId:r.id,thought:'共同想法',thoughts:[{index:0,anchor:'消息 g0',text:'第一条心声。'+'这段是独立的想法。'.repeat(20)},{index:2,anchor:'消息 g2',text:'第三条心声。'+'这是另一段长想法。'.repeat(20)},{index:4,anchor:'消息 g4',text:'第五条心声。'+'需要保留最后一条。'.repeat(20)}]},'req1');
    attachThoughts(r,[other,other2],{requestId:'req2',roleId:r.id,thoughts:[{index:0,anchor:'消息 other',text:'另一轮绝不能显示'},{index:1,anchor:'消息 short-b',text:'第二段短心声'}]},'req2');
    await page.evaluate(({seed,store})=>localStorage.setItem(store,JSON.stringify(seed)),{seed,store});
    await page.goto(app.href);await page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();
    await page.locator('[data-action=enter][data-id=thought-role]').click();await page.locator('[data-action=openconversation]').click();
    const raw=()=>page.evaluate(store=>JSON.parse(localStorage.getItem(store)).roles[0].chats,store);
    const before=await raw();
    if(viewport.width<500)assert.ok(await page.evaluate(()=>matchMedia('(any-pointer:coarse)').matches),'touch CSS must apply');
    const open=async id=>{await page.locator('[data-action=reply-thought][data-id="'+id+'"]').click();const dialog=page.locator('dialog.reply-thought-dialog[open]');await dialog.waitFor();return dialog;};
    const otherModal=await open('other');assert.ok((await otherModal.innerText()).includes('另一轮绝不能显示'));assert.ok(!(await otherModal.innerText()).includes('第一条心声'));
    const short=await otherModal.evaluate(el=>{const b=el.getBoundingClientRect();return {center:b.y+b.height/2,viewport:visualViewport.offsetTop+visualViewport.height/2,height:b.height};});
    assert.ok(Math.abs(short.center-short.viewport)<2,'short dialog must center on visible viewport: '+JSON.stringify(short));
    assert.deepEqual(await otherModal.locator('.reply-thought-text').allTextContents(),['另一轮绝不能显示','第二段短心声']);
    assert.equal(await otherModal.locator('.reply-thought-label').count(),0,'no message labels');
    await page.keyboard.press('Escape');await otherModal.waitFor({state:'detached'});
    for(const id of ['g0','g2','g4']){
     const modal=await open(id),text=await modal.innerText();
     for(const phrase of ['第一条心声','第三条心声','第五条心声','共同想法'])assert.ok(text.includes(phrase),id+' missing '+phrase);
     assert.equal(text.match(/共同想法/g).length,1);assert.ok(!text.includes('另一轮绝不能显示'));
     assert.equal(await modal.locator('.reply-thought-item').count(),4);
     const bounds=await modal.evaluate(el=>{const b=el.getBoundingClientRect();const list=el.querySelector('.reply-thought-list');return {x:b.x,y:b.y,w:b.width,h:b.height,iw:innerWidth,ih:innerHeight,scroll:list.scrollHeight,listHeight:list.clientHeight};});
     assert.ok(Math.abs(bounds.x+bounds.w/2-bounds.iw/2)<2,'dialog horizontally centered');
     assert.ok(Math.abs(bounds.y+bounds.h/2-bounds.ih/2)<2,'dialog vertically centered');
     assert.ok(bounds.h<=bounds.ih-20&&bounds.w<=bounds.iw-20,'fits viewport');
     if(theme==='night'){
      assert.ok(bounds.scroll>bounds.listHeight,'long thoughts scroll inside the modal');
      await modal.locator('.reply-thought-list').evaluate(el=>el.scrollTop=el.scrollHeight);
      assert.ok(await modal.locator('.reply-thought-list').evaluate(el=>el.scrollTop>0));
     }
     await modal.getByRole('button',{name:'关闭心声'}).click();await modal.waitFor({state:'detached'});
    }
    assert.deepEqual(await raw(),before);assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);results.push({theme,posts:0});
    console.log('PASS '+theme+' centered grouped thoughts | POST=0');
   }finally{await ctx.close();}
  }
 }finally{await browser.close();}
 console.log(JSON.stringify({passed:results.length,posts:0,results}));
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
