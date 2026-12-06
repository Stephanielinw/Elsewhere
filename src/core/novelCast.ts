/** Transient hints, not attendance records or a source of new memories. */
export type CastLine = {text:string;source:'剧本开场'|'当前场景'};
export type CastVersion = {work:string;era:string};
type CastMember = {name:string;source:CastLine['source'];evidence:string[];version?:CastVersion};

// Split at sentence boundaries outside quotes. A quoted report of arrival is
// not itself an arrival, and an inline mention is not a speaker label.
function clauses(text:string):string[]{
 const ends:Record<string,string>={'「':'」','『':'』','“':'”','‘':'’','"':'"'};
 const closing:string[]=[],out:string[]=[];let start=0;
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(!closing.length&&/[\n。！？；!?;]/u.test(ch)){
   out.push(text.slice(start,i));start=i+1;continue;
  }
  if(closing.at(-1)===ch)closing.pop();
  else if(ends[ch])closing.push(ends[ch]);
 }
 out.push(text.slice(start));return out;
}
export const novelCastNameKey=(s:string)=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const namePattern='(?:[\\p{Script=Han}][\\p{Script=Han}·]{0,9}?|[A-Za-z][A-Za-z’\'.-]{0,19}(?:[ ]+[A-Za-z][A-Za-z’\'.-]{0,16}){0,2})';
const label=new RegExp('^('+namePattern+')[:：]\\s*\\S','u');
const departure='离开了(?:房间|现场|这里|咖啡馆)?|走出了(?:门|房间|现场)?|退场|转身走了|walked out|left the room|exited';
const action=new RegExp('^('+namePattern+')\\s*(?:刚刚|刚|已经|随即|这时|忽然|慢慢|轻轻)?\\s*('+departure+'|推开(?:了)?(?:门|房门)|走(?:了)?进(?:来|门|了|房间)|进(?:了)?(?:门|屋)|踏进|现身|坐(?:了)?下来|站(?:了)?起来|回过头|敲(?:了)?(?:门|桌)|抬起头|摇了摇头|点了点头|说道|开口说|回答道|问道|低声说|轻声说|喊道|走到|entered\\b|walked in\\b|stepped inside\\b|said\\b|asked\\b|replied\\b|sat down\\b)','iu');
const leave=new RegExp('^(?:'+departure+')','iu');
const notName=/^(?:我|你|他|她|它|我们|你们|他们|她们|旁白|场景|镜头|角色|人物|配角|玩家|主角|叙述|导演|剧本|备注|设定|背景|标题|时间|地点|第一幕|任务|user|assistant|npc|narrator|scene|note)$/iu;
const uncertain=/^(?:假如|如果|假设|等到|想起|想到|听说|传闻|梦见|回忆|据说|昨天|上次|明天|计划)|还没|尚未|也许|可能会|本来会|并未|并没有|不在场|待会|\b(?:would|might|will|supposed to|did not|has not)\b/iu;

export function novelCastLines(lines:CastLine[],protectedNames:string[],resolveVersion?:(name:string,evidence:string[])=>CastVersion|undefined):CastMember[]{
 const excluded=new Set(protectedNames.flatMap(s=>[novelCastNameKey(s),novelCastNameKey(s.split(/[｜|，,：:（(]/u)[0])]).filter(Boolean));
 const members=new Map<string,CastMember>();
 for(const line of lines){
  for(const sentence of clauses(line.text)){
   const clause=sentence.trim().replace(/^(?:[-*•]+\s+|\*{1,2}(?=\S))/u,'');
   if(!clause||uncertain.test(clause))continue;
   const a=action.exec(clause),speech=label.exec(clause);
   const rawName=(a||speech)?.[1];
   if(!rawName||notName.test(rawName)||/^(?:[我你他她它]|在|从|为了|注意到|看见|听见|发现|只见|直到)|以为|猜想|提到|想起|问起|走后|对我|对你|和我|和你|来信|电话|门外|窗外|的$/u.test(rawName))continue;
   const id=novelCastNameKey(rawName);
   if(excluded.has(id))continue;
   if(a&&leave.test(a[2])){members.delete(id);continue;}
   const old=members.get(id);
   const evidence=[...(old?.evidence||[]),clause.slice(0,115)].slice(-2);
   members.delete(id);
   members.set(id,{name:rawName,source:line.source,evidence});
  }
 }
 return [...members.values()].slice(-6).map(member=>{const version=resolveVersion?.(member.name,member.evidence);return version?{...member,version}:member;});
}
