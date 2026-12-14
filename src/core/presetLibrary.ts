import {meetingPreset} from './dogtopia';
import {createNativeState,validateProfile} from './nativePrompt/preset';
import {nativePreset,type ConversationMode} from './nativePrompt/nativePreset';
import {PresetPreparationError} from './nativePrompt/presetIssue';
import type {NativeProfile} from './nativePrompt/types';
import {builtinPreset,validatePresetLibrary,resolvePreset,presetId,presetObject,presetOverride,type ElsewherePresetLibrary,type PresetItem,type PresetMode} from './elsewherePreset';

// Compatibility identifier only: old stores are read without upgrade, decode, copy or deletion.
export const PRESET_DATABASE_COMPATIBILITY_ID='elsewhere-fruit-private-v1';
const DATABASE=PRESET_DATABASE_COMPATIBILITY_ID,STORE='elsewhere-presets',OLDER_LIBRARY='preset-library';
const CURRENT='current',UPGRADE='before-shared-novel';
export interface PresetUpgradeBackup {library:unknown}
async function openDatabase(write:boolean,signal?:AbortSignal):Promise<IDBDatabase|null>{
 if(signal?.aborted)throw signal.reason;
 if(!write&&typeof indexedDB.databases==='function'&&!(await indexedDB.databases()).some(db=>db.name===DATABASE))return null;
 if(signal?.aborted)throw signal.reason;
 return new Promise((resolve,reject)=>{
  const request=write?indexedDB.open(DATABASE,3):indexedDB.open(DATABASE);
  let absent=false,aborted=false;
  const cancel=()=>{aborted=true;reject(signal?.reason||new DOMException('预设读取取消','AbortError'));};
  const clean=()=>signal?.removeEventListener('abort',cancel);
  signal?.addEventListener('abort',cancel,{once:true});
  request.onupgradeneeded=()=>{
   if(aborted){request.transaction?.abort();return;}
   if(!write){absent=true;request.transaction?.abort();return;}
   if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE);
  };
  request.onblocked=()=>{aborted=true;clean();reject(new PresetPreparationError('storage-blocked'));};
  request.onerror=()=>{clean();if(absent)resolve(null);else reject(new PresetPreparationError('storage-failed'));};
  request.onsuccess=()=>{const db=request.result;clean();if(aborted){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};
 });
}
function taskProfiles(value:unknown):Record<'meeting'|'theatre',NativeProfile>{
 if(value===undefined)return createNativeState().profiles;
 if(!presetObject(value))throw Error('原生任务配置无效，原数据保留。');
 return {meeting:validateProfile(value.meeting),theatre:validateProfile(value.theatre)};
}
/** Convert known native author text to ordinary named rows; do not carry legacy parser fields. */
function oldNativeAuthorRows(profile:NativeProfile,mode:PresetMode):PresetItem[]{
 const nativeNovel=nativePreset(mode).prompts.filter(p=>p.identifier==='native-base'||p.identifier==='native-format');
 const authored=[...nativeNovel.flatMap(p=>{
  const edit=profile.edits?.[p.identifier];
  if(typeof edit?.content!=='string'||!edit.content.trim())return [];
  return [{identifier:p.identifier,name:edit.name||p.name,role:edit.role||p.role,content:edit.content}];
 }),...(profile.customPrompts||[])];
 const order=profile.order||[];
 const convertible=authored.filter(p=>p.content.length<=128000);
 const ranked=[...convertible.filter(p=>order.includes(p.identifier)).sort((a,b)=>order.indexOf(a.identifier)-order.indexOf(b.identifier)),...convertible.filter(p=>!order.includes(p.identifier))];
 return ranked.map((p,index)=>({id:'previous-author-'+index,name:p.name.slice(0,200),role:p.role,enabled:profile.overrides[p.identifier]!==false,content:p.content,group:'原生作者规则'}));
}
export function migrateElsewhereLibrary(old:unknown,source:PresetMode='meeting'):ElsewherePresetLibrary {
 const defaults=createNativeState().profiles;
 const builtin={...builtinPreset(),settings:{meeting:{length:defaults.meeting.length,style:defaults.meeting.style},theatre:{length:defaults.theatre.length,style:defaults.theatre.style}}};
 const l={schemaVersion:1,revision:0,presets:[builtin],defaults:{meeting:'native',theatre:'native'},bindings:{} as Record<string,Partial<Record<PresetMode,{presetId:string;overrides:unknown}>>>,taskProfiles:undefined as unknown,legacyNotice:old!==undefined};
 const roleRules=new Map<string,NativeProfile>();
 if(presetObject(old)&&Array.isArray(old.entries)){
  const native=old.entries.find(v=>presetObject(v)&&v.kind==='native');
  if(presetObject(native)){
   const profiles=taskProfiles(native.profiles);l.taskProfiles=profiles;
   const base={...builtinPreset(),id:'upgraded-native',name:'旧原生基础设置',description:'沿用原生篇幅、文风与作者规则。历史来源原样保留。',entries:oldNativeAuthorRows(profiles[source],source),settings:{meeting:{length:profiles.meeting.length,style:profiles.meeting.style},theatre:{length:profiles.theatre.length,style:profiles.theatre.style}}};
   const changed=base.entries.length>0||JSON.stringify(base.settings)!==JSON.stringify(builtin.settings);
   if(changed)l.presets.push(base);
   const previousDefaults=presetObject(old.legacyNovel)?old.legacyNovel:old,storedDefaults=presetObject(previousDefaults.defaults)?previousDefaults.defaults:{};
   if(storedDefaults[source]==='native'&&changed)l.defaults[source]=base.id;
   if(presetObject(old.roleNovel))for(const [roleId,value]of Object.entries(old.roleNovel)){
    if(!presetId(roleId)||!presetObject(value)||value.useLegacy===true||value.presetId!=='native')continue;
    const bindings=presetObject(value.profiles)?value.profiles:{},binding=bindings.native;
    const profile=presetObject(binding)?validateProfile(binding.profile):undefined;
    l.bindings[roleId]={[source]:{presetId:changed?base.id:'native',overrides:profile?{settings:{length:profile.length,style:profile.style}}:{}}};
    if(profile)roleRules.set(roleId,profile);
   }
  }
 }
 const projected=validatePresetLibrary(l,source);
 for(const [roleId,profile]of roleRules){
  const effective=resolvePreset(projected,roleId),binding=projected.bindings[roleId],base=projected.presets.find(p=>p.id===effective.id)!;
  const entries=[...oldNativeAuthorRows(profile,source),...effective.entries.filter(e=>!e.id.startsWith('previous-author-'))];
  binding.overrides=presetOverride(base,{...effective,entries});
 }
 return validatePresetLibrary(projected,source);
}

function checked(value:unknown,source:PresetMode='meeting'){
 const l=validatePresetLibrary(value,source);
 if(l.taskProfiles!==undefined)l.taskProfiles=taskProfiles(l.taskProfiles);
 return l;
}
/** Preserve two owned mode variants, but never copy opaque archive or task fields. */
function ownedUpgrade(value:unknown):PresetUpgradeBackup|undefined{
 if(!presetObject(value)||!presetObject(value.library)||value.library.schemaVersion!==1)return undefined;
 checked(value.library,'meeting');checked(value.library,'theatre');
 const {schemaVersion,revision,presets,defaults,bindings,taskProfiles:profiles}=value.library;
 return {library:{schemaVersion,revision,presets,defaults,bindings,...(profiles===undefined?{}:{taskProfiles:taskProfiles(profiles)})}};
}
function readValue(db:IDBDatabase,store:string,id:string,signal?:AbortSignal):Promise<unknown>{
 if(signal?.aborted)return Promise.reject(signal.reason);
 if(!db.objectStoreNames.contains(store))return Promise.resolve(undefined);
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(store,'readonly'),request=tx.objectStore(store).get(id);
  const cancel=()=>{signal?.removeEventListener('abort',cancel);try{tx.abort();}catch{}reject(signal?.reason||new DOMException('预设读取取消','AbortError'));};
  signal?.addEventListener('abort',cancel,{once:true});
  tx.oncomplete=()=>{signal?.removeEventListener('abort',cancel);if(signal?.aborted)reject(signal.reason);else resolve(request.result);};
  tx.onabort=()=>{signal?.removeEventListener('abort',cancel);reject(signal?.reason||new PresetPreparationError('storage-failed'));};
 });
}
export class ElsewherePresetRepository {
 private migrationBaseline:string|undefined;
 async load(signal?:AbortSignal):Promise<ElsewherePresetLibrary>{
  let db:IDBDatabase|null=null;
  try{
   db=await openDatabase(false,signal);
   const current=db?await readValue(db,STORE,CURRENT,signal):undefined;
   if(current!==undefined)return checked(current);
   const candidate=migrateElsewhereLibrary(db?await readValue(db,OLDER_LIBRARY,CURRENT,signal):undefined);
   this.migrationBaseline=JSON.stringify(candidate);
   return candidate;
  }catch(error){
   if(error instanceof PresetPreparationError||signal?.aborted)throw error;
   throw new PresetPreparationError('library-invalid',error instanceof Error?error.message:undefined);
  }finally{db?.close();}
 }
 async upgradeBackup():Promise<PresetUpgradeBackup|undefined>{
  const db=await openDatabase(false);if(!db)return;
  try{return ownedUpgrade({library:await readValue(db,STORE,CURRENT)})||ownedUpgrade(await readValue(db,STORE,UPGRADE));}
  finally{db.close();}
 }
 async previous():Promise<{library:ElsewherePresetLibrary}|undefined>{
  const db=await openDatabase(false);if(!db)return;
  try{
   const value=await readValue(db,STORE,'previous');
   if(value===undefined)return;if(!presetObject(value))throw Error('恢复前版本损坏');
   return {library:checked(value.library)};
  }finally{db.close();}
 }
 async save(candidate:ElsewherePresetLibrary,expectedRevision:number,importedBackup?:PresetUpgradeBackup):Promise<ElsewherePresetLibrary>{
  const next=checked({...candidate,revision:expectedRevision+1}),db=await openDatabase(true);
  if(!db)throw new PresetPreparationError('storage-failed');
  try{
   await new Promise<void>((resolve,reject)=>{
    const canCheckLegacy=expectedRevision===0&&db.objectStoreNames.contains(OLDER_LIBRARY);
    const tx=db.transaction(canCheckLegacy?[STORE,OLDER_LIBRARY]:[STORE],'readwrite'),store=tx.objectStore(STORE);
    const q=store.get(CURRENT),upgrade=store.get(UPGRADE),oldLibrary=canCheckLegacy?tx.objectStore(OLDER_LIBRARY).get(CURRENT):undefined;
    let reason='预设未保存，原库和修改保留。';
    (oldLibrary||upgrade).onsuccess=()=>{
     try{
      const old=q.result,revision=old===undefined?0:presetObject(old)?old.revision:-1;
      if(revision!==expectedRevision){reason='其他标签页已修改预设库，请重新读取后再保存。';tx.abort();return;}
      if(old===undefined&&this.migrationBaseline&&JSON.stringify(migrateElsewhereLibrary(oldLibrary?.result))!==this.migrationBaseline){reason='旧库已被另一页面修改，请重新读取。';tx.abort();return;}
      if(upgrade.result===undefined){
       const backup=ownedUpgrade({library:old})||ownedUpgrade(importedBackup);
       if(backup)store.put(backup,UPGRADE);
      }
      if(old!==undefined)store.put({library:checked(old)},'previous');
      store.put(next,CURRENT);
     }catch{tx.abort();}
    };
    tx.oncomplete=()=>resolve();tx.onabort=()=>reject(Error(reason));tx.onerror=()=>reject(Error(reason));
   });
   return next;
  }finally{db.close();}
 }
}
// Only writing rules are shared. Each native mode retains its own context and format.
export function requestWritingPreset(library:ElsewherePresetLibrary,mode:ConversationMode,roleId:string){
 return mode==='meeting'||mode==='theatre'?meetingPreset(library,roleId):undefined;
}

export async function loadElsewhereRequestPreset(mode:ConversationMode,roleId:string,signal?:AbortSignal){
 const l=await new ElsewherePresetRepository().load(signal),slot=mode==='theatre'||mode==='intermission'?'theatre':'meeting';
 const novel=mode==='meeting'||mode==='theatre',p=requestWritingPreset(l,mode,roleId);
 const hash=p?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(p)))),b=>b.toString(16).padStart(2,'0')).join(''):'native';
 const profile=novel?createNativeState().profiles[slot]:taskProfiles(l.taskProfiles)[slot];
 return {profile,preset:nativePreset(slot),elsewherePreset:p,revision:l.revision,requestedPresetId:p?.id||'native',actualPresetId:p?.id||'native',roleId,configSource:novel?'elsewhere-v1':'native-task',presetHash:hash,profileBaseHash:hash};
}

export function encodeNativeLibraryBackup(library:unknown,beforeSharedNovel?:PresetUpgradeBackup):Uint8Array{
 const upgrade=ownedUpgrade({library})||ownedUpgrade(beforeSharedNovel);
 const bytes=new TextEncoder().encode(JSON.stringify({format:'elsewhere-preset-library',schemaVersion:1,library:checked(library),...(upgrade?{beforeSharedNovel:upgrade}:{})}));
 if(bytes.length>64*1024*1024)throw Error('预设库备份超过 64 MiB，请分别导出预设。');
 return bytes;
}
export async function decodeNativeLibraryBackup(raw:Uint8Array,source:PresetMode='meeting'):Promise<{library:ElsewherePresetLibrary;upgradeBackup?:PresetUpgradeBackup}>{
 if(!raw.length||raw.length>64*1024*1024)throw Error('库备份应为不超过 64 MiB 的 JSON');
 let doc:unknown;
 try{doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));}
 catch{throw Error('预设库备份无法读取，当前库未改变。');}
 if(!presetObject(doc)||doc.format!=='elsewhere-preset-library'||doc.schemaVersion!==1)throw Error('请选择 Elsewhere 原生预设库备份');
 const library=checked(doc.library,source),upgradeBackup=ownedUpgrade({library:doc.library})||ownedUpgrade(doc.beforeSharedNovel);
 return {library,upgradeBackup};
}
