import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, OctagonAlert } from "lucide-react";

export default function HurtSheet({ open, onClose, onMild, onSevere }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Something hurts"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center"
        >
          <motion.div
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-[18px] bg-[#FFFFFF] p-7 text-k-ink"
          >
            <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-clay">Something hurts</p>
            <h2 className="mt-2 font-kserif text-[32px] leading-tight">How does it feel?</h2>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-k-soft">Be honest rather than brave. An easier move beats a strained one.</p>

            <button type="button" onClick={onMild} className="mt-5 flex w-full items-start gap-3 rounded-[14px] border border-k-line bg-white p-4 text-left hover:border-[#C9CFC9]">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-k-sageSoft text-[#1F7D76]">
                <ArrowDown className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <span>
                <span className="block text-[15px] text-k-ink">Uncomfortable but okay</span>
                <span className="mt-0.5 block text-[13.5px] text-k-soft">Swap this move for a gentler version and keep going.</span>
              </span>
            </button>
            <button type="button" onClick={onSevere} className="mt-2.5 flex w-full items-start gap-3 rounded-[14px] border border-[#e8c6b4] bg-k-redSoft p-4 text-left">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-k-red">
                <OctagonAlert className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <span>
                <span className="block text-[15px] text-k-ink">Sharp pain, numbness or tingling</span>
                <span className="mt-0.5 block text-[13.5px] text-k-soft">Stop the workout now. Please check with a doctor.</span>
              </span>
            </button>
            <button type="button" onClick={onClose} className="mt-4 w-full py-2 text-[14px] text-k-soft hover:text-k-ink">
              Nothing hurts, keep going
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
