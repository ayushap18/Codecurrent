import { motion } from "motion/react";
import { GraduationCap, Wrench, Building2, FileSearch } from "lucide-react";

const cases = [
  {
    icon: GraduationCap,
    t: "New contributors",
    d: "Onboard into unfamiliar codebases in minutes. See where to start, who to ask, and what not to touch.",
  },
  {
    icon: Wrench,
    t: "Maintainers",
    d: "Track architectural drift, ownership concentration, and risk before it shows up in incident reports.",
  },
  {
    icon: Building2,
    t: "Engineering teams",
    d: "Audit dependencies, evaluate forks, and align on architecture with a shared source of truth.",
  },
  {
    icon: FileSearch,
    t: "Project reviewers",
    d: "Triage acquisitions, due diligence, and OSS evaluations with senior-engineer-grade reports.",
  },
];

export function UseCases() {
  return (
    <section id="use-cases" className="py-32 px-6 relative">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mb-20"
        >
          <div className="text-[10px] tracking-[0.4em] text-red-400 mb-4" style={{ fontFamily: "ui-monospace, monospace" }}>
            / USE CASES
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
            Built for everyone who reads <span className="text-red-500">other people's code.</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {cases.map((c, i) => (
            <motion.div
              key={c.t}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group relative rounded-3xl border border-red-500/15 bg-gradient-to-br from-red-950/25 to-black/80 backdrop-blur-xl p-6 overflow-hidden hover:border-red-500/35 transition-all"
            >
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-red-500/10 blur-2xl group-hover:bg-red-500/25 transition" />
              <div className="relative">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-500 to-red-800 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_24px_-8px_rgba(239,68,68,0.6)]">
                  <c.icon className="w-5 h-5 text-white" />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 500 }} className="text-white mt-5">{c.t}</h3>
                <p className="text-red-100/55 text-sm mt-2 leading-relaxed">{c.d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
