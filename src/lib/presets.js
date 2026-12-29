// Ready-made workouts for the Workouts page and the Today "Quick resets".
// Each one is just a set of answers. Tapping it still goes through the safety check,
// and the routine itself is built by the same rule-based plan builder as a check-in.

export const PRESETS = [
  { id: "desk-neck", title: "Desk neck release", areas: ["neck", "shoulders"], group: "neck", minutes: 15, level: "Gentle", photo: "neck release at a desk" },
  { id: "shoulder-opener", title: "Shoulder opener", areas: ["shoulders", "upper_back"], group: "neck", minutes: 20, level: "Gentle", photo: "arms open in a doorway" },
  { id: "upper-back-unwind", title: "Upper back unwind", areas: ["upper_back"], group: "upper_back", minutes: 15, level: "Gentle", photo: "hands behind head, lying down" },
  { id: "thoracic-twist", title: "Thoracic twist", areas: ["upper_back"], group: "upper_back", minutes: 20, level: "Moderate", photo: "seated twist on a mat" },
  { id: "low-back-unlock", title: "Low back unlock", areas: ["lower_back"], group: "lower_back", minutes: 15, level: "Gentle", photo: "knees rocking side to side" },
  { id: "loosen-lower-back", title: "Loosen your lower back", areas: ["lower_back", "hips"], group: "lower_back", minutes: 20, level: "Gentle", photo: "foam roller on the floor" },
  { id: "open-hips", title: "Open your hips", areas: ["hips", "glutes"], group: "hips", minutes: 15, level: "Gentle", photo: "figure four stretch" },
  { id: "hip-flexor-reset", title: "Hip flexor reset", areas: ["hips"], group: "hips", minutes: 20, level: "Moderate", photo: "half kneeling hip stretch" },
  { id: "hamstring-ease", title: "Ease tight hamstrings", areas: ["legs"], group: "legs", minutes: 15, level: "Gentle", photo: "seated forward reach" },
  { id: "easy-knees", title: "Easy on the knees", areas: ["knees"], group: "knees", minutes: 15, level: "Gentle", photo: "supported squat holding a chair" },
  { id: "morning-full-body", title: "Morning full body", areas: ["full_body"], group: "full_body", minutes: 20, level: "Gentle", photo: "morning stretch by a window" },
  { id: "full-body-flow", title: "Full body flow", areas: ["full_body"], group: "full_body", minutes: 30, level: "Moderate", photo: "standing forward fold" },
];

export const GROUPS = [
  { id: "all", label: "All" },
  { id: "neck", label: "Neck + shoulders" },
  { id: "upper_back", label: "Upper back" },
  { id: "lower_back", label: "Lower back" },
  { id: "hips", label: "Hips" },
  { id: "legs", label: "Legs" },
  { id: "knees", label: "Knees" },
  { id: "full_body", label: "Full body" },
];

export const LENGTHS = [
  { id: "any", label: "Any length", ok: () => true },
  { id: "15", label: "15 min", ok: (m) => m === 15 },
  { id: "20", label: "20 min", ok: (m) => m === 20 },
  { id: "30", label: "30 min +", ok: (m) => m >= 30 },
];

export const groupLabel = (p) => GROUPS.find((g) => g.id === p.group)?.label || "";

// The answers a preset stands for, in the same shape a finished check-in saves.
export function presetTags(p) {
  return {
    areas: p.areas,
    feel: ["stiff"],
    duration: "days",
    energy: p.level === "Gentle" ? "low" : "ok",
    minutes: p.minutes,
    avoid: [],
    avoidText: [],
    goal: p.title,
  };
}
