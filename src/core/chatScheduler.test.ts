import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole} from './defaults';
import {enqueueChat,prepareChatDue,claimChatBatch,completeChatBatch,failChatBatch,recoverChatTiming,retryChatTiming,chatBatchValid,chatTiming,setChatFocused} from './chatScheduler';
import {editMessage,retractMessage} from './revisions';
const fixture=()=>{const r=createRole('合成角色','A','职业','自然','地点');r.chats=[];r.events=[];return r;};
function send(r:ReturnType<typeof fixture>,id:string,at:number){r.chats.push({id,speaker:'me',text:id,at,status:'active'});enqueueChat(r,id,at);}

test('hot mode dispatches at the silence boundary without invoking the natural-delay callback',()=>{
 const r=fixture();setChatFocused(r,true);send(r,'A',0);send(r,'B',35000);let calls=0;
 prepareChatDue(r,94999,()=>{calls++;return 999999;});assert.equal(claimChatBatch(r,94999,true),null);
 prepareChatDue(r,95000,()=>{calls++;return 999999;});assert.deepEqual(claimChatBatch(r,95000,true)?.sources.map(m=>m.id),['A','B']);assert.equal(calls,0);
});
test('switching modes reevaluates pending deadlines without changing the in-flight batch or losing inputs',()=>{
 const r=fixture();send(r,'A',0);prepareChatDue(r,60000,()=>200000);setChatFocused(r,true);prepareChatDue(r,70000,()=>99999);
 const batch=claimChatBatch(r,70000,true)!;assert.ok(batch);send(r,'B',71000);setChatFocused(r,false);prepareChatDue(r,131000,()=>10000);
 assert.equal(chatTiming(r).replyDueAt,141000);assert.equal(claimChatBatch(r,141000,true),null);assert.equal(chatBatchValid(r,batch),true);completeChatBatch(r,batch);
 assert.deepEqual(claimChatBatch(r,141000,true)?.sources.map(m=>m.id),['B']);
});

test('60 second quiet period restarts for every message; duplicate enqueues do not duplicate a batch',()=>{
 const r=fixture();for(let i=0;i<5;i++)send(r,'m'+i,i*10000);
 assert.equal(prepareChatDue(r,99999,()=>5000),false);assert.equal(chatTiming(r).replyDueAt,undefined);
 prepareChatDue(r,100000,()=>5000);assert.equal(chatTiming(r).replyDueAt,105000);
 enqueueChat(r,'m4',40000);assert.equal(claimChatBatch(r,104999,true),null);
 const batch=claimChatBatch(r,105000,true);assert.ok(batch);assert.deepEqual(batch.sources.map(m=>m.id),['m0','m1','m2','m3','m4']);assert.equal(claimChatBatch(r,105000,true),null);
});
test('new messages retain the scheduled deadline and extend it only beyond their quiet period',()=>{
 const r=fixture();send(r,'A',0);send(r,'B',40000);prepareChatDue(r,100000,()=>200000);assert.equal(chatTiming(r).replyDueAt,300000);
 send(r,'C',180000);assert.equal(claimChatBatch(r,240000,true),null);assert.equal(chatTiming(r).replyDueAt,300000);
 send(r,'D',290000);assert.equal(claimChatBatch(r,300000,true),null);
 assert.deepEqual(claimChatBatch(r,350000,true)?.sources.map(m=>m.id),['A','B','C','D']);
});
test('messages during a request form the next batch and valid completion consumes only its own sources',()=>{
 const r=fixture();send(r,'A',0);prepareChatDue(r,60000,()=>0);const a=claimChatBatch(r,60000,true)!;
 send(r,'B',61000);assert.equal(claimChatBatch(r,122000,true),null);assert.equal(completeChatBatch(r,a),true);
 prepareChatDue(r,122000,()=>0);assert.deepEqual(claimChatBatch(r,122000,true)?.sources.map(m=>m.id),['B']);assert.equal(completeChatBatch(r,a),false);
});
test('missing API and failed responses keep messages; retry and reload never silently duplicate an interrupted generation',()=>{
 const r=fixture();send(r,'A',0);prepareChatDue(r,60000,()=>0);assert.equal(claimChatBatch(r,60000,false),null);assert.deepEqual(chatTiming(r).pending,['A']);
 const batch=claimChatBatch(r,60000,true)!;failChatBatch(r,batch,'失败');assert.equal(claimChatBatch(r,70000,true),null);
 retryChatTiming(r);const retried=claimChatBatch(r,70000,true)!;assert.ok(retried);assert.notEqual(retried.id,batch.id);
 const restored=JSON.parse(JSON.stringify(r));recoverChatTiming(restored);assert.deepEqual(chatTiming(restored).pending,['A']);assert.equal(claimChatBatch(restored,90000,true),null);
 retryChatTiming(restored);assert.ok(claimChatBatch(restored,90000,true));
});
test('edits, retractions and scene changes invalidate late results without accepting other roles',()=>{
 for(const change of ['edit','retract','scene']){const r=fixture();send(r,'A',0);prepareChatDue(r,60000,()=>0);const batch=claimChatBatch(r,60000,true)!;
 if(change==='edit')editMessage(r,'chat','A','changed',61000);if(change==='retract')retractMessage(r,'chat','A',61000);if(change==='scene')r.scene={id:'scene',startedAt:61000,where:'地点',messages:[]};
 assert.equal(chatBatchValid(r,batch),false,change);assert.equal(completeChatBatch(r,batch),false,change);
 }
});

import {buildChatBatchMessages,readChatResponse} from './chatBatchPrompt';
import {defaults} from './defaults';
test('batch Prompt preserves ID, true timestamp, order and quote per message, excluding next-batch text',()=>{
 const data=defaults(),r=fixture();data.roles=[r];r.chats.push({id:'ref',speaker:'char',text:'引用原文',at:500});send(r,'first',1000);send(r,'second',2000);r.chats.at(-1)!.quote={id:'ref',speaker:'char',text:'引用原文',at:500};prepareChatDue(r,62000,()=>0);const batch=claimChatBatch(r,62000,true)!;
 send(r,'next-batch',63000);const messages=buildChatBatchMessages(data,r,batch,64000),text=JSON.stringify(messages);
 assert.ok(!text.includes('next-batch'));const users=messages.filter(m=>m.role==='user');assert.equal(users.length,2);
 assert.ok(users[0].content.includes('first')&&users[0].content.includes('1970-01-01T00:00:01.000Z'));assert.ok(users[1].content.includes('second')&&users[1].content.includes('1970-01-01T00:00:02.000Z')&&users[1].content.includes('引用原文'));
 assert.equal(messages.at(-1)?.role,'user');
});
test('chat response failures never masquerade as successful text',async()=>{
 const good={choices:[{message:{role:'assistant',content:'  真实正文  '},finish_reason:'stop'}]};assert.equal(await readChatResponse(new Response(JSON.stringify(good))),'真实正文');
 for(const body of [{error:{message:'private'}},{choices:[{message:{role:'error',content:'technical error'},finish_reason:'stop'}]},{choices:[{message:{role:'assistant',content:'',reasoning_content:'only thinking'},finish_reason:'stop'}]},{choices:[{message:{role:'assistant',content:'partial'},finish_reason:'length'}]}])await assert.rejects(readChatResponse(new Response(JSON.stringify(body))));
 await assert.rejects(readChatResponse(new Response('broken')));await assert.rejects(readChatResponse(new Response('{}',{status:503})));
});

test('retracting one aggregated source invalidates generated bubbles and their events but preserves revision evidence',()=>{
 const r=fixture();send(r,'A',0);send(r,'B',1000);r.chats.push({id:'reply',speaker:'char',text:'已作废的答复',at:2,replyTo:'B',replySourceIds:['A','B'],replyTurnId:'turn',status:'active'});r.events.push({id:'event',kind:'chat',title:'角色说过',detail:'已作废的答复',at:2,messageId:'reply',status:'active'});
 r.pendingReplies=[{id:'outbox',replyTo:'B',replyTurnId:'turn',bubbles:['迟到气泡'],dueAt:999999,sources:structuredClone(r.chats.filter(m=>m.speaker==='me'))}];
 retractMessage(r,'chat','A',3000);assert.equal(r.chats.find(m=>m.id==='reply')?.status,'retracted');assert.equal(r.events[0].status,'superseded');assert.equal(r.pendingReplies.length,0);assert.ok(r.messageRevisions?.some(rev=>rev.targetMessageId==='reply'));
});

test('restored and edited source IDs are always sent in their original timestamp order',()=>{
 const r=fixture();r.chats=[{id:'A',speaker:'me',text:'A',at:1},{id:'B',speaker:'me',text:'B',at:2}];enqueueChat(r,'B',2);enqueueChat(r,'A',3);prepareChatDue(r,60003,()=>0);assert.deepEqual(claimChatBatch(r,60003,true)?.sources.map(m=>m.id),['A','B']);
});
test('focused setting changes no compiled character instructions or batch content',()=>{
 const data=defaults(),r=fixture();send(r,'A',1000);prepareChatDue(r,61000,()=>0);const batch=claimChatBatch(r,61000,true)!;
 const normal=buildChatBatchMessages(data,r,batch,61000);chatTiming(r).focused=true;assert.deepEqual(buildChatBatchMessages(data,r,batch,61000),normal);
});

test('failed in-flight batch merges later messages without losing their silence deadline',()=>{
 const r=fixture();send(r,'A',0);prepareChatDue(r,60000,()=>0);const batch=claimChatBatch(r,60000,true)!;send(r,'B',65000);failChatBatch(r,batch,'失败');retryChatTiming(r);
 assert.equal(claimChatBatch(r,124999,true),null);assert.deepEqual(claimChatBatch(r,125000,true)?.sources.map(m=>m.id),['A','B']);
});
test('wrong-role and retracted records never join pending batches',()=>{
 const r=fixture();r.chats=[{id:'char',speaker:'char',text:'角色记录',at:0},{id:'gone',speaker:'me',text:'撤回记录',at:0,status:'retracted'}];enqueueChat(r,'char',0);enqueueChat(r,'gone',0);assert.deepEqual(chatTiming(r).pending,[]);prepareChatDue(r,70000,()=>0);assert.equal(claimChatBatch(r,70000,true),null);
});

import {buildPhoneRegeneration} from './chatBatchPrompt';
test('explicit chat regeneration preserves old records until success and bounds historical/opening context',()=>{
 const data=defaults(),r=fixture();r.chats=[{id:'opening',speaker:'char',text:'旧开场',at:1},{id:'u',speaker:'me',text:'过去的问题',at:2},{id:'c',speaker:'char',text:'过去的答案',at:3,replyTo:'u'},{id:'future',speaker:'me',text:'FUTURE_SECRET',at:4}];r.events=[{id:'f',kind:'chat',title:'之后',detail:'FUTURE_SECRET',at:4}];const before=JSON.stringify(r);
 const history=buildPhoneRegeneration(data,r,'c',10);assert.ok(history);assert.ok(!JSON.stringify(history.messages).includes('FUTURE_SECRET'));assert.deepEqual(history.sourceIds,['u']);assert.equal(JSON.stringify(r),before);
 const opening=buildPhoneRegeneration(data,r,'opening',10);assert.ok(opening);assert.ok(JSON.stringify(opening.messages).includes('第一条手机消息'));assert.ok(!JSON.stringify(opening.messages).includes('FUTURE_SECRET'));assert.equal(JSON.stringify(r),before);
});

test('scene choice follows one quiet period and immediate entry consumes that same round',async()=>{
 const {setChatScene}=await import('./chatScheduler');
 const r=fixture();send(r,'first',1000);
 assert.equal(setChatScene(r,2000),true);
 const deadline=chatTiming(r).quietUntil;
 assert.equal(setChatScene(r,3000),true);
 assert.equal(setChatScene(r,4000),true);
 assert.equal(chatTiming(r).quietUntil,deadline);
 send(r,'second',5000);
 assert.equal(setChatScene(r,65000),false);
 assert.equal(claimChatBatch(r,64999,true),null);
 const batch=claimChatBatch(r,10000,true,true)!;
 assert.equal(batch.entry,'immediate');
 assert.deepEqual(batch.sources.map(m=>m.id),['first','second']);
 assert.equal(completeChatBatch(r,batch),true);
 assert.equal(claimChatBatch(r,70000,true),null);
 send(r,'next',72000);prepareChatDue(r,132000,()=>30000);
 assert.equal(claimChatBatch(r,132000,true),null);
 assert.equal(claimChatBatch(r,162000,true)?.entry,undefined);
});

test('a scheduled scene uses the original cutoff and a recovered preflight is known unsent',async()=>{
 const {setChatScene}=await import('./chatScheduler');
 const r=fixture();send(r,'one',1000);setChatScene(r,2000);
 prepareChatDue(r,61000,()=>{throw Error('scene does not use the phone wait');});
 const batch=claimChatBatch(r,61000,true)!;
 assert.equal(batch.entry,'scheduled');
 const restored=structuredClone(r);recoverChatTiming(restored);
 assert.match(chatTiming(restored).error||'',/尚未发送/);
 assert.equal(claimChatBatch(restored,90000,true),null);
 retryChatTiming(restored);
 assert.equal(claimChatBatch(restored,90000,true)?.roundId,batch.roundId);
});

import {paceDelay,activityKind} from './chatPace';
import {refreshChatPace} from './chatScheduler';
test('ALIGN-11: idle/work ranges, sleep end and hot override without duplicate claim',()=>{
 const r=fixture(),at=100000;send(r,'one',at);const quiet=at+60000;
 const idle={kind:'idle' as const,key:'idle',until:0},work={kind:'work' as const,key:'work',until:0},sleep={kind:'sleep' as const,key:'sleep',until:at+3600000};
 const i=paceDelay(r,quiet,quiet,idle).dueAt-at,w=paceDelay(r,quiet,quiet,work).dueAt-at;
 assert.ok(i>=60000&&i<=20*60000);assert.ok(w>=20*60000&&w<=90*60000);
 assert.equal(paceDelay(r,quiet,quiet,sleep).dueAt,sleep.until+60000);
 assert.equal(activityKind('driving'),'occupied');
 prepareChatDue(r,quiet,()=>0);refreshChatPace(r,quiet,(a,t)=>paceDelay(r,a,t,work));
 assert.equal(claimChatBatch(r,quiet,true),null);
 const before=chatTiming(r).replyDueAt;
 refreshChatPace(r,quiet+1000,(a,t)=>paceDelay(r,a,t,work));assert.equal(chatTiming(r).replyDueAt,before);
 setChatFocused(r,true);prepareChatDue(r,quiet+1000,()=>0);
 assert.ok(claimChatBatch(r,quiet+1000,true));assert.equal(claimChatBatch(r,quiet+1000,true),null);
});

test('ALIGN-11: pending schedule persists before quiet time and release never adds a second wait',()=>{
 const r=fixture(),start=100000;send(r,'u',start);
 const end=start+3600000,quiet=start+60000;
 refreshChatPace(r,start,(a)=>({key:'sleep:s',dueAt:end+60000}));
 assert.equal(chatTiming(r).replyDueAt,end+60000);
 const copy=structuredClone(r);
 prepareChatDue(copy,end+60000,()=>999999);
 refreshChatPace(copy,end+60000,a=>({key:'unknown',dueAt:a+600000}));
 assert.equal(chatTiming(copy).replyDueAt,end+60000);
 assert.ok(claimChatBatch(copy,end+60000,true));
});

test('ALIGN-22: a transient phone failure waits on the current page and can recover once on reopening',()=>{
 const r=fixture();setChatFocused(r,true);send(r,'A',0);prepareChatDue(r,60000,()=>0);
 const original=claimChatBatch(r,60000,true)!;
 failChatBatch(r,original,'模拟超时',{notBefore:80000});
 assert.equal(claimChatBatch(r,100000,true),null);
 const reopened=structuredClone(r);recoverChatTiming(reopened,true);
 assert.equal(claimChatBatch(reopened,79999,true),null);
 const recovered=claimChatBatch(reopened,80000,true)!;
 assert.deepEqual(recovered.sources.map(x=>x.id),['A']);
 assert.notEqual(recovered.id,original.id);assert.equal(completeChatBatch(reopened,original),false);
 failChatBatch(reopened,recovered,'仍超时',{});
 recoverChatTiming(reopened,true);
 assert.equal(claimChatBatch(reopened,100000,true),null);
 assert.deepEqual(chatTiming(reopened).pending,['A']);
 retryChatTiming(reopened);assert.ok(claimChatBatch(reopened,100000,true));
});

test('ALIGN-22: reopening rescues an interrupted ordinary batch, not a known hard failure or a scene',()=>{
 const r=fixture();send(r,'A',0);prepareChatDue(r,60000,()=>0);const first=claimChatBatch(r,60000,true)!;
 const hard=structuredClone(r);failChatBatch(hard,first,'配置错误');recoverChatTiming(hard,true);
 assert.equal(claimChatBatch(hard,100000,true),null);
 const scene=structuredClone(r);scene.chatTiming!.inFlight!.entry='scheduled';recoverChatTiming(scene,true);
 assert.equal(claimChatBatch(scene,100000,true),null);
 const role=structuredClone(r);recoverChatTiming(role,true);
 const next=claimChatBatch(role,100000,true)!;assert.equal(next.sources[0].id,'A');assert.equal(completeChatBatch(role,first),false);
 const secondReopen=structuredClone(role);recoverChatTiming(secondReopen,true);
 assert.equal(claimChatBatch(secondReopen,100000,true),null);
});

test('ALIGN-22: only retryable transport failures are eligible, respecting provider Retry-After',async()=>{
 const {phoneReopenRecovery}=await import('./chatBatchPrompt');
 assert.equal(phoneReopenRecovery(new TypeError('fetch failed'),false,1000),undefined);
 assert.deepEqual(phoneReopenRecovery(new TypeError('fetch failed'),true,1000),{});
 assert.deepEqual(phoneReopenRecovery(new DOMException('timeout','TimeoutError'),true,1000),{});
 assert.equal(phoneReopenRecovery(new DOMException('stop','AbortError'),true,1000),undefined);
 const error=async(status:number,after='')=>readChatResponse(new Response('{}',{status,headers:{'Retry-After':after}})).catch(e=>e);
 assert.deepEqual(phoneReopenRecovery(await error(429,'60'),true,1000),{notBefore:61000});
 assert.deepEqual(phoneReopenRecovery(await error(503),true,1000),{});
 assert.equal(phoneReopenRecovery(await error(401),true,1000),undefined);
 assert.equal(phoneReopenRecovery(new Error('回复格式无效'),true,1000),undefined);
});

test('ALIGN-22: a persisted response or invalid source is never automatically dispatched again',()=>{
 const r=fixture();setChatFocused(r,true);send(r,'A',0);prepareChatDue(r,60000,()=>0);
 const claimed=claimChatBatch(r,60000,true)!;
 const saved=structuredClone(r);
 saved.pendingReplies=[{id:'already-saved',chatBatchId:claimed.id,replyTo:'A',bubbles:['已有回复'],dueAt:70000,sources:claimed.sources}];
 recoverChatTiming(saved,true);
 assert.equal(claimChatBatch(saved,100000,true),null);assert.equal(saved.pendingReplies.length,1);
 r.chats[0].text='已修改';recoverChatTiming(r,true);
 assert.equal(claimChatBatch(r,100000,true),null);
});

test('ALIGN-22: new writer or history navigation does not replay an ambiguous already-dispatched request',()=>{
 const r=fixture();setChatFocused(r,true);send(r,'A',0);prepareChatDue(r,60000,()=>0);
 const first=claimChatBatch(r,60000,true)!;
 const newWriter=structuredClone(r);recoverChatTiming(newWriter,true,false);
 assert.deepEqual(chatTiming(newWriter).pending,['A']);
 assert.equal(claimChatBatch(newWriter,100000,true),null);
 const changed=structuredClone(r);changed.chatTiming!.generation++;
 recoverChatTiming(changed,true,true);
 assert.equal(claimChatBatch(changed,100000,true),null);
 const failed=structuredClone(r);failChatBatch(failed,first,'已确认的网络错误',{});
 recoverChatTiming(failed,true,false);
 assert.ok(claimChatBatch(failed,100000,true),'fresh page can retry a confirmed transient error');
});

import {reviseChatTiming} from './chatScheduler';
import {forgetChatMessagePermanently} from './revisions';

for(const stage of ['waiting','generating','delivering'] as const){
 for(const action of ['edit','delete','recall'] as const){
  test('revision preserves unanswered batch: '+stage+' / '+action,()=>{
   const r=fixture();setChatFocused(r,true);
   for(let i=1;i<=4;i++)send(r,'m'+i,i*1000);
   prepareChatDue(r,64000,()=>0);
   const old=stage==='waiting'?null:claimChatBatch(r,64000,true)!;
   if(stage==='delivering'){
    assert.ok(completeChatBatch(r,old!));
    r.pendingReplies=[{id:'old1',replyTo:'m4',replyTurnId:'turn',sources:old!.sources,bubbles:['stale 1'],dueAt:70000,chatBatchId:old!.id},{id:'old2',replyTo:'m4',replyTurnId:'turn',sources:old!.sources,bubbles:['stale 2'],dueAt:71000,chatBatchId:old!.id}];
   }
   const previous=structuredClone(r.pendingReplies);
   if(action==='edit')assert.ok(editMessage(r,'chat','m2','corrected',65000).ok);
   else if(action==='delete')assert.ok(forgetChatMessagePermanently(r,'m2',65000).ok);
   else assert.ok(retractMessage(r,'chat','m2',65000).ok);
   reviseChatTiming(r,65000,'m2',previous);
   prepareChatDue(r,125000,()=>0);
   const next=claimChatBatch(r,125000,true);
   assert.deepEqual(next?.sources.map(m=>m.text),action==='edit'?['m1','corrected','m3','m4']:['m1','m3','m4']);
   assert.equal(r.pendingReplies?.length||0,0);
   if(old)assert.equal(completeChatBatch(r,old),false);
   assert.ok(completeChatBatch(r,next!));
   assert.equal(claimChatBatch(r,200000,true),null);
  });
 }
}
test('revision merges surviving interrupted messages with newly queued messages once',()=>{
 const r=fixture();setChatFocused(r,true);send(r,'A',1000);send(r,'B',2000);
 prepareChatDue(r,62000,()=>0);const old=claimChatBatch(r,62000,true)!;send(r,'C',63000);
 editMessage(r,'chat','A','corrected',64000);reviseChatTiming(r,64000,'A');
 prepareChatDue(r,124000,()=>0);const next=claimChatBatch(r,124000,true);
 assert.deepEqual(next?.sources.map(m=>m.text),['corrected','B','C']);assert.equal(completeChatBatch(r,old),false);
});
test('revision of answered old history does not invent a new reply; deleting every pending message cancels the round',()=>{
 const r=fixture();send(r,'A',1000);prepareChatDue(r,61000,()=>0);const old=claimChatBatch(r,61000,true)!;completeChatBatch(r,old);
 r.chats.push({id:'reply',speaker:'char',text:'old answer',at:61001,replyTo:'A',replySourceIds:['A']});
 editMessage(r,'chat','A','corrected',62000);reviseChatTiming(r,62000,'A');
 prepareChatDue(r,200000,()=>0);assert.equal(claimChatBatch(r,200000,true),null);
 send(r,'B',210000);forgetChatMessagePermanently(r,'B',211000);reviseChatTiming(r,211000,'B');
 prepareChatDue(r,300000,()=>0);assert.equal(claimChatBatch(r,300000,true),null);
});

test('an overdue scheduled SMS does not get a new deadline when the role activity changes on reopening',()=>{
 const r=fixture(),at=Date.parse('2026-12-30T23:00:00Z'),due=at+24*60000,reopen=at+60*60000;
 send(r,'A',at);chatTiming(r).replyDueAt=due;chatTiming(r).paceActivityKey='idle:old';
 assert.equal(refreshChatPace(r,reopen,()=>({key:'work:new',dueAt:reopen+60*60000})),false);
 const batch=claimChatBatch(r,reopen,true);assert.ok(batch);assert.equal(batch.replyDueAt,due);
});
