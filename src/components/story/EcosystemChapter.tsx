import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { ECOSYSTEM_PILLARS } from '../../data/storyContent';
import type { BaseLanguageCode } from '../../i18n/resolver';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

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
      className="scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <div className="max-w-2xl comovia-cinema-text">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E2C799]">
              {copy.eyebrow}
            </p>
            <StaggeredTextReveal
              as="h2"
              text={copy.title}
              className="mt-3 font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-semibold leading-[1.08] tracking-tight text-[#F8F4EF] [text-wrap:balance]"
            />
            <p className="prose-measure mt-4 text-[15px] leading-[1.75] text-[#DCD7CE]">
              {copy.lead}
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Frameless Orbital System Core */}
          <div className="flex flex-col items-center justify-center p-4 sm:p-6 lg:col-span-5">
            <svg
              viewBox="0 0 360 360"
              className="w-full max-w-[320px] drop-shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
              role="img"
              aria-label="Four-pillar COMOVIA operational system: Source, Standard, Connect, Deliver"
            >
              <circle
                cx="180"
                cy="180"
                r="128"
                fill="none"
                stroke="#E2C799"
                strokeOpacity="0.35"
                strokeDasharray="4 4"
              />
              <circle
                cx="180"
                cy="180"
                r="76"
                fill="rgba(16,14,20,0.68)"
                stroke="#E2C799"
                strokeOpacity="0.65"
                strokeWidth="1.2"
              />
              <text
                x="180"
                y="174"
                textAnchor="middle"
                fill="#F8F4EF"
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
                fill="#E2C799"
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
                      stroke={selected ? '#E2C799' : 'rgba(248,244,239,0.28)'}
                      strokeWidth={selected ? 1.8 : 1}
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={selected ? 36 : 30}
                      fill={selected ? 'rgba(90,21,39,0.92)' : 'rgba(16,14,20,0.72)'}
                      stroke={selected ? '#E2C799' : 'rgba(248,244,239,0.38)'}
                      strokeWidth="1.2"
                    />
                    <text
                      x={cx}
                      y={cy + 3}
                      textAnchor="middle"
                      fill="#F8F4EF"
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
            <p className="mt-4 text-center font-mono text-[10px] tracking-[0.12em] uppercase text-[#E2C799]/90 comovia-cinema-text">
              {copy.coreLabel}
            </p>
          </div>

          {/* Borderless Linked Pillars + Frosted Cinema Detail */}
          <div className="space-y-7 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 comovia-cinema-text">
              {ECOSYSTEM_PILLARS.map((pillar) => {
                const selected = pillar.id === activeId;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveId(pillar.id)}
                    className={`comovia-link-light flex items-baseline gap-2 py-1 text-left transition-colors ${
                      selected ? 'text-[#E2C799]' : 'text-[#F8F4EF]/75 hover:text-[#F8F4EF]'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80">{pillar.code}</span>
                    <span className="text-xs font-semibold tracking-[0.1em] uppercase">
                      {pillar.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="comovia-cinema-surface rounded-sm p-6 sm:p-8">
              <p className="font-mono text-xs text-[#E2C799]">
                {current.code} · {isId ? current.titleId : current.title}
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F8F4EF]">
                {isId ? current.headlineId : current.headline}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#DCD7CE]">
                {isId ? current.descriptionId : current.description}
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-2.5 border-t border-white/15 pt-5 sm:grid-cols-3">
                {(isId ? current.checkpointsId : current.checkpoints).map((chk) => (
                  <li key={chk} className="flex items-start gap-2 text-xs text-[#F8F4EF]/90">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E2C799]" aria-hidden="true" />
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

