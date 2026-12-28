import type {
  AgreementStatus,
  CatalogueState,
  OrganizationLegalType,
  PartnerCategory,
  ProductCategorySchemaKey,
  SupplierApplicationStatus,
  SupplierTeamRole,
  TicketLifecycleStatus,
} from '../types/partnerHub';

export interface PartnerHubCopy {
  isId: boolean;
  brandTag: string;
  principleBanner: string;
  categories: Record<PartnerCategory, { label: string; desc: string }>;
  orgTypes: Record<OrganizationLegalType, string>;
  teamRoles: Record<SupplierTeamRole, { label: string; scope: string }>;
  appStatuses: Record<SupplierApplicationStatus, string>;
  catalogueStates: Record<CatalogueState, string>;
  agreementStatuses: Record<AgreementStatus, string>;
  schemaCategories: Record<ProductCategorySchemaKey, string>;
  ticketStatuses: Record<TicketLifecycleStatus, string>;
}

export function getPartnerHubText(baseCode: string): PartnerHubCopy {
  const isId = baseCode === 'id';
  return {
    isId,
    brandTag: 'COMOVIA PARTNER HUB',
    principleBanner: isId
      ? 'Sederhana Secara Bawaan · Lanjutan Saat Dibutuhkan'
      : 'Simple by Default · Advanced When Needed',
    categories: {
      producer: {
        label: isId ? 'Produsen / Petani' : 'Producer / Grower',
        desc: isId
          ? 'Petani, kelompok tani, dan koperasi sumber komoditas utama.'
          : 'Smallholders, farmer cooperatives, and raw harvest originators.',
      },
      supplier: {
        label: isId ? 'Supplier / Pengepul' : 'Supplier / Collector',
        desc: isId
          ? 'Pemasok regional dengan kapasitas sortir, pengeringan, dan stok siap kirim.'
          : 'Regional suppliers offering aggregation, grading, and ready stock.',
      },
      manufacturer: {
        label: isId ? 'Manufaktur / Pabrik' : 'Manufacturer / Processor',
        desc: isId
          ? 'Pabrik pengolahan, pengemasan, dan lini produksi berkapasitas terukur.'
          : 'Processing plants, OEM facilities, and controlled production lines.',
      },
      distributor: {
        label: isId ? 'Distributor' : 'Distributor',
        desc: isId
          ? 'Distributor resmi produk FMCG, industri, dan kemasan nasional.'
          : 'Authorized distributors of FMCG, industrial goods, and packaging.',
      },
      exporter_importer: {
        label: isId ? 'Eksportir / Importir' : 'Exporter / Importer',
        desc: isId
          ? 'Entitas perdagangan lintas batas dengan kesiapan kepabeanan dan Incoterms.'
          : 'Cross-border trading houses handling customs and international shipments.',
      },
      strategic_service: {
        label: isId ? 'Mitra Layanan Strategis' : 'Strategic Service Partner',
        desc: isId
          ? 'Logistik, pergudangan, inspeksi laboratorium, dan dukungan ekspor.'
          : 'Logistics, warehousing, laboratory inspection, and trade enablement.',
      },
    },
    orgTypes: {
      individual: isId ? 'Perorangan / Kelompok Tani' : 'Individual / Farmer Group',
      cooperative: isId ? 'Koperasi' : 'Cooperative (Koperasi)',
      pt: isId ? 'Perseroan Terbatas (PT)' : 'Limited Liability Company (PT)',
      cv: isId ? 'Persekutuan Komanditer (CV)' : 'Limited Partnership (CV)',
      foundation: isId ? 'Yayasan / Lembaga' : 'Foundation / Institution',
      partnership: isId ? 'Firma / Kemitraan Usaha' : 'Business Partnership',
      other_lawful: isId ? 'Bentuk Usaha Sah Lainnya' : 'Other Lawful Entity',
    },
    teamRoles: {
      organization_owner: {
        label: 'Organization Owner',
        scope: isId ? 'Semua pengaturan, anggota, kontrak & pengiriman resmi' : 'Full org settings, team management, agreement signing',
      },
      company_admin: {
        label: 'Company Admin',
        scope: isId ? 'Profil perusahaan, lokasi, undangan tim & operasional' : 'Company profile, locations, team invites & operations',
      },
      sales_commercial: {
        label: 'Sales / Commercial',
        scope: isId ? 'Katalog produk, penawaran harga privat, RFQ & kuotasi' : 'Catalogue, private offers, RFQs & quotations',
      },
      quality_manager: {
        label: 'Quality Manager',
        scope: isId ? 'Spesifikasi produk, COA, sertifikat & isu mutu (tanpa harga)' : 'Specifications, COA, certificates & quality CAPA (no pricing)',
      },
      logistics: {
        label: 'Logistics',
        scope: isId ? 'Kesiapan pasok, pengiriman & bukti surat jalan (tanpa legal/harga)' : 'Fulfilment milestones, shipping & delivery evidence',
      },
      finance: {
        label: 'Finance',
        scope: isId ? 'Dokumen komersial & syarat pembayaran relevan' : 'Relevant commercial documents & payment terms',
      },
      document_manager: {
        label: 'Document Manager',
        scope: isId ? 'Unggah & perbarui dokumen legal/sertifikat terotorisasi' : 'Upload and version legal/business documents',
      },
      read_only_member: {
        label: 'Read-only Member',
        scope: isId ? 'Lihat informasi organisasi sesuai penugasan saja' : 'View assigned organization records only',
      },
    },
    appStatuses: {
      DRAFT: isId ? 'Draf' : 'Draft',
      SUBMITTED: isId ? 'Dikirim' : 'Submitted',
      UNDER_REVIEW: isId ? 'Dalam Peninjauan' : 'Under Review',
      NEEDS_REVISION: isId ? 'Perlu Perbaikan' : 'Needs Revision',
      RESUBMITTED: isId ? 'Dikirim Ulang' : 'Resubmitted',
      DUE_DILIGENCE: isId ? 'Uji Tuntas' : 'Due Diligence',
      CONDITIONAL_APPROVAL: isId ? 'Disetujui Bersyarat' : 'Conditional Approval',
      APPROVED: isId ? 'Disetujui' : 'Approved',
      REJECTED: isId ? 'Ditolak' : 'Rejected',
      AGREEMENT_PREPARATION: isId ? 'Persiapan Perjanjian' : 'Agreement Preparation',
      INTERNAL_SIGNATURE: isId ? 'Tanda Tangan Internal' : 'Internal Signature',
      PARTNER_SIGNATURE: isId ? 'Menunggu Tanda Tangan Mitra' : 'Partner Signature',
      ACTIVE: isId ? 'Mitra Aktif' : 'Active Partner',
      SUSPENDED: isId ? 'Ditangguhkan' : 'Suspended',
    },
    catalogueStates: {
      DRAFT: isId ? 'Draf' : 'Draft',
      AI_PROCESSING: isId ? 'Pemrosesan AI' : 'AI Processing',
      SUPPLIER_REVIEW: isId ? 'Konfirmasi Supplier' : 'Supplier Review',
      SUBMITTED: isId ? 'Menunggu Review Internal' : 'Submitted',
      INTERNAL_REVIEW: isId ? 'Pemeriksaan Internal' : 'Internal Review',
      NEEDS_REVISION: isId ? 'Perlu Koreksi' : 'Needs Revision',
      APPROVED_INTERNAL: isId ? 'Disetujui Internal (Privat)' : 'Approved Internal',
      PUBLISHED: isId ? 'Dipublikasikan ke Pembeli' : 'Published',
      SUSPENDED: isId ? 'Ditangguhkan' : 'Suspended',
      ARCHIVED: isId ? 'Diarsipkan' : 'Archived',
    },
    agreementStatuses: {
      DRAFT: isId ? 'Draf Perjanjian' : 'Draft',
      INTERNAL_REVIEW: isId ? 'Tinjauan Legal Internal' : 'Internal Review',
      AWAITING_INTERNAL_SIGNATURE: isId ? 'Menunggu Tanda Tangan Internal' : 'Awaiting Internal Signature',
      AWAITING_PARTNER_SIGNATURE: isId ? 'Menunggu Tanda Tangan Mitra' : 'Awaiting Partner Signature',
      PARTIALLY_SIGNED: isId ? 'Ditandatangani Sebagian' : 'Partially Signed',
      EXECUTED: isId ? 'Sah & Berlaku (Executed)' : 'Executed',
      DECLINED: isId ? 'Ditolak Penandatangan' : 'Declined',
      VOIDED: isId ? 'Dibatalkan (Voided)' : 'Voided',
      SUPERSEDED: isId ? 'Diganti Versi Baru' : 'Superseded',
      EXPIRED_TERMINATED: isId ? 'Berakhir / Dihentikan' : 'Expired / Terminated',
    },
    schemaCategories: {
      agriculture: isId ? 'Pertanian & Perkebunan' : 'Agriculture',
      food_beverage: isId ? 'Makanan & Minuman' : 'Food & Beverage',
      minerals: isId ? 'Mineral & Tambang' : 'Minerals',
      industrial_materials: isId ? 'Material Industri' : 'Industrial Materials',
      manufacturing: isId ? 'Manufaktur & OEM' : 'Manufacturing',
      packaging: isId ? 'Kemasan (Packaging)' : 'Packaging',
      services: isId ? 'Layanan & Logistik' : 'Services',
    },
    ticketStatuses: {
      OPEN: isId ? 'Terbuka' : 'Open',
      ASSIGNED: isId ? 'Ditugaskan' : 'Assigned',
      IN_PROGRESS: isId ? 'Diproses' : 'In Progress',
      WAITING_FOR_PARTNER: isId ? 'Menunggu Mitra' : 'Waiting for Partner',
      WAITING_FOR_INTERNAL: isId ? 'Menunggu Internal' : 'Waiting for Internal',
      RESOLVED: isId ? 'Terselesaikan' : 'Resolved',
      CLOSED: isId ? 'Ditutup' : 'Closed',
      ESCALATED: isId ? 'Dieskalasi' : 'Escalated',
    },
  };
}
