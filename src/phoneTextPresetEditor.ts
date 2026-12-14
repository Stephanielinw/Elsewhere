import {dogtopia} from './core/dogtopia';
import {validateElsewherePreset,type ElsewherePreset,type PresetItem} from './core/elsewherePreset';
import {novelToTextPreset,omittedTextPresetScopes,readTextPresetPack,selectTextPreset,textPresetBytes} from './core/textPresetExchange';
import {escHtml as esc} from './core/footprints';
import {renderNativePromptEditor,renderNativePromptList} from './terminalPresetView';
import {uiIcon} from './uiIcons';

const action=(name:string,id:string,style='')=>`<button class="preset-button ${style}" type="button" data-phone-action="${id}">${name}</button>`;
export function mountPhoneTextPresetEditor(host:HTMLElement,load:()=>ElsewherePreset|undefined,commit:(value:ElsewherePreset|undefined)=>boolean) {
  const original=()=>load()??dogtopia('chat');
  let draft=structuredClone(original()),operation=0,dragId='',search='',onlyEnabled=false;
  const folded=new Set<string>();
  const status=(s:string)=>{const node=host.querySelector('[data-phone-status]');if(node)node.textContent=s;};
  const fail=(error:unknown)=>status(error instanceof Error?error.message:'操作未完成，原设置保留。');
  function filter(){
    for(const row of host.querySelectorAll<HTMLElement>('[data-prompt-row]'))
      row.hidden=!(row.dataset.search??'').toLowerCase().includes(search)||onlyEnabled&&!row.querySelector<HTMLInputElement>('[data-prompt-enabled]')?.checked;
    for(const group of host.querySelectorAll<HTMLDetailsElement>('[data-prompt-group]')){
      group.hidden=!group.querySelector('[data-prompt-row]:not([hidden])');
      group.open=!!search||!folded.has(group.dataset.promptGroup!);
    }
  }
  function draw(message=''){
    const toolsOpen=host.querySelector<HTMLDetailsElement>('[data-phone-tools]')?.open;
    const viewport=host.closest<HTMLElement>('.viewport'),top=viewport?.scrollTop;
    host.innerHTML=`<div class="terminal-presets native-preset-panel"><section class="terminal-current">
      <p class="terminal-caption">仅用于普通手机聊天与线上开场，不影响小说、通话和日记。</p>
      <div class="terminal-preset-tools">${action('恢复内置默认','reset')}</div>
      <h3 class="native-preset-title">${esc(draft.name)}</h3>
      <div class="terminal-list-toolbar">
        ${action('保存普通聊天预设','save','preset-primary')}${action(uiIcon('plus')+' 添加 Prompt','add')}
      </div>
      <div class="terminal-profile-state"><span role="status" aria-live="polite" data-phone-status></span></div>
      <div class="terminal-list-filter"><input class="field" type="search" data-terminal-search placeholder="搜索 Prompt 名称" aria-label="搜索 Prompt" value="${esc(search)}">
        <label><input type="checkbox" data-terminal-only ${onlyEnabled?'checked':''}>只看已启用</label>${action('折叠 / 展开全部','fold')}
      </div>
      <div class="terminal-prompt-list">${renderNativePromptList(draft,original(),false)}</div>
      <details class="terminal-profile-settings" data-phone-tools ${toolsOpen?'open':''}><summary>预设管理</summary>
        <div class="terminal-preset-tools">
          <label class="preset-button terminal-import">导入聊天预设<input type="file" aria-label="导入聊天预设" accept=".json,application/json" data-phone-import></label>
          ${action('导出已保存聊天预设','export')}${action('重命名预设','rename')}${action('取消编辑','cancel')}
        </div>
      </details>
    </section></div>`;
    filter();
    status(message||(load()?'当前使用已保存的聊天预设。':'当前使用内置默认。'));
    if(viewport&&top!==undefined)viewport.scrollTop=top;
  }
  function dialog(title:string,markup:string){
    const before=document.activeElement;
    const node=document.createElement('dialog');
    node.className='preset-dialog native-preset-dialog';
    node.setAttribute('data-phone-prompt-dialog','');
    node.setAttribute('aria-labelledby','phone-prompt-title');
    node.innerHTML=`<div class="preset-dialog-top"><span>ELSEWHERE · 预设管理</span><button type="button" class="preset-close" data-dialog-close aria-label="关闭弹窗">×</button></div><div class="preset-dialog-body"><h2 id="phone-prompt-title">${title}</h2>${markup}</div>`;
    node.addEventListener('click',e=>{if(e.target instanceof Element&&e.target.closest('[data-dialog-close]'))node.close();});
    node.addEventListener('close',()=>{node.remove();if(before instanceof HTMLElement&&before.isConnected)before.focus({preventScroll:true});},{once:true});
    document.body.append(node);node.showModal();
    return node;
  }
  function edit(id?:string){
    const entry:PresetItem|undefined=id?draft.entries.find(e=>e.id===id):{id:'phone-'+crypto.randomUUID(),name:'',role:'system',enabled:true,content:''};
    if(!entry)return;
    const node=dialog(id?'编辑 Prompt':'添加 Prompt',renderNativePromptEditor(entry,!id,false));
    const form=node.querySelector<HTMLFormElement>('form')!;
    const editor=form.querySelector<HTMLTextAreaElement>('textarea')!;
    editor.maxLength=60000;
    form.querySelector<HTMLInputElement>('[name=prompt-name]')!.maxLength=100;
    form.querySelector<HTMLInputElement>('[name=prompt-group]')!.maxLength=70;
    editor.value=entry.content;
    function apply(kind:'save'|'copy'|'delete'){
      if(!host.isConnected){node.close();return;}
      try{
        const next=structuredClone(draft),i=next.entries.findIndex(e=>e.id===entry!.id);
        if(kind==='delete'){
          if(i<0||!window.confirm('删除这个聊天预设条目？保存预设后才会生效。'))return;
          next.entries.splice(i,1);
        }else{
          if(!form.reportValidity())return;
          const values=new FormData(form),name=String(values.get('prompt-name')).trim();
          const row={...entry!,name:kind==='copy'?name.slice(0,98)+'副本':name,id:kind==='copy'?'phone-'+crypto.randomUUID():entry!.id,
            content:String(values.get('prompt-content')),group:String(values.get('prompt-group')).trim(),role:values.get('prompt-role') as PresetItem['role']};
          if(kind==='copy'||i<0)next.entries.splice(i<0?next.entries.length:i+1,0,row);
          else next.entries[i]=row;
        }
        draft=validateElsewherePreset(next);operation++;node.close();draw('修改尚未保存。');
      }catch(error){
        const note=form.querySelector<HTMLElement>('[data-editor-status]')!;
        note.hidden=false;note.textContent=error instanceof Error?error.message:'无法保存条目';
      }
    }
    form.addEventListener('submit',e=>{e.preventDefault();apply('save');});
    form.addEventListener('click',e=>{const key=e.target instanceof Element?e.target.closest<HTMLElement>('[data-entry-action]')?.dataset.entryAction:undefined;if(key==='copy'||key==='delete')apply(key);});
  }
  function move(id:string,target:number){
    const i=draft.entries.findIndex(e=>e.id===id);
    if(i<0||target<0||target>=draft.entries.length||target===i)return;
    draft.entries.splice(target,0,...draft.entries.splice(i,1));operation++;draw('修改尚未保存。');
  }
  host.addEventListener('input',e=>{
    if(e.target instanceof HTMLInputElement&&e.target.matches('[data-terminal-search]')){search=e.target.value.trim().toLowerCase();filter();}
  });
  host.addEventListener('toggle',e=>{
    const group=e.target;
    if(search||!(group instanceof HTMLDetailsElement)||!group.dataset.promptGroup)return;
    if(group.open)folded.delete(group.dataset.promptGroup);else folded.add(group.dataset.promptGroup);
  },true);
  host.addEventListener('click',e=>{
    const btn=e.target instanceof Element?e.target.closest<HTMLButtonElement>('button'):null;
    if(!btn)return;
    operation++;
    if(btn.dataset.promptEdit){edit(btn.dataset.promptEdit);return;}
    if(btn.dataset.promptMove){move(btn.dataset.id!,draft.entries.findIndex(x=>x.id===btn.dataset.id)+(btn.dataset.promptMove==='up'?-1:1));return;}
    switch(btn.dataset.phoneAction){
      case 'add':edit();return;
      case 'fold':{
        search='';
        const input=host.querySelector<HTMLInputElement>('[data-terminal-search]');if(input)input.value='';
        const groups=[...host.querySelectorAll<HTMLDetailsElement>('[data-prompt-group]')];
        const close=groups.some(g=>g.open);folded.clear();
        if(close)for(const g of groups)folded.add(g.dataset.promptGroup!);
        filter();return;
      }
      case 'save':try{
        if(!draft.entries.length)throw Error('请至少保留一个条目，或点击恢复内置默认。');
        if(commit(validateElsewherePreset(draft))){draft=structuredClone(original());draw('保存成功。');}
        else status('保存失败，原设置保留。');
      }catch(error){fail(error);}return;
      case 'cancel':draft=structuredClone(original());draw('已取消未保存的修改。');return;
      case 'reset':
        if(!window.confirm('恢复 Dogtopia V2.0？只替换线上聊天预设和草稿，不影响小说。'))return;
        if(commit(undefined)){draft=structuredClone(original());draw('已恢复内置默认。');}
        else status('恢复失败，原设置保留。');return;
      case 'rename':{
        const node=dialog('重命名线上聊天预设',`<form><label class="terminal-label">预设名称<input class="field" name="title" maxlength="200" value="${esc(draft.name)}" required></label><div class="terminal-editor-actions"><button class="preset-button preset-primary">确认</button><button type="button" class="preset-button" data-dialog-close>取消</button></div></form>`);
        node.querySelector<HTMLFormElement>('form')!.addEventListener('submit',e=>{
          e.preventDefault();if(!host.isConnected){node.close();return;}
          const title=String(new FormData(e.currentTarget as HTMLFormElement).get('title')).trim();
          if(!title)return;
          draft={...draft,name:title};operation++;node.close();draw('修改尚未保存。');
        });return;
      }
      case 'export':try{
        const bytes=textPresetBytes(novelToTextPreset(original(),'chat'));
        const url=URL.createObjectURL(new Blob([Uint8Array.from(bytes)],{type:'application/json'}));
        const a=document.createElement('a');a.href=url;a.download='Elsewhere-普通手机聊天预设.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      }catch(error){fail(error);}return;
    }
  });
  host.addEventListener('change',async e=>{
    const input=e.target;
    if(!(input instanceof HTMLInputElement))return;
    if(input.matches('[data-terminal-only]')){onlyEnabled=input.checked;filter();return;}
    if(input.dataset.promptEnabled){
      const row=draft.entries.find(x=>x.id===input.dataset.promptEnabled);
      if(row){row.enabled=input.checked;operation++;status('修改尚未保存。');filter();}return;
    }
    if(!input.matches('[data-phone-import]'))return;
    const file=input.files?.[0];input.value='';if(!file)return;
    const id=++operation;
    try{
      if(file.size>4*1024*1024)throw Error('文本预设文件超过 4 MB');
      const next=selectTextPreset(readTextPresetPack(new Uint8Array(await file.arrayBuffer())),'chat');
      if(id!==operation||!host.isConnected)return;
      draft=next.preset;search='';onlyEnabled=false;folded.clear();draw('已载入聊天条目，保存后才会启用。'+omittedTextPresetScopes(next.omitted));
    }catch(error){if(id===operation&&host.isConnected)fail(error);}
  });
  host.addEventListener('dragstart',e=>{
    const source=e.target instanceof Element?e.target.closest<HTMLElement>('[data-prompt-drag]'):null;
    dragId=source?.dataset.promptDrag??'';
    if(dragId)e.dataTransfer?.setData('text/plain',dragId);
  });
  host.addEventListener('dragover',e=>{if(dragId&&e.target instanceof Element&&e.target.closest('[data-prompt-row]'))e.preventDefault();});
  host.addEventListener('drop',e=>{
    const row=e.target instanceof Element?e.target.closest<HTMLElement>('[data-prompt-row]'):null;
    if(!row||!dragId)return;
    e.preventDefault();const id=dragId;dragId='';move(id,draft.entries.findIndex(x=>x.id===row.dataset.promptRow));
  });
  host.addEventListener('dragend',()=>{dragId='';});
  draw();
}
