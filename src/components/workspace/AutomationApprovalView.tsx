import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ShieldAlert } from 'lucide-react';
import type {
  ApprovalRequest,
  AuditLogEntry,
  AutomationJob,
  UserRole,
} from '../../types/domain';
import { evaluateApprovalDecisionEligibility, ROLE_PROFILES } from '../../utils/workflowRules';

interface Props {
  role: UserRole;
  approvals: ApprovalRequest[];
  jobs: AutomationJob[];
  auditLogs: AuditLogEntry[];
  onDecideApproval: (recordId: string, decision: 'approved' | 'rejected', note: string) => void;
  onRetryJob: (recordId: string) => void;
}

export const AutomationApprovalView: React.FC<Props> = ({
  role,
  approvals,
  jobs,
  auditLogs,
  onDecideApproval,
  onRetryJob,
}) => {
  const [decisionNote, setDecisionNote] = useState('');
  const [activeError, setActiveError] = useState<string | null>(null);

  const handleDecision = (apr: ApprovalRequest, decision: 'approved' | 'rejected') => {
    const check = evaluateApprovalDecisionEligibility(apr, role);
    if (!check.allowed) {
      setActiveError(check.reason ?? 'Not permitted.');
      return;
    }
    setActiveError(null);
    onDecideApproval(apr.recordId, decision, decisionNote.trim());
    setDecisionNote('');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#0E1525]/10 pb-5">
        <p className="text-xs font-medium text-[#7A1F33]">
          WB_AI_GOVERNANCE · Active Role: {ROLE_PROFILES[role].title}
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
          Human Approvals & Event Automation
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Mandatory authorization gates protect prices, HS codes, contracts, supplier commitments, and payments.
        </p>
      </div>

      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-sm border border-[#B91C1C]/30 bg-[#FEF2F2] p-4 text-xs text-[#991B1B]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      {/* Mandatory Human Approval Queue */}
      <section className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#0E1525]/10 pb-4 sm:flex-row sm:items-center">
          <h2 className="font-display text-2xl font-semibold text-[#0B1220]">
            Approval Queue
          </h2>
          <input
            type="text"
            aria-label="Optional decision note"
            value={decisionNote}
            onChange={(e) => setDecisionNote(e.target.value)}
            placeholder="Optional review note before approve/reject..."
            className="w-full sm:w-80 rounded-sm border border-[#0E1525]/15 bg-[#F8F8F6] px-3 py-1.5 text-xs"
          />
        </div>

        <ul className="divide-y divide-[#0E1525]/10">
          {approvals.map((apr) => {
            const check = evaluateApprovalDecisionEligibility(apr, role);
            return (
              <li key={apr.recordId} className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 max-w-2xl">
                  <p className="text-[11px] text-[#64748B]">
                    <span className="font-mono font-semibold text-[#7A1F33]">{apr.recordId}</span> ·{' '}
                    {apr.category.replace('_', ' ')} · Related:{' '}
                    <span className="font-mono">{apr.relatedRecordId}</span>
                    {apr.amountUsd !== null && (
                      <>
                        {' '}
                        ·{' '}
                        <span className="font-mono text-[#0B1220]">
                          ${apr.amountUsd.toLocaleString('en-US')}
                        </span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-[#0B1220]">{apr.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">{apr.summary}</p>
                  <p className="mt-1.5 text-[11px] text-[#64748B]">
                    Requested by: {apr.requestedByAgentOrRole} · Authorized roles:{' '}
                    {apr.requiredRoles.map((r) => ROLE_PROFILES[r].title).join(', ')}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {apr.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDecision(apr, 'approved')}
                        title={check.reason}
                        className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors ${
                          check.allowed
                            ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                            : 'border border-[#0E1525]/15 bg-[#F1F2F4] text-[#64748B]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecision(apr, 'rejected')}
                        title={check.reason}
                        className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          check.allowed
                            ? 'border-[#B91C1C]/40 text-[#B91C1C] hover:bg-[#FEF2F2]'
                            : 'border-[#0E1525]/15 bg-[#F1F2F4] text-[#64748B]'
                        }`}
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reject</span>
                      </button>
                    </>
                  ) : (
                    <span
                      className={`text-xs font-semibold ${
                        apr.status === 'approved' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {apr.status === 'approved' ? 'Approved' : 'Rejected'} · {apr.decidedBy}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Event-Driven Automation Job Queue */}
      <section className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
        <h2 className="font-display text-2xl font-semibold text-[#0B1220] border-b border-[#0E1525]/10 pb-3">
          Automation Job Queue
        </h2>
        <div className="clean-scroll mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#0E1525]/10 text-[#64748B]">
                <th className="py-2.5 pr-3 font-semibold">Event / Idempotency Key</th>
                <th className="py-2.5 px-3 font-semibold">Summary</th>
                <th className="py-2.5 px-3 font-semibold">Target</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 pl-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0E1525]/10">
              {jobs.map((job) => (
                <tr key={job.recordId}>
                  <td className="py-3 pr-3">
                    <p className="font-mono font-semibold text-[#0B1220]">{job.eventType}</p>
                    <p className="font-mono text-[10px] text-[#64748B]">{job.idempotencyKey}</p>
                  </td>
                  <td className="py-3 px-3 text-[#334155]">
                    <p>{job.payloadSummary}</p>
                    {job.lastError && (
                      <p className="mt-0.5 text-[11px] text-[#B45309]">{job.lastError}</p>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono text-[#475569]">{job.targetAdapter}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`font-medium ${
                        job.status === 'completed'
                          ? 'text-[#15803D]'
                          : job.status === 'failed'
                          ? 'text-[#B91C1C]'
                          : 'text-[#B45309]'
                      }`}
                    >
                      {job.status} ({job.attempts}/{job.maxAttempts})
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    {job.status === 'failed' && (
                      <button
                        type="button"
                        onClick={() => onRetryJob(job.recordId)}
                        className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/20 px-2.5 py-1 text-[11px] font-medium text-[#0B1220] hover:bg-[#0B1220] hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Retry
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Immutable Audit Trail */}
      <section className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
        <h2 className="font-display text-2xl font-semibold text-[#0B1220] border-b border-[#0E1525]/10 pb-3">
          Immutable Audit Log
        </h2>
        <div className="clean-scroll mt-3 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#0E1525]/10 text-[#64748B]">
                <th className="py-2 pr-3 font-semibold">Timestamp</th>
                <th className="py-2 px-3 font-semibold">Actor</th>
                <th className="py-2 px-3 font-semibold">Action</th>
                <th className="py-2 px-3 font-semibold">Entity</th>
                <th className="py-2 pl-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0E1525]/10">
              {auditLogs.map((log) => (
                <tr key={log.recordId}>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                    {log.timestamp.replace('T', ' ').slice(0, 19)}
                  </td>
                  <td className="py-2.5 px-3 text-[#0B1220] whitespace-nowrap">{log.actor}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#7A1F33]">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-[#0E1525]">
                    {log.entityId}
                  </td>
                  <td className="py-2.5 pl-3 text-[#334155]">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
