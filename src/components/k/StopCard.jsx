import { OctagonAlert } from "lucide-react";

// Shown whenever the safety rules stop the session.
export default function StopCard({ title = "Let’s pause here.", children, actions }) {
  return (
    <div className="rounded-[16px] border border-[#e8c6b4] bg-k-redSoft p-6">
      <p className="flex items-center gap-2 font-kmono text-[11px] uppercase tracking-[0.24em] text-k-red">
        <OctagonAlert className="h-3.5 w-3.5" strokeWidth={1.8} /> Safety
      </p>
      <h2 className="mt-3 font-kserif text-[28px] leading-tight text-k-ink">{title}</h2>
      <div className="mt-2 text-[15px] leading-relaxed text-k-soft">{children}</div>
      {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
