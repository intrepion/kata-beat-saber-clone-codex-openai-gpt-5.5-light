import assert from 'node:assert/strict';
import {test} from 'node:test';
import {appUrl,nodes} from './dom.mjs';

test('startup reports a missing root before producing a renderer',async()=>{
 const {frames}=nodes({missing:'#app'});
 await assert.rejects(import(appUrl),/Missing #app root/);
 assert.equal(frames.size,0);
 assert.equal(globalThis.fixtureRenderer,undefined);
});
