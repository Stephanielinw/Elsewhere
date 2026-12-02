import type {ActiveFocusSession,CompletedFocusSession,FocusParticipantState,RoleData,FocusMoment} from './types';
import {computeFocusElapsedMs} from './focus';
import {roleFrozen} from './roleFreeze';
import {currentPaceActivity} from './chatPace';
import {remoteOnly} from './roleRemote';
const minute=60000;
export function studyChannel(r:RoleData):'in_person'|'video' {
 return r.scene&&!r.scene.endedAt&&!remoteOnly(r)?'in_person':'video';
}
export function studyAvailable(r:RoleData,at:number){
 return !roleFrozen(r,at)&&!r.play&&!r.chatTiming?.inFlight&&!r.pendingReplies?.length&&!['sleep','occupied','errand'].includes(currentPaceActivity(r,at).kind);
}
export function studyActiveIds(s:ActiveFocusSession){
 return (s.participantRoleIds||[]).filter(id=>s.participants?.find(p=>p.roleId===id)?.presence!=='left');
}
export function studyParticipantMs(p:FocusParticipantState|undefined,end:number,fallback:number){
 if(p?.joinedAt===undefined)return fallback;
 return Math.max(0,(p.spans||[]).reduce((total,[a,b])=>total+Math.max(0,b-a),0)+(p.attendingSince!==undefined?Math.max(0,Math.min(end,p.leftAt??end)-p.attendingSince):0));
}
export function studySpans(s:ActiveFocusSession|CompletedFocusSession,id:string,end:number):[number,number][]{
 const p=s.participants?.find(x=>x.roleId===id);
 if(p?.joinedAt===undefined)return (s.participantRoleIds||[]).includes(id)?[[s.startedAt,end]]:[];
 return [...(p.spans||[]),...(p.attendingSince!==undefined?[[p.attendingSince,Math.min(end,p.leftAt??end)] as [number,number]]:[])].filter(([a,b])=>b>a);
}
function closeSpan(p:FocusParticipantState,at:number){
 if(p.attendingSince!==undefined){if(at>p.attendingSince)(p.spans||=[]).push([p.attendingSince,at]);delete p.attendingSince;}
}
function openSpan(p:FocusParticipantState,at:number){if(p.presence==='present'&&p.attendingSince===undefined)p.attendingSince=at;}
export function studyInit(s:ActiveFocusSession,roles:RoleData[],at:number){
 s.studyRoom={departures:0,checkpointAt:at,joinChecked:[...(s.invitedRoleIds||[])],nextJoinAt:at+5*minute};
 for(const p of s.participants||[]){const r=roles.find(r=>r.id===p.roleId);if(!p.accepted||!r)continue;
  p.presence='present';p.channel=studyChannel(r);p.sceneId=p.channel==='in_person'?r.scene?.id:undefined;p.ownTask=r.job?'处理与'+r.job+'有关的手头事务':'处理自己的待办';p.joinedAt=at;p.spans=[];p.attendingSince=at;
  p.statusText=(p.channel==='in_person'?'线下同桌':'视频连线')+' · '+p.ownTask;
  delete p.currentThought;
 }
}
export function studyMoment(s:ActiveFocusSession,p:FocusParticipantState,at:number,event:NonNullable<FocusMoment['presenceEvent']>,detail:string){
 const m:FocusMoment={id:'study_'+s.id+'_'+s.moments.length,source:'focus-live-log',index:s.moments.length,at,icon:'·',title:p.roleName+' · '+({join:'加入自习室',away:'暂时离席',return:'返回自习室',leave:'告别离开'}[event]),detail,roleId:p.roleId,roleName:p.roleName,channel:p.channel,presenceEvent:event};
 s.moments.push(m);return m;
}
export function studyPresence(s:ActiveFocusSession,id:string,next:'present'|'away'|'left',at:number,words:string){
 const p=s.participants?.find(p=>p.roleId===id&&p.accepted);
 if(!p||p.presence==='left'||p.presence===next||!words.trim())return false;
 closeSpan(p,at);p.presence=next;
 if(next==='left'){p.leftAt=at;delete p.currentThought;}
 if(next==='present'&&s.status==='running')openSpan(p,at);
 p.statusText=next==='left'?'已告别退出':next==='away'?'暂时离席':(p.channel==='video'?'视频连线':'线下同桌')+' · '+(p.ownTask||'处理自己的任务');
 studyMoment(s,p,at,next==='left'?'leave':next==='away'?'away':'return',words.trim().slice(0,220));
 return true;
}
export function studyAccept(s:ActiveFocusSession,r:RoleData,at:number,accept:boolean){
 const room=s.studyRoom;if(!room||room.pending?.roleId!==r.id)return false;
 const reason=room.pending.reason;delete room.pending;
 if(!accept||!studyAvailable(r,at)||s.status!=='running')return true;
 const p:FocusParticipantState={roleId:r.id,roleName:r.name,accepted:true,reason,statusText:'已加入自习室',presence:'present',channel:studyChannel(r),ownTask:r.job?'处理与'+r.job+'有关的手头事务':'处理自己的待办',joinedAt:at,attendingSince:at,spans:[]};
 if(p.channel==='in_person')p.sceneId=r.scene?.id;
 (s.participants||=[]).push(p);(s.participantRoleIds||=[]).push(r.id);s.companion=true;s.ownerId??=r.id;
 studyMoment(s,p,at,'join',p.channel==='video'?'已接通模拟视频，一起处理各自的任务。':'已在现场加入，一起处理各自的任务。');return true;
}
// Visibility/pagehide can both fire. A paused room consumes no additional departure.
export function studyPause(s:ActiveFocusSession,at:number){
 if(!s.studyRoom||s.status!=='running')return false;
 s.elapsedMs=computeFocusElapsedMs(s,at);s.runSince=null;s.status='paused';
 s.studyRoom.departures++;s.studyRoom.checkpointAt=at;
 for(const p of s.participants||[])closeSpan(p,at);
 return true;
}
export function studyResume(s:ActiveFocusSession,at:number){
 if(!s.studyRoom||s.status!=='paused'||s.studyRoom.departures>=4)return false;
 s.runSince=at;s.status='running';s.studyRoom.checkpointAt=at;s.studyRoom.nextJoinAt=at+5*minute;
 s.nextLiveLogDueAt=at+3*minute;for(const p of s.participants||[])openSpan(p,at);return true;
}
export function studyClose(s:ActiveFocusSession,at:number){for(const p of s.participants||[])closeSpan(p,at);}
export function studyCompany(s:ActiveFocusSession,id:string){
 const p=s.participants?.find(p=>p.roleId===id);
 return p?.presence==='present'&&s.participants?.some(other=>other.roleId!==id&&other.accepted&&other.presence==='present'&&(other.channel==='in_person'||p.channel==='video'))||false;
}
export function studyPromptContext(s:ActiveFocusSession,id:string){
 const p=s.participants?.find(p=>p.roleId===id);
 return '当前状态：'+(p?.presence==='away'?'暂时离席，只能决定继续离席、告别或返回；未返回前不能描述同桌或视频里新发生的事。':'在场。')+' 陪伴方式：'+(p?.channel==='in_person'?'与用户同桌线下自习':'模拟视频通话，各自在自己的地点自习')+'。自己的任务：'+(p?.ownTask||'自己的待办')+'。'+(studyCompany(s,id)?'同一自习室可能有其他参与者；只知道可见的匿名人物或视频窗口，不知道其身份、私人内容或关系。':'没有已确认的其他参与者可见。')+' 视频不能触碰用户或现场物品；只能依据已记录的可见/可听信息，不虚构用户动作、任务完成或私人身份。';
}
