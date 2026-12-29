import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Globe2,
  Layers,
  Lock,
  Scale,
  ShoppingBag,
} from 'lucide-react';
import type {
  CommodityCategory,
  CommoditySpec,
  MarketDivision,
  PublishedCatalogItem,
} from '../types/domain';
import type {
  CustomerAccountContext,
  MarketCode,
  PricingRuleRecord,
  PublicCatalogProduct,
  TransactionPath,
} from '../types/pricingCommerce';
import { useLanguage } from '../i18n/LanguageContext';
import { getWorkspaceText } from '../i18n/workspaceText';
import { getStoryText } from '../i18n/storyTranslations';
import { useRouteSeo } from '../utils/seoMeta';
import { CommodityImage } from '../components/CommodityImage';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { PricingDisplayPanel } from '../components/catalog/PricingDisplayPanel';
import { ScrollReveal } from '../components/MotionPrimitives';
import type { OrderModalTarget } from '../components/OrderModal';
import {
  buildPublicCatalogFromLegacyItem,
  DEMO_AUTHORIZED_CONTRACT_GROUP,
  FLEXIBLE_CATALOG_PRODUCTS,
  FLEXIBLE_PRICING_RULES,
} from '../data/flexibleCatalogFixtures';
import {
  resolvePricingDisplay,
  toPublicCustomerProduct,
} from '../utils/flexiblePricingEngine';

interface CommoditiesPageProps {
  commodities: CommoditySpec[];
  catalogItems: PublishedCatalogItem[];
  onOpenOrderModal: (target: OrderModalTarget) => void;
  onOpenCostingForCommodity: (commodityId: string) => void;
  market?: MarketCode;
  onMarketChange?: (market: MarketCode) => void;
  customerContext?: CustomerAccountContext;
  onToggleDemoContractAccount?: () => void;
  pricingRules?: PricingRuleRecord[];
  onAddToCart?: (params: {
    product: PublicCatalogProduct;
    variantId: string;
    market: MarketCode;
    quantity: number;
    requestedPath: TransactionPath;
    isExceptionRequest?: boolean;
    notes?: string;
  }) => { ok: boolean; error?: string };
}

const DIVISION_ORDER: Array<{ id: 'all' | MarketDivision }> = [
  { id: 'all' },
  { id: 'commodities' },
  { id: 'fmcg' },
  { id: 'tech' },
  { id: 'future' },
];

const CATEGORY_OPTIONS: Array<{ id: 'all' | CommodityCategory; label: string }> = [
  { id: 'all', label: 'All Commodities' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'sweeteners', label: 'Coconut Sugar' },
  { id: 'oils', label: 'Oils (VCO)' },
  { id: 'biomass', label: 'Copra' },
  { id: 'industrial', label: 'Charcoal Briquette' },
];

export const CommoditiesPage: React.FC<CommoditiesPageProps> = ({
  commodities,
  catalogItems,
  onOpenOrderModal,
  onOpenCostingForCommodity,
  market: controlledMarket,
  onMarketChange,
  customerContext: controlledCustomer,
  onToggleDemoContractAccount,
  pricingRules = FLEXIBLE_PRICING_RULES,
  onAddToCart,
}) => {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const { activeLanguage } = useLanguage();
  const wt = useMemo(() => getWorkspaceText(activeLanguage.baseCode), [activeLanguage.baseCode]);
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);
  const locale: 'id-ID' | 'en-US' = activeLanguage.baseCode === 'id' ? 'id-ID' : 'en-US';
  const isId = locale === 'id-ID';

  useRouteSeo(
    `${story.pages.commoditiesTitle} — COMOVIA®`,
    story.pages.commoditiesLead,
    slug ? `/commodities/${slug}` : '/commodities'
  );

  const initialDivision = (searchParams.get('division') as 'all' | MarketDivision) || 'all';
  const initialCategory = (searchParams.get('category') as 'all' | CommodityCategory) || 'all';
  const queryItem = searchParams.get('item');

  const [activeDivision, setActiveDivision] = useState<'all' | MarketDivision>(initialDivision);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CommodityCategory>(initialCategory);
  const [selectedProductCategory, setSelectedProductCategory] = useState<string>('all');
  const [selectedCommodity, setSelectedCommodity] = useState<CommoditySpec | null>(null);
  const [selectedPublicProduct, setSelectedPublicProduct] =
    useState<PublicCatalogProduct | null>(null);

  const [localMarket, setLocalMarket] = useState<MarketCode>('ID_DOMESTIC');
  const [localContractEnabled, setLocalContractEnabled] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([
    'COM-MYR-001',
    'COM-SW-002',
    'COM-COF-003',
  ]);
  const [cardToast, setCardToast] = useState<string | null>(null);

  const activeMarket = controlledMarket ?? localMarket;
  const setMarket = (next: MarketCode) => {
    if (onMarketChange) onMarketChange(next);
    else setLocalMarket(next);
  };

  const activeCustomer: CustomerAccountContext = useMemo(() => {
    if (controlledCustomer) return controlledCustomer;
    return localContractEnabled
      ? {
          isAuthenticated: true,
          customerId: 'cust-demo-b2b',
          accountId: DEMO_AUTHORIZED_CONTRACT_GROUP,
          companyName: 'Nusantara Foods Pte Ltd (DEMO)',
          segment: 'contract_b2b',
          approvedAccountIds: [DEMO_AUTHORIZED_CONTRACT_GROUP],
        }
      : {
          isAuthenticated: false,
          customerId: null,
          accountId: null,
          segment: 'guest',
          approvedAccountIds: [],
        };
  }, [controlledCustomer, localContractEnabled]);

  const hasContractAccess = activeCustomer.approvedAccountIds.includes(
    DEMO_AUTHORIZED_CONTRACT_GROUP
  );

  // Merge verified hybrid catalog products + legacy published items (WITHOUT leaking supplierCompany/COGS — S-02)
  const { unifiedProducts, combinedRules } = useMemo(() => {
    const fixtureIds = new Set(FLEXIBLE_CATALOG_PRODUCTS.map((p) => p.productId));
    const mappedLegacyProducts: PublicCatalogProduct[] = [];
    const mappedLegacyRules: PricingRuleRecord[] = [];

    for (const item of catalogItems) {
      if (!item.publishedToPublic || fixtureIds.has(item.recordId)) continue;
      const mapped = buildPublicCatalogFromLegacyItem(item);
      mappedLegacyProducts.push(toPublicCustomerProduct(mapped.product));
      mappedLegacyRules.push(...mapped.rules);
    }

    return {
      unifiedProducts: [
        ...FLEXIBLE_CATALOG_PRODUCTS.map((p) => toPublicCustomerProduct(p)),
        ...mappedLegacyProducts,
      ],
      combinedRules: [...pricingRules, ...mappedLegacyRules],
    };
  }, [catalogItems, pricingRules]);

  useEffect(() => {
    const targetSlug = slug || queryItem;
    if (!targetSlug) return;
    const matchPub = unifiedProducts.find((p) => p.productId === targetSlug);
    if (matchPub) {
      setSelectedPublicProduct(matchPub);
      setSelectedCommodity(null);
      return;
    }
    const match = commodities.find((c) => c.id === targetSlug);
    if (match) {
      setSelectedCommodity(match);
      setSelectedPublicProduct(null);
    }
  }, [slug, queryItem, commodities, unifiedProducts]);

  const divisionLabelMap: Record<'all' | MarketDivision, string> = {
    all: wt.publicMenu.divisionAll,
    commodities: wt.publicMenu.divisionCommodities,
    fmcg: wt.publicMenu.divisionFmcg,
    tech: wt.publicMenu.divisionTech,
    future: wt.publicMenu.divisionFuture,
  };

  const fmcgCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const prod of unifiedProducts) {
      if (prod.division !== 'fmcg') continue;
      counts.set(prod.categoryLabel, (counts.get(prod.categoryLabel) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [unifiedProducts]);

  const filteredUnifiedProducts = useMemo(() => {
    return unifiedProducts.filter((prod) => {
      if (!prod.published) return false;
      if (activeDivision !== 'all' && prod.division !== activeDivision) return false;
      if (
        activeDivision === 'fmcg' &&
        selectedProductCategory !== 'all' &&
        prod.categoryLabel !== selectedProductCategory
      ) {
        return false;
      }
      return true;
    });
  }, [unifiedProducts, activeDivision, selectedProductCategory]);

  const filteredCommodities = useMemo(() => {
    if (categoryFilter === 'all') return commodities;
    return commodities.filter((c) => c.category === categoryFilter);
  }, [commodities, categoryFilter]);

  const comparedProducts = useMemo(
    () => unifiedProducts.filter((p) => compareIds.includes(p.productId)).slice(0, 3),
    [unifiedProducts, compareIds]
  );

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.length > 1 ? prev.filter((id) => id !== productId) : prev;
      }
      return [...prev.slice(-2), productId];
    });
  };

  const handleQuickAdd = (product: PublicCatalogProduct, requestedPath: TransactionPath) => {
    const variant = product.variants[0];
    if (!variant) return;
    if (!onAddToCart) {
      onOpenOrderModal({
        productId: product.productId,
        productName: product.name,
        division: product.division,
        unit: variant.moq.unitOfMeasure,
        publicPrice: null,
        currency: activeMarket === 'GLOBAL_EXPORT' ? 'USD' : 'IDR',
        stockStatus: 'in_stock',
      });
      return;
    }
    const res = onAddToCart({
      product,
      variantId: variant.variantId,
      market: activeMarket,
      quantity: variant.moq.minimumQuantity,
      requestedPath,
    });
    if (res.ok) {
      setCardToast(
        requestedPath === 'direct'
          ? `${product.name} ditambahkan ke Keranjang Pembelian Langsung.`
          : `${product.name} ditambahkan ke Keranjang Permintaan Penawaran (RFQ).`
      );
      window.setTimeout(() => setCardToast(null), 3200);
    } else if (res.error) {
      setCardToast(res.error);
      window.setTimeout(() => setCardToast(null), 3500);
    }
  };

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Page Hero */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.08em] text-[var(--accent-primary)]">
                {story.pages.commoditiesEyebrow}
              </p>
              <h1 className="mt-2.5 font-display text-[clamp(1.85rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-tight text-[var(--text-primary)] [text-wrap:balance] break-words">
                {story.pages.commoditiesTitle}
              </h1>
              <p className="prose-measure mt-3 text-[15px] leading-[1.65] text-[var(--text-secondary)]">
                {story.pages.commoditiesLead}
              </p>
            </div>

            {/* Market + Account Pricing Controls (§4, §5.4) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <select
                  aria-label="Pilih Pasar dan Mata Uang"
                  data-testid="catalog-market-switcher"
                  value={activeMarket}
                  onChange={(e) => setMarket(e.target.value as MarketCode)}
                  className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="ID_DOMESTIC">Pasar Domestik (IDR)</option>
                  <option value="GLOBAL_EXPORT">Pasar Ekspor Global (USD)</option>
                </select>
              </div>

              <button
                type="button"
                data-testid="demo-contract-account-toggle"
                onClick={() => {
                  if (onToggleDemoContractAccount) onToggleDemoContractAccount();
                  else setLocalContractEnabled((prev) => !prev);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  hasContractAccess
                    ? 'border-violet-600/40 bg-violet-500/12 text-violet-700 dark:text-violet-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                {hasContractAccess ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Akun Kontrak Aktif (DEMO)</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>Simulasi Akun Kontrak (DEMO)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        {cardToast && (
          <div
            data-testid="catalog-cart-toast"
            className="mb-6 rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200"
          >
            {cardToast}
          </div>
        )}

        {/* Division Segmented Controls */}
        <div
          className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-5"
          role="tablist"
          aria-label="Filter portfolio division"
        >
          {DIVISION_ORDER.map((tab) => {
            const active = activeDivision === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveDivision(tab.id);
                  if (tab.id !== 'fmcg') {
                    setSelectedProductCategory('all');
                  }
                }}
                className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/50 hover:text-[var(--text-primary)]'
                }`}
              >
                {divisionLabelMap[tab.id]}
              </button>
            );
          })}
        </div>

        {/* Category-Only FMCG Drill-Down (NO Supplier Identities exposed — S-02) */}
        {activeDivision === 'fmcg' && fmcgCategories.length > 0 && (
          <div className="mt-6 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <Layers className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{wt.publicMenu.categoryLabel}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedProductCategory('all')}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedProductCategory === 'all'
                    ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {wt.publicMenu.allCategories}
              </button>
              {fmcgCategories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedProductCategory(cat.name)}
                  className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedProductCategory === cat.name
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Hybrid Pricing Catalog Section */}
        <div className="mt-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                {isId
                  ? 'Katalog Produk & Skema Harga Fleksibel'
                  : 'Product Catalog & Flexible Pricing'}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {isId
                  ? 'Satu katalog dengan 5 mode visibilitas terverifikasi. Data contoh bertanda DEMO adalah fixture pengujian non-mengikat.'
                  : 'Unified catalog with 5 verified pricing visibility modes. Entries marked DEMO are non-binding test fixtures.'}
              </p>
            </div>
          </div>

          <div
            data-testid="hybrid-catalog-grid"
            className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredUnifiedProducts.map((prod) => {
              const primaryVariant = prod.variants[0];
              if (!primaryVariant) return null;
              const resolved = resolvePricingDisplay({
                product: prod,
                variantId: primaryVariant.variantId,
                market: activeMarket,
                customer: activeCustomer,
                rules: combinedRules,
                locale,
              });
              const isCompared = compareIds.includes(prod.productId);

              return (
                <article
                  key={prod.productId}
                  data-testid={`catalog-card-${prod.productId}`}
                  className="flex flex-col overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors duration-200 hover:border-[var(--accent-primary)]/50"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-surface-warm)]">
                    <CommodityImage
                      src={prod.imageUrl}
                      alt={prod.name}
                      title={prod.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
                        <span className="truncate font-medium">{prod.categoryLabel}</span>
                        <span className="font-mono shrink-0">{prod.sku}</span>
                      </div>

                      <div>
                        <h3 className="font-display text-xl font-semibold text-[var(--text-primary)] leading-snug">
                          {prod.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {isId ? prod.summaryId : prod.summaryEn}
                        </p>
                      </div>

                      <PricingDisplayPanel
                        resolved={resolved}
                        moq={primaryVariant.moq}
                        isDemo={prod.isDemo}
                        compact={true}
                        locale={locale}
                        onRequestSignInOrDemoAccount={() => {
                          if (onToggleDemoContractAccount) onToggleDemoContractAccount();
                          else setLocalContractEnabled(true);
                        }}
                      />

                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {prod.variants.length}{' '}
                        {isId ? 'pilihan varian/grade' : 'variant/grade options'} ·{' '}
                        {prod.verifiedOrigin}
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3.5">
                      <div className="flex flex-wrap gap-2">
                        {resolved.directPurchaseEligible && (
                          <button
                            type="button"
                            data-testid={`card-add-direct-${prod.productId}`}
                            onClick={() => handleQuickAdd(prod, 'direct')}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm bg-[var(--accent-primary)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Beli Langsung</span>
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid={`card-add-rfq-${prod.productId}`}
                          onClick={() => handleQuickAdd(prod, 'rfq')}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                            resolved.directPurchaseEligible
                              ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                              : 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)]'
                          }`}
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {resolved.directPurchaseEligible ? 'Tambah RFQ' : 'Minta Penawaran'}
                          </span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          data-testid={`card-detail-btn-${prod.productId}`}
                          onClick={() => {
                            setSelectedPublicProduct(prod);
                            setSelectedCommodity(null);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                        >
                          <span>Detail, Varian &amp; MOQ</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleCompare(prod.productId)}
                          className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[11px] font-medium transition-colors ${
                            isCompared
                              ? 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <Scale className="h-3 w-3" aria-hidden="true" />
                          <span>{isCompared ? 'Dibandingkan' : 'Bandingkan'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Product Comparison Matrix (§7.3 — Never fabricates public numeric pricing) */}
        {comparedProducts.length > 0 && (
          <div
            data-testid="verified-product-comparison"
            className="mt-14 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {isId ? 'Perbandingan Produk Terverifikasi' : 'Verified Product Comparison'}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {isId
                    ? 'Hanya atribut terverifikasi yang dibandingkan. Produk quote-only menampilkan “Request a Quote”.'
                    : 'Only verified attributes compared. Quote-led items explicitly state “Request a Quote”.'}
                </p>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                {activeMarket === 'GLOBAL_EXPORT' ? 'USD · Ekspor' : 'IDR · Domestik'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    <th className="py-2.5 pr-4 font-semibold">Atribut</th>
                    {comparedProducts.map((prod) => (
                      <th key={prod.productId} className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">
                        {prod.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <tr>
                    <td className="py-2.5 pr-4 text-[var(--text-secondary)]">Grade Utama</td>
                    {comparedProducts.map((prod) => (
                      <td key={prod.productId} className="py-2.5 px-3 font-medium">
                        {prod.variants[0]?.grade ?? '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-[var(--text-secondary)]">Kemasan &amp; Satuan</td>
                    {comparedProducts.map((prod) => (
                      <td key={prod.productId} className="py-2.5 px-3">
                        {prod.variants[0]?.packaging} ({prod.variants[0]?.unitOfMeasure})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-[var(--text-secondary)]">MOQ &amp; Kelipatan</td>
                    {comparedProducts.map((prod) => {
                      const m = prod.variants[0]?.moq;
                      return (
                        <td key={prod.productId} className="py-2.5 px-3 font-mono tabular-nums">
                          {m ? `${m.minimumQuantity} ${m.unitOfMeasure} (×${m.orderMultiple})` : '—'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-[var(--text-secondary)]">Mode Harga &amp; Nilai</td>
                    {comparedProducts.map((prod) => {
                      const v = prod.variants[0];
                      const r = resolvePricingDisplay({
                        product: prod,
                        variantId: v?.variantId,
                        market: activeMarket,
                        customer: activeCustomer,
                        rules: combinedRules,
                        locale,
                      });
                      return (
                        <td key={prod.productId} className="py-2.5 px-3 font-mono font-semibold">
                          {r.numericLocked ? 'Masuk Akun Kontrak' : r.headlineId}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Core Export Commodities */}
        {(activeDivision === 'commodities' || activeDivision === 'all') && (
          <div className="mt-14 border-t border-[var(--border-subtle)] pt-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-xs font-medium text-[var(--accent-primary)]">
                Core Indonesian Export Commodities
              </p>
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Filter core commodities by category"
              >
                {CATEGORY_OPTIONS.map((opt) => {
                  const active = categoryFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategoryFilter(opt.id)}
                      className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredCommodities.map((item, idx) => (
                <ScrollReveal
                  key={item.id}
                  delay={idx * 0.04}
                  className={idx === 0 && categoryFilter === 'all' ? 'lg:col-span-2' : ''}
                >
                  <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors duration-200 hover:border-[var(--accent-primary)]/50">
                    <div
                      className={`overflow-hidden bg-[var(--bg-surface-warm)] ${
                        idx === 0 && categoryFilter === 'all' ? 'aspect-[16/8]' : 'aspect-[4/3]'
                      }`}
                    >
                      <CommodityImage
                        src={item.imageUrl}
                        alt={item.name}
                        title={item.shortName}
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-xs text-[var(--text-secondary)]">
                          <span className="font-mono">{item.hsCodeReference.split('/')[0].trim()}</span>{' '}
                          <span aria-hidden="true">·</span> {item.origin.split(',')[0]}{' '}
                          <span aria-hidden="true">·</span> MOQ{' '}
                          <span className="tabular-nums">{item.moqMt}</span> MT
                        </p>
                        <h3 className="mt-2 font-display text-2xl font-semibold text-[var(--text-primary)]">
                          {item.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCommodity(item);
                            setSelectedPublicProduct(null);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                        >
                          <span>Detail &amp; Konfigurasi RFQ</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/contact?commodity=${item.id}`)}
                          className="rounded-sm bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] transition-colors"
                        >
                          Request a Quote
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        )}
      </section>

      <ProductDetailModal
        commodity={selectedCommodity}
        publicProduct={selectedPublicProduct}
        pricingRules={combinedRules}
        market={activeMarket}
        customerContext={activeCustomer}
        onMarketChange={setMarket}
        onEnableDemoContractAccount={() => {
          if (onToggleDemoContractAccount) onToggleDemoContractAccount();
          else setLocalContractEnabled(true);
        }}
        onAddToCart={onAddToCart}
        onClose={() => {
          setSelectedCommodity(null);
          setSelectedPublicProduct(null);
        }}
        onRequestRfq={(id, varId, qty) =>
          navigate(
            `/contact?commodity=${encodeURIComponent(id)}${
              varId ? `&variant=${encodeURIComponent(varId)}` : ''
            }${qty ? `&qty=${qty}` : ''}`
          )
        }
        onOpenCosting={(id) => onOpenCostingForCommodity(id)}
      />
    </div>
  );
};
