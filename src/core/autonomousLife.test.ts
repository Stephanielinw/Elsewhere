import test from 'node:test';import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';import {claimLifeTask,prepareLifeTask,commitLifeTask,readLifeJournal,writeLifeJournal,LIFE_JOURNAL_KEY,lifeTaskState,lifeQuotaAvailable} from './autonomousLife';import {collectRoleLife,personalContext,preparePersonalReply,applyPersonalReply} from './roleLife';import {collectDailyDiaryFacts,toLocalDateKey} from './diary';import {editMessage} from './revisions';
const at=new Date(2026,10,3,17).getTime(),hour=3600000;
function fixture(id='actor'){const r=createRole('合成守档者','','航路记录者','寡言','古代海港');r.id=id;r.profile='整理航路笔记，和朋友伊洛熟识。';r.canonNotes='远征尚未开始。';r.chats=[];r.events=[];r.diaries=[];r.firstMessageState={status:'ready',updatedAt:at-4*hour};return r;}
function prepare(r=fixture()){const task=claimLifeTask([r],r,at,true)!;assert.ok(task);return {r,task,p:prepareLifeTask(r,defaults().user,task)};}
function response(x:ReturnType<typeof prepare>,events:unknown[],thoughts?:unknown[]){return JSON.stringify({requestId:x.task.id,roleId:x.r.id,events,...(thoughts?{thoughts}:{})});}
const activity=(at:number,action='organize')=>({at,action,durationMinutes:10,focus:{sourceId:'profile:actor',quote:'航路笔记'}});
test('one quiet window is durable across reloads, no backfill, failed attempts spend global quota',()=>{const roles=[fixture('a'),fixture('b'),fixture('c')];roles[0].firstMessageState!.updatedAt=at-30*24*hour;const first=claimLifeTask(roles,roles[0],at,true)!;assert.equal(first.from,at-6*hour);first.status='failed';assert.equal(claimLifeTask(roles,roles[1],at,true)?.status,'attempted');assert.equal(claimLifeTask(roles,roles[2],at,true),null);for(let i=0;i<10;i++){const re=JSON.parse(JSON.stringify(roles));assert.equal(claimLifeTask(re,re[0],at+1000,true),null);}const r=fixture();assert.equal(claimLifeTask([r],r,at,false),null);assert.equal(r.lifeTasks,undefined);});
test('confirmed low-risk simulation is shared by monitor/diary/chat, quiet is valid, no facts from thoughts',()=>{const x=prepare(),before=JSON.stringify(x.r.canonNotes);const events=commitLifeTask(x.r,x.task,x.p,response(x,[activity(at-hour)],[{kind:'plan',text:'想试试另一种整理方式',sources:['profile:actor'],shareable:false}]),at);assert.equal(events.length,1);assert.equal(collectRoleLife(x.r,at).events.length,1);assert.ok(personalContext(x.r,at).includes('航路笔记'));assert.ok(collectDailyDiaryFacts(x.r,toLocalDateKey(at),true).lifeRoutines.some(e=>e.id===events[0].id));assert.equal(collectRoleLife(x.r,at).threads.length,1);assert.equal(JSON.stringify(x.r.canonNotes),before);const y=prepare(fixture('quiet'));commitLifeTask(y.r,y.task,y.p,response(y,[]),at);assert.equal(y.task.status,'quiet');assert.equal(y.r.events.length,0);});
test('source edits revoke derived life everywhere without deleting saved record',()=>{const r=fixture();r.chats=[{id:'source',speaker:'char',text:'已备好旧地图。',at:at-2*hour}];r.events.push({id:'basis',kind:'life',title:'材料',detail:'旧地图',at:at-2*hour,messageId:'source',sourceRevision:0,source:'confirmed',lifeEvidence:'confirmed',knownBy:[r.id]});const x=prepare(r);const events=commitLifeTask(r,x.task,x.p,response(x,[{at:at-hour,action:'read',durationMinutes:10,focus:{sourceId:'event:basis',quote:'旧地图'}}]),at);assert.equal(collectRoleLife(r,at).events.length,2);editMessage(r,'chat','source','旧地图还没有备好。',at+1);assert.ok(!collectRoleLife(r,at+2).events.some(e=>e.id===events[0].id));assert.ok(r.events.some(e=>e.id===events[0].id));});
test('major/future/invalid-source/overlap output is rejected atomically; no raw prose elevated',()=>{for(const item of [{...activity(at-hour),summary:'人物去世'},activity(at+1),{...activity(at-hour),action:'death'},{...activity(at-hour),focus:{sourceId:'profile:actor',quote:'未提供的重大秘密'}}]){const x=prepare();assert.throws(()=>commitLifeTask(x.r,x.task,x.p,response(x,[item]),at));assert.equal(x.r.events.length,0);}const x=prepare();assert.throws(()=>commitLifeTask(x.r,x.task,x.p,response(x,[activity(at-hour),activity(at-hour)]),at));assert.equal(x.r.events.length,0);});
test('stale role, new scene, pending user input, and duplicate tasks cannot commit or generate',()=>{const x=prepare();x.r.profile+='资料更改';assert.throws(()=>commitLifeTask(x.r,x.task,x.p,response(x,[activity(at-hour)]),at));const r=fixture();r.chats=[{id:'new',speaker:'me',text:'在吗',at:at-1}];assert.equal(claimLifeTask([r],r,at,true),null);});
test('quota journal rejects corruption and tampered timestamps, and survives role-data replacement',()=>{let raw:string|null=null;const store={getItem:()=>raw,setItem:(_k:string,v:string)=>{raw=v;}};const x=prepare();writeLifeJournal(store,[x.task]);const r=fixture();assert.equal(claimLifeTask([r],r,at,true,readLifeJournal(store)),null);raw=JSON.stringify({version:1,tasks:[{...x.task,dateKey:'yesterday',to:at+1}]});assert.throws(()=>readLifeJournal(store));raw='{broken';assert.throws(()=>readLifeJournal(store));assert.equal(LIFE_JOURNAL_KEY,'elsewhere-life-budget-v1');});
test('prototype keys and future-in-window references cannot create corrupt or anachronistic records',()=>{
 for(const action of ['constructor','toString','__proto__']){const x=prepare();assert.throws(()=>commitLifeTask(x.r,x.task,x.p,response(x,[activity(at-hour,action)]),at));assert.equal(x.r.events.length,0);}
 const r=fixture();r.events.push({id:'newer',kind:'life',title:'资料',detail:'航路笔记',at:at-1000,source:'manual',lifeEvidence:'confirmed',knownBy:['actor']});const x=prepare(r);assert.throws(()=>commitLifeTask(r,x.task,x.p,response(x,[{...activity(at-hour),focus:{sourceId:'event:newer',quote:'航路笔记'}}]),at));assert.equal(r.events.length,1);
});
test('established legacy roles without opening metadata remain eligible, unopened empty roles do not',()=>{
 const r=fixture();delete r.firstMessageState;r.chats=[{id:'legacy',speaker:'char',text:'旧版正式消息',at:at-4*hour}];assert.ok(claimLifeTask([r],r,at,true));const empty=fixture();delete empty.firstMessageState;assert.equal(claimLifeTask([empty],empty,at,true),null);
});
test('subjective plans are not focus evidence; user-private diaries never enter life generation',()=>{
 const r=fixture();r.chats=[{id:'c',speaker:'char',text:'想去领养那只白猫。',at:at-3*hour}];
 r.diaries=[{id:'private-user',speaker:'me',source:'manual',text:'USER_PRIVATE_SECRET',at:at-hour}];
 const privatePrep=preparePersonalReply(r,[],at-2*hour,'private-plan');applyPersonalReply(r,privatePrep.ticket,JSON.stringify({requestId:'private-plan',roleId:r.id,updates:[{kind:'plan',text:'想去领养那只白猫。',sources:['message:c'],shareable:false}]}),at-2*hour);
 const x=prepare(r);assert.throws(()=>commitLifeTask(r,x.task,x.p,response(x,[{at:at-120000,action:'care',durationMinutes:1,focus:{sourceId:'thread:private-plan:0',quote:'白猫'}}]),at));assert.equal(r.events.length,0);assert.ok(!JSON.stringify(x.p.messages).includes('USER_PRIVATE_SECRET'));assert.ok(x.p.ticket.sources.every(s=>s.kind!=='diary'&&s.kind!=='message'));
});
test('orphaned, foreign-task and malformed imported simulation provenance fail closed',()=>{
 for(const alter of [(r:ReturnType<typeof fixture>)=>{r.lifeTasks![0].roleId='foreign';},(r:ReturnType<typeof fixture>)=>{r.events[0].lifeRecord!.sources=undefined as never;},(r:ReturnType<typeof fixture>)=>{delete r.events[0].lifeRecord;}]){
 const x=prepare();commitLifeTask(x.r,x.task,x.p,response(x,[activity(at-hour)]),at);alter(x.r);assert.doesNotThrow(()=>collectRoleLife(x.r,at));assert.equal(collectRoleLife(x.r,at).events.length,0);
 }
});
test('different world/career inputs select distinct grounded objects without shared modern schedules',()=>{
 for(const [id,job,place,object,action]of [['engineer','电路维护者','现代城','电路笔记','read'],['keeper','药圃守护者','浮空群岛','水晶草','care']]){
 const r=fixture(id);r.job=job;r.place=place;r.profile='平日照管'+object+'。';const x=prepare(r),wire=JSON.stringify(x.p.messages);assert.ok(wire.includes(job)&&wire.includes(place));assert.ok(!wire.includes('下班路上'));const records=commitLifeTask(r,x.task,x.p,response(x,[{at:at-hour,action,durationMinutes:10,focus:{sourceId:'profile:'+id,quote:object}}]),at);assert.ok(records[0].detail.includes(object));assert.ok(!records[0].detail.includes('航路笔记'));assert.deepEqual(records[0].knownBy,[id]);
 }
});
test('simulation cannot overlap already recorded real life or appear completed before its end',()=>{
 const r=fixture();r.events=[{id:'known',kind:'life',title:'既有记录',detail:'整理既有笔记',at:at-hour,source:'manual',lifeEvidence:'confirmed',knownBy:[r.id]}];const x=prepare(r);assert.throws(()=>commitLifeTask(r,x.task,x.p,response(x,[activity(at-hour)]),at));
 const y=prepare();const events=commitLifeTask(y.r,y.task,y.p,response(y,[activity(at-hour)]),at);assert.equal(collectRoleLife(y.r,events[0].at+1000).events.length,0);
});

test('a failed attempt before midnight still blocks the same role within the rolling day',()=>{
 const r=fixture(),late=new Date(2026,10,3,23,50).getTime();r.firstMessageState!.updatedAt=late-4*hour;
 const first=claimLifeTask([r],r,late,true)!;assert.ok(first);first.status='failed';
 const restored=JSON.parse(JSON.stringify(r));assert.equal(claimLifeTask([restored],restored,late+4*hour,true),null);
});

test('explicit planning skips only wait gates and keeps occupancy and durable quota',()=>{
 const r=fixture();r.chats=[{id:'recent',speaker:'char',text:'刚聊过。',at:at-1000}];
 assert.equal(claimLifeTask([r],r,at,true),null);assert.match(lifeTaskState([r],r,at,true,true),/最近一小时/);
 const t=claimLifeTask([r],r,at,true,[],true)!;assert.ok(t);
 assert.equal(claimLifeTask([r],r,at,true,[t],true),null);
 const occupied=fixture('occupied');occupied.scene={id:'scene',startedAt:at-1000,where:'港口',messages:[]};
 assert.equal(claimLifeTask([occupied],occupied,at,true,[],true),null);
});
test('full fenced response is accepted and authoritative terminal state wins over stale receipt',()=>{
 const x=prepare(),receipt=structuredClone(x.task),raw=response(x,[activity(at-hour)]);
 assert.equal(commitLifeTask(x.r,x.task,x.p,'\x60\x60\x60json\n'+raw+'\n\x60\x60\x60',at).length,1);
 assert.match(lifeTaskState([x.r],x.r,at,true,true,[receipt]),/已归档/);
 const y=prepare();assert.throws(()=>commitLifeTask(y.r,y.task,y.p,'prefix '+raw,at));
});

test('configurable global cap still preserves per-role rolling-day reservation',()=>{
 const a=fixture('a'),b=fixture('b'),c=fixture('c');
 const x=claimLifeTask([a,b,c],a,at,true)!;const y=claimLifeTask([a,b,c],b,at,true)!;
 assert.equal(lifeQuotaAvailable([x,y],c.id,at),false);assert.equal(lifeQuotaAvailable([x,y],c.id,at,4),true);
 assert.equal(lifeQuotaAvailable([x,y],a.id,at,16),false);
});
test('standalone catch-up uses shared timeline and cannot overwrite existing intervals',()=>{
 const r=fixture();const data=defaults();data.roles=[r];data.worldTimeZone='America/Los_Angeles';
 const task=claimLifeTask([r],r,at,true)!;const p=prepareLifeTask(r,data.user,task,data);
 assert.ok(p.timeline);const t=p.timeline!,gap=t.gaps.find(([a,b])=>b-a>=10)!;assert.ok(gap);
 const payload=JSON.stringify({requestId:task.id,roleId:r.id,life:[{id:'rest',from:gap[0],to:gap[0]+10,action:'rest'}]});
 const events=commitLifeTask(r,task,p,payload,at);assert.equal(events.length,1);assert.equal(events[0].lifeRecord?.version,3);
 assert.equal(collectRoleLife(r,at).events.length,1);assert.throws(()=>commitLifeTask(r,task,p,payload,at));
});
