import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { TOOLS } from "@/lib/coach/intakeSpec";
import { CASES } from "@/lib/coach/evals";
import DevLayout, { Tag, panel } from "./DevLayout";
import { loadRun, passCount } from "./runStore";
import { cn } from "@/lib/utils";

const STEPS = [
  { type: "INPUT", name: "User message", tip: "Typed, or a tapped button. Taps are saved by code and skip the two safety steps." },
  { type: "CODE", name: "Red-flag words", safety: true, tip: "A word list: falls, surgery, fever, numbness, bladder trouble. Runs before any AI." },
  { type: "SAFETY", label: "Safety AI", name: "Safety classifier", safety: true, tip: "One small AI call: does this need a doctor first? If it isn’t sure, it says yes." },
  { type: "AGENT", name: "Coach", tools: true, safety: true, tip: "Reads the message and calls its tools. update_tags is always first." },
  { type: "CODE", name: "Final check", tip: "Counts the 6 answers: ask for what’s missing, or end and build the workout." },
  { type: "OUTPUT", name: "Reply + buttons", tip: "The reply, with tap options for the next missing answer." },
];

const TOOL_LINES = {
  get_history: "Read this user’s past sessions and saved profile.",
  update_tags: "Save the answers in the user’s latest message. Called first, every turn.",
  ask_user: "Show a short question with tap options.",
  trigger_safety: "Hand over to the safety check right away.",
};

const DECISIONS = [
  ["Code decides when to stop", "The model reads the message. Code decides whether to send someone to the safety page and when the chat is done."],
  ["Forced first tool call", "Every turn starts with update_tags, so an answer is saved before the coach replies."],
  ["Fail closed", "If the safety AI isn’t sure a message is safe, it treats it as risky."],
  ["Graded by code", "Each eval case is checked by code against what was actually saved. No AI grades another AI."],
];

function ToolCard({ tool }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" onClick={() => setOpen((o) => !o)} className={cn(panel, "w-full p-4 text-left hover:border-[#2e2e33]")} aria-expanded={open}>
      <span className="flex items-start justify-between gap-3">
        <span>
          <span className="block font-devmono text-[14px] text-[#3fe3ec]">{tool.name}</span>
          <span className="mt-1.5 block text-[13.5px] leading-relaxed text-[#a1a1a8]">{TOOL_LINES[tool.name] || tool.description}</span>
        </span>
        <ChevronDown className={cn("mt-0.5 h-4 w-4 shrink-0 text-[#8a8a92] transition-transform", open && "rotate-180")} aria-hidden="true" />
      </span>
      {open && (
        <pre className="mt-3 max-h-72 overflow-auto rounded-md border border-[#232327] bg-[#0a0a0b] p-3 font-devmono text-[11.5px] leading-relaxed text-[#c9c9cf]">
          {JSON.stringify({ name: tool.name, description: tool.description, parameters: tool.input_schema }, null, 2)}
        </pre>
      )}
    </button>
  );
}

export default function Overview() {
  const run = loadRun();
    const stats = [
    [TOOLS.length, "tools"],
    [3, "safety layers"],
    [CASES.length, "eval cases"],
    [run ? `${passCount(run.results)}/${CASES.length}` : "—", run ? "passing on last run" : "no saved run yet"],
  ];

  return (
    <DevLayout title="Overview">
      <div className="mx-auto max-w-[820px] px-5 py-10 sm:px-8 sm:py-12">
        <p className="font-devmono text-[11px] uppercase tracking-[0.2em] text-[#8a8a92]">AI agent · tool calling · evals</p>
        <h1 className="mt-3 text-[30px] sm:text-[34px] font-semibold tracking-tight text-white">Posture Training Intake Agent</h1>
        <p className="mt-3 max-w-[680px] text-[15px] leading-relaxed text-[#a1a1a8]">
          You tell it how your body feels, it builds today’s workout. If something sounds like it needs a doctor, it stops and says so.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link to="/dev/playground" className="rounded-md bg-[#19e3ec] px-4 py-2.5 text-[13.5px] font-medium text-black hover:bg-[#5cecf2]">Try it in the playground</Link>
          <Link to="/dev/evals" className="rounded-md border border-[#2a2a2e] px-4 py-2.5 text-[13.5px] text-[#e6e6e8] hover:border-[#3a3a40]">See eval results</Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#232327] bg-[#232327] sm:grid-cols-4">
          {stats.map(([n, label]) => (
            <div key={label} className="bg-[#121214] px-5 py-5">
              <p className="font-devmono text-[26px] text-white">{n}</p>
              <p className="mt-1 text-[12.5px] text-[#8f8f97]">{label}</p>
            </div>
          ))}
        </div>

        <section className="mt-14">
          <h2 className="text-[17px] font-medium text-white">Request lifecycle</h2>
          <p className="mt-1.5 text-[13.5px] text-[#a1a1a8]">What happens to every message, in order. Steps with a red line can stop the chat and open the safety page.</p>
          <ol className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.name} className={cn(panel, "relative flex flex-col p-4", s.safety && "border-b-2 border-b-[#a33b3b]")}>
                <div className="flex items-center gap-2">
                  <span className="font-devmono text-[12px] text-[#8a8a92]">{i + 1}</span>
                  <Tag type={s.type}>{s.label}</Tag>
                </div>
                <p className="mt-2.5 text-[14.5px] font-medium text-white">{s.name}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#a1a1a8]">{s.tip}</p>
                {s.tools && <p className="mt-2 font-devmono text-[11.5px] leading-relaxed text-[#c49bff]">{TOOLS.map((t) => t.name).join(" · ")}</p>}
                {s.safety && <p className="mt-auto pt-3 font-devmono text-[11.5px] text-[#ff7a7a]">can stop → safety page</p>}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14">
          <h2 className="text-[17px] font-medium text-white">Tools</h2>
          <div className="mt-4 grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
            {TOOLS.map((t) => (
              <ToolCard key={t.name} tool={t} />
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-[17px] font-medium text-white">Design decisions</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {DECISIONS.map(([t, d]) => (
              <div key={t} className={cn(panel, "p-4")}>
                <p className="text-[14px] font-medium text-white">{t}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#a1a1a8]">{d}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DevLayout>
  );
}
