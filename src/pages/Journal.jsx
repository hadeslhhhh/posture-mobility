import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Stethoscope } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import useStart from "@/components/k/useStart";
import { Button, Eyebrow, H1 } from "@/components/k/ui";
import { useFlow } from "@/lib/flow";
import { AREA_LABELS } from "@/lib/labels";
import { dayKey, fmtShort } from "@/lib/stats";
import { cn } from "@/lib/utils";

const DAY = 24 * 60 * 60 * 1000;
const FEEL = { better: "better", same: "about the same" }; // "worse" is kept for the safety rule, never shown

// Safety rule, runs quietly: an area trained over 14+ days whose last 3 sessions didn't help
// (or mostly didn't) gets a gentle suggestion to see a physical therapist.
function areasNotImproving(history) {
  const out = [];
  const areas = [...new Set(history.flatMap((h) => h.areas || []))].filter((a) => a !== "full_body");
  for (const area of areas) {
    const sessions = history.filter((h) => (h.areas || []).includes(area) && h.feelAfter);
    if (sessions.length < 3) continue;
    const span = new Date(sessions.at(-1).at) - new Date(sessions[0].at);
    const last3 = sessions.slice(-3);
    if (span >= 14 * DAY && (!last3.some((s) => s.feelAfter === "better") || last3.filter((s) => s.feelAfter === "worse").length >= 2)) out.push(area);
  }
  return out;
}

const areaText = (h) => (h.areas || []).map((a) => AREA_LABELS[a] || a).join(" + ") || "Full body";

export default function Journal() {
  const { history } = useFlow();
  const { start, modal } = useStart();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const byDay = useMemo(() => {
    const out = {};
    for (const h of history) (out[dayKey(h.at)] ||= []).push(h);
    return out;
  }, [history]);
  const [selected, setSelected] = useState(null);
  // Open the latest session once the saved history has loaded.
  useEffect(() => {
    if (!selected && history.length) setSelected(dayKey(history.at(-1).at));
  }, [history, selected]);

  const inMonth = history.filter((h) => {
    const d = new Date(h.at);
    return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
  });
  const minutes = inMonth.reduce((s, h) => s + (h.minutes || 0), 0);
  const better = inMonth.filter((h) => h.feelAfter === "better").length;
  const flagged = areasNotImproving(history);

  const y = month.getFullYear();
  const m = month.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Monday first
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const todayKey = dayKey(new Date());
  const entries = selected ? byDay[selected] || [] : [];

  return (
    <AppLayout title="Journal">
      <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-10">
        <Eyebrow>Journal</Eyebrow>
        <H1 className="mt-3">How it’s going</H1>

        {flagged.length > 0 && (
          <div className="mt-6 flex items-start gap-3 rounded-[14px] border border-k-line bg-[#F4F8F6] p-4">
            <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-k-clay" strokeWidth={1.6} />
            <p className="text-[14.5px] leading-relaxed text-k-soft">
              Your {flagged.map((a) => AREA_LABELS[a].toLowerCase()).join(" and ")} hasn’t eased up in a couple of weeks. A physical therapist could help figure out why.
            </p>
          </div>
        )}

        <div className="mt-7 grid grid-cols-3 gap-3">
          {[
            [inMonth.length, `session${inMonth.length === 1 ? "" : "s"} this month`, "#E9F4F2", "#1F7D76"],
            [minutes, "minutes", "#FDECE4", "#B4532F"],
            [better, "felt better after", "#1A2422", "#FBFAF7"],
          ].map(([n, label, bg, fg]) => (
            <div key={label} className="rounded-[18px] px-3 py-6 text-center" style={{ background: bg }}>
              <p className="font-kserif text-[44px] leading-none" style={{ color: fg }}>{n}</p>
              <p className="mt-2 font-kmono text-[9.5px] uppercase tracking-[0.22em]" style={{ color: fg }}>{label}</p>
            </div>
          ))}
        </div>

        {history.length === 0 ? (
          <div className="k-card mt-6 p-8 text-center">
            <p className="font-kserif text-[26px]">Nothing here yet</p>
            <p className="mt-2 text-[15px] text-k-soft">After each workout you’ll note how you feel, and it shows up here.</p>
            <Button className="mt-6" onClick={() => start()}>
              Start check-in
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-[1.15fr_1fr]">
            <div className="k-card p-6">
              <div className="flex items-center justify-between">
                <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(y, m - 1, 1))} className="p-1 text-k-soft hover:text-k-ink">
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
                </button>
                <p className="font-kserif text-[22px]">{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
                <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(y, m + 1, 1))} className="p-1 text-k-soft hover:text-k-ink">
                  <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
              <div className="mt-5 grid grid-cols-7 gap-1.5 text-center font-kmono text-[9.5px] uppercase text-k-mute">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-7 gap-1.5">
                {cells.map((d, i) => {
                  if (!d) return <span key={i} />;
                  const key = `${y}-${m}-${d}`;
                  const has = byDay[key];
                  const on = selected === key;
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!has}
                      onClick={() => setSelected(key)}
                      aria-pressed={has ? on : undefined}
                      aria-label={`${month.toLocaleDateString("en-US", { month: "long" })} ${d}${has ? ", trained" : ""}`}
                      className={cn(
                        "relative grid aspect-square place-items-center rounded-[10px] text-[14px] transition",
                        on ? "bg-k-ink text-white" : has ? "bg-k-aqua text-white hover:brightness-110" : "text-k-mute",
                        key === todayKey && !on && "ring-1 ring-k-ink/40"
                      )}
                    >
                      {d}
                      {has && <span className={cn("absolute bottom-1.5 h-1 w-1 rounded-full", on ? "bg-white" : "bg-k-soft")} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="k-card p-6">
              {entries.length ? (
                <>
                  <p className="k-eyebrow text-[10px]">{fmtShort(entries[0].at)}</p>
                  <ul className="mt-2 divide-y divide-k-line">
                    {entries.map((h, i) => (
                      <li key={h.at + i} className="py-3">
                        <p className="font-kserif text-[22px] leading-tight">{h.title || areaText(h)}</p>
                        <p className="mt-1 text-[13.5px] text-k-soft">
                          {h.minutes} min{h.title ? ` · ${areaText(h)}` : ""}
                          {h.outcome === "stopped" ? " · stopped early" : ""}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {h.feelAfter && FEEL[h.feelAfter] && <span className="rounded-full bg-k-sageSoft px-3 py-1 text-[12.5px] text-[#1F7D76]">After: {FEEL[h.feelAfter]}</span>}
                          {h.energy && <span className="rounded-full bg-k-lilac px-3 py-1 text-[12.5px] text-k-lilacInk">Energy: {h.energy}</span>}
                        </div>
                        {h.note && <p className="mt-3 border-l border-k-line pl-3 text-[14px] text-k-soft">{h.note}</p>}
                        {h.moves?.length > 0 && (
                          <details className="mt-3 text-[13.5px] text-k-soft">
                            <summary className="cursor-pointer text-k-mute">{h.moves.length} moves</summary>
                            <p className="mt-1.5 leading-relaxed">{h.moves.join(" · ")}</p>
                          </details>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-[14.5px] text-k-mute">Pick a marked day to see that session.</p>
              )}
            </div>
          </div>
        )}
      </div>
      {modal}
    </AppLayout>
  );
}
