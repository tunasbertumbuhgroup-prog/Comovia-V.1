import React from 'react';
import type { NetworkCorridorNode } from '../../data/storyContent';

export const OpeningStaticBackdrop: React.FC = () => (
  <div
    data-testid="opening-static-backdrop"
    className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0B1220]"
  >
    <svg
      viewBox="0 0 600 600"
      className="h-full max-h-[540px] w-full max-w-[540px] opacity-90"
      role="img"
      aria-label="Stylized dark-gold planetary visualization highlighting Indonesian export origins"
    >
      <defs>
        <radialGradient id="openingOrbGlow" cx="44%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#1E2C47" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#0D1526" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#070C16" stopOpacity="1" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="300" r="196" fill="url(#openingOrbGlow)" stroke="#C5A25D" strokeOpacity="0.32" strokeWidth="1.2" />
      <ellipse cx="300" cy="300" rx="236" ry="76" transform="rotate(-14 300 300)" fill="none" stroke="#C5A25D" strokeOpacity="0.4" strokeWidth="1" />
      <ellipse cx="300" cy="300" rx="218" ry="118" transform="rotate(28 300 300)" fill="none" stroke="#87263C" strokeOpacity="0.55" strokeWidth="1.1" />
      <ellipse cx="300" cy="300" rx="196" ry="72" fill="none" stroke="#DAC088" strokeOpacity="0.16" strokeWidth="0.9" />
      <ellipse cx="300" cy="300" rx="90" ry="196" fill="none" stroke="#DAC088" strokeOpacity="0.16" strokeWidth="0.9" />
      <circle cx="352" cy="322" r="18" fill="#6B1D2F" fillOpacity="0.35" />
      <circle cx="352" cy="322" r="6" fill="#C5A25D" stroke="#FAF9F6" strokeWidth="1.5" />
      <path d="M352,322 Q290,190 218,224" fill="none" stroke="#C5A25D" strokeOpacity="0.65" strokeWidth="1.5" />
      <path d="M352,322 Q396,232 426,220" fill="none" stroke="#C5A25D" strokeOpacity="0.65" strokeWidth="1.5" />
      <path d="M352,322 Q328,266 286,268" fill="none" stroke="#87263C" strokeOpacity="0.8" strokeWidth="1.5" />
    </svg>
  </div>
);

export const NetworkStaticFallback: React.FC<{ corridors: NetworkCorridorNode[] }> = ({
  corridors,
}) => (
  <div
    data-testid="network-static-fallback"
    className="flex h-full w-full items-center justify-center bg-[#070C16] p-6"
  >
    <svg
      viewBox="0 0 640 360"
      className="h-full max-h-[340px] w-full"
      role="img"
      aria-label="Conceptual trade network arcs from Indonesia"
    >
      <circle cx="320" cy="180" r="145" fill="#0B1220" stroke="#C5A25D" strokeOpacity="0.4" strokeWidth="1.2" />
      <ellipse cx="320" cy="180" rx="145" ry="54" fill="none" stroke="#DAC088" strokeOpacity="0.16" />
      <ellipse cx="320" cy="180" rx="68" ry="145" fill="none" stroke="#DAC088" strokeOpacity="0.16" />
      <circle cx="390" cy="202" r="7" fill="#C5A25D" />
      {corridors.map((c, idx) => {
        const destX = 180 + ((idx * 105) % 320);
        const destY = 85 + ((idx * 48) % 130);
        return (
          <g key={c.id}>
            <path
              d={`M390,202 Q300,${Math.min(180, destY) - 35} ${destX},${destY}`}
              fill="none"
              stroke="#DAC088"
              strokeOpacity="0.72"
              strokeWidth="1.6"
            />
            <circle cx={destX} cy={destY} r="4" fill="#FAF9F6" />
          </g>
        );
      })}
    </svg>
  </div>
);
