import React, { Suspense, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { Anchor, Globe2 } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { NETWORK_CORRIDORS } from '../../data/storyContent';
import { ScrollReveal } from '../MotionPrimitives';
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
      className="scroll-mt-16 border-b border-[#1E293B] bg-[#070C16] text-[#FAF9F6] md:scroll-mt-[72px]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#DAC088]">
                {copy.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-[1.1] tracking-tight text-[#FAF9F6] [text-wrap:balance]">
                {copy.title}
              </h2>
              <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#CBD5E1]">
                {copy.lead}
              </p>
            </div>

            <div className="inline-flex rounded-sm border border-[#1E293B] bg-[#0B1220] p-1 self-start">
              <button
                type="button"
                onClick={() => {
                  setScope('international');
                  const first = NETWORK_CORRIDORS.find((c) => c.scope === 'international');
                  if (first) setSelectedCorridorId(first.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors ${
                  scope === 'international'
                    ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                    : 'text-[#CBD5E1] hover:text-white'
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
                className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors ${
                  scope === 'domestic'
                    ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.scopeDomestic}</span>
              </button>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          {/* Interactive Scroll-Driven 3D Network Globe */}
          <div className="lg:col-span-6">
            <div className="relative h-[340px] sm:h-[420px] w-full overflow-hidden rounded-sm border border-[#1E293B] bg-[#0B1220]">
              <NetworkErrorBoundary fallback={fallbackEl}>
                <Suspense fallback={fallbackEl}>
                  <GlobalNetworkScene3D
                    scope={scope}
                    selectedCorridorId={selectedCorridorId}
                    scrollProgress={scrollProg}
                  />
                </Suspense>
              </NetworkErrorBoundary>
              <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-[#DAC088]/90">
                <span>{copy.originNodeLabel}</span>
                <span>{corridors.length} CORRIDORS</span>
              </div>
            </div>
          </div>

          {/* Clickable Corridor Specification Cards */}
          <div className="lg:col-span-6 space-y-3">
            {corridors.map((c) => {
              const active = c.id === selectedCorridorId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCorridorId(c.id)}
                  className={`w-full rounded-sm border p-5 text-left transition-colors ${
                    active
                      ? 'border-[#C5A25D] bg-[#111C2F]'
                      : 'border-[#1E293B] bg-[#0B1220] hover:border-[#C5A25D]/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="font-semibold text-[#DAC088]">{c.originCode}</span>
                      <span className="text-[#94A3B8]">→</span>
                      <span className="font-semibold text-[#FAF9F6]">{c.destCode}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#CBD5E1]">{c.incoterms}</span>
                  </div>
                  <p className="mt-2 font-display text-xl font-semibold text-[#FAF9F6]">
                    {c.originName} → {c.destName}
                  </p>
                  <p className="mt-1 text-xs text-[#CBD5E1]">{c.cargoFocus}</p>
                </button>
              );
            })}
            <p className="pt-2 text-[11px] leading-relaxed text-[#94A3B8]">{copy.disclaimer}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
