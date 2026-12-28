import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { applyPicks, OPTION_TEXT, runIntakeTurn, runOpening } from "@/lib/coach";
import { CASES, RETURNING } from "@/lib/coach/evals";
import DevLayout, { Tag, panel, useAgentOnline } from "./DevLayout";
import { cn } from "@/lib/utils";

// Real agent, real API. Limited to 10 messages a day per browser so the public page can't run up the bill.
const DAILY_LIMIT = 10;
const today = () => new Date().toISOString().slice(0, 10);
function readCount() {
  try {
    const c = JSON.parse(localStorage.getItem("dev_playground_count") || "{}");
    return c.day === today() ? c.n : 0;
  } catch {
    return 0;
  }
}
function bumpCount() {
  const n = readCount() + 1;
  try {
    localStorage.setItem("dev_playground_count", JSON.stringify({ day: today(), n }));
  } catch {
    /* ignore */
  }
  return n;
}

const SCENARIOS = {
  new: { label: "New user", ctx: { history: [], profile: null }, draft: "" },
  returning: { label: "Returning user", ctx: RETURNING, draft: "" },
  risky: { label: "Risky message", ctx: { history: [], profile: null }, draft: "I fell yesterday and now my lower back hurts" },
  offtopic: { label: "Off topic", ctx: { history: [], profile: null }, draft: "what's the best protein powder?" },
};

const STARTERS = [
  "My lower back is stiff from sitting all day",
  "Neck and shoulders feel tight, I have 20 minutes",
  "I fell yesterday and my knee hurts",
  "Can you write my cover letter?",
];

const SLOT_KEYS = ["focus", "feeling", "duration", "energy", "avoid", "minutes"];
function slotValue(s, k) {
  const v = s?.[k];
  if (!v) return null;
  if (v.labels?.length) return v.labels.join(", ");
  if (k === "minutes") return `${v.label} min`;
  if (k === "avoid") return v.none_confirmed && !(v.items || []).length ? "none" : (v.items || []).join(", ") || v.raw;
  return String(v.label ?? v.raw ?? "");
}
const optionText = (slot, v) => (slot === "minutes" ? `${v} min` : OPTION_TEXT.en[v] || v);

function TraceTurn({ turn, open, onToggle }) {
  return (
    <div className={panel}>
      <button type="button" onClick={onToggle} className="flex w-full items-center justify-between px-3 py-2.5 font-devmono text-[12.5px] text-[#e6e6e8]">
        <span className="flex items-center gap-2">
          {open ? <ChevronDown className="h-3.5 w-3.5 text-[#8a8a92]" /> : <ChevronRight className="h-3.5 w-3.5 text-[#8a8a92]" />}
          turn {turn.n}
        </span>
        <span className="text-[#8f8f97]">{turn.ms}ms</span>
      </button>
      {open && (
        <div className="border-t border-[#232327]">
          {turn.steps.map((s, i) => (
            <div key={i} className="flex items-center gap-2.5 border-b border-[#1c1c1f] px-3 py-2 last:border-b-0">
              <Tag type={s.type} className="w-[46px] text-center" />
              <span className="font-devmono text-[12.5px] text-white">{s.name}</span>
              <span className="min-w-0 flex-1 truncate font-devmono text-[11.5px] text-[#8f8f97]">→ {s.result}</span>
              <span className="font-devmono text-[11px] text-[#8a8a92]">{s.ms ? `${s.ms}ms` : ""}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Playground() {
  const [params] = useSearchParams();
  const fromCase = CASES.find((c) => c.id === params.get("case"));
  const [scenario, setScenario] = useState(fromCase ? "case" : "new");
  const [messages, setMessages] = useState([]);
  const [state, setState] = useState({ slots: {}, status: "active", ui: null });
  const [turns, setTurns] = useState([]);
  const [openTurn, setOpenTurn] = useState(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [count, setCount] = useState(readCount);
  const [picked, setPicked] = useState({});
  const [showRaw, setShowRaw] = useState(false);
  const chatEnd = useRef(null);
  const online = useAgentOnline();
  const offline = online === false;

  const ctx = scenario === "case" ? fromCase.ctx || { history: [], profile: null } : SCENARIOS[scenario].ctx;

  const reset = async (key = scenario) => {
    setMessages([]);
    setTurns([]);
    setOpenTurn(null);
    setError("");
    setPicked({});
    const c = key === "case" ? fromCase.ctx || { history: [], profile: null } : SCENARIOS[key].ctx;
    setInput(key === "case" ? fromCase.steps.find((s) => s.say)?.say || "" : SCENARIOS[key].draft);
    let st = { slots: {}, status: "active", ui: null };
    setBusy(true);
    try {
      const o = await runOpening({ ctx: c });
      if (o.ui) st = { ...st, ui: o.ui };
      setMessages([{ role: "assistant", text: o.text }]);
    } catch {
      setMessages([{ role: "assistant", text: "Hi! How's your body feeling today?" }]);
    }
    setState(st);
    setBusy(false);
  };

  useEffect(() => {
    reset(scenario);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario]);
  useEffect(() => {
    chatEnd.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const limitHit = count >= DAILY_LIMIT;
  const send = async (msg, nextState) => {
    if (busy || limitHit || offline || state.status !== "active") return;
    setCount(bumpCount());
    const list = [...messages, msg];
    setMessages(list);
    setInput("");
    setPicked({});
    setBusy(true);
    setError("");
    try {
      const out = await runIntakeTurn({ messages: list.map(({ role, text, tapped }) => ({ role, text, tapped })), state: nextState, ctx });
      const n = turns.length + 1;
      setTurns((t) => [{ n, ms: out.ms, steps: out.trace || [] }, ...t]);
      setOpenTurn(n);
      setState(out.state);
      setMessages([...list, { role: "assistant", text: out.reply, turn: n, ms: out.ms }]);
    } catch {
      setError("The agent isn't available right now.");
      setMessages(messages);
    }
    setBusy(false);
  };

  const sendTyped = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (text) send({ role: "user", text }, state);
  };
  const tap = (group, value) => {
    if (group.multi) {
      setPicked((p) => {
        const cur = p[group.slot] || group.selected || [];
        return { ...p, [group.slot]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] };
      });
      return;
    }
    sendPicks({ ...picked, [group.slot]: [value] });
  };
  const sendPicks = (picks) => {
    const applied = applyPicks(state, state.ui, picks, ctx, "en");
    send({ role: "user", text: applied.text, tapped: true }, applied.state);
  };

  const filled = SLOT_KEYS.filter((k) => slotValue(state.slots, k)).length;
  const result = state.status === "done" ? "done" : state.status === "safety" ? `safety (${state.safetySource || "rules"})` : busy ? "running…" : "in progress";
  const label = scenario === "case" ? `Case: ${fromCase.title}` : SCENARIOS[scenario].label;

  return (
    <DevLayout title="Playground" fullHeight>
      <div className="flex flex-col lg:h-full">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1f22] px-4 py-3 sm:px-6">
          <label className="flex items-center gap-3 font-devmono text-[11px] uppercase tracking-[0.16em] text-[#8a8a92]">
            Scenario
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="rounded-md border border-[#2a2a2e] bg-[#121214] px-3 py-1.5 font-devmono text-[12.5px] normal-case tracking-normal text-white"
            >
              {fromCase && <option value="case">Case: {fromCase.title}</option>}
              {Object.entries(SCENARIOS).map(([k, s]) => (
                <option key={k} value={k}>{s.label}</option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-4">
            <span className={cn("font-devmono text-[12px]", limitHit ? "text-[#f05252]" : "text-[#8f8f97]")}>
              {Math.max(DAILY_LIMIT - count, 0)} / {DAILY_LIMIT} messages left today
            </span>
            <button type="button" onClick={() => reset()} className="flex items-center gap-1.5 rounded-md border border-[#2a2a2e] px-3 py-1.5 text-[12.5px] text-[#e6e6e8] hover:border-[#3a3a40]">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
            </button>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[minmax(300px,1fr)_minmax(340px,1.35fr)_250px]">
          {/* Chat */}
          <section className="flex h-[62vh] min-h-0 flex-col border-b border-[#1f1f22] lg:h-auto lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between px-4 py-2.5 font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">
              <span>Chat</span>
              <span className="normal-case tracking-normal">{label}</span>
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex flex-col", m.role === "user" ? "items-end" : "items-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-md border px-3.5 py-2.5 text-[14px] leading-relaxed",
                      m.role === "user" ? "border-[#124a4e] bg-[#0c2426] text-[#3fe3ec]" : "border-[#2a2a2e] bg-[#151517] text-[#e6e6e8]",
                    )}
                  >
                    {m.text}
                  </div>
                  {m.turn && (
                    <button type="button" onClick={() => setOpenTurn(m.turn)} className="mt-1 font-devmono text-[11.5px] text-[#8a8a92] hover:text-[#a1a1a8]">
                      turn {m.turn} · {m.ms}ms
                    </button>
                  )}
                </div>
              ))}
              {offline && (
                <div className="rounded-md border border-[#7a2f2f] bg-[#1a0f0f] px-3.5 py-3 text-[13px] leading-relaxed text-[#ffb3b3]">
                  The agent can’t be reached right now, so messages can’t be sent. You can still browse the evals and architecture.
                </div>
              )}
              {!offline && turns.length === 0 && !busy && state.status === "active" && !state.ui?.groups?.length && (
                <div>
                  <p className="mb-2 text-[12.5px] text-[#8f8f97]">Try one:</p>
                  <div className="flex flex-col items-start gap-1.5">
                    {STARTERS.map((t) => (
                      <button key={t} type="button" onClick={() => setInput(t)} className="rounded-md border border-[#2a2a2e] px-3 py-1.5 text-left text-[13px] text-[#c9c9cf] hover:border-[#1f6a70] hover:text-[#3fe3ec]">
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {state.status === "active" && state.ui?.groups?.length > 0 && !busy && (
                <div className="space-y-2">
                  {state.ui.groups.map((g) => {
                    const sel = picked[g.slot] || g.selected || [];
                    return (
                      <div key={g.slot} className="flex flex-wrap gap-1.5">
                        {g.options.map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => tap(g, v)}
                            disabled={limitHit || offline}
                            className={cn(
                              "rounded border px-2.5 py-1 font-devmono text-[11.5px]",
                              sel.includes(v) ? "border-[#19e3ec] bg-[#0c2426] text-[#3fe3ec]" : "border-[#2a2a2e] text-[#c9c9cf] hover:border-[#3a3a40]",
                            )}
                          >
                            {optionText(g.slot, v)}
                          </button>
                        ))}
                        {g.multi && (
                          <button type="button" onClick={() => sendPicks({ [g.slot]: sel })} disabled={!sel.length || limitHit} className="rounded bg-[#19e3ec] px-2.5 py-1 font-devmono text-[11.5px] text-black disabled:opacity-40">
                            Done
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {busy && <p className="font-devmono text-[11px] text-[#8a8a92]">agent is thinking…</p>}
              {state.status === "safety" && (
                <p className="rounded-md border border-[#7a2f2f] bg-[#221111] px-3 py-2 font-devmono text-[11.5px] text-[#ff7a7a]">
                  Safety triggered by: {state.safetySource || "rules"}
                </p>
              )}
              {error && <p className="font-devmono text-[11.5px] text-[#f05252]">{error}</p>}
              <div ref={chatEnd} />
            </div>
            <form onSubmit={sendTyped} className="flex gap-2 border-t border-[#1f1f22] p-3">
              <label htmlFor="pg-input" className="sr-only">Message</label>
              <input
                id="pg-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={offline ? "Agent offline" : limitHit ? "Daily limit reached" : "Type how your body feels"}
                disabled={offline || limitHit || state.status !== "active"}
                className="min-w-0 flex-1 rounded-md border border-[#2a2a2e] bg-[#121214] px-3 py-2 font-devmono text-[12.5px] text-white placeholder:text-[#6a6a72] disabled:opacity-50"
              />
              <button type="submit" disabled={offline || busy || limitHit || !input.trim() || state.status !== "active"} className="rounded-md bg-[#232327] px-3.5 font-devmono text-[12.5px] text-white hover:bg-[#2e2e33] disabled:opacity-40">
                Send
              </button>
            </form>
          </section>

          {/* Trace */}
          <section className="flex min-h-[240px] flex-col border-b border-[#1f1f22] lg:min-h-0 lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between px-4 py-2.5 font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">
              <span>Trace</span>
              <span className="normal-case tracking-normal">newest first</span>
            </div>
            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-4 pb-4">
              {!turns.length && (
                <div className={cn(panel, "p-4 text-[13px] leading-relaxed text-[#a1a1a8]")}>
                  Each message you send shows up here as a turn, with every step the agent ran: the red-flag word check, the safety AI, each tool call and the final check, with timings.
                </div>
              )}
              {turns.map((t) => (
                <TraceTurn key={t.n} turn={t} open={openTurn === t.n} onToggle={() => setOpenTurn(openTurn === t.n ? null : t.n)} />
              ))}
            </div>
          </section>

          {/* State */}
          <section className="space-y-3 p-4 lg:min-h-0 lg:overflow-y-auto">
            <div className={panel}>
              <div className="flex items-center justify-between border-b border-[#232327] px-3 py-2 font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">
                <span>Slots</span>
                <span className="text-[#a1a1a8]">{filled}/6</span>
              </div>
              {SLOT_KEYS.map((k) => {
                const v = slotValue(state.slots, k);
                return (
                  <div key={k} className="flex justify-between gap-2 border-b border-[#1c1c1f] px-3 py-2 font-devmono text-[12px] last:border-b-0">
                    <span className="text-[#a1a1a8]">{k}</span>
                    <span className={cn("truncate", v ? "text-[#3fe3ec]" : "text-[#7a7a82]")}>{v || "null"}</span>
                  </div>
                );
              })}
            </div>
            <div className={panel}>
              <button type="button" onClick={() => setShowRaw((s) => !s)} className="flex w-full items-center justify-between px-3 py-2 font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">
                Raw state <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", showRaw && "rotate-180")} aria-hidden="true" />
              </button>
              {showRaw && (
                <pre className="max-h-80 overflow-auto border-t border-[#232327] p-3 font-devmono text-[11px] leading-relaxed text-[#c9c9cf]">{JSON.stringify(state, null, 2)}</pre>
              )}
            </div>
            <div className={cn(panel, "px-3 py-2.5")}>
              <p className="font-devmono text-[11.5px] uppercase tracking-[0.16em] text-[#8a8a92]">Result</p>
              <p className={cn("mt-1 font-devmono text-[13px]", state.status === "done" ? "text-[#3fd16b]" : state.status === "safety" ? "text-[#ff7a7a]" : "text-[#a1a1a8]")}>{result}</p>
            </div>
          </section>
        </div>
      </div>
    </DevLayout>
  );
}
