import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import WaitlistModal from "@/components/k/WaitlistModal";
import { Button, Eyebrow, Photo } from "@/components/k/ui";
import useStart from "@/components/k/useStart";
import AuthSheet from "@/components/k/AuthSheet";
import { useFlow } from "@/lib/flow";
import { HOME_ART } from "@/lib/art";

const STEPS = [
  { n: "01", title: "Tell the coach", text: "Four quick taps: where, how much energy, how much time, and what to avoid.", photo: "Person on a mat chatting with the coach on her phone", art: HOME_ART.coach },
  { n: "02", title: "Loosen up", text: "Ease the tight spots first.", photo: "Woman doing a standing side stretch", art: HOME_ART.loosen },
  { n: "03", title: "Build strength", text: "Targeted moves for the muscles that should be holding you up, so it doesn’t come back the next day.", photo: "Man balancing on one leg, hinging forward with both arms reaching out", art: HOME_ART.strength },
  { n: "04", title: "See it get easier", text: "Your journal tracks how you feel after every session, and you can redo the ones you like.", photo: "Journal page with a line that climbs", art: HOME_ART.journal },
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
  const ring = "mx-auto grid h-[192px] w-[192px] lg:h-[172px] lg:w-[172px] place-items-center overflow-hidden rounded-full border-[6px] border-k-bg shadow-[0_0_0_1px_#E6E8E3,0_20px_40px_-26px_rgba(26,36,34,0.5)]";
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
  const [waitlist, setWaitlist] = useState(false);
  const { history } = useFlow();
  const { start, modal } = useStart();
  const [auth, setAuth] = useState(null);
  const { user } = useFlow();
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="k-paper k-home min-h-screen text-k-ink">
      <header className="sticky top-0 z-30 border-b border-k-line bg-[#FFFFFF]/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1120px] items-center justify-between px-5 sm:px-8">
          <Link to="/" className="font-kserif text-[26px] leading-none">
            Kinetiq AI
          </Link>
          <nav className="flex items-center gap-5 text-[14px] text-k-soft sm:gap-7" aria-label="Site">
            <button type="button" onClick={() => jump("how-it-works")} className="hidden hover:text-k-ink md:inline">
              How it works
            </button>
            <button type="button" onClick={() => jump("hardware")} className="hidden hover:text-k-ink md:inline">
              Hardware
            </button>
            <button type="button" onClick={() => jump("about")} className="hidden hover:text-k-ink md:inline">
              About
            </button>
            {user ? (
              <Link to="/today" className="text-k-ink hover:underline">
                Open app
              </Link>
            ) : (
              <button type="button" onClick={() => setAuth("login")} className="text-k-ink hover:underline">
                Log in
              </button>
            )}
          </nav>
        </div>
      </header>

      <main>
        {/* hero */}
        <div className="relative">
          <div className="k-flow-hero absolute inset-0" aria-hidden="true" />
          <section className="relative mx-auto grid max-w-[1120px] items-center gap-12 px-5 pb-14 pt-12 sm:px-8 md:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-16 lg:pt-20">
          <div>
            <Eyebrow>AI-guided posture &amp; mobility</Eyebrow>
            <h1 className="mt-7 font-kserif text-[clamp(34px,11.2vw,44px)] lining-nums leading-[1.06] tracking-[-0.01em] sm:text-[58px] md:text-[42px] lg:text-[58px]">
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
              <Button size="lg" className="text-[16px]" onClick={() => setAuth("signup")}>
                Get started
              </Button>
              <Button size="lg" variant="ghost" className="text-[16px]" onClick={() => start()}>
                Continue as guest
              </Button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <span className="absolute -left-3 -top-4 z-10 -rotate-3 bg-k-coral px-3.5 py-1.5 font-kmono text-[12px] font-bold uppercase tracking-[0.18em] text-k-ink">
              Mat · 15 min
            </span>
            <div className="rotate-[1.2deg] rounded-[16px] border border-k-line bg-white p-3 shadow-[0_24px_50px_-28px_rgba(43,39,35,0.45)]">
              <Photo src={HOME_ART.hero} alt="A woman hunched at a laptop, then standing tall with her arms up" className="aspect-square w-full" />
            </div>
          </div>
        </section>

        </div>

        {/* how it works: four steps along one arc */}
        <section id="how-it-works" className="scroll-mt-20 py-16 lg:py-20">
          <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
            <div className="text-center">
              <Eyebrow>How it works</Eyebrow>
              <h2 className="mt-5 font-kserif text-[38px] leading-tight text-balance sm:text-[44px]">Four small steps, once a day.</h2>
              <p className="mx-auto mt-3 max-w-[420px] text-balance text-[16px] leading-relaxed text-k-soft">No lesson plans. No streaks to protect. Just what your body needs today.</p>
            </div>
            <div className="relative mt-12 lg:h-[470px]">
              <svg className="absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 1000 470" preserveAspectRatio="none" aria-hidden="true">
                <path d="M110 255 C 260 68, 740 68, 890 255" fill="none" stroke="#2BA39A" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <ol className="grid gap-12 sm:grid-cols-2 lg:block">
                {STEPS.map((s, i) => (
                  <li
                    key={s.n}
                    className="text-center lg:absolute lg:w-[220px] lg:-translate-x-1/2"
                    style={ARC_POS[i]}
                  >
                    <StepArt step={s} />
                    <p className="mt-4 font-kmono text-[14px] font-bold uppercase tracking-[0.16em] text-k-coral">Step {s.n}</p>
                    <h3 className="mt-1 font-kserif text-[26px] leading-tight">{s.title}</h3>
                    <p className="mx-auto mt-1 max-w-[240px] text-balance text-[14px] leading-relaxed text-k-soft">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* hardware: dark band, stacked picture card */}
        <section id="hardware" className="relative scroll-mt-20 overflow-hidden bg-k-ink text-white">
          <div className="k-flow absolute inset-x-0 bottom-0 h-[45%] opacity-30" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-[1120px] items-center gap-14 px-5 py-16 sm:px-8 md:grid-cols-[1fr_1.1fr] lg:py-20">
            {/* picture card with a teal card and a thin outline peeking out behind it */}
            <div className="relative mx-auto w-[86%] max-w-[400px] sm:w-full">
              <div className="absolute inset-0 translate-x-[14px] translate-y-[10px] rotate-[4deg] rounded-[20px] bg-k-aqua/35" aria-hidden="true" />
              <div className="absolute inset-0 -translate-x-[12px] translate-y-[8px] -rotate-[3deg] rounded-[20px] border border-[#7FD6CE]/50" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[20px] bg-[#FDF6F4] p-2.5">
                <div className="aspect-square overflow-hidden rounded-[12px]">
                  <img src={HOME_ART.hardware} alt="A man squatting on the sensor mat while a camera tracks his form" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>
            <div>
              <p className="k-eyebrow text-[#7FD6CE]">Hardware</p>
              <h2 className="mt-5 font-kserif text-[38px] leading-tight text-balance sm:text-[44px]">A smart mat and camera that check your form</h2>
              <p className="mt-5 max-w-[460px] text-[16px] leading-relaxed text-white/70">
                A yoga mat with built-in sensors, plus a motion-capture camera. Together they see how you move, so the coach can adjust your workout.
              </p>
              <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                <div className="rounded-[16px] border border-white/15 bg-white/[0.04] p-4">
                  <p className="font-kserif text-[22px]">Sensor mat</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-white/70">Shows where your weight is and whether both sides are working evenly.</p>
                </div>
                <div className="rounded-[16px] border border-white/15 bg-white/[0.04] p-4">
                  <p className="font-kserif text-[22px]">Motion camera</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-white/70">Tracks how your joints move to check form and range of motion.</p>
                </div>
              </div>
              <button type="button" onClick={() => setWaitlist(true)} className="mt-8 rounded-full bg-k-coral px-6 py-3 text-[16px] font-medium text-k-ink hover:brightness-95">
                Join the waitlist
              </button>
              <p className="mt-3 font-kmono text-[12px] text-white/60">The sensor mat is a prototype, not for sale yet.</p>
            </div>
          </div>
        </section>

        {/* about: one big sentence, two paragraphs */}
        <section id="about" className="mx-auto max-w-[1120px] scroll-mt-20 px-5 py-16 sm:px-8 lg:py-20">
          <Eyebrow>About us</Eyebrow>
          <p className="mt-5 max-w-[920px] font-kserif text-[38px] leading-tight text-balance sm:text-[44px]">
            We built this for anyone whose body feels stiff. <em className="text-k-coral">Small, honest movement beats a perfect plan.</em>
          </p>
          <div className="mt-8 max-w-[920px] space-y-6 text-[16px] leading-relaxed text-k-soft">
            <div className="border-t border-k-aqua/40 pt-4">
              <p className="font-kmono text-[12px] uppercase tracking-[0.2em] text-k-ink">Stretch and strengthen, together</p>
              <p className="mt-2">You stretch, it feels better, and the next day you’re stiff again. Usually the muscles around it need some work too, so our sessions include both. We ask how you’re feeling before we suggest anything, and we’ll tell you if it sounds like a doctor should take a look.</p>
            </div>
            <div className="border-t border-k-aqua/40 pt-4">
              <p className="font-kmono text-[12px] uppercase tracking-[0.2em] text-k-ink">Someone to check your form</p>
              <p className="mt-2">You do the moves at home and try to get them right, but sometimes something feels off and there’s no one there to tell you what. So turn on your camera and we’ll check your form as you move. Next, we’re building a sensor mat that shows where your weight is and whether both sides are working evenly.</p>
            </div>
          </div>
        </section>
      </main>
      <AuthSheet mode={auth} onClose={() => setAuth(null)} onGuest={() => { setAuth(null); start(); }} onDone={() => { setAuth(null); navigate("/today"); }} />

      <footer className="border-t border-k-line">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[14px] text-k-mute sm:px-8">
          <p>
            <span className="font-kserif text-[19px] text-k-ink">Kinetiq AI</span>
            <span className="ml-3">Movement guidance, not medical care.</span>
          </p>
          <p className="max-w-[600px] text-[14px] leading-relaxed">
            A fitness and wellness product. It doesn’t give medical advice. Check with a healthcare professional before starting any exercise program, and stop if you feel sharp pain, numbness or dizziness.
          </p>
        </div>
      </footer>
      {modal}
      <WaitlistModal open={waitlist} onClose={() => setWaitlist(false)} />
    </div>
  );
}
