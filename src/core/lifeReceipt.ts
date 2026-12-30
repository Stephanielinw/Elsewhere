import {dateDayNumber} from './homeTasks';
import type {LifeTask} from './autonomousLife';

export const regularLifeReceiptId=(roleId:string,dateKey:string)=>'life:'+encodeURIComponent(roleId)+':'+dateKey;
export const monitorReceiptId=(roleId:string,dateKey:string,anchor:number,attempt:number)=>'monitor:'+encodeURIComponent(roleId)+':'+dateKey+':'+anchor+':'+attempt;
export function lifeReceiptIdentity(task:Pick<LifeTask,'id'|'roleId'|'dateKey'|'retryOf'|'monitorAnchor'|'monitorAttempt'>):boolean {
 if(dateDayNumber(task.dateKey)===null)return false;
 if(task.monitorAnchor!==undefined||task.monitorAttempt!==undefined){
  const a=task.monitorAnchor,n=task.monitorAttempt;
  return Number.isSafeInteger(a)&&a!>=0&&Number.isSafeInteger(n)&&n!>=1&&n!<=100&&task.retryOf===undefined&&task.id===monitorReceiptId(task.roleId,task.dateKey,a!,n!);
 }
 if(task.retryOf===undefined)return task.id===regularLifeReceiptId(task.roleId,task.dateKey);
 if(typeof task.retryOf!=='string'||task.id!==task.retryOf+':retry')return false;
 const originalDate=task.retryOf.slice(-10);
 return task.retryOf===regularLifeReceiptId(task.roleId,originalDate)&&dateDayNumber(originalDate)!==null;
}
/** Save-backed evidence from a retry must also name its previous uncompleted receipt. */
export function lifeReceiptLineage(task:LifeTask,tasks:LifeTask[]):boolean {
 if(!lifeReceiptIdentity(task))return false;
 if(task.retryOf===undefined)return true;
 const prior=tasks.filter(t=>t?.id===task.retryOf),original=prior[0];
 return prior.length===1&&lifeReceiptIdentity(original)&&original.retryOf===undefined&&original.roleId===task.roleId&&
  ['attempted','failed','cancelled'].includes(original.status)&&Number.isFinite(original.at)&&original.at<=task.at&&task.at-original.at<=86400000;
}
