import type { RfqRecord } from '../types/domain';
import type { ComoviaDataAdapter, DataAdapterStatus, WorkspaceSnapshot } from './dataAdapter';
import { isValidAppsScriptUrl } from '../utils/appsScriptUrl';
import { syncToAppsScriptGateway } from '../services/appsScriptIntegration';

/**
 * Modular Google Apps Script + Google Sheets integration adapter.
 * Routes mutations through the server-side Express proxy (`/api/gas/*`) to avoid
 * browser CORS errors and keep optional shared secrets server-side only.
 */
export interface AppsScriptConfig {
  gatewayBaseUrl?: string;
  serverConfigured?: boolean;
}

export const APPS_SCRIPT_ENDPOINT_CONTRACT = {
  healthCheck: 'POST /api/gas/test',
  rfqCreate: 'POST /api/gas/sync (action: rfq.create)',
  supplierUpsert: 'POST /api/gas/sync (action: supplier.upsert)',
  approvalDecide: 'POST /api/gas/sync (action: approval.decide)',
  workspaceSync: 'POST /api/gas/sync (action: workspace.sync)',
  auditAppend: 'POST /api/gas/sync (action: audit.append)',
} as const;

export function createGoogleSheetsAdapter(config: AppsScriptConfig = {}): ComoviaDataAdapter {
  const clientUrl = isValidAppsScriptUrl(config.gatewayBaseUrl || '')
    ? (config.gatewayBaseUrl || '').trim()
    : '';
  const configured = Boolean(clientUrl || config.serverConfigured);

  return {
    getStatus(): DataAdapterStatus {
      if (!configured) {
        return {
          adapterId: 'google_sheets_apps_script',
          label: 'Google Sheets & Apps Script Gateway',
          mode: 'not_configured',
          message:
            'Belum terhubung. Tempel Web App URL Google Apps Script (/exec) atau gunakan Sinkronisasi Langsung ke Google Sheets dengan akun Google Anda.',
        };
      }
      return {
        adapterId: 'google_sheets_apps_script',
        label: 'Google Sheets & Apps Script Gateway',
        mode: 'live',
        message: clientUrl
          ? `Terhubung ke Web App Apps Script (${clientUrl.slice(0, 56)}…).`
          : 'Terhubung ke Google Apps Script melalui server environment (APPS_SCRIPT_GATEWAY_URL).',
      };
    },

    async loadWorkspace(): Promise<WorkspaceSnapshot> {
      throw new Error('Use Direct Google Sheets Sync or Apps Script push endpoints for writes.');
    },

    async saveWorkspace(snapshot: WorkspaceSnapshot): Promise<void> {
      if (!configured) {
        throw new Error('Google Apps Script gateway belum terhubung.');
      }
      const res = await syncToAppsScriptGateway({
        gatewayUrl: clientUrl || undefined,
        action: 'workspace.sync',
        idempotencyKey: `workspace.sync::${snapshot.lastSyncedAt}`,
        payload: {
          rfqCount: snapshot.rfqs.length,
          supplierCount: snapshot.suppliers.length,
          approvalCount: snapshot.approvals.length,
          lastSyncedAt: snapshot.lastSyncedAt,
        },
      });
      if (!res.ok) {
        throw new Error(res.error || 'Failed to sync workspace to Apps Script.');
      }
    },

    async submitRfq(rfq: RfqRecord) {
      if (!configured) {
        return {
          ok: false,
          synced: false,
          message: 'Apps Script endpoint not configured; saved locally in demo adapter.',
        };
      }
      const res = await syncToAppsScriptGateway({
        gatewayUrl: clientUrl || undefined,
        action: 'rfq.create',
        idempotencyKey: `rfq.created::${rfq.recordId}::v${rfq.version}`,
        payload: rfq,
      });
      if (!res.ok) {
        return {
          ok: false,
          synced: false,
          message: res.error || 'Gateway sync failed; queued for retry.',
        };
      }
      return {
        ok: true,
        synced: true,
        message: `Synced ${rfq.recordId} to WB_OPERATIONAL via Apps Script.`,
      };
    },
  };
}
