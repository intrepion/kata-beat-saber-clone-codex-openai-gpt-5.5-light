import assert from 'node:assert/strict';
import {test} from 'node:test';
import {scheduleChart,FIRST_TRACK_CHART} from '../../../src/chart.ts';
import {appUrl,nodes} from './dom.mjs';

test('touch feedback distinguishes early and late scoring and removes expired visual effects',async()=>{
 nodes();
 await import(appUrl);
 const test=window.neonSaberTest;
 const {handlers}=document.querySelector("[data-testid='arena']");
 const handle=handlers.pointermove;
 handle({clientX:300,clientY:210});
 assert.equal(test.snapshot().score,0,'touches during the ready screen cannot score');
 window.handlers.keydown({key:'Escape'});
 assert.equal(test.snapshot().score,0);
 for (const [offset,label] of [[-.15,'early'],[.15,'late']]) {
  window.handlers.keydown({key:'R'});
  const first = scheduleChart(FIRST_TRACK_CHART)[0];
  test.setElapsed(first.hitTimeSeconds+offset);
  handle({clientX:300,clientY:210});
  assert.equal(document.querySelector("[data-testid='timing-feedback']").textContent,label);
  assert.ok(test.snapshot().score>0);
  const scene=globalThis.fixtureRenderer.scene;
  const burst=scene.children.find(child=>child.material?.opacity===.85);
  assert.ok(burst);
  for(let frame=0;frame<40;frame++)test.setElapsed(first.hitTimeSeconds+offset);
  assert.ok(!scene.children.includes(burst));
 }
 const point=test.snapshot().cursor;
 globalThis.fixtureRayMiss=true;
 try {handle({clientX:580,clientY:390}); assert.deepEqual(test.snapshot().cursor,point);}
 finally {delete globalThis.fixtureRayMiss;}
});
