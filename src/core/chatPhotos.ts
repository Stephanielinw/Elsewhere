import type {ChatMessage,RoleData} from './types';
export const photoPrompt='\n【照片消息】自然合适时可自主发虚拟照片，也可回应对方索要照片。每张独占气泡，original 严格为 [[PHOTO: 一段简体中文的镜头内可见照片描写]]，zh 始终为空。描写不是角色台词、不包含换行、控制标记或镜头外信息。不要每轮强行发图。用户虚拟照片只有文字描写；真实照片只有当前消息附带实际 image_url 时才可直接观察画面。历史中只有照片占位文字时，不得凭空断言图像细节。';
export function photoDescription(raw:string):string{
 const d=raw.trim().match(/^\[\[PHOTO:\s*([^\r\n]+?)\]\]$/)?.[1]?.trim()||'';
 return d&&d.length<=2000&&!/\[\[|\]\]|\|{2,}|<\/?(?:think|analysis|reasoning|elsewhere_[\w-]+)\b/i.test(d)?d:'';
}
export function virtualDescription(value:string):string{
 const d=value.trim();if(!d||d.length>2000)throw Error('照片描写需在 1–2000 字之间');return d;
}
export function virtualPhotoFields(speaker:'me'|'char',description:string){
 const d=virtualDescription(description);
 return {kind:'photo' as const,photoKind:'virtual' as const,photoDescription:d,text:'['+(speaker==='me'?'对方':'我')+'发送了一张照片：'+d+']'};
}
export function galleryPhotoText(){return '[对方发送了一张真实照片]';}
export function photoReplyFields(original:string,zh:string){
 if(!/\[\[\s*PHOTO\b/i.test(original))return undefined;
 const description=photoDescription(original),fallback=description&&!/[\u3400-\u9fff]/.test(description)&&/[\u3400-\u9fff]/.test(zh)?photoDescription('[[PHOTO: '+zh+']]'):'';
 if(!description)throw Error('照片消息格式无效');
 return virtualPhotoFields('char',fallback||description);
}
export function validatePhotoMessages(messages:unknown):void{
 if(!Array.isArray(messages))return;
 for(const item of messages){
  if(!item||typeof item!=='object'||item.photoKind===undefined)continue;
  if(item.kind!=='photo'||!['gallery','virtual'].includes(item.photoKind)||!['me','char'].includes(item.speaker))throw Error('照片消息结构无效');
  if(item.photoKind==='gallery'&&(item.speaker!=='me'||typeof item.mediaId!=='string'||!item.mediaId||item.photoDescription!==undefined))throw Error('真实照片引用无效');
  if(item.photoKind==='virtual'&&(typeof item.photoDescription!=='string'||!item.photoDescription.trim()||item.photoDescription.length>2000||item.mediaId!==undefined||item.text!==virtualPhotoFields(item.speaker,item.photoDescription).text))throw Error('虚拟照片描写无效');
 }
}
export function isGalleryData(url:unknown):url is string{return typeof url==='string'&&url.length<=1500000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(url);}
export type PhotoWireMessage={role:string;content:string|({type:'text';text:string}|{type:'image_url';image_url:{url:string}})[]};
export async function resolvePhotoInputs(messages:{role:string;content:string}[],r:RoleData,sources:ChatMessage[],read:(id:string)=>Promise<string>,valid:()=>boolean):Promise<PhotoWireMessage[]>{
 const photos=sources.filter(m=>m.photoKind==='gallery');
 if(!photos.length)return messages;
 const out:PhotoWireMessage[]=[...messages];
 for(const photo of photos){
  const owned=r.chats.filter(m=>m.id===photo.id&&m.speaker==='me'&&m.status!=='retracted'&&m.photoKind==='gallery'&&m.mediaId===photo.mediaId&&m.text===photo.text&&(m.revisionCount||0)===(photo.revisionCount||0));
  if(owned.length!==1||!photo.mediaId||!valid())throw Error('真实照片来源已变化，未发送');
  const prefix='[消息 ID='+photo.id+';';
  const targets=messages.map((m,i)=>({m,i})).filter(({m})=>m.role==='user'&&m.content.startsWith(prefix));
  if(targets.length!==1)throw Error('照片输入未保留唯一来源，未发送');
  const url=await read(photo.mediaId);if(!valid())throw Error('照片请求已中断，未发送');
  if(!isGalleryData(url))throw Error('本地照片不存在或已损坏');
  const {m,i}=targets[0];out[i]={...m,content:[{type:'text',text:m.content},{type:'image_url',image_url:{url}}]};
 }
 return out;
}
export async function blobPhotoData(blob:Blob|undefined):Promise<string>{
 if(!blob||blob.type!=='image/jpeg'||blob.size>1125000)throw Error('本地照片不存在或格式无效');
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>isGalleryData(reader.result)?resolve(reader.result):reject(Error('本地照片格式无效'));reader.onerror=reader.onabort=()=>reject(Error('读取本地照片失败'));reader.readAsDataURL(blob);});
}
export async function compressGalleryFile(file:File):Promise<{blob:Blob;preview:string}>{
 if(!file.type.startsWith('image/')||file.type==='image/svg+xml'||!file.size)throw Error('请选择可预览的照片');
 const url=URL.createObjectURL(file);
 try{
  const img=await new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('无法读取照片，请转换为 JPEG 或 PNG'));image.src=url;});
  const scale=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('无法压缩照片');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  let preview=canvas.toDataURL('image/jpeg',.82);if(preview.length>1500000)preview=canvas.toDataURL('image/jpeg',.58);if(!isGalleryData(preview))throw Error('照片过大，请缩小后重试');
  const bytes=Uint8Array.from(atob(preview.slice(preview.indexOf(',')+1)),c=>c.charCodeAt(0));return {blob:new Blob([bytes],{type:'image/jpeg'}),preview};
 }finally{URL.revokeObjectURL(url);}
}
