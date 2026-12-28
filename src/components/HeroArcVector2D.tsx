import React from 'react';

interface Props {
  activeCorridorId?: string;
}

const ARCS = [
  { id: 'rotterdam', label: 'NLRTM', x2: 265, y2: 78, cx: 360, cy: 52 },
  { id: 'dubai', label: 'AEDXB', x2: 332, y2: 142, cx: 392, cy: 118 },
  { id: 'tokyo', label: 'JPYOK', x2: 470, y2: 108, cx: 452, cy: 145 },
  { id: 'newyork', label: 'USNYC', x2: 118, y2: 104, cx: 262, cy: 48 },
  { id: 'singapore', label: 'SGSIN', x2: 400, y2: 190, cx: 408, cy: 185 },
];

export const HeroArcVector2D: React.FC<Props> = ({ activeCorridorId }) => {
  const originX = 418;
  const originY = 208;

  return (
    <div
      data-testid="hero-arc-vector-2d"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F4F2ED]"
    >
      <svg
        viewBox="0 0 560 360"
        className="h-full w-full"
        role="img"
        aria-label="Global commodity trajectory arcs originating from Indonesia toward international destinations"
      >
        <defs>
          <radialGradient id="warmGlobeWash" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#EAE6DD" stopOpacity="0.65" />
          </radialGradient>
        </defs>

        {/* Architectural Latitude / Longitude Ring Backdrop */}
        <circle
          cx="280"
          cy="180"
          r="152"
          fill="url(#warmGlobeWash)"
          stroke="#E5E2DC"
          strokeWidth="1.25"
        />
        <ellipse
          cx="280"
          cy="180"
          rx="152"
          ry="58"
          fill="none"
          stroke="#E5E2DC"
          strokeWidth="1"
        />
        <ellipse
          cx="280"
          cy="180"
          rx="74"
          ry="152"
          fill="none"
          stroke="#E5E2DC"
          strokeWidth="1"
        />
        <line x1="128" y1="180" x2="432" y2="180" stroke="#E5E2DC" strokeWidth="1" />
        <line x1="280" y1="28" x2="280" y2="332" stroke="#E5E2DC" strokeWidth="1" />

        {/* Calm Stylized Continents */}
        <g fill="#DED9CE" stroke="#CFC8BA" strokeWidth="0.75">
          <path d="M90,94 L152,84 L164,122 L126,144 L98,130 Z" />
          <path d="M138,162 L176,172 L180,224 L154,254 L138,212 Z" />
          <path d="M242,74 L302,68 L312,102 L268,116 L242,104 Z" />
          <path d="M246,126 L306,128 L322,184 L292,240 L264,228 L248,170 Z" />
          <path d="M312,72 L456,68 L482,116 L436,160 L376,168 L330,152 Z" />
          <path d="M396,200 L446,200 L458,212 L408,216 Z" fill="#6B1D2F" fillOpacity="0.22" stroke="#6B1D2F" strokeOpacity="0.45" />
          <path d="M442,232 L494,230 L504,268 L466,282 L442,258 Z" />
        </g>

        {/* Global Trajectory Arcs */}
        {ARCS.map((arc) => {
          const isActive = activeCorridorId === arc.id;
          return (
            <g key={arc.id}>
              <path
                d={`M${originX},${originY} Q${arc.cx},${arc.cy} ${arc.x2},${arc.y2}`}
                fill="none"
                stroke="#6B1D2F"
                strokeWidth={isActive ? 2 : 1.35}
                strokeOpacity={isActive ? 0.92 : 0.55}
              />
              <circle
                cx={arc.x2}
                cy={arc.y2}
                r={isActive ? 4.5 : 3.2}
                fill={isActive ? '#6B1D2F' : '#1C1C1E'}
              />
              <text
                x={arc.x2 + (arc.x2 > 420 ? -8 : 8)}
                y={arc.y2 + 4}
                textAnchor={arc.x2 > 420 ? 'end' : 'start'}
                fill="#5A5A60"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
              >
                {arc.label}
              </text>
            </g>
          );
        })}

        {/* Origin Marker — Indonesia */}
        <circle cx={originX} cy={originY} r="10" fill="#6B1D2F" fillOpacity="0.16" />
        <circle cx={originX} cy={originY} r="4.5" fill="#6B1D2F" stroke="#FAF9F6" strokeWidth="1.5" />
        <text
          x={originX - 8}
          y={originY + 18}
          textAnchor="end"
          fill="#1C1C1E"
          fontSize="9.5"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          IDSRG · ORIGIN
        </text>
      </svg>
    </div>
  );
};
