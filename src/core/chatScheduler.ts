import type {ChatBatch,ChatMessage,ChatTimingState,PendingReplyJob,RoleData} from './types';
import {getActiveMessages,makeUid} from './revisions';
import {roleFrozen} from './roleFreeze';
import {remoteOnly} from './roleRemote';
export type {ChatBatch} from './types';
export const CHAT_QUIET_MS=60000;
export const chatRevisionKey=(r:RoleData)=>JSON.stringify((r.messageRevisions||[]).filter(rev=>rev.scope==='chat').map(rev=>rev.id));
export function chatTiming(r:RoleData):ChatTimingState {
  return r.chatTiming ||= {version:1,focused:false,generation:0,pending:[],quietUntil:0};
}
export function setChatFocused(r:RoleData,focused:boolean):void {
  const state=chatTiming(r);if(state.focused===focused)return;
  state.focused=focused;delete state.replyDueAt;delete state.paceActivityKey;
}
export function sourceStillValid(r:RoleData,source:ChatMessage):boolean {
  return messageStillValid(r.chats,source);
}
export function messageStillValid(messages:ChatMessage[],source:ChatMessage):boolean {
  return getActiveMessages(messages).some(m=>m.id===source.id&&m.speaker==='me'&&m.text===source.text&&m.photoKind===source.photoKind&&m.mediaId===source.mediaId&&m.photoDescription===source.photoDescription&&m.at===source.at&&(m.revisionCount||0)===(source.revisionCount||0)&&JSON.stringify(m.quote||null)===JSON.stringify(source.quote||null));
}
const validIds=(r:RoleData,ids:string[])=>[...new Set(ids)].filter(id=>getActiveMessages(r.chats).some(m=>m.id===id&&m.speaker==='me'));
export function enqueueChat(r:RoleData,id:string,at:number):void {
  if(roleFrozen(r,at))return;
  const state=chatTiming(r);
  if(state.pending.includes(id)||state.inFlight?.sources.some(m=>m.id===id)||!validIds(r,[id]).length)return;
  state.round||={id:makeUid('chat-round')};
  if(state.pending.length&&at>=state.quietUntil)state.round.locked=true;
  state.pending.push(id);state.quietUntil=Math.max(state.quietUntil,at+CHAT_QUIET_MS);
}
export function canChooseChatScene(state:ChatTimingState|undefined,at:number):boolean {
  return !!state?.pending.length&&at<state.quietUntil&&!state.round?.locked&&!state.blocked;
}
export function chatSceneEntry(state:ChatTimingState|undefined):ChatBatch['entry'] {
  const entry=state?.round?.entry;
  return entry==='scheduled'||entry==='immediate'?entry:undefined;
}
export function setChatScene(r:RoleData,at:number):boolean {
  if(remoteOnly(r))return false;
  const state=chatTiming(r);
  if(!canChooseChatScene(state,at))return false;
  const round=state.round||={id:makeUid('chat-round')};
  if(chatSceneEntry(state))delete round.entry;
  else round.entry='scheduled';
  delete state.replyDueAt;
  return true;
}
export function prepareChatDue(r:RoleData,now:number,delay:(quietAt:number)=>number):boolean {
  if(roleFrozen(r,now))return false;
  const state=chatTiming(r),ids=validIds(r,state.pending);
  let changed=ids.length!==state.pending.length;state.pending=ids;
  if(!ids.length){if(state.reopenRetry){delete state.reopenRetry;changed=true;}if(state.replyDueAt!==undefined||state.round){delete state.replyDueAt;delete state.round;delete state.paceActivityKey;changed=true;}return changed;}
  if(state.round&&!state.round.locked&&now>=state.quietUntil){state.round.locked=true;changed=true;}
  if(state.focused||chatSceneEntry(state)){if(state.replyDueAt!==state.quietUntil){state.replyDueAt=state.quietUntil;changed=true;}return changed;}
  if(now>=state.quietUntil && state.replyDueAt===undefined){state.replyDueAt=state.quietUntil+Math.max(0,delay(state.quietUntil));changed=true;}
  return changed;
}
// Re-evaluate a waiting normal round only when its trusted activity changes.
export function refreshChatPace(r:RoleData,at:number,plan:(anchor:number,at:number)=>{key:string;dueAt:number}):boolean {
 const s=chatTiming(r);
 if(!s.pending.length||s.focused||chatSceneEntry(s)||s.blocked||s.inFlight||s.reopenRetry?.state==='armed')return false;
 // A saved deadline that has already passed is the fictional reply time.
 if(s.replyDueAt!==undefined&&s.paceActivityKey!==undefined&&at>=Math.max(s.quietUntil,s.replyDueAt))return false;
 const next=plan(s.quietUntil,at);
 if(s.paceActivityKey===next.key)return false;
 // Initial legacy schedules are recalculated once. Later changes use the actual transition time.
 const was=s.paceActivityKey;
 const target=was===undefined?next:plan(Math.max(s.quietUntil,at),at);
 const oldDue=s.replyDueAt;
 // A finished activity must not push an already due reply into a new idle wait.
 const released=was?.startsWith('sleep:')||was?.startsWith('occupied:')||was?.startsWith('work:');
 const available=target.key==='unknown'||target.key.startsWith('idle:');
 s.paceActivityKey=target.key;s.replyDueAt=Math.max(s.quietUntil,released&&available&&oldDue!==undefined?Math.min(oldDue,target.dueAt):target.dueAt);
 return true;
}
export function claimChatBatch(r:RoleData,now:number,ready:boolean,immediate=false):ChatBatch|null {
  if(roleFrozen(r,now))return null;
  const state=chatTiming(r);
  if(state.inFlight||state.blocked==='failed'||r.scene||r.play||!state.pending.length)return null;
  if(state.reopenRetry?.state==='armed'&&now<(state.reopenRetry.notBefore??0))return null;
  if(immediate?state.round?.phoneAttempted:state.replyDueAt===undefined||now<Math.max(state.quietUntil,state.replyDueAt))return null;
  if(!ready){state.blocked='api';return null;}
  delete state.blocked;delete state.error;
  const sources=state.pending.map(id=>getActiveMessages(r.chats).find(m=>m.id===id&&m.speaker==='me')).filter((m):m is ChatMessage=>Boolean(m)).sort((a,b)=>a.at-b.at);
  if(!sources.length)return null;
  if(immediate&&remoteOnly(r))return null;
  const entry=remoteOnly(r)?undefined:immediate?'immediate':chatSceneEntry(state);
  const batch:ChatBatch={id:makeUid('chat-batch'),...(!entry&&state.reopenRetry?.state==='armed'?{reopenRetried:true as const}:{}),roundId:state.round?.id||makeUid('chat-round'),...(entry?{entry}:{}),roleId:r.id,generation:++state.generation,sources:structuredClone(sources),quietUntil:state.quietUntil,replyDueAt:state.replyDueAt??state.quietUntil,revisionKey:chatRevisionKey(r),sceneId:null,playId:null};
  state.inFlight=batch;delete state.reopenRetry;state.pending=[];state.quietUntil=0;delete state.replyDueAt;delete state.paceActivityKey;delete state.round;
  return batch;
}
/** Fictional phone time, separate from the real model request and delivery clock. */
export function scheduledChatReplyAt(batch:ChatBatch,realAt:number):number {
  const valid=[batch.quietUntil,batch.replyDueAt,...batch.sources.flatMap(m=>[m.at,m.editedAt])].filter((x):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=0);
  return Math.min(realAt,Math.max(0,...valid));
}
export function chatBatchValid(r:RoleData,batch:ChatBatch):boolean {
  const state=chatTiming(r);
  return !roleFrozen(r)&&r.id===batch.roleId&&state.inFlight?.id===batch.id&&state.generation===batch.generation&&chatRevisionKey(r)===batch.revisionKey&&(r.scene?.id||null)===batch.sceneId&&(r.play?.id||null)===batch.playId&&batch.sources.every(m=>sourceStillValid(r,m));
}
export function completeChatBatch(r:RoleData,batch:ChatBatch):boolean {
  if(!chatBatchValid(r,batch))return false;
  delete chatTiming(r).inFlight;return true;
}
function restoreSources(r:RoleData,batch:ChatBatch):void {
  const state=chatTiming(r);state.pending=validIds(r,[...batch.sources.map(m=>m.id),...state.pending]);
  state.quietUntil=Math.max(state.quietUntil,batch.quietUntil);
  state.replyDueAt=Math.max(state.replyDueAt||0,batch.replyDueAt);
  state.round={id:batch.roundId||batch.id,locked:true,...(batch.entry?{entry:batch.entry}:{phoneAttempted:true})};
  delete state.inFlight;
}
export type PhoneReopenRecovery = {notBefore?:number};
export function failChatBatch(r:RoleData,batch:ChatBatch,error:string,recovery?:PhoneReopenRecovery):void {
  if(chatTiming(r).inFlight?.id!==batch.id)return;
  const valid=batch.sources.every(source=>sourceStillValid(r,source));
  restoreSources(r,batch);const state=chatTiming(r);state.blocked='failed';state.error=error;
  delete state.reopenRetry;
  if(recovery&&valid&&!batch.entry&&!batch.reopenRetried)state.reopenRetry={...recovery,state:'ready'};
}
export function recoverChatTiming(r:RoleData,reopenPhone=false,replayInterrupted=reopenPhone):void {
  const state=r.chatTiming;if(!state)return;
  const batch=state.inFlight;
  if(batch){
    // A queued, confirmed reply already saved the response; never call for it again.
    if(r.pendingReplies?.some(job=>job.chatBatchId===batch.id))delete state.inFlight;
    else failChatBatch(r,batch,batch.entry?'线下请求尚未发送。原消息已保存，可继续本轮。':'上次回复被中断。原消息已保存，重试可能再次计费。',reopenPhone&&replayInterrupted&&chatBatchValid(r,batch)?{}:undefined);
    state.generation++;
  }
  if(!reopenPhone&&state.reopenRetry?.state==='armed'){state.reopenRetry.state='ready';state.blocked='failed';}
  if(!reopenPhone||state.blocked!=='failed'||state.reopenRetry?.state!=='ready'||!validIds(r,state.pending).length||r.scene||r.play||roleFrozen(r)||chatSceneEntry(state))return;
  state.reopenRetry.state='armed';delete state.blocked;delete state.error;
}
export function retryChatTiming(r:RoleData):void {
  const state=chatTiming(r);delete state.blocked;delete state.error;delete state.reopenRetry;
}
export function reviseChatTiming(r:RoleData,at:number,editedOrWithdrawnId?:string,previousJobs:readonly PendingReplyJob[]=[]):void {
  const state=chatTiming(r);
  if(editedOrWithdrawnId){
    // The old request must never commit after a revision. Restore the current
    // versions of its surviving user inputs, not the stale request snapshots.
    const interrupted=state.inFlight;
    const invalidJobs=previousJobs.filter(job=>!job.proactiveId&&job.sources?.length&&
      job.sources.some(source=>!sourceStillValid(r,source)));
    const affected=Boolean(interrupted||invalidJobs.length||state.pending.includes(editedOrWithdrawnId));
    if(interrupted)restoreSources(r,interrupted);
    const invalidIds=new Set(invalidJobs.map(job=>job.id));
    r.pendingReplies=(r.pendingReplies||[]).filter(job=>!invalidIds.has(job.id));
    state.pending=validIds(r,[...state.pending,...invalidJobs.flatMap(job=>job.sources!.map(source=>source.id))]);
    state.generation++;
    if(!state.pending.length){
      state.quietUntil=0;delete state.replyDueAt;delete state.blocked;delete state.error;
      delete state.round;delete state.paceActivityKey;delete state.reopenRetry;
    }else if(affected){
      // One fresh quiet period coalesces successive edits, just like sends.
      state.round||={id:makeUid('chat-round')};
      state.quietUntil=Math.max(state.quietUntil,at+CHAT_QUIET_MS);
      if(state.replyDueAt!==undefined)state.replyDueAt=Math.max(state.replyDueAt,state.quietUntil);
      delete state.blocked;delete state.error;delete state.reopenRetry;
    }
    return;
  }
  delete state.reopenRetry;
  if(state.inFlight)restoreSources(r,state.inFlight);
  state.generation++;state.pending=validIds(r,state.pending);if(state.pending.length)state.quietUntil=Math.max(state.quietUntil,at+CHAT_QUIET_MS);
  delete state.blocked;delete state.error;
}
