import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PERSONALIZATION,
  DEFAULT_WORKSPACE_WIDGETS,
  THEME_PRESETS,
  WORKSPACE_PROFILES,
} from './types';
import {
  isAutoScheduleDark,
  resolveTheme,
  sanitizeWorkspaceWidgets,
} from './themeEngine';

describe('Theme Engine & Resolution (Master Build Spec)', () => {
  it('TH-01: resolves explicit light and dark modes deterministically regardless of system preference', () => {
    assert.equal(resolveTheme('light', DEFAULT_PERSONALIZATION.autoSchedule, true), 'light');
    assert.equal(resolveTheme('light', DEFAULT_PERSONALIZATION.autoSchedule, false), 'light');
    assert.equal(resolveTheme('dark', DEFAULT_PERSONALIZATION.autoSchedule, true), 'dark');
    assert.equal(resolveTheme('dark', DEFAULT_PERSONALIZATION.autoSchedule, false), 'dark');
  });

  it('TH-04: resolves system mode accurately following OS preference', () => {
    assert.equal(resolveTheme('system', DEFAULT_PERSONALIZATION.autoSchedule, true), 'dark');
    assert.equal(resolveTheme('system', DEFAULT_PERSONALIZATION.autoSchedule, false), 'light');
  });

  it('TH-05: resolves auto schedule accurately across daylight, overnight & timezone ranges', () => {
    const schedule = {
      enabled: true,
      lightStartHour: 6,
      darkStartHour: 18,
      timezone: 'local',
    };

    const morning = new Date(2026, 11, 29, 10, 0, 0);
    assert.equal(resolveTheme('auto', schedule, false, morning), 'light');

    const nightEarly = new Date(2026, 11, 29, 2, 0, 0);
    assert.equal(resolveTheme('auto', schedule, false, nightEarly), 'dark');

    const nightLate = new Date(2026, 11, 29, 21, 0, 0);
    assert.equal(resolveTheme('auto', schedule, false, nightLate), 'dark');

    // Overnight inverse test (dark between 08:00 and 16:00 local)
    assert.equal(
      isAutoScheduleDark(
        { enabled: true, lightStartHour: 16, darkStartHour: 8, timezone: 'local' },
        new Date(2026, 11, 29, 12, 0, 0)
      ),
      true
    );

    // Explicit timezone resolution test (UTC 12:00 = 19:00 Asia/Jakarta -> dark)
    const utcNoon = new Date(Date.UTC(2026, 11, 29, 12, 0, 0));
    assert.equal(
      isAutoScheduleDark(
        { enabled: true, lightStartHour: 6, darkStartHour: 18, timezone: 'Asia/Jakarta' },
        utcNoon
      ),
      true
    );
  });

  it('PS-01: provides 6 curated theme presets with complete color tokens', () => {
    assert.equal(THEME_PRESETS.length, 6);
    const keys = THEME_PRESETS.map((p) => p.key);
    assert.ok(keys.includes('comovia-signature'));
    assert.ok(keys.includes('executive'));
    assert.ok(keys.includes('midnight-ambient'));
    assert.ok(keys.includes('soft-ambient'));
    assert.ok(keys.includes('future-clarity'));
    assert.ok(keys.includes('high-contrast'));

    for (const preset of THEME_PRESETS) {
      assert.ok(preset.labelId.length > 0);
      assert.ok(preset.previewColors.accent.startsWith('#'));
      assert.ok(preset.previewColors.canvas.startsWith('#'));
      assert.ok(preset.previewColors.surface.startsWith('#'));
    }
  });

  it('WS-01 & Security Negative Test: provides workspace profiles and strips invalid widget keys', () => {
    assert.equal(WORKSPACE_PROFILES.length, 6);
    const keys = WORKSPACE_PROFILES.map((w) => w.key);
    assert.ok(keys.includes('executive-overview'));
    assert.ok(keys.includes('daily-operations'));
    assert.ok(keys.includes('finance-monitoring'));
    assert.ok(keys.includes('inventory-monitoring'));
    assert.ok(keys.includes('project-monitoring'));
    assert.ok(keys.includes('personal-workspace'));

    const sanitized = sanitizeWorkspaceWidgets([
      { instanceId: 'bad', widgetKey: 'unauthorized-admin-backdoor', visible: true, order: 1 },
      { instanceId: 'wgt-02', widgetKey: 'approval-queue', visible: false, order: 1 },
    ]);

    assert.equal(sanitized.some((w) => (w.widgetKey as string) === 'unauthorized-admin-backdoor'), false);
    assert.equal(sanitized.length, DEFAULT_WORKSPACE_WIDGETS.length);
    assert.equal(sanitized[0].widgetKey, 'approval-queue');
    assert.equal(sanitized[0].visible, false);
  });
});
