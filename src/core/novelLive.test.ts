import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {compileNovelConversation} from './prompt';
import {createNativeState} from './nativePrompt/preset';
import {nativePreset} from './nativePrompt/nativePreset';
import {requestMessages} from './conversationPrompt';
import {NativeMacroResolver} from './nativePrompt/macros';
import {createNovelTasks,prepareNovelRegeneration,commitNovelReply,readNovelResponse} from './novelGeneration';
import {retractMessage} from './revisions';

const now=Date.parse('2026-10-31T16:00:00Z');
function fixture(){const data=defaults(),r=createRole('合成演员','','合成职业','克制','合成地点');data.roles=[r];data.selected=r.id;data.user.name='合成旅伴';data.preset=null;r.events=[];r.chats=[];r.diaries=[];r.profile='ACTOR_CANON';r.canonNotes='CANON_LIMIT';r.scene={id:'scene-a',where:'SCENE_PLACE',startedAt:now-5000,messages:[{id:'u',speaker:'me',text:'REAL_INPUT',at:now-1000}]};r.play={id:'play-a',title:'合成剧',world:'STAGE_WORLD',user:'STAGE_USER',char:'STAGE_ACTOR',startedAt:now-5000,messages:[{id:'p-u',speaker:'me',text:'STAGE_INPUT',at:now-1000}]};return {data,r};}
const response=(content:string,extra:Record<string,unknown>={})=>new Response(JSON.stringify({choices:[{message:{role:'assistant',content},finish_reason:'stop'}],...extra}));
test('novel tasks reject duplicates, edits, retractions, wrong roles, scene closure and late generations',()=>{
 const {r}=fixture();r.play=null;const tasks=createNovelTasks(),a=tasks.begin(r,'scene');assert.throws(()=>tasks.begin(r,'scene'));
 assert.equal(tasks.valid(a,r,r.id),true);assert.equal(tasks.valid(a,r,'other'),false);
 r.scene!.messages[0].text='changed';assert.equal(tasks.valid(a,r,r.id),false);tasks.finish(a);
 const b=tasks.begin(r,'scene');r.scene!.messages[0].status='retracted';assert.equal(tasks.valid(b,r,r.id),false);tasks.cancel(r.id);assert.equal(b.controller.signal.aborted,true);
 r.scene!.messages[0].status='active';const c=tasks.begin(r,'scene');tasks.cancel(r.id);const d=tasks.begin(r,'scene');assert.equal(tasks.valid(c,r,r.id),false);assert.equal(tasks.valid(d,r,r.id),true);r.scene=null;assert.equal(tasks.valid(d,r,r.id),false);
});
test('regeneration uses bounded history, preserves old replies until success, and rolls back on save failure',()=>{
 const {r}=fixture();r.play=null;const p=r.scene!;p.messages.push({id:'old',speaker:'char',text:'OLD_BODY',at:now,replyTo:'u'},{id:'later',speaker:'me',text:'FUTURE_ROUND',at:now+1000});
 const before=structuredClone(r),plan=prepareNovelRegeneration(r,'scene','old');assert.ok(plan);assert.ok(!JSON.stringify(plan.role.scene?.messages).includes('FUTURE_ROUND'));assert.deepEqual(r,before);
 const tasks=createNovelTasks(),task=tasks.begin(r,'scene'),item={id:'new',speaker:'char' as const,text:'NEW_BODY',at:now+2000,replyTo:'u'};
 assert.throws(()=>commitNovelReply(r,task,item,()=>false,plan),/保存/);assert.deepEqual(r,before);
 commitNovelReply(r,task,item,()=>true,plan);assert.equal(r.scene!.messages.find(m=>m.id==='old')!.status,'retracted');assert.equal(r.scene!.messages.findIndex(m=>m.id==='new'),2);assert.equal(r.scene!.messages.at(-1)!.id,'later');assert.ok(r.messageRevisions?.length);assert.ok(r.events.some(e=>e.detail==='NEW_BODY'));assert.ok(!r.events.some(e=>e.detail==='OLD_BODY'));
});
test('required Native dice macros are bounded, deterministic under test and never evaluate code',()=>{
 const resolver=new NativeMacroResolver({},()=>0.5);
 assert.equal(resolver.resolve('{{roll:1d10}}'),'6');assert.equal(resolver.resolve('{{roll:1d9999}}'),'5000');
 assert.throws(()=>resolver.resolve('{{roll:999999d999999}}'));assert.throws(()=>resolver.resolve('{{roll:process.exit()}}'));
});
test('historical regeneration records the real revision time while keeping the original turn time',()=>{
 const {r}=fixture();r.play=null;r.scene!.messages.push({id:'old',speaker:'char',text:'OLD',at:now,replyTo:'u'});
 const plan=prepareNovelRegeneration(r,'scene','old')!,tasks=createNovelTasks(),task=tasks.begin(r,'scene');
 commitNovelReply(r,task,{id:'new',speaker:'char',text:'NEW',at:now,replyTo:'u'},()=>true,plan,now+5000);
 assert.equal(r.messageRevisions?.at(-1)?.at,now+5000);assert.equal(r.scene!.messages.at(-1)?.at,now);
});
test('revoking a compiled episodic source or changing identity invalidates an outstanding meeting task',async()=>{
 const {data,r}=fixture();r.play=null;r.chats=[{id:'source',speaker:'me',text:'SOURCE_FACT',at:now-4000}];
 r.events=[{id:'event',kind:'chat',title:'真实发言',detail:'SOURCE_FACT',at:now-4000,messageId:'source',knownBy:[r.id]}];
 const tasks=createNovelTasks(),task=tasks.begin(r,'scene'),compiled=compileNovelConversation(data,r,'scene','SOURCE_FACT',{preset:nativePreset('meeting'),profile:createNativeState().profiles.meeting,nowTs:now});
 assert.ok(compiled.memorySources.some(s=>s.id==='event'));assert.equal(tasks.valid(task,r,r.id),true);
 retractMessage(r,'chat','source',now+1);assert.equal(tasks.valid(task,r,r.id),false);
 assert.throws(()=>commitNovelReply(r,task,{id:'late',speaker:'char',text:'STALE_RESULT',at:now+2},()=>true));
 for(const field of ['name','notes','userAlias','place']as const){const {r}=fixture();r.play=null;const registry=createNovelTasks(),t=registry.begin(r,'scene');r[field]='CHANGED';assert.equal(registry.valid(t,r,r.id),false,field);}
});
test('regenerated openings retain an absent parent and cannot supersede a later real reply',()=>{
 const {r}=fixture();r.play=null;r.scene!.messages=[{id:'opening',speaker:'char',text:'OPENING',at:now-3000},{id:'later-u',speaker:'me',text:'LATER',at:now-2000},{id:'later-r',speaker:'char',text:'LATER_REPLY',at:now-1000,replyTo:'later-u'}];
 const plan=prepareNovelRegeneration(r,'scene','opening')!,tasks=createNovelTasks(),task=tasks.begin(r,'scene');
 const lastInput=r.scene!.messages.filter(m=>m.speaker==='me').at(-1);
 const replyTo=plan?plan.sourceId:lastInput?.id;
 commitNovelReply(r,task,{id:'new-opening',speaker:'char',text:'NEW_OPENING',at:plan.targetAt,replyTo},()=>true,plan,now);
 const next=prepareNovelRegeneration(r,'scene','new-opening')!;assert.deepEqual(next.targetIds,['new-opening']);assert.equal(r.scene!.messages.find(m=>m.id==='later-r')?.status,undefined);
});
test('an existing utterance remains a single actual user turn with native archive context',async()=>{
 const {data,r}=fixture();r.events=[{id:'same-turn-event',kind:'scene',title:'当前发言',detail:'REAL_INPUT',at:now-1000,source:r.scene!.id,messageId:'u',speaker:'me',knownBy:[r.id]}];
 const result=compileNovelConversation(data,r,'scene','REAL_INPUT',{preset:nativePreset('meeting'),profile:createNativeState().profiles.meeting,nowTs:now});
 assert.equal(requestMessages(result).filter(m=>m.role==='user'&&m.content.includes('REAL_INPUT')).length,1);
});
