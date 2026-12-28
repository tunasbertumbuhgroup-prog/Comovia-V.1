import {
  SEED_APPROVALS,
  SEED_AUDIT_LOGS,
  SEED_AUTOMATION_JOBS,
  SEED_RFQS,
  SEED_SUPPLIERS,
} from '../data/seedData';
import { idbGet, idbSet, queueOfflineRfq } from '../services/offlineDb';
import type { RfqRecord } from '../types/domain';
import type { ComoviaDataAdapter, DataAdapterStatus, WorkspaceSnapshot } from './dataAdapter';

const WORKSPACE_KEY = 'workspace_v1';

export function createLocalDemoAdapter(): ComoviaDataAdapter {
  return {
    getStatus(): DataAdapterStatus {
      return {
        adapterId: 'local_demo',
        label: 'Local Demo Store (IndexedDB)',
        mode: 'demo',
        message:
          'Operating on local demonstration dataset with IndexedDB persistence. Live Google Sheets sync is not yet connected.',
      };
    },

    async loadWorkspace(): Promise<WorkspaceSnapshot> {
      const cached = await idbGet<WorkspaceSnapshot>(WORKSPACE_KEY);
      if (cached && Array.isArray(cached.rfqs) && cached.rfqs.length > 0) {
        return cached;
      }
      const seeded: WorkspaceSnapshot = {
        rfqs: SEED_RFQS,
        suppliers: SEED_SUPPLIERS,
        approvals: SEED_APPROVALS,
        jobs: SEED_AUTOMATION_JOBS,
        auditLogs: SEED_AUDIT_LOGS,
        lastSyncedAt: new Date().toISOString(),
      };
      await idbSet(WORKSPACE_KEY, seeded);
      return seeded;
    },

    async saveWorkspace(snapshot: WorkspaceSnapshot): Promise<void> {
      await idbSet(WORKSPACE_KEY, {
        ...snapshot,
        lastSyncedAt: new Date().toISOString(),
      });
    },

    async submitRfq(rfq: RfqRecord) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await queueOfflineRfq(rfq);
        return {
          ok: true,
          synced: false,
          message: 'Saved offline in IndexedDB outbox. Will sync automatically when connectivity returns.',
        };
      }
      return {
        ok: true,
        synced: true,
        message: `Stored ${rfq.recordId} in Local Demo Store (IndexedDB).`,
      };
    },
  };
}
