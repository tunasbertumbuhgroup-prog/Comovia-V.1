import test from 'node:test';
import assert from 'node:assert';
import {
  FLEXIBLE_CATALOG_PRODUCTS,
  FLEXIBLE_PRICING_RULES,
  SEED_CUSTOMER_QUOTATIONS,
  SEED_CUSTOMER_RFQS,
} from '../data/flexibleCatalogFixtures';
import {
  executeCustomerQuotationAction,
  submitMultiLineRfq,
  createDirectOrderFromCheckout,
} from './quotationLifecycle';
import { toPublicCustomerProduct, resolvePricingDisplay } from './flexiblePricingEngine';
import { buildCartLine } from './dualPathCart';

test('S-02: stripForbiddenCommercialFields / toPublicCustomerProduct removes supplier and margin data', () => {
  const rawProduct = {
    ...FLEXIBLE_CATALOG_PRODUCTS[0],
    supplierCompany: 'Secret Supplier Pte Ltd',
    supplierBasePrice: 1200,
    feePercent: 12,
    cogs: 950,
    margin: 250,
  };
  const sanitized = toPublicCustomerProduct(rawProduct as any);
  assert.strictEqual((sanitized as any).supplierCompany, undefined);
  assert.strictEqual((sanitized as any).supplierBasePrice, undefined);
  assert.strictEqual((sanitized as any).feePercent, undefined);
  assert.strictEqual((sanitized as any).cogs, undefined);
  assert.strictEqual((sanitized as any).margin, undefined);
  assert.strictEqual(sanitized.name, FLEXIBLE_CATALOG_PRODUCTS[0].name);
});

test('S-01: Foreign customer quotation access denied with 403', () => {
  const otherQuotation = SEED_CUSTOMER_QUOTATIONS.find((q) => q.customerAccountId === 'cust-other-b2b');
  assert.ok(otherQuotation);

  const res = executeCustomerQuotationAction({
    quotation: otherQuotation!,
    requesterAccountId: 'cust-demo-b2b', // Different user trying to access
    revisionId: otherQuotation!.activeRevisionId,
    action: 'ACCEPT',
  });

  assert.strictEqual(res.ok, false);
  if (!res.ok) {
    assert.strictEqual(res.statusCode, 403);
    assert.strictEqual(res.errorId, 'Akses ditolak.');
  }
});

test('Q-02: Expired quotation acceptance is blocked', () => {
  const expiredQuotation = SEED_CUSTOMER_QUOTATIONS.find((q) => q.quotationId === 'QUO-ID-8790');
  assert.ok(expiredQuotation);

  const res = executeCustomerQuotationAction({
    quotation: expiredQuotation!,
    requesterAccountId: 'cust-demo-b2b',
    revisionId: expiredQuotation!.activeRevisionId,
    action: 'ACCEPT',
  });

  assert.strictEqual(res.ok, false);
  if (!res.ok) {
    assert.strictEqual(res.statusCode, 400);
    assert.ok(res.errorId.includes('masa berlaku') || res.errorId.includes('berakhir'));
  }
});

test('C-01: RFQ items are strictly blocked from Direct Checkout', () => {
  const rfqProduct = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-COF-003');
  assert.ok(rfqProduct);

  const cartResult = buildCartLine({
    product: rfqProduct!,
    variantId: rfqProduct!.variants[0].variantId,
    market: 'GLOBAL_EXPORT',
    quantity: 1300,
    requestedPath: 'direct', // Attempting to force RFQ-only product into Direct lane
    rules: FLEXIBLE_PRICING_RULES,
  });

  // Should be routed to rfq lane or reject direct eligibility
  assert.notStrictEqual(cartResult.routedToPath, 'direct');
});
