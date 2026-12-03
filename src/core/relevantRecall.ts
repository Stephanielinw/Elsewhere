import type {ChatMessage,RoleData} from './types';

export interface RecallQuery {topic:string;detail?:string;exclude?:string;explicit:boolean;date?:{year?:number;month:number;day?:number}}
const past=/记得|记不记得|那次|上次|当时|曾经|回忆|过去|说过|原话|remember|last time|previous|that time/i;
const follow=/那次|那回|那个时候|后来呢|当时呢|接着呢|那件事|that time|what happened next/i;
const conf=/^(?:我(?:说|指)的(?:是)?|就是|是(?:在)?|对[，,\s]*(?:是|就是)|(?:yes|right)[, ]+(?:it was|the)|it was)\s*/i;
const negate=/^(?:不(?:对[，,\s]*)?是(?:在)?|我(?:说|指)的不是|not\s+(?:the\s+)?)/i;
const cjkNumber=(s:string)=>{
 if(/^\d+$/.test(s))return Number(s);
 const digits='零一二三四五六七八九',piece=(x:string)=>x==='两'?2:digits.indexOf(x);
 if(s.includes('十')){const [a,b]=s.split('十');return (a?piece(a):1)*10+(b?piece(b):0);}
 return piece(s);
};
const shortDate=/(?:(\d{4})年)?([\d一二两三四五六七八九十]{1,3})月(?:([\d一二两三四五六七八九十]{1,3})(?:日|号))?/;
const isoDate=/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/;
const dateFrom=(text:string):RecallQuery['date']=>{
 const iso=text.match(isoDate),cn=text.match(shortDate),m=iso||cn;
 if(!m)return undefined;
 const year=m[1]?Number(m[1]):undefined,month=cjkNumber(m[2]),day=m[3]?cjkNumber(m[3]):undefined;
 if(month<1||month>12||(day!==undefined&&(day<1||day>31)))return undefined;
 return {year,month,day};
};
const weak=new Set(['我们','你们','我的','你的','一起','没有','后来','发生','怎样','怎么','什么','时候','讨论','继续','关于','一下','那个','记得','说的','事情','这事','场景','this','that','then','where','what','happened','again','did','you','our','was','about','time','the','and','are','yes','not','remember','previous']);
function topicOf(s:string):string {
 return s.normalize('NFKC').toLowerCase().replace(isoDate,' ').replace(shortDate,' ').replace(/你(?:还)?记不记得|可还记得|你还记得|我还记得|你记得|还记得|记得|那一次|那次|那回|上一次|上次|当时|曾经|回忆|过去|曾说过|说过|原话|你知道|怎么样了|怎样了|怎么了|后来怎样|后来怎么|后来呢|之后呢|再后来|继续说|发生了什么|怎么回事|想问你|在哪(?:儿|里)?|那件事|我们|你们|好吗|好吧|你好|早上好|晚安|吗|呢|呀|啊|哦|啦|对的|对[，,]|^(?:是|对|好)$/gi,' ');
}
const queryWords=(s:string)=>{
 const text=topicOf(s),terms=new Set<string>();
 for(const run of text.match(/[\p{Script=Han}]+/gu)||[])for(let i=0;i<run.length-1;i++){const key=run.slice(i,i+2);if(!weak.has(key))terms.add(key);}
 for(const word of text.replace(/[\p{Script=Han}]/gu,' ').match(/[\p{L}\p{N}_]{3,}/gu)||[])if(!weak.has(word))terms.add(word);
 return [...terms].slice(0,40);
};
export function recallRelevance(text:string,query:string):number {
 const value=text.normalize('NFKC').toLowerCase();
 return queryWords(query).reduce((n,t)=>n+(value.includes(t)?t.length>=3?2:1:0),0);
}
export const recallTopic=(query:RecallQuery)=>[query.topic,query.detail].filter(Boolean).join(' ');
export function recallScore(query:RecallQuery,text:string,dates:readonly string[]=[]):{score:number;detail:number;excluded:boolean} {
 const score=recallRelevance(text,query.topic),detail=query.detail?recallRelevance(text,query.detail):0;
 const matchesDate=query.date&&dates.some(s=>{
  const [year,month,day]=s.split('-').map(Number);
  return (!query.date!.year||query.date!.year===year)&&query.date!.month===month&&(!query.date!.day||query.date!.day===day);
 });
 const excluded=Boolean(query.exclude&&recallRelevance(text,query.exclude));
 if(query.date&&!matchesDate)return {score:0,detail:0,excluded:true};
 return {score:score||detail||matchesDate?score+detail*2+(matchesDate?6:0):0,detail,excluded};
}
export function withheldRecallSources(r:RoleData,at:number,visible:ReadonlyMap<string,ChatMessage>):Set<string> {
 return new Set(r.events.filter(e=>e.messageId&&e.at<=at&&e.status!=='retracted'&&e.status!=='superseded'&&(e.sourceRevision===undefined||e.sourceRevision===(visible.get(e.messageId)?.revisionCount||0))&&e.knownBy?.length&&!e.knownBy.includes(r.id)).map(e=>e.messageId!));
}
export const speculativeRecall=(text:string)=>/(?:我猜|我在猜|猜测|我不确定|假设|假如|也许是|可能是|(?:是|是不是)[^。！？]{1,70}还是[^。！]{0,70}[？?]|\bi guess\b|\bmaybe (?:it|that) was\b)/i.test(text);
const plain=(m:ChatMessage)=>m.speaker==='me'&&(!m.kind||m.kind==='chat')&&!m.sourceMessageId&&!m.callTurn&&!m.playSource;
const detailOf=(s:string)=>{
 const trimmed=s.normalize('NFKC').trim();
 if(/[?？]|是不是|也许|可能|猜|不确定/.test(trimmed))return undefined;
 const str=trimmed.replace(conf,'');
 return str!==trimmed&&(queryWords(str).length||dateFrom(str))?str:undefined;
};
export function scopedRecallQuery(input:string,history:ChatMessage[],excludedIds:ReadonlySet<string>):RecallQuery {
 const raw=input.normalize('NFKC').trim(),explicit=past.test(raw);
 if(!raw)return {topic:'',explicit:false};
 const bare=/^(?:对|对啊|嗯|是的|没错|就是|yes|right)[！!。.]?$/i.test(raw);
 const negative=raw.replace(negate,'');
 const currentDetail=detailOf(raw),deictic=follow.test(raw)||bare||negative!==raw||Boolean(currentDetail);
 // A date in a plan or invitation is not a filter on things already experienced.
 const direct={topic:topicOf(raw),explicit,date:explicit?dateFrom(raw):undefined};
 if(!deictic)return direct;
 const previous=history.filter(m=>plain(m)&&!excludedIds.has(m.id)).slice(-60).reverse();
 // Only actual user text can choose a source. Assistant responses, including guesses, never break ties.
 let savedDetail:string|undefined,rejection:string|undefined;
 for(const m of previous){
  const text=m.text.normalize('NFKC').trim();
  const rejected=text.replace(negate,'');
  if(rejected!==text){if(!savedDetail&&rejection===undefined)rejection=topicOf(rejected);continue;}
  const confirmation=detailOf(text);
  if(confirmation){if(!savedDetail&&rejection===undefined)savedDetail=confirmation;continue;}
  if(past.test(text)&&!negate.test(text)&&queryWords(text).length){
   if(negative!==raw)return {topic:topicOf(text),explicit:true,exclude:topicOf(negative)};
   if(currentDetail)return {topic:topicOf(text),explicit:true,detail:topicOf(currentDetail),date:dateFrom(currentDetail)||direct.date};
   // A new named topic/date takes precedence over a prior discussion.
   if(!bare&&(queryWords(raw).length||direct.date))return direct;
   return {topic:topicOf(text),explicit:true,...(savedDetail?{detail:topicOf(savedDetail),date:dateFrom(savedDetail)}:rejection?{exclude:rejection}:{})};
  }
  // A fresh unrelated user turn ends the immediate follow-up. A short acknowledgement does not.
  if(queryWords(text).length&&!follow.test(text))break;
 }
 return negative!==raw?{topic:'',explicit:true,exclude:topicOf(negative)}:direct;
}
