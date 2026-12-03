import {validateElsewherePreset,type ElsewherePreset,type PresetItem} from './core/elsewherePreset';
import {novelToTextPreset,omittedTextPresetScopes,readTextPresetPack,selectTextPreset,textPresetBytes} from './core/textPresetExchange';

const empty=():ElsewherePreset=>({format:'elsewhere-preset',schemaVersion:1,id:'phone-standalone',name:'普通手机聊天',description:'',entries:[]});
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const button=(name:string,action:string)=>`<button class="btn small secondary" type="button" data-phone-action="${action}">${name}</button>`;
export function mountPhoneTextPresetEditor(host:HTMLElement,load:()=>ElsewherePreset|undefined,commit:(value:ElsewherePreset|undefined)=>boolean) {
 let draft=structuredClone(load()||empty()),operation=0;
 const min=0;
 const status=(text:string)=>{const el=host.querySelector('[data-phone-status]');if(el)el.textContent=text;};
 function draw(message='') {
  host.innerHTML=`<p>只用于普通手机聊天回复与第一条消息，不用于见面小说、戏中戏、通话或日记。原有语言、人物、历史和手机格式规则仍保留。</p>
   <form data-phone-preset><label>预设名称<input class="field" name="title" maxlength="200" required value="${esc(draft.name)}"></label>
   <div data-phone-rows>${draft.entries.map((e,i)=>`<section class="card" data-phone-row data-row="${i}"><label>条目名称<input class="field" data-entry-name maxlength="100" required value="${esc(e.name)}"></label>
    <label>分组<input class="field" data-entry-group maxlength="70" value="${esc(e.group||'')}"></label>
    <label>消息角色<select class="field" data-entry-role>${(['system','user','assistant'] as const).map(r=>`<option ${e.role===r?'selected':''}>${r}</option>`).join('')}</select></label>
    <label><input type="checkbox" data-entry-enabled ${e.enabled?'checked':''}> 启用</label>
    <label>Prompt 正文<textarea class="field" data-entry-content maxlength="60000" rows="4">${esc(e.content)}</textarea></label>
    <div class="row">${i>min?button('上移','up'):''}${i<draft.entries.length-1?button('下移','down'):''}${button('移除','remove')}</div></section>`).join('')}</div>
   <div class="row" style="flex-wrap:wrap">${button('新增条目','add')}<button class="btn small" type="submit">保存普通聊天预设</button>${button('取消编辑','cancel')}${button('恢复内置默认','reset')}</div>
   <div class="row" style="flex-wrap:wrap"><label class="btn small ghost" style="cursor:pointer">导入聊天预设<input type="file" aria-label="导入聊天预设" accept=".json,application/json" data-phone-import hidden></label>${button('导出已保存聊天预设','export')}</div>
   <p class="sub" aria-live="polite" data-phone-status></p></form>`;
  status(message||(!load()?'当前使用内置默认。':'当前使用已保存的聊天预设。'));
 }
 function collect():ElsewherePreset{
  const q=<T extends HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>(parent:ParentNode,selector:string)=>parent.querySelector<T>(selector)!;
  return {...draft,name:q<HTMLInputElement>(host,'[name=title]').value,entries:[...host.querySelectorAll('[data-phone-row]')].map((row,i):PresetItem=>({id:draft.entries[i].id,name:q<HTMLInputElement>(row,'[data-entry-name]').value,role:q<HTMLSelectElement>(row,'[data-entry-role]').value as PresetItem['role'],group:q<HTMLInputElement>(row,'[data-entry-group]').value,enabled:q<HTMLInputElement>(row,'[data-entry-enabled]').checked,content:q<HTMLTextAreaElement>(row,'[data-entry-content]').value}))};
 }
 host.addEventListener('submit',event=>{
   if(!(event.target instanceof HTMLFormElement)||!event.target.matches('[data-phone-preset]'))return;
   event.preventDefault();event.stopPropagation();operation++;
   try{const next=validateElsewherePreset(collect());if(commit(next.entries.length?next:undefined)){draft=structuredClone(load()||empty());draw(next.entries.length?'已保存，仅用于普通手机聊天。':'已恢复内置默认。');}else status('保存失败，没有更改已生效的预设。');}
   catch(error){status(error instanceof Error?error.message:'无法保存预设');}
 });
 host.addEventListener('input',()=>{operation++;});
 host.addEventListener('click',event=>{
   const el=event.target instanceof HTMLElement?event.target.closest<HTMLButtonElement>('[data-phone-action]'):null;
   if(!el)return;
   operation++;
   const action=el.dataset.phoneAction;
   if(action==='cancel'){draft=structuredClone(load()||empty());draw('已取消未保存的修改。');return;}
   if(action==='reset'){
    if(!window.confirm('恢复普通手机聊天的内置默认预设？'))return;
    if(commit(undefined)){draft=empty();draw('已恢复内置默认。');}else status('恢复失败，原设置未改变。');
    return;
   }
   if(action==='export'){
    try{
     const current=load();if(!current)throw Error('没有已保存的自定义聊天预设可导出');
     const bytes=textPresetBytes(novelToTextPreset(current,'chat'));
     const url=URL.createObjectURL(new Blob([Uint8Array.from(bytes)],{type:'application/json'})),a=document.createElement('a');
     a.href=url;a.download='Elsewhere-普通手机聊天预设.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch(e){status(e instanceof Error?e.message:'导出失败');}return;
   }
   draft=collect();
   const i=Number(el.closest<HTMLElement>('[data-phone-row]')?.dataset.row);
   if(action==='add'){
    if(draft.entries.length>=200){status('最多 200 条');return;}
    draft.entries.push({id:`phone-${crypto.randomUUID()}`,name:'新条目',role:'system',enabled:true,content:''});
   }else if(Number.isInteger(i)&&i>=min&&i<draft.entries.length){
    if(action==='remove')draft.entries.splice(i,1);
    const j=action==='up'?i-1:action==='down'?i+1:-1;
    if(j>=min&&j<draft.entries.length)[draft.entries[i],draft.entries[j]]=[draft.entries[j],draft.entries[i]];
   }
   draw('尚未保存。');
 });
 host.addEventListener('change',async event=>{
   const input=event.target;
   if(!(input instanceof HTMLInputElement)||!input.matches('[data-phone-import]'))return;
   const file=input.files?.[0];input.value='';if(!file)return;
   const id=++operation;
   try{
    if(file.size>4*1024*1024)throw Error('文本预设文件超过 4 MB');
    const next=selectTextPreset(readTextPresetPack(new Uint8Array(await file.arrayBuffer())),'chat');
    if(id!==operation||!host.isConnected)return;
    draft=next.preset;draw(`已载入聊天条目，保存后才会启用。${omittedTextPresetScopes(next.omitted)}`);
   }catch(e){if(id===operation&&host.isConnected)status(e instanceof Error?e.message:'导入失败');}
 });
 draw();
}
