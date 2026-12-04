import {useId} from 'react';

interface ReinoLogoProps {
  compact?: boolean;
  className?: string;
}

export function ReinoLogo({compact = false, className = ''}: ReinoLogoProps) {
  const uid = useId();
  const goldMain = `reino-gold-main-${uid}`;
  const goldEdge = `reino-gold-edge-${uid}`;

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Geometric brushed-gold split crown recreating the Reino Design emblem */}
      <svg
        width={compact ? 32 : 38}
        height={compact ? 22 : 26}
        viewBox="0 0 120 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_2px_10px_rgba(212,175,55,0.22)]"
      >
        <defs>
          <linearGradient id={goldMain} x1="12" y1="6" x2="108" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F3DC94" />
            <stop offset="38%" stopColor="#D4AF37" />
            <stop offset="72%" stopColor="#A68232" />
            <stop offset="100%" stopColor="#E8C872" />
          </linearGradient>
          <linearGradient id={goldEdge} x1="60" y1="4" x2="60" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F9E8B2" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#8B6B24" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        {/* Left Upper Center Peak */}
        <path
          d="M57.5 6L30.5 34.5L38.2 42.2L57.5 21.8V6Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
        {/* Right Upper Center Peak */}
        <path
          d="M62.5 6L89.5 34.5L81.8 42.2L62.5 21.8V6Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />

        {/* Left Outer Sharp Wing */}
        <path
          d="M8 17.5L37.5 47.5L30.2 54.5L14.8 36.2L8 17.5Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
        {/* Right Outer Sharp Wing */}
        <path
          d="M112 17.5L82.5 47.5L89.8 54.5L105.2 36.2L112 17.5Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />

        {/* Left Lower Stepped Base */}
        <path
          d="M57.5 34.5L38.5 55.2H26.4L17.2 42.8L22.5 67.5H43.2L57.5 52.2V34.5Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
        {/* Right Lower Stepped Base */}
        <path
          d="M62.5 34.5L81.5 55.2H93.6L102.8 42.8L97.5 67.5H76.8L62.5 52.2V34.5Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
      </svg>

      <div className="flex items-baseline gap-1.5 leading-none">
        <span className="font-semibold text-[18px] tracking-[-0.02em] reino-gold-text">
          Reino
        </span>
        <span
          className="font-semibold text-[11px] tracking-[0.28em] text-[#D4AF37]/90 uppercase"
          style={{fontFamily: 'var(--font-brand)'}}
        >
          IA
        </span>
      </div>
    </div>
  );
}
