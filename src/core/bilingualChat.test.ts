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

test('a simulated phone location is a distinct message with a durable original and optional Chinese place name',()=>{
 const d=defaults(),r=createRole('Test','','','','');
 const rows=parseBilingualChat(d,JSON.stringify({bubbles:[{original:'I’m nearby.',zh:'我就在附近。'},{original:'[[LOCATION: Blue Harbor Library]]',zh:'蓝港图书馆'}]}),split);
 const location=bilingualFields(d,rows[1]);
 assert.equal(location.text,'[[LOCATION: Blue Harbor Library]]');
 assert.equal(location.translationZh,'蓝港图书馆');
 assert.equal(location.kind,'chat');
 assert.equal(location.mediaId,undefined);
 r.chats=[{id:'location',at:1,speaker:'char',...location}];d.roles=[r];
 validateStoredWorld(JSON.parse(JSON.stringify(d)));
 assert.equal(parseBilingualChat(d,'[[LOCATION: 校门]]',split)[0].original,'[[LOCATION: 校门]]');
 assert.throws(()=>parseBilingualChat(d,'[[LOCATION: ]]',split),/定位/);
 assert.throws(()=>parseBilingualChat(d,JSON.stringify({bubbles:[{original:'I am at [[LOCATION: somewhere]]',zh:''}]}),split),/定位/);
 assert.throws(()=>parseBilingualChat(d,JSON.stringify({bubbles:[{original:'[[LOCATION: somewhere]]',zh:'[[PHOTO: nope]]'}]}),split),/定位/);
 assert.match(bilingualChatContract,/模拟定位/);
});

test('a fresh multi-bubble opening gets one explicit turn ID',()=>{
 const d=defaults(),r=createRole('合成角色','','馆员','谨慎','旧城');d.roles=[r];r.chats=[];
 const first=applyGeneratedFirstMessage(r,['你好。','还在忙吗？'],100);
 const separate=applyGeneratedFirstMessage(r,['另一次开场。'],1000);
 assert.ok(first[0].replyTurnId);
 assert.equal(first[0].replyTurnId,first[1].replyTurnId);
 assert.notEqual(first[0].replyTurnId,separate[0].replyTurnId);
});
