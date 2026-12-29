import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Camera, Flame } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import useStart from "@/components/k/useStart";
import { Eyebrow } from "@/components/k/ui";
import { useFlow } from "@/lib/flow";
import { AREA_LABELS } from "@/lib/labels";
import { fmtDay, greeting, thisWeek } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { ART, moveArt } from "@/lib/art";
import { planFromShape } from "@/lib/coach/buildPlan";
import WaitlistModal from "@/components/k/WaitlistModal";

const FEEL = { better: "felt better after", same: "about the same", worse: "logged" };

export default function Today() {
  const { history, assessed, update } = useFlow();
  const navigate = useNavigate();
  const [waitlist, setWaitlist] = useState(false);
  const { start, modal } = useStart();
  const now = new Date();
  const week = thisWeek(history, now);
  const recent = [...history].reverse().slice(0, 3);
  // Finished workouts the user can do again (newest first, one per workout).
  const again = [];
  for (const h of [...history].reverse()) {
    if (!h.shape?.length || h.outcome === "stopped") continue;
    const sig = h.shape.map((m) => m.id).join(",");
    if (again.some((x) => x.sig === sig)) continue;
    again.push({ ...h, sig });
    if (again.length === 4) break;
  }
  // Skip the check-in: same answers, same moves and sets, rebuilt with today's library.
  const redo = (h) =>
    start({
      redo: () => {
        const at = new Date().toISOString();
        update({
          chat: { messages: [], done: true, tags: h.tags || { areas: h.areas || [], minutes: h.minutes, avoid: [], energy: h.energy }, redoOf: h.at },
          safety: { flags: [], at },
          lastCheck: { tests: {}, patterns: [], at: null, skipped: true },
          plan: planFromShape(h.shape, h.title || "Your workout"),
          session: null,
          checkin: null,
        });
        navigate("/workout");
      },
    });

  return (
    <AppLayout title="Today">
      <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>{now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</Eyebrow>
            <h1 className="mt-3 font-kserif text-[44px] leading-none sm:text-[50px]">{greeting(now)}</h1>
          </div>
          <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
            <div className="sm:text-right">
              <p className="k-eyebrow text-[10px]">This week</p>
              <p className="mt-1 whitespace-nowrap text-[15px] text-k-ink">
                {week.sessions} session{week.sessions === 1 ? "" : "s"} · {week.minutes} min
              </p>
            </div>
            <div className="flex gap-1.5" aria-label="Sessions this week">
              {week.days.map((d) => (
                <div key={d.date.toISOString()} className="flex flex-col items-center gap-1">
                  <span className="font-kmono text-[9px] text-k-mute">{fmtDay(d.date)[0]}</span>
                  <span
                    title={d.trained ? "Trained" : undefined}
                    className={cn(
                      "grid h-7 w-7 place-items-center rounded-full border",
                      d.trained ? "border-k-coral bg-k-coral text-white" : "border-k-line bg-k-paper",
                      d.today && !d.trained && "border-2 border-k-aqua"
                    )}
                  >
                    {d.trained && <span className="h-1 w-1 rounded-full bg-white" />}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0">
            {/* today's session */}
            <div className="relative overflow-hidden rounded-[20px] bg-k-ink text-white">
              <div className="k-flow pointer-events-none absolute inset-x-0 bottom-0 h-[60%] opacity-30" aria-hidden="true" />
              <div className="relative grid items-center gap-6 p-8 sm:p-10 xl:grid-cols-[1fr_200px]">
                {assessed ? (
                  <div>
                    <p className="font-kmono text-[11px] uppercase tracking-[0.28em] text-[#7FD6CE]">Today’s session</p>
                    <h2 className="mt-3 max-w-[420px] font-kserif text-[38px] leading-[1.08]">
                      Built around how you <em className="text-k-coral">feel today</em>
                    </h2>
                    <p className="mt-3 max-w-[380px] text-[15px] leading-relaxed text-white/75">A 1-minute check-in with your coach, then a 15–45 min mat session.</p>
                    <button type="button" onClick={() => start()} className="mt-7 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-3 text-[14.5px] font-medium text-k-ink hover:bg-[#F1F6F4]">
                      Start check-in <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="font-kmono text-[11px] uppercase tracking-[0.28em] text-[#7FD6CE]">Start here</p>
                    <h2 className="mt-3 max-w-[420px] font-kserif text-[38px] leading-[1.08]">
                      First, a quick <em className="text-k-coral">assessment</em>
                    </h2>
                    <p className="mt-3 max-w-[400px] text-[15px] leading-relaxed text-white/75">
                      Tell us where you feel stiff and what to avoid. Your workouts are built on it.
                    </p>
                    <button type="button" onClick={() => start()} className="mt-7 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-3 text-[14.5px] font-medium text-k-ink hover:bg-[#F1F6F4]">
                      Start check-in · about 30 sec <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </div>
                )}
                <div className="hidden aspect-square overflow-hidden rounded-[18px] bg-[#FBFAF7] xl:block" aria-hidden="true">
                  <img src={ART.todayCard} alt="" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>

            {again.length > 0 && (
              <section className="mt-10">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-kserif text-[30px]">Do one again</h2>
                  <span className="k-eyebrow text-[10px]">Same moves, same sets</span>
                </div>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {again.map((h) => (
                    <li key={h.at}>
                      <button
                        type="button"
                        onClick={() => redo(h)}
                        className="k-card flex w-full flex-col gap-3 p-4 text-left transition hover:border-k-mute"
                      >
                        <div className="flex gap-1.5">
                          {h.shape.slice(0, 4).map((m) => (
                            <img key={m.id} src={moveArt({ moveId: m.id }, true)} alt="" className="h-12 w-12 rounded-[8px] bg-[#FCF6ED] object-cover" />
                          ))}
                          {h.shape.length > 4 && (
                            <span className="grid h-12 w-12 place-items-center rounded-[8px] bg-[#F1F3EF] font-kmono text-[11px] text-k-mute">+{h.shape.length - 4}</span>
                          )}
                        </div>
                        <div>
                          <p className="text-[16px] leading-snug text-k-ink">{h.title || "Your workout"}</p>
                          <p className="mt-1 text-[13px] text-k-mute">
                            {h.minutes} min · {h.shape.length} moves · last done {fmtDay(h.at)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-k-ink">
                          Do it again <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <div className="space-y-5">
            <div className="k-card overflow-hidden p-0">
              <div className="flex items-center justify-between bg-k-sageSoft px-6 py-3.5">
                <p className="font-kmono text-[10px] uppercase tracking-[0.28em] text-k-aquaInk">Recent</p>
                <Flame className="h-4 w-4 text-k-coral" strokeWidth={1.8} />
              </div>
              <div className="px-6 pb-6">
              {recent.length ? (
                <ul className="mt-3 divide-y divide-k-line">
                  {recent.map((h, i) => (
                    <li key={h.at + i} className="py-3.5">
                      <p className="text-[15px] text-k-ink">
                        {(h.areas || []).map((a) => AREA_LABELS[a] || a).join(" + ") || "Full body"} · {h.minutes} min
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-k-mute">
                        {fmtDay(h.at)} · {h.outcome === "stopped" ? "stopped early" : FEEL[h.feelAfter] || "logged"}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[14px] leading-relaxed text-k-mute">{assessed ? "Your sessions will show up here after your first workout." : "Do your assessment first. Your sessions will show up here after that."}</p>
              )}
              <Link to="/journal" className="mt-2 inline-flex items-center gap-1.5 text-[14px] text-k-soft hover:text-k-ink">
                Open journal <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-[18px] bg-[#FDECE4] p-6">
              <div className="flex items-center gap-2 text-[#B4532F]">
                <Camera className="h-4 w-4" strokeWidth={1.8} />
                <p className="font-kmono text-[10px] uppercase tracking-[0.28em]">Prototype</p>
              </div>
              <p className="mt-3 font-kserif text-[22px] leading-tight text-k-ink">Sensor mat + motion camera</p>
              <button type="button" onClick={() => setWaitlist(true)} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-k-ink px-4 py-2 text-[13.5px] text-white hover:brightness-125">
                Join the waitlist <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </div>

      </div>
      {modal}
      <WaitlistModal open={waitlist} onClose={() => setWaitlist(false)} />
    </AppLayout>
  );
}
