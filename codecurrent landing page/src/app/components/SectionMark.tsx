import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";

type Props = {
  number: string;          // e.g. "07"
  label?: string;          // e.g. "USE CASES"
  children: ReactNode;
  className?: string;
  numberPosition?: "left" | "right";
};

// Wraps a section with: an oversized serif numeral bleeding off the edge,
// and a one-shot scanline sweep reveal when entering the viewport.
export function SectionMark({
  number,
  label,
  children,
  className = "",
  numberPosition = "left",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px -15% 0px" });

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* oversized editorial number — bleeds off the page */}
      <div
        className={`pointer-events-none absolute top-12 ${
          numberPosition === "left" ? "-left-[2vw] md:-left-[3vw]" : "-right-[2vw] md:-right-[3vw]"
        } select-none z-0`}
        aria-hidden
      >
        <motion.div
          initial={{ opacity: 0, x: numberPosition === "left" ? -40 : 40 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontFamily: "Georgia, serif",
            fontSize: "clamp(140px, 18vw, 280px)",
            letterSpacing: "-0.05em",
            lineHeight: 0.9,
            color: "transparent",
            WebkitTextStroke: "1px rgba(239,68,68,0.18)",
          }}
        >
          {number}
        </motion.div>
        {label && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.3 }}
            className={`mt-1 text-[10px] tracking-[0.4em] text-red-300/40 ${
              numberPosition === "left" ? "ml-3 md:ml-6" : "mr-3 md:mr-6 text-right"
            }`}
          >
            {label}
          </motion.div>
        )}
      </div>

      {/* scanline sweep reveal */}
      {inView && (
        <motion.div
          initial={{ y: 0, opacity: 1 }}
          animate={{ y: "120vh", opacity: 0 }}
          transition={{ duration: 1.6, ease: [0.6, 0.05, 0.4, 1] }}
          className="pointer-events-none absolute inset-x-0 top-0 z-[1]"
        >
          <div className="h-[1px] bg-gradient-to-r from-transparent via-red-400 to-transparent shadow-[0_0_24px_rgba(239,68,68,0.9)]" />
          <div className="h-[200px] bg-gradient-to-b from-red-500/15 to-transparent" />
        </motion.div>
      )}

      {/* mask reveal of children */}
      <motion.div
        initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
        animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-[2]"
      >
        {children}
      </motion.div>
    </div>
  );
}
