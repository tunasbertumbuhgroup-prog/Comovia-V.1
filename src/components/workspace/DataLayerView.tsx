import React from 'react';
import { Database, Lock, Plug } from 'lucide-react';
import { ZERO_SQL_WORKBOOKS } from '../../data/seedData';
import { APPS_SCRIPT_ENDPOINT_CONTRACT } from '../../adapters/googleSheetsAdapter';
import type { DataAdapterStatus } from '../../adapters/dataAdapter';
import type {
  ApprovalRequest,
  AuditLogEntry,
  RfqRecord,
  SupplierRecord,
} from '../../types/domain';
import type {
  DirectWorkbookConfig,
  SavedAppsScriptConfig,
} from '../../services/appsScriptIntegration';
import { CloudNotesPanel } from './CloudNotesPanel';
import { AppsScriptConnectorCard } from './AppsScriptConnectorCard';

interface Props {
  activeAdapter: DataAdapterStatus;
  sheetsAdapter: DataAdapterStatus;
  gasConfig: SavedAppsScriptConfig | null;
  serverGasConfigured: boolean;
  directWorkbook: DirectWorkbookConfig | null;
  rfqs: RfqRecord[];
  suppliers: SupplierRecord[];
  approvals: ApprovalRequest[];
  auditLogs: AuditLogEntry[];
  onGasConfigChange: (config: SavedAppsScriptConfig | null) => void;
  onDirectWorkbookChange: (config: DirectWorkbookConfig | null) => void;
  onLogAudit: (action: string, entityId: string, details: string) => void;
}

export const DataLayerView: React.FC<Props> = ({
  activeAdapter,
  sheetsAdapter,
  gasConfig,
  serverGasConfigured,
  directWorkbook,
  rfqs,
  suppliers,
  approvals,
  auditLogs,
  onGasConfigChange,
  onDirectWorkbookChange,
  onLogAudit,
}) => {
  const isLive = sheetsAdapter.mode === 'live';

  return (
    <div className="space-y-6">
      <div className="border-b border-[#0E1525]/10 pb-5">
        <p className="text-xs font-medium text-[#7A1F33]">
          Firebase Cloud Sync, Google Apps Script & Zero-SQL Adapters
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
          Cloud Notes & Data Adapters
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Private cloud-synced notes on Firebase Firestore paired with live Google Apps Script Gateway &amp; direct Google Sheets workbook sync.
        </p>
      </div>

      {/* Live Google Apps Script & Direct Sheets Sync Connector */}
      <AppsScriptConnectorCard
        gasConfig={gasConfig}
        serverGasConfigured={serverGasConfigured}
        directWorkbook={directWorkbook}
        rfqs={rfqs}
        suppliers={suppliers}
        approvals={approvals}
        auditLogs={auditLogs}
        onGasConfigChange={onGasConfigChange}
        onDirectWorkbookChange={onDirectWorkbookChange}
        onLogAudit={onLogAudit}
      />

      <CloudNotesPanel />

      {/* Adapter Status Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-[#0B1220]">
              <Database className="h-4 w-4 text-[#9B7B3A]" aria-hidden="true" />
              {activeAdapter.label}
            </p>
            <span className="font-mono text-[11px] font-semibold text-[#15803D]">ACTIVE (DEMO)</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#475569]">{activeAdapter.message}</p>
        </div>

        <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-[#0B1220]">
              <Plug className="h-4 w-4 text-[#7A1F33]" aria-hidden="true" />
              {sheetsAdapter.label}
            </p>
            <span
              className={`font-mono text-[11px] font-semibold ${
                isLive ? 'text-[#15803D]' : 'text-[#B45309]'
              }`}
            >
              {isLive ? 'CONNECTED' : 'NOT CONFIGURED'}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#475569]">{sheetsAdapter.message}</p>
        </div>
      </div>

      {/* Four Separate Workbooks */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {ZERO_SQL_WORKBOOKS.map((wb) => (
          <article key={wb.code} className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-xs font-semibold text-[#7A1F33]">{wb.code}</p>
              <span className="font-mono text-[11px] text-[#64748B]">{wb.tier}</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#0B1220]">
              {wb.title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">{wb.description}</p>
            <div className="mt-4 border-t border-[#0E1525]/10 pt-3">
              <p className="text-[11px] font-semibold text-[#0E1525]">Tabs / Relations</p>
              <p className="mt-1 font-mono text-[11px] text-[#475569]">
                {wb.sheets.join(' · ')}
              </p>
            </div>
            <div className="mt-3 flex items-start gap-2 text-[11px] text-[#64748B]">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9B7B3A]" aria-hidden="true" />
              <span>{wb.accessPolicy}</span>
            </div>
          </article>
        ))}
      </div>

      {/* Apps Script Server-Side Contract */}
      <section className="rounded-sm border border-[#0E1525]/12 bg-[#0B1220] p-6 text-[#F8F8F6]">
        <h2 className="font-display text-2xl font-semibold">
          Google Apps Script Gateway Endpoint Contract
        </h2>
        <p className="mt-1 text-xs text-[#CBD5E1]">
          All mutations enforce permanent IDs (<span className="font-mono">ORG-TBG-COMOVIA</span>), versioning, idempotency keys, and SSRF-safe server proxy validation.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(APPS_SCRIPT_ENDPOINT_CONTRACT).map(([name, route]) => (
            <div key={name} className="rounded-sm border border-white/10 bg-white/5 px-3 py-2.5">
              <p className="text-[11px] text-[#DAC088]">{name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-[#F8F8F6]">{route}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
