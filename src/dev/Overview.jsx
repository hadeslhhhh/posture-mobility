import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { TOOLS } from "@/lib/coach/intakeSpec";
import { CASES } from "@/lib/coach/evals";
import DevLayout, { Tag, panel } from "./DevLayout";
import { loadRun, passCount } from "./runStore";
import { cn } from "@/lib/utils";

const STEPS = [
  { type: "INPUT", name: "User message", safety: true, tip: "A typed message. Tapped buttons skip straight to code." },
  { type: "CODE", name: "Red-flag words", safety: true, tip: "A word list (falls, surgery, fever, numbness, bladder trouble) runs before any AI." },
  { type: "LLM", name: "Safety classifier", safety: true, tip: "One small AI call: does this need a doctor first? Unsure counts as risky." },
  { type: "AGENT", name: "Coach", tools: true, tip: "The agent reads the message and calls its tools. update_tags is forced first." },
  { type: "CODE", name: "Final check", tip: "Code counts the 6 answers and decides: ask one more question, or end." },
  { type: "OUTPUT", name: "Reply + buttons", tip: "The reply, plus tap options for the next missing answer." },
];

const TOOL_LINES = {
  get_history: "Read this user’s past sessions and saved profile.",
  update_tags: "Save the answers in the user’s latest message. Called first, every turn.",
  ask_user: "Show a short question with tap options.",
  trigger_safety: "Hand over to the safety check right away.",
};

const DECISIONS = [
  ["LLM understands, code decides", "Safety outcomes and the end of the chat are decided by code, not the model."],
  ["Forced first tool call", "Every turn must start with update_tags, so answers are never lost."],
  ["Fail closed", "If the safety classifier is unsure, it counts as risky."],
  ["Every bug becomes an eval", "Failures from real runs are added back as test cases."],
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
        <ChevronDown className={cn("mt-0.5 h-4 w-4 shrink-0 text-[#6b6b72] transition-transform", open && "rotate-180")} aria-hidden="true" />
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
  const [hover, setHover] = useState(null);
  const stats = [
    [TOOLS.length, "tools"],
    [3, "safety layers"],
    [CASES.length, "eval cases"],
    [run ? `${passCount(run.results)}/${CASES.length}` : "—", run ? "passing on last run" : "no saved run yet"],
  ];

  return (
    <DevLayout title="Overview">
      <div className="mx-auto max-w-[760px] px-8 py-12">
        <p className="font-devmono text-[11px] uppercase tracking-[0.2em] text-[#6b6b72]">AI agent · tool calling · evals</p>
        <h1 className="mt-3 text-[34px] font-semibold tracking-tight text-white">Posture Training AI Agent</h1>
        <p className="mt-3 max-w-[680px] text-[15px] leading-relaxed text-[#a1a1a8]">
          Turns a casual chat about how your body feels into a personalized workout plan, and stops when something sounds like it needs a doctor.
        </p>
        <div className="mt-6 flex gap-2.5">
          <Link to="/dev/playground" className="rounded-md bg-[#19e3ec] px-4 py-2.5 text-[13.5px] font-medium text-black hover:bg-[#5cecf2]">Try it in the playground</Link>
          <Link to="/dev/evals" className="rounded-md border border-[#2a2a2e] px-4 py-2.5 text-[13.5px] text-[#e6e6e8] hover:border-[#3a3a40]">See eval results</Link>
        </div>

        <div className={cn(panel, "mt-10 grid grid-cols-4 divide-x divide-[#232327]")}>
          {stats.map(([n, label]) => (
            <div key={label} className="px-5 py-5">
              <p className="font-devmono text-[26px] text-white">{n}</p>
              <p className="mt-1 text-[12.5px] text-[#7d7d85]">{label}</p>
            </div>
          ))}
        </div>

        <section className="mt-14">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[17px] font-medium text-white">Request lifecycle</h2>
            <span className="font-devmono text-[11px] text-[#6b6b72]">hover a step</span>
          </div>
          <div className="mt-4 grid grid-cols-6 gap-2">
            {STEPS.map((s, i) => (
              <div key={s.name} className="relative" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <div className={cn(panel, "h-[168px] p-3 transition-colors", hover === i && "border-[#3a3a40] bg-[#16161a]")}>
                  <Tag type={s.type} />
                  <p className="mt-2.5 text-[13.5px] leading-snug text-white">{s.name}</p>
                  {s.tools && (
                    <ul className="mt-2 space-y-0.5 font-devmono text-[10.5px] text-[#7d7d85]">
                      {TOOLS.map((t) => (
                        <li key={t.name}>{t.name}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {i < STEPS.length - 1 && <span className="absolute -right-[7px] top-[80px] text-[10px] text-[#4a4a50]" aria-hidden="true">→</span>}
                {s.safety && <p className="mt-1.5 font-devmono text-[9.5px] uppercase tracking-[0.1em] text-[#f05252]">→ safety page</p>}
                {hover === i && (
                  <div className="absolute left-0 top-[176px] z-10 w-[220px] rounded-md border border-[#2e2e33] bg-[#18181b] p-2.5 text-[12px] leading-relaxed text-[#c9c9cf] shadow-xl">{s.tip}</div>
                )}
              </div>
            ))}
          </div>
          <p className="mt-2 font-devmono text-[11px] text-[#7d7d85]">Tapped answers skip the LLM and are saved by code.</p>
        </section>

        <section className="mt-14">
          <h2 className="text-[17px] font-medium text-white">Tools</h2>
          <div className="mt-4 grid grid-cols-2 items-start gap-3">
            {TOOLS.map((t) => (
              <ToolCard key={t.name} tool={t} />
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-[17px] font-medium text-white">Design decisions</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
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
