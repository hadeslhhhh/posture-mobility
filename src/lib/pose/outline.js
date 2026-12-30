// Marching squares. Interpolate the 50% confidence boundary between samples.
// Edge indices run clockwise from the top of each cell.
const edges = [
  [], [3,0], [0,1], [3,1], [1,2], [3,0,1,2], [0,2], [3,2],
  [2,3], [0,2], [0,1,2,3], [1,2], [1,3], [0,1], [3,0], [],
];
const cross = (a,b) => (.5-a)/(b-a);

export function drawOutline(canvas, mask) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if (!mask) return;
  // Read synchronously while the MediaPipe callback owns the mask.
  const {width:w,height:h} = mask;
  const data = mask.getAsFloat32Array();
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const step = Math.max(1,Math.round(Math.max(w,h)/400));
  const offset = w*step;
  ctx.beginPath();
  for (let y=0; y<h-step; y+=step) {
    for (let x=0; x<w-step; x+=step) {
      const i=y*w+x;
      const a=data[i], b=data[i+step], c=data[i+offset+step], d=data[i+offset];
      const code = (a>=.5) | ((b>=.5)<<1) | ((c>=.5)<<2) | ((d>=.5)<<3);
      if (code===0 || code===15) continue;
      const segments = edges[code];
      for (let j=0; j<segments.length; j++) {
        const edge = segments[j];
        const dx = edge===0 ? cross(a,b) : edge===2 ? cross(d,c) : edge===1 ? 1 : 0;
        const dy = edge===1 ? cross(b,c) : edge===3 ? cross(a,d) : edge===2 ? 1 : 0;
        const px=x+.5+step*dx, py=y+.5+step*dy;
        if (j%2===0) ctx.moveTo(px,py);
        else ctx.lineTo(px,py);
      }
    }
  }
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(2, Math.min(w,h)*.008);
  ctx.strokeStyle = "#1680ff";
  ctx.stroke();
}
