import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,createRole} from './defaults';
import {monitorWindow,claimMonitorTask,monitorTaskFor,prepareMonitorSchedule,commitMonitorSchedule} from './monitorSchedule';
import {advanceTimeline,timelineState} from './worldTimeline';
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
test('a full schedule advances without new requests and never claims all earlier plans as real',()=>{
 const {data,r}=setup(),at=start+12*hour;
 const task=claimMonitorTask(data,r,at,[],false)!;
 const prepared=prepareMonitorSchedule(data,r,task,[]);
 const life=[{id:'a',from:0,to:360,action:'sleep',where:'旧城',activity:'睡觉',scene:'在家休息。'},{id:'b',from:360,to:720,action:'work',where:'旧城',activity:'修表',scene:'修理手头的旧钟。'},{id:'c',from:720,to:900,action:'eat',where:'旧城',activity:'午餐',scene:'吃午餐。'},{id:'d',from:900,to:1020,action:'read',where:'旧城',activity:'读书',scene:'读修表手册。'},{id:'e',from:1020,to:1200,action:'work',where:'旧城',activity:'整理',scene:'整理工具。'},{id:'f',from:1200,to:1440,action:'rest',where:'旧城',activity:'休息',scene:'回到独处的时间。'}];
 commitMonitorSchedule(data,r,task,prepared,JSON.stringify({requestId:task.id,roleId:r.id,life}),at);
 assert.equal(task.status,'completed');assert.equal(r.events.filter(e=>e.lifeRecord?.timeline?.state==='pending').length,3);
 assert.equal(r.events[0].lifeEvidence,undefined);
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
