import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, Bot, Code2, MousePointerClick, ShieldAlert, Type } from "lucide-react";
import Shell, { Eyebrow } from "@/components/brand/Shell";
import { cn } from "@/lib/utils";

// One step in the flow. kind: "code" (rules the app runs) or "ai" (an AI call).
function Step({ kind, title, children, exit }) {
  const ai = kind === "ai";
  return (
    <div className="relative">
      <div className={cn("rounded-2xl border p-3.5", ai ? "border-brand-aqua/60 bg-brand-aqua/15" : "border-brand-ink/10 bg-brand-paper")}>
        <div className="flex items-center gap-2">
          <span className={cn("grid h-6 w-6 place-items-center rounded-full", ai ? "bg-brand-aqua/40" : "bg-brand-ink/10")}>
            {ai ? <Bot className="h-3.5 w-3.5" /> : <Code2 className="h-3.5 w-3.5" />}
          </span>
          <p className="text-[13.5px] font-bold">{title}</p>
          <span className="ml-auto text-[10px] font-bold uppercase tracking-[0.12em] text-brand-slate">{ai ? "AI" : "Code"}</span>
        </div>
        <div className="mt-1.5 text-[12.5px] leading-relaxed text-brand-slate">{children}</div>
        {exit && (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-coral/20 px-2 py-0.5 text-[11px] font-bold text-[#A3471F]">
            <ShieldAlert className="h-3 w-3" /> {exit}
          </p>
        )}
      </div>
    </div>
  );
}

const Down = () => (
  <div className="flex justify-center py-1 text-brand-slate/60" aria-hidden="true">
    <ArrowDown className="h-4 w-4" />
  </div>
);

const TOOLS = [
  ["get_history", "Looks up past sessions"],
  ["update_tags", "Saves your answers"],
  ["ask_user", "Shows buttons"],
  ["trigger_safety", "Stops for safety"],
];

export default function HowItWorks() {
  return (
    <Shell hideProgress>
      <Link to="/" className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-slate">
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </Link>
      <div className="mt-4">
        <Eyebrow>Behind the scenes</Eyebrow>
      </div>
      <h1 className="mt-4 font-serif text-[34px] leading-[1.02] tracking-tight">How the intake agent works</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-brand-slate">
        Before each workout, the coach asks you 6 quick questions, including where you feel it, how it feels, how long it's been like that, your energy, anything to avoid and how much time you have.
      </p>

      <div className="mt-4 flex gap-3 text-[11px] font-semibold text-brand-slate">
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-brand-ink/20" /> Code</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-brand-aqua" /> AI agent</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-brand-coral" /> Safety check</span>
      </div>

      <h2 className="mt-6 text-[13px] font-bold">Each turn of the chat</h2>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-brand-ink/10 bg-white/70 p-3 text-center">
          <MousePointerClick className="mx-auto h-5 w-5" />
          <p className="mt-1 text-[12.5px] font-bold">You tap a button</p>
          <p className="text-[11.5px] text-brand-slate">Saved instantly.</p>
        </div>
        <div className="rounded-2xl border-2 border-brand-ink/80 bg-white/70 p-3 text-center">
          <Type className="mx-auto h-5 w-5" />
          <p className="mt-1 text-[12.5px] font-bold">You type a message</p>
          <p className="text-[11.5px] text-brand-slate">Goes through 5 steps.</p>
        </div>
      </div>
      <Down />

      <Step kind="code" title="1 · Red-flag words" exit="Found → safety check">
        Looks for words like numb, fell or surgery.
      </Step>
      <Down />
      <Step kind="ai" title="2 · Safety AI" exit="Risky → safety check">
        Reads your message and asks one thing: is this risky? If unsure, it plays it safe.
      </Step>
      <Down />
      <Step kind="code" title="3 · Easy answers">
        Saves answers like "60" or "nothing to avoid" right away.
      </Step>
      <Down />
      <Step kind="ai" title="4 · Coach" exit="Spots a risk → safety check">
        Reads the chat and decides what to ask next. Its tools:
        <span className="mt-2 grid grid-cols-2 gap-1.5">
          {TOOLS.map(([t, d]) => (
            <span key={t} className="rounded-lg bg-white/80 px-2 py-1">
              <span className="block font-mono text-[11px] font-bold text-brand-ink">{t}</span>
              <span className="block text-[11px]">{d}</span>
            </span>
          ))}
        </span>
      </Step>
      <Down />
      <Step kind="code" title="5 · Final check">
        <span className="block">All 6 in → done.</span>
        <span className="block">Something missing → ask again, with buttons.</span>
      </Step>

      <p className="mt-6 text-[11.5px] leading-relaxed text-brand-slate">
        Every change is tested on the <Link to="/evals" className="font-semibold underline underline-offset-2">evals page</Link>.
      </p>
    </Shell>
  );
}
