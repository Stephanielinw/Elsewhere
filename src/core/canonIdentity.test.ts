import test from 'node:test';
import assert from 'node:assert/strict';
import {canonIdentityMessages,normalizeCanonInput,readCanonIdentityResult,roleCanonBoundary,sameCanonScope} from './canonIdentity';
import {createRole,defaults,normalizeAndMigrateData} from './defaults';
import {compileOpeningPrompt,compileNativeConversation,buildNativeContext} from './prompt';
import {buildFirstMessagePrompt} from './firstMessage';
import {buildCharacterDiaryPrompt,toLocalDateKey} from './diary';
import {prepareLifeTask,type LifeTask} from './autonomousLife';
import {requestMessages} from './conversationPrompt';
const at=Date.parse('2026-12-02T12:00:00Z'),identity={name:' 张三  ',work:'样例原作',era:'第一季第2集结束'};
test('canon needs a name, original work and exact selected story version',()=>{
 const a=normalizeCanonInput(identity)!;
 assert.deepEqual(a,{name:'张三',work:'样例原作',era:'第一季第2集结束'});
 for(const k of ['name','work','era'])assert.equal(normalizeCanonInput({...identity,[k]:''}),null);
 const wire=JSON.stringify(canonIdentityMessages(a));
 assert.match(wire,/不编造/);assert.match(wire,/第一季第2集结束/);assert.doesNotMatch(wire,/startingRelationship/);
});
test('invalid or low-confidence output cannot silently choose a model match',()=>{
 const a={name:'张三',work:'样例原作',era:'第一季第2集结束'};
 const b={name:'张三',work:'改编版',era:'第一季第2集'};
 assert.equal(sameCanonScope(a,{...a,work:'【样例原作】',era:'第一季，第2集结束'}),true);
 assert.equal(sameCanonScope(a,{...a,name:'另一个角色'}),false);
 assert.equal(sameCanonScope({...a,name:'Ｒobin'},{...a,name:'robin'}),true);
 assert.equal(sameCanonScope(a,b),false);assert.equal(sameCanonScope(a,{...a,era:'第一季第3集结束'}),false);
 assert.deepEqual(readCanonIdentityResult(JSON.stringify({status:'matched',confidence:'high',candidates:[a]})),{kind:'match',identity:{...a,source:'model'}});
 assert.equal(readCanonIdentityResult(JSON.stringify({status:'matched',confidence:'low',candidates:[a]})).kind,'choices');
 assert.equal(readCanonIdentityResult(JSON.stringify({status:'matched',confidence:'high',candidates:[a,b]})).kind,'choices');
 assert.equal(readCanonIdentityResult(JSON.stringify({status:'ambiguous',candidates:[a,b]})).kind,'choices');
 assert.equal(readCanonIdentityResult(JSON.stringify({status:'no_match',candidates:[a]})).kind,'none');
 assert.equal(readCanonIdentityResult(JSON.stringify({status:'matched',confidence:'high',candidates:[{...a,era:''}]})).kind,'none');
 assert.equal(readCanonIdentityResult('Here is a story.').kind,'none');
});
test('structured version restored and honored by opening, phone, face-to-face, diary and independent life',()=>{
 const d=defaults(),r=createRole('张三','','','克制','旧城',at);
 r.canonIdentity={name:'张三',work:'样例原作',era:'第一季第2集结束',source:'manual'};
 r.canonNotes='作者指定的边界';r.relationship='刚刚建立联系';d.roles=[r];d.selected=r.id;
 const restored=normalizeAndMigrateData(JSON.parse(JSON.stringify(d))).roles[0];
 assert.deepEqual(restored.canonIdentity,r.canonIdentity);
 assert.match(roleCanonBoundary(r),/角色只知道在该节点之前/);
 const task:LifeTask={id:'life:'+encodeURIComponent(r.id)+':'+toLocalDateKey(at),roleId:r.id,dateKey:toLocalDateKey(at),status:'attempted',at,from:at-5000,to:at};
 for(const wire of [
  buildFirstMessagePrompt(r,d.user,'12:00'),
  requestMessages(compileOpeningPrompt(d,r,at)),
  requestMessages(compileNativeConversation(d,r,'chat','你好',{nowTs:at})),
  buildNativeContext(d,r,'scene','',{nowTs:at}),buildCharacterDiaryPrompt(r,d.user,toLocalDateKey(at)).messages,
  prepareLifeTask(r,d.user,task).messages,
 ]){assert.match(JSON.stringify(wire),/样例原作/);assert.match(JSON.stringify(wire),/第一季第2集结束/);assert.match(JSON.stringify(wire),/作者指定的边界/);}
 assert.equal(roleCanonBoundary({canonNotes:'原角色过去'}),'原角色过去');
});
