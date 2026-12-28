import type { StockStatus } from '../types/domain';

export interface FeePricingResult {
  baseCost: number;
  feePercent: number;
  feeAmount: number;
  publicPrice: number;
  currency: 'IDR' | 'USD';
}

/**
 * Deterministic public selling price calculator from supplier base cost + COMOVIA fee %.
 * Supplier base cost stays strictly inside the internal workspace and is never published.
 */
export function calculatePublicPrice(
  baseCost: number,
  feePercent: number,
  currency: 'IDR' | 'USD'
): FeePricingResult {
  const safeBase = Number.isFinite(baseCost) && baseCost > 0 ? baseCost : 0;
  const safeFee = Number.isFinite(feePercent) && feePercent >= 0 ? Math.min(feePercent, 500) : 0;
  const rawFeeAmount = safeBase * (safeFee / 100);
  const rawPublic = safeBase + rawFeeAmount;

  if (currency === 'IDR') {
    const publicPrice = Math.round(rawPublic / 100) * 100;
    const feeAmount = Math.max(0, publicPrice - safeBase);
    return {
      baseCost: Math.round(safeBase),
      feePercent: safeFee,
      feeAmount: Math.round(feeAmount),
      publicPrice,
      currency,
    };
  }

  const publicPrice = Math.round(rawPublic * 100) / 100;
  const feeAmount = Math.round((publicPrice - safeBase) * 100) / 100;
  return {
    baseCost: Math.round(safeBase * 100) / 100,
    feePercent: safeFee,
    feeAmount: Math.max(0, feeAmount),
    publicPrice,
    currency,
  };
}

export function formatMoney(amount: number, currency: 'IDR' | 'USD'): string {
  if (currency === 'IDR') {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Refined stock availability messaging in Indonesian & English.
 */
export function getStockCopy(status: StockStatus): {
  labelId: string;
  labelEn: string;
  detailId: string;
  detailEn: string;
  ctaId: string;
  ctaEn: string;
  tone: 'emerald' | 'amber' | 'burgundy';
} {
  if (status === 'out_of_stock') {
    return {
      labelId: 'Stok Sementara Habis',
      labelEn: 'Temporarily Out of Stock',
      detailId:
        'Stok produk ini sedang habis. Hubungi Admin untuk jadwal restock dan prioritas alokasi berikutnya.',
      detailEn:
        'Currently out of stock. Contact Admin for the next restock schedule and priority allocation.',
      ctaId: 'Kabari Saat Tersedia / Hubungi Admin',
      ctaEn: 'Notify When Available / Contact Admin',
      tone: 'burgundy',
    };
  }
  if (status === 'low_stock') {
    return {
      labelId: 'Stok Terbatas',
      labelEn: 'Limited Stock',
      detailId: 'Ketersediaan terbatas — konfirmasi pemesanan cepat dengan Admin.',
      detailEn: 'Limited availability — confirm order allocation promptly with Admin.',
      ctaId: 'Pesan Sekarang',
      ctaEn: 'Order Now',
      tone: 'amber',
    };
  }
  return {
    labelId: 'Tersedia · Siap Pesan',
    labelEn: 'Available · Ready to Order',
    detailId: 'Siap diproses untuk pemesanan dan pengiriman terverifikasi.',
    detailEn: 'Ready for verified ordering and dispatch coordination.',
    ctaId: 'Pesan Sekarang',
    ctaEn: 'Order Now',
    tone: 'emerald',
  };
}

/**
 * Normalizes phone/WhatsApp strings to international digits for safe wa.me links.
 * Converts local Indonesian "08..." numbers cleanly to "628...".
 */
export function sanitizeWhatsAppDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const clean = sanitizeWhatsAppDigits(phone);
  if (clean.length < 7) return null;
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(email: string, subject: string, body: string): string | null {
  const trimmed = email.trim();
  if (!trimmed || !trimmed.includes('@')) return null;
  return `mailto:${encodeURIComponent(trimmed)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildTelUrl(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (cleaned.replace(/\D/g, '').length < 6) return null;
  return `tel:${cleaned}`;
}

/**
 * Lossless SVG optimizer: strips XML comments, editor metadata, and redundant
 * whitespace WITHOUT altering any vector path coordinates, shapes, or viewBox.
 */
export function optimizeSvgVectorSafe(svgText: string): {
  optimized: string;
  originalBytes: number;
  compressedBytes: number;
  savedPercent: number;
  vectorPreserved: true;
} {
  const originalBytes = new TextEncoder().encode(svgText).length;
  const optimized = svgText
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<desc[\s\S]*?<\/desc>/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
  const compressedBytes = new TextEncoder().encode(optimized).length;
  const savedPercent =
    originalBytes > 0
      ? Math.max(0, Math.round(((originalBytes - compressedBytes) / originalBytes) * 100))
      : 0;
  return {
    optimized,
    originalBytes,
    compressedBytes,
    savedPercent,
    vectorPreserved: true,
  };
}

/**
 * Inspects a PDF header and basic markers to determine whether it contains
 * vector content (paths/fonts/graphics) and NEVER rasterizes it.
 */
export function inspectPdfVectorMarkers(bytes: Uint8Array): {
  isValidPdf: boolean;
  hasVectorHints: boolean;
  sizeBytes: number;
  note: string;
} {
  const sizeBytes = bytes.byteLength;
  const headerSlice = bytes.subarray(0, Math.min(8, sizeBytes));
  const headerText = new TextDecoder('latin1').decode(headerSlice);
  const isValidPdf = headerText.startsWith('%PDF-');
  if (!isValidPdf) {
    return {
      isValidPdf: false,
      hasVectorHints: false,
      sizeBytes,
      note: 'File header is not a valid PDF document.',
    };
  }
  const sample = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(64_000, sizeBytes)));
  const hasVectorHints =
    sample.includes('/Font') ||
    sample.includes('/Type/Page') ||
    sample.includes('/Type /Page') ||
    sample.includes('/Path') ||
    sample.includes('stream');

  return {
    isValidPdf: true,
    hasVectorHints,
    sizeBytes,
    note: 'Original PDF preserved intact in vector-safe mode — paths, typography, and sharp curves are never flattened to raster images.',
  };
}

export interface CompressionOutcome {
  kind: 'image_compressed' | 'svg_vector_optimized' | 'pdf_vector_preserved';
  dataUrl: string;
  mimeType: string;
  fileName: string;
  originalBytes: number;
  outputBytes: number;
  savedPercent: number;
  vectorSafe: boolean;
  summary: string;
}

/**
 * Compresses supplier catalog files intelligently:
 * - Raster images (JPG/PNG/WebP): downscale to max 1440px & re-encode WebP/JPEG 0.82
 * - Vector SVG: lossless whitespace/metadata strip (100% vector intact)
 * - PDF: validates header & preserves original vector PDF binary intact (never rasterizes!)
 */
export async function processCatalogUploadFile(file: File): Promise<CompressionOutcome> {
  const lowerName = file.name.toLowerCase();
  const isSvg = file.type === 'image/svg+xml' || lowerName.endsWith('.svg');
  const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');

  if (isSvg) {
    const rawText = await file.text();
    const res = optimizeSvgVectorSafe(rawText);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(res.optimized)}`;
    return {
      kind: 'svg_vector_optimized',
      dataUrl,
      mimeType: 'image/svg+xml',
      fileName: file.name,
      originalBytes: res.originalBytes,
      outputBytes: res.compressedBytes,
      savedPercent: res.savedPercent,
      vectorSafe: true,
      summary: `SVG vector dioptimasi tanpa merusak garis/path (${res.savedPercent}% lebih ringan).`,
    };
  }

  if (isPdf) {
    const buf = new Uint8Array(await file.arrayBuffer());
    const info = inspectPdfVectorMarkers(buf);
    if (!info.isValidPdf) {
      throw new Error('File PDF tidak valid (header %PDF- tidak ditemukan).');
    }
    const blobUrl = URL.createObjectURL(file);
    return {
      kind: 'pdf_vector_preserved',
      dataUrl: blobUrl,
      mimeType: 'application/pdf',
      fileName: file.name,
      originalBytes: file.size,
      outputBytes: file.size,
      savedPercent: 0,
      vectorSafe: true,
      summary:
        'PDF vektor asli dijaga utuh (tanpa konversi bitmap/raster) agar teks dan kurva tetap tajam saat diperbesar atau dicetak.',
    };
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('Format file didukung: JPG, PNG, WebP, SVG (vektor), atau PDF (vektor).');
  }

  // Raster image smart compression via HTML5 Canvas
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal membaca gambar yang diunggah.'));
      el.src = objectUrl;
    });

    const maxDim = 1440;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas compression tidak tersedia di browser ini.');
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let mimeType = 'image/webp';
    let dataUrl = canvas.toDataURL(mimeType, 0.82);
    if (!dataUrl.startsWith('data:image/webp')) {
      mimeType = 'image/jpeg';
      dataUrl = canvas.toDataURL(mimeType, 0.82);
    }

    const base64Part = dataUrl.split(',')[1] ?? '';
    const estimatedBytes = Math.round((base64Part.length * 3) / 4);
    const savedPercent =
      file.size > 0 ? Math.max(0, Math.round(((file.size - estimatedBytes) / file.size) * 100)) : 0;

    return {
      kind: 'image_compressed',
      dataUrl,
      mimeType,
      fileName: file.name,
      originalBytes: file.size,
      outputBytes: estimatedBytes,
      savedPercent,
      vectorSafe: false,
      summary: `Gambar dikompres otomatis ke ${targetW}×${targetH}px (${mimeType.replace('image/', '').toUpperCase()}, hemat ${savedPercent}%).`,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const COMOVIA_ADMIN_WHATSAPP = '+6283176996571';
export const COMOVIA_ADMIN_PHONE_DISPLAY = '0831 7699 6571';
export const COMOVIA_ADMIN_EMAIL = 'tunasbertumbuhgroup@gmail.com';
