import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import { Button, Photo, Tag } from "@/components/k/ui";
import { useFlow } from "@/lib/flow";
import { makePlan } from "@/lib/coach";
import { PHASE_LABELS, formatClock } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { moveArt } from "@/lib/art";

// "10 reps · hold 5 s × 2 sets", "Hold 30 s each side × 2", "1:30" for release.
function doseLine(item) {
  if (item.dose.kind === "time") return `${formatClock(item.seconds)}${item.sides === 2 ? ", both sides" : ""}`;
  if (item.dose.kind === "hold") return `${item.doseText} × ${item.sets}`;
  return `${item.doseText} × ${item.sets} ${item.sets === 1 ? "set" : "sets"}`;
}

export default function Plan() {
  const navigate = useNavigate();
  const { ready, chat, safety, lastCheck, plan, history, update } = useFlow();
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (ready && (!safety || !lastCheck)) navigate("/checkin", { replace: true });
  }, [ready, safety, lastCheck, navigate]);

  useEffect(() => {
    if (!ready || plan || !safety || !lastCheck) return;
    let cancelled = false;
    makePlan({ tags: chat.tags, patterns: lastCheck.patterns || [], history, checked: !lastCheck.skipped })
      .then((p) => !cancelled && update({ plan: p, session: null, checkin: null }))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [ready, plan, safety, lastCheck, chat, history, update]);

  const minutes = plan ? Math.max(1, Math.round(plan.totalSeconds / 60)) : 0;
  const gentle = chat?.tags?.energy === "low";
  const usesRoller = plan?.items.some((i) => i.phase === "release");
  // The plan's steps repeat a move once per set; the list shows each move once.
  const moves = plan ? plan.items.filter((i, n) => i.moveId && plan.items.findIndex((j) => j.moveId === i.moveId) === n) : [];
  const circuit = moves.some((i) => (i.phase === "activate" || i.phase === "integrate") && i.sets > 1);

  return (
    <AppLayout step={2} title="Today’s workout">
      <div className="mx-auto max-w-[1040px] px-5 py-8 sm:px-10">
        {!plan ? (
          <div>
            <div className="h-[260px] animate-pulse rounded-[20px] bg-[#E6E8E3]" />
            {error ? (
              <Button className="mt-6" variant="ghost" onClick={() => window.location.reload()}>
                Something went wrong. Try again
              </Button>
            ) : (
              <p className="mt-6 font-kmono text-[13px] text-k-mute">Building your workout from how you feel and how you move…</p>
            )}
          </div>
        ) : (
          <>
            <div className="relative overflow-hidden rounded-[20px] bg-k-ink p-8 text-[#FBFAF7] sm:p-11">
              <div className="k-flow pointer-events-none absolute inset-x-0 bottom-0 h-[55%] opacity-30" aria-hidden="true" />
              <p className="relative font-kmono text-[11px] uppercase tracking-[0.28em] text-[#7FD6CE]">Built for today</p>
              <h1 className="mt-3 max-w-[560px] font-kserif text-[40px] leading-[1.06] sm:text-[48px]">{plan.title}</h1>
              <p className="mt-3 text-[15px] text-white/85">
                {minutes} min · {moves.length} moves · {gentle ? "Gentle" : "Moderate"} · Mat{usesRoller ? " + foam roller or ball" : ""}
              </p>
              <Button variant="light" size="lg" className="mt-7" onClick={() => navigate("/workout/play")}>
                Start workout
              </Button>
            </div>

            <div className="mt-9 grid gap-6 lg:grid-cols-[1fr_300px]">
              <div>
                <div className="flex items-baseline justify-between">
                  <h2 className="font-kserif text-[30px]">Moves</h2>
                  <span className="k-eyebrow text-[10px]">
                    {moves.length} moves · {minutes} min
                  </span>
                </div>
                <ul className="k-card mt-4 divide-y divide-k-line overflow-hidden">
                  {moves.map((item) => {
                    const on = open === item.key;
                    return (
                      <li key={item.key}>
                        <button type="button" onClick={() => setOpen(on ? null : item.key)} aria-expanded={on} className="flex w-full items-center gap-4 px-4 py-3.5 text-left hover:bg-[#F4F8F6]">
                          <Photo src={moveArt(item, true)} alt={item.name} className="h-14 w-14 shrink-0 rounded-[10px]" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[16px] text-k-ink">{item.name}</p>
                            <p className="mt-1.5 flex flex-wrap items-center gap-2.5">
                              <Tag>{PHASE_LABELS[item.phase]}</Tag>
                              <span className="text-[13.5px] text-k-soft">{doseLine(item)}</span>
                            </p>
                          </div>
                          <ChevronDown className={cn("h-4 w-4 shrink-0 text-k-mute transition", on && "rotate-180")} strokeWidth={1.6} />
                        </button>
                        {on && (
                          <div className="px-4 pb-4 pl-[88px] text-[14.5px] leading-relaxed text-k-soft">
                            <p>{item.cue}</p>
                            <p className="mt-2 text-[13px] text-k-mute">
                              For: {item.why} · {item.position}
                            </p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {circuit && (
                  <p className="mt-3 text-[13.5px] leading-relaxed text-k-mute">
                    Activate and integrate moves run as a circuit: one set of each, then round 2, then round 3, with 15 seconds of rest after each set.
                  </p>
                )}
              </div>

              <div>
                <div className="rounded-[18px] border border-[#ecd9c9] bg-[#F4F8F6] p-6">
                  <p className="k-eyebrow text-[10px]">Why this workout</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-k-soft">{plan.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    update({ chat: null, safety: null, plan: null });
                    navigate("/checkin");
                  }}
                  className="mt-3 inline-block text-[14px] text-k-soft underline underline-offset-4 hover:text-k-ink"
                >
                  Change my answers
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
