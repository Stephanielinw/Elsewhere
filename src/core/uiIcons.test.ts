import test from 'node:test';
import assert from 'node:assert/strict';
import {uiIcon,plainUiLabel} from '../uiIcons';
import {renderNativePromptList} from '../terminalPresetView';
import {builtinPreset,exportElsewherePreset} from './elsewherePreset';
test('legacy and functional UI icons render safe vectors without passing untrusted icon text into HTML',()=>{
 for(const key of ['chat','focus','drama','diary','monitor','presets','terminal','💭','⏳','📅','📍'])assert.match(uiIcon(key),/^<svg[\s>]/);
 assert.ok(!uiIcon('<img src=x onerror=alert(1)>').includes('<img'));assert.ok(!uiIcon('🐾').includes('🐾'));
 assert.equal(plainUiLabel('📌🍎 保留名字 🎭 V6.4X'),'保留名字 V6.4X');
});

test('doodle themes keep original ink, control size and line fallbacks',async()=>{
 const icons=await import('../uiIcons');
 const chat='<svg viewBox="0 0 48 48"><path d="M 2 5 L 8 9"/></svg>';
 icons.installDoodleIcons({chat,plus:'<svg viewBox="0 0 48 48"><script>alert(1)</script></svg>'});
 try{
  assert.equal(icons.normalizeIconTheme('nonsense'),'line');
  const original=icons.uiIcon('chat','app-symbol',true);
  assert.match(original,/viewBox="0 0 24 24"/);
  icons.setUiIconTheme('doodle');
  assert.match(icons.uiIcon('💬','app-symbol',true),/class="app-symbol"[^>]*viewBox="0 0 48 48"[^>]*stroke="currentColor"[^>]*aria-hidden="true"/);
  assert.match(icons.uiIcon('chat'),/d="M 2 5 L 8 9"/);
  for(const key of ['focus','plus'])assert.match(icons.uiIcon(key),/viewBox="0 0 24 24"/);
  icons.setUiIconTheme('doodle-motion');
  assert.match(icons.uiIcon('chat','app-symbol',true),/data-doodle-app/);
  assert.doesNotMatch(icons.uiIcon('chat'),/data-doodle-app|filter=|pathLength=/);
  assert.doesNotMatch(icons.uiIcon('__proto__'),/\[object Object\]/);
 }finally{
  icons.setUiIconTheme('line');
  icons.installDoodleIcons({});
 }
});

test('native editor escapes rule labels without modifying the preset file',()=>{const p={...builtinPreset(),id:'test',entries:[{id:'a',role:'system' as const,name:'<img>',content:'AUTHOR',enabled:true}]};const before=exportElsewherePreset(p);assert.match(renderNativePromptList(p,p,false),/&lt;img&gt;/);assert.deepEqual(exportElsewherePreset(p),before);});
