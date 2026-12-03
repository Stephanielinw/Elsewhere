import {presetObject,validateElsewherePreset,type ElsewherePreset,type PresetItem} from './elsewherePreset';

type Mode='chat'|'meeting'|'call';
type Scope=Exclude<Mode,'call'>;
const knownModes:Mode[]=['chat','meeting','call'];
type Entry=Omit<PresetItem,'id'>&{mode:Mode;sort_order:number};
type TextPresetPack={format:'parallel-text-preset';schemaVersion:1;name:string;modes:Mode[];entries:Entry[]};
const MAX=4*1024*1024, LIMIT=200;
const encoder=new TextEncoder();
const tightText=(v:unknown,max:number,required=false):v is string=>typeof v==='string'&&v.length<=max&&(!required||Boolean(v.trim()));
const mode=(v:unknown):v is Mode=>knownModes.includes(v as Mode);
const shape=(obj:Record<string,unknown>,keys:string[])=>Object.keys(obj).every(k=>keys.includes(k));
function parse(doc:unknown):TextPresetPack {
 if(!presetObject(doc)||doc.format!=='parallel-text-preset'||doc.schemaVersion!==1)throw Error('请选择 Parallel / Elsewhere 文本预设 V1，不支持第三方或私有库备份');
 if(!shape(doc,['format','schemaVersion','name','modes','entries','exportedAt'])||(doc.exportedAt!==undefined&&!tightText(doc.exportedAt,50))||!tightText(doc.name,200,true)||!Array.isArray(doc.modes)||!doc.modes.length||!doc.modes.every(mode)||new Set(doc.modes).size!==doc.modes.length||!Array.isArray(doc.entries)||!doc.entries.length||doc.entries.length>LIMIT)throw Error('文本预设名称、范围或条目数无效');
 const modes=doc.modes as Mode[];
 const entries=doc.entries.map((v,i):Entry=>{
   if(!presetObject(v)||!shape(v,['mode','name','role','enabled','content','sort_order','group','source_id','origin','raw_name'])||!mode(v.mode)||!modes.includes(v.mode)||!tightText(v.name,100,true)||(v.role!=='system'&&v.role!=='user'&&v.role!=='assistant')||(v.mode==='call'&&v.role!=='system')||typeof v.enabled!=='boolean'||!tightText(v.content,60000)||typeof v.sort_order!=='number'||!Number.isInteger(v.sort_order)||v.sort_order<0||v.sort_order>10000||(v.group!==undefined&&!tightText(v.group,70))||['source_id','origin','raw_name'].some(k=>v[k]!==undefined&&!tightText(v[k],200)))throw Error(`第 ${i+1} 条文本预设无效`);
   return {mode:v.mode,name:v.name,role:v.role,enabled:v.enabled,content:v.content,sort_order:v.sort_order,...(v.group===undefined?{}:{group:v.group as string})};
 });
 if(modes.some(m=>!entries.some(e=>e.mode===m)))throw Error('文件声明了没有条目的范围');
 return {format:'parallel-text-preset',schemaVersion:1,name:doc.name,modes,entries};
}
export function readTextPresetPack(raw:Uint8Array):TextPresetPack {
 if(!raw.byteLength||raw.byteLength>MAX)throw Error('文本预设为空或超过 4 MB');
 let doc:unknown;
 try{doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));}catch{throw Error('文本预设不是有效 JSON');}
 return parse(doc);
}
export function selectTextPreset(pack:TextPresetPack,scope:Scope):{preset:ElsewherePreset;omitted:Mode[]} {
 const selected=pack.entries.filter(e=>e.mode===scope).sort((a,b)=>a.sort_order-b.sort_order);
 if(!selected.length)throw Error('文件没有此入口可用的条目；不会套用到其他范围');
 const preset=validateElsewherePreset({format:'elsewhere-preset',schemaVersion:1,id:scope==='chat'?'phone-standalone':`shared-novel-${globalThis.crypto?.randomUUID?.()||Date.now()}`,name:pack.name,description:'',entries:selected.map(({mode,sort_order,...item},i)=>({...item,id:`exchange-${i+1}`}))});
 return {preset,omitted:pack.modes.filter(m=>m!==scope)};
}
export function omittedTextPresetScopes(omitted:Mode[]):string {
 const labels={chat:'普通手机聊天',meeting:'小说／见面',call:'语音通话'};
 return omitted.length?`不会导入：${omitted.map(m=>labels[m]).join('、')}。`:'';
}
export function novelToTextPreset(preset:ElsewherePreset,mode:Scope='meeting'):TextPresetPack {
 const own=validateElsewherePreset(preset);
 return parse({format:'parallel-text-preset',schemaVersion:1,name:own.name,modes:[mode],entries:own.entries.map(({id,...e},sort_order)=>({...e,mode,sort_order}))});
}
export function textPresetBytes(pack:TextPresetPack):Uint8Array {
 const raw=encoder.encode(JSON.stringify(parse(pack)));
 if(raw.byteLength>MAX)throw Error('导出的文本预设超过 4 MB');
 return raw;
}
export function isTextPresetPack(raw:Uint8Array):boolean {
 try{const doc:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));return presetObject(doc)&&doc.format==='parallel-text-preset';}catch{return false;}
}
