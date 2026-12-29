import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, OctagonAlert } from "lucide-react";
import AppLayout from "@/components/k/AppLayout";
import { Button, Eyebrow, Note } from "@/components/k/ui";
import { savePlanShape } from "@/lib/coach/buildPlan";
import { useFlow } from "@/lib/flow";
import { AREA_LABELS, testsPassed } from "@/lib/labels";
import { dayKey, streak } from "@/lib/stats";
import { levelUpsIfSaved } from "@/lib/coach/levels";
import { cn } from "@/lib/utils";

export const FEEL_AFTER = [
  { id: "better", label: "Better" },
  { id: "same", label: "About the same" },
  // Stored as "worse" for the safety rule and future recommendations; never shown back to the user.
  { id: "worse", label: "Not really" },
];

export default function Done() {
  const navigate = useNavigate();
  const { ready, session, chat, plan, lastCheck, history, update } = useFlow();
  const [feel, setFeel] = useState(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (ready && !session) navigate("/today", { replace: true });
  }, [ready, session, navigate]);

  const severe = session?.discomfortEvents?.some((e) => e.level === "severe");
  const stopped = session?.outcome === "stopped";

  const save = (skipped) => {
    const tags = chat?.tags ?? {};
    const entry = {
      at: new Date().toISOString(),
      title: plan?.title || "",
      areas: tags.areas ?? [],
      focusText: tags.goal || "",
      energy: tags.energy || null,
      minutes: Math.round((plan?.totalSeconds ?? 0) / 60),
      moves: (session?.items ?? []).map((i) => (i.swapped ? `${i.name} (easier)` : i.name)),
      moveIds: [...new Set((session?.items ?? []).map((i) => i.moveId))],
      feelAfter: skipped ? null : feel,
      note: skipped ? "" : note.trim(),
      testsPassed: testsPassed(lastCheck?.tests),
      outcome: session?.outcome ?? "completed",
      discomfortCount: session?.discomfortEvents?.length ?? 0,
      // For "Do one again" on Today: the answers and the moves with their sets.
      tags,
      shape: plan ? savePlanShape(plan) : null,
    };
    update({ checkin: { feelAfter: entry.feelAfter, note: entry.note, skipped }, history: [...history, entry] });
    navigate("/journal");
  };

  const minutes = Math.round((plan?.totalSeconds ?? 0) / 60);
  const moves = session?.items?.length ?? 0;
  const trainedToday = history.some((h) => dayKey(h.at) === dayKey(new Date()));
  const days = streak(history) + (trainedToday ? 0 : 1);
  const areas = (chat?.tags?.areas ?? []).filter((a) => a !== "full_body").map((a) => AREA_LABELS[a]?.toLowerCase());
  const subject = areas.length ? `your ${areas.join(" and ")}` : "your body";
  // Would saving this (finished, not worse) move an area up a level? Then say next time gets a bit harder.
  const levelUps =
    feel && feel !== "worse"
      ? levelUpsIfSaved(history, { at: new Date().toISOString(), areas: chat?.tags?.areas ?? [], outcome: session?.outcome ?? "completed", feelAfter: feel })
      : [];
  const upNames = levelUps.map((a) => (a === "full_body" ? "whole-body" : AREA_LABELS[a]?.toLowerCase())).filter(Boolean);

  return (
    <AppLayout step={4} title="Workout complete">
      <div className="mx-auto max-w-[620px] px-5 py-10">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#EEF1EE] text-k-soft">
            <Check className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <Eyebrow className="mt-5">{stopped ? "Workout ended" : "Workout complete"}</Eyebrow>
          <h1 className="mt-3 font-kserif text-[52px] leading-none">{stopped ? "Good call." : "Nice work."}</h1>
        </div>

        {(stopped || severe) && (
          <div className="mt-7 flex items-start gap-3 rounded-[14px] border border-[#e8c6b4] bg-k-redSoft p-4">
            <OctagonAlert className="mt-0.5 h-4 w-4 shrink-0 text-k-red" strokeWidth={1.8} />
            <p className="text-[14.5px] leading-relaxed text-k-soft">
              {severe ? "You stopped because something hurt. Please see a doctor or physical therapist before your next session." : "You stopped early, and that’s completely fine."}
            </p>
          </div>
        )}

        <div className="k-card mt-8 grid grid-cols-3 divide-x divide-k-line py-6">
          {[
            [minutes, "minutes"],
            [moves, "moves"],
            [days, "day streak"],
          ].map(([n, label]) => (
            <div key={label} className="text-center">
              <p className="font-kserif text-[42px] leading-none">{n}</p>
              <p className="k-eyebrow mt-2 text-[9.5px]">{label}</p>
            </div>
          ))}
        </div>

        <div className="k-card mt-6 p-7">
          <h2 className="font-kserif text-[28px] leading-tight">How does {subject} feel now?</h2>
          <div className="mt-5 flex flex-wrap gap-2.5" role="radiogroup" aria-label="How do you feel now">
            {FEEL_AFTER.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={feel === o.id}
                onClick={() => setFeel(o.id)}
                className={
                  feel === o.id
                    ? "rounded-full border border-k-act bg-k-act px-5 py-2.5 text-[15px] text-white"
                    : "rounded-full border border-k-line bg-k-paper px-5 py-2.5 text-[15px] text-k-soft hover:border-[#C9CFC9] hover:text-k-ink"
                }
              >
                {o.label}
              </button>
            ))}
          </div>
          {upNames.length > 0 && (
            <p className="mt-5 rounded-[12px] bg-k-sageSoft px-4 py-3 text-[14.5px] leading-relaxed text-k-aquaInk">
              That’s three good sessions in a row. Next time your {upNames.join(" and ")} workout gets a little harder.
            </p>
          )}
          <label htmlFor="note" className="k-eyebrow mt-7 block text-[10px]">
            Anything to remember for next time? (optional)
          </label>
          <textarea
            id="note"
            rows={3}
            value={note}
            placeholder="The foam roller helped most…"
            onChange={(e) => setNote(e.target.value.slice(0, 200))}
            className="mt-2 w-full resize-none rounded-[12px] border border-k-line bg-white px-4 py-3 text-[16px] outline-none placeholder:text-k-mute focus:border-k-ink"
          />
          <Button size="lg" className="mt-5 w-full" disabled={!feel} onClick={() => save(false)}>
            Save to journal
          </Button>
          <button type="button" onClick={() => save(true)} className="mt-3 w-full py-1 text-center text-[14px] text-k-soft hover:text-k-ink">
            Skip for now
          </button>
        </div>

        <Note className="mt-10">Showing up on a hard day still counts.</Note>
      </div>
    </AppLayout>
  );
}
