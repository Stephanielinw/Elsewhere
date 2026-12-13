const assert=require('node:assert/strict');
const {chromium,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const url=process.env.TEST_URL||pathToFileURL(process.cwd()+'/public/Elsewhere_Phase1_Standalone.html').href;
const endpoint='https://world-tools.invalid/v1',at=Date.parse('2026-11-30T22:00:00Z'),key='elsewhere-v01';
async function wait(f,label){
 const until=Date.now()+9000;
 while(Date.now()<until){if(await f())return;await new Promise(r=>setTimeout(r,30));}
 throw Error('Timed out: '+label);
}
(async()=>{
 const {defaults,createRole}=await import('../src/core/defaults.ts');
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:undefined);
 const ctx=await browser.newContext({...devices['iPhone 13'],ignoreHTTPSErrors:true,serviceWorkers:'block',timezoneId:'America/Los_Angeles'});
 try{
  const p=await ctx.newPage(),errors=[],posts=[];p.setDefaultTimeout(10000);let seed=true,storyAttempts=0;
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await ctx.route('**/*',async route=>{
   const req=route.request(),dest=req.url();
   if(seed&&req.isNavigationRequest()){seed=false;return route.fulfill({contentType:'text/html',body:'<!doctype html><title>seed</title>'});}
   if(dest===endpoint+'/chat/completions'){
    const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'*'};
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
    assert.equal(req.method(),'POST');
    const body=req.postDataJSON(),prompt=body.messages.map(x=>x.content).join('\n');posts.push(prompt);
    let content;
    if(prompt.includes('分支名称')){
     if(++storyAttempts===1)return route.fulfill({status:503,headers,json:{error:{message:'SYNTHETIC_TEMPORARY_FAILURE'}}});
     content=storyAttempts===2?'假设中的旧码头下起碎银一样的雨。':'屋里的灯亮了。';
    }else{
     content=JSON.stringify({bubbles:[{original:'这是普通回复 '+posts.length,zh:''}]});
     const bound=prompt.match(/<elsewhere_private_state>(\{"requestId":[^<]+\})<\/elsewhere_private_state>。每条/);
     if(bound){const aux=JSON.parse(bound[1]);aux.imprint_reactions[0].text='我觉得这像值夜班后的一场梦。';content+='\n<elsewhere_private_state>'+JSON.stringify(aux)+'</elsewhere_private_state>';}
    }
    return route.fulfill({headers,json:{choices:[{message:{role:'assistant',content},finish_reason:'stop'}]}});
   }
   if(req.method()==='GET'&&(new URL(dest).protocol==='file:'||new URL(dest).origin===new URL(url).origin))return route.continue();
   return route.abort();
  });
  const world=defaults(),one=createRole('甲角色','','馆员','谨慎','虚构港口'),two=createRole('乙角色','','厨师','安静','虚构港口');
  for(const [i,r] of [one,two].entries()){
   r.id='fixture-'+i;r.events=[];r.diaries=[];r.diaryMode='off';r.diaryTasks=[];r.lifeAt=at;
   r.chats=[{id:'prior-'+i,speaker:'char',kind:'chat',text:'旧港口的生活 '+i,at:at-1000,status:'active'}];
   r.firstMessageState={status:'ready',updatedAt:at};r.chatTiming={version:1,focused:true,generation:0,pending:[],quietUntil:0};
  }
  one.relationship='灯塔管理员的旧搭档';two.relationship='DISTINCT_OTHER_ROLE_PRIVATE';
  world.roles=[one,two];world.selected=null;
  world.settings={...world.settings,mode:'api',endpoint,model:'mock',autonomousLife:false,proactiveMode:'off'};
  await p.clock.install({time:at-60000});await p.clock.pauseAt(at);
  await p.goto(url);
  await p.evaluate(({key,world,endpoint})=>{localStorage.setItem(key,JSON.stringify(world));localStorage.setItem('elsewhere-device-api-key-v1',JSON.stringify({endpoint,key:'WORLD_TEST_ONLY'}));},{key,world,endpoint});
  const enter=async()=>{await p.locator('#app[data-storage-state=ready]').waitFor();await p.locator('[data-action=enter][data-id=fixture-0]').click();};
  const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const open=async()=>{await p.locator('[data-home-page="1"]').click();await p.locator('.home-apps [data-view=worldtools]').click();};
  const tab=name=>p.locator('[data-world-tab='+name+']').click();
  const add=async(f,title,body)=>{const form=p.locator('#'+f);await form.locator('[name=title]').fill(title);await form.locator('[name=text]').fill(body);await form.locator('button[type=submit]').click();};
  await p.reload();await enter();await open();
  await add('world-rule-form','两个月亮','天空出现虚构的玻璃月亮。');
  assert.equal((await saved()).worldTools.rules[0].active,false);
  await p.locator('[data-action=world-toggle]').click();
  assert.equal((await saved()).worldTools.rules[0].active,true);
  await tab('memories');
  await add('world-memory-form','紫雨草稿','灯塔里下着紫色的雨。');
  assert.equal((await saved()).worldTools.imprints.length,0);
  await p.getByText('选择注入角色',{exact:true}).click();
  await p.getByRole('checkbox',{name:'甲角色'}).check();
  await p.getByRole('button',{name:'确认注入'}).click();
  assert.equal((await saved()).worldTools.imprints[0].roleId,one.id);
  assert.equal(posts.length,0,'draft, toggle and injection are local and silent');
  assert.deepEqual(await p.getByRole('checkbox',{name:'甲角色'}).count(),0);
  assert.equal(await p.getByRole('checkbox',{name:'乙角色'}).count(),1);
  await tab('story');
  await p.locator('[data-action=world-story-new]').click();
  const story=p.locator('#world-story-form');
  await story.locator('[name=name]').fill('渡口的另一夜');
  await story.locator('[name=roleId]').selectOption(one.id);
  await story.locator('[name=premise]').fill('如果灯塔管理员和我在旧码头交换过钥匙。');
  await story.getByRole('button',{name:'保存开头'}).click();
  assert.equal(posts.length,0,'saving opening does not dispatch');
  await p.locator('[data-action=world-story-open]').click();
  const before=await saved();
  await p.getByRole('button',{name:'开始故事',exact:true}).click();
  await wait(()=>posts.length===1,'single story attempt');
  await p.getByRole('alert').waitFor();
  assert.deepEqual(await saved(),before,'failed story does not alter archive or mainline');
  assert.match(posts[0],/灯塔管理员的旧搭档/);
  assert.doesNotMatch(posts[0],/DISTINCT_OTHER_ROLE_PRIVATE|玻璃月亮|紫色的雨/);
  await p.getByRole('button',{name:'一键重试',exact:true}).click();
  await p.getByText('假设中的旧码头下起碎银一样的雨。',{exact:true}).waitFor();
  await p.locator('#world-story-next').fill('我把灯挂在门边。');
  await p.getByRole('button',{name:'发送续写',exact:true}).click();
  await p.getByText('屋里的灯亮了。',{exact:true}).waitFor();
  assert.match(posts[2],/下起碎银一样的雨/);
  assert.match(posts[2],/我把灯挂在门边/);
  const after=await saved(),branch=after.worldTools.branches[0];
  assert.deepEqual(branch.turns.map(t=>t.role),['assistant','user','assistant']);
  assert.deepEqual(after.roles,before.roles,'branch writes never touch mainline role state');
  assert.deepEqual(after.worldTools.imprints,before.worldTools.imprints);
  await p.reload();await enter();await open();await tab('story');
  await p.locator('[data-action=world-story-open]').click();
  await p.getByText('屋里的灯亮了。',{exact:true}).waitFor();
  assert.equal(posts.length,3,'reopening saved fiction does not dispatch');
  await p.locator('.top [data-view=home]').click();
  await p.locator('.dock [data-view=chat]').click();
  const send=async(value,postsCount)=>{
   await p.locator('#message-input').fill(value);
   await p.locator('#message-form .send-btn').click();
   await p.clock.fastForward(122000);
   await wait(()=>posts.length===postsCount,'ordinary chat POST');
   await wait(async()=>(await saved()).roles[0].chats.some(x=>x.text==='这是普通回复 '+postsCount),'ordinary reply saved');
  };
  await send('你今天过得怎么样？',4);
  assert.match(posts[3],/虚构的玻璃月亮/);
  assert.match(posts[3],/灯塔里下着紫色的雨/);
  const first=await saved();
  assert.equal(first.worldTools.imprints[0].seen.text,'我觉得这像值夜班后的一场梦。');
  assert.doesNotMatch(JSON.stringify(first.roles),/elsewhere_private_state|紫色的雨|值夜班后的一场梦|碎银一样的雨/);
  await p.locator('.chat-back').click();
  await open();await p.getByRole('button',{name:'返回故事列表'}).click();await tab('rules');await p.locator('[data-action=world-toggle]').click();
  await p.locator('.top [data-view=home]').click();await p.locator('.dock [data-view=chat]').click();
  await send('晚饭吃了吗？',5);
  assert.doesNotMatch(posts[4],/虚构的玻璃月亮|灯塔里下着紫色的雨|我把灯挂在门边|屋里的灯亮了/);
  assert.equal((await saved()).roles[1].chats.length,1);
  await p.locator('.chat-back').click();await open();await tab('story');
  await p.locator('[data-action=world-story-open]').click();
  if(process.env.WORLD_VIEW_SCREENSHOT)await p.screenshot({path:process.env.WORLD_VIEW_SCREENSHOT});
  const final=await saved();
  await p.getByRole('button',{name:'删除故事',exact:true}).click();
  assert.deepEqual((await saved()).worldTools.branches,[]);
  assert.deepEqual((await saved()).roles,final.roles,'delete only removes the isolated branch');

  assert.deepEqual(errors,[]);
  console.log('PASS mobile world rules, silent recipient, persistent source-isolated branch with continuation & fail/retry | POST='+posts.length);
  console.log(JSON.stringify({passed:1,posts:posts.length,failures:0}));
 }finally{await ctx.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
