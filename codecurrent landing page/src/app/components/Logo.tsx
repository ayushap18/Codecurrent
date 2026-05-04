export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" className="drop-shadow-[0_0_12px_rgba(239,68,68,0.6)]">
      <defs>
        <linearGradient id="cclg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff8a5f" />
          <stop offset="50%" stopColor="#ff3a4a" />
          <stop offset="100%" stopColor="#a00010" />
        </linearGradient>
        <radialGradient id="ccnode" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffb39a" />
          <stop offset="100%" stopColor="#cc1020" />
        </radialGradient>
      </defs>
      <g transform="translate(100,100)">
        <path d="M -40 -60 A 80 80 0 0 1 -40 60" stroke="url(#cclg)" strokeWidth="16" fill="none" strokeLinecap="round" />
        <path d="M -20 -50 A 60 60 0 0 1 -20 50" stroke="#ff5f5f" strokeWidth="12" fill="none" strokeLinecap="round" opacity="0.9" />
        <path d="M 0 -40 A 40 40 0 0 1 0 40" stroke="#ff8a8a" strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.8" />
        <circle cx="50" cy="-30" r="9" fill="url(#ccnode)" />
        <line x1="10" y1="-35" x2="42" y2="-35" stroke="#ff5f5f" strokeWidth="5" strokeLinecap="round" />
        <circle cx="65" cy="-50" r="6" fill="#ff8a8a" />
        <line x1="45" y1="-40" x2="60" y2="-48" stroke="#ff5f5f" strokeWidth="4" strokeLinecap="round" />
        <circle cx="70" cy="-10" r="7" fill="#ff8a8a" />
        <line x1="25" y1="-10" x2="63" y2="-10" stroke="#ff5f5f" strokeWidth="5" strokeLinecap="round" />
        <circle cx="55" cy="35" r="9" fill="url(#ccnode)" />
        <line x1="15" y1="35" x2="47" y2="35" stroke="#ff5f5f" strokeWidth="5" strokeLinecap="round" />
        <circle cx="72" cy="12" r="6" fill="#ff8a8a" />
        <line x1="50" y1="30" x2="68" y2="18" stroke="#ff5f5f" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
