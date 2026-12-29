// Illustrations in public/art. Moves without a drawing yet fall back to the placeholder.
const base = import.meta.env.BASE_URL;
const src = (name) => `${base}art/${name}.webp`;
const sq = (name) => `${base}art/${name}-sq.webp`; // one pose, square crop

export const MOVE_ART = {
  "upper-back-roll": "upper-back-roll",
  "hip-flexor-stretch": "half-kneeling",
  "knee-to-chest": "knee-hug",
  "cat-cow": "cat-cow",
  "glute-bridge": "glute-bridge",
  "dead-bug": "dead-bug",
  "wall-posture-reset": "wall-posture",
};

// Drawings for the easier versions, by easier-move name
const EASIER_ART = {
  "Shoulder rolls": "shoulder-shrug",
  "Seated twist": "seated-twist",
  "One knee at a time": "knee-hug",
};

export function moveArt(item, square = false) {
  if (!item) return null;
  const pick = square ? sq : src;
  if (item.swapped) return EASIER_ART[item.name] ? pick(EASIER_ART[item.name]) : null;
  const name = MOVE_ART[item.moveId];
  return name ? pick(name) : null;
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
