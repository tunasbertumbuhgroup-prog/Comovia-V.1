import React from 'react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { TRUST_PRINCIPLES } from '../../data/storyContent';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';

interface TrustChapterProps {
  copy: StoryLocalePack['ch10'];
  isId: boolean;
}

export const TrustChapter: React.FC<TrustChapterProps> = ({ copy, isId }) => {
  return (
    <section
      id="ch-10"
      className="relative scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <p className="comovia-cinema-text text-xs font-medium tracking-[0.14em] uppercase text-[#E2C799]">
            {copy.eyebrow}
          </p>
          <StaggeredTextReveal
            as="h2"
            text={copy.title}
            className="comovia-cinema-text mt-3 font-display text-[clamp(2rem,3.8vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#F8F4EF] [text-wrap:balance]"
          />
          <p className="comovia-cinema-text prose-measure mt-4 text-[15px] leading-[1.68] text-[#DCD7CE]">
            {copy.lead}
          </p>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
          {TRUST_PRINCIPLES.map((item) => (
            <article
              key={item.num}
              className="comovia-cinema-surface flex flex-col justify-between rounded-sm p-6"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-[#E2C799]">{item.num}</p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#F8F4EF]">
                  {isId ? item.titleId : item.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#DCD7CE]">
                  {isId ? item.statementId : item.statement}
                </p>
              </div>
              <p className="mt-5 border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.08em] text-[#E2C799]/85">
                {item.code}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
