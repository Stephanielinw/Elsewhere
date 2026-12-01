import test from 'node:test';
import assert from 'node:assert/strict';
import {phoneDateLabel,phoneTimeLabel} from './phoneDate';
const local=(y:number,m:number,d:number,h=12,min=0)=>new Date(y,m-1,d,h,min).getTime();
test('phone date labels use calendar days, including month, year and DST boundaries',()=>{
 const ref=local(2026,12,1);
 assert.equal(phoneTimeLabel(local(2026,12,1,0,3),ref),'00:03');
 assert.equal(phoneTimeLabel(local(2026,11,30,23,59),ref),'昨天 23:59');
 assert.equal(phoneDateLabel(local(2026,11,29),ref),'前天');
 assert.equal(phoneTimeLabel(local(2026,11,28,18,20),ref),'星期六 18:20');
 assert.equal(phoneDateLabel(local(2026,11,25),ref),'星期三');
 assert.equal(phoneDateLabel(local(2026,11,24),ref),'2026年11月24日');
 assert.equal(phoneTimeLabel(local(2026,12,31,23,59),local(2027,1,1,0,0)),'昨天 23:59');
 assert.equal(phoneDateLabel(local(2026,11,1,0,1),local(2026,11,2,0,0)),'昨天');
 assert.equal(phoneDateLabel(local(2026,12,2),ref),'2026年12月2日');
 assert.equal(phoneDateLabel(NaN,ref),'时间未知');
 assert.equal(phoneTimeLabel(local(2026,12,1),local(2026,12,2)),'昨天 12:00');
});
