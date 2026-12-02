import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {createActiveFocusSession,computeFocusElapsedMs,settleActiveFocusSession,buildFocusSummaryAiPrompt,buildFocusLiveLogAiPrompt} from './focus';
import {studyPause,studyResume,studyPresence,studyAccept,studyParticipantMs,studyActiveIds,studySpans} from './studyRoom';
const at=Date.parse('2026-11-01T12:00:00Z'),minute=60000;
function setup(){
 const d=defaults(),a=createRole('A','','编辑','谨慎','地点A'),b=createRole('B','','作家','安静','地点B'),c=createRole('C','','医生','自然','地点C');
 a.id='a';b.id='b';c.id='c';
 a.scene={id:'scene-a',startedAt:at-minute,where:'书房',messages:[]} as NonNullable<typeof a.scene>;
 d.roles=[a,b,c];const s=createActiveFocusSession({minutes:25,tasks:['剪辑'],invitedRoleIds:['a','b'],roles:d.roles,nowTs:at,strictStudyRoom:true});
 d.focus={workMinutes:25,breakMinutes:5,active:s,completed:[]};return {d,a,b,c,s};
}
test('study room mixed presence, independent tasks and anonymous information boundaries',()=>{
 const {a,b,s}=setup();assert.equal(s.participants?.[0].channel,'in_person');assert.equal(s.participants?.[1].channel,'video');
 assert.match(s.participants![0].ownTask!,/编辑/);
 const prompt=buildFocusLiveLogAiPrompt(b,s,1);assert.match(prompt,/模拟视频/);assert.doesNotMatch(prompt,/地点A|scene-a|A ·/);assert.match(prompt,/不知|不知道/);
 assert.match(buildFocusLiveLogAiPrompt(a,s,1),/线下/);
});
test('strict study timer counts exactly four departures, excludes paused time and rejects resume',()=>{
 const {d,s}=setup();for(let i=0;i<4;i++){let t=at+(i*3+1)*minute;assert.equal(studyPause(s,t),true);assert.equal(studyPause(s,t+1000),false);if(i<3){assert.equal(computeFocusElapsedMs(s,t+minute),(i+1)*minute);assert.equal(studyResume(s,t+2*minute),true);}}
 assert.equal(studyResume(s,at+20*minute),false);
 const rec=settleActiveFocusSession(d,'failed',at+10*minute)!;assert.equal(rec.departures,4);assert.equal(rec.actualElapsedMs,4*minute);assert.equal(rec.roleSummaries?.length,2);assert.equal(settleActiveFocusSession(d,'failed',at+20*minute),null);
});
test('join consent, announced leave, temporary absence and scoped reports',()=>{
 const {d,a,b,c,s}=setup();s.studyRoom!.pending={roleId:'c',reason:'申请',at:at+minute};
 assert.equal(studyAccept(s,c,at+minute,true),true);assert.equal(studyAccept(s,c,at+minute,true),false);
 assert.equal(studyPresence(s,'a','left',at+2*minute,''),false);
 assert.equal(studyPresence(s,'a','left',at+3*minute,'我先走了。'),true);assert(!studyActiveIds(s).includes('a'));
 assert.equal(studyPresence(s,'b','away',at+4*minute,'去倒水'),true);
 assert.equal(studyPresence(s,'b','present',at+6*minute,'回来了'),true);
 s.moments.push({id:'secret',source:'focus-live-log',index:s.moments.length,at:at+7*minute,icon:'·',title:'B 私人',detail:'B_PRIVATE_SENTINEL',roleId:'b'});
 const rec=settleActiveFocusSession(d,'ended_early',at+8*minute)!;assert.equal(rec.roleSummaries?.length,3);
 assert.equal(studyParticipantMs(rec.participants?.find(p=>p.roleId==='a'),rec.finishedAt,0),3*minute);
 assert.equal(studyParticipantMs(rec.participants?.find(p=>p.roleId==='b'),rec.finishedAt,0),6*minute);
 assert.equal(studyParticipantMs(rec.participants?.find(p=>p.roleId==='c'),rec.finishedAt,0),7*minute);
 assert.equal(studySpans(rec,'a',rec.finishedAt)[0][1],at+3*minute);
 const prompt=buildFocusSummaryAiPrompt(a,rec);assert.match(prompt,/提前退出/);assert.doesNotMatch(prompt,/B_PRIVATE_SENTINEL/);
 for(const r of d.roles)assert.equal(r.events.filter(e=>e.kind==='focus').length,1);
});
test('declined application never becomes attendance or report',()=>{
 const {d,c,s}=setup();s.studyRoom!.pending={roleId:'c',reason:'申请',at:at+minute};studyAccept(s,c,at+minute,false);
 const rec=settleActiveFocusSession(d,'ended_early',at+2*minute)!;assert.equal(rec.roleSummaries?.length,2);assert.equal(c.events.filter(e=>e.kind==='focus').length,0);
});
