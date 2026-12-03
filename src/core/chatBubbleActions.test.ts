import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole} from './defaults';
import {forgetChatMessagePermanently,prepareRegenerateReply,retractOwnChatMessage} from './revisions';

const at=Date.parse('2026-11-22T05:00:00Z');
function roleFixture(){
 const r=createRole('合成警员','','巡警','稳重','现代都市');
 r.id='only-role';r.chats=[
  {id:'lin-1',speaker:'me',text:'我今天来见你。',at:at-40000},
  {id:'ai-1',speaker:'char',text:'第一条回复。',at:at-30000,replyTurnId:'reply-one',replyTo:'lin-1',replySourceIds:['lin-1']},
  {id:'ai-2',speaker:'char',text:'第二条回复。',at:at-29999,replyTurnId:'reply-one',replyTo:'lin-1',replySourceIds:['lin-1']},
  {id:'lin-2',speaker:'me',text:'引用你之前的发言',at:at-20000,
   quote:{id:'ai-1',speaker:'char',text:'第一条回复。',at:at-30000}},
 ];
 r.events=[{id:'event-lin-1',kind:'chat',title:'消息',detail:'我今天来见你。',at:at-40000,messageId:'lin-1',knownBy:[r.id]}];
 r.diaries=[];
 return r;
}
test('only the owner may retract phone messages; AI messages cannot be recalled',()=>{
 const r=roleFixture(),before=JSON.stringify(r);
 const denied=retractOwnChatMessage(r,'chat','ai-1',at);
 assert.equal(denied.ok,false);
 assert.match(denied.reason||'',/只能撤回自己/);
 assert.equal(JSON.stringify(r),before);
 const recalled=retractOwnChatMessage(r,'chat','lin-2',at);
 assert.equal(recalled.ok,true);
 assert.equal(r.chats.find(m=>m.id==='lin-2')?.status,'retracted');
});
test('all bubbles of one AI replyTurnId are superseded together',()=>{
 const r=roleFixture(),result=prepareRegenerateReply(r,'chat','ai-2',at);
 assert.equal(result.ok,true);
 assert.deepEqual(new Set(result.supersededMessageIds),new Set(['ai-1','ai-2']));
 assert.equal(r.chats.find(m=>m.id==='ai-1')?.status,'retracted');
 assert.equal(r.chats.find(m=>m.id==='ai-2')?.status,'retracted');
 assert.equal(r.chats.find(m=>m.id==='lin-2')?.status,undefined);
});
test('permanent deletion removes source, linked event, revision and active quote snapshot',()=>{
 const r=roleFixture();
 const old=r.chats.find(m=>m.id==='ai-1')!;
 const result=forgetChatMessagePermanently(r,'ai-1',at);
 assert.equal(result.ok,true);
 assert.ok(!r.chats.some(m=>m.id==='ai-1'));
 assert.equal(r.chats.find(m=>m.id==='lin-2')?.quote,null);
 assert.equal(r.chats.find(m=>m.id==='ai-2')?.status,undefined);
 assert.equal(result.reason,undefined);
 assert.equal(forgetChatMessagePermanently(r,'ai-1',at).ok,false);
 assert.ok(!r.chats.includes(old));
});
test('permanently deleting user text invalidates source-linked AI replies and facts',()=>{
 const r=roleFixture();
 const result=forgetChatMessagePermanently(r,'lin-1',at);
 assert.equal(result.ok,true);
 assert.ok(!r.chats.some(m=>m.id==='lin-1'));
 assert.equal(r.chats.find(m=>m.id==='ai-1')?.status,'retracted');
 assert.equal(r.chats.find(m=>m.id==='ai-2')?.status,'retracted');
 assert.ok(!r.events.some(e=>e.messageId==='lin-1'));
 assert.ok(!(r.messageRevisions||[]).some(v=>v.targetMessageId==='lin-1'));
 assert.ok(!(r.memory?.records||[]).some(v=>v.source?.id==='lin-1'));
});

test('reroll does not consume a nearby separate turn or its queued bubble and event',()=>{
 const r=roleFixture();
 const first=r.chats[1],second=r.chats[2];
 const proactive={id:'ai-next',speaker:'char' as const,text:'之后单独发的一条。',at:at-29000,replyTurnId:'proactive'};
 const sameSourceDifferentTurn={id:'ai-older',speaker:'char' as const,text:'同一来源的另一轮。',at:at-29500,replyTurnId:'separate',replyTo:'lin-1'};
 r.chats.splice(3,0,sameSourceDifferentTurn,proactive);
 r.events.push({id:'other-event',kind:'chat',title:'另一次',detail:proactive.text,at:proactive.at,messageId:proactive.id,knownBy:[r.id]});
 r.pendingReplies=[
  {id:'pending-one',replyTurnId:'reply-one',replyTo:'lin-1',bubbles:['本轮待显示'],dueAt:at+1,sources:[]},
  {id:'pending-separate',replyTurnId:'separate',replyTo:'lin-1',bubbles:['另一轮'],dueAt:at+2,sources:[]}
 ];
 const out=prepareRegenerateReply(r,'chat',second.id,at);
 assert.deepEqual(out.supersededMessageIds,[first.id,second.id]);
 assert.notEqual(r.events.find(e=>e.id==='other-event')?.status,'superseded');
 assert.deepEqual(r.pendingReplies.map(p=>p.id),['pending-separate']);
 assert.deepEqual(r.chats.filter(m=>m.speaker==='char'&&m.status!=='retracted').map(m=>m.id),['ai-older','ai-next']);
});

test('a legacy unlinked opening never sweeps up the following proactive message',()=>{
 const r=roleFixture();
 r.chats=[
  {id:'opening',speaker:'char',text:'你好。',at:at-1000},
  {id:'later',speaker:'char',text:'我到了。',at:at-100,replyTurnId:'later-turn',proactive:true},
 ];
 const out=prepareRegenerateReply(r,'chat','opening',at);
 assert.deepEqual(out.supersededMessageIds,['opening']);
 assert.equal(r.chats[1].status,undefined);
});

test('a changed turn after request dispatch refuses to retract any bubbles',()=>{
 const r=roleFixture();
 r.chats.splice(3,0,{id:'ai-3',speaker:'char',text:'等待期间确实到了同轮第三条。',at:at-29998,replyTurnId:'reply-one',replyTo:'lin-1'});
 const before=JSON.stringify(r);
 assert.equal(prepareRegenerateReply(r,'chat','ai-2',at,['ai-1','ai-2']).ok,false);
 assert.equal(JSON.stringify(r),before);
});
