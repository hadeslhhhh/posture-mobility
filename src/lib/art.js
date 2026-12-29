// Illustrations in public/art. Moves without a drawing yet fall back to the placeholder.
const base = import.meta.env.BASE_URL;
const src = (name) => `${base}art/${name}.webp`;
const sq = (name) => `${base}art/${name}-sq.webp`; // one pose, square crop

// Move drawings in public/art/moves (Dec 28 set, four characters). Two-step moves have a start
// frame (-a) and an end frame (-b); the player alternates between them.
const SINGLE_MOVES = ["breathing-reset", "calf-roll", "chair-lat-stretch", "chest-ball-release", "childs-pose", "cross-body-shoulder-stretch", "diagonal-neck-stretch", "figure-four-stretch", "floor-cobra", "floor-crunch", "forearm-plank", "glute-release", "hip-flexor-stretch", "hip-front-release", "inner-thigh-roll", "knee-to-chest", "lat-roll", "leg-roll", "lying-hamstring-stretch", "neck-shoulder-massage", "prone-t", "prone-y", "roller-upper-back-extension", "seated-glute-stretch", "side-hip-stretch", "side-lunge-stretch", "side-lying-inner-thigh-lift", "side-neck-stretch", "skull-base-release", "sphinx-stretch", "standing-quad-stretch", "thigh-side-roll", "upper-back-roll", "wall-calf-stretch", "wall-chest-stretch", "wall-posture-reset", "wall-sit-overhead"];
const TWO_STEP_MOVES = ["band-chest-press", "band-hamstring-curl", "band-outward-rotation", "band-pull-down", "band-side-walk", "bird-dog", "cat-cow", "chair-hamstring-bridge", "chin-tuck", "clamshell", "dead-bug", "floor-angel", "glute-bridge", "lunge-stick-press", "lunge-to-balance", "lunge-y-raise", "lying-march", "open-book", "pillow-squeeze-sit", "single-leg-bridge", "single-leg-hinge", "single-leg-reach", "single-leg-sit-to-stand", "squat-reach", "squat-to-row", "step-up-balance", "toe-lifts", "wall-calf-raise", "wall-pushup-plus"];
// Older drawings still used for moves not yet redrawn
const OLD_MOVE_ART = { "wall-posture-reset": "wall-posture" };

// All frames for a move, in order. Empty if there is no drawing yet.
export function moveFrames(item) {
  if (!item) return [];
  if (item.swapped) return EASIER_ART[item.name] ? [src(EASIER_ART[item.name])] : [];
  const id = item.moveId;
  if (TWO_STEP_MOVES.includes(id)) return [`${base}art/moves/${id}-a.webp`, `${base}art/moves/${id}-b.webp`];
  if (SINGLE_MOVES.includes(id)) return [`${base}art/moves/${id}.webp`];
  if (OLD_MOVE_ART[id]) return [src(OLD_MOVE_ART[id])];
  return [];
}

// Drawings for the easier versions, by easier-move name
const EASIER_ART = {
  "Shoulder rolls": "shoulder-shrug",
  "Seated twist": "seated-twist",
  "One knee at a time": "knee-hug",
};

// One picture for a move: the end frame of a two-step move, for thumbnails.
export function moveArt(item, square = false) {
  if (!item) return null;
  if (item.swapped) return EASIER_ART[item.name] ? (square ? sq : src)(EASIER_ART[item.name]) : null;
  const id = item.moveId;
  if (!TWO_STEP_MOVES.includes(id) && !SINGLE_MOVES.includes(id) && OLD_MOVE_ART[id]) return (square ? sq : src)(OLD_MOVE_ART[id]);
  const f = moveFrames(item);
  return f.length ? f[f.length - 1] : null;
}

export const PRESET_ART = {
  "desk-neck": "shoulder-shrug",
  "shoulder-opener": "wall-slide",
  "upper-back-unwind": "upper-back-roll",
  "thoracic-twist": "seated-twist",
  "low-back-unlock": "knee-hug",
  "loosen-lower-back": "cat-cow",
  "open-hips": "glute-bridge",
  "hip-flexor-reset": "half-kneeling",
  "morning-full-body": "arms-overhead-wall",
  "full-body-flow": "dead-bug",
};
export const presetArt = (id) => (PRESET_ART[id] ? sq(PRESET_ART[id]) : null);

export const TEST_ART = { head: src("wall-posture"), arms: src("arms-overhead-wall"), hips: src("knee-hug") };

export const ART = {
  hero: src("cat-cow"),
  hardware: sq("camera-mat"),
  todayCard: sq("cat-cow"),
  hardwareWide: src("camera-mat"),
  safety: sq("seated-twist"),
  workout: sq("dead-bug"),
};

// Homepage drawings (picked Dec 28): hero, the four steps, hardware.
export const HOME_ART = {
  hero: src("hero-desk-to-mat"),
  coach: src("step-coach"),
  safety: src("step-safety"),
  workout: src("step-workout"),
  journal: src("step-journal"),
  hardware: src("hardware-bridge"),
};
