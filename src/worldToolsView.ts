import type {AppData} from './core/types';
import {worldTools,WORLD_PREMISE_LIMIT,WORLD_TEXT_LIMIT} from './core/worldTools';

export type WorldTab='rules'|'memories'|'story';
export type StoryView={roleId:string;premise:string;busy?:boolean;error?:string;result?:string};
const tabs:Record<WorldTab,string>={rules:'世界扰动',memories:'记忆注入',story:'平行世界'};
const esc=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function renderWorldTools(d:AppData,tab:WorldTab,editing:string|undefined,story:StoryView):string{
 const state=worldTools(d);
 const nav='<nav class="row world-tabs" aria-label="世界玩法">'+Object.entries(tabs).map(([key,value])=>`<button type="button" class="btn small ${key===tab?'':'secondary'}" aria-pressed="${key===tab}" data-action="world-tab" data-world-tab="${key}">${value}</button>`).join('')+'</nav>';
 const button=(action:string,id:string,label:string)=>`<button type="button" class="btn small secondary" data-action="world-${action}" data-id="${esc(id)}">${label}</button>`;
 const outline=(kind:'rules'|'memories')=>{
  const isRule=kind==='rules',type=isRule?'扰动':'记忆';
  const entries=isRule?state.rules:state.templates,entry=entries.find(n=>n.id===editing);
  return `<form class="card" id="world-${isRule?'rule':'memory'}-form" data-id="${esc(entry?.id)}"><h3>${entry?'编辑':'新建'}${type}</h3><div class="fieldrow"><label for="world-tool-title">名称</label><input id="world-tool-title" class="field" name="title" maxlength="80" required value="${esc(entry?.title)}"></div><div class="fieldrow"><label for="world-tool-text">${isRule?'世界设定':'念头 / 印象'}</label><textarea id="world-tool-text" class="field" name="text" maxlength="${WORLD_TEXT_LIMIT}" required>${esc(entry?.text)}</textarea></div><div class="row"><button class="btn small" type="submit">${isRule?'保存扰动':'保存记忆草稿'}</button>${entry?button('cancel-edit','','取消编辑'):''}</div></form>`;
 };
 let content='';
 if(tab==='rules'){
  content='<p class="sub">影响当前身份下所有角色。只在开启时作为当前世界设定，不改写过去；戏中戏沿用原本剧本。</p>'+outline('rules')+
   state.rules.map(rule=>`<article class="card"><h3>${esc(rule.title)}</h3><p class="world-prose">${esc(rule.text)}</p><div class="row"><button type="button" class="btn small ${rule.active?'':'secondary'}" data-action="world-toggle" data-id="${esc(rule.id)}" aria-pressed="${rule.active}" aria-label="${rule.active?'关闭':'开启'}：${esc(rule.title)}">${rule.active?'已开启 · 关闭':'未开启 · 开启'}</button>${button('edit',rule.id,'编辑')}${button('delete',rule.id,'删除')}</div></article>`).join('');
 }else if(tab==='memories'){
  content='<p class="sub">草稿不会改变角色。注入后不能撤回；每个角色最多收到同一条一次，下次正常回复时自然消化。</p>'+outline('memories')+
   state.templates.map(entry=>{
    const used=state.imprints.filter(x=>x.templateId===entry.id),remaining=d.roles.filter(r=>!used.some(x=>x.roleId===r.id));
    return `<article class="card"><h3>${esc(entry.title)}</h3><p class="world-prose">${esc(entry.text)}</p>${used.length?
      '<p class="tiny muted">已注入：'+used.map(receipt=>{
       const name=d.roles.find(r=>r.id===receipt.roleId)?.name||'已删除角色';
       return esc(name)+'（'+(receipt.seen?'已在回复中接收':'待下次回复')+'）';
      }).join('、')+'</p>':
      '<div class="row">'+button('edit',entry.id,'编辑草稿')+button('delete',entry.id,'删除草稿')+'</div>'}
      ${remaining.length?`<details><summary>选择注入角色</summary><form id="world-inject-form-${esc(entry.id)}" data-world-inject data-id="${esc(entry.id)}"><fieldset class="world-targets"><legend>只注入选中的角色</legend>${remaining.map(r=>`<label><input type="checkbox" name="roleIds" value="${esc(r.id)}"> ${esc(r.name)}</label>`).join('')}</fieldset><button class="btn small" type="submit">确认注入</button></form></details>`:''}</article>`;
   }).join('');
 }else{
  content=`<p class="sub">借用选中角色的主线记忆写一篇独立文案。不会续演，也不会写回聊天、日记或关系。</p><form class="card" id="world-story-form"><div class="fieldrow"><label for="world-story-role">角色</label><select id="world-story-role" class="field" name="roleId" required ${story.busy?'disabled':''}>${d.roles.map(r=>`<option value="${esc(r.id)}" ${story.roleId===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select></div><div class="fieldrow"><label for="world-story-premise">设定或故事前情</label><textarea id="world-story-premise" class="field" name="premise" maxlength="${WORLD_PREMISE_LIMIT}" required ${story.busy?'disabled':''}>${esc(story.premise)}</textarea></div><button class="btn small" type="submit" ${story.busy||!d.roles.length?'disabled':''}>${story.busy?'正在写…':story.error?'重新生成':'生成独立文案'}</button></form>
  ${story.error?`<p class="sub" role="alert">${esc(story.error)}</p>`:''}${story.result?`<article class="card"><h3>平行世界文案</h3><p class="world-prose" data-testid="world-story-result">${esc(story.result)}</p><button class="btn small secondary" type="button" data-action="world-copy-story">复制文案</button></article>`:''}`;
 }
 return nav+content;
}
