export type FxCurrencyCode =
  | 'USD'
  | 'IDR'
  | 'EUR'
  | 'SGD'
  | 'JPY'
  | 'CNY'
  | 'GBP'
  | 'AUD'
  | 'SAR'
  | 'AED'
  | 'MYR';

export interface CurrencyMeta {
  code: FxCurrencyCode;
  name: string;
  symbol: string;
  decimals: number;
  /** Baseline demo rate: units of this currency per 1 USD (user can edit manually). */
  defaultPerUsd: number;
}

export const SUPPORTED_CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, defaultPerUsd: 1 },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp ', decimals: 0, defaultPerUsd: 16200 },
  { code: 'EUR', name: 'Euro', symbol: '€', decimals: 2, defaultPerUsd: 0.92 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', decimals: 2, defaultPerUsd: 1.35 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', decimals: 0, defaultPerUsd: 154 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', decimals: 2, defaultPerUsd: 7.24 },
  { code: 'GBP', name: 'British Pound', symbol: '£', decimals: 2, defaultPerUsd: 0.79 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', decimals: 2, defaultPerUsd: 1.56 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR ', decimals: 2, defaultPerUsd: 3.75 },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED ', decimals: 2, defaultPerUsd: 3.67 },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM ', decimals: 2, defaultPerUsd: 4.46 },
];

export const DEFAULT_FX_RATES_PER_USD: Record<FxCurrencyCode, number> = SUPPORTED_CURRENCIES.reduce(
  (acc, item) => {
    acc[item.code] = item.defaultPerUsd;
    return acc;
  },
  {} as Record<FxCurrencyCode, number>
);

export function convertCurrency(
  amount: number,
  from: FxCurrencyCode,
  to: FxCurrencyCode,
  ratesPerUsd: Record<FxCurrencyCode, number>
): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return amount;
  const fromRate = ratesPerUsd[from];
  const toRate = ratesPerUsd[to];
  if (!fromRate || !toRate || fromRate <= 0 || toRate <= 0) return 0;
  const usdValue = amount / fromRate;
  return usdValue * toRate;
}

export function formatCurrencyValue(amount: number | null, code: FxCurrencyCode): string {
  if (amount === null || !Number.isFinite(amount)) return '—';
  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === code) ?? SUPPORTED_CURRENCIES[0];
  const locale = code === 'IDR' ? 'id-ID' : 'en-US';
  const formatted = amount.toLocaleString(locale, {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  });
  return `${meta.symbol}${formatted}`;
}

export type CarrierScope = 'domestic' | 'international';
export type CarrierMode = 'truck_cargo' | 'air_express' | 'sea_lcl' | 'sea_fcl';

export interface CarrierProfile {
  id: string;
  name: string;
  scope: CarrierScope;
  mode: CarrierMode;
  serviceLabel: string;
  transitEstimate: string;
  /** Baseline demo tariff formula in USD (user can override manually at any time). */
  baseFeeUsd: number;
  ratePerKgUsd: number;
  ratePerMtUsd: number;
  verifiedLabel: string;
  trackingUrl: string;
}

export const VERIFIED_CARRIERS: CarrierProfile[] = [
  // Domestic (Indonesia)
  {
    id: 'jne-jtr',
    name: 'JNE Cargo (JTR)',
    scope: 'domestic',
    mode: 'truck_cargo',
    serviceLabel: 'Darat / Cargo Domestik',
    transitEstimate: '3–7 hari (Jawa / Luar Jawa)',
    baseFeeUsd: 4.5,
    ratePerKgUsd: 0.35,
    ratePerMtUsd: 95,
    verifiedLabel: 'Terverifikasi · Tarif Referensi Demo',
    trackingUrl: 'https://www.jne.co.id',
  },
  {
    id: 'jnt-cargo',
    name: 'J&T Cargo',
    scope: 'domestic',
    mode: 'truck_cargo',
    serviceLabel: 'Ekspedisi Kargo Besar',
    transitEstimate: '2–6 hari kerja',
    baseFeeUsd: 4.0,
    ratePerKgUsd: 0.32,
    ratePerMtUsd: 88,
    verifiedLabel: 'Terverifikasi · Tarif Referensi Demo',
    trackingUrl: 'https://www.jtcargo.id',
  },
  {
    id: 'sicepat-gokil',
    name: 'SiCepat Gokil',
    scope: 'domestic',
    mode: 'truck_cargo',
    serviceLabel: 'Cargo Kilat Ekonomis',
    transitEstimate: '2–5 hari kerja',
    baseFeeUsd: 4.2,
    ratePerKgUsd: 0.36,
    ratePerMtUsd: 98,
    verifiedLabel: 'Terverifikasi · Tarif Referensi Demo',
    trackingUrl: 'https://www.sicepat.com',
  },
  {
    id: 'pos-kargo',
    name: 'Pos Indonesia Kargo',
    scope: 'domestic',
    mode: 'truck_cargo',
    serviceLabel: 'Jaringan Nusantara & Pelabuhan',
    transitEstimate: '3–8 hari kerja',
    baseFeeUsd: 3.8,
    ratePerKgUsd: 0.30,
    ratePerMtUsd: 82,
    verifiedLabel: 'Terverifikasi · Tarif Referensi Demo',
    trackingUrl: 'https://www.posindonesia.co.id',
  },
  {
    id: 'indah-logistik',
    name: 'Indah Logistik Cargo',
    scope: 'domestic',
    mode: 'truck_cargo',
    serviceLabel: 'Darat / Laut Antar Pulau',
    transitEstimate: '4–10 hari kerja',
    baseFeeUsd: 3.5,
    ratePerKgUsd: 0.25,
    ratePerMtUsd: 70,
    verifiedLabel: 'Terverifikasi · Tarif Referensi Demo',
    trackingUrl: 'https://indahonline.com',
  },
  {
    id: 'local-ftl',
    name: 'Truk Kontainer / FTL Lokal',
    scope: 'domestic',
    mode: 'truck_cargo',
    serviceLabel: 'Armada Gudang → Pelabuhan',
    transitEstimate: '1–2 hari (Jawa Tengah / Timur)',
    baseFeeUsd: 180,
    ratePerKgUsd: 0.04,
    ratePerMtUsd: 34,
    verifiedLabel: 'Mitra Darat · Estimasi Demo',
    trackingUrl: '',
  },

  // International (Express / Air / Sea)
  {
    id: 'dhl-express',
    name: 'DHL Express Worldwide',
    scope: 'international',
    mode: 'air_express',
    serviceLabel: 'Air Express Door-to-Door',
    transitEstimate: '3–5 hari kerja',
    baseFeeUsd: 38,
    ratePerKgUsd: 9.8,
    ratePerMtUsd: 0,
    verifiedLabel: 'Global Verified · Estimasi Demo',
    trackingUrl: 'https://www.dhl.com',
  },
  {
    id: 'fedex-ip',
    name: 'FedEx International Priority',
    scope: 'international',
    mode: 'air_express',
    serviceLabel: 'Air Freight Prioritas',
    transitEstimate: '3–6 hari kerja',
    baseFeeUsd: 35,
    ratePerKgUsd: 9.2,
    ratePerMtUsd: 0,
    verifiedLabel: 'Global Verified · Estimasi Demo',
    trackingUrl: 'https://www.fedex.com',
  },
  {
    id: 'ups-worldwide',
    name: 'UPS Worldwide Expedited',
    scope: 'international',
    mode: 'air_express',
    serviceLabel: 'Air Express Bisnis',
    transitEstimate: '4–7 hari kerja',
    baseFeeUsd: 32,
    ratePerKgUsd: 8.6,
    ratePerMtUsd: 0,
    verifiedLabel: 'Global Verified · Estimasi Demo',
    trackingUrl: 'https://www.ups.com',
  },
  {
    id: 'aramex-global',
    name: 'Aramex Global Express',
    scope: 'international',
    mode: 'air_express',
    serviceLabel: 'Spesialis Timur Tengah & Asia',
    transitEstimate: '4–8 hari kerja',
    baseFeeUsd: 26,
    ratePerKgUsd: 7.4,
    ratePerMtUsd: 0,
    verifiedLabel: 'Global Verified · Estimasi Demo',
    trackingUrl: 'https://www.aramex.com',
  },
  {
    id: 'maersk-sea',
    name: 'Maersk Line',
    scope: 'international',
    mode: 'sea_fcl',
    serviceLabel: 'Sea Freight FCL / LCL',
    transitEstimate: '18–32 hari (Global)',
    baseFeeUsd: 260,
    ratePerKgUsd: 0.22,
    ratePerMtUsd: 165,
    verifiedLabel: 'Shipping Line · Estimasi Demo',
    trackingUrl: 'https://www.maersk.com',
  },
  {
    id: 'msc-sea',
    name: 'MSC Shipping',
    scope: 'international',
    mode: 'sea_fcl',
    serviceLabel: 'Sea Freight Kontainer 20ft/40ft',
    transitEstimate: '20–35 hari (Global)',
    baseFeeUsd: 245,
    ratePerKgUsd: 0.21,
    ratePerMtUsd: 158,
    verifiedLabel: 'Shipping Line · Estimasi Demo',
    trackingUrl: 'https://www.msc.com',
  },
  {
    id: 'cma-cgm',
    name: 'CMA CGM',
    scope: 'international',
    mode: 'sea_fcl',
    serviceLabel: 'Sea Freight EU / Afrika / US',
    transitEstimate: '21–36 hari (Global)',
    baseFeeUsd: 255,
    ratePerKgUsd: 0.22,
    ratePerMtUsd: 162,
    verifiedLabel: 'Shipping Line · Estimasi Demo',
    trackingUrl: 'https://www.cma-cgm.com',
  },
  {
    id: 'cosco-sea',
    name: 'COSCO Shipping',
    scope: 'international',
    mode: 'sea_lcl',
    serviceLabel: 'Sea Freight Asia Timur & Oceania',
    transitEstimate: '10–22 hari (Asia / AU)',
    baseFeeUsd: 210,
    ratePerKgUsd: 0.17,
    ratePerMtUsd: 132,
    verifiedLabel: 'Shipping Line · Estimasi Demo',
    trackingUrl: 'https://lines.coscoshipping.com',
  },
];

export interface CarrierEstimateResult {
  carrierId: string;
  carrierName: string;
  estimatedTotalUsd: number;
  estimatedPerMtUsd: number;
  basisLabel: string;
}

export function calculateCarrierEstimate(
  carrier: CarrierProfile,
  quantityMt: number
): CarrierEstimateResult {
  const safeMt = Math.max(0, Number.isFinite(quantityMt) ? quantityMt : 0);
  const weightKg = safeMt * 1000;

  let totalUsd = 0;
  let basisLabel = '';

  if (carrier.mode === 'air_express') {
    totalUsd = carrier.baseFeeUsd + weightKg * carrier.ratePerKgUsd;
    basisLabel = `Base $${carrier.baseFeeUsd} + $${carrier.ratePerKgUsd}/kg × ${weightKg.toLocaleString('en-US')} kg`;
  } else {
    totalUsd = carrier.baseFeeUsd + safeMt * carrier.ratePerMtUsd;
    basisLabel = `Base $${carrier.baseFeeUsd} + $${carrier.ratePerMtUsd}/MT × ${safeMt} MT`;
  }

  const roundedTotal = Math.round((totalUsd + Number.EPSILON) * 100) / 100;
  const perMt = safeMt > 0 ? Math.round(((roundedTotal / safeMt) + Number.EPSILON) * 100) / 100 : 0;

  return {
    carrierId: carrier.id,
    carrierName: carrier.name,
    estimatedTotalUsd: roundedTotal,
    estimatedPerMtUsd: perMt,
    basisLabel,
  };
}
