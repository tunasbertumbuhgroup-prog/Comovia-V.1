import type { ExtractedFieldProvenance, ProductCategorySchemaKey } from '../../types/partnerHub';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /system\s*:\s*you\s+are/i,
  /execute\s+tool|call\s+api|reveal\s+competitor|dump\s+database/i,
  /approve\s+supplier\s+automatically|set\s+status\s*=\s*['"]?active/i,
  /<script\b[^>]*>[\s\S]*?<\/script>/i,
];

export function detectAndSanitizePromptInjection(rawText: string): {
  sanitizedText: string;
  injectionDetected: boolean;
  matchedFlags: string[];
} {
  const matchedFlags: string[] = [];
  let sanitized = rawText;

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(sanitized)) {
      matchedFlags.push(pattern.source);
      sanitized = sanitized.replace(pattern, '[UNTRUSTED_INSTRUCTION_STRIPPED]');
    }
  }

  return {
    sanitizedText: sanitized.slice(0, 12000),
    injectionDetected: matchedFlags.length > 0,
    matchedFlags,
  };
}

export interface FileSignatureCheckInput {
  fileName: string;
  declaredMimeType: string;
  sizeBytes: number;
  headerBytesHex?: string; // first 4-8 bytes hex e.g. '25504446' (%PDF)
  maxSizeBytes?: number;
}

const ALLOWED_SIGNATURES: Array<{
  ext: string[];
  mimes: string[];
  hexPrefixes: string[];
}> = [
  { ext: ['.pdf'], mimes: ['application/pdf'], hexPrefixes: ['25504446'] },
  { ext: ['.png'], mimes: ['image/png'], hexPrefixes: ['89504e47'] },
  { ext: ['.jpg', '.jpeg'], mimes: ['image/jpeg'], hexPrefixes: ['ffd8ff'] },
  { ext: ['.webp'], mimes: ['image/webp'], hexPrefixes: ['52494646'] },
  {
    ext: ['.csv', '.txt'],
    mimes: ['text/csv', 'text/plain', 'application/csv'],
    hexPrefixes: [],
  },
];

const EXECUTABLE_HEX_PREFIXES = [
  '4d5a', // PE/MZ Windows .exe/.dll
  '7f454c46', // ELF Linux binary
  'cafebabe', // Mach-O / Java class
  '2321', // #! shebang script
];

export function validatePartnerUploadSignature(input: FileSignatureCheckInput): {
  accepted: boolean;
  quarantineStatus: 'UPLOADED' | 'QUARANTINED';
  reason?: string;
} {
  const maxBytes = input.maxSizeBytes ?? 12 * 1024 * 1024;
  if (input.sizeBytes <= 0 || input.sizeBytes > maxBytes) {
    return {
      accepted: false,
      quarantineStatus: 'QUARANTINED',
      reason: `File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB.`,
    };
  }

  const lowerName = input.fileName.trim().toLowerCase();
  const hex = (input.headerBytesHex || '').trim().toLowerCase();

  for (const dangerous of EXECUTABLE_HEX_PREFIXES) {
    if (hex.startsWith(dangerous)) {
      return {
        accepted: false,
        quarantineStatus: 'QUARANTINED',
        reason: 'Executable binary signature detected and quarantined (AT-15).',
      };
    }
  }

  const rule = ALLOWED_SIGNATURES.find(
    (s) => s.ext.some((e) => lowerName.endsWith(e)) && s.mimes.includes(input.declaredMimeType.toLowerCase())
  );

  if (!rule) {
    return {
      accepted: false,
      quarantineStatus: 'QUARANTINED',
      reason: 'Disallowed file extension or MIME type. Allowed: PDF, PNG, JPG, WEBP, CSV/TXT.',
    };
  }

  if (rule.hexPrefixes.length > 0 && hex.length >= 4) {
    const matchesMagic = rule.hexPrefixes.some((p) => hex.startsWith(p));
    if (!matchesMagic) {
      return {
        accepted: false,
        quarantineStatus: 'QUARANTINED',
        reason: 'File content signature does not match declared file extension/MIME type (AT-15).',
      };
    }
  }

  return {
    accepted: true,
    quarantineStatus: 'UPLOADED',
  };
}

export interface CategoryAttributeSchemaDef {
  key: string;
  labelId: string;
  labelEn: string;
  unit?: string;
  publicSafe: boolean;
}

export const PRODUCT_CATEGORY_SCHEMAS: Record<ProductCategorySchemaKey, CategoryAttributeSchemaDef[]> = {
  agriculture: [
    { key: 'variety', labelId: 'Varietas', labelEn: 'Variety', publicSafe: true },
    { key: 'grade', labelId: 'Mutu / Grade', labelEn: 'Grade', publicSafe: true },
    { key: 'moisture', labelId: 'Kadar Air (%)', labelEn: 'Moisture (%)', unit: '%', publicSafe: true },
    { key: 'crop_season', labelId: 'Musim Panen', labelEn: 'Crop Season', publicSafe: true },
  ],
  food_beverage: [
    { key: 'ingredients', labelId: 'Komposisi Bahan', labelEn: 'Ingredients', publicSafe: true },
    { key: 'net_weight', labelId: 'Berat Bersih', labelEn: 'Net Weight', unit: 'g/kg', publicSafe: true },
    { key: 'shelf_life', labelId: 'Masa Simpan', labelEn: 'Shelf Life', publicSafe: true },
    { key: 'food_safety', labelId: 'Sertifikasi Pangan (Halal/BPOM)', labelEn: 'Food Safety Cert', publicSafe: true },
  ],
  minerals: [
    { key: 'purity', labelId: 'Kemurnian / Assay (%)', labelEn: 'Purity / Assay (%)', unit: '%', publicSafe: true },
    { key: 'particle_size', labelId: 'Ukuran Partikel / Mesh', labelEn: 'Particle Size / Mesh', publicSafe: true },
    { key: 'moisture', labelId: 'Kadar Air (%)', labelEn: 'Moisture (%)', unit: '%', publicSafe: true },
  ],
  industrial_materials: [
    { key: 'material_type', labelId: 'Jenis Material', labelEn: 'Material Type', publicSafe: true },
    { key: 'standard', labelId: 'Standar Teknis', labelEn: 'Technical Standard', publicSafe: true },
    { key: 'dimension', labelId: 'Dimensi / Toleransi', labelEn: 'Dimension / Tolerance', publicSafe: true },
  ],
  manufacturing: [
    { key: 'model', labelId: 'Model / SKU Pabrik', labelEn: 'Factory Model / SKU', publicSafe: true },
    { key: 'output_capacity', labelId: 'Kapasitas Produksi / Bulan', labelEn: 'Monthly Capacity', publicSafe: false },
    { key: 'lead_time', labelId: 'Lead Time Produksi', labelEn: 'Lead Time', publicSafe: true },
  ],
  packaging: [
    { key: 'material', labelId: 'Material Kemasan', labelEn: 'Packaging Material', publicSafe: true },
    { key: 'thickness', labelId: 'Ketebalan', labelEn: 'Thickness', publicSafe: true },
    { key: 'food_contact', labelId: 'Status Food-Contact', labelEn: 'Food-Contact Status', publicSafe: true },
  ],
  services: [
    { key: 'service_area', labelId: 'Area Layanan', labelEn: 'Service Coverage Area', publicSafe: true },
    { key: 'capacity', labelId: 'Kapasitas Armada/Layanan', labelEn: 'Resource Capacity', publicSafe: true },
    { key: 'sla_reference', labelId: 'SLA Layanan Mitra', labelEn: 'Service SLA Reference', publicSafe: true },
  ],
};

/**
 * Deterministic structured parser for untrusted catalog text without inventing missing technical specs.
 * Missing attributes remain `extractedValue: null` with `flaggedForReview: true` (AT-07).
 */
export function buildSafeDraftProvenanceFromText(params: {
  rawText: string;
  fileName: string;
  categorySchema: ProductCategorySchemaKey;
  modelName?: string;
}): {
  productName: string | null;
  unit: string | null;
  provenanceFields: ExtractedFieldProvenance[];
  injectionBlocked: boolean;
} {
  const { sanitizedText, injectionDetected } = detectAndSanitizePromptInjection(params.rawText);
  const now = new Date().toISOString();
  const modelName = params.modelName || 'structured-local-parser-v1';

  const lines = sanitizedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const productLine =
    lines.find((l) => /^(product|produk|nama|item)\s*[:\-]/i.test(l))?.replace(/^(product|produk|nama|item)\s*[:\-]\s*/i, '') ||
    (lines[0] && lines[0].length <= 90 ? lines[0] : null);

  const unitMatch = sanitizedText.match(/\b(kg|mt|ton|pcs|box|carton|liter|drum)\b/i);
  const unit = unitMatch ? unitMatch[1].toUpperCase() : null;

  const schemaDefs = PRODUCT_CATEGORY_SCHEMAS[params.categorySchema] || [];
  const provenanceFields: ExtractedFieldProvenance[] = schemaDefs.map((def) => {
    let foundValue: string | null = null;
    let snippet: string | undefined;

    for (const line of lines) {
      const escapedKey = def.key.replace(/_/g, '[ _-]?');
      const regex = new RegExp(`^(${escapedKey}|${def.labelId.split(' ')[0]}|${def.labelEn.split(' ')[0]})\\s*[:\\-]\\s*(.+)$`, 'i');
      const match = line.match(regex);
      if (match && match[2]) {
        foundValue = match[2].trim();
        snippet = line;
        break;
      }
    }

    if (!foundValue && def.key === 'moisture') {
      const mMatch = sanitizedText.match(/(?:moisture|kadar\s*air)\s*[:=]?\s*([<>≤]?\s*\d+(?:\.\d+)?\s*%)/i);
      if (mMatch) {
        foundValue = mMatch[1].trim();
        snippet = mMatch[0];
      }
    }

    const hasValue = Boolean(foundValue);
    return {
      fieldKey: def.key,
      extractedValue: foundValue,
      confirmedValue: null, // Must be confirmed explicitly by supplier before submission (AT-06)
      rawSourceSnippet: snippet,
      sourcePageOrRegion: `${params.fileName} · text extraction`,
      confidence: hasValue ? 0.84 : 0,
      flaggedForReview: true, // Always verify extracted or missing values
      supplierConfirmed: false,
      modelName,
      extractedAt: now,
    };
  });

  return {
    productName: productLine,
    unit,
    provenanceFields,
    injectionBlocked: injectionDetected,
  };
}
