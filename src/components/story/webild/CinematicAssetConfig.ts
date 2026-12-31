/**
 * COMOVIA Cinematic Story & Optional Realistic 3D Asset Registry
 * Aligns the 8 attached real photographic assets with the 8-Act Cinematic Journey
 * defined in COMOVIA Master Golden Excellent Plan (v1.0, 30 December 2026).
 */

export type CinemaScrimTone = 'obsidian' | 'burgundy-dark' | 'slate-dark' | 'maritime-deep';

export interface CinematicSceneStop {
  id: string;
  actCode: string;
  chapterIds: string[];
  /** Scroll fraction [start, end] across the full homepage document */
  scrollRange: [number, number];
  /** Local attachment asset served directly from /public/assets/aistudio/... */
  imageUrl: string;
  alt: string;
  objectPosition: string;
  /** Subtle ambient scrim tint to guarantee WCAG-readable inverted light text */
  scrimTone: CinemaScrimTone;
  /** Base opacity of the photograph beneath the atmospheric veil (0.35 - 0.72) */
  photoOpacity: number;
  /** Subtle zoom range for scroll-linked Ken Burns / 2.5D depth feel */
  scaleRange: [number, number];
  /** Vertical parallax shift in pixels across the scene's active window */
  parallaxYRange: [number, number];
  /** Short narration caption (optional, user-initiated only, default silent) */
  titleEn: string;
  titleId: string;
  narrationEn: string;
  narrationId: string;
}

export interface ExternalAssetSlot {
  id: 'hero-globe' | 'specimen-coffee' | 'port-splat';
  format: 'glb' | 'splat';
  label: string;
  /** Optional URL provided via env (never hardcoded/invented). Null means procedural/2.5D fallback. */
  url: string | null;
  status: 'not_configured' | 'staging';
  licenseNote: string;
}

const envMeta = (typeof import.meta !== 'undefined' && (import.meta as { env?: Record<string, string | undefined> }).env) || {};

export const OPTIONAL_REALISTIC_3D_ASSETS: ExternalAssetSlot[] = [
  {
    id: 'hero-globe',
    format: 'glb',
    label: 'Hero Planetary Globe (.glb)',
    url: envMeta.VITE_COMOVIA_HERO_GLB_URL || null,
    status: envMeta.VITE_COMOVIA_HERO_GLB_URL ? 'staging' : 'not_configured',
    licenseNote: 'Falls back to procedural dark-gold PBR WebGL globe when unconfigured.',
  },
  {
    id: 'specimen-coffee',
    format: 'glb',
    label: 'Commodity Specimen (.glb)',
    url: envMeta.VITE_COMOVIA_SPECIMEN_GLB_URL || null,
    status: envMeta.VITE_COMOVIA_SPECIMEN_GLB_URL ? 'staging' : 'not_configured',
    licenseNote: 'Falls back to calibrated PBR specimen geometry when unconfigured.',
  },
  {
    id: 'port-splat',
    format: 'splat',
    label: 'Maritime Terminal Capture (.splat)',
    url: envMeta.VITE_COMOVIA_PORT_SPLAT_URL || null,
    status: envMeta.VITE_COMOVIA_PORT_SPLAT_URL ? 'staging' : 'not_configured',
    licenseNote: 'Adapter slot ready for Gaussian Splat capture; currently served by 2.5D cinema parallax.',
  },
];

/**
 * 8 seamless full-bleed cinematic backdrops using the exact uploaded assets,
 * sequenced along the 8-Act COMOVIA scroll story timeline.
 */
export const CINEMATIC_SCENE_STOPS: CinematicSceneStop[] = [
  {
    id: 'act-00-arrival',
    actCode: 'ACT 00 · THE ARRIVAL',
    chapterIds: ['ch-01'],
    scrollRange: [0.0, 0.12],
    imageUrl: '/assets/aistudio/7742cbbfe0070484d1dd981ad54ab3a8_e80a0f02.jpg',
    alt: 'Earth horizon from orbit at dawn with illuminated coastal corridors',
    objectPosition: 'center 52%',
    scrimTone: 'obsidian',
    photoOpacity: 0.72,
    scaleRange: [1.04, 1.13],
    parallaxYRange: [0, -28],
    titleEn: 'The Arrival',
    titleId: 'Pembukaan',
    narrationEn:
      'Welcome to COMOVIA, a brand of PT. Tunas Bertumbuh Group. Connecting commodities, quality, and opportunities through meaningful partnerships.',
    narrationId:
      'Selamat datang di COMOVIA, merek dari PT. Tunas Bertumbuh Group. Menghubungkan komoditas, mutu, dan peluang perdagangan yang terukur.',
  },
  {
    id: 'act-01-origin',
    actCode: 'ACT 01 · THE ORIGIN',
    chapterIds: ['ch-02', 'ch-03'],
    scrollRange: [0.12, 0.27],
    imageUrl: '/assets/aistudio/fe05bb75058179e299613ee695c39f69_ded09dec.jpg',
    alt: 'International container terminal berth with gantry cranes and ocean vessel',
    objectPosition: 'center 46%',
    scrimTone: 'slate-dark',
    photoOpacity: 0.42,
    scaleRange: [1.08, 1.02],
    parallaxYRange: [24, -24],
    titleEn: 'The Origin & Identity',
    titleId: 'Asal Usul & Identitas',
    narrationEn:
      'Every meaningful trade connection begins with disciplined origin coordination, clear standards, and accountable execution.',
    narrationId:
      'Setiap hubungan perdagangan bermula dari koordinasi sumber yang disiplin, standar mutu yang jelas, dan eksekusi yang dapat dipertanggungjawabkan.',
  },
  {
    id: 'act-02-ecosystem',
    actCode: 'ACT 02 · THE GATEWAY',
    chapterIds: ['ch-04'],
    scrollRange: [0.27, 0.39],
    imageUrl: '/assets/aistudio/60712bca19ff2b166802e1a28f062747_65815404.jpg',
    alt: 'View opening outward through crimson steel export container doors toward open horizon',
    objectPosition: 'center center',
    scrimTone: 'burgundy-dark',
    photoOpacity: 0.56,
    scaleRange: [1.02, 1.12],
    parallaxYRange: [18, -26],
    titleEn: 'The Trade Ecosystem',
    titleId: 'Ekosistem Perdagangan',
    narrationEn:
      'Our four-pillar operating model unites sourcing, quality calibration, partner connectivity, and logistics coordination.',
    narrationId:
      'Model operasi empat pilar menyatukan pengadaan, kalibrasi mutu, koneksi mitra, dan koordinasi pengiriman.',
  },
  {
    id: 'act-03-portfolio',
    actCode: 'ACT 03 · COMMODITIES & PEOPLE',
    chapterIds: ['ch-05', 'ch-06'],
    scrollRange: [0.39, 0.56],
    imageUrl: '/assets/aistudio/6b1fa4e3bba5a06839c468d5fb3bcaa9_49a32078.jpg',
    alt: 'Stacked export containers with inspection crew inside an open cargo bay',
    objectPosition: 'center 38%',
    scrimTone: 'obsidian',
    photoOpacity: 0.36,
    scaleRange: [1.06, 1.0],
    parallaxYRange: [22, -18],
    titleEn: 'Commodities & Quality',
    titleId: 'Komoditas & Standar Mutu',
    narrationEn:
      'Explore structured commodity categories and transparent specification tolerances before moving into an official quotation request.',
    narrationId:
      'Telusuri kategori komoditas terstruktur beserta parameter spesifikasi yang transparan sebelum melanjutkan ke permintaan penawaran resmi.',
  },
  {
    id: 'act-04-network',
    actCode: 'ACT 04 · GLOBAL CORRIDORS',
    chapterIds: ['ch-07'],
    scrollRange: [0.56, 0.69],
    imageUrl: '/assets/aistudio/b41dc8de4a9586ddb4accd7691e8db2a_054bc4e8.jpg',
    alt: 'Aerial perspective of a loaded container vessel passing beneath a highway bridge',
    objectPosition: 'center center',
    scrimTone: 'maritime-deep',
    photoOpacity: 0.5,
    scaleRange: [1.02, 1.11],
    parallaxYRange: [-16, 26],
    titleEn: 'Global Connections',
    titleId: 'Koneksi Global',
    narrationEn:
      'Visualizing conceptual maritime trade corridors connecting Indonesian origin ports with international buyer markets.',
    narrationId:
      'Visualisasi koridor maritim yang menghubungkan pelabuhan muat Indonesia menuju pasar tujuan internasional.',
  },
  {
    id: 'act-05-journey',
    actCode: 'ACT 05 · PARTNERSHIP FLOW',
    chapterIds: ['ch-08', 'ch-09'],
    scrollRange: [0.69, 0.81],
    imageUrl: '/assets/aistudio/b3023b4ac90a54e43eb095fd27db00a8_cc970aae.jpg',
    alt: 'Container cargo vessel gliding beneath a golden-lit suspension bridge at sea',
    objectPosition: 'center 48%',
    scrimTone: 'maritime-deep',
    photoOpacity: 0.44,
    scaleRange: [1.09, 1.02],
    parallaxYRange: [20, -20],
    titleEn: 'Buyer & Partner Journey',
    titleId: 'Alur Pembeli & Mitra',
    narrationEn:
      'Structured buyer portals and partner hubs keep pricing confidential, approvals human-led, and records fully traceable.',
    narrationId:
      'Portal pembeli dan hub mitra yang terstruktur menjaga kerahasiaan harga, persetujuan berbasis manusia, dan rekam jejak yang dapat diaudit.',
  },
  {
    id: 'act-06-horizon',
    actCode: 'ACT 06 · TRUST & HORIZON',
    chapterIds: ['ch-10', 'ch-11'],
    scrollRange: [0.81, 0.91],
    imageUrl: '/assets/aistudio/80601edecb108716a316d2185149f1e3_7832e801.jpg',
    alt: 'View across stacked shipping containers looking out toward a calm open ocean horizon',
    objectPosition: 'center 45%',
    scrimTone: 'slate-dark',
    photoOpacity: 0.44,
    scaleRange: [1.03, 1.1],
    parallaxYRange: [16, -24],
    titleEn: 'Trust & Roadmap',
    titleId: 'Kepercayaan & Arah Masa Depan',
    narrationEn:
      'Built progressively with honest status labeling, data security, and disciplined long-term corporate governance.',
    narrationId:
      'Dibangun bertahap dengan pelabelan status yang jujur, perlindungan data, dan tata kelola perusahaan jangka panjang.',
  },
  {
    id: 'act-07-invitation',
    actCode: 'ACT 07 · THE INVITATION',
    chapterIds: ['ch-12'],
    scrollRange: [0.91, 1.0],
    imageUrl: '/assets/aistudio/f410cffdef2fe5d5cae7ef92df462484_76cc4a5c.jpg',
    alt: 'Dark charcoal steel 40-foot shipping container ready for dispatch',
    objectPosition: 'center center',
    scrimTone: 'burgundy-dark',
    photoOpacity: 0.48,
    scaleRange: [1.06, 1.0],
    parallaxYRange: [-12, 18],
    titleEn: 'The Invitation',
    titleId: 'Undangan Kerjasama',
    narrationEn:
      'Every opportunity begins with a connection. Reach out to explore specifications, partnerships, or a tailored quotation.',
    narrationId:
      'Setiap peluang berawal dari sebuah hubungan. Hubungi kami untuk meninjau spesifikasi, kemitraan, maupun penawaran resmi.',
  },
];

export function resolveActiveCinemaStop(progress: number): CinematicSceneStop {
  const clamped = Math.max(0, Math.min(1, progress));
  for (const stop of CINEMATIC_SCENE_STOPS) {
    if (clamped >= stop.scrollRange[0] && clamped <= stop.scrollRange[1]) {
      return stop;
    }
  }
  return CINEMATIC_SCENE_STOPS[CINEMATIC_SCENE_STOPS.length - 1];
}
