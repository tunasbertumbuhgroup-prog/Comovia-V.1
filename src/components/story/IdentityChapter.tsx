import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IDENTITY_CASCADE } from '../../data/storyContent';
import type { BaseLanguageCode } from '../../i18n/resolver';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

interface IdentityChapterProps {
  copy: StoryLocalePack['ch03'];
  baseCode: BaseLanguageCode;
}

export const IdentityChapter: React.FC<IdentityChapterProps> = ({ copy, baseCode }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const isId = baseCode === 'id';
  const activeTier = IDENTITY_CASCADE[selectedIdx];

  return (
    <section
      id="ch-03"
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

        {/* Seamless Borderless Cascade Architecture */}
        <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 comovia-cinema-text">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
              {IDENTITY_CASCADE.map((node, idx) => {
                const active = idx === selectedIdx;
                return (
                  <React.Fragment key={node.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`comovia-link-light group flex items-baseline gap-2 py-1 text-left transition-colors ${
                        active ? 'text-[#E2C799]' : 'text-[#F8F4EF]/75 hover:text-[#F8F4EF]'
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-80">{node.step}</span>
                      <span className="text-xs font-semibold tracking-[0.1em] uppercase whitespace-nowrap">
                        {node.code}
                      </span>
                    </button>
                    {idx < IDENTITY_CASCADE.length - 1 && (
                      <ArrowRight
                        className="h-3 w-3 shrink-0 text-[#E2C799]/55"
                        aria-hidden="true"
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
            <p className="mt-5 text-xs text-[#D6D1C7]/85">{copy.cascadeSubtitle}</p>
          </div>

          <div className="comovia-cinema-surface rounded-sm p-7 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[#E2C799]">
                TIER {activeTier.step} · {activeTier.code}
              </span>
              <span className="text-[#D6D1C7]">PT. TUNAS BERTUMBUH GROUP</span>
            </div>
            <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#F8F4EF]">
              {isId ? activeTier.titleId : activeTier.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#DCD7CE]">
              {isId ? activeTier.summaryId : activeTier.summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

