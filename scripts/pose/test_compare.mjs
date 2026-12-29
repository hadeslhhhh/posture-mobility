// Checks for the pose compare engine. Run: npx tsx scripts/pose/test_compare.mjs
import { comparePose, features } from "../../src/lib/pose/compare.js";
import { refFor, refQuality } from "../../src/lib/pose/refs.js";
import { LIBRARY } from "../../src/lib/library.js";
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.log("FAIL", m); } };

// 1. Every move with a drawing has a reference; report weak ones.
const weak = [];
for (const m of LIBRARY) { const r = refFor(m.id); ok(r, `ref for ${m.id}`); if (r && refQuality(r) < 5) weak.push(`${m.id}(${refQuality(r)})`); }
console.log("refs with fewer than 5 clear joints:", weak.join(", ") || "none");

// 2. A pose matches itself, and itself seen from the other side.
const gb = refFor("glute-bridge");
let r = comparePose(gb.lm, gb.lm, { userAspect: gb.aspect, refAspect: gb.aspect });
ok(r.match && r.score > 0.99, `self match ${r.score}`);
const flipped = gb.lm.map(([x, y, v]) => [1 - x, y, v]);
r = comparePose(flipped, gb.lm, { userAspect: gb.aspect, refAspect: gb.aspect });
ok(r.match && r.mirrored, `mirrored match ${r.score} ${r.mirrored}`);

// 3. Size and position don't matter.
const small = gb.lm.map(([x, y, v]) => [0.2 + x * 0.5, 0.1 + y * 0.5, v]);
r = comparePose(small, gb.lm, { userAspect: gb.aspect, refAspect: gb.aspect });
ok(r.match, `scaled match ${r.score}`);

// 4. A different move does not match.
const pairs = [["glute-bridge", "squat-reach"], ["forearm-plank", "squat-reach"], ["wall-chest-stretch", "dead-bug"], ["bird-dog", "glute-bridge"]];
for (const [a, b] of pairs) {
  const A = refFor(a), B = refFor(b);
  r = comparePose(A.lm, B.lm, { userAspect: A.aspect, refAspect: B.aspect });
  ok(!r.match, `${a} vs ${b} should not match (score ${r.score.toFixed(2)})`);
  console.log(`${a} as ${b}: score ${r.score.toFixed(2)} → ${r.hint}`);
}

// 5. Hips not lifted in a bridge: start frame vs end frame gives a hip hint.
const gbA = { lm: (await import("../../src/lib/pose/refs.json", { with: { type: "json" } })).default["glute-bridge-a"].lm };
r = comparePose(gbA.lm, gb.lm, { userAspect: gb.aspect, refAspect: gb.aspect });
console.log(`bridge start vs bridge top: score ${r.score.toFixed(2)}, match ${r.match} → ${r.hint}`);

// 6. Bend a knee: move the left ankle so the knee straightens → "Bend your left knee more".
const bent = gb.lm.map((p) => [...p]);
const hip = bent[23], knee = bent[25];
bent[27] = [knee[0] + (knee[0] - hip[0]), knee[1] + (knee[1] - hip[1]), 1];
r = comparePose(bent, gb.lm, { userAspect: gb.aspect, refAspect: gb.aspect });
console.log(`straightened left knee: ${r.hint}`);
ok(/knee/.test(r.hint || ""), "knee hint");

console.log(fail ? `${fail} failed` : "all passed");
process.exit(fail ? 1 : 0);
