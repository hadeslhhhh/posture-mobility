import { Link, useNavigate } from "react-router-dom";
import { Button, Eyebrow, Photo } from "@/components/k/ui";
import useStart from "@/components/k/useStart";
import { useFlow } from "@/lib/flow";
import { HOME_ART } from "@/lib/art";

const STEPS = [
  { n: "01", title: "Tell the coach", text: "A one-minute chat about how your body feels today.", photo: "Person on a mat chatting with the coach on her phone", art: HOME_ART.coach },
  { n: "02", title: "Safety first", text: "If something needs a doctor, we say so before you move.", photo: "Checklist with two ticks and one warning mark", art: HOME_ART.safety },
  { n: "03", title: "Your workout", text: "15 to 45 minutes on a mat, built around today.", photo: "Person doing a dead bug on a mat", art: HOME_ART.workout },
  { n: "04", title: "See it get easier", text: "Your journal tracks how you feel after every session.", photo: "Journal page with a line that climbs", art: HOME_ART.journal },
];

// Positions of the four steps along the arc (desktop only; phones get a simple grid).
const ARC_POS = [
  { left: "11%", top: 169 },
  { left: "37%", top: 29 },
  { left: "63%", top: 29 },
  { left: "89%", top: 169 },
];

// Round picture for each step (all four have drawings; the icon fallbacks stay for safety).
function StepArt({ step }) {
  const ring = "mx-auto grid h-[150px] w-[150px] md:h-[172px] md:w-[172px] place-items-center overflow-hidden rounded-full border-[6px] border-k-bg shadow-[0_0_0_1px_#E6E8E3,0_20px_40px_-26px_rgba(26,36,34,0.5)]";
  if (step.art) {
    return (
      <div className={`${ring} bg-[#FBFAF7]`}>
        <img src={step.art} alt={step.photo} className="h-full w-full object-cover" />
      </div>
    );
  }
  if (step.n === "01") {
    return (
      <div className={`${ring} bg-[#F4F8F6]`} aria-hidden="true">
        <div className="flex w-[62%] flex-col gap-2">
          <span className="h-3 w-[72%] rounded-full bg-[#BFE3DE]" />
          <span className="h-3 w-[72%] self-end rounded-full bg-k-ink" />
          <span className="h-3 w-[50%] rounded-full bg-[#BFE3DE]" />
        </div>
      </div>
    );
  }
  return (
    <div className={`${ring} bg-[#FDF6F1]`} aria-hidden="true">
      <div className="flex h-[46%] w-[58%] items-end gap-1.5">
        {[30, 45, 40, 60, 72, 92].map((h, i) => (
          <span key={i} className={`flex-1 rounded-[3px] ${i > 3 ? "bg-k-coral" : "bg-k-aqua"}`} style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const { history } = useFlow();
  const { start, modal } = useStart();
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="k-paper min-h-screen text-k-ink">
      <header className="sticky top-0 z-30 border-b border-k-line bg-[#FFFFFF]/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1120px] items-center justify-between px-5 sm:px-8">
          <Link to="/" className="font-kserif text-[26px] leading-none">
            Kinetiq AI
          </Link>
          <nav className="flex items-center gap-5 text-[14.5px] text-k-soft sm:gap-7" aria-label="Site">
            <button type="button" onClick={() => jump("how-it-works")} className="hidden hover:text-k-ink md:inline">
              How it works
            </button>
            <button type="button" onClick={() => jump("hardware")} className="hidden hover:text-k-ink md:inline">
              Hardware
            </button>
            <button type="button" onClick={() => jump("about")} className="hidden hover:text-k-ink md:inline">
              About
            </button>
            <Link to="/today" className="text-k-ink hover:underline">
              Open app
            </Link>
            <Button size="sm" className="px-5 py-2.5" onClick={() => start()}>
              Start free
            </Button>
          </nav>
        </div>
      </header>

      <main>
        {/* hero */}
        <div className="k-flow-hero"><section className="mx-auto grid max-w-[1120px] items-center gap-14 px-5 py-16 sm:px-8 md:grid-cols-[1.05fr_1fr] md:py-24">
          <div>
            <Eyebrow>AI-guided posture &amp; mobility</Eyebrow>
            <h1 className="mt-7 font-kserif text-[46px] leading-[1.06] tracking-[-0.01em] sm:text-[58px]">
              Feeling stiff?
              <br />
              Move for 15 minutes
              <br />
              <em className="text-k-coral">and feel better.</em>
            </h1>
            <p className="mt-6 max-w-[440px] text-[17px] leading-relaxed text-k-soft">
              Tell the coach how your body feels. Get a mat workout built for today, and watch it get easier week by week.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => start()}>
                Start your first session
              </Button>
              <Button size="lg" variant="ghost" onClick={() => jump("how-it-works")}>
                See how it works
              </Button>
            </div>
            <p className="mt-6 font-kmono text-[12.5px] tracking-[0.08em] text-k-mute">Free · No sign-up needed</p>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <span className="absolute -left-3 -top-4 z-10 -rotate-3 bg-k-coral px-3.5 py-1.5 font-kmono text-[11px] uppercase tracking-[0.24em] text-white">
              Mat · 15 min
            </span>
            <div className="rotate-[1.2deg] rounded-[16px] border border-k-line bg-white p-3 shadow-[0_24px_50px_-28px_rgba(43,39,35,0.45)]">
              <Photo src={HOME_ART.hero} alt="A person hunched at a desk, then standing tall on a mat with arms up" className="aspect-square w-full" />
            </div>
          </div>
        </section>

        </div>

        {/* how it works: four steps along one arc */}
        <section id="how-it-works" className="scroll-mt-20 py-20 md:py-24">
          <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
            <div className="text-center">
              <Eyebrow>How it works</Eyebrow>
              <h2 className="mt-5 font-kserif text-[38px] leading-tight sm:text-[44px]">Four small steps, once a day.</h2>
              <p className="mx-auto mt-3 max-w-[420px] text-[15.5px] leading-relaxed text-k-soft">No lesson plans. No streaks to protect. Just what your body needs today.</p>
            </div>
            <div className="relative mt-12 md:h-[470px]">
              <svg className="absolute inset-0 hidden h-full w-full md:block" viewBox="0 0 1000 470" preserveAspectRatio="none" aria-hidden="true">
                <path d="M110 255 C 260 68, 740 68, 890 255" fill="none" stroke="#2BA39A" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <ol className="grid gap-10 sm:grid-cols-2 md:block">
                {STEPS.map((s, i) => (
                  <li
                    key={s.n}
                    className="text-center md:absolute md:w-[220px] md:-translate-x-1/2"
                    style={ARC_POS[i]}
                  >
                    <StepArt step={s} />
                    <p className="mt-3 font-kmono text-[12px] uppercase tracking-[0.2em] text-k-coral">Step {s.n}</p>
                    <h3 className="mt-1 font-kserif text-[26px] leading-tight">{s.title}</h3>
                    <p className="mx-auto mt-1 max-w-[230px] text-[14px] leading-relaxed text-k-soft">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* hardware: dark band, stacked picture card */}
        <section id="hardware" className="relative scroll-mt-20 overflow-hidden bg-k-ink text-white">
          <div className="k-flow absolute inset-x-0 bottom-0 h-[45%] opacity-30" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-[1120px] items-center gap-14 px-5 py-20 sm:px-8 md:grid-cols-[1fr_1.1fr] md:py-24">
            {/* picture card with a teal card and a thin outline peeking out behind it */}
            <div className="relative mx-auto w-[86%] max-w-[400px] sm:w-full">
              <div className="absolute inset-0 translate-x-[14px] translate-y-[10px] rotate-[4deg] rounded-[20px] bg-k-aqua/35" aria-hidden="true" />
              <div className="absolute inset-0 -translate-x-[12px] translate-y-[8px] -rotate-[3deg] rounded-[20px] border border-[#7FD6CE]/50" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[20px] bg-[#FBFAF7] p-2.5">
                <div className="aspect-square overflow-hidden rounded-[12px]">
                  <img src={HOME_ART.hardware} alt="Person in a glute bridge on the sensor mat, with the motion camera beside the mat" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>
            <div>
              <p className="k-eyebrow text-[#7FD6CE]">Hardware · Prototype</p>
              <h2 className="mt-5 font-kserif text-[38px] leading-tight sm:text-[44px]">A smart mat and camera that check your form</h2>
              <p className="mt-5 max-w-[460px] text-[16px] leading-relaxed text-white/70">
                A yoga mat with built-in sensors, plus a motion-capture camera. Together they see how you move, so the coach can adjust your workout.
              </p>
              <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                <div className="rounded-[16px] border border-white/15 bg-white/[0.04] p-4">
                  <p className="font-kserif text-[22px]">Sensor mat</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/65">Shows where your weight is and whether both sides are working evenly.</p>
                </div>
                <div className="rounded-[16px] border border-white/15 bg-white/[0.04] p-4">
                  <p className="font-kserif text-[22px]">Motion camera</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/65">Tracks how your joints move to check form and range of motion.</p>
                </div>
              </div>
              <button type="button" onClick={() => navigate("/equipment#waitlist")} className="mt-8 rounded-full bg-k-coral px-6 py-3 text-[14.5px] font-medium text-white hover:brightness-95">
                Join the waitlist
              </button>
              <p className="mt-3 font-kmono text-[12px] text-white/50">Prototype. Not for sale yet.</p>
            </div>
          </div>
        </section>

        {/* about: one big sentence, three columns */}
        <section id="about" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-20 sm:px-8 md:py-24">
          <Eyebrow>About us</Eyebrow>
          <p className="mt-5 max-w-[920px] font-kserif text-[40px] leading-[1.06] sm:text-[56px]">
            We built this for anyone whose body feels stiff. <em className="text-k-coral">Small, honest movement beats a perfect plan.</em>
          </p>
          <div className="mt-10 grid gap-7 text-[15px] leading-relaxed text-k-soft md:grid-cols-3">
            <p className="border-t-2 border-k-aqua pt-4">
              Kinetiq AI started with a lesson we learned the hard way: stretching alone wasn’t enough. Stretching loosens what’s tight, but you also need to train the muscles that should be holding you up. And doing moves alone at home, it’s easy to get the form wrong without noticing, because no one is there to correct you. So every session pairs stretches with targeted strength moves, and we’re building a mat and camera to check your form.
            </p>
            <p className="border-t-2 border-k-aqua pt-4">
              Every session starts with a short conversation, not a workout plan. If something sounds like it needs a doctor, we stop and say so. Everything else is gentle, adjustable, and yours to skip. The goal is that today feels a little better.
            </p>
            <p className="border-t-2 border-k-aqua pt-4">The mat and camera are still a prototype, and the app you’re using now is the first version of the idea.</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-k-line">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13.5px] text-k-mute sm:px-8">
          <p>
            <span className="font-kserif text-[19px] text-k-ink">Kinetiq AI</span>
            <span className="ml-3">Movement guidance, not medical care.</span>
          </p>
          <p className="max-w-[560px] text-[12px] leading-relaxed">
            A fitness and wellness product. It doesn’t give medical advice. Check with a healthcare professional before starting any exercise program, and stop if you feel sharp pain, numbness or dizziness.
          </p>
          <Link to="/admin" className="w-full text-right text-[11px] text-k-mute/40 hover:text-k-mute">admin</Link>
        </div>
      </footer>
      {modal}
    </div>
  );
}
