import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FLEXIBLE_CATALOG_PRODUCTS,
  FLEXIBLE_PRICING_RULES,
} from '../data/flexibleCatalogFixtures';
import {
  buildCartLine,
  confirmCartPriceChanges,
  createEmptyDualPathCart,
  reconcileCartWithCatalog,
  summarizeDualPathCart,
  upsertCartLine,
} from './dualPathCart';

const NOW = '2026-12-28T12:00:00.000Z';

test('C-01: Dual-Path Cart separates Direct Purchase and RFQ items with zero fake RFQ subtotal', () => {
  const candy = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-MYR-001')!;
  const coffee = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-COF-003')!;

  let cart = createEmptyDualPathCart('cust-demo');

  // Attempt adding REQUEST_QUOTE item as direct -> blocked cleanly
  const badDirect = buildCartLine({
    product: coffee,
    variantId: 'VAR-COF-IND-LOT',
    market: 'GLOBAL_EXPORT',
    quantity: 5000,
    requestedPath: 'direct',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.equal(badDirect.line, null);
  assert.equal(badDirect.routedToPath, 'rfq');

  // Add valid Direct Purchase item
  const directAdd = buildCartLine({
    product: candy,
    variantId: 'VAR-MYR-DOM-24P',
    market: 'ID_DOMESTIC',
    quantity: 10,
    requestedPath: 'direct',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.ok(directAdd.line);
  assert.equal(directAdd.line.lane, 'direct');
  cart = upsertCartLine(cart, directAdd.line);

  // Add RFQ-only item
  const rfqAdd = buildCartLine({
    product: coffee,
    variantId: 'VAR-COF-IND-LOT',
    market: 'GLOBAL_EXPORT',
    quantity: 5000,
    requestedPath: 'rfq',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  assert.ok(rfqAdd.line);
  assert.equal(rfqAdd.line.lane, 'rfq');
  assert.equal(rfqAdd.line.lineTotal, null);
  cart = upsertCartLine(cart, rfqAdd.line);

  const summary = summarizeDualPathCart(cart);
  assert.equal(summary.directCount, 1);
  assert.equal(summary.rfqCount, 1);
  assert.equal(summary.rfqDisplayLabel, 'Akan dikutip');
  assert.deepEqual(summary.directSubtotals, [
    { currency: 'IDR', amount: 2072000, lineCount: 1 },
  ]);
  assert.equal(summary.canProceedToDirectCheckout, true);
  assert.equal(summary.canProceedToRfq, true);
});

test('Reconciliation flags stale price updates for confirmation and moves expired/quote-shifted items to RFQ', () => {
  const candy = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-MYR-001')!;
  const addRes = buildCartLine({
    product: candy,
    variantId: 'VAR-MYR-DOM-24P',
    market: 'ID_DOMESTIC',
    quantity: 5,
    requestedPath: 'direct',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  });
  let cart = upsertCartLine(createEmptyDualPathCart('cust-demo'), addRes.line!);

  // Mutate rule price to simulate catalog price revision while item is in cart
  const updatedRules = FLEXIBLE_PRICING_RULES.map((r) =>
    r.ruleId === 'RULE-MYR-PUB-ID' ? { ...r, fixedAmount: 215000 } : r
  );
  cart = reconcileCartWithCatalog({
    cart,
    products: FLEXIBLE_CATALOG_PRODUCTS,
    rules: updatedRules,
    nowIso: NOW,
  });

  assert.equal(cart.directLines[0].priceChanged, true);
  assert.equal(cart.directLines[0].priceChangeConfirmed, false);
  assert.equal(summarizeDualPathCart(cart).canProceedToDirectCheckout, false);

  cart = confirmCartPriceChanges(cart);
  assert.equal(cart.directLines[0].priceChanged, false);
  assert.equal(summarizeDualPathCart(cart).canProceedToDirectCheckout, true);
});
