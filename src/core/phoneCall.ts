import type {ChatMessage,RoleData,PhoneCallRecord,PhoneCallTurn,PhoneCallKind} from './types';

const statuses=new Set(['dialing','connected','ended','declined','cancelled','error','interrupted']);
const terminal=(status:string)=>status!=='dialing'&&status!=='connected';
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const timestamp=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const text=(v:unknown,max:number):v is string=>typeof v==='string'&&v.length<=max;
const active=(m:ChatMessage)=>!['retracted','superseded','deleted'].includes(String(m.status));
export const callLabel=(kind:PhoneCallKind)=>kind==='video'?'视频通话':'语音通话';
export const callStatusLabel=(s:PhoneCallRecord['status'])=>({dialing:'正在拨打',connected:'通话中',ended:'已结束',declined:'未接听',cancelled:'已取消',error:'连接失败',interrupted:'连接中断'}[s]);
export function callCards(r:RoleData):ChatMessage[]{return r.chats.filter(m=>m&&active(m)&&m.callRecord&&m.speaker==='note');}
export function callCard(r:RoleData,id:string):ChatMessage|undefined{return callCards(r).find(m=>m.callRecord?.id===id);}
export function currentCall(r:RoleData):PhoneCallRecord|undefined{return callCards(r).map(m=>m.callRecord!).find(c=>!terminal(c.status));}
export function callTurns(r:RoleData,id:string,through=Infinity):ChatMessage[]{return r.chats.filter(m=>active(m)&&m.callTurn?.id===id&&m.at<=through&&m.speaker!=='note').sort((a,b)=>a.at-b.at);}
export function callSpans(r:RoleData,at:number):[number,number][]{
 return callCards(r).flatMap(m=>{const c=m.callRecord!;if(!timestamp(c.connectedAt)||c.connectedAt>at)return [];const end=Math.min(c.endedAt??at,at);return end>c.connectedAt?[[c.connectedAt,end] as [number,number]]:[];});
}
export function createCallCard(id:string,kind:PhoneCallKind,at:number):ChatMessage{
 return {id,speaker:'note',kind:'call',status:'active',at,text:'【'+callLabel(kind)+' · 正在拨打】',callRecord:{id,kind,status:'dialing',startedAt:at}};
}
export function callCardText(c:PhoneCallRecord):string{return '【'+callLabel(c.kind)+' · '+callStatusLabel(c.status)+'】';}
export function finishCallCard(m:ChatMessage,status:Exclude<PhoneCallRecord['status'],'dialing'|'connected'>,at:number,reason=''):boolean{
 const c=m.callRecord;if(!c||terminal(c.status))return false;
 c.status=status;c.endedAt=Math.max(c.connectedAt??c.startedAt,at);c.reason=reason.slice(0,200);m.text=callCardText(c);return true;
}
export function recoverCalls(r:RoleData):boolean{
 let changed=false;
 for(const m of callCards(r)){const c=m.callRecord!;if(terminal(c.status))continue;
  changed=finishCallCard(m,'interrupted',Math.max(c.startedAt,c.connectedAt??0,callTurns(r,c.id).at(-1)?.at??0),'页面重新加载，未恢复旧通话')||changed;
 }
 return changed;
}
export function makeCallTurn(id:string,c:PhoneCallRecord,speaker:'me'|'char',at:number,original:string,zh='',description=''):ChatMessage{
 const turn:PhoneCallTurn={id:c.id,kind:c.kind,original,zh,description};
 const body=[description?'['+(c.kind==='video'?(speaker==='me'?'用户明确提供的镜头':'镜头与声音'):'听觉描述')+'：'+description+']':'',original].filter(Boolean).join('\n');
 return {id,speaker,at,kind:'call',status:'active',text:'['+callLabel(c.kind)+'] '+body,callTurn:turn};
}
export function validateCallMessages(messages:unknown):void{
 if(!Array.isArray(messages))return;
 const cards=new Map<string,PhoneCallRecord>();
 for(const m of messages){
  if(!object(m))continue;
  if(m.callRecord!==undefined){
   const c=m.callRecord;
   if(!object(c)||typeof c.id!=='string'||!c.id||c.id!==m.id||cards.has(c.id)||m.speaker!=='note'||m.kind!=='call'||!(c.kind==='voice'||c.kind==='video')||typeof c.status!=='string'||!statuses.has(c.status)||!timestamp(c.startedAt)||m.at!==c.startedAt||
     c.connectedAt!==undefined&&(!timestamp(c.connectedAt)||c.connectedAt<c.startedAt)||c.endedAt!==undefined&&(!timestamp(c.endedAt)||c.endedAt<Number(c.connectedAt??c.startedAt))||
     terminal(c.status)!==(c.endedAt!==undefined)||c.status==='connected'&&c.connectedAt===undefined||['declined','cancelled','error','dialing'].includes(c.status)&&c.connectedAt!==undefined||
     c.reason!==undefined&&!text(c.reason,200))throw Error('通话档案结构无效');
   cards.set(c.id,c as unknown as PhoneCallRecord);
  }
 }
 for(const m of messages){
  if(!object(m)||m.callTurn===undefined)continue;
  const t=m.callTurn;
  if(!object(t)||typeof t.id!=='string'||!(t.kind==='voice'||t.kind==='video')||!text(t.original,4000)||!text(t.zh,8000)||!text(t.description,2000)||(!t.original.trim()&&!t.description.trim())||m.kind!=='call'||!['me','char'].includes(String(m.speaker))||!timestamp(m.at))throw Error('通话发言结构无效');
  const c=cards.get(t.id);
  if(!c||c.kind!==t.kind||c.connectedAt===undefined||m.at<c.connectedAt||c.endedAt!==undefined&&m.at>c.endedAt||m.speaker==='me'&&t.zh!==''||m.speaker==='me'&&t.kind==='voice'&&t.description!=='')throw Error('通话发言来源无效');
 }
}
export type CallReply={action:'accept'|'decline'|'speak'|'hangup';original:string;zh:string;description:string};
export function parseCallReply(raw:string,kind:PhoneCallKind,opening:boolean):CallReply{
 let v:unknown;try{v=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*([\s\S]*?)\s*\x60\x60\x60$/i,'$1'));}catch{throw Error('通话回复不是有效 JSON');}
 if(!object(v)||typeof v.action!=='string'||!(opening?['accept','decline']:['speak','hangup']).includes(v.action)||!text(v.original,4000)||!text(v.zh,8000)||!text(v.description,2000))throw Error('通话返回格式无效');
 let original=v.original.trim(),zh=v.zh.trim(),description=v.description.trim();
 if([original,zh,description].some(s=>/<\/?(?:think|analysis|reasoning|elsewhere_[^>\s]+)>|\[\[(?:STICKER|PHOTO|VOICE|LOCATION):/i.test(s)))throw Error('通话内容包含无效内部标记');
 // Move only recognized paired sound/intonation cues; never strip spoken parentheses blindly.
 const a=original.match(/^[（(]([^()（）\n]+)[）)]\s*/),b=zh.match(/^[（(]([^()（）\n]+)[）)]\s*/);
 if(a&&b&&/^(?:(?:very |more )?(?:quietly|softly|gently|slowly|firmly|calmly|warmly|hesitantly|whispers?|sighs?|laughs?|chuckles?|pauses?|clears (?:his|her|their) throat|exhales?|inhales?)\b|(?:a |an |the )?(?:faint |soft |low |brief |quiet )?(?:click|sigh|laugh|chuckle|pause|breath|exhale|inhale|rustle|sound)\b)/i.test(a[1])&&/声|语气|呼吸|停顿|笑|叹|咳|沉默|喘|吸气|呼气|清嗓|哽咽/.test(b[1])){
  const cue=b[1].trim().replace(/[。！？；]+$/,'');if(!description.includes(cue))description=[description,cue+'。'].filter(Boolean).join('\n');
  original=original.slice(a[0].length).trim();zh=zh.slice(b[0].length).trim();
 }
 if(v.action==='decline'){if(original||zh||description)throw Error('拒接电话不应产生玩家可听见的内容');}
 else if(['accept','speak'].includes(v.action)&&(!original&&!description||kind==='video'&&!description))throw Error('通话缺少有效内容');
 if(!original&&zh||description.length>2000)throw Error('通话对白或描述无效');
 return {action:v.action as CallReply['action'],original,zh,description};
}
export function callPrompt(kind:PhoneCallKind,opening:boolean):string{
 const sensory=kind==='video'?'你只能看到玩家明确提供的镜头内画面，听到实际发言。不能读取真实摄像头、看见镜头外或读心。将自己的可见环境、动作、神态、视线、语气和可听声音自然融合成一段简体中文 description。接听或继续时 description 必填；可以只有动作或沉默。':'双方不在同一位置，只能听见声音、语气与可听背景音，不能看到对方。description 只写简体中文听觉描写，不写不可听见的动作、神态或衣着。';
 return '\n【实时模拟'+callLabel(kind)+'：最终输出契约】这是虚构世界内的实际电话，不是短信、戏剧、面对面或真实音视频采集。'+sensory+' 保留人物原本身份、语言、关系和独立意愿。original 仅实际说出口的自然原作语言对白；非中文对白同时给出完整中文译文 zh，中文原话则 zh 填空。description 永远中文，动作、语气、声音只在 description 中，两个对白字段不要插入旁白或括号提示；不代演玩家，不虚构位置或把计划当事实。只输出一个 JSON 对象 {"action":"'+(opening?'accept|decline':'speak|hangup')+'","description":"中文描写","original":"原文对白","zh":"中文译文"}。'+(opening?'根据性格和现实处境决定接听或拒接；拒接时其余三个字段必须为空。':'自然回应，也可在合理情况下主动挂断；挂断可带告别内容或为空。')+' 覆盖此前手机气泡、表情包及辅助块输出格式，不输出其他标记。';
}
