import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pause, Play, SkipForward, Sparkles, Volume2, VolumeX } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import { Photo } from "@/components/k/ui";
import HurtSheet from "@/components/session/HurtSheet";
import { useFlow } from "@/lib/flow";
import { PHASE_LABELS, formatClock } from "@/lib/labels";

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
        items: items.map((i) => ({ name: i.name, seconds: i.seconds, swapped: i.swapped })),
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
      <AppLayout collapseNav dark title="Workout player">
        <p className="p-10 font-kmono text-[13px] text-white/60">Getting your mat ready…</p>
      </AppLayout>
    );
  }

  const swapEasier = () => {
    events.current.push({ moveId: current.moveId, level: "mild", at: new Date().toISOString() });
    setItems((prev) =>
      prev.map((it, i) =>
        i === index
          ? { ...it, name: it.easier?.name || "Breathing reset", cue: it.easier?.cue || "Slow, easy breaths.", swapped: true }
          : it
      )
    );
    setRemaining((v) => Math.min(v, 45));
    setHurtOpen(false);
  };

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
  const upNext = items.slice(index + 1);

  return (
    <AppLayout collapseNav dark title="Workout player">
      <div className="h-[3px] w-full bg-white/10">
        <div className="h-full bg-k-sage transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="grid min-h-[calc(100vh-3px)] text-[#F3EFE8] lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col px-5 py-6 sm:px-8">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => finish("stopped")} className="font-kmono text-[11px] uppercase tracking-[0.24em] text-white/60 hover:text-white">
              End
            </button>
            <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-white/60">
              Move {index + 1} of {items.length} · {formatClock(left)} left
            </p>
            <button
              type="button"
              onClick={() => setVoice((v) => !v)}
              aria-pressed={voice}
              aria-label={voice ? "Mute voice guidance" : "Turn on voice guidance"}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/70 hover:text-white"
            >
              {voice ? <Volume2 className="h-4 w-4" strokeWidth={1.6} /> : <VolumeX className="h-4 w-4" strokeWidth={1.6} />}
            </button>
          </div>

          <div className="relative mt-5 flex-1">
            <Photo dark className="absolute inset-0" />
            <div className="relative flex min-h-[280px] flex-col sm:h-full items-center justify-center px-6 text-center">
              <p className="font-kmono text-[10.5px] uppercase tracking-[0.26em] text-white/40">Move animation</p>
              <h1 className="mt-4 font-kserif text-[40px] leading-[1.05] text-white sm:text-[54px]">{current.name}</h1>
              <p className="mt-3 max-w-[460px] text-[15px] text-white/65">{current.cue}</p>
            </div>
            <p className="relative px-6 pb-2 font-kmono sm:absolute sm:bottom-6 sm:left-7 sm:px-0 sm:pb-0 text-[11px] uppercase tracking-[0.24em] text-white/45">
              {PHASE_LABELS[current.phase]} · {current.position}
              {current.swapped && " · easier version"}
            </p>
            <p className="relative px-6 pb-5 font-kserif text-[56px] sm:absolute sm:bottom-4 sm:right-7 sm:px-0 sm:pb-0 sm:text-[64px] leading-none tabular-nums text-white" aria-label={`${remaining} seconds left`}>
              {formatClock(remaining)}
            </p>
          </div>
          <p className="mt-4 text-[14px] text-white/55">For: {current.why}</p>
        </div>

        <aside className="flex flex-col border-t border-white/10 px-5 py-6 lg:border-l lg:border-t-0">
          <p className="order-2 mt-8 font-kmono text-[11px] uppercase tracking-[0.24em] text-white/45 lg:order-none lg:mt-0">Up next</p>
          <ul className="order-3 mt-4 space-y-2.5 lg:order-none">
            {upNext.length ? (
              upNext.slice(0, 5).map((it) => (
                <li key={it.key} className="flex items-center justify-between rounded-[12px] border border-white/10 px-4 py-3">
                  <span>
                    <span className="block text-[15px] text-white">{it.name}</span>
                    <span className="font-kmono text-[10px] uppercase tracking-[0.2em] text-white/40">{PHASE_LABELS[it.phase]}</span>
                  </span>
                  <span className="font-kmono text-[12px] text-white/55">{formatClock(it.seconds)}</span>
                </li>
              ))
            ) : (
              <li className="text-[14px] text-white/55">Last move. Finish strong.</li>
            )}
          </ul>

          <div className="order-1 space-y-2.5 lg:order-none lg:mt-auto lg:pt-8">
            <button
              type="button"
              onClick={() => setRunning((v) => !v)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FAF8F3] py-3.5 text-[15px] text-k-ink"
            >
              {running ? <Pause className="h-4 w-4" strokeWidth={1.8} /> : <Play className="h-4 w-4" strokeWidth={1.8} />}
              {running ? "Pause" : "Resume"}
            </button>
            <button type="button" onClick={next} className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 py-3 text-[14.5px] text-white hover:border-white/40">
              <SkipForward className="h-4 w-4" strokeWidth={1.6} /> {isLast ? "Finish" : "Next"}
            </button>
            <button
              type="button"
              onClick={swapEasier}
              disabled={current.swapped}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 py-3 text-[14.5px] text-white hover:border-white/40 disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.6} /> Easier version
            </button>
            <button type="button" onClick={() => setHurtOpen(true)} className="w-full rounded-full border border-[#c98458]/60 py-3 text-[14.5px] text-[#e6a77d] hover:border-[#c98458]">
              Something hurts
            </button>
          </div>
        </aside>
      </div>

      <HurtSheet open={hurtOpen} onClose={() => setHurtOpen(false)} onMild={swapEasier} onSevere={stopSevere} />
    </AppLayout>
  );
}
