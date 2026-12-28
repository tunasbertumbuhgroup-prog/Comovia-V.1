import type * as THREE from 'three';

export type WebildDisplayMode = 'scroll_sync' | 'free_orbit' | 'editorial_2d';

export interface WebildCameraPose {
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  globeRotY: number;
  globeRotX: number;
  globeScale: number;
  specimenOpacity: number;
  specimenScale: number;
  corridorOpacity: number;
  focalNameEn: string;
  focalNameId: string;
  coordinates: string;
}

export interface WebildStageInfo {
  index: number;
  id: string;
  code: string;
  titleEn: string;
  titleId: string;
  subtitleEn: string;
  subtitleId: string;
  scrollRange: [number, number];
  pose: WebildCameraPose;
}

export const WEBILD_STAGES: WebildStageInfo[] = [
  {
    index: 1,
    id: 'stage-global',
    code: '01 / GLOBAL',
    titleEn: 'Global Presence & Planetary Origin',
    titleId: 'Kehadiran Global & Asal Muasal Kepulauan',
    subtitleEn: 'Indonesian Natural Riches Connected to World Markets',
    subtitleId: 'Kekayaan Alam Nusantara Terhubung ke Pasar Dunia',
    scrollRange: [0.0, 0.20],
    pose: {
      cameraPos: [0.0, 0.35, 7.8],
      cameraTarget: [0.0, 0.0, 0.0],
      globeRotY: -3.45,
      globeRotX: 0.14,
      globeScale: 1.0,
      specimenOpacity: 0.0,
      specimenScale: 0.2,
      corridorOpacity: 0.25,
      focalNameEn: 'Planetary Overview',
      focalNameId: 'Tinjauan Global Bumi',
      coordinates: 'Equatorial Orbit · Alt 7,800 km',
    },
  },
  {
    index: 2,
    id: 'stage-archipelago',
    code: '02 / ORIGIN',
    titleEn: 'Archipelago Origin & Agro-Forestry Hubs',
    titleId: 'Asal Usul Nusantara & Sentra Agro-Kehutanan',
    subtitleEn: 'Direct Sourcing from Mount Muria, Banyumas & Minahasa',
    subtitleId: 'Pengadaan Langsung dari Gunung Muria, Banyumas & Minahasa',
    scrollRange: [0.20, 0.40],
    pose: {
      cameraPos: [0.65, -0.15, 3.8],
      cameraTarget: [0.35, -0.1, 0.0],
      globeRotY: -3.85,
      globeRotX: 0.22,
      globeScale: 1.05,
      specimenOpacity: 0.1,
      specimenScale: 0.4,
      corridorOpacity: 0.5,
      focalNameEn: 'Indonesia Archipelago Hubs',
      focalNameId: 'Sentra Kepulauan Indonesia',
      coordinates: 'Lat 6°58′ S · Lon 110°25′ E (Java / Sulawesi)',
    },
  },
  {
    index: 3,
    id: 'stage-specimen',
    code: '03 / QUALITY',
    titleEn: 'Commodity Inspection & Quality Standard',
    titleId: 'Inspeksi Komoditas & Standar Mutu Terukur',
    subtitleEn: 'Tactile Calibration: Moisture, Sieve & Chemical Tolerances',
    subtitleId: 'Kalibrasi Taktil: Kadar Air, Ayakan & Toleransi Senyawa',
    scrollRange: [0.40, 0.60],
    pose: {
      cameraPos: [1.85, 0.3, 4.4],
      cameraTarget: [0.9, 0.05, 0.0],
      globeRotY: -4.3,
      globeRotX: 0.08,
      globeScale: 0.75,
      specimenOpacity: 1.0,
      specimenScale: 1.0,
      corridorOpacity: 0.15,
      focalNameEn: 'Tactile Physical Specimen',
      focalNameId: 'Spesimen Fisik Taktil',
      coordinates: 'Laboratory Stage · Studio Rim Lighting',
    },
  },
  {
    index: 4,
    id: 'stage-corridors',
    code: '04 / LOGISTICS',
    titleEn: 'Supply Chain & International Corridors',
    titleId: 'Rantai Pasok & Koridor Maritim Internasional',
    subtitleEn: 'Radiating Container Routing: Europe, Middle East & East Asia',
    subtitleId: 'Rute Kontainer: Eropa, Timur Tengah & Asia Timur',
    scrollRange: [0.60, 0.80],
    pose: {
      cameraPos: [-1.6, 2.3, 6.4],
      cameraTarget: [0.0, -0.15, 0.0],
      globeRotY: -4.8,
      globeRotX: 0.32,
      globeScale: 0.95,
      specimenOpacity: 0.0,
      specimenScale: 0.3,
      corridorOpacity: 1.0,
      focalNameEn: 'Maritime Trade Corridors',
      focalNameId: 'Koridor Perdagangan Maritim',
      coordinates: 'Global Container Arcs · Tanjung Emas / Bitung',
    },
  },
  {
    index: 5,
    id: 'stage-reveal',
    code: '05 / COMMERCIAL',
    titleEn: 'Product Reveal & Global Opportunities',
    titleId: 'Showcase Produk & Peluang Kerjasama Global',
    subtitleEn: 'Direct Institutional RFQ Desk & AI Concierge',
    subtitleId: 'Meja RFQ Institusional & AI Concierge Terverifikasi',
    scrollRange: [0.80, 1.00],
    pose: {
      cameraPos: [1.4, 0.45, 6.9],
      cameraTarget: [-0.35, 0.0, 0.0],
      globeRotY: -5.4,
      globeRotX: 0.16,
      globeScale: 0.92,
      specimenOpacity: 0.65,
      specimenScale: 0.85,
      corridorOpacity: 0.45,
      focalNameEn: 'Commercial Reveal & RFQ Desk',
      focalNameId: 'Showcase Komersial & Meja RFQ',
      coordinates: 'Enterprise Conversion Portal · PT. TBG',
    },
  },
];

export function interpolatePose(
  progress: number,
  out: {
    cameraPos: [number, number, number];
    cameraTarget: [number, number, number];
    globeRotY: number;
    globeRotX: number;
    globeScale: number;
    specimenOpacity: number;
    specimenScale: number;
    corridorOpacity: number;
    currentStage: WebildStageInfo;
  }
): void {
  const clamped = Math.max(0, Math.min(1, progress));
  let fromStage = WEBILD_STAGES[0];
  let toStage = WEBILD_STAGES[WEBILD_STAGES.length - 1];
  let localT = 0;

  for (let i = 0; i < WEBILD_STAGES.length; i++) {
    const s = WEBILD_STAGES[i];
    if (clamped >= s.scrollRange[0] && clamped <= s.scrollRange[1]) {
      fromStage = s;
      toStage = WEBILD_STAGES[Math.min(i + 1, WEBILD_STAGES.length - 1)];
      const span = s.scrollRange[1] - s.scrollRange[0];
      localT = span > 0 ? (clamped - s.scrollRange[0]) / span : 0;
      break;
    }
  }

  // Smooth Hermite blend
  const smoothT = localT * localT * (3 - 2 * localT);
  const pA = fromStage.pose;
  const pB = toStage.pose;

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  out.cameraPos = [
    lerp(pA.cameraPos[0], pB.cameraPos[0], smoothT),
    lerp(pA.cameraPos[1], pB.cameraPos[1], smoothT),
    lerp(pA.cameraPos[2], pB.cameraPos[2], smoothT),
  ];

  out.cameraTarget = [
    lerp(pA.cameraTarget[0], pB.cameraTarget[0], smoothT),
    lerp(pA.cameraTarget[1], pB.cameraTarget[1], smoothT),
    lerp(pA.cameraTarget[2], pB.cameraTarget[2], smoothT),
  ];

  out.globeRotY = lerp(pA.globeRotY, pB.globeRotY, smoothT);
  out.globeRotX = lerp(pA.globeRotX, pB.globeRotX, smoothT);
  out.globeScale = lerp(pA.globeScale, pB.globeScale, smoothT);
  out.specimenOpacity = lerp(pA.specimenOpacity, pB.specimenOpacity, smoothT);
  out.specimenScale = lerp(pA.specimenScale, pB.specimenScale, smoothT);
  out.corridorOpacity = lerp(pA.corridorOpacity, pB.corridorOpacity, smoothT);
  out.currentStage = fromStage;
}
