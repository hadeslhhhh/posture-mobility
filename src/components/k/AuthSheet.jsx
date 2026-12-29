// Log in / sign up with an emailed link. Without account settings, explains accounts aren't on yet.
import { useState } from "react";
import { X } from "lucide-react";
import { useFlow } from "@/lib/flow";

const field = "mt-1.5 w-full rounded-[12px] border border-k-line bg-white px-4 py-3 text-[16px] text-k-ink outline-none placeholder:text-k-mute focus:border-k-ink";

export default function AuthSheet({ mode, onClose, onGuest }) {
  const { accountsOn, signInWithEmail } = useFlow();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");
  if (!mode) return null;
  const login = mode === "login";
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());

  const send = async (e) => {
    e.preventDefault();
    if (!emailOk) return;
    setStatus("sending");
    try {
      await signInWithEmail(email.trim());
      setStatus("sent");
    } catch (err) {
      setError(/rate limit/i.test(err?.message || "") ? "Too many sign-in emails right now. Please try again in a little while." : "Couldn't send the email. Please try again.");
      setStatus("error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(26,36,34,0.45)] sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="relative w-full max-w-[460px] rounded-t-[22px] bg-k-bg px-6 pb-7 pt-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)] sm:rounded-[22px]" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-k-soft">
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <h2 className="pr-10 font-kserif text-[28px] leading-[1.1]">{login ? "Welcome back" : "Save your progress"}</h2>
        {!accountsOn ? (
          <>
            <p className="mt-5 rounded-[14px] border border-k-line bg-white p-4 text-[14.5px] leading-relaxed text-k-soft">
              Accounts are coming soon. For now, your check-ins and journal are saved on this device.
            </p>
            <button type="button" onClick={onGuest} className="mt-4 w-full rounded-full bg-k-act py-3.5 text-[15px] text-white">Continue as guest</button>
          </>
        ) : status === "sent" ? (
          <>
            <p className="mt-3 text-[15px] leading-relaxed text-k-soft">
              We sent a sign-in link to <span className="text-k-ink">{email.trim()}</span>. Open it on this device to log in.
            </p>
            <button type="button" onClick={onClose} className="mt-6 w-full rounded-full border border-k-line bg-white py-3 text-[15px]">Done</button>
          </>
        ) : (
          <>
            <p className="mt-2 text-[14.5px] text-k-soft">{login ? "We'll email you a link to log in." : "Make a free account so your check-ins and journal follow you to any device."}</p>
            <form onSubmit={send} className="mt-5 grid gap-3">
              <label className="text-[13px] text-k-soft">
                Email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className={field} />
              </label>
              <button type="submit" disabled={!emailOk || status === "sending"} className="rounded-full bg-k-act py-3.5 text-[15px] text-white disabled:opacity-40">
                {status === "sending" ? "Sending…" : "Email me a sign-in link"}
              </button>
              {status === "error" && <p className="text-[13.5px] text-[#b06a3c]">{error}</p>}
            </form>
            <button type="button" onClick={onGuest} className="mt-5 w-full text-center text-[14px] text-k-soft underline underline-offset-4">Continue as guest</button>
          </>
        )}
      </div>
    </div>
  );
}
