export interface CanonInput {name:string;work:string;era:string}
export interface RoleCanonIdentity extends CanonInput {source:'model'|'manual';requestedEra?:string}
export type CanonIdentityResult =
 {kind:'match';identity:RoleCanonIdentity}|{kind:'choices';choices:RoleCanonIdentity[]}|{kind:'none'};
const field=(value:unknown,max:number)=>typeof value==='string'?value.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,max):'';
export const DEFAULT_CANON_RELATIONSHIP='刚刚建立联系';
export function normalizeCanonInput(raw:unknown):CanonInput|null{
 if(!raw||typeof raw!=='object')return null;
 const x=raw as Record<string,unknown>,name=field(x.name,60),work=field(x.work,120),era=field(x.era,120);
 return name&&work&&era?{name,work,era}:null;
}
export function storedCanonIdentity(raw:unknown):RoleCanonIdentity|null{
 const c=normalizeCanonInput(raw);if(!c)return null;
 const x=raw as Record<string,unknown>;
 if(x.source!=='model'&&x.source!=='manual')return null;
 const requestedEra=field(x.requestedEra,120);
 return {...c,source:x.source,...(requestedEra&&requestedEra!==c.era?{requestedEra}:{})};
}
export function sameCanonScope(input:CanonInput,candidate:CanonInput):boolean{
 const identityKey=(value:string)=>value.normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{Z}]/gu,'');
 return identityKey(input.name)===identityKey(candidate.name)&&identityKey(input.work)===identityKey(candidate.work)&&identityKey(input.era)===identityKey(candidate.era);
}
export function captureCanonCandidate(identity:RoleCanonIdentity,input:CanonInput):RoleCanonIdentity{
 return {...identity,...(identity.era!==input.era?{requestedEra:input.era}:{})};
}
export function roleCanonBoundary(role:{canonIdentity?:RoleCanonIdentity;canonNotes?:string},fallback=''):string{
 const c=storedCanonIdentity(role.canonIdentity);
 if(!c)return role.canonNotes||fallback;
 const requested=c.requestedEra||c.era;
 return `原作身份：${c.name}｜${c.work}｜剧情版本：${c.era}。固定知识截止点：用户选定的「${requested}」。角色只知道在该节点之前以及节点本身已发生、且其本人能够获知的剧情；之后的原作事件、关系或身份变化不得当成经历或知识，不预告、不剧透，不因现实日期推进而自动解锁。当前互动中实际发生且角色获知的新事实仍可正常记住。用户补充不能把后续原作剧情变成已经发生的事。${role.canonNotes?' 作者补充：'+role.canonNotes:''}`;
}
export function canonIdentityMessages(input:CanonInput):{role:'system'|'user';content:string}[]{
 return [{role:'system',content:`识别用户所填虚构角色、原作作品、剧情节点或版本。本次只做身份识别，不创作剧情，不猜测关系、不返回剧情简介或后续剧透，也不编造核验、来源或链接。只输出 JSON {status:"matched"|"ambiguous"|"no_match",confidence:"high"|"low",candidates:[{name,work,era}]}。只有人物、原作和剧情节点都明确时，才可以回复 matched / high 和恰好一个候选。时代不清楚、同名人物或版本可能有多种时，回复 ambiguous / low 和最多三个可信候选，或 no_match / low 和空列表。任何候选均不可把用户选择的剧情节点延后、拓宽到其他章节，或用人物完整生平代替版本。`},{role:'user',content:JSON.stringify(input)}];
}
export function readCanonIdentityResult(raw:string):CanonIdentityResult{
 if(raw.length>10000)return {kind:'none'};
 let data:unknown;
 try{data=JSON.parse(raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1'));}catch{return {kind:'none'};}
 if(!data||typeof data!=='object')return {kind:'none'};
 const result=data as Record<string,unknown>;
 if(!['matched','ambiguous'].includes(String(result.status))||!Array.isArray(result.candidates)||result.candidates.length>3)return {kind:'none'};
 const seen=new Set<string>(),choices:RoleCanonIdentity[]=[];
 for(const raw of result.candidates){
  const candidate=normalizeCanonInput(raw);
  if(!candidate)continue;
  const key=JSON.stringify(candidate);
  if(!seen.has(key)){seen.add(key);choices.push({...candidate,source:'model'});}
 }
 if(result.status==='matched'&&result.confidence==='high'&&result.candidates.length===1&&choices.length===1)return {kind:'match',identity:choices[0]};
 return choices.length?{kind:'choices',choices}:{kind:'none'};
}
