import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeApiBase,fetchModelIds} from './modelDiscovery';
test('model discovery normalizes base paths and never puts key in URL or error text',async()=>{
 assert.equal(normalizeApiBase('https://example.test///'),'https://example.test');assert.equal(normalizeApiBase('https://example.test/v1/'),'https://example.test/v1');assert.equal(normalizeApiBase('https://example.test/proxy/chat/completions/'),'https://example.test/proxy');
 assert.throws(()=>normalizeApiBase('https://host/v1?api_key=secret'),/参数/);
 let called=0;const ids=await fetchModelIds('https://example.test','secret',{fetcher:async(input,init)=>{called++;assert.equal(input,'https://example.test/models');assert.equal(init?.method,'GET');assert.equal(new Headers(init?.headers).get('Authorization'),'Bearer secret');return new Response(JSON.stringify({data:[{id:'z'},{id:'a'},{id:'z'}]}))}});assert.deepEqual(ids,['a','z']);assert.equal(called,1);
 await assert.rejects(()=>fetchModelIds('https://example.test','secret',{fetcher:async()=>new Response('secret server detail',{status:401})}),e=>e instanceof Error&&e.message.includes('鉴权')&&!e.message.includes('secret'));
});
