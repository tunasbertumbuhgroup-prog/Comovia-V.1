import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  FileSpreadsheet,
  ShieldAlert,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { CommoditySpec } from '../types/domain';
import type {
  CustomerAccountContext,
  MarketCode,
  PricingRuleRecord,
  PublicCatalogProduct,
  TransactionPath,
} from '../types/pricingCommerce';
import { UnifiedCommodityViewer } from './catalog/UnifiedCommodityViewer';
import { PricingDisplayPanel } from './catalog/PricingDisplayPanel';
import { FLEXIBLE_PRICING_RULES } from '../data/flexibleCatalogFixtures';
import {
  resolvePricingDisplay,
  validateQuantityPolicy,
} from '../utils/flexiblePricingEngine';
import { SEED_COMMODITIES } from '../data/seedData';

interface Props {
  commodity: CommoditySpec | null;
  publicProduct?: PublicCatalogProduct | null;
  pricingRules?: PricingRuleRecord[];
  market?: MarketCode;
  customerContext?: CustomerAccountContext;
  onMarketChange?: (market: MarketCode) => void;
  onEnableDemoContractAccount?: () => void;
  onAddToCart?: (params: {
    product: PublicCatalogProduct;
    variantId: string;
    market: MarketCode;
    quantity: number;
    requestedPath: TransactionPath;
    isExceptionRequest?: boolean;
    notes?: string;
  }) => { ok: boolean; error?: string };
  onClose: () => void;
  onRequestRfq: (commodityId: string, variantId?: string, quantity?: number) => void;
  onOpenCosting: (commodityId: string) => void;
}

function buildFallbackPublicProduct(commodity: CommoditySpec): PublicCatalogProduct {
  const minKg = Math.max(100, Math.round(commodity.moqMt * 1000));
  return {
    productId: commodity.id,
    sku: `SKU-${commodity.recordId}`,
    name: commodity.name,
    categoryKey: `commodities-${commodity.category}`,
    categoryLabel: `Komoditas · ${commodity.category}`,
    division: 'commodities',
    summaryId: commodity.summary,
    summaryEn: commodity.summary,
    verifiedOrigin: commodity.origin,
    verifiedCertifications: commodity.certifications,
    leadTimeNoteId: `Lead time ${commodity.leadTimeDays} · Pelabuhan muat ${commodity.loadingPort}`,
    leadTimeNoteEn: `Lead time ${commodity.leadTimeDays} · Loading port ${commodity.loadingPort}`,
    imageUrl: commodity.imageUrl,
    defaultMode: 'REQUEST_QUOTE',
    published: true,
    isDemo: false,
    updatedAt: '2026-12-28T08:00:00.000Z',
    variants: [
      {
        variantId: `VAR-${commodity.id}-STD`,
        sku: `SKU-${commodity.recordId}-STD`,
        labelId: `${commodity.shortName} · Standar Ekspor (${commodity.packagingOptions[0] || 'Standard'})`,
        labelEn: `${commodity.shortName} · Export Standard (${commodity.packagingOptions[0] || 'Standard'})`,
        grade: commodity.specs[0]?.value || 'Export Grade',
        packaging: commodity.packagingOptions[0] || 'Bulk Pack',
        unitOfMeasure: 'kg',
        eligibleMarkets: ['GLOBAL_EXPORT', 'ID_DOMESTIC'],
        moq: {
          minimumQuantity: minKg,
          unitOfMeasure: 'kg',
          orderMultiple: 500,
          packSize: 50,
          moqNoteId: `MOQ ${commodity.moqMt} MT (${minKg.toLocaleString('id-ID')} kg), kelipatan 500 kg melalui RFQ.`,
          moqNoteEn: `MOQ ${commodity.moqMt} MT (${minKg.toLocaleString('en-US')} kg), increments of 500 kg via RFQ.`,
          belowMoqPolicy: 'allow_exception_rfq',
        },
        attributes: commodity.specs.slice(0, 3),
      },
    ],
  };
}

export const ProductDetailModal: React.FC<Props> = ({
  commodity,
  publicProduct = null,
  pricingRules = FLEXIBLE_PRICING_RULES,
  market = 'ID_DOMESTIC',
  customerContext,
  onMarketChange,
  onEnableDemoContractAccount,
  onAddToCart,
  onClose,
  onRequestRfq,
  onOpenCosting,
}) => {
  const activeProduct: PublicCatalogProduct | null = useMemo(() => {
    if (publicProduct) return publicProduct;
    if (commodity) return buildFallbackPublicProduct(commodity);
    return null;
  }, [publicProduct, commodity]);

  const viewerCommodity: CommoditySpec | null = useMemo(() => {
    if (commodity) return commodity;
    if (!publicProduct) return null;
    const matchByUrl = SEED_COMMODITIES.find((c) => c.imageUrl === publicProduct.imageUrl);
    return (
      matchByUrl ?? {
        ...SEED_COMMODITIES[0],
        id: publicProduct.productId,
        recordId: publicProduct.sku,
        name: publicProduct.name,
        shortName: publicProduct.name,
        origin: publicProduct.verifiedOrigin,
        summary: publicProduct.summaryId,
        description: publicProduct.summaryId,
        imageUrl: publicProduct.imageUrl,
        certifications: publicProduct.verifiedCertifications,
      }
    );
  }, [commodity, publicProduct]);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [localMarket, setLocalMarket] = useState<MarketCode>(market);
  const [quantityInput, setQuantityInput] = useState<string>('');
  const [lineNote, setLineNote] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    setLocalMarket(market);
  }, [market]);

  // Reset cleanly whenever product switches (no stale variant data leaked — §7.2)
  useEffect(() => {
    if (!activeProduct) return;
    const firstVar = activeProduct.variants[0];
    setSelectedVariantId(firstVar?.variantId ?? '');
    setQuantityInput(String(firstVar?.moq.minimumQuantity ?? 1));
    setLineNote('');
    setFeedback(null);
  }, [activeProduct?.productId]);

  const selectedVariant = useMemo(() => {
    if (!activeProduct) return undefined;
    return (
      activeProduct.variants.find((v) => v.variantId === selectedVariantId) ??
      activeProduct.variants[0]
    );
  }, [activeProduct, selectedVariantId]);

  // Sync keyboard Escape
  useEffect(() => {
    if (!activeProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [activeProduct, onClose]);

  const effectiveMarket = onMarketChange ? market : localMarket;

  const resolvedPrice = useMemo(() => {
    if (!activeProduct || !selectedVariant) return null;
    return resolvePricingDisplay({
      product: activeProduct,
      variantId: selectedVariant.variantId,
      market: effectiveMarket,
      customer: customerContext,
      rules: pricingRules,
    });
  }, [activeProduct, selectedVariant, effectiveMarket, customerContext, pricingRules]);

  const numericQuantity = Number(quantityInput);
  const qtyValidation = useMemo(() => {
    if (!selectedVariant) return null;
    return validateQuantityPolicy({
      moq: selectedVariant.moq,
      quantity: numericQuantity,
    });
  }, [selectedVariant, numericQuantity]);

  if (!activeProduct || !selectedVariant || !resolvedPrice || !qtyValidation) return null;

  const handleVariantSwitch = (nextVariantId: string) => {
    const nextVar = activeProduct.variants.find((v) => v.variantId === nextVariantId);
    setSelectedVariantId(nextVariantId);
    if (nextVar) {
      setQuantityInput(String(nextVar.moq.minimumQuantity));
    }
    setFeedback(null);
  };

  const handleAdd = (requestedPath: TransactionPath, isException = false) => {
    if (!onAddToCart) {
      onClose();
      onRequestRfq(activeProduct.productId, selectedVariant.variantId, numericQuantity);
      return;
    }
    const res = onAddToCart({
      product: activeProduct,
      variantId: selectedVariant.variantId,
      market: effectiveMarket,
      quantity: numericQuantity,
      requestedPath,
      isExceptionRequest: isException,
      notes: lineNote.trim() || undefined,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', msg: res.error || 'Gagal menambahkan ke keranjang.' });
    } else {
      setFeedback({
        type: 'ok',
        msg:
          requestedPath === 'direct' && !isException
            ? 'Ditambahkan ke Jalur Pembelian Langsung.'
            : 'Ditambahkan ke Jalur Permintaan Penawaran (RFQ).',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#070C16]/75 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${activeProduct.name} detail & konfigurasi`}
      data-testid="product-detail-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="comovia-ambient-modal relative my-auto w-full max-w-5xl overflow-hidden rounded-sm text-[var(--text-primary)] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 bg-[#070C16]">
            {viewerCommodity && <UnifiedCommodityViewer commodity={viewerCommodity} />}
          </div>

          <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5 max-h-[88vh] overflow-y-auto">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  <span className="font-mono">{activeProduct.sku}</span>{' '}
                  <span aria-hidden="true">·</span> {activeProduct.verifiedOrigin}
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-tight">
                  {activeProduct.name}
                </h2>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeProduct.summaryId}
                </p>
              </div>

              {/* Variant / Grade & Market Selector (§7.2 recalculates live) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-3.5">
                <div>
                  <label
                    htmlFor="pdp-variant-select"
                    className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1"
                  >
                    Varian / Grade / Kemasan
                  </label>
                  <select
                    id="pdp-variant-select"
                    data-testid="pdp-variant-select"
                    value={selectedVariant.variantId}
                    onChange={(e) => handleVariantSwitch(e.target.value)}
                    className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
                  >
                    {activeProduct.variants.map((v) => (
                      <option key={v.variantId} value={v.variantId}>
                        {v.labelId}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pdp-market-select"
                    className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1"
                  >
                    Pasar / Mata Uang
                  </label>
                  <select
                    id="pdp-market-select"
                    data-testid="pdp-market-select"
                    value={effectiveMarket}
                    onChange={(e) => {
                      const nextMkt = e.target.value as MarketCode;
                      if (onMarketChange) onMarketChange(nextMkt);
                      else setLocalMarket(nextMkt);
                      setFeedback(null);
                    }}
                    className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
                  >
                    <option value="ID_DOMESTIC">Domestik Indonesia (IDR)</option>
                    <option value="GLOBAL_EXPORT">Ekspor Global (USD)</option>
                  </select>
                </div>
              </div>

              {/* Authoritative Hybrid Pricing Panel */}
              <PricingDisplayPanel
                resolved={resolvedPrice}
                moq={selectedVariant.moq}
                isDemo={activeProduct.isDemo}
                compact={false}
                onRequestSignInOrDemoAccount={onEnableDemoContractAccount}
              />

              {/* Quantity Input & MOQ Validation (NEVER auto-rounded!) */}
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="pdp-quantity-input"
                    className="text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Jumlah Pemesanan / Permintaan ({selectedVariant.moq.unitOfMeasure})
                  </label>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    {selectedVariant.moq.moqNoteId}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="pdp-quantity-input"
                    data-testid="pdp-quantity-input"
                    type="number"
                    min={1}
                    step={1}
                    value={quantityInput}
                    onChange={(e) => {
                      setQuantityInput(e.target.value);
                      setFeedback(null);
                    }}
                    className="w-36 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
                  />
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {selectedVariant.moq.unitOfMeasure} · Kemasan: {selectedVariant.packaging}
                  </span>
                </div>

                {!qtyValidation.valid && (
                  <div
                    data-testid="pdp-moq-validation-error"
                    className="rounded-sm border border-rose-500/35 bg-rose-500/10 p-2.5 text-xs text-rose-800 dark:text-rose-200"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <div className="space-y-2">
                        <p>{qtyValidation.reasonId}</p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            data-testid="pdp-use-valid-qty-btn"
                            onClick={() => setQuantityInput(String(qtyValidation.nearestValidHigher))}
                            className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                          >
                            Pakai jumlah valid terdekat ({qtyValidation.nearestValidHigher}{' '}
                            {selectedVariant.moq.unitOfMeasure})
                          </button>
                          {qtyValidation.canRequestException && (
                            <button
                              type="button"
                              data-testid="pdp-request-exception-btn"
                              onClick={() => handleAdd('rfq', true)}
                              className="rounded-sm bg-[var(--accent-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)]"
                            >
                              Ajukan pengecualian ke RFQ
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="pdp-line-note"
                    className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1"
                  >
                    Catatan Spesifikasi / Kemasan per Baris (Opsional)
                  </label>
                  <input
                    id="pdp-line-note"
                    type="text"
                    value={lineNote}
                    onChange={(e) => setLineNote(e.target.value)}
                    placeholder="Contoh: stiker label khusus, COA lot, target jadwal kirim"
                    className="w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>
              </div>

              {/* Verified Attributes & Certifications (NO supplier names or margins — S-02) */}
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-3.5 text-xs">
                <dl className="divide-y divide-[var(--border-subtle)]">
                  <div className="flex justify-between gap-3 py-1.5">
                    <dt className="text-[var(--text-secondary)]">Grade / Spesifikasi</dt>
                    <dd className="font-mono font-medium text-[var(--text-primary)]">
                      {selectedVariant.grade}
                    </dd>
                  </div>
                  {selectedVariant.attributes.map((attr) => (
                    <div key={attr.label} className="flex justify-between gap-3 py-1.5">
                      <dt className="text-[var(--text-secondary)]">{attr.label}</dt>
                      <dd className="font-mono font-medium text-[var(--text-primary)]">
                        {attr.value}
                      </dd>
                    </div>
                  ))}
                  {activeProduct.verifiedCertifications.length > 0 && (
                    <div className="flex justify-between gap-3 py-1.5">
                      <dt className="text-[var(--text-secondary)]">Dokumen Terverifikasi</dt>
                      <dd className="text-right font-medium text-[var(--text-primary)]">
                        {activeProduct.verifiedCertifications.join(' · ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {commodity && (
                <div className="flex items-start gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]/60 p-2.5 text-[11px] text-[var(--text-secondary)]">
                  <ShieldAlert
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-[var(--text-primary)]">
                      HS {commodity.hsCodeReference}:
                    </strong>{' '}
                    {commodity.hsVerificationNote}
                  </span>
                </div>
              )}

              {feedback && (
                <div
                  data-testid="pdp-cart-feedback"
                  className={`rounded-sm border p-2.5 text-xs font-medium ${
                    feedback.type === 'ok'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {feedback.msg}
                </div>
              )}
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-4">
              {resolvedPrice.directPurchaseEligible && (
                <button
                  type="button"
                  data-testid="pdp-add-direct-btn"
                  disabled={!qtyValidation.valid}
                  onClick={() => handleAdd('direct', false)}
                  className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tambah ke Keranjang Direct</span>
                </button>
              )}

              <button
                type="button"
                data-testid="pdp-add-rfq-btn"
                onClick={() => handleAdd('rfq', qtyValidation.canRequestException)}
                className="inline-flex items-center gap-2 rounded-sm border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)] transition-colors"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah ke Keranjang RFQ</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestRfq(activeProduct.productId, selectedVariant.variantId, numericQuantity);
                }}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
              >
                <span>Buka Formulir RFQ</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {commodity && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCosting(commodity.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Costing</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
