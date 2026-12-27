import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Lock } from "lucide-react";
import Shell, { Eyebrow } from "@/components/brand/Shell";
import ConsentCheck from "@/components/common/ConsentCheck";
import ActionButton from "@/components/common/ActionButton";
import HardwareSection from "@/components/hardware/HardwareSection";
import { newClientId, useFlow } from "@/lib/flow";

export default function Landing() {
  const navigate = useNavigate();
  const { consent, clientId, isReturning, history, update, newRun, forgetEverything } = useFlow();
  const [ack, setAck] = useState(false);
  const [share, setShare] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const agreed = Boolean(consent);

  const begin = () => {
    if (!agreed && !(ack && share)) return;
    newRun();
    update({
      consent: consent || { at: new Date().toISOString() },
      clientId: clientId || newClientId(),
    });
    navigate("/chat");
  };

  return (
    <Shell step={0}>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        <Eyebrow>AI-guided posture and mobility training</Eyebrow>
        <h1 className="mt-5 font-serif text-[42px] leading-[0.95] tracking-tight text-balance sm:text-[54px]">
          Feeling a bit stiff? Move for 15 minutes and feel <em className="text-brand-slate">better</em>.
        </h1>
        <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-brand-slate">
          Tell the coach how your body feels, do a one-minute movement check, and get a mat routine built for today.
        </p>
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link to="/evals" className="text-[11.5px] font-semibold text-brand-slate/70 underline underline-offset-4">
            Developer: run agent evals
          </Link>
          <span className="text-[11px] text-brand-slate/40">·</span>
          <Link to="/how-it-works" className="text-[11.5px] font-semibold text-brand-slate/70 underline underline-offset-4">
            How does this agent work?
          </Link>
        </p>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.36 }}
        className="mt-7 rounded-3xl border border-brand-ink/12 bg-brand-paper p-5 shadow-[0_18px_40px_-28px_rgba(11,42,46,0.5)]"
      >
        {agreed ? (
          <>
            <h2 className="font-serif text-[26px] leading-tight">{isReturning ? "Welcome back" : "Ready when you are"}</h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-brand-slate">
              {isReturning
                ? `You've done ${history.length} session${history.length > 1 ? "s" : ""} here. A quick check-in, then today's routine.`
                : "Start with a short chat about how your body feels today."}
            </p>
            <ActionButton className="mt-4" onClick={begin}>
              Start today's session
              <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
            </ActionButton>
            {isReturning && (
              <Link to="/progress" className="mt-2 block">
                <ActionButton variant="ghost">Open my journal</ActionButton>
              </Link>
            )}
            {confirmDelete ? (
              <div className="mt-3 rounded-2xl border border-brand-coral/60 bg-brand-coral/10 p-3 text-center">
                <p className="text-[12px] font-semibold">Delete everything saved in this browser? This can't be undone.</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <ActionButton variant="ghost" onClick={() => setConfirmDelete(false)}>
                    Keep it
                  </ActionButton>
                  <ActionButton variant="coral" onClick={forgetEverything}>
                    Delete
                  </ActionButton>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="mt-3 w-full text-center text-[11.5px] font-bold text-brand-slate/80 underline decoration-brand-slate/30 underline-offset-4"
              >
                Delete my data from this browser
              </button>
            )}
          </>
        ) : (
          <>
            <h2 className="font-serif text-[26px] leading-tight">Before we begin</h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-brand-slate">
              This is movement guidance for everyday stiffness, not medical care. It can't diagnose anything. If
              you're recovering from an injury or surgery, please check with a doctor first. Stop right away if you
              feel sharp pain, numbness, tingling, dizziness or shortness of breath.
            </p>
            <div className="mt-4 space-y-2.5">
              <ConsentCheck checked={ack} onChange={setAck}>
                I'm 18 or older. I understand this is not medical advice, and I move at my own risk.
              </ConsentCheck>
              <ConsentCheck checked={share} onChange={setShare}>
                I agree to share how my body feels so the coach can build my routine. An AI service reads my answers, and they're saved in this browser only.
              </ConsentCheck>
            </div>
            <ActionButton className="mt-4" disabled={!(ack && share)} onClick={begin}>
              Let's start
              <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
            </ActionButton>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-brand-slate/80">
              <Lock className="h-3 w-3" strokeWidth={2.4} />
              No sign-up or account needed.
            </p>
          </>
        )}
      </motion.section>
      <HardwareSection />
    </Shell>
  );
}
