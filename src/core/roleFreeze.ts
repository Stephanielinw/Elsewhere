import type {RoleData} from './types';

/** ALIGN-07 foundation. One state per role, never a shared global pause. */
export interface FreezeSchedule {id:string;at:number;farewell:boolean;attemptedAt?:number;farewellText?:string}
export interface FreezeReconnect {from:number;to:number;farewellText:string;explanation?:string}
export interface RoleFreezeState {revision:number;frozenAt?:number;schedule?:FreezeSchedule;departure?:string;reconnect?:FreezeReconnect;intervals?:{from:number;to:number}[]}
const stamp=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const bounded=(v:unknown,n:number):v is string=>typeof v==='string'&&v.length<=n;
export function validateRoleFreeze(v:unknown):void{
 if(v===undefined)return;
 if(!object(v)||!stamp(v.revision))throw Error('角色冻结档案无效');
 if(v.frozenAt!==undefined&&!stamp(v.frozenAt)||v.departure!==undefined&&!bounded(v.departure,1000)||v.frozenAt!==undefined&&v.schedule!==undefined)throw Error('角色冻结状态无效');
 if(v.schedule!==undefined){
  const s=v.schedule;
  if(!object(s)||!bounded(s.id,200)||!s.id||!stamp(s.at)||s.at%60000!==0||typeof s.farewell!=='boolean'||s.attemptedAt!==undefined&&(!stamp(s.attemptedAt)||s.attemptedAt>=s.at)||s.farewellText!==undefined&&!bounded(s.farewellText,1000))throw Error('预约冻结记录无效');
 }
 if(v.intervals!==undefined&&(!Array.isArray(v.intervals)||v.intervals.some(x=>!object(x)||!stamp(x.from)||!stamp(x.to)||x.to<x.from)))throw Error('角色休眠区间无效');
 if(v.reconnect!==undefined){
  const r=v.reconnect;
  if(!object(r)||!stamp(r.from)||!stamp(r.to)||r.to<r.from||!bounded(r.farewellText,1000)||r.explanation!==undefined&&!bounded(r.explanation,1000))throw Error('角色回归记录无效');
 }
}
export const freezeRevision=(r:RoleData)=>r.freeze?.revision??0;
export const freezeDue=(r:RoleData,at:number)=>r.freeze?.schedule!==undefined&&r.freeze.schedule.at<=at;
export const roleFrozen=(r:RoleData,at=Date.now())=>r.freeze?.frozenAt!==undefined||freezeDue(r,at);
export const freezeRequestCurrent=(r:RoleData,revision:number,at=Date.now())=>!roleFrozen(r,at)&&freezeRevision(r)===revision;
export function scheduleFreeze(r:RoleData,id:string,at:number,farewell:boolean,now:number):boolean{
 if(roleFrozen(r,now)||!stamp(at)||at<=now||at%60000!==0||!bounded(id,200)||!id||typeof farewell!=='boolean')return false;
 r.freeze={...r.freeze,revision:freezeRevision(r)+1,schedule:{id,at,farewell}};
 return true;
}
export function cancelFreezeSchedule(r:RoleData,now:number):boolean{
 if(roleFrozen(r,now)||!r.freeze?.schedule)return false;
 const next={...r.freeze,revision:freezeRevision(r)+1};delete next.schedule;r.freeze=next;return true;
}
/** Caller must atomically archive active interactions and persist before exposing the change. */
export function enterFreeze(r:RoleData,at:number):boolean{
 if(!stamp(at)||r.freeze?.frozenAt!==undefined)return false;
 const departure=r.freeze?.schedule?.farewellText||'';
 r.freeze={revision:freezeRevision(r)+1,frozenAt:at,departure,intervals:r.freeze?.intervals||[],...(r.freeze?.reconnect?{reconnect:r.freeze.reconnect}:{})};
 if(r.chatTiming)r.chatTiming={version:1,focused:false,generation:r.chatTiming.generation+1,pending:[],quietUntil:0};
 r.pendingReplies=[];
 for(const t of r.proactive?.attempts||[])if(t.status==='attempted'||t.status==='queued'){t.status='cancelled';t.error='角色已休眠';}
 return true;
}
export function applyFreezeDeadline(r:RoleData,now:number):boolean{
 const at=r.freeze?.schedule?.at;
 return at!==undefined&&at<=now&&enterFreeze(r,at);
}
export function leaveFreeze(r:RoleData,at:number):boolean{
 const f=r.freeze;
 if(!f||f.frozenAt===undefined||!stamp(at)||at<f.frozenAt)return false;
 const prior=f.reconnect&&!f.reconnect.explanation?f.reconnect:undefined;
 r.freeze={revision:f.revision+1,intervals:[...(f.intervals||[]),{from:f.frozenAt,to:at}],reconnect:{from:prior?.from??f.frozenAt,to:at,farewellText:f.departure||prior?.farewellText||''}};
 r.lifeAt=Math.max(r.lifeAt||0,at);
 return true;
}
/** The actual model send belongs to the integration layer; claim is durable before dispatch. */
export function claimFreezeFarewell(r:RoleData,now:number):{id:string;revision:number}|undefined{
 const s=r.freeze?.schedule;
 if(!s||roleFrozen(r,now)||!s.farewell||s.farewellText||s.attemptedAt!==undefined||s.at-now>30*60000)return;
 s.attemptedAt=now;return {id:s.id,revision:freezeRevision(r)};
}
export function recordFreezeFarewell(r:RoleData,ticket:{id:string;revision:number},text:string,now:number):boolean{
 const s=r.freeze?.schedule;
 if(!s||s.id!==ticket.id||!freezeRequestCurrent(r,ticket.revision,now)||s.attemptedAt===undefined||s.farewellText||!text.trim())return false;
 s.farewellText=text.trim().slice(0,1000);return true;
}
export function reconnectInstruction(r:RoleData):string{
 const c=r.freeze?.reconnect;
 if(!c||c.explanation)return '';
 return '角色刚结束一段由玩家设置的休眠，并不是对方疏远你。请根据现有事实自然解释重新联系，不编造已发生的具体生活事件。';
}
export function recordReconnect(r:RoleData,revision:number,text:string,now:number):boolean{
 const c=r.freeze?.reconnect;
 if(!c||c.explanation||!freezeRequestCurrent(r,revision,now)||!text.trim())return false;
 c.explanation=text.trim().slice(0,1000);return true;
}

/** A frozen window is not evidence of character activity. Skip overlapping diary dates conservatively. */
export function freezeOverlaps(r:RoleData,from:number,to:number):boolean{
 const f=r.freeze;if(!f)return false;
 const active=f.frozenAt??f.schedule?.at;
 return (f.intervals||[]).some(s=>s.from<to&&s.to>from)||active!==undefined&&active<to;
}
export const freezeResumeFloor=(r:RoleData)=>Math.max(0,...(r.freeze?.intervals||[]).map(s=>s.to),r.freeze?.reconnect?.to||0);
export function freezePrompt(r:RoleData):string{
 const schedule=r.freeze?.schedule,departure=schedule&&!schedule.farewellText?'角色将在 '+new Date(schedule.at).toISOString()+' 暂时离开。自然告知对方这次暂别，不把它归因于关系破裂，不编造实际经历。':'';
 return [departure,reconnectInstruction(r)].filter(Boolean).join('\n');
}
export function recordFreezeContext(r:RoleData,ticket:{revision:number;scheduleId?:string;reconnect?:boolean},text:string,at:number):void{
 if(!freezeRequestCurrent(r,ticket.revision,at)||!text.trim())return;
 const schedule=r.freeze?.schedule;
 if(schedule&&schedule.id===ticket.scheduleId&&!schedule.farewellText)schedule.farewellText=text.trim().slice(0,1000);
 if(ticket.reconnect)recordReconnect(r,ticket.revision,text,at);
}
