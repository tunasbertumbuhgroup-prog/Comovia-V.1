import React, { Suspense, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { Anchor, Globe2 } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { NETWORK_CORRIDORS } from '../../data/storyContent';
import { ScrollReveal, StaggeredTextReveal } from '../MotionPrimitives';
import { NetworkStaticFallback } from './StoryFallbacks';

const GlobalNetworkScene3D = React.lazy(() => import('./GlobalNetworkScene3D'));

interface GlobalNetworkSceneProps {
  copy: StoryLocalePack['ch07'];
}

class NetworkErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export const GlobalNetworkScene: React.FC<GlobalNetworkSceneProps> = ({ copy }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [scope, setScope] = useState<'international' | 'domestic'>('international');
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>(NETWORK_CORRIDORS[0].id);
  const [scrollProg, setScrollProg] = useState(0.4);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setScrollProg(latest);
  });

  const corridors = NETWORK_CORRIDORS.filter((c) => c.scope === scope);
  const fallbackEl = <NetworkStaticFallback corridors={corridors} />;

  return (
    <section
      ref={sectionRef}
      id="ch-07"
      className="relative scroll-mt-16 bg-transparent text-[#F8F4EF] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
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
            </div>

            <div className="flex items-center gap-6 self-start pb-1">
              <button
                type="button"
                onClick={() => {
                  setScope('international');
                  const first = NETWORK_CORRIDORS.find((c) => c.scope === 'international');
                  if (first) setSelectedCorridorId(first.id);
                }}
                aria-pressed={scope === 'international'}
                className={`comovia-link-light text-xs font-semibold uppercase tracking-[0.08em] ${
                  scope === 'international' ? 'text-[#E2C799]' : 'text-[#DCD7CE]'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.scopeInternational}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope('domestic');
                  const first = NETWORK_CORRIDORS.find((c) => c.scope === 'domestic');
                  if (first) setSelectedCorridorId(first.id);
                }}
                aria-pressed={scope === 'domestic'}
                className={`comovia-link-light text-xs font-semibold uppercase tracking-[0.08em] ${
                  scope === 'domestic' ? 'text-[#E2C799]' : 'text-[#DCD7CE]'
                }`}
              >
                <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.scopeDomestic}</span>
              </button>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          {/* Frameless Interactive Scroll-Driven 3D Network Globe */}
          <div className="lg:col-span-6">
            <div className="relative h-[340px] sm:h-[420px] w-full overflow-hidden rounded-sm bg-[#0A0F19]/40 backdrop-blur-[2px]">
              <NetworkErrorBoundary fallback={fallbackEl}>
                <Suspense fallback={fallbackEl}>
                  <GlobalNetworkScene3D
                    scope={scope}
                    selectedCorridorId={selectedCorridorId}
                    scrollProgress={scrollProg}
                  />
                </Suspense>
              </NetworkErrorBoundary>
              <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-[#E2C799]">
                <span>{copy.originNodeLabel}</span>
                <span>{corridors.length} CORRIDORS</span>
              </div>
            </div>
          </div>

          {/* Clickable Frosted Corridor Specification List */}
          <div className="lg:col-span-6 space-y-3">
            {corridors.map((c) => {
              const active = c.id === selectedCorridorId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCorridorId(c.id)}
                  className={`comovia-cinema-surface w-full rounded-sm p-5 text-left transition-colors ${
                    active ? 'ring-1 ring-[#E2C799]/55 bg-[#242126]/65' : 'hover:bg-[#242126]/55'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="font-semibold text-[#E2C799]">{c.originCode}</span>
                      <span className="text-[#DCD7CE]/70">→</span>
                      <span className="font-semibold text-[#F8F4EF]">{c.destCode}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#DCD7CE]">{c.incoterms}</span>
                  </div>
                  <p className="mt-2 font-display text-xl font-semibold text-[#F8F4EF]">
                    {c.originName} → {c.destName}
                  </p>
                  <p className="mt-1 text-xs text-[#DCD7CE]">{c.cargoFocus}</p>
                </button>
              );
            })}
            <p className="comovia-cinema-text pt-2 text-[11px] leading-relaxed text-[#D6D1C7]">
              {copy.disclaimer}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
