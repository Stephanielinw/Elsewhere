import {validateMemoryCards} from './memoryCards';
import {validatePriorMemories} from './priorMemories';
import {validateEpisodeArchive} from './episodeArchive';
import {validateRoleCreation} from './roleCreation';
import {AUTHORED_MEMORY_LIMIT,AUTHORED_MEMORY_LINE_LIMIT} from './relationshipStart';
import {capturePortfolioWorld,LEGACY_PORTFOLIO_ID,projectPortfolioWorld} from './portfolio';
import {DEFAULT_API_SETTINGS,STORAGE_KEY,normalizeAndMigrateData} from './defaults';
import {normalizeApiBase} from './modelDiscovery';
import {validateStickerPacks} from './stickers';
import {validateCallMessages} from './phoneCall';
import {validateRoleFreeze} from './roleFreeze';
import {validateRemoteState} from './roleRemote';
import {validatePhotoMessages} from './chatPhotos';
import {validateWorldTools,validateImprintReply} from './worldTools';

type Store=Pick<Storage,'getItem'|'setItem'>;
export const SAVE_ACCESS_EVENT='elsewhere-save-access';
export type SaveSnapshot={state:'loaded';raw:string;value:Record<string,unknown>}|{state:'empty'|'unavailable'|'invalid';raw:string|null};
export function traceStorage(phase:string,details:Record<string,string|number|boolean>={}):void {
 const trace=(globalThis as typeof globalThis&{__elsewhereStorageTrace?:unknown}).__elsewhereStorageTrace;
 if(Array.isArray(trace)){trace.push({phase,at:Date.now(),...details});if(trace.length>100)trace.splice(0,trace.length-100);}
}
const arrays=(v:Record<string,unknown>,fields:string[])=>fields.every(k=>v[k]===undefined||Array.isArray(v[k]));
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const finiteNumber=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value);
const positiveNumber=(value:unknown)=>finiteNumber(value)&&value>0;

function validateSingleWorld(value:unknown):Record<string,unknown> {
  if(!object(value)||!Array.isArray(value.roles)||!object(value.settings))throw Error('不是有效的 Elsewhere 存档');
  const settings=value.settings,legacy=value.version===undefined||value.version===1||value.version===2;
  if(value.version===undefined&&!value.roles.length&&value.user===undefined&&
    !['endpoint','mode','model','temperature','maxTokens','autonomousLife'].some(key=>Object.hasOwn(settings,key))){
    throw Error('没有可识别的角色或存档信息');
  }
  const {
    endpoint=legacy?'':undefined,
    mode=legacy?DEFAULT_API_SETTINGS.mode:undefined,
    model=legacy?DEFAULT_API_SETTINGS.model:undefined,
    temperature=legacy?DEFAULT_API_SETTINGS.temperature:undefined,
    maxTokens=legacy?DEFAULT_API_SETTINGS.maxTokens:undefined,
    autonomousLife,
  }=settings;
  if(typeof endpoint!=='string')throw Error('API 地址必须是文本');
  const base=endpoint.trim()?normalizeApiBase(endpoint):'';
  if(mode!=='api'&&mode!=='demo')throw Error('API 运行方式无效');
  if(typeof model!=='string'||model.length>512)throw Error('模型 ID 必须是至多 512 字符的文本');
  if(typeof temperature!=='number'||!Number.isFinite(temperature)||temperature<0||temperature>2)throw Error('Temperature 必须是 0–2 的数字');
  if(typeof maxTokens!=='number'||!Number.isSafeInteger(maxTokens)||maxTokens<=0)throw Error('输出预算必须是正整数');
  if(autonomousLife!==undefined&&typeof autonomousLife!=='boolean')throw Error('生活推进开关必须是布尔值');
  if(!arrays(value,['customFrames','customFonts','bubblePresets','logs']))throw Error('存档列表无效');
  validateStickerPacks(value.stickerPacks);
  validateWorldTools(value.worldTools);
  if(value.sharedTasks!==undefined&&(!object(value.sharedTasks)||!arrays(value.sharedTasks,['ddl','todo'])))throw Error('待办结构无效');
  if(value.focus!=null){
    const focus=value.focus;
    if(!object(focus)||!arrays(focus,['completed']))throw Error('专注记录结构无效');
    if(focus.workMinutes!==undefined&&!positiveNumber(focus.workMinutes))throw Error('专注设置时长无效');
    if(focus.active!=null){
      const active=focus.active;
      if(!object(active)||!arrays(active,['participants','participantRoleIds','tasks','moments']))throw Error('进行中的专注结构无效');
      if(active.studyRoom!==undefined){const room=active.studyRoom;if(!object(room)||!Number.isSafeInteger(room.departures)||Number(room.departures)<0||Number(room.departures)>3||!finiteNumber(room.checkpointAt)||!finiteNumber(room.nextJoinAt)||!Array.isArray(room.joinChecked)||room.joinChecked.some(id=>typeof id!=='string')||room.pending!==undefined&&(!object(room.pending)||typeof room.pending.roleId!=='string'||typeof room.pending.reason!=='string'||!finiteNumber(room.pending.at)))throw Error('自习室状态无效');}
      if(['minutes','durationMs'].some(key=>active[key]!==undefined&&!positiveNumber(active[key]))
        ||['elapsedMs','startedAt','nextLiveLogDueAt'].some(key=>active[key]!==undefined&&!finiteNumber(active[key]))
        ||active.runSince!=null&&!finiteNumber(active.runSince))throw Error('进行中的专注时间无效');
    }
    for(const record of (focus.completed as unknown[]|undefined)||[]){
      if(!object(record)||['minutes','plannedMinutes'].some(key=>record[key]!==undefined&&!positiveNumber(record[key])))throw Error('归档专注时长无效');
      const run=record.summaryRun;
      if(run!==undefined&&(!object(run)||!Array.isArray(run.remainingRoleIds)||run.remainingRoleIds.some(id=>typeof id!=='string')||run.pendingRoleId!==undefined&&!run.remainingRoleIds.includes(run.pendingRoleId)))throw Error('专注总结进度无效');
    }
  }
  const user=value.user;
  if(user!==undefined&&(!object(user)||['name','pronouns','identity','background','notes','avatarMediaId','frameId','frameMediaId','frameData'].some(k=>user[k]!==undefined&&typeof user[k]!=='string')))throw Error('用户资料结构无效');
  const player=object(user)?user.playerIdentity:undefined;
  if(player!==undefined&&(!object(player)||typeof player.kind!=='string'||!['self','original','canon'].includes(player.kind)
    ||(player.kind==='canon'&&(!['work','era'].every(k=>typeof player[k]==='string'&&player[k].trim().length>0&&player[k].length<=120)
      ||!object(user)||typeof user.name!=='string'||!user.name.trim()))))throw Error('玩家身份结构无效');
  const histories=['chats','diaries','events','plays','meetings','messageRevisions','diaryTasks','pendingReplies','personalThreads','lifeTasks'];
  if(value.roles.some(r=>!object(r)||typeof r.id!=='string'||typeof r.name!=='string'||!arrays(r,histories)||r.footprintsByDate!==undefined&&!object(r.footprintsByDate)||['avatarMediaId','frameId','frameMediaId'].some(k=>r[k]!==undefined&&typeof r[k]!=='string')||['chats','diaries','events'].some(k=>Array.isArray(r[k])&&(r[k] as unknown[]).some(m=>!object(m)))))throw Error('角色资料或历史结构无效');
  if(value.roles.some(r=>r.diaries?.some((entry:Record<string,unknown>)=>entry.wordCount!==undefined
    && (typeof entry.wordCount!=='number'||!Number.isSafeInteger(entry.wordCount)||entry.wordCount<0))))throw Error('日记归档字数无效');
  for(const role of value.roles){
    validateRoleCreation(role.activation,role.importedHistory);
    validateEpisodeArchive(role.episodeArchives,role.archiveEnabledAt);
    validateMemoryCards(role.memoryCards);
    validatePriorMemories(role.priorBiography,role.priorRelationship,role.priorImports,role.creationHistoryOriginals);
    if(role.authoredMemories!==undefined&&(!Array.isArray(role.authoredMemories)||role.authoredMemories.length>AUTHORED_MEMORY_LIMIT||role.authoredMemories.some((line:unknown)=>typeof line!=='string'||!line.trim()||line.length>AUTHORED_MEMORY_LINE_LIMIT||/[\r\n]/.test(line))))throw Error('用户正式记忆结构无效');
    if([role.scene,...(role.meetings||[])].some(scene=>object(scene)&&scene.firstEncounter!==undefined&&scene.firstEncounter!=='user'&&scene.firstEncounter!=='ai'))throw Error('初见场景来源无效');
    validateRoleFreeze(role.freeze);
    for(const job of role.pendingReplies||[])validateImprintReply(job?.imprintReply);
    validateRemoteState(role.remote);
    validateCallMessages(role.chats);
    validatePhotoMessages(role.chats);
    if(role.chats?.some((m:Record<string,unknown>)=>m.translationZh!==undefined&&(typeof m.translationZh!=='string'||m.translationZh.length>8000||m.speaker!=='char'||m.kind&&m.kind!=='chat')))throw Error('聊天译文结构无效');
    if(role.pendingReplies?.some((job:Record<string,unknown>)=>job.translationsZh!==undefined&&(!Array.isArray(job.translationsZh)||!Array.isArray(job.bubbles)||job.translationsZh.length!==job.bubbles.length||job.translationsZh.some(zh=>typeof zh!=='string'||zh.length>8000))))throw Error('待发送译文结构无效');
    if(role.diaryTasks?.some((task:unknown)=>!object(task)||typeof task.dateKey!=='string')){
      throw Error('日记任务记录无效');
    }
    const proactive=role.proactive;
    if(proactive!=null&&(!object(proactive)||!arrays(proactive,['attempts','sentTopics'])||
      (proactive.attempts as unknown[]|undefined)?.some(item=>!object(item))||
      role.pendingReplies?.some((item:unknown)=>!object(item)))){
      throw Error('主动联系任务记录无效');
    }
    const timing=role.chatTiming;
    if(timing!=null&&(!object(timing)||!Array.isArray(timing.pending)||timing.pending.some(id=>typeof id!=='string')||
      timing.inFlight!=null&&(!object(timing.inFlight)||!Array.isArray(timing.inFlight.sources)||
        timing.inFlight.sources.some(item=>!object(item))))){
      throw Error('聊天待发送记录无效');
    }
  }
  return {...value,settings:{...settings,endpoint:base,mode,model,temperature,maxTokens}};
}

const portfolioId=(id:unknown):id is string=>typeof id==='string'&&(id===LEGACY_PORTFOLIO_ID||/^[0-9a-f-]{36}$/.test(id));
export function validateStoredWorld(value:unknown):Record<string,unknown> {
 const record=validateSingleWorld(value);
 const portfolio=record.portfolio;
 if(portfolio===undefined)return record;
 if(!object(portfolio)||!portfolioId(portfolio.activeId)||!Array.isArray(portfolio.inactive))throw Error('身份档案结构无效');
 const identities=new Set([portfolio.activeId]),roles=new Set<string>(),drafts=new Set<string>(),diaries=new Set<string>();
 const claim=(set:Set<string>,id:unknown)=>{if(id===undefined)return;if(typeof id!=='string'||set.has(id))throw Error('身份档案存在重复记录');set.add(id);};
 const rememberScope=(world:Record<string,unknown>)=>{
   claim(drafts,world.draftWorldId);claim(diaries,world.diaryWorldId);
   for(const r of world.roles as {id:string}[])claim(roles,r.id);
 };
 rememberScope(record);
 for(const item of portfolio.inactive){
   if(!object(item)||!portfolioId(item.id)||!object(item.world)||!object(item.world.user))throw Error('身份档案结构无效');
   claim(identities,item.id);
   const world=validateSingleWorld({...item.world,version:record.version,settings:record.settings});
   rememberScope(world);
 }
 return record;
}

export function normalizeStoredWorld(value:unknown) {
 const input=value as {customFonts?:unknown[];bubblePresets?:unknown[]};
 const fonts=input?.customFonts?.length||0,bubbles=input?.bubblePresets?.length||0;
 const data=normalizeAndMigrateData(value);
 if((data.customFonts?.length||0)<fonts||(data.bubblePresets?.length||0)<bubbles){
  traceStorage('normalization-rejected',{reason:'appearance-list-loss'});
  throw Error('存档中的外观记录无法完整恢复');
 }
 if(data.portfolio){
  data.portfolio={...data.portfolio,inactive:data.portfolio.inactive.map(({id,world})=>({
    id,world:capturePortfolioWorld(normalizeAndMigrateData(projectPortfolioWorld(data,world)))
  }))};
 }
 return data;
}

/** A failed or contradictory lookup must never be used as an empty recovery target. */
export function readRecoveryBaseline(store:Pick<Storage,'getItem'|'length'|'key'>):string|null {
 try{
  const raw=store.getItem(STORAGE_KEY);
  if(raw!==null)return raw;
  const count=store.length;
  for(let i=0;i<count;i++){
   const key=store.key(i);
   if(key===STORAGE_KEY||key===null)throw Error();
  }
  if(store.length===count&&store.getItem(STORAGE_KEY)===null)return null;
 }catch{}
 throw Error('暂时无法确认本机主档，请重新读取后再恢复。');
}
export function readStoredSave(store:Pick<Storage,'getItem'>):SaveSnapshot {
 let raw:string|null;try{raw=store.getItem(STORAGE_KEY);}catch{traceStorage('read-unavailable');return {state:'unavailable',raw:null};}
 if(raw===null){traceStorage('read-empty');return {state:'empty',raw};}
 try{
  const value=validateStoredWorld(JSON.parse(raw));
  traceStorage('read-loaded',{roles:(value.roles as unknown[]).length});return {state:'loaded',raw,value};
 }catch{traceStorage('read-invalid');return {state:'invalid',raw};}
}
export class SaveSession {
 private confirmed:string|null;private uncertain=false;private sealed=false;
 error:'changed'|'unavailable'|'write-failed'|'uncertain'|'read-only'|null=null;
 readonly storage:Store;
 constructor(private store:Store,readonly initial:{raw:string|null;value:unknown},readonly hasWriter:()=>boolean){
  this.confirmed=initial.raw;
  this.storage={getItem:key=>store.getItem(key),setItem:(key,value)=>{if(key!==STORAGE_KEY){if(!this.current())throw Error('当前页面没有写入权限');store.setItem(key,value);return;}if(!this.write(value))throw Error('存档写入未确认');}};
 }
 get raw():string|null{return this.confirmed;}
 current():boolean {
  if(this.sealed){this.error='read-only';return false;}
  if(this.uncertain){this.error='uncertain';return false;}
  try{if(this.store.getItem(STORAGE_KEY)!==this.confirmed){this.error='changed';traceStorage('write-blocked',{reason:'changed'});return false;}}
  catch{this.error='unavailable';traceStorage('write-blocked',{reason:'unavailable'});return false;}
  if(!this.hasWriter()){this.error='read-only';traceStorage('write-blocked',{reason:'read-only'});return false;}
  return true;
 }
 writeAndSeal(raw:string):boolean {
  if(!this.write(raw))return false;
  this.sealed=true;return true;
 }
 write(raw:string):boolean {
  if(!this.current())return false;
  let threw=false;traceStorage('write-started');
  try{this.store.setItem(STORAGE_KEY,raw);}catch{threw=true;}
  try{
   const saved=this.store.getItem(STORAGE_KEY);
   if(saved===raw){this.confirmed=raw;this.error=null;traceStorage('write-confirmed',{afterException:threw});return true;}
   if(threw&&saved===this.confirmed){this.error='write-failed';traceStorage('write-failed');return false;}
  }catch{}
  this.uncertain=true;this.error='uncertain';traceStorage('write-uncertain');return false;
 }
}

/** Presence only: a missing main key must never silently erase known local data. */
type Presence='none'|'known'|'reserved';
type PresenceAction='read'|'known'|{claim:string}|{release:string};
export async function savePresence(action:PresenceAction='read'):Promise<Presence> {
 if(typeof indexedDB==='undefined')throw Error('storage unavailable');
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('elsewhere-save-presence-v1',1);let settled=false,db:IDBDatabase|undefined,tx:IDBTransaction|undefined;
  const timer=setTimeout(()=>fail(),5000);
  function fail(){if(settled)return;settled=true;clearTimeout(timer);try{tx?.abort();}catch{}db?.close();reject(Error('存储状态无法核验'));}
  request.onupgradeneeded=()=>request.result.createObjectStore('presence');
  request.onerror=request.onblocked=fail;
  request.onsuccess=()=>{
   db=request.result;if(settled){db.close();return;}db.onversionchange=()=>db!.close();
   try{tx=db.transaction('presence',action==='read'?'readonly':'readwrite',{durability:'strict'});}catch{fail();return;}
   let result:Presence='none';const store=tx.objectStore('presence'),get=store.get('known');
   get.onsuccess=()=>{
    const value:unknown=get.result,owner=object(value)&&typeof value.owner==='string'?value.owner:null;
    if(value!==undefined&&value!==true&&!owner){tx!.abort();return;}
    result=value===true?'known':owner?'reserved':'none';
    if(action==='known'){store.put(true,'known');result='known';}
    else if(typeof action==='object'&&'claim'in action){if(value!==undefined){tx!.abort();return;}store.put({owner:action.claim},'known');result='reserved';}
    else if(typeof action==='object'&&'release'in action&&owner===action.release){store.delete('known');result='none';}
   };
   tx.oncomplete=()=>{db!.close();if(settled)return;settled=true;clearTimeout(timer);resolve(result);};
   tx.onabort=tx.onerror=fail;
  };
 });
}
