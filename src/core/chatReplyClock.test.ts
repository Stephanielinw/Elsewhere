import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {enqueueChat,prepareChatDue,claimChatBatch,chatTiming,setChatFocused,scheduledChatReplyAt} from './chatScheduler';
import {compileChatBatchPrompt} from './chatBatchPrompt';
import {claimMonitorTask,prepareMonitorSchedule,commitMonitorSchedule} from './monitorSchedule';
import {advanceTimeline,monitorScheduleContextAt} from './worldTimeline';
import {requestMessages} from './conversationPrompt';
const minute=60000,day=Date.parse('2026-12-30T08:00:00Z'),sent=day+900*minute,due=sent+24*minute,reopened=sent+60*minute;
function fixture(){
 const d=defaults(),r=createRole('合成角色','','记录员','自然','旧城');r.id='clock-role';r.chats=[];r.events=[];r.diaries=[];r.meetings=[];d.roles=[r];d.worldTimeZone='America/Los_Angeles';
 const at=sent-60*minute,task=claimMonitorTask(d,r,at,[],false)!,p=prepareMonitorSchedule(d,r,task,[]);
 const life=[{id:'pre',from:0,to:900,action:'rest',where:'住处',activity:'休息',scene:'在住处休息。'},
 {id:'right',from:900,to:930,action:'read',where:'旧城图书馆',activity:'阅读旧书',scene:'翻阅旧书。'},
 {id:'later',from:930,to:1440,action:'work',where:'未来工作间',activity:'整理新案卷',scene:'整理新案卷。'}];
 commitMonitorSchedule(d,r,task,p,JSON.stringify({requestId:task.id,roleId:r.id,life}),at);
 r.chats.push({id:'u',speaker:'me',text:'现在在做什么？',at:sent});enqueueChat(r,'u',sent);chatTiming(r).replyDueAt=due;chatTiming(r).paceActivityKey='idle:previous';
 return {d,r};
}
test('late claim uses original reply time, never before source revisions or after real dispatch',()=>{
 const {r}=fixture();const b=claimChatBatch(r,reopened,true)!;assert.equal(scheduledChatReplyAt(b,reopened),due);
 assert.equal(scheduledChatReplyAt({...b,sources:b.sources.map(m=>({...m,editedAt:due+minute}))},reopened),due+minute);
 assert.equal(scheduledChatReplyAt({...b,replyDueAt:reopened+minute},reopened),reopened);
});
test('late SMS sees the scheduled historical slot and no later activity even after advancing the schedule',()=>{
 const {d,r}=fixture();advanceTimeline(r,reopened,true);
 // A later message/diary cannot be used in the historical reply.
 r.chats.push({id:'future',speaker:'me',text:'FUTURE_MESSAGE_SECRET',at:reopened});r.diaries.push({id:'future-diary',speaker:'char',source:'manual',text:'FUTURE_DIARY_SECRET',at:reopened});
 const b=claimChatBatch(r,reopened,true)!,before=JSON.stringify(r);
 const wire=JSON.stringify(requestMessages(compileChatBatchPrompt(d,r,b,due)));
 assert.match(wire,/旧城图书馆/);assert.match(wire,/阅读旧书/);
 assert.ok(!wire.includes('未来工作间'));assert.ok(!wire.includes('FUTURE_MESSAGE_SECRET'));assert.ok(!wire.includes('FUTURE_DIARY_SECRET'));assert.equal(JSON.stringify(r),before);
});
test('pending schedule available when due, even if the monitor is only advanced on reopening; absent or future-created schedule is not invented',()=>{
 const {r}=fixture();const initial=monitorScheduleContextAt(r,due);assert.match(initial,/阅读旧书/);assert.match(initial,/日程/);
 r.lifeTasks=[];assert.equal(monitorScheduleContextAt(r,due),'');
 const future=fixture().r;for(const e of future.events)if(e.lifeRecord?.timeline)e.lifeRecord.timeline.generatedAt=reopened;assert.equal(monitorScheduleContextAt(future,due),'');
});
