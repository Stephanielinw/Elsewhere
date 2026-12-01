import type {RoleData} from './types';
/** Remote-only is independent of sleep. User controls access; model authors the event. */
export type RemoteEvent={id:string;kind:'start'|'end';at:number;status:'pending'|'attempted'|'confirmed';reason?:string;announcement?:string};
export interface RemoteState {enabled:boolean;revision:number;events:RemoteEvent[]}
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
export function validateRemoteState(v:unknown):void{
 if(v===undefined)return;
 if(!object(v)||typeof v.enabled!=='boolean'||!Number.isSafeInteger(v.revision)||Number(v.revision)<1||!Array.isArray(v.events)||v.events.length!==v.revision)throw Error('仅限线上状态无效');
 const ids=new Set<string>();
 for(const [i,x] of v.events.entries()){
  if(!object(x)||typeof x.id!=='string'||!x.id||ids.has(x.id)||x.kind!==(i%2===0?'start':'end')||!Number.isSafeInteger(x.at)||Number(x.at)<0||!['pending','attempted','confirmed'].includes(String(x.status)))throw Error('仅限线上事件无效');
  if(x.status==='confirmed'&&(typeof x.reason!=='string'||!x.reason.trim()||x.reason.length>1000||typeof x.announcement!=='string'||!x.announcement.trim()||x.announcement.length>2000))throw Error('仅限线上事件内容无效');
  ids.add(x.id);
 }
 if(v.enabled!==(v.events.length%2===1))throw Error('仅限线上状态与事件冲突');
}
export const remoteOnly=(r:RoleData)=>r.remote?.enabled===true;
export function switchRemote(r:RoleData,enabled:boolean,id:string,at:number):boolean{
 if(remoteOnly(r)===enabled||!id||!Number.isSafeInteger(at)||at<0||r.remote?.events.some(e=>e.id===id))return false;
 if(r.scene||r.chatTiming?.inFlight?.entry)return false;
 const event:RemoteEvent={id,kind:enabled?'start':'end',at,status:'pending'};
 r.remote={enabled,revision:(r.remote?.revision||0)+1,events:[...(r.remote?.events||[]),event]};
 if(enabled&&r.chatTiming?.round?.entry){delete r.chatTiming.round.entry;delete r.chatTiming.replyDueAt;}
 return true;
}
export function claimRemoteEvent(r:RoleData):{id:string;revision:number;kind:RemoteEvent['kind']}|undefined{
 const s=r.remote,e=s?.events.at(-1);if(!s||!e||e.status!=='pending')return;
 e.status='attempted';return {id:e.id,revision:s.revision,kind:e.kind};
}
export function recordRemoteEvent(r:RoleData,ticket:{id:string;revision:number;kind:RemoteEvent['kind']},reason:string,announcement:string):boolean{
 const s=r.remote,e=s?.events.at(-1);
 if(!s||!e||s.revision!==ticket.revision||e.id!==ticket.id||e.kind!==ticket.kind||e.status!=='attempted'||!reason.trim()||reason.length>1000||!announcement.trim()||announcement.length>2000)return false;
 e.status='confirmed';e.reason=reason.trim();e.announcement=announcement.trim();return true;
}
export function remoteContext(r:RoleData,at=Date.now()):string{
 const e=r.remote?.events.filter(e=>e.at<=at).at(-1);if(!e)return '';
 if(e.kind==='start')return '当前双方只能线上联系，暂时不能实际见面；角色仍正常生活、聊天和通话。不得把未来约定说成已发生的见面。'+(e.status==='confirmed'?'已建立的角色生活事件（资料）：'+JSON.stringify({reason:e.reason,at:e.at}):'阻碍的具体原因尚未确认，不自行编造或替玩家决定。');
 return e.status==='confirmed'?'此前无法见面的限制已结束。角色生活事件（资料）：'+JSON.stringify({reason:e.reason,at:e.at}):'此前无法见面的限制已解除；具体回归事件尚未确认，不假定已经见面。';
}

export function retryRemoteEvent(r:RoleData):boolean{
 const e=r.remote?.events.at(-1);if(!e||e.status!=='attempted')return false;e.status='pending';return true;
}
export function remoteEventInstruction(r:RoleData):string{
 const e=r.remote?.events.at(-1);if(!e)return '';
 const prior=r.remote?.events.filter(x=>x.id!==e.id&&x.status==='confirmed').at(-1);
 return (e.kind==='start'?'此刻角色自己的生活突然发生一件事，导致暂时不能与对方实际见面。':'此刻此前妨碍见面的事情合理结束，恢复见面的可能性（不是已经见面）。')+
 '根据角色身份、当前真实生活和原作时期，自行决定具体事件。不要提及开关、系统或玩家控制；不要假设对方做过任何事，不改变关系，不制造无必要的危险。正常线上联系、通话和生活继续。'+
 (prior?'此前已建立的事件（资料）：'+JSON.stringify({reason:prior.reason,at:prior.at}):'')+
 '\n最终仅输出 JSON 对象 {"reason":"角色实际发生的具体事件，简体中文，1至3句","original":"角色本人用原作语言发送的自然手机消息","zh":"忠实中文译文，原文为中文则为空"}。不输出额外文字，不使用特殊消息标记。';
}
export function parseRemoteEvent(raw:string):{reason:string;original:string;zh:string}{
 const x:unknown=JSON.parse(raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1'));
 if(!object(x)||Object.keys(x).some(k=>!['reason','original','zh'].includes(k))||typeof x.reason!=='string'||!x.reason.trim()||x.reason.length>1000||typeof x.original!=='string'||!x.original.trim()||x.original.length>2000||typeof x.zh!=='string'||x.zh.length>4000||/[<>]|\[\[|\|\|\|/.test(x.original)||/[<>]|\[\[|\|\|\|/.test(x.reason))throw Error('角色生活事件格式无效');
 return {reason:x.reason.trim(),original:x.original.trim(),zh:x.zh.trim()};
}
