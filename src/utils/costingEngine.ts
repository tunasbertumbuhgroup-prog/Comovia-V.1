import type { CostingInput, CostingResult } from '../types/domain';

function isMissingNumber(value: number | null | undefined): boolean {
  return value === null || value === undefined || Number.isNaN(value) || value < 0;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Deterministic EXW / FOB / CIF costing engine.
 * Never invents missing financial figures: any required missing or unverified
 * component is flagged explicitly and blocks final approval readiness.
 */
export function calculateCommodityCosting(input: CostingInput): CostingResult {
  const missingFields: string[] = [];
  const unverifiedWarnings: string[] = [];

  const qty = input.quantityMt > 0 && Number.isFinite(input.quantityMt) ? input.quantityMt : 0;
  if (qty <= 0) {
    missingFields.push('Quantity (MT)');
  }

  if (isMissingNumber(input.purchasePriceUsdPerMt) || input.purchasePriceUsdPerMt === 0) {
    missingFields.push('Purchase Price (USD/MT)');
  }
  if (isMissingNumber(input.packagingUsdPerMt)) {
    missingFields.push('Packaging Cost (USD/MT)');
  }
  if (isMissingNumber(input.inlandTransportUsdPerMt)) {
    missingFields.push('Inland Transport (USD/MT)');
  }
  if (isMissingNumber(input.handlingUsdPerMt)) {
    missingFields.push('Handling & Stuffing (USD/MT)');
  }

  const requiresFob = input.incoterm === 'FOB' || input.incoterm === 'CIF';
  const requiresCif = input.incoterm === 'CIF';

  if (requiresFob) {
    if (isMissingNumber(input.exportDocsUsdPerLot)) {
      missingFields.push('Export Clearance & Docs (USD/lot)');
    }
    if (isMissingNumber(input.portChargesUsdPerLot)) {
      missingFields.push('Port Charges / THC / B/L (USD/lot)');
    }
  }

  if (requiresCif) {
    if (isMissingNumber(input.oceanFreightUsdPerMt) || input.oceanFreightUsdPerMt === 0) {
      missingFields.push('Ocean Freight (USD/MT)');
    }
    if (isMissingNumber(input.insuranceRatePct) || input.insuranceRatePct === 0) {
      missingFields.push('Marine Insurance Rate (%)');
    }
  }

  if (isMissingNumber(input.exchangeRateIdrPerUsd) || input.exchangeRateIdrPerUsd === 0) {
    unverifiedWarnings.push('FX Rate (IDR/USD) is missing — IDR equivalent withheld.');
  }

  if (isMissingNumber(input.targetSellingPriceUsdPerMt) || input.targetSellingPriceUsdPerMt === 0) {
    missingFields.push('Target Selling Price (USD/MT)');
  }

  const purchaseTotal = qty > 0 && !isMissingNumber(input.purchasePriceUsdPerMt)
    ? round2(input.purchasePriceUsdPerMt! * qty)
    : null;
  const packagingTotal = qty > 0 && !isMissingNumber(input.packagingUsdPerMt)
    ? round2(input.packagingUsdPerMt! * qty)
    : null;
  const inlandTotal = qty > 0 && !isMissingNumber(input.inlandTransportUsdPerMt)
    ? round2(input.inlandTransportUsdPerMt! * qty)
    : null;
  const handlingTotal = qty > 0 && !isMissingNumber(input.handlingUsdPerMt)
    ? round2(input.handlingUsdPerMt! * qty)
    : null;
  const exportDocsTotal = !isMissingNumber(input.exportDocsUsdPerLot)
    ? round2(input.exportDocsUsdPerLot!)
    : null;
  const portChargesTotal = !isMissingNumber(input.portChargesUsdPerLot)
    ? round2(input.portChargesUsdPerLot!)
    : null;
  const otherCostTotal = !isMissingNumber(input.otherCostUsdPerLot)
    ? round2(input.otherCostUsdPerLot!)
    : 0;
  const freightTotal = qty > 0 && !isMissingNumber(input.oceanFreightUsdPerMt)
    ? round2(input.oceanFreightUsdPerMt! * qty)
    : null;

  const hasExwComponents =
    qty > 0 &&
    purchaseTotal !== null &&
    packagingTotal !== null &&
    inlandTotal !== null &&
    handlingTotal !== null;

  const exwTotalUsd = hasExwComponents
    ? round2(purchaseTotal + packagingTotal + inlandTotal + handlingTotal + otherCostTotal)
    : null;
  const exwPerMtUsd = exwTotalUsd !== null && qty > 0 ? round2(exwTotalUsd / qty) : null;

  const hasFobComponents =
    exwTotalUsd !== null && exportDocsTotal !== null && portChargesTotal !== null;
  const fobTotalUsd = hasFobComponents
    ? round2(exwTotalUsd + exportDocsTotal + portChargesTotal)
    : null;
  const fobPerMtUsd = fobTotalUsd !== null && qty > 0 ? round2(fobTotalUsd / qty) : null;

  // Standard CIF marine insurance calculated on 110% of (FOB + Freight)
  const hasCifComponents =
    fobTotalUsd !== null &&
    freightTotal !== null &&
    freightTotal > 0 &&
    !isMissingNumber(input.insuranceRatePct) &&
    input.insuranceRatePct! > 0;

  const insuranceTotalUsd = hasCifComponents
    ? round2((fobTotalUsd + freightTotal) * 1.1 * (input.insuranceRatePct! / 100))
    : null;

  const cifTotalUsd =
    hasCifComponents && insuranceTotalUsd !== null
      ? round2(fobTotalUsd + freightTotal + insuranceTotalUsd)
      : null;
  const cifPerMtUsd = cifTotalUsd !== null && qty > 0 ? round2(cifTotalUsd / qty) : null;

  let activeTotalCostUsd: number | null = null;
  if (input.incoterm === 'EXW') activeTotalCostUsd = exwTotalUsd;
  if (input.incoterm === 'FOB') activeTotalCostUsd = fobTotalUsd;
  if (input.incoterm === 'CIF') activeTotalCostUsd = cifTotalUsd;

  const activeUnitCostUsd =
    activeTotalCostUsd !== null && qty > 0 ? round2(activeTotalCostUsd / qty) : null;

  const totalRevenueUsd =
    qty > 0 && !isMissingNumber(input.targetSellingPriceUsdPerMt) && input.targetSellingPriceUsdPerMt! > 0
      ? round2(input.targetSellingPriceUsdPerMt! * qty)
      : null;

  const grossProfitUsd =
    totalRevenueUsd !== null && activeTotalCostUsd !== null
      ? round2(totalRevenueUsd - activeTotalCostUsd)
      : null;

  const grossMarginPct =
    grossProfitUsd !== null && totalRevenueUsd !== null && totalRevenueUsd > 0
      ? round2((grossProfitUsd / totalRevenueUsd) * 100)
      : null;

  const clampedMinMargin = Math.min(Math.max(input.minGrossMarginPct, 0), 90);
  const suggestedMinPricePerMtUsd =
    activeUnitCostUsd !== null
      ? round2(activeUnitCostUsd / (1 - clampedMinMargin / 100))
      : null;

  const marginGuardPassed =
    grossMarginPct !== null && grossMarginPct >= clampedMinMargin;

  if (grossMarginPct !== null && !marginGuardPassed) {
    unverifiedWarnings.push(
      `Gross margin (${grossMarginPct.toFixed(2)}%) is below minimum policy (${clampedMinMargin.toFixed(2)}%).`
    );
  }

  const totalCostIdr =
    activeTotalCostUsd !== null &&
    !isMissingNumber(input.exchangeRateIdrPerUsd) &&
    input.exchangeRateIdrPerUsd! > 0
      ? Math.round(activeTotalCostUsd * input.exchangeRateIdrPerUsd!)
      : null;

  const breakdown: CostingResult['breakdown'] = [
    {
      label: 'Raw Commodity Purchase',
      amountUsd: purchaseTotal,
      basis: `${qty} MT × ${input.purchasePriceUsdPerMt ?? 'MISSING'}`,
      missing: purchaseTotal === null || purchaseTotal === 0,
    },
    {
      label: 'Export Packaging',
      amountUsd: packagingTotal,
      basis: `${qty} MT × ${input.packagingUsdPerMt ?? 'MISSING'}`,
      missing: packagingTotal === null,
    },
    {
      label: 'Inland Transport',
      amountUsd: inlandTotal,
      basis: `${qty} MT × ${input.inlandTransportUsdPerMt ?? 'MISSING'}`,
      missing: inlandTotal === null,
    },
    {
      label: 'Warehouse Handling & Stuffing',
      amountUsd: handlingTotal,
      basis: `${qty} MT × ${input.handlingUsdPerMt ?? 'MISSING'}`,
      missing: handlingTotal === null,
    },
    {
      label: 'Other Direct Costs',
      amountUsd: otherCostTotal,
      basis: 'Per shipment lot',
      missing: false,
    },
  ];

  if (requiresFob) {
    breakdown.push(
      {
        label: 'Export Clearance & Documentation',
        amountUsd: exportDocsTotal,
        basis: 'Per shipment lot',
        missing: exportDocsTotal === null,
      },
      {
        label: 'Port Charges (THC, B/L, Lift-on)',
        amountUsd: portChargesTotal,
        basis: 'Per shipment lot',
        missing: portChargesTotal === null,
      }
    );
  }

  if (requiresCif) {
    breakdown.push(
      {
        label: 'Ocean Freight',
        amountUsd: freightTotal,
        basis: `${qty} MT × ${input.oceanFreightUsdPerMt ?? 'MISSING'}`,
        missing: freightTotal === null || freightTotal === 0,
      },
      {
        label: 'Marine Insurance (110% CIF basis)',
        amountUsd: insuranceTotalUsd,
        basis: `${input.insuranceRatePct ?? 'MISSING'}% × 1.1 × (FOB + Freight)`,
        missing: insuranceTotalUsd === null,
      }
    );
  }

  const valid = missingFields.length === 0 && activeTotalCostUsd !== null;
  const approvalReady = valid && marginGuardPassed;

  return {
    valid,
    incoterm: input.incoterm,
    quantityMt: qty,
    missingFields,
    unverifiedWarnings,
    exwTotalUsd,
    exwPerMtUsd,
    fobTotalUsd,
    fobPerMtUsd,
    cifTotalUsd,
    cifPerMtUsd,
    activeTotalCostUsd,
    activeUnitCostUsd,
    totalRevenueUsd,
    grossProfitUsd,
    grossMarginPct,
    suggestedMinPricePerMtUsd,
    marginGuardPassed,
    approvalReady,
    totalCostIdr,
    breakdown,
  };
}
