import test from "node:test";
import assert from "node:assert/strict";
import {scheduleChart,FIRST_TRACK_CHART,getTrackDurationSeconds} from "../../../src/chart.ts";
import {judgeCut,applyCutResult,INITIAL_SCORE_STATE} from "../../../src/scoring.ts";
import {saveBestScore,readBestScore} from "../../../src/storage.ts";
test("a chart's audio clock lands beats exactly and has a bounded full song",()=>{
 const definitions=[{id:"cut",beat:8,cell:{column:1,row:1},direction:"down"},{id:"next",beat:10,cell:{column:1,row:2},direction:"right"}];
 const chart=scheduleChart(definitions,120,2);
 assert.deepEqual(chart.map(x=>[x.id,x.hitTimeSeconds,x.spawnTimeSeconds]),[["cut",4,2],["next",5,3]]);
 assert.ok(getTrackDurationSeconds(FIRST_TRACK_CHART)>60);
 assert.ok(getTrackDurationSeconds(FIRST_TRACK_CHART)<90);
});
test("wrong direction and late hits break combo without overwriting the best run",()=>{
 const cut=(direction,timeOffsetSeconds)=>judgeCut({expectedDirection:direction,movement:{x:1,y:0},timeOffsetSeconds,followThrough:1});
 const hit=cut("right",0), wrong=cut("left",0), late=cut("right",1);
 assert.equal(hit.hit,true);assert.ok(hit.points>80);
 assert.equal(wrong.hit,false);assert.equal(late.hit,false);
 const a=applyCutResult(INITIAL_SCORE_STATE,hit),b=applyCutResult(a,wrong);
 assert.equal(a.combo,1);assert.equal(b.combo,0);assert.equal(b.misses,1);
 assert.ok(b.score>0);
 const map=new Map();const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 assert.equal(readBestScore(storage),null);
 const record={score:a.score,rank:"B"};
 assert.deepEqual(saveBestScore(storage,record),record);
 assert.deepEqual(saveBestScore(storage,{score:0,rank:"C"}),record);
 assert.deepEqual(readBestScore(storage),record);
});
