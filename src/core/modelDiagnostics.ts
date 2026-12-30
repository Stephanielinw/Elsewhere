import {estimateTextTokens} from './contextBudget';
import type {GenerationTask} from './outputBudget';
import type {SystemLogRecord} from './types';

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
type Usage={input:Amount;output:Amount;total:Amount};
interface ModelRow extends SystemLogRecord {
  type:'api-usage';task:ModelDiagnosticTask;outcome:Outcome;durationMs:number;httpStatus?:number;outputLimit?:number;usage:Usage;
}
type Store=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
const storageKey='elsewhere-model-diagnostics-v1',limit=100;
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
  const body=record(response),usage=record(body?.usage);
  const input=amount(count(usage?.prompt_tokens),estimatedInput);
  const output=amount(count(usage?.completion_tokens),estimateOutput(body));
  const explicit=count(usage?.total_tokens);
  let total=amount(explicit);
  if(explicit===undefined&&input.source!=='unknown'&&output.source===input.source){
    const sum=count(input.tokens+output.tokens);
    total=input.source==='reported'?amount(sum):amount(undefined,sum);
  }
  return {input,output,total};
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

export function createModelDiagnostics(storage:Store) {
  let memory:ModelRow[]|undefined; // Only used if local storage is unavailable.
  const observed=new WeakMap<Response,(outcome:Outcome,body?:unknown)=>void>();
  function rows():ModelRow[]{
    if(memory)return [...memory];
    try{const parsed:unknown=JSON.parse(storage.getItem(storageKey)||'[]');return Array.isArray(parsed)?parsed.slice(-limit).flatMap(savedRow):[];}
    catch{return [];}
  }
  function append(row:ModelRow):void{
    const next=[...rows(),row].slice(-limit);
    try{storage.setItem(storageKey,JSON.stringify(next));memory=undefined;}
    catch{memory=next;}
  }
  function clear():boolean{
    try{storage.removeItem(storageKey);memory=undefined;return true;}catch{if(memory){memory=[];return true;}return false;}
  }

  async function observe(task:ModelDiagnosticTask,request:Record<string,unknown>,signal:AbortSignal|null|undefined,dispatch:()=>Promise<Response>):Promise<Response>{
    const at=Date.now(),start=performance.now(),estimatedInput=estimateInput(request);
    const outputLimit=count(request.max_completion_tokens)??count(request.max_tokens);
    const id='usage-'+at+'-'+Math.random().toString(36).slice(2).padEnd(8,'0');
    let done=false,status:number|undefined;
    const finish=(outcome:Outcome,body?:unknown)=>{
      if(done)return;done=true;signal?.removeEventListener('abort',aborted);
      try{append(makeRow(id,at,task,outcome,Math.round(Math.max(0,performance.now()-start)),status,outputLimit,usageFor(estimatedInput,body)));}catch{/* Diagnostics must never alter the original result. */}
    };
    const aborted=()=>finish(signal?.reason?.name==='TimeoutError'?'timeout':'cancelled');
    if(signal?.aborted)aborted();else signal?.addEventListener('abort',aborted,{once:true});
    try{
      const response=await dispatch();
      status=http(response.status);
      if(!response.ok)finish('http-error');
      else if(!done)observed.set(response,finish);
      return response;
    }catch(error){
      if(signal?.aborted)aborted();else finish((error as Error|undefined)?.name==='AbortError'?'cancelled':'network-error');
      throw error;
    }
  }
  async function json(response:Response):Promise<any>{
    const finish=observed.get(response);observed.delete(response);
    try{
      const body=await response.json();
      finish?.(record(body)?.error?'provider-error':'received',body);
      return body;
    }catch(error){finish?.('invalid-json');throw error;}
  }
  return {fetch:observe,json,rows,clear};
}
