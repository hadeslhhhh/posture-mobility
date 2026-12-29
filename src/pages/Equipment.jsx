import { useState } from "react";
import AppLayout from "@/components/k/AppLayout";
import { Button, Eyebrow, H1 } from "@/components/k/ui";
import { sendAccessRequest } from "@/lib/access";
import { HOME_ART } from "@/lib/art";

const field = "mt-1.5 w-full rounded-[12px] border border-k-line bg-white px-4 py-3 text-[16px] text-k-ink outline-none placeholder:text-k-mute focus:border-k-ink";

export default function Equipment() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | closed | error
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());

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
    <AppLayout title="Equipment">
      <div className="mx-auto max-w-[1000px] px-5 py-10 sm:px-10">
        <Eyebrow>Hardware · Prototype</Eyebrow>
        <H1 className="mt-3">Hardware prototype</H1>
        <p className="mt-3 text-[16px] text-k-soft">A sensor yoga mat and a motion-capture camera that work with your coach.</p>

        <div className="relative mt-8 overflow-hidden rounded-[22px] bg-k-ink text-white">
          <div className="k-flow pointer-events-none absolute inset-x-0 bottom-0 h-[45%] opacity-30" aria-hidden="true" />
          <div className="relative grid items-center gap-8 p-6 sm:p-8 md:grid-cols-[minmax(0,340px)_1fr]">
            <div className="aspect-square overflow-hidden rounded-[18px] bg-[#FBFAF7]">
              <img src={HOME_ART.hardware} alt="A man squatting on the sensor mat while a camera checks his form" className="h-full w-full object-cover" />
            </div>
            <div className="grid gap-3.5">
              {[
                ["Sensor mat", "Sensors in the mat show where your weight is and whether both sides are working evenly."],
                ["Motion camera", "Tracks how your joints move to check form and range of motion."],
              ].map(([title, text]) => (
                <div key={title} className="rounded-[16px] border border-white/15 bg-white/[0.04] p-5">
                  <h2 className="font-kserif text-[26px]">{title}</h2>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-white/70">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="k-card mt-5 p-6">
          <h2 className="font-kserif text-[27px]">How it works with your coach</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-k-soft">The mat and camera see how you move. Your coach uses that to pick moves and check your form.</p>
        </div>

        <div id="waitlist" className="mt-10 scroll-mt-24 border-t border-k-line pt-8">
          <p className="font-kmono text-[12.5px] tracking-[0.1em] text-k-mute">Prototype. Not for sale yet.</p>
          {status === "closed" ? (
            <p className="mt-4 text-[15px] text-k-soft">The waitlist isn’t open yet. Please check back soon.</p>
          ) : status === "sent" ? (
            <p className="mt-4 font-kserif text-[24px]">Thanks, you’re on the list.</p>
          ) : (
            <form onSubmit={join} className="mt-4 grid max-w-[640px] gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <label className="text-[13px] text-k-soft">
                Name
                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={field} />
              </label>
              <label className="text-[13px] text-k-soft">
                Email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={field} />
              </label>
              <Button type="submit" disabled={!name.trim() || !emailOk || status === "sending"}>
                {status === "sending" ? "Joining…" : "Join the waitlist"}
              </Button>
            </form>
          )}
          {status === "error" && <p className="mt-3 text-[13.5px] text-k-red">Couldn’t send that. Please try again.</p>}
        </div>
      </div>
    </AppLayout>
  );
}
