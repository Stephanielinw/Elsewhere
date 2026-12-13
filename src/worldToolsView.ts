import type {AppData} from './core/types';
import {worldTools,WORLD_TEXT_LIMIT} from './core/worldTools';
import {branches,branchRoleLabel,BRANCH_NAME_LIMIT,BRANCH_PREMISE_LIMIT,BRANCH_INPUT_LIMIT} from './core/parallelStory';

export type WorldTab='rules'|'memories'|'story';
export type StoryView={stage:'list'|'create'|'thread';id?:string;name?:string;roleId?:string;premise?:string;draft?:string;busy?:boolean;error?:string};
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
  content=renderParallelStory(d,story);
 }
 return (tab==='story'&&story.stage!=='list'?'':nav)+content;
}

function renderParallelStory(d:AppData,page:StoryView):string{
 const back='<button class="btn small ghost" type="button" data-action="world-story-list">‹ 返回故事列表</button>';
 const error=page.error?`<p class="world-error" role="alert">${esc(page.error)}</p>`:'';
 const available=d.roles.filter(r=>!r.activation);
 if(page.stage==='create')return `${back}<form class="card world-story-card" id="world-story-form">
  <h2>新建平行世界</h2><p class="sub">先保存开头，进入后再开始写。保存不调用模型。</p>
  <div class="fieldrow"><label for="world-story-name">名称</label><input class="field" id="world-story-name" name="name" maxlength="${BRANCH_NAME_LIMIT}" required placeholder="例如：雨夜的便利店" value="${esc(page.name)}"></div>
  <div class="fieldrow"><label for="world-story-role">角色</label><select id="world-story-role" class="field" name="roleId" required><option value="">请选择角色</option>${available.map(r=>`<option value="${esc(r.id)}" ${page.roleId===r.id?'selected':''}>${esc(branchRoleLabel(r))}</option>`).join('')}</select></div>
  <div class="fieldrow"><label for="world-story-premise">故事开头</label><textarea id="world-story-premise" class="field" name="premise" maxlength="${BRANCH_PREMISE_LIMIT}" required placeholder="这一次，故事从哪里开始？">${esc(page.premise)}</textarea></div>
  ${error}<button class="btn full" type="submit" ${available.length?'':'disabled'}>保存开头</button></form>`;
 const s=branches(d).find(b=>b.id===page.id);
 if(page.stage==='thread'&&s){
  const active=available.some(r=>r.id===s.roleId),first=!s.turns.length;
  const turn=(name:string,text:string,me=false)=>`<article class="world-story-turn${me?' world-story-me':''}"><strong>${esc(name)}</strong><div class="world-prose">${esc(text)}</div></article>`;
  return `${back}<div class="world-story-heading"><h2>${esc(s.name)}</h2><p class="sub">${esc(s.roleName)} · 不写入主线</p></div>
  <div class="world-story-transcript" aria-label="故事正文" tabindex="0">${turn('故事开头',s.premise)}${s.turns.map(t=>turn(t.role==='user'?d.user.name||'你':s.roleName,t.text,t.role==='user')).join('')}</div>
  ${error}${!active?'<p class="sub">角色已不在此档案，仍可阅读这篇故事。</p>':''}
  <form id="world-story-turn-form" class="world-story-compose" data-id="${esc(s.id)}">
   ${active&&!first?`<label for="world-story-next">接着写</label><textarea id="world-story-next" class="field" name="continuation" maxlength="${BRANCH_INPUT_LIMIT}" required placeholder="接着写……" ${page.busy?'disabled':''}>${esc(page.draft)}</textarea>`:''}
   <div class="row"><button type="button" class="btn small secondary" data-action="world-story-delete" data-id="${esc(s.id)}" ${page.busy?'disabled':''}>删除故事</button>
   ${active?`<button class="btn small" type="submit" ${page.busy?'disabled':''}>${page.busy?'正在写…':page.error?'一键重试':first?'开始故事':'发送续写'}</button>`:''}</div>
  </form>`;
 }
 const stories=[...branches(d)].sort((a,b)=>b.updatedAt-a.updatedAt);
 return `<div class="world-story-heading"><h2>平行世界</h2><p class="sub">借用主线记忆，写另一种可能。这里发生的事只留在这篇故事里。</p></div>
  <div class="world-story-list" aria-label="已保存的平行世界">${stories.length?stories.map(row=>`<button type="button" class="world-story-link" data-action="world-story-open" data-id="${esc(row.id)}"><span><strong>${esc(row.name)}</strong><small>${esc(row.roleName)}${row.turns.length?'':' · 尚未开篇'}</small></span><span aria-hidden="true">›</span></button>`).join(''):'<p class="world-story-empty">还没有故事。写个开头，看看它会走到哪里。</p>'}</div>
  <button class="btn full" type="button" data-action="world-story-new" ${available.length?'':'disabled'}>＋ 新建平行世界</button>
  ${available.length?'':'<p class="sub">先进入角色手机激活角色，再来开始新故事。</p>'}`;
}
