import test from 'node:test';import assert from 'node:assert/strict';import {createRole,defaults} from './defaults';import {buildGroundedDailyFootprints} from './footprints';import {toLocalDateKey} from './diary';import {monitorItemsForDisplay,newestMonitorFirst} from './monitorPresentation';
test('monitor prioritizes confirmed own life, not phone statistics or invented private thoughts',()=>{
 const r=createRole('合成角色','','守档者','自然','古城'),now=Date.now(),user=defaults().user;r.chats=[{id:'u',speaker:'me',text:'在吗',at:now-2000},{id:'c',speaker:'char',text:'嗯',at:now-1000}];r.events=[{id:'own',kind:'life',title:'整理',detail:'整理手头的笔记。',source:'manual',lifeEvidence:'confirmed',knownBy:[r.id],at:now-500}];const a=buildGroundedDailyFootprints(r,toLocalDateKey(now),now),before=JSON.stringify(r);const shown=monitorItemsForDisplay(r,user,a.items,now);assert.equal(shown.length,1);assert.equal(shown[0].summary,r.events[0].detail);assert.equal(shown[0].confirmed,true);assert.equal(shown[0].innerThought,undefined);assert.equal(JSON.stringify(r),before);
 r.events[0].status='retracted';assert.equal(monitorItemsForDisplay(r,user,a.items,now).length,0);
});
test('monitor rejects cached invented summaries, future/private sources, and unconfirmed routine projections',()=>{
 const r=createRole('合成角色','','职业','自然','地点'),user=defaults().user,now=Date.now();r.chats=[];r.events=[{id:'projection',kind:'life',title:'吃饭',detail:'推测',at:now-1000},{id:'secret',kind:'life',title:'私密',detail:'独有观察',lifeEvidence:'confirmed',source:'manual',at:now-500,knownBy:['another-role']},{id:'future',kind:'life',title:'未来',detail:'未发生',lifeEvidence:'confirmed',source:'manual',knownBy:[r.id],at:now+10000}];
 for(const id of ['projection','secret','future'])assert.equal(monitorItemsForDisplay(r,user,[{id:'cache',dateKey:toLocalDateKey(now),timestamp:now-1,title:'旧缓存',summary:'AI声称消费',category:'life',icon:'clock',timeLabel:'旧',sourceEventIds:[id],sourceMessageIds:[],origin:'ai_enriched'}],now).length,0);
});
test('monitor newest-first sorting uses numeric timestamps and stable ID ties without mutating archives',()=>{
 const rows=[{id:'b',timestamp:20},{id:'old',timestamp:3},{id:'a',timestamp:20}],before=JSON.stringify(rows);assert.deepEqual(newestMonitorFirst(rows).map(x=>x.id),['a','b','old']);assert.equal(JSON.stringify(rows),before);assert.deepEqual(newestMonitorFirst([{id:'old',at:9},{id:'new',at:100}]).map(x=>x.id),['new','old']);
});
test('edits preserve the current source index but do not resurrect superseded records or cached card text',()=>{
 const r=createRole('合成角色','','职业','自然','地点'),now=Date.now();r.chats=[{id:'u',speaker:'me',text:'当前有效文字',revisionCount:1,editedAt:now-1000,at:now-2000}];r.events=[{id:'old',kind:'chat',title:'旧',detail:'旧',at:now-2000,messageId:'u',status:'superseded'}];const a=buildGroundedDailyFootprints(r,toLocalDateKey(now),now);assert.ok(a.items[0].rawTranscript?.[0].text.includes('当前有效文字'));assert.equal(monitorItemsForDisplay(r,defaults().user,a.items,now).length,0);
});

test('new life timeline entries show concrete activity, place and scene without replacing evidence or older records',async()=>{
 const {prepareTimeline,applyTimeline}=await import('./worldTimeline');
 const {worldDay}=await import('./worldClock');
 const d=defaults(),r=createRole('合成角色','','钟表匠','谨慎','旧城'),zone='America/Los_Angeles';
 d.roles=[r];d.worldTimeZone=zone;r.events=[];r.chats=[];
 const day='2026-11-09',start=worldDay(day,zone).startMs,now=start+10*3600000;
 const activity='检修一只旧钟',scene='他摊开桌上的零件，用布擦去齿轮里的灰尘，仔细查看磨损的位置，顺手将小螺丝逐个放回托盘。';
 const prepared=prepareTimeline(d,r,now,'detail-test','chat')!;
 assert.match(prepared.instruction,/activity/);assert.match(prepared.instruction,/scene/);
 const result=applyTimeline(r,prepared.ticket,{requestId:'detail-test',roleId:r.id,life:[
  {id:'old',from:0,to:480,action:'sleep',where:'旧城的工作地点'},
  {id:'work',from:480,to:600,action:'work',where:'旧城的工作地点',activity,scene},
  {id:'future',from:620,to:660,action:'read',activity:'读书',scene:'未来活动不应显示。'},
 ]},now);
 assert.equal(result.accepted.size,3);const before=JSON.stringify(r);
 const shown=monitorItemsForDisplay(r,d.user,buildGroundedDailyFootprints(r,day,now,zone).items,now,zone);
 assert.deepEqual(shown.map(x=>[x.title,x.where,x.summary]),[[activity,'旧城的工作地点',scene],['睡觉','旧城的工作地点','我睡觉休息。']]);
 assert.equal(result.accepted.get('work')?.detail,'我做自己的日常工作。');
 assert.equal(JSON.stringify(r),before);
});
test('invalid optional narrative fields cannot replace the validated event, or introduce markup',async()=>{
 const {prepareTimeline,applyTimeline}=await import('./worldTimeline');
 const d=defaults(),r=createRole('合成角色','','职业','自然','旧城'),now=Date.parse('2026-11-09T18:00:00Z');d.roles=[r];d.worldTimeZone='UTC';r.events=[];r.chats=[];
 const t=prepareTimeline(d,r,now,'unsafe','chat')!.ticket;
 applyTimeline(r,t,{requestId:'unsafe',roleId:r.id,life:[{id:'invalid',from:0,to:480,action:'work',activity:'<img src=x>',scene:'超'.repeat(100)}]},now);
 const shown=monitorItemsForDisplay(r,d.user,buildGroundedDailyFootprints(r,'2026-11-09',now,'UTC').items,now,'UTC');
 assert.equal(shown[0].title,'工作');assert.equal(shown[0].summary,'我做自己的日常工作。');
});
