import { Logo } from "./Logo";
import { FooterConstellation } from "./FooterConstellation";
import {
  CODECURRENT_CHANGELOG_URL,
  CODECURRENT_CONTACT_URL,
  CODECURRENT_DOCS_URL,
  CODECURRENT_GITHUB_URL,
  CODECURRENT_PRIVACY_URL,
  CODECURRENT_ROADMAP_URL,
  CODECURRENT_SECURITY_URL,
  CODECURRENT_TERMS_URL,
  scrollToSection,
} from "../navigation";

const cols = [
  {
    t: "Product",
    links: [
      { label: "Architecture graph", href: "#product" },
      { label: "Dependency intelligence", href: "#product" },
      { label: "Risk signals", href: "#product" },
      { label: "AI repo brief", href: "#reel" },
      { label: "Pricing", href: "#get-started" },
    ],
  },
  {
    t: "Resources",
    links: [
      { label: "Documentation", href: CODECURRENT_DOCS_URL, external: true },
      { label: "Sample reports", href: "#demo" },
      { label: "Changelog", href: CODECURRENT_CHANGELOG_URL, external: true },
      { label: "Blog", href: CODECURRENT_DOCS_URL, external: true },
      { label: "Integrations", href: CODECURRENT_DOCS_URL, external: true },
    ],
  },
  {
    t: "Project",
    links: [
      { label: "About", href: "#top" },
      { label: "GitHub", href: CODECURRENT_GITHUB_URL, external: true },
      { label: "Roadmap", href: CODECURRENT_ROADMAP_URL, external: true },
      { label: "Contact", href: CODECURRENT_CONTACT_URL, external: true },
      { label: "Privacy", href: CODECURRENT_PRIVACY_URL, external: true },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative border-t border-red-500/15 mt-20">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-px bg-gradient-to-r from-transparent via-red-500/60 to-transparent" />
      {/* contributor constellation */}
      <div className="relative">
        <FooterConstellation height={260} />
        <div className="absolute top-6 left-1/2 -translate-x-1/2 text-center pointer-events-none">
          <div className="text-[10px] tracking-[0.4em] text-red-300/60">
            BUILT BY A CONSTELLATION OF CONTRIBUTORS
          </div>
          <div className="mt-1 text-[11px] text-red-100/40">hover to connect them</div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10">
          <div>
            <div className="flex items-center gap-2.5">
              <Logo size={32} />
              <span style={{ fontFamily: "ui-monospace, monospace", letterSpacing: "0.18em", fontSize: 14 }} className="text-red-50">
                CODECURRENT
              </span>
            </div>
            <p className="mt-5 text-red-100/50 text-sm max-w-xs leading-relaxed">
              Open-source architecture intelligence. Understand any GitHub repo in minutes.
            </p>
            <div className="mt-6 flex items-center gap-2 text-[11px] text-red-100/40">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />
              All systems operational
            </div>
          </div>
          {cols.map(c => (
            <div key={c.t}>
              <div className="text-[10px] tracking-[0.3em] text-red-300/60 mb-4" style={{ fontFamily: "ui-monospace, monospace" }}>
                {c.t.toUpperCase()}
              </div>
              <ul className="space-y-2.5">
                {c.links.map(l => (
                  <li key={l.label}>
                    <a
                      className="text-sm text-red-100/60 hover:text-red-200 transition"
                      href={l.href}
                      onClick={(event) => {
                        if (l.external) return;
                        event.preventDefault();
                        scrollToSection(l.href.slice(1));
                      }}
                      target={l.external ? "_blank" : undefined}
                      rel={l.external ? "noreferrer" : undefined}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-red-500/10 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-red-100/40">
          <div>© 2026 Codecurrent · Built for engineers, by engineers.</div>
          <div className="flex gap-5">
            <a className="hover:text-red-300 transition" href={CODECURRENT_TERMS_URL} target="_blank" rel="noreferrer">Terms</a>
            <a className="hover:text-red-300 transition" href={CODECURRENT_PRIVACY_URL} target="_blank" rel="noreferrer">Privacy</a>
            <a className="hover:text-red-300 transition" href={CODECURRENT_SECURITY_URL} target="_blank" rel="noreferrer">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
