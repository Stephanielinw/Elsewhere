import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {compileNativeConversation} from './prompt';
import {requestMessages} from './conversationPrompt';
import {builtinPreset,emptyPresetLibrary,parseElsewherePreset,exportElsewherePreset} from './elsewherePreset';
import {decodeNativeLibraryBackup,encodeNativeLibraryBackup} from './presetLibrary';
import {parseNovelResponse} from './novelGeneration';
const json=(value:unknown)=>new TextEncoder().encode(JSON.stringify(value));
const marker='RETIRED_FORMAT_INJECTION_SENTINEL';
test('opaque old world add-ons are retained on disk but do not alter any native request',()=>{
 const world=defaults(),at=Date.parse('2026-11-01T14:00:00Z'),role=createRole('测试','','航海员','坦率','海港',at);
 role.chats=[];role.scene={id:'scene-test',where:'海港',startedAt:at-1000,messages:[]};
 role.play={id:'play-test',title:'夜航',world:'海边小镇',user:'旅客',char:'守塔人',startedAt:at-1000,messages:[]};
 world.roles=[role];
 const modes=['chat','scene','play','intermission'] as const;
 const build=()=>modes.map(mode=>requestMessages(compileNativeConversation(world,role,mode,'继续',{nowTs:at})));
 const native=build();
 world.preset={name:'opaque',prompts:[{content:marker,enabled:true}]};
 const opaque={name:'opaque role',prompts:[{content:marker,enabled:true}]};role.preset=structuredClone(opaque);
 assert.deepEqual(build(),native);assert.deepEqual(role.preset,opaque);
 assert.ok(native.every(turn=>turn.at(-1)?.content));
});
test('own presets and safe prose still round-trip; raw payloads cannot travel in normal preset backups',async()=>{
 const preset={...builtinPreset(),id:'independent',name:'原生作者规则',entries:[{id:'a',name:'用户文风',role:'system' as const,content:'节制的观察',enabled:true}]};
 assert.deepEqual(parseElsewherePreset(exportElsewherePreset(preset)),preset);
 const library=emptyPresetLibrary(),archive={document:{raw:json({payload:marker})}};
 const encoded=encodeNativeLibraryBackup(library,archive as unknown as {library:unknown});
 assert.doesNotMatch(new TextDecoder().decode(encoded),/archive|base64|RETIRED_FORMAT_INJECTION_SENTINEL/);
 const importable={format:'elsewhere-preset-library',schemaVersion:1,library,archive:{unsupported:marker}};
 const decoded=await decodeNativeLibraryBackup(json(importable));
 assert.doesNotMatch(JSON.stringify(decoded),/RETIRED_FORMAT_INJECTION_SENTINEL/);
 assert.throws(()=>parseElsewherePreset(json({unsupportedSchema:'opaque',items:[]})));
 assert.equal(parseNovelResponse('<think>隐去</think><content>保留正文</content>').text,'保留正文');
});

test('only first-party historical native author rules migrate, preserving authored order and enable state',async()=>{
 const {migrateElsewhereLibrary}=await import('./presetLibrary');
 const {createNativeState}=await import('./nativePrompt/preset');
 const {resolvePreset}=await import('./elsewherePreset');
 const profiles=createNativeState().profiles,personal=createNativeState().profiles.meeting;
 profiles.meeting.customPrompts=[{identifier:'custom:global',name:'共享作者规则',role:'assistant',content:'OWNED_GLOBAL',position:0,depth:0,injectionOrder:0}];
 personal.customPrompts=[{identifier:'custom:first',name:'第一项',role:'user',content:'OWNED_ROLE_1',position:0,depth:0,injectionOrder:0},{identifier:'custom:second',name:'第二项',role:'assistant',content:'OWNED_ROLE_2',position:0,depth:0,injectionOrder:0}];
 personal.edits={'native-base':{content:'OWNED_NOVEL_EDIT'}};
 personal.order=['custom:second','native-base','custom:first'];personal.overrides={'custom:second':false};
 const old={defaults:{meeting:'native',theatre:'native'},entries:[{kind:'retired',raw:marker},{kind:'native',profiles}],roleNovel:{mine:{presetId:'native',profiles:{native:{profile:personal}}},other:{presetId:'retired',profiles:{retired:{profile:personal}}}}};
 const before=structuredClone(old),l=migrateElsewhereLibrary(old);
 assert.deepEqual(old,before);
 assert.ok(resolvePreset(l,'someone').entries.some(e=>e.content==='OWNED_GLOBAL'));
 assert.deepEqual(resolvePreset(l,'mine').entries.filter(e=>e.group==='原生作者规则').map(e=>[e.role,e.content,e.enabled]),[['assistant','OWNED_ROLE_2',false],['system','OWNED_NOVEL_EDIT',true],['user','OWNED_ROLE_1',true]]);
 assert.equal(l.bindings.other,undefined);
 assert.doesNotMatch(new TextDecoder().decode(encodeNativeLibraryBackup(l)),new RegExp(marker));
});

test('ordinary world backup excludes only retired input payloads, including inactive identity roles',async()=>{
 const {buildBackupPayload}=await import('./media');
 const {switchPortfolio,makePortfolioEntry}=await import('./portfolio');
 const old=defaults();old.user.name='当前身份';old.preset={opaque:marker};old.roles[0].preset={opaque:marker};old.roles[0].profile='KEEP_STORY';
 const active=switchPortfolio(old,makePortfolioEntry({kind:'self',name:'另一身份',work:'',era:''}));
 const before=structuredClone(active),{payload}=await buildBackupPayload(active);
 assert.deepEqual(active,before);
 assert.doesNotMatch(JSON.stringify(payload),new RegExp(marker));
 assert.match(JSON.stringify(payload),/KEEP_STORY/);
});
