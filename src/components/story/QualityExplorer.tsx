import React, { Suspense, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { StoryLocalePack } from '../../i18n/storyTranslations';
import { QUALITY_DIMENSIONS, SPECIMEN_DEFINITIONS } from '../../data/storyContent';
import { ScrollReveal } from '../MotionPrimitives';

const QualitySpecimen3D = React.lazy(() => import('./QualitySpecimen3D'));

interface QualityExplorerProps {
  copy: StoryLocalePack['ch06'];
  isId: boolean;
}

class SpecimenErrorBoundary extends React.Component<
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

export const QualityExplorer: React.FC<QualityExplorerProps> = ({ copy, isId }) => {
  const [selectedId, setSelectedId] = useState(SPECIMEN_DEFINITIONS[0].id);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [resetToken, setResetToken] = useState(0);

  const activeSpecimen =
    SPECIMEN_DEFINITIONS.find((s) => s.id === selectedId) ?? SPECIMEN_DEFINITIONS[0];

  const specimenFallback = (
    <div
      data-testid="quality-specimen-fallback"
      className="flex h-full w-full flex-col items-center justify-center rounded-sm bg-[#0D1526] p-6 text-center text-[#FAF9F6]"
    >
      <div
        className="h-24 w-24 rounded-full border-2 border-[#C5A25D]/70 flex items-center justify-center"
        style={{ backgroundColor: `#${activeSpecimen.primaryColorHex.toString(16).padStart(6, '0')}` }}
      >
        <span className="font-mono text-xs text-[#FAF9F6]">3D</span>
      </div>
      <p className="mt-4 font-display text-2xl font-semibold">
        {isId ? activeSpecimen.nameId : activeSpecimen.name}
      </p>
      <p className="mt-1 font-mono text-xs text-[#DAC088]">{activeSpecimen.gradeLabel}</p>
    </div>
  );

  return (
    <section
      id="ch-06"
      className="scroll-mt-16 border-b border-[#E5E2DC] bg-[#F4F2ED] text-[#1C1C1E] md:scroll-mt-[72px]"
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

        {/* Interactive 3D Physical Specimen Bench */}
        <div className="mt-12 grid grid-cols-1 gap-8 rounded-sm border border-[#E5E2DC] bg-white p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6B1D2F]">
                  {copy.specimenTitle}
                </p>
                <p className="mt-1 text-xs text-[#5A5A60]">{copy.specimenHint}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                  className="inline-flex h-8 items-center gap-1 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 text-[11px] font-semibold text-[#1C1C1E] hover:border-[#6B1D2F]"
                  aria-label={copy.zoomOut}
                  title={copy.zoomOut}
                >
                  <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{copy.zoomOut}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                  className="inline-flex h-8 items-center gap-1 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 text-[11px] font-semibold text-[#1C1C1E] hover:border-[#6B1D2F]"
                  aria-label={copy.zoomIn}
                  title={copy.zoomIn}
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{copy.zoomIn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomLevel(1);
                    setResetToken((n) => n + 1);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 text-[11px] font-semibold text-[#1C1C1E] hover:border-[#6B1D2F]"
                  aria-label={copy.rotateReset}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.rotateReset}</span>
                </button>
              </div>
            </div>

            <div className="relative h-[300px] sm:h-[360px] w-full overflow-hidden rounded-sm border border-[#1E293B] bg-[#0D1526]">
              <SpecimenErrorBoundary fallback={specimenFallback}>
                <Suspense fallback={specimenFallback}>
                  <QualitySpecimen3D
                    specimen={activeSpecimen}
                    zoomLevel={zoomLevel}
                    resetToken={resetToken}
                  />
                </Suspense>
              </SpecimenErrorBoundary>
              <div className="pointer-events-none absolute left-4 bottom-3 right-4 flex items-center justify-between text-[11px] font-mono text-[#DAC088]/90">
                <span>{isId ? activeSpecimen.nameId : activeSpecimen.name}</span>
                <span>{activeSpecimen.gradeLabel}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select commodity specimen">
                {SPECIMEN_DEFINITIONS.map((spec) => {
                  const active = spec.id === activeSpecimen.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedId(spec.id)}
                      className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                          : 'border border-[#E5E2DC] bg-[#FAF9F6] text-[#5A5A60] hover:border-[#6B1D2F]/50 hover:text-[#1C1C1E]'
                      }`}
                    >
                      {isId ? spec.nameId.split(' ')[0] : spec.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>

              <h3 className="mt-5 font-display text-2xl font-semibold text-[#1C1C1E]">
                {isId ? activeSpecimen.nameId : activeSpecimen.name}
              </h3>
              <p className="mt-1 font-mono text-xs font-medium text-[#6B1D2F]">
                {activeSpecimen.gradeLabel}
              </p>

              <dl className="mt-5 divide-y divide-[#E5E2DC] border-y border-[#E5E2DC]">
                {activeSpecimen.layers.map((layer) => (
                  <div key={layer.param} className="py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-xs font-semibold text-[#1C1C1E]">{layer.param}</dt>
                      <dd className="font-mono text-xs font-semibold text-[#6B1D2F] tabular-nums">
                        {layer.value}
                      </dd>
                    </div>
                    <p className="mt-1 text-xs text-[#5A5A60]">{layer.note}</p>
                  </div>
                ))}
              </dl>
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-[#5A5A60]">{copy.disclaimer}</p>
          </div>
        </div>

        {/* 9 Quality Control Dimensions */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUALITY_DIMENSIONS.map((dim, idx) => (
            <div
              key={dim.key}
              className="rounded-sm border border-[#E5E2DC] bg-white p-5 transition-colors hover:border-[#6B1D2F]/45"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[#6B1D2F]">
                  0{idx + 1}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#5A5A60]">
                  QC
                </span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#1C1C1E]">
                {isId ? dim.labelId : dim.label}
              </h3>
              <p className="mt-1.5 font-mono text-xs text-[#1C1C1E]">
                {isId ? dim.metricFocusId : dim.metricFocus}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">
                {isId ? dim.verificationNoteId : dim.verificationNote}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
