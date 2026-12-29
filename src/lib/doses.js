// How much of each move to do: reps, hold time and how many sets, each taken from a published
// exercise sheet (see SOURCES). Low end of each range, since users are beginners at home.
//
// kind "time":  release. Seconds on the area (min-max); one set.
// kind "hold":  a held position (stretch, plank). hold = seconds per hold; holds = [min, max] per side.
// kind "reps":  reps per set (per side when the move has sides), hold = seconds held at the top of
//               each rep (0 = no hold), sets = [min, max].
//
// Sets/holds stop at the source's number: the plan never adds more than a move's max.

export const SOURCES = {
  nasm_smr: {
    label: "NASM, Guide to foam rolling: hold a tender spot 30-90 s; 90-120 s per muscle group",
    url: "https://blog.nasm.org/foam-rolling-smr",
  },
  nasm_stretch: {
    label: "NASM: hold static stretches for 30 s",
    url: "https://blog.nasm.org/opt-model-phase-2",
  },
  nasm_act: {
    label: "NASM CES, activation: 1-2 sets of 10-15 reps, 4/2/1 tempo",
    url: "https://www.ptpioneer.com/nasm-ces-chapter-5/",
  },
  nasm_int: {
    label: "NASM CES, integration: 1-3 sets of 10-15 controlled reps",
    url: "https://www.ptpioneer.com/nasm-ces-chapter-6/",
  },
  aaos_hip: {
    label: "AAOS Hip Conditioning Program: stretches 30 s, 2 sets of 4; clamshell 1 set of 10-15, 5 s hold; side leg lifts 8 reps, 5 s hold",
    url: "https://www.orthoinfo.org/globalassets/pdfs/hip-conditioning-program-2026.pdf",
  },
  aaos_knee: {
    label: "AAOS Knee Conditioning Program: stretches 30 s; hamstring curls 3 sets of 10; calf raises 2 sets of 10",
    url: "https://orthoinfo.aaos.org/en/recovery/knee-conditioning-program/",
  },
  aaos_shoulder: {
    label: "AAOS Rotator Cuff and Shoulder Program: crossover stretch 30 s x4 each side; band rotation 3 sets of 8",
    url: "https://www.orthoinfo.org/recovery/rotator-cuff-and-shoulder-conditioning-program",
  },
  iowa_neck: {
    label: "University of Iowa Health Care, chronic neck pain: chin tuck 10 reps, 3 sets",
    url: "https://www.healthcare.uiowa.edu/marcom/uihc/pain_medicine/exercises_for_chronic_neck_pain.pdf",
  },
  hw_neck: {
    label: "Kaiser Permanente (Healthwise), neck exercises: chin tuck hold 6 s, 8-12 times; neck stretches 15-30 s, 2-4 times",
    url: "https://healthy.kaiserpermanente.org/health-wellness/health-encyclopedia/he.Neck-Strain-or-Sprain-Rehab-Exercises.zp4468",
  },
  hw_shoulder: {
    label: "Kaiser Permanente (Healthwise), shoulder exercises: stretches 15-30 s, 2-4 times; strengthening 8-12 times",
    url: "https://healthy.kaiserpermanente.org/health-wellness/health-encyclopedia/he.Shoulder-Bursitis-Exercises.zp4394",
  },
  hw_back: {
    label: "Kaiser Permanente (Healthwise), low back exercises: bridges, bird dog, curl-ups 8-12 times; stretches 2-4 times",
    url: "https://healthy.kaiserpermanente.org/health-wellness/health-encyclopedia/he.low-back-pain-exercises.ad1482",
  },
  hw_si: {
    label: "Kaiser Permanente (Healthwise), sacroiliac exercises: clamshell hold 6 s, 8-12 times",
    url: "https://healthy.kaiserpermanente.org/health-wellness/health-encyclopedia/he.Sacroiliac-Pain-Exercises.zp4465",
  },
  hw_plank: {
    label: "Healthwise, front plank: hold 6 s building to 30 s, rest 10 s, 3-5 times",
    url: "https://www.healthlinkbc.ca/healthwise/front-plank",
  },
  harvard_core: {
    label: "Harvard Health: bridge hold 5 s, 8-12 times; bird dog 2-4 per side; repeat the set",
    url: "https://www.health.harvard.edu/healthbeat/fall-prevention-with-core-strength-three-exercises-to-try",
  },
  kp_catcow: {
    label: "Kaiser Permanente Strong Back: cat/cow hold 2-5 s, 5-10 times",
    url: "https://georgia.kaiserpermanente.org/healthyliving/strongback/",
  },
  umich_angels: {
    label: "University of Michigan MHealthy: wall angels 10-15 reps",
    url: "https://hr.umich.edu/benefits-wellness/health-well-being/mhealthy/faculty-staff-well-being/physical-activity/physical-activity-resources/joint-muscle-movements/shoulder-movements",
  },
  beacon_scap: {
    label: "Beacon Orthopaedics home program: prone Y and W raises 10 reps, 2 sets",
    url: "https://www.beaconortho.com/wp-content/uploads/Shoulder-Scap-Dyskinesia-HEP.pdf",
  },
  hw_wallsit: {
    label: "Healthwise (Alberta Health), wall slide: hold at least 6 s, 8-12 times",
    url: "https://myhealth.alberta.ca/Health/aftercareinformation/pages/conditions.aspx?hwid=ad1482",
  },
};

const time = (src) => ({ kind: "time", seconds: [60, 120], src: [src] });
const hold = (holds, src, sec = 30) => ({ kind: "hold", hold: sec, holds, src });
const reps = (n, sets, src, h = 0) => ({ kind: "reps", reps: n, hold: h, sets, src });

export const DOSES = {
  // release
  "neck-shoulder-massage": time("nasm_smr"),
  "chest-ball-release": time("nasm_smr"),
  "upper-back-roll": time("nasm_smr"),
  "hip-front-release": time("nasm_smr"),
  "glute-release": time("nasm_smr"),
  "leg-roll": time("nasm_smr"),
  "thigh-side-roll": time("nasm_smr"),
  "calf-roll": time("nasm_smr"),
  "lat-roll": time("nasm_smr"),
  "skull-base-release": time("nasm_smr"),
  "inner-thigh-roll": time("nasm_smr"),

  // stretch
  "side-neck-stretch": hold([2, 3], ["hw_neck"]),
  "diagonal-neck-stretch": hold([2, 3], ["hw_neck"]),
  "wall-chest-stretch": hold([2, 3], ["hw_shoulder"]),
  "cross-body-shoulder-stretch": hold([2, 3], ["aaos_shoulder"]),
  "hip-flexor-stretch": hold([1, 2], ["nasm_stretch"]),
  "lying-hamstring-stretch": hold([2, 3], ["aaos_hip"]),
  "standing-quad-stretch": hold([2, 3], ["aaos_knee"]),
  "wall-calf-stretch": hold([2, 3], ["aaos_knee"]),
  "knee-to-chest": hold([2, 3], ["aaos_hip"]),
  "cat-cow": reps(10, [1, 1], ["kp_catcow"], 3),
  "side-hip-stretch": hold([2, 3], ["aaos_hip"]),
  "chair-lat-stretch": hold([1, 2], ["nasm_stretch"]),
  "roller-upper-back-extension": hold([1, 2], ["nasm_stretch"]),
  "sphinx-stretch": hold([1, 2], ["nasm_stretch"]),
  "childs-pose": hold([1, 2], ["nasm_stretch"]),
  "side-lunge-stretch": hold([1, 2], ["nasm_stretch"]),
  "figure-four-stretch": hold([2, 3], ["hw_back"]),
  "seated-glute-stretch": hold([2, 3], ["aaos_hip"]),

  // activate
  "chin-tuck": reps(10, [1, 3], ["iowa_neck", "hw_neck"], 5),
  "floor-angel": reps(10, [1, 2], ["umich_angels", "nasm_act"]),
  "prone-y": reps(10, [1, 2], ["beacon_scap"]),
  "prone-t": reps(10, [1, 2], ["beacon_scap", "nasm_act"]),
  "glute-bridge": reps(10, [1, 2], ["hw_back", "harvard_core"], 5),
  "dead-bug": reps(10, [1, 2], ["nasm_act"]),
  "clamshell": reps(10, [1, 1], ["aaos_hip", "hw_si"], 5),
  "forearm-plank": hold([3, 5], ["hw_plank"], 15),
  "toe-lifts": reps(10, [1, 2], ["nasm_act"]),
  "wall-pushup-plus": reps(10, [1, 2], ["hw_shoulder", "nasm_act"]),
  "band-outward-rotation": reps(8, [1, 3], ["aaos_shoulder"]),
  "band-pull-down": reps(10, [1, 2], ["hw_shoulder", "nasm_act"]),
  "side-lying-inner-thigh-lift": reps(8, [1, 1], ["aaos_hip"], 5),
  "lying-march": reps(10, [1, 2], ["nasm_act"]),
  "floor-cobra": reps(10, [1, 2], ["nasm_act"], 2),
  "floor-crunch": reps(10, [1, 2], ["hw_back", "nasm_act"]),
  "band-hamstring-curl": reps(10, [1, 3], ["aaos_knee"]),
  "single-leg-bridge": reps(8, [1, 2], ["hw_back", "nasm_act"], 2),
  "chair-hamstring-bridge": reps(10, [1, 2], ["hw_back", "nasm_act"], 5),
  "wall-calf-raise": reps(10, [1, 2], ["aaos_knee"]),

  // integrate
  "bird-dog": reps(8, [1, 2], ["hw_back", "harvard_core"], 5),
  "squat-reach": reps(10, [1, 3], ["nasm_int"]),
  "open-book": reps(10, [1, 2], ["nasm_int"]),
  "wall-posture-reset": reps(10, [1, 2], ["nasm_int"], 3),
  "lunge-to-balance": reps(8, [1, 2], ["nasm_int"]),
  "breathing-reset": reps(8, [1, 1], ["nasm_int"], 4),
  "single-leg-reach": reps(8, [1, 2], ["nasm_int"]),
  "step-up-balance": reps(8, [1, 2], ["nasm_int"]),
  "single-leg-sit-to-stand": reps(8, [1, 2], ["nasm_int"]),
  "squat-to-row": reps(10, [1, 3], ["nasm_int"]),
  "lunge-stick-press": reps(8, [1, 2], ["nasm_int"]),
  "wall-sit-overhead": reps(8, [1, 2], ["hw_wallsit"], 6),
  "single-leg-hinge": reps(8, [1, 2], ["nasm_int"]),
  "band-chest-press": reps(10, [1, 3], ["nasm_int"]),
  "lunge-y-raise": reps(8, [1, 2], ["nasm_int"]),
  "band-side-walk": reps(10, [1, 2], ["nasm_int"]),
  "pillow-squeeze-sit": reps(10, [1, 3], ["nasm_int"]),
};

// Seconds per rep: activation at the NASM 4/2/1 tempo (7 s); integration controlled (4 s);
// a hold at the top replaces the 2 s pause. Rest between sets is its own 15 s step (buildPlan).
export const REST_SECONDS = 15;
export function perRep(dose, phase) {
  if (dose.hold) return dose.hold + 3;
  return phase === "activate" || phase === "stretch" ? 7 : 4;
}

// Seconds for one unit (one set, or one round of holds) of a move, both sides included.
export function unitSeconds(move) {
  const d = move.dose;
  const sides = move.sides === 2 ? 2 : 1;
  if (d.kind === "time") return d.seconds[0];
  if (d.kind === "hold") return (d.hold + 10) * sides; // 10 s to get in and out of the hold
  return d.reps * perRep(d, move.phase) * sides;
}

// The range of units the plan can choose from: sets for reps, holds for holds.
export function unitRange(move) {
  const d = move.dose;
  if (d.kind === "reps") return d.sets;
  if (d.kind === "hold") return d.holds;
  return [1, 1];
}

// Short text for a move's dose, e.g. "10 reps · hold 5 s", "Hold 30 s".
export function doseText(move, zh = false) {
  const d = move.dose;
  if (zh) {
    const side = move.sides === 2 ? "每侧" : "";
    if (d.kind === "time") return `${d.seconds[0]}-${d.seconds[1]} 秒`;
    if (d.kind === "hold") return `${side}保持 ${d.hold} 秒`;
    return `${side}${d.reps} 次${d.hold ? ` · 每次停 ${d.hold} 秒` : ""}`;
  }
  const each = move.sides === 2 ? " each side" : "";
  if (d.kind === "time") return `${d.seconds[0]}-${d.seconds[1]} s`;
  if (d.kind === "hold") return `Hold ${d.hold} s${each}`;
  return `${d.reps} reps${each}${d.hold ? ` · hold ${d.hold} s` : ""}`;
}

export function doseRangeText(move, zh = false) {
  const d = move.dose;
  if (zh) {
    if (d.kind === "reps") return d.sets[0] === d.sets[1] ? `${d.sets[1]} 组` : `${d.sets[0]}-${d.sets[1]} 组`;
    if (d.kind === "hold") return `${d.holds[0]}-${d.holds[1]} 次`;
    return "1 次";
  }
  if (d.kind === "reps") return d.sets[0] === d.sets[1] ? `${d.sets[1]} set` : `${d.sets[0]}-${d.sets[1]} sets`;
  if (d.kind === "hold") return `${d.holds[0]}-${d.holds[1]} times`;
  return "1 time";
}
