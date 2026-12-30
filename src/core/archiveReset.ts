import {defaults} from './defaults';
import {deleteDiagnosticDatabase} from './modelDiagnosticStore';
import {DIARY_REQUEST_DB} from './diaryRequests';
import {collectReferencedMediaIds,mediaDB} from './media';
import {NAIN_ATTEMPT_PREFIX,NAIN_BACKUP_PREFIX} from './nainStart';
import type {AppData} from './types';

/** Build a fresh world, retaining only explicitly shared configuration and libraries. */
export function resetSingleWorld(data:AppData):AppData {
 const {settings,preset,phoneTextPreset,theme,iconTheme,font,customFontId,wallpaperMediaId,
  customFonts,customFrames,bubblePresets,stickerPacks}=data;
 return {...defaults(),...structuredClone({settings,preset,phoneTextPreset,theme,iconTheme,font,customFontId,wallpaperMediaId,
  customFonts,customFrames,bubblePresets,stickerPacks}),
  diaryWorldId:crypto.randomUUID(),draftWorldId:crypto.randomUUID().replaceAll('-','')};
}

function removeKeys(store:Storage,match:(key:string)=>boolean):void {
 for(let i=store.length-1;i>=0;i--){
  const key=store.key(i);
  if(key!==null&&match(key))store.removeItem(key);
 }
}

async function pruneMedia(retained:Set<string>):Promise<void> {
 const db=await mediaDB();
 try{
  await new Promise<void>((resolve,reject)=>{
   const tx=db.transaction('blobs','readwrite',{durability:'strict'});
   const timer=setTimeout(()=>{try{tx.abort();}catch{}},5000);
   tx.oncomplete=()=>{clearTimeout(timer);resolve();};
   tx.onabort=()=>{clearTimeout(timer);reject(tx.error||Error('附件清理未完成'));};
   const req=tx.objectStore('blobs').openCursor();
   req.onsuccess=()=>{
    const cursor=req.result;
    if(!cursor)return;
    if(typeof cursor.key!=='string'||!retained.has(cursor.key))cursor.delete();
    cursor.continue();
   };
  });
 }finally{db.close();}
}

function clearDiaryReceipts():Promise<void> {
 return new Promise((resolve,reject)=>{
  const request=indexedDB.deleteDatabase(DIARY_REQUEST_DB);
  request.onsuccess=()=>resolve();
  request.onerror=request.onblocked=()=>reject(Error('日记任务记录未能清理'));
 });
}

/** Call only after the new main save was confirmed and the old session sealed. */
export async function clearOldArchiveData(next:AppData):Promise<void> {
 const retained=new Set(collectReferencedMediaIds(next));
 const steps=[async()=>removeKeys(localStorage,key=>key.startsWith(NAIN_BACKUP_PREFIX)||
   key.startsWith(NAIN_ATTEMPT_PREFIX)||key==='elsewhere-model-diagnostics-v1'),
  async()=>removeKeys(sessionStorage,key=>key.startsWith('elsewhere-draft-v1:')||key.startsWith('elsewhere-chat-view-v1:')),
  ()=>pruneMedia(retained),clearDiaryReceipts,deleteDiagnosticDatabase];
 // The device-level life budget is not an archive. Resetting it could repeat billed requests.
 const results=await Promise.allSettled(steps.map(step=>step()));
 if(results.some(result=>result.status==='rejected'))throw Error('档案已重建，但部分旧附件或缓存未能清理。关闭其他 Elsewhere 页面后可再试。');
}
