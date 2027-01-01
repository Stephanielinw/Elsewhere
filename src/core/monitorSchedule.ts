import type {AppData,RoleData} from './types';
import {validWorldZone,worldDate,worldDay} from './worldClock';
import {mergeLifeReceipts,type LifeTask} from './autonomousLife';
import {monitorReceiptId} from './lifeReceipt';
import {roleFrozen,freezeResumeFloor} from './roleFreeze';
import {lifeStageOccupied} from './lifeExecution';
import {applyTimeline,monitorTimelineTicket,timelinePayload,type TimelineTicket} from './worldTimeline';
import {roleCanonBoundary} from './canonIdentity';
import {roleMemoryText} from './roleMemoryView';
import {scenePlaceAt} from './messageProvenance';
import {appointmentReservation} from './encounter';

export function monitorWindow(data:AppData,r:RoleData,at:number){
 const zone=validWorldZone(data.worldTimeZone)?data.worldTimeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
 const dateKey=worldDate(at,zone),{startMs:dayStart,endMs}=worldDay(dateKey,zone);
 const meeting=(r.meetings||[]).filter(m=>Number.isFinite(m.endedAt)&&m.endedAt!>=dayStart&&m.endedAt!<=at).sort((a,b)=>b.endedAt!-a.endedAt!)[0];
 const start=Math.max(dayStart,meeting?.endedAt??0,freezeResumeFloor(r));
 return {dateKey,start,end:endMs+1,meeting};
}
function scopeTasks(tasks:LifeTask[],roleId:string,dateKey:string,anchor:number){
 return mergeLifeReceipts(tasks).filter(t=>t.roleId===roleId&&t.dateKey===dateKey&&t.monitorAnchor===anchor).sort((a,b)=>(b.monitorAttempt||0)-(a.monitorAttempt||0));
}
export function monitorTaskFor(data:AppData,r:RoleData,at:number,journal:LifeTask[]){
 const w=monitorWindow(data,r,at);return scopeTasks([...(r.lifeTasks||[]),...journal],r.id,w.dateKey,w.start)[0];
}
export function monitorReservationAvailable(tasks:LifeTask[],candidate:LifeTask):boolean {
 if(candidate.monitorAnchor===undefined||!candidate.monitorAttempt)return false;
 const previous=scopeTasks(tasks,candidate.roleId,candidate.dateKey,candidate.monitorAnchor)[0];
 return !previous?candidate.monitorAttempt===1:!['completed','quiet'].includes(previous.status)&&candidate.monitorAttempt===(previous.monitorAttempt||0)+1;
}
export function claimMonitorTask(data:AppData,r:RoleData,at:number,journal:LifeTask[],retry:boolean):LifeTask|null{
 if(r.activation||roleFrozen(r,at)||r.scene||lifeStageOccupied(r))return null;
 const w=monitorWindow(data,r,at),previous=monitorTaskFor(data,r,at,journal);
 if(w.start>at||w.start>=w.end||previous&&(!retry||['completed','quiet'].includes(previous.status))||retry&&!previous)return null;
 const attempt=(previous?.monitorAttempt||0)+1;
 if(attempt>100)return null;
 const task:LifeTask={id:monitorReceiptId(r.id,w.dateKey,w.start,attempt),roleId:r.id,dateKey:w.dateKey,at,from:w.start,to:at,monitorAnchor:w.start,monitorAttempt:attempt,status:'attempted',outputTokenLimit:8192};
 r.lifeTasks=[...(r.lifeTasks||[]),task];return task;
}
export function prepareMonitorSchedule(data:AppData,r:RoleData,task:LifeTask,blocked:[number,number][]){
 const w=monitorWindow(data,r,task.at),floor=task.monitorAttempt!>1?Math.max(w.start,task.at):w.start;
 const ticket=monitorTimelineTicket(data,r,task.at,task.id,floor,blocked);
 const facts={requestId:task.id,roleId:r.id,name:r.name,job:r.job,traits:r.traits,region:r.place,profile:r.profile,canon:roleCanonBoundary(r),memory:roleMemoryText(r,task.at),appointment:appointmentReservation(r,task.at)||null,dayStart:ticket.start,dayEnd:ticket.end,currentTime:task.at,timezone:ticket.zone,windows:ticket.monitor!.windows,afterMeeting:w.meeting?{endedAt:w.meeting.endedAt,finalKnownLocation:scenePlaceAt(r,w.meeting,w.meeting.endedAt!),note:'最后已知地点不代表此刻仍在那里；见面已结束，不再等待赴约。'}:null};
 const messages=[{role:'system',content:'[Elsewhere Daily Monitor] 只输出完整 JSON {requestId,roleId,life:[{id,from,to,action,where,activity,scene,destination?,paper?}]}。给角色安排独立的一日生活，符合身份、时代、性格及近期真实事实。每个 windows 区间（从当地 dayStart 起算的整数分钟）连续铺满，不重叠，不能越界，通常约8–9段，最多32段。activity 为18字内的具体活动，scene 为约50字自然日常描写；where 优先沿用已知地点，也可安排符合角色所在地区、时代和职业的具体虚构日常地点（例如常去的书房或工作间），不能冒充玩家实际位置或 GPS。地点、活动及描述用简体中文；不确定地点留空。普通生活时段可以自然变换房间或地点，不要求每次单列交通；若专门安排交通，使用 travel + destination（目的地必填），至少15分钟，出发地点未知时 where 留空。action 必须是 sleep/rest/work/eat/drink/walk/read/shop/social/travel。不得编造用户参与、重大承诺、重大消费、关系或已发生的重大事件。时间段从日界按计划提供，未来尚未发生；当天已过去且不与实际互动、已确认事实冲突的低影响日常可以补齐为角色生活模拟，不得编造用户参与或重大事实。会面后的新计划仅填剩余区间，不重演会面。已确认约见避开。\n【偶尔留下的生活物件】同一次日程响应可选附 paper，整个日程通常0–2件、最多3件，不是每项必填，无合适物件直接省略（整天没有也正常）。仅限角色自己的新模拟活动产生的低影响实物；activity/scene 自然说明物件是如何产生的，不增加叙述长度，不假定用户参与或真实消费。私人开车、步行、睡觉、在家做饭、只是逛店等没有物件时不要编造。遵守角色时代、地区、语言、货币和原作。不要输出HTML。可选数据：收据 {kind:"receipt",header:店名,subheader:店铺说明,items:[{name:商品名,qty:整数数量字符串,price:该行合计金额字符串}],subtotalAmount:小计字符串,taxAmount:税额字符串,totalAmount:合计字符串,currency:当地货币代码或符号,footerNote:可选}，金额不带货币符号，行金额之和=小计，小计+税=总额。电影/演出/公共交通等实际入场或购票才可 {kind:"ticket",header:票券签发方,subheader:电影名或实际线路/活动,showtime:实际场次时间,venueDetail:影厅或站台等,seat:座位（有座位时填写）,ticketType:可选, currency:可选,totalAmount:可选}。写便签、清单、信件或记录时可 {kind:"memo"|"list"|"letter"|"dossier",header:标题,bodyText:完整短正文,items:[{name:事项,checked:布尔值(可选)}],footerNote:可选署名}。每件物品完整独立，不是重复活动概述；用户未参与的生成细节仅属于模拟物件，不是用户事实。日期由应用附上。'}, {role:'user',content:JSON.stringify(facts)}];
 return {ticket,messages};
}
export function commitMonitorSchedule(data:AppData,r:RoleData,task:LifeTask,prepared:{ticket:TimelineTicket},raw:string,at:number){
 const t=prepared.ticket,w=monitorWindow(data,r,at);
 if(task.status!=='attempted'||task.monitorAnchor!==w.start||task.dateKey!==w.dateKey||roleFrozen(r,at)||r.scene||lifeStageOccupied(r)||t.zone!==(data.worldTimeZone||Intl.DateTimeFormat().resolvedOptions().timeZone))throw Error('生活来源或任务已变化');
 const source=raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,'');const payload=timelinePayload(source);
 const rows=payload?.life;
 if(!Array.isArray(rows)||rows.length>32||payload?.requestId!==task.id||payload?.roleId!==r.id)throw Error('生活响应不是完整JSON');
 const sorted=[...rows].sort((a,b)=>a.from-b.from);
 let index=0;
 for(const [from,to] of t.monitor!.windows){
  let cursor=from;
  while(cursor<to){const item=sorted[index++];if(!item||item.from!==cursor||!Number.isInteger(item.to)||item.to<=cursor||item.to>to||typeof item.activity!=='string'||!item.activity.trim()||item.activity.length>18||/[<>\u0000-\u001f]/.test(item.activity)||typeof item.scene!=='string'||!item.scene.trim()||item.scene.length>90||/[<>\u0000-\u001f]/.test(item.scene))throw Error('生活日程不完整');cursor=item.to;}
 }
 if(index!==rows.length)throw Error('生活日程超出范围');
 const staged={...r,events:[...r.events]};
 const result=applyTimeline(staged,t,payload,at);
 if(result.rejected||result.accepted.size!==rows.length)throw Error('生活时间线未通过校验');
 r.events=staged.events;task.status='completed';task.eventIds=[...result.accepted.values()].map(e=>e.id);
}
