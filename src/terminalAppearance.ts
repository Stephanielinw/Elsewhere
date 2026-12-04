import {escHtml as esc} from './core/footprints';
import type {AppData,RoleData,ThemeName} from './core/types';
import {mediaGet,mediaAddMany} from './core/media';
import {makeUid} from './core/revisions';
import {safeBubbleCSS,BUBBLE_CSS_LIMIT} from './core/bubbleCss';
import {appearanceTheme,bubbleSideCSS,retargetBubbleCSS,customFontFamily,fontFileType,wallpaperFileType,safeFontUrl,FONT_MAX_BYTES,WALLPAPER_MAX_BYTES,type BubbleSide} from './core/appearance';
import {uiIcon,normalizeIconTheme,type IconTheme} from './uiIcons';

type FontItem=NonNullable<AppData['customFonts']>[number];
const systemFont='-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
const faces=new Map<string,Promise<void>>();
export function appearanceFontFamily(data:AppData):string {
  const font=data.customFonts?.find(f=>f.id===data.customFontId);
  return font?`${customFontFamily(font.mediaId)},${systemFont}`:data.font==='serif'?'Georgia,"Songti SC",serif':systemFont;
}
async function loadFont(font:FontItem,blob?:Blob):Promise<void>{
  const id=font.mediaId;
  let pending=faces.get(id);
  if(!pending){pending=(async()=>{const file=blob||await mediaGet(id);if(!file)throw new Error('找不到已保存的字体文件，请重新导入。');const bytes=await file.arrayBuffer();fontFileType(new Uint8Array(bytes));const face=await new FontFace(customFontFamily(id),bytes).load();document.fonts.add(face);})();faces.set(id,pending);pending.catch(()=>faces.delete(id));}
  return pending;
}
export async function hydrateAppearanceFont(data:AppData):Promise<void>{
  const font=data.customFonts?.find(f=>f.id===data.customFontId);if(font)await loadFont(font);
}
interface Draft {
  theme:ThemeName;themeChanged?:boolean;font:string;wallpaper:string;wallpaperBlob?:Blob;
  fonts:(FontItem&{blob?:Blob})[];
}
type BubbleDraft=Record<BubbleSide,string>;
const iconThemes:[IconTheme,string][]=[['line','原版线条'],['doodle','手绘涂鸦'],['doodle-motion','动态涂鸦']];
const themes:[ThemeName,string][]=[['blue','蓝色'],['green','绿色'],['pink','粉色'],['coffee','卡布奇诺'],['night','夜晚']];
export function createTerminalAppearance(hooks:{data:()=>AppData;role:()=>RoleData|undefined;save:()=>boolean;saveError:()=>string;apply:()=>void;notify:(text:string)=>void}){
  let host:HTMLElement|null=null,owner:RoleData|undefined,world:AppData|undefined,draft:Draft|null=null,version=0,urls:string[]=[],fontRequest:AbortController|null=null;
  let draftIconTheme:IconTheme|undefined;
  let bubbleDraft:BubbleDraft|null=null,bubbleDrafts=new WeakMap<RoleData,BubbleDraft>(),appearanceSaving=false;
  const field=(name:string)=>host?.querySelector<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>(`[name="${name}"]`);
  const objectUrl=(blob:Blob)=>{const url=URL.createObjectURL(blob);urls.push(url);return url};
  function read(){if(!draft)return;draft.font=field('appearance-font')?.value||draft.font;if(bubbleDraft){bubbleDraft.mine=field('bubble-mine')?.value??bubbleDraft.mine;bubbleDraft.theirs=field('bubble-theirs')?.value??bubbleDraft.theirs;}}
  const current=()=>host?.isConnected&&owner&&hooks.role()===owner&&hooks.data()===world;
  const alive=(id:number)=>id===version&&current();
  function styleStatus(message:string,bubbles=false){const status=host?.querySelector<HTMLElement>(bubbles?'[data-bubble-status]':'[data-style-status]');if(status)status.textContent=message;}
  function feedback(message:string,bubbles=false){styleStatus(message,bubbles);hooks.notify(message);}
  function preview(){
    if(!host||!draft)return;
    const style=host.querySelector('style[data-bubble-preview-css]');if(style&&bubbleDraft)style.textContent=safeBubbleCSS(bubbleDraft.mine+'\n'+bubbleDraft.theirs).replace(/\.chat-view /g,'.bubble-preview ');
    const sample=host.querySelector<HTMLElement>('[data-font-preview]');if(sample){const font=draft.fonts.find(f=>f.id===draft?.font);sample.style.fontFamily=font?`${customFontFamily(font.mediaId)},${systemFont}`:draft.font==='serif'?'Georgia,"Songti SC",serif':systemFont;}
    host.querySelectorAll<HTMLButtonElement>('[data-style-theme]').forEach(b=>{b.classList.toggle('active',b.dataset.styleTheme===draft?.theme);b.setAttribute('aria-pressed',String(b.dataset.styleTheme===draft?.theme));});
    const wall=host.querySelector<HTMLElement>('[data-wallpaper-preview]');if(wall)wall.dataset.theme=draft.theme;
  }
  function fontOptions(){const select=field('appearance-font');if(!(select instanceof HTMLSelectElement)||!draft)return;select.innerHTML='<option value="system">系统字体</option><option value="serif">衬线字体</option>'+draft.fonts.map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('');select.value=draft.font;}
  function presetOptions(){if(!host)return;for(const side of ['mine','theirs']){const select=host.querySelector<HTMLSelectElement>(`[data-bubble-preset="${side}"]`);if(select){const previous=select.value;select.innerHTML='<option value="">当前自定义样式</option>'+ (hooks.data().bubblePresets||[]).map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');select.value=previous;}}}
  async function wallpaperPreview(){const d=draft,id=version,box=host?.querySelector<HTMLElement>('[data-wallpaper-preview]');if(!d||!box)return;for(const url of urls)URL.revokeObjectURL(url);urls=[];box.replaceChildren();if(!d.wallpaper)return;try{const blob=d.wallpaperBlob||await mediaGet(d.wallpaper);if(!alive(id)||draft!==d||!blob)return;const img=document.createElement('img');img.alt='壁纸预览';img.src=objectUrl(blob);box.replaceChildren(img);}catch{if(alive(id))feedback('壁纸预览读取失败，已保存的壁纸未改变。');}}
  function render(){if(!host||!draft)return;const appearance=host.querySelector('[data-style-body="appearance"]'),bubbles=host.querySelector('[data-style-body="bubbles"]');
    if(appearance)appearance.innerHTML=`<form data-style-form="appearance"><p class="sub">所有角色共用主题、壁纸和字体，预览后一起保存。</p><label class="terminal-label">主题颜色</label><div class="theme-swatches">${themes.map(([id,name])=>`<button type="button" class="swatch swatch-${id}" data-style-theme="${id}"><i></i>${name}</button>`).join('')}</div><label class="terminal-label" for="appearance-icon-theme">图标主题</label><select id="appearance-icon-theme" class="field" name="appearance-icon-theme">${iconThemes.map(([id,label])=>`<option value="${id}"${id===(draftIconTheme??normalizeIconTheme(world?.iconTheme))?' selected':''}>${label}</option>`).join('')}</select><p class="sub">所有角色共用图标主题。</p><div class="terminal-wallpaper-line"><div class="terminal-wallpaper-preview" data-wallpaper-preview aria-label="壁纸预览"></div><div><label class="btn small ghost terminal-file-button">${uiIcon('upload')} 导入壁纸<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" data-style-file="wallpaper" hidden></label><button class="btn small secondary" type="button" data-style-action="clear-wallpaper">恢复默认壁纸</button><p class="sub">PNG / JPG / GIF / WebP · 最多 10MB</p></div></div><div class="row between"><label for="appearance-font">字体</label><button class="btn small ghost" type="button" data-style-action="font-open" aria-label="添加字体">${uiIcon('plus')} 添加字体</button></div><select id="appearance-font" class="field" name="appearance-font"></select><div class="terminal-font-import" data-font-import hidden><label class="terminal-label">字体备注名<input name="font-name" class="field" maxlength="80" placeholder="例如：柔和手写"></label><label class="terminal-label">字体文件 URL<input name="font-url" type="url" class="field" placeholder="https://…/font.woff2"></label><label class="terminal-label">或选择字体文件<input name="font-file" type="file" class="field" accept=".woff2,.woff,.ttf,.otf"></label><div class="row"><button type="button" class="btn small" data-style-action="import-font">导入并预览</button><button type="button" class="btn small secondary" data-style-action="font-cancel">取消</button></div><p class="sub">直接导入字体文件，最多 20MB；URL 需允许跨域读取。</p></div><div class="terminal-font-preview" data-font-preview>在这里，故事慢慢发生。<br>Elsewhere · 0123456789</div><button class="btn small" type="submit">保存主题与外观</button><p class="sub" role="status" data-style-status></p></form>`;
    if(bubbles)bubbles.innerHTML=`<form data-style-form="bubbles"><p class="sub">为当前角色的这部手机分别配置两侧气泡；保存的样式预设可供所有角色选用。</p><div class="bubble-preview" aria-label="用户与角色气泡预览"><style data-bubble-preview-css></style><div class="message theirs"><div class="bubble">今天怎么样？一起聊聊吧。</div></div><div class="message mine"><div class="bubble">好呀，我有件事想告诉你。</div></div></div><div class="terminal-bubble-columns">${(['mine','theirs'] as const).map(side=>`<section class="terminal-bubble-side"><h3>${side==='mine'?'我的气泡':'角色气泡'}</h3><label class="terminal-label">选择已保存的样式<select class="field" data-bubble-preset="${side}" aria-label="${side==='mine'?'我的':'角色'}气泡预设"></select></label><label class="btn small ghost terminal-file-button">${uiIcon('upload')} 导入 CSS<input type="file" accept=".css,text/css" data-style-file="${side}" hidden></label><textarea class="field bubble-editor" name="bubble-${side}" spellcheck="false" aria-label="${side==='mine'?'我的':'角色'}气泡 CSS" placeholder=".message.${side} .bubble { background: #f2e4fa; }">${esc(bubbleDraft?.[side]||'')}</textarea><label class="terminal-label">预设备注<input class="field" name="preset-name-${side}" maxlength="80" placeholder="给这个样式起个名字"></label><div class="row terminal-wrap"><button class="btn small secondary" type="button" data-style-action="save-preset" data-side="${side}">保存样式预设</button><button class="btn small ghost" type="button" data-style-action="clear-bubble" data-side="${side}">恢复默认</button></div></section>`).join('')}</div><p class="sub">仅支持气泡 CSS（两侧合计最多 12KB），不加载外部资源，不修改页面其他区域。</p><button class="btn small" type="submit">保存两侧气泡</button><p class="sub" role="status" data-bubble-status></p></form>`;
    fontOptions();presetOptions();preview();void wallpaperPreview();
  }
  async function importFont(){if(!draft||!host)return;read();const name=field('font-name')?.value.trim(),file=host.querySelector<HTMLInputElement>('[name="font-file"]')?.files?.[0],url=field('font-url')?.value.trim();if(!name){feedback('请先填写字体备注名。');return;}if(!file&&!url){feedback('请选择字体文件或填写字体 URL。');return;}
    fontRequest?.abort();const controller=new AbortController();fontRequest=controller;const id=++version,d=draft;const button=host.querySelector<HTMLButtonElement>('[data-style-action="import-font"]');if(button)button.disabled=true;const timer=setTimeout(()=>controller.abort(),15000);
    try{let blob:Blob;if(file)blob=file;else{const response=await fetch(safeFontUrl(url!),{credentials:'omit',redirect:'error',signal:controller.signal});if(!response.ok)throw new Error('字体下载失败，请检查地址和跨域权限。');if(Number(response.headers.get('content-length'))>FONT_MAX_BYTES)throw new Error('字体最多 20MB。');blob=await response.blob();}if(!blob.size||blob.size>FONT_MAX_BYTES)throw new Error('字体文件为空或超过 20MB。');const bytes=await blob.arrayBuffer();blob=new Blob([bytes],{type:fontFileType(new Uint8Array(bytes))});const font={id:makeUid('font'),name,mediaId:makeUid('fontmedia'),blob};await loadFont(font,blob);if(!alive(id)||draft!==d)return;version++;d.fonts.push(font);d.font=font.id;fontOptions();preview();const panel=host?.querySelector<HTMLElement>('[data-font-import]');if(panel)panel.hidden=true;feedback('字体已载入预览，保存外观后保留。');}
    catch(error){if(alive(id))feedback(error instanceof Error&&error.name!=='TypeError'&&error.name!=='AbortError'?error.message:'字体导入失败或超时，请检查文件与跨域权限。');}
    finally{clearTimeout(timer);if(fontRequest===controller)fontRequest=null;if(button?.isConnected)button.disabled=false;}
  }
  async function importFile(input:HTMLInputElement){const file=input.files?.[0],kind=input.dataset.styleFile;if(!file||!draft)return;input.value='';read();const id=++version,d=draft;
    try{if(kind==='wallpaper'){if(!file.size||file.size>WALLPAPER_MAX_BYTES)throw new Error('壁纸文件为空或超过 10MB。');const bytes=await file.arrayBuffer(),blob=new Blob([bytes],{type:wallpaperFileType(new Uint8Array(bytes))}),img=new Image(),url=URL.createObjectURL(blob);try{img.src=url;await img.decode();}finally{URL.revokeObjectURL(url)}if(!alive(id)||draft!==d)return;const previewVersion=++version;d.wallpaper=makeUid('wallpaper');d.wallpaperBlob=blob;await wallpaperPreview();if(alive(previewVersion))feedback('壁纸已载入预览，保存外观后应用。');}
      else if(bubbleDraft&&(kind==='mine'||kind==='theirs')){if(file.size>BUBBLE_CSS_LIMIT)throw new Error('CSS 文件最多 12KB。');const raw=await file.text();if(!raw.trim())throw new Error('CSS 文件为空。');const css=retargetBubbleCSS(raw,kind);if(!alive(id)||draft!==d)return;bubbleDraft[kind]=css;const editor=field('bubble-'+kind);if(editor)editor.value=css;const name=field('preset-name-'+kind);if(name)name.value=file.name.replace(/\.css$/i,'');const selected=host?.querySelector<HTMLSelectElement>(`[data-bubble-preset="${kind}"]`);if(selected)selected.value='';preview();feedback('CSS 已载入预览，尚未应用到聊天。');}
    }catch(error){if(alive(id))feedback(error instanceof Error?error.message:'文件读取失败，原设置未改变。');}
  }
  async function saveAppearance(){
    if(!draft||!owner||!world||!current()||appearanceSaving)return;
    read();
    const d=draft,r=owner,data=world,id=version;
    const button=host?.querySelector<HTMLButtonElement>('[data-style-form="appearance"] button[type="submit"]');
    const attachments:{id:string;blob:Blob}[]=[];
    const wallpaper=d.wallpaperBlob?makeUid('wallpaper'):d.wallpaper;
    if(d.wallpaperBlob)attachments.push({id:wallpaper,blob:d.wallpaperBlob});
    const fonts=d.fonts.map(({id,name,mediaId,blob})=>{
      if(blob){mediaId=makeUid('fontmedia');attachments.push({id:mediaId,blob});}
      return {id,name,mediaId};
    });
    appearanceSaving=true;
    if(button)button.disabled=true;
    try{
      if(attachments.length){
        try{await mediaAddMany(attachments);}
        catch{if(alive(id))feedback('壁纸或字体文件保存失败，外观草稿仍保留。');return;}
      }
      if(!alive(id)){
        if(world===data&&owner===r&&draft===d&&current())styleStatus('外观草稿仍保留，请重新保存。');
        return;
      }
      const previous={theme:data.theme,font:data.font,customFontId:data.customFontId,wallpaperMediaId:data.wallpaperMediaId};
      const previousFonts=data.customFonts;
      const previousIconTheme=data.iconTheme;
      if(draftIconTheme!==undefined)data.iconTheme=draftIconTheme;
      if(d.themeChanged)data.theme=d.theme;
      if(d.font!==(data.customFontId||data.font)){
        data.font=d.font==='serif'?'serif':'system';
        data.customFontId=fonts.some(font=>font.id===d.font)?d.font:'';
      }
      if(wallpaper!==(data.wallpaperMediaId||''))data.wallpaperMediaId=wallpaper;
      data.customFonts=[...(previousFonts||[]),...fonts.filter(font=>!previousFonts?.some(item=>item.id===font.id))];
      if(!hooks.save()){
        Object.assign(data,previous);
        data.customFonts=previousFonts;
        if(previousIconTheme===undefined)delete data.iconTheme;
        else data.iconTheme=previousIconTheme;
        styleStatus(hooks.saveError());
        return;
      }
      draftIconTheme=undefined;
      d.themeChanged=false;
      d.wallpaper=wallpaper;
      d.wallpaperBlob=undefined;
      d.fonts=fonts;
      preview();
      hooks.apply();
      hooks.notify('主题、壁纸和字体已保存。');
    }finally{
      appearanceSaving=false;
      if(button?.isConnected)button.disabled=false;
    }
  }
  function saveBubbles(){if(!bubbleDraft||!owner||!current())return;read();const r=owner;try{if(bubbleDraft.mine.length>BUBBLE_CSS_LIMIT||bubbleDraft.theirs.length>BUBBLE_CSS_LIMIT)throw new Error('每侧 CSS 最多 12KB。');const css=retargetBubbleCSS(bubbleDraft.mine,'mine')+'\n'+retargetBubbleCSS(bubbleDraft.theirs,'theirs');if(css.length>BUBBLE_CSS_LIMIT)throw new Error('两侧 CSS 合计最多 12KB。');const previous=r.bubbleCSS;r.bubbleCSS=css.trim();if(!hooks.save()){r.bubbleCSS=previous;styleStatus(hooks.saveError(),true);return;}hooks.apply();feedback('两侧气泡已保存。',true);}catch(error){feedback(error instanceof Error?error.message:'气泡保存失败。',true);}}
  function savePreset(side:BubbleSide){if(!bubbleDraft||!current())return;read();const name=field('preset-name-'+side)?.value.trim();if(!name){feedback('请填写预设备注名。',true);return;}try{if(bubbleDraft[side].length>BUBBLE_CSS_LIMIT)throw new Error('CSS 最多 12KB。');const css=retargetBubbleCSS(bubbleDraft[side],side);if(!css.trim())throw new Error('请先导入或填写 CSS。');const data=hooks.data(),previous=data.bubblePresets,selected=host?.querySelector<HTMLSelectElement>(`[data-bubble-preset="${side}"]`)?.value,existing=previous?.find(p=>p.id===selected);data.bubblePresets=existing?previous!.map(p=>p.id===existing.id?{...p,name,css}:p):[...(previous||[]),{id:makeUid('bubble'),name,css}];if(!hooks.save()){data.bubblePresets=previous;styleStatus(hooks.saveError(),true);return;}presetOptions();const choice=host?.querySelector<HTMLSelectElement>(`[data-bubble-preset="${side}"]`);if(choice)choice.value=(existing||data.bubblePresets.at(-1)!).id;feedback('已存为通用预设，可在两侧和其他角色中选择。',true);}catch(error){feedback(error instanceof Error?error.message:'预设保存失败。',true);}}
  const click=(event:Event)=>{const target=event.target instanceof Element?event.target.closest<HTMLElement>('[data-style-action],[data-style-theme]'):null;if(!target||!draft)return;event.preventDefault();event.stopPropagation();read();const action=target.dataset.styleAction,side=target.dataset.side==='mine'?'mine':'theirs';if(target.dataset.styleTheme){version++;draft.theme=target.dataset.styleTheme as ThemeName;draft.themeChanged=true;preview();return;}if(action==='font-open'||action==='font-cancel'){const panel=host?.querySelector<HTMLElement>('[data-font-import]');if(panel)panel.hidden=action==='font-cancel';if(action==='font-cancel'){version++;fontRequest?.abort();fontRequest=null;}}if(action==='import-font')void importFont();if(action==='clear-wallpaper'){version++;draft.wallpaper='';draft.wallpaperBlob=undefined;void wallpaperPreview()}if(action==='clear-bubble'&&bubbleDraft){bubbleDraft[side]='';const editor=field('bubble-'+side);if(editor)editor.value='';preview()}if(action==='save-preset')savePreset(side);};
  const input=(event:Event)=>{const target=event.target;if(!(target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement||target instanceof HTMLSelectElement)||!target.closest('[data-style-panel]')||!draft)return;event.stopPropagation();read();if(target.matches('[data-bubble-preset]')&&event.type==='change'){const side=target.dataset.bubblePreset==='mine'?'mine':'theirs',preset=hooks.data().bubblePresets?.find(p=>p.id===target.value);if(preset&&bubbleDraft){bubbleDraft[side]=retargetBubbleCSS(preset.css,side);const editor=field('bubble-'+side);if(editor)editor.value=bubbleDraft[side];const name=field('preset-name-'+side);if(name)name.value=preset.name;}}
    if(event.type==='input'&&target.matches('[name^="bubble-"],[name="font-name"],[name="font-url"]'))version++;
    if(event.type==='change'&&target.name==='appearance-icon-theme'){if(appearanceSaving)version++;draftIconTheme=normalizeIconTheme(target.value);}
    if(event.type==='change'&&target.name==='appearance-font'){version++;const font=draft.fonts.find(f=>f.id===draft?.font),id=version;if(font)void loadFont(font,font.blob).catch(()=>{if(alive(id))feedback('字体读取失败，请重新导入。')});}
    if(event.type==='change'&&target instanceof HTMLInputElement&&target.dataset.styleFile)void importFile(target);preview();};
  const submit=(event:Event)=>{const form=event.target;if(!(form instanceof HTMLFormElement)||!form.dataset.styleForm)return;event.preventDefault();event.stopPropagation();if(form.dataset.styleForm==='appearance')void saveAppearance();else saveBubbles();};
  function detach(){read();version++;fontRequest?.abort();fontRequest=null;if(host){host.removeEventListener('click',click);host.removeEventListener('input',input);host.removeEventListener('change',input);host.removeEventListener('submit',submit);}host=null;for(const url of urls)URL.revokeObjectURL(url);urls=[];}
  return {detach,mount(element:HTMLElement|null){
    detach();host=element;
    const r=hooks.role(),data=hooks.data();if(!host||!r)return;
    if(world!==data){draft=null;bubbleDrafts=new WeakMap();draftIconTheme=undefined;}
    world=data;owner=r;
    draft??={theme:appearanceTheme(data.theme),font:data.customFontId||data.font,wallpaper:data.wallpaperMediaId||'',fonts:[...(data.customFonts||[])]};
    bubbleDraft=bubbleDrafts.get(r)||{mine:bubbleSideCSS(r.bubbleCSS||'','mine'),theirs:bubbleSideCSS(r.bubbleCSS||'','theirs')};
    bubbleDrafts.set(r,bubbleDraft);for(const font of data.customFonts||[])if(!draft.fonts.some(f=>f.id===font.id))draft.fonts.push(font);
    host.addEventListener('click',click);host.addEventListener('input',input);host.addEventListener('change',input);host.addEventListener('submit',submit);
    render();const id=version;const selectedFont=draft.fonts.find(f=>f.id===draft?.font);if(selectedFont)void loadFont(selectedFont,selectedFont.blob).catch(()=>{if(alive(id)&&draft?.font===selectedFont.id)feedback('字体读取失败，请重新导入。')});
  }};
}
