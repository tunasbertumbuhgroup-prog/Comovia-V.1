import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_AUTHORIZED_CONTRACT_GROUP,
  FLEXIBLE_CATALOG_PRODUCTS,
  FLEXIBLE_PRICING_RULES,
  buildPublicCatalogFromLegacyItem,
} from '../data/flexibleCatalogFixtures';
import { SEED_ECOSYSTEM_CATALOG } from '../data/ecosystemSeed';
import {
  multiplyMoney,
  resolvePricingDisplay,
  stripForbiddenCommercialFields,
  validateQuantityPolicy,
} from './flexiblePricingEngine';

const NOW = '2026-12-28T12:00:00.000Z';

test('P-01..P-05: Hybrid Pricing modes resolve accurately and expired offers never leak active numbers', () => {
  const candy = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-MYR-001')!;
  const sugar = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-SW-002')!;
  const coffee = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-COF-003')!;
  const cloveExpired = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-EXP-006')!;
  const resinContract = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-IND-005')!;

  // P-01 PUBLIC_FIXED
  const p01 = resolvePricingDisplay({
    product: candy,
    variantId: 'VAR-MYR-DOM-24P',
    market: 'ID_DOMESTIC',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.equal(p01.mode, 'PUBLIC_FIXED');
  assert.equal(p01.fixedAmount, 207200);
  assert.equal(p01.currency, 'IDR');
  assert.equal(p01.directPurchaseEligible, true);

  // P-02 STARTING_FROM
  const p02 = resolvePricingDisplay({
    product: sugar,
    variantId: 'VAR-SW-POUCH-500',
    market: 'ID_DOMESTIC',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.equal(p02.mode, 'STARTING_FROM');
  assert.equal(p02.startingFromAmount, 43200);
  assert.match(p02.headlineId, /Mulai dari/);

  // P-03 INDICATIVE_RANGE
  const p03 = resolvePricingDisplay({
    product: coffee,
    variantId: 'VAR-COF-G1-WASHED',
    market: 'GLOBAL_EXPORT',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.equal(p03.mode, 'INDICATIVE_RANGE');
  assert.equal(p03.directPurchaseEligible, false);
  assert.equal(p03.isNonBindingIndicative, true);
  assert.equal(p03.rangeMinAmount, 5.4);
  assert.equal(p03.rangeMaxAmount, 6.2);

  // P-04 REQUEST_QUOTE
  const p04 = resolvePricingDisplay({
    product: coffee,
    variantId: 'VAR-COF-IND-LOT',
    market: 'GLOBAL_EXPORT',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.equal(p04.mode, 'REQUEST_QUOTE');
  assert.equal(p04.fixedAmount, null);
  assert.equal(p04.directPurchaseEligible, false);
  assert.doesNotMatch(p04.headlineId, /Gratis|Rp\s*0|\$0/);

  // P-05 Expired rule must NEVER render numeric price as active
  const p05 = resolvePricingDisplay({
    product: cloveExpired,
    variantId: 'VAR-CLOVE-AB6',
    market: 'GLOBAL_EXPORT',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.equal(p05.mode, 'REQUEST_QUOTE');
  assert.equal(p05.isExpiredOrInvalidFallback, true);
  assert.equal(p05.fixedAmount, null);
  assert.equal(p05.directPurchaseEligible, false);

  // ACCOUNT_PRICE guest vs authorized account
  const guestLocked = resolvePricingDisplay({
    product: resinContract,
    variantId: 'VAR-RESIN-CONTRACT-MT',
    market: 'GLOBAL_EXPORT',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.equal(guestLocked.mode, 'ACCOUNT_PRICE');
  assert.equal(guestLocked.numericLocked, true);
  assert.equal(guestLocked.fixedAmount, null);

  const authorized = resolvePricingDisplay({
    product: resinContract,
    variantId: 'VAR-RESIN-CONTRACT-MT',
    market: 'GLOBAL_EXPORT',
    customer: {
      isAuthenticated: true,
      customerId: 'u-1',
      accountId: 'cust-demo-b2b',
      segment: 'contract_b2b',
      approvedAccountIds: [DEMO_AUTHORIZED_CONTRACT_GROUP],
    },
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.equal(authorized.mode, 'ACCOUNT_PRICE');
  assert.equal(authorized.numericLocked, false);
  assert.equal(authorized.fixedAmount, 1850);
  assert.equal(authorized.directPurchaseEligible, true);
});

test('M-01 & M-02: MOQ and order multiple validation never auto-rounds user input', () => {
  const candy = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-MYR-001')!;
  const vco = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-VCO-004')!;

  // M-01 Below MOQ with allow_exception_rfq
  const m01 = validateQuantityPolicy({
    moq: candy.variants[0].moq, // min 5, allow_exception_rfq
    quantity: 3,
  });
  assert.equal(m01.valid, false);
  assert.equal(m01.belowMoq, true);
  assert.equal(m01.quantity, 3); // NOT rounded up to 5
  assert.equal(m01.canRequestException, true);
  assert.equal(m01.directEligible, false);

  // M-02 Invalid order multiple (VCO bottle requires min 6, multiple 6)
  const m02 = validateQuantityPolicy({
    moq: vco.variants[0].moq,
    quantity: 8,
  });
  assert.equal(m02.valid, false);
  assert.equal(m02.invalidMultiple, true);
  assert.equal(m02.quantity, 8); // NOT rounded
  assert.equal(m02.nearestValidLower, 6);
  assert.equal(m02.nearestValidHigher, 12);
});

test('Decimal money multiplication avoids JS float drift (19.99 * 3 === 59.97)', () => {
  assert.equal(multiplyMoney(19.99, 3, 'USD'), 59.97);
  assert.equal(multiplyMoney(14.5, 7, 'USD'), 101.5);
});

test('S-02: Customer product projection strips all confidential supplier, COGS, and margin fields', () => {
  const rawLegacy = SEED_ECOSYSTEM_CATALOG[0];
  const mapped = buildPublicCatalogFromLegacyItem(rawLegacy);
  const json = JSON.stringify(stripForbiddenCommercialFields(mapped));
  assert.equal(json.includes('supplierCompany'), false);
  assert.equal(json.includes('supplierBasePrice'), false);
  assert.equal(json.includes('feePercent'), false);
  assert.equal(json.includes('Mayora'), false);
});
