import type { BaseLanguageCode } from '../i18n/resolver';
import { EDITORIAL_IMAGES } from './editorialStoryData';

export interface ArchipelagoOriginNode {
  id: string;
  region: string;
  island: string;
  portCode: string;
  commodities: string;
  notes: string;
  elevationOrClimate: string;
  svgX: number;
  svgY: number;
}

export interface IdentityCascadeNode {
  id: string;
  step: string;
  code: string;
  title: string;
  titleId: string;
  summary: string;
  summaryId: string;
}

export interface EcosystemPillar {
  id: 'source' | 'standard' | 'connect' | 'deliver';
  code: string;
  title: string;
  titleId: string;
  headline: string;
  headlineId: string;
  description: string;
  descriptionId: string;
  checkpoints: string[];
  checkpointsId: string[];
}

export interface QualityDimension {
  key: string;
  label: string;
  labelId: string;
  metricFocus: string;
  metricFocusId: string;
  verificationNote: string;
  verificationNoteId: string;
}

export interface SpecimenDefinition {
  id: 'muria-coffee' | 'coconut-sugar' | 'virgin-coconut-oil' | 'charcoal-briquette' | 'copra';
  name: string;
  nameId: string;
  gradeLabel: string;
  primaryColorHex: number;
  accentColorHex: number;
  geometryStyle: 'coffee_bean' | 'sugar_crystals' | 'vco_vessel' | 'briquette_cube' | 'copra_shell';
  layers: Array<{ param: string; value: string; note: string }>;
}

export interface BuyerJourneyStage {
  step: string;
  code: string;
  title: string;
  titleId: string;
  summary: string;
  summaryId: string;
  channelScope: 'B2B & B2C' | 'B2B Focus' | 'Continuity';
}

export interface TrustPrinciple {
  num: string;
  code: string;
  title: string;
  titleId: string;
  statement: string;
  statementId: string;
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  titleId: string;
  focus: string;
  focusId: string;
  deliverables: string[];
  deliverablesId: string[];
}

export interface NetworkCorridorNode {
  id: string;
  scope: 'international' | 'domestic';
  originName: string;
  originCode: string;
  destName: string;
  destCode: string;
  originLatLon: [number, number];
  destLatLon: [number, number];
  cargoFocus: string;
  incoterms: string;
}

export const ARCHIPELAGO_ORIGINS: ArchipelagoOriginNode[] = [
  {
    id: 'muria-kudus',
    region: 'Mount Muria · Kudus & Jepara',
    island: 'Central Java',
    portCode: 'IDSRG',
    commodities: 'Specialty Arabica & Fine Robusta Green Coffee',
    notes: 'Volcanic highland smallholder cooperatives sorted for screen size and balanced moisture.',
    elevationOrClimate: '600–1,400 MASL Volcanic Slope',
    svgX: 358,
    svgY: 224,
  },
  {
    id: 'banyumas-kulon',
    region: 'Banyumas & Kulon Progo',
    island: 'Central Java & DIY',
    portCode: 'IDSRG',
    commodities: 'Organic Coconut Blossom Sugar',
    notes: 'Daily-tapped palm nectar evaporated at controlled temperature and magnetic-sieved at 14–18 mesh.',
    elevationOrClimate: 'Humid Lowland Agro-Forest',
    svgX: 328,
    svgY: 234,
  },
  {
    id: 'east-central-briquette',
    region: 'Central & East Java Kiln Hubs',
    island: 'Java',
    portCode: 'IDSUB',
    commodities: 'Coconut Shell Charcoal Briquettes',
    notes: 'Dense double-extruded carbonized shell cubes tested for white ash ceiling and SHT safety.',
    elevationOrClimate: 'Dry Kiln & Moisture Vaults',
    svgX: 404,
    svgY: 236,
  },
  {
    id: 'bitung-sulawesi',
    region: 'Minahasa & Bitung',
    island: 'North Sulawesi',
    portCode: 'IDBIT',
    commodities: 'Cold-Pressed Virgin Coconut Oil & White Copra',
    notes: 'Fresh-kernel mechanical centrifugation and indirect solar-tunnel copra drying without smoke taint.',
    elevationOrClimate: 'Coastal Equatorial Belt',
    svgX: 598,
    svgY: 132,
  },
  {
    id: 'makassar-maluku',
    region: 'Makassar & Eastern Archipelago',
    island: 'South Sulawesi & Maluku',
    portCode: 'IDMAK',
    commodities: 'Milling Copra & Island Botanicals',
    notes: 'Consolidated container loading through Makassar maritime terminal for regional and export mills.',
    elevationOrClimate: 'Maritime Consolidation Corridor',
    svgX: 536,
    svgY: 212,
  },
];

export const IDENTITY_CASCADE: IdentityCascadeNode[] = [
  {
    id: 'brand',
    step: '01',
    code: 'COMOVIA',
    title: 'Master Commercial Identity',
    titleId: 'Identitas Komersial Induk',
    summary: 'Operating under PT. TUNAS BERTUMBUH GROUP as a unified institutional interface between Indonesian origin and global demand.',
    summaryId: 'Beroperasi di bawah PT. TUNAS BERTUMBUH GROUP sebagai antarmuka institusional antara sumber Indonesia dan pasar dunia.',
  },
  {
    id: 'multi-commodity',
    step: '02',
    code: 'MULTI-COMMODITY',
    title: 'Agricultural, Coconut Derivatives & Industrial Energy',
    titleId: 'Pertanian, Turunan Kelapa & Energi Industri',
    summary: 'Coffee, coconut sugar, virgin coconut oil, edible copra, and coconut shell charcoal managed under structured specification sheets.',
    summaryId: 'Kopi, gula kelapa, VCO, kopra putih, dan briket tempurung kelapa dikelola dengan lembar spesifikasi terstandar.',
  },
  {
    id: 'multi-product',
    step: '03',
    code: 'MULTI-PRODUCT',
    title: 'Raw Lots, Semi-Processed Inputs & Finished FMCG',
    titleId: 'Bahan Baku, Setengah Jadi & Produk FMCG Siap Edar',
    summary: 'Adaptable across raw green beans, IBC liquid drums, Kraft bulk bags, and consumer-ready packaged goods.',
    summaryId: 'Adaptif mulai dari biji hijau mentah, tangki IBC cair, karung Kraft curah, hingga produk kemasan siap edar.',
  },
  {
    id: 'multi-supplier',
    step: '04',
    code: 'MULTI-SUPPLIER',
    title: 'Coordinated Origin Network',
    titleId: 'Jaringan Pemasok Daerah Terverifikasi',
    summary: 'Cooperatives, kiln processors, and vetted factories onboarded through physical verification rather than open anonymous listings.',
    summaryId: 'Koperasi, unit pengolahan, dan pabrik teruji masuk melalui verifikasi fisik, bukan katalog anonim terbuka.',
  },
  {
    id: 'multi-grade',
    step: '05',
    code: 'MULTI-GRADE',
    title: 'Matched Spec Tiers per Application',
    titleId: 'Tingkatan Mutu Sesuai Aplikasi Pembeli',
    summary: 'Specialty Grade 1 vs commercial industrial lots calibrated accurately to each buyer tolerance and destination regulation.',
    summaryId: 'Grade 1 spesialti maupun lot industri disesuaikan tepat dengan toleransi aplikasi dan regulasi negara tujuan.',
  },
  {
    id: 'multi-market',
    step: '06',
    code: 'MULTI-MARKET',
    title: 'Roasters, Food Makers, Hospitality & Retail',
    titleId: 'Roastery, Manufaktur Pangan, Horeca & Ritel',
    summary: 'Serving industrial processors, international importers, and regional distributors without channel confusion.',
    summaryId: 'Melayani pabrik pengolah, importir internasional, maupun distributor daerah tanpa tumpang tindih kanal.',
  },
  {
    id: 'b2b-b2c',
    step: '07',
    code: 'B2B + B2C',
    title: 'Wholesale Mandates & Packaged Orders',
    titleId: 'Kontrak B2B & Pesanan Ritel B2C',
    summary: 'Structured container RFQ workflows coexisting cleanly alongside curated direct-to-trade packaged assortments.',
    summaryId: 'Alur RFQ kontainer B2B berjalan selaras dengan pemesanan produk terkurasi untuk mitra ritel dan B2C.',
  },
  {
    id: 'domestic-intl',
    step: '08',
    code: 'DOMESTIC + INTERNATIONAL',
    title: 'Archipelago Reach & Cross-Border Export',
    titleId: 'Distribusi Nusantara & Ekspor Lintas Batas',
    summary: 'Supporting domestic Indonesian inter-island supply alongside EXW, FOB, and CIF international container execution.',
    summaryId: 'Mendukung pasokan antarpulau domestik sekaligus eksekusi kontainer ekspor EXW, FOB, dan CIF internasional.',
  },
];

export const ECOSYSTEM_PILLARS: EcosystemPillar[] = [
  {
    id: 'source',
    code: '01',
    title: 'SOURCE',
    titleId: 'PENGADAAN SUMBER (SOURCE)',
    headline: 'Direct Regional Origin Alignment',
    headlineId: 'Penyelarasan Langsung Sumber Daerah',
    description:
      'Partnering with vetted cooperatives and regional processors across Java and Sulawesi to establish harvest traceability and stable monthly capacity.',
    descriptionId:
      'Bermitra dengan koperasi dan pengolah terverifikasi di Jawa dan Sulawesi untuk membangun keterlacakan panen serta kapasitas pasokan stabil.',
    checkpoints: ['On-site cooperative & kiln verification', 'Seasonal capacity & buffer mapping', 'Confidential supplier cost separation'],
    checkpointsId: ['Verifikasi lokasi koperasi & pabrik', 'Pemetaan kapasitas panen musiman', 'Pemisahan rahasia biaya modal pemasok'],
  },
  {
    id: 'standard',
    code: '02',
    title: 'STANDARD',
    titleId: 'STANDARISASI MUTU (STANDARD)',
    headline: 'Measurable Lot Calibration',
    headlineId: 'Kalibrasi Lot Terukur',
    description:
      'Inspecting moisture ceiling, mesh granulation, free fatty acid, ash ratio, and clean packaging integrity before commercial release.',
    descriptionId:
      'Menguji batas kadar air, ukuran mesh, kadar asam lemak bebas, rasio abu, dan integritas kemasan sebelum lot dirilis.',
    checkpoints: ['Retained physical counter-samples', 'Batch COA & moisture probing', 'Honest pending vs verified certification flags'],
    checkpointsId: ['Penyimpanan sampel pembanding fisik', 'COA per batch & uji kadar air multi-karung', 'Status transparan proses terverifikasi vs pending'],
  },
  {
    id: 'connect',
    code: '03',
    title: 'CONNECT',
    titleId: 'KONEKSI KOMERSIAL (CONNECT)',
    headline: 'Deterministic Costing & Human Sign-Off',
    headlineId: 'Kalkulasi Biaya & Persetujuan Manusia',
    description:
      'Translating buyer specifications into transparent EXW, FOB, and CIF commercial structures governed by explicit executive approvals.',
    descriptionId:
      'Menerjemahkan kebutuhan pembeli ke penawaran EXW, FOB, dan CIF yang terhitung deterministik dengan persetujuan manusia wajib.',
    checkpoints: ['Deterministic EXW / FOB / CIF margin rules', 'Provisional HS code compliance checks', 'Multi-language trade coordination'],
    checkpointsId: ['Aturan margin EXW / FOB / CIF deterministik', 'Pengecekan awal kode HS & regulasi tujuan', 'Koordinasi dagang multibahasa'],
  },
  {
    id: 'deliver',
    code: '04',
    title: 'DELIVER',
    titleId: 'EKSEKUSI PENGIRIMAN (DELIVER)',
    headline: 'Accountable Domestic & Maritime Execution',
    headlineId: 'Eksekusi Domestik & Maritim Akuntabel',
    description:
      'Orchestrating export documentation, container loading supervision, and post-arrival replenishment continuity.',
    descriptionId:
      'Menyelaraskan dokumen ekspor, pengawasan pemuatan kontainer, serta keberlanjutan pengisian ulang pasca-tiba.',
    checkpoints: ['Phytosanitary, COO & MSDS readiness', 'Container stuffing & seal audit trail', 'Repeatable contract replenishment'],
    checkpointsId: ['Kesiapan dokumen Fitosanitari, COO & MSDS', 'Jejak audit pemuatan & segel kontainer', 'Siklus pengisian ulang kontrak berkelanjutan'],
  },
];

export const QUALITY_DIMENSIONS: QualityDimension[] = [
  {
    key: 'grade',
    label: 'Grade',
    labelId: 'Tingkatan Mutu (Grade)',
    metricFocus: 'SNI Grade 1 / Specialty vs Industrial Milling',
    metricFocusId: 'SNI Grade 1 / Spesialti vs Grade Industri',
    verificationNote: 'Matched strictly to buyer end-use specification.',
    verificationNoteId: 'Disesuaikan tepat dengan standar aplikasi akhir pembeli.',
  },
  {
    key: 'size',
    label: 'Size & Mesh',
    labelId: 'Ukuran & Mesh',
    metricFocus: 'Screen 16/18 Beans · 14–18 Sugar Mesh',
    metricFocusId: 'Screen 16/18 Kopi · Mesh 14–18 Gula Kelapa',
    verificationNote: 'Multi-stage brass sieve & magnetic trap separation.',
    verificationNoteId: 'Ayakan bertingkat dan pemisah magnetik logam.',
  },
  {
    key: 'purity',
    label: 'Purity',
    labelId: 'Kemurnian (Purity)',
    metricFocus: 'Unrefined Cold-Pressed · Fixed Carbon ≥ 80%',
    metricFocusId: 'Murni Cold-Pressed · Fixed Carbon ≥ 80%',
    verificationNote: 'Zero bleaching agents, fillers, or adulterants.',
    verificationNoteId: 'Tanpa pemutih, bahan pengisi, atau campuran asing.',
  },
  {
    key: 'moisture',
    label: 'Moisture',
    labelId: 'Kadar Air (Moisture)',
    metricFocus: '≤12.5% Coffee · ≤2.0% Sugar · ≤0.1% VCO',
    metricFocusId: '≤12.5% Kopi · ≤2.0% Gula · ≤0.1% VCO',
    verificationNote: 'Verified prior to hermetic liner & container sealing.',
    verificationNoteId: 'Diukur sebelum penyegelan liner kedap udara dan kontainer.',
  },
  {
    key: 'dimensions',
    label: 'Dimensions & Shape',
    labelId: 'Dimensi & Bentuk',
    metricFocus: '25/26mm Cube Briquettes · Uniform Granule',
    metricFocusId: 'Kubus Briket 25/26mm · Granula Seragam',
    verificationNote: 'Drop-tested structural density for transit durability.',
    verificationNoteId: 'Uji ketahanan jatuh untuk keutuhan selama pengiriman laut.',
  },
  {
    key: 'packaging',
    label: 'Packaging',
    labelId: 'Kemasan Standar Ekspor',
    metricFocus: 'GrainPro Jute · Multi-Wall Kraft · 1,000L IBC',
    metricFocusId: 'Karung Jute GrainPro · Kraft Multi-Lapis · IBC 1.000L',
    verificationNote: 'Moisture-barrier liners and palletization on request.',
    verificationNoteId: 'Lapisan pelindung kelembapan dan paletisasi sesuai permintaan.',
  },
  {
    key: 'documentation',
    label: 'Quality Documentation',
    labelId: 'Dokumentasi Kualitas',
    metricFocus: 'Batch COA · COO · Phytosanitary · SHT/MSDS',
    metricFocusId: 'COA Batch · COO · Fitosanitari · SHT/MSDS',
    verificationNote: 'Pending vs verified accreditation flagged openly.',
    verificationNoteId: 'Status terverifikasi maupun pending dicantumkan secara terbuka.',
  },
  {
    key: 'inspection',
    label: 'Inspection Requirements',
    labelId: 'Protokol Inspeksi',
    metricFocus: 'Multi-bag Probing · Retained Counter-Sample',
    metricFocusId: 'Sampling Multi-Karung · Sampel Pembanding Tersimpan',
    verificationNote: 'Supports pre-shipment buyer or third-party inspection.',
    verificationNoteId: 'Mendukung inspeksi pra-pengapalan pembeli maupun pihak ketiga.',
  },
  {
    key: 'consistency',
    label: 'Product Consistency',
    labelId: 'Konsistensi Antar-Lot',
    metricFocus: 'Batch-to-Batch Sensory & Lab Alignment',
    metricFocusId: 'Keseragaman Hasil Lab & Profil Sensori Antar-Batch',
    verificationNote: 'Audit-linked records protect repeat shipment parity.',
    verificationNoteId: 'Catatan terhubung audit menjaga keseragaman pengiriman berulang.',
  },
];

export const SPECIMEN_DEFINITIONS: SpecimenDefinition[] = [
  {
    id: 'muria-coffee',
    name: 'Muria Volcanic Green Coffee',
    nameId: 'Kopi Hijau Vulkanik Gunung Muria',
    gradeLabel: 'SNI Grade 1 · Screen 16/18',
    primaryColorHex: 0x4b3526,
    accentColorHex: 0xc5a25d,
    geometryStyle: 'coffee_bean',
    layers: [
      { param: 'Moisture Ceiling', value: '≤ 12.5%', note: 'Calibrated grain moisture meter across 10% sample probe.' },
      { param: 'Defect Tolerance', value: 'Max 11 (SNI Grade 1)', note: 'Hand-sorted table & color inspection.' },
      { param: 'Packaging Format', value: '60 kg GrainPro Jute', note: 'Hermetic barrier preserving green bean water activity.' },
    ],
  },
  {
    id: 'coconut-sugar',
    name: 'Organic Coconut Blossom Sugar',
    nameId: 'Gula Kelapa Organik',
    gradeLabel: '14–18 Mesh · Moisture ≤ 2.0%',
    primaryColorHex: 0xb67d3b,
    accentColorHex: 0xdac088,
    geometryStyle: 'sugar_crystals',
    layers: [
      { param: 'Moisture Ceiling', value: '≤ 2.0%', note: 'Prevents caking during humid maritime transit.' },
      { param: 'Mesh Granulation', value: '14–16 / 16–18 Mesh', note: 'Magnetic trap + multi-deck food-grade sieve.' },
      { param: 'Packaging Format', value: '25 kg Multi-Wall Kraft', note: 'Inner moisture-proof PE liner sealed at origin.' },
    ],
  },
  {
    id: 'virgin-coconut-oil',
    name: 'Cold-Pressed Virgin Coconut Oil',
    nameId: 'Virgin Coconut Oil (Cold-Pressed)',
    gradeLabel: 'SNI 7381:2022 · Lauric 47%–53%',
    primaryColorHex: 0xe9e4d7,
    accentColorHex: 0xc5a25d,
    geometryStyle: 'vco_vessel',
    layers: [
      { param: 'Free Fatty Acid', value: '≤ 0.15% (as Lauric)', note: 'Verified via batch laboratory titration COA.' },
      { param: 'Moisture & Volatiles', value: '≤ 0.10%', note: 'Centrifugal separation without heat bleaching.' },
      { param: 'Packaging Format', value: '1,000L IBC / 200L Drum', note: 'Food-grade sealed vessels ready for pallet stuffing.' },
    ],
  },
  {
    id: 'charcoal-briquette',
    name: 'Coconut Shell Charcoal Briquette',
    nameId: 'Briket Arang Tempurung Kelapa',
    gradeLabel: 'Fixed Carbon ≥ 80% · Ash ≤ 2.2%',
    primaryColorHex: 0x262629,
    accentColorHex: 0x6b1d2f,
    geometryStyle: 'briquette_cube',
    layers: [
      { param: 'Ash Content', value: '≤ 2.2% (White Ash)', note: '100% coconut shell with natural tapioca binder.' },
      { param: 'Calorific Output', value: '≥ 7,200 kcal/kg', note: 'Drop-tested 25/26mm cube structural density.' },
      { param: 'Safety Dossier', value: 'SHT & MSDS Tested', note: 'Self-heating test & documentation verified prior to booking.' },
    ],
  },
  {
    id: 'copra',
    name: 'Export White Copra',
    nameId: 'Kopra Putih Standar Ekspor',
    gradeLabel: 'Edible White · Oil ≥ 63%–65%',
    primaryColorHex: 0xded6c4,
    accentColorHex: 0x7c5a3c,
    geometryStyle: 'copra_shell',
    layers: [
      { param: 'Moisture Ceiling', value: '≤ 5%–6%', note: 'Solar-tunnel & indirect hot-air kiln drying.' },
      { param: 'Mold & Aflatoxin', value: 'Zero Visible Mold', note: 'Clean white kernel free from direct smoke taint.' },
      { param: 'Container Stowage', value: '12–13 MT (20ft) / 26 MT (40ft HC)', note: 'Ventilated PP/Jute sack loading protocol.' },
    ],
  },
];

export const BUYER_JOURNEY_STAGES: BuyerJourneyStage[] = [
  {
    step: '01',
    code: 'DISCOVER',
    title: 'Discover',
    titleId: 'Eksplorasi',
    summary: 'Review Indonesian commodity portfolios, origins, and baseline specifications.',
    summaryId: 'Tinjau portofolio komoditas Indonesia, daerah asal, dan spesifikasi dasar.',
    channelScope: 'B2B & B2C',
  },
  {
    step: '02',
    code: 'INQUIRY',
    title: 'Inquiry',
    titleId: 'Permintaan Awal',
    summary: 'Submit target product, volume, Incoterm, or wholesale SKU interest.',
    summaryId: 'Kirimkan target produk, volume, Incoterm, atau minat grosir/ritel.',
    channelScope: 'B2B & B2C',
  },
  {
    step: '03',
    code: 'SPECIFICATION',
    title: 'Specification',
    titleId: 'Validasi Spesifikasi',
    summary: 'Align moisture ceilings, mesh, packaging formats, and destination rules.',
    summaryId: 'Selaraskan kadar air, mesh, format kemasan, dan regulasi tujuan.',
    channelScope: 'B2B Focus',
  },
  {
    step: '04',
    code: 'QUOTATION',
    title: 'Quotation',
    titleId: 'Penawaran Resmi',
    summary: 'Deterministic EXW / FOB / CIF costing reviewed and signed off by humans.',
    summaryId: 'Kalkulasi EXW / FOB / CIF deterministik yang ditinjau dan disetujui manusia.',
    channelScope: 'B2B Focus',
  },
  {
    step: '05',
    code: 'EVALUATION',
    title: 'Evaluation',
    titleId: 'Uji Sampel',
    summary: 'Physical counter-sample dispatch and lab COA comparison before contract.',
    summaryId: 'Pengiriman sampel fisik pembanding dan verifikasi COA lab pra-kontrak.',
    channelScope: 'B2B Focus',
  },
  {
    step: '06',
    code: 'ORDER',
    title: 'Order',
    titleId: 'Konfirmasi Pesanan',
    summary: 'Lot allocation locked with supplier capacity and packaging preparation.',
    summaryId: 'Alokasi lot dikunci bersama kapasitas pemasok dan kesiapan kemasan.',
    channelScope: 'B2B & B2C',
  },
  {
    step: '07',
    code: 'FULFILLMENT',
    title: 'Fulfillment',
    titleId: 'Pemenuhan & Pengiriman',
    summary: 'QC inspection, export dossier compilation, stuffing supervision, and dispatch.',
    summaryId: 'Inspeksi QC, kelengkapan dokumen ekspor, supervisi stuffing, dan pengiriman.',
    channelScope: 'B2B & B2C',
  },
  {
    step: '08',
    code: 'REPEAT PARTNERSHIP',
    title: 'Repeat Partnership',
    titleId: 'Kemitraan Berkelanjutan',
    summary: 'Scheduled seasonal replenishment and multi-commodity expansion.',
    summaryId: 'Pengisian ulang musiman terjadwal serta perluasan lini multi-komoditas.',
    channelScope: 'Continuity',
  },
];

export const TRUST_PRINCIPLES: TrustPrinciple[] = [
  {
    num: '01',
    code: 'TRANSPARENCY',
    title: 'Transparency',
    titleId: 'Transparansi',
    statement: 'Verified batch criteria and pending certifications are never blurred together.',
    statementId: 'Kriteria batch terverifikasi dan sertifikasi yang masih diproses tidak pernah dicampuradukkan.',
  },
  {
    num: '02',
    code: 'CONSISTENCY',
    title: 'Consistency',
    titleId: 'Konsistensi',
    statement: 'Retained counter-samples and standardized grading calibrate repeat shipments.',
    statementId: 'Sampel pembanding tersimpan dan grading terstandar menjaga konsistensi pengiriman berulang.',
  },
  {
    num: '03',
    code: 'ACCOUNTABILITY',
    title: 'Accountability',
    titleId: 'Akuntabilitas',
    statement: 'Every price approval, HS decision, and shipment release requires human sign-off.',
    statementId: 'Setiap persetujuan harga, kode HS, dan rilis pengapalan mewajibkan pengesahan manusia.',
  },
  {
    num: '04',
    code: 'DOCUMENTATION',
    title: 'Documentation',
    titleId: 'Kelengkapan Dokumen',
    statement: 'COA, phytosanitary, COO, and hazardous checks travel with a clear audit trail.',
    statementId: 'COA, fitosanitari, COO, dan dokumen keselamatan mengikuti jejak audit yang jelas.',
  },
  {
    num: '05',
    code: 'PARTNERSHIP',
    title: 'Partnership',
    titleId: 'Kemitraan Jangka Panjang',
    statement: 'Built for enduring commercial trust between Indonesian growers and global buyers.',
    statementId: 'Dibangun untuk kepercayaan komersial jangka panjang antara produsen Indonesia dan pembeli global.',
  },
];

export const STRATEGIC_ROADMAP: RoadmapPhase[] = [
  {
    phase: 'PHASE A',
    title: 'Foundation',
    titleId: 'Fondasi Ekosistem',
    focus: 'Core brand architecture, verified regional origins, and deterministic costing governance.',
    focusId: 'Arsitektur merek induk, kurasi sumber daerah terverifikasi, dan tata kelola biaya deterministik.',
    deliverables: ['PT. TUNAS BERTUMBUH GROUP trade structure', '5 core agricultural & industrial commodity pillars', 'Zero-SQL operational & audit rules'],
    deliverablesId: ['Struktur dagang PT. TUNAS BERTUMBUH GROUP', '5 pilar komoditas pertanian & industri inti', 'Aturan operasional & audit Zero-SQL'],
  },
  {
    phase: 'PHASE B',
    title: 'Validation',
    titleId: 'Validasi Spesifikasi & Rute',
    focus: 'Sample testing loops, supplier onboarding audits, and domestic + initial export dispatches.',
    focusId: 'Siklus uji sampel, audit pemasok, dan pengiriman domestik maupun ekspor awal.',
    deliverables: ['Physical retained sample protocols', 'Pre-shipment COA & SHT verification', 'Verified vs provisional supplier tiers'],
    deliverablesId: ['Protokol sampel pembanding fisik', 'Verifikasi COA & SHT pra-pengapalan', 'Pemeringkatan pemasok terverifikasi'],
  },
  {
    phase: 'PHASE C',
    title: 'Market Development',
    titleId: 'Pengembangan Pasar',
    focus: 'Expanding B2B industrial accounts alongside curated B2C wholesale product lines.',
    focusId: 'Perluasan akun industri B2B bersanding dengan lini grosir & ritel B2C terkurasi.',
    deliverables: ['Multi-commodity buyer RFQ desk', 'FMCG & packaged assortment integration', 'Cross-language buyer engagement'],
    deliverablesId: ['Meja RFQ pembeli multi-komoditas', 'Integrasi lini FMCG & kemasan siap edar', 'Komunikasi pembeli lintas bahasa'],
  },
  {
    phase: 'PHASE D',
    title: 'Digital Integration',
    titleId: 'Integrasi Digital Terkendali',
    focus: 'Connecting public product discovery with authenticated Zero-SQL spreadsheets and Drive archives.',
    focusId: 'Menghubungkan etalase publik dengan spreadsheet Zero-SQL dan arsip dokumen Drive terautentikasi.',
    deliverables: ['Role-based operational workspace', 'Offline-resilient IndexedDB RFQ drafts', 'Human-in-the-loop AI research assistants'],
    deliverablesId: ['Ruang kerja operasional berbasis peran', 'Draf RFQ tahan offline via IndexedDB', 'Asisten riset AI dengan persetujuan manusia'],
  },
  {
    phase: 'PHASE E',
    title: 'Expansion',
    titleId: 'Ekspansi Terukur',
    focus: 'Broadening archipelago sourcing regions, spices, and sustainable derivative lines.',
    focusId: 'Perluasan wilayah sumber Nusantara, rempah-rempah, dan turunan berkelanjutan.',
    deliverables: ['Spices & eastern Indonesia botanical hubs', 'Cross-border recurring contract cadence', 'Modular multi-division trade scaling'],
    deliverablesId: ['Sentra rempah & hasil bumi Indonesia Timur', 'Kontrak pengadaan lintas batas berulang', 'Skalabilitas lintas divisi secara modular'],
  },
];

export const NETWORK_CORRIDORS: NetworkCorridorNode[] = [
  // International Export Corridors
  {
    id: 'net-rotterdam',
    scope: 'international',
    originName: 'Semarang (Tanjung Emas)',
    originCode: 'IDSRG',
    destName: 'Rotterdam',
    destCode: 'NLRTM',
    originLatLon: [-6.96, 110.42],
    destLatLon: [51.92, 4.48],
    cargoFocus: 'Muria Specialty Coffee · Cold-Pressed VCO',
    incoterms: 'FOB / CIF',
  },
  {
    id: 'net-dubai',
    scope: 'international',
    originName: 'Surabaya (Tanjung Perak)',
    originCode: 'IDSUB',
    destName: 'Jebel Ali (Dubai)',
    destCode: 'AEDXB',
    originLatLon: [-7.21, 112.73],
    destLatLon: [25.01, 55.06],
    cargoFocus: 'Coconut Shell Briquettes · Green & Roasted Coffee',
    incoterms: 'FOB / CIF',
  },
  {
    id: 'net-tokyo',
    scope: 'international',
    originName: 'Semarang / Java',
    originCode: 'IDSRG',
    destName: 'Tokyo / Yokohama',
    destCode: 'JPYOK',
    originLatLon: [-6.96, 110.42],
    destLatLon: [35.44, 139.64],
    cargoFocus: 'Organic Coconut Sugar · Food-Grade VCO',
    incoterms: 'EXW / FOB / CIF',
  },
  {
    id: 'net-newyork',
    scope: 'international',
    originName: 'Bitung / North Sulawesi',
    originCode: 'IDBIT',
    destName: 'US East Coast',
    destCode: 'USNYC',
    originLatLon: [1.44, 125.19],
    destLatLon: [40.71, -74.0],
    cargoFocus: 'Organic Coconut Sugar · Lauric VCO IBC',
    incoterms: 'FOB / CIF',
  },
  {
    id: 'net-singapore',
    scope: 'international',
    originName: 'Jakarta (Tanjung Priok)',
    originCode: 'IDJKT',
    destName: 'Singapore',
    destCode: 'SGSIN',
    originLatLon: [-6.1, 106.88],
    destLatLon: [1.29, 103.85],
    cargoFocus: 'Multi-Commodity LCL · Packaged FMCG',
    incoterms: 'EXW / FOB / CIF',
  },
  // Domestic Archipelago Corridors
  {
    id: 'dom-jakarta',
    scope: 'domestic',
    originName: 'Kudus / Semarang Hub',
    originCode: 'IDSRG',
    destName: 'Jakarta & Greater Jabodetabek',
    destCode: 'IDJKT',
    originLatLon: [-6.96, 110.42],
    destLatLon: [-6.2, 106.84],
    cargoFocus: 'Roastery Green Beans · Coconut Sugar · FMCG Wholesale',
    incoterms: 'EXW / Domestic Freight',
  },
  {
    id: 'dom-surabaya',
    scope: 'domestic',
    originName: 'Banyumas / Central Java',
    originCode: 'IDSRG',
    destName: 'Surabaya Industrial & Port Consolidation',
    destCode: 'IDSUB',
    originLatLon: [-7.43, 109.24],
    destLatLon: [-7.25, 112.75],
    cargoFocus: 'Bulk Sweeteners · Industrial Briquette Consolidation',
    incoterms: 'EXW / Inter-Province',
  },
  {
    id: 'dom-makassar-java',
    scope: 'domestic',
    originName: 'Bitung & Makassar',
    originCode: 'IDMAK',
    destName: 'Java Processing & Packing Hubs',
    destCode: 'IDSUB',
    originLatLon: [-5.14, 119.43],
    destLatLon: [-7.21, 112.73],
    cargoFocus: 'White Milling Copra · Crude & Cold-Pressed VCO',
    incoterms: 'Inter-Island Sea Container',
  },
  {
    id: 'dom-bali',
    scope: 'domestic',
    originName: 'Java & Sulawesi Origins',
    originCode: 'IDSUB',
    destName: 'Bali & Hospitality Distribution',
    destCode: 'IDDPS',
    originLatLon: [-7.25, 112.75],
    destLatLon: [-8.65, 115.22],
    cargoFocus: 'Hospitality Coffee · Natural Sweeteners · Packaged Goods',
    incoterms: 'Direct B2B / B2C Dispatch',
  },
];

export const CHAPTER_IMAGES = {
  openingFallback: EDITORIAL_IMAGES.maritimePort,
  originHarvest: EDITORIAL_IMAGES.originHarvest,
  qualityLab: EDITORIAL_IMAGES.qualityLab,
  rawMaterials: EDITORIAL_IMAGES.rawMaterials,
};

export function isIndonesianLocale(baseCode: BaseLanguageCode): boolean {
  return baseCode === 'id';
}
