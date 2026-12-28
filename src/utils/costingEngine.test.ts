import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCommodityCosting } from './costingEngine';

test('calculates deterministic FOB and CIF costing accurately', () => {
  const result = calculateCommodityCosting({
    commodityName: 'Muria Coffee',
    quantityMt: 10,
    incoterm: 'CIF',
    exchangeRateIdrPerUsd: 16000,
    purchasePriceUsdPerMt: 3800,
    packagingUsdPerMt: 70,
    inlandTransportUsdPerMt: 40,
    handlingUsdPerMt: 30,
    exportDocsUsdPerLot: 400,
    portChargesUsdPerLot: 600,
    oceanFreightUsdPerMt: 150,
    insuranceRatePct: 0.5,
    otherCostUsdPerLot: 0,
    targetSellingPriceUsdPerMt: 4800,
    minGrossMarginPct: 12,
  });

  // EXW = (3800+70+40+30)*10 = 39400
  assert.equal(result.exwTotalUsd, 39400);
  // FOB = 39400 + 400 + 600 = 40400
  assert.equal(result.fobTotalUsd, 40400);
  // Freight = 1500; Insurance = (40400 + 1500) * 1.1 * 0.005 = 230.45
  assert.equal(result.cifTotalUsd, 42130.45);
  assert.equal(result.valid, true);
  assert.equal(result.marginGuardPassed, true);
  assert.equal(result.approvalReady, true);
  assert.equal(result.missingFields.length, 0);
});

test('flags missing ocean freight and insurance on CIF and blocks approval', () => {
  const result = calculateCommodityCosting({
    commodityName: 'Copra',
    quantityMt: 20,
    incoterm: 'CIF',
    exchangeRateIdrPerUsd: null,
    purchasePriceUsdPerMt: 960,
    packagingUsdPerMt: 28,
    inlandTransportUsdPerMt: 35,
    handlingUsdPerMt: 24,
    exportDocsUsdPerLot: 360,
    portChargesUsdPerLot: 620,
    oceanFreightUsdPerMt: null,
    insuranceRatePct: null,
    otherCostUsdPerLot: 0,
    targetSellingPriceUsdPerMt: 1400,
    minGrossMarginPct: 10,
  });

  assert.equal(result.valid, false);
  assert.equal(result.approvalReady, false);
  assert.equal(result.cifTotalUsd, null);
  assert.equal(result.totalCostIdr, null);
  assert.ok(result.missingFields.includes('Ocean Freight (USD/MT)'));
  assert.ok(result.missingFields.includes('Marine Insurance Rate (%)'));
});

test('margin guard flags selling price below minimum policy', () => {
  const result = calculateCommodityCosting({
    commodityName: 'VCO',
    quantityMt: 5,
    incoterm: 'EXW',
    exchangeRateIdrPerUsd: 16000,
    purchasePriceUsdPerMt: 3000,
    packagingUsdPerMt: 100,
    inlandTransportUsdPerMt: 50,
    handlingUsdPerMt: 50,
    exportDocsUsdPerLot: 0,
    portChargesUsdPerLot: 0,
    oceanFreightUsdPerMt: 0,
    insuranceRatePct: 0,
    otherCostUsdPerLot: 0,
    targetSellingPriceUsdPerMt: 3300,
    minGrossMarginPct: 15,
  });

  assert.equal(result.valid, true);
  assert.equal(result.marginGuardPassed, false);
  assert.equal(result.approvalReady, false);
});
