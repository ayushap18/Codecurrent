import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Logo } from "./Logo";
import { CODECURRENT_GITHUB_URL, focusRepoInput, scrollToSection } from "../navigation";

const navLinks = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Demo", href: "#demo" },
  { label: "GitHub", href: CODECURRENT_GITHUB_URL, external: true },
] as const;

export function Nav() {
  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(1180px,calc(100%-2rem))]"
    >
      <div className="relative rounded-full border border-red-500/15 bg-black/50 backdrop-blur-2xl shadow-[0_8px_40px_-12px_rgba(239,68,68,0.4)]">
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-red-500/10 via-transparent to-orange-500/10 pointer-events-none" />
        <div className="relative px-5 py-2.5 flex items-center justify-between">
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("top");
            }}
            className="flex items-center gap-2.5"
          >
            <Logo size={28} />
            <span style={{ fontFamily: "ui-monospace, monospace", letterSpacing: "0.18em", fontSize: 13 }} className="text-red-50">
              CODECURRENT
            </span>
          </a>
          <div className="hidden md:flex items-center gap-1 text-sm">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(event) => {
                  if (item.external) return;
                  event.preventDefault();
                  scrollToSection(item.href.slice(1));
                }}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer" : undefined}
                className="px-3.5 py-1.5 rounded-full text-red-100/60 hover:text-red-100 hover:bg-red-500/10 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={focusRepoInput}
            className="group flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-b from-red-500 to-red-700 text-white text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_24px_-8px_rgba(239,68,68,0.8)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_32px_-6px_rgba(239,68,68,1)] transition-all"
          >
            Analyze Repo
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
          </button>
        </div>
      </div>
    </motion.nav>
  );
}
