import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,createRole} from './defaults';
import {parseBilingualChat,bilingualFields,bilingualChatContract} from './bilingualChat';
import {applyGeneratedFirstMessage} from './firstMessage';
import {formatMessageContentForModel,editMessage} from './revisions';
import {validateStoredWorld} from './storageSession';

const split=(s:string)=>s.split('\n').filter(Boolean);
test('same-response bilingual bubbles, repeated originals, Chinese and shared stickers',()=>{
 const data=defaults(),rows=parseBilingualChat(data,JSON.stringify({bubbles:[{original:'Well?',zh:'怎么了？'},{original:'Well?',zh:'嗯？'},{original:'你好。',zh:''},{original:'[[STICKER: dog-happy]]',zh:''}]}),split);
 const r=createRole('A','','','','');r.chats=[];r.events=[];data.roles=[r];
 const created=applyGeneratedFirstMessage(r,rows.map(x=>x.original),100,(_s,i)=>bilingualFields(data,rows[i]));
 assert.equal(created[0].translationZh,'怎么了？');assert.equal(created[1].translationZh,'嗯？');
 assert.equal(created[2].translationZh,undefined);assert.equal(created[3].kind,'sticker');assert.equal(created[3].translationZh,undefined);
 assert.equal(formatMessageContentForModel(created[0],'A','B'),'Well?');assert.equal(r.events[0].detail,'Well?');
 assert.equal(JSON.parse(JSON.stringify(data)).roles[0].chats[0].translationZh,'怎么了？');
 validateStoredWorld(JSON.parse(JSON.stringify(data)));
 assert(editMessage(r,'chat',created[0].id,'Hello.',200).ok);assert.equal(created[0].translationZh,undefined);
 assert(bilingualChatContract.includes('同一次'));assert(bilingualChatContract.includes('独立辅助控制块'));
});
test('legacy plain text remains readable and malformed structured responses do not become dialogue',()=>{
 const d=defaults();assert.deepEqual(parseBilingualChat(d,'Hello\n你好',split),[{original:'Hello',zh:''},{original:'你好',zh:''}]);
 assert.throws(()=>parseBilingualChat(d,'{"bubbles":[',split));
 assert.throws(()=>parseBilingualChat(d,JSON.stringify({bubbles:[{original:'Hi'}]}),split));
 assert.throws(()=>parseBilingualChat(d,JSON.stringify({bubbles:[{original:'[[STICKER: missing]]',zh:''}]}),split));
 assert.throws(()=>parseBilingualChat(d,'{"error":"bad"}',split));
 assert.equal(parseBilingualChat(d,JSON.stringify({bubbles:[{original:'Hi',zh:'Hi'}]}),split)[0].zh,'');
});

test('application clock metadata must not become a saved phone bubble',()=>{
 const data=defaults();
 assert.throws(()=>parseBilingualChat(data,JSON.stringify({bubbles:[{original:'【应用消息时间：2026-12-01 10:42】',zh:''}]}),s=>[s]));
 assert.throws(()=>parseBilingualChat(data,'【本轮回复时钟：2026-12-01 10:42】\n你好',s=>[s]));
 const escaped=JSON.stringify({bubbles:[{original:'Hello',zh:'【应用消息时间：2026-12-01 10:42】'}]}).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
 assert.throws(()=>parseBilingualChat(data,escaped,s=>[s]));
});
