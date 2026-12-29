// Check-in: four quick questions, one per screen, all taps (plus an optional "something else" to
// avoid). Replaced the chat on the main site; the chat agent lives on in the developer site.
// Returning users get last time's areas and things to avoid picked for them; energy and time are
// asked fresh every day.
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import StopCard from "@/components/k/StopCard";
import { Button } from "@/components/k/ui";
import { useFlow } from "@/lib/flow";
import { SAFETY_MESSAGE, hardRedFlag } from "@/lib/coach/intakeSpec";
import { cn } from "@/lib/utils";

const AREAS = [["neck", "Neck"], ["shoulders", "Shoulders"], ["upper_back", "Upper back"], ["lower_back", "Lower back"], ["hips", "Hips"], ["glutes", "Glutes"], ["legs", "Legs"], ["knees", "Knees"], ["full_body", "Whole body"]];
const ENERGY = [["low", "Pretty tired"], ["ok", "Okay"], ["good", "Good"]];
const MINUTES = [15, 20, 30, 45];
const AVOID = [["kneeling", "Kneeling"], ["face_down", "Lying face down"], ["deep_squat", "Deep squats"]];
// Typed "something else" that is really one of the three.
const AVOID_WORDS = [["kneeling", /kneel|跪/i], ["face_down", /face down|prone|lying on (my )?(stomach|belly)|趴/i], ["deep_squat", /squat|蹲/i]];

// Selected: soft terracotta, not bright.
const ON = "border-[#E2A88B] bg-[#FBEDE4] text-[#7A3F22]";
const OFF = "border-k-line bg-white text-k-soft hover:border-[#C9CFC9] hover:text-k-ink";

const QUESTIONS = [
  { title: "Where do you want to work on today?", hint: "Pick as many as you like." },
  { title: "How’s your energy today?" },
  { title: "How much time do you have?" },
  { title: "Anything to avoid?", hint: "Skip anything that hurts or you can’t do." },
];

export default function CheckIn() {
  const navigate = useNavigate();
  const { ready, consent, history, profile, update } = useFlow();
  const last = history.length ? profile?.checkin : null; // last time's answers, if any
  const [step, setStep] = useState(0);
  const [areas, setAreas] = useState([]);
  const [energy, setEnergy] = useState(null);
  const [minutes, setMinutes] = useState(null);
  const [avoid, setAvoid] = useState([]);
  const [noAvoid, setNoAvoid] = useState(false);
  const [other, setOther] = useState("");
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (ready && !(consent?.v >= 3)) navigate("/today", { replace: true });
  }, [ready, consent, navigate]);

  // Saved answers load after the first render, so pick last time's answers once they're in.
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => {
    if (!ready || prefilled) return;
    setPrefilled(true);
    if (!last) return;
    setAreas(last.areas || []);
    setAvoid(last.avoid || []);
    setNoAvoid(!!last.noAvoid);
  }, [ready, prefilled, last]);

  const toggle = (list, set, v) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const canNext = [areas.length > 0, !!energy, !!minutes, noAvoid || avoid.length > 0 || other.trim().length > 0][step];
  const lastAreasText = useMemo(
    () => (last?.areas || []).map((a) => AREAS.find(([v]) => v === a)?.[1].toLowerCase()).filter(Boolean).join(" and "),
    [last]
  );

  const finish = () => {
    const text = other.trim();
    if (text && hardRedFlag(text)) return setStopped(true);
    const typed = AVOID_WORDS.filter(([, re]) => re.test(text)).map(([k]) => k);
    const avoidKeys = noAvoid ? [] : [...new Set([...avoid, ...typed])];
    const areaNames = areas.map((a) => AREAS.find(([v]) => v === a)?.[1]).join(", ");
    const tags = { areas, energy, minutes, avoid: avoidKeys, avoidText: text ? [text] : [], feel: [], goal: areaNames };
    const at = new Date().toISOString();
    update({
      chat: { messages: [], done: true, tags, source: "taps" },
      profile: { ...(profile || {}), checkin: { areas, avoid: noAvoid ? [] : avoid, noAvoid } },
      safety: { flags: [], at },
      lastCheck: { tests: {}, patterns: [], at: null, skipped: true },
      plan: null,
    });
    navigate("/workout");
  };
  const next = () => (step === 3 ? finish() : setStep(step + 1));

  const q = QUESTIONS[step];
  return (
    <div className="flex min-h-[100dvh] flex-col bg-k-bg text-k-ink">
      <header className="flex items-center justify-between border-b border-k-line bg-white px-5 py-4">
        <button type="button" onClick={() => navigate("/today")} aria-label="Close check-in" className="grid h-9 w-9 place-items-center rounded-full text-k-soft hover:text-k-ink">
          <X className="h-5 w-5" strokeWidth={1.6} />
        </button>
        <span className="font-kserif text-[22px]">Kinetiq AI</span>
        <span className="w-9" />
      </header>
      <div className="flex gap-1.5 px-5 pt-4" aria-hidden="true">
        {QUESTIONS.map((_, n) => <span key={n} className={cn("h-[3px] flex-1 rounded-full", n <= step ? "bg-k-sage" : "bg-[#E6E8E3]")} />)}
      </div>

      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col px-6 pb-8 pt-10 sm:flex-none sm:pt-16">
        {stopped ? (
          <StopCard actions={<Button variant="ghost" onClick={() => navigate("/today")}>Back to today</Button>}>{SAFETY_MESSAGE}</StopCard>
        ) : (
          <>
            <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-aquaInk">Check-in · {step + 1} of 4</p>
            <h1 className="mt-3 font-kserif text-[36px] leading-[1.08]">{q.title}</h1>
            {q.hint && <p className="mt-2 text-[15px] text-k-soft">{q.hint}</p>}
            {step === 0 && lastAreasText && (
              <p className="mt-3 rounded-[10px] bg-[#F4F8F6] px-3.5 py-2.5 text-[13.5px] text-k-soft">Last time you picked {lastAreasText}. Change anything you like.</p>
            )}

            {step === 0 && (
              <div className="mt-7 flex flex-wrap gap-2.5">
                {AREAS.map(([v, l]) => <Pill key={v} on={areas.includes(v)} onClick={() => toggle(areas, setAreas, v)}>{l}</Pill>)}
              </div>
            )}
            {step === 1 && (
              <div className="mt-7 grid gap-2.5">
                {ENERGY.map(([v, l]) => <Pill key={v} big on={energy === v} onClick={() => setEnergy(v)}>{l}</Pill>)}
              </div>
            )}
            {step === 2 && (
              <div className="mt-7 grid gap-2.5">
                {MINUTES.map((m) => <Pill key={m} big on={minutes === m} onClick={() => setMinutes(m)}>{m} min</Pill>)}
              </div>
            )}
            {step === 3 && (
              <>
                <div className="mt-7 flex flex-wrap gap-2.5">
                  <Pill on={noAvoid} onClick={() => { setNoAvoid(!noAvoid); setAvoid([]); setOther(""); }}>No, nothing</Pill>
                  {AVOID.map(([v, l]) => <Pill key={v} on={avoid.includes(v)} onClick={() => { setNoAvoid(false); toggle(avoid, setAvoid, v); }}>{l}</Pill>)}
                </div>
                <label className="sr-only" htmlFor="avoid-other">Something else to avoid</label>
                <input
                  id="avoid-other"
                  value={other}
                  onChange={(e) => { setOther(e.target.value); if (e.target.value) setNoAvoid(false); }}
                  placeholder="Something else, e.g. jumping"
                  className="mt-4 w-full rounded-[14px] border border-k-line bg-white px-4 py-3 text-[16px] outline-none placeholder:text-k-mute focus:border-[#E2A88B]"
                />
              </>
            )}

            {/* Phone: buttons at the bottom for the thumb. Desktop: right under the options. */}
            <div className="mt-auto flex items-center justify-between gap-3 pt-10 sm:mt-12 sm:pt-0">
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                disabled={step === 0}
                className="inline-flex items-center gap-1.5 text-[14.5px] text-k-soft hover:text-k-ink disabled:text-k-line"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.7} /> Back
              </button>
              <button
                type="button"
                onClick={next}
                disabled={!canNext}
                className="inline-flex items-center gap-2 rounded-full bg-k-sage px-6 py-3.5 text-[15px] text-white hover:brightness-95 disabled:bg-[#B9CFCB]"
              >
                {step === 3 ? "Build my workout" : "Next"} <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function Pill({ on, big, children, ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={cn(
        "inline-flex items-center border transition",
        on ? ON : OFF,
        big ? "w-full justify-center rounded-[14px] py-3.5 text-[16px]" : "rounded-full px-4 py-2.5 text-[15px]"
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
