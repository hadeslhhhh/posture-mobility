// Log in / sign up: email + password, or Google. Without account settings, explains accounts aren't on yet.
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useFlow } from "@/lib/flow";

const field = "mt-1.5 w-full rounded-[12px] border border-k-line bg-white px-4 py-3 text-[16px] text-k-ink outline-none placeholder:text-k-mute focus:border-k-ink";

function message(err) {
  const m = err?.message || "";
  if (/invalid login credentials/i.test(m)) return "That email and password don’t match.";
  if (/already registered|already exists/i.test(m)) return "There’s already an account with this email. Log in instead.";
  if (/email not confirmed/i.test(m)) return "Please confirm your email first, then log in.";
  if (/provider is not enabled/i.test(m)) return "Google sign-in isn’t switched on yet.";
  if (/password/i.test(m)) return "Please use a password with at least 6 characters.";
  if (/rate limit/i.test(m)) return "Too many tries right now. Please wait a little and try again.";
  return "Something went wrong. Please try again.";
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-[18px] w-[18px]" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.6 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
      <path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C1 16.5 0 20.1 0 24s1 7.5 2.6 10.7l7.8-6z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export default function AuthSheet({ mode, onClose, onGuest, onDone }) {
  const { accountsOn, signUp, signIn, signInWithGoogle } = useFlow();
  const [tab, setTab] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("idle"); // idle | busy | confirm | error
  const [error, setError] = useState("");

  useEffect(() => {
    if (mode) {
      setTab(mode === "signup" ? "signup" : "login");
      setStatus("idle");
      setError("");
    }
  }, [mode]);

  if (!mode) return null;
  const login = tab === "login";
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const ready = emailOk && password.length >= 6;

  const submit = async (e) => {
    e.preventDefault();
    if (!ready) return;
    setStatus("busy");
    try {
      if (login) {
        await signIn(email.trim(), password);
      } else {
        const { needsConfirm } = await signUp(email.trim(), password);
        if (needsConfirm) return setStatus("confirm");
      }
      setStatus("idle");
      setPassword("");
      (onDone || onClose)();
    } catch (err) {
      setError(message(err));
      setStatus("error");
    }
  };

  const google = async () => {
    try {
      await signInWithGoogle(); // leaves the page for Google, then comes back signed in
    } catch (err) {
      setError(message(err));
      setStatus("error");
    }
  };

  const switchTab = (t) => {
    setTab(t);
    setStatus("idle");
    setError("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(26,36,34,0.45)] sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="relative w-full max-w-[460px] rounded-t-[22px] bg-k-bg px-6 pb-7 pt-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)] sm:rounded-[22px]" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-k-soft">
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <h2 className="pr-10 font-kserif text-[28px] leading-[1.1]">{login ? "Welcome back" : "Create your account"}</h2>
        {!accountsOn ? (
          <>
            <p className="mt-5 rounded-[14px] border border-k-line bg-white p-4 text-[14.5px] leading-relaxed text-k-soft">
              Accounts are coming soon. For now, your check-ins and journal are saved on this device.
            </p>
            <button type="button" onClick={onGuest} className="mt-4 w-full rounded-full bg-k-act py-3.5 text-[15px] text-white">Continue as guest</button>
          </>
        ) : status === "confirm" ? (
          <>
            <p className="mt-3 text-[15px] leading-relaxed text-k-soft">
              Check <span className="text-k-ink">{email.trim()}</span> for a link to confirm your account, then come back and log in.
            </p>
            <button type="button" onClick={() => switchTab("login")} className="mt-6 w-full rounded-full border border-k-line bg-white py-3 text-[15px]">Back to log in</button>
          </>
        ) : (
          <>
            <p className="mt-2 text-[14.5px] text-k-soft">{login ? "Log in to see your check-ins and journal on any device." : "Save your check-ins and journal, and see them on any device."}</p>

            <button type="button" onClick={google} className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-full border border-k-line bg-white py-3 text-[15px] text-k-ink hover:border-k-ink">
              <GoogleMark /> Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3 text-[12px] text-k-mute">
              <span className="h-px flex-1 bg-k-line" /> or <span className="h-px flex-1 bg-k-line" />
            </div>

            <form onSubmit={submit} className="grid gap-3">
              <label className="text-[13px] text-k-soft">
                Email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className={field} />
              </label>
              <label className="text-[13px] text-k-soft">
                Password
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={login ? "current-password" : "new-password"} placeholder={login ? "" : "At least 6 characters"} className={field} />
              </label>
              <button type="submit" disabled={!ready || status === "busy"} className="mt-1 rounded-full bg-k-act py-3.5 text-[15px] text-white disabled:opacity-40">
                {status === "busy" ? "One moment…" : login ? "Log in" : "Create account"}
              </button>
              {status === "error" && <p className="text-[13.5px] text-[#b06a3c]">{error}</p>}
            </form>

            <p className="mt-5 text-center text-[14px] text-k-soft">
              {login ? "New here? " : "Already have an account? "}
              <button type="button" onClick={() => switchTab(login ? "signup" : "login")} className="text-k-ink underline underline-offset-4">
                {login ? "Create an account" : "Log in"}
              </button>
            </p>
            <button type="button" onClick={onGuest} className="mt-3 w-full text-center text-[13.5px] text-k-mute underline underline-offset-4">Continue as guest</button>
          </>
        )}
      </div>
    </div>
  );
}
