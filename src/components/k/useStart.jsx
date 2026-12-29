import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { Button, CheckRow } from "@/components/k/ui";
import { newClientId, useFlow } from "@/lib/flow";
import { presetTags } from "@/lib/presets";

// Fixed rules, no AI. Draft list: to be signed off by a licensed physical therapist.
// Shown once, in the first-time agreement (the per-session safety page was removed on Dec 28).
export const SAFETY_FLAGS = [
  "A recent injury, fall, accident or sprain",
  "Surgery or a procedure in the last few months",
  "Numbness, tingling or weakness in an arm, hand, leg or foot",
  "A diagnosed spine or joint condition (for example marked scoliosis), or pregnancy",
  "Sharp pain, pain at rest or at night, or pain that came on suddenly and is severe",
  "Fever, unexplained weight loss, or a doctor said not to exercise for now",
];
const CONSENT_VERSION = 2; // bumped when the safety list moved here, so everyone sees it once

// Starting a check-in (or a ready-made workout) needs the agreements first (once per browser).
// Returns start functions plus the consent dialog to render.
export default function useStart() {
  const navigate = useNavigate();
  const { consent, clientId, update, newRun } = useFlow();
  const [pending, setPending] = useState(null); // what to start once agreed
  const [ack, setAck] = useState(false);
  const [share, setShare] = useState(false);
  const [safe, setSafe] = useState(false);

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
      <div className="relative max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-[18px] bg-[#FFFFFF] p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setPending(null)} aria-label="Close" className="absolute right-5 top-5 text-k-soft hover:text-k-ink">
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <h2 id="consent-title" className="font-kserif text-[32px] leading-tight">
          Before you start
        </h2>
        <p className="mt-3 text-[14.5px] text-k-mute">Three things to agree to first. You only do this once.</p>
        <div className="mt-7 space-y-3">
          <CheckRow checked={ack} onChange={setAck}>
            I’m 18 or older and I understand this is movement guidance, not medical advice.
          </CheckRow>
          <CheckRow checked={share} onChange={setShare}>
            An AI service reads my answers, and they’re saved in this browser only.
          </CheckRow>
          <div className="rounded-[12px] border border-k-line bg-[#FBFAF7] px-4 py-3.5">
            <p className="text-[13.5px] text-k-ink">Check with a doctor or physical therapist before using this if you have:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-k-soft">
              {SAFETY_FLAGS.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <CheckRow checked={safe} onChange={setSafe}>
            None of these apply to me. If one does later, I’ll stop and check with a doctor first.
          </CheckRow>
        </div>
        <Button className="mt-8 w-full" size="lg" disabled={!(ack && share && safe)} onClick={agree}>
          Continue
        </Button>
      </div>
    </div>
  ) : null;

  return { start, modal };
}
