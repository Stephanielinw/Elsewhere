import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNain,createRole} from './defaults';
import {priorMemoryPrompt} from './priorMemories';
import {memoryCards, manualMemoryPrompt, validateMemoryCards} from './memoryCards';
test('stock Nine displays two full distinct originals but does not recall future events or assume current user creator',()=>{
 const r=makeNain(),cards=memoryCards(r,Date.now());
 assert.equal(cards.length,2);
 assert.equal(cards[0].title,'奈恩 · 主线');
 assert.match(cards[0].original,/我的蜜糖，我为你报仇了/);
 assert.match(cards[0].original,/我肯定会看见你。$/);
 assert.match(cards[1].original,/我走进那家咖啡厅/);
 assert.match(cards[1].original,/然后合上了眼。$/);
 const prompt=priorMemoryPrompt(r,'创作者 骰子 约翰',true);
 assert.match(prompt,/红色亚克力六面骰/);
 assert.match(prompt,/创作者是另一位人物/);
 assert.doesNotMatch(prompt,/报仇|尸体|警徽|当前身份是奈恩的创作者/);
 assert.equal(memoryCards(createRole('奈恩','','','',''),Date.now()).length,0);
});
test('a hand-written multiline original survives and exact keyword is recalled only by its role',()=>{
 const r=createRole('甲','','','',''), other=createRole('乙','','','','');
 r.memoryCards=[{id:'m',title:'蓝皮书',keywords:['航路图'],summary:'我们还书。',original:'第一段\n\n第二段：蓝皮书。'}];
 validateMemoryCards(r.memoryCards);
 assert.equal(memoryCards(r,Date.now())[0].original,r.memoryCards[0].original);
 assert.match(manualMemoryPrompt(r,'航路图'),/蓝皮书/);
 assert.equal(manualMemoryPrompt(other,'航路图'),'');
 assert.throws(()=>validateMemoryCards([{...r.memoryCards![0],original:7}]));
});
test('stock Nine retrieves intact known passages but never future-only original prose',()=>{
 const r=makeNain();
 const lunch=priorMemoryPrompt(r,'订书机 三明治');
 assert.match(lunch,/他拿起手中的订书机作势要砸过来/);
 assert.match(lunch,/原作原文/);
 const future=priorMemoryPrompt(r,'警徽 报仇');
 assert.doesNotMatch(future,/扣动了扳机|躺在地上的他|我为你报仇了/);
});
