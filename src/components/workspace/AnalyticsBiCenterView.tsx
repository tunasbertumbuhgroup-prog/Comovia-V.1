import React, { useMemo, useState } from 'react';
import { BarChart3, Search } from 'lucide-react';
import type {
  ApprovalRequest,
  ConnectedApp,
  ContactRecord,
  OrderRecord,
  PublishedCatalogItem,
  RfqRecord,
  SupplierRecord,
} from '../../types/domain';
import { V4_BI_DOMAINS } from '../../utils/governanceRbac';

interface AnalyticsBiCenterViewProps {
  rfqs: RfqRecord[];
  suppliers: SupplierRecord[];
  approvals: ApprovalRequest[];
  orders: OrderRecord[];
  contacts: ContactRecord[];
  catalogItems: PublishedCatalogItem[];
  connectedApps: ConnectedApp[];
}

export const AnalyticsBiCenterView: React.FC<AnalyticsBiCenterViewProps> = ({
  rfqs,
  suppliers,
  approvals,
  orders,
  contacts,
  catalogItems,
  connectedApps,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [query, setQuery] = useState('');

  const metrics = useMemo(() => {
    const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;
    const publishedCatalog = catalogItems.filter((c) => c.publishedToPublic).length;
    const configuredApps = connectedApps.filter((a) => a.enabled).length;
    const buyerContacts = contacts.filter((c) => c.type === 'buyer').length;

    return [
      {
        label: 'RFQ Records',
        value: String(rfqs.length),
        source: 'rfqs (Workspace Session)',
        confidence: 'DEMO / Local',
      },
      {
        label: 'Orders Queue',
        value: String(orders.length),
        source: 'orders (Workspace Session)',
        confidence: 'DEMO / Local',
      },
      {
        label: 'Supplier Records',
        value: String(suppliers.length),
        source: 'suppliers (Workspace Session)',
        confidence: 'DEMO / Local',
      },
      {
        label: 'Buyer Contacts',
        value: String(buyerContacts),
        source: 'contacts (Workspace Session)',
        confidence: 'DEMO / Local',
      },
      {
        label: 'Published Catalog',
        value: `${publishedCatalog} / ${catalogItems.length}`,
        source: 'catalogItems',
        confidence: 'DEMO / Local',
      },
      {
        label: 'Pending Approvals',
        value: String(pendingApprovals),
        source: 'approvals',
        confidence: 'DEMO / Local',
      },
      {
        label: 'Gross Margin / Revenue',
        value: 'Not Available',
        source: 'Finance Ledger (Not Connected)',
        confidence: 'Not Configured',
      },
      {
        label: 'Configured Connectors',
        value: `${configuredApps} / ${connectedApps.length}`,
        source: 'connectedApps',
        confidence: 'Unverified',
      },
    ];
  }, [rfqs, suppliers, approvals, orders, contacts, catalogItems, connectedApps]);

  const filteredDomains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return V4_BI_DOMAINS.filter((d) => {
      if (selectedDomain !== 'all' && d.key !== selectedDomain) return false;
      if (!q) return true;
      return (
        d.label.toLowerCase().includes(q) ||
        d.kpis.toLowerCase().includes(q) ||
        d.dataSource.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
      );
    });
  }, [selectedDomain, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
            02. Analytics &amp; Business Intelligence Center
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
            KPI Governance &amp; 10-Domain Registry
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Every figure traces to live workspace state. Financial ledgers, carrier telemetry, and
            token usage display <span className="font-mono">Not Available</span> until connected.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
          <BarChart3 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Data Mode: Local Workspace (DEMO)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <p className="text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              {m.label}
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {m.value}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              {m.source} · {m.confidence}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              KPI Governance Dictionary (10 Domains)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Explicit source, owner, and data confidence rules per Master Golden Plan V4.0 §09.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search domains or KPIs…"
                aria-label="Search BI domains or KPIs"
                className="h-8 w-48 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              aria-label="Filter BI domain"
              className="h-8 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="all">All 10 domains</option>
              {V4_BI_DOMAINS.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Domain</th>
                <th className="px-4 py-2.5 font-semibold">Defined KPIs</th>
                <th className="px-4 py-2.5 font-semibold">Canonical Source</th>
                <th className="px-4 py-2.5 font-semibold">Owner</th>
                <th className="px-4 py-2.5 font-semibold">Confidence &amp; Prohibition Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredDomains.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                    No BI domains match your filter.
                  </td>
                </tr>
              ) : (
                filteredDomains.map((d) => (
                  <tr key={d.key} className="hover:bg-[var(--bg-surface-hover)]">
                    <td className="px-4 py-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {d.label}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{d.kpis}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)]">
                      {d.dataSource}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                      {d.owner}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{d.confidenceRule}</td>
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
