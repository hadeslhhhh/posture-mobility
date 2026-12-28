// Where the eval results shown on the developer site come from.
// 1. latestRun.json in the repo: the run the owner saved and committed. Everyone sees this one.
// 2. A run the owner just did in this browser (kept in localStorage) replaces it on this browser only,
//    until it is downloaded and committed as latestRun.json.
import committed from "./latestRun.json";
import { CASES, GROUPS } from "@/lib/coach/evals";

const KEY = "dev_latest_run";

export function loadRun() {
  try {
    const local = JSON.parse(localStorage.getItem(KEY) || "null");
    if (local?.results) return { ...local, source: "local" };
  } catch {
    /* ignore */
  }
  return committed?.results ? { ...committed, source: "committed" } : null;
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
