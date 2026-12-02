import type {RoleData} from './types';
import {collectRoleLife} from './roleLife';
import {getActiveMessages} from './revisions';
import {worldHour} from './worldClock';
export type PaceMode='off'|'daily'|'active';
export const proactiveMode=(v:unknown):PaceMode=>v==='off'||v==='active'?v:'daily';
const minute=60000;
export type ActivityKind='idle'|'work'|'errand'|'occupied'|'sleep'|'unknown';
export function activityKind(value:string):ActivityKind {
 if(/睡觉|睡眠|熟睡|\bsleep\b|\basleep\b/i.test(value))return 'sleep';
 if(/开会|会议|上课|手术|驾驶|开车|\bmeeting\b|\bclass\b|\bdriv(?:e|ing)\b|\btravel\b|途中/i.test(value))return 'occupied';
 if(/工作|学习|办公|\bwork\b|\bstudy\b|\bpractice\b|\borganize\b/i.test(value))return 'work';
 if(/吃饭|购物|散步|买了|\b(?:eat|walk|shop|care)\b/i.test(value))return 'errand';
 if(/休息|空闲|阅读|咖啡|闲聊|\b(?:rest|read|drink|social)\b/i.test(value))return 'idle';
 return 'unknown';
}
export function currentPaceActivity(r:RoleData,at:number){
 const {events,historicalProfileEventIds}=collectRoleLife(r,at);
 const current=events.filter(e=>!historicalProfileEventIds.has(e.id)&&e.lifeRecord&&e.at<=at&&e.lifeRecord.until>at&&(!e.lifeRecord.timeline||e.lifeRecord.timeline.state==='running'&&e.lifeRecord.timeline.generatedAt<=at)).at(-1);
 if(!current||!current.lifeRecord)return {kind:'unknown' as ActivityKind,key:'unknown',until:0};
 const kind=activityKind(current.lifeRecord.action+' '+current.title);
 return {kind,key:kind+':'+current.id+':'+current.lifeRecord.until,until:current.lifeRecord.until};
}
function range(seed:string,min:number,max:number){let h=0;for(const c of seed)h=(Math.imul(h,31)+c.charCodeAt(0))|0;return min+(h>>>0)%(max-min+1);}
export function paceDelay(r:RoleData,anchor:number,at:number,activity=currentPaceActivity(r,at)){
 const rows=getActiveMessages(r.chats).filter(m=>m.at<=anchor&&!m.callRecord);
 const lastUser=rows.filter(m=>m.speaker==='me').at(-1),lastReply=rows.filter(m=>m.speaker==='char').at(-1);
 const urgent=Boolean(lastUser&&/急事|紧急|快回|在门口|我到了|等你|urgent|emergency/i.test(lastUser.text));
 const seed=r.id+'|'+r.traits+'|'+(lastUser?.id||anchor)+'|'+activity.key;
 let mins:number;
 if(activity.kind==='sleep'||activity.kind==='occupied')return {key:activity.key,dueAt:Math.max(anchor,activity.until)+minute};
 if(urgent)mins=range(seed,1,3);
 else if(activity.kind==='work')mins=range(seed,20,90);
 else if(activity.kind==='errand')mins=range(seed,5,30);
 else if(lastUser&&lastReply&&(lastReply.replyTo||lastReply.replySourceIds?.length)&&lastUser.at>=lastReply.at&&lastUser.at-lastReply.at<=3*minute)mins=range(seed,1,3);
 else if(activity.kind==='idle')mins=range(seed,1,20);
 else mins=range(seed,5,35);
 // anchor is the end of the one-minute collection window.
 return {key:activity.key,dueAt:anchor+Math.max(0,mins-1)*minute};
}
export function outreachAllowed(r:RoleData,at:number,zone:string){
 const hour=Number(worldHour(at,zone).slice(0,2));
 if(hour>=23||hour<8)return false;
 const latest=getActiveMessages(r.chats).filter(m=>m.speaker==='me'&&m.at<=at).at(-1);
 if(latest&&at-latest.at<4*3600000&&!/醒了|起床|不睡了|awake|woke up/i.test(latest.text)&&/晚安|睡觉|睡了|去睡|good ?night|going to bed/i.test(latest.text))return false;
 return !['sleep','occupied','work'].includes(currentPaceActivity(r,at).kind);
}
