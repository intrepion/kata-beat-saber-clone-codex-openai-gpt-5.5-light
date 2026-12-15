import assert from 'node:assert/strict';
import {test} from 'node:test';
import {appUrl,gameUrl,nodes} from './dom.mjs';
import {getTrackDurationSeconds,FIRST_TRACK_CHART} from '../../../src/chart.ts';
import {directionMatches,normalizeVector} from '../../../src/directions.ts';

test('the default chart duration and stationary directions are well defined',()=>{
 assert.equal(getTrackDurationSeconds(), getTrackDurationSeconds(FIRST_TRACK_CHART));
 assert.deepEqual(normalizeVector({x:0,y:0}),{x:0,y:0});
 assert.equal(directionMatches('left',{x:0,y:0}),false);
});

test('production startup keeps running on the visual clock after audio fails and tears down cleanly',async (t)=>{
 const {get,node,frames,saved}=nodes({search:''});
 const warnings=[];
 t.mock.method(console,'warn',(...args)=>warnings.push(args));
 t.mock.method(performance,'now',()=>time);
 let time=100;
 window.AudioContext=class {constructor(){throw new Error('No audio session');}};
 await import(appUrl);
 assert.equal(window.neonSaberTest,undefined);
 const takeFrame=()=>{
  const [id,work]=frames.entries().next().value;
  frames.delete(id);work();
 };
 takeFrame(); // One actual idle animation callback before starting.
 assert.equal(fixtureRenderer.calls,1);
 node('start-button').handlers.click();
 assert.equal(warnings.length,1);
 assert.match(warnings[0][0],/continuing with visual beat timing/);
 assert.equal(get('.center-panel').hidden,true);
 node('reduced-motion-toggle').checked=true;
 const arena=node('arena');
 arena.clientWidth=0;arena.clientHeight=0;
 window.handlers.resize();
 assert.deepEqual(fixtureRenderer.size,[800,500]);
 time+=1000;
 takeFrame();
 assert.equal(fixtureRenderer.camera.position.z,6);
 time+=1000+(getTrackDurationSeconds()+1)*1000;
 takeFrame();
 assert.equal(get('.center-panel').hidden,false);
 assert.equal(JSON.parse(saved.get('neon-saber-best-score')).score,0);

 // Use the same real exported game class on a separately detached surface.
 const {NeonSaberGame}=await import(gameUrl);
 frames.clear();
 const instance=new NeonSaberGame({arena,shell:get('.game-shell'),scoreEl:node('score'),
  comboEl:node('combo'),missesEl:node('misses'),feedbackEl:node('timing-feedback'),bestEl:node('best-score'),
  overlayEl:get('.center-panel'),reducedMotionInput:node('reduced-motion-toggle'),muteInput:node('mute-toggle')});
 const baseline=instance.getSnapshot();
 instance.setTestElapsed(1e6);
 assert.deepEqual(instance.getSnapshot(),baseline);
 assert.equal(frames.size,1);
 instance.dispose();
 assert.equal(frames.size,0);
 assert.equal(window.handlers.resize,undefined);
 assert.equal(window.handlers.keydown,undefined);
 assert.equal(arena.handlers.pointermove,undefined);
 assert.equal(arena.handlers.pointerleave,undefined);
 assert.equal(fixtureRenderer.disposed,true);
});
