import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { Button, CheckRow } from "@/components/k/ui";
import { newClientId, useFlow } from "@/lib/flow";
import { presetTags } from "@/lib/presets";

// Fixed rules, no AI. Draft list: to be signed off by a licensed physical therapist.
// Shown once, in the first-time agreement (the per-session safety page was removed on Dec 28).
export const SAFETY_FLAGS = [
  "A recent injury or fall",
  "Surgery in the last few months",
  "Numbness, tingling or weakness",
  "A spine or joint condition, or pregnancy",
  "Sharp, severe or night-time pain",
  "A doctor told you not to exercise",
];
const CONSENT_VERSION = 3; // bumped when the safety list moved here, so everyone sees it once

// Starting a check-in (or a ready-made workout) needs the agreements first (once per browser).
// Returns start functions plus the consent dialog to render.
export default function useStart() {
  const navigate = useNavigate();
  const { consent, clientId, update, newRun } = useFlow();
  const [pending, setPending] = useState(null); // what to start once agreed
  const [ack, setAck] = useState(false);

  const go = (what) => {
    newRun();
    if (what.preset) {
      // A ready-made workout stands in for the chat and goes straight to the plan.
      update({
        chat: { messages: [], done: true, tags: presetTags(what.preset), preset: what.preset.id },
        safety: { flags: [], at: new Date().toISOString() },
        lastCheck: { tests: {}, patterns: [], at: null, skipped: true },
        plan: null,
      });
      navigate("/workout");
    } else navigate("/checkin");
  };

  const start = (what = {}) => {
    if (consent?.v >= CONSENT_VERSION) return go(what);
    setPending(what);
  };

  const agree = () => {
    update({ consent: { at: new Date().toISOString(), v: CONSENT_VERSION }, clientId: clientId || newClientId() });
    const what = pending;
    setPending(null);
    go(what);
  };

  const modal = pending ? (
    <div className="fixed inset-0 z-50 grid place-items-center bg-k-ink/35 p-4" role="dialog" aria-modal="true" aria-labelledby="consent-title" onClick={() => setPending(null)}>
      <div className="relative max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-[18px] bg-[#FFFFFF] p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setPending(null)} aria-label="Close" className="absolute right-5 top-5 text-k-soft hover:text-k-ink">
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <h2 id="consent-title" className="font-kserif text-[32px] leading-tight">
          Before you start
        </h2>
        <p className="mt-5 text-[14px] leading-relaxed text-k-ink">See a doctor or physical therapist first if you have:</p>
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[13.5px] leading-relaxed text-k-soft">
          {SAFETY_FLAGS.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="mt-5">
          <CheckRow checked={ack} onChange={setAck}>
            I’m 18 or older, none of these apply to me, and I understand this is movement guidance, not medical advice.
          </CheckRow>
        </div>
        <Button className="mt-6 w-full" size="lg" disabled={!ack} onClick={agree}>
          Continue
        </Button>
      </div>
    </div>
  ) : null;

  return { start, modal };
}
