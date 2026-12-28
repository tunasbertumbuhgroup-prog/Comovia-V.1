import type { CommodityCategory, MarketDivision } from '../types/domain';

export const EDITORIAL_IMAGES = {
  originHarvest: '/src/assets/images/editorial_origin_harvest_1798331731985.jpg',
  qualityLab: '/src/assets/images/editorial_quality_lab_1798331730627.jpg',
  rawMaterials: '/src/assets/images/editorial_raw_materials_1798331732665.jpg',
  maritimePort: '/src/assets/images/corporate_maritime_trade_1798258177514.jpg',
  muriaCoffee: '/src/assets/images/commodity_muria_coffee_1798258176407.jpg',
  coconutSugar: '/src/assets/images/commodity_coconut_sugar_1798258176442.jpg',
  virginCoconutOil: '/src/assets/images/commodity_vco_oil_1798258177826.jpg',
} as const;

export interface EcosystemCardData {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  modeLabel: '3D View' | '360° Showcase' | 'Supply Chain';
  imageUrl: string;
  targetDivision: 'all' | MarketDivision;
  targetCategory?: 'all' | CommodityCategory;
  highlights: string[];
}

export const ECOSYSTEM_DOMAINS: EcosystemCardData[] = [
  {
    id: 'agricultural-commodities',
    index: '01',
    title: 'Agricultural Commodities',
    subtitle: 'Volcanic Arabica & Fine Robusta · Palm Blossom Sugar',
    description:
      'Traceable estate and smallholder harvests from Central Java highlands, graded by screen size, moisture equilibrium, and clean cup profile.',
    modeLabel: '3D View',
    imageUrl: EDITORIAL_IMAGES.muriaCoffee,
    targetDivision: 'commodities',
    targetCategory: 'coffee',
    highlights: ['Mount Muria (600–1,400 MASL)', 'SNI Grade 1 Calibration', 'Tanjung Emas Dispatch'],
  },
  {
    id: 'food-products',
    index: '02',
    title: 'Food Products',
    subtitle: 'Cold-Pressed Oils · Packaged Retail & B2B Ingredients',
    description:
      'Unrefined virgin coconut oil, natural organic sweeteners, and packaged consumer lines vetted for shelf stability and export documentation.',
    modeLabel: '360° Showcase',
    imageUrl: EDITORIAL_IMAGES.coconutSugar,
    targetDivision: 'fmcg',
    highlights: ['Lauric C12:0 47%–53%', '14–18 Mesh Controlled', 'Retail & Industrial Bulk'],
  },
  {
    id: 'raw-materials',
    index: '03',
    title: 'Raw Materials',
    subtitle: 'Export White Copra · Carbonized Coconut Shell Briquettes',
    description:
      'High-calorific industrial carbon briquettes and solar-tunnel dried milling copra engineered for consistent moisture and ash tolerances.',
    modeLabel: 'Supply Chain',
    imageUrl: EDITORIAL_IMAGES.rawMaterials,
    targetDivision: 'commodities',
    targetCategory: 'industrial',
    highlights: ['Fixed Carbon Min 80%', 'White Ash Max 2.2%', 'FCL / Bulk Scheduling'],
  },
];

export interface SupplyCorridorStep {
  id: string;
  corridorName: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  regionLabel: string;
  commodities: string;
  incoterms: string;
  inspectionFocus: string;
  svgStart: [number, number];
  svgEnd: [number, number];
}

export const SUPPLY_CORRIDORS: SupplyCorridorStep[] = [
  {
    id: 'rotterdam',
    corridorName: 'Central Java → Western Europe',
    originCity: 'Semarang / Muria',
    originCode: 'IDSRG',
    destinationCity: 'Rotterdam',
    destinationCode: 'NLRTM',
    regionLabel: 'European Entry Hub',
    commodities: 'Muria Specialty Coffee · Virgin Coconut Oil',
    incoterms: 'FOB Semarang / CIF Rotterdam',
    inspectionFocus: 'Moisture <= 12.5%, GrainPro hermetic liner verification, phytosanitary & COO release.',
    svgStart: [740, 268],
    svgEnd: [470, 102],
  },
  {
    id: 'dubai',
    corridorName: 'Java Origin → Middle East',
    originCity: 'Semarang / Surabaya',
    originCode: 'IDSUB',
    destinationCity: 'Jebel Ali (Dubai)',
    destinationCode: 'AEDXB',
    regionLabel: 'GCC Distribution Gateway',
    commodities: 'Coconut Shell Briquettes · Roasted & Green Coffee',
    incoterms: 'FOB / CIF Jebel Ali',
    inspectionFocus: 'Drop-test density, self-heating test (SHT) & MSDS non-hazardous dossier verification.',
    svgStart: [748, 270],
    svgEnd: [604, 182],
  },
  {
    id: 'tokyo',
    corridorName: 'Kulon Progo → East Asia',
    originCity: 'Banyumas / Tanjung Emas',
    originCode: 'IDSRG',
    destinationCity: 'Tokyo / Yokohama',
    destinationCode: 'JPYOK',
    regionLabel: 'Northeast Asia Maritime Lane',
    commodities: 'Organic Coconut Sugar · Cold-Pressed VCO',
    incoterms: 'EXW / FOB / CIF Yokohama',
    inspectionFocus: '16–18 mesh magnetic metal-trap check, low moisture <= 2.0%, lab batch COA.',
    svgStart: [740, 268],
    svgEnd: [842, 138],
  },
  {
    id: 'newyork',
    corridorName: 'Sulawesi & Java → North America',
    originCity: 'Bitung / Semarang',
    originCode: 'IDBIT',
    destinationCity: 'New York / Savannah',
    destinationCode: 'USNYC',
    regionLabel: 'Trans-Oceanic Food Ingredient Lane',
    commodities: 'Organic Coconut Sugar · Lauric VCO IBC',
    incoterms: 'FOB / CIF US East Coast',
    inspectionFocus: 'FDA-ready manufacturer registration trace check (where required) & sealed sample retention.',
    svgStart: [776, 264],
    svgEnd: [238, 128],
  },
  {
    id: 'singapore',
    corridorName: 'Archipelago → ASEAN Transshipment',
    originCity: 'Surabaya / Jakarta',
    originCode: 'IDJKT',
    destinationCity: 'Singapore',
    destinationCode: 'SGSIN',
    regionLabel: 'Regional Consolidation Hub',
    commodities: 'FMCG Partner Lines · Multi-Commodity LCL',
    incoterms: 'EXW / FOB / CIF Singapore',
    inspectionFocus: 'Carton seal integrity, shelf-life batch coding, and bilateral export clearance.',
    svgStart: [734, 268],
    svgEnd: [724, 236],
  },
];

export interface WorkflowStage {
  step: string;
  label: string;
  title: string;
  summary: string;
  governanceNote: string;
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    step: '01',
    label: 'Source',
    title: 'Origin Verification',
    summary: 'Identify farmer cooperatives, processors, and certified producers capable of steady seasonal supply.',
    governanceNote: 'Site background & historical batch audit prior to onboarding.',
  },
  {
    step: '02',
    label: 'Assess',
    title: 'Laboratory & Spec Check',
    summary: 'Calibrate moisture, mesh granulation, FFA, ash ratio, and sensory cup attributes against buyer tolerances.',
    governanceNote: 'No lot advances without a physical retained counter-sample.',
  },
  {
    step: '03',
    label: 'Match',
    title: 'Commercial Alignment',
    summary: 'Structure deterministic EXW, FOB, or CIF quotations aligned to MOQ, packaging, and target delivery windows.',
    governanceNote: 'Pricing, margin bounds, and HS codes require explicit human sign-off.',
  },
  {
    step: '04',
    label: 'Coordinate',
    title: 'Documentation & Freight',
    summary: 'Orchestrate stuffing supervision, fumigation, phytosanitary clearance, Bill of Lading, and marine coverage.',
    governanceNote: 'Single audit-linked paper trail across every container.',
  },
  {
    step: '05',
    label: 'Deliver',
    title: 'Arrival & Continuity',
    summary: 'Track milestone handoffs through destination port release and establish repeatable replenishment cycles.',
    governanceNote: 'Post-arrival feedback closes the next harvest allocation loop.',
  },
];

export interface QualityStandardItem {
  code: string;
  title: string;
  verificationStatus: 'Verified Process' | 'Pending Certification';
  detail: string;
}

export const QUALITY_STANDARDS_LIST: QualityStandardItem[] = [
  {
    code: 'QS-01',
    title: 'Pre-Shipment Moisture & Mesh Calibration',
    verificationStatus: 'Verified Process',
    detail: 'Every outgoing coffee, sugar, copra, and charcoal batch is sampled across multi-bag probes prior to container sealing.',
  },
  {
    code: 'QS-02',
    title: 'SNI 7381:2022 & Halal Indonesia Lot Alignment',
    verificationStatus: 'Verified Process',
    detail: 'Production partners maintain domestic Halal certification and lab COA testing (FFA, peroxide value, lauric profile).',
  },
  {
    code: 'QS-03',
    title: 'Phytosanitary, COO & Maritime MSDS Dossiers',
    verificationStatus: 'Verified Process',
    detail: 'Standardized export packet prepared ahead of vessel cut-off, including SHT non-hazardous testing for briquettes.',
  },
  {
    code: 'QS-04',
    title: 'Destination Organic & ISO Audit Equivalencies',
    verificationStatus: 'Pending Certification',
    detail: 'Direct EU/USDA organic certificate transfers and ISO 22000 partner audits are marked pending buyer-specific dossier confirmation.',
  },
];
