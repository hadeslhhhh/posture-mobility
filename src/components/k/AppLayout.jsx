import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BookOpen, Boxes, Dumbbell, Flame, Menu, Sun, User, X } from "lucide-react";
import { useFlow } from "@/lib/flow";
import { streak } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { NAV_COLOR, NAV_ICON } from "@/lib/colors";

const NAV = [
  { to: "/today", label: "Today", icon: Sun },
  { to: "/workouts", label: "Workouts", icon: Dumbbell },
  { to: "/journal", label: "Journal", icon: BookOpen },
  { to: "/equipment", label: "Equipment", icon: Boxes },
  { to: "/profile", label: "Profile", icon: User },
];

const FLOW_STEPS = ["Check-in", "Safety", "Movement", "Workout", "Player", "Done"];

function useCollapsed(forced) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("k.nav.collapsed") === "1";
    } catch {
      return false;
    }
  });
  const toggle = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem("k.nav.collapsed", c ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !c;
    });
  return [forced || collapsed, toggle];
}

// The app frame: sidebar on desktop, a top bar with a drawer on phones.
// step (1-6) adds the check-in progress bar across the top.
export default function AppLayout({ children, step, collapseNav = false, dark = false, title }) {
  const { history } = useFlow();
  const { pathname } = useLocation();
  const [collapsed, toggle] = useCollapsed(collapseNav);
  const [drawer, setDrawer] = useState(false);
  const days = streak(history);

  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    document.title = title ? `${title} — Kinetiq AI` : "Kinetiq AI";
  }, [title]);

  const activeFor = (to) => (to === "/today" ? pathname === "/today" || pathname.startsWith("/checkin") || pathname.startsWith("/workout/") || pathname === "/workout" : pathname.startsWith(to));

  const navList = (compact) => (
    <nav className={cn("flex flex-col gap-1", compact ? "px-2" : "px-3")} aria-label="Main">
      {NAV.map(({ to, label, icon: Icon }) => {
        const on = activeFor(to);
        return (
          <NavLink
            key={to}
            to={to}
            title={compact ? label : undefined}
            aria-label={compact ? label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-[10px] text-[14.5px] transition",
              compact ? "h-11 justify-center" : "px-3.5 py-2.5",
              on ? "font-medium text-white shadow-[0_8px_18px_-12px_rgba(26,36,34,0.6)]" : "text-k-soft hover:bg-[#F1F6F4] hover:text-k-ink"
            )}
            style={on ? { background: NAV_COLOR[to] } : undefined}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} style={on ? undefined : { color: NAV_ICON }} />
            {!compact && label}
          </NavLink>
        );
      })}
    </nav>
  );

  const streakBox = (compact) =>
    compact ? (
      <div className="mx-2 mb-4 grid h-11 place-items-center rounded-[10px] border border-k-line bg-k-sageSoft text-k-coral" title={`${days} day streak`}>
        <Flame className="h-4 w-4" strokeWidth={1.6} />
      </div>
    ) : (
      <div className="mx-3 mb-4 rounded-[14px] border border-k-line bg-k-sageSoft px-4 py-3 text-k-ink">
        <p className="flex items-center gap-1.5 font-kmono text-[9.5px] uppercase tracking-[0.28em] text-k-aquaInk"><Flame className="h-3.5 w-3.5 text-k-coral" strokeWidth={1.8} />Streak</p>
        <p className="mt-1 font-kserif text-[22px] leading-none">
          {days ? `${days} day${days === 1 ? "" : "s"}` : "Start today"}
        </p>
      </div>
    );

  return (
    <div className="k-paper flex min-h-screen text-k-ink">
      {/* desktop sidebar */}
      <div className={cn("hidden shrink-0 border-r border-k-line bg-[#FFFFFF] transition-[width] duration-200 lg:block", collapsed ? "w-[76px]" : "w-[248px]")}>
      <aside className="sticky top-0 flex h-screen flex-col">
        <div className={cn("flex h-[68px] items-center gap-3", collapsed ? "justify-center" : "px-6")}>
          <button type="button" onClick={toggle} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} className="text-k-soft hover:text-k-ink">
            <Menu className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>
          {!collapsed && (
            <Link to="/" className="font-kserif text-[24px] leading-none text-k-ink">
              Kinetiq AI
            </Link>
          )}
        </div>
        <div className="mt-3">{navList(collapsed)}</div>
        <div className="mt-auto">{streakBox(collapsed)}</div>
      </aside>
      </div>

      {/* phone drawer */}
      {drawer && (
        <div className="fixed inset-0 z-40 bg-k-ink/30 lg:hidden" onClick={() => setDrawer(false)}>
          <aside className="flex h-full w-[260px] flex-col bg-[#FFFFFF] shadow-xl" onClick={(e) => e.stopPropagation()} aria-label="Navigation">
            <div className="flex h-[60px] items-center justify-between px-5">
              <Link to="/" className="font-kserif text-[22px]">
                Kinetiq AI
              </Link>
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="text-k-soft">
                <X className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>
            {navList(false)}
            <div className="mt-auto">{streakBox(false)}</div>
          </aside>
        </div>
      )}

      <div className={cn("flex min-w-0 flex-1 flex-col", dark && "bg-[#1A2422]")}>
        <header className="sticky top-0 z-30 flex h-[56px] items-center justify-between border-b border-k-line bg-[#FFFFFF]/95 px-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="text-k-soft">
            <Menu className="h-5 w-5" strokeWidth={1.6} />
          </button>
          <Link to="/" className="font-kserif text-[21px]">
            Kinetiq AI
          </Link>
          <span className="w-5" />
        </header>

        {step && (
          <div className={cn("sticky top-[56px] z-20 border-b px-5 py-4 backdrop-blur lg:top-0 sm:px-10", dark ? "border-white/10 bg-[#1A2422]/95" : "border-k-line bg-[#FFFFFF]/90")}>
            <div className="flex items-center gap-6">
              <div className="flex flex-1 gap-1.5" aria-hidden="true">
                {FLOW_STEPS.map((s, i) => (
                  <span key={s} className={cn("h-[3px] flex-1 rounded-full", i < step ? "bg-k-sage" : dark ? "bg-white/15" : "bg-[#E6E8E3]")} />
                ))}
              </div>
              <p className={cn("k-eyebrow hidden shrink-0 text-[10.5px] sm:block", dark && "text-white/50")} aria-label={`Step ${step} of 6, ${FLOW_STEPS[step - 1]}`}>
                Step {step} of 6 · {FLOW_STEPS[step - 1]}
              </p>
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
