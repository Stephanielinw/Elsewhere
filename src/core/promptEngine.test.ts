import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {compileNativeConversation,compileOpeningPrompt} from './prompt';
import {buildPhoneRegeneration} from './chatBatchPrompt';
import {compileConversationPrompt,requestMessages,promptStructure} from './conversationPrompt';
import {makeNativePreset} from './nativePrompt/nativePreset';
import {createNativeState} from './nativePrompt/preset';

const now=Date.parse('2026-10-30T14:00:00Z');
function fixture(){const data=defaults(),r=createRole('合成甲','','职业','轻快、有主见','场景');data.roles=[r];data.preset=null;r.chats=[];r.events=[];r.diaries=[];r.profile='PRIVATE_ACTOR_CANON';r.canonNotes='CANON_BOUNDARY';r.scene={id:'scene',where:'见面地点',startedAt:now-1000,messages:[]};r.play={id:'play',title:'合成剧',world:'THEATRE_WORLD',user:'戏内访客',char:'戏内守灯人',startedAt:now-1000,messages:[]};return {data,r};}
test('all native conversation modes compile through the shared engine and preserve mode boundaries',()=>{
 for(const mode of ['chat','scene','play','intermission']as const){
  const {data,r}=fixture(),result=compileNativeConversation(data,r,mode,'测试',{nowTs:now});
  assert.equal(result.engine,'conversation-v1');assert.equal(result.status,'request-ready');
  const text=JSON.stringify(requestMessages(result));assert.equal(text.includes('PRIVATE_ACTOR_CANON'),mode!=='play');
  assert.ok(!text.includes('林澈（测试角色）'));assert.ok(!text.includes('<content>'));
 }
});
test('opening and opening regeneration retain the configured world in protected context',()=>{
 const {data,r}=fixture();r.place='OPENING_WORLD_SENTINEL';r.scene=null;r.play=null;
 const opening=compileOpeningPrompt(data,r,now);
 assert.ok(JSON.stringify(requestMessages(opening)).includes('OPENING_WORLD_SENTINEL'));
 assert.ok(requestMessages(opening).every(m=>m.role==='system'));
 r.chats=[{id:'opening',speaker:'char',text:'原开场',at:now-1000}];
 const regenerated=buildPhoneRegeneration(data,r,'opening',now)!;
 assert.ok(JSON.stringify(regenerated.messages).includes('OPENING_WORLD_SENTINEL'));
});
test('saved native entry edits change messages; switching off style never removes protected Canon',()=>{
 const {data,r}=fixture(),profile=createNativeState().profiles.meeting;
 profile.edits={'native.chat.voice':{content:'EDITED_NATIVE_VOICE'}};
 const first=compileNativeConversation(data,r,'chat','测试',{profile,nowTs:now});
 assert.ok(JSON.stringify(requestMessages(first)).includes('EDITED_NATIVE_VOICE'));
 profile.overrides['native.chat.voice']=false;
 const next=JSON.stringify(requestMessages(compileNativeConversation(data,r,'chat','测试',{profile,nowTs:now})));
 assert.ok(!next.includes('EDITED_NATIVE_VOICE'));assert.ok(next.includes('PRIVATE_ACTOR_CANON'));assert.ok(next.includes('CANON_BOUNDARY'));
});
test('language belongs to editable expression rules rather than protected facts',()=>{
 for(const mode of ['chat','scene','play']as const){
  const {data,r}=fixture(),profile=createNativeState().profiles[mode==='play'?'theatre':'meeting'];
  profile.edits={[mode==='chat'?'native.chat.voice':'native-base']:{content:'OUTPUT_IN_ENGLISH_FOR_TEST'}};
  const text=JSON.stringify(requestMessages(compileNativeConversation(data,r,mode,'测试',{nowTs:now,profile})));
  assert.ok(text.includes('OUTPUT_IN_ENGLISH_FOR_TEST'));assert.ok(!text.includes('回复使用自然中文'));assert.ok(!text.includes('使用中文进行自然的沉浸式叙事'));
 }
});
test('native catalog contains editable rules and context slots without fixture Canon',async()=>{
 for(const mode of ['meeting','theatre']as const){const preset=await makeNativePreset(mode);assert.ok(preset.prompts.some(p=>p.identifier==='nativeContext'&&p.marker));assert.ok(preset.prompts.some(p=>p.identifier==='native-base'));assert.ok(!new TextDecoder().decode(preset.raw).includes('旧书店'));}
});
test('request diagnostics expose structure only, never private body, entry names or user text',()=>{
 const {data,r}=fixture();r.preset={name:'PRIVATE_PRESET',prompts:[{name:'PRIVATE_ENTRY',enabled:true,content:'PRIVATE_RULE'}]};r.chats=[{id:'private-id',speaker:'me',text:'PRIVATE_CHAT',at:now}];
 const trace=JSON.stringify(promptStructure(compileNativeConversation(data,r,'chat','测试',{nowTs:now})));
 for(const secret of ['PRIVATE_PRESET','PRIVATE_ENTRY','PRIVATE_RULE','PRIVATE_CHAT','PRIVATE_ACTOR_CANON','private-id'])assert.ok(!trace.includes(secret));
 assert.ok(!trace.includes('旧附加预设'));assert.ok(trace.includes('Puppy'));
});
test('native context excludes future, private, invalid-source and theatre-only facts without changing records',()=>{
 const {data,r}=fixture();r.chats=[{id:'gone',speaker:'char',text:'INVALID_SOURCE',at:now-2000,status:'retracted'}];
 r.events=[{id:'future',kind:'chat',title:'事件',detail:'FUTURE_FACT',at:now+1000},{id:'private',kind:'chat',title:'事件',detail:'PRIVATE_FACT',at:now-1000,knownBy:['someone-else']},{id:'invalid',kind:'chat',title:'事件',detail:'INVALID_SOURCE',at:now-1000,messageId:'gone'},{id:'drama',kind:'drama',title:'事件',detail:'FICTION_NOT_CANON',at:now-1000},{id:'ok',kind:'chat',title:'事件',detail:'PERMITTED_FACT',at:now-1000,knownBy:[r.id]}];
 const before=structuredClone(r),text=JSON.stringify(requestMessages(compileNativeConversation(data,r,'chat','事件',{nowTs:now})));
 for(const value of ['FUTURE_FACT','PRIVATE_FACT','INVALID_SOURCE','FICTION_NOT_CANON'])assert.ok(!text.includes(value));
 assert.ok(text.includes('PERMITTED_FACT'));assert.deepEqual(r,before);
});
