export type ThemeMode = 'light' | 'dark' | 'system' | 'auto';

export type ResolvedTheme = 'light' | 'dark';

export type ThemePresetKey =
  | 'comovia-signature'
  | 'executive'
  | 'midnight-ambient'
  | 'soft-ambient'
  | 'future-clarity'
  | 'high-contrast';

export type TextScale = 'small' | 'standard' | 'large' | 'extra-large';

export type DisplayDensity = 'compact' | 'standard' | 'comfortable';

export type ReadingMode = 'standard' | 'focus';

export type SurfaceMode = 'standard' | 'subtle-elevation' | 'glass-selective';

export type LineHeightMode = 'tight' | 'standard' | 'relaxed';

export type WorkspaceWidgetKey = 'kpi-strip' | 'approval-queue' | 'audit-activity' | 'quick-actions';

export interface WorkspaceWidgetConfig {
  instanceId: string;
  widgetKey: WorkspaceWidgetKey;
  visible: boolean;
  order: number;
}

export type WorkspaceProfileKey =
  | 'executive-overview'
  | 'daily-operations'
  | 'finance-monitoring'
  | 'inventory-monitoring'
  | 'project-monitoring'
  | 'personal-workspace';

export interface AutoScheduleConfig {
  enabled: boolean;
  lightStartHour: number; // e.g. 6 (06:00)
  darkStartHour: number;  // e.g. 18 (18:00)
  timezone: string;
}

export interface PersonalizationSettings {
  mode: ThemeMode;
  preset: ThemePresetKey;
  textScale: TextScale;
  density: DisplayDensity;
  lineHeight: LineHeightMode;
  readingMode: ReadingMode;
  surfaceMode: SurfaceMode;
  reducedMotion: boolean;
  highContrast: boolean;
  ambientIntensity: number; // 0 - 100
  activeWorkspaceProfile: WorkspaceProfileKey;
  workspaceWidgets: WorkspaceWidgetConfig[];
  autoSchedule: AutoScheduleConfig;
  customAccentHex?: string;
  updatedAt: string;
  schemaVersion: number;
}

export interface ThemePresetDefinition {
  key: ThemePresetKey;
  labelId: string;
  labelEn: string;
  descriptionId: string;
  descriptionEn: string;
  badge: string;
  previewColors: {
    canvas: string;
    surface: string;
    accent: string;
    text: string;
  };
}

export const THEME_PRESETS: ThemePresetDefinition[] = [
  {
    key: 'comovia-signature',
    labelId: 'Comovia Signature',
    labelEn: 'Comovia Signature',
    descriptionId: 'Maroon korporat, charcoal, dan warm white khas identitas resmi COMOVIA.',
    descriptionEn: 'Corporate maroon, charcoal, and warm white reflecting official COMOVIA identity.',
    badge: 'Master Brand',
    previewColors: {
      canvas: '#FAF9F6',
      surface: '#FFFFFF',
      accent: '#6B1D2F',
      text: '#1C1C1E',
    },
  },
  {
    key: 'executive',
    labelId: 'Executive Navy',
    labelEn: 'Executive Navy',
    descriptionId: 'Deep navy, silver, dan sapphire untuk ruang kerja analitik & eksekutif.',
    descriptionEn: 'Deep navy, silver, and sapphire for executive and strategic analytics.',
    badge: 'Executive',
    previewColors: {
      canvas: '#0B132B',
      surface: '#1C2541',
      accent: '#3A86FF',
      text: '#F1F5F9',
    },
  },
  {
    key: 'midnight-ambient',
    labelId: 'Midnight Ambient',
    labelEn: 'Midnight Ambient',
    descriptionId: 'Deep graphite dengan ambient glow halus untuk kenyamanan kerja malam.',
    descriptionEn: 'Deep graphite with subtle ambient glow tailored for night operations.',
    badge: 'Dark Focus',
    previewColors: {
      canvas: '#0D0F12',
      surface: '#171A21',
      accent: '#E07A5F',
      text: '#E2E8F0',
    },
  },
  {
    key: 'soft-ambient',
    labelId: 'Soft Ambient',
    labelEn: 'Soft Ambient',
    descriptionId: 'Warm neutral dan kontras lembut untuk sesi kerja panjang yang tenang.',
    descriptionEn: 'Warm neutrals and gentle surfaces designed for long comfortable sessions.',
    badge: 'Comfort',
    previewColors: {
      canvas: '#F7F4EE',
      surface: '#EFEBE1',
      accent: '#8C4351',
      text: '#2D2825',
    },
  },
  {
    key: 'future-clarity',
    labelId: 'Future Clarity',
    labelEn: 'Future Clarity',
    descriptionId: 'Cool neutral modern dengan aksen cyan terarah untuk tampilan visual bersih.',
    descriptionEn: 'Modern cool neutrals and crisp cyan accents for precision data clarity.',
    badge: 'Future UI',
    previewColors: {
      canvas: '#0A0F1D',
      surface: '#121A2D',
      accent: '#06B6D4',
      text: '#F8FAFC',
    },
  },
  {
    key: 'high-contrast',
    labelId: 'High Contrast',
    labelEn: 'High Contrast',
    descriptionId: 'Kontras hitam-putih maksimal dengan outline tegas untuk aksesibilitas tinggi.',
    descriptionEn: 'Maximum black-and-white contrast and crisp borders for strict accessibility.',
    badge: 'Accessible',
    previewColors: {
      canvas: '#000000',
      surface: '#111111',
      accent: '#FFFFFF',
      text: '#FFFFFF',
    },
  },
];

export const WORKSPACE_PROFILES: {
  key: WorkspaceProfileKey;
  labelId: string;
  labelEn: string;
  descriptionId: string;
  descriptionEn: string;
  recommendedWidgets: string[];
}[] = [
  {
    key: 'executive-overview',
    labelId: 'Ringkasan Eksekutif',
    labelEn: 'Executive Overview',
    descriptionId: 'KPI strategis perusahaan, tren komersial, ringkasan persetujuan, dan status risiko.',
    descriptionEn: 'Company strategic KPIs, commercial trends, approval summary, and risk radar.',
    recommendedWidgets: ['kpi-trade-summary', 'approval-inbox', 'commercial-trend', 'risk-radar'],
  },
  {
    key: 'daily-operations',
    labelId: 'Operasi Harian',
    labelEn: 'Daily Operations',
    descriptionId: 'Tugas pengadaan, timeline aktivitas, pembaruan RFQ, dan agenda pelabuhan.',
    descriptionEn: 'Procurement tasks, activity timeline, pending RFQ updates, and port schedule.',
    recommendedWidgets: ['task-list', 'rfq-inbox', 'recent-activity', 'port-schedule'],
  },
  {
    key: 'finance-monitoring',
    labelId: 'Pemantauan Keuangan & Biaya',
    labelEn: 'Finance Monitoring',
    descriptionId: 'Kalkulator costing, margin deterministik, ringkasan AR/AP, dan rekonsiliasi.',
    descriptionEn: 'Costing calculator, deterministic margin, cashflow overview, and reconciliation.',
    recommendedWidgets: ['costing-widget', 'cashflow-summary', 'currency-rates', 'fee-ledger'],
  },
  {
    key: 'inventory-monitoring',
    labelId: 'Inventaris & Pergudangan',
    labelEn: 'Inventory Monitoring',
    descriptionId: 'Stok komoditas siap kirim, kapasitas supplier, dan status sertifikat mutu COA.',
    descriptionEn: 'Ready export inventory, supplier capacity, and quality inspection alerts.',
    recommendedWidgets: ['stock-inventory', 'supplier-capacity', 'quality-alerts', 'logistics-tracker'],
  },
  {
    key: 'project-monitoring',
    labelId: 'Progres Proyek & Ekosistem',
    labelEn: 'Project Monitoring',
    descriptionId: 'Milestone kemitraan, status penandatanganan kontrak, dan integrasi eksternal.',
    descriptionEn: 'Partner roadmap milestones, contract signing status, and integration health.',
    recommendedWidgets: ['milestones-tracker', 'agreement-status', 'integration-health', 'partner-funnel'],
  },
  {
    key: 'personal-workspace',
    labelId: 'Ruang Kerja Personal',
    labelEn: 'Personal Workspace',
    descriptionId: 'Susunan widget bebas yang disesuaikan penuh dengan preferensi kerja pribadi Anda.',
    descriptionEn: 'Fully customizable widget layout configured to your personal workflow preferences.',
    recommendedWidgets: ['quick-notes', 'saved-shortcuts', 'calendar-agenda', 'weather-shipping'],
  },
];

export const WORKSPACE_WIDGET_CATALOG: Array<{
  key: WorkspaceWidgetKey;
  labelId: string;
  labelEn: string;
  descriptionId: string;
  descriptionEn: string;
}> = [
  {
    key: 'kpi-strip',
    labelId: 'Ringkasan KPI Operasional',
    labelEn: 'Operational KPI Strip',
    descriptionId: 'Kartu metrik RFQ aktif, estimasi pipeline, approval tertunda, dan supplier.',
    descriptionEn: 'Active buyer RFQs, pipeline value, pending human approvals, and suppliers.',
  },
  {
    key: 'approval-queue',
    labelId: 'Antrean Persetujuan Manusia',
    labelEn: 'Human Approval Queue',
    descriptionId: 'Gerbang verifikasi eksekutif wajib untuk keputusan harga & kemitraan.',
    descriptionEn: 'Mandatory executive decision queue preserving human-governed controls.',
  },
  {
    key: 'audit-activity',
    labelId: 'Jejak Audit Terkini',
    labelEn: 'Recent Audit Trail',
    descriptionId: 'Catatan kronologis aktivitas sistem dan perubahan status.',
    descriptionEn: 'Chronological ledger of governed system events and transitions.',
  },
  {
    key: 'quick-actions',
    labelId: 'Tindakan Cepat & Status Adapter',
    labelEn: 'Quick Actions & Adapter Status',
    descriptionId: 'Pintasan ke RFQ, Costing Engine, AI Agent, dan konektor penyimpanan.',
    descriptionEn: 'Shortcuts to RFQs, Costing Engine, AI Agents, and active data adapter.',
  },
];

export const DEFAULT_WORKSPACE_WIDGETS: WorkspaceWidgetConfig[] = WORKSPACE_WIDGET_CATALOG.map(
  (item, idx) => ({
    instanceId: `wgt-0${idx + 1}`,
    widgetKey: item.key,
    visible: true,
    order: idx + 1,
  })
);

export const DEFAULT_PERSONALIZATION: PersonalizationSettings = {
  mode: 'light',
  preset: 'comovia-signature',
  textScale: 'standard',
  density: 'standard',
  lineHeight: 'standard',
  readingMode: 'standard',
  surfaceMode: 'standard',
  reducedMotion: false,
  highContrast: false,
  ambientIntensity: 60,
  activeWorkspaceProfile: 'executive-overview',
  workspaceWidgets: DEFAULT_WORKSPACE_WIDGETS,
  autoSchedule: {
    enabled: true,
    lightStartHour: 6,
    darkStartHour: 18,
    timezone: 'Asia/Jakarta',
  },
  updatedAt: new Date().toISOString(),
  schemaVersion: 1,
};
