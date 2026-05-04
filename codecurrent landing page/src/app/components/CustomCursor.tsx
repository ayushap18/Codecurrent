import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);
  const state = useRef({ x: -100, y: -100, rx: -100, ry: -100, hover: 0 });

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.body.style.cursor = "none";

    const trail: { x: number; y: number; t: number }[] = [];
    const canvas = trailRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    function resize() {
      canvas.width = window.innerWidth * window.devicePixelRatio;
      canvas.height = window.innerHeight * window.devicePixelRatio;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    resize();
    window.addEventListener("resize", resize);

    function onMove(e: MouseEvent) {
      state.current.x = e.clientX;
      state.current.y = e.clientY;
      const target = e.target as HTMLElement | null;
      const interactive =
        !!target?.closest("a, button, input, textarea, [data-cursor='hover']");
      state.current.hover = interactive ? 1 : 0;
      trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (trail.length > 24) trail.shift();
    }
    window.addEventListener("mousemove", onMove);

    let raf = 0;
    function tick() {
      raf = requestAnimationFrame(tick);
      const s = state.current;
      s.rx += (s.x - s.rx) * 0.18;
      s.ry += (s.y - s.ry) * 0.18;
      const ring = ringRef.current;
      const dot = dotRef.current;
      if (!ring || !dot) return;
      const scale = 1 + s.hover * 0.6;
      ring.style.transform = `translate(${s.rx - 14}px, ${s.ry - 14}px) scale(${scale})`;
      dot.style.transform = `translate(${s.x - 2}px, ${s.y - 2}px)`;

      // ember trail
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const now = performance.now();
      for (let i = 0; i < trail.length; i++) {
        const p = trail[i];
        const age = (now - p.t) / 600;
        if (age > 1) continue;
        const alpha = (1 - age) * 0.45;
        const r = (1 - age) * 6 + 1;
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
        grd.addColorStop(0, `rgba(255,140,80,${alpha})`);
        grd.addColorStop(1, "rgba(255,80,40,0)");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", resize);
      document.body.style.cursor = "";
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <canvas
        ref={trailRef}
        className="fixed inset-0 z-[58] pointer-events-none"
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 z-[59] pointer-events-none w-7 h-7 rounded-full border border-red-400/80 shadow-[0_0_12px_rgba(239,68,68,0.7),inset_0_0_8px_rgba(239,68,68,0.3)] transition-[scale] duration-150 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[59] pointer-events-none w-1 h-1 rounded-full bg-red-300 shadow-[0_0_6px_rgba(255,200,180,1)] will-change-transform"
      />
    </>
  );
}
