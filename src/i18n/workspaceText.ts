import type { BaseLanguageCode } from './resolver';

export interface WorkspaceUiText {
  nav: {
    overview: string;
    rfqs: string;
    contacts: string;
    suppliers: string;
    catalogUpload: string;
    costing: string;
    agents: string;
    automation: string;
    integrations: string;
    googleDrive: string;
    googleSheets: string;
    googleSuite: string;
    logisticsMap: string;
    dataLayer: string;
    signOut: string;
    backToSite: string;
    demoRole: string;
  };
  publicMenu: {
    divisionCommodities: string;
    divisionFmcg: string;
    divisionTech: string;
    divisionFuture: string;
    divisionAll: string;
    allSuppliers: string;
    allCategories: string;
    supplierLabel: string;
    categoryLabel: string;
    specsTitle: string;
  };
  catalogUpload: {
    eyebrow: string;
    title: string;
    subtitle: string;
    dropTitle: string;
    dropHint: string;
    aiExtractBtn: string;
    aiExtracting: string;
    pasteTextPlaceholder: string;
    bulkFeeLabel: string;
    applyFeeAll: string;
    addManualRow: string;
    publishAllBtn: string;
    researchPhotoBtn: string;
    uploadPhotoBtn: string;
    supplierCompany: string;
    productCategory: string;
    productName: string;
    basePrice: string;
    feePercent: string;
    publicPrice: string;
    specsLabel: string;
    existingTitle: string;
    existingSubtitle: string;
    statusInStock: string;
    statusLowStock: string;
    statusOutOfStock: string;
  };
  costing: {
    eyebrow: string;
    title: string;
    subtitle: string;
    modeExport: string;
    modeImport: string;
    displayCurrency: string;
    fxTableTitle: string;
    fxNote: string;
    resetFxBtn: string;
    carrierTitle: string;
    scopeDomestic: string;
    scopeInternational: string;
    carrierAuto: string;
    carrierManual: string;
    carrierEstimateLabel: string;
    importDutyLabel: string;
    importVatLabel: string;
    importTaxLabel: string;
    importClearanceLabel: string;
    summaryUnitCost: string;
    summaryGrossMargin: string;
    summarySubmitApproval: string;
    summaryResolveIssues: string;
    multiCurrencyTotals: string;
    breakdownTitle: string;
    guardrailTitle: string;
  };
  contacts: {
    eyebrow: string;
    title: string;
    subtitle: string;
    addBtn: string;
    searchPlaceholder: string;
    all: string;
    buyers: string;
    suppliers: string;
    partners: string;
    inboundOrders: string;
  };
  integrations: {
    eyebrow: string;
    title: string;
    subtitle: string;
    addBtn: string;
    openApp: string;
    configure: string;
  };
}

const ID_TEXT: WorkspaceUiText = {
  nav: {
    overview: 'Ringkasan',
    rfqs: 'RFQ Pembeli',
    contacts: 'Kontak & CRM',
    suppliers: 'Pemasok',
    catalogUpload: 'Upload Katalog',
    costing: 'Kalkulator Ekspor-Impor',
    agents: 'AI & Riset',
    automation: 'Persetujuan & Tugas',
    integrations: 'Integrasi Aplikasi',
    googleDrive: 'Google Drive',
    googleSheets: 'Google Sheets',
    googleSuite: 'Workspace Suite (10)',
    logisticsMap: 'Peta & Pelabuhan',
    dataLayer: 'Data Zero-SQL',
    signOut: 'Keluar',
    backToSite: 'Situs Publik',
    demoRole: 'Peran Demo (RBAC)',
  },
  publicMenu: {
    divisionCommodities: '★ Fokus Utama: Komoditas',
    divisionFmcg: 'Produk Jadi & FMCG',
    divisionTech: 'Teknologi & Digital',
    divisionFuture: 'Ekspansi Mendatang',
    divisionAll: 'Semua Lini',
    allSuppliers: 'Semua Perusahaan / Supplier',
    allCategories: 'Semua Kategori',
    supplierLabel: 'Perusahaan / Principal',
    categoryLabel: 'Kategori Produk',
    specsTitle: 'Spesifikasi',
  },
  catalogUpload: {
    eyebrow: 'Studio Katalog Supplier & AI Extractor',
    title: 'Upload Katalog Multi-Produk & Auto-Publish',
    subtitle:
      'Upload gambar atau PDF berisi banyak produk — AI membantu membaca otomatis nama, perusahaan, kategori, harga & spek ke tabel yang bisa Anda edit. SVG & PDF vektor tetap utuh.',
    dropTitle: 'Pilih Gambar (JPG/PNG/WebP), SVG Vektor, atau PDF Katalog',
    dropHint: 'Gambar otomatis dikompres (Full-HD ringan WebP). File PDF & SVG tetap tajam berbasis vektor.',
    aiExtractBtn: 'Deteksi Semua Produk (AI)',
    aiExtracting: 'Membaca katalog dengan AI…',
    pasteTextPlaceholder: 'Atau tempel teks daftar harga / katalog supplier di sini (mis. Mayora, pricelist WA, Excel)...',
    bulkFeeLabel: 'Terapkan Fee % ke Semua',
    applyFeeAll: 'Terapkan',
    addManualRow: 'Tambah Baris Manual',
    publishAllBtn: 'Terbitkan Semua Produk Terpilih ke Laman Publik',
    researchPhotoBtn: 'Cari Referensi Foto',
    uploadPhotoBtn: 'Ganti Foto HD',
    supplierCompany: 'Perusahaan / Brand',
    productCategory: 'Kategori Produk',
    productName: 'Nama Produk',
    basePrice: 'Modal Supplier',
    feePercent: 'Fee %',
    publicPrice: 'Harga Publik',
    specsLabel: 'Spesifikasi (pisahkan dengan koma/baris)',
    existingTitle: 'Produk Tayang Multi-Divisi',
    existingSubtitle: 'Ubah stok 1 klik — produk habis otomatis tampil pesan hubungi Admin di layar publik.',
    statusInStock: 'Tersedia',
    statusLowStock: 'Stok Terbatas',
    statusOutOfStock: 'Habis (Admin Kabari)',
  },
  costing: {
    eyebrow: 'Kalkulator Dagang Multi-Valas & Ekspedisi',
    title: 'Kalkulator Ekspor–Impor (Multi Kurs & Kurir)',
    subtitle:
      'Pilih mode Ekspor atau Impor, atur kurs valas (otomatis referensi atau edit manual), serta pilih ekspedisi domestik/internasional terverifikasi.',
    modeExport: 'Mode Ekspor (EXW / FOB / CIF)',
    modeImport: 'Mode Impor (Landed Cost + Pajak)',
    displayCurrency: 'Mata Uang Utama',
    fxTableTitle: 'Kurs Valas Referensi (per 1 USD) — Dapat Diedit Manual',
    fxNote: 'Kurs bawaan adalah referensi demo lokal (bukan feed live bank). Silakan edit sesuai kurs bank/BI Anda.',
    resetFxBtn: 'Reset Kurs Demo',
    carrierTitle: 'Pilih Ekspedisi / Pengiriman (Terverifikasi)',
    scopeDomestic: 'Domestik (Indonesia)',
    scopeInternational: 'Internasional (Udara / Laut)',
    carrierAuto: 'Estimasi Otomatis',
    carrierManual: 'Edit Manual Ongkir',
    carrierEstimateLabel: 'Ongkir Dipakai ke Kalkulasi',
    importDutyLabel: 'Bea Masuk (%)',
    importVatLabel: 'PPN Impor (%)',
    importTaxLabel: 'PPh Impor (%)',
    importClearanceLabel: 'Biaya Clearance & Dokumen Impor (USD/lot)',
    summaryUnitCost: 'Biaya per MT',
    summaryGrossMargin: 'Margin Kotor',
    summarySubmitApproval: 'Kirim ke Antrean Persetujuan',
    summaryResolveIssues: 'Lengkapi Data / Cek Margin Dulu',
    multiCurrencyTotals: 'Konversi Total Multi-Mata Uang (Valas)',
    breakdownTitle: 'Rincian Komponen Biaya',
    guardrailTitle: 'Peringatan Validasi Biaya',
  },
  contacts: {
    eyebrow: 'CRM & Direktori Outreach',
    title: 'Kontak Buyer, Supplier & Mitra',
    subtitle: 'Simpan kontak dari pesanan, RFQ, dan supplier — hubungi langsung lewat WhatsApp, Email, atau Telepon.',
    addBtn: 'Simpan Kontak Baru',
    searchPlaceholder: 'Cari nama, perusahaan, komoditas…',
    all: 'Semua',
    buyers: 'Buyer / Pelanggan',
    suppliers: 'Supplier',
    partners: 'Mitra Eksternal',
    inboundOrders: 'Pesanan Masuk & Notifikasi Restock',
  },
  integrations: {
    eyebrow: 'Ekosistem PT. Tunas Bertumbuh Group',
    title: 'Integrasi Aplikasi & Google Workspace',
    subtitle: 'Pusat koneksi COMOVIA® ke aplikasi lain dalam grup, Google Workspace, WhatsApp Business, dan kanal e-commerce.',
    addBtn: 'Tambah Aplikasi Lain',
    openApp: 'Buka Aplikasi',
    configure: 'Konfigurasi Tautan',
  },
};

const EN_TEXT: WorkspaceUiText = {
  nav: {
    overview: 'Overview',
    rfqs: 'RFQ Pipeline',
    contacts: 'Contacts & CRM',
    suppliers: 'Suppliers',
    catalogUpload: 'Catalog Upload',
    costing: 'Export-Import Costing',
    agents: 'AI & Research',
    automation: 'Approvals & Jobs',
    integrations: 'Connected Apps',
    googleDrive: 'Google Drive',
    googleSheets: 'Google Sheets',
    googleSuite: 'Workspace Suite (10)',
    logisticsMap: 'Ports & Map',
    dataLayer: 'Zero-SQL Data',
    signOut: 'Sign Out',
    backToSite: 'Public Site',
    demoRole: 'Demo Role (RBAC)',
  },
  publicMenu: {
    divisionCommodities: '★ Core Focus: Commodities',
    divisionFmcg: 'Finished Goods & FMCG',
    divisionTech: 'Tech & Digital',
    divisionFuture: 'Future Expansion',
    divisionAll: 'All Lines',
    allSuppliers: 'All Companies / Suppliers',
    allCategories: 'All Categories',
    supplierLabel: 'Company / Principal',
    categoryLabel: 'Product Category',
    specsTitle: 'Specifications',
  },
  catalogUpload: {
    eyebrow: 'Supplier Catalog Studio & AI Extractor',
    title: 'Multi-Product Catalog Upload & Auto-Publish',
    subtitle:
      'Upload an image or PDF containing many items — AI extracts company, category, name, price & specs into an editable table. Vector SVGs & PDFs stay sharp.',
    dropTitle: 'Choose Image (JPG/PNG/WebP), Vector SVG, or Catalog PDF',
    dropHint: 'Images auto-compress to lightweight Full-HD WebP. PDF & SVG vectors remain intact.',
    aiExtractBtn: 'Detect All Products (AI)',
    aiExtracting: 'Reading catalog with AI…',
    pasteTextPlaceholder: 'Or paste raw supplier pricelist text here (e.g. brand catalog, WhatsApp list)...',
    bulkFeeLabel: 'Apply Fee % to All',
    applyFeeAll: 'Apply',
    addManualRow: 'Add Manual Row',
    publishAllBtn: 'Publish All Selected to Public Catalog',
    researchPhotoBtn: 'Research Photo Ref',
    uploadPhotoBtn: 'Replace HD Photo',
    supplierCompany: 'Company / Brand',
    productCategory: 'Category',
    productName: 'Product Name',
    basePrice: 'Supplier Cost',
    feePercent: 'Fee %',
    publicPrice: 'Public Price',
    specsLabel: 'Specifications (comma/line separated)',
    existingTitle: 'Live Multi-Division Catalog',
    existingSubtitle: '1-click stock switch — out-of-stock items show the refined contact-admin notice publicly.',
    statusInStock: 'In Stock',
    statusLowStock: 'Low Stock',
    statusOutOfStock: 'Out of Stock (Admin Alert)',
  },
  costing: {
    eyebrow: 'Multi-Currency & Carrier Trade Engine',
    title: 'Export–Import Costing (Multi-FX & Carriers)',
    subtitle:
      'Switch Export or Import mode, manage FX rates (preset or manual override), and estimate domestic/international verified carriers.',
    modeExport: 'Export Mode (EXW / FOB / CIF)',
    modeImport: 'Import Mode (Landed Cost + Taxes)',
    displayCurrency: 'Display Currency',
    fxTableTitle: 'Reference FX Rates (per 1 USD) — Editable Manually',
    fxNote: 'Preset rates are demo baseline references (not live bank feeds). Edit freely to match your bank rate.',
    resetFxBtn: 'Reset Demo FX',
    carrierTitle: 'Select Carrier / Shipping (Verified Directory)',
    scopeDomestic: 'Domestic (Indonesia)',
    scopeInternational: 'International (Air / Sea)',
    carrierAuto: 'Auto Estimate',
    carrierManual: 'Manual Override',
    carrierEstimateLabel: 'Freight Applied to Costing',
    importDutyLabel: 'Import Duty (%)',
    importVatLabel: 'Import VAT / PPN (%)',
    importTaxLabel: 'Withholding Tax / PPh (%)',
    importClearanceLabel: 'Import Clearance & Docs (USD/lot)',
    summaryUnitCost: 'Cost per MT',
    summaryGrossMargin: 'Gross Margin',
    summarySubmitApproval: 'Submit for Human Approval',
    summaryResolveIssues: 'Resolve Missing / Margin Issues First',
    multiCurrencyTotals: 'Multi-Currency Total Conversion',
    breakdownTitle: 'Line-Item Cost Breakdown',
    guardrailTitle: 'Costing Guardrail Alerts',
  },
  contacts: {
    eyebrow: 'CRM & Outreach Directory',
    title: 'Buyer, Supplier & Partner Contacts',
    subtitle: 'Auto-saved from orders, RFQs, and suppliers — reach out directly via WhatsApp, Email, or Phone.',
    addBtn: 'Save New Contact',
    searchPlaceholder: 'Search name, company, product…',
    all: 'All',
    buyers: 'Buyers / Customers',
    suppliers: 'Suppliers',
    partners: 'External Partners',
    inboundOrders: 'Inbound Orders & Restock Alerts',
  },
  integrations: {
    eyebrow: 'PT. Tunas Bertumbuh Group Ecosystem',
    title: 'Connected Apps & Google Workspace',
    subtitle: 'Link COMOVIA® with sibling group apps, Google Workspace, WhatsApp Business, and commerce channels.',
    addBtn: 'Add Custom App',
    openApp: 'Open App',
    configure: 'Configure Link',
  },
};

function mergeEn(overrides: {
  nav?: Partial<WorkspaceUiText['nav']>;
  publicMenu?: Partial<WorkspaceUiText['publicMenu']>;
  catalogUpload?: Partial<WorkspaceUiText['catalogUpload']>;
  costing?: Partial<WorkspaceUiText['costing']>;
  contacts?: Partial<WorkspaceUiText['contacts']>;
  integrations?: Partial<WorkspaceUiText['integrations']>;
}): WorkspaceUiText {
  return {
    nav: { ...EN_TEXT.nav, ...overrides.nav },
    publicMenu: { ...EN_TEXT.publicMenu, ...overrides.publicMenu },
    catalogUpload: { ...EN_TEXT.catalogUpload, ...overrides.catalogUpload },
    costing: { ...EN_TEXT.costing, ...overrides.costing },
    contacts: { ...EN_TEXT.contacts, ...overrides.contacts },
    integrations: { ...EN_TEXT.integrations, ...overrides.integrations },
  };
}

export const WORKSPACE_TEXT: Record<BaseLanguageCode, WorkspaceUiText> = {
  id: ID_TEXT,
  en: EN_TEXT,
  zh: mergeEn({
    nav: {
      overview: '总览',
      rfqs: 'RFQ 管理',
      contacts: '客户与供应商 CRM',
      suppliers: '供应商',
      catalogUpload: '目录上传',
      costing: '进出口成本计算',
      agents: 'AI 与研究',
      automation: '审批与任务',
      integrations: '应用集成',
      dataLayer: '零 SQL 数据',
      signOut: '退出',
      backToSite: '返回官网',
      demoRole: '演示角色',
    },
    publicMenu: {
      divisionCommodities: '★ 核心主打：大宗商品',
      divisionFmcg: '快消品 / FMCG',
      divisionTech: '科技与数字化',
      divisionFuture: '未来拓展',
      divisionAll: '全部品类',
      allSuppliers: '全部公司 / 供应商',
      allCategories: '全部分类',
    },
    costing: {
      title: '进出口多币种与物流计算器',
      modeExport: '出口模式 (EXW / FOB / CIF)',
      modeImport: '进口模式 (到岸税费)',
      displayCurrency: '显示币种',
      fxTableTitle: '参考汇率 (每 1 美元) — 可手动修改',
      carrierTitle: '选择认证承运商 / 物流',
      scopeDomestic: '印尼国内物流',
      scopeInternational: '国际空运 / 海运',
      multiCurrencyTotals: '多币种总价换算',
    },
  }),
  ar: mergeEn({
    nav: {
      overview: 'نظرة عامة',
      rfqs: 'إدارة RFQ',
      contacts: 'جهات الاتصال CRM',
      suppliers: 'الموردون',
      catalogUpload: 'رفع الكتالوج',
      costing: 'حاسبة التصدير والاستيراد',
      agents: 'الذكاء والأبحاث',
      automation: 'الموافقات والمهام',
      integrations: 'ربط التطبيقات',
      dataLayer: 'بيانات Zero-SQL',
      signOut: 'تسجيل الخروج',
      backToSite: 'الموقع العام',
    },
    publicMenu: {
      divisionCommodities: '★ التركيز الرئيسي: السلع',
      divisionFmcg: 'منتجات استهلاكية FMCG',
      divisionTech: 'التقنية والحلول الرقمية',
      divisionFuture: 'توسع مستقبلي',
      divisionAll: 'الكل',
      allSuppliers: 'كل الشركات / الموردين',
      allCategories: 'كل الفئات',
    },
    costing: {
      title: 'حاسبة التصدير والاستيراد متعددة العملات والشحن',
      modeExport: 'وضع التصدير (EXW / FOB / CIF)',
      modeImport: 'وضع الاستيراد (الرسوم والضرائب)',
      multiCurrencyTotals: 'تحويل الإجمالي لعدة عملات',
    },
  }),
  es: mergeEn({
    nav: {
      overview: 'Resumen',
      rfqs: 'RFQs',
      contacts: 'Contactos & CRM',
      suppliers: 'Proveedores',
      catalogUpload: 'Subir Catálogo',
      costing: 'Costeo Expo/Impo',
      agents: 'IA & Estudio',
      automation: 'Aprobaciones',
      integrations: 'Apps Conectadas',
      signOut: 'Salir',
      backToSite: 'Sitio Público',
    },
    publicMenu: {
      divisionCommodities: '★ Enfoque Principal: Materias Primas',
      divisionFmcg: 'Productos FMCG',
      divisionTech: 'Tecnología',
      divisionFuture: 'Expansión Futura',
      divisionAll: 'Todo',
    },
    costing: {
      title: 'Calculadora Export–Import (Divisas y Envíos)',
      multiCurrencyTotals: 'Conversión Multidivisa',
    },
  }),
  fr: mergeEn({
    nav: {
      overview: 'Aperçu',
      rfqs: 'RFQs',
      contacts: 'Contacts & CRM',
      suppliers: 'Fournisseurs',
      catalogUpload: 'Import Catalogue',
      costing: 'Coûts Export/Import',
      agents: 'IA & Recherche',
      automation: 'Approbations',
      integrations: 'Applications',
      signOut: 'Déconnexion',
      backToSite: 'Site Public',
    },
    publicMenu: {
      divisionCommodities: '★ Priorité : Matières Premières',
      divisionFmcg: 'Produits FMCG',
      divisionTech: 'Tech & Digital',
      divisionFuture: 'Expansion Future',
      divisionAll: 'Tout',
    },
  }),
  ja: mergeEn({
    nav: {
      overview: '概要',
      rfqs: 'RFQ 管理',
      contacts: '取引先 CRM',
      suppliers: '仕入先',
      catalogUpload: 'カタログ登録',
      costing: '輸出入原価計算',
      agents: 'AI・市場調査',
      automation: '承認・自動化',
      integrations: 'アプリ連携',
      signOut: 'ログアウト',
      backToSite: '公開サイト',
    },
    publicMenu: {
      divisionCommodities: '★ 主力：コモディティ',
      divisionFmcg: 'FMCG・完成品',
      divisionTech: 'テック・デジタル',
      divisionFuture: '今後の展開',
      divisionAll: 'すべて',
      allSuppliers: 'すべての企業',
      allCategories: 'すべてのカテゴリ',
    },
    costing: {
      title: '輸出入・多通貨・物流コスト計算機',
      multiCurrencyTotals: '多通貨換算',
    },
  }),
  de: mergeEn({
    nav: {
      overview: 'Übersicht',
      rfqs: 'RFQs',
      contacts: 'Kontakte & CRM',
      suppliers: 'Lieferanten',
      catalogUpload: 'Katalog-Upload',
      costing: 'Export/Import-Rechner',
      agents: 'KI & Research',
      automation: 'Freigaben',
      integrations: 'Apps & Links',
      signOut: 'Abmelden',
      backToSite: 'Website',
    },
    publicMenu: {
      divisionCommodities: '★ Fokus: Rohstoffe',
      divisionFmcg: 'FMCG-Produkte',
      divisionTech: 'Tech & Digital',
      divisionFuture: 'Ausblick',
      divisionAll: 'Alle',
    },
  }),
  hi: mergeEn({
    nav: {
      overview: 'सारांश',
      rfqs: 'RFQ प्रबंधन',
      contacts: 'संपर्क और CRM',
      suppliers: 'आपूर्तिकर्ता',
      catalogUpload: 'कैटलॉग अपलोड',
      costing: 'आयात-निर्यात गणना',
      agents: 'AI और शोध',
      automation: 'अनुमोदन',
      integrations: 'ऐप एकीकरण',
      signOut: 'लॉग आउट',
      backToSite: 'मुख्य साइट',
    },
    publicMenu: {
      divisionCommodities: '★ मुख्य फोकस: कमोडिटी',
      divisionFmcg: 'FMCG उत्पाद',
      divisionTech: 'टेक व डिजिटल',
      divisionFuture: 'आगामी विस्तार',
      divisionAll: 'सभी',
    },
  }),
  pt: mergeEn({
    nav: {
      overview: 'Resumo',
      rfqs: 'RFQs',
      contacts: 'Contatos & CRM',
      suppliers: 'Fornecedores',
      catalogUpload: 'Catálogo',
      costing: 'Custos Expo/Impo',
      agents: 'IA & Pesquisa',
      automation: 'Aprovações',
      integrations: 'Apps Conectados',
      signOut: 'Sair',
      backToSite: 'Site Público',
    },
    publicMenu: {
      divisionCommodities: '★ Foco Principal: Commodities',
      divisionFmcg: 'Produtos FMCG',
      divisionTech: 'Tech & Digital',
      divisionFuture: 'Expansão Futura',
      divisionAll: 'Todos',
    },
  }),
  ko: mergeEn({
    nav: {
      overview: '개요',
      rfqs: 'RFQ 관리',
      contacts: '연락처 CRM',
      suppliers: '공급업체',
      catalogUpload: '카탈로그 업로드',
      costing: '수출입 원가계산',
      agents: 'AI 및 리서치',
      automation: '승인 및 자동화',
      integrations: '앱 연동',
      signOut: '로그아웃',
      backToSite: '공개 사이트',
    },
    publicMenu: {
      divisionCommodities: '★ 핵심: 원자재',
      divisionFmcg: 'FMCG 완제품',
      divisionTech: '테크 & 디지털',
      divisionFuture: '향후 확장',
      divisionAll: '전체',
    },
  }),
  ru: mergeEn({
    nav: {
      overview: 'Обзор',
      rfqs: 'Запросы RFQ',
      contacts: 'Контакты CRM',
      suppliers: 'Поставщики',
      catalogUpload: 'Загрузка каталога',
      costing: 'Экспорт/Импорт расчёт',
      agents: 'ИИ и аналитика',
      automation: 'Одобрения',
      integrations: 'Интеграции',
      signOut: 'Выйти',
      backToSite: 'Сайт',
    },
    publicMenu: {
      divisionCommodities: '★ Основной фокус: Сырьё',
      divisionFmcg: 'Товары FMCG',
      divisionTech: 'Технологии',
      divisionFuture: 'Будущие направления',
      divisionAll: 'Все',
    },
  }),
};

export function getWorkspaceText(code: BaseLanguageCode): WorkspaceUiText {
  return WORKSPACE_TEXT[code] ?? EN_TEXT;
}
