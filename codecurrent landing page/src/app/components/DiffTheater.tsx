import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Github, Activity, GitBranch, Cpu, ShieldCheck, Sparkles } from "lucide-react";

type Report = {
  slug: string;
  display: string;
  desc: string;
  health: number;
  modules: number;
  contributors: string;
  stars: string;
  verdict: string;
  signals: { label: string; tone: "ok" | "watch" | "risk" }[];
  body: string[];
};

const REPORTS: Report[] = [
  {
    slug: "vercel/next.js",
    display: "vercel / next.js",
    desc: "The React framework",
    health: 86,
    modules: 1284,
    contributors: "3,412",
    stars: "118k",
    verdict: "Layered TypeScript monorepo. Strong package boundaries.",
    signals: [
      { label: "Modularity", tone: "ok" },
      { label: "High-churn pkgs", tone: "watch" },
      { label: "Security posture", tone: "ok" },
    ],
    body: [
      "$ codecurrent analyze vercel/next.js",
      "→ resolving package graph...",
      "→ 14 workspaces · 1,284 modules · 3,412 contributors",
      "",
      "## Architecture",
      "Layered monorepo: framework core (next),",
      "examples, build tooling (swc, turbo).",
      "Clear package boundaries; minimal cycles.",
      "",
      "## Hotspots",
      "- packages/next/src/server/* (high churn)",
      "- examples/* (frequent additions)",
      "",
      "## Verdict",
      "Healthy. Onboarding cost: 2–3 days for core.",
    ],
  },
  {
    slug: "supabase/supabase",
    display: "supabase / supabase",
    desc: "The open Firebase",
    health: 82,
    modules: 942,
    contributors: "1,840",
    stars: "76k",
    verdict: "Polyglot stack. Auth + storage + realtime cleanly separated.",
    signals: [
      { label: "Service boundaries", tone: "ok" },
      { label: "Config sprawl", tone: "watch" },
      { label: "Test surface", tone: "ok" },
    ],
    body: [
      "$ codecurrent analyze supabase/supabase",
      "→ resolving package graph...",
      "→ 6 services · 942 modules · 1,840 contributors",
      "",
      "## Architecture",
      "Polyglot: TypeScript apps, Go gateway,",
      "Postgres + PostgREST data plane.",
      "Auth, storage, realtime as discrete services.",
      "",
      "## Hotspots",
      "- apps/studio/* (UI churn)",
      "- packages/realtime/* (ws hot path)",
      "",
      "## Verdict",
      "Coherent. Read studio + auth first.",
    ],
  },
  {
    slug: "linear/linear",
    display: "linear / linear",
    desc: "The fast issue tracker",
    health: 91,
    modules: 612,
    contributors: "182",
    stars: "private",
    verdict: "Tight, opinionated. GraphQL-first; minimal surface area.",
    signals: [
      { label: "Cohesion", tone: "ok" },
      { label: "Cyclic risk", tone: "ok" },
      { label: "Bus factor", tone: "watch" },
    ],
    body: [
      "$ codecurrent analyze linear/linear",
      "→ resolving package graph...",
      "→ 4 packages · 612 modules · 182 contributors",
      "",
      "## Architecture",
      "Single-repo, GraphQL-centric.",
      "Sync engine + UI + server cleanly split.",
      "Notable: custom mobx-state-tree layer.",
      "",
      "## Hotspots",
      "- packages/sync/* (perf-critical)",
      "",
      "## Verdict",
      "Excellent. Read sync engine first.",
    ],
  },
  {
    slug: "shadcn-ui/ui",
    display: "shadcn-ui / ui",
    desc: "Copy-paste components",
    health: 79,
    modules: 308,
    contributors: "612",
    stars: "94k",
    verdict: "Distribution-as-source-code. Minimal runtime, max ergonomics.",
    signals: [
      { label: "Surface area", tone: "ok" },
      { label: "Doc churn", tone: "watch" },
      { label: "Test coverage", tone: "watch" },
    ],
    body: [
      "$ codecurrent analyze shadcn-ui/ui",
      "→ resolving package graph...",
      "→ 308 components · 612 contributors",
      "",
      "## Architecture",
      "Registry of copy-pastable components.",
      "Apps/www docs site + CLI distributor.",
      "Tailwind + radix primitives at core.",
      "",
      "## Hotspots",
      "- apps/www/registry/* (frequent edits)",
      "",
      "## Verdict",
      "Lean. Read CLI + registry to grok.",
    ],
  },
];

const ROTATE_MS = 14000;
const TYPE_MS = 22;

export function DiffTheater() {
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const rafRef = useRef<number | null>(null);
  const rotateRef = useRef<number | null>(null);

  // typewriter for active report
  useEffect(() => {
    setTyped([]);
    setDone(false);
    const lines = REPORTS[active].body;
    let li = 0;
    let ci = 0;
    const out: string[] = [""];

    function step() {
      if (li >= lines.length) {
        setDone(true);
        return;
      }
      const line = lines[li];
      if (ci <= line.length) {
        out[li] = line.slice(0, ci);
        setTyped([...out]);
        ci++;
        rafRef.current = window.setTimeout(step, TYPE_MS) as unknown as number;
      } else {
        li++;
        ci = 0;
        out.push("");
        rafRef.current = window.setTimeout(step, 80) as unknown as number;
      }
    }
    step();

    return () => {
      if (rafRef.current) clearTimeout(rafRef.current);
    };
  }, [active]);

  // auto-rotate
  useEffect(() => {
    rotateRef.current = window.setTimeout(() => {
      setActive(a => (a + 1) % REPORTS.length);
    }, ROTATE_MS) as unknown as number;
    return () => {
      if (rotateRef.current) clearTimeout(rotateRef.current);
    };
  }, [active]);

  // emit repo to the global city when active changes
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("codecurrent:setRepo", { detail: REPORTS[active].slug })
    );
  }, [active]);

  const r = REPORTS[active];

  return (
    <section id="demo" className="relative py-32 px-6">
      <div className="max-w-7xl mx-auto">
        {/* editorial header */}
        <div className="flex items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-3 text-[11px] tracking-[0.3em] text-red-300/70 mb-3">
              <span className="w-8 h-px bg-red-400/60" />
              SECTION 04 · LIVE THEATER
            </div>
            <h2
              className="text-white"
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "clamp(36px, 5vw, 68px)",
                lineHeight: 1.02,
                letterSpacing: "-0.025em",
              }}
            >
              Watch it{" "}
              <span className="italic bg-gradient-to-br from-red-300 via-red-500 to-red-800 bg-clip-text text-transparent">
                think.
              </span>
            </h2>
            <p className="mt-4 text-red-100/55 max-w-xl text-[14px] leading-relaxed">
              Codecurrent generates an architecture brief in real time. Pick a
              repo on the left — the report types itself, and the city
              re-renders to match.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[10px] tracking-[0.2em] text-red-300/60">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            STREAM · LIVE
          </div>
        </div>

        {/* 3-column theater */}
        <div className="grid lg:grid-cols-[260px_1fr_300px] gap-5">
          {/* LEFT — repo list */}
          <div className="rounded-3xl border border-red-500/15 bg-gradient-to-br from-red-950/20 to-black/60 backdrop-blur-xl p-3 h-fit lg:sticky lg:top-24">
            <div className="px-3 py-2 text-[10px] tracking-[0.25em] text-red-300/60 flex items-center gap-2">
              <Github className="w-3 h-3" />
              REPOSITORY QUEUE
            </div>
            <div className="space-y-1.5">
              {REPORTS.map((rep, i) => {
                const isActive = i === active;
                return (
                  <button
                    key={rep.slug}
                    onClick={() => setActive(i)}
                    className={`group w-full text-left rounded-xl px-3 py-2.5 transition-all border ${
                      isActive
                        ? "border-red-500/40 bg-gradient-to-r from-red-500/15 to-transparent shadow-[inset_0_0_0_1px_rgba(239,68,68,0.1)]"
                        : "border-transparent hover:border-red-500/20 hover:bg-red-500/5"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full transition ${
                          isActive
                            ? "bg-red-400 shadow-[0_0_8px_rgba(239,68,68,0.9)]"
                            : "bg-red-100/30 group-hover:bg-red-300/70"
                        }`}
                      />
                      <span
                        className={`text-[12px] ${isActive ? "text-red-50" : "text-red-100/70"}`}
                        style={{ fontFamily: "ui-monospace, monospace" }}
                      >
                        {rep.display}
                      </span>
                    </div>
                    <div className="pl-3.5 text-[10px] text-red-100/40">{rep.desc}</div>
                  </button>
                );
              })}
            </div>
            {/* progress strip */}
            <div className="mt-4 mx-3">
              <div className="h-px bg-red-500/15 relative overflow-hidden rounded-full">
                <motion.div
                  key={active}
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-red-500 to-orange-400 shadow-[0_0_8px_rgba(239,68,68,0.7)]"
                />
              </div>
              <div className="mt-2 text-[9px] tracking-[0.2em] text-red-300/50 flex items-center gap-1.5">
                <Activity className="w-2.5 h-2.5" />
                AUTO-ROTATING
              </div>
            </div>
          </div>

          {/* MIDDLE — terminal report */}
          <div className="relative rounded-3xl border border-red-500/20 bg-gradient-to-br from-red-950/40 via-black/85 to-black/95 backdrop-blur-2xl shadow-[0_50px_100px_-30px_rgba(239,68,68,0.4),inset_0_1px_0_rgba(255,255,255,0.04)] overflow-hidden min-h-[560px]">
            {/* header bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-red-500/10">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  {["#ff5f5f", "#ffb05f", "#5fcf6f"].map(c => (
                    <div
                      key={c}
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: c, boxShadow: `0 0 6px ${c}` }}
                    />
                  ))}
                </div>
                <span
                  className="ml-2 text-[11px] text-red-100/60"
                  style={{ fontFamily: "ui-monospace, monospace" }}
                >
                  brief · {r.slug}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] tracking-[0.2em] text-red-300/60">
                <span className="flex items-center gap-1.5 text-emerald-300/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  GENERATING
                </span>
              </div>
            </div>

            {/* terminal body */}
            <div className="p-6 grid lg:grid-cols-[1.5fr_1fr] gap-6">
              <div
                className="text-[12.5px] leading-[1.7] text-red-100/85 min-h-[420px]"
                style={{ fontFamily: "ui-monospace, monospace" }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {typed.map((line, i) => {
                      const isCmd = line.startsWith("$");
                      const isHead = line.startsWith("##");
                      const isArrow = line.startsWith("→");
                      const isBullet = line.startsWith("-");
                      return (
                        <div
                          key={i}
                          className={
                            isCmd
                              ? "text-red-300"
                              : isHead
                              ? "mt-2 text-orange-300/90"
                              : isArrow
                              ? "text-red-200/70"
                              : isBullet
                              ? "text-red-100/65 pl-1"
                              : "text-red-100/80"
                          }
                        >
                          {line || "\u00A0"}
                          {i === typed.length - 1 && !done && (
                            <span className="inline-block w-2 h-[1.05em] align-[-2px] ml-0.5 bg-red-400 animate-pulse" />
                          )}
                        </div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* right inner — verdict + signals */}
              <div className="space-y-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={r.slug + "-v"}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-950/40 to-black/40 p-4"
                  >
                    <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-red-300/60 mb-2">
                      <Sparkles className="w-3 h-3" />
                      AI VERDICT
                    </div>
                    <p
                      className="text-[12px] leading-relaxed text-red-100/85"
                      style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}
                    >
                      "{r.verdict}"
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="rounded-2xl border border-red-500/15 bg-gradient-to-br from-red-950/30 to-black/40 p-4">
                  <div className="text-[10px] tracking-[0.2em] text-red-300/60 mb-3 flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3" />
                    SIGNALS
                  </div>
                  <div className="space-y-1.5">
                    {r.signals.map(s => (
                      <div key={s.label} className="flex items-center justify-between text-[11px]">
                        <span className="text-red-100/75">{s.label}</span>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded tracking-wider ${
                            s.tone === "ok"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : s.tone === "watch"
                              ? "bg-orange-500/15 text-orange-300"
                              : "bg-red-500/15 text-red-300"
                          }`}
                        >
                          {s.tone.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Stat label="HEALTH" value={r.health.toString()} suffix="" />
                  <Stat label="MODULES" value={r.modules.toLocaleString()} suffix="" />
                  <Stat label="CONTRIB." value={r.contributors} suffix="" />
                  <Stat label="STARS" value={r.stars} suffix="" />
                </div>
              </div>
            </div>

            {/* scanline overlay */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "repeating-linear-gradient(0deg, rgba(239,68,68,0.025) 0px, rgba(239,68,68,0.025) 1px, transparent 1px, transparent 3px)",
              }}
            />
          </div>

          {/* RIGHT — at-a-glance card */}
          <div className="space-y-3 lg:sticky lg:top-24 h-fit">
            <AnimatePresence mode="wait">
              <motion.div
                key={r.slug + "-card"}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.4 }}
                className="rounded-3xl border border-red-500/20 bg-gradient-to-br from-red-950/40 to-black/85 backdrop-blur-2xl p-5 shadow-[0_30px_70px_-20px_rgba(239,68,68,0.5)]"
              >
                <div className="flex items-center gap-2 text-[10px] tracking-[0.25em] text-red-300/60 mb-3">
                  <GitBranch className="w-3 h-3" />
                  AT A GLANCE
                </div>
                <div
                  className="text-white text-[15px] mb-1"
                  style={{ fontFamily: "ui-monospace, monospace" }}
                >
                  {r.display}
                </div>
                <div className="text-[11px] text-red-100/55 mb-5">{r.desc}</div>

                <div
                  className="flex items-baseline gap-2"
                  style={{ fontFamily: "ui-monospace, monospace" }}
                >
                  <span
                    className="bg-gradient-to-br from-red-200 to-red-600 bg-clip-text text-transparent"
                    style={{ fontSize: 64, letterSpacing: "-0.04em", lineHeight: 1 }}
                  >
                    {r.health}
                  </span>
                  <span className="text-[10px] tracking-[0.2em] text-red-300/60 mb-1">
                    HEALTH
                  </span>
                </div>

                <div className="mt-5 pt-4 border-t border-red-500/15 space-y-2">
                  <Row label="Modules" value={r.modules.toLocaleString()} />
                  <Row label="Contributors" value={r.contributors} />
                  <Row label="Stars" value={r.stars} />
                </div>

                <button className="mt-5 w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-b from-red-500 to-red-700 text-white text-[12px] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_20px_-6px_rgba(239,68,68,0.8)]">
                  <Cpu className="w-3.5 h-3.5" />
                  Open full report
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="rounded-xl border border-red-500/15 bg-gradient-to-br from-red-950/30 to-black/40 p-3">
      <div className="text-[9px] tracking-[0.2em] text-red-300/60 mb-1">{label}</div>
      <div
        className="text-red-50 text-[15px]"
        style={{ fontFamily: "ui-monospace, monospace", letterSpacing: "-0.02em" }}
      >
        {value}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-red-100/55">{label}</span>
      <span
        className="text-red-100/90"
        style={{ fontFamily: "ui-monospace, monospace" }}
      >
        {value}
      </span>
    </div>
  );
}
