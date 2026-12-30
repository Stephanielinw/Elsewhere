import type {ChatMessage,RoleData,SceneData} from './types';
import {scenePlaceAt} from './messageProvenance';

export interface SceneMonitorSnapshot {roleId:string;sceneId:string;messageId:string;text:string;revision:number;activity:string;scene:string;quote:string}
function safe(value:unknown,max:number):value is string{return typeof value==='string'&&!!value.trim()&&value.length<=max&&!/[<>\u0000-\u001f]/.test(value);}
export function sceneMonitorSnapshot(roleId:string,sceneId:string,requestId:string,message:ChatMessage,payload?:string):SceneMonitorSnapshot|undefined{
 try{
  const data=JSON.parse(payload||'null'),value=data?.monitor;
  if(data?.roleId!==roleId||data?.sceneId!==sceneId||data?.requestId!==requestId||message.speaker!=='char'||!safe(value?.activity,18)||!safe(value?.scene,90)||!safe(value?.quote,250)||!message.text.includes(value.quote))return;
  return {roleId,sceneId,messageId:message.id,text:message.text,revision:message.revisionCount||0,activity:value.activity.trim(),scene:value.scene.trim(),quote:value.quote};
 }catch{return;}
}
export function readSceneMonitor(role:RoleData,scene:SceneData,m:ChatMessage):SceneMonitorSnapshot|undefined{
 const v=m.sceneMonitor;
 return v&&v.roleId===role.id&&v.sceneId===scene.id&&v.messageId===m.id&&v.text===m.text&&v.revision===(m.revisionCount||0)&&m.speaker==='char'&&m.status!=='retracted'&&safe(v.activity,18)&&safe(v.scene,90)&&safe(v.quote,250)&&m.text.includes(v.quote)?v:undefined;
}
export function sceneMonitorInstruction(roleId:string,sceneId:string,requestId:string){
 return '[Elsewhere Meeting Monitor] 面对面正文照常写；在同一个末尾 <elsewhere_scene_event> JSON 中附加 monitor:{activity,scene,quote}，即本轮确已发生的角色行动的简短标题（18字内）、约50字具体动作与环境描写和正文内原句（250字内）。仅概括已写出的实际叙事，不替玩家行动，不添加未来计划、脑补地点或剧情，不影响原有 event（如无事件仅保留 monitor）。外层身份字段：'+JSON.stringify({requestId,roleId,sceneId})+'。不增加其他标签或解释。';
}
/** Each span uses the existing, revision-aware scene location evidence. No inferred movement. */
export function sceneMonitorSegments(role:RoleData,scene:SceneData,messages:ChatMessage[],cutoff:number){
 const rows:{id:string;where:string;messages:ChatMessage[];snapshot?:SceneMonitorSnapshot}[]=[];
 const changes=role.events.filter(e=>e.sceneChange?.sceneId===scene.id&&e.at<=cutoff&&e.status!=='retracted'&&e.status!=='superseded');
 for(const m of messages.filter(m=>m.speaker!=='note').sort((a,b)=>a.at-b.at)){
  const changedAt=Math.max(m.at,...changes.filter(e=>e.sceneChange!.after.locationEvidence?.sources?.some(s=>s.id===m.id)).map(e=>e.at));
  let where=scenePlaceAt(role,scene,Math.min(cutoff,changedAt));
  // Legacy scenes have no timestamped location history; their archived location
  // can be displayed, but must never imply a specific movement.
  if(where==='地点未确认'&&!scene.locationEvidence&&!scene.agreement&&!changes.length&&scene.endedAt!==undefined&&scene.endedAt<=cutoff)where=scenePlaceAt(role,scene,cutoff);
  let row=rows.at(-1);
  if(!row||row.where!==where){row={id:'fp_scene_'+scene.id+(rows.length?':'+m.id:''),where,messages:[]};rows.push(row);}
  row.messages.push(m);
  const snapshot=readSceneMonitor(role,scene,m);if(snapshot)row.snapshot=snapshot;
 }
 return rows;
}
