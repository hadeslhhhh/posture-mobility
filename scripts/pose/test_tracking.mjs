import assert from "node:assert/strict";
import {createTracker} from "../../src/lib/pose/tracking.js";
const person = x => Array.from({length:33},(_,i)=>({x:x+(i%2?.04:-.04),y:i<20?.35:.65,visibility:1}));
const mask = value => ({width:2,height:1,getAsFloat32Array:()=>new Float32Array([value,value])});
const a=person(.3), b=person(.8), c=person(.34);
const track=createTracker();
const run=(poses,t)=>track(poses,poses.map(()=>mask(1)),t);
assert.equal(run([a,b],0).status,"multiple");
assert.equal(run([],50).status,"empty");
const partial = a.map((p,i) => i>=23 ? {...p,y:1.3} : p);
assert.equal(run([partial],100).status,"partial");
for (const masks of [undefined, [mask(0)]]) {
  const fallback = createTracker();
  for (const t of [0,900,1800]) assert.equal(fallback([a],masks,t).status,"acquiring");
  assert.equal(fallback([a],masks,2700).status,"locked");
  assert.equal(fallback([partial],masks,2850).status,"paused");
}
assert.equal(run([a],200).status,"acquiring");
assert.equal(run([a],350).status,"acquiring");
assert.equal(run([a],500).status,"locked");
assert.equal(run([b,a],650).target.index,1);
assert.equal(run([a,c],800).status,"paused");
assert.equal(run([b],950).status,"paused");
assert.equal(run([],1100).status,"paused");
assert.equal(run([a],1250).status,"locked");
// A long absence must not leave the tracker in a terminal state.
assert.equal(run([],3100).status,"empty");
assert.equal(run([],9000).status,"empty");
assert.equal(run([a,b],9200).status,"multiple");
assert.equal(run([b],9400).status,"acquiring");
assert.equal(run([b],9600).status,"acquiring");
assert.equal(run([b],9800).status,"locked");
// A stalled stream can resume with a person already in view.
assert.equal(run([a],13000).status,"acquiring");
assert.equal(run([a],13200).status,"acquiring");
assert.equal(run([a],13400).status,"locked");
assert.equal(run([],13500).status,"paused");
assert.equal(run([a],13700).status,"locked");
console.log("Tracking and continuous reacquisition checks passed");
