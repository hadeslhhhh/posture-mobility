// Difficulty level per body area, worked out from the training journal (nothing extra is stored).
// Everyone starts at level 1. Three sessions in an area that were finished and didn't feel worse
// move it up one level (max 3). One session that felt worse, or was stopped early, moves it down one.
export const MAX_LEVEL = 3;
const GOOD_TO_LEVEL_UP = 3;

function step(state, entry) {
  const bad = entry.outcome === "stopped" || entry.feelAfter === "worse";
  for (const area of entry.areas || []) {
    const s = state[area] || (state[area] = { level: 1, good: 0 });
    if (bad) {
      s.level = Math.max(1, s.level - 1);
      s.good = 0;
    } else {
      s.good += 1;
      if (s.good >= GOOD_TO_LEVEL_UP) {
        s.level = Math.min(MAX_LEVEL, s.level + 1);
        s.good = 0;
      }
    }
  }
  return state;
}

export function areaLevels(history = []) {
  const state = [...history].sort((a, b) => new Date(a.at) - new Date(b.at)).reduce(step, {});
  return Object.fromEntries(Object.entries(state).map(([a, s]) => [a, s.level]));
}

// The level a plan for these areas may use: the lowest of them, so no area gets more than it's ready for.
export function planLevel(history, areas = []) {
  const levels = areaLevels(history);
  return Math.min(...(areas.length ? areas : ["full_body"]).map((a) => levels[a] || 1));
}

// Areas that would go up a level if this session is saved as finished and not worse.
export function levelUpsIfSaved(history, entry) {
  if (entry.outcome === "stopped" || entry.feelAfter === "worse") return [];
  const before = areaLevels(history);
  const after = areaLevels([...history, entry]);
  return (entry.areas || []).filter((a) => (after[a] || 1) > (before[a] || 1));
}
