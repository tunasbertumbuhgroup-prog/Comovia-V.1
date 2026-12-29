import React, { useMemo, useState } from 'react';
import { FileCheck2, Search } from 'lucide-react';
import type { PartnerDocumentRecord } from '../../types/partnerHub';
import { V4_DOCUMENT_TAXONOMY } from '../../utils/governanceRbac';

interface DocumentIntelligenceCenterViewProps {
  partnerDocuments?: PartnerDocumentRecord[];
}

export const DocumentIntelligenceCenterView: React.FC<DocumentIntelligenceCenterViewProps> = ({
  partnerDocuments = [],
}) => {
  const [classificationFilter, setClassificationFilter] = useState<'all' | 'Internal' | 'Confidential' | 'Restricted'>('all');
  const [query, setQuery] = useState('');

  const filteredTaxonomy = useMemo(() => {
    const q = query.trim().toLowerCase();
    return V4_DOCUMENT_TAXONOMY.filter((t) => {
      if (classificationFilter !== 'all' && t.defaultClassification !== classificationFilter) {
        return false;
      }
      if (!q) return true;
      return t.label.toLowerCase().includes(q) || t.examples.toLowerCase().includes(q);
    });
  }, [classificationFilter, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
            08. Administration &amp; Document Intelligence Center
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
            13-Category Taxonomy, ACL &amp; Verification Policy
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Quarantine validation, versioned ACL records, and legal retention standards per Master
            Golden Build Plan V4.0 §10.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
          <FileCheck2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span className="tabular-nums">{partnerDocuments.length} Partner Doc Records (DEMO)</span>
        </div>
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
        <strong className="font-semibold text-[var(--text-primary)]">Electronic Signature Notice:</strong>{' '}
        A scanned signature or company stamp image placed on a PDF is strictly a visual mark and is{' '}
        <strong>not</strong> a certified electronic signature. Legally binding signing workflows
        require an approved PSrE / e-signature provider with identity verification, exact document
        version binding, and legal review (currently <span className="font-mono">Not Configured</span>).
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Canonical Document Taxonomy (13 Categories)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              AI extraction creates untrusted drafts only; human confirmation is mandatory before approval.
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
                placeholder="Search category…"
                aria-label="Search document taxonomy"
                className="h-8 w-44 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <select
              value={classificationFilter}
              onChange={(e) =>
                setClassificationFilter(e.target.value as 'all' | 'Internal' | 'Confidential' | 'Restricted')
              }
              aria-label="Filter classification level"
              className="h-8 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="all">All classifications</option>
              <option value="Internal">Internal</option>
              <option value="Confidential">Confidential</option>
              <option value="Restricted">Restricted</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Category</th>
                <th className="px-4 py-2.5 font-semibold">Examples</th>
                <th className="px-4 py-2.5 font-semibold">Classification</th>
                <th className="px-4 py-2.5 font-semibold">Retention</th>
                <th className="px-4 py-2.5 font-semibold">Legal Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredTaxonomy.map((entry) => (
                <tr key={entry.key} className="hover:bg-[var(--bg-surface-hover)]">
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)] whitespace-nowrap">
                    {entry.label}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{entry.examples}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-primary)]">
                    {entry.defaultClassification}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                    {entry.retentionPolicy}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {entry.requiresLegalReview ? 'Required' : 'Standard'}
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
