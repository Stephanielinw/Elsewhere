import test from 'node:test';
import assert from 'node:assert/strict';
import {readTextPresetPack,selectTextPreset,textPresetBytes,novelToTextPreset} from './textPresetExchange';
import {compileOpeningPrompt,compileNativeConversation} from './prompt';
import {requestMessages} from './conversationPrompt';
import {defaults,createRole} from './defaults';
const make=(mode:string,name:string,order:number,role='system',enabled=true,group='tone')=>({mode,name,sort_order:order,role,enabled,group,content:name});
const raw=(entries:unknown[],modes=['chat','meeting','call'])=>new TextEncoder().encode(JSON.stringify({format:'parallel-text-preset',schemaVersion:1,name:'测试',modes,entries}));
test('keeps scoped ordering, roles, disabled state and groups; reports unsupported scopes',()=>{
 const p=readTextPresetPack(raw([make('chat','later',60,'assistant',false),make('meeting','novel',1),make('chat','first',2,'user'),make('call','call',1)]));
 const {preset,omitted}=selectTextPreset(p,'chat');
 assert.deepEqual(omitted,['meeting','call']);
 assert.deepEqual(preset.entries.map(e=>[e.name,e.role,e.enabled,e.group]),[['first','user',true,'tone'],['later','assistant',false,'tone']]);
 assert.deepEqual(readTextPresetPack(textPresetBytes(novelToTextPreset(preset,'chat'))).modes,['chat']);
 assert.throws(()=>selectTextPreset(p,'other' as 'chat'),/没有/);
});
test('rejects undeclared modes and credential metadata, never treats old no-mode files as chat',()=>{
 assert.throws(()=>readTextPresetPack(raw([make('chat','wrong',0)],['meeting'])));
 assert.throws(()=>readTextPresetPack(raw([{...make('chat','private',0),apiKey:'secret'}])));
 assert.throws(()=>readTextPresetPack(new TextEncoder().encode('{"format":"elsewhere-preset","schemaVersion":1}')));
});
test('only explicit ordinary-phone path injects enabled preset entries and retains built-in wire framing',()=>{
 const d=defaults(),r=createRole('sample','','','','');d.roles=[r];
 const at=Date.UTC(2026,1,1);
 const baseline=requestMessages(compileOpeningPrompt(d,r,at));
 const defaultsOnly=compileOpeningPrompt(d,r,at).messages.filter(m=>m.sourceId.startsWith('preset:')).map(m=>m.content);
 d.phoneTextPreset=selectTextPreset(readTextPresetPack(raw([make('chat','CUSTOM_USER',1,'user'),make('chat','CUSTOM_ASSIST',2,'assistant'),make('chat','DISABLED_SENTINEL',3,'system',false)],['chat'])),'chat').preset;
 const custom=requestMessages(compileOpeningPrompt(d,r,at));
 assert.deepEqual(custom.filter(m=>m.content.includes('CUSTOM_')).map(m=>m.role),['user','assistant']);
 assert.ok(!custom.some(m=>m.content.includes('DISABLED_SENTINEL')));
 assert.deepEqual(custom.filter(m=>!m.content.includes('CUSTOM_')),baseline.filter(m=>!defaultsOnly.includes(m.content)));
 assert.ok(!requestMessages(compileNativeConversation(d,r,'chat','', {nowTs:at,openingTask:'other phone activity'})).some(m=>m.content.includes('CUSTOM_')));
});
test('all 200 shared meeting rows fit the native novel format, retain groups and disabled rows, and export without clipping',()=>{
 const rows=Array.from({length:200},(_,i)=>make('meeting','short '+i,i,'assistant',i%2===0,'场景'));
 const pack=readTextPresetPack(raw(rows,['meeting']));
 const {preset}=selectTextPreset(pack,'meeting');
 assert.equal(preset.entries.length,200);
 assert.deepEqual(readTextPresetPack(textPresetBytes(novelToTextPreset(preset))).entries,pack.entries);
 assert.throws(()=>novelToTextPreset({...preset,entries:[{...preset.entries[0],name:'a'.repeat(101)}]}),/无效/);
});
