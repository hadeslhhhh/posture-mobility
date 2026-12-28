import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function CoachAvatar({ className }) {
  return <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#ECE7DE] font-kmono text-[10px] text-k-mute", className)}>K</span>;
}

export default function ChatBubble({ role, children }) {
  const isUser = role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex w-full items-start gap-3", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && <CoachAvatar className="mt-1.5" />}
      <div
        className={cn(
          "max-w-[82%] rounded-[16px] px-4 py-3 text-[15px] leading-relaxed",
          isUser ? "bg-k-sage text-white" : "bg-[#F4EEE4] text-k-ink"
        )}
      >
        {children}
      </div>
    </motion.div>
  );
}
