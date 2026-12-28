import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildIdempotencyKey,
  canRoleApprove,
  canTransitionRfqStatus,
  evaluateApprovalDecisionEligibility,
  generatePermanentId,
  isDuplicateJob,
} from './workflowRules';

test('enforces role-based human approval gates', () => {
  assert.equal(canRoleApprove('managing_director', 'payment_authorization'), true);
  assert.equal(canRoleApprove('commercial_lead', 'payment_authorization'), false);
  assert.equal(canRoleApprove('compliance_qc', 'hs_classification'), true);
  assert.equal(canRoleApprove('procurement_officer', 'commercial_price'), false);
});

test('generates permanent IDs and prevents duplicate automation jobs', () => {
  assert.equal(generatePermanentId('RFQ', 42, 2026), 'RFQ-2026-0042');
  const key = buildIdempotencyKey('rfq.created', 'RFQ-2026-0042', 1);
  assert.equal(
    isDuplicateJob(
      [
        {
          recordId: 'JOB-1',
          orgId: 'ORG-TBG-COMOVIA',
          version: 1,
          eventType: 'rfq.created',
          idempotencyKey: key,
          payloadSummary: 'test',
          targetAdapter: 'sheets_sync',
          status: 'completed',
          attempts: 1,
          maxAttempts: 3,
          createdAt: '2026-12-25T00:00:00Z',
          updatedAt: '2026-12-25T00:00:00Z',
        },
      ],
      key
    ),
    true
  );
});

test('validates RFQ status transitions and approval eligibility', () => {
  assert.equal(canTransitionRfqStatus('new', 'costing'), true);
  assert.equal(canTransitionRfqStatus('closed', 'new'), false);

  const check = evaluateApprovalDecisionEligibility(
    {
      recordId: 'APR-1',
      orgId: 'ORG-TBG-COMOVIA',
      version: 1,
      createdAt: '2026-12-25T00:00:00Z',
      updatedAt: '2026-12-25T00:00:00Z',
      category: 'hs_classification',
      title: 'HS Check',
      summary: 'Verify HS code',
      relatedRecordId: 'RFQ-1',
      requestedByAgentOrRole: 'HS Agent',
      amountUsd: null,
      requiredRoles: ['compliance_qc'],
      status: 'pending',
    },
    'commercial_lead'
  );
  assert.equal(check.allowed, false);
});
