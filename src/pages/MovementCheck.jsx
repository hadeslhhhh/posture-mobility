import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import { Button, Eyebrow, Photo } from "@/components/k/ui";
import { useFlow } from "@/lib/flow";
import { MOVEMENT_TESTS, TEST_ANSWERS, patternsFromTests } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { TEST_ART } from "@/lib/art";

const PHOTOS = { head: "standing against a wall", arms: "arms overhead against a wall", hips: "lying down hugging one knee" };

export default function MovementCheck() {
  const navigate = useNavigate();
  const { ready, safety, lastCheck, update } = useFlow();
  const [tests, setTests] = useState({});
  const [i, setI] = useState(0);

  useEffect(() => {
    if (ready && !safety) navigate("/checkin", { replace: true });
  }, [ready, safety, navigate]);

  const done = i >= MOVEMENT_TESTS.length;
  const t = MOVEMENT_TESTS[Math.min(i, MOVEMENT_TESTS.length - 1)];

  const answer = (id) => {
    const next = { ...tests, [t.id]: id };
    setTests(next);
    setI(i + 1);
    if (i + 1 >= MOVEMENT_TESTS.length) update({ lastCheck: { tests: next, patterns: patternsFromTests(next), at: new Date().toISOString() }, plan: null });
  };

  // Skipping keeps the last check if there is one; with none, the plan treats every pattern as unknown.
  const skip = () => {
    update({ plan: null, ...(lastCheck ? {} : { lastCheck: { tests: {}, patterns: [], at: null, skipped: true } }) });
    navigate("/workout");
  };

  return (
    <AppLayout step={3} title="Movement check">
      <div className="mx-auto grid min-h-[calc(100vh-140px)] max-w-[960px] items-center gap-10 px-5 py-10 sm:px-10 md:grid-cols-2">
        <div className="order-2 md:order-none">
          <Photo src={TEST_ART[t.id]} alt={PHOTOS[t.id]} fit="contain" label={`Illustration: ${PHOTOS[t.id]}`} className="aspect-[4/3] w-full" />
          <p className="mt-3 text-center font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute">Demo · {t.title}</p>
        </div>

        {done ? (
          <div className="k-card p-8">
            <Eyebrow>Movement check</Eyebrow>
            <h1 className="mt-4 font-kserif text-[34px] leading-tight">Thanks! We’ll use this to pick your moves.</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-k-soft">Nothing here is a diagnosis. It just tells the coach where to start gently. We’ll ask again in about a week.</p>
            <Button className="mt-7" onClick={() => navigate("/workout")}>
              See my workout
            </Button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-4">
              <Eyebrow>
                Move {i + 1} of {MOVEMENT_TESTS.length} · About a minute
              </Eyebrow>
              <div className="flex gap-1.5" aria-hidden="true">
                {MOVEMENT_TESTS.map((_, k) => (
                  <span key={k} className={cn("h-1 w-8 rounded-full", k <= i ? "bg-k-sage" : "bg-[#DFE6E3]")} />
                ))}
              </div>
            </div>
            <h1 className="mt-6 font-kserif text-[42px] leading-tight">{t.title}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-k-soft">{t.text}</p>
            <div className="mt-7 flex flex-wrap gap-2.5" role="group" aria-label={t.title}>
              {TEST_ANSWERS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => answer(a.id)}
                  className={cn(
                    "rounded-full border px-5 py-2.5 text-[15px] transition",
                    tests[t.id] === a.id ? "border-k-act bg-k-sageSoft text-k-ink" : "border-k-line bg-k-paper text-k-soft hover:border-[#B9C6C2] hover:text-k-ink"
                  )}
                >
                  {a.label}
                </button>
              ))}
            </div>
            <div className="mt-7 flex items-center gap-5 text-[14px] text-k-soft">
              <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="inline-flex items-center gap-1.5 hover:text-k-ink disabled:opacity-40">
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} /> Back
              </button>
              <button type="button" onClick={skip} className="hover:text-k-ink">
                Skip for today
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
