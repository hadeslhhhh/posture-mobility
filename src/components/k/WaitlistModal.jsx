// Small pop-up to join the hardware waitlist (sensor mat + motion camera). Used on the homepage
// and Today; replaces the old Equipment page.
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/k/ui";
import { sendAccessRequest } from "@/lib/access";
import { HOME_ART } from "@/lib/art";

const field = "mt-1.5 w-full rounded-[12px] border border-k-line bg-white px-4 py-3 text-[16px] text-k-ink outline-none placeholder:text-k-mute focus:border-k-ink";

export default function WaitlistModal({ open, onClose }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | closed | error
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const join = async (e) => {
    e.preventDefault();
    if (!name.trim() || !emailOk) return;
    setStatus("sending");
    try {
      const r = await sendAccessRequest({ name: name.trim(), email: email.trim(), note: "waitlist" });
      setStatus(r?.sent === false ? "closed" : "sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(26,36,34,0.45)] p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="waitlist-title"
        className="relative w-full max-w-[460px] overflow-hidden rounded-t-[22px] bg-k-bg shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)] sm:rounded-[22px]"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-k-soft hover:text-k-ink">
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
        <div className="h-[210px] bg-[#FAF6F3] sm:h-[240px]">
          <img src={HOME_ART.hardware} alt="A man squatting on the sensor mat while a camera checks his form" className="h-full w-full object-contain" />
        </div>
        <div className="px-6 pb-7 pt-5">
          <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-aquaInk">Prototype · not for sale yet</p>
          <h2 id="waitlist-title" className="mt-2 font-kserif text-[30px] leading-[1.1] text-k-ink">Sensor mat + motion camera</h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-k-soft">They check your form while you train. Join the waitlist and we’ll tell you when it’s ready.</p>
          {status === "sent" ? (
            <p className="mt-6 font-kserif text-[22px] text-k-ink">Thanks, you’re on the list.</p>
          ) : status === "closed" ? (
            <p className="mt-6 text-[15px] text-k-soft">The waitlist isn’t open yet. Please check back soon.</p>
          ) : (
            <form onSubmit={join} className="mt-5 grid gap-3">
              <label className="text-[13px] text-k-soft">
                Name
                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={field} />
              </label>
              <label className="text-[13px] text-k-soft">
                Email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={field} />
              </label>
              <Button type="submit" className="mt-1 w-full" disabled={!name.trim() || !emailOk || status === "sending"}>
                {status === "sending" ? "Joining…" : "Join the waitlist"}
              </Button>
              {status === "error" && <p className="text-[13.5px] text-k-red">Couldn’t send that. Please try again.</p>}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
