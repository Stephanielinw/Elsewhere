import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole} from './defaults';
import * as M from './priorMemories';
import {authoredMemoryPrompt} from './relationshipStart';
test('manual biography and shared history remain distinct and formal',()=>{
 const r=createRole('一号','','','','');r.priorBiography='曾经在伦敦读书';r.priorRelationship='与当前身份曾在红色书店交谈';
 const text=authoredMemoryPrompt(r,'书店');assert.match(text,/角色个人前史/);assert.match(text,/当前身份/);assert.match(text,/伦敦/);assert.match(text,/红色书店/);
 assert.equal(M.priorMemoryPrompt(createRole('另一个','','','',''),'书店'),'');
});
test('structured import only reads declared biography/shared fields and never future material',()=>{
 assert.deepEqual(M.readPriorDocument(JSON.stringify({format:'elsewhere-prior-memory-v1',biography:'A',shared:'B',future:'秘密'})),{biography:'A',shared:'B'});
 assert.throws(()=>M.readPriorDocument(JSON.stringify({format:'elsewhere-prior-memory-v1',biography:'x'.repeat(12001)})));
 assert.equal(M.readPriorDocument('[]'),null);
});
import {makeNain,defaults,normalizeAndMigrateData} from './defaults';
import {NINE_CREATOR_HISTORY} from './nineHistory';
test('stock Nine has his known biography, not future tragedies or assumed creator relationship',()=>{
 const r=makeNain();assert.match(r.priorBiography!,/三明治/);assert.match(r.priorBiography!,/金博尔/);assert.doesNotMatch(r.priorBiography!,/报仇|尸体|警徽/);
 assert.equal(r.priorRelationship,undefined);assert.match(NINE_CREATOR_HISTORY,/骰子/);
 const d=defaults();delete d.roles[0].priorBiography;assert.equal(normalizeAndMigrateData(d).roles[0].priorBiography,r.priorBiography);
 d.roles[0].priorBiography='';assert.equal(normalizeAndMigrateData(d).roles[0].priorBiography,'');
});
