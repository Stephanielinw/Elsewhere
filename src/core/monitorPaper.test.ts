import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,createRole} from './defaults';
import {claimMonitorTask,prepareMonitorSchedule,commitMonitorSchedule} from './monitorSchedule';
import {advanceTimeline} from './worldTimeline';
import {artifactForLifeEvent,renderSafeFootprintArtifact,buildGroundedDailyFootprints} from './footprints';
import {monitorItemsForDisplay} from './monitorPresentation';
const start=Date.parse('2026-11-09T08:00:00Z'),m=60000;
const receipt={kind:'receipt',header:'Mill Street Café',subheader:'COFFEE • BREAKFAST',items:[{name:'Toast',qty:'1',price:'3.25'},{name:'Tea',qty:'1',price:'1.75'}],subtotalAmount:'5.00',taxAmount:'0.30',totalAmount:'5.30',currency:'USD',footerNote:'Thank you!'};
const row=(id:string,from:number,to:number,action:string,activity:string,scene=activity,extra:object={})=>({id,from,to,action,where:'密歇根',activity,scene,...extra});
function schedule(life:object[], minute=500, ancient=false){
 const data=defaults(), r=createRole('测试','','编辑','安静',ancient?'古希腊':'美国 · 密歇根');
 r.events=[];r.chats=[];r.meetings=[];data.roles=[r];data.worldTimeZone='America/Los_Angeles';
 const at=start+minute*m,task=claimMonitorTask(data,r,at,[],false)!;
 const p=prepareMonitorSchedule(data,r,task,[]);
 commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),at);
 assert.equal(task.status,'completed');assert.equal(r.events.length,life.length);
 return {data,r,at,task,p};
}
const rows=(paper?:object)=>[
 row('sleep',0,420,'sleep','睡觉'),
 row('buy',420,450,'eat','在咖啡馆购买早餐','买了吐司和茶，收好小票。',paper?{paper}:{}),
 row('drive',450,480,'travel','自己开车上班','驾车通勤。',{destination:'办公室'}),
 row('home',480,510,'eat','在家准备食物'),
 row('shop',510,570,'shop','逛商店','只看看，什么都没买。'),
 row('future',570,630,'rest','看电影','买票入场看电影。',{paper:{kind:'ticket',header:'Orpheum Cinema',subheader:'Inception',showtime:'9:30 AM',venueDetail:'04',seat:'F / 07',currency:'USD',totalAmount:'12.00'}}),
 row('note',630,690,'work','写工作便签','写下工作清单。',{paper:{kind:'list',header:'Before I leave',items:[{name:'File the reports',checked:true},{name:'Pick up milk',checked:false}],bodyText:'Do not forget!'}}),
 row('end',690,1440,'rest','休息')
];
test('monitor requests occasionally complete optional objects, not per activity',()=>{
 const {p}=schedule(rows(receipt));assert.match(p.messages[0].content,/paper\?/);assert.match(p.messages[0].content,/无需|省略/);
});
test('ordinary travel and browsing show no automatic physical objects',()=>{
 const {r,at}=schedule(rows());assert.equal(artifactForLifeEvent(r,r.events[2],at),null);
 advanceTimeline(r,start+571*m,true);assert.equal(artifactForLifeEvent(r,r.events[4],start+571*m),null);
});
test('completed real schedule simulates a full receipt, survives serialization, no future cards or duplicate',()=>{
 const {r,at,data}=schedule(rows(receipt)); const copy=JSON.parse(JSON.stringify(r));
 const paper=artifactForLifeEvent(copy,copy.events[1],at)!;
 assert.equal(paper.header,'Mill Street Café');assert.equal(paper.subtotalAmount,'5.00');assert.equal(paper.totalAmount,'5.30');
 assert.deepEqual(paper.groundedInEventIds,[copy.events[1].id]);assert.match(renderSafeFootprintArtifact(paper),/Toast/);assert.doesNotMatch(renderSafeFootprintArtifact(paper),/单据存根/);
 assert.equal(artifactForLifeEvent(copy,copy.events[5],at),null);
 advanceTimeline(copy,start+600*m,true);assert.equal(artifactForLifeEvent(copy,copy.events[5],start+600*m),null);
 advanceTimeline(copy,start+631*m,true);const ticket=artifactForLifeEvent(copy,copy.events[5],start+631*m)!;assert.equal(ticket.seat,'F / 07');assert.match(renderSafeFootprintArtifact(ticket),/Orpheum Cinema/);
 advanceTimeline(copy,start+691*m,true);const note=artifactForLifeEvent(copy,copy.events[6],start+691*m)!;assert.equal(note.kind,'list');assert.match(renderSafeFootprintArtifact(note),/Pick up milk/);
 const day=buildGroundedDailyFootprints(copy,'2026-11-09',start+691*m,data.worldTimeZone);
 const displayed=monitorItemsForDisplay(copy,data.user,day.items,start+691*m,data.worldTimeZone);assert.equal(displayed.filter(e=>e.artifact).length,3);
});
test('malformed and unsafe optional object is dropped without rejecting the valid schedule',()=>{
 for(const bad of [{...receipt,totalAmount:'999.00'},{...receipt,header:'<script>evil</script>'},{...receipt,items:[]},{...receipt,items:[{name:'Toast',qty:'x',price:'5.00'}]}]){
  const {r,at}=schedule(rows(bad));assert.equal(artifactForLifeEvent(r,r.events[1],at),null);
 }
});
test('interrupted and blocked paper plans never become keepsakes; elapsed valid monitor plans can',()=>{
 const {r}=schedule(rows(receipt));advanceTimeline(r,start+600*m,true);advanceTimeline(r,start+610*m,false);assert.equal(artifactForLifeEvent(r,r.events[5],start+631*m),null);
 const other=schedule(rows(receipt)).r;advanceTimeline(other,start+1000*m,false);assert.equal(artifactForLifeEvent(other,other.events[5],start+1000*m),null);
 const elapsed=schedule(rows(receipt)).r;advanceTimeline(elapsed,start+1000*m,true);assert.equal(artifactForLifeEvent(elapsed,elapsed.events[5],start+1000*m)?.kind,'ticket');
});
test('self drive, home cooking and sleep do not accept unrelated objects',()=>{
 const list=rows(receipt);for(const i of [0,2,3])Object.assign(list[i],{paper:receipt});
 const {r,at}=schedule(list);for(const i of [0,2,3])assert.equal(artifactForLifeEvent(r,r.events[i],at),null);
});
test('a day with no paper is valid and ended paper remains role-specific',()=>{
 const {r,at}=schedule([row('rest',0,1440,'rest','在家休息')]);assert.equal(artifactForLifeEvent(r,r.events[0],at),null);
 const first=schedule(rows(receipt));const other=schedule(rows(receipt));assert.equal(artifactForLifeEvent(other.r,first.r.events[1],first.at),null);
});
test('modern receipts cannot appear in ancient settings',()=>{
 const {r,at}=schedule([row('rest',0,420,'rest','休息'),row('market',420,450,'shop','购买早餐','购买早餐，收好小票。',{paper:receipt}),row('later',450,1440,'rest','休息')],500,true);
 assert.equal(artifactForLifeEvent(r,r.events[1],at),null);
});
