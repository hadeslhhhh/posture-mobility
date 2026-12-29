import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pause, Play, SkipForward, Volume2, VolumeX } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import { Photo } from "@/components/k/ui";
import HurtSheet from "@/components/session/HurtSheet";
import { useFlow } from "@/lib/flow";
import { PHASE_LABELS, formatClock } from "@/lib/labels";
import { moveArt, moveFrames } from "@/lib/art";
import MoveFrames from "@/components/k/MoveFrames";
import { cn } from "@/lib/utils";

export default function Session() {
  const navigate = useNavigate();
  const { ready, plan, prefs, update } = useFlow();
  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(true);
  const [voice, setVoice] = useState(prefs?.voice !== false);
  const [hurtOpen, setHurtOpen] = useState(false);
  const events = useRef([]);
  const started = useRef(false);
  const finished = useRef(false);

  useEffect(() => {
    if (ready && !plan) navigate("/today", { replace: true });
  }, [ready, plan, navigate]);

  useEffect(() => {
    if (!ready || !plan || started.current) return;
    started.current = true;
    setItems(plan.items.map((i) => ({ ...i })));
    setRemaining(plan.items[0]?.seconds ?? 0);
  }, [ready, plan]);

  useEffect(() => {
    if (!running || hurtOpen || !items.length) return;
    const t = setInterval(() => setRemaining((v) => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running, hurtOpen, items.length]);

  useEffect(() => {
    if (!items.length || remaining > 0 || !running) return;
    next();
  }, [remaining]); // eslint-disable-line react-hooks/exhaustive-deps

  function finish(outcome) {
    if (finished.current) return;
    finished.current = true;
    setRunning(false);
    update({
      session: {
        outcome,
        items: items.filter((i) => i.phase !== "rest").map((i) => ({ moveId: i.moveId, name: i.name, seconds: i.seconds, swapped: i.swapped })),
        discomfortEvents: events.current,
        completedAt: new Date().toISOString(),
      },
    });
    navigate("/workout/done");
  }

  function next() {
    if (index < items.length - 1) {
      setIndex(index + 1);
      setRemaining(items[index + 1].seconds);
    } else {
      finish("completed");
    }
  }

  const current = items[index];
  if (!current) {
    return (
      <AppLayout collapseNav title="Workout player">
        <p className="p-10 font-kmono text-[13px] text-k-mute">Getting your mat ready…</p>
      </AppLayout>
    );
  }

  const stopSevere = () => {
    events.current.push({ moveId: current.moveId, level: "severe", at: new Date().toISOString() });
    setHurtOpen(false);
    finish("stopped");
  };

  const total = items.reduce((s, i) => s + i.seconds, 0);
  const done = items.slice(0, index).reduce((s, i) => s + i.seconds, 0) + (current.seconds - remaining);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const left = Math.max(0, total - done);
  const isLast = index === items.length - 1;
  const upNext = items.slice(index + 1).filter((i) => i.phase !== "rest");
  const resting = current.phase === "rest";
  const shown = resting ? items[index + 1] || current : current; // during rest, show what's next
  const frames = moveFrames(shown);
  const moveCount = items.filter((i) => i.phase !== "rest").length;
  const moveNo = items.slice(0, index + 1).filter((i) => i.phase !== "rest").length + (resting ? 1 : 0);
  const elapsed = current.seconds - remaining;

  return (
    <AppLayout collapseNav title="Workout player">
      <div className="h-[3px] w-full bg-[#E6E8E3]">
        <div className="h-full bg-k-sage transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="grid min-h-[calc(100vh-3px)] text-k-ink lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col px-5 py-6 sm:px-8">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => finish("stopped")} className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute hover:text-k-ink">
              End
            </button>
            <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute">
              Move {Math.min(moveNo, moveCount)} of {moveCount} · {formatClock(left)} left
            </p>
            <button
              type="button"
              onClick={() => setVoice((v) => !v)}
              aria-pressed={voice}
              aria-label={voice ? "Mute voice guidance" : "Turn on voice guidance"}
              className="grid h-9 w-9 place-items-center rounded-full border border-k-line bg-white text-k-soft hover:text-k-ink"
            >
              {voice ? <Volume2 className="h-4 w-4" strokeWidth={1.6} /> : <VolumeX className="h-4 w-4" strokeWidth={1.6} />}
            </button>
          </div>

          <div className="mt-5 flex flex-1 flex-col overflow-hidden rounded-[18px] border border-k-line bg-white">
            <div className={`relative flex-1 ${frames.length ? "bg-[#FCF6ED]" : "bg-[#FBFAF7]"}`}>
              {frames.length ? (
                <MoveFrames frames={frames} alt={shown.name} paused={!running || resting} className={cn("absolute inset-0", resting && "opacity-60")} />
              ) : (
                <Photo label="Illustration coming soon" className="absolute inset-0 rounded-none border-0" />
              )}
              <div className="relative aspect-[16/9] lg:aspect-auto" />
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-k-line px-6 py-5 sm:px-7">
              {resting ? (
                <div className="min-w-0 max-w-[560px]">
                  <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute">Rest · up next</p>
                  <h1 className="mt-2 font-kserif text-[34px] leading-[1.05] sm:text-[42px]">{shown.name}</h1>
                  {shown.doseText && (
                    <p className="mt-1.5 text-[15px] text-k-soft">
                      {shown.doseText}
                      {shown.sets > 1 && (shown.phase === "activate" || shown.phase === "integrate") ? ` · set ${shown.set} of ${shown.sets}` : ""}
                    </p>
                  )}
                </div>
              ) : (
                <div className="min-w-0 max-w-[560px]">
                  <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute">
                    {PHASE_LABELS[current.phase]} · {current.position}
                    {current.sets > 1 && (current.phase === "activate" || current.phase === "integrate") && ` · set ${current.set} of ${current.sets}`}
                  </p>
                  <h1 className="mt-2 font-kserif text-[34px] leading-[1.05] sm:text-[42px]">{current.name}</h1>
                  {current.dose?.kind !== "time" && current.doseText && (
                    <p className="mt-1.5 text-[15px] font-medium text-k-ink">
                      {current.doseText}
                      {current.dose.kind === "hold" && current.sets > 1 ? `, ${current.sets} times` : ""}
                    </p>
                  )}
                  <p className="mt-2 text-[15px] leading-relaxed text-k-soft">{current.cue}</p>
                </div>
              )}
              {resting ? (
                <div className="text-right">
                  <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute">Rest</p>
                  <p className="mt-1 font-kserif text-[56px] leading-none tabular-nums sm:text-[64px]" aria-label={`${remaining} seconds of rest left`}>
                    {formatClock(remaining)}
                  </p>
                </div>
              ) : (
                <Counter item={current} elapsed={elapsed} remaining={remaining} />
              )}
            </div>
          </div>
          {!resting && <p className="mt-4 text-[14px] text-k-mute">For: {current.why}</p>}
        </div>

        <aside className="flex flex-col border-t border-k-line bg-[#FFFFFF] px-5 py-6 lg:border-l lg:border-t-0">
          <p className="order-2 mt-8 font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute lg:order-none lg:mt-0">Up next</p>
          <ul className="order-3 mt-4 space-y-2.5 lg:order-none">
            {upNext.length ? (
              upNext.slice(0, 5).map((it) => (
                <li key={it.key} className="flex items-center gap-3 rounded-[12px] border border-k-line bg-white p-2 pr-4">
                  <Photo src={moveArt(it, true)} alt="" className="h-12 w-12 shrink-0 rounded-[8px]" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] text-k-ink">{it.name}</span>
                    <span className="font-kmono text-[10px] uppercase tracking-[0.2em] text-k-mute">{PHASE_LABELS[it.phase]}</span>
                  </span>
                  <span className="font-kmono text-[12px] text-k-soft">{formatClock(it.seconds)}</span>
                </li>
              ))
            ) : (
              <li className="text-[14px] text-k-soft">Last move. Finish strong.</li>
            )}
          </ul>

          <div className="order-1 space-y-2.5 lg:order-none lg:mt-auto lg:pt-8">
            <button
              type="button"
              onClick={() => setRunning((v) => !v)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-k-act py-3.5 text-[15px] text-[#FBFAF7]"
            >
              {running ? <Pause className="h-4 w-4" strokeWidth={1.8} /> : <Play className="h-4 w-4" strokeWidth={1.8} />}
              {running ? "Pause" : "Resume"}
            </button>
            <button type="button" onClick={next} className="flex w-full items-center justify-center gap-2 rounded-full border border-k-line bg-white py-3 text-[14.5px] hover:border-k-mute">
              <SkipForward className="h-4 w-4" strokeWidth={1.6} /> {isLast ? "Finish" : "Next"}
            </button>
            <button type="button" onClick={() => setHurtOpen(true)} className="w-full rounded-full border border-k-clay/60 bg-white py-3 text-[14.5px] text-[#b06a3c] hover:border-k-clay">
              Something hurts
            </button>
          </div>
        </aside>
      </div>

      <HurtSheet open={hurtOpen} onClose={() => setHurtOpen(false)} onStop={stopSevere} />
    </AppLayout>
  );
}

// What to do right now, worked out from how far into the step the clock is.
// Reps: rep 3 of 10, then lift / hold (counting down) / lower. Holds: hold 1 of 2, get into
// position, then the hold counting down. Release: the step's clock.
function liveCue(item, elapsed) {
  const d = item.dose;
  if (!d || d.kind === "time") return null;
  const sides = item.sides === 2 ? 2 : 1;
  if (d.kind === "hold") {
    const unit = d.hold + 10;
    const u = Math.floor(elapsed / unit);
    const t = elapsed - u * unit;
    const no = Math.min(item.sets, Math.floor(u / sides) + 1);
    const side = sides === 2 ? (u % 2) + 1 : 0;
    return t < 10
      ? { big: `${no}`, of: item.sets, label: "hold", phase: "Get into position", count: 10 - t, side }
      : { big: `${no}`, of: item.sets, label: "hold", phase: "Hold", count: unit - t, side };
  }
  const per = item.perRep;
  const perSide = d.reps * per;
  const side = sides === 2 ? (elapsed < perSide ? 1 : 2) : 0;
  const e = side === 2 ? elapsed - perSide : elapsed;
  const rep = Math.min(d.reps, Math.floor(e / per) + 1);
  const t = e - (rep - 1) * per;
  let phase;
  let count;
  if (d.hold) {
    if (t < 1) [phase, count] = ["Lift", 1 - t];
    else if (t < 1 + d.hold) [phase, count] = ["Hold", 1 + d.hold - t];
    else [phase, count] = ["Lower slowly", per - t];
  } else if (item.phase === "activate") {
    if (t < 1) [phase, count] = ["Lift", 1 - t];
    else if (t < 3) [phase, count] = ["Pause", 3 - t];
    else [phase, count] = ["Lower slowly", per - t];
  } else [phase, count] = ["Slow and controlled", per - t];
  return { big: `${rep}`, of: d.reps, label: "rep", phase, count: Math.max(1, Math.round(count)), side };
}

function Counter({ item, elapsed, remaining }) {
  const cue = liveCue(item, elapsed);
  if (!cue) {
    return (
      <p className="font-kserif text-[56px] leading-none tabular-nums sm:text-[64px]" aria-label={`${remaining} seconds left`}>
        {formatClock(remaining)}
      </p>
    );
  }
  const holding = cue.phase === "Hold";
  return (
    <div className="flex w-full items-center gap-5 rounded-[14px] bg-[#F4F8F6] px-5 py-4 sm:w-auto sm:min-w-[260px]" aria-live="polite">
      <div className="shrink-0">
        <p className="font-kmono text-[10px] uppercase tracking-[0.24em] text-k-mute">
          {cue.label === "rep" ? "Rep" : "Hold"}
          {cue.side ? ` · side ${cue.side}` : ""}
        </p>
        <p className="mt-1 font-kserif text-[52px] leading-none tabular-nums">
          {cue.big}
          <span className="text-[24px] text-k-mute"> / {cue.of}</span>
        </p>
      </div>
      <div className="min-w-0 flex-1 border-l border-k-line pl-5">
        <p className={cn("text-[18px] leading-tight", holding ? "text-k-coral" : "text-k-ink")}>{cue.phase}</p>
        <p className="mt-1 font-kserif text-[34px] leading-none tabular-nums text-k-ink">{cue.count}</p>
      </div>
    </div>
  );
}
