const assert=require('node:assert/strict');
const {main}=require('./test-native-novel-output.cjs');
const at=Date.parse('2026-11-06T22:00:00Z'),hour=3600000;
const stored=t=>t.p.evaluate(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles[0]);
async function archive(t){
 await t.p.locator('.chat-back').click();
 // Role info is accessed from the existing role desktop.
 await t.p.locator('[data-action=view][data-view=roleinfo]').first().click();
 await t.p.getByRole('button',{name:'记忆档案',exact:true}).click();
 await t.p.getByRole('button',{name:'前置记忆',exact:true}).waitFor();
}
async function cases(run){
 await run('old history remains manual, prehistory and important memory save with no request; manual archive uses source and keyword',{
   phoneFirst:true,alter(r,w){w.settings.proactiveMode='off';r.chats=[{id:'map-1',speaker:'me',text:'我在红色书店归还蓝色地图。',at:at-6*hour,kind:'chat'},{id:'map-2',speaker:'char',text:'地图已经收好。',at:at-6*hour+1000,kind:'chat'},...Array.from({length:30},(_,i)=>({id:'recent-'+i,speaker:i%2?'char':'me',text:'今天日常片段 '+i,at:at-2*hour+i*1000,kind:'chat'}))];},
   response(body,n){if(n===2){const wire=body.messages.map(m=>m.content).join('\n');assert.match(wire,/关键词命中的情节档案/);assert.match(wire,/我在红色书店归还蓝色地图/);assert.match(wire,/我们在书店初识/);return '知道了，地图已经收好。';}assert.match(body.messages[0].content,/故事档案整理员/);const data=JSON.parse(body.messages[1].content);assert.deepEqual(data.sources.map(s=>s.id),['map-1','map-2']);return JSON.stringify({title:'归还地图',summary:'在红色书店归还蓝色地图。',keywords:['红色书店','蓝色地图','航路图'],sources:['map-1','map-2']});}
 },async t=>{
  await archive(t);
  assert.equal(t.posts.length,0);
  await t.p.locator('[name=biography]').fill('角色曾在伦敦读书。');
  await t.p.locator('[name=shared]').fill('我们在书店初识。');
  await t.p.getByRole('button',{name:'保存前置记忆'}).click();
  await t.p.getByRole('button',{name:'重要记忆',exact:true}).click();
  await t.p.locator('[name=important]').fill('角色不喝浓茶。');
  await t.p.getByRole('button',{name:'保存重要记忆'}).click();
  assert.equal((await stored(t)).priorBiography,'角色曾在伦敦读书。');
  assert.deepEqual((await stored(t)).authoredMemories,['角色不喝浓茶。']);
  await t.p.getByRole('button',{name:'情节归档',exact:true}).click();
  await t.p.getByRole('button',{name:'查看档案',exact:true}).click();
  assert.match(await t.p.locator('#app').innerText(),/我在红色书店归还蓝色地图/);
  t.p.once('dialog',d=>d.accept());await t.p.getByRole('button',{name:'整理这组情节'}).click();
  await t.waitPost();await t.p.getByText('归还地图',{exact:true}).waitFor();
  assert.equal((await stored(t)).episodeArchives[0].parts[0].state,'ready');
  await t.advance(120000);assert.equal(t.posts.length,1);
  await t.p.locator('[data-action=view][data-view=roleinfo]').first().click();await t.p.locator('[data-action=view][data-view=home]').first().click();await t.p.locator('.dock [data-view=chat]').click();
  await t.p.locator('[data-action=focuschat]').click();await t.p.locator('#message-input').fill('你记得航路图吗？');await t.p.locator('#message-form .send-btn').click();await t.advance(61000);await t.waitPost(2);
 });
 await run('newly closed episode schedules once and failure is retry-only',{
  phoneFirst:true,alter(r,w){w.settings.proactiveMode='off';r.chats=[{id:'new-1',speaker:'me',text:'窗边那只猫叫豆豆。',at:at-3*hour+30000,kind:'chat'}];},
  response(_,n){return n===1?'not a summary':JSON.stringify({title:'豆豆',summary:'用户说猫叫豆豆。',keywords:['豆豆'],sources:['new-1']});}
 },async t=>{
  assert.equal(t.posts.length,0);
  await t.advance(61000);await t.waitPost();
  await t.p.waitForFunction(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles[0].episodeArchives?.[0]?.parts[0].state==='failed');
  await t.advance(120000);assert.equal(t.posts.length,1);
  await archive(t);await t.p.getByRole('button',{name:'情节归档',exact:true}).click();await t.p.getByRole('button',{name:'查看档案',exact:true}).click();
  t.p.once('dialog',d=>d.accept());await t.p.getByRole('button',{name:'继续 / 重试整理'}).click();await t.waitPost(2);
  await t.p.getByRole('heading',{name:'豆豆',exact:true}).waitFor();assert.equal((await stored(t)).episodeArchives[0].parts[0].state,'ready');
 });
 await run('existing role imports selected dialogue into formal memory with original evidence',{
  phoneFirst:true,other:true,alter(r,w){w.settings.proactiveMode='off';},response(body){const sources=JSON.parse(body.messages[1].content).sources;assert.deepEqual(sources.map(s=>s.text),['我们在图书馆认识。','那本蓝皮书很有意思。']);return JSON.stringify({entries:[{category:'共同经历',summary:'在图书馆相识',keywords:['图书馆','蓝皮书'],sources:[1,2]}]});}
 },async t=>{
  await archive(t);
  const raw=JSON.stringify([{role:'user',content:'我们在图书馆认识。'},{role:'assistant',content:'那本蓝皮书很有意思。'}]);
  await t.p.locator('#archive-import-file').setInputFiles({name:'history.json',mimeType:'application/json',buffer:Buffer.from(raw)});
  const add=t.p.getByRole('button',{name:'整理并加入正式记忆'});await add.waitFor();t.p.once('dialog',d=>d.accept());await add.click();await t.waitPost();
  await t.p.getByText('已加入正式记忆。',{exact:true}).waitFor();
  const rs=await t.p.evaluate(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles);
  assert.equal(rs[0].priorImports[0].index[0].summary,'在图书馆相识');assert.equal(rs[0].priorImports[0].lines.length,2);assert.equal(rs[1].priorImports,undefined);
 });
}
main(cases).catch(e=>{console.error(e);process.exitCode=1});
