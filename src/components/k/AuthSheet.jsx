// Sign-in / sign-up sheet. Accounts are not live yet, so it explains that and offers guest mode.
import { X } from "lucide-react";

export default function AuthSheet({ mode, onClose, onGuest }) {
  if (!mode) return null;
  const login = mode === "login";
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(26,36,34,0.45)] sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="relative w-full max-w-[460px] rounded-t-[22px] bg-k-bg px-6 pb-7 pt-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)] sm:rounded-[22px]" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-k-soft">
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <h2 className="pr-10 font-kserif text-[28px] leading-[1.1]">{login ? "Welcome back" : "Save your progress"}</h2>
        <p className="mt-2 text-[14.5px] text-k-soft">{login ? "Log in to see your workouts and journal." : "Make a free account so your check-ins and journal follow you to any device."}</p>
        <p className="mt-5 rounded-[14px] border border-k-line bg-white p-4 text-[14.5px] leading-relaxed text-k-soft">
          Accounts are coming soon. For now, your check-ins and journal are saved on this device.
        </p>
        <button type="button" onClick={onGuest} className="mt-4 w-full rounded-full bg-k-act py-3.5 text-[15px] text-white">Continue as guest</button>
      </div>
    </div>
  );
}
