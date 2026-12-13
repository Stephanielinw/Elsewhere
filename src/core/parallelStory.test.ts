import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRole,defaults} from './defaults';
import {requestMessages} from './conversationPrompt';
import {createBranch,continueBranch,branchConversation,validateBranches,branchProse} from './parallelStory';
const t=Date.now();
const fixture=()=>{
 const d=defaults(),r=createRole('奈恩','','调查员','克制','密歇根',t),other=createRole('其他','','','UNRELATED_OTHER_ROLE','',t);
 r.relationship='灯塔管理员的旧搭档';
 r.chats=[];r.events=[];d.roles=[r,other];
 return {d,r};
};
test('saved opening needs no turns, then one opening and complete continuation pairs',()=>{
 const {d,r}=fixture(),s=createBranch(d,r.id,'夜班','如果我们在灯塔换钥匙',t,'branch-fixture');
 assert.deepEqual(s.turns,[]);
 const started=continueBranch(s,'','开场时外面在下雨。',t+1);
 assert.throws(()=>continueBranch(started,'','不应接受',t+2));
 const next=continueBranch(started,'我把钥匙放在窗台。','他把灯打开。',t+2);
 assert.deepEqual(next.turns.map(x=>x.role),['assistant','user','assistant']);
 assert.doesNotThrow(()=>validateBranches([next]));
 assert.throws(()=>validateBranches([{...next,turns:next.turns.slice(0,-1)}]));
});
test('branch uses selected mainline as background and only current branch as continuation, never mutates state',()=>{
 const {d,r}=fixture();
 const other=createBranch(d,r.id,'别的故事','OTHER_BRANCH_PRIVATE',t,'other-branch');
 const s=continueBranch(createBranch(d,r.id,'夜班','如果我们在灯塔换钥匙',t,'branch-fixture'),'','开场时外面在下雨。',t);
 d.worldTools={rules:[],imprints:[],templates:[],branches:[s,other]};
 r.scene={id:'live-scene',startedAt:t-50,where:'LIVE_MAINLINE_STAGE',messages:[]};
 r.play={id:'ignored-play',world:'PLAY_PRIVATE'} as typeof r.play;
 r.remote={enabled:true,revision:0,events:[]};
 r.freeze={revision:1,frozenAt:t-1000};
 const before=JSON.stringify(d);
 const wire=JSON.stringify(requestMessages(branchConversation(d,r,s,'我把钥匙放在窗台。',t+1)));
 assert.match(wire,/灯塔管理员的旧搭档/);
 assert.match(wire,/开场时外面在下雨/);
 assert.match(wire,/我把钥匙放在窗台/);
 assert.doesNotMatch(wire,/OTHER_BRANCH|UNRELATED_OTHER|LIVE_MAINLINE_STAGE|PLAY_PRIVATE/);
 assert.equal(JSON.stringify(d),before);
});
test('rejects unusable structured replies, keeping only prose',()=>{
 assert.equal(branchProse('{"text":"一段故事"}'),'一段故事');
 assert.throws(()=>branchProse('{"location":"不该成为主线位置"}'));
 assert.throws(()=>branchProse(''));
});
