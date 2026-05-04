import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

const stats = [
  { v: "2.4M", l: "Repos analyzed" },
  { v: "86%", l: "Avg. health score" },
  { v: "<60s", l: "First insight" },
  { v: "120+", l: "Languages supported" },
];

export function StatsScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["10%", "-30%"]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-3, 3]);

  return (
    <section ref={ref} className="relative py-32 overflow-hidden border-y border-red-900/30 bg-gradient-to-b from-black via-red-950/10 to-black">
      <motion.div style={{ x, rotate }} className="flex gap-8 whitespace-nowrap">
        {[...stats, ...stats, ...stats].map((s, i) => (
          <div key={i} className="flex items-center gap-8 shrink-0">
            <div>
              <div style={{ fontSize: 96, fontWeight: 500, letterSpacing: "-0.04em" }} className="bg-gradient-to-br from-red-300 to-red-700 bg-clip-text text-transparent leading-none">
                {s.v}
              </div>
              <div className="text-red-100/50 tracking-widest text-xs mt-2">{s.l.toUpperCase()}</div>
            </div>
            <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.8)]" />
          </div>
        ))}
      </motion.div>
    </section>
  );
}
