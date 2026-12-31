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
        className="pointer-events-none fixed inset-x-0 top-14 md:top-[72px] z-40 h-[2px] bg-[#E2C799]/20"
        role="progressbar"
        aria-label={progressLabel}
      >
        <motion.div
          className="h-full origin-left bg-[#E2C799]"
          style={reducedMotion ? { scaleX: 1 } : { scaleX: scrollYProgress }}
        />
      </div>

      {/* Desktop Right-Edge Borderless Linked Chapter Rail (xl+ only) */}
      <nav
        aria-label={ariaLabel}
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 xl:flex flex-col items-end gap-2"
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
              className={`comovia-link-light group flex items-center gap-2 py-0.5 text-right text-[10px] font-medium tracking-[0.12em] transition-colors comovia-cinema-text ${
                active
                  ? 'text-[#E2C799]'
                  : 'text-[#F8F4EF]/65 hover:text-[#F8F4EF]'
              }`}
            >
              <span className="hidden 2xl:inline max-w-[92px] truncate uppercase opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {ch.label}
              </span>
              <span className={`font-mono tabular-nums ${active ? 'font-semibold' : ''}`}>
                {ch.num}
              </span>
              <span
                className={`h-[1.5px] transition-all ${
                  active ? 'w-5 bg-[#E2C799]' : 'w-2 bg-[#F8F4EF]/35 group-hover:w-3.5 group-hover:bg-[#F8F4EF]'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </nav>
    </>
  );
};
