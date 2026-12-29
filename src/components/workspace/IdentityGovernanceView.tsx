import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  ALL_CANONICAL_ROLES,
  ALL_PERMISSION_VERBS,
  APPROVAL_MATRIX_BASELINE,
  CANONICAL_ROLE_LABELS,
  MEMBERSHIP_STATUS_LABELS,
  ROLE_PERMISSION_MATRIX,
} from '../../utils/governanceRbac';
import type {
  InternalMembershipRecord,
  WorkspaceModuleKey,
} from '../../types/governanceV4';

interface IdentityGovernanceViewProps {
  currentEmail?: string;
}

const MODULE_OPTIONS: { key: WorkspaceModuleKey; label: string }[] = [
  { key: 'command_center', label: 'Command Center' },
  { key: 'analytics_bi', label: 'Analytics & BI' },
  { key: 'commerce_sales', label: 'Commerce & Sales' },
  { key: 'partner_sourcing', label: 'Partner & Sourcing' },
  { key: 'product_quality', label: 'Product & Quality' },
  { key: 'operations_logistics', label: 'Operations & Logistics' },
  { key: 'finance_commercial', label: 'Finance & Commercial' },
  { key: 'documents_admin', label: 'Administration & Docs' },
  { key: 'multi_ai', label: 'Multi-AI Workspace' },
  { key: 'integrations', label: 'Integration Center' },
  { key: 'identity_governance', label: 'Identity Governance' },
  { key: 'audit_logs', label: 'Audit Logs' },
];

export const IdentityGovernanceView: React.FC<IdentityGovernanceViewProps> = ({
  currentEmail,
}) => {
  const [selectedModule, setSelectedModule] = useState<WorkspaceModuleKey>('commerce_sales');

  const demoMemberships: InternalMembershipRecord[] = [
    {
      membershipId: 'MEM-OWNER-001',
      internalUserId: 'uid-owner',
      email: currentEmail || 'tunasbertumbuhgroup@gmail.com',
      displayName: 'Primary Owner',
      division: 'Executive',
      role: 'director_owner',
      status: 'active',
      mfaRequired: true,
      mfaEnrolled: true,
      linkedProviders: [
        {
          providerId: 'google',
          providerUid: 'primary-owner',
          verifiedEmail: currentEmail || 'tunasbertumbuhgroup@gmail.com',
          linkedAt: '2026-12-29T00:00:00.000Z',
          proofVerified: true,
        },
      ],
      updatedAt: '2026-12-29T00:00:00.000Z',
      isDemoFixture: false,
    },
    {
      membershipId: 'MEM-DEMO-002',
      internalUserId: 'uid-demo-pending',
      email: 'reviewer.pending@demo.comovia.example',
      displayName: 'Awaiting Review Applicant',
      division: 'Sourcing & Compliance',
      role: 'supervisor',
      status: 'pending',
      mfaRequired: false,
      mfaEnrolled: false,
      linkedProviders: [],
      updatedAt: '2026-12-29T00:00:00.000Z',
      isDemoFixture: true,
    },
    {
      membershipId: 'MEM-DEMO-003',
      internalUserId: 'uid-demo-suspended',
      email: 'former.ops@demo.comovia.example',
      displayName: 'Suspended Operator Sample',
      division: 'Operations',
      role: 'staff_operator',
      status: 'suspended',
      mfaRequired: false,
      mfaEnrolled: false,
      linkedProviders: [],
      updatedAt: '2026-12-29T00:00:00.000Z',
      isDemoFixture: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)]">
            10. Identity, Membership &amp; RBAC Governance
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
            Internal Membership Lifecycle, 8-Role RBAC &amp; Approval Matrix
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Client-side role selection is disabled. Access requires verified identity and active
            server-resolved company membership per Master Golden Build Plan V4.0 §03–04.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Deny-by-default enforced</span>
        </div>
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
        <strong className="font-semibold text-[var(--text-primary)]">Account Linking &amp; Backend Note:</strong>{' '}
        Silent auto-merge by matching email is prohibited; linking requires verified proof on both
        identities, and unlinking the last recovery method is blocked. Server-side Firestore
        membership collection writes require project-level IAM beyond Starter Tier defaults.
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="border-b border-[var(--border-subtle)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Internal Membership Lifecycle (Active / Pending / Suspended Preview)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Member</th>
                <th className="px-4 py-2.5 font-semibold">Division</th>
                <th className="px-4 py-2.5 font-semibold">Role</th>
                <th className="px-4 py-2.5 font-semibold">Lifecycle Status</th>
                <th className="px-4 py-2.5 font-semibold">MFA</th>
                <th className="px-4 py-2.5 font-semibold">Data Origin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {demoMemberships.map((m) => (
                <tr key={m.membershipId} className="hover:bg-[var(--bg-surface-hover)]">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--text-primary)]">{m.displayName}</p>
                    <p className="font-mono text-[11px] text-[var(--text-muted)]">{m.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{m.division}</td>
                  <td className="px-4 py-3 text-[var(--text-primary)] whitespace-nowrap">
                    {CANONICAL_ROLE_LABELS[m.role]}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-primary)] whitespace-nowrap">
                    {MEMBERSHIP_STATUS_LABELS[m.status]}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)]">
                    {m.mfaEnrolled ? 'Enrolled' : 'Policy Pending'}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-muted)]">
                    {m.isDemoFixture ? 'DEMO' : 'Verified Owner'}
                  </td>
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
              8×8 Canonical RBAC Permission Matrix
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              System Administrator manages technical access but lacks default business/finance approval.
            </p>
          </div>
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value as WorkspaceModuleKey)}
            aria-label="Select module for RBAC matrix"
            className="h-8 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            {MODULE_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">Role</th>
                {ALL_PERMISSION_VERBS.map((verb) => (
                  <th key={verb} className="px-3 py-2.5 font-semibold text-center font-mono">
                    {verb}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {ALL_CANONICAL_ROLES.map((role) => {
                const granted = ROLE_PERMISSION_MATRIX[role]?.[selectedModule] ?? [];
                return (
                  <tr key={role} className="hover:bg-[var(--bg-surface-hover)]">
                    <td className="px-4 py-2.5 font-medium text-[var(--text-primary)] whitespace-nowrap">
                      {CANONICAL_ROLE_LABELS[role]}
                    </td>
                    {ALL_PERMISSION_VERBS.map((verb) => (
                      <td
                        key={verb}
                        className="px-3 py-2.5 text-center font-mono text-[11px]"
                      >
                        {granted.includes(verb) ? (
                          <span className="text-[var(--accent-primary)] font-semibold">ALLOW</span>
                        ) : (
                          <span className="text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="border-b border-[var(--border-subtle)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Approval Matrix &amp; Separation of Duties Baseline
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <th className="px-4 py-2.5 font-semibold">ID</th>
                <th className="px-4 py-2.5 font-semibold">Activity</th>
                <th className="px-4 py-2.5 font-semibold">Process Owner</th>
                <th className="px-4 py-2.5 font-semibold">Control Requirement</th>
                <th className="px-4 py-2.5 font-semibold">SoD / Re-auth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {APPROVAL_MATRIX_BASELINE.map((rule) => (
                <tr key={rule.id} className="hover:bg-[var(--bg-surface-hover)]">
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-muted)]">
                    {rule.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                    {rule.activity}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                    {rule.processOwner}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {rule.controlRequirement}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-primary)] whitespace-nowrap">
                    {rule.requiresSeparationOfDuties ? 'SoD' : 'Std'} ·{' '}
                    {rule.requiresReauth ? 'Re-auth' : 'Session'}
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
