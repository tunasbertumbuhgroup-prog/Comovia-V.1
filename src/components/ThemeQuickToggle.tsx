import React, { useEffect, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  Laptop,
  Clock,
  Palette,
  Sliders,
  Check,
  ChevronDown,
} from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';
import { THEME_PRESETS, type ThemeMode } from '../theme/types';
import { useLanguage } from '../i18n/LanguageContext';

interface ThemeQuickToggleProps {
  variant?: 'light' | 'dark' | 'transparent';
  align?: 'left' | 'right';
  showLabel?: boolean;
  scope?: 'public' | 'full';
  className?: string;
}

export const ThemeQuickToggle: React.FC<ThemeQuickToggleProps> = ({
  variant = 'light',
  align = 'right',
  showLabel = false,
  scope = 'public',
  className = '',
}) => {
  const {
    mode,
    resolvedTheme,
    preset,
    setMode,
    setPreset,
    toggleTheme,
    openStudioModal,
  } = useTheme();
  const { activeLanguage } = useLanguage();
  const isId = activeLanguage.baseCode === 'id';
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const modeIcons: Record<ThemeMode, React.ReactNode> = {
    light: <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />,
    dark: <Moon className="h-4 w-4 text-rose-400" aria-hidden="true" />,
    system: <Laptop className="h-4 w-4 text-sky-400" aria-hidden="true" />,
    auto: <Clock className="h-4 w-4 text-emerald-400" aria-hidden="true" />,
  };

  const modeLabels: Record<ThemeMode, { id: string; en: string }> = {
    light: { id: 'Terang', en: 'Light' },
    dark: { id: 'Gelap', en: 'Dark' },
    system: { id: 'Sistem', en: 'System' },
    auto: { id: 'Jadwal', en: 'Auto' },
  };

  const buttonStyle =
    variant === 'dark'
      ? 'comovia-keep-static border-white/20 bg-white/5 text-[#FAF9F6] hover:bg-white/10'
      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]';

  const statusText =
    scope === 'full' && mode === 'system'
      ? isId
        ? `SISTEM (${resolvedTheme === 'dark' ? 'GELAP' : 'TERANG'})`
        : `SYSTEM (${resolvedTheme.toUpperCase()})`
      : scope === 'full' && mode === 'auto'
      ? isId
        ? `AUTO (${resolvedTheme === 'dark' ? 'GELAP' : 'TERANG'})`
        : `AUTO (${resolvedTheme.toUpperCase()})`
      : isId
      ? resolvedTheme === 'dark'
        ? 'GELAP AKTIF'
        : 'TERANG AKTIF'
      : `${resolvedTheme.toUpperCase()} ACTIVE`;

  const availableModes: ThemeMode[] =
    scope === 'full' ? ['light', 'dark', 'system', 'auto'] : ['light', 'dark'];

  return (
    <div ref={containerRef} className={`relative inline-flex items-center ${className}`}>
      {/* Quick 1-click Toggle Button */}
      <button
        type="button"
        data-testid="theme-quick-toggle"
        onClick={toggleTheme}
        aria-label={
          isId
            ? `Beralih ke mode ${resolvedTheme === 'dark' ? 'Terang' : 'Gelap'}`
            : `Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} mode`
        }
        title={
          isId
            ? `Tema aktif: ${resolvedTheme === 'dark' ? 'Gelap' : 'Terang'}. Klik untuk berganti cepat.`
            : `Active theme: ${resolvedTheme === 'dark' ? 'Dark' : 'Light'}. Click to toggle.`
        }
        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-l-sm border px-2.5 text-xs font-medium transition-colors ${buttonStyle}`}
      >
        {resolvedTheme === 'dark' ? (
          <Moon className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
        ) : (
          <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
        )}
        {showLabel && (
          <span className="text-[11px] font-semibold tracking-wide uppercase whitespace-nowrap">
            {resolvedTheme === 'dark' ? (isId ? 'Gelap' : 'Dark') : isId ? 'Terang' : 'Light'}
          </span>
        )}
      </button>

      {/* Dropdown Menu Trigger */}
      <button
        type="button"
        data-testid="theme-menu-trigger"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={
          scope === 'full'
            ? isId
              ? 'Pilihan tema & preset visual'
              : 'Theme & preset options'
            : isId
            ? 'Pilih mode Terang atau Gelap'
            : 'Choose Light or Dark theme'
        }
        aria-expanded={menuOpen}
        title={
          scope === 'full'
            ? isId
              ? 'Menu Tema & Personalisasi'
              : 'Theme & Personalization Menu'
            : isId
            ? 'Pilih Tampilan Terang / Gelap'
            : 'Select Light / Dark Display'
        }
        className={`inline-flex h-9 w-7 items-center justify-center rounded-r-sm border-y border-r -ml-[1px] text-xs transition-colors ${buttonStyle}`}
      >
        <ChevronDown className={`h-3 w-3 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Transparent Ambient Dropdown Popover */}
      {menuOpen && (
        <div
          role="menu"
          data-testid="theme-quick-popover"
          data-theme-scope={scope}
          aria-orientation="vertical"
          className={`comovia-ambient-popup absolute top-full z-[80] mt-1.5 ${
            scope === 'full' ? 'w-64' : 'w-56'
          } max-w-[calc(100vw-1.5rem)] rounded-sm border p-2.5 text-[var(--text-primary)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)]/70 pb-1.5 px-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5 text-[var(--text-primary)]">
              <Palette className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              {isId ? 'Tema & Tampilan' : 'Theme & Display'}
            </span>
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
              {statusText}
            </span>
          </div>

          {/* Mode Selector */}
          <div className="pt-2 pb-1">
            <p className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              {isId ? 'Mode Tampilan' : 'Display Mode'}
            </p>
            <div className="grid grid-cols-2 gap-1.5 px-0.5">
              {availableModes.map((m) => {
                const isActive =
                  scope === 'public' ? resolvedTheme === m : mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    data-theme-mode={m}
                    onClick={() => {
                      setMode(m);
                      if (scope === 'public') {
                        setMenuOpen(false);
                      }
                    }}
                    className={`flex items-center gap-1.5 rounded-sm px-2.5 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]/80'
                    }`}
                  >
                    {modeIcons[m]}
                    <span className="truncate">{isId ? modeLabels[m].id : modeLabels[m].en}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Internal-only Full Personalization Controls */}
          {scope === 'full' && (
            <>
              <div className="border-t border-[var(--border-subtle)]/70 pt-2 mt-1">
                <p className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  {isId ? 'Preset Visual (6 Pilihan)' : 'Visual Presets (6 Available)'}
                </p>
                <div className="space-y-0.5">
                  {THEME_PRESETS.map((p) => {
                    const isSelected = preset === p.key;
                    return (
                      <button
                        key={p.key}
                        type="button"
                        data-theme-preset={p.key}
                        onClick={() => setPreset(p.key)}
                        className={`flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-xs transition-colors ${
                          isSelected
                            ? 'bg-[var(--accent-primary)]/15 font-semibold text-[var(--accent-primary)]'
                            : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]/80 font-normal'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="flex items-center -space-x-1 shrink-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/25 dark:border-white/30"
                              style={{ backgroundColor: p.previewColors.accent }}
                            />
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-black/25 dark:border-white/30"
                              style={{ backgroundColor: p.previewColors.canvas }}
                            />
                          </span>
                          <span className="truncate">{isId ? p.labelId : p.labelEn}</span>
                        </div>
                        {isSelected && (
                          <Check className="h-3 w-3 text-[var(--accent-primary)] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[var(--border-subtle)]/70 pt-2 mt-1">
                <button
                  type="button"
                  data-testid="open-experience-studio-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    openStudioModal();
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-sm bg-[var(--accent-primary)]/15 py-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25 transition-colors"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>{isId ? 'Experience Center & Studio' : 'Full Experience Studio'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
