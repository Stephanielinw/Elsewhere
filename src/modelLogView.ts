import type {ModelRow} from './core/modelDiagnostics';
import type {SystemLogRecord} from './core/types';
import {logDays,logsForDay,logTimestamp} from './core/systemLogs';

const esc=(x:unknown)=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const modes:Record<string,string>={chat:'手机聊天','first-message':'首条消息',scene:'面对面',play:'戏中戏',intermission:'幕间',diary:'日记',life:'监控 · 独立生活',call:'模拟通话',remote:'不见面通知','study-join':'自习申请','focus-log':'自习实况','focus-summary':'自习小结',footprints:'足迹',canon:'原作角色识别','role-history':'角色历史整理','episode-archive':'情节归档',proactive:'主动联系','parallel-world':'平行世界'};
const name=(task:string)=>modes[task]||task;
const amount=(a:ModelRow['usage']['input'])=>a.source==='unknown'?'未知':a.tokens.toLocaleString('en-US')+'（'+(a.source==='reported'?'服务商实报':'本地估算')+'）';
const pretty=(value:unknown)=>esc(typeof value==='string'?value:value===undefined?'（无记录）':JSON.stringify(value,null,2));
const section=(label:string,value:unknown,open=false)=>`<details ${open?'open':''}><summary>${esc(label)}</summary><pre class="model-log-pre">${pretty(value)}</pre></details>`;
export function renderModelLogs(input:{rows:ModelRow[];events:SystemLogRecord[];at:number;date:string|null;mode:string;layout:'usage'|'detail';selected:string;enabled:boolean;storage:string}){
 const {rows,events,date,mode,layout,selected,enabled,at}=input;
 const all=[...rows,...events],days=logDays(all,at),byDate=(list:SystemLogRecord[])=>date?logsForDay(list,date):list.slice().sort((a,b)=>b.at-a.at);
 const filtered=(byDate(rows) as ModelRow[]).filter(row=>mode==='all'||row.task===mode);
 const sum=(field:'input'|'output'|'total')=>{
  const values=filtered.map(r=>r.usage[field]).filter(v=>v.source==='reported');
  return values.length?values.reduce((n,v)=>n+(v.source==='reported'?v.tokens:0),0).toLocaleString('en-US'):'—';
 };
 const selectedRow=filtered.find(row=>row.id===selected);
 const rich=(r:ModelRow)=>`<div class="model-log-detail"><div class="model-log-meta"><span>模型 ID <b>${esc(r.model||'旧日志未记录')}</b></span><span>角色 / 档案 <b>${esc(r.character_name||'—')} / ${esc(r.profile_name||'—')}</b></span><span>任务 ID <b>${esc(r.task_id||'—')}</b></span><span>HTTP / 耗时 <b>${esc(r.http_status??r.httpStatus??'—')} · ${r.durationMs} ms</b></span><span>Temperature / Top P / Max <b>${esc(r.sampling?.temperature??'—')} / ${esc(r.sampling?.top_p??'—')} / ${esc(r.outputLimit??'—')}</b></span><span>接口地址 <b>${esc(r.endpoint||'—')}</b></span><span>结束原因 <b>${esc(r.finish_reason||'—')}</b></span><span>生效预设 <b>${r.active_preset_count??'—'} 启用 / ${r.disabled_preset_count??'—'} 禁用</b></span><span>服务商返回模型 <b>${esc(r.response_model||'—')}</b></span></div>
 ${r.error?`<p class="model-log-error">错误信息：${esc(r.error)}</p>`:''}
 ${r.validation_error&&r.validation_error!==r.error?`<p class="model-log-error">应用校验：${esc(r.validation_error)}</p>`:''}
 ${r.truncation_warning?`<p class="model-log-error">${esc(r.truncation_warning)}</p>`:''}
 ${r.storage_warning?`<p class="sub">${esc(r.storage_warning)}</p>`:''}
 ${r.request_payload===undefined?'<p class="sub">这条是旧记录或详情已超过保留容量，仅有用量与状态，无法补回请求原文。</p>':''}
 ${section('实际发送的 Request Payload',r.request_payload,true)}
 ${section('模型原始返回 Raw Response JSON',r.raw_response,true)}
 ${section('模型原始返回正文',r.raw_content)}
 ${section('协议解析后正文（归档前）',r.parsed_content)}
 ${section('预设与编译结构',r.preset_trace)}
 ${section('单条完整诊断 JSON',r)}
 </div>`;
 return `<h3>生成日志</h3><p class="sub">记录实际模型请求和回复，只保存在当前浏览器，不参与角色记忆或存档备份。密钥与媒体二进制已遮盖；复制的 JSON 仍可能含聊天和预设，请勿公开分享。</p>
 <p class="sub">${input.storage==='indexeddb'?'独立本地数据库 · 最近40条完整详情 / 4 MiB；较早记录仅保留用量。':input.storage==='loading'?'正在读取本地诊断记录…':'当前为会话内存；浏览器未能持久化详情，刷新可能丢失。'}</p>
 <div class="row model-log-actions"><button class="btn small secondary" data-action="toggle-model-logs">${enabled?'关闭调试记录':'开启调试记录'}</button><button class="btn small secondary" data-action="refresh-model-logs">刷新</button><button class="btn small secondary" data-action="exportlogs">导出日志 JSON</button><button class="btn small ghost" data-action="clearlogs">清空日志</button></div>
 <div class="model-log-filters"><label>日期<select class="field" data-log-date aria-label="日志日期"><option value="all" ${date===null?'selected':''}>全部日期</option>${days.map(day=>`<option value="${day}" ${date===day?'selected':''}>${day}</option>`).join('')}</select></label><label>任务<select class="field" data-log-mode aria-label="请求任务"><option value="all" ${mode==='all'?'selected':''}>全部请求</option>${[...new Set(rows.map(r=>r.task))].map(task=>`<option value="${esc(task)}" ${mode===task?'selected':''}>${esc(name(task))}</option>`).join('')}</select></label></div>
 <div class="tabs" role="group" aria-label="日志查看方式"><button type="button" data-action="log-layout" data-layout="usage" class="${layout==='usage'?'active':''}">Token 用量</button><button type="button" data-action="log-layout" data-layout="detail" class="${layout==='detail'?'active':''}">诊断详情</button></div>
 ${layout==='usage'?`<div class="model-log-summary"><div>实报总 Token<b>${sum('total')}</b></div><div>已报告输入<b>${sum('input')}</b></div><div>已报告输出<b>${sum('output')}</b></div><div>请求数<b>${filtered.length}</b></div></div><p class="sub">本地估算不计入实报汇总，不额外调用 API。失败或超时仍可能计费；图片未实报时标未知。</p>`:''}
 <div class="model-log-list">${filtered.map(r=>`<article class="log-row model-log-card ${r.status==='error'||r.outcome!=='received'?'model-log-failed':''}" data-log-id="${esc(r.id)}"><b>${esc(name(r.task))} · ${esc(r.status==='error'?'失败':r.outcome==='received'?'已返回':r.outcome)}</b><small>${esc(logTimestamp(r.at))} · ${esc(r.character_name||'—')} · ${esc(r.model||'旧记录')}</small><p>${esc(r.detail)}${r.error?' · '+esc(r.error):''}</p><div class="model-log-values"><span>输入 <b>${amount(r.usage.input)}</b></span><span>输出 <b>${amount(r.usage.output)}</b>${r.usage.reasoning_tokens?'<small>其中思考 '+r.usage.reasoning_tokens.toLocaleString('en-US')+'</small>':''}</span><span>合计 <b>${amount(r.usage.total)}</b></span></div><div class="row model-log-actions"><button type="button" class="btn small secondary" data-action="show-request-log" data-id="${esc(r.id)}">${layout==='detail'&&selected===r.id?'已展开':'查看请求详情'}</button><button type="button" class="btn small secondary" data-action="copy-request-log" data-id="${esc(r.id)}">复制 JSON</button></div>${layout==='detail'&&selectedRow?.id===r.id?rich(r):''}</article>`).join('')||'<p class="sub">暂无请求记录。</p>'}</div>
 <details class="model-log-events"><summary>系统事件（${byDate(events).length}）</summary><div class="log-list">${byDate(events).map(l=>`<details class="log-row" data-log-id="${esc(l.id)}"><summary>${esc(logTimestamp(l.at))} · ${esc(l.type)} · ${esc(l.detail.slice(0,75))}</summary><pre>${pretty(l)}</pre></details>`).join('')||'<p class="sub">暂无事件。</p>'}</div></details>`;
}
