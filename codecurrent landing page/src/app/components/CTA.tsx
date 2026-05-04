import { motion } from "motion/react";
import { ArrowRight, Github } from "lucide-react";
import { RepoGraph3D } from "./RepoGraph3D";
import { CODECURRENT_GITHUB_URL, focusRepoInput } from "../navigation";

export function CTA() {
  return (
    <section id="get-started" className="py-32 px-6 relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-w-6xl mx-auto"
      >
        <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-red-500/40 to-red-900/40 blur-3xl" />
        <div className="relative rounded-[2.5rem] overflow-hidden border border-red-500/25 bg-gradient-to-br from-red-950/80 via-black to-black shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_50px_100px_-30px_rgba(239,68,68,0.5)]">
          {/* background graph */}
          <div className="absolute inset-0 opacity-50">
            <RepoGraph3D />
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,0.85)_70%)]" />
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-red-500/30 blur-[120px]" />

          <div className="relative px-8 md:px-16 py-20 text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-red-500/30 bg-red-500/10 text-red-300 text-[10px] tracking-[0.3em] mb-8"
              style={{ fontFamily: "ui-monospace, monospace" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              READY WHEN YOU ARE
            </motion.div>

            <h2
              style={{
                fontFamily: "ui-monospace, monospace",
                fontSize: "clamp(40px, 5.5vw, 84px)",
                lineHeight: 1.02,
                fontWeight: 500,
                letterSpacing: "-0.04em",
              }}
              className="text-white"
            >
              Analyze your<br />
              <span className="bg-gradient-to-br from-red-300 via-red-500 to-red-800 bg-clip-text text-transparent">first repo</span>
              {" "}
              <span className="italic font-light text-red-100/95" style={{ fontFamily: "Georgia, serif" }}>today.</span>
            </h2>

            <p className="mt-7 text-red-100/65 max-w-xl mx-auto text-[15px]">
              Free for open-source repositories. No login. Paste a URL and get a senior-engineer-grade report in under 60 seconds.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={focusRepoInput}
                className="group flex items-center gap-2 px-7 py-4 rounded-2xl bg-gradient-to-b from-red-500 to-red-700 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_15px_40px_-10px_rgba(239,68,68,0.9)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_20px_50px_-10px_rgba(239,68,68,1)] transition-all"
              >
                Analyze your first repo
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </button>
              <a
                href={CODECURRENT_GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-7 py-4 rounded-2xl border border-red-500/30 bg-black/40 backdrop-blur text-red-100 hover:bg-red-500/10 transition"
              >
                <Github className="w-4 h-4" />
                Star on GitHub
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
