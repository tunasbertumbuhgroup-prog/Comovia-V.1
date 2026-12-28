import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IDENTITY_CASCADE } from '../../data/storyContent';
import type { BaseLanguageCode } from '../../i18n/resolver';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { ScrollReveal } from '../MotionPrimitives';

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
      className="scroll-mt-16 border-b border-[#E5E2DC] bg-[#F4F2ED] text-[#1C1C1E] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#6B1D2F]">
              {copy.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
              {copy.title}
            </h2>
            <p className="prose-measure mt-4 text-[15px] leading-[1.7] text-[#5A5A60]">
              {copy.lead}
            </p>
          </div>
        </ScrollReveal>

        {/* Interactive Cascade Architecture */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {IDENTITY_CASCADE.map((node, idx) => {
                const active = idx === selectedIdx;
                return (
                  <React.Fragment key={node.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`group flex items-center gap-2 rounded-sm border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#6B1D2F] bg-[#6B1D2F] text-[#FAF9F6]'
                          : 'border-[#E5E2DC] bg-white text-[#1C1C1E] hover:border-[#6B1D2F]/60'
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] ${
                          active ? 'text-[#DAC088]' : 'text-[#5A5A60]'
                        }`}
                      >
                        {node.step}
                      </span>
                      <span className="text-xs font-semibold tracking-[0.06em] whitespace-nowrap">
                        {node.code}
                      </span>
                    </button>
                    {idx < IDENTITY_CASCADE.length - 1 && (
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#6B1D2F]/60"
                        aria-hidden="true"
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-[#5A5A60]">{copy.cascadeSubtitle}</p>
          </div>

          <div className="rounded-sm border border-[#E5E2DC] bg-white p-7 lg:col-span-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#6B1D2F]">
                TIER {activeTier.step} · {activeTier.code}
              </span>
              <span className="text-[#5A5A60]">PT. TUNAS BERTUMBUH GROUP</span>
            </div>
            <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#1C1C1E]">
              {isId ? activeTier.titleId : activeTier.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5A60]">
              {isId ? activeTier.summaryId : activeTier.summary}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
