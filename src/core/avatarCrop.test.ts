import test from 'node:test';
import assert from 'node:assert/strict';
import {avatarCropLayout, normalizeAvatarCrop} from './avatarCrop';
import {avatarView} from '../avatarView';

test('avatar crop limits dragging to positions that keep the square filled',()=>{
 const crop=normalizeAvatarCrop({aspect:2,zoom:1.5,x:10,y:-10});
 assert.deepEqual(crop,{aspect:2,zoom:1.5,x:1,y:-.25});
 assert.deepEqual(avatarCropLayout(crop),{width:300,height:150,left:150,top:25});
 assert.equal(normalizeAvatarCrop({aspect:0,zoom:3}),undefined);
 assert.equal(normalizeAvatarCrop({aspect:2,zoom:'style',x:0,y:0}),undefined);
});

test('avatar crop clipping leaves the frame outside the photo mask',()=>{
 const html=avatarView({name:'A',avatarMediaId:'photo',frameId:'preset_frame_001',avatarCrop:{aspect:2,zoom:1,x:0,y:0}},'role','avatar');
 assert.match(html,/<span class="avatar-crop-mask"><img class="avatar-img avatar-img-cropped"[^>]*><\/span><img class="avatar-frame"/);
 assert.doesNotMatch(avatarView({name:'A',avatarMediaId:'photo'},'role','avatar'),/avatar-crop-mask/);
});
