import { useState } from "react";
import AppLayout from "@/components/k/AppLayout";
import { Button, Eyebrow, H1 } from "@/components/k/ui";
import { useFlow } from "@/lib/flow";
import { cn } from "@/lib/utils";
import AuthSheet from "@/components/k/AuthSheet";

export default function Profile() {
  const { history, prefs, update, forgetEverything, user, accountsOn, signOut } = useFlow();
  const [auth, setAuth] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);
  const voice = prefs?.voice !== false;

  return (
    <AppLayout title="Profile">
      <div className="mx-auto max-w-[760px] px-5 py-10 sm:px-10">
        <Eyebrow>Profile</Eyebrow>
        <H1 className="mt-3">Settings</H1>

        {accountsOn && (
          <section className="k-card mt-8 p-7">
            <h2 className="font-kserif text-[27px]">Account</h2>
            {user ? (
              <>
                <p className="mt-2 text-[15px] text-k-soft">Logged in as <span className="text-k-ink">{user.email}</span>. Your check-ins and journal are saved to your account.</p>
                <Button size="sm" variant="ghost" className="mt-5" onClick={signOut}>Log out</Button>
              </>
            ) : (
              <>
                <p className="mt-2 text-[15px] text-k-soft">Log in to save your check-ins and journal, and see them on any device.</p>
                <Button size="sm" className="mt-5" onClick={() => setAuth("login")}>Log in</Button>
              </>
            )}
          </section>
        )}

        <section className="k-card mt-5 border-t-4 border-t-k-aqua p-7">
          <h2 className="flex items-center gap-3 font-kserif text-[27px]"><span className="h-3 w-3 rounded-full" style={{ background: "#2BA39A" }} aria-hidden="true" />Your data</h2>
          <p className="mt-2 text-[15px] text-k-soft">
            {user ? "Your answers and journal are saved to your account and this browser" : "Your answers and journal are saved in this browser"}{history.length ? ` (${history.length} session${history.length === 1 ? "" : "s"})` : ""}.
          </p>
          {cleared ? (
            <p className="mt-5 text-[14.5px] text-k-sage">Everything was deleted.</p>
          ) : confirm ? (
            <div className="mt-5 rounded-[14px] border border-[#e8c6b4] bg-k-redSoft p-4">
              <p className="text-[14.5px] text-k-ink">{user ? "Delete everything saved in your account and this browser? This can’t be undone." : "Delete everything saved in this browser? This can’t be undone."}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>
                  Keep it
                </Button>
                <Button
                  size="sm"
                  className="bg-k-red hover:bg-[#8e3d31]"
                  onClick={() => {
                    forgetEverything();
                    setConfirm(false);
                    setCleared(true);
                  }}
                >
                  Delete my data
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="clay" size="sm" className="mt-5" onClick={() => setConfirm(true)}>
              Clear my data
            </Button>
          )}
        </section>

        <section className="k-card mt-5 border-t-4 border-t-k-coral p-7">
          <h2 className="flex items-center gap-3 font-kserif text-[27px]"><span className="h-3 w-3 rounded-full" style={{ background: "#F07B53" }} aria-hidden="true" />Preferences</h2>
          <div className="mt-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-[15px] text-k-ink">Voice guidance</p>
              <p className="mt-0.5 text-[13.5px] text-k-mute">Starts each workout with the sound on. You can switch it in the player too.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={voice}
              aria-label="Voice guidance"
              onClick={() => update({ prefs: { ...prefs, voice: !voice } })}
              className={cn("relative h-7 w-12 shrink-0 rounded-full transition", voice ? "bg-k-sage" : "bg-[#D3D8D3]")}
            >
              <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", voice ? "left-6" : "left-1")} />
            </button>
          </div>
        </section>

        <section className="k-card mt-5 border-t-4 border-t-k-ink p-7">
          <h2 className="flex items-center gap-3 font-kserif text-[27px]"><span className="h-3 w-3 rounded-full" style={{ background: "#1A2422" }} aria-hidden="true" />About</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-k-soft">
            Movement guidance, not medical care. It can’t diagnose anything. Check with a healthcare professional before starting any exercise program, and stop if you feel sharp pain, numbness or dizziness.
          </p>
        </section>
      </div>
      <AuthSheet mode={auth} onClose={() => setAuth(null)} onGuest={() => setAuth(null)} />
    </AppLayout>
  );
}
