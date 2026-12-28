import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Send,
  Truck,
  Globe2,
  RefreshCw,
  ExternalLink,
  ArrowLeftRight,
} from 'lucide-react';
import type { CommoditySpec, Incoterm } from '../../types/domain';
import { calculateCommodityCosting } from '../../utils/costingEngine';
import {
  calculateCarrierEstimate,
  convertCurrency,
  DEFAULT_FX_RATES_PER_USD,
  formatCurrencyValue,
  SUPPORTED_CURRENCIES,
  VERIFIED_CARRIERS,
  type CarrierScope,
  type FxCurrencyCode,
} from '../../data/tradeRates';
import { useLanguage } from '../../i18n/LanguageContext';
import { getWorkspaceText } from '../../i18n/workspaceText';

interface Props {
  commodities: CommoditySpec[];
  initialCommodityId?: string;
  initialQuantityMt?: number;
  linkedRfqId?: string;
  onSubmitForApproval: (payload: {
    title: string;
    summary: string;
    relatedRecordId: string;
    amountUsd: number;
  }) => void;
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

const MULTI_DISPLAY_ORDER: FxCurrencyCode[] = [
  'USD',
  'IDR',
  'EUR',
  'SGD',
  'JPY',
  'CNY',
  'MYR',
  'SAR',
];

export const CostingCalculatorView: React.FC<Props> = ({
  commodities,
  initialCommodityId,
  initialQuantityMt,
  linkedRfqId,
  onSubmitForApproval,
}) => {
  const { activeLanguage } = useLanguage();
  const wt = useMemo(() => getWorkspaceText(activeLanguage.baseCode), [activeLanguage.baseCode]);

  const defaultCmd =
    commodities.find((c) => c.id === initialCommodityId) ?? commodities[0];

  const [tradeMode, setTradeMode] = useState<'export' | 'import'>('export');
  const [displayCurrency, setDisplayCurrency] = useState<FxCurrencyCode>('USD');
  const [fxRates, setFxRates] = useState<Record<FxCurrencyCode, number>>({
    ...DEFAULT_FX_RATES_PER_USD,
  });
  const [showFxEditor, setShowFxEditor] = useState(false);

  const [commodityId, setCommodityId] = useState(defaultCmd.id);
  const [incoterm, setIncoterm] = useState<Incoterm>('CIF');
  const [quantityMt, setQuantityMt] = useState(String(initialQuantityMt ?? 18));

  // Carrier / Expedition state
  const [carrierScope, setCarrierScope] = useState<CarrierScope>('international');
  const [selectedCarrierId, setSelectedCarrierId] = useState<string>('maersk-sea');
  const [carrierManualMode, setCarrierManualMode] = useState(false);
  const [manualFreightPerMt, setManualFreightPerMt] = useState(
    String(defaultCmd.defaultOceanFreightUsdPerMt)
  );

  // Cost lines in USD
  const [purchase, setPurchase] = useState(String(defaultCmd.defaultPurchaseUsdPerMt));
  const [packaging, setPackaging] = useState(String(defaultCmd.defaultPackagingUsdPerMt));
  const [inland, setInland] = useState(String(defaultCmd.defaultInlandUsdPerMt));
  const [handling, setHandling] = useState(String(defaultCmd.defaultHandlingUsdPerMt));
  const [exportDocs, setExportDocs] = useState(String(defaultCmd.defaultExportDocsUsdPerLot));
  const [portCharges, setPortCharges] = useState(String(defaultCmd.defaultPortChargesUsdPerLot));
  const [insurancePct, setInsurancePct] = useState(String(defaultCmd.defaultInsuranceRatePct));
  const [otherCost, setOtherCost] = useState('0');
  const [minMarginPct, setMinMarginPct] = useState(String(defaultCmd.minGrossMarginPct));
  const [targetPrice, setTargetPrice] = useState(
    String(Math.round(defaultCmd.defaultPurchaseUsdPerMt * 1.3))
  );

  // Import duty & taxes
  const [importDutyPct, setImportDutyPct] = useState('5');
  const [importVatPct, setImportVatPct] = useState('11');
  const [importPphPct, setImportPphPct] = useState('2.5');
  const [importClearanceUsd, setImportClearanceUsd] = useState('420');

  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const activeCommodity = commodities.find((c) => c.id === commodityId) ?? commodities[0];
  const scopeCarriers = useMemo(
    () => VERIFIED_CARRIERS.filter((c) => c.scope === carrierScope),
    [carrierScope]
  );
  const activeCarrier =
    VERIFIED_CARRIERS.find((c) => c.id === selectedCarrierId) ?? scopeCarriers[0];

  const qtyNum = Math.max(0, Number(quantityMt) || 0);
  const carrierEstimate = useMemo(
    () => calculateCarrierEstimate(activeCarrier, qtyNum),
    [activeCarrier, qtyNum]
  );

  const effectiveFreightPerMt = carrierManualMode
    ? parseOptionalNumber(manualFreightPerMt)
    : qtyNum > 0
      ? carrierEstimate.estimatedPerMtUsd
      : 0;

  const loadCommodityDefaults = (nextId: string) => {
    setCommodityId(nextId);
    const cmd = commodities.find((c) => c.id === nextId);
    if (!cmd) return;
    setPurchase(String(cmd.defaultPurchaseUsdPerMt));
    setPackaging(String(cmd.defaultPackagingUsdPerMt));
    setInland(String(cmd.defaultInlandUsdPerMt));
    setHandling(String(cmd.defaultHandlingUsdPerMt));
    setExportDocs(String(cmd.defaultExportDocsUsdPerLot));
    setPortCharges(String(cmd.defaultPortChargesUsdPerLot));
    setManualFreightPerMt(String(cmd.defaultOceanFreightUsdPerMt));
    setInsurancePct(String(cmd.defaultInsuranceRatePct));
    setMinMarginPct(String(cmd.minGrossMarginPct));
    setTargetPrice(String(Math.round(cmd.defaultPurchaseUsdPerMt * 1.3)));
    setSubmittedNotice(null);
  };

  const result = useMemo(
    () =>
      calculateCommodityCosting({
        commodityName: activeCommodity.name,
        quantityMt: qtyNum,
        incoterm,
        exchangeRateIdrPerUsd: fxRates.IDR || null,
        purchasePriceUsdPerMt: parseOptionalNumber(purchase),
        packagingUsdPerMt: parseOptionalNumber(packaging),
        inlandTransportUsdPerMt: parseOptionalNumber(inland),
        handlingUsdPerMt: parseOptionalNumber(handling),
        exportDocsUsdPerLot: parseOptionalNumber(exportDocs),
        portChargesUsdPerLot: parseOptionalNumber(portCharges),
        oceanFreightUsdPerMt: effectiveFreightPerMt,
        insuranceRatePct: parseOptionalNumber(insurancePct),
        otherCostUsdPerLot: parseOptionalNumber(otherCost),
        targetSellingPriceUsdPerMt: parseOptionalNumber(targetPrice),
        minGrossMarginPct: Number(minMarginPct) || 0,
      }),
    [
      activeCommodity.name,
      qtyNum,
      incoterm,
      fxRates.IDR,
      purchase,
      packaging,
      inland,
      handling,
      exportDocs,
      portCharges,
      effectiveFreightPerMt,
      insurancePct,
      otherCost,
      targetPrice,
      minMarginPct,
    ]
  );

  // Import Landed Cost calculation layered cleanly on top of CIF
  const importCalc = useMemo(() => {
    const cifBase = result.cifTotalUsd ?? result.activeTotalCostUsd;
    if (tradeMode !== 'import' || cifBase === null) return null;
    const bmPct = Math.max(0, Number(importDutyPct) || 0);
    const vatPct = Math.max(0, Number(importVatPct) || 0);
    const pphPct = Math.max(0, Number(importPphPct) || 0);
    const clearance = Math.max(0, Number(importClearanceUsd) || 0);

    const dutyUsd = cifBase * (bmPct / 100);
    const importBase = cifBase + dutyUsd;
    const vatUsd = importBase * (vatPct / 100);
    const pphUsd = importBase * (pphPct / 100);
    const totalLandedUsd = cifBase + dutyUsd + vatUsd + pphUsd + clearance;
    return {
      cifBase,
      dutyUsd,
      vatUsd,
      pphUsd,
      clearance,
      totalLandedUsd,
      landedPerMtUsd: qtyNum > 0 ? totalLandedUsd / qtyNum : 0,
    };
  }, [tradeMode, result.cifTotalUsd, result.activeTotalCostUsd, importDutyPct, importVatPct, importPphPct, importClearanceUsd, qtyNum]);

  const headlineTotalUsd =
    tradeMode === 'import' && importCalc ? importCalc.totalLandedUsd : result.activeTotalCostUsd;
  const headlineUnitUsd =
    tradeMode === 'import' && importCalc ? importCalc.landedPerMtUsd : result.activeUnitCostUsd;

  const targetSellNum = parseOptionalNumber(targetPrice);
  const minMarginNum = Math.max(0, Math.min(99, Number(minMarginPct) || 0));
  const effectiveGrossMarginPct =
    tradeMode === 'import' && importCalc
      ? targetSellNum !== null && targetSellNum > 0
        ? ((targetSellNum - importCalc.landedPerMtUsd) / targetSellNum) * 100
        : null
      : result.grossMarginPct;
  const effectiveMarginPassed =
    tradeMode === 'import' && importCalc
      ? effectiveGrossMarginPct !== null && effectiveGrossMarginPct >= minMarginNum
      : result.marginGuardPassed;
  const effectiveSuggestedMinPriceUsd =
    tradeMode === 'import' && importCalc
      ? importCalc.landedPerMtUsd / (1 - minMarginNum / 100)
      : result.suggestedMinPricePerMtUsd;

  const fmtDisplay = (usdAmount: number | null) => {
    if (usdAmount === null) return '—';
    const converted = convertCurrency(usdAmount, 'USD', displayCurrency, fxRates);
    return formatCurrencyValue(converted, displayCurrency);
  };

  const handleSendToApproval = () => {
    if (!result.approvalReady || result.totalRevenueUsd === null) return;
    onSubmitForApproval({
      title: `${tradeMode === 'import' ? 'IMPORT' : incoterm} Draft — ${activeCommodity.shortName} (${result.quantityMt} MT · ${activeCarrier.name})`,
      summary: `${tradeMode.toUpperCase()} calculation via ${activeCarrier.name} (${carrierManualMode ? 'Manual Override' : 'Auto Estimate'}). Unit cost ${fmtDisplay(headlineUnitUsd)} (${displayCurrency}). Demo baseline FX requires human confirmation.`,
      relatedRecordId: linkedRfqId || activeCommodity.recordId,
      amountUsd: headlineTotalUsd ?? result.totalRevenueUsd,
    });
    setSubmittedNotice('Terkirim ke antrean persetujuan manusia.');
  };

  const inputClass =
    'mt-1 w-full rounded-sm border border-[#0E1525]/15 bg-[#F8F8F6] px-3 py-2 text-xs font-mono tabular-nums text-[#0E1525] focus:border-[#B89348] focus:bg-white focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#7A1F33]">{wt.costing.eyebrow}</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
            {wt.costing.title}
          </h1>
          <p className="mt-1 text-xs text-[#475569]">{wt.costing.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-[11px] font-medium text-[#475569]">
            {wt.costing.displayCurrency}
          </label>
          <select
            aria-label={wt.costing.displayCurrency}
            value={displayCurrency}
            onChange={(e) => setDisplayCurrency(e.target.value as FxCurrencyCode)}
            className="rounded-sm border border-[#0E1525]/20 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-[#0B1220]"
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mode Switch: Export vs Import */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTradeMode('export')}
          className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold transition-colors ${
            tradeMode === 'export'
              ? 'bg-[#0B1220] text-[#F8F8F6]'
              : 'border border-[#0E1525]/15 bg-white text-[#475569] hover:text-[#0B1220]'
          }`}
        >
          <Globe2 className="h-3.5 w-3.5" />
          <span>{wt.costing.modeExport}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTradeMode('import');
            setIncoterm('CIF');
          }}
          className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold transition-colors ${
            tradeMode === 'import'
              ? 'bg-[#7A1F33] text-[#F8F8F6]'
              : 'border border-[#0E1525]/15 bg-white text-[#475569] hover:text-[#0B1220]'
          }`}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>{wt.costing.modeImport}</span>
        </button>
        <button
          type="button"
          onClick={() => setShowFxEditor((v) => !v)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-sm border border-[#C5A25D]/60 bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-[#0B1220] hover:border-[#7A1F33]"
        >
          <span>{showFxEditor ? 'Tutup Kurs Valas' : 'Atur Multi Kurs (Valas)'}</span>
        </button>
      </div>

      {/* Expandable Multi-Currency FX Rate Editor */}
      {showFxEditor && (
        <section className="rounded-sm border border-[#C5A25D]/45 bg-[#FAF8F4] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xs font-semibold text-[#0B1220]">{wt.costing.fxTableTitle}</h2>
              <p className="mt-0.5 text-[11px] text-[#64748B]">{wt.costing.fxNote}</p>
            </div>
            <button
              type="button"
              onClick={() => setFxRates({ ...DEFAULT_FX_RATES_PER_USD })}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#0E1525]/20 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0B1220] hover:bg-[#F5F6F8]"
            >
              <RefreshCw className="h-3 w-3" />
              <span>{wt.costing.resetFxBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {SUPPORTED_CURRENCIES.filter((c) => c.code !== 'USD').map((curr) => (
              <div key={curr.code}>
                <label className="block text-[10px] font-semibold text-[#475569]">
                  1 USD → {curr.code}
                </label>
                <input
                  type="number"
                  step="any"
                  min={0.0001}
                  value={fxRates[curr.code]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > 0) {
                      setFxRates((prev) => ({ ...prev, [curr.code]: val }));
                    }
                  }}
                  className="mt-0.5 w-full rounded-sm border border-[#0E1525]/20 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Inputs */}
        <section className="space-y-5 rounded-sm border border-[#0E1525]/12 bg-white p-6 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="cost-cmd" className="block text-xs font-semibold text-[#0E1525]">
                Produk / Komoditas
              </label>
              <select
                id="cost-cmd"
                value={commodityId}
                onChange={(e) => loadCommodityDefaults(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#0E1525]/15 bg-[#F8F8F6] px-3 py-2 text-xs text-[#0E1525]"
              >
                {commodities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cost-term" className="block text-xs font-semibold text-[#0E1525]">
                Incoterm
              </label>
              <select
                id="cost-term"
                value={incoterm}
                onChange={(e) => {
                  setIncoterm(e.target.value as Incoterm);
                  setSubmittedNotice(null);
                }}
                className={inputClass}
              >
                <option value="EXW">EXW</option>
                <option value="FOB">FOB</option>
                <option value="CIF">CIF</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="cost-qty" className="block text-xs font-semibold text-[#0E1525]">
                Volume (MT)
              </label>
              <input
                id="cost-qty"
                type="number"
                step="any"
                value={quantityMt}
                onChange={(e) => setQuantityMt(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="cost-fx" className="block text-xs font-semibold text-[#0E1525]">
                Kurs IDR / USD
              </label>
              <input
                id="cost-fx"
                type="number"
                value={fxRates.IDR}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val > 0) setFxRates((p) => ({ ...p, IDR: val }));
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="cost-minmargin" className="block text-xs font-semibold text-[#0E1525]">
                Margin Minimum (%)
              </label>
              <input
                id="cost-minmargin"
                type="number"
                value={minMarginPct}
                onChange={(e) => setMinMarginPct(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Verified Multi-Carrier Section */}
          <div className="rounded-sm border border-[#0E1525]/12 bg-[#FAF9F6] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1220]">
                <Truck className="h-4 w-4 text-[#7A1F33]" />
                <span>{wt.costing.carrierTitle}</span>
              </div>
              <div className="flex gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setCarrierScope('domestic');
                    setSelectedCarrierId('jne-jtr');
                  }}
                  className={`rounded-sm px-2.5 py-1 font-medium ${
                    carrierScope === 'domestic'
                      ? 'bg-[#0B1220] text-white'
                      : 'bg-white text-[#475569] border border-[#0E1525]/15'
                  }`}
                >
                  {wt.costing.scopeDomestic}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCarrierScope('international');
                    setSelectedCarrierId('maersk-sea');
                  }}
                  className={`rounded-sm px-2.5 py-1 font-medium ${
                    carrierScope === 'international'
                      ? 'bg-[#0B1220] text-white'
                      : 'bg-white text-[#475569] border border-[#0E1525]/15'
                  }`}
                >
                  {wt.costing.scopeInternational}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div>
                <select
                  aria-label="Pilih kurir atau ekspedisi"
                  value={activeCarrier.id}
                  onChange={(e) => setSelectedCarrierId(e.target.value)}
                  className="w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2 text-xs"
                >
                  {scopeCarriers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.serviceLabel}
                    </option>
                  ))}
                </select>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#64748B]">
                  <span className="font-medium text-emerald-700">{activeCarrier.verifiedLabel}</span>
                  <span>· {activeCarrier.transitEstimate}</span>
                  {activeCarrier.trackingUrl && (
                    <a
                      href={activeCarrier.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#7A1F33] hover:underline"
                    >
                      <span>Cek Resmi</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCarrierManualMode(false)}
                    className={`flex-1 rounded-sm py-1 font-semibold ${
                      !carrierManualMode
                        ? 'bg-[#7A1F33] text-white'
                        : 'bg-white border border-[#0E1525]/15 text-[#475569]'
                    }`}
                  >
                    {wt.costing.carrierAuto}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCarrierManualMode(true)}
                    className={`flex-1 rounded-sm py-1 font-semibold ${
                      carrierManualMode
                        ? 'bg-[#7A1F33] text-white'
                        : 'bg-white border border-[#0E1525]/15 text-[#475569]'
                    }`}
                  >
                    {wt.costing.carrierManual}
                  </button>
                </div>

                {carrierManualMode ? (
                  <input
                    type="number"
                    step="any"
                    value={manualFreightPerMt}
                    onChange={(e) => setManualFreightPerMt(e.target.value)}
                    placeholder="USD / MT manual"
                    className="w-full rounded-sm border border-[#0E1525]/20 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums"
                  />
                ) : (
                  <p className="rounded-sm border border-[#0E1525]/10 bg-white px-2.5 py-1.5 font-mono text-xs text-[#0B1220] tabular-nums">
                    {fmtDisplay(carrierEstimate.estimatedPerMtUsd)} / MT · Total{' '}
                    {fmtDisplay(carrierEstimate.estimatedTotalUsd)}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-[#0E1525]/10 pt-4">
            <h2 className="text-xs font-semibold text-[#64748B]">Biaya Dasar EXW (USD / MT)</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#0E1525]">Harga Beli</label>
                <input type="number" value={purchase} onChange={(e) => setPurchase(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#0E1525]">Kemasan</label>
                <input type="number" value={packaging} onChange={(e) => setPackaging(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#0E1525]">Angkutan Darat</label>
                <input type="number" value={inland} onChange={(e) => setInland(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#0E1525]">Handling & Stuffing</label>
                <input type="number" value={handling} onChange={(e) => setHandling(e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>

          {(incoterm === 'FOB' || incoterm === 'CIF') && (
            <div className="border-t border-[#0E1525]/10 pt-4">
              <h2 className="text-xs font-semibold text-[#64748B]">Biaya Pelabuhan & Dokumen (USD / lot)</h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#0E1525]">Dokumen & Clearance</label>
                  <input type="number" value={exportDocs} onChange={(e) => setExportDocs(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#0E1525]">THC / Port Charges / B/L</label>
                  <input type="number" value={portCharges} onChange={(e) => setPortCharges(e.target.value)} className={inputClass} />
                </div>
              </div>
            </div>
          )}

          {incoterm === 'CIF' && (
            <div className="grid grid-cols-2 gap-3 border-t border-[#0E1525]/10 pt-4">
              <div>
                <label className="block text-[11px] font-medium text-[#0E1525]">Asuransi Laut (%)</label>
                <input type="number" step="0.05" value={insurancePct} onChange={(e) => setInsurancePct(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#0E1525]">Biaya Lain-lain (USD / lot)</label>
                <input type="number" value={otherCost} onChange={(e) => setOtherCost(e.target.value)} className={inputClass} />
              </div>
            </div>
          )}

          {tradeMode === 'import' && (
            <div className="rounded-sm border border-[#7A1F33]/25 bg-[#7A1F33]/5 p-4 space-y-3">
              <h2 className="text-xs font-semibold text-[#7A1F33]">
                Komponen Pajak & Bea Masuk Impor (Edit Sesuai HS Code)
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-[10px] font-medium text-[#0E1525]">{wt.costing.importDutyLabel}</label>
                  <input type="number" step="0.5" value={importDutyPct} onChange={(e) => setImportDutyPct(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#0E1525]">{wt.costing.importVatLabel}</label>
                  <input type="number" step="0.5" value={importVatPct} onChange={(e) => setImportVatPct(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#0E1525]">{wt.costing.importTaxLabel}</label>
                  <input type="number" step="0.5" value={importPphPct} onChange={(e) => setImportPphPct(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#0E1525]">Clearance (USD)</label>
                  <input type="number" value={importClearanceUsd} onChange={(e) => setImportClearanceUsd(e.target.value)} className={inputClass} />
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-[#0E1525]/10 pt-4">
            <label htmlFor="cost-sell" className="block text-xs font-semibold text-[#7A1F33]">
              Target Harga Jual (USD / MT)
            </label>
            <input
              id="cost-sell"
              type="number"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className={inputClass}
            />
          </div>
        </section>

        {/* Right Summary & Multi-Currency Valas Conversion */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-sm border border-[#0E1525]/12 bg-[#0B1220] p-6 text-[#F8F8F6]">
            <p className="text-xs text-[#DAC088]">
              {tradeMode === 'import' ? 'IMPOR LANDED COST' : incoterm} · {activeCommodity.shortName} ·{' '}
              {activeCarrier.name}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-[11px] text-[#94A3B8]">
                  {wt.costing.summaryUnitCost} ({displayCurrency})
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                  {fmtDisplay(headlineUnitUsd)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#94A3B8]">{wt.costing.summaryGrossMargin}</p>
                <p
                  className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
                    effectiveGrossMarginPct === null
                      ? 'text-[#94A3B8]'
                      : effectiveMarginPassed
                        ? 'text-[#4ADE80]'
                        : 'text-[#F87171]'
                  }`}
                >
                  {effectiveGrossMarginPct !== null ? `${effectiveGrossMarginPct.toFixed(2)}%` : '—'}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#94A3B8]">EXW Total</dt>
                <dd className="font-mono tabular-nums">{fmtDisplay(result.exwTotalUsd)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#94A3B8]">FOB Total</dt>
                <dd className="font-mono tabular-nums">{fmtDisplay(result.fobTotalUsd)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#94A3B8]">CIF Total</dt>
                <dd className="font-mono tabular-nums">{fmtDisplay(result.cifTotalUsd)}</dd>
              </div>
              {importCalc && (
                <>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-[#DAC088]">
                    <dt>Bea Masuk + PPN + PPh + Clearance</dt>
                    <dd className="font-mono tabular-nums">
                      {fmtDisplay(importCalc.dutyUsd + importCalc.vatUsd + importCalc.pphUsd + importCalc.clearance)}
                    </dd>
                  </div>
                  <div className="flex justify-between font-semibold text-white">
                    <dt>Total Landed Cost (Impor)</dt>
                    <dd className="font-mono tabular-nums">{fmtDisplay(importCalc.totalLandedUsd)}</dd>
                  </div>
                </>
              )}
              <div className="flex justify-between border-t border-white/10 pt-2">
                <dt className="text-[#DAC088]">Harga Min ({minMarginPct}% Margin)</dt>
                <dd className="font-mono font-semibold text-[#DAC088] tabular-nums">
                  {fmtDisplay(effectiveSuggestedMinPriceUsd)}/MT
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleSendToApproval}
              disabled={!result.approvalReady}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#7A1F33] px-4 py-3 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-[#94A3B8] transition-colors"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {result.approvalReady
                  ? wt.costing.summarySubmitApproval
                  : wt.costing.summaryResolveIssues}
              </span>
            </button>

            {submittedNotice && (
              <p className="mt-3 flex items-center gap-2 text-xs text-[#4ADE80]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{submittedNotice}</span>
              </p>
            )}
          </div>

          {/* Multi-Currency Conversion Matrix */}
          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
            <h3 className="text-xs font-semibold text-[#0B1220]">
              {wt.costing.multiCurrencyTotals}
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              {MULTI_DISPLAY_ORDER.map((code) => (
                <div
                  key={code}
                  className={`rounded-sm border px-3 py-2 ${
                    displayCurrency === code
                      ? 'border-[#7A1F33]/50 bg-[#FAF8F4]'
                      : 'border-[#0E1525]/10 bg-[#F8F8F6]'
                  }`}
                >
                  <p className="text-[10px] font-semibold text-[#64748B]">{code}</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-[#0B1220] tabular-nums">
                    {headlineTotalUsd !== null
                      ? formatCurrencyValue(
                          convertCurrency(headlineTotalUsd, 'USD', code, fxRates),
                          code
                        )
                      : '—'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {(result.missingFields.length > 0 || result.unverifiedWarnings.length > 0) && (
            <div className="rounded-sm border border-[#B45309]/40 bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{wt.costing.guardrailTitle}</span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {result.missingFields.map((f) => (
                  <li key={f}>{f}</li>
                ))}
                {result.unverifiedWarnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
            <h3 className="text-xs font-semibold text-[#0B1220]">{wt.costing.breakdownTitle}</h3>
            <ul className="mt-3 divide-y divide-[#0E1525]/10 text-xs">
              {result.breakdown.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="text-[#0E1525]">{row.label}</p>
                    <p className="font-mono text-[10px] text-[#64748B]">{row.basis}</p>
                  </div>
                  <span
                    className={`font-mono tabular-nums whitespace-nowrap ${
                      row.missing ? 'font-semibold text-[#B91C1C]' : 'text-[#0B1220]'
                    }`}
                  >
                    {fmtDisplay(row.amountUsd)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
