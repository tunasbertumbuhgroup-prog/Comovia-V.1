import {
  DEFAULT_PERSONALIZATION,
  DEFAULT_WORKSPACE_WIDGETS,
  WORKSPACE_WIDGET_CATALOG,
  type AutoScheduleConfig,
  type LineHeightMode,
  type PersonalizationSettings,
  type ResolvedTheme,
  type ThemeMode,
  type ThemePresetKey,
  type WorkspaceWidgetConfig,
  type WorkspaceWidgetKey,
} from './types';

export const THEME_STORAGE_KEY = 'comovia_personalization_v1';

const VALID_WIDGET_KEYS = new Set<string>(WORKSPACE_WIDGET_CATALOG.map((w) => w.key));

export function sanitizeWorkspaceWidgets(raw: unknown): WorkspaceWidgetConfig[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_WORKSPACE_WIDGETS;
  }

  const seen = new Set<WorkspaceWidgetKey>();
  const valid: WorkspaceWidgetConfig[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<WorkspaceWidgetConfig>;
    if (typeof rec.widgetKey !== 'string' || !VALID_WIDGET_KEYS.has(rec.widgetKey)) {
      continue;
    }
    const key = rec.widgetKey as WorkspaceWidgetKey;
    if (seen.has(key)) continue;
    seen.add(key);

    valid.push({
      instanceId:
        typeof rec.instanceId === 'string' && rec.instanceId.trim().length > 0
          ? rec.instanceId.trim().slice(0, 32)
          : `wgt-${key}`,
      widgetKey: key,
      visible: typeof rec.visible === 'boolean' ? rec.visible : true,
      order: typeof rec.order === 'number' && Number.isFinite(rec.order) ? rec.order : valid.length + 1,
    });
  }

  // Ensure every permitted catalog widget exists in the layout configuration
  for (const fallback of DEFAULT_WORKSPACE_WIDGETS) {
    if (!seen.has(fallback.widgetKey)) {
      valid.push({ ...fallback, order: valid.length + 1 });
    }
  }

  return valid
    .sort((a, b) => a.order - b.order)
    .map((item, idx) => ({ ...item, order: idx + 1 }));
}

export function isSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function getHourInTimezone(date: Date, timezone?: string): number {
  if (timezone && timezone !== 'local') {
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        hour12: false,
        timeZone: timezone,
      }).format(date);
      const parsed = Number.parseInt(formatted, 10);
      if (Number.isFinite(parsed)) {
        return parsed === 24 ? 0 : parsed;
      }
    } catch {
      // Fallback to local clock if timezone identifier is unsupported
    }
  }
  return date.getHours();
}

export function isAutoScheduleDark(schedule: AutoScheduleConfig, now = new Date()): boolean {
  const hour = getHourInTimezone(now, schedule.timezone);
  const lightStartHour = Math.max(0, Math.min(23, Math.floor(schedule.lightStartHour)));
  const darkStartHour = Math.max(0, Math.min(23, Math.floor(schedule.darkStartHour)));

  // Standard daytime window, e.g., 06:00 to 18:00
  if (lightStartHour < darkStartHour) {
    return hour < lightStartHour || hour >= darkStartHour;
  }
  // Overnight window when lightStartHour >= darkStartHour (e.g. dark 19:00..05:00)
  return hour >= darkStartHour && hour < lightStartHour;
}

export function resolveTheme(
  mode: ThemeMode,
  schedule: AutoScheduleConfig = DEFAULT_PERSONALIZATION.autoSchedule,
  systemDark = isSystemDark(),
  date = new Date()
): ResolvedTheme {
  switch (mode) {
    case 'light':
      return 'light';
    case 'dark':
      return 'dark';
    case 'system':
      return systemDark ? 'dark' : 'light';
    case 'auto':
      return isAutoScheduleDark(schedule, date) ? 'dark' : 'light';
    default:
      return 'light';
  }
}

export function loadPersonalizationSettings(): PersonalizationSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_PERSONALIZATION;
  }
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONALIZATION;
    const parsed = JSON.parse(raw) as Partial<PersonalizationSettings>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PERSONALIZATION;

    const validModes: ThemeMode[] = ['light', 'dark', 'system', 'auto'];
    const validPresets: ThemePresetKey[] = [
      'comovia-signature',
      'executive',
      'midnight-ambient',
      'soft-ambient',
      'future-clarity',
      'high-contrast',
    ];
    const validLineHeights: LineHeightMode[] = ['tight', 'standard', 'relaxed'];

    const clampedAmbient =
      typeof parsed.ambientIntensity === 'number' && Number.isFinite(parsed.ambientIntensity)
        ? Math.max(0, Math.min(100, Math.round(parsed.ambientIntensity)))
        : DEFAULT_PERSONALIZATION.ambientIntensity;

    return {
      ...DEFAULT_PERSONALIZATION,
      ...parsed,
      mode: validModes.includes(parsed.mode as ThemeMode) ? (parsed.mode as ThemeMode) : 'light',
      preset: validPresets.includes(parsed.preset as ThemePresetKey)
        ? (parsed.preset as ThemePresetKey)
        : 'comovia-signature',
      lineHeight: validLineHeights.includes(parsed.lineHeight as LineHeightMode)
        ? (parsed.lineHeight as LineHeightMode)
        : 'standard',
      ambientIntensity: clampedAmbient,
      workspaceWidgets: sanitizeWorkspaceWidgets(parsed.workspaceWidgets),
      autoSchedule: {
        ...DEFAULT_PERSONALIZATION.autoSchedule,
        ...(parsed.autoSchedule || {}),
      },
    };
  } catch (err) {
    console.warn('Failed reading personalization settings from localStorage, falling back to default', err);
    return DEFAULT_PERSONALIZATION;
  }
}

export function savePersonalizationSettings(settings: PersonalizationSettings): void {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      ...settings,
      workspaceWidgets: sanitizeWorkspaceWidgets(settings.workspaceWidgets),
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Failed to save personalization settings to localStorage', err);
  }
}

export function applyThemeToDom(settings: PersonalizationSettings): ResolvedTheme {
  if (typeof document === 'undefined') {
    return 'light';
  }

  const resolved = resolveTheme(settings.mode, settings.autoSchedule);
  const root = document.documentElement;

  const effectivePreset: ThemePresetKey = settings.highContrast ? 'high-contrast' : settings.preset;
  const effectiveAmbient =
    settings.reducedMotion || settings.highContrast || effectivePreset === 'high-contrast'
      ? 0
      : Math.max(0, Math.min(100, settings.ambientIntensity));

  root.setAttribute('data-theme', resolved);
  root.setAttribute('data-preset', effectivePreset);
  root.setAttribute('data-scale', settings.textScale);
  root.setAttribute('data-density', settings.density);
  root.setAttribute('data-line-height', settings.lineHeight || 'standard');
  root.setAttribute('data-reading', settings.readingMode);
  root.setAttribute('data-surface', settings.surfaceMode);
  root.setAttribute('data-motion', settings.reducedMotion ? 'reduced' : 'standard');
  root.setAttribute('data-contrast', settings.highContrast ? 'high' : 'standard');
  root.style.setProperty('--ambient-opacity', ((effectiveAmbient / 100) * 0.14).toFixed(3));

  if (resolved === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    let themeColor = '#FAF9F6';
    if (resolved === 'dark') {
      themeColor =
        effectivePreset === 'executive'
          ? '#0B132B'
          : effectivePreset === 'midnight-ambient'
          ? '#0D0F12'
          : effectivePreset === 'future-clarity'
          ? '#0A0F1D'
          : effectivePreset === 'high-contrast'
          ? '#000000'
          : '#15171B';
    } else {
      themeColor =
        effectivePreset === 'soft-ambient'
          ? '#F7F4EE'
          : effectivePreset === 'executive'
          ? '#F1F5F9'
          : effectivePreset === 'future-clarity'
          ? '#F0F7FA'
          : effectivePreset === 'high-contrast'
          ? '#FFFFFF'
          : '#FAF9F6';
    }
    metaTheme.setAttribute('content', themeColor);
  }

  return resolved;
}
