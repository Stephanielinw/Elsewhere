import {nativeSafetyReason,validateProfile,validatePromptEdit} from './preset';
import {isNativePreset,projectNativeProfile} from './nativePreset';
import type {NativeCustomPrompt,NativeMode,NativePreset,NativeProfile,NativePrompt,NativePromptEdit} from './types';
export const isPromptHeading=(p:NativePrompt)=>/^(?:━|——|==|---)/u.test(p.name.trim())||/display-section/.test(p.identifier);
export const isPromptPinned=(p:NativePrompt)=>p.marker||isPromptHeading(p)||p.position!==0||/必开.*(?:别动|固定位置)|勿动/.test(p.name);
export function applyNativeProfile(preset:NativePreset,input:NativeProfile):NativePreset {
  const profile=isNativePreset(preset)?projectNativeProfile(preset,input):validateProfile(input),byId=new Map(preset.prompts.map(p=>[p.identifier,p]));
  for(const [id,patch]of Object.entries(profile.edits||{})){
    const original=byId.get(id);if(!original)throw new Error('编辑引用的原条目已不存在，请更新配置');
    if(original.marker)throw new Error('Marker 不支持正文或注入编辑');if(original.blockedReason)throw new Error('受保护条目不可编辑或启用');
    const prompt={...original,...patch};prompt.blockedReason=nativeSafetyReason(prompt.group+' '+prompt.name,prompt.content);if(prompt.blockedReason)throw new Error(prompt.blockedReason);byId.set(id,prompt);
  }
  const order=preset.order.map(p=>({...p})),customIds=new Set((profile.customPrompts||[]).map(p=>p.identifier));
  for(const custom of profile.customPrompts||[]){
    if(byId.has(custom.identifier))throw new Error('自建条目与原件 ID 冲突');
    const blockedReason=nativeSafetyReason(custom.name,custom.content);if(blockedReason)throw new Error(blockedReason);
    byId.set(custom.identifier,{...custom,marker:false,originalEnabled:true,group:'用户自建',styleEntry:false});order.push({identifier:custom.identifier,enabled:true});
  }
  if(profile.order){
    const all=new Set(order.map(e=>e.identifier));if(profile.order.length!==all.size||profile.order.some(id=>!all.has(id)))throw new Error('排序覆盖与当前条目不一致，请恢复排序或重新检查更新');
    const anchors=order.filter(e=>isPromptPinned(byId.get(e.identifier)!)).map(e=>e.identifier);
    const actual=profile.order.filter(id=>isPromptPinned(byId.get(id)!));if(anchors.join('\n')!==actual.join('\n'))throw new Error('不能移动 Marker、固定条目或 In-Chat 深度注入项');
    let segment=0;const expected=new Map<string,string>();let group='';
    for(const e of order){const p=byId.get(e.identifier)!;if(isPromptPinned(p)){segment++;continue;}if(!customIds.has(e.identifier))expected.set(e.identifier,segment+'|'+p.group);}
    segment=0;let previousSegment='';const runs:string[]=[];
    for(const id of profile.order){const p=byId.get(id)!;if(isPromptPinned(p)){segment++;continue;}if(expected.has(id)){const key=segment+'|'+p.group;if(expected.get(id)!==key)throw new Error('普通条目不能跨越固定上下文位置');if(key!==previousSegment){runs.push(key);previousSegment=key;}}}
    const originalRuns:string[]=[];for(const e of order){const key=expected.get(e.identifier);if(key&&key!==group){originalRuns.push(key);group=key;}}if(runs.join('\n')!==originalRuns.join('\n'))throw new Error('不能拖动条目打乱作者分组');
    const items=new Map(order.map(e=>[e.identifier,e]));order.splice(0,order.length,...profile.order.map(id=>items.get(id)!));
  }
  return {...preset,prompts:[...byId.values()],order};
}
export function editPrompt(preset:NativePreset,profile:NativeProfile,id:string,patch:NativePromptEdit):NativeProfile {
  const custom=profile.customPrompts?.find(p=>p.identifier===id),edit=validatePromptEdit(patch);
  const next=custom?{...profile,customPrompts:profile.customPrompts!.map(p=>p.identifier===id?{...p,...edit}:p)}:{...profile,edits:{...profile.edits,[id]:{...profile.edits?.[id],...edit}}};
  applyNativeProfile(preset,next);return validateProfile(next);
}
export function addPrompt(preset:NativePreset,profile:NativeProfile,prompt:NativeCustomPrompt):NativeProfile {
  const next={...profile,customPrompts:[...(profile.customPrompts||[]),prompt],...(profile.order?{order:[...profile.order,prompt.identifier]}:{})};applyNativeProfile(preset,next);return validateProfile(next);
}
export function movePrompt(preset:NativePreset,profile:NativeProfile,id:string,direction:-1|1):NativeProfile {
  const effective=applyNativeProfile(preset,profile),order=effective.order.map(p=>p.identifier),index=order.indexOf(id),other=index+direction;
  const map=new Map(effective.prompts.map(p=>[p.identifier,p]));const a=map.get(id),b=map.get(order[other]);
  if(!a||!b||isPromptPinned(a)||isPromptPinned(b)||a.blockedReason||b.blockedReason||(a.group!==b.group&&!(profile.customPrompts||[]).some(p=>p.identifier===a.identifier)))throw new Error('仅可在同组内移动相邻普通相对条目；固定或深度注入项不可拖动');
  [order[index],order[other]]=[order[other],order[index]];const next={...profile,order};applyNativeProfile(preset,next);return validateProfile(next);
}
