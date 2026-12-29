import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, Check } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import { Button, Eyebrow, H1 } from "@/components/k/ui";
import StopCard from "@/components/k/StopCard";
import ChatBubble, { CoachAvatar } from "@/components/chat/ChatBubble";
import TypingDots from "@/components/chat/TypingDots";
import OptionPicker from "@/components/chat/OptionPicker";
import { useFlow } from "@/lib/flow";
import { OPTION_TEXT, SLOTS, applyPicks, chatLanguage, runIntakeTurn, runOpening, slotsToTags } from "@/lib/coach";
import { AREA_LABELS } from "@/lib/labels";

const EMPTY_STATE = { slots: {}, status: "active" };

const SLOT_ROWS = [
  ["focus", "Where"],
  ["feeling", "How it feels"],
  ["duration", "How long"],
  ["energy", "Energy"],
  ["avoid", "Skip"],
  ["minutes", "Time"],
];
const T = OPTION_TEXT.en;
function slotText(slots, k) {
  const v = slots?.[k];
  if (!v) return null;
  if (k === "focus") return v.labels.map((a) => AREA_LABELS[a] || a).join(", ");
  if (k === "feeling") return v.labels.map((l) => T[l] || l).join(", ");
  if (k === "avoid") return v.none_confirmed && !v.items.length ? "Nothing" : v.items.join(", ");
  if (k === "minutes") return `${v.label} min`;
  if (k === "duration" && v.label === "not_applicable") return "—";
  return T[v.label] || v.raw || v.label;
}
const EXAMPLE = "my lower back is stiff from sitting all week";

export default function CheckIn() {
  const navigate = useNavigate();
  const { ready, consent, chat, history, profile, update } = useFlow();
  const [messages, setMessages] = useState(() => chat?.messages ?? []);
  const [agent, setAgent] = useState(() => chat?.agent ?? EMPTY_STATE);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState(false);
  const retry = useRef(null); // re-sends the last message or tap after "coach unavailable"
  const scroller = useRef(null);
  const input = useRef(null);

  const returningProfile = history.length && profile?.focus ? profile : null;

  useEffect(() => {
    if (ready && !(consent?.v >= 3)) navigate("/today", { replace: true });
  }, [ready, consent, navigate]);

  const opened = useRef(false);
  useEffect(() => {
    if (!ready || messages.length || opened.current) return;
    opened.current = true;
    setTyping(true);
    runOpening({ ctx: { history, profile: returningProfile } })
      .then(({ text, ui }) => {
        setMessages((m) => (m.length ? m : [{ role: "assistant", text }]));
        if (ui) setAgent((a) => ({ ...a, ui }));
      })
      .finally(() => setTyping(false));
  }, [ready, messages.length, returningProfile, history]);

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, typing]);

  const lang = chatLanguage(messages, returningProfile);
  const ctx = { history, profile: returningProfile };

  const runTurn = async (nextMessages, stateBefore, undo) => {
    setMessages(nextMessages);
    setAgent({ ...stateBefore, ui: null });
    setTyping(true);
    setError(false);
    try {
      const out = await runIntakeTurn({ messages: nextMessages, state: stateBefore, ctx });
      const finalMessages = [...nextMessages, { role: "assistant", text: out.reply }];
      setMessages(finalMessages);
      setAgent(out.state);
      const patch = { chat: { messages: finalMessages, agent: out.state, done: out.state.status === "done" } };
      if (out.state.status === "done") {
        const s = out.state.slots;
        patch.chat.tags = slotsToTags(s);
        patch.profile = { focus: s.focus, feeling: s.feeling, duration: s.duration, avoid: s.avoid };
      }
      update(patch);
      if (out.state.status === "active" && !out.state.ui) setTimeout(() => input.current?.focus(), 0);
    } catch {
      undo();
      setError(true);
    } finally {
      setTyping(false);
    }
  };

  const send = (again) => {
    const text = (typeof again === "string" ? again : draft).trim();
    if (!text || typing || agent.status !== "active") return;
    const before = agent;
    const prev = messages;
    setDraft("");
    retry.current = () => send(text);
    runTurn([...messages, { role: "user", text }], { ...agent, ui: null }, () => {
      setMessages(prev);
      setAgent(before);
      setDraft("");
    });
  };

  const tap = (picks) => {
    if (typing || !agent.ui) return;
    const before = agent;
    const prev = messages;
    const { state, text } = applyPicks(agent, agent.ui, picks, ctx, lang);
    if (!text) return;
    retry.current = () => tap(picks);
    runTurn([...messages, { role: "user", text, tapped: true }], state, () => {
      setMessages(prev);
      setAgent(before);
    });
  };

  const proceed = () => {
    // The safety list is agreed once at the start, so the check-in goes straight to the plan.
    update({ safety: { flags: [], at: new Date().toISOString() }, lastCheck: { tests: {}, patterns: [], at: null, skipped: true }, plan: null });
    navigate("/workout");
  };

  const showExample = !returningProfile && agent.status === "active" && !messages.some((m) => m.role === "user") && !typing;

  return (
    <AppLayout step={1} title="Check-in">
      <div className="mx-auto max-w-[1040px] px-5 py-8 sm:px-10">
        <Eyebrow>Check-in</Eyebrow>
        <H1 className="mt-3">How’s your body today?</H1>

        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="k-card flex min-h-[560px] flex-col overflow-hidden lg:h-[calc(100vh-230px)]">
            <div className="flex items-center gap-3 border-b border-k-line px-5 py-4">
              <CoachAvatar className="h-10 w-10 text-[12px]" />
              <div>
                <p className="text-[15px] text-k-ink">Your coach</p>
                <p className="k-eyebrow text-[9.5px]">About 1 minute</p>
              </div>
            </div>

            <div ref={scroller} className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
              {messages.map((m, i) => (
                <ChatBubble key={i} role={m.role}>
                  {m.text}
                </ChatBubble>
              ))}
              {agent.ui && !typing && agent.status === "active" && <OptionPicker ui={agent.ui} lang={lang} disabled={typing} onSubmit={tap} />}
              {typing && <TypingDots />}
              {agent.status === "done" && (
                <div className="pl-9">
                  <Button onClick={proceed}>Continue</Button>
                </div>
              )}
            </div>

            {agent.status === "safety" ? (
              <div className="border-t border-k-line p-5">
                <StopCard
                  actions={
                    <Button variant="ghost" onClick={() => navigate("/today")}>
                      Back to today
                    </Button>
                  }
                >
                  A home workout isn’t the right fit today. Please check with a doctor or physical therapist first. If you have new numbness around the groin, new bladder or bowel changes, or sudden leg weakness, get urgent care now.
                </StopCard>
              </div>
            ) : (
              agent.status === "active" && (
                <div className="border-t border-k-line px-5 pb-5 pt-3">
                  {showExample && (
                    <button type="button" onClick={() => setDraft(EXAMPLE)} className="mb-3 rounded-full bg-[#EEF1EE] px-3 py-1 text-[12.5px] text-k-soft hover:text-k-ink">
                      Try: “{EXAMPLE}”
                    </button>
                  )}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      send();
                    }}
                    className="flex items-center gap-2.5"
                  >
                    <label htmlFor="msg" className="sr-only">
                      Your message
                    </label>
                    <input
                      id="msg"
                      ref={input}
                      value={draft}
                      placeholder="Type how you feel…"
                      onChange={(e) => setDraft(e.target.value.slice(0, 500))}
                      className="h-12 min-w-0 flex-1 rounded-full border border-k-line bg-white px-5 text-[16px] text-k-ink outline-none placeholder:text-k-mute focus:border-k-ink"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || typing}
                      aria-label="Send"
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-k-act text-white transition disabled:bg-[#AEB7B3]"
                    >
                      <ArrowUp className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </form>
                  {error && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-[12px] bg-k-redSoft px-4 py-2.5">
                      <p className="text-[13.5px] text-k-red">Sorry, the coach isn’t available right now. Please try again in a few minutes.</p>
                      {retry.current && (
                        <button type="button" onClick={() => retry.current?.()} className="shrink-0 rounded-full bg-k-act px-3.5 py-1.5 text-[13px] text-white">
                          Try again
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          <div>
            <div className="k-card p-6">
              <p className="k-eyebrow text-[10px]">Your answers</p>
              <dl className="mt-3 divide-y divide-k-line">
                {SLOT_ROWS.map(([k, label]) => {
                  const v = slotText(agent.slots, k);
                  return (
                    <div key={k} className="flex items-start justify-between gap-3 py-3.5">
                      <dt className="text-[14px] text-k-soft">{label}</dt>
                      <dd className={v ? "flex items-start gap-1.5 text-right text-[14px] text-k-ink" : "text-k-mute"}>
                        {v && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-k-sage" strokeWidth={2} />}
                        {v || "—"}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
            <p className="mt-3 font-kmono text-[12px] leading-relaxed text-k-mute">Next: your workout.</p>
            <p className="mt-2 font-kmono text-[11.5px] text-k-mute">Saved in this browser only.</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
