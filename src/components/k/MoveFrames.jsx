import { useEffect, useState } from "react";

// Shows a move's drawing. Two-step moves fade between the start and end frame every
// `interval` ms, so each pose shows full size. Pauses when `paused` is true.
export default function MoveFrames({ frames, alt = "", interval = 2200, paused = false, className = "" }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    setI(0);
  }, [frames.join("|")]);

  useEffect(() => {
    if (frames.length < 2 || paused) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t = setInterval(() => setI((n) => (n + 1) % frames.length), reduce ? interval * 1.6 : interval);
    return () => clearInterval(t);
  }, [frames.length, interval, paused]);

  return (
    <div className={className || "relative"}>
      {frames.map((f, n) => (
        <img
          key={f}
          src={f}
          alt={n === 0 ? alt : ""}
          aria-hidden={n === 0 ? undefined : true}
          className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ease-in-out"
          style={{ opacity: n === i ? 1 : 0 }}
        />
      ))}
      {frames.length > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden="true">
          {frames.map((f, n) => (
            <span key={f} className={`h-1.5 rounded-full transition-all duration-500 ${n === i ? "w-5 bg-k-ink/60" : "w-1.5 bg-k-ink/20"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
