import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function AmbientAudio() {
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    if (!on) {
      nodesRef.current?.stop();
      nodesRef.current = null;
      return;
    }
    const Ctx =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx: AudioContext = ctxRef.current ?? new Ctx();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") ctx.resume();

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    master.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.4);

    // low drone — two detuned sines through a lowpass
    const oscA = ctx.createOscillator();
    oscA.type = "sine";
    oscA.frequency.value = 55;
    const oscB = ctx.createOscillator();
    oscB.type = "sine";
    oscB.frequency.value = 82.5; // perfect 5th
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 320;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.35;
    oscA.connect(lp);
    oscB.connect(lp);
    lp.connect(droneGain);
    droneGain.connect(master);
    oscA.start();
    oscB.start();

    // slow LFO on drone gain for breathing
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain);
    lfoGain.connect(droneGain.gain);
    lfo.start();

    // soft tick on click anywhere
    function onClick() {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = 1800;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.04, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    window.addEventListener("click", onClick);

    nodesRef.current = {
      stop() {
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
          setTimeout(() => {
            oscA.stop();
            oscB.stop();
            lfo.stop();
            oscA.disconnect();
            oscB.disconnect();
            lfo.disconnect();
            lp.disconnect();
            droneGain.disconnect();
            master.disconnect();
          }, 500);
        } catch {}
        window.removeEventListener("click", onClick);
      },
    };
    return () => {
      nodesRef.current?.stop();
      nodesRef.current = null;
    };
  }, [on]);

  return (
    <button
      onClick={() => setOn(v => !v)}
      data-cursor="hover"
      title={on ? "Mute ambient" : "Enable ambient"}
      className={`fixed bottom-6 left-6 z-[55] w-10 h-10 rounded-full border backdrop-blur-xl flex items-center justify-center transition-all ${
        on
          ? "border-red-400/60 bg-red-500/15 text-red-100 shadow-[0_10px_30px_-8px_rgba(239,68,68,0.7)]"
          : "border-red-500/25 bg-black/60 text-red-100/60 hover:text-red-100 hover:bg-red-500/10"
      }`}
    >
      {on ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
    </button>
  );
}
