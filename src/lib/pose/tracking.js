// Short-term spatial continuity, not biometric identification.
const torso = [11, 12, 23, 24];
function candidate(pose, mask, index) {
  const visible = p => p && (p.visibility ?? 0) >= .5 &&
    p.x >= 0 && p.x < 1 && p.y >= 0 && p.y < 1;
  const points = torso.map(i => pose[i]).filter(visible);
  if (points.length < 3) return null;
  const center = axis => points.reduce((s,p) => s + p[axis], 0) / points.length;
  const x = center("x"), y = center("y");
  const size = Math.max(...points.map(p => Math.hypot(p.x-x,p.y-y))) * 2;
  if (!(size > .055)) return null;
  // Mask support speeds up acquisition, but a missing or noisy mask must
  // never veto a stable skeleton. Sample only during initial acquisition.
  let supported = false;
  if (mask) {
    const { width, height } = mask;
    const pixels = mask.getAsFloat32Array();
    supported = [ ...points, {x,y} ].filter(p =>
      pixels[Math.floor(p.y*height)*width + Math.floor(p.x*width)] >= .35
    ).length >= 2;
  }
  return { x,y,size,index,supported };
}

export function createTracker() {
  let anchor, count = 0, lastSeen = 0, locked = false;
  return (poses, masks, now) => {

    // Keep the last position briefly for occlusion, then acquire from any position.
    // Process the current frame even when the previous lock has expired.
    if (now - lastSeen > 1600) {
      anchor = null;
      count = 0;
      locked = false;
    }
    const candidates = poses.map((p,i) => candidate(p,locked ? null : masks?.[i],i)).filter(Boolean);
    const nearby = candidates.filter(c => anchor &&
      Math.hypot(c.x-anchor.x,c.y-anchor.y) < Math.max(.05,anchor.size*.48) &&
      Math.abs(Math.log(c.size/anchor.size)) < .45);
    if (locked && nearby.length !== 1) return { status: "paused" };
    if (!locked && (poses.length !== 1 || !candidates.length)) {
      count = 0;
      anchor = null;
      return { status: poses.length > 1 ? "multiple" : poses.length ? "partial" : "empty" };
    }
    const target = locked ? nearby[0] : candidates[0];
    count = nearby.length ? count+1 : 1;
    locked ||= count >= (target.supported ? 3 : 4);
    const { x,y,size } = target;
    anchor = { x,y,size };
    lastSeen = now;
    return locked ? { status: "locked", target } : { status: "acquiring" };
  };
}
