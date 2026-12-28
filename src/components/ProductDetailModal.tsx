import React, { useEffect } from 'react';
import { X, ArrowRight, Calculator, ShieldAlert } from 'lucide-react';
import type { CommoditySpec } from '../types/domain';
import { CommodityImage } from './CommodityImage';

import { UnifiedCommodityViewer } from './catalog/UnifiedCommodityViewer';

interface Props {
  commodity: CommoditySpec | null;
  onClose: () => void;
  onRequestRfq: (commodityId: string) => void;
  onOpenCosting: (commodityId: string) => void;
}

export const ProductDetailModal: React.FC<Props> = ({
  commodity,
  onClose,
  onRequestRfq,
  onOpenCosting,
}) => {
  useEffect(() => {
    if (!commodity) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [commodity, onClose]);

  if (!commodity) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#070C16]/80 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${commodity.name} specifications`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-5xl overflow-hidden rounded-sm border border-[#E5E2DC] bg-white text-[#1C1C1E] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product specification"
          className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-sm bg-[#1C1C1E]/90 text-[#FAF9F6] hover:bg-[#6B1D2F] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 bg-[#070C16]">
            <UnifiedCommodityViewer commodity={commodity} />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#5A5A60]">
                {commodity.recordId} <span aria-hidden="true">·</span> {commodity.origin}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1C1C1E] leading-tight">
                {commodity.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5A60]">
                {commodity.description}
              </p>

              {/* Key Specifications Table */}
              <div className="mt-6 border-t border-[#E5E2DC]">
                <dl className="divide-y divide-[#E5E2DC] text-sm">
                  {commodity.specs.map((row) => (
                    <div key={row.label} className="flex justify-between gap-4 py-2.5">
                      <dt className="text-[#5A5A60]">{row.label}</dt>
                      <dd className="text-right font-mono text-xs font-medium text-[#1C1C1E] tabular-nums">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#5A5A60]">MOQ &amp; Lead Time</dt>
                    <dd className="text-right font-mono text-xs font-medium text-[#1C1C1E] tabular-nums">
                      {commodity.moqMt} MT · {commodity.leadTimeDays}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#5A5A60]">Loading Port</dt>
                    <dd className="text-right text-xs font-medium text-[#1C1C1E]">
                      {commodity.loadingPort}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-sm bg-[#FAF9F6] p-3 text-xs text-[#5A5A60] border border-[#E5E2DC]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]" aria-hidden="true" />
                <span>
                  <strong className="text-[#1C1C1E]">HS {commodity.hsCodeReference}:</strong>{' '}
                  {commodity.hsVerificationNote}
                </span>
              </div>

              <div className="mt-4 text-xs text-[#5A5A60]">
                <span className="font-semibold text-[#1C1C1E]">Packaging:</span>{' '}
                {commodity.packagingOptions.join(' · ')}
              </div>
              <div className="mt-1.5 text-xs text-[#5A5A60]">
                <span className="font-semibold text-[#1C1C1E]">Documentation:</span>{' '}
                {commodity.certifications.join(' · ')}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E5E2DC] pt-5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestRfq(commodity.id);
                }}
                className="inline-flex items-center gap-2 rounded-sm bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
              >
                <span>Request Quotation</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCosting(commodity.id);
                }}
                className="inline-flex items-center gap-2 rounded-sm border border-[#E5E2DC] px-4 py-2.5 text-xs font-semibold text-[#1C1C1E] hover:bg-[#F4F2ED] transition-colors"
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open in Costing Engine</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
