import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Quote, Sparkles, ArrowRight, X, Code2, FileText, GitBranch } from "lucide-react";

type Slide = {
  num: string;
  display: string;
  tag: string;
  pull: string;
  body: string;
  health: number;
  contributors: string;
  modules: string;
  accent: string;
  brief: {
    coreFeature: string;
    featureDescription: string;
    codeLocation: string;
    technicalDetail: string;
    impact: string;
    snippet: string;
  };
};

const SLIDES: Slide[] = [
  {
    num: "01",
    display: "NEXT.JS",
    tag: "FRAMEWORK / VERCEL",
    pull: "Strong package boundaries. Few cycles. The build core is the gravitational center.",
    body: "A layered TypeScript monorepo. Framework core, examples, and build tooling (swc, turbo) as siblings — not stacks. Hot path lives in packages/next/src/server.",
    health: 86,
    contributors: "3,412",
    modules: "1,284",
    accent: "#ef4444",
    brief: {
      coreFeature: "Server Components Architecture",
      featureDescription: "React Server Components (RSC) implementation that enables zero-client-JavaScript by default, with automatic code splitting and streaming SSR.",
      codeLocation: "packages/next/src/server/app-render/",
      technicalDetail: "The render pipeline splits work between server (RSC payload) and client (hydration). Metadata lives in flight-manifest.json; streaming chunks are sent via ReadableStream with selective hydration markers.",
      impact: "40% reduction in client bundle size for typical apps. Sub-second Time-to-Interactive even on slow networks.",
      snippet: `export async function renderToStream({\n  ComponentMod,\n  renderOpts,\n}: RenderOpts) {\n  const tree = await createServerTree(ComponentMod)\n  const { readable, writable } = new TransformStream()\n  renderToReadableStream(tree).pipeTo(writable)\n  return readable\n}`,
    },
  },
  {
    num: "02",
    display: "SUPABASE",
    tag: "PLATFORM / SUPABASE",
    pull: "Auth, storage, realtime — three sovereign services with one front door.",
    body: "A polyglot platform: TypeScript apps over a Go gateway and PostgREST data plane. Studio is the heaviest churn surface; realtime is the hottest path.",
    health: 82,
    contributors: "1,840",
    modules: "942",
    accent: "#10b981",
    brief: {
      coreFeature: "Realtime Multiplayer Engine",
      featureDescription: "WebSocket-based presence system with Postgres change data capture (CDC) enabling collaborative features, live cursors, and conflict-free replicated data.",
      codeLocation: "apps/realtime/lib/realtime/",
      technicalDetail: "Elixir Channels over Phoenix framework. Postgres LISTEN/NOTIFY triggers fire CDC events. Presence tracked via CRDT-inspired broadcast state with heartbeat reconciliation.",
      impact: "Powers 100k+ concurrent connections per node. Sub-50ms broadcast latency. Used by Figma, Cal.com, and Vercel's dashboard.",
      snippet: `defmodule Realtime.Tenants.Connect do\n  use Phoenix.Channel\n  \n  def join("realtime:" <> topic, _auth, socket) do\n    Registry.track_presence(topic, socket.id)\n    {:ok, socket}\n  end\n  \n  def handle_in("broadcast", payload, socket) do\n    broadcast!(socket, "sync", payload)\n    {:noreply, socket}\n  end\nend`,
    },
  },
  {
    num: "03",
    display: "LINEAR",
    tag: "PRODUCT / LINEAR",
    pull: "Opinionated and small. The sync engine is the product.",
    body: "GraphQL-first, single-repo. Custom mobx-state-tree layer powers the offline-first sync engine. Bus factor is the only watchpoint — surface area is otherwise tight.",
    health: 91,
    contributors: "182",
    modules: "612",
    accent: "#8b5cf6",
    brief: {
      coreFeature: "Offline-First Sync Engine",
      featureDescription: "Custom operational transformation layer built on MobX-State-Tree enabling instant UI updates with automatic conflict resolution and background sync.",
      codeLocation: "packages/app/src/sync/",
      technicalDetail: "Delta-based sync protocol: client mutations queue as ops, server responds with causal deltas. MST snapshots provide time-travel debugging. Optimistic UI updates roll back on conflict via inverse operations.",
      impact: "Zero perceived latency for all interactions. Works offline for 30+ days. 99.97% conflict auto-resolution rate without user intervention.",
      snippet: `export const SyncEngine = types.model({\n  queue: types.array(Operation),\n  clock: types.number,\n}).actions(self => ({\n  async push(op: Operation) {\n    self.queue.push(op)\n    applyOptimistic(op)\n    const delta = await sync(op, self.clock)\n    self.clock = delta.clock\n    reconcile(delta)\n  }\n}))`,
    },
  },
  {
    num: "04",
    display: "SHADCN/UI",
    tag: "REGISTRY / SHADCN",
    pull: "Distribution as source code. The CLI is the runtime.",
    body: "Not a library — a registry. Components live as copy-pasteable source under apps/www/registry. CLI distributor + radix + tailwind primitives form the spine.",
    health: 79,
    contributors: "612",
    modules: "308",
    accent: "#f59e0b",
    brief: {
      coreFeature: "CLI-Based Component Distribution",
      featureDescription: "Revolutionary 'copy, not install' model where components are fetched as raw source code and modified in-place, eliminating dependency hell and enabling full customization.",
      codeLocation: "packages/cli/src/commands/add.ts",
      technicalDetail: "Registry stores versioned React components as AST-transformable source. CLI fetches, injects tailwind.config theme tokens, rewrites imports to match local paths, and writes to components/ dir. No runtime dependency.",
      impact: "100% tree-shakeable. Zero bundle overhead. Developers own the code. 95% of users modify components post-install — impossible with traditional npm packages.",
      snippet: `export async function addComponents(components: string[]) {\n  const config = await getConfig()\n  for (const name of components) {\n    const code = await registry.fetch(name)\n    const rewritten = transform(code, config.aliases)\n    await writeFile(\n      path.join(config.componentDir, \`\${name}.tsx\`),\n      rewritten\n    )\n  }\n}`,
    },
  },
];

export function ReportReel() {
  const wrap = useRef<HTMLDivElement>(null);
  const [activeBrief, setActiveBrief] = useState<Slide | null>(null);
  const { scrollYProgress } = useScroll({
    target: wrap,
    offset: ["start start", "end end"],
  });

  // total horizontal travel: (n-1) * 100vw
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    [`0vw`, `-${(SLIDES.length - 1) * 100}vw`]
  );
  const blackCurtainOpacity = useTransform(scrollYProgress, [0, 0.62, 0.76, 1], [0, 0, 1, 1]);

  return (
    <section
      id="reel"
      ref={wrap}
      className="relative"
      style={{ height: `${SLIDES.length * 100}vh` }}
    >
      <div className="sticky top-0 h-screen w-screen overflow-hidden">
        <motion.div
          style={{ opacity: blackCurtainOpacity }}
          className="absolute inset-0 z-[1] pointer-events-none bg-[#08020a]"
        />
        {/* section badge */}
        <div className="absolute top-8 left-8 z-[5] flex items-center gap-3 rounded-full border border-red-400/25 bg-black/55 px-4 py-2 text-[11px] tracking-[0.3em] text-red-50/90 shadow-[0_0_24px_rgba(239,68,68,0.25)] backdrop-blur-xl">
          <span className="w-8 h-px bg-red-300" />
          SECTION 05 · THE REEL
        </div>
        {/* progress dots */}
        <div className="absolute top-8 right-8 z-10 flex items-center gap-2">
          {SLIDES.map((_, i) => (
            <Dot key={i} index={i} scrollYProgress={scrollYProgress} />
          ))}
        </div>

        <motion.div
          style={{ x }}
          className="relative z-[2] flex h-full"
        >
          {SLIDES.map((s, i) => (
            <SlideView
              key={s.num}
              slide={s}
              index={i}
              scrollYProgress={scrollYProgress}
              onOpenBrief={() => setActiveBrief(s)}
            />
          ))}
        </motion.div>

        {/* scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 text-[10px] tracking-[0.3em] text-red-300/50">
          SCROLL <ArrowRight className="w-3 h-3" />
        </div>
      </div>

      {/* Brief Modal — portaled to body to escape any ancestor transforms / stacking contexts */}
      <AnimatePresence>
        {activeBrief && (
          <BriefModalPortal slide={activeBrief} onClose={() => setActiveBrief(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

function Dot({ index, scrollYProgress }: { index: number; scrollYProgress: any }) {
  const range = getProgressRange(index, SLIDES.length - 1);
  const scale = useTransform(
    scrollYProgress,
    range,
    [1, 2.4, 1]
  );
  const opacity = useTransform(
    scrollYProgress,
    range,
    [0.4, 1, 0.4]
  );
  return (
    <motion.div
      style={{ scale, opacity }}
      className="w-2 h-2 rounded-full bg-red-200 shadow-[0_0_14px_rgba(255,120,120,1)]"
    />
  );
}

function SlideView({
  slide,
  index,
  scrollYProgress,
  onOpenBrief,
}: {
  slide: Slide;
  index: number;
  scrollYProgress: any;
  onOpenBrief: () => void;
}) {
  const range = getProgressRange(index, SLIDES.length - 1);
  const opacity = useTransform(
    scrollYProgress,
    range,
    [0.25, 1, 0.25]
  );

  return (
    <motion.div
      style={{ opacity }}
      className="w-screen h-screen shrink-0 px-8 md:px-20 flex items-center"
    >
      <div className="grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-16 items-center w-full max-w-[1400px] mx-auto">
        {/* LEFT — oversized number + display */}
        <div className="relative">
          <div
            className="pointer-events-none absolute -top-24 -left-12 w-[140%] h-[140%] opacity-40"
            style={{
              background: `radial-gradient(ellipse at center, ${slide.accent}33, transparent 60%)`,
              filter: "blur(40px)",
            }}
          />
          <div
            className="relative leading-none"
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "clamp(120px, 22vw, 320px)",
              letterSpacing: "-0.06em",
              color: "transparent",
              WebkitTextStroke: `1px ${slide.accent}55`,
            }}
          >
            {slide.num}
          </div>
          <div
            className="mt-2 text-white"
            style={{
              fontFamily: "ui-monospace, monospace",
              fontSize: "clamp(28px, 4vw, 56px)",
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: `linear-gradient(135deg, ${slide.accent}, #ffd1bd)`,
              }}
            >
              {slide.display}
            </span>
          </div>
          <div className="mt-3 text-[11px] tracking-[0.3em] text-red-300/60">
            {slide.tag}
          </div>
        </div>

        {/* RIGHT — editorial card */}
        <div className="relative">
          <div
            className="absolute -inset-4 rounded-3xl opacity-50 blur-2xl"
            style={{ background: `radial-gradient(ellipse at center, ${slide.accent}55, transparent 70%)` }}
          />
          <div className="relative rounded-3xl border border-red-500/20 bg-gradient-to-br from-black/85 via-red-950/20 to-black/95 backdrop-blur-2xl p-8 md:p-10 shadow-[0_50px_100px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.05)]">
            {/* big pull-quote */}
            <Quote
              className="w-6 h-6 mb-4"
              style={{ color: slide.accent, opacity: 0.7 }}
            />
            <div
              className="text-white"
              style={{
                fontFamily: "Georgia, serif",
                fontStyle: "italic",
                fontSize: "clamp(20px, 2.4vw, 32px)",
                lineHeight: 1.25,
                letterSpacing: "-0.015em",
              }}
            >
              {slide.pull}
            </div>

            {/* divider */}
            <div className="my-7 h-px bg-gradient-to-r from-transparent via-red-500/40 to-transparent" />

            {/* body */}
            <p className="text-[14px] leading-relaxed text-red-100/65 mb-7">
              {slide.body}
            </p>

            {/* stats row */}
            <div className="grid grid-cols-3 gap-3">
              <ReelStat label="HEALTH" value={slide.health.toString()} accent={slide.accent} />
              <ReelStat label="MODULES" value={slide.modules} />
              <ReelStat label="CONTRIB." value={slide.contributors} />
            </div>

            <button
              onClick={onOpenBrief}
              className="mt-7 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-[12px] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_20px_-6px_rgba(239,68,68,0.8)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_30px_-6px_rgba(239,68,68,1)] transition-all cursor-pointer"
              style={{
                background: `linear-gradient(180deg, ${slide.accent}, ${slide.accent}cc)`,
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Read the brief
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function getProgressRange(index: number, total: number): [number, number, number] {
  if (total <= 0) return [0, 0.5, 1];
  const epsilon = 0.0001;
  let center = index / total;
  const half = 0.5 / total;
  let start = center - half;
  let end = center + half;

  // Keep the window width/shape near the edges instead of flattening.
  if (start < 0) {
    const shift = -start;
    start = 0;
    center += shift;
    end += shift;
  }
  if (end > 1) {
    const shift = end - 1;
    end = 1;
    center -= shift;
    start -= shift;
  }

  start = Math.max(0, start);
  end = Math.min(1, end);
  center = Math.max(start, Math.min(end, center));

  // Ensure strictly increasing offsets for WAAPI.
  if (center <= start) center = Math.min(end, start + epsilon);
  if (end <= center) end = Math.min(1, center + epsilon);
  if (center <= start) start = Math.max(0, center - epsilon);

  return [start, center, end];
}

function BriefModalPortal({ slide, onClose }: { slide: Slide; onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(<BriefModal slide={slide} onClose={onClose} />, document.body);
}

function BriefModal({ slide, onClose }: { slide: Slide; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.92)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-red-500/20 bg-gradient-to-br from-black/95 via-red-950/20 to-black/98 backdrop-blur-3xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.05)]"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: `${slide.accent}40 transparent`,
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-xl border border-red-500/20 bg-black/60 backdrop-blur-sm text-red-300 hover:bg-red-500/20 hover:border-red-500/40 transition-all z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="relative p-8 md:p-12 pb-6 border-b border-red-500/10">
          <div
            className="absolute -top-20 -left-20 w-[400px] h-[400px] opacity-30 pointer-events-none"
            style={{
              background: `radial-gradient(circle at center, ${slide.accent}40, transparent 70%)`,
              filter: "blur(60px)",
            }}
          />
          <div className="relative">
            <div className="text-[10px] tracking-[0.3em] text-red-300/60 mb-3">
              {slide.tag}
            </div>
            <div
              className="text-white mb-2"
              style={{
                fontFamily: "ui-monospace, monospace",
                fontSize: "clamp(24px, 3vw, 40px)",
                letterSpacing: "-0.03em",
              }}
            >
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${slide.accent}, #ffd1bd)`,
                }}
              >
                {slide.display}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-red-300/70">
              <Code2 className="w-3.5 h-3.5" />
              <span>ARCHITECTURE BRIEF</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 md:p-12 space-y-8">
          {/* Core Feature */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <GitBranch className="w-4 h-4" style={{ color: slide.accent }} />
              <div className="text-[10px] tracking-[0.3em] text-red-300/70">
                CORE FEATURE
              </div>
            </div>
            <div
              className="text-white mb-3"
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "clamp(18px, 2vw, 26px)",
                lineHeight: 1.3,
                letterSpacing: "-0.015em",
              }}
            >
              {slide.brief.coreFeature}
            </div>
            <p className="text-[14px] leading-relaxed text-red-100/65">
              {slide.brief.featureDescription}
            </p>
          </div>

          {/* Code Location */}
          <div className="rounded-xl border border-red-500/15 bg-black/40 p-5">
            <div className="text-[9px] tracking-[0.2em] text-red-300/60 mb-2">
              LOCATION
            </div>
            <code
              className="text-[13px]"
              style={{
                fontFamily: "ui-monospace, monospace",
                color: slide.accent,
              }}
            >
              {slide.brief.codeLocation}
            </code>
          </div>

          {/* Technical Detail */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4" style={{ color: slide.accent }} />
              <div className="text-[10px] tracking-[0.3em] text-red-300/70">
                TECHNICAL DETAIL
              </div>
            </div>
            <p className="text-[14px] leading-relaxed text-red-100/65">
              {slide.brief.technicalDetail}
            </p>
          </div>

          {/* Impact */}
          <div className="rounded-xl border border-red-500/15 bg-gradient-to-br from-black/60 to-black/30 p-6">
            <div className="text-[10px] tracking-[0.3em] text-red-300/70 mb-3">
              IMPACT
            </div>
            <p className="text-[15px] leading-relaxed text-white/90">
              {slide.brief.impact}
            </p>
          </div>

          {/* Code Snippet */}
          <div>
            <div className="text-[10px] tracking-[0.3em] text-red-300/70 mb-3">
              CODE SAMPLE
            </div>
            <div className="relative rounded-xl border border-red-500/15 bg-black/80 overflow-hidden">
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{
                  background: `linear-gradient(90deg, transparent, ${slide.accent}60, transparent)`,
                }}
              />
              <pre
                className="p-5 overflow-x-auto text-[12px] leading-relaxed"
                style={{
                  fontFamily: "ui-monospace, monospace",
                  color: "#e5e7eb",
                  scrollbarWidth: "thin",
                  scrollbarColor: `${slide.accent}40 transparent`,
                }}
              >
                <code>{slide.brief.snippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ReelStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-red-500/15 bg-black/40 p-3">
      <div className="text-[9px] tracking-[0.2em] text-red-300/60 mb-1">{label}</div>
      <div
        style={{
          fontFamily: "ui-monospace, monospace",
          letterSpacing: "-0.02em",
          fontSize: 18,
          color: accent ?? "#fee2e2",
        }}
      >
        {value}
      </div>
    </div>
  );
}
