// ============================================================================
// STUB: plan builder (RAG step in the PRD).
// Today: a scoring rule over the local library. Later: retrieve with these same
// filters, then let the model pick, order and dose moves. Keep the output shape.
// ============================================================================
import { LIBRARY, LIBRARY_BY_ID, SAFE_DEFAULTS, isBlocked } from "../library";
import { AREA_LABELS, PATTERNS, PHASES } from "../labels";
import { planLevel } from "./levels";
import { REST_SECONDS, doseText, perRep, unitRange, unitSeconds } from "../doses";

// Distinct moves per phase by session length. Longer sessions add more moves first, then repeat the
// activate + integrate block as extra sets (up to 3) instead of stretching one move for minutes.
const QUOTAS = {
  15: { release: 2, stretch: 2, activate: 2, integrate: 2 },
  20: { release: 2, stretch: 3, activate: 3, integrate: 2 },
  30: { release: 2, stretch: 3, activate: 3, integrate: 3 },
  45: { release: 3, stretch: 4, activate: 4, integrate: 3 },
};

// Any minutes from 15 to 45: use the nearest length's move count (ties go shorter).
function quotaFor(minutes) {
  const n = Number(minutes) || 30;
  const keys = Object.keys(QUOTAS).map(Number);
  const best = keys.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
  return QUOTAS[best];
}

// How long each move runs comes from its dose (src/lib/doses.js): reps, hold time and the
// most sets the published sheet gives. The plan only changes how many sets (or holds) each
// move gets, between that move's min and max, and never goes past the max.
const sum = (items, f) => items.reduce((s, i) => s + f(i), 0);
const isBlock = (i) => i.phase === "activate" || i.phase === "integrate";
const releaseRange = (i) => i.dose.seconds.map((x) => x * (i.sides === 2 ? 2 : 1));
// Activate + integrate sets each get a 15 s rest after them; stretch and release don't.
const unitCost = (i) => i.unitSec + (isBlock(i) ? REST_SECONDS : 0);
const itemSeconds = (i) => (i.dose.kind === "time" ? i.seconds : i.units * unitCost(i));
const PHASE_ORDER = PHASES.map((p) => p.id);
const byPhase = (a, b) => PHASE_ORDER.indexOf(a.phase) - PHASE_ORDER.indexOf(b.phase);

// Fill the minutes: first more sets of the activate + integrate moves (round by round), then more
// stretch holds, then longer release, never past a move's max or 30 s past the time asked for.
function fitToMinutes(items, minutes) {
  const target = (minutes || 30) * 60;
  for (const i of items) if (i.dose.kind === "time") i.seconds = releaseRange(i)[0];
  let total = sum(items, itemSeconds);
  for (let guard = 0; guard < 300 && total < target - 30; guard += 1) {
    const grow = [
      ...items.filter((i) => isBlock(i) && i.units < unitRange(i)[1]).sort((x, y) => x.units - y.units),
      ...items.filter((i) => i.phase === "stretch" && i.units < unitRange(i)[1]).sort((x, y) => x.units - y.units),
      ...items.filter((i) => i.dose.kind === "time" && i.seconds < releaseRange(i)[1]).sort((x, y) => x.seconds - y.seconds),
    ];
    const step = (i) => (i.dose.kind === "time" ? 15 : unitCost(i));
    const next = grow.find((i) => total + step(i) <= target + 30);
    if (!next) break;
    if (next.dose.kind === "time") next.seconds += 15;
    else next.units += 1;
    total += step(next);
  }
  return total;
}

// Core moves that suit almost anyone. When the user's areas can't fill the time even at every
// move's full sets, these are added (one at a time) instead of ending the session early.
const CORE_FILLERS = ["dead-bug", "glute-bridge", "bird-dog", "forearm-plank", "lying-march", "floor-crunch"];

// One step per move for release and stretch; activate + integrate run as a circuit:
// round 1 is every move once, round 2 the moves with 2+ sets, and so on, with a 15 s rest
// step after each set.
function toSteps(items) {
  const steps = [];
  for (const i of items.filter((x) => !isBlock(x))) steps.push({ ...i, seconds: itemSeconds(i), set: 1, sets: i.dose.kind === "time" ? 1 : i.units });
  const block = items.filter(isBlock);
  const rounds = Math.max(0, ...block.map((i) => i.units));
  for (let r = 1; r <= rounds; r += 1) {
    for (const i of block) {
      if (i.units < r) continue;
      steps.push({ ...i, key: `${i.key}-s${r}`, seconds: i.unitSec, set: r, sets: i.units });
      steps.push({ key: `${i.key}-s${r}-rest`, phase: "rest", name: "Rest", seconds: REST_SECONDS });
    }
  }
  if (steps.length && steps[steps.length - 1].phase === "rest") steps.pop();
  return steps;
}

// What a finished workout keeps so it can be done again: moves and their sets, not the steps.
export function savePlanShape(plan) {
  const seen = new Map();
  for (const s of plan.items) if (s.moveId && !seen.has(s.moveId)) seen.set(s.moveId, { id: s.moveId, units: s.sets || 1, seconds: s.dose?.kind === "time" ? s.seconds : undefined, why: s.why });
  return [...seen.values()];
}

// Rebuild a saved workout with the current library and doses.
export function planFromShape(shape, title) {
  const items = shape
    .map((m, n) => {
      const move = LIBRARY_BY_ID[m.id];
      if (!move) return null;
      const it = toItem(move, { areas: [] }, [], n);
      it.why = m.why || it.why;
      const [lo, hi] = unitRange(move);
      it.units = Math.min(hi, Math.max(lo, m.units || lo));
      if (move.dose.kind === "time") it.seconds = Math.min(releaseRange(it)[1], Math.max(releaseRange(it)[0], m.seconds || releaseRange(it)[0]));
      return it;
    })
    .filter(Boolean)
    .sort(byPhase);
  const steps = toSteps(items);
  return {
    title,
    note: "The same moves and sets as last time.",
    items: steps,
    redo: true,
    totalSeconds: steps.reduce((s, i) => s + i.seconds, 0),
  };
}

function whyFor(move, tags, patterns) {
  const hit = move.patterns.find((p) => patterns.includes(p));
  if (hit) return PATTERNS[hit];
  const area = move.areas.find((a) => tags.areas.includes(a));
  if (area && area !== "full_body") {
    const feel = (tags.feel || []).includes("sore") ? "sore" : "tight";
    return `${AREA_LABELS[area]} feels ${feel}`;
  }
  return "Whole-body balance";
}

function toItem(move, tags, patterns, index) {
  return {
    key: `${move.id}-${index}`,
    moveId: move.id,
    name: move.name,
    phase: move.phase,
    position: move.position,
    sides: move.sides || 1,
    dose: move.dose,
    doseText: doseText(move),
    reps: move.dose.reps,
    hold: move.dose.hold,
    perRep: move.dose.kind === "reps" ? perRep(move.dose, move.phase) : undefined,
    units: unitRange(move)[0],
    unitSec: unitSeconds(move),
    seconds: 0,
    cue: move.cue,
    why: whyFor(move, tags, patterns),
  };
}

// Release and stretch run lying -> seated -> standing, so people get up from the floor once.
const POSITION_ORDER = ["lying on back", "lying on side", "lying face down", "plank", "kneeling", "seated on floor", "seated", "standing"];
const posRank = (m) => {
  const i = POSITION_ORDER.findIndex((p) => m.position.toLowerCase().startsWith(p));
  return i === -1 ? POSITION_ORDER.length : i;
};

/**
 * Rules (decided):
 * 1. Never two moves with the same main muscle in one phase; release/stretch ordered by position,
 *    activate/integrate from easier to harder.
 * 2. Only moves for the user's areas (or whole-body moves). If an area runs short, the phase gets
 *    fewer moves and each one runs longer, instead of borrowing from other areas.
 * 3. Small rotation: moves from the last session lose a little score, except each phase's top move.
 * 4. Difficulty: only moves up to the user's level for these areas; level 1 on low-energy days.
 *
 * @param {{ tags: object, patterns: string[], history?: object[], attempt?: number }} input
 */
export async function buildPlan({ tags, patterns, history = [], attempt = 0, checked = true }) {
  await new Promise((r) => setTimeout(r, 700));

  const quota = quotaFor(tags.minutes);
  const avoid = new Set(tags.avoid);
  const low = tags.energy === "low";
  const wholeBody = tags.areas.includes("full_body") || !tags.areas.length;
  const level = low ? 1 : planLevel(history, tags.areas);
  const last = history.length ? history[history.length - 1] : null;
  const lastMoves = new Set(last?.moveIds || []);

  // Moves for one specific direction (e.g. knees caving in vs bowing out) only once a check found it.
  const unlocked = new Set(tags.directions || []);
  const forArea = (m) => wholeBody || m.areas.includes("full_body") || m.areas.some((a) => tags.areas.includes(a));
  const usable = LIBRARY.filter(
    (m) => !isBlocked(m, avoid) && (!m.directions || m.directions.some((d) => unlocked.has(d))) && forArea(m) && m.level <= level
  );
  const base = (m) =>
    m.patterns.filter((p) => patterns.includes(p)).length * 3 +
    m.areas.filter((a) => tags.areas.includes(a)).length * 2 +
    (m.areas.includes("full_body") ? 0.5 : 0) +
    (m.level === level ? 1 : 0) - // the user's current challenge comes first
    (low && m.intensity === 2 ? 4 : 0) +
    (attempt ? ((m.id.length * (attempt + 3)) % 5) / 10 : 0); // a little variety on retries

  const items = [];
  const shortfalls = [];
  // Whole body: spread the picks across the body. Each body area already used in this plan makes
  // the next move for that area score lower, so it doesn't fill up with neck and shoulder moves
  // (the library lists those first, and every move scores the same for "full body").
  const areaUse = {};
  const spread = (m) => (wholeBody ? -1.5 * m.areas.filter((a) => a !== "full_body").reduce((n, a) => n + (areaUse[a] || 0), 0) : 0);
  for (const phase of PHASES) {
    const pool = usable.filter((m) => m.phase === phase.id);
    const score = (m, first) => base(m) + spread(m) - (!first && lastMoves.has(m.id) ? 1.5 : 0);
    const picks = [];
    const muscles = new Set();
    while (picks.length < quota[phase.id]) {
      const left = pool.filter((m) => !picks.includes(m) && !muscles.has(m.muscle));
      if (!left.length) break;
      const best = left.reduce((a, b) => (score(b, !picks.length) > score(a, !picks.length) ? b : a));
      muscles.add(best.muscle);
      picks.push(best);
      for (const a of best.areas) areaUse[a] = (areaUse[a] || 0) + 1;
    }
    if (picks.length < quota[phase.id]) shortfalls.push({ phase: phase.id, wanted: quota[phase.id], got: picks.length });
    const ordered =
      phase.id === "release" || phase.id === "stretch"
        ? picks.sort((a, b) => posRank(a) - posRank(b))
        : picks.sort((a, b) => a.level - b.level || posRank(a) - posRank(b));
    for (const move of ordered) items.push(toItem(move, tags, patterns, items.length));
  }

  let total = fitToMinutes(items, tags.minutes);
  const askedFor = (tags.minutes || 30) * 60;
  // Still short at full sets: add core moves until the time is filled.
  const fillers = [];
  for (const id of CORE_FILLERS) {
    if (total >= askedFor - 90) break;
    const move = LIBRARY_BY_ID[id];
    if (!move || items.some((i) => i.moveId === id) || isBlocked(move, avoid) || move.level > level || (low && move.intensity === 2)) continue;
    const it = toItem(move, tags, patterns, items.length);
    it.why = "Core work to round out your time";
    items.push(it);
    fillers.push(move.name);
    items.sort(byPhase);
    total = fitToMinutes(items, tags.minutes);
  }
  const steps = toSteps(items);

  const focus = tags.areas.filter((a) => a !== "full_body").map((a) => AREA_LABELS[a].toLowerCase());
  const title = focus.length ? `A reset for your ${focus.join(" and ")}` : "A whole-body reset";
  const energyNote = low ? " You're low on energy today, so we keep it gentle." : "";
  const note = (patterns.length
    ? `Your check showed: ${patterns.map((p) => PATTERNS[p].toLowerCase()).join(", ")}. So we release and stretch what's tight first, then wake up what's gone quiet.`
    : checked
      ? "Nothing stood out in your movement check, so this keeps things balanced: release, stretch, activate, then put it together."
      : "A balanced routine: release, stretch, activate, then put it together.") + energyNote;

  const stepTotal = steps.reduce((s, i) => s + i.seconds, 0);
  const fullNote =
    (fillers.length ? `${note} To fill your time, we added core work (${fillers.join(", ").toLowerCase()}).` : note) +
    (stepTotal < askedFor - 90 ? ` At full sets this comes to about ${Math.round(stepTotal / 60)} minutes, a little shorter than you asked for.` : "");
  return {
    title,
    note: fullNote,
    items: steps,
    level,
    shortfalls,
    totalSeconds: steps.reduce((s, i) => s + i.seconds, 0),
  };
}

export function safeDefaultPlan(tags) {
  const area = tags.areas.find((a) => SAFE_DEFAULTS[a]) || "full_body";
  const avoid = new Set(tags.avoid);
  const items = SAFE_DEFAULTS[area].map((id) => LIBRARY_BY_ID[id]).filter((m) => !isBlocked(m, avoid)).map((m, i) => toItem(m, tags, [], i));
  fitToMinutes(items, Math.min(tags.minutes || 15, 20));
  const steps = toSteps(items);
  return {
    title: "A gentle reset",
    note: "A short, gentle routine to keep things easy today.",
    items: steps,
    totalSeconds: steps.reduce((s, i) => s + i.seconds, 0),
    fallback: true,
  };
}
