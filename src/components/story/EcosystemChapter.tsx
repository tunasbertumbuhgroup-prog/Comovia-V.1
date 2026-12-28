import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { ECOSYSTEM_PILLARS } from '../../data/storyContent';
import type { BaseLanguageCode } from '../../i18n/resolver';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { ScrollReveal } from '../MotionPrimitives';

interface EcosystemChapterProps {
  copy: StoryLocalePack['ch04'];
  baseCode: BaseLanguageCode;
}

export const EcosystemChapter: React.FC<EcosystemChapterProps> = ({ copy, baseCode }) => {
  const [activeId, setActiveId] = useState<'source' | 'standard' | 'connect' | 'deliver'>('source');
  const isId = baseCode === 'id';
  const current = ECOSYSTEM_PILLARS.find((p) => p.id === activeId) ?? ECOSYSTEM_PILLARS[0];

  return (
    <section
      id="ch-04"
      className="scroll-mt-16 border-b border-[#1E2C47] bg-[#111827] text-[#FAF9F6] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#DAC088]">
              {copy.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-semibold leading-[1.08] tracking-tight text-[#FAF9F6] [text-wrap:balance]">
              {copy.title}
            </h2>
            <p className="prose-measure mt-4 text-[15px] leading-[1.7] text-[#CBD5E1]">
              {copy.lead}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Interactive Orbital System Core */}
          <div className="flex flex-col items-center justify-center rounded-sm border border-white/10 bg-[#0B1220] p-6 sm:p-8 lg:col-span-5">
            <svg
              viewBox="0 0 360 360"
              className="w-full max-w-[320px]"
              role="img"
              aria-label="Four-pillar COMOVIA operational system: Source, Standard, Connect, Deliver"
            >
              <circle
                cx="180"
                cy="180"
                r="128"
                fill="none"
                stroke="#C5A25D"
                strokeOpacity="0.28"
                strokeDasharray="4 4"
              />
              <circle
                cx="180"
                cy="180"
                r="76"
                fill="#131D31"
                stroke="#6B1D2F"
                strokeWidth="1.5"
              />
              <text
                x="180"
                y="174"
                textAnchor="middle"
                fill="#FAF9F6"
                fontSize="14"
                fontWeight="600"
                fontFamily="Cormorant Garamond, Georgia, serif"
                letterSpacing="2"
              >
                COMOVIA
              </text>
              <text
                x="180"
                y="194"
                textAnchor="middle"
                fill="#DAC088"
                fontSize="8.5"
                fontFamily="IBM Plex Mono, monospace"
              >
                {current.code} · {current.title}
              </text>

              {ECOSYSTEM_PILLARS.map((pillar, idx) => {
                const coords: Array<[number, number]> = [
                  [180, 44],
                  [312, 180],
                  [180, 316],
                  [48, 180],
                ];
                const [cx, cy] = coords[idx];
                const selected = pillar.id === activeId;
                return (
                  <g
                    key={pillar.id}
                    className="cursor-pointer"
                    onClick={() => setActiveId(pillar.id)}
                  >
                    <line
                      x1="180"
                      y1="180"
                      x2={cx}
                      y2={cy}
                      stroke={selected ? '#DAC088' : '#334155'}
                      strokeWidth={selected ? 1.8 : 1}
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={selected ? 36 : 30}
                      fill={selected ? '#6B1D2F' : '#1E293B'}
                      stroke={selected ? '#DAC088' : '#475569'}
                      strokeWidth="1.4"
                    />
                    <text
                      x={cx}
                      y={cy + 3}
                      textAnchor="middle"
                      fill="#FAF9F6"
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {pillar.title}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="mt-4 text-center font-mono text-[10px] tracking-[0.08em] text-[#94A3B8]">
              {copy.coreLabel}
            </p>
          </div>

          {/* 4 Pillars Grid + Detail Panel */}
          <div className="space-y-6 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {ECOSYSTEM_PILLARS.map((pillar) => {
                const selected = pillar.id === activeId;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveId(pillar.id)}
                    className={`rounded-sm border p-3.5 text-left transition-colors ${
                      selected
                        ? 'border-[#C5A25D] bg-[#6B1D2F] text-[#FAF9F6]'
                        : 'border-white/10 bg-[#0B1220] text-[#CBD5E1] hover:border-[#C5A25D]/40'
                    }`}
                  >
                    <p className="font-mono text-[10px] text-[#DAC088]">{pillar.code}</p>
                    <p className="mt-1 text-xs font-semibold tracking-wider">{pillar.title}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-sm border border-white/10 bg-[#0B1220] p-6 sm:p-8">
              <p className="font-mono text-xs text-[#DAC088]">
                {current.code} · {isId ? current.titleId : current.title}
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#FAF9F6]">
                {isId ? current.headlineId : current.headline}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                {isId ? current.descriptionId : current.description}
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-5 sm:grid-cols-3">
                {(isId ? current.checkpointsId : current.checkpoints).map((chk) => (
                  <li key={chk} className="flex items-start gap-2 text-xs text-[#E2E8F0]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DAC088]" aria-hidden="true" />
                    <span>{chk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
