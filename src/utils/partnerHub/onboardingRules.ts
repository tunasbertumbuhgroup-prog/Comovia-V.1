import type {
  FieldRequirementTag,
  OperatingLocation,
  OrganizationLegalType,
  PartnerCategory,
  PartnerDocumentRecord,
} from '../../types/partnerHub';

export interface OnboardingDraftInput {
  legalName: string;
  tradingName?: string;
  organizationType: OrganizationLegalType;
  categories: PartnerCategory[];
  country: string;
  businessAddress?: string;
  primaryContactName: string;
  primaryEmail: string;
  primaryPhone?: string;
  website?: string;
  yearEstablished?: string;
  businessDescription?: string;
  taxIdentifier?: string;
  needsSettlementAccount?: boolean;
  bankAccountEvidenceUploaded?: boolean;
  locations: OperatingLocation[];
  uploadedDocumentTypes: string[];
  consentAccepted: boolean;
}

export interface DocumentRequirementRule {
  documentType: string;
  labelId: string;
  labelEn: string;
  tag: 'M' | 'C' | 'O';
  reasonId: string;
  reasonEn: string;
}

export interface FieldRuleMeta {
  field: keyof OnboardingDraftInput;
  tag: FieldRequirementTag;
  reasonId: string;
  reasonEn: string;
}

export function isFormalCorporateEntity(type: OrganizationLegalType): boolean {
  return type === 'pt' || type === 'cv' || type === 'foundation' || type === 'partnership';
}

export function isSmallProducerOrIndividual(
  type: OrganizationLegalType,
  categories: PartnerCategory[]
): boolean {
  return type === 'individual' || (type === 'cooperative' && !categories.includes('exporter_importer'));
}

export function getOrganizationFieldRules(
  type: OrganizationLegalType,
  categories: PartnerCategory[]
): Record<string, FieldRuleMeta> {
  const corporate = isFormalCorporateEntity(type);
  const exporter = categories.includes('exporter_importer');
  const smallProducer = isSmallProducerOrIndividual(type, categories);

  return {
    categories: {
      field: 'categories',
      tag: 'M',
      reasonId: 'Minimal satu kategori kemitraan diperlukan agar profil Anda diarahkan ke tim yang tepat.',
      reasonEn: 'At least one partner category is required to route your application accurately.',
    },
    legalName: {
      field: 'legalName',
      tag: 'M',
      reasonId: corporate
        ? 'Nama badan usaha resmi sesuai akta/NIB wajib diisi.'
        : 'Nama kelompok tani, usaha, atau nama lengkap PIC wajib diisi.',
      reasonEn: corporate
        ? 'Registered corporate name matching legal registration is required.'
        : 'Producer group name, trading name, or primary representative name is required.',
    },
    tradingName: {
      field: 'tradingName',
      tag: 'O',
      reasonId: 'Opsional: digunakan pada profil publik apabila disetujui.',
      reasonEn: 'Optional: may appear on approved public showcase.',
    },
    country: {
      field: 'country',
      tag: 'M',
      reasonId: 'Kode negara asal diperlukan untuk kepatuhan perdagangan & bahasa.',
      reasonEn: 'Country of origin is required for trade compliance and localization.',
    },
    primaryContactName: {
      field: 'primaryContactName',
      tag: 'M',
      reasonId: 'Nama penanggung jawab utama untuk komunikasi verifikasi.',
      reasonEn: 'Primary point of contact for verification communications.',
    },
    primaryEmail: {
      field: 'primaryEmail',
      tag: 'M',
      reasonId: 'Email aktif terverifikasi diperlukan untuk akses akun dan notifikasi resmi.',
      reasonEn: 'Verified active email is required for sign-in and official notifications.',
    },
    primaryPhone: {
      field: 'primaryPhone',
      tag: exporter || corporate ? 'M' : 'C',
      reasonId: 'Nomor WhatsApp/telepon membantu koordinasi cepat bila ada revisi dokumen.',
      reasonEn: 'Phone/WhatsApp number supports verification clarification.',
    },
    businessAddress: {
      field: 'businessAddress',
      tag: corporate || exporter ? 'M' : 'C',
      reasonId: smallProducer
        ? 'Opsional untuk produsen perorangan jika lokasi panen sudah dicantumkan di langkah Lokasi.'
        : 'Alamat usaha wajib untuk badan hukum dan eksportir/importir.',
      reasonEn: smallProducer
        ? 'Conditional for small producers if farm/collection location is provided.'
        : 'Business address is mandatory for legal entities and exporters/importers.',
    },
    website: {
      field: 'website',
      tag: 'O',
      reasonId: 'Opsional. Tidak pernah diwajibkan bagi petani/produsen kecil.',
      reasonEn: 'Optional. Never required for small producers.',
    },
    taxIdentifier: {
      field: 'taxIdentifier',
      tag: corporate || exporter ? 'C' : 'O',
      reasonId:
        corporate || exporter
          ? 'NPWP / Nomor Induk Berusaha diperlukan untuk verifikasi badan hukum.'
          : 'Opsional untuk usaha perorangan / kelompok tani tahap awal.',
      reasonEn:
        corporate || exporter
          ? 'Tax or business registration ID is conditionally required for legal entities.'
          : 'Optional for early-stage individual producers.',
    },
    businessDescription: {
      field: 'businessDescription',
      tag: 'O',
      reasonId: 'Ringkasan singkat kapasitas & komoditas utama (opsional).',
      reasonEn: 'Concise summary of core commodities and capabilities (optional).',
    },
    yearEstablished: {
      field: 'yearEstablished',
      tag: 'A',
      reasonId: 'Lanjutan/Opsional: diisi bila relevan untuk uji tuntas historis.',
      reasonEn: 'Advanced optional: helpful for formal due diligence.',
    },
  };
}

export function getRequiredDocumentsChecklist(
  type: OrganizationLegalType,
  categories: PartnerCategory[],
  needsSettlementAccount = false
): DocumentRequirementRule[] {
  const rules: DocumentRequirementRule[] = [];
  const corporate = isFormalCorporateEntity(type);
  const exporter = categories.includes('exporter_importer');
  const manufacturer = categories.includes('manufacturer');

  if (corporate) {
    rules.push({
      documentType: 'business_registration_nib',
      labelId: 'NIB / Akta Pendirian Badan Usaha',
      labelEn: 'Business Registration (NIB) / Deed of Establishment',
      tag: 'M',
      reasonId: 'Wajib untuk memverifikasi status hukum PT/CV/Yayasan/Firma.',
      reasonEn: 'Required to verify formal legal entity status.',
    });
  } else {
    rules.push({
      documentType: 'pic_identity_or_group_letter',
      labelId: 'Identitas PIC (KTP) atau Surat Keterangan Kelompok Tani',
      labelEn: 'Representative ID or Producer Cooperative Letter',
      tag: 'M',
      reasonId: 'Cukup identitas penanggung jawab untuk produsen perorangan/koperasi.',
      reasonEn: 'Lightweight identity proof for individual producers or cooperatives.',
    });
  }

  if (categories.includes('producer') || categories.includes('supplier')) {
    rules.push({
      documentType: 'origin_facility_photo',
      labelId: 'Foto Lokasi Lahan / Gudang / Sampel Bahan Baku',
      labelEn: 'Farm / Storage / Raw Commodity Sample Photo',
      tag: 'M',
      reasonId: 'Bukti visual langsung dari ponsel untuk verifikasi keaslian pasokan.',
      reasonEn: 'Visual phone photo verifying genuine origin or storage location.',
    });
  }

  if (exporter) {
    rules.push({
      documentType: 'export_license_or_coo_capability',
      labelId: 'Dokumen Kepabeanan / NIB Ekspor-Impor',
      labelEn: 'Export/Import Customs Registration or COO Capability',
      tag: 'C',
      reasonId: 'Diperlukan karena kategori Eksportir/Importir dipilih.',
      reasonEn: 'Conditionally required when Exporter/Importer category is selected.',
    });
  }

  if (manufacturer) {
    rules.push({
      documentType: 'quality_or_facility_certificate',
      labelId: 'Sertifikat Kualitas / COA / Izin Edar (BPOM, Halal, ISO)',
      labelEn: 'Quality / Lab Certificate (COA, ISO, Halal, BPOM)',
      tag: 'O',
      reasonId: 'Opsional pada pendaftaran awal; meningkatkan skor kesiapan kurasi.',
      reasonEn: 'Optional during initial onboarding; strengthens compliance review.',
    });
  }

  if (needsSettlementAccount) {
    rules.push({
      documentType: 'bank_account_evidence',
      labelId: 'Bukti Rekening Pembayaran (Ditutup/Masked Sebagian)',
      labelEn: 'Settlement Bank Account Evidence (Restricted Access)',
      tag: 'C',
      reasonId: 'Hanya wajib bila mengaktifkan hubungan pembayaran/settlement langsung.',
      reasonEn: 'Only required when payment settlement onboarding is active.',
    });
  }

  return rules;
}

export interface OnboardingValidationResult {
  canSubmit: boolean;
  essentialCompletenessPct: number;
  blockingIssues: Array<{ step: number; field: string; messageId: string; messageEn: string }>;
  optionalSuggestionsCount: number;
}

export function validateOnboardingDraft(input: OnboardingDraftInput): OnboardingValidationResult {
  const blockingIssues: OnboardingValidationResult['blockingIssues'] = [];
  const rules = getOrganizationFieldRules(input.organizationType, input.categories);
  const docChecklist = getRequiredDocumentsChecklist(
    input.organizationType,
    input.categories,
    input.needsSettlementAccount
  );

  // Essential checks (never fail on Optional 'O' or Advanced 'A')
  let totalEssentialChecks = 0;
  let passedEssentialChecks = 0;

  const trackCheck = (
    passed: boolean,
    step: number,
    field: string,
    messageId: string,
    messageEn: string
  ) => {
    totalEssentialChecks += 1;
    if (passed) {
      passedEssentialChecks += 1;
    } else {
      blockingIssues.push({ step, field, messageId, messageEn });
    }
  };

  trackCheck(
    input.categories.length > 0,
    1,
    'categories',
    'Pilih minimal satu kategori mitra.',
    'Select at least one partner category.'
  );

  trackCheck(
    input.legalName.trim().length >= 2,
    2,
    'legalName',
    'Nama resmi / nama usaha wajib diisi minimal 2 karakter.',
    'Legal or trading name is required (min 2 characters).'
  );

  trackCheck(
    input.country.trim().length >= 2,
    2,
    'country',
    'Negara asal wajib dipilih.',
    'Country of origin is required.'
  );

  trackCheck(
    input.primaryContactName.trim().length >= 2,
    2,
    'primaryContactName',
    'Nama PIC / penanggung jawab utama wajib diisi.',
    'Primary contact name is required.'
  );

  trackCheck(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.primaryEmail.trim()),
    2,
    'primaryEmail',
    'Masukkan alamat email yang valid.',
    'Enter a valid email address.'
  );

  if (rules.businessAddress.tag === 'M') {
    trackCheck(
      Boolean(input.businessAddress && input.businessAddress.trim().length >= 5),
      2,
      'businessAddress',
      'Alamat bisnis lengkap wajib diisi untuk badan hukum/eksportir.',
      'Full business address is required for corporate/exporter applicants.'
    );
  }

  if (rules.taxIdentifier.tag === 'C' && isFormalCorporateEntity(input.organizationType)) {
    trackCheck(
      Boolean(input.taxIdentifier && input.taxIdentifier.trim().length >= 6),
      3,
      'taxIdentifier',
      'Nomor pajak / NIB wajib diisi untuk badan hukum (PT/CV/Yayasan).',
      'Tax/business identifier is required for formal legal entities.'
    );
  }

  // Locations step
  const requiresPhysicalLocation = input.categories.some((c) => c !== 'strategic_service');
  if (requiresPhysicalLocation) {
    trackCheck(
      input.locations.length > 0 &&
        input.locations.every((loc) => loc.name.trim().length > 0 && loc.regionCity.trim().length > 0),
      4,
      'locations',
      'Tambahkan minimal satu lokasi operasional (kebun, gudang, pabrik, atau kantor).',
      'Add at least one operating location (farm, warehouse, factory, or office).'
    );
  }

  // Documents conditional blocking
  const uploadedSet = new Set(input.uploadedDocumentTypes);
  for (const docRule of docChecklist) {
    if (docRule.tag === 'M' || docRule.tag === 'C') {
      trackCheck(
        uploadedSet.has(docRule.documentType),
        5,
        `doc:${docRule.documentType}`,
        `Unggah dokumen wajib: ${docRule.labelId} (${docRule.reasonId})`,
        `Upload required document: ${docRule.labelEn} (${docRule.reasonEn})`
      );
    }
  }

  // Consent step
  trackCheck(
    input.consentAccepted === true,
    6,
    'consentAccepted',
    'Setujui pernyataan kebenaran data dan pemberitahuan privasi sebelum mengirim.',
    'Confirm data accuracy and privacy notice consent before submission.'
  );

  const essentialCompletenessPct =
    totalEssentialChecks === 0 ? 100 : Math.round((passedEssentialChecks / totalEssentialChecks) * 100);

  const optionalFieldsFilled = [
    input.tradingName,
    input.website,
    input.businessDescription,
    input.yearEstablished,
  ].filter((v) => Boolean(v && v.trim().length > 0)).length;

  return {
    canSubmit: blockingIssues.length === 0,
    essentialCompletenessPct,
    blockingIssues,
    optionalSuggestionsCount: Math.max(0, 4 - optionalFieldsFilled),
  };
}
