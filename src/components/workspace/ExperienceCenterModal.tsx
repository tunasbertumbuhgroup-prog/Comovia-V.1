import React, { useMemo, useState } from 'react';
import {
  X,
  Palette,
  Type,
  Layout,
  Accessibility,
  Sun,
  Moon,
  Laptop,
  Clock,
  RotateCcw,
  Check,
  Shield,
  Eye,
  Sliders,
  Sparkles,
  ArrowUp,
  ArrowDown,
  EyeOff,
  Globe,
} from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext';
import {
  THEME_PRESETS,
  WORKSPACE_PROFILES,
  WORKSPACE_WIDGET_CATALOG,
  type DisplayDensity,
  type LineHeightMode,
  type SurfaceMode,
  type TextScale,
  type ThemeMode,
  type WorkspaceProfileKey,
} from '../../theme/types';
import { useLanguage } from '../../i18n/LanguageContext';

export const ExperienceCenterModal: React.FC = () => {
  const {
    mode,
    resolvedTheme,
    preset,
    textScale,
    density,
    lineHeight,
    readingMode,
    surfaceMode,
    reducedMotion,
    highContrast,
    ambientIntensity,
    autoSchedule,
    activeWorkspaceProfile,
    workspaceWidgets,
    isStudioModalOpen,
    closeStudioModal,
    setMode,
    setPreset,
    setTextScale,
    setDensity,
    setLineHeight,
    setReadingMode,
    setSurfaceMode,
    setReducedMotion,
    setHighContrast,
    setAmbientIntensity,
    setAutoSchedule,
    setActiveWorkspaceProfile,
    toggleWidgetVisibility,
    moveWidgetOrder,
    resetWidgetsToDefault,
    resetToDefaults,
  } = useTheme();

  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';

  const [activeTab, setActiveTab] = useState<'appearance' | 'typography' | 'accessibility' | 'workspace'>('appearance');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const sortedWidgets = useMemo(
    () => [...workspaceWidgets].sort((a, b) => a.order - b.order),
    [workspaceWidgets]
  );

  const regionalPreview = useMemo(() => {
    const locale = isId ? 'id-ID' : 'en-US';
    const currency = isId ? 'IDR' : 'USD';
    const sampleAmount = isId ? 145000000 : 12450.75;
    const tzOption =
      autoSchedule.timezone && autoSchedule.timezone !== 'local'
        ? autoSchedule.timezone
        : undefined;
    const now = new Date('2026-12-29T09:30:00Z');
    let dateStr = '';
    try {
      dateStr = new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: tzOption,
      }).format(now);
    } catch {
      dateStr = now.toISOString().slice(0, 16);
    }
    const numberStr = new Intl.NumberFormat(locale, {
      maximumFractionDigits: 2,
    }).format(sampleAmount);
    const currencyStr = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: isId ? 0 : 2,
    }).format(sampleAmount);

    return { dateStr, numberStr, currencyStr, currency, tzLabel: autoSchedule.timezone };
  }, [isId, autoSchedule.timezone]);

  if (!isStudioModalOpen) return null;

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3000);
  };

  const tabs = [
    {
      id: 'appearance' as const,
      label: isId ? 'Tema & Tampilan' : 'Appearance',
      icon: <Palette className="h-4 w-4" />,
    },
    {
      id: 'typography' as const,
      label: isId ? 'Tipografi & Kepadatan' : 'Typography & Density',
      icon: <Type className="h-4 w-4" />,
    },
    {
      id: 'accessibility' as const,
      label: isId ? 'Aksesibilitas' : 'Accessibility',
      icon: <Accessibility className="h-4 w-4" />,
    },
    {
      id: 'workspace' as const,
      label: isId ? 'Profil & Widget Studio' : 'Workspace & Widgets',
      icon: <Layout className="h-4 w-4" />,
    },
  ];

  const effectiveAmbient = reducedMotion || highContrast ? 0 : ambientIntensity;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="experience-center-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        data-testid="experience-center-dialog"
        className="comovia-ambient-modal relative flex flex-col w-full max-w-4xl max-h-[92vh] rounded-md border text-[var(--text-primary)] transition-all overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)]/70 bg-[var(--bg-surface-warm)]/65 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[var(--accent-solid)] text-[var(--accent-on-solid)]">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="experience-center-title" className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                  COMOVIA Experience Center
                </h2>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                  {resolvedTheme === 'dark' ? 'DARK ACTIVE' : 'LIGHT ACTIVE'}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {isId
                  ? 'Personalisasi tampilan, ruang kerja, dan aksesibilitas — PT. TUNAS BERTUMBUH GROUP'
                  : 'Personalization & Workspace Experience System — PT. TUNAS BERTUMBUH GROUP'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeStudioModal}
            aria-label={isId ? 'Tutup pusat pengaturan' : 'Close experience center'}
            className="rounded-sm p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Experience Center sections"
          className="flex border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto px-4 gap-2 text-xs font-semibold"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 border-b-2 px-3 py-3 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-sm">
          {/* TAB 1: APPEARANCE */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              {/* Mode Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  {isId ? '1. Mode Tampilan Utama' : '1. Core Display Mode'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    {
                      key: 'light' as ThemeMode,
                      label: isId ? 'Terang' : 'Light',
                      desc: isId ? 'Selalu token terang' : 'Always light tokens',
                      icon: <Sun className="h-4 w-4 text-amber-500" />,
                    },
                    {
                      key: 'dark' as ThemeMode,
                      label: isId ? 'Gelap' : 'Dark',
                      desc: isId ? 'Selalu token gelap' : 'Always dark tokens',
                      icon: <Moon className="h-4 w-4 text-rose-400" />,
                    },
                    {
                      key: 'system' as ThemeMode,
                      label: isId ? 'Sistem OS' : 'System OS',
                      desc: isId ? 'Mengikuti preferensi OS' : 'Follows OS preference',
                      icon: <Laptop className="h-4 w-4 text-sky-500" />,
                    },
                    {
                      key: 'auto' as ThemeMode,
                      label: isId ? 'Jadwal Otomatis' : 'Auto Schedule',
                      desc: isId ? 'Siang terang, malam gelap' : 'Day light, night dark',
                      icon: <Clock className="h-4 w-4 text-emerald-500" />,
                    },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setMode(item.key);
                        showToast(isId ? `Mode diubah ke ${item.label}` : `Mode changed to ${item.label}`);
                      }}
                      className={`flex flex-col items-start gap-1 rounded-sm border p-3 text-left transition-all ${
                        mode === item.key
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-surface-warm)] font-semibold text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {item.icon}
                        <span className="text-xs font-bold">{item.label}</span>
                      </div>
                      <span className="text-[11px] font-normal text-[var(--text-muted)]">
                        {item.desc}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Auto Schedule Configuration Panel */}
                {mode === 'auto' && (
                  <div className="mt-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        {isId ? 'Jadwal Pergantian Otomatis & Zona Waktu' : 'Auto Schedule Hours & Timezone'}
                      </p>
                      <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                        {String(autoSchedule.lightStartHour).padStart(2, '0')}:00 →{' '}
                        {String(autoSchedule.darkStartHour).padStart(2, '0')}:00
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label htmlFor="studio-light-hour" className="block text-[11px] font-semibold text-[var(--text-secondary)]">
                          {isId ? 'Jam Mulai Terang' : 'Light Start Hour'}
                        </label>
                        <select
                          id="studio-light-hour"
                          value={autoSchedule.lightStartHour}
                          onChange={(e) => setAutoSchedule({ lightStartHour: Number(e.target.value), enabled: true })}
                          className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                        >
                          {Array.from({ length: 24 }, (_, h) => (
                            <option key={h} value={h}>
                              {String(h).padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="studio-dark-hour" className="block text-[11px] font-semibold text-[var(--text-secondary)]">
                          {isId ? 'Jam Mulai Gelap' : 'Dark Start Hour'}
                        </label>
                        <select
                          id="studio-dark-hour"
                          value={autoSchedule.darkStartHour}
                          onChange={(e) => setAutoSchedule({ darkStartHour: Number(e.target.value), enabled: true })}
                          className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                        >
                          {Array.from({ length: 24 }, (_, h) => (
                            <option key={h} value={h}>
                              {String(h).padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="studio-timezone" className="block text-[11px] font-semibold text-[var(--text-secondary)]">
                          {isId ? 'Zona Waktu Profil' : 'Profile Timezone'}
                        </label>
                        <select
                          id="studio-timezone"
                          value={autoSchedule.timezone}
                          onChange={(e) => setAutoSchedule({ timezone: e.target.value, enabled: true })}
                          className="mt-1 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                        >
                          <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                          <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
                          <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                          <option value="UTC">UTC</option>
                          <option value="local">{isId ? 'Waktu Perangkat Lokal' : 'Local Device Time'}</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Presets Grid */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    {isId ? '2. Preset Tema Visual Terkurasi' : '2. Curated Visual Presets'}
                  </label>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {isId ? '6 Preset Resmi' : '6 Official Presets'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {THEME_PRESETS.map((p) => {
                    const isSelected = preset === p.key;
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => {
                          setPreset(p.key);
                          showToast(
                            isId ? `Preset ${p.labelId} diterapkan` : `Preset ${p.labelEn} applied`
                          );
                        }}
                        className={`group flex flex-col justify-between rounded-sm border bg-[var(--bg-surface)] p-3 text-left transition-all ${
                          isSelected
                            ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="rounded bg-[var(--bg-surface-warm)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                              {p.badge}
                            </span>
                            {isSelected && (
                              <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--accent-primary)]">
                                <Check className="h-3.5 w-3.5" />
                                {isId ? 'Aktif' : 'Active'}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-[var(--text-primary)]">{isId ? p.labelId : p.labelEn}</p>
                          <p className="mt-1 text-[11px] text-[var(--text-muted)] leading-snug">
                            {isId ? p.descriptionId : p.descriptionEn}
                          </p>
                        </div>

                        {/* Color Swatch Bar */}
                        <div className="mt-3 flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2">
                          <span
                            className="h-4 w-4 rounded-full border border-black/25 comovia-keep-static"
                            style={{ backgroundColor: p.previewColors.accent }}
                            title="Accent"
                          />
                          <span
                            className="h-4 w-4 rounded-full border border-black/25 comovia-keep-static"
                            style={{ backgroundColor: p.previewColors.canvas }}
                            title="Canvas"
                          />
                          <span
                            className="h-4 w-4 rounded-full border border-black/25 comovia-keep-static"
                            style={{ backgroundColor: p.previewColors.surface }}
                            title="Surface"
                          />
                          <span className="text-[10px] font-mono text-[var(--text-muted)] ml-auto">
                            {p.previewColors.accent}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Surface Elevation Mode + Ambient Intensity */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                    {isId ? '3. Karakter Permukaan (Surface Mode)' : '3. Surface Character'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      {
                        key: 'standard' as SurfaceMode,
                        label: isId ? 'Standar Bersih' : 'Clean Standard',
                        desc: isId ? 'Garis tipis dan kontras jelas' : 'Hairline borders & clear contrast',
                      },
                      {
                        key: 'subtle-elevation' as SurfaceMode,
                        label: isId ? 'Elevasi Subtil' : 'Subtle Elevation',
                        desc: isId ? 'Bayangan lembut berlapis' : 'Soft dimensional shadow layers',
                      },
                      {
                        key: 'glass-selective' as SurfaceMode,
                        label: isId ? 'Glass Terpilih' : 'Selective Glass',
                        desc: isId ? 'Frosted pada panel tertentu' : 'Frosted blur on key panels',
                      },
                    ].map((s) => (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => setSurfaceMode(s.key)}
                        className={`flex flex-col items-start rounded-sm border p-2.5 text-left transition-colors ${
                          surfaceMode === s.key
                            ? 'border-[var(--accent-primary)] bg-[var(--bg-surface-warm)] text-[var(--accent-primary)] font-semibold'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                        }`}
                      >
                        <span className="text-xs font-bold">{s.label}</span>
                        <span className="text-[11px] font-normal text-[var(--text-muted)]">
                          {s.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ambient Intensity Slider */}
                <div className="lg:col-span-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="studio-ambient-slider" className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      {isId ? '4. Intensitas Ambient' : '4. Ambient Intensity'}
                    </label>
                    <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
                      {effectiveAmbient}%
                    </span>
                  </div>
                  <input
                    id="studio-ambient-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={ambientIntensity}
                    disabled={reducedMotion || highContrast}
                    onChange={(e) => setAmbientIntensity(Number(e.target.value))}
                    className="w-full accent-[var(--accent-primary)] cursor-pointer disabled:opacity-50"
                  />
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {reducedMotion || highContrast
                      ? isId
                        ? 'Diredam otomatis (0%) demi kenyamanan Reduced Motion / High Contrast.'
                        : 'Automatically damped to 0% for Reduced Motion / High Contrast safety.'
                      : isId
                      ? 'Mengatur pendar cahaya latar halus tanpa menutupi data atau grafik.'
                      : 'Adjusts gentle background radiance while keeping all tables crisp.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TYPOGRAPHY & DENSITY */}
          {activeTab === 'typography' && (
            <div className="space-y-6">
              {/* Text Scale */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  {isId ? '1. Skala Ukuran Teks (Text Scale)' : '1. Text Size Scale'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { key: 'small' as TextScale, label: isId ? 'Kecil (14.5px)' : 'Small (14.5px)' },
                    { key: 'standard' as TextScale, label: isId ? 'Standar (16px)' : 'Standard (16px)' },
                    { key: 'large' as TextScale, label: isId ? 'Besar (17.5px)' : 'Large (17.5px)' },
                    { key: 'extra-large' as TextScale, label: isId ? 'Ekstra Besar (19px)' : 'Extra Large (19px)' },
                  ].map((ts) => (
                    <button
                      key={ts.key}
                      type="button"
                      onClick={() => setTextScale(ts.key)}
                      className={`rounded-sm border p-3 text-center transition-colors ${
                        textScale === ts.key
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-surface-warm)] font-bold text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                      }`}
                    >
                      <span className="text-xs">{ts.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Line Height */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  {isId ? '2. Kerapatan Baris (Line Height)' : '2. Line Height'}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { key: 'tight' as LineHeightMode, label: isId ? 'Rapat (1.4)' : 'Tight (1.4)' },
                    { key: 'standard' as LineHeightMode, label: isId ? 'Standar (1.55)' : 'Standard (1.55)' },
                    { key: 'relaxed' as LineHeightMode, label: isId ? 'Lega (1.75)' : 'Relaxed (1.75)' },
                  ].map((lh) => (
                    <button
                      key={lh.key}
                      type="button"
                      onClick={() => setLineHeight(lh.key)}
                      className={`rounded-sm border p-2.5 text-center transition-colors ${
                        lineHeight === lh.key
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-surface-warm)] font-bold text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                      }`}
                    >
                      <span className="text-xs">{lh.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Display Density */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  {isId ? '3. Kepadatan Antarmuka (Interface Density)' : '3. Display Density'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      key: 'compact' as DisplayDensity,
                      label: isId ? 'Ringkas (Compact)' : 'Compact',
                      desc: isId ? 'Padding rapat untuk tabel data padat' : 'Dense padding for intensive tables',
                    },
                    {
                      key: 'standard' as DisplayDensity,
                      label: isId ? 'Standar Seimbang' : 'Standard Balanced',
                      desc: isId ? 'Tata letak ergonomis default' : 'Default ergonomic spacing',
                    },
                    {
                      key: 'comfortable' as DisplayDensity,
                      label: isId ? 'Lapang (Comfortable)' : 'Comfortable',
                      desc: isId ? 'Ruang napas lega untuk baca santai' : 'Spacious room for casual reading',
                    },
                  ].map((d) => (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => setDensity(d.key)}
                      className={`flex flex-col items-start rounded-sm border p-3 text-left transition-colors ${
                        density === d.key
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-surface-warm)] font-bold text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                      }`}
                    >
                      <span className="text-xs">{d.label}</span>
                      <span className="text-[11px] font-normal text-[var(--text-muted)]">
                        {d.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Reading Focus Mode */}
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">
                      {isId ? 'Mode Membaca Terfokus (Focus Reading Mode)' : 'Focus Reading Mode'}
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isId
                        ? 'Membatasi lebar kolom dokumen maksimal 64–68 karakter untuk kenyamanan membaca laporan panjang.'
                        : 'Limits reading prose measure to 64–68ch for ergonomic review of lengthy specifications.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReadingMode(readingMode === 'focus' ? 'standard' : 'focus')}
                    className={`shrink-0 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                      readingMode === 'focus'
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                        : 'border border-[var(--border-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    {readingMode === 'focus' ? (isId ? 'Aktif' : 'Enabled') : isId ? 'Nonaktif' : 'Disabled'}
                  </button>
                </div>
              </div>

              {/* Regional Format Preview */}
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                  <Globe className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span>{isId ? 'Pratinjau Format Lokal & Mata Uang ISO' : 'Regional Format & ISO Currency Preview'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {isId ? 'Tanggal & Zona Waktu' : 'Date & Timezone'}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                      {regionalPreview.dateStr} ({regionalPreview.tzLabel})
                    </p>
                  </div>
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {isId ? 'Format Angka' : 'Number Format'}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                      {regionalPreview.numberStr}
                    </p>
                  </div>
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {isId ? `Mata Uang (${regionalPreview.currency})` : `Currency (${regionalPreview.currency})`}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                      {regionalPreview.currencyStr}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isId
                    ? 'Format tampilan mengikuti bahasa & zona waktu profil; tidak pernah mengubah nilai transaksi asli ataupun nama field audit.'
                    : 'Display formatting follows interface locale & profile timezone without altering underlying transaction values or official audit labels.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: ACCESSIBILITY */}
          {activeTab === 'accessibility' && (
            <div className="space-y-4">
              {/* High Contrast */}
              <div className="flex items-center justify-between gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold flex items-center gap-1.5 text-[var(--text-primary)]">
                    <Eye className="h-4 w-4 text-[var(--accent-primary)]" />
                    {isId ? 'Mode Kontras Tinggi (High Contrast)' : 'High Contrast Mode'}
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isId
                      ? 'Menonaktifkan gradien lembut dan menerapkan rasio kontras hitam/putih 21:1 sesuai standar WCAG AAA.'
                      : 'Disables gentle gradients and enforces pure 21:1 contrast complying with WCAG AAA.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHighContrast(!highContrast)}
                  className={`shrink-0 rounded-sm px-4 py-2 text-xs font-semibold transition-colors ${
                    highContrast
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border border-[var(--border-subtle)]'
                      : 'border border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {highContrast ? (isId ? 'Aktif' : 'Active') : isId ? 'Nonaktif' : 'Inactive'}
                </button>
              </div>

              {/* Reduced Motion */}
              <div className="flex items-center justify-between gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold flex items-center gap-1.5 text-[var(--text-primary)]">
                    <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                    {isId ? 'Kurangi Animasi (Reduced Motion)' : 'Reduced Motion'}
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isId
                      ? 'Mematikan rotasi globe 3D otomatis dan transisi scrolling sinematik demi kenyamanan visual.'
                      : 'Disables background 3D auto-rotations and large layout transitions for motion sensitivity.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReducedMotion(!reducedMotion)}
                  className={`shrink-0 rounded-sm px-4 py-2 text-xs font-semibold transition-colors ${
                    reducedMotion
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                      : 'border border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {reducedMotion ? (isId ? 'Aktif' : 'Active') : isId ? 'Nonaktif' : 'Inactive'}
                </button>
              </div>

              {/* Security & Governance Notice per Section 10 */}
              <div className="rounded-sm border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
                <div className="flex items-start gap-2 text-amber-800 dark:text-amber-200">
                  <Shield className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">
                      {isId ? 'Tata Kelola Keamanan & Hak Akses:' : 'Security & Access Governance:'}
                    </span>{' '}
                    {isId
                      ? 'Pengaturan personalisasi hanya mengatur pengalaman tampilan dan kenyamanan kerja. Modul ini tidak pernah mengubah otorisasi transaksi, matriks persetujuan, maupun isolasi multi-tenant.'
                      : 'Personalization controls visual display and ergonomic preference only. It never modifies transaction authorization, approval thresholds, or multi-tenant isolation.'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: WORKSPACE PROFILES & WIDGET STUDIO */}
          {activeTab === 'workspace' && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  {isId ? '1. Pilih Profil Tata Letak Ruang Kerja' : '1. Select Workspace Layout Profile'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {WORKSPACE_PROFILES.map((wp) => {
                    const isSelected = activeWorkspaceProfile === wp.key;
                    return (
                      <button
                        key={wp.key}
                        type="button"
                        onClick={() => {
                          setActiveWorkspaceProfile(wp.key as WorkspaceProfileKey);
                          showToast(
                            isId ? `Profil ${wp.labelId} diaktifkan` : `Profile ${wp.labelEn} activated`
                          );
                        }}
                        className={`flex flex-col justify-between rounded-sm border p-3.5 text-left transition-all ${
                          isSelected
                            ? 'border-[var(--accent-primary)] bg-[var(--bg-surface-warm)] font-semibold text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-[var(--text-primary)]">{isId ? wp.labelId : wp.labelEn}</span>
                            {isSelected && <Check className="h-4 w-4 text-[var(--accent-primary)]" />}
                          </div>
                          <p className="text-[11px] font-normal text-[var(--text-muted)]">
                            {isId ? wp.descriptionId : wp.descriptionEn}
                          </p>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1">
                          {wp.recommendedWidgets.map((w) => (
                            <span
                              key={w}
                              className="rounded bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[9px] font-mono text-[var(--text-secondary)]"
                            >
                              {w}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Widget Visibility & Order Studio */}
              <div className="border-t border-[var(--border-subtle)] pt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      {isId ? '2. Studio Tata Letak & Visibilitas Widget Dashboard' : '2. Dashboard Widget Visibility & Order Studio'}
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {isId
                        ? 'Tampilkan, sembunyikan, atau ubah urutan widget ringkasan internal tanpa memengaruhi hak akses RBAC.'
                        : 'Show, hide, or reorder overview dashboard widgets without altering underlying RBAC permissions.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetWidgetsToDefault();
                      showToast(isId ? 'Susunan widget dikembalikan ke standar' : 'Widget layout reset');
                    }}
                    className="rounded-sm border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {isId ? 'Reset Susunan Widget' : 'Reset Widget Layout'}
                  </button>
                </div>

                <div className="space-y-2">
                  {sortedWidgets.map((w, idx) => {
                    const meta = WORKSPACE_WIDGET_CATALOG.find((c) => c.key === w.widgetKey);
                    return (
                      <div
                        key={w.instanceId}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-[var(--text-muted)]">#{idx + 1}</span>
                            <p className="text-xs font-semibold text-[var(--text-primary)]">
                              {isId ? meta?.labelId || w.widgetKey : meta?.labelEn || w.widgetKey}
                            </p>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                            {isId ? meta?.descriptionId : meta?.descriptionEn}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveWidgetOrder(w.widgetKey, 'up')}
                            aria-label={`Move ${w.widgetKey} up`}
                            className="rounded-sm border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === sortedWidgets.length - 1}
                            onClick={() => moveWidgetOrder(w.widgetKey, 'down')}
                            aria-label={`Move ${w.widgetKey} down`}
                            className="rounded-sm border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-35"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWidgetVisibility(w.widgetKey)}
                            data-testid={`widget-toggle-${w.widgetKey}`}
                            className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                              w.visible
                                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                                : 'border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {w.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                            <span>{w.visible ? (isId ? 'Tampil' : 'Visible') : isId ? 'Disembunyikan' : 'Hidden'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] px-5 py-4">
          <div className="flex items-center gap-2">
            {resetConfirmOpen ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-500 font-semibold">
                  {isId ? 'Kembalikan ke standar?' : 'Reset to defaults?'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    resetToDefaults();
                    setResetConfirmOpen(false);
                    showToast(isId ? 'Preferensi dikembalikan ke standar' : 'Reset to organization defaults');
                  }}
                  className="rounded-sm bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  {isId ? 'Ya, Reset' : 'Confirm'}
                </button>
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(false)}
                  className="rounded-sm border border-[var(--border-subtle)] px-2 py-1 text-xs"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setResetConfirmOpen(true)}
                className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isId ? 'Reset ke Standar' : 'Reset Defaults'}</span>
              </button>
            )}

            {feedbackToast && (
              <span className="flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <Check className="h-3 w-3" />
                {feedbackToast}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={closeStudioModal}
            className="rounded-sm bg-[var(--accent-solid)] px-5 py-2 text-xs font-semibold text-[var(--accent-on-solid)] hover:bg-[var(--accent-hover)] transition-colors"
          >
            {isId ? 'Selesai & Terapkan' : 'Apply & Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
