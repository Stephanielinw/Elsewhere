// Run with node --import tsx after the normal build; all requests intercepted by the fixture.
const assert=require('node:assert/strict');
const {main}=require('./test-native-novel-output.cjs');
const at=Date.parse('2026-11-06T22:00:00Z'),min=60000;
const role=t=>t.p.evaluate(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles[0]);
async function cases(run){
 const {archiveMeeting}=await import('../src/core/meetingHistory.ts');
 const original='life:novel-role:2026-11-06';
 await run('post-meeting life retry preserves the original farewell and uses one POST',{
  phoneFirst:true,hold:true,
  alter(r,w){
   w.settings.autonomousLife=true;w.settings.proactiveMode='off';
   r.firstMessageState.updatedAt=at-240*min;
   r.scene={id:'archived-arrival',where:'合成学校门口',startedAt:at-120*min,messages:[{id:'farewell',speaker:'char',text:'我先回去了。',at:at-46*min}]};
   assert.ok(archiveMeeting(r,at-45*min,()=>true));
   r.lifeTasks=[{id:original,roleId:r.id,dateKey:'2026-11-06',at:at-60*min,from:at-4*60*min,to:at-60*min,status:'failed',error:'合成请求失败'}];
  },
  response(request){
   assert.match(request.messages[0].content,/\[Elsewhere Autonomous Life v1\]/);
   const task=JSON.parse(request.messages.at(-1).content);
   assert.equal(task.requestId,original+':retry');assert.equal(task.window.from,at-45*min);
   return JSON.stringify({requestId:task.requestId,roleId:task.roleId,events:[{at:at-30*min,action:'rest',durationMinutes:5}]});
  }
 },async t=>{
  const before=await role(t);
  const open=async()=>{await t.p.locator('[data-action=view][data-view=home]').first().click();await t.p.locator('[data-home-page="1"]').click();await t.p.getByRole('button',{name:'打开监控'}).click();};
  await open();await t.p.getByTestId('monitor-prev-day').click();
  assert.equal(await t.p.getByRole('button',{name:'重新生成',exact:true}).count(),0);
  await t.p.getByTestId('monitor-next-day').click();
  const retry=t.p.getByRole('button',{name:'重新生成',exact:true});await retry.waitFor();
  assert.equal(t.posts.length,0);assert.equal(await retry.isEnabled(),true);
  await retry.evaluate(b=>{b.click();b.click();});await t.waitPost();
  assert.equal(await t.p.getByTestId('life-retry-panel').getByRole('status').innerText(),'正在推进独立生活…');
  t.release();
  await t.p.waitForFunction(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles[0].lifeTasks.at(-1).status==='completed');
  const after=await role(t);
  assert.deepEqual(after.meetings,before.meetings);assert.deepEqual(after.lifeTasks[0],before.lifeTasks[0]);
  assert.equal(after.lifeTasks[1].retryOf,original);assert.ok(after.events.some(e=>e.lifeRecord?.taskId===original+':retry'));
  await t.p.getByTestId('footprint-item').filter({hasText:'短暂歇息'}).waitFor();
  await t.p.reload();await t.ready();await t.p.locator('[data-action=enter][data-id=novel-role]').click();
  await t.p.locator('[data-home-page="1"]').click();await t.p.getByRole('button',{name:'打开监控'}).click();
  assert.equal(await retry.count(),0);assert.equal(t.posts.length,1);
  assert.deepEqual((await role(t)).meetings,before.meetings);
 });
}
main(cases).catch(error=>{console.error(error);process.exitCode=1;});
