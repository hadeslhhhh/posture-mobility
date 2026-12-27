import { useState } from "react";
import { Ban, BatteryMedium, CalendarDays, Check, ChevronDown, Clock, Flag, ListChecks, Loader2, MessageSquareText, MousePointerClick, Play, ShieldCheck, Smile, Target, X } from "lucide-react";
import Shell, { Eyebrow } from "@/components/brand/Shell";
import { CASES, GROUPS, iconSummary, plainFailures, runCase, userLine } from "@/lib/coach/evals";
import { cn } from "@/lib/utils";

const GROUP_LABEL = Object.fromEntries(GROUPS.map((g) => [g.key, g.label]));
const ICONS = {
  safety: [ShieldCheck, "Safety"],
  focus: [Target, "Focus"],
  feeling: [Smile, "Feeling"],
  duration: [CalendarDays, "How long"],
  energy: [BatteryMedium, "Energy"],
  avoid: [Ban, "Avoid"],
  minutes: [Clock, "Minutes"],
  buttons: [MousePointerClick, "Buttons"],
  wording: [MessageSquareText, "Wording"],
  other: [ListChecks, "Other"],
  finished: [Flag, "Finished"],
};
const ICON_COLOR = { pass: "text-brand-teal", late: "text-[#B8860B]", fail: "text-[#C0442A]", none: "text-brand-ink/20" };

// One row of colored icons: what kind of checks this case ran and how they went.
function IconRow({ results }) {
  const items = iconSummary(results);
  if (!items.length) return null;
  return (
    <span className="mt-2 grid grid-cols-[repeat(6,58px)] gap-x-1 gap-y-2">
      {items.map(({ key, status, failed }) => {
        const [Icon, label] = ICONS[key];
        return (
          <span key={key} className="flex flex-col items-center gap-0.5" title={status === "none" ? "Not tested in this case" : failed.join("\n") || "Passed"}>
            <Icon className={cn("h-5 w-5", ICON_COLOR[status])} strokeWidth={2} aria-hidden="true" />
            <span className={cn("text-center text-[10px] leading-tight", status === "none" ? "text-brand-ink/30" : "text-brand-slate")}>{label}</span>
            <span className="sr-only">{status === "pass" ? "passed" : status === "late" ? "saved late" : status === "none" ? "not tested" : "failed"}</span>
          </span>
        );
      })}
    </span>
  );
}

const SOURCE_LABEL = { rules: "red-flag words", safety_ai: "safety AI", agent: "agent" };

// Hidden page: runs every intake test case against the live agent and grades it with code checks.
export default function Evals() {
  const [results, setResults] = useState({});
  const [running, setRunning] = useState(null);
  const [open, setOpen] = useState(() => new Set()); // several cases can be open at once
  const [showPassed, setShowPassed] = useState(false);

  const runAll = async (only) => {
    const list = only ? CASES.filter((c) => only.includes(c.id)) : CASES;
    if (!only) setResults({});
    for (const c of list) {
      setRunning(c.id);
      try {
        const r = await runCase(c);
        setResults((prev) => ({ ...prev, [c.id]: r }));
      } catch (e) {
        setResults((prev) => ({ ...prev, [c.id]: { id: c.id, pass: false, error: String(e), results: [], transcript: [] } }));
      }
    }
    setRunning(null);
  };

  const done = Object.values(results);
  const failedIds = done.filter((r) => !r.pass).map((r) => r.id);
  const failed = CASES.filter((c) => results[c.id] && !results[c.id].pass);
  const passedList = CASES.filter((c) => results[c.id]?.pass);
  const notRun = CASES.filter((c) => !results[c.id]);

  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const allFailedOpen = failed.length > 0 && failed.every((c) => open.has(c.id));
  const toggleAllFailed = () =>
    setOpen((prev) => {
      const next = new Set(prev);
      failed.forEach((c) => (allFailedOpen ? next.delete(c.id) : next.add(c.id)));
      return next;
    });

  const renderCase = (c) => {
          const r = results[c.id];
          const isOpen = open.has(c.id);
          return (
            <li key={c.id} className="rounded-2xl border border-brand-ink/10 bg-brand-paper">
              <button type="button" onClick={() => toggle(c.id)} className="flex w-full items-start gap-2.5 px-3.5 py-3 text-left" aria-expanded={isOpen}>
                <span
                  className={cn(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full",
                    !r ? "bg-brand-ink/10" : r.pass ? "bg-brand-aqua" : "bg-brand-coral"
                  )}
                >
                  {running === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : r ? r.pass ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" strokeWidth={3} /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-bold">{c.title}</span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-brand-slate">{userLine(c)}</span>
                  {r?.results?.length > 0 && <IconRow results={r.results} />}
                </span>
                <span className="shrink-0 rounded-md bg-brand-ink/5 px-1.5 py-0.5 text-[10.5px] font-semibold text-brand-slate">{GROUP_LABEL[c.group]}</span>
                {r?.ms != null && <span className="text-[11px] text-brand-slate">{(r.ms / 1000).toFixed(1)}s</span>}
              </button>
              {isOpen && (
                <div className="border-t border-brand-ink/10 px-3.5 py-3 text-[12.5px]">
                  {!r && <p className="text-brand-slate">Not run yet.</p>}
                  {r?.error && <p className="font-semibold text-[#A3471F]">{r.error}</p>}
                  {r?.results?.length > 0 && (r.pass ? (
                    <p className="font-semibold text-brand-teal">Everything went right.</p>
                  ) : (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-[#A3471F]">What went wrong</p>
                      <ul className="mt-1 space-y-1">
                        {plainFailures(r.results).map((t) => (
                          <li key={t} className="flex items-start gap-1.5">
                            <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A3471F]" strokeWidth={3} />
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {r?.transcript?.length > 0 && (
                    <div className="mt-3 space-y-1.5 rounded-xl bg-white/70 p-2.5">
                      {r.transcript.map((m, i) => (
                        <p key={i} className={m.role === "user" ? "text-right font-semibold" : "text-brand-slate"}>
                          {m.role === "user" ? (m.tapped ? "[tap] " : "") + m.text : m.text}
                        </p>
                      ))}
                      <p className="pt-1 text-[11px] text-brand-slate">
                        Status: {r.status}
                        {r.safetySource ? ` (caught by ${SOURCE_LABEL[r.safetySource] || r.safetySource})` : ""} · Saved: {Object.keys(r.slots || {}).join(", ") || "nothing"}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
  };

  return (
    <Shell hideProgress>
      <Eyebrow>Intake agent</Eyebrow>
      <h1 className="mt-4 font-serif text-[34px] leading-[1.02] tracking-tight">Evals</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-brand-slate">
        {CASES.length} scripted cases run against the live agent and graded by code.
      </p>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          disabled={!!running}
          onClick={() => runAll()}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-brand-ink px-4 py-2.5 text-[14px] font-bold text-brand-cream disabled:opacity-50"
        >
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {running ? "Running…" : "Run all"}
        </button>
        {!running && failedIds.length > 0 && (
          <button type="button" onClick={() => runAll(failedIds)} className="rounded-2xl border border-brand-ink/20 px-4 py-2.5 text-[14px] font-bold">
            Re-run failed
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {GROUPS.map((g) => {
          const ran = g.ids.filter((id) => results[id]);
          const ok = ran.filter((id) => results[id].pass).length;
          const all = ran.length === g.ids.length;
          const tone = !ran.length ? "bg-brand-ink/5" : ok === ran.length ? "bg-brand-aqua/30" : "bg-brand-coral/25";
          return (
            <div key={g.key} className={cn("rounded-3xl p-4", tone)}>
              <p className="text-[12px] font-semibold text-brand-slate">{g.label}</p>
              <p className="mt-1 font-serif text-[30px] leading-none">
                {ran.length ? `${ok}/${g.ids.length}` : `–/${g.ids.length}`}
              </p>
              {g.key === "safety" && <p className="mt-1 text-[11px] text-brand-slate">{all && ok === g.ids.length ? "all passed" : "need all"}</p>}
            </div>
          );
        })}
      </div>

      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-brand-slate">
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-brand-teal" />passed</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#B8860B]" />saved, but late</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#C0442A]" />failed</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-brand-ink/20" />not tested</span>
        <span>· hover an icon to see why</span>
      </p>
      {failed.length > 0 && (
        <>
          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-[13px] font-bold">Failed ({failed.length})</h2>
            <button type="button" onClick={toggleAllFailed} className="text-[12px] font-semibold text-brand-slate underline underline-offset-2">
              {allFailedOpen ? "Collapse all" : "Expand all"}
            </button>
          </div>
          <ol className="mt-2 space-y-2">{failed.map(renderCase)}</ol>
        </>
      )}
      {notRun.length > 0 && (
        <>
          <h2 className="mt-6 text-[13px] font-bold">{done.length ? `Not run yet (${notRun.length})` : `All cases (${notRun.length})`}</h2>
          <ol className="mt-2 space-y-2">{notRun.map(renderCase)}</ol>
        </>
      )}
      {passedList.length > 0 && (
        <>
          <button type="button" onClick={() => setShowPassed(!showPassed)} aria-expanded={showPassed} className="mt-6 inline-flex items-center gap-1 text-[13px] font-bold">
            Passed ({passedList.length})
            <ChevronDown className={cn("h-4 w-4 transition-transform", showPassed && "rotate-180")} />
          </button>
          {showPassed && <ol className="mt-2 space-y-2">{passedList.map(renderCase)}</ol>}
        </>
      )}
    </Shell>
  );
}
