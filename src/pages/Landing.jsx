import { Link, useNavigate } from "react-router-dom";
import { Button, Eyebrow, Note, Photo, Tag } from "@/components/k/ui";
import useStart from "@/components/k/useStart";
import { PRESETS, groupLabel } from "@/lib/presets";
import { useFlow } from "@/lib/flow";
import { ART, presetArt } from "@/lib/art";

const STEPS = [
  { n: "01", title: "Tell the coach", text: "A one-minute chat about how your body feels today.", photo: "coach chat on a phone" },
  { n: "02", title: "Safety first", text: "If something needs a doctor, we say so before you move.", photo: "seated on a mat", art: ART.safety },
  { n: "03", title: "Your workout", text: "15 to 60 minutes on a mat, built around today.", photo: "mat workout", art: ART.workout },
  { n: "04", title: "See it get easier", text: "Your journal tracks how you feel after every session.", photo: "handwritten journal page" },
];

const LOOK = ["desk-neck", "shoulder-opener", "upper-back-unwind", "thoracic-twist"].map((id) => PRESETS.find((p) => p.id === id));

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
              {history.length ? "Open app" : "Log in"}
            </Link>
            <Button size="sm" className="px-5 py-2.5" onClick={() => start()}>
              Start free
            </Button>
          </nav>
        </div>
      </header>

      <main>
        {/* hero */}
        <div className="k-flow"><section className="mx-auto grid max-w-[1120px] items-center gap-14 px-5 py-16 sm:px-8 md:grid-cols-[1.05fr_1fr] md:py-24">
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
              <Photo src={ART.hero} alt="Person doing cat-cow on a mat" className="aspect-[4/3] w-full" />
            </div>
          </div>
        </section>

        </div>

        {/* how it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-k-line bg-[#F1F6F4]">
          <div className="mx-auto max-w-[1120px] px-5 py-20 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>How it works</Eyebrow>
                <h2 className="mt-5 font-kserif text-[38px] leading-tight sm:text-[42px]">Four small steps, once a day.</h2>
              </div>
              <p className="max-w-[330px] text-[15.5px] leading-relaxed text-k-soft">No lesson plans. No streaks to protect. Just what your body needs today.</p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s) => (
                <article key={s.n} className="k-card p-4">
                  <div className="flex items-center gap-3">
                    <span className="font-kmono text-[12px] text-k-clay">{s.n}</span>
                    <span className="h-px flex-1 bg-k-line" />
                  </div>
                  <Photo src={s.art} alt={s.photo} label={`Illustration: ${s.photo}`} className="mt-4 aspect-[4/3] w-full" />
                  <h3 className="mt-5 font-kserif text-[24px] leading-tight">{s.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-k-soft">{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* a look inside */}
        <section className="mx-auto max-w-[1120px] px-5 py-20 sm:px-8">
          <Eyebrow>A look inside</Eyebrow>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-kserif text-[38px] leading-tight sm:text-[42px]">Workouts for everyday stiffness</h2>
            <span className="font-kmono text-[12px] tracking-[0.1em] text-k-mute">Built around how you feel</span>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {LOOK.map((p) => (
              <button key={p.id} type="button" onClick={() => start({ preset: p })} className="k-card overflow-hidden text-left transition hover:-translate-y-0.5">
                <Photo src={presetArt(p.id)} alt={p.photo} label={`Illustration: ${p.photo}`} className="m-2.5 aspect-[4/3] rounded-[12px]" />
                <div className="px-4 pb-4 pt-1">
                  <p className="font-kserif text-[21px] leading-tight">{p.title}</p>
                  <p className="mt-1 text-[13.5px] text-k-soft">
                    {p.minutes} min · {groupLabel(p)}
                  </p>
                  <Tag className="mt-2.5">{p.level}</Tag>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* hardware */}
        <section id="hardware" className="scroll-mt-20 border-y border-k-line bg-[#F1F6F4]">
          <div className="mx-auto grid max-w-[1120px] items-center gap-12 px-5 py-20 sm:px-8 md:grid-cols-2">
            <div>
              <Eyebrow>Hardware · Prototype</Eyebrow>
              <h2 className="mt-5 font-kserif text-[38px] leading-tight sm:text-[42px]">A smart mat and camera that check your form</h2>
              <p className="mt-5 text-[16px] leading-relaxed text-k-soft">
                A yoga mat with built-in sensors, plus a motion-capture camera. Together they see how you move, so the coach can adjust your workout.
              </p>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div className="k-card p-5">
                  <p className="font-kserif text-[21px]">Sensor mat</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-k-soft">Shows where your weight is and whether both sides are working evenly.</p>
                </div>
                <div className="k-card p-5">
                  <p className="font-kserif text-[21px]">Motion camera</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-k-soft">Tracks how your joints move to check form and range of motion.</p>
                </div>
              </div>
              <Button className="mt-8" onClick={() => navigate("/equipment#waitlist")}>
                Join the waitlist
              </Button>
            </div>
            <div>
              <Photo src={ART.hardware} alt="Sensor mat and motion camera on a tripod" fit="contain" className="aspect-[4/3] w-full bg-[#F2EBDF]" />
              <p className="mt-3 text-center font-kmono text-[12px] tracking-[0.1em] text-k-mute">Prototype. Not for sale yet.</p>
            </div>
          </div>
        </section>

        {/* about */}
        <section id="about" className="mx-auto grid max-w-[1120px] scroll-mt-20 gap-12 px-5 py-20 sm:px-8 md:grid-cols-[1fr_1.2fr]">
          <div>
            <Eyebrow>About us</Eyebrow>
            <h2 className="mt-5 font-kserif text-[38px] leading-tight sm:text-[42px]">We built this for anyone whose body feels stiff.</h2>
            <Note className="mx-0 mt-8">Small, honest movement beats a perfect plan.</Note>
          </div>
          <div className="space-y-5 text-[16px] leading-relaxed text-k-soft">
            <p>
              Kinetiq AI started as a notebook of stretches for people who were told to “just move more” and never told how: after long days at a desk, a long week on your feet, or a body that simply feels stiff.
            </p>
            <p>
              Every session starts with a short conversation, not a workout plan. If something sounds like it needs a doctor, we stop and say so. Everything else is gentle, adjustable, and yours to skip. The goal is that today feels a little better.
            </p>
            <p>The mat and camera are still a prototype, and the app you’re using now is the first version of the idea.</p>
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
        </div>
      </footer>
      {modal}
    </div>
  );
}
