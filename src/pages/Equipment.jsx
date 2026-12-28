import { useState } from "react";
import AppLayout from "@/components/k/AppLayout";
import { Button, Eyebrow, H1, Photo } from "@/components/k/ui";
import { sendAccessRequest } from "@/lib/access";
import { ART } from "@/lib/art";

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

        <Photo src={ART.hardware} alt="Sensor mat and motion camera on a tripod" fit="contain" className="mt-8 aspect-[2.3/1] w-full bg-[#F2EBDF]" />

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {[
            ["Sensor mat", "Sensors in the mat show where your weight is and whether both sides are working evenly.", "sensor mat close-up"],
            ["Motion camera", "Tracks how your joints move to check form and range of motion.", "motion camera on a shelf"],
          ].map(([title, text, photo]) => (
            <div key={title} className="k-card p-6">
              <Photo label={`Illustration: ${photo}`} className="aspect-[16/9] w-full" />
              <h2 className="mt-6 font-kserif text-[27px]">{title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-k-soft">{text}</p>
            </div>
          ))}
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
