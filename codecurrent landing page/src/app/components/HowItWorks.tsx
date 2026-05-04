import { motion } from "motion/react";
import { Link2, ScanSearch, BookOpen } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: Link2,
    t: "Paste a GitHub repo URL",
    d: "Drop any public GitHub URL — no auth, no setup. Codecurrent picks up branches, monorepos, and forks.",
    code: "https://github.com/owner/repo",
  },
  {
    n: "02",
    icon: ScanSearch,
    t: "Analyze structure & signals",
    d: "We parse the dependency graph, ownership history, churn, and architectural boundaries in seconds.",
    code: "scan • parse • graph",
  },
  {
    n: "03",
    icon: BookOpen,
    t: "Explore the intelligence report",
    d: "Navigable map, AI brief, risk signals, and ownership — everything you need before opening the IDE.",
    code: "report.json • map.svg",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-32 px-6 relative">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mb-20"
        >
          <div className="text-[10px] tracking-[0.4em] text-red-400 mb-4" style={{ fontFamily: "ui-monospace, monospace" }}>
            / HOW IT WORKS
          </div>
          <h2
            style={{
              fontFamily: "ui-monospace, monospace",
              fontSize: "clamp(36px, 4.6vw, 64px)",
              lineHeight: 1.05,
              fontWeight: 500,
              letterSpacing: "-0.035em",
            }}
            className="text-white"
          >
            From URL to architecture<br />
            <span className="italic font-light text-red-400" style={{ fontFamily: "Georgia, serif" }}>
              in three steps.
            </span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.7 }}
              whileHover={{ y: -6 }}
              className="group relative"
            >
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-red-500/20 to-orange-500/10 blur-2xl opacity-0 group-hover:opacity-100 transition" />
              <div className="relative h-full p-7 rounded-3xl border border-red-500/15 bg-gradient-to-br from-red-950/30 via-black/60 to-black/80 backdrop-blur-xl overflow-hidden shadow-[0_30px_80px_-30px_rgba(239,68,68,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]">
                <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-red-500/15 blur-3xl group-hover:bg-red-500/30 transition" />

                <div className="relative flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-red-800 flex items-center justify-center shadow-[0_10px_30px_-5px_rgba(239,68,68,0.6),inset_0_1px_0_rgba(255,255,255,0.3)] group-hover:scale-110 transition">
                    <s.icon className="w-5 h-5 text-white" />
                  </div>
                  <span
                    style={{ fontFamily: "ui-monospace, monospace", fontSize: 48, fontWeight: 500 }}
                    className="text-red-500/20 leading-none"
                  >
                    {s.n}
                  </span>
                </div>

                <h3 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.02em" }} className="relative text-white mt-6">
                  {s.t}
                </h3>
                <p className="relative text-red-100/55 mt-3 text-sm leading-relaxed">{s.d}</p>

                <div className="relative mt-6 pt-5 border-t border-red-500/10">
                  <div
                    className="px-3 py-2 rounded-lg bg-black/60 border border-red-500/15 text-[11px] text-red-300/80"
                    style={{ fontFamily: "ui-monospace, monospace" }}
                  >
                    <span className="text-red-500/50 mr-2">$</span>
                    {s.code}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
