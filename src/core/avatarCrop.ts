export interface AvatarCrop {aspect:number;zoom:number;x:number;y:number}
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));

export function normalizeAvatarCrop(value:unknown):AvatarCrop|undefined{
 if(!value||typeof value!=='object')return;
 const {aspect,zoom,x,y}=value as AvatarCrop;
 if(![aspect,zoom,x,y].every(v=>typeof v==='number'&&Number.isFinite(v))||aspect<.01||aspect>100||zoom<1||zoom>4)return;
 const w=Math.max(1,aspect)*zoom,h=Math.max(1,1/aspect)*zoom;
 return {aspect,zoom,x:clamp(x,(1-w)/2,(w-1)/2),y:clamp(y,(1-h)/2,(h-1)/2)};
}
export function avatarCropLayout(value:unknown){
 const c=normalizeAvatarCrop(value);
 return c?{width:100*Math.max(1,c.aspect)*c.zoom,height:100*Math.max(1,1/c.aspect)*c.zoom,left:100*(.5+c.x),top:100*(.5+c.y)}:undefined;
}
export function avatarCropStyle(value:unknown):string{
 const b=avatarCropLayout(value);
 return b?`width:${b.width}%;height:${b.height}%;left:${b.left}%;top:${b.top}%`:'';
}

// The original image (including animated formats) stays untouched; only viewport coordinates are saved.
export async function openAvatarCrop(url:string):Promise<AvatarCrop|null>{
 const img=new Image();img.alt='头像裁切预览';img.src=url;await img.decode();
 const aspect=img.naturalWidth/img.naturalHeight;
 let crop=normalizeAvatarCrop({aspect,zoom:1,x:0,y:0});
 if(!crop)throw Error('头像比例过大，无法预览');
 document.querySelector<HTMLDialogElement>('dialog.avatar-crop-dialog')?.close();
 const dialog=document.createElement('dialog');dialog.className='avatar-crop-dialog';dialog.setAttribute('aria-label','调整头像');
 dialog.innerHTML='<h2>调整头像</h2><p>拖动图片，选出你想保留的部分。</p><div class="avatar-crop-stage" role="group" aria-label="头像位置，可用方向键移动" tabindex="0"></div><label>缩放 <input type="range" data-avatar-zoom min="1" max="4" step=".01" value="1"></label><div class="avatar-crop-actions"><button type="button" data-avatar-reset>重置</button><button type="button" data-avatar-cancel>取消</button><button type="button" data-avatar-confirm>使用这部分</button></div>';
 const stage=dialog.querySelector<HTMLElement>('.avatar-crop-stage')!,zoom=dialog.querySelector<HTMLInputElement>('[data-avatar-zoom]')!;
 stage.append(img);img.draggable=false;
 function update(next:AvatarCrop){crop=normalizeAvatarCrop(next)!;img.style.cssText=avatarCropStyle(crop);}
 update(crop);
 let drag:{id:number;x:number;y:number;crop:AvatarCrop}|undefined;
 stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||!crop)return;stage.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,crop};});
 stage.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||!stage.clientWidth)return;update({...drag.crop,x:drag.crop.x+(e.clientX-drag.x)/stage.clientWidth,y:drag.crop.y+(e.clientY-drag.y)/stage.clientHeight});});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,()=>{drag=undefined;});
 stage.addEventListener('keydown',e=>{
  const delta:Record<string,[number,number]>={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]};
  const d=delta[e.key];if(!d||!crop)return;e.preventDefault();update({...crop,x:crop.x+d[0],y:crop.y+d[1]});
 });
 zoom.oninput=()=>{if(crop)update({...crop,zoom:Number(zoom.value)});};
 dialog.querySelector<HTMLButtonElement>('[data-avatar-reset]')!.onclick=()=>{zoom.value='1';update({aspect,zoom:1,x:0,y:0});};
 dialog.querySelector<HTMLButtonElement>('[data-avatar-cancel]')!.onclick=()=>dialog.close();
 return await new Promise<AvatarCrop|null>((resolve,reject)=>{
  const finish=()=>{dialog.remove();resolve(dialog.returnValue==='apply'?crop!:null);};
  dialog.addEventListener('close',finish,{once:true});
  dialog.querySelector<HTMLButtonElement>('[data-avatar-confirm]')!.onclick=()=>dialog.close('apply');
  document.body.append(dialog);
  try{dialog.showModal();}catch(error){dialog.remove();reject(error);}
 });
}
