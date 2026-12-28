import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SUPPLY_CORRIDORS, type SupplyCorridorStep } from '../data/editorialStoryData';
import { EDITORIAL_EASE, ScrollReveal } from './MotionPrimitives';

export const SupplyJourneySection: React.FC = () => {
  const [selectedCorridor, setSelectedCorridor] = useState<SupplyCorridorStep>(SUPPLY_CORRIDORS[0]);
  const reduced = useReducedMotion();

  const buildArcPath = (c: SupplyCorridorStep) => {
    const [x1, y1] = c.svgStart;
    const [x2, y2] = c.svgEnd;
    const midX = (x1 + x2) / 2;
    const lift = Math.max(42, Math.min(110, Math.abs(x1 - x2) * 0.28));
    const midY = Math.min(y1, y2) - lift;
    return `M${x1},${y1} Q${midX},${midY} ${x2},${y2}`;
  };

  return (
    <section
      id="supply-journey"
      className="border-y border-[#E5E2DC] bg-[#F4F2ED] text-[#1C1C1E]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 border-b border-[#E5E2DC] pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.08em] text-[#6B1D2F]">
                04. Supply Journey
              </p>
              <h2 className="mt-2 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.12] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
                From Source to Destination.
              </h2>
              <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
                Select a trade corridor to inspect how Indonesian harvest regions connect to maritime hubs with documented inspection checkpoints.
              </p>
            </div>
            <p className="font-mono text-xs text-[#5A5A60] tabular-nums">
              {selectedCorridor.originCode} → {selectedCorridor.destinationCode}
            </p>
          </div>
        </ScrollReveal>

        {/* Corridor Selector Tabs */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Select international trade corridor"
        >
          {SUPPLY_CORRIDORS.map((corridor) => {
            const active = corridor.id === selectedCorridor.id;
            return (
              <button
                key={corridor.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCorridor(corridor)}
                className={`rounded-sm px-4 py-2 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                    : 'border border-[#E5E2DC] bg-[#FAF9F6] text-[#5A5A60] hover:border-[#6B1D2F]/40 hover:text-[#1C1C1E]'
                }`}
              >
                {corridor.originCity.split('/')[0].trim()} → {corridor.destinationCity}
              </button>
            );
          })}
        </div>

        {/* Trajectory Map + Specification Detail Split */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 sm:p-6 lg:col-span-7">
            <svg
              viewBox="0 0 960 400"
              className="h-full min-h-[260px] w-full"
              role="img"
              aria-label={`Supply trajectory from ${selectedCorridor.originCity} to ${selectedCorridor.destinationCity}`}
            >
              {/* Subtle Coordinate Grid */}
              {[80, 160, 240, 320].map((y) => (
                <line
                  key={`lat-${y}`}
                  x1="0"
                  y1={y}
                  x2="960"
                  y2={y}
                  stroke="#E5E2DC"
                  strokeWidth="0.85"
                />
              ))}
              {[160, 320, 480, 640, 800].map((x) => (
                <line
                  key={`lon-${x}`}
                  x1={x}
                  y1="0"
                  x2={x}
                  y2="400"
                  stroke="#E5E2DC"
                  strokeWidth="0.85"
                />
              ))}

              {/* Simplified Editorial Landmasses */}
              <g fill="#EAE6DD" stroke="#D8D2C6" strokeWidth="1">
                <path d="M90,65 L278,50 L306,122 L262,168 L206,188 L162,164 L108,125 Z" />
                <path d="M232,208 L312,226 L320,302 L272,366 L242,336 L226,266 Z" />
                <path d="M442,72 L538,65 L556,120 L492,136 L444,124 Z" />
                <path d="M446,144 L550,148 L580,224 L536,320 L484,312 L452,228 Z" />
                <path d="M550,65 L822,62 L862,132 L792,206 L692,216 L612,196 L556,138 Z" />
                <path
                  d="M716,250 L794,252 L822,268 L746,272 Z"
                  fill="#6B1D2F"
                  fillOpacity="0.18"
                  stroke="#6B1D2F"
                  strokeOpacity="0.45"
                />
                <path d="M786,294 L890,292 L908,342 L844,364 L788,334 Z" />
              </g>

              {/* Inactive faint routes */}
              {SUPPLY_CORRIDORS.filter((c) => c.id !== selectedCorridor.id).map((c) => (
                <path
                  key={c.id}
                  d={buildArcPath(c)}
                  fill="none"
                  stroke="#5A5A60"
                  strokeOpacity="0.22"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
              ))}

              {/* Active progressive trajectory */}
              <motion.path
                key={selectedCorridor.id}
                d={buildArcPath(selectedCorridor)}
                fill="none"
                stroke="#6B1D2F"
                strokeWidth="2.25"
                initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
              />

              {/* Origin Node */}
              <circle
                cx={selectedCorridor.svgStart[0]}
                cy={selectedCorridor.svgStart[1]}
                r="10"
                fill="#6B1D2F"
                fillOpacity="0.14"
              />
              <circle
                cx={selectedCorridor.svgStart[0]}
                cy={selectedCorridor.svgStart[1]}
                r="4.5"
                fill="#6B1D2F"
                stroke="#FAF9F6"
                strokeWidth="1.5"
              />
              <text
                x={selectedCorridor.svgStart[0] + 10}
                y={selectedCorridor.svgStart[1] + 14}
                fill="#1C1C1E"
                fontSize="11"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                {selectedCorridor.originCode}
              </text>

              {/* Destination Node */}
              <circle
                cx={selectedCorridor.svgEnd[0]}
                cy={selectedCorridor.svgEnd[1]}
                r="9"
                fill="#1C1C1E"
                fillOpacity="0.1"
              />
              <circle
                cx={selectedCorridor.svgEnd[0]}
                cy={selectedCorridor.svgEnd[1]}
                r="4.5"
                fill="#1C1C1E"
                stroke="#FAF9F6"
                strokeWidth="1.5"
              />
              <text
                x={selectedCorridor.svgEnd[0] + (selectedCorridor.svgEnd[0] > 760 ? -10 : 10)}
                y={selectedCorridor.svgEnd[1] - 8}
                textAnchor={selectedCorridor.svgEnd[0] > 760 ? 'end' : 'start'}
                fill="#6B1D2F"
                fontSize="11"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                {selectedCorridor.destinationCode}
              </text>
            </svg>
          </div>

          <div className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-7 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#6B1D2F]">{selectedCorridor.regionLabel}</p>
              <h3 className="mt-2 font-display text-3xl font-semibold text-[#1C1C1E]">
                {selectedCorridor.corridorName}
              </h3>

              <dl className="mt-6 space-y-4 border-t border-[#E5E2DC] pt-5 text-sm">
                <div>
                  <dt className="text-xs font-medium text-[#5A5A60]">Origin &amp; Dispatch</dt>
                  <dd className="mt-1 font-medium text-[#1C1C1E]">
                    {selectedCorridor.originCity} ({selectedCorridor.originCode})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#5A5A60]">Primary Cargo Focus</dt>
                  <dd className="mt-1 text-[#1C1C1E]">{selectedCorridor.commodities}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#5A5A60]">Delivery Scopes</dt>
                  <dd className="mt-1 font-mono text-xs text-[#1C1C1E]">
                    {selectedCorridor.incoterms}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#5A5A60]">Pre-Departure Checkpoint</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#5A5A60]">
                    {selectedCorridor.inspectionFocus}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 border-t border-[#E5E2DC] pt-4 text-xs text-[#5A5A60]">
              <p className="inline-flex items-center gap-1.5 font-medium text-[#1C1C1E]">
                <span>Sailing schedules confirmed per proforma allocation</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
