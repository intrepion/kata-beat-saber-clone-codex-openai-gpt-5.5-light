import assert from 'node:assert/strict';
import {test} from 'node:test';
import {appUrl,nodes} from './dom.mjs';

test('startup reports a missing control before producing a renderer',async()=>{
 const {frames}=nodes({missing:'.game-shell'});
 await assert.rejects(import(appUrl),/Missing game UI/);
 assert.equal(frames.size,0);
 assert.equal(globalThis.fixtureRenderer,undefined);
});
