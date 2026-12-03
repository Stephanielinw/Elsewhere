import {virtualPhotoFields} from './chatPhotos';
import {getActiveMessages} from './messageProvenance';
export {getActiveMessages} from './messageProvenance';
import {reconcileSceneSources} from './sceneRevisions';
import {syncRoleMemory,rememberDiscreditedAssertions} from './memory';
import type {
  ChatMessage,
  EventRecord,
  MessageQuote,
  MessageRevisionRecord,
  RevisionScope,
  RoleData,
} from './types';

export function makeUid(prefix = 'e'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function ensureRevisionsList(role: RoleData): MessageRevisionRecord[] {
  if (!Array.isArray(role.messageRevisions)) {
    role.messageRevisions = [];
  }
  return role.messageRevisions;
}

export function getScopeMessages(role: RoleData, scope: RevisionScope): ChatMessage[] {
  if (scope === 'chat') return role.chats;
  if (scope === 'scene') return role.scene?.messages || [];
  if (scope === 'play') return role.play?.messages || [];
  if (scope === 'intermission') return role.play?.intermissionMessages || [];
  return [];
}

/**
 * Returns only formal, active events (excluding retracted or superseded events).
 * Used by memory retrieval, monitor timeline, and memories view.
 */
export function getActiveEvents(events: EventRecord[] | undefined | null): EventRecord[] {
  if (!Array.isArray(events)) return [];
  return events.filter((e) => e && e.status !== 'retracted' && e.status !== 'superseded');
}

function findLinkedEvents(role: RoleData, msg: ChatMessage): EventRecord[] {
  if (!Array.isArray(role.events)) return [];
  return getActiveEvents(role.events).filter(e=>e.messageId===msg.id);
}

function invalidateChatSource(role:RoleData,msg:ChatMessage,nowTs:number):void {
  role.pendingReplies=(role.pendingReplies||[]).filter(job=>!job.sources?.some(source=>source.id===msg.id)&&!(msg.replyTurnId&&job.replyTurnId===msg.replyTurnId));
  invalidateDependentReplies(role,'chat',msg,nowTs);
}
function invalidateDependentReplies(role:RoleData,scope:'chat'|'intermission',msg:ChatMessage,nowTs:number):void {
  if(msg.speaker!=='me')return;
  for(const reply of getActiveMessages(getScopeMessages(role,scope)).filter(m=>m.speaker==='char'&&(m.replySourceIds?.includes(msg.id)||m.replyTo===msg.id))){
    const events=findLinkedEvents(role,reply);reply.status='retracted';reply.editedAt=nowTs;
    for(const event of events)event.status='superseded';
    ensureRevisionsList(role).push({id:makeUid('rev'),scope,targetMessageId:reply.id,action:'retract',speaker:'char',previousText:reply.text,at:nowTs,reason:'该回复的聚合来源已修改或撤回',supersededEventIds:events.map(event=>event.id)});
  }
}

import {voiceProvider} from './voiceProvider';

export function editMessage(
  role: RoleData,
  scope: RevisionScope,
  messageId: string,
  newTextRaw: string,
  nowTs = Date.now()
): {
  ok: boolean;
  reason?: string;
  revision?: MessageRevisionRecord;
  hadPendingReply?: boolean;
} {
  let newText = String(newTextRaw ?? '').trim();
  if (!newText) return { ok: false, reason: '消息内容不能为空' };

  const list = getScopeMessages(role, scope);
  const msg = list.find((m) => m.id === messageId && m.status !== 'retracted');
  if (!msg) return { ok: false, reason: '未找到目标消息' };
  if(msg.photoKind==='gallery'||msg.kind==='photo'&&msg.mediaId)return {ok:false,reason:'真实照片不能编辑，请撤回后重新发送'};
  if(scope==='chat'&&voiceProvider.parse(msg.text)){
    newText=voiceProvider.format(voiceProvider.parse(newText)||newText);
    if(!newText)return {ok:false,reason:'模拟语音内容无效'};
  }
  const photoDescription=msg.photoKind==='virtual'?newText:undefined;
  if(photoDescription!==undefined){if(photoDescription.length>2000)return {ok:false,reason:'照片描写最多 2000 字'};newText=virtualPhotoFields(msg.speaker==='me'?'me':'char',photoDescription).text;}
  if (msg.text === newText) return { ok: false, reason: '内容未发生变化' };
  if(scope==='chat')syncRoleMemory(role,nowTs);

  const prevText = msg.text;
  const bridgeSource=scope==='scene'?msg.sourceMessageId:undefined;
  const linked = findLinkedEvents(role, msg).filter(e=>!bridgeSource||e.messageId===msg.id);
  const supersededEventIds: string[] = [];

  for (const ev of linked) {
    ev.status = 'superseded';
    supersededEventIds.push(ev.id);
    // Insert updated formal event preserving original occurrence timestamp
    if(!ev.sceneChange)role.events.push({
      ...ev,
      id: makeUid('ev'),
      detail: newText,
      messageId: msg.id,
      sourceRevision: (msg.revisionCount || 0) + 1,
      // Editing the source is not confirmation that a derived life activity happened.
      ...(ev.kind==='life'?{lifeEvidence:undefined,lifeRecord:undefined}:{}),
      status: 'active',
    });
  }

  // A deliberate scene edit becomes its own source; the phone original and its events remain intact.
  if(bridgeSource)delete msg.sourceMessageId;
  msg.text = newText;
  if(photoDescription!==undefined)msg.photoDescription=photoDescription;
  delete msg.translationZh; // Old translation no longer belongs to the edited original.
  msg.editedAt = nowTs;
  msg.revisionCount = (msg.revisionCount || 0) + 1;

  if(scope==='chat')invalidateChatSource(role,msg,nowTs);
  else if(scope==='intermission')invalidateDependentReplies(role,scope,msg,nowTs);

  // Also update any quote snapshots referencing this message so UI stays coherent
  for (const m of list) {
    if (m.quote?.id === msg.id) {
      m.quote.text = newText.slice(0, 160);
    }
  }

  // If this user message had a stale pending reply queued from the old text, drop it so caller can regenerate
  let hadPendingReply = false;
  if (scope === 'chat' && msg.speaker === 'me' && Array.isArray(role.pendingReplies)) {
    const beforeLen = role.pendingReplies.length;
    role.pendingReplies = role.pendingReplies.filter((job) => job.replyTo !== msg.id);
    hadPendingReply = role.pendingReplies.length < beforeLen;
  }

  const revision: MessageRevisionRecord = {
    id: makeUid('rev'),
    scope,
    targetMessageId: msg.id,
    action: 'edit',
    speaker: msg.speaker,
    previousText: prevText,
    newText,
    ...(bridgeSource?{reason:`场景独立修订；原手机来源 ID=${bridgeSource}`} : {}),
    at: nowTs,
    supersededEventIds,
  };
  ensureRevisionsList(role).push(revision);
  delete msg.sceneReply;reconcileSceneSources(role);
  return { ok: true, revision, hadPendingReply };
}

export function retractMessage(
  role: RoleData,
  scope: RevisionScope,
  messageId: string,
  nowTs = Date.now()
): { ok: boolean; reason?: string; revision?: MessageRevisionRecord } {
  const list = getScopeMessages(role, scope);
  const msg = list.find((m) => m.id === messageId && m.status !== 'retracted');
  if (!msg) return { ok: false, reason: '未找到可撤回的消息' };
  if(scope==='chat')syncRoleMemory(role,nowTs);

  const linked = findLinkedEvents(role, msg);
  const supersededEventIds: string[] = [];
  for (const ev of linked) {
    ev.status = 'retracted';
    supersededEventIds.push(ev.id);
  }

  msg.status = 'retracted';
  msg.editedAt = nowTs;
  if(scope==='chat')invalidateChatSource(role,msg,nowTs);
  else if(scope==='intermission')invalidateDependentReplies(role,scope,msg,nowTs);

  // Cancel any pending delayed reply that was triggered by this message
  if (scope === 'chat' && Array.isArray(role.pendingReplies)) {
    role.pendingReplies = role.pendingReplies.filter((job) => job.replyTo !== msg.id);
  }

  const revision: MessageRevisionRecord = {
    id: makeUid('rev'),
    scope,
    targetMessageId: msg.id,
    action: 'retract',
    speaker: msg.speaker,
    previousText: msg.text,
    at: nowTs,
    supersededEventIds,
  };
  ensureRevisionsList(role).push(revision);
  delete msg.sceneReply;reconcileSceneSources(role);
  return { ok: true, revision };
}

/**
 * Player-facing recall is restricted to the sender. Internal revision and
 * regeneration code may still retract generated turns when their source
 * changes, without pretending the user withdrew another person's message.
 */
export function retractOwnChatMessage(
 role:RoleData,scope:RevisionScope,messageId:string,nowTs=Date.now()
):ReturnType<typeof retractMessage> {
 if(scope==='chat'&&!getActiveMessages(role.chats).some(m=>m.id===messageId&&m.speaker==='me'))
  return {ok:false,reason:'只能撤回自己发送的消息'};
 return retractMessage(role,scope,messageId,nowTs);
}

/**
 * Permanent removal is different from a soft recall: the original phone
 * message, linked memory text and its revision history must not remain in
 * the active save. Archived in-person scenes are independent sources.
 */
export function forgetChatMessagePermanently(role:RoleData,messageId:string,nowTs=Date.now()):
 {ok:boolean;reason?:string} {
 const msg=role.chats.find(m=>m.id===messageId);
 if(!msg)return {ok:false,reason:'消息已经不存在'};
 if(msg.speaker==='me'){
  if(msg.status!=='retracted'){
   const result=retractMessage(role,'chat',messageId,nowTs);
   if(!result.ok)return {ok:false,reason:result.reason};
  }
  rememberDiscreditedAssertions(role,msg,nowTs);
 }
 // User and AI messages can be erased locally, but only the user can retract.
 role.chats=role.chats.filter(m=>m.id!==messageId);
 for(const item of role.chats)if(item.quote?.id===messageId)item.quote=null;
 role.events=(role.events||[]).filter(e=>e.messageId!==messageId);
 role.pendingReplies=(role.pendingReplies||[]).filter(job=>job.replyTo!==messageId&&!job.sources?.some(s=>s.id===messageId));
 role.messageRevisions=(role.messageRevisions||[]).filter(rev=>rev.targetMessageId!==messageId);
 if(role.memory?.version===1){
  if(Array.isArray(role.memory.discredited)){
   const removed=new Set(role.memory.records.filter(f=>f.source?.id===messageId||f.contextSource?.id===messageId).map(f=>f.id));
   role.memory.discredited=role.memory.discredited.filter(ref=>!removed.has(ref.id));
  }
  role.memory.records=role.memory.records.filter(f=>f.source?.id!==messageId&&f.contextSource?.id!==messageId);
  if(role.memory.experiences?.version===1)
   role.memory.experiences.episodes=role.memory.experiences.episodes.filter(e=>!e.sources.some(src=>src.id===messageId));
 }
 syncRoleMemory(role,nowTs);
 reconcileSceneSources(role);
 return {ok:true};
}

// Both the phone menu and replay use this selection. Proximity alone cannot identify a turn.
export function phoneReplyTurn(active: readonly ChatMessage[], target: ChatMessage): ChatMessage[] {
  if(target.speaker!=='char')return [];
  if(target.replyTurnId)return active.filter(m=>m.speaker==='char'&&m.replyTurnId===target.replyTurnId);
  if(!target.replyTo)return [target];
  const matches=(m:ChatMessage|undefined)=>m?.speaker==='char'&&!m.replyTurnId&&m.replyTo===target.replyTo;
  let first=active.indexOf(target);
  if(first<0)return [];
  let last=first;
  while(matches(active[first-1]))first--;
  while(matches(active[last+1]))last++;
  return active.slice(first,last+1);
}

export function prepareRegenerateReply(
  role: RoleData,
  scope: RevisionScope,
  charMessageId: string,
  nowTs = Date.now(),
  expectedPhoneTurn?: readonly string[]
): {
  ok: boolean;
  reason?: string;
  promptMessage?: ChatMessage;
  isOpeningOrProactive?: boolean;
  revision?: MessageRevisionRecord;
  supersededMessageIds?: string[];
} {
  const list = getScopeMessages(role, scope);
  const active = getActiveMessages(list);
  const targetIdx = active.findIndex((m) => m.id === charMessageId);
  if (targetIdx < 0) return { ok: false, reason: '未找到要重抽的回复' };

  const targetMsg = active[targetIdx];
  if (targetMsg.speaker !== 'char') {
    return { ok: false, reason: '只能重抽角色的回复' };
  }
  let toSupersede: ChatMessage[];
  let turnStartIdx = targetIdx;
  if(scope==='chat'){
    toSupersede=phoneReplyTurn(active,targetMsg);
    if(expectedPhoneTurn&&(expectedPhoneTurn.length!==toSupersede.length||toSupersede.some((m,i)=>m.id!==expectedPhoneTurn[i])))
      return {ok:false,reason:'回复范围已变化，原记录已保留'};
    turnStartIdx=active.indexOf(toSupersede[0]);
    syncRoleMemory(role,nowTs);
  }else{
    // Walk backward to find the start of this AI reply turn (including preceding bubbles in the same turn)
    while (turnStartIdx > 0) {
      const prev = active[turnStartIdx - 1];
      if (prev.speaker !== 'char') break;
      const sameTurnId =
        Boolean(targetMsg.replyTurnId) && prev.replyTurnId === targetMsg.replyTurnId;
      const sameReplyTo =
        Boolean(targetMsg.replyTo) && prev.replyTo === targetMsg.replyTo;
      const bothOpeningOrUnlinked = !targetMsg.replyTo && !prev.replyTo;
      if (sameTurnId || sameReplyTo || bothOpeningOrUnlinked) {
        turnStartIdx--;
      } else {
        break;
      }
    }

    // Group all character bubbles belonging to this reply turn (both before and after targetIdx)
    const toSupersedeMap = new Map<string, ChatMessage>();
    for (const m of active) {
      if (m.speaker === 'char') {
        if (targetMsg.replyTurnId && m.replyTurnId === targetMsg.replyTurnId) {
          toSupersedeMap.set(m.id, m);
        } else if (targetMsg.replyTo && m.replyTo === targetMsg.replyTo) {
          toSupersedeMap.set(m.id, m);
        }
      }
    }
    for (let i = turnStartIdx; i < active.length; i++) {
      const m = active[i];
      if (m.speaker === 'me') break;
      if (m.speaker === 'char') {
        if (
          !targetMsg.replyTo ||
          !m.replyTo ||
          m.replyTo === targetMsg.replyTo ||
          (targetMsg.replyTurnId && m.replyTurnId === targetMsg.replyTurnId) ||
          m.id === targetMsg.id
        ) {
          toSupersedeMap.set(m.id, m);
        }
      }
    }
    if (!toSupersedeMap.size) toSupersedeMap.set(targetMsg.id, targetMsg);
    toSupersede=Array.from(toSupersedeMap.values());
  }

  // An explicit phone source takes priority over history proximity.
  let promptMsg: ChatMessage | undefined;
  if(scope==='chat'&&targetMsg.replyTo)promptMsg=active.find(m=>m.id===targetMsg.replyTo&&m.speaker==='me');
  else if(scope!=='chat'||!targetMsg.proactive)for(let i=turnStartIdx-1;i>=0;i--){
    if(active[i].speaker==='me'){promptMsg=active[i];break;}
  }
  const supersededEventIds: string[] = [];
  const combinedPrevText = toSupersede.map((m) => m.text).join('\n\n');

  for (const m of toSupersede) {
    m.status = 'retracted';
    m.editedAt = nowTs;
    const linked = findLinkedEvents(role, m);
    for (const ev of linked) {
      ev.status = 'superseded';
      supersededEventIds.push(ev.id);
    }
  }

  // Also clear any pending reply bubbles belonging to this turn
  if (scope === 'chat' && Array.isArray(role.pendingReplies)) {
    role.pendingReplies=role.pendingReplies.filter(job=>targetMsg.replyTurnId
      ?(job.replyTurnId||job.id)!==targetMsg.replyTurnId
      :!targetMsg.replyTo||Boolean(job.replyTurnId)||job.replyTo!==targetMsg.replyTo);
  }

  const revision: MessageRevisionRecord = {
    id: makeUid('rev'),
    scope,
    targetMessageId: targetMsg.id,
    action: 'regenerate',
    speaker: 'char',
    previousText: combinedPrevText,
    at: nowTs,
    supersededEventIds,
  };
  ensureRevisionsList(role).push(revision);
  for(const m of toSupersede)delete m.sceneReply;reconcileSceneSources(role);
  return {
    ok: true,
    promptMessage: promptMsg,
    isOpeningOrProactive: !promptMsg,
    revision,
    supersededMessageIds: toSupersede.map((m) => m.id),
  };
}

export function buildQuoteMetadata(msg: ChatMessage): MessageQuote {
  return {
    id: msg.id,
    speaker: msg.speaker,
    text: String(msg.text || '').slice(0, 160),
    at: msg.at,
  };
}

export function formatMessageContentForModel(
  msg: ChatMessage,
  roleName: string,
  userName: string
): string {
  if (!msg.quote) return msg.text;
  const quotedWho = msg.quote.speaker === 'me' ? userName || '用户' : roleName;
  return `[引用 ${quotedWho} 的消息：「${msg.quote.text}」]\n${msg.text}`;
}
