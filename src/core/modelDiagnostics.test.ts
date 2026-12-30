import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createModelDiagnostics,modelUsage} from './modelDiagnostics';

const payload={model:'PRIVATE MODEL',messages:[{role:'user',content:'PRIVATE PROMPT'}],max_completion_tokens:300};
const reply={choices:[{message:{role:'assistant',content:'PRIVATE RESPONSE'},finish_reason:'stop'}]};
const unknown={source:'unknown'};
const memoryStorage=()=>{
  const state=new Map<string,string>();
  return {getItem:(key:string)=>state.get(key)??null,setItem:(key:string,value:string)=>void state.set(key,value),removeItem:(key:string)=>void state.delete(key)};
};

test('distinguishes provider counts (including zero), exact derived total and no-usage text estimates',()=>{
  const mixed=modelUsage(payload,{...reply,usage:{prompt_tokens:0}});
  assert.deepEqual(mixed.input,{source:'reported',tokens:0});
  assert.equal(mixed.output.source,'estimated');
  assert.deepEqual(mixed.total,unknown);
  assert.deepEqual(modelUsage(payload,{...reply,usage:{prompt_tokens:12,completion_tokens:3}}).total,{source:'reported',tokens:15});
  assert.deepEqual(modelUsage(payload,{...reply,usage:{total_tokens:99}}).total,{source:'reported',tokens:99});
  const noUsage=modelUsage(payload,reply);
  assert.equal(noUsage.input.source,'estimated');assert.equal(noUsage.output.source,'estimated');assert.equal(noUsage.total.source,'estimated');
  assert.deepEqual(modelUsage(payload,undefined).output,unknown);
});

test('partial and malformed usage never invent totals or assume image billing',()=>{
  const image={messages:[{role:'user',content:[{type:'text',text:'hello'},{type:'image_url',image_url:{url:'data:image/png;base64,PRIVATE'}}]}]};
  const usage=modelUsage(image,{...reply,usage:{prompt_tokens:'10',completion_tokens:4,total_tokens:-2}});
  assert.deepEqual(usage.input,unknown);assert.deepEqual(usage.output,{source:'reported',tokens:4});assert.deepEqual(usage.total,unknown);
  const overflow=modelUsage(payload,{usage:{prompt_tokens:Number.MAX_SAFE_INTEGER,completion_tokens:10}});
  assert.deepEqual(overflow.total,unknown);
});

test('records one bounded safe row from the real response, without a second body reader, and survives reload',async()=>{
  const storage=memoryStorage(),diag=createModelDiagnostics(storage);
  let calls=0;
  const response=new Response(JSON.stringify({...reply,usage:{prompt_tokens:18,completion_tokens:4}}));
  const received=await diag.fetch('chat',payload,undefined,async()=>{calls++;return response;});
  assert.equal(received,response);assert.equal(diag.rows().length,0);
  const body=await diag.json(received);
  assert.deepEqual(body,{...reply,usage:{prompt_tokens:18,completion_tokens:4}});
  assert.equal(response.bodyUsed,true);assert.equal(calls,1);
  const rows=createModelDiagnostics(storage).rows();
  assert.equal(rows.length,1);assert.equal(rows[0].outcome,'received');assert.equal(rows[0].httpStatus,200);
  assert.equal(rows[0].outputLimit,300);assert.equal(rows[0].roleId,null);
  assert.doesNotMatch(JSON.stringify(rows),/PRIVATE/);
  await diag.clear();assert.deepEqual(createModelDiagnostics(storage).rows(),[]);
});

test('records HTTP, transport, invalid JSON and timeout once; late success never changes the timeout row',async()=>{
  const diag=createModelDiagnostics(memoryStorage());
  await diag.fetch('diary',payload,undefined,async()=>new Response('PRIVATE', {status:429}));
  await assert.rejects(diag.fetch('chat',payload,undefined,async()=>{throw Error('PRIVATE URL');}));
  await assert.rejects(diag.json(await diag.fetch('scene',payload,undefined,async()=>new Response('<html>PRIVATE</html>'))));
  const ctl=new AbortController();let replyLate!:(res:Response)=>void;
  const pending=diag.fetch('chat',payload,ctl.signal,()=>new Promise(resolve=>{replyLate=resolve}));
  ctl.abort(new DOMException('PRIVATE','TimeoutError'));
  replyLate(new Response(JSON.stringify(reply)));
  await diag.json(await pending);
  const rows=diag.rows();
  assert.deepEqual(rows.map(r=>r.outcome),['http-error','network-error','invalid-json','timeout']);
  assert.deepEqual(rows[3].usage.output,unknown);
  assert.doesNotMatch(JSON.stringify(rows),/PRIVATE/);
});

test('storage failure cannot change a model result; metadata is bounded',async()=>{
  const disabled={getItem(){throw Error('unavailable')},setItem(){throw Error('unavailable')},removeItem(){throw Error('unavailable')}};
  const diag=createModelDiagnostics(disabled);
  for(let i=0;i<125;i++)await diag.fetch('chat',{},undefined,async()=>new Response(null,{status:429}));
  assert.equal(diag.rows().length,100);
  await diag.json(await diag.fetch('chat',payload,undefined,async()=>new Response(JSON.stringify(reply))));
  assert.equal(diag.rows().at(-1)?.outcome,'received');
});

test('full diagnostics retain exact text and HTTP response details, never credential or encoded photo',async()=>{
  const storage=memoryStorage(),diag=createModelDiagnostics(storage);
  const secret='MY_TEST_SECRET_987654';
  const request={model:'mock-model',messages:[{role:'system',content:'PROMPT 123'},{role:'user',content:'MY MESSAGE '+secret},{role:'user',content:[{type:'image_url',image_url:{url:'data:image/png;base64,PRIVATE_PIXELS'}}]}],temperature:0.7,max_tokens:8192};
  const ctx={endpoint:'https://provider.invalid/v1/chat/completions?api_key='+secret,headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},roleId:'role-A',roleName:'角色甲',profileId:'profile-A',profileName:'用户甲',taskId:'monitor-1'};
  const response=await diag.fetch('life',request,undefined,async()=>new Response(JSON.stringify({error:{message:'rejected '+secret}}),{status:429}),ctx);
  assert.equal(response.status,429);
  await diag.flush();
  const row=diag.rows().at(-1)!;
  assert.equal(row.model,'mock-model');assert.equal(row.character_id,'role-A');assert.equal(row.task_id,'monitor-1');
  assert.equal(row.status,'error');assert.equal(row.http_status,429);assert.match(JSON.stringify(row.raw_response),/rejected/);
  assert.match(JSON.stringify(row.request_payload),/PROMPT 123|MY MESSAGE/);
  assert.doesNotMatch(JSON.stringify(row),/MY_TEST_SECRET_987654|PRIVATE_PIXELS/);
  assert.match(JSON.stringify(row.headers_masked),/REDACTED/);
});

test('successful response, invalid JSON, zero usage and post-validation failure are distinguishable',async()=>{
  const diag=createModelDiagnostics(memoryStorage());
  const context={taskId:'task-life',roleId:'role-A'};
  const body={model:'actual-model',choices:[{message:{role:'assistant',content:'RAW OUTPUT'},finish_reason:'length'}],usage:{prompt_tokens:0,completion_tokens:0,total_tokens:0}};
  await diag.json(await diag.fetch('life',payload,undefined,async()=>new Response(JSON.stringify(body)),context));
  diag.failTask('task-life','生活日程不完整');
  const row=diag.rows().at(-1)!;
  assert.equal(row.raw_content,'RAW OUTPUT');assert.equal(row.finish_reason,'length');assert.equal(row.status,'error');assert.match(String(row.error),/生活日程不完整/);
  assert.notEqual(row.usage.input.source,'reported');
  await assert.rejects(diag.json(await diag.fetch('chat',payload,undefined,async()=>new Response('INVALID RAW'),context)));
  assert.equal(diag.rows().at(-1)?.raw_response,'INVALID RAW');
});

test('detail persistence is separate from old metadata, bounded, reloadable and clearable',async()=>{
 const storage=memoryStorage(),saved=new Map<string,import('./modelDiagnosticStore').StoredDiagnostic>();
 const {boundedDiagnostics}=await import('./modelDiagnosticStore');
 const persistence={load:async()=>structuredClone([...saved.values()]),put:async(row:import('./modelDiagnosticStore').StoredDiagnostic)=>{
  const keep=boundedDiagnostics([...saved.values(),row]);saved.clear();keep.forEach(x=>saved.set(x.id,x));
 },clear:async()=>{saved.clear();}};
 const diag=createModelDiagnostics(storage,persistence);
 await diag.json(await diag.fetch('chat',payload,undefined,async()=>new Response(JSON.stringify(reply)),{roleId:'owner',taskId:'task'}));
 await diag.flush();
 assert.doesNotMatch(storage.getItem('elsewhere-model-diagnostics-v1')||'',/PRIVATE PROMPT|PRIVATE RESPONSE/);
 const reopened=createModelDiagnostics(storage,persistence);await reopened.flush();
 assert.match(JSON.stringify(reopened.rows()[0].request_payload),/PRIVATE PROMPT/);
 assert.match(JSON.stringify(reopened.rows()[0].raw_response),/PRIVATE RESPONSE/);
 assert.equal(reopened.rows()[0].character_id,'owner');
 assert.equal(await reopened.clear(),true);assert.equal(saved.size,0);assert.equal(reopened.rows().length,0);
});
