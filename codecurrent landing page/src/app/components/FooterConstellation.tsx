import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  group: number;
  hue: number;
  initial: string;
};

const INITIALS = "ARSKLMTNPDOJVCBEUFGH".split("");
const HUES = [4, 12, 22, 36, 48];

export function FooterConstellation({ height = 320 }: { height?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);

    function resize() {
      const w = wrap.clientWidth;
      const h = height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const stars: Star[] = [];
    type BgStar = { x: number; y: number; r: number; tw: number; phase: number };
    const bgStars: BgStar[] = [];
    function seed() {
      stars.length = 0;
      bgStars.length = 0;
      const w = wrap.clientWidth;
      const count = Math.min(80, Math.floor(w / 16));
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.12,
          vy: (Math.random() - 0.5) * 0.08,
          r: 1 + Math.random() * 2.4,
          group: Math.floor(Math.random() * HUES.length),
          hue: HUES[Math.floor(Math.random() * HUES.length)],
          initial: INITIALS[Math.floor(Math.random() * INITIALS.length)],
        });
      }
      // background twinkling micro-stars
      const bgCount = Math.floor(w / 4);
      for (let i = 0; i < bgCount; i++) {
        bgStars.push({
          x: Math.random() * w,
          y: Math.random() * height,
          r: Math.random() * 0.9 + 0.2,
          tw: 0.4 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
    seed();

    function onMove(e: MouseEvent) {
      const r = wrap.getBoundingClientRect();
      mouse.current.x = e.clientX - r.left;
      mouse.current.y = e.clientY - r.top;
    }
    function onLeave() {
      mouse.current.x = -9999;
      mouse.current.y = -9999;
    }
    wrap.addEventListener("mousemove", onMove);
    wrap.addEventListener("mouseleave", onLeave);

    let raf = 0;
    let t0 = performance.now();
    function tick() {
      raf = requestAnimationFrame(tick);
      const w = wrap.clientWidth;
      const t = (performance.now() - t0) / 1000;
      ctx.clearRect(0, 0, w, height);

      // background twinkle layer
      for (const b of bgStars) {
        const a = 0.25 + 0.6 * Math.abs(Math.sin(t * b.tw + b.phase));
        ctx.fillStyle = `rgba(255, 220, 200, ${a * 0.6})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // drift
      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -10) s.x = w + 10;
        if (s.x > w + 10) s.x = -10;
        if (s.y < -10) s.y = height + 10;
        if (s.y > height + 10) s.y = -10;
      }

      // group lines (constellation per group, spike near cursor)
      const groups: Record<number, Star[]> = {};
      for (const s of stars) (groups[s.group] ||= []).push(s);

      for (const k in groups) {
        const arr = groups[k];
        for (let i = 0; i < arr.length; i++) {
          for (let j = i + 1; j < arr.length; j++) {
            const a = arr[i];
            const b = arr[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < 110) {
              const proximity =
                Math.max(
                  0,
                  1 - Math.hypot(mouse.current.x - (a.x + b.x) / 2, mouse.current.y - (a.y + b.y) / 2) / 220
                );
              const alpha = (1 - d / 110) * (0.15 + proximity * 0.55);
              ctx.strokeStyle = `hsla(${a.hue}, 80%, 65%, ${alpha})`;
              ctx.lineWidth = 0.6 + proximity * 0.6;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // stars
      for (const s of stars) {
        const proximity = Math.max(
          0,
          1 - Math.hypot(mouse.current.x - s.x, mouse.current.y - s.y) / 140
        );
        const r = s.r + proximity * 2.5;
        const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 4);
        grd.addColorStop(0, `hsla(${s.hue}, 90%, 70%, ${0.6 + proximity * 0.4})`);
        grd.addColorStop(1, `hsla(${s.hue}, 90%, 60%, 0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `hsla(${s.hue}, 100%, 88%, ${0.85 + proximity * 0.15})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();

        if (proximity > 0.65) {
          ctx.fillStyle = `rgba(255,230,210,${proximity})`;
          ctx.font = "8px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(s.initial, s.x, s.y - r - 7);
        }
      }
    }
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener("mousemove", onMove);
      wrap.removeEventListener("mouseleave", onLeave);
    };
  }, [height]);

  return (
    <div ref={wrapRef} className="relative w-full" style={{ height }}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#08020a] to-transparent" />
    </div>
  );
}
