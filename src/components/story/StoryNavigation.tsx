import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import type { StoryChapterNavLabel } from '../../i18n/storyTranslations';

interface StoryNavigationProps {
  chapters: StoryChapterNavLabel[];
  ariaLabel: string;
  progressLabel: string;
}

export const StoryNavigation: React.FC<StoryNavigationProps> = ({
  chapters,
  ariaLabel,
  progressLabel,
}) => {
  const { scrollYProgress } = useScroll();
  const reducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(chapters[0]?.id ?? 'ch-01');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const elements = chapters
      .map((ch) => document.getElementById(ch.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -50% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  const jumpToChapter = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      setActiveId(id);
    }
  };

  return (
    <>
      {/* Top thin scroll-progress hairline */}
      <div
        className="pointer-events-none fixed inset-x-0 top-14 md:top-[72px] z-40 h-[2px] bg-[#E5E2DC]/45"
        role="progressbar"
        aria-label={progressLabel}
      >
        <motion.div
          className="h-full origin-left bg-[#6B1D2F]"
          style={reducedMotion ? { scaleX: 1 } : { scaleX: scrollYProgress }}
        />
      </div>

      {/* Desktop Right-Edge Editorial Chapter Rail (xl+ only to keep viewports spacious) */}
      <nav
        aria-label={ariaLabel}
        className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 xl:flex flex-col gap-1.5 rounded-sm border border-[#E5E2DC]/80 bg-[#FAF9F6]/90 p-2 shadow-sm backdrop-blur-sm"
      >
        {chapters.map((ch) => {
          const active = activeId === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToChapter(ch.id)}
              title={`${ch.num} · ${ch.label}`}
              aria-current={active ? 'location' : undefined}
              className={`group flex items-center gap-2 rounded-sm px-2 py-1 text-left text-[10px] font-medium transition-colors ${
                active
                  ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                  : 'text-[#5A5A60] hover:bg-[#F4F2ED] hover:text-[#1C1C1E]'
              }`}
            >
              <span className="font-mono tabular-nums">{ch.num}</span>
              <span className="hidden 2xl:inline max-w-[78px] truncate">{ch.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
