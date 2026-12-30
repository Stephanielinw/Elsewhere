'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'../dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const endpoint='https://revision-reply-fixture.invalid/v1',store='elsewhere-v01';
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
 const seedUrl=new URL('./__revision-seed',app).href;
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const results=[];
 try{
  for(const stage of ['waiting','generating'])for(const action of ['edit','delete']){
   const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'America/Los_Angeles',ignoreHTTPSErrors:true,serviceWorkers:'block'});
   const wires=[],errors=[],outside=[];
   let release;const held=new Promise(resolve=>release=resolve);
   try{
    await ctx.route('**/*',async route=>{
     const req=route.request();
     if(req.url()===seedUrl)return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Isolated revision test</title>'});
     if(req.url().startsWith(app.origin+'/'))return route.continue();
     if(req.url()!==endpoint+'/chat/completions'){outside.push(req.url());return route.abort();}
     const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
     if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
     wires.push(req.postDataJSON());
     const stale=stage==='generating'&&wires.length===1;
     if(stale)await held;
     await route.fulfill({headers,json:{choices:[{message:{role:'assistant',content:JSON.stringify({bubbles:[{original:stale?'STALE_REPLY':'CURRENT_REPLY',zh:''}]})},finish_reason:'stop'}]}}).catch(()=>{});
    });
    await ctx.addInitScript(endpoint=>{const original=window.fetch.bind(window);window.fetch=(url,init)=>String(url)===endpoint+'/chat/completions'?original(url,{...init,signal:undefined}):original(url,init);},endpoint);
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
    const at=Date.parse('2026-12-30T18:00:00Z');await page.clock.install({time:at});await page.goto(seedUrl);
    const seed=defaults();seed.worldTimeZone='America/Los_Angeles';
    const r=createRole('测试角色','','记录员','自然','旧城');Object.assign(r,{id:'revision-role',chats:[],events:[],diaries:[],diaryMode:'off',firstMessageState:{status:'ready',updatedAt:at},chatTiming:{version:1,focused:true,generation:0,pending:[],quietUntil:0}});
    seed.roles=[r];seed.selected=null;seed.settings={...seed.settings,mode:'api',endpoint,model:'fixture',autonomousLife:false,proactiveMode:'off'};
    await page.evaluate(({seed,endpoint,store})=>{localStorage.setItem(store,JSON.stringify(seed));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'SYNTHETIC_ONLY'}));},{seed,endpoint,store});
    await page.goto(app.href);await page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();
    await page.locator('[data-action=enter][data-id=revision-role]').click();await page.locator('[data-action=openconversation]').click();
    const snap=()=>page.evaluate(store=>JSON.parse(localStorage.getItem(store)).roles[0],store);
    const wait=async(fn,label)=>{for(let i=0;i<100;i++){if(await fn())return;await new Promise(r=>setTimeout(r,50));}throw Error(label);};
    for(const input of ['ALPHA_LINE','WRONG_LINE','CHARLIE_LINE','DELTA_LINE']){
     await page.locator('#message-input').fill(input);await page.locator('#message-form .send-btn').click();
    }
    assert.equal(wires.length,0);const mid=(await snap()).chats.find(m=>m.text==='WRONG_LINE').id;
    if(stage==='generating'){await page.clock.fastForward(65000);await wait(()=>wires.length===1,'original request');}
    await page.locator('[data-action=openbubbleactions][data-id="'+mid+'"]').click();
    if(action==='edit'){
     await page.locator('#chat-bubble-action-sheet [data-action=starteditmsg]').click();
     await page.locator('#inline-edit-form textarea').fill('CORRECT_LINE');
     await page.getByRole('button',{name:'保存修改',exact:true}).click();
    }else await page.locator('#chat-bubble-action-sheet [data-action=forgetchatmsg]').click();
    release();
    const expected=stage==='generating'?2:1;
    await page.clock.fastForward(65000);await wait(()=>wires.length===expected,'automatic corrected request');
    const current=wires.at(-1).messages.filter(m=>m.role==='user').map(m=>m.content).join('\n');
    for(const token of ['ALPHA_LINE','CHARLIE_LINE','DELTA_LINE'])assert.ok(current.includes(token));
    assert.ok(!current.includes('WRONG_LINE'));assert.equal(current.includes('CORRECT_LINE'),action==='edit');
    await page.clock.fastForward(3000);await wait(async()=>(await snap()).chats.some(m=>m.text==='CURRENT_REPLY'),'current reply saved');
    assert.equal((await snap()).chats.filter(m=>m.speaker==='char'&&m.status!=='retracted').length,1);
    await page.clock.fastForward(120000);assert.equal(wires.length,expected);assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
    results.push({label:stage+' '+action,posts:wires.length});console.log('PASS '+stage+' '+action+' | POST='+wires.length);
   }finally{release();await ctx.close();}
  }
 }finally{await browser.close();}
 console.log(JSON.stringify({passed:results.length,posts:results.reduce((n,r)=>n+r.posts,0),results}));
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
