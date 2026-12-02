import assert from 'node:assert/strict';
import test from 'node:test';
import {defaults} from './defaults';
import {collectReferencedMediaIds} from './media';
import {prepareBackup} from './backup';
import {makePortfolioEntry,portfolioRows,switchPortfolio,withPlayerIdentity} from './portfolio';
import {normalizeStoredWorld,validateStoredWorld,SaveSession} from './storageSession';

test('legacy identity survives lossless atomic projections; independent histories and device settings',()=>{
 const legacy=normalizeStoredWorld(defaults());legacy.user.name='旧身份';
 const oldRole=legacy.roles[0];oldRole.userAlias='旧世界的私密称呼';legacy.user.avatarMediaId='old_avatar';
 legacy.selected=oldRole.id;legacy.draftWorldId='a'.repeat(32);legacy.settings.model='shared-model';
 const entry=makePortfolioEntry({kind:'canon',name:'原作玩家',work:'作品',era:'第一部'});
 const other=switchPortfolio(legacy,entry);
 assert.equal(other.roles.length,0);assert.equal(other.user.name,'原作玩家');
 assert.equal(other.selected,null);assert.notEqual(other.draftWorldId,legacy.draftWorldId);
 assert.strictEqual(other.settings,legacy.settings);
 assert.equal(legacy.roles[0].userAlias,'旧世界的私密称呼');
 assert.equal(portfolioRows(other).length,2);
 assert.match(withPlayerIdentity(other.user).identity,/作品.*第一部/);
 other.settings={...other.settings,model:'updated'};other.user.avatarMediaId='new_avatar';
 // Independently created instance of the same fictional counterpart.
 other.roles.push({...defaults().roles[0],id:'new_role',name:oldRole.name,relationship:'陌生',chats:[],diaries:[],userAlias:'另一世界的称呼'});
 const restored=switchPortfolio(normalizeStoredWorld(validateStoredWorld(JSON.parse(JSON.stringify(other)))),'legacy');
 assert.deepEqual(restored.roles,legacy.roles);
 assert.equal(restored.user.avatarMediaId,'old_avatar');assert.equal(restored.settings.model,'updated');
 assert.equal(restored.selected,null);
 assert.deepEqual(collectReferencedMediaIds(restored).sort(),['new_avatar','old_avatar']);
 const json=JSON.stringify({...restored,_media:[{id:'old_avatar',data:'data:image/png;base64,YQ=='},{id:'new_avatar',data:'data:image/png;base64,Yg=='}]});
 const prepared=prepareBackup(json);
 assert.equal(prepared.attachmentCount,2);assert.equal(prepared.world.portfolio?.inactive.length,1);
 assert.equal(prepared.world.draftWorldId,undefined);
 assert.equal(prepared.world.portfolio?.inactive[0].world.draftWorldId,undefined);
 const fresh=switchPortfolio(prepared.world,entry.id);
 assert.equal(fresh.roles[0].relationship,'陌生');assert.equal(fresh.roles[0].chats.length,0);
 assert.equal(fresh.roles[0].userAlias,'另一世界的称呼');
});

test('invalid projections and colliding role namespaces fail rather than discard archive data',()=>{
 const data=switchPortfolio(defaults(),makePortfolioEntry({kind:'self',name:'另一个我',work:'',era:''}));
 const malformed=JSON.parse(JSON.stringify(data));malformed.portfolio.inactive[0].world.roles='broken';
 assert.throws(()=>validateStoredWorld(malformed));
 const colliding=JSON.parse(JSON.stringify(data));colliding.roles=colliding.portfolio.inactive[0].world.roles;
 assert.throws(()=>validateStoredWorld(colliding));
});

test('confirming the new projection seals the old writer; failures do not seal',()=>{
 let raw:string|null='old',fail=true;
 const store={getItem:()=>raw,setItem:(_key:string,value:string)=>{if(fail)throw Error('quota');raw=value;}};
 const session=new SaveSession(store,{raw,value:{}},()=>true);
 assert.equal(session.writeAndSeal('new'),false);assert.equal(raw,'old');assert.equal(session.current(),true);
 fail=false;assert.equal(session.writeAndSeal('new'),true);assert.equal(raw,'new');
 assert.equal(session.write('late callback'),false);assert.equal(raw,'new');
});
