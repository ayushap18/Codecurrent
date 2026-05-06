import { motion, useMotionValue, useTransform, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Github, Activity, Eye, KeyRound, Search, Shield, X } from "lucide-react";
import { RepoGraph3D } from "./RepoGraph3D";
import {
  buildMainAppAnalysisUrl,
  parseRepoSlug,
  repoLikelyExists,
  scrollToSection,
} from "../navigation";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [repoUrl, setRepoUrl] = useState("https://github.com/vercel/next.js");
  const [authMethod, setAuthMethod] = useState<"none" | "pat" | "github_app">("none");
  const [token, setToken] = useState("");
  const [appId, setAppId] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [pingKey, setPingKey] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  async function analyze() {
    if (analyzing) return;
    const repoSlug = parseRepoSlug(repoUrl);
    if (!repoSlug) {
      setLogs(["✗ enter a valid GitHub repository (owner/repo)"]);
      return;
    }
    if (authMethod === "pat" && !token.trim()) {
      setLogs(["✗ paste a Personal Access Token or switch to No Auth"]);
      return;
    }
    if (authMethod === "github_app") {
      if (!appId.trim()) {
        setLogs(["✗ enter the GitHub App ID"]);
        return;
      }
      if (!privateKey.trim()) {
        setLogs(["✗ set the GitHub App private key"]);
        return;
      }
    }

    setAnalyzing(true);
    setPingKey(k => k + 1);
    window.dispatchEvent(new CustomEvent("codecurrent:sonarPing"));
    window.dispatchEvent(new CustomEvent("codecurrent:setRepo", { detail: repoSlug }));
    setLogs([authMethod === "github_app" ? `→ preparing GitHub App launch for ${repoSlug}…` : `→ validating ${repoSlug} on GitHub…`]);

    try {
      if (authMethod !== "github_app") {
        const exists = await repoLikelyExists(repoSlug, authMethod === "pat" ? token.trim() : undefined);
        if (!exists) {
          setLogs([`✗ repository not found: ${repoSlug}`]);
          setAnalyzing(false);
          return;
        }
      }
      const launchId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      sessionStorage.setItem(
        `codecurrent.launchAuth:${launchId}`,
        JSON.stringify({
          authMethod,
          token: authMethod === "pat" ? token : "",
          appId: authMethod === "github_app" ? appId : "",
          privateKey: authMethod === "github_app" ? privateKey : "",
        })
      );
      setLogs(prev => [...prev, "→ opening Codecurrent analyzer…"]);
      window.location.assign(buildMainAppAnalysisUrl(repoSlug, launchId));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to validate repository";
      setLogs([`✗ ${message}`]);
      setAnalyzing(false);
    }
  }

  function changeAuthMethod(method: "none" | "pat" | "github_app") {
    setAuthMethod(method);
    if (method !== "pat") setToken("");
    if (method !== "github_app") {
      setAppId("");
      setPrivateKey("");
    }
    setLogs([]);
  }

  function loadDemoRepo() {
    setRepoUrl("vercel/next.js");
    setAuthMethod("none");
    setToken("");
    setAppId("");
    setPrivateKey("");
    setLogs(["Demo repo loaded. Press Analyze GitHub Repo to fetch the live report."]);
    window.dispatchEvent(new CustomEvent("codecurrent:setRepo", { detail: "vercel/next.js" }));
  }

  // syntax-split URL into protocol/host/owner/repo
  function parseSegments(u: string) {
    const m = u.match(/^(https?:\/\/)?(github\.com\/?)?([^/]+)?(\/[^/?#]+)?(.*)?$/i);
    return {
      protocol: m?.[1] ?? "",
      host: m?.[2] ?? "",
      owner: m?.[3] ?? "",
      repo: m?.[4] ?? "",
      rest: m?.[5] ?? "",
    };
  }
  const seg = parseSegments(repoUrl);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 20 });
  const sy = useSpring(my, { stiffness: 80, damping: 20 });
  const rotX = useTransform(sy, [-0.5, 0.5], [10, -10]);
  const rotY = useTransform(sx, [-0.5, 0.5], [-15, 15]);

  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0]);
  const heroY = useTransform(scrollY, [0, 600], [0, 120]);

  function onMove(e: React.MouseEvent) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  useEffect(() => {
    function handleFocusRepoInput() {
      scrollToSection("top");
      inputRef.current?.focus();
    }

    window.addEventListener("codecurrent:focusRepoInput", handleFocusRepoInput);
    return () => {
      window.removeEventListener("codecurrent:focusRepoInput", handleFocusRepoInput);
    };
  }, []);

  return (
    <section id="top" ref={ref} onMouseMove={onMove} className="relative pt-36 pb-32 px-6 overflow-hidden">
      {/* hero gradients — the city is rendered as a fixed layer in frontpage.tsx */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#08020a] via-[#08020a]/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#08020a] via-[#08020a]/70 to-transparent" />
        <div className="absolute left-0 top-1/3 w-[55%] h-[60%] bg-[radial-gradient(ellipse_at_center,rgba(255,60,60,0.18),transparent_70%)] blur-2xl" />
      </div>
      <motion.div style={{ opacity: heroOpacity, y: heroY }} className="relative max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-16 items-center">
          {/* Left */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full border border-red-500/25 bg-gradient-to-r from-red-500/15 via-red-500/5 to-transparent backdrop-blur-md"
            >
              <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] tracking-[0.2em]">NEW</span>
              <span className="text-red-100/80 text-xs tracking-wider">v2 ARCHITECTURE INTELLIGENCE ENGINE</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.9 }}
              style={{
                fontFamily: "ui-monospace, 'SF Mono', monospace",
                fontSize: "clamp(44px, 6.2vw, 92px)",
                lineHeight: 0.98,
                fontWeight: 500,
                letterSpacing: "-0.045em",
              }}
              className="mt-6 text-white"
            >
              Understand any{" "}
              <span className="relative inline-block">
                <span className="bg-gradient-to-br from-red-300 via-red-500 to-red-800 bg-clip-text text-transparent">
                  open-source
                </span>
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 1, duration: 0.8 }}
                  className="absolute -bottom-1 left-0 right-0 h-[3px] bg-gradient-to-r from-red-500 to-orange-400 origin-left rounded-full shadow-[0_0_20px_rgba(239,68,68,0.8)]"
                />
              </span>
              <br />
              repo in{" "}
              <span className="italic font-light text-red-100/95" style={{ fontFamily: "Georgia, serif" }}>
                minutes.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
              className="mt-7 text-red-100/55 max-w-xl leading-relaxed text-[15px]"
            >
              Codecurrent maps architecture, dependencies, ownership, and risk
              signals across GitHub repositories — so engineers can navigate
              unfamiliar codebases with confidence.
            </motion.p>

            {/* repo input */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-9 max-w-xl"
            >
              <div className="group relative rounded-3xl border border-red-500/25 bg-gradient-to-br from-red-950/45 via-black/72 to-red-950/25 p-3 shadow-[0_24px_80px_-24px_rgba(239,68,68,0.75)] backdrop-blur-2xl">
                <div className="rounded-2xl border border-red-100/15 bg-black/70 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Github className="h-4 w-4 text-red-300/70" />
                    <div
                      className="relative flex-1 cursor-text"
                      onClick={() => inputRef.current?.focus()}
                      style={{ fontFamily: "ui-monospace, monospace" }}
                    >
                      <div className="absolute inset-0 flex items-center pointer-events-none text-sm whitespace-pre overflow-hidden">
                        <span className="text-red-100/35">{seg.protocol}</span>
                        <span className="text-red-100/35">{seg.host}</span>
                        <span className="text-red-100/95">{seg.owner}</span>
                        <span className="text-red-300">{seg.repo}</span>
                        <span className="text-red-100/35">{seg.rest}</span>
                      </div>
                      <input
                        ref={inputRef}
                        value={repoUrl}
                        onChange={(e) => setRepoUrl(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") analyze(); }}
                        className="relative w-full bg-transparent outline-none text-transparent caret-red-300 placeholder:text-red-100/30 text-sm"
                        style={{ fontFamily: "ui-monospace, monospace" }}
                        placeholder="https://github.com/owner/repo"
                        data-cursor="hover"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button
                    onClick={analyze}
                    disabled={analyzing || !repoUrl}
                    data-cursor="hover"
                    className="group/btn relative flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff4f63] to-[#ff7848] px-4 text-sm font-semibold text-black shadow-[0_14px_34px_-16px_rgba(255,80,70,1)] transition hover:brightness-110 disabled:opacity-70"
                    style={{ fontFamily: "ui-monospace, monospace" }}
                  >
                    {analyzing ? (
                      <>
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-black/30 border-t-black animate-spin" />
                        Scanning...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        Analyze GitHub Repo
                      </>
                    )}
                  </button>
                  <button
                    onClick={loadDemoRepo}
                    type="button"
                    data-cursor="hover"
                    className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-red-100/15 bg-red-100/5 px-4 text-sm font-semibold text-red-50 transition hover:border-red-300/40 hover:bg-red-100/10"
                    style={{ fontFamily: "ui-monospace, monospace" }}
                  >
                    <Eye className="w-4 h-4" />
                    View Demo Report
                  </button>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <select
                    value={authMethod}
                    onChange={(e) => changeAuthMethod(e.target.value as "none" | "pat" | "github_app")}
                    className="min-h-11 rounded-xl border border-red-100/15 bg-black/70 px-3 text-sm text-red-50 outline-none transition focus:border-red-300/60"
                    style={{ fontFamily: "ui-monospace, monospace" }}
                    aria-label="Authentication Method"
                  >
                    <option value="none">No Auth / continue public</option>
                    <option value="pat">Token (PAT)</option>
                    <option value="github_app">GitHub App</option>
                  </select>
                  {authMethod === "pat" && (
                    <input
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") analyze(); }}
                      type="password"
                      aria-label="GitHub Token"
                      placeholder="Paste a new GitHub token"
                      className="min-h-11 rounded-xl border border-red-100/15 bg-black/70 px-3 text-sm text-red-50 outline-none transition placeholder:text-red-100/30 focus:border-red-300/60"
                      style={{ fontFamily: "ui-monospace, monospace" }}
                    />
                  )}
                  {authMethod === "github_app" && (
                    <div className="grid gap-3 sm:grid-cols-[110px_minmax(0,1fr)]">
                      <input
                        value={appId}
                        onChange={(e) => setAppId(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") analyze(); }}
                        aria-label="App ID"
                        placeholder="App ID"
                        className="min-h-11 rounded-xl border border-red-100/15 bg-black/70 px-3 text-sm text-red-50 outline-none transition placeholder:text-red-100/30 focus:border-red-300/60"
                        style={{ fontFamily: "ui-monospace, monospace" }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowKeyModal(true)}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-100/15 bg-black/70 px-3 text-sm text-red-50 transition hover:border-red-300/40"
                        style={{ fontFamily: "ui-monospace, monospace" }}
                      >
                        {privateKey ? <KeyRound className="w-4 h-4 text-emerald-300" /> : <Shield className="w-4 h-4 text-red-300" />}
                        {privateKey ? "Private key set" : "Set GitHub App key"}
                      </button>
                    </div>
                  )}
                </div>
                {/* sonar ping overlay */}
                {pingKey > 0 && (
                  <motion.div
                    key={pingKey}
                    initial={{ scale: 0.6, opacity: 0.7 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{ duration: 1.4, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-red-400/60"
                  />
                )}
              </div>
              {/* analyze terminal log */}
              {logs.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 rounded-xl border border-red-500/15 bg-black/60 backdrop-blur-xl p-3"
                  style={{ fontFamily: "ui-monospace, monospace" }}
                >
                  {logs.map((l, i) => (
                    <div key={i} className={`text-[11px] ${l.startsWith("✓") ? "text-emerald-300" : "text-red-200/80"}`}>
                      {l}
                    </div>
                  ))}
                </motion.div>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-red-100/40">
                <button type="button" onClick={() => scrollToSection("demo")} className="hover:text-red-300 transition flex items-center gap-1.5">
                  Browse report reel <ArrowRight className="w-3 h-3" />
                </button>
                <span className="w-1 h-1 rounded-full bg-red-500/40" />
                <span>No auth required for public repos</span>
              </div>
            </motion.div>

            {/* trust strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.95 }}
              className="mt-12 flex items-center gap-6 text-xs text-red-100/40 tracking-widest"
            >
              <span>TRUSTED BY ENGINEERS AT</span>
              <div className="flex items-center gap-5 text-red-100/60">
                {["VERCEL", "LINEAR", "SUPABASE", "RAYCAST", "STRIPE"].map(b => (
                  <span key={b} style={{ fontFamily: "ui-monospace, monospace" }}>{b}</span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right - 3D dashboard */}
          <motion.div
            style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 1400, transformStyle: "preserve-3d" }}
            className="relative h-[620px] hidden lg:block"
          >
            {/* main console */}
            <motion.div
              initial={{ opacity: 0, y: 60, rotateX: 25 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: 0.4, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              style={{ transform: "translateZ(0px)" }}
              className="absolute inset-0 rounded-3xl overflow-hidden"
            >
              <div className="absolute inset-0 rounded-3xl border border-red-500/20 bg-gradient-to-br from-red-950/50 via-black/80 to-black/90 backdrop-blur-2xl shadow-[0_50px_100px_-30px_rgba(239,68,68,0.4),inset_0_1px_0_rgba(255,255,255,0.05)]" />

              <div className="relative p-6 h-full flex flex-col gap-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      {["#ff5f5f", "#ffb05f", "#5fcf6f"].map(c => (
                        <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c, boxShadow: `0 0 6px ${c}` }} />
                      ))}
                    </div>
                    <span className="ml-2 text-xs text-red-100/50" style={{ fontFamily: "ui-monospace, monospace" }}>
                      report · vercel/next.js
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-300/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE
                  </div>
                </div>

                {/* Top row */}
                <div className="grid grid-cols-5 gap-3">
                  <div className="col-span-2 p-4 rounded-2xl border border-red-500/15 bg-gradient-to-br from-red-950/40 to-black/40 flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="text-[10px] tracking-[0.2em] text-red-300/60">REPO HEALTH</div>
                      {/* Sparkline */}
                      <svg width="40" height="16" viewBox="0 0 40 16" className="overflow-visible">
                        <motion.path
                          d="M0,12 L8,9 L16,13 L24,5 L32,8 L40,2"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="1.5"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 2, ease: "easeOut" }}
                        />
                        <motion.circle 
                          cx="40" cy="2" r="2" fill="#ef4444" 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 1, 0.5, 1] }}
                          transition={{ delay: 2, duration: 1.5, repeat: Infinity }}
                        />
                      </svg>
                    </div>
                    <div className="flex items-center gap-4 mt-3">
                      {/* Circular Gauge */}
                      <div className="relative w-14 h-14 flex-shrink-0">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="15.915" fill="none" stroke="rgba(239,68,68,0.15)" strokeWidth="2.5" />
                          <motion.circle
                            cx="18" cy="18" r="15.915" fill="none" stroke="url(#health-grad)" strokeWidth="2.5"
                            strokeDasharray="100 100"
                            initial={{ strokeDashoffset: 100 }}
                            animate={{ strokeDashoffset: 14 }}
                            transition={{ duration: 1.8, ease: "easeOut" }}
                            strokeLinecap="round"
                          />
                          <defs>
                            <linearGradient id="health-grad" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#fca5a5" />
                              <stop offset="100%" stopColor="#dc2626" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span style={{ fontSize: 20, fontWeight: 500, fontFamily: "ui-monospace, monospace", letterSpacing: "-0.04em" }} className="bg-gradient-to-br from-red-200 to-red-600 bg-clip-text text-transparent mt-0.5">
                            86
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-red-100/50 leading-tight">Strong modularity</div>
                        <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1 font-mono">
                          <span className="text-[8px]">▲</span> +4 THIS WEEK
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-3 p-4 rounded-2xl border border-red-500/15 bg-gradient-to-br from-red-950/40 to-black/40">
                    <div className="text-[10px] tracking-[0.2em] text-red-300/60 mb-3">CONTRIBUTOR ACTIVITY</div>
                    <div className="space-y-2">
                      {[
                        { n: "core", v: "62k", c: "active", w: "85%" },
                        { n: "vanguard", v: "24%", c: "active", w: "45%" },
                        { n: "docs", v: "18%", c: "stable", w: "25%" },
                      ].map(c => (
                        <div key={c.n} className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-red-100/80" style={{ fontFamily: "ui-monospace, monospace" }}>{c.n}</span>
                            <span className="text-red-100/40 font-mono text-[9px]">{c.v}</span>
                          </div>
                          {/* Activity Bar */}
                          <div className="w-full h-1 bg-red-950/30 rounded-full overflow-hidden border border-red-500/10">
                            <motion.div
                              className="h-full bg-gradient-to-r from-red-800 to-red-400 rounded-full relative"
                              initial={{ width: 0 }}
                              animate={{ width: c.w }}
                              transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live 3D Architecture map with HUD */}
                <div className="relative flex-1 rounded-2xl border border-red-500/15 bg-black overflow-hidden group">
                  {/* Radial Fade Grid */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.1)_0%,transparent_70%)] pointer-events-none z-0" />
                  <div 
                    className="absolute inset-0 opacity-[0.03] pointer-events-none z-0" 
                    style={{ backgroundImage: `linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)`, backgroundSize: '24px 24px' }} 
                  />

                  {/* Corner Brackets */}
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-red-500/40 z-10" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-red-500/40 z-10" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-red-500/40 z-10" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-red-500/40 z-10" />
                  
                  {/* Animated Scan Sweep */}
                  <motion.div 
                    className="absolute left-0 right-0 h-32 bg-gradient-to-b from-transparent via-red-500/10 to-red-500/5 border-b border-red-500/20 pointer-events-none z-10"
                    animate={{ y: ["-100%", "400%"] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  />

                  {/* Top-bar Telemetry */}
                  <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] tracking-[0.2em] text-red-300/80 bg-red-950/40 border border-red-500/20 px-2 py-1 rounded backdrop-blur-md">MAP · 3D</span>
                      <span className="flex items-center gap-1.5 text-[9px] text-emerald-300/90 bg-emerald-950/40 border border-emerald-500/20 px-2 py-1 rounded backdrop-blur-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#34d399]" />
                        LIVE
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[9px] text-red-100/60 font-mono bg-red-950/40 border border-red-500/20 px-3 py-1 rounded backdrop-blur-md">
                      <span>NODES: 12</span>
                      <span className="text-red-500/40">|</span>
                      <span>EDGES: 20</span>
                      <span className="text-red-500/40">|</span>
                      <span className="text-emerald-400">FPS: 60</span>
                    </div>
                  </div>

                  {/* Coordinate Ticks */}
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col gap-6 px-1 opacity-30 z-10 pointer-events-none">
                    <div className="w-1 h-[1px] bg-red-300" /><div className="w-2 h-[1px] bg-red-300" /><div className="w-1 h-[1px] bg-red-300" />
                  </div>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col gap-6 px-1 opacity-30 z-10 pointer-events-none items-end">
                    <div className="w-1 h-[1px] bg-red-300" /><div className="w-2 h-[1px] bg-red-300" /><div className="w-1 h-[1px] bg-red-300" />
                  </div>

                  {/* 3D Map */}
                  <div className="absolute inset-0 z-0">
                    <RepoGraph3D />
                  </div>

                  {/* Bottom Legend */}
                  <div className="absolute bottom-4 left-0 right-0 z-10 flex items-center justify-center gap-6 text-[9px] tracking-widest text-red-100/60">
                    <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#ff3a4a] shadow-[0_0_6px_#ff3a4a]" /> PRIMARY</div>
                    <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#ffb05f] shadow-[0_0_6px_#ffb05f]" /> SECONDARY</div>
                    <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#ff5f8f] shadow-[0_0_6px_#ff5f8f]" /> TERTIARY</div>
                  </div>
                </div>

                {/* Bottom row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-2xl border border-red-500/15 bg-gradient-to-br from-red-950/40 to-black/40">
                    <div className="text-[10px] tracking-[0.2em] text-red-300/60 mb-2.5">KEY DEPENDENCIES</div>
                    <div className="space-y-2">
                      {[
                        { n: "react", w: "90%", c: "#ef4444" },
                        { n: "next", w: "75%", c: "#ef4444" },
                        { n: "swc", w: "40%", c: "#f97316" },
                      ].map(d => (
                        <div key={d.n} className="flex items-center gap-3 text-[11px]">
                          <span className="text-red-100/75 w-9 shrink-0" style={{ fontFamily: "ui-monospace, monospace" }}>{d.n}</span>
                          <div className="flex-1 h-1 bg-red-950/30 rounded-full overflow-hidden border border-red-500/10">
                            <motion.div 
                              className="h-full rounded-full" 
                              style={{ backgroundColor: d.c }}
                              initial={{ width: 0 }}
                              animate={{ width: d.w }}
                              transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl border border-red-500/15 bg-gradient-to-br from-red-950/40 to-black/40">
                    <div className="text-[10px] tracking-[0.2em] text-red-300/60 mb-2.5">RISK SIGNALS</div>
                    <div className="space-y-2">
                      {[
                        { n: "High-churn packages", s: "watch", c: "#f97316" },
                        { n: "Large test surface", s: "ok", c: "#10b981" },
                        { n: "Config sprawl", s: "watch", c: "#f97316" },
                      ].map(r => (
                        <div key={r.n} className="flex items-center justify-between text-[11px] py-0.5">
                          <span className="text-red-100/75">{r.n}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-red-100/40 uppercase tracking-wider">{r.s}</span>
                            <span 
                              className="w-1.5 h-1.5 rounded-full" 
                              style={{ backgroundColor: r.c, boxShadow: `0 0 6px ${r.c}` }} 
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* single tasteful activity pulse — sits clear of the dashboard */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.8 }}
              style={{ transform: "translateZ(40px)" }}
              className="absolute -left-4 -bottom-4 px-3 py-2 rounded-xl border border-red-500/25 bg-black/70 backdrop-blur-xl flex items-center gap-2"
            >
              <Activity className="w-3.5 h-3.5 text-red-400" />
              <span className="text-[10px] text-red-100/60" style={{ fontFamily: "ui-monospace, monospace" }}>
                analyzing 1,284 files…
              </span>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
      {showKeyModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm" onClick={() => setShowKeyModal(false)}>
          <div className="w-full max-w-2xl rounded-2xl border border-red-500/25 bg-[#10060a] shadow-[0_24px_80px_rgba(0,0,0,0.55)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-red-500/15 px-5 py-4">
              <div className="flex items-center gap-2 text-sm text-red-50" style={{ fontFamily: "ui-monospace, monospace" }}>
                <KeyRound className="h-4 w-4 text-red-300" />
                GitHub App Private Key
              </div>
              <button type="button" onClick={() => setShowKeyModal(false)} className="rounded-lg p-1 text-red-100/50 hover:bg-red-100/10 hover:text-red-50">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <p className="text-sm leading-relaxed text-red-100/55">
                Paste the private key from your GitHub App. It is stored only in this browser tab for the handoff into the analyzer.
              </p>
              <textarea
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                rows={9}
                placeholder={"-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"}
                className="w-full rounded-xl border border-red-100/15 bg-black/60 p-3 text-sm text-red-50 outline-none placeholder:text-red-100/25 focus:border-red-300/60"
                style={{ fontFamily: "ui-monospace, monospace" }}
              />
              <div className="flex justify-between gap-3">
                <button type="button" onClick={() => setPrivateKey("")} className="rounded-xl border border-red-100/15 px-4 py-2 text-sm text-red-100/70 hover:bg-red-100/10">
                  Clear Key
                </button>
                <button type="button" onClick={() => setShowKeyModal(false)} className="rounded-xl bg-gradient-to-r from-[#ff4f63] to-[#ff7848] px-5 py-2 text-sm font-semibold text-black">
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
