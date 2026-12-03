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
 try {
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const wires=[],errors=[];
  await context.route('**/*',async route=>{
   const req=route.request();
   if(req.url().startsWith(origin))return route.continue();
   if(req.url()!==endpoint+'/chat/completions')return route.abort();
   const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   wires.push(req.postDataJSON().messages);
   return route.fulfill({json:{choices:[{message:{role:'assistant',content:'{"bubbles":[{"original":"Received.","zh":"收到了。"}]}'},finish_reason:'stop'}]},headers});
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.setDefaultTimeout(6000);
  await page.goto(origin+'/seed');
  const seed=defaults(),old=createRole('角色','','职业','有主见','旧城');
  old.id='fixture-role';old.firstMessageState={status:'ready',updatedAt:Date.now()};old.chatTiming={version:1,focused:true,generation:0,pending:[],quietUntil:0};
  seed.roles=[old];seed.selected=null;seed.settings={...seed.settings,mode:'api',endpoint,model:'fixture-model',autonomousLife:false,proactiveMode:'off'};
  await page.evaluate(({seed,endpoint,store})=>{
   localStorage.setItem(store,JSON.stringify(seed));
   localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'synthetic-key'}));
  },{seed,endpoint,store});
  const enter=async()=>{
   await page.locator('#app[data-storage-state=ready][data-write-access=writer]').waitFor();
   await page.locator('[data-action=enter][data-id=fixture-role]').click();
  };
  const openTerminal=async()=>{
   await page.locator('.dock [data-view=terminal]').click();
   const summary=page.locator('summary').filter({hasText:'普通手机聊天预设'});
   if(!await summary.evaluate(el=>el.parentElement.open))await summary.click();
  };
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).phoneTextPreset,store);
  const upload=async data=>page.locator('[data-phone-import]').setInputFiles({name:'parallel.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  const fixture=(modes,entries)=>({format:'parallel-text-preset',schemaVersion:1,name:'来自 Parallel',exportedAt:'2026-12-02T16:00:00Z',modes,entries});
  const item=(mode,name,role,sort_order,enabled=true)=>({mode,name,role,sort_order,enabled,content:name,group:'口吻'});
  await page.goto(origin);await enter();await openTerminal();
  await page.getByRole('button',{name:'新增条目'}).click();
  await page.locator('[data-entry-name]').fill('自己的条目');
  await page.locator('[data-entry-content]').fill('EDITED_TEXT');
  await page.getByRole('button',{name:'保存普通聊天预设'}).click();
  assert.equal((await saved()).entries[0].content,'EDITED_TEXT');
  await page.locator('[data-entry-content]').fill('UNSAVED_CHANGE');
  await page.getByRole('button',{name:'取消编辑'}).click();
  assert.equal(await page.locator('[data-entry-content]').inputValue(),'EDITED_TEXT');
  await upload(fixture(['call'],[item('call','CALL_ONLY','system',0)]));
  await page.locator('[data-phone-status]').filter({hasText:'没有此入口'}).waitFor();
  assert.equal((await saved()).entries[0].content,'EDITED_TEXT');
  await upload(fixture(['chat','meeting','call'],[item('chat','ACTIVE_ASSISTANT','assistant',3),item('chat','ACTIVE_USER','user',0),item('chat','DISABLED_CHAT','system',4,false),item('meeting','NOVEL_ONLY','system',0),item('call','CALL_ONLY','system',0)]));
  await page.locator('[data-phone-status]').filter({hasText:'不会导入：小说／见面、语音通话'}).waitFor();
  assert.equal((await saved()).entries[0].content,'EDITED_TEXT');
  await page.getByRole('button',{name:'保存普通聊天预设'}).click();
  const dlPromise=page.waitForEvent('download');await page.getByRole('button',{name:'导出已保存聊天预设'}).click();
  const dl=await dlPromise,body=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  assert.deepEqual(body.modes,['chat']);assert.deepEqual(body.entries.map(e=>[e.name,e.group,e.enabled]),[['ACTIVE_USER','口吻',true],['ACTIVE_ASSISTANT','口吻',true],['DISABLED_CHAT','口吻',false]]);
  assert.doesNotMatch(JSON.stringify(body),/synthetic-key|NOVEL_ONLY|CALL_ONLY/);
  await page.reload();await enter();await openTerminal();
  assert.equal(await page.locator('[data-entry-content]').first().inputValue(),'ACTIVE_USER');
  const send=async text=>{
   const n=wires.length;
   await page.locator('.back-btn[data-view=home]').click();
   await page.locator('.dock [data-view=chat]').click();
   const open=page.locator('[data-action=openconversation]');if(await open.count())await open.click();
   await page.locator('#message-input').fill(text);
   await page.locator('#message-form .send-btn').click();
   await page.clock.fastForward(130000);
   for(let i=0;i<120&&wires.length===n;i++)await new Promise(resolve=>setTimeout(resolve,100));
   assert.equal(wires.length,n+1);
   return wires.at(-1);
  };
  await page.clock.install();
  const withPreset=await send('实际发给角色的文本');
  assert.deepEqual(withPreset.filter(m=>typeof m.content==='string'&&m.content.startsWith('ACTIVE_')).map(m=>[m.role,m.content]),[['user','ACTIVE_USER'],['assistant','ACTIVE_ASSISTANT']]);
  assert.match(JSON.stringify(withPreset),/实际发给角色的文本/);
  assert.doesNotMatch(JSON.stringify(withPreset),/DISABLED_CHAT|NOVEL_ONLY|CALL_ONLY/);
  await page.locator('[data-action=home]').first().click();
  await openTerminal();
  await page.getByRole('button',{name:'恢复内置默认'}).click();
  assert.equal(await saved(),undefined);
  const reset=await send('恢复默认后的手机信息');
  assert.doesNotMatch(JSON.stringify(reset),/ACTIVE_USER|ACTIVE_ASSISTANT/);
  assert.match(JSON.stringify(reset),/恢复默认后的手机信息/);
  await page.locator('[data-action=home]').first().click();
  await page.locator('[data-home-page="1"]').click();
  await page.getByRole('button',{name:'打开预设',exact:true}).click();
  const tools=page.locator('details[data-preset-tools]');
  await tools.locator('summary').click();
  const novelUpload=async data=>page.locator('[data-native-import]').setInputFiles({name:'novel.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await novelUpload(fixture(['chat','meeting'],[item('chat','PHONE_NOT_NOVEL','system',0),item('meeting','FOR_NOVEL','assistant',0,false)]));
  await page.locator('dialog').getByText(/不会导入：普通手机聊天/).waitFor();
  await page.getByRole('button',{name:'确认导入'}).click();
  const imported=page.locator('.native-preset-title').filter({hasText:'来自 Parallel'});
  await imported.waitFor();
  const [novelDownload]=await Promise.all([
   page.waitForEvent('download'),
   page.getByRole('button',{name:'导出 JSON',exact:true}).click()
  ]);
  const novel=JSON.parse(fs.readFileSync(await novelDownload.path(),'utf8'));
  assert.deepEqual(novel.modes,['meeting']);
  assert.deepEqual(novel.entries.map(e=>[e.name,e.group,e.enabled]),[['FOR_NOVEL','口吻',false]]);
  await novelUpload({format:'elsewhere-preset',schemaVersion:1,id:'old-native-fixture',name:'旧原生小说',description:'',entries:[{id:'old-entry',name:'旧条目',enabled:true,role:'system',content:'ORIGINAL_ELSEWHERE_FILE'}]});
  await page.getByRole('button',{name:'确认导入'}).click();
  await page.locator('.native-preset-title').filter({hasText:'旧原生小说'}).waitFor();
  assert.equal(await saved(),undefined);
  assert.deepEqual(errors,[]);
  assert.equal(wires.length,2,'only the two explicit phone sends may call the model');
  console.log('PASS edit, isolated chat and novel presets, import/export and reset');
  console.log(JSON.stringify({passed:1,posts:wires.length}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
