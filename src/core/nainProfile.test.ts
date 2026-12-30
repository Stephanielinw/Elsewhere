import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from './defaults';
import {buildFirstMessagePrompt} from './firstMessage';
import {compileNovelConversation} from './prompt';
import {requestMessages} from './conversationPrompt';
import {createNativeState} from './nativePrompt/preset';
import {nativePreset} from './nativePrompt/nativePreset';

test('fresh Nine keeps his own canon without giving a new user the creator’s relationship',()=>{
  const data=defaults(), nine=data.roles[0];
  data.user.name='新旅伴';
  assert.equal(nine.userAlias,undefined);
  assert.deepEqual(nine.chats,[]);
  assert.match(nine.profile,/奈恩（Nine）/);
  assert.match(nine.profile,/009.*不共享/);
  assert.match(nine.profile,/三明治/);
  assert.match(nine.profile,/约翰是你的恋人/);
  assert.doesNotMatch(JSON.stringify(nine),/约翰的死亡|红色亚克力|猫舍|Nain/);
  const now=Date.now();
  nine.scene={id:'first-scene',where:'车站',startedAt:now-1000,messages:[{id:'user-a',speaker:'me',text:'你好。',at:now-500}]};
  const phone=buildFirstMessagePrompt(nine,data.user,'10:00');
  const meeting=requestMessages(compileNovelConversation(data,nine,'scene','你好。',{preset:nativePreset('meeting'),profile:createNativeState().profiles.meeting,nowTs:now}));
  for(const messages of [phone,meeting]){
    const prompt=messages.map(m=>m.content).join('\n');
    assert.match(prompt,/约翰是你的恋人/);
    assert.match(prompt,/创作者是另一位人物，并不等于当前用户/);
    assert.match(prompt,/红色亚克力六面骰/);
    assert.doesNotMatch(prompt,/当前身份是奈恩的创作者|约翰的死亡|我的蜜糖，我为你报仇了/);
  }
});
