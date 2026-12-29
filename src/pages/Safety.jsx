import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "@/components/k/AppLayout";
import StopCard from "@/components/k/StopCard";
import { Button, CheckRow, Eyebrow } from "@/components/k/ui";
import { movementCheckDue, useFlow } from "@/lib/flow";

// Fixed rules, no AI. Draft list: to be signed off by a licensed physical therapist.
const FLAGS = [
  { id: "injury", label: "A recent injury, fall, accident or sprain" },
  { id: "surgery", label: "Surgery or a procedure in the last few months" },
  { id: "nerve", label: "Numbness, tingling or weakness in an arm, hand, leg or foot" },
  { id: "condition", label: "A diagnosed spine or joint condition (for example marked scoliosis), or pregnancy" },
  { id: "pain", label: "Sharp pain, pain at rest or at night, or pain that came on suddenly and is severe" },
  { id: "systemic", label: "Fever, unexplained weight loss, or a doctor said not to exercise for now" },
];

export default function Safety() {
  const navigate = useNavigate();
  const { ready, chat, lastCheck, update } = useFlow();
  const [flags, setFlags] = useState([]);

  useEffect(() => {
    if (ready && !chat?.done) navigate("/checkin", { replace: true });
  }, [ready, chat, navigate]);

  // A red flag from the chat pre-ticks the matching box so the user sees why.
  useEffect(() => {
    if (chat?.tags?.redFlag) setFlags((f) => (f.length ? f : [chat.tags.redFlagKind || "injury"]));
  }, [chat]);

  const toggle = (id) => setFlags((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
  const blocked = flags.length > 0;

  const proceed = () => {
    // A ready-made workout skips the 3 movement tests: it keeps the last check if there is one,
    // otherwise the plan treats every pattern as unknown (same as "Skip for today").
    if (chat?.preset) {
      update({
        safety: { flags: [], at: new Date().toISOString() },
        plan: null,
        ...(lastCheck ? {} : { lastCheck: { tests: {}, patterns: [], at: null, skipped: true } }),
      });
      navigate("/workout");
      return;
    }
    update({ safety: { flags: [], at: new Date().toISOString() }, plan: null });
    navigate(movementCheckDue(lastCheck) ? "/checkin/movement" : "/workout");
  };

  return (
    <AppLayout step={2} title="Safety check">
      <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-[620px] items-center px-5 py-10">
        <div className="k-card w-full p-7 sm:p-9">
          <Eyebrow>Safety</Eyebrow>
          <h1 className="mt-4 font-kserif text-[36px] leading-tight">Quick safety check</h1>
          <p className="mt-2 text-[15px] text-k-mute">Does any of this apply to you today? Most people tick nothing.</p>

          <div className="mt-7 space-y-3">
            {FLAGS.map((f) => (
              <CheckRow key={f.id} checked={flags.includes(f.id)} onChange={() => toggle(f.id)}>
                {f.label}
              </CheckRow>
            ))}
          </div>

          {blocked ? (
            <div className="mt-7">
              <StopCard
                actions={[
                  <Button key="clear" variant="ghost" size="sm" onClick={() => setFlags([])}>
                    I ticked one by mistake
                  </Button>,
                  <Button key="home" size="sm" onClick={() => navigate("/today")}>
                    Back to today
                  </Button>,
                ]}
              >
                A home workout isn’t the right fit for this. Please check with a doctor or physical therapist before starting. If you have new numbness around the groin, new bladder or bowel changes, or sudden leg weakness, get urgent care now.
              </StopCard>
            </div>
          ) : (
            <>
              <Button size="lg" className="mt-8 w-full" onClick={proceed}>
                None of these — continue
              </Button>
              <p className="mt-4 text-center font-kmono text-[12px] text-k-mute">If any apply, we’ll pause here and suggest seeing a doctor. This isn’t a medical clearance.</p>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
