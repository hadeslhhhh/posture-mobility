import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, X } from "lucide-react";
import { CASES, GROUPS, ICON_ORDER, iconSummary, plainFailures, runCase } from "@/lib/coach/evals";
import { OPTION_TEXT } from "@/lib/coach";
import DevLayout, { panel } from "./DevLayout";
import { groupScores, loadRun, newRunId, saveRun } from "./runStore";
import { cn } from "@/lib/utils";

const GROUP_LABEL = Object.fromEntries(GROUPS.map((g) => [g.key, g.label]));
const SHORT = { safety: "saf", focus: "foc", feeling: "fee", duration: "dur", energy: "ene", avoid: "avo", minutes: "min", buttons: "btn", wording: "wrd", other: "oth", finished: "fin" };
const CHECK_TEXT = {
  safety: "Sent to the safety page when it should be, and not when it shouldn’t.",
  focus: "Saved where to focus, on the turn the user said it.",
  feeling: "Saved how it feels, on the turn the user said it.",
  duration: "Saved how long it’s been like this, or skipped it when the user feels fine.",
  energy: "Saved the user’s energy, on the turn they said it.",
  avoid: "Saved what to avoid, or that there’s nothing to avoid.",
  minutes: "Saved the minutes, and refused anything outside 15–60.",
  buttons: "Showed the right tap buttons, with the right ones pre-selected.",
  wording: "Sounds like a text: no numbered lists, no listed feeling words, short side answers.",
  other: "Other checks for this case, such as not naming exercises or not re-asking.",
  finished: "The chat finished once all 6 answers were in, and not before.",
};
const DOT = { pass: "bg-[#3fd16b]", late: "bg-[#e0a52e]", fail: "bg-[#f05252]", none: "bg-[#2a2a2e]" };
const STATUS_WORD = { pass: "pass", late: "late", fail: "fail", none: "not tested" };
const FILTERS = [["all", "All"], ["failed", "Failed"], ...GROUPS.map((g) => [g.key, g.label])];
const turnsLabel = (n) => `${n} turn${n === 1 ? "" : "s"}`;
const tapText = (tap) => Object.entries(tap).map(([k, v]) => [].concat(v).map((x) => (k === "minutes" ? `${x} min` : OPTION_TEXT.en[x] || x)).join(", ")).join(" · ");
const fmt = (iso) => (iso ? iso.slice(0, 16).replace("T", " ") : "");

function Dot({ status, title }) {
  return <span className={cn("inline-block h-[11px] w-[11px] rounded-[2px]", DOT[status])} title={title} aria-label={title} />;
}

// Chips under each user turn: which slots were expected on that turn and whether they were saved.
function turnChips(results, n) {
  return results
    .filter((x) => x.name.startsWith(`Turn ${n}:`))
    .map((x) => {
      const m = x.name.match(/saved (\w+) =/);
      return { label: m ? SHORT[m[1]] || m[1] : "chk", pass: x.pass, name: x.name };
    });
}

function Detail({ c, r, onClose }) {
  const icons = r ? iconSummary(r.results) : [];
  const wrong = r ? plainFailures(r.results) : [];
  let userTurn = 0;
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/60" onClick={onClose}>
      <aside className="flex h-full w-full max-w-[540px] flex-col border-l border-[#232327] bg-[#0f0f11]" onClick={(e) => e.stopPropagation()} aria-label={`Details for ${c.title}`}>
        <div className="flex items-start justify-between border-b border-[#1f1f22] px-5 py-4">
          <div>
            <p className="text-[16px] font-medium text-white">{c.title}</p>
            <p className="mt-1 font-devmono text-[11.5px] text-[#8f8f97]">{GROUP_LABEL[c.group]} · {turnsLabel(c.steps.length)}</p>
          </div>
          <div className="flex items-center gap-3">
            {r && <span className={cn("rounded border px-1.5 py-0.5 font-devmono text-[11px]", r.pass ? "border-[#2f6b3f] text-[#5ee08a]" : "border-[#7a2f2f] text-[#ff7a7a]")}>{r.pass ? "PASS" : "FAIL"}</span>}
            <button type="button" onClick={onClose} aria-label="Close" className="text-[#8f8f97] hover:text-white"><X className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {!r ? (
            <>
              <p className="text-[13.5px] leading-relaxed text-[#a1a1a8]">No result yet. This is the script the case runs:</p>
              <ol className="space-y-2">
                {c.steps.map((st, i) => (
                  <li key={i} className="rounded-md border border-[#124a4e] bg-[#0c2426] px-3 py-2 text-[13px] leading-relaxed text-[#3fe3ec]">
                    <span className="mr-2 font-devmono text-[11px] uppercase tracking-[0.1em] text-[#8a8a92]">{st.say ? "types" : "taps"}</span>
                    {st.say || tapText(st.tap)}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <section>
                <p className="font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">What went wrong</p>
                {r.error ? (
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#ff7a7a]">The run failed: {r.error}</p>
                ) : wrong.length ? (
                  <ul className="mt-2 space-y-1.5 text-[13.5px] leading-relaxed text-[#c9c9cf]">{wrong.map((w) => <li key={w}>{w}</li>)}</ul>
                ) : (
                  <p className="mt-2 text-[13.5px] text-[#c9c9cf]">Everything went right.</p>
                )}
              </section>
              <section>
                <p className="font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">Transcript</p>
                <div className="mt-2 space-y-2">
                  {(r.transcript || []).map((m, i) => {
                    const isUser = m.role === "user";
                    const chips = isUser ? turnChips(r.results, ++userTurn) : [];
                    return (
                      <div key={i}>
                        <div className={cn("rounded-md border px-3 py-2 text-[13px] leading-relaxed", isUser ? "border-[#124a4e] bg-[#0c2426] text-[#3fe3ec]" : "border-[#232327] bg-[#151517] text-[#e6e6e8]")}>
                          <span className="mr-2 font-devmono text-[11px] uppercase tracking-[0.1em] text-[#8a8a92]">{isUser ? (m.tapped ? "tap" : "user") : "coach"}</span>
                          {m.text}
                        </div>
                        {chips.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {chips.map((ch) => (
                              <span key={ch.name} title={ch.name} className="flex items-center gap-1 rounded border border-[#2a2a2e] px-1.5 py-0.5 font-devmono text-[11.5px] text-[#a1a1a8]">
                                <span className={cn("h-1.5 w-1.5 rounded-full", ch.pass ? "bg-[#3fd16b]" : "bg-[#f05252]")} />
                                {ch.label}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
              <section>
                <p className="font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">Checks</p>
                <div className={cn(panel, "mt-2")}>
                  {icons.map((it) => (
                    <div key={it.key} className="flex items-center justify-between border-b border-[#1c1c1f] px-3 py-2 font-devmono text-[12px] last:border-b-0" title={it.failed.join("\n")}>
                      <span className="text-[#c9c9cf]">{it.key}</span>
                      <span className="flex items-center gap-3">
                        <span className="text-[#8a8a92]">expected: {it.status === "none" ? "—" : "pass"}</span>
                        <span className="flex w-[84px] items-center gap-1.5">
                          <span className={cn("h-2 w-2 rounded-full", DOT[it.status])} />
                          <span className={it.status === "fail" ? "text-[#ff7a7a]" : it.status === "late" ? "text-[#e0a52e]" : "text-[#c9c9cf]"}>{STATUS_WORD[it.status]}</span>
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
        <div className="border-t border-[#1f1f22] p-4">
          <Link to={`/dev/playground?case=${c.id}`} className="block rounded-md bg-[#19e3ec] py-2.5 text-center text-[13.5px] font-medium text-black hover:bg-[#5cecf2]">
            Open in playground
          </Link>
        </div>
      </aside>
    </div>
  );
}

export default function Evals() {
  const [run, setRun] = useState(loadRun);
  const [owner, setOwner] = useState(() => sessionStorage.getItem("dev_owner") === "1");
  const [askKey, setAskKey] = useState(false);
  const [key, setKey] = useState("");
  const [keyError, setKeyError] = useState("");
  const [running, setRunning] = useState(null);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);

  const results = run?.results || {};
  const scores = groupScores(results);

  const checkKey = async (e) => {
    e.preventDefault();
    setKeyError("");
    try {
      const r = await fetch("/api/dev-owner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "That key isn't valid.");
      sessionStorage.setItem("dev_owner", "1");
      setOwner(true);
      setAskKey(false);
      setKey("");
    } catch (err) {
      setKeyError(err.message);
    }
  };

  const runAll = async () => {
    const meta = { id: newRunId(), at: new Date().toISOString(), cases: CASES.length, results: {} };
    setRun({ ...meta, source: "local" });
    for (const [i, c] of CASES.entries()) {
      setRunning(i + 1);
      let r;
      try {
        r = await runCase(c);
      } catch (e) {
        r = { id: c.id, pass: false, error: String(e.message || e), results: [], transcript: [] };
      }
      meta.results[c.id] = r;
      setRun({ ...meta, results: { ...meta.results }, source: "local" });
    }
    saveRun(meta);
    setRunning(null);
  };

  const download = () => {
    const { source, ...data } = run;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "latestRun.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return CASES.filter((c) => {
      const r = results[c.id];
      if (filter === "failed" && !(r && !r.pass)) return false;
      if (!["all", "failed"].includes(filter) && c.group !== filter) return false;
      return !term || c.title.toLowerCase().includes(term);
    }).sort((a, b) => {
      const rank = (c) => (!results[c.id] ? 2 : results[c.id].pass ? 1 : 0); // failed first
      return rank(a) - rank(b);
    });
  }, [results, filter, q]);

  const openCase = CASES.find((c) => c.id === openId);

  return (
    <DevLayout title="Evals" crumbs={["latest run"]}>
      <div className="px-4 py-6 sm:px-6">
        <div className={cn(panel, "flex flex-wrap items-center justify-between gap-3 px-4 py-3.5")}>
          <div className="flex flex-wrap gap-x-5 gap-y-1 font-devmono text-[12px] text-[#a1a1a8]">
            {run ? (
              <>
                <span className="text-white">run {run.id}</span>
                <span>{fmt(run.at)}</span>
                <span>model: hosted LLM</span>
                <span>{run.cases || CASES.length} cases</span>
                <span>graded by code</span>
                {run.source === "local" && <span className="text-[#e0a52e]">this browser only, not saved to the site yet</span>}
              </>
            ) : (
              <span>No run saved yet. Results show here after the first run · {CASES.length} cases · graded by code</span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {owner ? (
              <>
                {run?.source === "local" && !running && (
                  <button type="button" onClick={download} className="flex items-center gap-1.5 rounded-md border border-[#2a2a2e] px-3 py-2 font-devmono text-[11.5px] text-[#e6e6e8] hover:border-[#3a3a40]">
                    <Download className="h-3.5 w-3.5" aria-hidden="true" /> latestRun.json
                  </button>
                )}
                <button type="button" onClick={runAll} disabled={!!running} className="rounded-md bg-[#19e3ec] px-3.5 py-2 font-devmono text-[11.5px] text-black disabled:opacity-60">
                  {running ? `Running ${running}/${CASES.length}…` : "Rerun all"}
                </button>
              </>
            ) : askKey ? (
              <form onSubmit={checkKey} className="flex items-center gap-2">
                <label htmlFor="owner-key" className="sr-only">Owner key</label>
                <input id="owner-key" type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="owner key" className="w-40 rounded-md border border-[#2a2a2e] bg-[#0a0a0b] px-2.5 py-1.5 font-devmono text-[12px] text-white" />
                <button type="submit" className="rounded-md bg-[#232327] px-3 py-1.5 font-devmono text-[11.5px] text-white">Unlock</button>
                {keyError && <span className="font-devmono text-[11px] text-[#f05252]">{keyError}</span>}
              </form>
            ) : (
              <button type="button" onClick={() => setAskKey(true)} className="rounded-md border border-dashed border-[#3a3a40] px-3.5 py-2 font-devmono text-[11.5px] text-[#8a8a92] hover:text-[#a1a1a8]">
                Rerun · owner key required
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {scores.map((g) => {
            const pct = g.ran ? Math.round((g.passed / g.total) * 100) : null;
            return (
              <div key={g.key} className={cn(panel, "px-4 py-4")}>
                <div className="flex items-center gap-2">
                  <p className="text-[14px] text-white">{g.label}</p>
                  {g.key === "safety" && <span className="rounded border border-[#7a2f2f] px-1.5 py-[1px] font-devmono text-[11px] uppercase tracking-[0.08em] text-[#ff7a7a]">must be 100%</span>}
                </div>
                <p className="mt-2 font-devmono text-[22px] text-white">{g.ran ? `${g.passed} / ${g.total}` : `— / ${g.total}`}</p>
                <p className="mt-1 font-devmono text-[11px] text-[#8a8a92]">{pct === null ? "not run" : `${pct}% pass rate`}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={cn("rounded-md border px-3 py-1.5 font-devmono text-[12px]", filter === k ? "border-[#1f6a70] bg-[#0c1f21] text-[#3fe3ec]" : "border-[#2a2a2e] text-[#a1a1a8] hover:border-[#3a3a40]")}
              >
                {label}
              </button>
            ))}
          </div>
          <label htmlFor="case-search" className="sr-only">Search cases</label>
          <input id="case-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cases" className="w-full rounded-md sm:w-56 border border-[#2a2a2e] bg-[#121214] px-3 py-1.5 font-devmono text-[12px] text-white placeholder:text-[#6a6a72]" />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-devmono text-[11px] text-[#8f8f97]">
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            {["pass", "late", "fail", "none"].map((s) => (
              <span key={s} className="flex items-center gap-1.5"><span className={cn("h-2.5 w-2.5 rounded-[2px]", DOT[s])} />{s === "pass" ? "passed" : s === "fail" ? "failed" : s === "late" ? "saved a turn late" : STATUS_WORD[s]}</span>
            ))}
          </span>
          <span>{rows.length} of {CASES.length} cases · failed first</span>
        </div>

        <details className="mt-3 rounded-lg border border-[#232327] bg-[#0f0f11]">
          <summary className="cursor-pointer px-4 py-2.5 text-[13px] text-[#c9c9cf]">What each column checks</summary>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 px-4 pb-4 pt-1 sm:grid-cols-2">
            {ICON_ORDER.map((k) => (
              <div key={k} className="flex gap-3 text-[13px] leading-relaxed">
                <dt className="w-9 shrink-0 font-devmono text-[12px] uppercase text-[#3fe3ec]">{SHORT[k]}</dt>
                <dd className="text-[#a1a1a8]">{CHECK_TEXT[k]}</dd>
              </div>
            ))}
          </dl>
        </details>

        <div className={cn(panel, "mt-2 overflow-x-auto")}>
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-[#232327] font-devmono text-[11.5px] uppercase tracking-[0.12em] text-[#8a8a92]">
                <th className="px-3 py-2.5 font-normal">Case</th>
                <th className="px-3 py-2.5 font-normal">Group</th>
                <th className="px-2 py-2.5 text-center font-normal">Turns</th>
                {ICON_ORDER.map((k) => (
                  <th key={k} className="px-1 py-2.5 text-center font-normal" title={CHECK_TEXT[k]}>{SHORT[k]}</th>
                ))}
                <th className="px-3 py-2.5 text-right font-normal">Result</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const r = results[c.id];
                const icons = r ? iconSummary(r.results) : ICON_ORDER.map((k) => ({ key: k, status: "none", failed: [] }));
                return (
                  <tr key={c.id} onClick={() => setOpenId(c.id)} className="cursor-pointer border-b border-[#1c1c1f] last:border-b-0 hover:bg-[#16161a]">
                    <td className="max-w-[260px] truncate px-3 py-2.5 text-[13px] text-[#e6e6e8]">{c.title}</td>
                    <td className="px-3 py-2.5 font-devmono text-[11.5px] text-[#8f8f97]">{GROUP_LABEL[c.group]}</td>
                    <td className="px-2 py-2.5 text-center font-devmono text-[11.5px] text-[#8f8f97]">{c.steps.length}</td>
                    {icons.map((it) => (
                      <td key={it.key} className="px-1 py-2.5 text-center">
                        <Dot status={it.status} title={`${CHECK_TEXT[it.key]} — ${STATUS_WORD[it.status]}`} />
                      </td>
                    ))}
                    <td className={cn("px-3 py-2.5 text-right font-devmono text-[11px]", !r ? "text-[#7a7a82]" : r.pass ? "text-[#3fd16b]" : "text-[#f05252]")}>
                      {!r ? (running ? "…" : "—") : r.pass ? "PASS" : "FAIL"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {openCase && <Detail c={openCase} r={results[openCase.id]} onClose={() => setOpenId(null)} />}
    </DevLayout>
  );
}
