import type {ChatMessage,RoleData,SceneData,PlayData} from './types';
import {phoneMessagesAt,sceneMessagesAt,stageMessagesAt,messageSourceIndex,scenePlaceAt} from './messageProvenance';
import {estimateTextTokens,memoryRelevance,memoryExcerpt} from './contextBudget';
import {stageIntervals} from './lifeExecution';
import {recallScore,recallTopic,speculativeRecall,withheldRecallSources,type RecallQuery} from './relevantRecall';
import {worldDate} from './worldClock';

export interface EpisodeSource {id:string;at:number;revision:number;editedAt?:number;replyTo?:string}
export interface RoleEpisode {id:string;roleId:string;domain:'real'|'performance'|'backstage';kind:'phone'|'meeting'|'life'|'play'|'backstage';containerId:string;at:number;until?:number;sources:EpisodeSource[];links:string[]}
export interface RoleExperienceLedger {version:1;episodes:RoleEpisode[]}
const ref=(m:ChatMessage):EpisodeSource=>({id:m.id,at:m.at,revision:m.revisionCount||0,...(m.editedAt!==undefined?{editedAt:m.editedAt}:{}),...(m.replyTo?{replyTo:m.replyTo}:{})});
const id=(kind:string,key:string)=>'episode:'+kind+':'+encodeURIComponent(key);
/** Source identities persist; original bodies remain exclusively in their existing archives. */
export function roleEpisodes(r:RoleData,at:number):RoleEpisode[]{
 const episodes:RoleEpisode[]=[];
 const add=(kind:RoleEpisode['kind'],domain:RoleEpisode['domain'],key:string,messages:ChatMessage[],until?:number)=>{
  if(!messages.length)return;
  episodes.push({id:id(kind,key),roleId:r.id,domain,kind,containerId:key,at:messages[0].at,...(until!==undefined&&until<=at?{until}:{}),sources:messages.map(ref),links:[...new Set(messages.flatMap(m=>m.replyTo?[m.replyTo]:[]))]});
 };
 const groups=new Map<string,ChatMessage[]>();for(const m of phoneMessagesAt(r,at)){if(m.speaker==='note')continue;const key=m.callTurn?'call:'+m.callTurn.id:m.replyTurnId||m.replyTo||m.id;groups.set(key,[...(groups.get(key)||[]),m]);}
 for(const [key,messages]of groups)add('phone','real',key,messages);
 const scenes=[...(r.meetings||[]),...(r.scene?[r.scene]:[])],plays=[...(r.plays||[]),...(r.play?[r.play]:[])];
 for(const scene of scenes){if(scenes.filter(s=>s.id===scene.id).length!==1||!Number.isFinite(scene.startedAt)||scene.startedAt>at||scene.endedAt!==undefined&&(!Number.isFinite(scene.endedAt)||scene.endedAt<scene.startedAt||scene.endedAt>at))continue;add('meeting','real',scene.id,sceneMessagesAt(r,scene.messages,at).filter(m=>m.at>=scene.startedAt&&(scene.endedAt===undefined||m.at<=scene.endedAt)&&m.speaker!=='note'&&m.kind!=='play'&&m.novelOutput?.mode!=='theatre'),scene.endedAt);}
 for(const play of plays){
  if(plays.filter(p=>p.id===play.id).length!==1||!Number.isFinite(play.startedAt)||play.startedAt>at||
    play.endedAt!==undefined&&(!Number.isFinite(play.endedAt)||play.endedAt<play.startedAt))continue;
  const cutoff=Math.min(at,play.endedAt??at);
  add('play','performance',play.id,stageMessagesAt(play.messages,cutoff).filter(m=>m.at>=play.startedAt&&m.speaker!=='note'),play.endedAt);
  add('backstage','backstage',play.id,stageMessagesAt(play.intermissionMessages,cutoff).filter(m=>m.at>=play.startedAt&&m.speaker!=='note'));
 }
 for(const e of r.events.filter(e=>e.kind==='life'&&(!e.lifeRecord?.timeline||['ended','interrupted'].includes(e.lifeRecord.timeline.state))&&e.at<=at&&(e.lifeRecord?.until??e.at)<=at&&e.status!=='retracted'&&e.status!=='superseded'))episodes.push({id:id('life',e.id),roleId:r.id,domain:'real',kind:'life',containerId:e.id,at:e.at,until:e.lifeRecord?.until,sources:[],links:[]});
 return episodes.sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
}
export function syncRoleExperiences(r:RoleData,at:number):void{
 if(r.memory&&(r.memory.version!==1||!Array.isArray(r.memory.records)))return;
 const episodes=roleEpisodes(r,at),stored=r.memory?.experiences?.episodes;
 const previous=Array.isArray(stored)?stored:[];
 // Invalidated sources remain in the ledger as history; readers always revalidate current sources.
 const merged=new Map(previous.filter(e=>e&&typeof e.id==='string'&&e.roleId===r.id).map(e=>[e.id,e]));for(const e of episodes)merged.set(e.id,e);
 const experiences:RoleExperienceLedger={version:1,episodes:[...merged.values()]};
 if(JSON.stringify(r.memory?.experiences)!==JSON.stringify(experiences))r.memory={...(r.memory||{version:1,records:[]}),experiences};
}
export function publicUserText(m:ChatMessage):boolean{return !!m.sourceMessageId||/^(?:我(?:说|回答|问|告诉你)[：:]?\s*[「“"]|[「“"]).+[」”"]\s*[。.!！?？]?$/.test(m.text)&&!/(?:心想|心里|默念|梦|假如|如果|假装|台词)/.test(m.text);}
/** User-authored, already-performed physical actions are public to the meeting.
 * Never turn an intention, private thought or hypothetical into a witnessed fact. */
export function publicSceneAction(m:ChatMessage):boolean {
 if(m.speaker!=='me'||typeof m.text!=='string')return false;
 const words=m.text.trim();
 if(!words||words.length>280||/(?:心想|心里|内心|默念|梦里|梦见|做梦|如果|假如|假装|台词|剧本|转述|幻想|想象)/.test(words))return false;
 const action=/(?:下(?:了)?车|拉开(?:了)?车门|推开(?:了)?车门|上(?:了)?车|走进|走出|进门|出门|抵达|到达)/;
 if(!action.test(words)||/(?:没|未|不|还没|尚未|准备|打算|想|将要|可能).{0,8}(?:下车|上车|车门|走进|走出|进门|出门|抵达|到达)/.test(words))return false;
 return /^(?:我|Lin|拉开|推开|下车|上车|走进|走出|进门|出门|抵达|到达)/.test(words)||/(?:^|[。！？\n])\s*我.{0,90}(?:下(?:了)?车|拉开车门|上(?:了)?车|走进|走出|进门|出门|抵达|到达)/.test(words);
}

/** Fragments are exact attributed spans; they do not turn narration or intentions into Canon. */
export function episodeExcerpt(text:string,query:string,budget:number):string{
 if(estimateTextTokens(text)<=budget)return text;
 const quotes=[...text.matchAll(/[「“][^」”\n]{1,800}[」”]/g)];
 const ordered=quotes.map((m,i)=>({m,i,score:memoryRelevance(m[0],query)})).sort((a,b)=>b.score-a.score||b.i-a.i);
 const ranges:{at:number;text:string}[]=[];let used=0;
 for(const {m}of ordered){const start=Math.max(0,text.lastIndexOf('\n',m.index)+1),prefix=text.slice(start,m.index).split(/[。！？]/).at(-1)||'';const span=prefix+m[0],cost=estimateTextTokens(span);if(used+cost<=budget){ranges.push({at:m.index,text:span});used+=cost;}if(ranges.length===3)break;}
 if(!ranges.length)return memoryExcerpt(text,query,budget);
 return ranges.sort((a,b)=>a.at-b.at).map(r=>'〔原文节选〕'+r.text+'〔节选结束〕').join('\n');
}
export function experienceContext(r:RoleData,query:string,at:number,rejected:ReadonlySet<string>,options:{excludeStage?:string;includePerformance?:boolean;since?:number;excludeMessageIds?:ReadonlySet<string>;preferredPlayId?:string;phoneRelevantOnly?:boolean;recall?:RecallQuery;zone?:string}={}){
 const all=messageSourceIndex(r,at),episodes=roleEpisodes(r,at),messageIds=new Set((r.meetings||[]).flatMap(s=>s.messages.map(m=>m.id))),facts:{id:string;text:string;at:number;sourceIds:string[]}[]=[];
 const diaryPhoneIds = options.since === undefined ? undefined : new Set(phoneMessagesAt(r, at).filter(m => m.at >= options.since!).map(m => m.id));
 const playTitles=new Map([...(r.plays||[]),...(r.play?[r.play]:[])].map(p=>[p.id,p.title]));
 const played=new Set(r.events.filter(e=>e.kind==='drama'&&e.at<=at&&e.status!=='retracted'&&e.status!=='superseded'&&(!e.knownBy?.length||e.knownBy.includes(r.id))).map(e=>e.source));
 const withheld=withheldRecallSources(r,at,all);
 const phone=phoneMessagesAt(r,at);
 const phoneThreads=new Map<string,string>();
 for(const m of phone)if(m.speaker==='char'&&m.replyTo){
  const turn=m.replyTurnId||m.replyTo;
  phoneThreads.set(m.id,turn);
  for(const source of Array.isArray(m.replySourceIds)?m.replySourceIds:[m.replyTo])phoneThreads.set(source,turn);
 }
 const byPhoneThread=new Map<string,ChatMessage[]>();
 for(const m of phone){
  const key=phoneThreads.get(m.id)||m.replyTurnId||m.id;
  const group=byPhoneThread.get(key)||[];group.push(m);byPhoneThread.set(key,group);
 }
 const phoneGroup=(e:RoleEpisode)=>e.kind==='phone'&&(phoneThreads.get(e.sources[0].id)||e.containerId);
 const candidates=episodes.filter(e=>(!options.phoneRelevantOnly||e.domain==='real'||e.containerId===options.preferredPlayId)&&e.kind!=='life'&&(e.kind!=='phone'||options.includePerformance)&&(e.containerId!==options.excludeStage||e.kind==='play'&&e.containerId===options.preferredPlayId)&&(options.since===undefined||(e.until??e.at)>=options.since)&&(e.domain!=='performance'||options.includePerformance));
 const messages=(e:RoleEpisode)=>{
  const p=(e.kind==='meeting'?[...(r.meetings||[]),...(r.scene?[r.scene]:[])]:[...(r.plays||[]),...(r.play?[r.play]:[])]).find(s=>s.id===e.containerId);
  const effective=e.kind==='phone'?(byPhoneThread.get(String(phoneGroup(e)))||[]):e.kind==='meeting'?sceneMessagesAt(r,p?.messages,at):stageMessagesAt(e.kind==='backstage'?(p as PlayData)?.intermissionMessages:p?.messages,at);
  return effective.filter(m=>(options.since===undefined||m.at>=options.since)&&!options.excludeMessageIds?.has(m.id)&&!options.excludeMessageIds?.has(m.sourceMessageId||'')&&!diaryPhoneIds?.has(m.sourceMessageId||'')&&!(e.kind==='phone'&&diaryPhoneIds?.has(m.id))&&(e.kind==='phone'||e.sources.some(s=>s.id===m.id&&s.at===m.at&&s.revision===(m.revisionCount||0)))&&m.speaker!=='note'&&(e.domain!=='real'||all.has(m.id))&&!withheld.has(m.id)&&!withheld.has(m.sourceMessageId||'')&&!rejected.has(m.id)&&!rejected.has(m.sourceMessageId||'')&&(m.speaker==='char'||e.kind==='phone'||e.kind==='backstage'||e.domain==='performance'||publicUserText(m)||e.kind==='meeting'&&publicSceneAction(m)));
 };
 const shownAt=(time:number)=>options.zone?worldDate(time,options.zone):new Date(time).toISOString().slice(0,10);
 const sceneWhere=(e:RoleEpisode)=>{
  if(e.kind!=='meeting')return '';
  const scene=[...(r.meetings||[]),...(r.scene?[r.scene]:[])].find(s=>s.id===e.containerId);
  return scene?(scene.locationEvidence||scene.agreement?scenePlaceAt(r,scene,e.until??at):scene.where):'';
 };
 const evidenceQuery=options.recall?recallTopic(options.recall):query;
 const seenPhone=new Set<string>();
 const ranked=candidates.flatMap(e=>{
  const group=phoneGroup(e);
  if(group&&seenPhone.has(group))return [];
  if(group)seenPhone.add(group);
  const selected=messages(e);
  if(!selected.length)return [];
  const performance=e.kind==='play'||e.kind==='backstage';
  const oldScore=performance?memoryRelevance(playTitles.get(e.containerId)||'',query):0;
  const where=sceneWhere(e);
  const rank=options.recall&&!performance
   ?recallScore(options.recall,[where,...selected.filter(m=>m.speaker!=='char'||!speculativeRecall(m.text)).map(m=>m.text)].join('\n'),[shownAt(e.at),shownAt(e.until??e.at)])
   :{score:selected.reduce((n,m)=>Math.max(n,memoryRelevance(m.text,query)),oldScore),detail:0,excluded:false};
  if(rank.excluded)return [];
  const {score,detail}=rank;
  const age=at-(e.until??e.at);
  const recent=age<=86400000&&(e.kind!=='phone'||!options.phoneRelevantOnly)||Boolean(options.phoneRelevantOnly&&e.kind==='meeting'&&e.until!==undefined&&age<=3*86400000);
  const relevant=e.domain!=='performance'||!query||score>0||played.has(e.containerId)&&e.until!==undefined&&age<=3600000;
  return performance&&e.containerId===options.preferredPlayId||relevant&&(score>0||recent)?[{e,messages:selected,score,detail,where}]:[];
 }).sort((a,b)=>b.e.at-a.e.at);
 // Keep recent meetings in view even when the current message uses different words.
 const prioritized=ranked.slice().sort((a,b)=>Number(b.e.containerId===options.preferredPlayId)-Number(a.e.containerId===options.preferredPlayId)||b.score-a.score||b.e.at-a.e.at);
 const ordinaryAnchors=options.includePerformance?['meeting','phone','backstage','play'].flatMap(kind=>{
  const item=kind==='meeting'?ranked.find(x=>x.e.kind===kind):prioritized.find(x=>x.e.kind===kind);
  return item?[item]:[];
 }):ranked.slice(0,1);
 // Immediately after a real encounter, the latest archived scene is a core
 // continuity source even when the next SMS changes topic entirely.
 const recentMeeting=options.phoneRelevantOnly
  ?ranked.filter(x=>x.e.kind==='meeting'&&x.e.until!==undefined&&x.e.until<=at&&at-x.e.until<=3*86400000)
    .sort((a,b)=>(b.e.until??b.e.at)-(a.e.until??a.e.at))[0]
  :undefined;
 const anchors=recentMeeting?[recentMeeting,...ordinaryAnchors.filter(x=>x!==recentMeeting)]:ordinaryAnchors;
 const earlierPlay=options.excludeStage===options.preferredPlayId&&options.preferredPlayId
  ?prioritized.find(x=>{const title=playTitles.get(x.e.containerId);return x.e.kind==='play'&&!anchors.includes(x)&&!!title&&query.includes(title);})
  :undefined;
 const extra=earlierPlay||(!options.phoneRelevantOnly?prioritized.find(x=>x.e.kind==='phone'&&!anchors.includes(x)):undefined);
 if(extra)anchors.push(extra);
 const relevant=prioritized.filter(x=>x.score>0);
 const detailed=options.recall?.detail?relevant.filter(x=>x.detail>0):relevant;
 const specific=Boolean(options.recall?.explicit&&relevant.length);
 const selected=specific
  ?(detailed.length?detailed:relevant).slice(0,2)
  :[...anchors,...prioritized.filter(x=>!anchors.includes(x))].slice(0,Math.max(2,anchors.length));
 const shown=new Set<string>();let used=0;
 for(const [index,{e,messages:ms,where}]of selected.entries()){
  const remaining=selected.length-index-1;
  const limit=1000-used-remaining*185;
  const worldLabel=specific&&options.zone?` · 世界日期 ${shownAt(e.at)}`:'';
  const heading=`[${e.kind==='phone'?(e.containerId.startsWith('call:')?'通话原话 · Call=':'手机原话 · Turn='):e.kind==='meeting'?'见面原文 · Scene=':e.kind==='backstage'?'戏外幕间 · Play=':'演员演过的虚构内容 · Play='}${e.containerId}${playTitles.has(e.containerId)&&(e.kind==='play'||e.kind==='backstage')?'《'+playTitles.get(e.containerId)!.slice(0,80)+'》':''} · ${new Date(e.at).toISOString()}${e.until!==undefined?' 至 '+new Date(e.until).toISOString():''} ${worldLabel}${specific&&where?' · 记载地点='+where.slice(0,90):''}]\n`;
  const available=ms.filter(m=>!shown.has(m.sourceMessageId||m.id)&&(!specific||m.speaker!=='char'||!speculativeRecall(m.text)));
  const middle=recentMeeting?.e.containerId===e.containerId&&available.length>5
   ?[available[Math.floor(available.length/2)],available[0],available[Math.floor(available.length/4)]]
   :[];
  const closest=options.recall?available.map(m=>({m,score:recallScore({...options.recall!,date:undefined},m.text).score})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.m):[];
  const chosen=specific?(closest.length?closest.slice(0,2):available.slice(-1)):[...new Set([...available.slice(-2),...middle,...available.slice(0,-2).sort((a,b)=>memoryRelevance(b.text,evidenceQuery)-memoryRelevance(a.text,evidenceQuery))])].slice(0,5);
  const lines:{index:number;text:string;id:string}[]=[];let cost=estimateTextTokens(heading);
  for(const m of chosen){const prefix=`[消息=${m.id}; 修订=${m.revisionCount||0}; 原发于=${new Date(m.at).toISOString()}${m.editedAt!==undefined?'; 修订生效于='+new Date(m.editedAt).toISOString()+'（当前版本，不证明原发时已知）':''}; ${m.speaker==='char'?'角色原文（对话/叙述，主张不等于外部证实）':m.sourceMessageId?'用户已公开的手机原话':publicSceneAction(m)?'用户已实际执行的现场动作':'用户已公开的原话'}] `;
   const allowance=Math.min(specific?105:300,limit-cost-estimateTextTokens(prefix)-14);if(allowance<35)continue;const text=prefix+episodeExcerpt(m.text,evidenceQuery,allowance),size=estimateTextTokens(text+'\n');if(cost+size>limit)continue;cost+=size;shown.add(m.sourceMessageId||m.id);lines.push({index:ms.indexOf(m),id:m.id,text});}
  if(lines.length){facts.push({id:e.kind==='meeting'?'meeting:'+e.containerId:e.id,text:heading+lines.sort((a,b)=>a.index-b.index).map(l=>l.text).join('\n'),at:e.until??e.at,sourceIds:lines.map(l=>l.id)});used+=cost;}
 }
 return {facts,messageIds};
}
export function observedRoleState(r:RoleData,at:number){
 const scene=r.scene,play=r.play;
 if(scene&&!scene.endedAt&&stageIntervals(scene,at+1).some(w=>w.from<=at&&w.to>at))return {kind:'meeting' as const,label:'正在见面',where:scene.locationEvidence||scene.agreement?scenePlaceAt(r,scene,at):scene.where,sourceId:scene.id,at:scene.startedAt};
 if(play&&!play.endedAt&&stageIntervals(play,at+1).some(w=>w.from<=at&&w.to>at))return {kind:'performance' as const,label:play.paused?'幕间讨论':'戏剧演出',where:'排演地点未记录',sourceId:play.id,at:play.startedAt};
 return {kind:'unknown' as const,label:'暂无新的活动记录',where:'地点未记录',sourceId:'',at};
}
