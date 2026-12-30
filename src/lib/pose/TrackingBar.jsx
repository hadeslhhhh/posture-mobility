import { MIN_VIS } from "./compare";

const bones = [
  [11,12], [11,23], [12,24], [23,24],
  [11,13], [13,15], [12,14], [14,16],
  [23,25], [25,27], [24,26], [26,28],
  [27,29], [29,31], [27,31], [28,30], [30,32], [28,32],
];
const nodes = [...new Set(bones.flat())];

const labels = {
  searching: "Starting…",
  empty: "Searching · Step into view",
  partial: "Step back · Show shoulders and hips",
  acquiring: "Person detected · Hold still",
  multiple: "Multiple people · Not locked",
  paused: "Searching…",
  locked: "Locked",
};

export default function TrackingBar({ fc, mirror = false }) {
  if (fc.status !== "running") return null;
  const locked = fc.tracking === "locked";
  const video = fc.videoRef.current;
  const w = video?.videoWidth || 640, h = video?.videoHeight || 480;
  const visible = i => fc.userLm?.[i]?.[2] >= MIN_VIS;
  const point = i => [fc.userLm[i][0]*w, fc.userLm[i][1]*h];
  const errors = locked ? fc.result?.errors : null;
  const joints = (errors?.joints || []).filter(ids => ids.every(visible));
  const trunk = errors?.trunk && [11,12,23,24].every(visible);
  const midpoint = (a,b) => point(a).map((v,i) => (v+point(b)[i])/2);
  const radius = Math.min(w,h)*.019;
  return <>
    <canvas ref={fc.outlineRef} aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ objectFit: mirror ? "cover" : "contain", transform: mirror ? "scaleX(-1)" : "none" }} />
    {fc.userLm && <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={mirror ? "xMidYMid slice" : "xMidYMid meet"}>
      <g transform={mirror ? `translate(${w} 0) scale(-1 1)` : undefined}
        fill="none" strokeLinecap="round" strokeLinejoin="round">
        {bones.filter(pair => pair.every(visible)).map(pair =>
          <g key={pair.join("-")}>
            <polyline points={pair.map(point).join(" ")} stroke="#073b38" strokeOpacity=".7" strokeWidth={radius*.56} />
            <polyline points={pair.map(point).join(" ")} stroke="#49efd1" strokeWidth={radius*.32} />
          </g>)}
        {nodes.filter(visible).map(i =>
          <circle key={i} cx={point(i)[0]} cy={point(i)[1]} r={radius*.48}
            fill="#edfffb" stroke="#087c70" strokeWidth={radius*.2} />)}
        {[...joints.map(ids => ids.map(point)), ...(trunk ? [[midpoint(11,12), midpoint(23,24)]] : [])].map((path,i) =>
          <g key={i}>
            <polyline points={path.join(" ")} stroke="white" strokeWidth={radius*.75} />
            <polyline points={path.join(" ")} stroke="#e11d32" strokeWidth={radius*.46} />
          </g>)}
        {joints.map(([,i]) => <circle key={i} cx={point(i)[0]} cy={point(i)[1]} r={radius}
          stroke="white" strokeWidth={radius*.25} fill="#e11d32" />)}
      </g>
    </svg>}
    <div
      className="absolute left-2 top-2 flex items-center gap-2 rounded-full bg-black/75 px-3 py-2 text-xs font-medium text-white">
      <span className="h-2 w-2 rounded-full" style={{background: locked ? "#51edb0" : "#ffc65b"}} />
      <span role="status">{labels[fc.tracking]}</span>
    </div>
  </>;
}
