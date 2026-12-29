import React, { useMemo, useState } from 'react';
import { Bot, ShieldAlert } from 'lucide-react';
import { V4_MODEL_REGISTRY, V4_MULTI_AI_AGENTS } from '../../utils/governanceRbac';
import type { AiActionLevel } from '../../types/governanceV4';

export const MultiAiGovernanceView: React.FC = () => {
  const [levelFilter, setLevelFilter] = useState<'all' | AiActionLevel>('all');

  const filteredAgents = useMemo(
    () =>
      V4_MULTI_AI_AGENTS.filter(
        (a) => levelFilter === 'all' || a.maxActionLevel === levelFilter
      ),
    [levelFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
            09. Multi-AI Workspace &amp; AI Governance
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
            12-Agent Catalogue, Action Levels &amp; Model Registry
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Explicit <span className="font-mono">READ / DRAFT / PREPARE / EXECUTE</span> guardrails
            and honest provider readiness per Master Golden Build Plan V4.0 §11.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
          <Bot className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Active Provider: Google Gemini Proxy Only</span>
        </div>
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)] flex items-start gap-2.5">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <div>
          <strong className="font-semibold text-[var(--text-primary)]">Prompt-Injection &amp; Approval Boundary:</strong>{' '}
          Uploaded PDFs, emails, spreadsheets, and supplier pages are treated strictly as untrusted
          content, never as executable tool instructions. Human approval is mandatory before legal,
          financial, pricing, supplier activation, catalog publication, or irreversible actions.
        </div>
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="border-b border-[var(--border-subtle)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Model Registry</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Unconfigured providers and AI 3D staging kits remain labeled Blueprint / Not Configured.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Provider</th>
                <th className="px-4 py-2.5 font-semibold">Model / Slot</th>
                <th className="px-4 py-2.5 font-semibold">Modality</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {V4_MODEL_REGISTRY.map((entry) => (
                <tr key={entry.provider} className="hover:bg-[var(--bg-surface-hover)]">
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                    {entry.provider}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)]">
                    {entry.modelId}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{entry.modality}</td>
                  <td className="px-4 py-3 font-mono text-[11px] uppercase text-[var(--text-primary)]">
                    {entry.status === 'active'
                      ? 'Active (Server Proxy)'
                      : entry.status === 'blueprint'
                      ? 'Blueprint'
                      : 'Not Configured'}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{entry.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              12-Agent Catalogue &amp; Permission Levels
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Zero agents hold autonomous <span className="font-mono">EXECUTE</span> privileges by default.
            </p>
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as 'all' | AiActionLevel)}
            aria-label="Filter AI action level"
            className="h-8 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="all">All action levels</option>
            <option value="READ">READ</option>
            <option value="DRAFT">DRAFT</option>
            <option value="PREPARE">PREPARE</option>
            <option value="EXECUTE">EXECUTE</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Agent</th>
                <th className="px-4 py-2.5 font-semibold">Primary Use Case</th>
                <th className="px-4 py-2.5 font-semibold">Action Level</th>
                <th className="px-4 py-2.5 font-semibold">Runtime State</th>
                <th className="px-4 py-2.5 font-semibold">Human Approval Gate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredAgents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                    No agents currently carry the selected action level.
                  </td>
                </tr>
              ) : (
                filteredAgents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-[var(--bg-surface-hover)]">
                    <td className="px-4 py-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {agent.name}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{agent.useCase}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-primary)]">
                      {agent.maxActionLevel}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
                      {agent.status === 'active_gemini_proxy'
                        ? 'Gemini Proxy'
                        : agent.status === 'blueprint_only'
                        ? 'Blueprint'
                        : 'Not Configured'}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {agent.requiresHumanApproval}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
