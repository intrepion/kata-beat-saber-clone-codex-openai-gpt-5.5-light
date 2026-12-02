import assert from 'node:assert/strict';
import {test} from 'node:test';
import {startGeneratedTrack} from '../../../src/audio.ts';
const param=()=>({value:0,events:[],setValueAtTime(...v){this.events.push(['set',...v])},linearRampToValueAtTime(...v){this.events.push(['linear',...v])},exponentialRampToValueAtTime(...v){this.events.push(['exp',...v])}});
class AudioFixture {
 currentTime=10;destination={};oscillators=[];gains=[];
 resume(){this.resumed=true;return Promise.resolve()}
 close(){this.closed=true;return Promise.resolve()}
 createGain(){const g={gain:param(),connect(n){this.output=n},disconnect(){this.disconnected=true}};this.gains.push(g);return g}
 createOscillator(){
  const o={frequency:param(),connect(n){this.output=n},start(t){this.started=t},stop(t){if(t!==undefined)this.scheduledStop=t;else if(this.failStop)throw Error('already stopped');else this.stopped=true}};
  this.oscillators.push(o);return o;
 }
}
test('missing Web Audio is a supported fallback',()=>{
 globalThis.window={};
 assert.equal(startGeneratedTrack(1,2,false),null);
});
test('beat cues start on audio clock, duck on mute, and release sound resources',()=>{
 globalThis.window={AudioContext:AudioFixture,webkitAudioContext:class {constructor(){throw Error('standard API should take priority')}}};
 const t=startGeneratedTrack(1,2,false),c=t.context;
 assert.equal(t.startTime,11);
 assert.ok(c.resumed);
 assert.equal(c.gains[0].gain.value,0.42);
 assert.equal(c.gains[0].output,c.destination);
 const kick=c.oscillators.find(o=>o.type==='sine'&&o.started===t.startTime);
 assert.deepEqual(kick.frequency.events[0],['set',92,11]);
 assert.ok(c.oscillators.every(o=>o.started>=10.01&&o.scheduledStop>o.started));
 assert.ok(c.oscillators.some(o=>o.frequency.value===180));
 assert.ok(c.oscillators.some(o=>o.frequency.value===1200));
 assert.ok(c.oscillators.some(o=>o.frequency.value===659.25));
 c.oscillators[0].failStop=true;
 t.stop();
 assert.ok(c.closed);
 assert.ok(c.oscillators.slice(1).every(o=>o.stopped));
 assert.ok(c.gains.slice(1).every(g=>g.disconnected));
 globalThis.window={webkitAudioContext:AudioFixture};
 const muted=startGeneratedTrack(1,0.1,true);
 assert.equal(muted.context.gains[0].gain.value,0);
 muted.stop();
 assert.ok(muted.context.closed);
});
