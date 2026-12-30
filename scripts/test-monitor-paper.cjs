const assert=require('node:assert/strict');
const {main}=require('./test-native-novel-output.cjs');
const state=t=>t.p.evaluate(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles[0]);
const options={phoneFirst:true,theme:'blue',alter(r,w){r.place='美国 · 密歇根';w.settings.proactiveMode='off';w.worldTimeZone='America/Los_Angeles';}};
async function monitor(t){await t.p.locator('[data-action=view][data-view=home]:visible').first().click();await t.p.locator('[data-home-page="1"]').click();await t.p.getByRole('button',{name:'打开监控',exact:true}).click();}
const complete=t=>t.p.waitForFunction(()=>JSON.parse(localStorage.getItem('elsewhere-v01')).roles[0].lifeTasks?.at(-1)?.status==='completed');
const receipt={kind:'receipt',header:'Mill Street Café',items:[{name:'Toast',qty:'1',price:'3.25'},{name:'Tea',qty:'1',price:'1.75'}],subtotalAmount:'5.00',taxAmount:'0.30',totalAmount:'5.30',currency:'USD',footerNote:'Thank you!'};
const response=(body,bad=false)=>{
 const {requestId,roleId,dayStart,currentTime,windows}=JSON.parse(body.messages.at(-1).content),minute=Math.floor((currentTime-dayStart)/60000);
 const row=(id,from,to,action,activity,scene,extra={})=>({id,from,to,action,activity,scene,where:'密歇根',...extra});
 assert.deepEqual(windows,[[0,1440]]);
 return JSON.stringify({requestId,roleId,life:[
  row('home',0,minute-60,'rest','在家休息','在家休息。'),
  row('buy',minute-60,minute-30,'eat','买早餐','买了吐司和茶，收好小票。',{paper:bad?{...receipt,totalAmount:'999.00'}:receipt}),
  row('drive',minute-30,minute,'travel','自己开车上班','私家车通勤。',{destination:'办公室'}),
  row('movie',minute,minute+60,'rest','看电影','买票入场看电影。',{paper:{kind:'ticket',header:'Orpheum Cinema',subheader:'Inception',showtime:'2 PM',venueDetail:'04',seat:'F / 07',currency:'USD',totalAmount:'12.00'}}),
  row('note',minute+60,minute+90,'work','写工作便签','写工作清单。',{paper:{kind:'list',header:'Before I leave',items:[{name:'File reports',checked:true},{name:'Pick up milk',checked:false}],bodyText:'Remember!'}}),
  row('late',minute+90,1440,'rest','休息','安静休息。')
 ]});
};
async function cases(run){
 await run('paper object appears only after completed activity, expands and persists',{...options,response:body=>response(body)},async t=>{
  await monitor(t);await t.waitPost();await complete(t);
  const trigger=t.p.locator('.fp-artifact-trigger');
  await trigger.waitFor(); assert.equal(await trigger.count(),1);
  assert.equal(await t.p.locator('.fp-keepsake.fp-artifact-ticket').count(),0);
  const paper=trigger.locator('.fp-keepsake');assert.match(await paper.innerText(),/Mill Street Café/);assert.match(await paper.innerText(),/5.30/);assert.match(await paper.innerText(),/Thank you!/);
  assert.equal(await paper.evaluate(e=>e.scrollHeight<=e.clientHeight+1),true);
  await trigger.click();const dialog=t.p.locator('dialog.monitor-detail[open]');await dialog.waitFor();assert.match(await dialog.innerText(),/SUBTOTAL/);assert.match(await dialog.innerText(),/5.30/);await t.p.getByRole('button',{name:'关闭记录',exact:true}).click();
  assert.equal(t.posts.length,1);
  await t.advance(3601000);await t.p.locator('.fp-keepsake.fp-artifact-ticket').waitFor();assert.equal(await trigger.count(),2);
  assert.match(await t.p.locator('.fp-keepsake.fp-artifact-ticket').innerText(),/F \/ 07/);
  await t.advance(1801000);await t.p.locator('.fp-keepsake.fp-artifact-list').waitFor();assert.equal(await trigger.count(),3);
  const before=(await state(t)).events.map(e=>e.id);await t.p.reload();await t.ready();await t.p.locator('[data-action=enter][data-id=novel-role]').click();await t.p.locator('[data-home-page="1"]').click();await t.p.getByRole('button',{name:'打开监控'}).click();assert.equal(await trigger.count(),3);assert.deepEqual((await state(t)).events.map(e=>e.id),before);assert.equal(t.posts.length,1);
 });
 await run('night theme retains readable uncut paper on a narrow phone',{...options,theme:'night',width:330,response:body=>response(body)},async t=>{
  await monitor(t);await t.waitPost();await complete(t);
  const paper=t.p.locator('.fp-keepsake.fp-artifact-receipt');await paper.waitFor();
  const colors=await paper.evaluate(e=>({color:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor,fit:e.scrollHeight<=e.clientHeight+1,width:e.getBoundingClientRect().width,parent:e.parentElement.getBoundingClientRect().width}));
  assert.equal(colors.color,'rgb(48, 46, 43)');assert.equal(colors.bg,'rgb(255, 253, 246)');assert.equal(colors.fit,true);assert.ok(colors.width<=colors.parent+1);
  await t.advance(3601000);await t.p.locator('.fp-keepsake.fp-artifact-ticket').waitFor();assert.equal(t.posts.length,1);
 });
 await run('invalid optional paper does not fail a day or generate another request',{...options,response:body=>response(body,true)},async t=>{
  await monitor(t);await t.waitPost();await complete(t);assert.equal(await t.p.locator('.fp-artifact-trigger').count(),0);assert.ok(await t.p.getByTestId('footprint-item').count()>0);assert.equal((await state(t)).events.length,6);assert.equal(t.posts.length,1);
 });
}
main(cases).catch(e=>{console.error(e);process.exitCode=1;});
