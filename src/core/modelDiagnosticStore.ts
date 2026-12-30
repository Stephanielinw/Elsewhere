/** Separate bounded diagnostic database, never included in a role or backup. */
export const MODEL_DIAGNOSTICS_DB='elsewhere-model-diagnostics-detail-v1';
export const MAX_DETAIL_BYTES=4*1024*1024,MAX_DETAIL_ROWS=40;
export interface StoredDiagnostic {id:string;at:number;[key:string]:unknown}
export function boundedDiagnostics<T extends StoredDiagnostic>(rows:T[]):T[]{
 const ordered=[...new Map(rows.map(row=>[row.id,row])).values()].sort((a,b)=>a.at-b.at);
 const retained:T[]=[];let bytes=0;
 for(const row of ordered.reverse()){
  const n=new TextEncoder().encode(JSON.stringify(row)).length;
  if(retained.length>=MAX_DETAIL_ROWS||bytes+n>MAX_DETAIL_BYTES)break;
  retained.unshift(row);bytes+=n;
 }
 return retained;
}
export interface DiagnosticPersistence {
 load():Promise<StoredDiagnostic[]>;
 put(row:StoredDiagnostic):Promise<void>;
 clear():Promise<void>;
}
export function diagnosticPersistence():DiagnosticPersistence {
 async function transaction<T>(mode:IDBTransactionMode,work:(store:IDBObjectStore,done:(value:T)=>void)=>void):Promise<T>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{
   const req=indexedDB.open(MODEL_DIAGNOSTICS_DB,1);
   let finished=false;
   const timer=setTimeout(()=>fail(),3500);
   const fail=()=>{if(!finished){finished=true;clearTimeout(timer);reject(Error('日志数据库不可用'));}};
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('rows'))req.result.createObjectStore('rows',{keyPath:'id'});};
   req.onblocked=req.onerror=fail;
   req.onsuccess=()=>{if(finished){req.result.close();return;}finished=true;clearTimeout(timer);resolve(req.result);};
  });
  try{return await new Promise<T>((resolve,reject)=>{
   const tx=db.transaction('rows',mode),store=tx.objectStore('rows');let value:T;
   const timer=setTimeout(()=>{try{tx.abort();}catch{}reject(Error('日志存储超时'));},3500);
   tx.oncomplete=()=>{clearTimeout(timer);resolve(value);};tx.onabort=()=>{clearTimeout(timer);reject(tx.error||Error('日志存储未确认'));};
   tx.onerror=()=>{clearTimeout(timer);reject(tx.error||Error('日志存储失败'));};
   try{work(store,v=>value=v);}catch(e){try{tx.abort();}catch{}reject(e);}
  });}finally{db.close();}
 }
 return {
  load:()=>transaction('readonly',(store,done)=>{const req=store.getAll();req.onsuccess=()=>done(req.result);}),
  put:row=>transaction('readwrite',(store,done)=>{
   const req=store.getAll();req.onsuccess=()=>{
    const all=req.result as StoredDiagnostic[],next=boundedDiagnostics([...all,row]),keep=new Set(next.map(r=>r.id));
    for(const old of all)if(!keep.has(old.id))store.delete(old.id);
    if(keep.has(row.id))store.put(row);done(undefined);
   };
  }),
  clear:()=>transaction('readwrite',(store,done)=>{store.clear();done(undefined);})
 };
}
export function deleteDiagnosticDatabase():Promise<void>{
 return new Promise((resolve,reject)=>{const req=indexedDB.deleteDatabase(MODEL_DIAGNOSTICS_DB);req.onsuccess=()=>resolve();req.onerror=req.onblocked=()=>reject(Error('模型诊断日志未能清理'));});
}
