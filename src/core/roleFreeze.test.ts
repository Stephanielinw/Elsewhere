import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {validateStoredWorld} from './storageSession';
import {scheduleFreeze,cancelFreezeSchedule,enterFreeze,leaveFreeze,applyFreezeDeadline,roleFrozen,freezeRevision,freezeRequestCurrent,claimFreezeFarewell,recordFreezeFarewell,reconnectInstruction,recordReconnect,freezeOverlaps,freezeResumeFloor,freezePrompt,recordFreezeContext} from './roleFreeze';
import {enqueueChat,claimChatBatch,chatBatchValid,prepareChatDue} from './chatScheduler';
import {claimProactive} from './proactiveChat';
const start=Date.parse('2026-12-01T16:00:00Z'),minute=60000;
const role=()=>createRole('Synthetic','','','','');
test('isolated freeze preserves history, clears pending work and rejects old generation',()=>{
 const r=role(),other=role();r.chats=[{id:'msg',speaker:'me',text:'hello',at:start,status:'active'}];
 enqueueChat(r,'msg',start);prepareChatDue(r,start+minute,()=>0);
 const batch=claimChatBatch(r,start+minute,true);assert.ok(batch);
 const revision=freezeRevision(r),history=structuredClone(r.chats),otherBefore=structuredClone(other);
 assert.equal(enterFreeze(r,start+minute),true);
 assert.deepEqual(r.chats,history);assert.deepEqual(other,otherBefore);
 assert.equal(roleFrozen(r,start+minute),true);assert.equal(chatBatchValid(r,batch),false);
 assert.equal(claimChatBatch(r,start+2*minute,true),null);
 assert.equal(claimProactive([r,other],r,start+2*minute,true),null);
 assert.equal(leaveFreeze(r,start+3*minute),true);assert.equal(roleFrozen(r,start+3*minute),false);
 assert.equal(freezeRequestCurrent(r,revision,start+3*minute),false);
 assert.match(reconnectInstruction(r),/不是对方疏远你/);
 assert.equal(recordReconnect(r,freezeRevision(r),'重新联系',start+4*minute),true);assert.equal(reconnectInstruction(r),'');
});
test('scheduled cutoff survives serialization, one farewell claim, cancel before cutoff',()=>{
 const r=role(),at=start+60*minute;
 assert.equal(scheduleFreeze(r,'schedule',at,true,start),true);
 assert.equal(claimFreezeFarewell(r,start+29*minute),undefined);
 const ticket=claimFreezeFarewell(r,start+30*minute);assert.ok(ticket);
 assert.equal(claimFreezeFarewell(r,start+31*minute),undefined);
 assert.equal(recordFreezeFarewell(r,ticket,'再见',start+31*minute),true);
 const restored=JSON.parse(JSON.stringify(r)) as typeof r;
 assert.equal(applyFreezeDeadline(restored,at-1),false);
 assert.equal(roleFrozen(restored,at),true);
 assert.equal(applyFreezeDeadline(restored,at+minute),true);assert.equal(restored.freeze?.frozenAt,at);
 assert.equal(recordFreezeFarewell(restored,ticket,'late',at+minute),false);
 assert.equal(leaveFreeze(restored,at+minute),true);assert.equal(restored.freeze?.reconnect?.farewellText,'再见');
 assert.equal(cancelFreezeSchedule(r,at-1),true);assert.equal(applyFreezeDeadline(r,at),false);
});
test('legacy saves accepted and malformed freeze metadata rejected',()=>{
 const data=defaults(),r=role();data.roles=[r];
 validateStoredWorld(JSON.parse(JSON.stringify(data)));
 scheduleFreeze(r,'schedule',start+minute,true,start);
 validateStoredWorld(JSON.parse(JSON.stringify(data)));
 const broken=JSON.parse(JSON.stringify(data));broken.roles[0].freeze.schedule.at=-1;
 assert.throws(()=>validateStoredWorld(broken));
});

test('frozen intervals persist across repeated freezes; no overlap with later living window',()=>{
 const r=role();enterFreeze(r,start);leaveFreeze(r,start+minute);enterFreeze(r,start+2*minute);leaveFreeze(r,start+3*minute);
 assert.equal(freezeOverlaps(r,start,start+minute),true);assert.equal(freezeOverlaps(r,start+minute,start+2*minute),false);
 assert.equal(freezeResumeFloor(r),start+3*minute);assert.equal(r.freeze?.intervals?.length,2);
});
test('normal chat farewell and reconnect recorded only for current schedule generation',()=>{
 const r=role();scheduleFreeze(r,'one',start+minute,false,start);const revision=freezeRevision(r);
 assert.match(freezePrompt(r),/暂时离开/);cancelFreezeSchedule(r,start);scheduleFreeze(r,'two',start+2*minute,true,start);
 recordFreezeContext(r,{revision,scheduleId:'one'},'stale',start);assert.equal(r.freeze?.schedule?.farewellText,undefined);
 recordFreezeContext(r,{revision:freezeRevision(r),scheduleId:'two'},'bye',start);assert.equal(r.freeze?.schedule?.farewellText,'bye');
});
