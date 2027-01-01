import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,createRole} from './defaults';
import {monitorWindow,claimMonitorTask,monitorTaskFor,prepareMonitorSchedule,commitMonitorSchedule} from './monitorSchedule';
import {advanceTimeline,timelineState} from './worldTimeline';
import {buildGroundedDailyFootprints} from './footprints';
import {monitorItemsForDisplay} from './monitorPresentation';
import {archiveMeeting} from './meetingHistory';
import {createEncounter} from './encounter';
const hour=3600000, start=Date.parse('2026-11-09T08:00:00Z');
function setup(){const data=defaults(),r=createRole('苏','','修表师','安静','旧城'); r.events=[];r.chats=[];r.meetings=[];data.roles=[r];data.worldTimeZone='America/Los_Angeles';return {data,r};}
test('daily first request is unique, archived meeting creates new same-day request',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const task=claimMonitorTask(data,r,at,[],false)!;
 assert.equal(task.from,start);
 assert.equal(claimMonitorTask(data,r,at+1000,[],false),null);
 r.scene=createEncounter(r,null,at+hour,'meeting')!;
 archiveMeeting(r,start+18*hour,()=>true);
 const after=claimMonitorTask(data,r,start+18*hour,[],false)!;
 assert.equal(after.from,start+18*hour);
 assert.notEqual(after.id,task.id);
 assert.equal(claimMonitorTask(data,r,start+18*hour+1000,[],false),null);
});
test('explicit retry retains original anchor but gets a unique receipt; never retry automatically',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const root=claimMonitorTask(data,r,at,[],false)!;root.status='failed';
 assert.equal(claimMonitorTask(data,r,at+1000,[],false),null);
 const retry=claimMonitorTask(data,r,at+1000,[],true)!;
 assert.equal(retry.from,root.from);assert.notEqual(retry.id,root.id);
 retry.status='completed';assert.equal(claimMonitorTask(data,r,at+2000,[],true),null);
});
test('daily window ends at world midnight, not the browser timezone',()=>{
 const {data,r}=setup();const window=monitorWindow(data,r,start+12*hour);
 assert.equal(window.start,start);assert.equal(window.end,start+24*hour);
});
test('a full monitor schedule adopts elapsed low-impact life but never claims future plans as real',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const task=claimMonitorTask(data,r,at,[],false)!;
 const prepared=prepareMonitorSchedule(data,r,task,[]);
 const life=[{id:'a',from:0,to:360,action:'sleep',where:'旧城',activity:'睡觉',scene:'在家休息。'},{id:'b',from:360,to:720,action:'work',where:'旧城',activity:'修表',scene:'修理手头的旧钟。'},{id:'c',from:720,to:900,action:'eat',where:'旧城',activity:'午餐',scene:'吃午餐。'},{id:'d',from:900,to:1020,action:'read',where:'旧城',activity:'读书',scene:'读修表手册。'},{id:'e',from:1020,to:1200,action:'work',where:'旧城',activity:'整理',scene:'整理工具。'},{id:'f',from:1200,to:1440,action:'rest',where:'旧城',activity:'休息',scene:'回到独处的时间。'}];
 commitMonitorSchedule(data,r,task,prepared,JSON.stringify({requestId:task.id,roleId:r.id,life}),at);
 assert.equal(task.status,'completed');assert.equal(r.events.filter(e=>e.lifeRecord?.timeline?.state==='pending').length,3);
 assert.equal(r.events[0].lifeEvidence,'confirmed');
 advanceTimeline(r,start+900*60000,true);assert.equal(timelineState(r,start+901*60000)?.label,'读书');
 assert.equal(monitorTaskFor(data,r,at,[])?.status,'completed');
});
test('malformed or incomplete schedule fails atomically',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const task=claimMonitorTask(data,r,at,[],false)!;
 const p=prepareMonitorSchedule(data,r,task,[]);
 assert.throws(()=>commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life:[{id:'a',from:720,to:800,action:'rest',where:'旧城'}]}),at));
 assert.equal(r.events.length,0);
});
test('meeting interrupts future slots and preserves the executed part before the meeting',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const task=claimMonitorTask(data,r,at,[],false)!, p=prepareMonitorSchedule(data,r,task,[]);
 const make=(id:string,from:number,to:number)=>({id,from,to,action:'rest',where:'旧城',activity:'整理',scene:'整理手边的材料。'});
 commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life:[make('a',0,720),make('b',720,900),make('c',900,1440)]}),at);
 r.scene=createEncounter(r,null,at+hour,'meeting')!;
 advanceTimeline(r,at+hour,false);
 assert.equal(r.events.find(e=>e.lifeRecord?.timeline?.key==='b')?.lifeRecord?.until,at+hour);
 assert.equal(r.events.find(e=>e.lifeRecord?.timeline?.key==='c')?.lifeRecord?.timeline?.state,'expired');
 const archived=archiveMeeting(r,start+18*hour,()=>true)!;
 const next=claimMonitorTask(data,r,archived.endedAt!,[],false)!;
 const prep=prepareMonitorSchedule(data,r,next,[]);
 assert.deepEqual(prep.ticket.monitor!.windows,[[1080,1440]]);
 commitMonitorSchedule(data,r,next,prep,JSON.stringify({requestId:next.id,roleId:r.id,life:[make('after',1080,1440)]}),archived.endedAt!);
 assert.equal(timelineState(r,archived.endedAt!+1000)?.label,'整理');
});
test('new monitor evidence is hidden if its matching completed receipt is missing',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const task=claimMonitorTask(data,r,at,[],false)!,p=prepareMonitorSchedule(data,r,task,[]);
 const life=[{id:'a',from:0,to:720,action:'rest',activity:'休息',scene:'安静休息。'},{id:'b',from:720,to:1440,action:'rest',activity:'整理',scene:'整理手边的材料。'}];
 commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),at);
 assert.equal(timelineState(r,at+1)?.label,'整理');
 r.lifeTasks=[];assert.equal(timelineState(r,at+1),undefined);
});
test('a new low-impact daily place may be planned without becoming a current position before time',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const task=claimMonitorTask(data,r,at,[],false)!,p=prepareMonitorSchedule(data,r,task,[]);
 const life=[{id:'a',from:0,to:720,action:'rest',activity:'休息',scene:'在住所歇息。',where:'旧城的住所'},
 {id:'b',from:720,to:750,action:'travel',activity:'走去店里',scene:'步行经过附近街道。',where:'旧城的住所',destination:'老钟表铺工作间'},
 {id:'c',from:750,to:1440,action:'work',activity:'检修旧钟',scene:'整理零件，在工作台边仔细检查走时。',where:'老钟表铺工作间'}];
 commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),at);
 assert.equal(timelineState(r,at+1)?.where,'途中');
 advanceTimeline(r,start+750*60000,true);
 assert.equal(timelineState(r,start+751*60000)?.where,'老钟表铺工作间');
});

test('after-midnight retry accepts a complete multi-place schedule and advances through rooms, travel and work',()=>{
 const {data,r}=setup(), day=1798617600000, requested=1798621289869, received=1798621315209;
 for(let i=0;i<3;i++){
  const failed=claimMonitorTask(data,r,requested-3000+i*1000,[],i>0)!;
  failed.status='failed';
 }
 const task=claimMonitorTask(data,r,requested,[],true)!,p=prepareMonitorSchedule(data,r,task,[]);
 assert.equal(task.monitorAttempt,4);
 assert.deepEqual(p.ticket.monitor!.windows,[[62,1440]]);
 // Synthetic reproduction of the reported 11-slot response; no private chat or role data.
 const rows:[number,number,string,string,string?][]=[
  [62,420,'sleep','住所卧室'],[420,480,'eat','住所厨房'],[480,510,'travel','','工作室'],
  [510,720,'work','工作室'],[720,780,'eat','休息室'],[780,1020,'work','档案室'],
  [1020,1050,'travel','','住所'],[1050,1140,'eat','住所厨房'],[1140,1260,'read','住所书房'],
  [1260,1380,'rest','住所客厅'],[1380,1440,'rest','住所卧室']
 ];
 const life=rows.map(([from,to,action,where,destination],i)=>({id:`slot_${i+1}`,from,to,action,where,...(destination?{destination}:{}),activity:`活动${i+1}`,scene:'普通日常活动的现场描述。'}));
 commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),received);
 assert.equal(task.status,'completed');assert.equal(r.events.length,11);
 assert.equal(timelineState(r,received),undefined);
 assert.ok(r.events.every(e=>e.lifeRecord?.timeline?.state==='pending'&&!e.lifeEvidence));
 for(const [i,[from,,action,where]] of rows.entries()){
  const now=day+from*60000+1000;
  advanceTimeline(r,now,true);
  assert.equal(timelineState(r,now)?.label,`活动${i+1}`);
  assert.equal(timelineState(r,now)?.where,action==='travel'?'途中':where);
 }
 assert.equal(r.events.filter(e=>e.lifeRecord?.timeline?.state==='ended').length,10);
 assert.equal(monitorTaskFor(data,r,day+1381*60000,[])?.status,'completed');
});

test('monitor catch-up allows ordinary planned location changes without treating future slots as evidence',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const task=claimMonitorTask(data,r,at,[],false)!,p=prepareMonitorSchedule(data,r,task,[]);
 const life=[{id:'a',from:0,to:720,action:'rest',where:'住所',activity:'休息',scene:'在住所休息。'},
  {id:'b',from:720,to:750,action:'eat',where:'厨房',activity:'午餐',scene:'吃午餐。'},
  {id:'c',from:750,to:780,action:'work',where:'工作室',activity:'写报告',scene:'撰写报告。'},
  {id:'d',from:780,to:1440,action:'rest',where:'',activity:'休息',scene:'安静地独处。'}];
 commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),at);
 assert.equal(r.events[2].lifeEvidence,undefined);assert.equal(r.events[3].lifeEvidence,undefined);
 advanceTimeline(r,start+790*60000,true);
 assert.equal(r.events[2].lifeRecord?.timeline?.state,'ended');
 assert.equal(r.events[2].lifeEvidence,'confirmed');
 assert.equal(timelineState(r,start+790*60000)?.label,'休息');
 assert.equal(timelineState(r,start+790*60000)?.where,'');
});

test('monitor still rejects unsafe locations and incomplete travel, with no partial writes',()=>{
 for(const bad of [{action:'rest',where:'玩家所在位置'},{action:'rest',where:'<img>'},{action:'travel',where:'',destination:''}]){
  const {data,r}=setup(),at=start+12*hour;
  const task=claimMonitorTask(data,r,at,[],false)!,p=prepareMonitorSchedule(data,r,task,[]);
  const life=[{id:'a',from:0,to:720,action:'rest',where:'住所',activity:'休息',scene:'在住所休息。'},
   {id:'b',from:720,to:1440,activity:'休息',scene:'安静独处。',...bad}];
  assert.throws(()=>commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),at),/生活时间线未通过校验/);
  assert.equal(r.events.length,0);assert.equal(task.status,'attempted');
 }
});

const lateDay=1798704000000,lateRequest=1798790018140,lateReceived=1798790044067;
const lateRows:[number,number,string,string][]=[[0,420,'sleep','住所卧室'],[420,480,'eat','厨房'],[480,525,'travel','住所外'],[525,720,'work','档案室'],[720,780,'eat','熟食店'],[780,1020,'work','办公室'],[1020,1080,'shop','商店'],[1080,1200,'social','客厅'],[1200,1320,'read','书房'],[1320,1440,'rest','卧室']];
function lateSchedule(){
 const {data,r}=setup(),task=claimMonitorTask(data,r,lateRequest,[],false)!,prepared=prepareMonitorSchedule(data,r,task,[]);
 const life=lateRows.map(([from,to,action,where],i)=>({id:'l'+(i+1),from,to,action,where,activity:'活动'+(i+1),scene:i===3?'写一张工作便签。':i===6?'购物结账，收好购物收据。':'普通日常描述。',...(i===2?{destination:'工作室'}:{}),...(i===3?{paper:{kind:'memo',header:'工作便签',bodyText:'整理手头文件。'}}:{}),...(i===6?{paper:{kind:'receipt',header:'杂货店',items:[{name:'面包',qty:'1',price:'2.00'}],subtotalAmount:'2.00',taxAmount:'0.00',totalAmount:'2.00',currency:'USD'}}:{})}));
 commitMonitorSchedule(data,r,task,prepared,JSON.stringify({requestId:task.id,roleId:r.id,life}),lateReceived);
 return {data,r,task};
}
function lateDisplay(data:ReturnType<typeof setup>['data'],r:ReturnType<typeof setup>['r'],at=lateDay+1439*60000){
 const archive=buildGroundedDailyFootprints(r,'2026-12-31',at,data.worldTimeZone);
 return monitorItemsForDisplay(r,data.user,archive.items,at,data.worldTimeZone);
}
test('late first daily monitor displays all ten generated slots and both completed keepsakes, not only the final six hours',()=>{
 const {data,r,task}=lateSchedule();
 assert.equal(task.status,'completed');assert.equal(r.events.length,10);
 const shown=lateDisplay(data,r);
 assert.deepEqual(shown.map(i=>i.title),Array.from({length:10},(_,i)=>'活动'+(10-i)));
 assert.equal(shown.filter(i=>i.artifact).length,2);
 assert.equal(r.events.filter(e=>e.lifeRecord?.timeline?.state==='ended').length,9);
 assert.equal(r.events[9].lifeRecord?.timeline?.state,'running');
});
test('monitor catches up elapsed scheduled life after a long offline day without extra calls',()=>{
 const {data,r}=setup(),at=lateDay+60000;
 const task=claimMonitorTask(data,r,at,[],false)!,p=prepareMonitorSchedule(data,r,task,[]);
 const life=[{id:'a',from:0,to:420,action:'sleep',where:'卧室',activity:'睡觉',scene:'在家睡觉。'},{id:'b',from:420,to:480,action:'eat',where:'厨房',activity:'早餐',scene:'在家吃早餐。'},{id:'c',from:480,to:1440,action:'work',where:'办公室',activity:'工作',scene:'整理工作计划。'}];
 commitMonitorSchedule(data,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),at);
 advanceTimeline(r,lateDay+1439*60000,true);
 assert.equal(r.events[1].lifeRecord?.timeline?.state,'ended');
 assert.equal(r.events[1].lifeEvidence,'confirmed');
 assert.equal(r.lifeTasks?.length,1);
});
function oldSixHourArchive(){
 const f=lateSchedule();
 for(const e of f.r.events.slice(0,7)){e.lifeRecord!.timeline!.state='expired';delete e.lifeEvidence;}
 return {...f,r:JSON.parse(JSON.stringify(f.r)) as typeof f.r};
}
test('old six-hour-expired rows can be restored from their matching completed receipt on reload, preserving all IDs, content and objects',()=>{
 const {data,r}=oldSixHourArchive(),before=structuredClone(r.events),at=lateDay+1439*60000;
 assert.equal(lateDisplay(data,r).length,3);
 assert.equal(advanceTimeline(r,at,true,[],data.worldTimeZone),true);
 assert.equal(lateDisplay(data,r).length,10);
 assert.equal(lateDisplay(data,r).filter(e=>e.artifact).length,2);
 assert.equal(advanceTimeline(r,at,true,[],data.worldTimeZone),false);
 assert.deepEqual(r.events.map(e=>e.id),before.map(e=>e.id));
 for(const [i,e] of r.events.entries()){
  assert.equal(e.lifeRecord?.timeline?.activity,before[i].lifeRecord?.timeline?.activity);
  assert.deepEqual(e.lifeRecord?.artifact,before[i].lifeRecord?.artifact);
 }
 assert.equal(r.lifeTasks?.length,1);
});
test('recovery rejects expired plans when pre-generation completion cannot be proven or other activity was confirmed',()=>{
 for(const scenario of ['pending-when-generated','missing-receipt','retracted','replaced','meeting','freeze','focus','profile-change','wrong-role','duplicate-receipt']){
  const {data,r}=oldSixHourArchive(),e=r.events[3],t=e.lifeRecord!.timeline!,at=lateDay+1439*60000;
  let blocked:[number,number][]=[];
  if(scenario==='pending-when-generated')t.generatedAt=t.from-60000;
  if(scenario==='missing-receipt')r.lifeTasks=[];
  if(scenario==='retracted')e.status='retracted';
  if(scenario==='replaced')r.events.push({id:'manual-record',kind:'life',title:'亲历记录',detail:'确知的实际活动',where:'别处',at:t.from+60000,source:'manual',status:'active',knownBy:[r.id],lifeEvidence:'confirmed'});
  if(scenario==='meeting')r.meetings=[{id:'meeting',startedAt:t.from+60000,endedAt:t.to-60000,where:'见面地点',messages:[]}];
  if(scenario==='freeze')r.freeze={revision:1,intervals:[{from:t.from+60000,to:t.to-60000}]};
  if(scenario==='focus')blocked=[[t.from+60000,t.to-60000]];
  if(scenario==='profile-change')r.profile+='新身份';
  if(scenario==='wrong-role')e.lifeRecord!.roleId='another-character';
  if(scenario==='duplicate-receipt')r.lifeTasks!.push(structuredClone(r.lifeTasks![0]));
  advanceTimeline(r,at,true,blocked,data.worldTimeZone);
  assert.equal(e.lifeRecord!.timeline!.state,'expired',scenario);
  assert.equal(e.lifeEvidence,undefined,scenario);
 }
});
