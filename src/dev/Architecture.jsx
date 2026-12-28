import { Link } from "react-router-dom";
import DevLayout, { Tag, panel } from "./DevLayout";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    name: "Red-flag words",
    type: "CODE",
    label: "Code",
    text: "Before the model sees anything, a plain word list runs over the message: falls and accidents, surgery, fever or chills, numbness or tingling, bladder or bowel trouble. A match hands the user straight to the safety page. It is cheap, predictable and runs even if the AI is down.",
  },
  {
    name: "Safety AI",
    type: "SAFETY",
    label: "Safety check",
    text: "One small model call answers a single question: does this sound like something that needs a doctor first? It sees the coach’s last question too, so a short answer like “a few weeks” makes sense. If it can’t give a clear answer, the turn stops with an error instead of passing the message on.",
  },
  {
    name: "Easy answers",
    type: "CODE",
    label: "Code",
    text: "Clear answers are read by code, not the model: “20 minutes” becomes 20, “nothing to avoid” is saved as none, “same as last time” copies the saved profile.",
  },
  {
    name: "Coach",
    type: "AGENT",
    label: "AI agent",
    text: "The agent reads the message and calls its four tools. update_tags is forced as the first call on every turn, so an answer can never be lost between two replies.",
    tools: true,
  },
  {
    name: "Final check",
    type: "CODE",
    label: "Code",
    text: "Code counts the six answers. If the safety check tripped, it shows the fixed safety message. If all six are in, it ends the chat and builds the workout. If something is missing and the reply didn’t ask for it, code asks, and adds tap options. The model never decides when the chat is over.",
  },
];

const TOC = [
  ["tap-vs-type", "Tap vs type"],
  ["typed-message", "What happens to a typed message"],
  ["why-code", "Why code owns the decisions"],
  ["testing", "How it’s tested"],
];

export default function Architecture() {
  return (
    <DevLayout title="Architecture">
      <div className="mx-auto flex max-w-[1000px] gap-12 px-5 py-10 sm:px-8 sm:py-12">
        <article className="min-w-0 max-w-[600px] flex-1">
          <h1 className="text-[28px] sm:text-[30px] font-semibold tracking-tight text-white">How the intake agent works</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#a1a1a8]">
            Before each workout, the coach asks 6 quick questions: where you feel it, how it feels, how long it’s been like that, your energy, anything to avoid and how much time you have.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 border-y border-[#1f1f22] py-4">
            <span className="font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">Legend</span>
            <Tag type="CODE">Code</Tag>
            <Tag type="AGENT">AI agent</Tag>
            <Tag type="SAFETY">Safety check</Tag>
          </div>

          <section id="tap-vs-type" className="mt-10 scroll-mt-20">
            <h2 className="text-[18px] font-medium text-white">Tap vs type</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className={cn(panel, "border-[#2f6b3f] p-4")}>
                <p className="font-devmono text-[11.5px] uppercase tracking-[0.14em] text-[#5ee08a]">Tapping a button</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#c9c9cf]">Saved directly by code, no AI. If all six answers are in, the chat ends right there; otherwise the agent only writes the next question.</p>
              </div>
              <div className={cn(panel, "p-4")}>
                <p className="font-devmono text-[11.5px] uppercase tracking-[0.14em] text-[#a1a1a8]">Typing</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#c9c9cf]">Goes through the 5 steps below. Anything the model returns is re-checked by code before it can change the state.</p>
              </div>
            </div>
          </section>

          <section id="typed-message" className="mt-10 scroll-mt-20">
            <h2 className="text-[18px] font-medium text-white">What happens to a typed message</h2>
            <div className="mt-4 space-y-3">
              {STEPS.map((s, i) => (
                <div key={s.name} className={cn(panel, "flex gap-4 p-4")}>
                  <span className="font-devmono text-[13px] text-[#8a8a92]">{i + 1}</span>
                  <div>
                    <p className="flex items-center gap-2 text-[14.5px] text-white">
                      {s.name} <Tag type={s.type}>{s.label}</Tag>
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#a1a1a8]">{s.text}</p>
                    {s.tools && <p className="mt-2 font-devmono text-[11.5px] text-[#c49bff]">get_history · update_tags · ask_user · trigger_safety</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="why-code" className="mt-10 scroll-mt-20">
            <h2 className="text-[18px] font-medium text-white">Why code owns the decisions</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[#a1a1a8]">
              Safety outcomes and the end of the chat are decided by code, not the model. A model can be talked out of a rule, and a model that is unsure tends to keep going. Neither is acceptable when the next step is a workout. So the model is only asked to understand the message and call tools. The moment a safety check trips, or all six answers are in, code stops the conversation. That also makes every decision testable in an eval.
            </p>
          </section>

          <section id="testing" className="mt-10 scroll-mt-20">
            <h2 className="text-[18px] font-medium text-white">How it’s tested</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[#a1a1a8]">
              35 scripted cases cover safety, collecting the six answers, returning users and off-topic messages. Each case runs against the live agent and is graded by code: whether the safety handoff fired, whether each answer was saved on the turn it was given, whether questions came with the right buttons, and whether the chat ended correctly. Safety must stay at 100%.
            </p>
            <Link to="/dev/evals" className="mt-4 inline-block font-devmono text-[13px] text-[#3fe3ec] hover:underline">See eval results →</Link>
          </section>
        </article>

        <aside className="sticky top-20 hidden h-fit w-[200px] shrink-0 lg:block">
          <p className="font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">On this page</p>
          <nav className="mt-3 flex flex-col border-l border-[#232327]">
            {TOC.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="py-1 pl-3 text-[12.5px] text-[#8f8f97] hover:text-white">{label}</a>
            ))}
          </nav>
        </aside>
      </div>
    </DevLayout>
  );
}
