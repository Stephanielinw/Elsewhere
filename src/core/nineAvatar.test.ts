import test from 'node:test';
import assert from 'node:assert/strict';
import {avatarView, type AvatarOptions} from '../avatarView';
import {createRole, defaults, normalizeAndMigrateData} from './defaults';

const image='/Elsewhere/assets/nine-portrait.jpg';
const options:AvatarOptions={defaultSrc:image};
const render=(role:Parameters<typeof avatarView>[0],extra:AvatarOptions={})=>avatarView(role,'role','avatar',{...options,...extra});
const hasDefault=(html:string)=>html.includes(`src="${image}"`);

test('a fresh built-in Nine shows the portrait rather than the name initial, without storing a media ID',()=>{
 const r=defaults().roles[0],html=render(r);
 assert.ok(hasDefault(html));
 assert.ok(!r.avatarMediaId);
});

test('a pre-existing stock Nine without a custom avatar shows the same portrait after archive normalization',()=>{
 const old=defaults();delete old.roles[0].avatarMediaId;
 assert.ok(hasDefault(render(normalizeAndMigrateData(old).roles[0])));
});

test('a custom media ID, decoded custom URL, and unsaved upload all take precedence over the built-in portrait',()=>{
 const r=defaults().roles[0];r.avatarMediaId='local-custom';
 const pending=render(r);assert.ok(pending.includes('data-media-id="local-custom"'));assert.ok(!hasDefault(pending));
 const hydrated=render(r,{loadedUrl:'blob:custom'});assert.ok(hydrated.includes('src="blob:custom"'));assert.ok(!hasDefault(hydrated));
 const preview=render(r,{previewUrl:'blob:preview'});assert.ok(preview.includes('src="blob:preview"'));assert.ok(!hasDefault(preview));
});

test('removing a custom avatar restores the built-in portrait while a same-name arbitrary role and the user never inherit it',()=>{
 const r=defaults().roles[0];r.avatarMediaId='local-custom';
 assert.ok(hasDefault(render(r,{removed:true})));assert.ok(!render(r,{removed:true}).includes('data-media-id="local-custom"'));
 const namesake=createRole('奈恩','','职业','性格','地点');assert.ok(!hasDefault(render(namesake)));
 assert.ok(!hasDefault(avatarView({name:'奈恩'},'user','avatar',options)));
});
