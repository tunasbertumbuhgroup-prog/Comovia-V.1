import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  calculatePublicPrice,
  getStockCopy,
  inspectPdfVectorMarkers,
  optimizeSvgVectorSafe,
  sanitizeWhatsAppDigits,
} from './catalogPricing.ts';

test('calculatePublicPrice applies fee percent accurately for IDR rounded to 100', () => {
  const res = calculatePublicPrice(50000, 15, 'IDR');
  assert.equal(res.publicPrice, 57500);
  assert.equal(res.feeAmount, 7500);
  assert.equal(res.currency, 'IDR');
});

test('calculatePublicPrice applies fee percent accurately for USD rounded to cents', () => {
  const res = calculatePublicPrice(120, 12.5, 'USD');
  assert.equal(res.publicPrice, 135);
  assert.equal(res.feeAmount, 15);
  assert.equal(res.currency, 'USD');
});

test('optimizeSvgVectorSafe removes comments and metadata while keeping vector paths intact', () => {
  const raw = `<svg viewBox="0 0 100 100"><!-- editor comment --><metadata>author info</metadata>  <path d="M10 10 L90 90" fill="none" />  </svg>`;
  const res = optimizeSvgVectorSafe(raw);
  assert.equal(res.vectorPreserved, true);
  assert.ok(res.optimized.includes('d="M10 10 L90 90"'));
  assert.ok(!res.optimized.includes('editor comment'));
  assert.ok(!res.optimized.includes('<metadata>'));
  assert.ok(res.compressedBytes < res.originalBytes);
});

test('inspectPdfVectorMarkers validates PDF header and marks vector preservation', () => {
  const validBytes = new TextEncoder().encode('%PDF-1.7\n1 0 obj << /Type /Page /Font << >> >> stream');
  const valid = inspectPdfVectorMarkers(validBytes);
  assert.equal(valid.isValidPdf, true);
  assert.equal(valid.hasVectorHints, true);

  const invalid = inspectPdfVectorMarkers(new TextEncoder().encode('not-a-pdf'));
  assert.equal(invalid.isValidPdf, false);
});

test('getStockCopy returns professional restock copy for out_of_stock products', () => {
  const oos = getStockCopy('out_of_stock');
  assert.equal(oos.tone, 'burgundy');
  assert.ok(oos.detailId.toLowerCase().includes('admin'));
  assert.ok(oos.detailId.toLowerCase().includes('habis'));
});

test('WhatsApp, mailto, and tel URL builders sanitize local Indonesian numbers safely', () => {
  assert.equal(sanitizeWhatsAppDigits('0812-3456-7890'), '6281234567890');
  const wa = buildWhatsAppUrl('0812-3456-7890', 'Halo COMOVIA');
  assert.ok(wa?.startsWith('https://wa.me/6281234567890?text=Halo%20COMOVIA'));
  const mail = buildMailtoUrl('buyer@example.com', 'Quote', 'Hello');
  assert.ok(mail?.startsWith('mailto:buyer%40example.com?subject=Quote&body=Hello'));
  const tel = buildTelUrl('+62 812-3456-7890');
  assert.equal(tel, 'tel:+6281234567890');
});
