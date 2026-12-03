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
  diag.clear();assert.deepEqual(createModelDiagnostics(storage).rows(),[]);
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
