import test from 'node:test';
import assert from 'node:assert/strict';
import {voiceProvider} from './voiceProvider';
import {parseBilingualChat,bilingualFields} from './bilingualChat';
import {defaults,createRole} from './defaults';
import {editMessage} from './revisions';
const split=(s:string)=>s.split('\n').filter(Boolean);
test('ALIGN-06 simulated voice provider preserves Parallel marker and rejects malformed content',()=>{
 assert.equal(voiceProvider.mode,'simulated');
 assert.equal(voiceProvider.format('（轻声）Hi.\nHow are you?'),'[[VOICE: （轻声）Hi. How are you?]]');
 assert.equal(voiceProvider.parse('[[VOICE: Hi.]]'),'Hi.');
 for(const s of ['', '[[PHOTO: x]]','Hi || Bye','<think>hidden</think>','a'.repeat(2001)])assert.equal(voiceProvider.format(s),'');
});
test('AI simulated voice uses original-only canonical text and bilingual reading aid',()=>{
 const data=defaults(),rows=parseBilingualChat(data,JSON.stringify({bubbles:[{original:'[[VOICE: Hey.]]',zh:'[[VOICE: 嘿。]]'},{original:'[[STICKER: dog-happy]]',zh:''}]}),split);
 const fields=bilingualFields(data,rows[0]);
 assert.equal(fields.text,'[[VOICE: Hey.]]');assert.equal(fields.kind,'chat');assert.equal(fields.translationZh,'嘿。');assert.equal(fields.mediaId,undefined);
 assert.equal(bilingualFields(data,rows[1]).kind,'sticker');
 assert.deepEqual(parseBilingualChat(data,'[[VOICE: Hello.]]\nHi.',split),[{original:'[[VOICE: Hello.]]',zh:''},{original:'Hi.',zh:''}]);
 assert.throws(()=>parseBilingualChat(data,JSON.stringify({bubbles:[{original:'Hi [[VOICE: bye]]',zh:''}]}),split));
});
test('editing a simulated message preserves marker and invalidates prior translation',()=>{
 const r=createRole('A','','','','');r.chats=[{id:'v',speaker:'char',kind:'chat',at:10,text:'[[VOICE: Hey.]]',translationZh:'嘿。',status:'active'}];r.events=[];
 assert.equal(editMessage(r,'chat','v','Hello.',20).ok,true);
 assert.equal(r.chats[0].text,'[[VOICE: Hello.]]');assert.equal(r.chats[0].translationZh,undefined);
});
