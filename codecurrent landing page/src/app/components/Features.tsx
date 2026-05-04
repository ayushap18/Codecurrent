import { motion } from "motion/react";
import { Network, Cpu, Boxes, ShieldAlert, Users, Sparkles } from "lucide-react";
import { DependencyGraph } from "./DependencyGraph";

const features = [
  {
    icon: Network,
    title: "Architecture graph",
    desc: "Live, interactive dependency graph with package boundaries, call edges, and module clusters.",
    span: "lg:col-span-2 lg:row-span-2",
    visual: "graph",
  },
  {
    icon: Cpu,
    title: "Tech stack detection",
    desc: "Languages, frameworks, build tools, and infra automatically inferred.",
    span: "",
    visual: "stack",
  },
  {
    icon: Boxes,
    title: "Dependency intelligence",
    desc: "Trace upstream and downstream impact across the whole tree.",
    span: "",
    visual: "deps",
  },
  {
    icon: ShieldAlert,
    title: "Risk signals",
    desc: "Coverage gaps, churn hotspots, and architectural drift surfaced in seconds.",
    span: "",
    visual: "risk",
  },
  {
    icon: Users,
    title: "Contributor ownership map",
    desc: "Who maintains what, how active they are, and where the bus factor is dangerous.",
    span: "",
    visual: "owners",
  },
  {
    icon: Sparkles,
    title: "AI repo brief",
    desc: "A senior-engineer-grade summary of the project in under a minute.",
    span: "lg:col-span-2",
    visual: "ai",
  },
];

export function Features() {
  return (
    <section id="product" className="py-32 px-6 relative">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mb-20"
        >
          <div className="text-[10px] tracking-[0.4em] text-red-400 mb-4" style={{ fontFamily: "ui-monospace, monospace" }}>
            / CAPABILITIES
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
            Six lenses on every <span className="text-red-500">codebase.</span>
          </h2>
          <p className="mt-5 text-red-100/55 max-w-xl">
            One pass. Every signal a senior engineer would look for — surfaced
            in a single intelligence report.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:auto-rows-[280px]">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className={`group relative rounded-3xl border border-red-500/15 bg-gradient-to-br from-red-950/25 via-black/60 to-black/80 backdrop-blur-xl overflow-hidden shadow-[0_20px_60px_-20px_rgba(239,68,68,0.25),inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-red-500/35 transition-all ${f.span}`}
            >
              <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-red-500/10 blur-3xl group-hover:bg-red-500/25 transition" />

              <div className="relative h-full p-7 flex flex-col">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-500/30 to-red-800/30 border border-red-500/30 flex items-center justify-center backdrop-blur-md">
                  <f.icon className="w-4.5 h-4.5 text-red-300" />
                </div>

                <h3 style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.02em" }} className="text-white mt-5">
                  {f.title}
                </h3>
                <p className="text-red-100/55 mt-2 text-sm leading-relaxed max-w-md">{f.desc}</p>

                <div className="flex-1 mt-6 relative min-h-[80px]">
                  <FeatureVisual kind={f.visual} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureVisual({ kind }: { kind: string }) {
  if (kind === "graph") {
    return (
      <div className="absolute inset-0">
        <DependencyGraph />
      </div>
    );
  }
  if (kind === "stack") {
    return (
      <div className="grid grid-cols-3 gap-2">
        {["TS", "React", "Next", "Node", "PG", "Edge"].map(s => (
          <div
            key={s}
            className="px-2 py-1.5 rounded-lg border border-red-500/15 bg-black/40 text-[11px] text-red-200/80 text-center"
            style={{ fontFamily: "ui-monospace, monospace" }}
          >
            {s}
          </div>
        ))}
      </div>
    );
  }
  if (kind === "deps") {
    return (
      <div className="space-y-1.5">
        {[
          { n: "react", v: "18.3.1", h: 95 },
          { n: "next", v: "14.2.0", h: 88 },
          { n: "swc", v: "1.4.x", h: 60 },
        ].map(d => (
          <div key={d.n} className="flex items-center gap-2 text-[11px]" style={{ fontFamily: "ui-monospace, monospace" }}>
            <span className="text-red-100/80 w-14">{d.n}</span>
            <span className="text-red-100/40 w-14">{d.v}</span>
            <div className="flex-1 h-1 rounded-full bg-red-950/60 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-red-500 to-orange-400" style={{ width: `${d.h}%` }} />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "risk") {
    return (
      <div className="space-y-2">
        {[
          { n: "Churn hotspot", l: "high" },
          { n: "Test coverage", l: "med" },
          { n: "Drift", l: "low" },
        ].map(r => (
          <div key={r.n} className="flex items-center justify-between text-[11px]">
            <span className="text-red-100/70">{r.n}</span>
            <span
              className={`px-2 py-0.5 rounded ${
                r.l === "high"
                  ? "bg-red-500/20 text-red-300"
                  : r.l === "med"
                  ? "bg-orange-500/20 text-orange-300"
                  : "bg-emerald-500/15 text-emerald-300"
              }`}
            >
              {r.l}
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "owners") {
    return (
      <div className="space-y-2">
        {[
          { n: "core", c: "#ff5f5f", v: 62 },
          { n: "ui", c: "#ff8a5f", v: 28 },
          { n: "docs", c: "#ffb05f", v: 18 },
        ].map(o => (
          <div key={o.n} className="flex items-center gap-2 text-[11px]">
            <div className="w-6 h-6 rounded-full" style={{ background: o.c, boxShadow: `0 0 10px ${o.c}80` }} />
            <span className="text-red-100/80 w-12" style={{ fontFamily: "ui-monospace, monospace" }}>{o.n}</span>
            <div className="flex-1 h-1 rounded-full bg-red-950/60 overflow-hidden">
              <div className="h-full" style={{ width: `${o.v}%`, background: o.c }} />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "ai") {
    return (
      <div className="flex gap-3 h-full">
        <div className="flex-1 p-4 rounded-xl bg-black/50 border border-red-500/15 text-[11px] text-red-100/70 leading-relaxed">
          <span className="text-red-400/80">summary:</span> Modular TypeScript monorepo. Framework
          core sits at the center; ui and api are siblings with shared utils.
          Test coverage is high in core, thinner around examples. Two
          maintainer clusters with healthy overlap.
        </div>
        <div className="w-32 flex flex-col gap-2">
          {["intent", "shape", "risk"].map(t => (
            <div
              key={t}
              className="flex-1 rounded-lg border border-red-500/20 bg-gradient-to-br from-red-500/15 to-transparent flex items-center justify-center text-[10px] text-red-300/80"
              style={{ fontFamily: "ui-monospace, monospace" }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}
