import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {sceneMonitorSnapshot,sceneMonitorSegments} from './sceneMonitor';
import {monitorItemsForDisplay} from './monitorPresentation';
import {buildGroundedDailyFootprints} from './footprints';
import type {ChatMessage,SceneData} from './types';
const at=Date.parse('2026-11-09T18:00:00Z');
test('same-response monitoring is tied to the actual scene reply and invalidated by revision',()=>{
 const r=createRole('苏','','','','旧城'),m:ChatMessage={id:'reply',speaker:'char',kind:'scene',text:'他在桌边翻阅手册。',at};
 const s:SceneData={id:'scene',where:'书房',startedAt:at-1000,messages:[m],endedAt:at+1000};
 r.meetings=[s];
 m.sceneMonitor=sceneMonitorSnapshot(r.id,s.id,'req',m,JSON.stringify({requestId:'req',roleId:r.id,sceneId:s.id,monitor:{activity:'翻阅手册',scene:'他坐在桌边翻阅手册。',quote:'他在桌边翻阅手册。'}}));
 const user=defaults().user;
 const items=()=>monitorItemsForDisplay(r,user,buildGroundedDailyFootprints(r,'2026-11-09',at+2000,'UTC').items,at+2000,'UTC');
 assert.equal(items().find(x=>x.category==='scene')?.title,'翻阅手册');
 m.text='他在桌边喝水。';m.revisionCount=1;m.editedAt=at+500;
 assert.equal(items().find(x=>x.category==='scene')?.title,'与你见面');
});
test('locations divide actual scene turns into independent monitor footprints',()=>{
 const r=createRole('苏','','','','旧城');
 const a:ChatMessage={id:'a',speaker:'char',kind:'scene',text:'在书房读书。',at}, b:ChatMessage={id:'b',speaker:'char',kind:'scene',text:'走进花园。',at:at+5000};
 const scene:SceneData={id:'sc',where:'花园',startedAt:at-1000,endedAt:at+10000,messages:[a,b],locationEvidence:{origin:'generated',at:at+5000,sources:[{id:b.id,text:b.text,at:b.at,speaker:'char',revisionCount:0}]} as any};
 r.meetings=[scene];r.events=[{id:'loc',kind:'scene',title:'更正本次见面地点',detail:'',where:'书房',source:scene.id,at:at-1000}];
 const rows=sceneMonitorSegments(r,scene,[a,b],at+10000);
 assert.deepEqual(rows.map(x=>x.where),['书房','花园']);
});
