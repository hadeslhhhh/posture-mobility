import assert from "node:assert/strict";
import {drawOutline} from "../../src/lib/pose/outline.js";
const lines=[];
const ctx={
  clearRect(){lines.length=0}, beginPath(){}, stroke(){},
  moveTo(x,y){lines.push([x,y])}, lineTo(x,y){lines.at(-1).push(x,y)}
};
const canvas={getContext:()=>ctx};
const data=new Float32Array(25);
const mask={width:5,height:5,getAsFloat32Array:()=>data};
data[12]=1;
drawOutline(canvas,mask);
assert.equal(lines.length,4);
assert(lines.flat().every(n=>n>=2 && n<=3));
assert.equal(ctx.strokeStyle,"#1680ff");
drawOutline(canvas,null);
assert.equal(lines.length,0);
for(const n of [0,1]){
  data.fill(n);
  drawOutline(canvas,mask);
  assert.equal(lines.length,0);
}
console.log("Blue outline and clearing passed");
