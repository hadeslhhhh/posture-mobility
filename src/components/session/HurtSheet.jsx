import { AnimatePresence, motion } from "framer-motion";
import { OctagonAlert } from "lucide-react";

// "Something hurts" always ends the workout and points to a doctor. No easier-move swap.
export default function HurtSheet({ open, onClose, onStop }) {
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
            <span className="grid h-10 w-10 place-items-center rounded-full bg-k-redSoft text-k-red">
              <OctagonAlert className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <h2 className="mt-4 font-kserif text-[32px] leading-tight">Let’s stop here.</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-k-soft">
              Pain is a signal to stop, not to push through. Please see a doctor or physical therapist before your next session.
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-k-soft">
              If you have sudden severe pain, numbness, or weakness that won’t go away, get urgent care now.
            </p>
            <button type="button" onClick={onStop} className="mt-6 w-full rounded-full bg-k-act py-3.5 text-[15px] text-[#FBFAF7]">
              End workout
            </button>
            <button type="button" onClick={onClose} className="mt-2 w-full py-2 text-[14px] text-k-soft hover:text-k-ink">
              I tapped this by mistake
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
