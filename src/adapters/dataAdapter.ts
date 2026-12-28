import type {
  ApprovalRequest,
  AuditLogEntry,
  AutomationJob,
  RfqRecord,
  SupplierRecord,
} from '../types/domain';

export interface WorkspaceSnapshot {
  rfqs: RfqRecord[];
  suppliers: SupplierRecord[];
  approvals: ApprovalRequest[];
  jobs: AutomationJob[];
  auditLogs: AuditLogEntry[];
  lastSyncedAt: string | null;
}

export interface DataAdapterStatus {
  adapterId: 'local_demo' | 'google_sheets_apps_script';
  label: string;
  mode: 'demo' | 'live' | 'not_configured';
  message: string;
}

export interface ComoviaDataAdapter {
  getStatus(): DataAdapterStatus;
  loadWorkspace(): Promise<WorkspaceSnapshot>;
  saveWorkspace(snapshot: WorkspaceSnapshot): Promise<void>;
  submitRfq(rfq: RfqRecord): Promise<{ ok: boolean; synced: boolean; message: string }>;
}
