import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole} from './defaults';
import * as A from './episodeArchive';
const h=3600000,base=1700000000000;
const msg=(id:string,offset:number,text:string,speaker:'me'|'char'='me')=>({id,at:base+offset*h,text,speaker,kind:'chat' as const});
test('phone groups close only after over three hours; upgrade does not batch old history',()=>{
 const r=createRole('测试','','','','');r.chats=[msg('a',0,'红色地图'),msg('b',3,'地图还给我','char'),msg('c',7,'钥匙')];
 const groups=A.closedArchiveGroups(r,base+10*h);
 assert.equal(groups.length,1);assert.deepEqual(groups[0].messages.map(m=>m.id),['a','b']);
 assert.equal(A.closedArchiveGroups(r,base+10*h+1).length,2);
 assert.equal(A.autoArchiveGroup(r,base+12*h,base+7*h)?.messages[0].id,'c');
});
test('scene only closes after actual verified movement and meeting end, not branch or private thoughts',()=>{
 const r=createRole('测试','','','','');r.chats=[];
 const first={...msg('s1',1,'我说：“红色地图”'),kind:'scene'}, second={...msg('s2',2,'他走进书店','char'),kind:'scene'};
 const proof={...second,revisionCount:0};
 const prior={where:'门口',locationEvidence:{origin:'manual' as const,at:base, sources:[]}}, moving={where:'书店',locationEvidence:{origin:'movement' as const,at:base+2*h,sources:[proof]}};
 r.scene={id:'meeting',startedAt:base,where:'书店',locationEvidence:moving.locationEvidence,messages:[first,{...msg('private',1.5,'我心想谁也不知道'),kind:'scene'},second]};
 r.events=[{id:'change',kind:'scene',title:'地点',detail:'',at:base+2*h,sceneChange:{requestId:'r',sceneId:'meeting',sources:[proof],before:prior,after:moving}}];
 let groups=A.closedArchiveGroups(r,base+3*h);assert.equal(groups.length,1);assert.deepEqual(groups[0].messages.map(m=>m.id),['s1']);
 r.meetings=[{...r.scene!,endedAt:base+3*h}];r.scene=null;
 groups=A.closedArchiveGroups(r,base+4*h);assert.equal(groups.length,2);assert.deepEqual(groups[1].messages.map(m=>m.id),['s2']);
});
test('archive validates model source ids and invalidates after revision; unrelated role and later cutoff cannot recall',()=>{
 const r=createRole('测试','','','','');r.chats=[msg('a',0,'我把红色地图还了'),msg('b',1,'知道了','char')];
 const at=base+5*h,g=A.closedArchiveGroups(r,at)[0],chunk=A.archiveChunks(g)[0];
 assert.throws(()=>A.parseArchivePart(JSON.stringify({title:'地图',summary:'已还地图',keywords:['红色地图'],sources:['bogus']}),chunk));
 const part=A.parseArchivePart(JSON.stringify({title:'地图',summary:'已还地图',keywords:['红色地图'],sources:['a']}),chunk);
 r.episodeArchives=[{id:g.id,fingerprint:g.fingerprint,parts:[{state:'ready',result:part}]}];
 assert.match(A.archiveRecall(r,at,'红色地图'),/我把红色地图还了/);
 assert.equal(A.archiveRecall(createRole('别人','','','',''),at,'红色地图'),'');
 assert.equal(A.archiveRecall(r,base+2*h,'红色地图'),'');
 assert.equal(A.archiveRecall(r,at,'别的事'),'');
 r.chats[0]={...r.chats[0],text:'没有还',editedAt:base+2*h,revisionCount:1};
 assert.equal(A.archiveRecall(r,at,'红色地图'),'');
});
test('failed or uncertain archive never automatically retries; ready chunk is kept',()=>{
 const r=createRole('测试','','','','');r.chats=[msg('a',0,'红色地图')];
 const at=base+4*h,g=A.closedArchiveGroups(r,at)[0];
 r.episodeArchives=[{id:g.id,fingerprint:g.fingerprint,parts:[{state:'attempted'}]}];
 assert.equal(A.autoArchiveGroup(r,at,base),undefined);
});
