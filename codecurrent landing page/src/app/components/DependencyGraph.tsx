import { motion } from "motion/react";

const nodes = [
  { id: "core", x: 50, y: 50, r: 22, label: "core", primary: true },
  { id: "ui", x: 22, y: 28, r: 14, label: "ui" },
  { id: "api", x: 78, y: 30, r: 14, label: "api" },
  { id: "auth", x: 18, y: 70, r: 12, label: "auth" },
  { id: "db", x: 80, y: 72, r: 14, label: "db" },
  { id: "utils", x: 50, y: 88, r: 10, label: "utils" },
  { id: "cli", x: 50, y: 12, r: 10, label: "cli" },
];

const edges = [
  ["core", "ui"], ["core", "api"], ["core", "auth"], ["core", "db"], ["core", "cli"],
  ["api", "db"], ["ui", "auth"], ["utils", "core"], ["api", "auth"],
];

export function DependencyGraph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`w-full h-full ${className}`}>
      <defs>
        <radialGradient id="dgCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffb09a" />
          <stop offset="60%" stopColor="#ff3a4a" />
          <stop offset="100%" stopColor="#7a0010" />
        </radialGradient>
        <radialGradient id="dgNode" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff8a8a" />
          <stop offset="100%" stopColor="#a00020" />
        </radialGradient>
        <filter id="dgGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {edges.map(([a, b], i) => {
        const na = nodes.find(n => n.id === a)!;
        const nb = nodes.find(n => n.id === b)!;
        return (
          <g key={i}>
            <line x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke="rgba(239,68,68,0.25)" strokeWidth="0.3" />
            <motion.circle
              r="0.8"
              fill="#ff5a5a"
              animate={{ cx: [na.x, nb.x], cy: [na.y, nb.y], opacity: [0, 1, 0] }}
              transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }}
              filter="url(#dgGlow)"
            />
          </g>
        );
      })}

      {nodes.map((n, i) => (
        <g key={n.id}>
          <motion.circle
            cx={n.x}
            cy={n.y}
            r={n.r / 4}
            fill="rgba(239,68,68,0.1)"
            animate={{ r: [n.r / 4, n.r / 3, n.r / 4] }}
            transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
          />
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r / 6}
            fill={n.primary ? "url(#dgCore)" : "url(#dgNode)"}
            filter="url(#dgGlow)"
          />
          <text x={n.x} y={n.y + n.r / 6 + 3} textAnchor="middle" fill="rgba(255,200,200,0.7)" style={{ fontSize: 2.2, fontFamily: "ui-monospace, monospace" }}>
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
