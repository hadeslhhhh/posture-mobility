import TrackingBar from "../lib/pose/TrackingBar";
import VoiceCoach from "../lib/VoiceCoach";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Check, Pause, Play, ShieldCheck, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import { Photo } from "@/components/k/ui";
import HurtSheet from "@/components/session/HurtSheet";
import { useFlow } from "@/lib/flow";
import { formatClock } from "@/lib/labels";
import { moveArt, moveFrames } from "@/lib/art";
import MoveFrames from "@/components/k/MoveFrames";
import { cn } from "@/lib/utils";
import PoseOverlay from "@/components/k/PoseOverlay";
import useFormCheck from "@/lib/pose/useFormCheck";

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
  // Form check: the camera compares the user's pose with the move's drawing. Not for release
  // (rolling) moves or rest. Once turned on it stays on from move to move until turned off.
  const step = items[index];
  const checkable = step && step.phase !== "rest" && step.phase !== "release" ? step.moveId : null;
  const fc = useFormCheck(checkable);
  const [formOn, setFormOn] = useState(false);
  const [camAspect, setCamAspect] = useState(4 / 3);
  useEffect(() => {
    if (formOn && checkable && fc.status === "idle") fc.start();
  }, [formOn, checkable, fc.status]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (fc.status === "denied" || fc.status === "error" || fc.status === "unsupported") setFormOn(false);
  }, [fc.status]);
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

          <VoiceCoach enabled={voice} active={running && !hurtOpen} cue={index}
            move={resting ? "Take a rest." : current.name} remaining={remaining}
            camera={formOn && fc.status === "running"} result={fc.result} correct={fc.correct} />
          {resting ? (
            <RestPanel remaining={remaining} total={current.seconds} next={shown} />
          ) : (
          <div className="mt-5 flex flex-1 flex-col overflow-hidden rounded-[18px] border border-k-line bg-white">
            {formOn && checkable ? (
              <div className="grid grid-cols-2 gap-px bg-k-line">
                <div className="relative bg-[#FCF6ED]" style={{ aspectRatio: camAspect }}>
                  <img src={moveArt(current)} alt={current.name} className="absolute inset-0 h-full w-full object-contain" />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 font-kmono text-[10px] uppercase tracking-[0.18em] text-k-aquaInk">Target</span>
                </div>
                <div className="relative overflow-hidden bg-[#3A3A38]" style={{ aspectRatio: camAspect }}>
                  <video
                    ref={fc.videoRef}
                    playsInline
                    muted
                    onLoadedMetadata={(e) => e.currentTarget.videoWidth && setCamAspect(e.currentTarget.videoWidth / e.currentTarget.videoHeight)}
                    className="absolute inset-0 h-full w-full -scale-x-100 object-cover"
                  />
                  <canvas ref={fc.maskRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100 object-cover" />
                  <PoseOverlay lm={fc.userLm} mirror color={fc.correct ? "#2A9D8F" : "#E07A5F"} />
                  <span className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 font-kmono text-[10px] uppercase tracking-[0.18em] text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E5484D]" /> You
                  </span>
                  {fc.status === "loading" && (
                    <p className="absolute inset-0 grid place-items-center px-4 text-center text-[13px] text-white/85">Starting the camera…</p>
                  )}
                </div>
              </div>
            ) : (
            <div className={`relative flex-1 ${frames.length ? "bg-[#FCF6ED]" : "bg-[#FBFAF7]"}`}>
              {frames.length ? (
                <MoveFrames frames={frames} alt={shown.name} paused={!running || resting} className={cn("absolute inset-0", resting && "opacity-60")} />
              ) : (
                <Photo label="Illustration coming soon" className="absolute inset-0 rounded-none border-0" />
              )}
              <div className="relative aspect-[16/9] lg:aspect-auto" />
            </div>
            )}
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
                    {current.position}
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
                  <p className="mt-1 font-kserif text-[56px] leading-none [font-variant-numeric:lining-nums_tabular-nums] sm:text-[64px]" aria-label={`${remaining} seconds of rest left`}>
                    {formatClock(remaining)}
                  </p>
                </div>
              ) : (
                <p className="font-kserif text-[56px] leading-none [font-variant-numeric:lining-nums_tabular-nums] sm:text-[64px]" aria-label={`${remaining} seconds left`}>
                  {formatClock(remaining)}
                </p>
              )}
            </div>
            {checkable && !resting && <FormCheckBar on={formOn} fc={fc} onStart={() => setFormOn(true)} onStop={() => { setFormOn(false); fc.stop(); }} />}
          </div>
          )}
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
              <SkipForward className="h-4 w-4" strokeWidth={1.6} /> {resting ? "Skip rest" : isLast ? "Finish" : "Next"}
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


// Under the move: the "Check my form in 3D" button, or while the camera is on, the verdict and a way
// to turn it off.
function FormCheckBar({ on, fc, onStart, onStop }) {
  if (!on) {
    return (
      <div className="border-t border-k-line px-6 py-3.5 sm:px-7">
        <button type="button" onClick={onStart} className="inline-flex items-center gap-2 rounded-full border border-k-line bg-white px-4 py-2.5 text-[14px] text-k-ink hover:border-k-mute">
          <Camera className="h-4 w-4" strokeWidth={1.7} /> Check my form in 3D
        </button>
        {fc.status === "denied" && <p className="mt-2 text-[13px] text-[#9A4A1F]">Camera access is blocked. Allow it in your browser settings to use the form check.</p>}
        {(fc.status === "error" || fc.status === "unsupported") && <p className="mt-2 text-[13px] text-[#9A4A1F]">The form check couldn’t start on this device.</p>}
      </div>
    );
  }
  const r = fc.result;
  const ok = fc.correct;
  return (
    <div className="border-t border-k-line px-6 py-4 sm:px-7">
      <TrackingBar fc={fc} />
      <div className={`flex items-start gap-3 rounded-[12px] px-3.5 py-3 ${ok ? "bg-[#E6F4EF] text-[#1F6B5C]" : "bg-[#FDF0E6] text-[#9A4A1F]"}`} aria-live="polite">
        <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${ok ? "bg-[#2A9D8F]" : "bg-[#E07A5F]"} text-white`}>
          {ok ? <Check className="h-3.5 w-3.5" strokeWidth={2.4} /> : <X className="h-3.5 w-3.5" strokeWidth={2.4} />}
        </span>
        <p className="min-w-0 flex-1 text-[15px] font-medium">
          {ok ? "Looks right. Hold it there." : r?.match ? "Looks right. Hold it…" : r?.hint || "Waiting for a clear 3D pose."}
        </p>
        {r && <span className="shrink-0 font-kmono text-[12px]">3D · {Math.round(r.score * 100)}%</span>}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[12.5px] text-k-mute">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} /> Camera stays on your device. Nothing is recorded.
        </p>
        <button type="button" onClick={onStop} className="inline-flex items-center gap-1.5 text-[13.5px] text-k-soft underline underline-offset-4 hover:text-k-ink">
          <Camera className="h-3.5 w-3.5" strokeWidth={1.7} /> Turn off camera
        </button>
      </div>
    </div>
  );
}

const ORANGE = "#D9785A";
const ORANGE_SOFT = "#FBEDE4";

// Rest between sets: an orange ring that empties as the seconds run out, then the move coming up.
function RestPanel({ remaining, total, next }) {
  const R = 92;
  const C = 2 * Math.PI * R;
  const frac = total ? Math.max(0, Math.min(1, remaining / total)) : 0;
  const setText = next?.sets > 1 && (next.phase === "activate" || next.phase === "integrate") ? ` · set ${next.set} of ${next.sets}` : "";
  return (
    <div className="mt-5 flex flex-1 flex-col items-center rounded-[18px] border border-k-line bg-white px-6 pb-6 pt-7 text-center">
      <p className="font-kmono text-[12px] uppercase tracking-[0.3em]" style={{ color: ORANGE }}>Rest</p>
      <div className="relative mt-5 h-[220px] w-[220px]">
        <svg viewBox="0 0 220 220" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="110" cy="110" r={R} fill="none" stroke={ORANGE_SOFT} strokeWidth="10" />
          <circle
            cx="110" cy="110" r={R} fill="none" stroke={ORANGE} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - frac)}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>
        <p className="absolute inset-0 flex items-center justify-center font-kserif text-[88px] leading-none" style={{ color: ORANGE, fontVariantNumeric: "lining-nums tabular-nums" }} aria-label={`${remaining} seconds of rest left`}>
          {remaining}
        </p>
      </div>
      {next && next.phase !== "rest" && (
        <div className="mt-8 flex w-full max-w-[420px] items-center gap-3 rounded-[14px] border border-k-line bg-white p-2.5 pr-4 text-left">
          <Photo src={moveArt(next, true)} alt="" className="h-14 w-14 shrink-0 rounded-[10px]" />
          <div className="min-w-0">
            <p className="font-kmono text-[10px] uppercase tracking-[0.22em] text-k-mute">Up next</p>
            <p className="truncate text-[16px] text-k-ink">{next.name}</p>
            {next.doseText && <p className="text-[12.5px] text-k-soft">{next.doseText}{setText}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
