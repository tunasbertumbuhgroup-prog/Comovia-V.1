import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_PERSONALIZATION,
  DEFAULT_WORKSPACE_WIDGETS,
  type AutoScheduleConfig,
  type DisplayDensity,
  type LineHeightMode,
  type PersonalizationSettings,
  type ReadingMode,
  type ResolvedTheme,
  type SurfaceMode,
  type TextScale,
  type ThemeMode,
  type ThemePresetKey,
  type WorkspaceProfileKey,
  type WorkspaceWidgetConfig,
  type WorkspaceWidgetKey,
} from './types';
import {
  applyThemeToDom,
  loadPersonalizationSettings,
  resolveTheme,
  sanitizeWorkspaceWidgets,
  savePersonalizationSettings,
} from './themeEngine';

interface ThemeContextValue {
  settings: PersonalizationSettings;
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  preset: ThemePresetKey;
  textScale: TextScale;
  density: DisplayDensity;
  lineHeight: LineHeightMode;
  readingMode: ReadingMode;
  surfaceMode: SurfaceMode;
  reducedMotion: boolean;
  highContrast: boolean;
  ambientIntensity: number;
  autoSchedule: AutoScheduleConfig;
  activeWorkspaceProfile: WorkspaceProfileKey;
  workspaceWidgets: WorkspaceWidgetConfig[];
  isStudioModalOpen: boolean;
  openStudioModal: () => void;
  closeStudioModal: () => void;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
  setPreset: (preset: ThemePresetKey) => void;
  setTextScale: (scale: TextScale) => void;
  setDensity: (density: DisplayDensity) => void;
  setLineHeight: (lineHeight: LineHeightMode) => void;
  setReadingMode: (mode: ReadingMode) => void;
  setSurfaceMode: (mode: SurfaceMode) => void;
  setReducedMotion: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  setAmbientIntensity: (value: number) => void;
  setAutoSchedule: (partial: Partial<AutoScheduleConfig>) => void;
  setActiveWorkspaceProfile: (profile: WorkspaceProfileKey) => void;
  toggleWidgetVisibility: (widgetKey: WorkspaceWidgetKey) => void;
  moveWidgetOrder: (widgetKey: WorkspaceWidgetKey, direction: 'up' | 'down') => void;
  resetWidgetsToDefault: () => void;
  updateSettings: (partial: Partial<PersonalizationSettings>) => void;
  resetToDefaults: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<PersonalizationSettings>(() => {
    const loaded = loadPersonalizationSettings();
    if (typeof document !== 'undefined') {
      applyThemeToDom(loaded);
    }
    return loaded;
  });

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(settings.mode, settings.autoSchedule)
  );

  const [isStudioModalOpen, setIsStudioModalOpen] = useState(false);

  // Apply settings to DOM whenever they change
  useEffect(() => {
    const activeResolved = applyThemeToDom(settings);
    setResolvedTheme(activeResolved);
    savePersonalizationSettings(settings);
  }, [settings]);

  // Listen to OS system color-scheme changes when in 'system' mode
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = () => {
      if (settings.mode === 'system') {
        const nextResolved = applyThemeToDom(settings);
        setResolvedTheme(nextResolved);
      }
    };

    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [settings]);

  // Periodic check for auto schedule transition
  useEffect(() => {
    if (settings.mode !== 'auto' || !settings.autoSchedule.enabled) return;

    const interval = window.setInterval(() => {
      const current = resolveTheme(settings.mode, settings.autoSchedule);
      if (current !== resolvedTheme) {
        const next = applyThemeToDom(settings);
        setResolvedTheme(next);
      }
    }, 60_000);

    return () => window.clearInterval(interval);
  }, [settings, resolvedTheme]);

  const updateSettings = useCallback((partial: Partial<PersonalizationSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...partial,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const currentResolved = resolveTheme(prev.mode, prev.autoSchedule);
      const nextMode: ThemeMode = currentResolved === 'dark' ? 'light' : 'dark';
      return {
        ...prev,
        mode: nextMode,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const setMode = useCallback((mode: ThemeMode) => updateSettings({ mode }), [updateSettings]);

  const setPreset = useCallback((preset: ThemePresetKey) => {
    setSettings((prev) => ({
      ...prev,
      preset,
      highContrast: preset === 'high-contrast',
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const setTextScale = useCallback((textScale: TextScale) => updateSettings({ textScale }), [updateSettings]);
  const setDensity = useCallback((density: DisplayDensity) => updateSettings({ density }), [updateSettings]);
  const setLineHeight = useCallback((lineHeight: LineHeightMode) => updateSettings({ lineHeight }), [updateSettings]);
  const setReadingMode = useCallback((readingMode: ReadingMode) => updateSettings({ readingMode }), [updateSettings]);
  const setSurfaceMode = useCallback((surfaceMode: SurfaceMode) => updateSettings({ surfaceMode }), [updateSettings]);
  const setReducedMotion = useCallback((reducedMotion: boolean) => updateSettings({ reducedMotion }), [updateSettings]);

  const setHighContrast = useCallback((highContrast: boolean) => {
    setSettings((prev) => ({
      ...prev,
      highContrast,
      preset: highContrast ? 'high-contrast' : prev.preset === 'high-contrast' ? 'comovia-signature' : prev.preset,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const setAmbientIntensity = useCallback(
    (value: number) =>
      updateSettings({
        ambientIntensity: Math.max(0, Math.min(100, Math.round(value))),
      }),
    [updateSettings]
  );

  const setAutoSchedule = useCallback((partial: Partial<AutoScheduleConfig>) => {
    setSettings((prev) => ({
      ...prev,
      autoSchedule: {
        ...prev.autoSchedule,
        ...partial,
      },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const setActiveWorkspaceProfile = useCallback(
    (activeWorkspaceProfile: WorkspaceProfileKey) => {
      const profileWidgets: Record<WorkspaceProfileKey, WorkspaceWidgetKey[]> = {
        'executive-overview': ['kpi-strip', 'approval-queue', 'audit-activity', 'quick-actions'],
        'daily-operations': ['quick-actions', 'kpi-strip', 'approval-queue', 'audit-activity'],
        'finance-monitoring': ['kpi-strip', 'approval-queue', 'quick-actions', 'audit-activity'],
        'inventory-monitoring': ['kpi-strip', 'quick-actions', 'audit-activity', 'approval-queue'],
        'project-monitoring': ['approval-queue', 'audit-activity', 'kpi-strip', 'quick-actions'],
        'personal-workspace': ['kpi-strip', 'approval-queue', 'audit-activity', 'quick-actions'],
      };
      const orderKeys = profileWidgets[activeWorkspaceProfile];
      const nextWidgets = orderKeys.map((key, idx) => ({
        instanceId: `wgt-0${idx + 1}`,
        widgetKey: key,
        visible: true,
        order: idx + 1,
      }));
      updateSettings({
        activeWorkspaceProfile,
        workspaceWidgets: sanitizeWorkspaceWidgets(nextWidgets),
      });
    },
    [updateSettings]
  );

  const toggleWidgetVisibility = useCallback((widgetKey: WorkspaceWidgetKey) => {
    setSettings((prev) => {
      const current = sanitizeWorkspaceWidgets(prev.workspaceWidgets);
      const next = current.map((w) =>
        w.widgetKey === widgetKey ? { ...w, visible: !w.visible } : w
      );
      return {
        ...prev,
        workspaceWidgets: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const moveWidgetOrder = useCallback((widgetKey: WorkspaceWidgetKey, direction: 'up' | 'down') => {
    setSettings((prev) => {
      const current = [...sanitizeWorkspaceWidgets(prev.workspaceWidgets)].sort(
        (a, b) => a.order - b.order
      );
      const idx = current.findIndex((w) => w.widgetKey === widgetKey);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= current.length) return prev;
      const next = [...current];
      const temp = next[idx];
      next[idx] = next[swapIdx];
      next[swapIdx] = temp;
      return {
        ...prev,
        workspaceWidgets: next.map((w, i) => ({ ...w, order: i + 1 })),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const resetWidgetsToDefault = useCallback(() => {
    updateSettings({
      workspaceWidgets: DEFAULT_WORKSPACE_WIDGETS,
    });
  }, [updateSettings]);

  const resetToDefaults = useCallback(() => {
    setSettings({
      ...DEFAULT_PERSONALIZATION,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const openStudioModal = useCallback(() => setIsStudioModalOpen(true), []);
  const closeStudioModal = useCallback(() => setIsStudioModalOpen(false), []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      settings,
      mode: settings.mode,
      resolvedTheme,
      preset: settings.preset,
      textScale: settings.textScale,
      density: settings.density,
      lineHeight: settings.lineHeight || 'standard',
      readingMode: settings.readingMode,
      surfaceMode: settings.surfaceMode,
      reducedMotion: settings.reducedMotion,
      highContrast: settings.highContrast,
      ambientIntensity: settings.ambientIntensity,
      autoSchedule: settings.autoSchedule,
      activeWorkspaceProfile: settings.activeWorkspaceProfile,
      workspaceWidgets: sanitizeWorkspaceWidgets(settings.workspaceWidgets),
      isStudioModalOpen,
      openStudioModal,
      closeStudioModal,
      toggleTheme,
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
      updateSettings,
      resetToDefaults,
    }),
    [
      settings,
      resolvedTheme,
      isStudioModalOpen,
      openStudioModal,
      closeStudioModal,
      toggleTheme,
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
      updateSettings,
      resetToDefaults,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
