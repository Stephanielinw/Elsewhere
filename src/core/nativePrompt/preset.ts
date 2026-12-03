import type {NativeProfile,NativeState,NativePromptEdit,NativeCustomPrompt} from './types';
export const NATIVE_MARKERS=['personaDescription','worldInfoBefore','charDescription','charPersonality','scenario','worldInfoAfter','dialogueExamples','chatHistory'] as const;
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
function fail(message:string):never{throw new Error(message);}
function text(value:unknown,label:string,max:number):string{if(typeof value!=='string'||value.length>max)fail(label+' 格式无效');return value;}
function safeKey(key:string):boolean{return !['__proto__','prototype','constructor'].includes(key);}
export function nativeSafetyReason(name:string,content:string):string|undefined{
 return /(?:<script\b|javascript:|<iframe\b)/i.test(name+' '+content)?'不执行脚本或内嵌页面':undefined;
}
export function createNativeState(): NativeState {
  const profile=():NativeProfile=>({overrides:{},style:'',length:{min:600,max:1200},output:{scene:true,summary:true,characters:false,auxiliary:false}});
  return {schema:1,revision:0,enabled:false,preset:null,profiles:{meeting:profile(),theatre:profile()}};
}
export function validatePromptEdit(value:unknown):NativePromptEdit {
  if(!object(value))fail('Prompt 编辑格式无效');const edit:NativePromptEdit={};
  for(const [key,v]of Object.entries(value)){
    if(key==='name'||key==='content')edit[key]=text(v,key,key==='name'?500:1000000);
    else if(key==='role'){if(v!=='system'&&v!=='assistant'&&v!=='user')fail('Role 无效');edit.role=v;}
    else if(key==='position'){if(v!==0&&v!==1)fail('Position 只支持 Relative / In-Chat');edit.position=v;}
    else if(key==='depth'||key==='injectionOrder'){if(typeof v!=='number'||!Number.isInteger(v)||v<0||v>10000)fail('Depth / Order 应为 0–10000 的整数');edit[key]=v;}
    else fail('Prompt 编辑包含不支持的字段');
  }return edit;
}
export function validateProfile(value: unknown): NativeProfile {
  if(!object(value)||!object(value.overrides)||!object(value.length)||!object(value.output))fail('模式配置不完整');
  const {min,max}=value.length;
  if(typeof min!=='number'||typeof max!=='number'||!Number.isInteger(min)||!Number.isInteger(max)||min<1||max<min||max>50000)fail('字数范围应为 1–50000 的整数，最少不能超过最多');
  const overrides:Record<string,boolean>={};
  for(const [k,v] of Object.entries(value.overrides)){if(!safeKey(k)||typeof v!=='boolean')fail('条目覆盖设置无效');overrides[k]=v;}
  if(Object.keys(overrides).length>1000)fail('条目覆盖数量超限');
  const style=text(value.style,'文风',2000),output=value.output;
  for(const k of ['scene','summary','characters','auxiliary'])if(typeof output[k]!=='boolean')fail('输出选项必须是布尔值');
  const profile:NativeProfile={overrides,style,length:{min,max},output:{scene:output.scene===true,summary:output.summary===true,characters:output.characters===true,auxiliary:output.auxiliary===true}};
  if(value.edits!==undefined){if(!object(value.edits)||Object.keys(value.edits).length>1000)fail('Prompt 编辑数量无效');profile.edits={};for(const [id,edit]of Object.entries(value.edits)){if(!safeKey(id)||id.length>200)fail('编辑 ID 无效');profile.edits[id]=validatePromptEdit(edit);}}
  if(value.order!==undefined){if(!Array.isArray(value.order)||value.order.length>1100||value.order.some(id=>typeof id!=='string'||!safeKey(id))||new Set(value.order).size!==value.order.length)fail('排序覆盖格式或重复项无效');profile.order=[...value.order];}
  if(value.customPrompts!==undefined){if(!Array.isArray(value.customPrompts)||value.customPrompts.length>100)fail('自建条目最多 100 个');const used=new Set<string>();profile.customPrompts=value.customPrompts.map((v)=>{if(!object(v)||typeof v.identifier!=='string'||!v.identifier.startsWith('custom:')||v.identifier.length>200||used.has(v.identifier))return fail('自建条目 ID 无效或重复');used.add(v.identifier);const {identifier,...rest}=v;const edit=validatePromptEdit(rest);if(typeof edit.name!=='string'||!edit.name.trim()||typeof edit.content!=='string'||!edit.role||edit.position===undefined||edit.depth===undefined||edit.injectionOrder===undefined)return fail('自建条目字段不完整');return {identifier,name:edit.name,content:edit.content,role:edit.role,position:edit.position,depth:edit.depth,injectionOrder:edit.injectionOrder} satisfies NativeCustomPrompt;});}
  return profile;
}
