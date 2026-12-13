import {isNativePreset,nativeEntryApplies,type ConversationMode} from './nativePrompt/nativePreset';
import { applyNativeProfile } from './nativePrompt/profile';
import { NativeMacroError, NativeMacroResolver } from './nativePrompt/macros';
import { NATIVE_MARKERS, validateProfile } from './nativePrompt/preset';
import type { NativeCompilation, NativeCompiledMessage, NativeContext, NativeLength, NativePreset, NativeProfile } from './nativePrompt/types';
import {memoryRuleConflicts,type MemoryDecision} from './memory';
import {validateElsewherePreset,type ElsewherePreset} from './elsewherePreset';

export interface ConversationContext extends Omit<NativeContext,'source'|'mode'> {
 source:'isolated-fixture'|'native-live'|'novel-live';mode:ConversationMode;memoryDenied?:{id:string;value:string}[];
 native?:{protectedText:string;values:Record<string,string>;currentInputs:NativeContext['history'];suffix?:string;factFragments?:Record<string,string>;memoryTrace?:MemoryDecision[]};
}
export interface ConversationCompilation extends Omit<NativeCompilation,'previewOnly'|'sendAllowed'|'mode'> {
 engine:'conversation-v1';origin:'native';mode:ConversationMode;
 status:'request-ready'|'preview-only'|'blocked';
}
export class ConversationCompileError extends Error {
 constructor(public compilation:ConversationCompilation){super('Prompt 未能编译：'+compilation.diagnostics.filter(d=>d.severity==='error').map(d=>`${d.sourceId||'配置'}：${d.message}`).join('；'));}
}
const dispatchable=new WeakSet<ConversationCompilation>();
export function requestMessages(result:ConversationCompilation):{role:'system'|'user'|'assistant';content:string}[]{
 if(!dispatchable.has(result)||result.status!=='request-ready'||!result.valid)throw new ConversationCompileError(result);
 return result.messages.map(({role,content})=>({role,content}));
}
export function promptStructure(result:ConversationCompilation){
 return {engine:result.engine,mode:result.mode,status:result.status,messages:result.messages.map((m,index)=>({order:index+1,role:m.role,source:m.sourceId==='current-input'?'本轮用户输入':m.marker==='chatHistory'?'有效历史':m.sourceId.startsWith('preset:')?'预设条目（用户配置）':m.sourceId.startsWith('custom:')?'自建规则':'原生上下文与规则'})),diagnostics:result.diagnostics.map(d=>({code:d.code,severity:d.severity})),protocol:'编译保留角色；代理转换未经验证，Puppy 的 System 降级风险仍未解决'};
}
function finishNativeMessages(result:ConversationCompilation,context:ConversationContext):void {
 // Keep the old single native prelude and native task/input ordering.
 let count=0;while(count<result.messages.length&&result.messages[count].role==='system'&&result.messages[count].marker!=='chatHistory'&&result.messages[count].sourceId!=='native-format')count++;
 if(count>1){const prefix=result.messages.slice(0,count);result.messages.splice(0,count,{...prefix[0],content:prefix.map(m=>m.content).join(''),sourceIds:[...new Set(prefix.flatMap(m=>[m.sourceId,...(m.sourceIds||[])]))]});}
 const suffixIndex=result.messages.findIndex(m=>m.sourceId==='native-format'),suffix=suffixIndex<0?[]:result.messages.splice(suffixIndex);
 result.messages.push(...suffix);
 if(context.native?.suffix)result.messages.push({role:'system',content:context.native.suffix,sourceId:'native-task-boundary',sourceName:'原生任务边界',orderIndex:result.messages.length});
 const inputs=context.native?.currentInputs||[];
 for(const input of inputs){if(input.active&&input.revisionValid&&input.knownBy.includes(context.actorId)&&input.scope===context.scope&&input.at<=context.now)result.messages.push({role:input.role,content:input.text,sourceId:'current-input',sourceName:'本轮真实用户消息',orderIndex:result.messages.length,sourceIds:[input.id]});else result.diagnostics.push({code:'input-invalid',severity:'error',message:'当前输入来源失效，未编译'});}
}

export function compileConversationPrompt(preset:NativePreset,rawProfile:NativeProfile,context:ConversationContext,options:{purpose?:'preview'|'request';lengthOverride?:NativeLength;rng?:()=>number;format?:'native';elsewherePreset?:ElsewherePreset;phoneTextPreset?:ElsewherePreset}={}):ConversationCompilation {
  const owned=isNativePreset(preset),purpose=options.purpose||'preview';
  const profile=validateProfile({...rawProfile,length:options.lengthOverride||rawProfile.length});
  if(owned)preset=applyNativeProfile(preset,profile);
  const result:ConversationCompilation={engine:'conversation-v1',origin:'native',status:'preview-only',valid:true,mode:context.mode,length:profile.length,messages:[],diagnostics:owned?[...preset.diagnostics]:[],variables:{local:{},global:{}},memorySources:[],excluded:[]};
  if(!owned){result.valid=false;result.status='blocked';result.diagnostics.push({code:'preset-unowned',severity:'error',message:'仅支持应用内置编译目录与 Elsewhere 原生预设。'});return result;}
  if(purpose==='request'&&context.source!=='native-live')result.diagnostics.push({code:'request-protected',severity:'error',message:'正式请求需要受验证的原生上下文，预览不可直接发送。'});
  if(purpose==='preview')result.diagnostics.push({code:'preview-only',severity:'warning',message:'这是隔离测试预览，不发送 API。正式小说另行验证真实上下文、任务和输出；完整语义检索与修订依赖链尚未实现。'});
  const permitted=(f:{active:boolean;revisionValid:boolean;at:number;scope:string;knownBy:string[]})=>f.active&&f.revisionValid&&f.at<=context.now&&f.scope===context.scope&&f.knownBy.includes(context.actorId);
  const facts=context.facts.filter(permitted).slice(0,context.source==='native-live'&&context.mode==='chat'?Infinity:60),history=context.history.filter(permitted).slice(-30);
  if(facts.length!==context.facts.length)result.diagnostics.push({code:'memory-filter',severity:'info',message:'部分来源因权限、时间、修订或作用域被排除；不展示被排除的内容。'});
  const markerFor=(f:typeof facts[number])=>f.marker||({identity:'charDescription',relationship:'worldInfoBefore',episodic:'worldInfoAfter',currentState:'scenario'}[f.layer]);
  const markerText=(id:string)=>facts.filter(f=>markerFor(f)===id).map(f=>`[来源 ${f.id} · ${new Date(f.at).toISOString()}]\n${f.text}`).join('\n');
  const lastUser=[...history].reverse().find(h=>h.role==='user');
  const valueSources:Record<string,string[]>={description:facts.filter(f=>markerFor(f)==='charDescription').map(f=>f.id),personality:facts.filter(f=>markerFor(f)==='charPersonality').map(f=>f.id),scenario:facts.filter(f=>markerFor(f)==='scenario').map(f=>f.id),lastusermessage:lastUser?[lastUser.id]:[]};
  const values={native_novel_rule:'采用文字小说式描写，只写自己的回应，不替对方行动。',native_output_rule:options.elsewherePreset?'保留当前模式身份与时间边界。':`保留当前模式身份与时间边界；目标 ${profile.length.min}–${profile.length.max} 字。${profile.style?`文风：${profile.style}`:''}`,user:context.user,char:context.char,date:new Date(context.now).toISOString().slice(0,10),time:new Date(context.now).toISOString().slice(11,16),lastusermessage:lastUser?.text||'',description:markerText('charDescription'),personality:markerText('charPersonality'),scenario:markerText('scenario'),mesexamples:context.examples.map(x=>x.text).join('\n')};
  Object.assign(values,context.native?.values);
  const resolver=new NativeMacroResolver(values,options.rng,profile.style?{'当前文风':profile.style}:{});
  {
    for(const id of ['nativeContext','chatHistory'])if(profile.overrides[id]===false)result.diagnostics.push({code:'protected-marker',severity:'error',sourceId:id,message:'必要上下文不可关闭；配置保留，请恢复该 Marker'});
  }
  const prompts=new Map(preset.prompts.map(p=>[p.identifier,p]));
  const relative:NativeCompiledMessage[]=[],injections:NativeCompiledMessage[]=[];
  let historyStart:number|null=null,historyCount=0;
  for(const [orderIndex,entry]of preset.order.entries()){
    const prompt=prompts.get(entry.identifier);if(!prompt)continue;
    if(!nativeEntryApplies(prompt.identifier,context.mode)){result.excluded.push({id:prompt.identifier,reason:'不适用于当前原生模式'});continue;}
    if(!(Object.hasOwn(profile.overrides,entry.identifier)?profile.overrides[entry.identifier]:entry.enabled)){result.excluded.push({id:entry.identifier,reason:'当前模式已停用'});continue;}
    if(prompt.blockedReason){result.excluded.push({id:entry.identifier,reason:prompt.blockedReason});continue;}
    const source={sourceId:prompt.identifier,sourceName:prompt.name,orderIndex};
    if(prompt.marker){
      if(prompt.identifier==='nativeContext'){
        if(context.native)relative.push({role:'system',content:context.native.protectedText,...source,marker:prompt.identifier,sourceIds:facts.filter(f=>context.native?.factFragments?.[f.id]&&context.native.protectedText.includes(context.native.factFragments[f.id])).map(f=>f.id)});
        else for(const id of ['personaDescription','charDescription','charPersonality','worldInfoBefore','worldInfoAfter','scenario']){const content=markerText(id);if(content)relative.push({role:'system',content,...source,marker:id,sourceIds:facts.filter(f=>markerFor(f)===id).map(f=>f.id)});}
        continue;
      }
      if(!(NATIVE_MARKERS as readonly string[]).includes(prompt.identifier)){result.diagnostics.push({code:'marker-unsupported',severity:'error',sourceId:prompt.identifier,message:'未知 Marker，未编译'});continue;}
      if(prompt.identifier==='chatHistory'){
        historyStart=relative.length;historyCount=history.length;
        relative.push(...history.map(h=>({role:h.role,content:h.text,...source,marker:prompt.identifier,sourceIds:[h.id]})));
      }else if(prompt.identifier==='dialogueExamples')relative.push(...context.examples.slice(0,4).map(h=>({role:h.role,content:h.text,...source,marker:prompt.identifier})));
      else {
        const content=markerText(prompt.identifier);
        if(content)relative.push({role:prompt.role,content,...source,marker:prompt.identifier,sourceIds:facts.filter(f=>markerFor(f)===prompt.identifier).map(f=>f.id)});
        else result.diagnostics.push({code:'marker-empty',severity:'info',sourceId:prompt.identifier,message:'该 Marker 的授权上下文为空，未注入其他来源补足'});
      }
      continue;
    }
    if(prompt.position!==0&&prompt.position!==1){result.diagnostics.push({code:'injection-unsupported',severity:'error',sourceId:prompt.identifier,message:'注入位置不支持，未编译'});continue;}
    const snapshot=resolver.snapshot();
    try{
      const content=resolver.resolve(prompt.content).trim();
      if(!content)continue;
      if((prompt.identifier.startsWith('custom:')||typeof profile.edits?.[prompt.identifier]?.content==='string')){
        for(const conflict of memoryRuleConflicts(content,context.memoryDenied||[]))result.diagnostics.push({code:'memory-config-conflict',severity:'error',sourceId:prompt.identifier,message:`该条目与当前有效的用户纠正 ${conflict} 冲突；配置和用户消息保留，请核对条目。`});
      }
      const sourceIds=[...new Set([...resolver.referencedValues()].flatMap(key=>valueSources[key]||[]))];
      const message:NativeCompiledMessage={role:prompt.role,content,...source,sourceIds};
      if(prompt.position===1)injections.push({...message,depth:prompt.depth,injectionOrder:prompt.injectionOrder});else relative.push(message);
    }catch(e){resolver.restore(snapshot);result.excluded.push({id:prompt.identifier,reason:'宏未完整解析'});result.diagnostics.push({code:e instanceof NativeMacroError?e.code:'macro-error',severity:'error',sourceId:prompt.identifier,message:e instanceof Error?e.message:'宏处理失败'});}
  }
  const buckets=new Map<number,NativeCompiledMessage[]>();
  const priority={user:0,assistant:1,system:2};
  if(injections.length&&historyStart===null)result.diagnostics.push({code:'history-marker-required',severity:'error',message:'深度注入需要已启用的 Chat History Marker；未将条目随意追加到尾部'});
  else for(const message of injections){
    const index=(historyStart||0)+Math.max(0,historyCount-(message.depth||0));const bucket=buckets.get(index)||[];bucket.push(message);buckets.set(index,bucket);
    if((message.depth||0)>historyCount)result.diagnostics.push({code:'depth-clamped',severity:'warning',sourceId:message.sourceId,message:'测试历史短于注入深度，限定到该历史块开头；不是全量聊天历史'});
  }
  for(let i=0;i<=relative.length;i++){
    const bucket=buckets.get(i)||[];bucket.sort((a,b)=>priority[a.role]-priority[b.role]||(a.injectionOrder||0)-(b.injectionOrder||0)||a.orderIndex-b.orderIndex);
    result.messages.push(...bucket);if(i<relative.length)result.messages.push(relative[i]);
  }
  finishNativeMessages(result,context);
  const firstPartyPreset=context.mode==='chat'?options.phoneTextPreset:context.mode==='meeting'||context.mode==='theatre'?options.elsewherePreset:undefined;
  if(firstPartyPreset){
    const p=validateElsewherePreset(firstPartyPreset);
    const entries=p.entries.filter(e=>e.enabled&&e.content.trim()).map((e,index)=>({role:e.role,content:context.mode==='theatre'?e.content:e.content.replace(/\{\{(user|char)\}\}/g,(_,key)=>key==='user'?context.user:context.char),sourceId:'preset:'+p.id+':'+e.id,sourceName:e.name,orderIndex:index}));
    for(const e of entries)for(const conflict of memoryRuleConflicts(e.content,context.memoryDenied||[]))result.diagnostics.push({code:'memory-config-conflict',severity:'error',sourceId:e.sourceId,message:'预设条目与用户已确认纠正冲突：'+conflict});
    const index=result.messages.findIndex(m=>m.marker==='chatHistory'||m.sourceId==='native-format'||m.sourceId==='current-input');
    result.messages.splice(index<0?result.messages.length:index,0,...entries);
  }
  const used=new Set(result.messages.flatMap(m=>m.sourceIds||[]));
  const materialized=facts.filter(f=>{const fragment=context.native?.factFragments?.[f.id]||`[来源 ${f.id} · ${new Date(f.at).toISOString()}]\n${f.text}`;return used.has(f.id)&&result.messages.some(m=>m.sourceIds?.includes(f.id)&&m.content.includes(fragment));});
  result.memorySources=materialized.map(({id,layer,at,scope,knownBy})=>({id,layer,at,scope,knownBy}));
  result.memorySources.push(...history.filter(h=>used.has(h.id)&&result.messages.some(m=>m.sourceIds?.includes(h.id)&&m.content.includes(h.text))).map(({id,at,scope,knownBy})=>({id,layer:'episodic' as const,at,scope,knownBy})));
  if(facts.filter(f=>used.has(f.id)).length<facts.length)result.diagnostics.push({code:'memory-unused',severity:'info',message:'部分授权候选未被启用的 Marker 或宏实际注入，来源摘要不将它们计为已使用。'});
  result.variables=resolver.variables();
  if(result.messages.reduce((n,m)=>n+m.content.length,0)>500000)result.diagnostics.push({code:'compile-budget',severity:'error',message:'预览超过 500000 字符，阻止正式使用'});
  result.valid=!result.diagnostics.some(d=>d.severity==='error');
  result.status=result.valid?(purpose==='request'?'request-ready':'preview-only'):'blocked';
  if(result.status==='request-ready'&&context.source==='native-live')dispatchable.add(result);
  return result;
}
