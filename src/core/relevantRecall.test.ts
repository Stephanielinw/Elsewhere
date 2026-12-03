import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole,defaults} from './defaults';
import {buildNativeContext,compileNativeConversation} from './prompt';
import {requestMessages} from './conversationPrompt';
import {estimateTextTokens} from './contextBudget';
import {scopedRecallQuery} from './relevantRecall';
import type {ChatMessage,RoleData} from './types';
import {makePortfolioEntry,switchPortfolio} from './portfolio';

const day=86400000,at=Date.UTC(2026,3,12,20);
function make(){
 const data=defaults(),r=createRole('角色','','','','');r.id='fixture-role';r.chats=[];r.events=[];r.diaries=[];
 const dates=[Date.UTC(2026,0,9,20),Date.UTC(2026,1,18,20),Date.UTC(2026,2,20,20)];
 const archived=(i:number,id:string,where:string,text:string)=>{
  const date=dates[i];return {id,where,startedAt:date,endedAt:date+9000,messages:[
   {id:id+'-anchor',at:date+1,speaker:'char' as const,text},
   {id:id+'-private',at:date+2,speaker:'me' as const,text:'我心里想：私密哨兵PRIVATE_'+id},
   ...[3,4,5,6,7].map(n=>({id:id+'-f'+n,at:date+n,speaker:'char' as const,text:'普通话题。'.repeat(120)})),
  ]};
 };
 r.meetings=[
  archived(0,'tower','旧灯塔','塔底修灯的那次，灯芯进水了。FIRST_RECALL_ANCHOR'),
  archived(1,'pier','旧码头','船边修灯的那次，换了玻璃罩。SECOND_RECALL_ANCHOR'),
  archived(2,'noise','山丘','你记得那次见面吗？当时正聊全然无关的事。NOISE_MEMO'),
 ];
 r.plays=[{id:'fake',title:'修灯戏剧',world:'',user:'',char:'',startedAt:at-20*day,endedAt:at-20*day+8000,messages:[{id:'unreal',at:at-20*day+1,speaker:'char',text:'修灯是虚构的。THEATRE_RECALL_SENTINEL'}]}];
 data.roles=[r];return {data,r};
}
const ask=(data:ReturnType<typeof make>['data'],r:RoleData,input:string)=>requestMessages(compileNativeConversation(data,r,'chat',input,{nowTs:at})).map(m=>m.content).join('\n');
test('actual wire suppresses irrelevant old episodes; the two plausible episodes carry distinct dates/source anchors and uncertainty',()=>{
 const {data,r}=make();
 const none=ask(data,r,'早上好，吃什么？');assert.doesNotMatch(none,/FIRST_RECALL|SECOND_RECALL|NOISE_MEMO|THEATRE_RECALL/);
 const text=ask(data,r,'你还记得那次修灯吗？');
 assert.match(text,/Scene=tower · 2026-01-09/);assert.match(text,/Scene=pier · 2026-02-18/);
 assert.match(text,/FIRST_RECALL_ANCHOR/);assert.match(text,/SECOND_RECALL_ANCHOR/);
 assert.doesNotMatch(text,/NOISE_MEMO|THEATRE_RECALL|PRIVATE_/);assert.match(text,/不要合并|不能合并/);
 assert.ok(estimateTextTokens(text)<2400);
});
test('stored user detail selects the matching scene after JSON reload; bare yes or assistant guess does not',()=>{
 const {data,r}=make();
 const save=(role:RoleData,text:string,speaker:ChatMessage['speaker'])=>role.chats.push({id:'phone-'+role.chats.length,speaker,text,at:at-60000+role.chats.length});
 save(r,'你还记得那次修灯吗？','me');
 save(r,'是旧灯塔那次，还是旧码头那次？我瞎猜是码头。','char');
 const pending=ask(data,r,'对，那次后来怎样了？');
 assert.match(pending,/FIRST_RECALL_ANCHOR/);assert.match(pending,/SECOND_RECALL_ANCHOR/);
 const unanchoredOrdinal=ask(data,r,'第二个。');
 assert.doesNotMatch(unanchoredOrdinal,/FIRST_RECALL_ANCHOR|SECOND_RECALL_ANCHOR/);
 save(r,'是旧灯塔那次。','me');
 const stable=JSON.stringify(data),reopen=JSON.parse(stable);
 const resolved=ask(reopen,reopen.roles[0],'那次后来怎样了？');
 assert.match(resolved,/FIRST_RECALL_ANCHOR/); assert.doesNotMatch(resolved,/Scene=pier|SECOND_RECALL_ANCHOR|NOISE_MEMO/);
 assert.equal(JSON.stringify(reopen),stable);
 assert.doesNotMatch(ask(data,r,'早上好，吃什么？'),/FIRST_RECALL|SECOND_RECALL|NOISE_MEMO/);
});
test('a user-supplied date distinguishes genuinely similar archived originals',()=>{
 const {data,r}=make();
 const text=ask(data,r,'你记得二月十八日那次修灯吗？');
 assert.match(text,/Scene=pier/);assert.doesNotMatch(text,/Scene=tower|Scene=noise/);
});
test('unselected event bodies are neither compiler facts nor present on the actual wire',()=>{
 const {data,r}=make();
 for(let i=0;i<14;i++)r.events.push({id:'old-'+i,kind:'scene',title:'历史记录',detail:('隐秘无关正文 OLD_RAW_'+i+'。').repeat(150),source:'source-'+i,knownBy:[r.id],at:at-40*day+i});
 const text=ask(data,r,'你记得那次吗？');
 assert.doesNotMatch(text,/OLD_RAW_|NOISE_MEMO/);
 const c=buildNativeContext(data,r,'chat','你记得那次吗？',{nowTs:at});
 assert.ok(!c.facts.some(f=>f.id.startsWith('old-')));
 assert.equal(c.native?.memoryTrace?.filter(t=>t.id.startsWith('old-')).length,14);
});
test('active role, portfolio and theatre only see their own warranted sources',()=>{
 const {data,r}=make();
 const other=createRole('另一个角色','','','','');other.id='other';other.chats=[];other.events=[];other.meetings=[];data.roles.push(other);
 assert.doesNotMatch(ask(data,other,'那次修灯呢？'),/FIRST_RECALL|SECOND_RECALL|THEATRE_RECALL/);
 const world=makePortfolioEntry({kind:'self',name:'另一份身份',work:'',era:''});world.world.roles=[other];
 const alternate=switchPortfolio(data,world);
 assert.doesNotMatch(ask(alternate,other,'那次修灯呢？'),/FIRST_RECALL|SECOND_RECALL|THEATRE_RECALL/);
 r.play={id:'current',title:'当前戏剧',world:'新剧本',user:'用户',char:'角色',startedAt:at-10,messages:[]};
 const stage=requestMessages(compileNativeConversation(data,r,'play','那次修灯呢？',{nowTs:at})).map(m=>m.content).join('\n');
 assert.doesNotMatch(stage,/FIRST_RECALL|SECOND_RECALL|THEATRE_RECALL/);
});
test('a negated detail is not positive evidence for the named episode',()=>{
 const {data,r}=make();
 r.chats.push({id:'past-question',speaker:'me',text:'你还记得那次修灯吗？',at:at-10000});
 const text=ask(data,r,'不是旧码头那次。');
 assert.doesNotMatch(text,/Scene=pier|SECOND_RECALL_ANCHOR/);
 assert.match(text,/修灯/);
 assert.match(text,/未证实的细节不是事实/);
});
test('expired or withheld role-specific confirmation cannot disambiguate',()=>{
 const {data,r}=make();
 r.chats.push({id:'past-question',speaker:'me',text:'你还记得那次修灯吗？',at:at-10000},
   {id:'private-confirmation',speaker:'me',text:'是旧码头那次。',at:at-9000,revisionCount:0});
 r.events.push({id:'concealed',kind:'chat',title:'不可见',detail:'是旧码头那次。',at:at-9000,messageId:'private-confirmation',sourceRevision:0,knownBy:['user']});
 const text=ask(data,r,'那次后来怎样了？');
 assert.match(text,/FIRST_RECALL_ANCHOR/);assert.match(text,/SECOND_RECALL_ANCHOR/);
 assert.doesNotMatch(text,/是旧码头那次/);
});
test('a later saved rejection supersedes the older selection on a subsequent vague reference',()=>{
 const {data,r}=make();
 const conversation=['你还记得那次修灯吗？','是旧码头那次。','不是旧码头那次。'];
 r.chats=conversation.map((text,i)=>({id:'cue-'+i,speaker:'me',text,at:at-12000+i}));
 const text=ask(data,r,'那次后来怎样了？');
 assert.doesNotMatch(text,/Scene=pier|SECOND_RECALL_ANCHOR/);
 assert.match(text,/FIRST_RECALL_ANCHOR/);
 assert.match(text,/未证实的细节不是事实/);
});

test('a date in a normal invitation does not restrict the memory corpus to that date',()=>{
 const {data,r}=make();
 const recent=r.meetings?.find(s=>s.id==='pier');
 assert.ok(recent);
 recent.startedAt=at-4*60000;
 recent.endedAt=at-3*60000;
 for(const [i,m] of recent.messages.entries())m.at=recent.startedAt+1000+i;
 const question='12月7日我们去吃饭吧';
 const selection=scopedRecallQuery(question,[],new Set());
 assert.equal(selection.explicit,false);
 assert.equal(selection.date,undefined,'future scheduling dates are not historical selectors');
 const wire=ask(data,r,question);
 assert.match(wire,/Scene=pier/,'normal recent-meeting carryover is preserved');
 assert.doesNotMatch(wire,/Scene=tower/);
});
test('a full first-person negation is not a saved confirmation',()=>{
 const {data,r}=make();
 r.chats=['你还记得那次修灯吗？','我说的是旧码头那次。','我说的不是旧码头那次。']
  .map((text,i)=>({id:'full-neg-'+i,speaker:'me',text,at:at-12000+i}));
 const wire=ask(data,r,'那次后来怎样了？');
 assert.doesNotMatch(wire,/Scene=pier|SECOND_RECALL_ANCHOR/);
 assert.match(wire,/FIRST_RECALL_ANCHOR/);
});
