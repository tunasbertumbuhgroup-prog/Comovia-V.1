import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_CUSTOMER_ACCOUNT_ID,
  DEMO_OTHER_ACCOUNT_ID,
  FLEXIBLE_CATALOG_PRODUCTS,
  FLEXIBLE_PRICING_RULES,
  SEED_CUSTOMER_QUOTATIONS,
} from '../data/flexibleCatalogFixtures';
import { buildCartLine } from './dualPathCart';
import {
  createDirectOrderFromCheckout,
  executeCustomerQuotationAction,
  publishImmutableQuotationRevision,
  submitMultiLineRfq,
  validateRfqAttachmentMeta,
} from './quotationLifecycle';

const NOW = '2026-12-28T12:00:00.000Z';

test('R-01 & R-02: Multi-line RFQ saves all rows, deduplicates by idempotencyKey, and validates attachments safely', () => {
  const badExec = validateRfqAttachmentMeta({
    name: 'malware-payload.exe',
    size: 1024,
    type: 'application/x-msdownload',
  });
  assert.equal(badExec.ok, false);

  const goodPdf = validateRfqAttachmentMeta({
    name: 'spec-sheet.pdf',
    size: 245000,
    type: 'application/pdf',
  });
  assert.equal(goodPdf.ok, true);

  const res = submitMultiLineRfq(
    {
      idempotencyKey: 'rfq-idem-001',
      customerAccountId: 'guest-session',
      isGuestSubmission: true,
      market: 'GLOBAL_EXPORT',
      lines: [
        {
          rowId: 'R1',
          productId: 'COM-COF-003',
          productName: 'Green Coffee Beans',
          variantId: 'VAR-COF-IND-LOT',
          gradeOrVariant: 'Commercial Grade 3',
          packaging: '60 kg jute',
          quantity: 5000,
          unitOfMeasure: 'kg',
          isBelowMoqException: false,
          targetSpecsOrNotes: 'Moisture < 12%',
        },
        {
          rowId: 'R2',
          productId: 'COM-MYR-001',
          productName: 'Coffee Hard Candy',
          variantId: 'VAR-MYR-DOM-24P',
          gradeOrVariant: 'Retail Standard',
          packaging: '24 Pouch Carton',
          quantity: 2,
          unitOfMeasure: 'karton',
          isBelowMoqException: true,
          targetSpecsOrNotes: 'Sample exception below MOQ 5',
        },
      ],
      destinationCountry: 'Singapore',
      destinationCity: 'Singapore',
      targetDeliveryWindow: 'Jan 2027',
      contactName: 'Guest Buyer',
      contactEmail: 'guest@example.com',
      contactPhone: '+6581234567',
      companyName: 'Guest Ventures',
      intendedUse: 'Distribution',
      preferredPaymentOrIncoterm: 'CIF',
      specialInstructions: '',
      attachments: goodPdf.attachment ? [goodPdf.attachment] : [],
      privacyConsentAccepted: true,
    },
    [],
    NOW
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.rfq.lines.length, 2);
    assert.equal(res.rfq.status, 'SUBMITTED');
    assert.match(res.rfq.referenceNumber, /^RFQ-2026-/);

    // Repeat submission with same idempotencyKey returns deduplicated reference
    const dup = submitMultiLineRfq(
      {
        idempotencyKey: 'rfq-idem-001',
        customerAccountId: 'guest-session',
        isGuestSubmission: true,
        market: 'GLOBAL_EXPORT',
        lines: res.rfq.lines,
        destinationCountry: 'Singapore',
        destinationCity: 'Singapore',
        targetDeliveryWindow: 'Jan 2027',
        contactName: 'Guest Buyer',
        contactEmail: 'guest@example.com',
        contactPhone: '+6581234567',
        companyName: 'Guest Ventures',
        intendedUse: 'Distribution',
        preferredPaymentOrIncoterm: 'CIF',
        specialInstructions: '',
        attachments: [],
        privacyConsentAccepted: true,
      },
      [res.rfq],
      NOW
    );
    assert.equal(dup.ok, true);
    if (dup.ok) {
      assert.equal(dup.deduplicated, true);
      assert.equal(dup.rfq.referenceNumber, res.rfq.referenceNumber);
    }
  }
});

test('Q-01, Q-02 & S-01: Immutable quotation revisions, expired lock, and ownership isolation', () => {
  const activeQuo = SEED_CUSTOMER_QUOTATIONS.find((q) => q.quotationId === 'QUO-ID-8801')!;
  const expiredQuo = SEED_CUSTOMER_QUOTATIONS.find((q) => q.quotationId === 'QUO-ID-8790')!;

  // Q-01: Publishing new revision leaves REV-1 marked SUPERSEDED & preserves values
  const publishedRev3 = publishImmutableQuotationRevision({
    quotation: activeQuo,
    lines: activeQuo.revisions[1].lines,
    validFrom: '2026-12-28T00:00:00.000Z',
    validUntil: '2027-02-01T23:59:59.000Z',
    taxStatus: 'NOT_APPLICABLE',
    taxAmountOrNote: 'FOB',
    freightStatus: 'TO_BE_CONFIRMED',
    freightAmountOrNote: 'Freight by buyer',
    paymentTerms: 'TT 30/70',
    deliveryTerms: 'FOB Tanjung Priok',
    estimatedLeadTime: '12 hari kerja',
    destinationAssumption: 'Singapore',
    nowIso: NOW,
  });
  assert.equal(publishedRev3.revisions[1].status, 'SUPERSEDED');
  assert.equal(publishedRev3.revisions[2].revisionCode, 'REV-3');
  assert.equal(publishedRev3.revisions[0].subtotalAmount, 8515);

  // S-01: Wrong customer account gets 403 without detail disclosure
  const wrongOwnerRes = executeCustomerQuotationAction({
    quotation: activeQuo,
    requesterAccountId: DEMO_OTHER_ACCOUNT_ID,
    revisionId: activeQuo.activeRevisionId,
    action: 'ACCEPT',
    nowIso: NOW,
  });
  assert.equal(wrongOwnerRes.ok, false);
  if (!wrongOwnerRes.ok) {
    assert.equal(wrongOwnerRes.statusCode, 403);
    assert.doesNotMatch(wrongOwnerRes.errorId, /8801|Nusantara|Coffee/);
  }

  // Q-02: Expired quotation cannot be accepted
  const expiredAcceptRes = executeCustomerQuotationAction({
    quotation: expiredQuo,
    requesterAccountId: DEMO_CUSTOMER_ACCOUNT_ID,
    revisionId: expiredQuo.activeRevisionId,
    action: 'ACCEPT',
    nowIso: NOW,
  });
  assert.equal(expiredAcceptRes.ok, false);
  if (!expiredAcceptRes.ok) {
    assert.equal(expiredAcceptRes.statusCode, 400);
    assert.match(expiredAcceptRes.errorId, /berakhir|kedaluwarsa/);
  }
});

test('Direct Checkout blocks RFQ items server-side and recomputes decimal-safe order totals', () => {
  const candy = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-MYR-001')!;
  const coffee = FLEXIBLE_CATALOG_PRODUCTS.find((p) => p.productId === 'COM-COF-003')!;

  const directItem = buildCartLine({
    product: candy,
    variantId: 'VAR-MYR-DOM-24P',
    market: 'ID_DOMESTIC',
    quantity: 5,
    requestedPath: 'direct',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  }).line!;

  const rfqItem = buildCartLine({
    product: coffee,
    variantId: 'VAR-COF-IND-LOT',
    market: 'GLOBAL_EXPORT',
    quantity: 5000,
    requestedPath: 'rfq',
    rules: FLEXIBLE_PRICING_RULES,
    nowIso: NOW,
  }).line!;

  // Attempting to pass RFQ item into direct checkout fails
  const blocked = createDirectOrderFromCheckout({
    submission: {
      idempotencyKey: 'ord-fail-01',
      customerAccountId: DEMO_CUSTOMER_ACCOUNT_ID,
      isGuestCheckout: false,
      market: 'ID_DOMESTIC',
      contactName: 'Buyer Test',
      contactEmail: 'buyer@example.com',
      contactPhone: '+62811111111',
      companyName: 'Test Corp',
      shippingAddress: 'Jl. Jenderal Sudirman No. 1',
      shippingCity: 'Jakarta',
      shippingCountry: 'Indonesia',
      shippingMethodLabel: 'Ekspedisi Terjadwal',
      paymentMethod: 'BANK_TRANSFER_VERIFIED',
      termsAccepted: true,
      confirmedPriceShiftLineIds: [],
      lines: [directItem, rfqItem],
    },
    products: FLEXIBLE_CATALOG_PRODUCTS,
    rules: FLEXIBLE_PRICING_RULES,
    existingOrders: [],
    nowIso: NOW,
  });
  assert.equal(blocked.ok, false);

  const valid = createDirectOrderFromCheckout({
    submission: {
      idempotencyKey: 'ord-ok-01',
      customerAccountId: DEMO_CUSTOMER_ACCOUNT_ID,
      isGuestCheckout: false,
      market: 'ID_DOMESTIC',
      contactName: 'Buyer Test',
      contactEmail: 'buyer@example.com',
      contactPhone: '+62811111111',
      companyName: 'Test Corp',
      shippingAddress: 'Jl. Jenderal Sudirman No. 1',
      shippingCity: 'Jakarta',
      shippingCountry: 'Indonesia',
      shippingMethodLabel: 'Ekspedisi Terjadwal',
      paymentMethod: 'BANK_TRANSFER_VERIFIED',
      termsAccepted: true,
      confirmedPriceShiftLineIds: [],
      lines: [directItem],
    },
    products: FLEXIBLE_CATALOG_PRODUCTS,
    rules: FLEXIBLE_PRICING_RULES,
    existingOrders: [],
    nowIso: NOW,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.order.status, 'AWAITING_PAYMENT');
    assert.deepEqual(valid.order.currencyTotals, [
      { currency: 'IDR', amount: 1036000, lineCount: 1 },
    ]);
  }
});
