import type {
  ApprovalCategory,
  ApprovalRequest,
  AutomationJob,
  RfqStatus,
  RoleProfile,
  UserRole,
} from '../types/domain';

export const ROLE_PROFILES: Record<UserRole, RoleProfile> = {
  managing_director: {
    id: 'managing_director',
    title: 'Managing Director',
    department: 'Executive Governance',
    holderName: 'Hendra Wijaya',
    allowedTiers: ['PUBLIC', 'OPERATIONAL', 'FINANCE_RESTRICTED', 'AI_GOVERNANCE'],
    canApprove: [
      'quotation_delivery',
      'commercial_price',
      'contract_approval',
      'payment_authorization',
      'hs_classification',
      'supplier_commitment',
    ],
  },
  commercial_lead: {
    id: 'commercial_lead',
    title: 'Commercial Lead',
    department: 'Global Sales & RFQ',
    holderName: 'Nadia Kusuma',
    allowedTiers: ['PUBLIC', 'OPERATIONAL', 'AI_GOVERNANCE'],
    canApprove: ['quotation_delivery', 'commercial_price'],
  },
  procurement_officer: {
    id: 'procurement_officer',
    title: 'Procurement Officer',
    department: 'Sourcing & Suppliers',
    holderName: 'Bima Santoso',
    allowedTiers: ['PUBLIC', 'OPERATIONAL'],
    canApprove: ['supplier_commitment'],
  },
  finance_controller: {
    id: 'finance_controller',
    title: 'Finance Controller',
    department: 'Treasury & Costing',
    holderName: 'Ratna Permata',
    allowedTiers: ['PUBLIC', 'OPERATIONAL', 'FINANCE_RESTRICTED'],
    canApprove: ['commercial_price', 'payment_authorization'],
  },
  compliance_qc: {
    id: 'compliance_qc',
    title: 'Compliance & QC Lead',
    department: 'Regulatory & Quality',
    holderName: 'Dr. Arif Hidayat',
    allowedTiers: ['PUBLIC', 'OPERATIONAL', 'AI_GOVERNANCE'],
    canApprove: ['hs_classification'],
  },
};

export function canRoleApprove(role: UserRole, category: ApprovalCategory): boolean {
  const profile = ROLE_PROFILES[role];
  return profile ? profile.canApprove.includes(category) : false;
}

export function generatePermanentId(prefix: string, seq: number, year = 2026): string {
  const padded = String(seq).padStart(4, '0');
  return `${prefix}-${year}-${padded}`;
}

export function buildIdempotencyKey(eventType: string, entityId: string, version: number): string {
  return `${eventType}::${entityId}::v${version}`;
}

export function isDuplicateJob(existingJobs: AutomationJob[], idempotencyKey: string): boolean {
  return existingJobs.some((job) => job.idempotencyKey === idempotencyKey);
}

const VALID_RFQ_TRANSITIONS: Record<RfqStatus, RfqStatus[]> = {
  new: ['ai_triaged', 'costing', 'closed'],
  ai_triaged: ['costing', 'pending_approval', 'closed'],
  costing: ['pending_approval', 'closed'],
  pending_approval: ['quoted', 'costing', 'closed'],
  quoted: ['won', 'closed'],
  won: ['closed'],
  closed: [],
};

export function canTransitionRfqStatus(from: RfqStatus, to: RfqStatus): boolean {
  if (from === to) return true;
  return VALID_RFQ_TRANSITIONS[from].includes(to);
}

export function evaluateApprovalDecisionEligibility(
  approval: ApprovalRequest,
  role: UserRole
): { allowed: boolean; reason?: string } {
  if (approval.status !== 'pending') {
    return { allowed: false, reason: 'This request has already been decided.' };
  }
  if (!canRoleApprove(role, approval.category)) {
    return {
      allowed: false,
      reason: `${ROLE_PROFILES[role].title} does not hold approval authority for ${approval.category.replace('_', ' ')}.`,
    };
  }
  return { allowed: true };
}
