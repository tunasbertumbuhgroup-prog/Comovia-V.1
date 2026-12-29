import React, { useMemo } from 'react';
import {
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  FileSpreadsheet,
  Sliders,
  Zap,
  FileText,
  Calculator,
  Bot,
  Database,
} from 'lucide-react';
import type {
  ApprovalRequest,
  AuditLogEntry,
  AutomationJob,
  RfqRecord,
  SupplierRecord,
  UserRole,
} from '../../types/domain';
import { ROLE_PROFILES } from '../../utils/workflowRules';
import { useTheme } from '../../theme/ThemeContext';
import { WORKSPACE_PROFILES, type WorkspaceWidgetKey } from '../../theme/types';

interface Props {
  role: UserRole;
  rfqs: RfqRecord[];
  suppliers: SupplierRecord[];
  approvals: ApprovalRequest[];
  jobs: AutomationJob[];
  auditLogs: AuditLogEntry[];
  isGasConnected?: boolean;
  onNavigate: (tab: 'rfqs' | 'suppliers' | 'costing' | 'agents' | 'automation' | 'dataLayer') => void;
}

export const WorkspaceOverview: React.FC<Props> = ({
  role,
  rfqs,
  suppliers,
  approvals,
  jobs,
  auditLogs,
  isGasConnected = false,
  onNavigate,
}) => {
  const {
    activeWorkspaceProfile,
    workspaceWidgets,
    openStudioModal,
  } = useTheme();

  const roleProfile = ROLE_PROFILES[role];
  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const failedJobs = jobs.filter((j) => j.status === 'failed');
  const totalVolumeMt = rfqs.reduce((acc, r) => acc + r.quantityMt, 0);
  const canViewFinance = roleProfile.allowedTiers.includes('FINANCE_RESTRICTED');
  const totalEstimatedUsd = rfqs.reduce((acc, r) => acc + (r.estimatedValueUsd ?? 0), 0);

  const activeProfileMeta = WORKSPACE_PROFILES.find((wp) => wp.key === activeWorkspaceProfile);

  const visibleWidgetKeys = useMemo(
    () =>
      [...workspaceWidgets]
        .filter((w) => w.visible)
        .sort((a, b) => a.order - b.order)
        .map((w) => w.widgetKey),
    [workspaceWidgets]
  );

  const renderWidget = (widgetKey: WorkspaceWidgetKey): React.ReactNode => {
    if (widgetKey === 'kpi-strip') {
      return (
        <div key="kpi-strip" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
            <p className="text-xs font-medium text-[#64748B]">Active Buyer RFQs (DEMO)</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-[#0B1220] tabular-nums">
              {rfqs.length}
            </p>
            <p className="mt-1 text-xs text-[#475569] tabular-nums">{totalVolumeMt} MT total demand</p>
          </div>

          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
            <p className="text-xs font-medium text-[#64748B]">Estimated Pipeline (USD · DEMO)</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-[#0B1220] tabular-nums">
              {canViewFinance ? `$${totalEstimatedUsd.toLocaleString('en-US')}` : 'Restricted'}
            </p>
            <p className="mt-1 text-xs text-[#475569]">
              {canViewFinance
                ? 'Demo estimate · verify in costing'
                : 'Requires Finance or MD role'}
            </p>
          </div>

          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
            <p className="text-xs font-medium text-[#64748B]">Pending Human Approvals</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-[#7A1F33] tabular-nums">
              {pendingApprovals.length}
            </p>
            <p className="mt-1 text-xs text-[#475569]">Mandatory executive gates</p>
          </div>

          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
            <p className="text-xs font-medium text-[#64748B]">Suppliers & Jobs (DEMO)</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-[#0B1220] tabular-nums">
              {suppliers.length}
            </p>
            <p className="mt-1 text-xs text-[#475569] tabular-nums">
              {failedJobs.length} job{failedJobs.length === 1 ? '' : 's'} awaiting adapter config
            </p>
          </div>
        </div>
      );
    }

    if (widgetKey === 'approval-queue') {
      return (
        <section key="approval-queue" className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#0E1525]/10 pb-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
              Human Approval Queue
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('automation')}
              className="text-xs font-semibold text-[#7A1F33] hover:underline whitespace-nowrap"
            >
              Review All ({pendingApprovals.length})
            </button>
          </div>

          {pendingApprovals.length === 0 ? (
            <div className="flex items-center gap-3 py-8 text-sm text-[#475569]">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>All approval gates have been resolved.</span>
            </div>
          ) : (
            <ul className="divide-y divide-[#0E1525]/10">
              {pendingApprovals.map((apr) => (
                <li key={apr.recordId} className="flex items-start justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#64748B]">
                      <span className="font-mono">{apr.recordId}</span> ·{' '}
                      {apr.category.replace('_', ' ')} · {apr.relatedRecordId}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#0B1220]">{apr.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{apr.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('automation')}
                    className="shrink-0 rounded-sm border border-[#0E1525]/20 px-3 py-1.5 text-xs font-medium text-[#0B1220] hover:bg-[#0B1220] hover:text-white transition-colors"
                  >
                    Inspect
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      );
    }

    if (widgetKey === 'audit-activity') {
      return (
        <section key="audit-activity" className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#0E1525]/10 pb-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
              Audit History
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('dataLayer')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0B1220]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Schemas</span>
            </button>
          </div>

          <ul className="divide-y divide-[#0E1525]/10">
            {auditLogs.slice(0, 5).map((log) => (
              <li key={log.recordId} className="py-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <span className="font-mono font-medium text-[#0E1525]">{log.action}</span>
                  <span className="font-mono">{log.entityId}</span>
                </div>
                <p className="mt-1 text-xs text-[#334155]">{log.details}</p>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  {log.actor} · {log.dataTier}
                </p>
              </li>
            ))}
          </ul>

          {isGasConnected ? (
            <div className="mt-4 flex items-center justify-between gap-2.5 rounded-sm border border-emerald-200 dark:border-emerald-700/50 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-900 dark:text-emerald-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Google Apps Script gateway terhubung &amp; siap sinkronisasi.</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('dataLayer')}
                className="shrink-0 font-semibold text-emerald-900 dark:text-emerald-300 underline hover:text-emerald-700"
              >
                Kelola
              </button>
            </div>
          ) : (
            failedJobs.length > 0 && (
              <div className="mt-4 flex flex-col gap-2 rounded-sm border border-[#B45309]/30 dark:border-amber-700/50 bg-[#FFFBEB] dark:bg-amber-950/40 p-3 text-xs text-[#92400E] dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Google Apps Script belum terhubung. {failedJobs.length} job sinkronisasi tertunda aman di mode lokal.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('dataLayer')}
                  className="inline-flex shrink-0 items-center gap-1 self-start rounded-sm bg-[#7A1F33] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#932A41] sm:self-center"
                >
                  <span>Hubungkan Sekarang</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )
          )}
        </section>
      );
    }

    // quick-actions widget
    return (
      <section key="quick-actions" className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0E1525]/10 pb-4">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#7A1F33]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
              Quick Actions &amp; Adapter Status
            </h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isGasConnected
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
            }`}
          >
            {isGasConnected ? 'Live Adapter Active' : 'Local Safe Adapter (DEMO)'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('rfqs')}
            className="flex items-center justify-between rounded-sm border border-[#0E1525]/12 bg-[#FAF9F6] p-3.5 text-left hover:border-[#7A1F33] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-[#7A1F33]" />
              <div>
                <p className="font-semibold text-[#0B1220]">Buyer RFQs</p>
                <p className="text-[11px] text-[#475569]">{rfqs.length} records</p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('costing')}
            className="flex items-center justify-between rounded-sm border border-[#0E1525]/12 bg-[#FAF9F6] p-3.5 text-left hover:border-[#7A1F33] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Calculator className="h-4 w-4 text-[#7A1F33]" />
              <div>
                <p className="font-semibold text-[#0B1220]">Costing Engine</p>
                <p className="text-[11px] text-[#475569]">Deterministic FOB/CIF</p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('agents')}
            className="flex items-center justify-between rounded-sm border border-[#0E1525]/12 bg-[#FAF9F6] p-3.5 text-left hover:border-[#7A1F33] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Bot className="h-4 w-4 text-[#7A1F33]" />
              <div>
                <p className="font-semibold text-[#0B1220]">AI Trade Agents</p>
                <p className="text-[11px] text-[#475569]">Human-governed</p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dataLayer')}
            className="flex items-center justify-between rounded-sm border border-[#0E1525]/12 bg-[#FAF9F6] p-3.5 text-left hover:border-[#7A1F33] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Database className="h-4 w-4 text-[#7A1F33]" />
              <div>
                <p className="font-semibold text-[#0B1220]">Zero-SQL &amp; Notes</p>
                <p className="text-[11px] text-[#475569]">Firestore &amp; Sheets</p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" />
          </button>
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-8">
      {/* Executive Role Banner */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E1525]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#7A1F33]">
            Demo Dataset · Active Role: {roleProfile.title} · Profile: {activeProfileMeta?.labelEn || activeWorkspaceProfile}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
            Operations &amp; Governance Overview
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Signed in as {roleProfile.holderName} ({roleProfile.department}) · Allowed tiers:{' '}
            <span className="font-mono text-xs text-[#0E1525]">
              {roleProfile.allowedTiers.join(' · ')}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-end">
          <button
            type="button"
            onClick={openStudioModal}
            data-testid="overview-customize-btn"
            className="inline-flex items-center gap-2 rounded-sm border border-[#0E1525]/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B1220] hover:border-[#7A1F33] transition-colors whitespace-nowrap"
          >
            <Sliders className="h-3.5 w-3.5 text-[#7A1F33]" aria-hidden="true" />
            <span>Customize</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('costing')}
            className="inline-flex items-center gap-2 rounded-sm bg-[#7A1F33] px-4 py-2.5 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41] transition-colors whitespace-nowrap"
          >
            <span>Open Costing Engine</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {visibleWidgetKeys.length === 0 ? (
        <div className="rounded-sm border border-[#0E1525]/12 bg-white p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0B1220]">
            All overview widgets are currently hidden.
          </p>
          <p className="text-xs text-[#475569]">
            Open Experience Center → Workspace &amp; Widgets Studio to show or restore widgets.
          </p>
          <button
            type="button"
            onClick={openStudioModal}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-white"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Open Widget Studio</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleWidgetKeys.map((key) => renderWidget(key))}
        </div>
      )}
    </div>
  );
};
