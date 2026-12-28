// Where the eval results shown on the developer site come from.
// 1. latestRun.json in the repo: the run the owner saved and committed. Everyone sees this one.
// 2. Anyone can rerun. Their run is kept in their own browser (localStorage) and they can switch between it
//    and the saved run. The owner downloads a good run and commits it as latestRun.json.
import committed from "./latestRun.json";
import { CASES, GROUPS } from "@/lib/coach/evals";

const KEY = "dev_latest_run";

// The run committed to the repo: what every visitor sees first.
export function loadSaved() {
  return committed?.results ? { ...committed, source: "saved" } : null;
}

// A run this visitor did in their own browser.
export function loadLocal() {
  try {
    const local = JSON.parse(localStorage.getItem(KEY) || "null");
    return local?.results ? { ...local, source: "local" } : null;
  } catch {
    return null;
  }
}

export function loadRun() {
  return loadSaved() || loadLocal();
}

// One full rerun per browser per day: 35 cases is a few hundred model calls.
const LIMIT_KEY = "dev_eval_reruns";
export const RERUNS_PER_DAY = 1;
const today = () => new Date().toLocaleDateString("en-CA");
export function rerunsLeft() {
  try {
    const c = JSON.parse(localStorage.getItem(LIMIT_KEY) || "{}");
    return RERUNS_PER_DAY - (c.day === today() ? c.n : 0);
  } catch {
    return RERUNS_PER_DAY;
  }
}
export function markRerun() {
  try {
    const n = RERUNS_PER_DAY - rerunsLeft() + 1;
    localStorage.setItem(LIMIT_KEY, JSON.stringify({ day: today(), n }));
  } catch {
    /* ignore */
  }
}

export function saveRun(run) {
  try {
    localStorage.setItem(KEY, JSON.stringify(run));
  } catch {
    /* ignore */
  }
}

export function newRunId() {
  return "run_" + Math.random().toString(16).slice(2, 8);
}

// Pass counts per topic group, from a run's results ({ [caseId]: result }).
export function groupScores(results = {}) {
  return GROUPS.map((g) => {
    const ids = g.ids.filter((id) => CASES.some((c) => c.id === id));
    const passed = ids.filter((id) => results[id]?.pass).length;
    return { ...g, total: ids.length, passed, ran: ids.filter((id) => results[id]).length };
  });
}

export function passCount(results = {}) {
  return Object.values(results).filter((r) => r.pass).length;
}
