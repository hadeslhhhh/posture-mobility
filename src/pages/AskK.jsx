// Ask K: chat with the coach agent. K explains what the user feels (from the knowledge files) and,
// when it fits, shows a card that starts a workout. The chat is kept in flow state (askK), so it
// stays on this device and in the account when signed in.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, Play, RotateCcw } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import useStart from "@/components/k/useStart";
import { useFlow } from "@/lib/flow";
import { AREA_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const STARTERS = [
  ["My neck gets stiff at my desk", "Why it happens"],
  ["Why doesn't stretching last?", "Common myth"],
  ["My lower back aches after sitting", "What helps"],
  ["Is it normal to be sore after a workout?", "Sore vs. hurt"],
];
const AVOID_LABELS = { kneeling: "no kneeling", face_down: "no lying face down", deep_squat: "no deep squats" };

function KAvatar({ size = 28 }) {
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full bg-k-sage font-kserif text-white" style={{ width: size, height: size, fontSize: size * 0.55 }}>
      K
    </span>
  );
}

const areaText = (areas) => {
  const a = areas.map((x, i) => {
    const l = AREA_LABELS[x] || x;
    return i === 0 ? l : l.toLowerCase();
  });
  return a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a.at(-1)}` : a[0];
};

function WorkoutCard({ card, onStart }) {
  return (
    <div className="mt-3 rounded-[14px] border border-k-line bg-[#FBFAF7] p-4">
      <p className="font-kmono text-[10px] uppercase tracking-[0.22em] text-k-mute">Workout for you</p>
      <p className="mt-1.5 font-kserif text-[22px] leading-tight text-k-ink">{areaText(card.areas)}</p>
      <p className="mt-1 text-[13.5px] text-k-soft">
        {card.minutes} min{card.avoid?.length ? ` · ${card.avoid.map((a) => AVOID_LABELS[a]).join(", ")}` : ""}
      </p>
      {card.reason && <p className="mt-2 text-[14px] leading-relaxed text-k-soft">{card.reason}</p>}
      <button type="button" onClick={onStart} className="mt-3.5 flex items-center gap-2 rounded-full bg-k-act px-5 py-2.5 text-[14.5px] text-[#FBFAF7] hover:brightness-110">
        <Play className="h-3.5 w-3.5" strokeWidth={2} /> Start this workout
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

  return (
    <AppLayout title="Ask K">
      <div className="mx-auto flex min-h-[calc(100dvh-60px)] w-full max-w-[760px] flex-col">
        {empty ? (
          <div className="flex-1 px-5 pt-10 sm:px-8">
            <KAvatar size={56} />
            <h1 className="mt-5 font-kserif text-[40px] leading-[1.05]">Hi, I&rsquo;m K.</h1>
            <p className="mt-2 max-w-[460px] text-[16px] leading-relaxed text-k-soft">
              Tell me what feels stiff, sore or off. I&rsquo;ll explain what&rsquo;s likely going on, and set you up with a workout when it fits.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-2.5">
              {STARTERS.map(([q, sub]) => (
                <button key={q} type="button" onClick={() => send(q)} className="rounded-[14px] border border-k-line bg-white p-4 text-left hover:border-[#C9CFC9]">
                  <span className="block text-[15px] leading-snug text-k-ink">{q}</span>
                  <span className="mt-1 block text-[12.5px] text-k-mute">{sub}</span>
                </button>
              ))}
            </div>
            <p className="mt-6 text-[12.5px] leading-relaxed text-k-mute">K gives movement guidance, not medical advice. If something sounds serious, K will tell you to see a doctor.</p>
          </div>
        ) : (
          <div className="flex-1 space-y-4 px-5 py-6 sm:px-8">
            <div className="flex justify-end">
              <button type="button" onClick={() => update({ askK: { messages: [] } })} className="flex items-center gap-1.5 text-[13px] text-k-mute hover:text-k-ink">
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} /> New chat
              </button>
            </div>
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="ml-auto max-w-[80%] whitespace-pre-wrap rounded-[18px] rounded-br-[6px] bg-[#FBEDE4] px-4 py-2.5 text-[15px] text-k-ink">
                  {m.text}
                </div>
              ) : (
                <div key={i} className="flex max-w-[92%] items-start gap-2.5">
                  <KAvatar />
                  <div className="min-w-0 flex-1">
                    {m.text && <div className="whitespace-pre-wrap rounded-[18px] rounded-tl-[6px] border border-k-line bg-white px-4 py-2.5 text-[15px] leading-relaxed text-k-ink">{m.text}</div>}
                    {(m.cards || []).map((c, j) => (c.type === "workout" ? <WorkoutCard key={j} card={c} onStart={() => startWorkout(c)} /> : null))}
                  </div>
                </div>
              )
            )}
            {busy && (
              <div className="flex items-center gap-2.5">
                <KAvatar />
                <span className="flex gap-1 rounded-[18px] border border-k-line bg-white px-4 py-3.5" aria-label="K is typing">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-k-mute" style={{ animationDelay: `${d * 150}ms` }} />
                  ))}
                </span>
              </div>
            )}
            {error && <p className="text-[13.5px] text-[#b06a3c]">{error}</p>}
            <div ref={endRef} />
          </div>
        )}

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
