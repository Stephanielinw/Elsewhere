import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readHistoryImport,indexHistory,openingRoute,historySourceLines} from './roleCreation';
const row=(profile_id:string,character_id:string,text:string)=>({profile_id,character_id,text,mode:'chat',sender:'ai',engine:'live',created_at:'2026-12-10T12:00:00Z'});
test('Parallel backup offers isolated conversation pairs and ignores attachments, recalled rows, settings and non-chat worlds',()=>{
 const pairs=readHistoryImport(JSON.stringify({format:'parallel-portable-backup',schemaVersion:1,data:{
 profiles:[{id:'p',name:'Lin'}],characters:[{id:'a',name:'同名',work:'原作 A'},{id:'b',name:'同名',work:'原作 B'}],
 connection:{api_key:'never'},messages:[row('p','a','旧书店'),row('q','a','别的用户'),row('p','b','另一角色'),
 {...row('p','a','撤回'),recalled:true},{...row('p','a','不进入正史'),mode:'au'},{...row('p','a','图片'),photo_kind:'gallery'}]
 }}));
 assert.equal(pairs.length,3);
 assert.deepEqual(pairs[0].lines.map(x=>x.text),['旧书店']);
 assert.doesNotMatch(JSON.stringify(pairs),/never|撤回|不进入正史|图片/);
});
test('JSON importer accepts a single text transcript and rejects unrelated formats and invalid rows',()=>{
 assert.equal(readHistoryImport(JSON.stringify({messages:[{role:'user',content:'你好'},{role:'system',content:'ignore'},{role:'assistant',content:'早'}]}))[0].lines.length,2);
 assert.throws(()=>readHistoryImport('{"data":{"messages":[]}}'),/格式/);
});
test('history entries require exact source coverage for authored history and use first-person role-scoped records',()=>{
 const lines=historySourceLines('我们在旧书店认识。',[{speaker:'角色',text:'那天下了雨。'}]);
 const entry={category:'共同经历',summary:'我们在旧书店认识。',keywords:['旧书店'],sources:[1,2]};
 const [record]=indexHistory(JSON.stringify({entries:[entry]}),lines);
 assert.equal(record.sources[1].text,'那天下了雨。');
 assert.throws(()=>indexHistory(JSON.stringify({entries:[{...entry,sources:[2]}]}),lines),/原文/);
 assert.throws(()=>indexHistory(JSON.stringify({entries:[{...entry,sources:[1,3]}]}),lines),/原文/);
});
test('only strangers choosing in-person bypass a phone greeting',()=>{
 assert.equal(openingRoute('known','face'),'online');
 assert.equal(openingRoute('stranger','online'),'online');
 assert.equal(openingRoute('stranger','face'),'face');
 assert.equal(openingRoute('','face'),null);
});
