import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Lock,
  Package,
  Search,
  Sparkles,
  Tag,
} from 'lucide-react';
import type {
  AdvancedCommercialTerms,
  CatalogueSubmissionMode,
  ExtractedFieldProvenance,
  HubCatalogueProduct,
  PartnerOrganization,
  ProductCategorySchemaKey,
  SupplierPriceOffer,
  SupplierTeamRole,
} from '../../types/partnerHub';
import type { PartnerHubCopy } from '../../i18n/partnerHubText';
import {
  buildSafeDraftProvenanceFromText,
  PRODUCT_CATEGORY_SCHEMAS,
} from '../../utils/partnerHub/aiSanitizer';
import {
  authorizePartnerAction,
  canCatalogueSubmitToReview,
  validatePriceSubmission,
} from '../../utils/partnerHub/stateMachines';
import { auth } from '../../lib/firebase';
import { getFirebaseAuthHeaders } from '../../services/authHeaders';

interface Props {
  pt: PartnerHubCopy;
  mode: 'catalogue' | 'offers';
  org: PartnerOrganization;
  memberRole: SupplierTeamRole;
  products: HubCatalogueProduct[];
  offers: SupplierPriceOffer[];
  onCreateCatalogueDraft: (product: HubCatalogueProduct) => void;
  onConfirmProvenanceAndSubmit: (productId: string, updatedProvenance: ExtractedFieldProvenance[], finalAttrs: Record<string, string>) => void;
  onSubmitPrivateOffer: (offer: SupplierPriceOffer) => void;
}

export const PartnerHubCatalogueAndOffersView: React.FC<Props> = ({
  pt,
  mode,
  org,
  memberRole,
  products,
  offers,
  onCreateCatalogueDraft,
  onConfirmProvenanceAndSubmit,
  onSubmitPrivateOffer,
}) => {
  const isId = pt.isId;

  // Catalogue states
  const [searchTerm, setSearchTerm] = useState('');
  const [entryMode, setEntryMode] = useState<CatalogueSubmissionMode>('HYBRID');
  const [catSchema, setCatSchema] = useState<ProductCategorySchemaKey>('agriculture');
  const [prodName, setProdName] = useState('');
  const [variantLabel, setVariantLabel] = useState('');
  const [unit, setUnit] = useState('kg');
  const [originLoc, setOriginLoc] = useState(org.locations[0]?.regionCity || 'Indonesia');
  const [summaryText, setSummaryText] = useState('');
  const [rawSourceText, setRawSourceText] = useState('');
  const [sourceFileName, setSourceFileName] = useState('katalog_mitra.txt');
  const [attachPriceLater, setAttachPriceLater] = useState(true);
  const [extractBusy, setExtractBusy] = useState(false);
  const [injectionWarn, setInjectionWarn] = useState(false);
  const [draftProvenance, setDraftProvenance] = useState<ExtractedFieldProvenance[]>([]);
  const [manualAttrs, setManualAttrs] = useState<Record<string, string>>({});
  const [catalogueFeedback, setCatalogueFeedback] = useState('');

  // Private Pricing states (Basic by default, Advanced collapsed)
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || '');
  const [offeredPrice, setOfferedPrice] = useState('');
  const [currency, setCurrency] = useState<'IDR' | 'USD' | 'EUR' | 'SGD'>('IDR');
  const [priceUnit, setPriceUnit] = useState('kg');
  const [showAdvancedTerms, setShowAdvancedTerms] = useState(false);
  const [advTerms, setAdvTerms] = useState<AdvancedCommercialTerms>({});
  const [priceFeedback, setPriceFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const canManageCatalogue = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'manage_catalogue_drafts',
  }).allowed;

  const canViewOrSubmitPrice =
    authorizePartnerAction({
      actorType: 'supplier',
      actorOrgId: org.id,
      targetOrgId: org.id,
      supplierRole: memberRole,
      action: 'submit_private_price',
    }).allowed || memberRole === 'finance';

  const canEditPrice = authorizePartnerAction({
    actorType: 'supplier',
    actorOrgId: org.id,
    targetOrgId: org.id,
    supplierRole: memberRole,
    action: 'submit_private_price',
  }).allowed;

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.productMasterName.toLowerCase().includes(q) ||
        p.variantLabel.toLowerCase().includes(q) ||
        p.originLocation.toLowerCase().includes(q)
    );
  }, [products, searchTerm]);

  const handleRunAiDraftExtraction = async () => {
    if (!rawSourceText.trim()) return;
    setExtractBusy(true);
    setInjectionWarn(false);
    setCatalogueFeedback('');

    try {
      let resultDraft = buildSafeDraftProvenanceFromText({
        rawText: rawSourceText,
        fileName: sourceFileName,
        categorySchema: catSchema,
      });

      if (auth.currentUser?.emailVerified) {
        try {
          const authHeaders = await getFirebaseAuthHeaders();
          const res = await fetch('/api/partner-hub/extract-catalogue', {
            method: 'POST',
            headers: {
              ...authHeaders,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              rawText: rawSourceText,
              fileName: sourceFileName,
              categorySchema: catSchema,
            }),
          });
          if (res.ok) {
            const payload = await res.json();
            if (payload?.draft) {
              resultDraft = payload.draft;
            }
          }
        } catch {
          // Local deterministic parser already holds safe fallback
        }
      }

      if (resultDraft.injectionBlocked) {
        setInjectionWarn(true);
      }
      if (resultDraft.productName && !prodName.trim()) {
        setProdName(resultDraft.productName);
      }
      if (resultDraft.unit) {
        setUnit(resultDraft.unit.toLowerCase());
      }
      setDraftProvenance(resultDraft.provenanceFields);
      const prefillAttrs: Record<string, string> = {};
      for (const f of resultDraft.provenanceFields) {
        if (f.extractedValue) prefillAttrs[f.fieldKey] = f.extractedValue;
      }
      setManualAttrs((prev) => ({ ...prefillAttrs, ...prev }));
    } finally {
      setExtractBusy(false);
    }
  };

  const handleSaveAndSubmitCatalogue = (e: React.FormEvent) => {
    e.preventDefault();
    setCatalogueFeedback('');
    const now = new Date().toISOString();

    const updatedProv = draftProvenance.map((f) => ({
      ...f,
      confirmedValue: manualAttrs[f.fieldKey]?.trim() || f.extractedValue || null,
    }));

    const candidate: HubCatalogueProduct = {
      id: `PRD-${Date.now().toString(36).toUpperCase()}`,
      organizationId: org.id,
      productMasterName: prodName.trim(),
      variantLabel: variantLabel.trim() || (isId ? 'Varian Standar' : 'Standard Variant'),
      categorySchema: catSchema,
      submissionMode: entryMode,
      state: 'SUPPLIER_REVIEW',
      unit: unit.trim() || 'kg',
      originLocation: originLoc.trim() || org.country,
      summary: summaryText.trim() || prodName.trim(),
      attributes: manualAttrs,
      hasPriceAttached: !attachPriceLater,
      sourceFileName: entryMode === 'MANUAL' ? undefined : sourceFileName,
      provenanceFields: updatedProv,
      createdAt: now,
      updatedAt: now,
    };

    const gate = canCatalogueSubmitToReview(candidate);
    if (!gate.allowed) {
      setCatalogueFeedback(gate.reason || 'Complete required fields and confirm flagged AI values.');
      return;
    }

    onCreateCatalogueDraft({ ...candidate, state: 'SUBMITTED' });
    setProdName('');
    setVariantLabel('');
    setSummaryText('');
    setRawSourceText('');
    setDraftProvenance([]);
    setManualAttrs({});
    setCatalogueFeedback(
      isId
        ? 'Produk dikirim ke antrean pemeriksaan internal COMOVIA (belum dipublikasikan ke pembeli hingga disetujui).'
        : 'Product submitted to internal COMOVIA review queue (separate from public buyer publication).'
    );
  };

  if (mode === 'catalogue') {
    const schemaDefs = PRODUCT_CATEGORY_SCHEMAS[catSchema] || [];

    return (
      <div className="space-y-6">
        {/* Catalogue List */}
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E5E2DC] pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#6B1D2F]" />
              <h2 className="font-display text-2xl font-semibold">
                {isId ? `Katalog Produk Organisasi (${products.length})` : `Organization Product Catalogue (${products.length})`}
              </h2>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5A5A60]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isId ? 'Cari produk atau varian…' : 'Search product or variant…'}
                className="w-full rounded-sm border border-[#E5E2DC] pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredProducts.map((p) => (
              <div key={p.id} className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#1C1C1E]">{p.productMasterName}</p>
                    <p className="text-[11px] text-[#5A5A60]">
                      {p.variantLabel} · {pt.schemaCategories[p.categorySchema]} · {p.originLocation}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#6B1D2F]">
                    {pt.catalogueStates[p.state]}
                  </span>
                </div>

                <p className="text-[#5A5A60]">{p.summary}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DC] pt-2 text-[11px] text-[#5A5A60]">
                  <span>
                    {p.hasPriceAttached
                      ? isId
                        ? 'Harga terkait tersedia (Privat)'
                        : 'Private price linked'
                      : isId
                      ? 'Tanpa harga awal (Siap RFQ)'
                      : 'No initial price (RFQ-ready)'}
                  </span>
                  <span>
                    {isId ? 'Mode' : 'Mode'}: {p.submissionMode}
                  </span>
                </div>

                {p.state === 'SUPPLIER_REVIEW' && p.provenanceFields.length > 0 && canManageCatalogue && (
                  <div className="mt-2 rounded-sm border border-amber-200 bg-amber-50 p-2.5 space-y-1.5">
                    <p className="font-semibold text-amber-950">
                      {isId ? 'Menunggu Konfirmasi Nilai Ekstraksi AI:' : 'Confirm AI Draft Values Before Submit:'}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirmProvenanceAndSubmit(
                          p.id,
                          p.provenanceFields.map((f) => ({
                            ...f,
                            confirmedValue: f.extractedValue,
                            supplierConfirmed: true,
                            flaggedForReview: false,
                          })),
                          p.attributes
                        )
                      }
                      className="rounded-sm bg-[#6B1D2F] px-3 py-1 text-[11px] font-semibold text-white"
                    >
                      {isId ? 'Konfirmasi & Ajukan Review Internal' : 'Confirm & Submit for Review'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Add Product (AI Upload / Manual / Hybrid) */}
        {canManageCatalogue && (
          <form onSubmit={handleSaveAndSubmitCatalogue} className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC] pb-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1C1C1E]">
                  {isId ? 'Tambah Produk Katalog (AI / Manual / Hybrid)' : 'Add Catalogue Product (3 Submission Modes)'}
                </h3>
                <p className="mt-1 text-xs text-[#5A5A60]">
                  {isId
                    ? 'Ekstraksi AI selalu menghasilkan draf dengan sumber & tingkat keyakinan. Kolom yang kosong tetap dibiarkan kosong hingga Anda konfirmasi.'
                    : 'AI extraction creates a draft with provenance & confidence; missing specs remain blank until supplier-confirmed.'}
                </p>
              </div>
              <div className="inline-flex rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-0.5 text-xs">
                {(['HYBRID', 'MANUAL', 'AI_UPLOAD'] as CatalogueSubmissionMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setEntryMode(m)}
                    className={`rounded-sm px-3 py-1.5 font-medium ${
                      entryMode === m ? 'bg-[#6B1D2F] text-white' : 'text-[#5A5A60]'
                    }`}
                  >
                    {m === 'HYBRID' ? 'Hybrid' : m === 'MANUAL' ? 'Manual' : 'AI Upload'}
                  </button>
                ))}
              </div>
            </div>

            {entryMode !== 'MANUAL' && (
              <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B1D2F]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {isId ? 'Ekstraksi Draf Katalog dengan Proteksi Anti-Halusinasi' : 'Anti-Hallucination Draft Extractor'}
                  </span>
                  <input
                    type="text"
                    value={sourceFileName}
                    onChange={(e) => setSourceFileName(e.target.value)}
                    aria-label="Source document label"
                    className="rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-1 text-[11px]"
                  />
                </div>
                <textarea
                  rows={3}
                  value={rawSourceText}
                  onChange={(e) => setRawSourceText(e.target.value)}
                  placeholder={
                    isId
                      ? 'Tempel teks daftar produk / COA / brosur Anda (mis. Product: Kopi Arabika Muria / Grade: SNI Grade 1 / Moisture: 11.8% / Unit: kg)…'
                      : 'Paste raw catalogue or COA text (e.g. Product: Muria Arabica / Grade: SNI Grade 1 / Unit: kg)…'
                  }
                  className="w-full rounded-sm border border-[#E5E2DC] bg-white p-3 text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={extractBusy || !rawSourceText.trim()}
                    onClick={() => void handleRunAiDraftExtraction()}
                    className="rounded-sm border border-[#6B1D2F] bg-white px-4 py-2 text-xs font-semibold text-[#6B1D2F] hover:bg-[#6B1D2F]/5 disabled:opacity-45"
                  >
                    {extractBusy
                      ? isId
                        ? 'Memproses Draf Aman…'
                        : 'Extracting Draft…'
                      : isId
                      ? 'Ekstrak Menjadi Draf Terverifikasi'
                      : 'Extract Reviewable Draft'}
                  </button>
                  {injectionWarn && (
                    <span className="text-[11px] font-semibold text-red-700">
                      {isId
                        ? 'Instruksi mencurigakan dalam teks diblokir dan disanitasi otomatis.'
                        : 'Suspicious embedded instruction stripped safely.'}
                    </span>
                  )}
                </div>

                {draftProvenance.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-[#E5E2DC] pt-3">
                    <p className="text-xs font-semibold text-[#1C1C1E]">
                      {isId ? 'Tinjau Sumber & Konfirmasi Atribut Kategori:' : 'Review Provenance & Confirm Fields:'}
                    </p>
                    {draftProvenance.map((prov) => (
                      <div key={prov.fieldKey} className="grid grid-cols-1 gap-2 rounded-sm border border-[#E5E2DC] bg-white p-2.5 text-xs sm:grid-cols-12 sm:items-center">
                        <div className="sm:col-span-4">
                          <span className="font-semibold text-[#1C1C1E]">{prov.fieldKey}</span>
                          <p className="font-mono text-[10px] text-[#5A5A60]">
                            {prov.extractedValue ? `Conf ${(prov.confidence * 100).toFixed(0)}%` : isId ? 'Kosong di sumber (Tidak dikarang)' : 'Missing in source (Blank)'}
                          </p>
                        </div>
                        <div className="sm:col-span-5">
                          <input
                            type="text"
                            value={manualAttrs[prov.fieldKey] ?? ''}
                            onChange={(e) => setManualAttrs((prev) => ({ ...prev, [prov.fieldKey]: e.target.value }))}
                            placeholder={isId ? 'Biarkan kosong atau isi manual' : 'Leave blank or enter confirmed value'}
                            className="w-full rounded-sm border border-[#E5E2DC] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <label className="sm:col-span-3 flex items-center gap-1.5 text-[11px] font-medium text-[#1C1C1E]">
                          <input
                            type="checkbox"
                            checked={prov.supplierConfirmed}
                            onChange={(e) =>
                              setDraftProvenance((prev) =>
                                prev.map((x) =>
                                  x.fieldKey === prov.fieldKey
                                    ? { ...x, supplierConfirmed: e.target.checked, flaggedForReview: !e.target.checked }
                                    : x
                                )
                              )
                            }
                          />
                          <span>{isId ? 'Konfirmasi' : 'Confirm'}</span>
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Essential Core Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <label className="font-semibold text-[#1C1C1E]">
                  {isId ? 'Skema Kategori Atribut' : 'Category Attribute Schema'}
                </label>
                <select
                  value={catSchema}
                  onChange={(e) => setCatSchema(e.target.value as ProductCategorySchemaKey)}
                  className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm"
                >
                  {(Object.keys(pt.schemaCategories) as ProductCategorySchemaKey[]).map((k) => (
                    <option key={k} value={k}>
                      {pt.schemaCategories[k]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#1C1C1E]">{isId ? 'Nama Produk Utama *' : 'Product Master Name *'}</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold text-[#1C1C1E]">{isId ? 'Varian / Mutu / Kemasan' : 'Variant / Grade / Pack'}</label>
                <input
                  type="text"
                  value={variantLabel}
                  onChange={(e) => setVariantLabel(e.target.value)}
                  placeholder="SNI Grade 1 · GrainPro 60 kg"
                  className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold text-[#1C1C1E]">{isId ? 'Satuan *' : 'Unit *'}</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm"
                  >
                    <option value="kg">kg</option>
                    <option value="mt">MT</option>
                    <option value="pcs">pcs</option>
                    <option value="carton">carton</option>
                    <option value="liter">liter</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#1C1C1E]">{isId ? 'Lokasi Asal' : 'Origin Location'}</label>
                  <input
                    type="text"
                    value={originLoc}
                    onChange={(e) => setOriginLoc(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {entryMode === 'MANUAL' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                {schemaDefs.map((def) => (
                  <div key={def.key}>
                    <label className="font-semibold text-[#1C1C1E]">{isId ? def.labelId : def.labelEn}</label>
                    <input
                      type="text"
                      value={manualAttrs[def.key] || ''}
                      onChange={(e) => setManualAttrs((prev) => ({ ...prev, [def.key]: e.target.value }))}
                      className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-xs"
                    />
                  </div>
                ))}
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-[#1C1C1E]">
              <input
                type="checkbox"
                checked={attachPriceLater}
                onChange={(e) => setAttachPriceLater(e.target.checked)}
              />
              <span>
                {isId
                  ? 'Ajukan katalog ini tanpa harga terlebih dahulu (Aturan MFS 9.1: cocok untuk panen musiman / produksi khusus / RFQ)'
                  : 'Submit product catalogue without price (MFS 9.1: supports seasonal supply & RFQ pricing)'}
              </span>
            </label>

            {catalogueFeedback && (
              <p className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6] px-3.5 py-2.5 text-xs font-medium text-[#6B1D2F]">
                {catalogueFeedback}
              </p>
            )}

            <button
              type="submit"
              className="rounded-sm bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#521422]"
            >
              {isId ? 'Ajukan Produk untuk Review Internal' : 'Submit Catalogue Item for Review'}
            </button>
          </form>
        )}
      </div>
    );
  }

  // PRIVATE OFFERS VIEW (/hub/offers)
  if (!canViewOrSubmitPrice) {
    return (
      <div className="rounded-sm border border-amber-200 bg-amber-50 p-6 space-y-2 text-xs text-amber-950">
        <div className="flex items-center gap-2 font-semibold">
          <Lock className="h-4 w-4" />
          <span>{isId ? 'Akses Harga Dibatasi Berdasarkan Peran (AT-17)' : 'Commercial Pricing Restricted by Role (AT-17)'}</span>
        </div>
        <p>
          {isId
            ? `Peran aktif Anda (${pt.teamRoles[memberRole].label}) tidak memiliki izin membuka atau mengirim penawaran harga privat kecuali diberi otorisasi khusus.`
            : `Your active role (${pt.teamRoles[memberRole].label}) does not have permission to view or submit private commercial pricing.`}
        </p>
      </div>
    );
  }

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setPriceFeedback(null);
    const numPrice = Number(offeredPrice);
    const check = validatePriceSubmission({
      catalogueProductId: selectedProdId,
      finalOfferedPrice: numPrice,
      currency,
      priceUnit,
      advancedTerms: advTerms,
    });
    if (!check.valid) {
      setPriceFeedback({ ok: false, msg: check.errors.join(' ') });
      return;
    }

    const prod = products.find((p) => p.id === selectedProdId) ?? products[0];
    const existingCount = offers.filter((o) => o.catalogueProductId === selectedProdId).length;
    onSubmitPrivateOffer({
      id: `OFR-${Date.now().toString(36).toUpperCase()}`,
      version: existingCount + 1,
      organizationId: org.id,
      catalogueProductId: selectedProdId,
      productLabel: prod?.productMasterName || 'Produk Katalog',
      variantLabel: prod?.variantLabel || 'Standar',
      finalOfferedPrice: numPrice,
      currency,
      priceUnit,
      advancedTermsCollapsed: !showAdvancedTerms,
      advancedTerms: { ...advTerms },
      lifecycle: 'SUBMITTED',
      submittedByUserId: org.primaryEmail,
      submittedAt: new Date().toISOString(),
      isHistoricalSnapshot: false,
    });
    setOfferedPrice('');
    setPriceFeedback({
      ok: true,
      msg: isId
        ? 'Harga penawaran privat berhasil dikirim ke tim internal COMOVIA (terisolasi dari kompetitor & publik).'
        : 'Private price offer submitted securely (isolated from competitors & public buyer display).',
    });
  };

  return (
    <div className="space-y-6">
      {/* Locked Product Decision Notice */}
      <div className="rounded-sm border border-[#E5E2DC] bg-[#F4F2ED] p-4 flex items-start gap-2.5 text-xs text-[#1C1C1E]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]" />
        <div>
          <p className="font-semibold">
            {isId ? 'Mode Harga Dasar (Standar Produk Terkunci)' : 'Basic Pricing Mode (Locked Product Standard)'}
          </p>
          <p className="mt-0.5 text-[#5A5A60]">
            {isId
              ? 'Cukup masukkan Harga Akhir + Mata Uang + Satuan. Rincian biaya lanjutan (MOQ, Incoterm, ongkos kirim, pajak) bersifat opsional & disembunyikan secara bawaan.'
              : 'Enter only Final Offered Price + Currency + Unit. Cost breakdowns, Incoterms, and tiers stay collapsed & optional.'}
          </p>
        </div>
      </div>

      {canEditPrice && (
        <form onSubmit={handleSubmitOffer} className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-[#E5E2DC] pb-3">
            <Tag className="h-4 w-4 text-[#6B1D2F]" />
            <h2 className="font-display text-2xl font-semibold">
              {isId ? 'Kirim Penawaran Harga Privat' : 'Submit Private Price Offer'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 text-xs">
            <div className="sm:col-span-2">
              <label htmlFor="offer-product" className="font-semibold text-[#1C1C1E]">
                {isId ? 'Produk / Varian Katalog *' : 'Catalogue Product / Variant *'}
              </label>
              <select
                id="offer-product"
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.productMasterName} — {p.variantLabel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="offer-final-price" className="font-semibold text-[#1C1C1E]">
                {isId ? 'Harga Penawaran Akhir *' : 'Final Offered Price *'}
              </label>
              <input
                id="offer-final-price"
                type="number"
                step="any"
                min="0.01"
                required
                value={offeredPrice}
                onChange={(e) => setOfferedPrice(e.target.value)}
                placeholder="92000"
                className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="offer-currency" className="font-semibold text-[#1C1C1E]">{isId ? 'Mata Uang *' : 'Currency *'}</label>
                <select
                  id="offer-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as SupplierPriceOffer['currency'])}
                  className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-2.5 py-2 text-sm"
                >
                  <option value="IDR">IDR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="SGD">SGD</option>
                </select>
              </div>
              <div>
                <label htmlFor="offer-unit" className="font-semibold text-[#1C1C1E]">{isId ? 'Satuan *' : 'Unit *'}</label>
                <select
                  id="offer-unit"
                  value={priceUnit}
                  onChange={(e) => setPriceUnit(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#E5E2DC] px-2.5 py-2 text-sm"
                >
                  <option value="kg">kg</option>
                  <option value="mt">MT</option>
                  <option value="pcs">pcs</option>
                  <option value="carton">carton</option>
                  <option value="karung 50kg">karung 50kg</option>
                </select>
              </div>
            </div>
          </div>

          {/* Collapsible Optional Advanced Section — Preserves entered state when collapsed */}
          <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF9F6]">
            <button
              type="button"
              onClick={() => setShowAdvancedTerms((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-xs font-semibold text-[#1C1C1E]"
            >
              <span>
                {isId
                  ? 'Rincian Komersial Lanjutan (Opsional · Dilipat Secara Bawaan)'
                  : 'Advanced Commercial Terms (Optional · Collapsed by Default)'}
              </span>
              <ChevronDown className={`h-4 w-4 transition-transform ${showAdvancedTerms ? 'rotate-180' : ''}`} />
            </button>
            {showAdvancedTerms && (
              <div className="border-t border-[#E5E2DC] p-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                <div>
                  <label className="font-semibold">MOQ ({priceUnit})</label>
                  <input
                    type="number"
                    value={advTerms.moq ?? ''}
                    onChange={(e) => setAdvTerms((p) => ({ ...p, moq: e.target.value ? Number(e.target.value) : undefined }))}
                    className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold">Incoterm</label>
                  <select
                    value={advTerms.incoterm || ''}
                    onChange={(e) =>
                      setAdvTerms((p) => ({
                        ...p,
                        incoterm: (e.target.value || undefined) as AdvancedCommercialTerms['incoterm'],
                      }))
                    }
                    className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                  >
                    <option value="">{isId ? 'Tidak ditentukan' : 'Not specified'}</option>
                    <option value="EXW">EXW</option>
                    <option value="FOB">FOB</option>
                    <option value="CIF">CIF</option>
                    <option value="DDP">DDP</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold">{isId ? 'Lokasi Basis Harga' : 'Price Basis Location'}</label>
                  <input
                    type="text"
                    value={advTerms.priceBasisLocation || ''}
                    onChange={(e) => setAdvTerms((p) => ({ ...p, priceBasisLocation: e.target.value }))}
                    placeholder="Gudang Semarang / FOB IDSRG"
                    className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold">{isId ? 'Syarat Pembayaran' : 'Payment Terms'}</label>
                  <input
                    type="text"
                    value={advTerms.paymentTerms || ''}
                    onChange={(e) => setAdvTerms((p) => ({ ...p, paymentTerms: e.target.value }))}
                    placeholder="Cash / DP 30% + CAD"
                    className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold">{isId ? 'Berlaku Hingga' : 'Valid Until'}</label>
                  <input
                    type="date"
                    value={advTerms.validityEnd || ''}
                    onChange={(e) => setAdvTerms((p) => ({ ...p, validityEnd: e.target.value }))}
                    className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold">{isId ? 'Catatan Komersial' : 'Commercial Note'}</label>
                  <input
                    type="text"
                    value={advTerms.commercialNote || ''}
                    onChange={(e) => setAdvTerms((p) => ({ ...p, commercialNote: e.target.value }))}
                    className="mt-1 w-full rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-2"
                  />
                </div>
              </div>
            )}
          </div>

          {priceFeedback && (
            <div
              className={`flex items-center gap-2 rounded-sm border px-3 py-2 text-xs ${
                priceFeedback.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {priceFeedback.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
              <span>{priceFeedback.msg}</span>
            </div>
          )}

          <button
            type="submit"
            className="rounded-sm bg-[#6B1D2F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#521422]"
          >
            {isId ? 'Kirim Harga Privat' : 'Submit Private Price'}
          </button>
        </form>
      )}

      {/* Own Organization Price History */}
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 space-y-4">
        <h3 className="font-display text-xl font-semibold">
          {isId ? `Riwayat Penawaran Organisasi Anda (${offers.length})` : `Your Organization Price Offers (${offers.length})`}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DC] text-[#5A5A60]">
                <th className="py-2 pr-4 font-semibold">{isId ? 'Produk' : 'Product'}</th>
                <th className="py-2 pr-4 font-semibold">{isId ? 'Harga Final' : 'Final Price'}</th>
                <th className="py-2 pr-4 font-semibold">{isId ? 'Versi' : 'Version'}</th>
                <th className="py-2 pr-4 font-semibold">Status</th>
                <th className="py-2 font-semibold">{isId ? 'Tanggal' : 'Submitted'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {offers.map((o) => (
                <tr key={o.id}>
                  <td className="py-2.5 pr-4 font-semibold text-[#1C1C1E]">
                    {o.productLabel} · <span className="font-normal text-[#5A5A60]">{o.variantLabel}</span>
                  </td>
                  <td className="py-2.5 pr-4 font-mono font-semibold tabular-nums text-[#6B1D2F]">
                    {o.currency} {o.finalOfferedPrice.toLocaleString()} / {o.priceUnit}
                  </td>
                  <td className="py-2.5 pr-4 font-mono">v{o.version}</td>
                  <td className="py-2.5 pr-4 font-mono text-[11px]">{o.lifecycle}</td>
                  <td className="py-2.5 font-mono text-[#5A5A60]">{o.submittedAt.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
