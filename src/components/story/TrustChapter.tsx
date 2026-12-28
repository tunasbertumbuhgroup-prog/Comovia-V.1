import React from 'react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { TRUST_PRINCIPLES } from '../../data/storyContent';
import { ScrollReveal } from '../MotionPrimitives';

interface TrustChapterProps {
  copy: StoryLocalePack['ch10'];
  isId: boolean;
}

export const TrustChapter: React.FC<TrustChapterProps> = ({ copy, isId }) => {
  return (
    <section
      id="ch-10"
      className="scroll-mt-16 border-b border-[#E5E2DC] bg-[#FAF9F6] text-[#1C1C1E] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#6B1D2F]">
            {copy.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-[1.1] tracking-tight text-[#1C1C1E] [text-wrap:balance]">
            {copy.title}
          </h2>
          <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
            {copy.lead}
          </p>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
          {TRUST_PRINCIPLES.map((item) => (
            <article
              key={item.num}
              className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-6"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-[#6B1D2F]">{item.num}</p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#1C1C1E]">
                  {isId ? item.titleId : item.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#5A5A60]">
                  {isId ? item.statementId : item.statement}
                </p>
              </div>
              <p className="mt-5 border-t border-[#E5E2DC] pt-3 font-mono text-[10px] tracking-[0.08em] text-[#5A5A60]">
                {item.code}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
