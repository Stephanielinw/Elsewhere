import test from 'node:test';
import assert from 'node:assert/strict';
import {createRole} from './defaults';
import {remoteOnly,switchRemote,claimRemoteEvent,recordRemoteEvent,remoteContext,validateRemoteState} from './roleRemote';
import {enterFreeze,leaveFreeze} from './roleFreeze';
import {setChatScene} from './chatScheduler';
test('remote mode is scoped, durable and independent of freeze',()=>{
 const r=createRole('A','','','',''),other=createRole('B','','','','');
 assert.equal(switchRemote(r,true,'a',1000),true);assert.equal(remoteOnly(other),false);
 assert.equal(setChatScene(r,1001),false);assert.match(remoteContext(r),/原因尚未确认/);
 const ticket=claimRemoteEvent(r)!;assert.ok(ticket);assert.equal(claimRemoteEvent(r),undefined);
 assert(recordRemoteEvent(r,ticket,'临时工作安排','暂时不能见面'));
 assert.match(remoteContext(r),/临时工作安排/);
 enterFreeze(r,2000);leaveFreeze(r,3000);assert.equal(remoteOnly(r),true);
 const copy=JSON.parse(JSON.stringify(r));validateRemoteState(copy.remote);
 assert(switchRemote(copy,false,'b',4000));assert.equal(remoteOnly(copy),false);
 assert.equal(recordRemoteEvent(copy,ticket,'旧结果','旧消息'),false);validateRemoteState(copy.remote);
});
