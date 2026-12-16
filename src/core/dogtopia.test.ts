import test from 'node:test';
import assert from 'node:assert/strict';
import {compileOpeningPrompt,compileNativeConversation} from './prompt';
import {defaults,createRole} from './defaults';
import {requestMessages} from './conversationPrompt';
import {dogtopia,meetingPreset} from './dogtopia';
import {requestWritingPreset} from "./presetLibrary";
import {emptyPresetLibrary,resolvePreset,validatePresetLibrary} from './elsewherePreset';
import {novelToTextPreset,selectTextPreset,textPresetBytes,readTextPresetPack} from './textPresetExchange';
import {branchConversation,createBranch} from './parallelStory';

test('Dogtopia is the ordinary phone default, not a background or theatre prompt',()=>{
 const d=defaults(),r=createRole('测试','','','','');d.roles=[r];
 const text=requestMessages(compileOpeningPrompt(d,r,Date.now()));
 const rows=dogtopia('chat').entries.filter(e=>e.enabled);
 assert.ok(rows.length);
 const openingText=text.map(m=>m.content).join('\n');
 assert.match(openingText,/真有后续时可以接回之前的话题/);
 assert.match(openingText,/不把事情讲成自己已经做过/);
 assert.doesNotMatch(JSON.stringify(dogtopia('meeting')),/真有后续时可以接回之前的话题/);

 assert.deepEqual(text.filter(m=>rows.some(e=>e.content===m.content)).map(m=>m.content),rows.map(e=>e.content));
 const t=Date.now();
 r.play={id:'play',title:'合成剧',world:'THEATRE_WORLD',user:'戏内访客',char:'戏内守灯人',startedAt:t-1000,messages:[]};
 for(const mode of ['chat','play','intermission'] as const){
   const messages=compileNativeConversation(d,r,mode,'测试').messages;
   assert.ok(!messages.some(m=>m.sourceId.startsWith('preset:')));
 }
});

test('meeting-only reset and import preserve the shared theatre library and other roles',()=>{
 const l=emptyPresetLibrary();
 assert.deepEqual(meetingPreset(l,'a'),dogtopia('meeting'));
 assert.deepEqual(resolvePreset(l,'a').entries,[]);
 const custom={...dogtopia('meeting'),id:'custom',name:'自定义',entries:[]};
 l.presets.push(custom);l.defaultPresetId=custom.id;
 assert.deepEqual(meetingPreset(l,'a'),custom);
 l.meetingOnly={a:'default'};
 const restored=validatePresetLibrary(JSON.parse(JSON.stringify(l)));
 assert.deepEqual(meetingPreset(restored,'a'),dogtopia('meeting'));
 assert.deepEqual(resolvePreset(restored,'a'),custom);
 assert.deepEqual(meetingPreset(restored,'b'),custom);
 for(const mode of ['meeting','chat'] as const){
   const source=novelToTextPreset(dogtopia(mode),mode);
   const copy=selectTextPreset(readTextPresetPack(textPresetBytes(source)),mode).preset;
   assert.deepEqual(novelToTextPreset(copy,mode),source);
 }
});
test('meeting and AU expand only actor macros without mutating defaults, history, or branch state',()=>{
 const t=Date.now(),d=defaults(),r=createRole('TestRole','','','','');d.roles=[r];d.user.name='TestPlayer';
 r.scene={id:'scene',where:'见面地点',startedAt:t-1000,messages:[]};
 const branch=createBranch(d,r.id,'灯塔','AU_PRIVATE',t,'branch-fixture');
 const p=meetingPreset(emptyPresetLibrary(),r.id);
 p.entries.push({name:'test',id:'fixture',content:'actor={{char}};player={{user}}',enabled:true,role:'system'});
 const before=JSON.stringify({d,p});
 const scene=compileNativeConversation(d,r,'scene','测试',{elsewherePreset:p,nowTs:t});
 const au=branchConversation(d,r,branch,'',t,{elsewherePreset:p});
 for (const response of [scene,au]){
   const entries=response.messages.filter(m=>m.sourceId.startsWith('preset:'));
   assert.equal(entries.length,p.entries.filter(e=>e.enabled).length);
   assert.doesNotMatch(JSON.stringify(entries),/\{\{(char|user)\}\}/);
   assert.match(entries.at(-1)!.content,/actor=TestRole;player=TestPlayer/);
   assert.ok(response.messages.findIndex(m=>m.sourceId==='native-format')>response.messages.indexOf(entries.at(-1)!));
 }
 assert.doesNotMatch(JSON.stringify(scene.messages),/AU_PRIVATE/);
 assert.equal(JSON.stringify({d,p}),before);
});

test('public defaults retain all approved sections and original examples without private fingerprints',()=>{
 assert.deepEqual(['chat','meeting'].map(m=>dogtopia(m as 'chat'|'meeting').entries.filter(e=>e.enabled).length),[4,24]);
 const meeting=dogtopia('meeting');
 const plain=meeting.entries.find(r=>r.name.includes('白水烹鲜'))!;
 assert.equal(plain.enabled,false);
 assert.match(plain.content,/原创例句/);
 assert.doesNotMatch(JSON.stringify(meeting.entries),/_____685745cf|HIGH_TENSION_DIRTY_TALK|STYLE_CARD_CINEMATIC_CRISP|造梦犬|高邮|明海|茉莉|\bLin\b/);
});

test('scene, parallel and theatre share one novel preset, without taking over chat or intermission',()=>{
 const library=emptyPresetLibrary();
 const d=defaults(),r=createRole('REAL_ACTOR','','','',''); d.user.name='REAL_PLAYER'; d.roles=[r];
 const t=Date.now();
 r.scene={id:'scene',where:'场地',startedAt:t-1000,messages:[]};
 r.play={id:'play',title:'戏内',world:'STAGE_ONLY',char:'STAGE_ACTOR',user:'STAGE_PLAYER',startedAt:t-1000,messages:[]};
 const custom=(id:string,content:string)=>({...dogtopia('meeting'),id,entries:[{id:'one',name:'文风',enabled:true,role:'system' as const,content}]});
 const legacy=custom('legacy-novel','LEGACY_STYLE');
 library.presets.push(legacy); library.defaultPresetId=legacy.id;
 const scoped=custom('current-novel','SHARED_NOVEL {{char}} / {{user}}');
 library.meetingOnly={[r.id]:scoped};
 const before=JSON.stringify(library);
 assert.deepEqual(requestWritingPreset(library,'meeting',r.id),scoped);
 assert.deepEqual(requestWritingPreset(library,'theatre',r.id),scoped);
 assert.deepEqual(requestWritingPreset(library,'theatre','other-role'),legacy);
 assert.equal(requestWritingPreset(library,'chat',r.id),undefined);
 assert.equal(requestWritingPreset(library,'intermission',r.id),undefined);
 const theatre=compileNativeConversation(d,r,'play','本轮',{nowTs:t,elsewherePreset:requestWritingPreset(library,'theatre',r.id)});
 const prompt=requestMessages(theatre).map(m=>m.content).join('\n');
 assert.match(prompt,/SHARED_NOVEL STAGE_ACTOR \/ STAGE_PLAYER/);
 assert.match(prompt,/STAGE_ONLY/);
 assert.doesNotMatch(prompt,/LEGACY_STYLE|REAL_ACTOR|REAL_PLAYER/);
 assert.equal(JSON.stringify(library),before);
});
