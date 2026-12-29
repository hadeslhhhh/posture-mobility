// Ask K: chat with the coach agent. K explains what the user feels (from the knowledge files) and,
// when it fits, shows a card that starts a workout. The chat is kept in flow state (askK), so it
// stays on this device and in the account when signed in.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import useStart from "@/components/k/useStart";
import { useFlow } from "@/lib/flow";
import { AREA_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const STARTERS = [
  "Should I push through pain?",
  "Is it OK to train hard every day?",
  "I started lifting and now my back hurts",
  "Is stretching enough?",
  "My neck gets stiff at my desk",
];
const COACH = `${import.meta.env.BASE_URL}art/coach-k.webp`;
const AVOID_LABELS = { kneeling: "no kneeling", face_down: "no lying face down", deep_squat: "no deep squats" };

const areaText = (areas) => {
  const a = areas.map((x, i) => {
    const l = AREA_LABELS[x] || x;
    return i === 0 ? l : l.toLowerCase();
  });
  return a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a.at(-1)}` : a[0];
};

function WorkoutCard({ card, onStart }) {
  const first = card.areas[0];
  return (
    <div className="mt-2 max-w-[85%] overflow-hidden rounded-[16px] border border-k-line bg-white">
      <div className="p-4">
        <p className="font-kmono text-[10px] uppercase tracking-[0.22em] text-k-aquaInk">
          Workout · {card.minutes} min{card.avoid?.length ? ` · ${card.avoid.map((a) => AVOID_LABELS[a]).join(", ")}` : ""}
        </p>
        <p className="mt-1 font-kserif text-[22px] leading-tight text-k-ink">{areaText(card.areas)}</p>
        {card.reason && <p className="mt-1.5 text-[14px] leading-relaxed text-k-soft">{card.reason}</p>}
      </div>
      <button type="button" onClick={onStart} data-area={first} className="flex w-full items-center justify-between border-t border-k-line px-4 py-3 text-[14.5px] text-k-ink hover:bg-[#F7F6F2]">
        Start this workout <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
      </button>
    </div>
  );
}

export default function AskK() {
  const navigate = useNavigate();
  const { askK, update, profile, history, ready } = useFlow();
  const { start, modal } = useStart();
  const messages = askK?.messages || [];
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, busy]);

  const send = async (raw) => {
    const t = String(raw ?? text).trim();
    if (!t || busy) return;
    const next = [...messages, { role: "user", text: t, at: new Date().toISOString() }];
    update({ askK: { messages: next } });
    setText("");
    setError("");
    setBusy(true);
    try {
      const r = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map(({ role, text: m }) => ({ role, text: m })),
          ctx: { checkin: profile?.checkin || null, recent: (history || []).slice(-5).map(({ at, areas, minutes, feelAfter }) => ({ at, areas, minutes, feelAfter })) },
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "K couldn't answer just now");
      update({ askK: { messages: [...next, { role: "assistant", text: data.reply || "", cards: data.cards || [], at: new Date().toISOString() }] } });
    } catch (e) {
      setError(e.message || "K couldn't answer just now. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const startWorkout = (card) =>
    start({
      redo: () => {
        const at = new Date().toISOString();
        const goal = card.areas.map((a) => AREA_LABELS[a] || a).join(", ");
        update({
          chat: { messages: [], done: true, tags: { areas: card.areas, energy: card.energy || "ok", minutes: card.minutes, avoid: card.avoid || [], avoidText: [], feel: [], goal }, source: "ask_k" },
          safety: { flags: [], at },
          lastCheck: { tests: {}, patterns: [], at: null, skipped: true },
          plan: null,
        });
        navigate("/workout");
      },
    });

  const empty = ready && messages.length === 0;
  const kBubble = "max-w-[85%] whitespace-pre-wrap rounded-[18px] rounded-tl-[4px] bg-white px-4 py-3 text-[15.5px] leading-relaxed text-k-ink shadow-[0_1px_0_rgba(26,36,34,0.06)]";

  return (
    <AppLayout title="Ask K">
      <div className="mx-auto flex min-h-[calc(100dvh-60px)] w-full max-w-[760px] flex-col bg-[#F3F1EC]">
        <div className="flex items-center gap-3 border-b border-k-line bg-white px-5 py-3">
          <img src={COACH} alt="" className="h-11 w-11 rounded-full border border-k-line object-cover" />
          <div className="min-w-0 flex-1">
            <p className="font-kserif text-[20px] leading-none text-k-ink">K</p>
            <p className="mt-1 text-[12.5px] text-k-mute">Your Kinetiq coach</p>
          </div>
          {!empty && messages.length > 0 && (
            <button type="button" onClick={() => update({ askK: { messages: [] } })} className="flex items-center gap-1.5 text-[13px] text-k-mute hover:text-k-ink">
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} /> New chat
            </button>
          )}
        </div>

        <div className="flex-1 space-y-3 px-4 py-5 sm:px-6">
          {empty && <img src={`${import.meta.env.BASE_URL}art/coach-k-half.webp`} alt="K, your coach, giving a thumbs up" className="mx-auto h-[210px] w-auto mix-blend-multiply" />}
          <div className={kBubble}>
            Hi, I&rsquo;m K. Every body is different. Ask me anything, from aches and stiffness to the basics of training.
          </div>
          {empty && (
            <>
              <div className="flex flex-wrap gap-2 pt-1">
                {STARTERS.map((q) => (
                  <button key={q} type="button" onClick={() => send(q)} className="rounded-full border border-[#E2A88B] bg-[#FBEDE4] px-3.5 py-2 text-left text-[14px] text-[#7A3F22] hover:brightness-[0.98]">
                    {q}
                  </button>
                ))}
              </div>
              <p className="pt-2 text-[12px] text-k-mute">Movement guidance, not medical advice.</p>
            </>
          )}
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="ml-auto w-fit max-w-[80%] whitespace-pre-wrap rounded-[18px] rounded-tr-[4px] bg-k-sage px-4 py-2.5 text-[15px] text-white">
                {m.text}
              </div>
            ) : (
              <div key={i}>
                {m.text && <div className={kBubble}>{m.text}</div>}
                {(m.cards || []).map((c, j) => (c.type === "workout" ? <WorkoutCard key={j} card={c} onStart={() => startWorkout(c)} /> : null))}
              </div>
            )
          )}
          {busy && (
            <span className="flex w-fit gap-1 rounded-[18px] rounded-tl-[4px] bg-white px-4 py-3.5" aria-label="K is typing">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-k-mute" style={{ animationDelay: `${d * 150}ms` }} />
              ))}
            </span>
          )}
          {error && <p className="text-[13.5px] text-[#b06a3c]">{error}</p>}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="sticky bottom-0 border-t border-k-line bg-k-bg px-4 py-3 sm:px-8"
        >
          <div className="flex items-end gap-2 rounded-[22px] border border-k-line bg-white py-1.5 pl-4 pr-1.5 focus-within:border-k-mute">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              maxLength={1500}
              placeholder="Ask K anything…"
              aria-label="Message K"
              className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-[16px] text-k-ink outline-none placeholder:text-k-mute"
            />
            <button type="submit" disabled={!text.trim() || busy} aria-label="Send" className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full text-white", text.trim() && !busy ? "bg-k-sage" : "bg-[#B9CFCB]")}>
              <ArrowUp className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </form>
      </div>
      {modal}
    </AppLayout>
  );
}
