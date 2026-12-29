// Draws a MediaPipe Pose skeleton over a picture or video. lm: 33 × [x, y, visibility] (0-1).
// Sits absolutely on top of its parent; the parent should have the same aspect as the image.
const BONES = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [24, 26], [26, 28],
];
const JOINT_PTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

export default function PoseOverlay({ lm, color = "#2A9D8F", minVis = 0.5, mirror = false, className = "" }) {
  if (!lm) return null;
  const x = (i) => (mirror ? 1 - lm[i][0] : lm[i][0]) * 100;
  const y = (i) => lm[i][1] * 100;
  const seen = (i) => (lm[i][2] ?? 1) >= minVis;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true">
      {BONES.filter(([a, b]) => seen(a) && seen(b)).map(([a, b]) => (
        <line key={`${a}-${b}`} x1={x(a)} y1={y(a)} x2={x(b)} y2={y(b)} stroke={color} strokeWidth="1.1" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 3 }} />
      ))}
      {JOINT_PTS.filter(seen).map((i) => (
        <circle key={i} cx={x(i)} cy={y(i)} r="1" fill="#fff" stroke={color} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2 }} />
      ))}
    </svg>
  );
}
