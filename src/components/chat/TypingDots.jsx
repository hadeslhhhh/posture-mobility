import { CoachAvatar } from "./ChatBubble";

export default function TypingDots() {
  return (
    <div className="flex items-start gap-3">
      <CoachAvatar className="mt-1.5" />
      <div className="flex items-center gap-1 rounded-[16px] bg-[#EDF3F1] px-4 py-3.5" aria-label="Coach is typing">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-k-mute/70" style={{ animationDelay: `${i * 120}ms`, animationDuration: "900ms" }} />
        ))}
      </div>
    </div>
  );
}
