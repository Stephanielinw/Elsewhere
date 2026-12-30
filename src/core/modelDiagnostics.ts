import {estimateTextTokens} from './contextBudget';
import type {GenerationTask} from './outputBudget';
import type {SystemLogRecord} from './types';
import {boundedDiagnostics,type DiagnosticPersistence} from './modelDiagnosticStore';

export type ModelDiagnosticTask=GenerationTask|'life'|'call'|'remote'|'study-join'|'canon'|'proactive';
const taskLabels:Record<ModelDiagnosticTask,string>={
  chat:'手机聊天','first-message':'首条消息',scene:'面对面',play:'戏剧',intermission:'幕间',diary:'日记',
  'focus-log':'自习实况','focus-summary':'自习小结',footprints:'足迹',life:'独立生活',call:'模拟通话',
  remote:'不见面通知','study-join':'自习申请',canon:'原作角色识别','role-history':'角色历史整理','episode-archive':'情节归档',proactive:'主动联系','parallel-world':'平行世界文案',
};
const outcomeLabels={
  received:'响应已读取','http-error':'HTTP 错误','provider-error':'接口返回错误','network-error':'连接失败',
  'invalid-json':'响应格式无效',timeout:'超时',cancelled:'已中断',
} as const;
type Outcome=keyof typeof outcomeLabels;
type Amount={source:'reported'|'estimated';tokens:number}|{source:'unknown'};
type Usage={input:Amount;output:Amount;total:Amount;prompt_tokens?:number;completion_tokens?:number;total_tokens?:number;reasoning_tokens?:number};
export interface ModelRow extends SystemLogRecord {
  type:'api-usage';task:ModelDiagnosticTask;outcome:Outcome;durationMs:number;httpStatus?:number;outputLimit?:number;usage:Usage;
  created_at?:string;mode?:string;entry_point?:string;status?:'success'|'error';duration_ms?:number;http_status?:number;model?:string;endpoint?:string;headers_masked?:Record<string,string>;sampling?:Record<string,unknown>;request_payload?:unknown;raw_response?:unknown;raw_content?:string;finish_reason?:string;error?:string;validation_error?:string;task_id?:string;profile_id?:string;profile_name?:string;character_id?:string;character_name?:string;preset_trace?:unknown;storage_warning?:string;parsed_content?:string;response_model?:string;truncation_warning?:string;active_presets?:unknown[];disabled_presets?:unknown[];active_preset_count?:number;disabled_preset_count?:number;
}
type Store=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
const storageKey='elsewhere-model-diagnostics-v1',limit=100,enabledKey='elsewhere-model-diagnostics-enabled-v1';
const record=(value:unknown):Record<string,unknown>|undefined=>value!==null&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:undefined;
const count=(value:unknown):number|undefined=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=0?value:undefined;
const http=(value:unknown):number|undefined=>{const n=count(value);return n!==undefined&&n>=100&&n<=599?n:undefined;};
const amount=(reported?:number,estimated?:number):Amount=>reported!==undefined?{source:'reported',tokens:reported}:estimated!==undefined?{source:'estimated',tokens:estimated}:{source:'unknown'};
const estimateInput=(request:Record<string,unknown>):number|undefined=>{
  if(!Array.isArray(request.messages)||!request.messages.length||request.tools||request.functions)return;
  let result=0;
  for(const message of request.messages){
    const content=record(message)?.content;
    if(typeof content==='string')result+=estimateTextTokens(content);
    else if(Array.isArray(content)&&content.every(p=>record(p)?.type==='text'&&typeof record(p)?.text==='string')){
      for(const part of content)result+=estimateTextTokens(part.text);
    }else return; // Media needs provider usage, not a guess based on the encoded image.
  }
  return count(result);
};
const estimateOutput=(body:Record<string,unknown>|undefined):number|undefined=>{
  if(!Array.isArray(body?.choices)||!body.choices.length)return;
  let result=0;
  for(const choice of body.choices){
    const message=record(record(choice)?.message);
    if(typeof message?.content!=='string'||!message.content.length||message.refusal||message.tool_calls||message.function_call)return;
    result+=estimateTextTokens(message.content);
  }
  return count(result);
};
function usageFor(estimatedInput:number|undefined,response:unknown):Usage {
  const body=record(response),reported=record(body?.usage);
  // Some proxies return an all-zero placeholder rather than a usage report.
  const usage=reported&&count(reported.prompt_tokens)===0&&count(reported.completion_tokens)===0&&count(reported.total_tokens)===0?undefined:reported;
  const input=amount(count(usage?.prompt_tokens),estimatedInput);
  const output=amount(count(usage?.completion_tokens),estimateOutput(body));
  const explicit=count(usage?.total_tokens);
  let total=amount(explicit);
  if(explicit===undefined&&input.source!=='unknown'&&output.source===input.source){
    const sum=count(input.tokens+output.tokens);
    total=input.source==='reported'?amount(sum):amount(undefined,sum);
  }
  return {input,output,total,...(count(usage?.prompt_tokens)!==undefined?{prompt_tokens:count(usage?.prompt_tokens)}:{}),...(count(usage?.completion_tokens)!==undefined?{completion_tokens:count(usage?.completion_tokens)}:{}),...(explicit!==undefined?{total_tokens:explicit}:{}),...(count(usage?.reasoning_tokens??record(usage?.completion_tokens_details)?.reasoning_tokens)!==undefined?{reasoning_tokens:count(usage?.reasoning_tokens??record(usage?.completion_tokens_details)?.reasoning_tokens)}:{})};
}
export function modelUsage(request:Record<string,unknown>,response:unknown):Usage {
  return usageFor(estimateInput(request),response);
}
const amountLabel=(value:Amount)=>value.source==='unknown'?'未知':value.tokens+'（'+(value.source==='reported'?'服务商实报':'本地估算')+'）';
function makeRow(id:string,at:number,task:ModelDiagnosticTask,outcome:Outcome,durationMs:number,status:number|undefined,outputLimit:number|undefined,usage:Usage):ModelRow {
  const detail=taskLabels[task]+' · '+outcomeLabels[outcome]+(status?' HTTP '+status:'')+' · 输入 '+amountLabel(usage.input)+' / 输出 '+amountLabel(usage.output)+' / 合计 '+amountLabel(usage.total);
  return {id,at,roleId:null,type:'api-usage',task,outcome,durationMs,...(status===undefined?{}:{httpStatus:status}),...(outputLimit===undefined?{}:{outputLimit}),usage,detail};
}
function savedAmount(value:unknown):Amount {
  const v=record(value),n=count(v?.tokens);
  return v?.source==='reported'?amount(n):v?.source==='estimated'?amount(undefined,n):amount();
}
function savedRow(value:unknown):ModelRow[] {
  const v=record(value),at=count(v?.at),duration=count(v?.durationMs),task=v?.task,outcome=v?.outcome,usage=record(v?.usage);
  if(!v||typeof v.id!=='string'||!/^usage-[0-9]+-[a-z0-9]+$/.test(v.id)||at===undefined||at>8.64e15||duration===undefined||typeof task!=='string'||!Object.hasOwn(taskLabels,task)||typeof outcome!=='string'||!Object.hasOwn(outcomeLabels,outcome)||!usage)return [];
  return [makeRow(v.id,at,task as ModelDiagnosticTask,outcome as Outcome,duration,http(v.httpStatus),count(v.outputLimit),{input:savedAmount(usage.input),output:savedAmount(usage.output),total:savedAmount(usage.total)})];
}

export interface DiagnosticContext {
 endpoint?:string;headers?:HeadersInit;roleId?:string;roleName?:string;profileId?:string;profileName?:string;taskId?:string;presetTrace?:unknown;
}
const REDACTED='***REDACTED***';
const byteLength=(value:unknown)=>new TextEncoder().encode(JSON.stringify(value)).length;
function boundedValue(value:unknown,warning:()=>void):unknown {
 if(value===undefined)return undefined;
 const json=JSON.stringify(value);
 if(new TextEncoder().encode(json).length<=1.5*1024*1024)return value;
 warning();return {truncated:true,preview:json.slice(0,150000),reason:'日志单项超过 1.5 MiB，已保留前段'};
}
function sanitizeDiagnostic(value:unknown,secret:string):unknown {
 if(typeof value==='string'){
  let text=secret?value.split(secret).join(REDACTED):value;
  return text.replace(/Bearer\s+[^\s"',;]+/gi,'Bearer '+REDACTED)
    .replace(/data:(?:image|audio|video)\/[^;,]+;base64,[A-Za-z0-9+/=_-]+/gi,'[媒体数据已省略]')
    .replace(/([?&](?:api[_-]?key|token|access_token|key|signature|sig)=)[^&\s"']+/gi,'$1'+REDACTED);
 }
 if(Array.isArray(value))return value.map(v=>sanitizeDiagnostic(v,secret));
 const obj=record(value);if(!obj)return value;
 return Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,/^(?:authorization|api[_-]?key|access[_-]?token|secret|password|cookie|set-cookie)$/i.test(k)?REDACTED:sanitizeDiagnostic(v,secret)]));
}
function maskedEndpoint(url:string,secret:string):string{
 try{const parsed=new URL(url);parsed.username='';parsed.password='';for(const key of Array.from(parsed.searchParams.keys()))parsed.searchParams.set(key,REDACTED);parsed.hash='';return String(sanitizeDiagnostic(parsed.href,secret));}
 catch{return '[无有效接口地址]';}
}
function rawText(body:unknown):string|undefined{
 const choices=record(body)?.choices;if(!Array.isArray(choices))return;
 const text=record(record(choices[0])?.message)?.content;return typeof text==='string'?text:undefined;
}
export function createModelDiagnostics(storage:Store,persistence?:DiagnosticPersistence) {
 let memory:ModelRow[]|undefined,details:ModelRow[]=[],version=0,epoch=0;
 let state:'loading'|'indexeddb'|'session'=persistence?'loading':'session',enabled=true;
 try{enabled=storage.getItem(enabledKey)!=='false';}catch{}
 let pending=Promise.resolve(),httpReads=new Set<Promise<void>>();
 const observed=new WeakMap<Response,(outcome:Outcome,body?:unknown,error?:string)=>void>();
 const bodyRows=new WeakMap<object,{id:string;epoch:number;secret:string}>();
 const metadata=():ModelRow[]=>{
  if(memory)return [...memory];
  try{const parsed:unknown=JSON.parse(storage.getItem(storageKey)||'[]');return Array.isArray(parsed)?parsed.slice(-limit).flatMap(savedRow):[];}catch{return [];}
 };
 if(persistence)pending=persistence.load().then(rows=>{
  if(epoch===0)details=boundedDiagnostics([...(rows.filter(row=>savedRow(row).length>0) as ModelRow[]),...details]);
  state='indexeddb';version++;
 }).catch(()=>{state='session';version++;});
 function rows():ModelRow[]{
  return [...new Map([...metadata(),...details].map(row=>[row.id,row])).values()].sort((a,b)=>a.at-b.at);
 }
 function append(row:ModelRow):void{
  const meta=makeRow(row.id,row.at,row.task,row.outcome,row.durationMs,row.httpStatus,row.outputLimit,row.usage);
  const current=[...metadata().filter(r=>r.id!==row.id),meta].sort((a,b)=>a.at-b.at).slice(-limit);
  try{storage.setItem(storageKey,JSON.stringify(current));memory=undefined;}catch{memory=current;}
  details=boundedDiagnostics([...details,row]);version++;
  if(persistence){
   const currentEpoch=epoch;
   pending=pending.then(async()=>{if(epoch!==currentEpoch)return;await persistence.put(row);state='indexeddb';version++;}).catch(()=>{state='session';version++;});
  }
 }
 function toggle():boolean{
  enabled=!enabled;try{storage.setItem(enabledKey,String(enabled));}catch{}version++;return enabled;
 }
 async function clear():Promise<boolean>{
  epoch++;details=[];memory=[];version++;
  let ok=true;try{storage.removeItem(storageKey);memory=undefined;}catch{ok=false;}
  if(persistence){pending=pending.then(()=>persistence.clear()).catch(()=>{ok=false;state='session';});await pending;}
  return ok;
 }
 async function flush(){await Promise.allSettled([...httpReads]);await pending;}
 async function reload(){if(!persistence)return;await pending;const started=epoch;try{const persisted=await persistence.load();if(epoch!==started)return;details=boundedDiagnostics([...(persisted.filter(row=>savedRow(row).length>0) as ModelRow[]),...details]);state='indexeddb';version++;}catch{state='session';version++;}}
 function parsed(body:unknown,content?:string,error?:string){
  if(!body||typeof body!=='object')return;const ref=bodyRows.get(body);if(!ref||ref.epoch!==epoch)return;
  const row=details.find(r=>r.id===ref.id);if(!row)return;
  const safe=content===undefined?undefined:String(sanitizeDiagnostic(content,ref.secret)).slice(0,160000);
  append({...row,parsed_content:safe,...(error?{status:'error',validation_error:String(sanitizeDiagnostic(error,ref.secret)),error:row.error||String(sanitizeDiagnostic(error,ref.secret))}:{} )});
 }
 function failTask(taskId:string,error:string){
  const row=details.slice().reverse().find(r=>r.task_id===taskId);if(!row)return;
  append({...row,status:'error',validation_error:String(sanitizeDiagnostic(error,'')),error:row.error||String(sanitizeDiagnostic(error,''))});
 }
 async function observe(task:ModelDiagnosticTask,request:Record<string,unknown>,signal:AbortSignal|null|undefined,dispatch:()=>Promise<Response>,context?:DiagnosticContext):Promise<Response>{
  if(!enabled)return dispatch();
  const at=Date.now(),start=performance.now(),estimatedInput=estimateInput(request),initialEpoch=epoch;
  const outputLimit=count(request.max_completion_tokens)??count(request.max_tokens);
  const id='usage-'+at+'-'+Math.random().toString(36).slice(2).padEnd(8,'0');
  // Without full context, retain the legacy metadata-only behavior.
  let secret='',headers:Record<string,string>={},requestPayload:unknown,warning='';
  try{
   const h=new Headers(context?.headers);
   secret=(h.get('authorization')||'').replace(/^Bearer\s+/i,'')||h.get('x-api-key')||'';
   if(h.has('authorization'))headers.Authorization='Bearer '+REDACTED;
   if(h.has('content-type'))headers['Content-Type']=h.get('content-type')!;
   if(h.has('x-api-key'))headers['X-API-Key']=REDACTED;
   requestPayload=boundedValue(sanitizeDiagnostic(request,secret),()=>warning='单项日志超过容量，已保留前段。');
  }catch{warning='请求详情未能安全保存。';}
  let done=false,status:number|undefined,finalRow:ModelRow|undefined;
  const finish=(outcome:Outcome,body?:unknown,error?:string)=>{
   if(done)return;done=true;signal?.removeEventListener('abort',aborted);
   if(initialEpoch!==epoch)return;
   try{
    const duration=Math.round(Math.max(0,performance.now()-start)),safeBody=boundedValue(sanitizeDiagnostic(body,secret),()=>warning='单项日志超过容量，已保留前段。');
    const first=Array.isArray(record(body)?.choices)?(record(body)!.choices as unknown[])[0]:undefined;
    const finishReason=record(first)?.finish_reason;
    const raw=rawText(safeBody);
    const trace=record(context?.presetTrace),entries=trace?.preset_entries??trace?.entries;
    const active=Array.isArray(entries)?entries.filter(e=>record(e)?.enabled===true&&Number(record(e)?.chars)>0):[];
    const disabled=Array.isArray(entries)?entries.filter(e=>!active.includes(e)):[];
    const legacy=makeRow(id,at,task,outcome,duration,status,outputLimit,usageFor(estimatedInput,body));
    finalRow=context?{...legacy,roleId:context.roleId||null,created_at:new Date(at).toISOString(),mode:task,entry_point:task,
     status:outcome==='received'?'success':'error',duration_ms:duration,http_status:status,model:String(sanitizeDiagnostic(request.model||'',secret)),endpoint:maskedEndpoint(context.endpoint||'',secret),headers_masked:headers,
     sampling:{temperature:request.temperature,top_p:request.top_p,max_tokens:outputLimit},request_payload:requestPayload,raw_response:safeBody,
     raw_content:raw?.slice(0,160000),finish_reason:typeof finishReason==='string'?String(sanitizeDiagnostic(finishReason,secret)):undefined,
     error:outcome==='received'?undefined:String(sanitizeDiagnostic(error||outcomeLabels[outcome],secret)),
     task_id:String(sanitizeDiagnostic(context.taskId||'',secret)),profile_id:String(sanitizeDiagnostic(context.profileId||'',secret)),profile_name:String(sanitizeDiagnostic(context.profileName||'',secret)),character_id:String(sanitizeDiagnostic(context.roleId||'',secret)),character_name:String(sanitizeDiagnostic(context.roleName||'',secret)),
     response_model:typeof record(body)?.model==='string'?String(sanitizeDiagnostic(record(body)?.model,secret)):undefined,
     truncation_warning:['length','max_tokens','MAX_TOKENS'].includes(String(finishReason))?'回复可能达到输出上限；请核对正文是否完整。':undefined,
     active_presets:sanitizeDiagnostic(active,secret) as unknown[],disabled_presets:sanitizeDiagnostic(disabled,secret) as unknown[],active_preset_count:active.length,disabled_preset_count:disabled.length,
     preset_trace:sanitizeDiagnostic(context.presetTrace,secret),storage_warning:warning||undefined}:legacy;
    // Calls without the new context remain metadata-only (legacy tests and consumers).
    if(!context)finalRow=legacy;
    if(byteLength(finalRow)>MAX_SINGLE_ROW_BYTES)finalRow={...finalRow,raw_response:{truncated:true,preview:String(JSON.stringify(safeBody)).slice(0,120000)},raw_content:raw?.slice(0,120000),storage_warning:'单项日志超容量，已保留前段。'};
    append(finalRow);if(context&&body&&typeof body==='object')bodyRows.set(body,{id,epoch:initialEpoch,secret});
   }catch{/* Diagnostics must never alter the original result. */}
  };
  const aborted=()=>finish(signal?.reason?.name==='TimeoutError'?'timeout':'cancelled',undefined,signal?.reason?.name);
  if(signal?.aborted)aborted();else signal?.addEventListener('abort',aborted,{once:true});
  try{
   const response=await dispatch();status=http(response.status);
   if(!response.ok){
    finish('http-error',undefined,'HTTP '+response.status);
    if(context&&typeof response.text==='function'&&typeof response.clone==='function')try{
     const capture=response.clone().text().then(text=>{
      if(!finalRow||epoch!==initialEpoch)return;
      let parsed:unknown=text;try{parsed=JSON.parse(text);}catch{}
      const safe=boundedValue(sanitizeDiagnostic(parsed,secret),()=>warning='单项日志超过容量，已保留前段。');
      const latest=details.find(r=>r.id===id)||finalRow;
      const usage=usageFor(estimatedInput,parsed);
      append({...latest,...makeRow(id,at,task,'http-error',latest.durationMs,status,outputLimit,usage),roleId:latest.roleId,raw_response:safe,error:'HTTP '+response.status+(typeof record(record(safe)?.error)?.message==='string'?' · '+String(record(record(safe)?.error)?.message).slice(0,500):''),storage_warning:warning||undefined});
     }).catch(()=>{});httpReads.add(capture);void capture.finally(()=>httpReads.delete(capture));
    }catch{/* Raw body unavailable; retain the HTTP error row. */}
   }else if(!done)observed.set(response,finish);
   return response;
  }catch(error){
   if(signal?.aborted)aborted();else finish((error as Error|undefined)?.name==='AbortError'?'cancelled':'network-error',undefined,(error as Error|undefined)?.message);
   throw error;
  }
 }
 async function json(response:Response):Promise<any>{
  const finish=observed.get(response);observed.delete(response);
  let raw:string|undefined;
  try{
   // Existing test/adapter response objects expose json only; genuine fetch uses a single text reader.
   const body=typeof response.text==='function'&&!Object.hasOwn(response,'json')?(raw=await response.text(),JSON.parse(raw)):await response.json();
   finish?.(record(body)?.error?'provider-error':'received',body,typeof record(record(body)?.error)?.message==='string'?String(record(record(body)?.error)?.message):undefined);
   return body;
  }catch(error){finish?.('invalid-json',raw,(error as Error)?.message);throw error;}
 }
 return {fetch:observe,json,rows,clear,flush,reload,parsed,failTask,toggle,enabled:()=>enabled,state:()=>state,revision:()=>version};
}
const MAX_SINGLE_ROW_BYTES=3.5*1024*1024;
