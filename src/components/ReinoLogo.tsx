import {useId} from 'react';

interface ReinoLogoProps {
  compact?: boolean;
  stacked?: boolean;
  className?: string;
}

export function ReinoLogo({
  compact = false,
  stacked = false,
  className = '',
}: ReinoLogoProps) {
  const uid = useId();
  const goldMain = `reino-gold-main-${uid}`;
  const goldHighlight = `reino-gold-highlight-${uid}`;
  const goldEdge = `reino-gold-edge-${uid}`;

  const crownWidth = stacked ? 38 : compact ? 24 : 30;
  const crownHeight = stacked ? 24 : compact ? 15 : 19;

  return (
    <div
      className={`inline-flex flex-col items-center justify-center select-none ${
        stacked ? 'gap-1.5' : compact ? 'gap-[3px]' : 'gap-1'
      } ${className}`}
    >
      {/* Discreet brushed metallic gold geometric crown centered above wordmark */}
      <svg
        width={crownWidth}
        height={crownHeight}
        viewBox="0 0 120 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_1px_4px_rgba(199,166,83,0.18)]"
      >
        <defs>
          <linearGradient
            id={goldMain}
            x1="12"
            y1="6"
            x2="108"
            y2="70"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#E6CE8A" />
            <stop offset="45%" stopColor="#C7A653" />
            <stop offset="80%" stopColor="#9B7D35" />
            <stop offset="100%" stopColor="#D9BC6E" />
          </linearGradient>
          <linearGradient
            id={goldHighlight}
            x1="60"
            y1="6"
            x2="60"
            y2="46"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F0DFA8" />
            <stop offset="100%" stopColor="#C7A653" />
          </linearGradient>
          <linearGradient
            id={goldEdge}
            x1="60"
            y1="4"
            x2="60"
            y2="74"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F4E5B8" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#7C6120" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        <path
          d="M57.5 6L30.5 34.5L38.2 42.2L57.5 21.8V6Z"
          fill={`url(#${goldHighlight})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
        <path
          d="M62.5 6L89.5 34.5L81.8 42.2L62.5 21.8V6Z"
          fill={`url(#${goldHighlight})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
        <path
          d="M8 17.5L37.5 47.5L30.2 54.5L14.8 36.2L8 17.5Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
        <path
          d="M112 17.5L82.5 47.5L89.8 54.5L105.2 36.2L112 17.5Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
        <path
          d="M57.5 34.5L38.5 55.2H26.4L17.2 42.8L22.5 67.5H43.2L57.5 52.2V34.5Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
        <path
          d="M62.5 34.5L81.5 55.2H93.6L102.8 42.8L97.5 67.5H76.8L62.5 52.2V34.5Z"
          fill={`url(#${goldMain})`}
          stroke={`url(#${goldEdge})`}
          strokeWidth="0.9"
          strokeLinejoin="miter"
        />
      </svg>

      <span
        style={{fontFamily: 'var(--font-brand)'}}
        className={`leading-none font-semibold text-white uppercase whitespace-nowrap ${
          stacked
            ? 'text-[20px] sm:text-[24px] tracking-[0.16em]'
            : compact
              ? 'text-[13px] sm:text-[13.5px] tracking-[0.16em]'
              : 'text-[15px] tracking-[0.16em]'
        }`}
      >
        REINO IA
      </span>
    </div>
  );
}
