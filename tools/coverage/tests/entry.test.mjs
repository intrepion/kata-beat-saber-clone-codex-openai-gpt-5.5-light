import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {scheduleChart,FIRST_TRACK_CHART} from '../../../src/chart.ts';
const appUrl=new URL('../../../src/main.ts',import.meta.url).href;
const gameUrl=new URL('../../../src/game.ts',import.meta.url).href;
registerHooks({resolve(s,ctx,next){
 if(ctx.parentURL===gameUrl&&s==='three')return next(new URL('./graphics.mjs',import.meta.url).href,ctx);
 if(ctx.parentURL===appUrl&&s==='./style.css')return next(new URL('./css.mjs',import.meta.url).href,ctx);
 return next(s,ctx);
}});
function nodes(){
 const els=new Map(), frames=new Map(), saved=new Map(), timers=[];
 let id=0;
 class El {
  textContent='';innerHTML='';hidden=false;checked=false;clientWidth=600;clientHeight=420;handlers={};flags=new Set();
  classList={add:v=>this.flags.add(v),remove:v=>this.flags.delete(v)};
  querySelector(s){return get(s)}
  appendChild(c){this.child=c}
  addEventListener(k,f){this.handlers[k]=f}
  getBoundingClientRect(){return {left:0,top:0,width:600,height:420}}
 }
 const get=s=>{if(!els.has(s))els.set(s,new El());return els.get(s)};
 const node=k=>get(`[data-testid='${k}']`);
 const frame=f=>{frames.set(++id,f);return id};
 globalThis.document={querySelector:get};
 globalThis.window={location:{search:'?testMode'},devicePixelRatio:3,innerWidth:800,innerHeight:500,handlers:{},
  localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},
  requestAnimationFrame:frame,setTimeout:f=>timers.push(f),addEventListener(k,f){this.handlers[k]=f}};
 globalThis.requestAnimationFrame=frame;globalThis.cancelAnimationFrame=n=>frames.delete(n);
 return {get,node,frames,saved,timers};
}
test('real game entry starts, scores a cursor touch, counts misses, persists result and restarts',async()=>{
 const {get,node,frames,saved,timers}=nodes();
 await import(appUrl);
 const test=window.neonSaberTest, snapshot=()=>test.snapshot();
 assert.match(get('#app').innerHTML,/Neon Cursor/);
 assert.equal(node('best-score').textContent,'None');
 const renderer=globalThis.fixtureRenderer;
 assert.deepEqual(renderer.size,[600,420]);assert.equal(renderer.pixelRatio,2);
 assert.equal(frames.size,1);
 node('start-button').handlers.click();
 assert.equal(get('.center-panel').hidden,true);
 assert.equal(snapshot().audioStarted,false);
 assert.ok(snapshot().elapsed<0);
 const [first,second]=scheduleChart(FIRST_TRACK_CHART);
 test.setElapsed(first.hitTimeSeconds);
 const arena=node('arena');assert.ok(snapshot().activeBlocks>0);
 arena.handlers.pointermove({clientX:599,clientY:210});
 assert.equal(snapshot().score,0);
 arena.handlers.pointermove({clientX:300,clientY:210});
 assert.equal(snapshot().score,110);assert.equal(snapshot().combo,1);
 assert.equal(node('timing-feedback').textContent,'Clean cut');
 assert.equal(node('score').textContent,'110');
 arena.handlers.pointermove({clientX:300,clientY:210});
 assert.equal(snapshot().score,110);
 test.setElapsed(second.hitTimeSeconds+0.4);
 assert.equal(snapshot().misses,1);assert.equal(snapshot().combo,0);
 assert.equal(node('timing-feedback').textContent,'Miss');
 const firstFrame=frames.entries().next().value;
 frames.delete(firstFrame[0]);firstFrame[1]();
 assert.ok(renderer.calls>2);
 for(const [key,f] of frames){frames.delete(key);f();if(timers.length)break;}
 assert.equal(get('.game-shell').flags.has('miss-flash'),true);
 timers.shift()();
 assert.equal(get('.game-shell').flags.has('miss-flash'),false);
 arena.handlers.pointerleave();
 assert.deepEqual(snapshot().cursor,{x:0,y:0});
 test.setElapsed(snapshot().trackDuration+1);
 assert.equal(snapshot().ended,true);assert.equal(get('.center-panel').hidden,false);
 assert.match(get('.center-panel').innerHTML,/Rank D/);
 assert.deepEqual(JSON.parse(saved.get('neon-saber-best-score')),{score:110,rank:'D'});
 assert.equal(node('best-score').textContent,'110 D');
 node('restart-button').handlers.click();
 assert.equal(snapshot().score,0);assert.equal(snapshot().misses,0);assert.equal(snapshot().ended,false);
});
