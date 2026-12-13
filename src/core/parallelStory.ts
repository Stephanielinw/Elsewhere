import type {AppData,RoleData} from './types';
import {compileConversationPrompt,type ConversationContext} from './conversationPrompt';
import {nativePreset} from './nativePrompt/nativePreset';
import {createNativeState} from './nativePrompt/preset';
import type {NativeProfile} from './nativePrompt/types';
import type {ElsewherePreset} from './elsewherePreset';
import {alternateStoryMessages} from './worldTools';
import {recallRelevance} from './relevantRecall';
import {splitTimelineReply} from './worldTimeline';
import {splitSceneReply} from './sceneReply';
import {withPlayerIdentity} from './portfolio';

export const BRANCH_NAME_LIMIT=60,BRANCH_PREMISE_LIMIT=3200,BRANCH_INPUT_LIMIT=4000;
const PROSE_LIMIT=32000,LIST_LIMIT=100;
export interface BranchTurn {role:'user'|'assistant';text:string;at:number}
export interface ParallelBranch {id:string;roleId:string;roleName:string;name:string;premise:string;turns:BranchTurn[];updatedAt:number}
const record=(value:unknown):Record<string,unknown>=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
const text=(value:unknown,len:number)=>typeof value==='string'&&value.trim().length>0&&value.length<=len;
const at=(value:unknown)=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=0&&value<=8.64e15;
export function validateBranches(value:unknown):void{
 if(value===undefined)return;
 if(!Array.isArray(value)||value.length>LIST_LIMIT)throw Error('平行世界存档结构无效');
 const ids=new Set<unknown>();
 for(const item of value){
  const b=record(item);
  if(!text(b.id,130)||ids.has(b.id)||!text(b.roleId,130)||!text(b.roleName,160)||!text(b.name,BRANCH_NAME_LIMIT)||
   !text(b.premise,BRANCH_PREMISE_LIMIT)||!at(b.updatedAt)||!Array.isArray(b.turns)||(b.turns.length>0&&b.turns.length%2!==1)||
   b.turns.some((item,i)=>{
    const t=record(item),expected=i%2?'user':'assistant';
    return t.role!==expected||!text(t.text,expected==='user'?BRANCH_INPUT_LIMIT:PROSE_LIMIT)||!at(t.at);
   }))throw Error('平行世界存档结构无效');
  ids.add(b.id);
 }
}
export const branches=(d:AppData)=>d.worldTools?.branches||[];
export const branchRoleLabel=(r:RoleData)=>[r.name,r.canonIdentity?.work,r.canonIdentity?.requestedEra||r.canonIdentity?.era].filter(Boolean).join(' · ');
export function createBranch(d:AppData,roleId:string,name:string,premise:string,now:number,id:string):ParallelBranch{
 const role=d.roles.find(r=>r.id===roleId&&!r.activation);
 if(!role)throw Error('请先选择当前身份下已激活的角色。');
 if(branches(d).length>=LIST_LIMIT)throw Error('这个身份已经保存了 100 篇平行世界。');
 const next={id,roleId,roleName:branchRoleLabel(role).slice(0,160),name:name.trim(),premise:premise.trim(),turns:[],updatedAt:now};
 if(!text(next.name,BRANCH_NAME_LIMIT)||!text(next.premise,BRANCH_PREMISE_LIMIT))throw Error('请填写名称与故事开头。');
 validateBranches([next]);
 return next;
}
export function continueBranch(branch:ParallelBranch,input:string,prose:string,now:number):ParallelBranch{
 if(branch.turns.length&&!text(input,BRANCH_INPUT_LIMIT)||!branch.turns.length&&input)throw Error('请写下一段续写内容。');
 if(!text(prose,PROSE_LIMIT))throw Error('模型没有生成可用正文。');
 const turns:BranchTurn[]=[...branch.turns,...(input?[{role:'user' as const,text:input,at:now}]:[]),{role:'assistant',text:prose,at:now}];
 return {...branch,turns,updatedAt:now};
}
export function branchProse(raw:string):string{
 let output=splitSceneReply(splitTimelineReply(raw).text).text.trim();
 if(/^(?:```|[\[{])/.test(output)){
  try{
   const parsed=record(JSON.parse(output.replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1')));
   output=typeof parsed.text==='string'?parsed.text.trim():'';
  }catch{output='';}
 }
 if(!text(output,PROSE_LIMIT)||/^(?:作为AI|抱歉[，, ]?我无法|I (?:can(?:not|'t)|am unable to) (?:help|assist))/i.test(output)||/<\/?(?:parallel_world|impression_reactions|elsewhere_private_state)/i.test(output))
  throw Error('模型没有生成可用正文。');
 return output;
}
export function branchConversation(d:AppData,r:RoleData,s:ParallelBranch,input:string,at:number,options:{profile?:NativeProfile;elsewherePreset?:ElsewherePreset}={}){
 if(!d.roles.includes(r)||s.roleId!==r.id||r.activation)throw Error('这个分支的角色不在当前身份下。');
 const query=[s.premise,input].filter(Boolean).join('\n');
 const background=alternateStoryMessages(d,r,s.premise,at,query)[0].content;
 // Preserve the opening plus whole recent turns; recall older branch passages only when relevant.
 let from=s.turns.length,budget=32000;
 while(from>0&&s.turns.length-from<24){
  const length=s.turns[from-1].text.length+(from>1?s.turns[from-2].text.length:0);
  if(from<s.turns.length&&length>budget)break;
  from=Math.max(0,from-2);budget-=length;
 }
 const older=s.turns.slice(0,from).map((turn,i)=>({turn,i,score:recallRelevance(turn.text,input||s.premise)}))
  .filter(x=>x.i===0||x.score>=2).sort((a,b)=>b.score-a.score||b.i-a.i).slice(0,6).sort((a,b)=>a.i-b.i)
  .map(({turn})=>({role:turn.role,text:turn.text.slice(0,700)}));
 const user=withPlayerIdentity(d.user),scope='branch:'+s.id,actorId=r.id,base={at,scope,knownBy:[actorId],active:true,revisionValid:true};
 const narrator='视为独立的面对面小说。每轮只续写眼前的一段，自然交接；已出场的非玩家角色各有动机、语言与知情范围，可以主动互动并推动剧情。沿用前文视角，有需要再把内心活动融进正文。用户角色的台词、行为、决定和内心留给用户。只返回小说正文，不输出系统备注、位置、记忆或事件指令。永不续接、切换或改写真实面对面或戏中戏。分支设定与已接受的分支正文优先，主线仅作相关参考，不代表这里已发生。';
 const context:ConversationContext={source:'native-live',mode:'meeting',actorId,scope,now:at,user:user.name||'用户',char:r.name,
  facts:[],history:s.turns.slice(from).map((turn,i)=>({...base,id:'branch-turn:'+(from+i),role:turn.role,text:turn.text})),examples:[],
  capabilities:{keywordRetrieval:true,semanticRetrieval:false,completeRevisionChain:false},
  native:{protectedText:narrator+'\n'+JSON.stringify({分支名称:s.name,平行世界设定前情:s.premise,主线参考:background,玩家:{名字:user.name,身份:user.identity?.slice(0,800),背景:user.background?.slice(0,800)},较早的分支正文:older}),
   values:{description:r.profile,personality:r.traits,scenario:s.premise,native_novel_rule:narrator,native_output_rule:'沿用面对面预设的文风与篇幅，只推进这个平行世界。'},
   currentInputs:[{...base,role:'user',id:'branch-current',text:input||'从我填写的平行世界开头进入场景，写出第一轮正文。'}],suffix:narrator}
 };
 return compileConversationPrompt(nativePreset('meeting'),options.profile||createNativeState().profiles.meeting,context,{purpose:'request',elsewherePreset:options.elsewherePreset});
}
