import type {AppData,ChatMessage} from './types';
import {voiceProvider,hasVoiceMarker,simulatedVoicePrompt} from './voiceProvider';
import {splitStickerBubbles,stickerMessageFields} from './stickers';
import {photoReplyFields,photoPrompt} from './chatPhotos';
import {hasLocationMarker,locationPrompt,readLocationReply} from './chatLocation';

export interface BilingualBubble {original:string;zh:string}
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const privateMarkup=/<\/?(?:think|analysis|reasoning|elsewhere_[\w-]+)\b/i;
export const naturalChatLanguage='原文默认使用该角色根据其原作、人设、成长背景及实际交流情境最自然使用的语言。玩家使用中文、中文系统提示、旧中文聊天记录或阅读译文不构成角色会中文的证据，也不构成切换语言的理由。只有角色明确的语言能力和具体情境支持时才自然切换，不编造语言能力。保留人物语气、称呼、俚语和幽默。';
export const bilingualChatContract='\n【最终手机回复格式 · 覆盖之前的中文回复及气泡格式指令】'+naturalChatLanguage+' 输出一个 JSON 对象 {"bubbles":[{"original":"角色实际发送的原文","zh":"对应的简体中文阅读译文"}]}。数组中每个元素对应一条独立手机消息；按人物习惯自然决定数量，不机械拆句。非中文原文必须同一次返回完整、忠实、自然的中文 zh，保持原有情绪、停顿与称呼，不增加解释或旁白；已经是中文或纯表情则 zh 为空。使用已有表情包时 original 严格为 [[STICKER: id]]，zh 为空，独占一条。原文与译文不可混合。保留此前要求的所有独立辅助控制块（如主动联系、私人状态、场景和时间线），按原有协议附在 JSON 正文之外，不放进 bubbles；主动联系决定不发送时无需气泡。禁止为翻译改变角色的实际说话语言。'+photoPrompt+simulatedVoicePrompt+locationPrompt;
export function bilingualFields(data:AppData,row:BilingualBubble):Pick<ChatMessage,'kind'|'text'|'sticker'|'mediaId'|'caption'|'translationZh'|'photoKind'|'photoDescription'>{
 const location=readLocationReply(row.original,row.zh);
 if(location)return {kind:'chat',text:location.original,...(location.zh?{translationZh:location.zh}:{})};
 if(hasVoiceMarker(row.original)&&!voiceProvider.parse(row.original))throw Error('模拟语音消息格式无效');
 const photo=photoReplyFields(row.original,row.zh);if(photo)return photo;
 const fields=stickerMessageFields(data,row.original);
 return {...fields,...(fields.kind==='chat'&&row.zh&&row.zh!==row.original?{translationZh:row.zh}:{})};
}
/** Structured replies use the Parallel original/zh protocol. Historical/plain provider replies remain readable;
 * no invented translation or second request. Reject malformed JSON and control markup instead of publishing them. */
export function parseBilingualChat(data:AppData,raw:string,legacySplit:(value:string)=>string[]):BilingualBubble[]{
 let source=String(raw??'').trim();
 const fenced=source.match(/^\x60\x60\x60(?:json)?\s*([\s\S]*?)\s*\x60\x60\x60$/i);if(fenced)source=fenced[1].trim();
 if(!source)return [];
 if(/^\s*(?:\{|\[|\x60\x60\x60json)/i.test(source)&&!source.startsWith('[[STICKER:')){
  // A normal plain reply may start with a bracket (e.g. a quoted stage direction).
  if(source.startsWith('{')||/^\[\s*(?:\{|"|\])/.test(source)||/^\x60\x60\x60json/i.test(source)){
   let parsed:unknown;try{parsed=JSON.parse(source);}catch{throw Error('双语消息格式无效');}
   if(!object(parsed)||!Array.isArray(parsed.bubbles)||!parsed.bubbles.length||parsed.bubbles.length>32)throw Error('双语气泡数组无效');
   return parsed.bubbles.map((row:unknown)=>{
    if(!object(row)||typeof row.original!=='string'||typeof row.zh!=='string')throw Error('双语气泡字段无效');
    const original=row.original.trim(),zh=row.zh.trim();
    if(!original||original.length>4000||zh.length>8000||/[\r\n]|\|\|\|/.test(original)||privateMarkup.test(original)||privateMarkup.test(zh)||/\[\[\s*STICKER\b/i.test(zh))throw Error('双语气泡内容无效');
    const location=readLocationReply(original,zh);if(location)return location;
    if(hasLocationMarker(zh))throw Error('模拟定位消息格式无效');
    if(hasVoiceMarker(original)){
     const spoken=voiceProvider.parse(original),translated=hasVoiceMarker(zh)?voiceProvider.parse(zh):zh;
     if(!spoken||hasVoiceMarker(zh)&&!translated)throw Error('模拟语音消息格式无效');
     return {original,zh:translated===spoken?'':translated};
    }
    const photo=photoReplyFields(original,zh);if(photo)return {original:'[[PHOTO: '+photo.photoDescription+']]',zh:''};
    const fields=stickerMessageFields(data,original);
    return {original,zh:fields.kind==='sticker'||zh===original?'':zh};
   });
  }
 }
 if(privateMarkup.test(source))throw Error('手机回复包含未解析的控制标记');
 if(/\[\[\s*PHOTO\b/i.test(source)||hasVoiceMarker(source)||hasLocationMarker(source)){
  const rows:BilingualBubble[]=[],plain:string[]=[];
  const flush=()=>{if(plain.length)rows.push(...splitStickerBubbles(data,plain.splice(0).join('\n'),legacySplit).map(original=>({original,zh:''})));};
  for(const part of source.split(/\r?\n|\|\|\|/)){if(hasLocationMarker(part)){flush();rows.push(readLocationReply(part.trim(),'')!);}else if(hasVoiceMarker(part)){flush();const original=part.trim();if(!voiceProvider.parse(original))throw Error('模拟语音消息格式无效');rows.push({original,zh:''});}else if(/\[\[\s*PHOTO\b/i.test(part)){flush();const photo=photoReplyFields(part.trim(),'');if(!photo)throw Error('照片格式无效');rows.push({original:'[[PHOTO: '+photo.photoDescription+']]',zh:''});}else plain.push(part);}
  flush();return rows;
 }
 return splitStickerBubbles(data,source,legacySplit).map(original=>({original,zh:''}));
}
export const bilingualRecovery=(rows:BilingualBubble[])=>rows.map(row=>[row.original,row.zh].filter(Boolean).join('\n')).join('\n\n');
