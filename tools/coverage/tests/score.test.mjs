import assert from 'node:assert/strict';
import {test} from 'node:test';
import {judgeCut, applyCutResult, getRank, INITIAL_SCORE_STATE} from '../../../src/scoring.ts';
import {readBestScore,saveBestScore} from '../../../src/storage.ts';
const cut=(timeOffsetSeconds,followThrough=0)=>judgeCut({expectedDirection:'right',movement:{x:1,y:0},timeOffsetSeconds,followThrough});
test('timing window and follow-through score their exact cut boundaries',()=>{
 assert.deepEqual(cut(0.09,-1),{hit:true,points:54,timing:'clean',directionMatched:true});
 assert.deepEqual(cut(-0.28,5),{hit:true,points:50,timing:'early',directionMatched:true});
 assert.deepEqual(cut(0.281,5),{hit:false,points:0,timing:'late',directionMatched:true});
 assert.deepEqual(cut(-0.281,5),{hit:false,points:0,timing:'early',directionMatched:true});
});
test('combo bonus resets on miss and ranks gate on recorded accuracy',()=>{
 let score=INITIAL_SCORE_STATE;
 for(let i=0;i<4;i++) score=applyCutResult(score,cut(0,1));
 assert.deepEqual(score,{score:410,combo:4,maxCombo:4,hits:4,misses:0,attempts:4});
 assert.equal(getRank(score),'S');
 const after=applyCutResult(score,cut(0.4));
 assert.equal(after.combo,0);assert.equal(after.maxCombo,4);assert.equal(after.score,410);
 for(const [hits,attempts,expected] of [[0,0,'D'],[19,20,'A'],[17,20,'A'],[14,20,'B'],[10,20,'C'],[9,20,'D']]){
   assert.equal(getRank({...INITIAL_SCORE_STATE,hits,attempts,misses:attempts-hits}),expected);
 }
});
test('best score ignores corrupt storage and retains equal or weaker runs',()=>{
 let payload=null;
 const store={getItem(key){assert.equal(key,'neon-saber-best-score');return payload},setItem(key,v){assert.equal(key,'neon-saber-best-score');payload=v}};
 for(const candidate of [null,'{','null','{"score":"100","rank":"A"}','{"score":100,"rank":"X"}']){
   payload=candidate;assert.equal(readBestScore(store),null);
 }
 for(const rank of ['S','A','B','C','D']){payload=JSON.stringify({score:100,rank});assert.deepEqual(readBestScore(store),{score:100,rank});}
 assert.deepEqual(saveBestScore(store,{score:100,rank:'S'}),{score:100,rank:'D'});
 assert.deepEqual(saveBestScore(store,{score:99,rank:'S'}),{score:100,rank:'D'});
 assert.deepEqual(saveBestScore(store,{score:101,rank:'B'}),{score:101,rank:'B'});
 assert.deepEqual(readBestScore(store),{score:101,rank:'B'});
});
