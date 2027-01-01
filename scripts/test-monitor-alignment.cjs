const assert=require('node:assert/strict');
const {main}=require('./test-native-novel-output.cjs');
const owner=t=>t.p.evaluate(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles[0]);
const at=Date.parse('2026-11-06T22:00:00Z');
const daily=body=>JSON.parse(body.messages.at(-1).content);
function schedule(body){
 const task=daily(body);
 const minute=Math.floor((task.currentTime-task.dayStart)/60000);
 const life=task.windows.flatMap(([from,to],i)=>{
  const boundaries=[from,...[minute-30,minute,minute+60,minute+120].filter(n=>n>from&&n<to),to];
  return boundaries.slice(0,-1).map((a,j)=>({id:'slot'+i+'-'+j,from:a,to:boundaries[j+1],action:'rest',activity:'合成日常片刻',scene:'坐在自己的房间里，翻过桌上的几页手册，然后安静地休息。'}));
 });
 return JSON.stringify({requestId:task.requestId,roleId:task.roleId,life});
}
async function monitor(t){
 await t.p.locator('[data-action=view][data-view=home]:visible').first().click();
 await t.p.locator('[data-home-page="1"]').click();await t.p.getByRole('button',{name:'打开监控',exact:true}).click();
}
const complete=t=>t.p.waitForFunction(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles[0].lifeTasks?.at(-1)?.status==='completed');
async function cases(run){
 const {claimMonitorTask,prepareMonitorSchedule,commitMonitorSchedule}=await import('../src/core/monitorSchedule.ts');
 const late=Date.parse('2027-01-01T07:53:38Z'),day=Date.parse('2026-12-31T08:00:00Z');
 const rows=[[0,420,'sleep'],[420,480,'eat'],[480,525,'travel'],[525,720,'work'],[720,780,'eat'],[780,1020,'work'],[1020,1080,'shop'],[1080,1200,'social'],[1200,1320,'read'],[1320,1440,'rest']];
 const life=rows.map(([from,to,action],i)=>({id:'late'+i,from,to,action,where:'合成地点',activity:'活动'+(i+1),scene:i===3?'写下工作便签。':i===6?'购物结账，收好购物收据。':'自然日常活动。',...(i===2?{destination:'工作室'}:{}),...(i===3?{paper:{kind:'memo',header:'工作便签',bodyText:'整理文件。'}}:{}),...(i===6?{paper:{kind:'receipt',header:'杂货店',items:[{name:'面包',qty:'1',price:'2.00'}],subtotalAmount:'2.00',taxAmount:'0.00',totalAmount:'2.00',currency:'USD'}}:{})}));
 const response=body=>{const task=daily(body);assert.deepEqual(task.windows,[[0,1440]]);return JSON.stringify({requestId:task.requestId,roleId:task.roleId,life});};
 const setupLate=(r,w)=>{w.settings.proactiveMode='off';w.worldTimeZone='America/Los_Angeles';r.diaryMode='off';};
 const verifyTen=async t=>{
  await t.p.waitForFunction(()=>document.querySelectorAll('[data-testid=footprint-item][data-fp-category=life]').length===10);
  assert.equal(await t.p.locator('.fp-artifact-trigger').count(),2);
  assert.deepEqual((await t.p.locator('[data-testid=footprint-item] h3').allTextContents()),Array.from({length:10},(_,i)=>'活动'+(10-i)));
 };
 await run('late monitor generation retains all ten slots and both objects',{phoneFirst:true,at:late,response,alter:setupLate},async t=>{
  await monitor(t);await t.waitPost();await complete(t);await verifyTen(t);assert.equal(t.posts.length,1);
 });
 await run('old hidden monitor rows are restored on reopen with no API request',{phoneFirst:true,at:day+1439*60000,alter(r,w){
  setupLate(r,w);
  const task=claimMonitorTask(w,r,late,[],false),p=prepareMonitorSchedule(w,r,task,[]);
  commitMonitorSchedule(w,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),late);
  for(const e of r.events.slice(0,7)){e.lifeRecord.timeline.state='expired';delete e.lifeEvidence;}
 }},async t=>{
  await monitor(t);await verifyTen(t);assert.equal(t.posts.length,0);
  const saved=await owner(t);assert.equal(saved.lifeTasks.length,1);assert.equal(saved.events.length,10);assert.equal(saved.events.filter(e=>e.lifeRecord.timeline.state==='expired').length,0);
  await t.p.reload();await t.ready();await t.p.locator('[data-action=enter][data-id=novel-role]').click();await t.p.locator('[data-home-page="1"]').click();await t.p.getByRole('button',{name:'打开监控',exact:true}).click();
  await verifyTen(t);assert.equal(t.posts.length,0);
 });

 await run('opening monitor alone generates once; historical dates and reload do not dispatch',{phoneFirst:true,other:true,response:schedule,alter(r,w){w.settings.proactiveMode='off';w.worldTimeZone='America/Los_Angeles';}},async t=>{
  assert.equal(t.posts.length,0);
  await monitor(t);await t.waitPost();await complete(t);
  const task=daily(t.posts[0]);assert.equal(task.windows[0][0],0);assert.equal(task.windows.at(-1)[1],1440);
  assert.equal(await t.p.getByTestId('life-settings').count(),0);
  assert.ok(await t.p.getByTestId('footprint-item').count()>0);
  await t.p.getByTestId('monitor-prev-day').click();await t.p.getByTestId('monitor-next-day').click();
  await t.advance(120000);assert.equal(t.posts.length,1);
  await t.p.reload();await t.ready();await t.p.locator('[data-action=enter][data-id=novel-role]').click();
  await t.p.locator('[data-home-page="1"]').click();await t.p.getByRole('button',{name:'打开监控',exact:true}).click();
  assert.equal(t.posts.length,1);
 });
 await run('explicit retry after midnight; multi-place day and error log; no automatic repeat',{
  phoneFirst:true,at:Date.parse('2026-12-30T09:01:10Z'),
  response(body,n){
   if(n===1)return 'invalid';
   const task=daily(body);
   assert.equal(task.windows.length,1);
   const [[from,to]]=task.windows;assert.ok(from>0&&from<420);assert.equal(to,1440);
   const rows=[[from,420,'sleep','住所卧室','睡觉'],[420,480,'eat','住所厨房','早餐'],
    [480,510,'travel','','前往工作室','工作室'],[510,720,'work','工作室','工作'],
    [720,780,'eat','休息室','午餐'],[780,1440,'rest','住所客厅','休息']];
   return JSON.stringify({requestId:task.requestId,roleId:task.roleId,life:rows.map(([from,to,action,where,activity,destination],i)=>({id:'place'+i,from,to,action,where,activity,scene:'自然日常活动。',...(destination?{destination}:{})}))});
  },alter(r,w){w.settings.proactiveMode='off';w.worldTimeZone='America/Los_Angeles';}
 },async t=>{
  await monitor(t);await t.waitPost();
  const retry=t.p.getByRole('button',{name:'重新生成',exact:true});await retry.waitFor();
  await t.advance(120000);assert.equal(t.posts.length,1);
  await retry.click();await t.waitPost(2);await complete(t);
  const r=await owner(t);assert.equal(r.lifeTasks[0].status,'failed');assert.equal(r.lifeTasks[1].status,'completed');
  assert.ok(r.events.every(e=>!e.lifeRecord||e.lifeRecord.taskId===r.lifeTasks[1].id));
  assert.equal(r.events.length,6);
  assert.ok(r.events.filter(e=>e.lifeRecord?.timeline?.state==='pending').every(e=>!e.lifeEvidence));
  const task=daily(t.posts[1]);
  for(const [minute,label] of [[420,'早餐 · 住所厨房'],[480,'前往工作室 · 途中'],[510,'工作 · 工作室']]){
   const now=await t.p.evaluate(()=>Date.now());
   await t.advance(task.dayStart+minute*60000+1500-now);
   await t.p.getByTestId('role-life-status').filter({hasText:label}).waitFor();
   assert.equal(t.posts.length,2);
  }
  await t.p.locator('[data-action=view][data-view=home]:visible').first().click();
  await t.p.locator('.dock [data-view=terminal]').click();
  await t.p.locator('.terminal-log-settings > summary').click();
  await t.p.getByText('独立本地数据库',{exact:false}).waitFor();
  const logs=t.p.locator('.model-log-card').filter({hasText:'监控 · 独立生活'});
  assert.equal(await logs.count(),2);
  await logs.last().locator('[data-action=show-request-log]').click();
  const detail=t.p.locator('.model-log-detail');
  assert.match(await detail.innerText(),/生活响应不是完整JSON/);
  assert.match(await detail.innerText(),/invalid/);
  await t.p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>window.monitorLogCopy=value},configurable:true}));
  await logs.last().locator('[data-action=copy-request-log]').click();
  await t.p.waitForFunction(()=>!!window.monitorLogCopy);
  const failure=JSON.parse(await t.p.evaluate(()=>window.monitorLogCopy));
  assert.equal(failure.status,'error');assert.equal(failure.http_status,200);assert.equal(failure.task_id,r.lifeTasks[0].id);
  assert.equal(failure.character_id,r.id);assert.equal(failure.model,'synthetic');
  assert.match(JSON.stringify(failure.request_payload),/Elsewhere Daily Monitor/);assert.match(JSON.stringify(failure.raw_response),/invalid/);
  assert.doesNotMatch(JSON.stringify(failure),/SYNTHETIC_ONLY/);
  assert.equal(t.posts.length,2);
 });
 await run('face-to-face narrative uses same response and archives before generating remaining day',{
  response(body,n){
   if(n===2){assert.match(body.messages[0].content,/Elsewhere Daily Monitor/);return schedule(body);}
   const text=body.messages.map(m=>m.content).join('\n');
   const match=/外层身份字段：(\{[^}]+\})/.exec(text);assert.ok(match);
   const meta={...JSON.parse(match[1]),monitor:{activity:'翻阅手册',scene:'在桌边翻阅手册，仔细检查页角。',quote:'他在桌边翻阅手册。'}};
   return '他在桌边翻阅手册。<elsewhere_scene_event>'+JSON.stringify(meta)+'</elsewhere_scene_event>';
  },alter(r,w){w.settings.proactiveMode='off';w.worldTimeZone='America/Los_Angeles';}
 },async t=>{
  await t.send();await t.waitPost();await t.p.locator('.passage.theirs').filter({hasText:'他在桌边翻阅手册。'}).waitFor();assert.equal(t.posts.length,1);
  assert.equal((await owner(t)).scene.messages.find(m=>m.speaker==='char').sceneMonitor.activity,'翻阅手册');
  await t.p.locator('[data-action=endnovel]').click();await t.p.locator('#message-input').waitFor();await t.advance(1200);
  await t.waitPost(2);await complete(t);
  const r=await owner(t),task=daily(t.posts[1]);assert.equal(r.scene,null);assert.equal(r.meetings.length,1);
  assert.equal(task.afterMeeting.endedAt,r.meetings[0].endedAt);
  assert.equal(task.windows[0][0],Math.ceil((r.meetings[0].endedAt-task.dayStart)/60000));
  assert.equal(task.windows.at(-1)[1],1440);
  await monitor(t);await t.p.getByRole('button',{name:'查看翻阅手册'}).waitFor();
  assert.equal(t.posts.length,2);
 });
}
main(cases).catch(e=>{console.error(e);process.exitCode=1;});
