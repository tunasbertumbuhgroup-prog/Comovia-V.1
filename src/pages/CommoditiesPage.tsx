import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, ChevronRight, FileText } from 'lucide-react';
import type {
  CommodityCategory,
  CommoditySpec,
  MarketDivision,
  PublishedCatalogItem,
} from '../types/domain';
import { useLanguage } from '../i18n/LanguageContext';
import { getWorkspaceText } from '../i18n/workspaceText';
import { getStoryText } from '../i18n/storyTranslations';
import { useRouteSeo } from '../utils/seoMeta';
import { formatMoney, getStockCopy } from '../utils/catalogPricing';
import { CommodityImage } from '../components/CommodityImage';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { ScrollReveal } from '../components/MotionPrimitives';
import type { OrderModalTarget } from '../components/OrderModal';

interface CommoditiesPageProps {
  commodities: CommoditySpec[];
  catalogItems: PublishedCatalogItem[];
  onOpenOrderModal: (target: OrderModalTarget) => void;
  onOpenCostingForCommodity: (commodityId: string) => void;
}

const DIVISION_ORDER: Array<{ id: 'all' | MarketDivision }> = [
  { id: 'commodities' },
  { id: 'fmcg' },
  { id: 'tech' },
  { id: 'future' },
  { id: 'all' },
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
}) => {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const { activeLanguage } = useLanguage();
  const wt = useMemo(() => getWorkspaceText(activeLanguage.baseCode), [activeLanguage.baseCode]);
  const story = useMemo(() => getStoryText(activeLanguage.baseCode), [activeLanguage.baseCode]);

  useRouteSeo(
    `${story.pages.commoditiesTitle} — COMOVIA®`,
    story.pages.commoditiesLead,
    slug ? `/commodities/${slug}` : '/commodities'
  );

  const initialDivision = (searchParams.get('division') as 'all' | MarketDivision) || 'commodities';
  const initialCategory = (searchParams.get('category') as 'all' | CommodityCategory) || 'all';
  const queryItem = searchParams.get('item');

  const [activeDivision, setActiveDivision] = useState<'all' | MarketDivision>(initialDivision);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CommodityCategory>(initialCategory);
  const [selectedSupplierCompany, setSelectedSupplierCompany] = useState<string>('all');
  const [selectedProductCategory, setSelectedProductCategory] = useState<string>('all');
  const [selectedCommodity, setSelectedCommodity] = useState<CommoditySpec | null>(null);

  useEffect(() => {
    const targetSlug = slug || queryItem;
    if (!targetSlug) return;
    const match = commodities.find((c) => c.id === targetSlug);
    if (match) {
      setSelectedCommodity(match);
    }
  }, [slug, queryItem, commodities]);

  const divisionLabelMap: Record<'all' | MarketDivision, string> = {
    commodities: wt.publicMenu.divisionCommodities,
    fmcg: wt.publicMenu.divisionFmcg,
    tech: wt.publicMenu.divisionTech,
    future: wt.publicMenu.divisionFuture,
    all: wt.publicMenu.divisionAll,
  };

  const filteredCommodities = useMemo(() => {
    if (categoryFilter === 'all') return commodities;
    return commodities.filter((c) => c.category === categoryFilter);
  }, [commodities, categoryFilter]);

  const fmcgPublishedItems = useMemo(
    () => catalogItems.filter((item) => item.publishedToPublic && item.division === 'fmcg'),
    [catalogItems]
  );

  const fmcgSuppliers = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of fmcgPublishedItems) {
      const comp = (item.supplierCompany || item.originOrVendor || 'COMOVIA Partner').trim();
      counts.set(comp, (counts.get(comp) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [fmcgPublishedItems]);

  const fmcgCategoriesForSupplier = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of fmcgPublishedItems) {
      const comp = (item.supplierCompany || item.originOrVendor || 'COMOVIA Partner').trim();
      if (selectedSupplierCompany !== 'all' && comp !== selectedSupplierCompany) continue;
      const cat = (item.productCategory || item.categoryLabel || 'General').trim();
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [fmcgPublishedItems, selectedSupplierCompany]);

  const publicCatalogItems = useMemo(() => {
    return catalogItems.filter((item) => {
      if (!item.publishedToPublic) return false;
      if (activeDivision !== 'all' && item.division !== activeDivision) return false;
      if (activeDivision === 'fmcg') {
        const comp = (item.supplierCompany || item.originOrVendor || 'COMOVIA Partner').trim();
        const cat = (item.productCategory || item.categoryLabel || 'General').trim();
        if (selectedSupplierCompany !== 'all' && comp !== selectedSupplierCompany) return false;
        if (selectedProductCategory !== 'all' && cat !== selectedProductCategory) return false;
      }
      return true;
    });
  }, [catalogItems, activeDivision, selectedSupplierCompany, selectedProductCategory]);

  return (
    <div className="bg-[#FAF9F6] text-[#1C1C1E]">
      <section className="border-b border-[#E5E2DC] bg-[#F4F2ED]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-medium tracking-[0.08em] text-[#6B1D2F]">
            {story.pages.commoditiesEyebrow}
          </p>
          <h1 className="mt-3 font-display text-[clamp(1.85rem,4.4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1C1E] [text-wrap:balance] break-words">
            {story.pages.commoditiesTitle}
          </h1>
          <p className="prose-measure mt-4 text-[15px] leading-[1.65] text-[#5A5A60]">
            {story.pages.commoditiesLead}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        {/* Division Segmented Controls */}
        <div
          className="flex flex-wrap items-center gap-2 border-b border-[#E5E2DC] pb-6"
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
                    setSelectedSupplierCompany('all');
                    setSelectedProductCategory('all');
                  }
                }}
                className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                    : 'border border-[#E5E2DC] bg-white text-[#5A5A60] hover:border-[#6B1D2F]/40 hover:text-[#1C1C1E]'
                }`}
              >
                {divisionLabelMap[tab.id]}
              </button>
            );
          })}
        </div>

        {/* Hierarchical FMCG Drill-Down */}
        {activeDivision === 'fmcg' && fmcgSuppliers.length > 0 && (
          <div className="mt-6 space-y-4 rounded-sm border border-[#E5E2DC] bg-[#F4F2ED] p-5">
            <nav
              aria-label="FMCG Hierarchy"
              className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A5A60]"
            >
              <span className="font-semibold text-[#1C1C1E]">{wt.publicMenu.divisionFmcg}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className={selectedSupplierCompany !== 'all' ? 'font-semibold text-[#6B1D2F]' : ''}>
                {selectedSupplierCompany === 'all'
                  ? wt.publicMenu.allSuppliers
                  : selectedSupplierCompany}
              </span>
              {selectedProductCategory !== 'all' && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-semibold text-[#1C1C1E]">{selectedProductCategory}</span>
                </>
              )}
            </nav>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#5A5A60]">
                <Building2 className="h-3.5 w-3.5 text-[#6B1D2F]" aria-hidden="true" />
                <span>{wt.publicMenu.supplierLabel}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSupplierCompany('all');
                    setSelectedProductCategory('all');
                  }}
                  className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedSupplierCompany === 'all'
                      ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                      : 'border border-[#E5E2DC] bg-white text-[#1C1C1E] hover:border-[#6B1D2F]'
                  }`}
                >
                  {wt.publicMenu.allSuppliers} ({fmcgPublishedItems.length})
                </button>
                {fmcgSuppliers.map((sup) => (
                  <button
                    key={sup.name}
                    type="button"
                    onClick={() => {
                      setSelectedSupplierCompany(sup.name);
                      setSelectedProductCategory('all');
                    }}
                    className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedSupplierCompany === sup.name
                        ? 'bg-[#6B1D2F] text-[#FAF9F6]'
                        : 'border border-[#E5E2DC] bg-white text-[#1C1C1E] hover:border-[#6B1D2F]'
                    }`}
                  >
                    {sup.name} ({sup.count})
                  </button>
                ))}
              </div>
            </div>

            {fmcgCategoriesForSupplier.length > 0 && (
              <div className="border-t border-[#E5E2DC] pt-3.5">
                <p className="mb-2 text-xs font-medium text-[#5A5A60]">
                  {wt.publicMenu.categoryLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProductCategory('all')}
                    className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedProductCategory === 'all'
                        ? 'bg-[#1C1C1E] text-[#FAF9F6]'
                        : 'border border-[#E5E2DC] bg-white text-[#5A5A60]'
                    }`}
                  >
                    {wt.publicMenu.allCategories}
                  </button>
                  {fmcgCategoriesForSupplier.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setSelectedProductCategory(cat.name)}
                      className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                        selectedProductCategory === cat.name
                          ? 'bg-[#1C1C1E] text-[#FAF9F6]'
                          : 'border border-[#E5E2DC] bg-white text-[#5A5A60]'
                      }`}
                    >
                      {cat.name} ({cat.count})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Core Export Commodities */}
        {(activeDivision === 'commodities' || activeDivision === 'all') && (
          <div className="mt-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-xs font-medium text-[#6B1D2F]">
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
                          ? 'bg-[#1C1C1E] text-[#FAF9F6]'
                          : 'text-[#5A5A60] hover:bg-[#F4F2ED] hover:text-[#1C1C1E]'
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
                  <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-[#E5E2DC] bg-white transition-colors duration-200 hover:border-[#6B1D2F]/50">
                    <div
                      className={`overflow-hidden bg-[#F4F2ED] ${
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
                        <p className="text-xs text-[#5A5A60]">
                          <span className="font-mono">{item.hsCodeReference.split('/')[0].trim()}</span>{' '}
                          <span aria-hidden="true">·</span> {item.origin.split(',')[0]}{' '}
                          <span aria-hidden="true">·</span> MOQ{' '}
                          <span className="tabular-nums">{item.moqMt}</span> MT
                        </p>
                        <h2 className="mt-2 font-display text-2xl font-semibold text-[#1C1C1E]">
                          {item.name}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#5A5A60]">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] pt-4">
                        <button
                          type="button"
                          onClick={() => setSelectedCommodity(item)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1C1E] hover:text-[#6B1D2F] transition-colors"
                        >
                          <span>View Specifications</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenOrderModal({
                                productId: item.id,
                                productName: item.name,
                                division: 'commodities',
                                unit: 'MT',
                                publicPrice: null,
                                currency: 'USD',
                                stockStatus: 'in_stock',
                              })
                            }
                            className="rounded-sm bg-[#6B1D2F] px-3.5 py-1.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#521422] transition-colors"
                          >
                            Order
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/contact?commodity=${item.id}`)}
                            className="text-xs font-medium text-[#6B1D2F] underline decoration-[#6B1D2F]/35 underline-offset-4 hover:decoration-[#6B1D2F]"
                          >
                            RFQ
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        )}

        {/* FMCG, Tech & Partner Published Catalog Items */}
        {publicCatalogItems.length > 0 && (
          <div className="mt-14">
            {activeDivision === 'all' && (
              <h2 className="mb-6 font-display text-3xl font-semibold text-[#1C1C1E]">
                Finished Goods, Solutions &amp; Partner Catalog
              </h2>
            )}
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {publicCatalogItems.map((item) => {
                const sc = getStockCopy(item.stockStatus);
                const isOos = item.stockStatus === 'out_of_stock';
                return (
                  <article
                    key={item.recordId}
                    className="flex flex-col overflow-hidden rounded-sm border border-[#E5E2DC] bg-white transition-colors duration-200 hover:border-[#6B1D2F]/50"
                  >
                    {item.imageUrl ? (
                      <div className="aspect-[4/3] overflow-hidden bg-[#F4F2ED]">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[4/3] items-center justify-center bg-[#F4F2ED] px-6 text-center text-[#5A5A60]">
                        <div>
                          <FileText className="mx-auto h-7 w-7 opacity-75" aria-hidden="true" />
                          <p className="mt-2 text-xs font-medium">
                            {item.productCategory || item.categoryLabel}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate text-[#5A5A60]">
                            {item.supplierCompany || item.productCategory || item.categoryLabel}
                          </span>
                          <span
                            className={`font-semibold shrink-0 ${
                              isOos ? 'text-[#6B1D2F]' : 'text-[#1C1C1E]'
                            }`}
                          >
                            {sc.labelId}
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-2xl font-semibold text-[#1C1C1E]">
                          {item.name}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#5A5A60]">
                          {item.summary}
                        </p>

                        <div className="mt-4 border-t border-[#E5E2DC] pt-3">
                          {item.publicPrice > 0 ? (
                            <p className="font-mono text-base font-semibold text-[#1C1C1E] tabular-nums">
                              {formatMoney(item.publicPrice, item.currency)}{' '}
                              <span className="text-xs font-normal text-[#5A5A60]">
                                / {item.unit}
                              </span>
                            </p>
                          ) : (
                            <p className="text-xs font-medium text-[#1C1C1E]">
                              Pricing confirmed upon RFQ
                            </p>
                          )}
                          <p className="mt-0.5 text-xs text-[#5A5A60]">{item.moqLabel}</p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenOrderModal({
                              productId: item.recordId,
                              productName: item.name,
                              division: item.division,
                              unit: item.unit,
                              publicPrice: item.publicPrice > 0 ? item.publicPrice : null,
                              currency: item.currency,
                              stockStatus: item.stockStatus,
                            })
                          }
                          className={`flex-1 rounded-sm px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] transition-colors ${
                            isOos
                              ? 'bg-[#1C1C1E] hover:bg-[#3A3A3D]'
                              : 'bg-[#6B1D2F] hover:bg-[#521422]'
                          }`}
                        >
                          {sc.ctaId}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <ProductDetailModal
        commodity={selectedCommodity}
        onClose={() => setSelectedCommodity(null)}
        onRequestRfq={(id) => navigate(`/contact?commodity=${id}`)}
        onOpenCosting={(id) => onOpenCostingForCommodity(id)}
      />
    </div>
  );
};
