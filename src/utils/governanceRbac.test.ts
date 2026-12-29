import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canApproveWithSeparationOfDuties,
  canLinkProviderAccount,
  canUnlinkProviderAccount,
  evaluateInternalAccess,
  hasPermission,
} from './governanceRbac';
import type { LinkedAuthProvider } from '../types/governanceV4';

test('evaluateInternalAccess blocks unauthenticated and unverified email accounts', () => {
  const unauth = evaluateInternalAccess({
    authenticated: false,
    emailVerified: false,
    membership: { status: 'active', role: 'director_owner' },
  });
  assert.equal(unauth.allowed, false);
  assert.equal(unauth.reasonCode, 'UNAUTHENTICATED');

  const unverified = evaluateInternalAccess({
    authenticated: true,
    emailVerified: false,
    membership: { status: 'active', role: 'director_owner' },
  });
  assert.equal(unverified.allowed, false);
  assert.equal(unverified.reasonCode, 'EMAIL_NOT_VERIFIED');
});

test('evaluateInternalAccess blocks non-active membership lifecycle states', () => {
  const statuses = [
    ['invited', 'MEMBERSHIP_INVITED'],
    ['pending', 'MEMBERSHIP_PENDING'],
    ['suspended', 'MEMBERSHIP_SUSPENDED'],
    ['revoked', 'MEMBERSHIP_REVOKED'],
  ] as const;

  for (const [status, expectedCode] of statuses) {
    const res = evaluateInternalAccess({
      authenticated: true,
      emailVerified: true,
      membership: { status, role: 'division_manager' },
      moduleKey: 'commerce_sales',
      verb: 'read',
    });
    assert.equal(res.allowed, false);
    assert.equal(res.reasonCode, expectedCode);
  }

  const noMembership = evaluateInternalAccess({
    authenticated: true,
    emailVerified: true,
    membership: null,
  });
  assert.equal(noMembership.allowed, false);
  assert.equal(noMembership.reasonCode, 'NO_MEMBERSHIP');
});

test('RBAC matrix enforces deny-by-default & separates System Admin from business approval', () => {
  assert.equal(hasPermission('system_admin', 'identity_governance', 'manage_access'), true);
  assert.equal(hasPermission('system_admin', 'finance_commercial', 'approve'), false);
  assert.equal(hasPermission('system_admin', 'commerce_sales', 'approve'), false);
  assert.equal(hasPermission('staff_operator', 'identity_governance', 'manage_access'), false);
  assert.equal(hasPermission('auditor', 'commerce_sales', 'edit'), false);
  assert.equal(hasPermission('auditor', 'audit_logs', 'export'), true);
  assert.equal(hasPermission('viewer', 'audit_logs', 'read'), false);
  assert.equal(hasPermission('finance', 'finance_commercial', 'approve'), true);
});

test('Separation of Duties blocks creator self-approval', () => {
  const blocked = canApproveWithSeparationOfDuties({
    approverUserId: 'usr-100',
    creatorUserId: 'usr-100',
    approverRole: 'division_manager',
    moduleKey: 'commerce_sales',
    requiresSeparationOfDuties: true,
  });
  assert.equal(blocked.allowed, false);

  const allowed = canApproveWithSeparationOfDuties({
    approverUserId: 'usr-200',
    creatorUserId: 'usr-100',
    approverRole: 'division_manager',
    moduleKey: 'commerce_sales',
    requiresSeparationOfDuties: true,
  });
  assert.equal(allowed.allowed, true);
});

test('Account linking prevents silent email auto-merge, collisions, and last-method lockout', () => {
  const google: LinkedAuthProvider = {
    providerId: 'google',
    providerUid: 'g-1',
    verifiedEmail: 'ops@comovia.example',
    linkedAt: '2026-12-29T00:00:00.000Z',
    proofVerified: true,
  };
  const msUnverified: LinkedAuthProvider = {
    providerId: 'microsoft',
    providerUid: 'ms-1',
    verifiedEmail: 'ops@comovia.example',
    linkedAt: '2026-12-29T00:00:00.000Z',
    proofVerified: false,
  };
  const msVerified: LinkedAuthProvider = { ...msUnverified, proofVerified: true };

  assert.equal(
    canLinkProviderAccount({
      existingProviders: [google],
      candidate: msUnverified,
      currentUserConfirmedSession: true,
      candidateProofVerified: false,
      currentInternalUserId: 'u-1',
    }).allowed,
    false
  );

  assert.equal(
    canLinkProviderAccount({
      existingProviders: [google],
      candidate: msVerified,
      currentUserConfirmedSession: true,
      candidateProofVerified: true,
      existingOwnerUserIdForCandidate: 'u-2',
      currentInternalUserId: 'u-1',
    }).allowed,
    false
  );

  assert.equal(
    canLinkProviderAccount({
      existingProviders: [google],
      candidate: msVerified,
      currentUserConfirmedSession: true,
      candidateProofVerified: true,
      currentInternalUserId: 'u-1',
    }).allowed,
    true
  );

  assert.equal(
    canUnlinkProviderAccount({
      existingProviders: [google],
      providerIdToRemove: 'google',
      providerUidToRemove: 'g-1',
      reauthenticated: true,
    }).allowed,
    false
  );

  assert.equal(
    canUnlinkProviderAccount({
      existingProviders: [google, msVerified],
      providerIdToRemove: 'google',
      providerUidToRemove: 'g-1',
      reauthenticated: false,
    }).allowed,
    false
  );

  assert.equal(
    canUnlinkProviderAccount({
      existingProviders: [google, msVerified],
      providerIdToRemove: 'google',
      providerUidToRemove: 'g-1',
      reauthenticated: true,
    }).allowed,
    true
  );
});
