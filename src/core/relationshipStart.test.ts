import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {archiveEntries, authoredMemoryEntries, authoredMemoryPrompt, applyNewRelationship, firstMeetingContext, needsFirstOpening} from './relationshipStart';
import {buildMessagesForModel, compileOpeningPrompt} from './prompt';
import {requestMessages} from './conversationPrompt';
const at=Date.now();
const fixture=()=>createRole('旅行者','','摄影师','安静','海港',at);
test('author entries are canonical and searchable, never bleed into another role',()=>{
  const data=defaults(),r=fixture(),other=fixture();
  r.authoredMemories=authoredMemoryEntries('  我们是老朋友。\n\n前年一起看鲸鱼。\n我们是老朋友。');
  assert.deepEqual(r.authoredMemories,['我们是老朋友。','前年一起看鲸鱼。']);
  assert.match(authoredMemoryPrompt(r,'鲸鱼'),/正式/);
  assert.deepEqual(archiveEntries(r,at,'鲸鱼').map(x=>x.text),['前年一起看鲸鱼。']);
  assert.match(requestMessages(compileOpeningPrompt(data,r,at)).map(x=>x.content).join('\n'),/我们是老朋友/);
  assert.doesNotMatch(buildMessagesForModel(data,other,'chat','鲸鱼').map(x=>x.content).join('\n'),/前年一起看鲸鱼/);
});
test('automatic archive only cites available shared originals, never promotes role guesses or withdrawn material',()=>{
  const r=fixture();
  r.chats=[
    {id:'good',speaker:'me',text:'我看到海港的鲸鱼。',at:at-10},
    {id:'guess',speaker:'char',text:'我猜鲸鱼上个月来过。',at:at-9},
    {id:'no',speaker:'me',text:'鲸鱼这句已撤回',at:at-8,status:'retracted'},
    {id:'private',speaker:'me',text:'鲸鱼私密原文',at:at-7},
  ];
  r.events=[{id:'restrict',messageId:'private',title:'私有',detail:'鲸鱼私密原文',at:at-7,kind:'chat',knownBy:['user']}];
  assert.deepEqual(archiveEntries(r,at,'鲸鱼').map(x=>x.text),['我看到海港的鲸鱼。']);
});
test('first encounters skip phone, preserve the user opening verbatim, and give AI the first-meeting boundary',()=>{
  const r=fixture(),data=defaults(),opening='  海港的钟敲了两声。\n我把相机放下。  ';
  applyNewRelationship(r,{kind:'first',author:'user',opening},at,'s');
  assert.equal(r.firstMessageState,undefined);
  assert.deepEqual(r.chats,[]);
  assert.equal(r.scene?.messages[0].text,opening);
  assert.match(firstMeetingContext(r.scene!,at),/海港的钟/);
  assert.equal(needsFirstOpening(r.scene!,at),false);
  const ai=fixture();
  applyNewRelationship(ai,{kind:'first',author:'ai',opening:'在渡轮口遇见'},at,'t');
  assert.equal(needsFirstOpening(ai.scene!,at),true);
  assert.match(buildMessagesForModel(data,ai,'scene','',{nowTs:at}).map(x=>x.content).join('\n'),/初次见面/);
  ai.scene!.messages.push({id:'first',speaker:'char',text:'你好。',at});
  assert.equal(needsFirstOpening(ai.scene!,at),false);
  const known=fixture();known.chats=[];known.relationship='';
  applyNewRelationship(known,{kind:'known',author:'user',opening:''},at,'unused');
  assert.equal(known.scene,null);assert.match(known.relationship,/已经认识/);
});
