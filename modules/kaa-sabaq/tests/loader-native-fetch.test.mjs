import test from 'node:test';
import assert from 'node:assert/strict';
import {LessonLoader} from '../engine/loader.mjs';

test('default fetch uses the global receiver, including after retry and concurrent loads',async()=>{
  const original=globalThis.fetch;let calls=0;
  globalThis.fetch=async function(url,options){
    if(this!==globalThis)throw new TypeError('Illegal invocation');
    assert.equal(url,'https://example.org/data/test.json');
    assert.equal(options.redirect,'error');assert.ok(options.signal instanceof AbortSignal);
    calls++;return calls===1?{ok:false,status:503}:{ok:true,json:async()=>({value:42})};
  };
  try{
    const loader=new LessonLoader({base:'https://example.org/data/'});
    await assert.rejects(loader.load('test.json'),/HTTP 503/);
    const [a,b]=await Promise.all([loader.load('test.json'),loader.load('test.json')]);
    assert.deepEqual(a,{value:42});assert.deepEqual(b,a);assert.equal(calls,2);
    assert.deepEqual(await loader.load('test.json'),a);assert.equal(calls,2);
  }finally{globalThis.fetch=original;}
});
