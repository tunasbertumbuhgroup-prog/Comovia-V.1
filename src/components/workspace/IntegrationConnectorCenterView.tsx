import React, { useMemo, useState } from 'react';
import { Network } from 'lucide-react';
import { V4_CONNECTOR_REGISTRY } from '../../utils/governanceRbac';
import type { ConnectorGroupKey, ConnectorLifecycleStatus } from '../../types/governanceV4';

const STATUS_LABELS: Record<ConnectorLifecycleStatus, string> = {
  not_configured: 'Not configured',
  available_for_setup: 'Available for setup',
  authorizing: 'Authorizing',
  connected_unverified: 'Connected - unverified',
  connected_verified: 'Connected - verified',
  degraded: 'Degraded',
  reauthorization_required: 'Reauthorization required',
  disconnected: 'Disconnected',
};

const GROUP_LABELS: Record<ConnectorGroupKey, string> = {
  identity: 'Identity',
  productivity: 'Productivity',
  trade_sourcing: 'Trade & Sourcing',
  communication: 'Communication',
  logistics: 'Logistics',
  payments_finance: 'Payments & Finance',
  trade_documentation: 'Trade Documentation',
  technology: 'Technology',
  ai_creative: 'AI & Creative',
};

export const IntegrationConnectorCenterView: React.FC = () => {
  const [groupFilter, setGroupFilter] = useState<'all' | ConnectorGroupKey>('all');

  const filtered = useMemo(
    () =>
      V4_CONNECTOR_REGISTRY.filter((c) => groupFilter === 'all' || c.group === groupFilter),
    [groupFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
            10. Integration &amp; System Connector Center
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
            8-State Business Platform Connectivity Registry
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Connected business accounts (Alibaba, DHL, FedEx, payment gateways, PSrE) are strictly
            separate from COMOVIA login identity per Master Golden Build Plan V4.0 §12.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
          <Network className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Secrets stored server-side only</span>
        </div>
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Provider Registry &amp; Manual Fallback Paths
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Zero connectors are marked <span className="font-mono">Connected - verified</span>{' '}
              without runtime verification proof.
            </p>
          </div>
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value as 'all' | ConnectorGroupKey)}
            aria-label="Filter connector group"
            className="h-8 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="all">All 9 groups</option>
            {(Object.keys(GROUP_LABELS) as ConnectorGroupKey[]).map((k) => (
              <option key={k} value={k}>
                {GROUP_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Connector</th>
                <th className="px-4 py-2.5 font-semibold">Group</th>
                <th className="px-4 py-2.5 font-semibold">Auth Model</th>
                <th className="px-4 py-2.5 font-semibold">8-State Status</th>
                <th className="px-4 py-2.5 font-semibold">Manual Fallback</th>
                <th className="px-4 py-2.5 font-semibold">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--bg-surface-hover)]">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--text-primary)]">{c.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{c.purpose}</p>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                    {GROUP_LABELS[c.group]}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
                    {c.authModel}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-primary)] whitespace-nowrap">
                    {STATUS_LABELS[c.status]}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{c.manualFallback}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                    {c.owner}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
