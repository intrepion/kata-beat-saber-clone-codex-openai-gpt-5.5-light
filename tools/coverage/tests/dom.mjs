import {registerHooks} from 'node:module';
export const appUrl=new URL('../../../src/main.ts',import.meta.url).href;
export const gameUrl=new URL('../../../src/game.ts',import.meta.url).href;
registerHooks({resolve(s,ctx,next){
 if(ctx.parentURL===gameUrl&&s==='three')return next(new URL('./graphics.mjs',import.meta.url).href,ctx);
 if(ctx.parentURL===appUrl&&s==='./style.css')return next(new URL('./css.mjs',import.meta.url).href,ctx);
 return next(s,ctx);
}});
export function nodes({search='?testMode', missing} = {}){
 const els=new Map(), frames=new Map(), saved=new Map(), timers=[];
 let id=0;
 class El {
  textContent='';innerHTML='';hidden=false;checked=false;clientWidth=600;clientHeight=420;handlers={};flags=new Set();
  classList={add:v=>this.flags.add(v),remove:v=>this.flags.delete(v)};
  querySelector(s){return get(s)}
  appendChild(c){this.child=c}
  addEventListener(k,f){this.handlers[k]=f}
  removeEventListener(k,f){if(this.handlers[k]===f)delete this.handlers[k]}
  getBoundingClientRect(){return {left:0,top:0,width:600,height:420}}
 }
 const get=s=>{if(s===missing)return null;if(!els.has(s))els.set(s,new El());return els.get(s)};
 const node=k=>get(`[data-testid='${k}']`);
 const frame=f=>{frames.set(++id,f);return id};
 globalThis.document={querySelector:get};
 globalThis.window={location:{search},devicePixelRatio:3,innerWidth:800,innerHeight:500,handlers:{},
  localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},
  requestAnimationFrame:frame,setTimeout:f=>timers.push(f),addEventListener(k,f){this.handlers[k]=f},removeEventListener(k,f){if(this.handlers[k]===f)delete this.handlers[k]}};
 globalThis.requestAnimationFrame=frame;globalThis.cancelAnimationFrame=n=>frames.delete(n);
 return {get,node,frames,saved,timers};
}
