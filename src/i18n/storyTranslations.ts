import type { BaseLanguageCode } from './resolver';

export interface StoryChapterNavLabel {
  id: string;
  num: string;
  label: string;
}

export interface StoryLocalePack {
  seo: {
    title: string;
    description: string;
  };
  chrome: {
    home: string;
    commodities: string;
    quality: string;
    about: string;
    contactRfq: string;
    businessModel: string;
    suppliers: string;
    buyers: string;
    portalAccount: string;
    signInRegister: string;
    workspace: string;
    chapterNavLabel: string;
    scrollProgressLabel: string;
    callLabel: string;
    whatsappLabel: string;
    footerArchitecture: string;
    footerNetwork: string;
    footerAttribution: string;
    footerSummary: string;
    footerGovernanceNote: string;
  };
  chapters: StoryChapterNavLabel[];
  ch01: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    attribution: string;
    ctaStory: string;
    ctaEcosystem: string;
    ctaConversation: string;
    toggle3d: string;
    toggle2d: string;
    originCaption: string;
  };
  ch02: {
    eyebrow: string;
    title: string;
    lead: string;
    body1: string;
    body2: string;
    ctaAbout: string;
    mapTitle: string;
    mapDisclaimer: string;
  };
  ch03: {
    eyebrow: string;
    title: string;
    lead: string;
    cascadeSubtitle: string;
  };
  ch04: {
    eyebrow: string;
    title: string;
    lead: string;
    coreLabel: string;
  };
  ch05: {
    eyebrow: string;
    title: string;
    lead: string;
    searchPlaceholder: string;
    filterAll: string;
    filterCommodities: string;
    filterFmcg: string;
    filterTech: string;
    viewSpecs: string;
    orderNow: string;
    requestQuote: string;
    openCatalogPage: string;
    emptySearch: string;
  };
  ch06: {
    eyebrow: string;
    title: string;
    lead: string;
    specimenTitle: string;
    specimenHint: string;
    rotateReset: string;
    zoomIn: string;
    zoomOut: string;
    disclaimer: string;
  };
  ch07: {
    eyebrow: string;
    title: string;
    lead: string;
    scopeInternational: string;
    scopeDomestic: string;
    originNodeLabel: string;
    disclaimer: string;
  };
  ch08: {
    eyebrow: string;
    title: string;
    lead: string;
    b2bTitle: string;
    b2bDesc: string;
    b2bCta: string;
    b2cTitle: string;
    b2cDesc: string;
    b2cCta: string;
  };
  ch09: {
    eyebrow: string;
    title: string;
    lead: string;
    publicTitle: string;
    publicSubtitle: string;
    privateTitle: string;
    privateSubtitle: string;
    portalCta: string;
    workspaceCta: string;
    securityNote: string;
  };
  ch10: {
    eyebrow: string;
    title: string;
    lead: string;
  };
  ch11: {
    eyebrow: string;
    title: string;
    lead: string;
    roadmapNote: string;
  };
  ch12: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    attribution: string;
    ctaProducts: string;
    ctaQuote: string;
    ctaSupplier: string;
    ctaContact: string;
    quickDeskTitle: string;
    quickDeskHint: string;
  };
  pages: {
    commoditiesEyebrow: string;
    commoditiesTitle: string;
    commoditiesLead: string;
    qualityEyebrow: string;
    qualityTitle: string;
    qualityLead: string;
    aboutEyebrow: string;
    aboutTitle: string;
    aboutLead: string;
    contactEyebrow: string;
    contactTitle: string;
    contactLead: string;
    businessEyebrow: string;
    businessTitle: string;
    businessLead: string;
    suppliersEyebrow: string;
    suppliersTitle: string;
    suppliersLead: string;
    buyersEyebrow: string;
    buyersTitle: string;
    buyersLead: string;
  };
}

const EN_PACK: StoryLocalePack = {
  seo: {
    title: 'COMOVIA® — From Trusted Origins to Global Opportunities | PT. TUNAS BERTUMBUH GROUP',
    description:
      'COMOVIA connects trusted Indonesian agricultural, food, and raw material origins to domestic and international B2B & B2C opportunities under PT. TUNAS BERTUMBUH GROUP.',
  },
  chrome: {
    home: 'Home',
    commodities: 'Commodities',
    quality: 'Quality',
    about: 'About',
    contactRfq: 'Contact / RFQ',
    businessModel: 'Business Model',
    suppliers: 'Suppliers',
    buyers: 'Buyers',
    portalAccount: 'Portal Account',
    signInRegister: 'Sign In / Register',
    workspace: 'Operations Workspace',
    chapterNavLabel: 'Story Chapters',
    scrollProgressLabel: 'Story reading progress',
    callLabel: 'Call',
    whatsappLabel: 'WhatsApp Business',
    footerArchitecture: 'Architecture',
    footerNetwork: 'Trade Network',
    footerAttribution: 'COMOVIA — A Brand of PT. TUNAS BERTUMBUH GROUP',
    footerSummary:
      'Connecting trusted Indonesian agricultural origins, food lines, and industrial raw materials with disciplined global commercial coordination.',
    footerGovernanceNote: 'Human-governed specifications · Verifiable lot documentation prior to contract.',
  },
  chapters: [
    { id: 'ch-01', num: '01', label: 'Opening' },
    { id: 'ch-02', num: '02', label: 'Origin' },
    { id: 'ch-03', num: '03', label: 'Identity' },
    { id: 'ch-04', num: '04', label: 'Ecosystem' },
    { id: 'ch-05', num: '05', label: 'Portfolio' },
    { id: 'ch-06', num: '06', label: 'Standard' },
    { id: 'ch-07', num: '07', label: 'Network' },
    { id: 'ch-08', num: '08', label: 'Journey' },
    { id: 'ch-09', num: '09', label: 'Digital' },
    { id: 'ch-10', num: '10', label: 'Trust' },
    { id: 'ch-11', num: '11', label: 'Future' },
    { id: 'ch-12', num: '12', label: 'Connection' },
  ],
  ch01: {
    eyebrow: 'COMOVIA® · A Brand of PT. TUNAS BERTUMBUH GROUP',
    headline: 'CONNECTING TRUSTED ORIGINS TO GLOBAL OPPORTUNITIES.',
    subheadline:
      'From trusted Indonesian harvests, mineral-rich highlands, and disciplined regional processing—into structured B2B and B2C commercial partnerships worldwide.',
    attribution: 'PT. TUNAS BERTUMBUH GROUP · INDONESIA',
    ctaStory: 'Explore Our Story',
    ctaEcosystem: 'Discover Our Ecosystem',
    ctaConversation: 'Start a Business Conversation',
    toggle3d: '3D Globe',
    toggle2d: '2D Vector',
    originCaption: 'Indonesian Origin Hub · Connecting Domestic & Export Corridors',
  },
  ch02: {
    eyebrow: '02 · The Origin',
    title: 'Rooted in the Indonesian Archipelago.',
    lead: 'Every resilient supply relationship starts with understanding soil, elevation, harvest discipline, and regional logistics.',
    body1:
      'Indonesia brings together volcanic coffee slopes in Central Java, coconut blossom valleys across Banyumas and Kulon Progo, coastal extraction hubs in North Sulawesi, and maritime gateways linking Java to Makassar and Bitung.',
    body2:
      'Rather than forcing disconnected producers into opaque broker chains, COMOVIA organizes regional sourcing around verifiable lot criteria, standardized grading, and direct commercial clarity.',
    ctaAbout: 'Read Corporate Principles',
    mapTitle: 'Archipelago Origin Regions',
    mapDisclaimer: 'Conceptual geographical overview highlighting primary commodity sourcing islands.',
  },
  ch03: {
    eyebrow: '03 · The Identity',
    title: 'One Brand. Many Possibilities.',
    lead: 'Designed under PT. TUNAS BERTUMBUH GROUP as a multi-layered trade architecture that scales across commodities, grades, partners, and fulfillment formats.',
    cascadeSubtitle: 'Select any structural tier to inspect how COMOVIA adapts without fragmenting governance.',
  },
  ch04: {
    eyebrow: '04 · The Ecosystem',
    title: 'How COMOVIA Operates.',
    lead: 'Four disciplined operational pillars align verified Indonesian supply with domestic distribution and international export mandates.',
    coreLabel: 'CORE TRADE GOVERNANCE · PT. TUNAS BERTUMBUH GROUP',
  },
  ch05: {
    eyebrow: '05 · The Portfolio',
    title: 'Multi-Commodity Portfolio.',
    lead: 'Explore standardized Indonesian export commodities alongside vetted food and digital trade offerings. Pricing and allocations are finalized strictly upon formal RFQ confirmation.',
    searchPlaceholder: 'Search commodity, origin, HS reference, or SKU...',
    filterAll: 'All Offerings',
    filterCommodities: 'Export Commodities',
    filterFmcg: 'Food & FMCG',
    filterTech: 'Digital & Future',
    viewSpecs: 'Inspect Specs',
    orderNow: 'Inquiry / Order',
    requestQuote: 'Request RFQ',
    openCatalogPage: 'Open Full Catalog Directory',
    emptySearch: 'No portfolio items match your current filter.',
  },
  ch06: {
    eyebrow: '06 · The Standard',
    title: 'Quality Beyond Labels.',
    lead: 'Physical trade depends on measurable specifications—not decorative promises. Inspect our nine control dimensions alongside an interactive 3D physical specimen model.',
    specimenTitle: 'Interactive 3D Physical Specimen Explorer',
    specimenHint: 'Drag horizontally or use zoom controls to inspect geometry & reference tolerance layers.',
    rotateReset: 'Reset Angle',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    disclaimer: '3D geometry illustrates specimen form and inspection criteria; physical lab COA values apply per contracted lot.',
  },
  ch07: {
    eyebrow: '07 · The Network',
    title: 'From Indonesia to Global Markets.',
    lead: 'Coordinating container corridors across domestic Indonesian inter-island routes and international maritime gateways.',
    scopeInternational: 'International Export Corridors',
    scopeDomestic: 'Domestic Archipelago Distribution',
    originNodeLabel: 'Indonesian Hub · Java & Sulawesi Gateways',
    disclaimer: 'Conceptual network globe illustrating planned and active commercial corridors; sailings and freight rates confirm per proforma.',
  },
  ch08: {
    eyebrow: '08 · The Buyer Journey',
    title: 'Eight Structured Stages from Discovery to Repeat Partnership.',
    lead: 'A single transparent lifecycle serves both bulk B2B container buyers and retail/distributor B2C partners.',
    b2bTitle: 'B2B Bulk & Export Sourcing',
    b2bDesc: 'EXW / FOB / CIF quotations, lab COA matching, custom palletization or bulk bags, and container inspection.',
    b2bCta: 'Submit B2B RFQ',
    b2cTitle: 'B2C & Regional Wholesale',
    b2cDesc: 'Ready-to-distribute retail packs, private-label dialogue, and domestic wholesale replenishment.',
    b2cCta: 'Start Wholesale / Retail Inquiry',
  },
  ch09: {
    eyebrow: '09 · The Digital Ecosystem',
    title: 'Public Corporate Clarity. Private Operational Discipline.',
    lead: 'COMOVIA enforces strict separation between public discovery and authenticated internal operations inside PT. TUNAS BERTUMBUH GROUP.',
    publicTitle: 'Public Corporate Platform',
    publicSubtitle: 'Storytelling, Portfolio Specs, Standards, Buyer Inquiry & Partner Onboarding',
    privateTitle: 'Private Operational Platform (/workspace)',
    privateSubtitle: 'Zero-SQL Trade Workbooks, Deterministic Costing, Human Approvals & RBAC',
    portalCta: 'Partner Portal Access',
    workspaceCta: 'Authorized Operations Workspace',
    securityNote: 'Supplier cost baselines, private approvals, and internal workbooks remain strictly isolated from public pages.',
  },
  ch10: {
    eyebrow: '10 · The Trust',
    title: 'Five Foundational Principles.',
    lead: 'Commercial credibility is earned through documented accuracy, conservative governance, and direct human accountability.',
  },
  ch11: {
    eyebrow: '11 · The Future',
    title: 'Phased Strategic Expansion.',
    lead: 'Measured institutional growth—validating every origin, specification, and partner route before scaling volume.',
    roadmapNote: 'Phases represent capability milestones without speculative calendar dates or financial forecasts.',
  },
  ch12: {
    eyebrow: '12 · The Connection',
    headline: 'THE NEXT OPPORTUNITY STARTS WITH A CONNECTION.',
    subheadline:
      'Partner with COMOVIA under PT. TUNAS BERTUMBUH GROUP for verified Indonesian commodities, wholesale products, or regional supply collaboration.',
    attribution: 'COMOVIA — A Brand of PT. TUNAS BERTUMBUH GROUP',
    ctaProducts: 'Explore Products',
    ctaQuote: 'Request a Quotation',
    ctaSupplier: 'Become a Supplier',
    ctaContact: 'Contact Comovia',
    quickDeskTitle: 'Start a Structured Inquiry',
    quickDeskHint: 'Drafts persist safely in local storage / IndexedDB even on intermittent mobile connections.',
  },
  pages: {
    commoditiesEyebrow: 'Commodities & Portfolio',
    commoditiesTitle: 'Structured Indonesian Supply.',
    commoditiesLead:
      'Explore standardized export commodities alongside vetted food products and digital trade modules. Open any specification sheet or move directly into an RFQ inquiry.',
    qualityEyebrow: 'Quality & Standards',
    qualityTitle: 'Quality in Every Detail.',
    qualityLead:
      'Precision specification control, disciplined physical grading, and transparent separation between verified batch processes and pending third-party destination registrations.',
    aboutEyebrow: 'PT. TUNAS BERTUMBUH GROUP · INDONESIA',
    aboutTitle: 'Less, but better.',
    aboutLead:
      'COMOVIA operates as the international commercial trading brand under PT. TUNAS BERTUMBUH GROUP—built to replace fragmented broker chains with calibrated grading, transparent costing, and accountable execution.',
    contactEyebrow: 'Commercial Desk & RFQ',
    contactTitle: 'Request a Quotation.',
    contactLead:
      'Specify your required commodity, volume, Incoterm, and destination port. Drafts persist safely offline via IndexedDB.',
    businessEyebrow: 'Business Model',
    businessTitle: 'Structured Trade Execution.',
    businessLead:
      'COMOVIA coordinates direct agricultural sourcing, value-added packaging, and export logistics under PT. TUNAS BERTUMBUH GROUP with deterministic landed-cost accounting.',
    suppliersEyebrow: 'Suppliers & Origin Partners',
    suppliersTitle: 'Partner With Global Demand.',
    suppliersLead:
      'Indonesian cooperatives, roasteries, sugar producers, and industrial manufacturers can register catalogs into COMOVIA’s governed trade network.',
    buyersEyebrow: 'Buyers & Importers',
    buyersTitle: 'Predictable Origin Procurement.',
    buyersLead:
      'From physical counter-samples to FCL or bulk dispatch under EXW, FOB, and CIF terms, COMOVIA simplifies direct Indonesian commodity sourcing.',
  },
};

const ID_PACK: StoryLocalePack = {
  seo: {
    title: 'COMOVIA® — Dari Sumber Terpercaya ke Peluang Global | PT. TUNAS BERTUMBUH GROUP',
    description:
      'COMOVIA menghubungkan sumber komoditas, pangan, dan bahan baku terpercaya Indonesia ke peluang B2B & B2C domestik serta global di bawah PT. TUNAS BERTUMBUH GROUP.',
  },
  chrome: {
    home: 'Beranda',
    commodities: 'Komoditas',
    quality: 'Standar Mutu',
    about: 'Tentang',
    contactRfq: 'Kontak / RFQ',
    businessModel: 'Model Bisnis',
    suppliers: 'Pemasok',
    buyers: 'Pembeli',
    portalAccount: 'Akun Portal',
    signInRegister: 'Masuk / Daftar',
    workspace: 'Ruang Kerja Operasional',
    chapterNavLabel: 'Bab Cerita',
    scrollProgressLabel: 'Progres membaca cerita',
    callLabel: 'Telepon',
    whatsappLabel: 'WhatsApp Bisnis',
    footerArchitecture: 'Arsitektur',
    footerNetwork: 'Jaringan Perdagangan',
    footerAttribution: 'COMOVIA — Merek dari PT. TUNAS BERTUMBUH GROUP',
    footerSummary:
      'Menghubungkan komoditas pertanian Indonesia, lini pangan, dan bahan baku terverifikasi dengan koordinasi perdagangan global yang disiplin.',
    footerGovernanceNote: 'Spesifikasi dikelola manusia · Dokumentasi lot terverifikasi sebelum kontrak.',
  },
  chapters: [
    { id: 'ch-01', num: '01', label: 'Pembuka' },
    { id: 'ch-02', num: '02', label: 'Asal Usul' },
    { id: 'ch-03', num: '03', label: 'Identitas' },
    { id: 'ch-04', num: '04', label: 'Ekosistem' },
    { id: 'ch-05', num: '05', label: 'Portofolio' },
    { id: 'ch-06', num: '06', label: 'Standar' },
    { id: 'ch-07', num: '07', label: 'Jaringan' },
    { id: 'ch-08', num: '08', label: 'Alur Pembeli' },
    { id: 'ch-09', num: '09', label: 'Digital' },
    { id: 'ch-10', num: '10', label: 'Kepercayaan' },
    { id: 'ch-11', num: '11', label: 'Masa Depan' },
    { id: 'ch-12', num: '12', label: 'Koneksi' },
  ],
  ch01: {
    eyebrow: 'COMOVIA® · Merek dari PT. TUNAS BERTUMBUH GROUP',
    headline: 'CONNECTING TRUSTED ORIGINS TO GLOBAL OPPORTUNITIES.',
    subheadline:
      'Dari panen Nusantara, dataran tinggi vulkanik, dan pengolahan daerah yang disiplin—menuju kemitraan dagang B2B dan B2C yang terstruktur di pasar domestik dan dunia.',
    attribution: 'PT. TUNAS BERTUMBUH GROUP · INDONESIA',
    ctaStory: 'Jelajahi Cerita Kami',
    ctaEcosystem: 'Kenali Ekosistem Kami',
    ctaConversation: 'Mulai Percakapan Bisnis',
    toggle3d: 'Globe 3D',
    toggle2d: 'Peta 2D',
    originCaption: 'Pusat Asal Indonesia · Menghubungkan Koridor Domestik & Ekspor',
  },
  ch02: {
    eyebrow: '02 · Asal Usul',
    title: 'Berakar di Kepulauan Nusantara.',
    lead: 'Setiap rantai pasok yang tangguh bermula dari pemahaman tanah, ketinggian, disiplin panen, dan logistik daerah.',
    body1:
      'Indonesia menyatukan lereng kopi vulkanik di Jawa Tengah, sentra gula kelapa di Banyumas dan Kulon Progo, pusat ekstraksi VCO dan kopra di Sulawesi Utara, serta gerbang maritim dari Semarang hingga Makassar dan Bitung.',
    body2:
      'Alih-alih membiarkan produsen terjebak rantai perantara yang kabur, COMOVIA menata pengadaan daerah berdasarkan kriteria lot terukur, grading standar, dan kejelasan komersial.',
    ctaAbout: 'Baca Prinsip Korporasi',
    mapTitle: 'Wilayah Sumber Nusantara',
    mapDisclaimer: 'Ringkasan geografis konseptual yang menyoroti wilayah asal komoditas utama.',
  },
  ch03: {
    eyebrow: '03 · Identitas',
    title: 'Satu Merek. Beragam Kemungkinan.',
    lead: 'Dirancang di bawah PT. TUNAS BERTUMBUH GROUP sebagai arsitektur perdagangan berlapis yang luwes lintas komoditas, mutu, mitra, dan kanal distribusi.',
    cascadeSubtitle: 'Pilih setiap tingkat struktur untuk melihat bagaimana COMOVIA berkembang tanpa mengorbankan tata kelola.',
  },
  ch04: {
    eyebrow: '04 · Ekosistem',
    title: 'Cara Kerja COMOVIA.',
    lead: 'Empat pilar operasional yang menyelaraskan pasokan terverifikasi Indonesia dengan distribusi domestik dan mandat ekspor internasional.',
    coreLabel: 'TATA KELOLA DAGANG INTI · PT. TUNAS BERTUMBUH GROUP',
  },
  ch05: {
    eyebrow: '05 · Portofolio',
    title: 'Portofolio Multi-Komoditas.',
    lead: 'Jelajahi komoditas ekspor standar Indonesia bersama produk pangan terpilih dan solusi dagang digital. Harga dan alokasi dikunci resmi melalui konfirmasi RFQ.',
    searchPlaceholder: 'Cari komoditas, daerah asal, kode HS, atau SKU...',
    filterAll: 'Semua Lini',
    filterCommodities: 'Komoditas Ekspor',
    filterFmcg: 'Pangan & FMCG',
    filterTech: 'Digital & Masa Depan',
    viewSpecs: 'Lihat Spesifikasi',
    orderNow: 'Pesan / Tanya',
    requestQuote: 'Ajukan RFQ',
    openCatalogPage: 'Buka Direktori Katalog Lengkap',
    emptySearch: 'Belum ada item portofolio yang cocok dengan filter Anda.',
  },
  ch06: {
    eyebrow: '06 · Standar Mutu',
    title: 'Kualitas Melampaui Sekadar Label.',
    lead: 'Perdagangan fisik bergantung pada parameter terukur—bukan janji dekoratif. Tinjau sembilan dimensi kontrol kami beserta model spesimen 3D interaktif.',
    specimenTitle: 'Eksplorasi Spesimen Fisik 3D Interaktif',
    specimenHint: 'Geser horizontal atau gunakan kontrol zoom untuk memeriksa bentuk & lapisan toleransi referensi.',
    rotateReset: 'Reset Sudut',
    zoomIn: 'Perbesar',
    zoomOut: 'Perkecil',
    disclaimer: 'Geometri 3D menggambarkan bentuk spesimen dan parameter uji; angka COA resmi berlaku per lot kontrak.',
  },
  ch07: {
    eyebrow: '07 · Jaringan',
    title: 'Dari Indonesia ke Pasar Global.',
    lead: 'Mengkoordinasikan koridor kontainer lintas jalur antarpulau domestik Indonesia dan pelabuhan tujuan ekspor dunia.',
    scopeInternational: 'Koridor Ekspor Internasional',
    scopeDomestic: 'Distribusi Nusantara Domestik',
    originNodeLabel: 'Pusat Asal Indonesia · Gerbang Jawa & Sulawesi',
    disclaimer: 'Globe jaringan konseptual yang memvisualisasikan koridor dagang terencana dan aktif; jadwal kapal dan tarif dikonfirmasi per proforma.',
  },
  ch08: {
    eyebrow: '08 · Alur Pembeli',
    title: 'Delapan Tahap Terstruktur dari Eksplorasi hingga Kemitraan Berkelanjutan.',
    lead: 'Satu siklus transparan untuk pembeli kontainer grosir B2B maupun mitra distribusi ritel B2C.',
    b2bTitle: 'Pengadaan B2B & Ekspor Kontainer',
    b2bDesc: 'Penawaran EXW / FOB / CIF, pencocokan COA lab, kemasan karung/IBC khusus, dan inspeksi kontainer.',
    b2bCta: 'Kirim RFQ B2B',
    b2cTitle: 'Grosir Domestik & Ritel B2C',
    b2cDesc: 'Produk siap edar, peluang private label, dan pengisian stok grosir domestik terpantau.',
    b2cCta: 'Mulai Permintaan Grosir / Ritel',
  },
  ch09: {
    eyebrow: '09 · Ekosistem Digital',
    title: 'Kejelasan Korporasi Publik. Disiplin Operasional Privat.',
    lead: 'COMOVIA memisahkan secara tegas antara halaman informasi publik dan ruang operasional internal terautentikasi milik PT. TUNAS BERTUMBUH GROUP.',
    publicTitle: 'Platform Korporasi Publik',
    publicSubtitle: 'Narasi Brand, Spesifikasi Portofolio, Standar Mutu, Form RFQ & Mitra',
    privateTitle: 'Platform Operasional Privat (/workspace)',
    privateSubtitle: 'Workbook Zero-SQL, Kalkulasi Biaya Deterministik, Persetujuan Manusia & RBAC',
    portalCta: 'Akses Portal Mitra',
    workspaceCta: 'Ruang Kerja Operasional (Otorisasi)',
    securityNote: 'Harga dasar pemasok, catatan persetujuan privat, dan workbook internal selalu terisolasi dari halaman publik.',
  },
  ch10: {
    eyebrow: '10 · Kepercayaan',
    title: 'Lima Prinsip Dasar.',
    lead: 'Kredibilitas komersial dibangun melalui ketepatan dokumen, tata kelola yang hati-hati, dan akuntabilitas manusia.',
  },
  ch11: {
    eyebrow: '11 · Masa Depan',
    title: 'Ekspansi Strategis Bertahap.',
    lead: 'Pertumbuhan institusional yang terukur—memvalidasi setiap daerah asal, spesifikasi, dan rute mitra sebelum memperbesar skala.',
    roadmapNote: 'Fase menunjukkan urutan kematangan kapabilitas tanpa mencantumkan tanggal fiktif atau proyeksi finansial.',
  },
  ch12: {
    eyebrow: '12 · Koneksi',
    headline: 'THE NEXT OPPORTUNITY STARTS WITH A CONNECTION.',
    subheadline:
      'Bermitra dengan COMOVIA di bawah naungan PT. TUNAS BERTUMBUH GROUP untuk pengadaan komoditas Indonesia, produk grosir, maupun kolaborasi pasokan daerah.',
    attribution: 'COMOVIA — Merek dari PT. TUNAS BERTUMBUH GROUP',
    ctaProducts: 'Jelajahi Produk',
    ctaQuote: 'Ajukan Penawaran',
    ctaSupplier: 'Jadi Pemasok Mitra',
    ctaContact: 'Hubungi Comovia',
    quickDeskTitle: 'Mulai Permintaan Terstruktur',
    quickDeskHint: 'Draf tersimpan aman secara lokal / IndexedDB meski koneksi seluler tidak stabil.',
  },
  pages: {
    commoditiesEyebrow: 'Komoditas & Portofolio',
    commoditiesTitle: 'Pasokan Indonesia yang Terstruktur.',
    commoditiesLead:
      'Jelajahi komoditas ekspor standar bersama lini produk pangan terpilih dan modul dagang digital. Buka lembar spesifikasi atau langsung ajukan RFQ.',
    qualityEyebrow: 'Kualitas & Standar',
    qualityTitle: 'Kualitas dalam Setiap Detail.',
    qualityLead:
      'Kontrol spesifikasi presisi, grading fisik yang disiplin, serta pemisahan transparan antara proses lot terverifikasi dan akreditasi tujuan ekspor yang sedang diproses.',
    aboutEyebrow: 'PT. TUNAS BERTUMBUH GROUP · INDONESIA',
    aboutTitle: 'Ringkas, namun lebih bermutu.',
    aboutLead:
      'COMOVIA beroperasi sebagai merek perdagangan komersial di bawah PT. TUNAS BERTUMBUH GROUP—menggantikan rantai perantara yang tidak jelas dengan grading terkalibrasi dan eksekusi akuntabel.',
    contactEyebrow: 'Meja Komersial & RFQ',
    contactTitle: 'Ajukan Permintaan Penawaran.',
    contactLead:
      'Cantumkan komoditas, volume, Incoterm, dan pelabuhan tujuan Anda. Draf tersimpan otomatis secara offline melalui IndexedDB.',
    businessEyebrow: 'Model Bisnis',
    businessTitle: 'Eksekusi Perdagangan Terstruktur.',
    businessLead:
      'COMOVIA mengkoordinasikan pengadaan langsung hasil bumi, pengemasan bernilai tambah, dan logistik ekspor dengan kalkulasi biaya terukur.',
    suppliersEyebrow: 'Pemasok & Mitra Daerah',
    suppliersTitle: 'Bermitra dengan Permintaan Global.',
    suppliersLead:
      'Koperasi daerah, roastery, produsen gula kelapa, dan pabrikan industri dapat mendaftarkan katalog ke dalam jaringan terkelola COMOVIA.',
    buyersEyebrow: 'Pembeli & Importir',
    buyersTitle: 'Pengadaan Asal yang Terukur.',
    buyersLead:
      'Dari pengiriman sampel pembanding hingga kontainer penuh EXW, FOB, dan CIF, COMOVIA menyederhanakan pengadaan komoditas langsung dari Indonesia.',
  },
};

function makePack(overrides: Partial<StoryLocalePack>): StoryLocalePack {
  return {
    ...EN_PACK,
    ...overrides,
    seo: { ...EN_PACK.seo, ...(overrides.seo ?? {}) },
    chrome: { ...EN_PACK.chrome, ...(overrides.chrome ?? {}) },
    ch01: { ...EN_PACK.ch01, ...(overrides.ch01 ?? {}) },
    ch02: { ...EN_PACK.ch02, ...(overrides.ch02 ?? {}) },
    ch03: { ...EN_PACK.ch03, ...(overrides.ch03 ?? {}) },
    ch04: { ...EN_PACK.ch04, ...(overrides.ch04 ?? {}) },
    ch05: { ...EN_PACK.ch05, ...(overrides.ch05 ?? {}) },
    ch06: { ...EN_PACK.ch06, ...(overrides.ch06 ?? {}) },
    ch07: { ...EN_PACK.ch07, ...(overrides.ch07 ?? {}) },
    ch08: { ...EN_PACK.ch08, ...(overrides.ch08 ?? {}) },
    ch09: { ...EN_PACK.ch09, ...(overrides.ch09 ?? {}) },
    ch10: { ...EN_PACK.ch10, ...(overrides.ch10 ?? {}) },
    ch11: { ...EN_PACK.ch11, ...(overrides.ch11 ?? {}) },
    ch12: { ...EN_PACK.ch12, ...(overrides.ch12 ?? {}) },
    pages: { ...EN_PACK.pages, ...(overrides.pages ?? {}) },
  };
}

export const STORY_TRANSLATIONS: Record<BaseLanguageCode, StoryLocalePack> = {
  en: EN_PACK,
  id: ID_PACK,
  zh: makePack({
    seo: {
      title: 'COMOVIA® — 从可信产地通向全球机遇 | PT. TUNAS BERTUMBUH GROUP',
      description: 'PT. TUNAS BERTUMBUH GROUP 旗下品牌，连接印尼原产大宗商品与全球 B2B/B2C 贸易机遇。',
    },
    chrome: {
      ...EN_PACK.chrome,
      home: '首页',
      commodities: '商品目录',
      quality: '品质标准',
      about: '关于我们',
      contactRfq: '联系 / 询价',
      businessModel: '商业模式',
      suppliers: '供应商',
      buyers: '采购商',
      portalAccount: '门户账户',
      signInRegister: '登录 / 注册',
      workspace: '运营工作台',
      chapterNavLabel: '篇章导航',
      footerArchitecture: '站点架构',
      footerNetwork: '贸易网络',
      footerAttribution: 'COMOVIA — PT. TUNAS BERTUMBUH GROUP 旗下品牌',
    },
    ch01: {
      ...EN_PACK.ch01,
      eyebrow: 'COMOVIA® · PT. TUNAS BERTUMBUH GROUP 旗下品牌',
      subheadline: '源自印尼可信农产与矿产产区，构建透明、可验证、直达全球 B2B 与 B2C 市场的商业桥梁。',
      ctaStory: '探索品牌故事',
      ctaEcosystem: '了解商业生态',
      ctaConversation: '开启商务合作',
      toggle3d: '3D 地球',
      toggle2d: '2D 矢量',
    },
    ch02: {
      ...EN_PACK.ch02,
      eyebrow: '02 · 原产根基',
      title: '扎根印度尼西亚群岛。',
      lead: '每一段稳健的供应链都始于对土壤、海拔、采收规范与区域物流的深入理解。',
      ctaAbout: '阅读企业准则',
    },
    ch03: {
      ...EN_PACK.ch03,
      eyebrow: '03 · 品牌定位',
      title: '一个品牌，多元可能。',
      lead: '作为 PT. TUNAS BERTUMBUH GROUP 旗下多品类交易架构，从容适配不同品类、等级与市场需求。',
    },
    ch04: {
      ...EN_PACK.ch04,
      eyebrow: '04 · 商业生态',
      title: 'COMOVIA 如何运作。',
      lead: '四大核心支柱连接印尼产地货源、分级标准、全球渠道与可靠交付。',
    },
    ch05: {
      ...EN_PACK.ch05,
      eyebrow: '05 · 产品矩阵',
      title: '多品类商品目录。',
      lead: '涵盖印尼出口级大宗商品、精选食品及数字化贸易模块，正式报价均以 RFQ 核验为准。',
      searchPlaceholder: '搜索商品、产地、HS 编码或 SKU...',
      filterAll: '全部产品',
      filterCommodities: '出口大宗商品',
      filterFmcg: '食品与快消品',
      filterTech: '数字与未来扩展',
      viewSpecs: '查看规格',
      orderNow: '订购 / 咨询',
      requestQuote: '提交 RFQ',
      openCatalogPage: '进入完整产品目录',
    },
    ch06: {
      ...EN_PACK.ch06,
      eyebrow: '06 · 品质标准',
      title: '超越标签的真实品质。',
      lead: '实体贸易依赖可量化的理化指标与检验规范，而非空洞宣传。',
      specimenTitle: '交互式 3D 实物样品检验模型',
      rotateReset: '重置视角',
      zoomIn: '放大',
      zoomOut: '缩小',
    },
    ch07: {
      ...EN_PACK.ch07,
      eyebrow: '07 · 贸易网络',
      title: '从印度尼西亚通往世界市场。',
      lead: '协同印尼群岛国内航线与国际远洋集装箱贸易走廊。',
      scopeInternational: '国际出口走廊',
      scopeDomestic: '印尼国内群岛分销',
    },
    ch08: {
      ...EN_PACK.ch08,
      eyebrow: '08 · 采购流程',
      title: '从发现到长期复购的八大阶段。',
      b2bCta: '提交 B2B 询价',
      b2cCta: '发起批发 / 零售咨询',
    },
    ch09: {
      ...EN_PACK.ch09,
      eyebrow: '09 · 数字生态',
      title: '对外清晰展示，对内严谨管控。',
      publicTitle: '企业公开展示平台',
      privateTitle: '内部运营工作台 (/workspace)',
      portalCta: '合作伙伴门户',
      workspaceCta: '授权运营工作台',
    },
    ch10: { ...EN_PACK.ch10, eyebrow: '10 · 信任基石', title: '五大核心原则。' },
    ch11: { ...EN_PACK.ch11, eyebrow: '11 · 未来蓝图', title: '分阶段战略拓展。' },
    ch12: {
      ...EN_PACK.ch12,
      eyebrow: '12 · 合作连接',
      ctaProducts: '浏览产品',
      ctaQuote: '获取正式报价',
      ctaSupplier: '成为合作供应商',
      ctaContact: '联系 COMOVIA',
    },
    pages: {
      ...EN_PACK.pages,
      commoditiesEyebrow: '商品与产品矩阵',
      commoditiesTitle: '结构化印尼产地供应体系。',
      commoditiesLead: '浏览出口标准大宗商品与精选食品及数字贸易模块。查看任意规格书或直接发起 RFQ 询价。',
      qualityEyebrow: '品质与标准',
      qualityTitle: '精益求精的品质管控。',
      qualityLead: '精准的理化规格控制、严谨的物理分级，以及清晰的检验文档记录。',
      aboutEyebrow: 'PT. TUNAS BERTUMBUH GROUP · 印度尼西亚',
      aboutTitle: '去繁就简，精益求精。',
      contactEyebrow: '商务咨询与 RFQ',
      contactTitle: '提交报价申请。',
    },
  }),
  ar: makePack({
    seo: {
      title: 'COMOVIA® — ربط الأصول الموثوقة بالفرص العالمية | PT. TUNAS BERTUMBUH GROUP',
      description: 'علامة تجارية تابعة لمجموعة PT. TUNAS BERTUMBUH GROUP تربط المصادر الإندونيسية الموثوقة بالأسواق العالمية.',
    },
    chrome: {
      ...EN_PACK.chrome,
      home: 'الرئيسية',
      commodities: 'السلع',
      quality: 'الجودة',
      about: 'عن الشركة',
      contactRfq: 'تواصل / RFQ',
      businessModel: 'نموذج العمل',
      suppliers: 'الموردون',
      buyers: 'المشترون',
      portalAccount: 'بوابة الحساب',
      signInRegister: 'تسجيل الدخول',
      workspace: 'مساحة العمليات',
      chapterNavLabel: 'فصول القصة',
      footerArchitecture: 'البنية',
      footerNetwork: 'شبكة التجارة',
      footerAttribution: 'COMOVIA — علامة تجارية تابعة لمجموعة PT. TUNAS BERTUMBUH GROUP',
    },
    ch01: {
      ...EN_PACK.ch01,
      eyebrow: 'COMOVIA® · علامة تجارية من PT. TUNAS BERTUMBUH GROUP',
      subheadline: 'من المحاصيل الإندونيسية الموثوقة ومعالجة المناطق المنضبطة إلى شراكات تجارية منظمة عالمياً.',
      ctaStory: 'اكتشف قصتنا',
      ctaEcosystem: 'استكشف منظومتنا',
      ctaConversation: 'ابدأ محادثة تجارية',
      toggle3d: 'كرة 3D',
      toggle2d: 'خريطة 2D',
    },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · المنشأ', title: 'جذور راسخة في الأرخبيل الإندونيسي.' },
    ch03: { ...EN_PACK.ch03, eyebrow: '03 · الهوية', title: 'علامة واحدة. إمكانيات متعددة.' },
    ch04: { ...EN_PACK.ch04, eyebrow: '04 · المنظومة', title: 'كيف تعمل COMOVIA.' },
    ch05: {
      ...EN_PACK.ch05,
      eyebrow: '05 · المحفظة',
      title: 'محفظة السلع المتعددة.',
      searchPlaceholder: 'ابحث عن سلعة أو منشأ أو رمز HS...',
      filterAll: 'الكل',
      filterCommodities: 'سلع التصدير',
      filterFmcg: 'الأغذية والسلع الاستهلاكية',
      filterTech: 'الحلول الرقمية',
      viewSpecs: 'المواصفات',
      orderNow: 'طلب / استفسار',
      requestQuote: 'طلب RFQ',
    },
    ch06: { ...EN_PACK.ch06, eyebrow: '06 · المعيار', title: 'الجودة تتجاوز المسميات.', specimenTitle: 'مستكشف العينة ثلاثية الأبعاد' },
    ch07: {
      ...EN_PACK.ch07,
      eyebrow: '07 · الشبكة',
      title: 'من إندونيسيا إلى الأسواق العالمية.',
      scopeInternational: 'ممرات التصدير الدولية',
      scopeDomestic: 'التوزيع المحلي في الأرخبيل',
    },
    ch08: { ...EN_PACK.ch08, eyebrow: '08 · رحلة المشتري', title: 'ثماني مراحل منظمة من الاكتشاف إلى الشراكة المستمرة.' },
    ch09: { ...EN_PACK.ch09, eyebrow: '09 · المنظومة الرقمية', title: 'وضوح مؤسسي للجمهور. انضباط تشغيلي خاص.' },
    ch10: { ...EN_PACK.ch10, eyebrow: '10 · الثقة', title: 'خمسة مبادئ تأسيسية.' },
    ch11: { ...EN_PACK.ch11, eyebrow: '11 · المستقبل', title: 'توسع استراتيجي مرحلي.' },
    ch12: {
      ...EN_PACK.ch12,
      eyebrow: '12 · التواصل',
      ctaProducts: 'استكشف المنتجات',
      ctaQuote: 'اطلب عرض سعر',
      ctaSupplier: 'كن مورداً شريكاً',
      ctaContact: 'تواصل مع COMOVIA',
    },
    pages: {
      ...EN_PACK.pages,
      commoditiesEyebrow: 'السلع والمحفظة',
      commoditiesTitle: 'إمدادات إندونيسية منظمة.',
      commoditiesLead: 'استكشف سلع التصدير القياسية إلى جانب المنتجات الغذائية المختارة والوحدات الرقمية.',
      qualityEyebrow: 'الجودة والمعايير',
      qualityTitle: 'الجودة في كل تفصيل.',
      aboutEyebrow: 'PT. TUNAS BERTUMBUH GROUP · إندونيسيا',
      aboutTitle: 'أقل تعقيداً، أعلى جودة.',
      contactEyebrow: 'المكتب التجاري و RFQ',
      contactTitle: 'اطلب عرض سعر.',
    },
  }),
  es: makePack({
    chrome: {
      ...EN_PACK.chrome,
      home: 'Inicio',
      commodities: 'Productos',
      quality: 'Calidad',
      about: 'Nosotros',
      contactRfq: 'Contacto / RFQ',
      businessModel: 'Modelo de Negocio',
      suppliers: 'Proveedores',
      buyers: 'Compradores',
      workspace: 'Panel Operativo',
    },
    ch01: { ...EN_PACK.ch01, ctaStory: 'Explorar Historia', ctaEcosystem: 'Descubrir Ecosistema', ctaConversation: 'Iniciar Conversación' },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · El Origen', title: 'Arraigados en el Archipiélago Indonesio.' },
    ch03: { ...EN_PACK.ch03, eyebrow: '03 · La Identidad', title: 'Una Marca. Múltiples Posibilidades.' },
    ch04: { ...EN_PACK.ch04, eyebrow: '04 · El Ecosistema', title: 'Cómo Opera COMOVIA.' },
    ch05: { ...EN_PACK.ch05, eyebrow: '05 · El Portafolio', title: 'Portafolio Multicommodity.' },
    ch06: { ...EN_PACK.ch06, eyebrow: '06 · El Estándar', title: 'Calidad Más Allá de las Etiquetas.' },
    ch07: { ...EN_PACK.ch07, eyebrow: '07 · La Red', title: 'De Indonesia a los Mercados Globales.' },
    ch10: { ...EN_PACK.ch10, eyebrow: '10 · La Confianza', title: 'Cinco Principios Fundamentales.' },
    ch11: { ...EN_PACK.ch11, eyebrow: '11 · El Futuro', title: 'Expansión Estratégica por Fases.' },
    ch12: { ...EN_PACK.ch12, eyebrow: '12 · La Conexión', ctaProducts: 'Ver Productos', ctaQuote: 'Solicitar Cotización', ctaSupplier: 'Ser Proveedor', ctaContact: 'Contactar COMOVIA' },
  }),
  fr: makePack({
    chrome: {
      ...EN_PACK.chrome,
      home: 'Accueil',
      commodities: 'Matières',
      quality: 'Qualité',
      about: 'À propos',
      contactRfq: 'Contact / RFQ',
      businessModel: 'Modèle d’affaires',
      suppliers: 'Fournisseurs',
      buyers: 'Acheteurs',
      workspace: 'Espace Opérations',
    },
    ch01: { ...EN_PACK.ch01, ctaStory: 'Explorer Notre Histoire', ctaEcosystem: 'Découvrir l’Écosystème', ctaConversation: 'Démarrer un Échange' },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · L’Origine', title: 'Ancrés dans l’Archipel Indonésien.' },
    ch03: { ...EN_PACK.ch03, eyebrow: '03 · L’Identité', title: 'Une Marque. De Multiples Possibilités.' },
    ch04: { ...EN_PACK.ch04, eyebrow: '04 · L’Écosystème', title: 'Comment Opère COMOVIA.' },
    ch05: { ...EN_PACK.ch05, eyebrow: '05 · Le Portefeuille', title: 'Portefeuille Multi-Commodités.' },
    ch06: { ...EN_PACK.ch06, eyebrow: '06 · Le Standard', title: 'La Qualité Au-Delà des Étiquettes.' },
    ch07: { ...EN_PACK.ch07, eyebrow: '07 · Le Réseau', title: 'De l’Indonésie aux Marchés Mondiaux.' },
    ch10: { ...EN_PACK.ch10, eyebrow: '10 · La Confiance', title: 'Cinq Principes Fondateurs.' },
    ch11: { ...EN_PACK.ch11, eyebrow: '11 · L’Avenir', title: 'Développement Stratégique par Phases.' },
    ch12: { ...EN_PACK.ch12, eyebrow: '12 · La Connexion', ctaProducts: 'Explorer les Produits', ctaQuote: 'Demander un Devis', ctaSupplier: 'Devenir Fournisseur', ctaContact: 'Contacter COMOVIA' },
  }),
  ja: makePack({
    chrome: {
      ...EN_PACK.chrome,
      home: 'ホーム',
      commodities: '取扱商品',
      quality: '品質基準',
      about: '企業情報',
      contactRfq: 'お問い合わせ / RFQ',
      businessModel: '事業モデル',
      suppliers: 'サプライヤー',
      buyers: 'バイヤー',
      workspace: '業務ワークスペース',
    },
    ch01: { ...EN_PACK.ch01, ctaStory: 'ストーリーを見る', ctaEcosystem: 'エコシステムを知る', ctaConversation: '商談を開始する', toggle3d: '3D 地球儀', toggle2d: '2D 地図' },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · 原産地', title: 'インドネシア群島に根ざす供給基盤。' },
    ch03: { ...EN_PACK.ch03, eyebrow: '03 · ブランド', title: 'ひとつのブランド、広がる可能性。' },
    ch04: { ...EN_PACK.ch04, eyebrow: '04 · 事業基盤', title: 'COMOVIA の仕組み。' },
    ch05: { ...EN_PACK.ch05, eyebrow: '05 · 取扱品目', title: 'マルチコモディティ・ポートフォリオ。', viewSpecs: '仕様を確認', requestQuote: '見積依頼' },
    ch06: { ...EN_PACK.ch06, eyebrow: '06 · 品質基準', title: 'ラベルを超えた本質的品質。', specimenTitle: '3D 物理標本エクスプローラー' },
    ch07: { ...EN_PACK.ch07, eyebrow: '07 · ネットワーク', title: 'インドネシアから世界市場へ。', scopeInternational: '国際輸出ルート', scopeDomestic: 'インドネシア国内配送' },
    ch10: { ...EN_PACK.ch10, eyebrow: '10 · 信頼', title: '5つの基本原則。' },
    ch11: { ...EN_PACK.ch11, eyebrow: '11 · 将来構想', title: '段階的な戦略展開。' },
    ch12: { ...EN_PACK.ch12, eyebrow: '12 · コネクション', ctaProducts: '商品を見る', ctaQuote: '見積を依頼', ctaSupplier: 'サプライヤー登録', ctaContact: 'COMOVIA へ連絡' },
  }),
  de: makePack({
    chrome: {
      ...EN_PACK.chrome,
      home: 'Startseite',
      commodities: 'Rohstoffe',
      quality: 'Qualität',
      about: 'Über uns',
      contactRfq: 'Kontakt / RFQ',
      businessModel: 'Geschäftsmodell',
      suppliers: 'Lieferanten',
      buyers: 'Käufer',
      workspace: 'Operativer Workspace',
    },
    ch01: { ...EN_PACK.ch01, ctaStory: 'Geschichte entdecken', ctaEcosystem: 'Ökosystem erkunden', ctaConversation: 'Gespräch beginnen' },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · Herkunft', title: 'Verwurzelt im Indonesischen Archipel.' },
    ch03: { ...EN_PACK.ch03, eyebrow: '03 · Identität', title: 'Eine Marke. Viele Möglichkeiten.' },
    ch04: { ...EN_PACK.ch04, eyebrow: '04 · Ökosystem', title: 'Wie COMOVIA Arbeitet.' },
    ch05: { ...EN_PACK.ch05, eyebrow: '05 · Portfolio', title: 'Multi-Commodity Portfolio.' },
    ch06: { ...EN_PACK.ch06, eyebrow: '06 · Standard', title: 'Qualität Über Etiketten Hinaus.' },
    ch07: { ...EN_PACK.ch07, eyebrow: '07 · Netzwerk', title: 'Von Indonesien zu Globalen Märkten.' },
    ch10: { ...EN_PACK.ch10, eyebrow: '10 · Vertrauen', title: 'Fünf Grundprinzipien.' },
    ch11: { ...EN_PACK.ch11, eyebrow: '11 · Zukunft', title: 'Phasenweise Strategische Expansion.' },
    ch12: { ...EN_PACK.ch12, eyebrow: '12 · Verbindung', ctaProducts: 'Produkte entdecken', ctaQuote: 'Angebot anfordern', ctaSupplier: 'Lieferant werden', ctaContact: 'COMOVIA kontaktieren' },
  }),
  hi: makePack({
    chrome: {
      ...EN_PACK.chrome,
      home: 'होम',
      commodities: 'कमोडिटी',
      quality: 'गुणवत्ता',
      about: 'परिचय',
      contactRfq: 'संपर्क / RFQ',
      workspace: 'ऑपरेशंस वर्कस्पेस',
    },
    ch01: { ...EN_PACK.ch01, ctaStory: 'हमारी कहानी देखें', ctaEcosystem: 'इकोसिस्टम जानें', ctaConversation: 'व्यावसायिक संवाद शुरू करें' },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · उद्गम', title: 'इंडोनेशियाई द्वीपसमूह में निहित।' },
    ch05: { ...EN_PACK.ch05, eyebrow: '05 · पोर्टफोलियो', title: 'मल्टी-कमोडिटी पोर्टफोलियो।' },
    ch12: { ...EN_PACK.ch12, eyebrow: '12 · जुड़ाव', ctaProducts: 'उत्पाद देखें', ctaQuote: 'कोटेशन मांगें', ctaSupplier: 'सप्लायर बनें', ctaContact: 'संपर्क करें' },
  }),
  pt: makePack({
    chrome: {
      ...EN_PACK.chrome,
      home: 'Início',
      commodities: 'Commodities',
      quality: 'Qualidade',
      about: 'Sobre',
      contactRfq: 'Contato / RFQ',
      workspace: 'Painel Operacional',
    },
    ch01: { ...EN_PACK.ch01, ctaStory: 'Explorar História', ctaEcosystem: 'Descobrir Ecossistema', ctaConversation: 'Iniciar Conversa' },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · Origem', title: 'Enraizada no Arquipélago Indonésio.' },
    ch05: { ...EN_PACK.ch05, eyebrow: '05 · Portfólio', title: 'Portfólio Multicommodity.' },
    ch12: { ...EN_PACK.ch12, eyebrow: '12 · Conexão', ctaProducts: 'Explorar Produtos', ctaQuote: 'Solicitar Cotação', ctaSupplier: 'Tornar-se Fornecedor', ctaContact: 'Contatar COMOVIA' },
  }),
  ko: makePack({
    chrome: {
      ...EN_PACK.chrome,
      home: '홈',
      commodities: '취급 품목',
      quality: '품질 기준',
      about: '회사 소개',
      contactRfq: '문의 / RFQ',
      workspace: '운영 워크스페이스',
    },
    ch01: { ...EN_PACK.ch01, ctaStory: '스토리 살펴보기', ctaEcosystem: '생태계 보기', ctaConversation: '비즈니스 상담 시작' },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · 원산지', title: '인도네시아 군도에 뿌리를 둔 공급망.' },
    ch05: { ...EN_PACK.ch05, eyebrow: '05 · 포트폴리오', title: '멀티 코모디티 포트폴리오.' },
    ch12: { ...EN_PACK.ch12, eyebrow: '12 · 연결', ctaProducts: '제품 보기', ctaQuote: '견적 요청', ctaSupplier: '공급 파트너 신청', ctaContact: 'COMOVIA 문의' },
  }),
  ru: makePack({
    chrome: {
      ...EN_PACK.chrome,
      home: 'Главная',
      commodities: 'Товары',
      quality: 'Качество',
      about: 'О нас',
      contactRfq: 'Контакты / RFQ',
      workspace: 'Рабочий кабинет',
    },
    ch01: { ...EN_PACK.ch01, ctaStory: 'Изучить историю', ctaEcosystem: 'Открыть экосистему', ctaConversation: 'Начать диалог' },
    ch02: { ...EN_PACK.ch02, eyebrow: '02 · Истоки', title: 'Корни в Индонезийском архипелаге.' },
    ch05: { ...EN_PACK.ch05, eyebrow: '05 · Портфель', title: 'Мультитоварный портфель.' },
    ch12: { ...EN_PACK.ch12, eyebrow: '12 · Связь', ctaProducts: 'Смотреть товары', ctaQuote: 'Запросить расчёт', ctaSupplier: 'Стать поставщиком', ctaContact: 'Связаться с COMOVIA' },
  }),
};

export function getStoryText(baseCode: BaseLanguageCode): StoryLocalePack {
  return STORY_TRANSLATIONS[baseCode] ?? STORY_TRANSLATIONS.en;
}
