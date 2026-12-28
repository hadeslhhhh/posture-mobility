import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { Button, CheckRow } from "@/components/k/ui";
import { newClientId, useFlow } from "@/lib/flow";
import { presetTags } from "@/lib/presets";

// Starting a check-in (or a ready-made workout) needs the two agreements first.
// Returns start functions plus the consent dialog to render.
export default function useStart() {
  const navigate = useNavigate();
  const { consent, clientId, update, newRun } = useFlow();
  const [pending, setPending] = useState(null); // what to start once agreed
  const [ack, setAck] = useState(false);
  const [share, setShare] = useState(false);

  const go = (what) => {
    newRun();
    if (what.preset) {
      // A ready-made workout stands in for the chat; the safety check still runs.
      update({ chat: { messages: [], done: true, tags: presetTags(what.preset), preset: what.preset.id } });
      navigate("/checkin/safety");
    } else navigate("/checkin");
  };

  const start = (what = {}) => {
    if (consent) return go(what);
    setPending(what);
  };

  const agree = () => {
    update({ consent: { at: new Date().toISOString() }, clientId: clientId || newClientId() });
    const what = pending;
    setPending(null);
    go(what);
  };

  const modal = pending ? (
    <div className="fixed inset-0 z-50 grid place-items-center bg-k-ink/35 p-4" role="dialog" aria-modal="true" aria-labelledby="consent-title" onClick={() => setPending(null)}>
      <div className="relative w-full max-w-[480px] rounded-[18px] bg-[#FFFFFF] p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setPending(null)} aria-label="Close" className="absolute right-5 top-5 text-k-soft hover:text-k-ink">
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <h2 id="consent-title" className="font-kserif text-[32px] leading-tight">
          Before you start
        </h2>
        <p className="mt-3 text-[14.5px] text-k-mute">Two things to agree to first. It takes a second.</p>
        <div className="mt-7 space-y-3">
          <CheckRow checked={ack} onChange={setAck}>
            I’m 18 or older and I understand this is movement guidance, not medical advice.
          </CheckRow>
          <CheckRow checked={share} onChange={setShare}>
            An AI service reads my answers, and they’re saved in this browser only.
          </CheckRow>
        </div>
        <Button className="mt-8 w-full" size="lg" disabled={!(ack && share)} onClick={agree}>
          Continue
        </Button>
      </div>
    </div>
  ) : null;

  return { start, modal };
}
