import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSlidingRateLimiter,
  extractBearerToken,
  shouldAttachAppsScriptSecret,
} from './serverSecurity';

test('extractBearerToken parses case-insensitive Bearer authorization headers', () => {
  assert.equal(extractBearerToken('Bearer abc.def.ghi'), 'abc.def.ghi');
  assert.equal(extractBearerToken('  bearer   token-123  '), 'token-123');
  assert.equal(extractBearerToken(['Bearer multi-1', 'Bearer multi-2']), 'multi-1');
  assert.equal(extractBearerToken('Basic dXNlcjpwYXNz'), null);
  assert.equal(extractBearerToken('Bearer   '), null);
  assert.equal(extractBearerToken(undefined), null);
});

test('shouldAttachAppsScriptSecret never leaks shared secret to arbitrary client-supplied URLs', () => {
  const configuredEnv = 'https://script.google.com/macros/s/AKfycb_OFFICIAL_COMPANY_DEPLOY/exec';
  const sameClient = 'https://script.google.com/macros/s/AKfycb_OFFICIAL_COMPANY_DEPLOY/exec?foo=bar';
  const foreignClient = 'https://script.google.com/macros/s/AKfycb_ATTACKER_DEPLOY/exec';

  assert.equal(shouldAttachAppsScriptSecret('env', configuredEnv, configuredEnv), true);
  assert.equal(shouldAttachAppsScriptSecret('client', sameClient, configuredEnv), true);
  assert.equal(shouldAttachAppsScriptSecret('client', foreignClient, configuredEnv), false);
  assert.equal(shouldAttachAppsScriptSecret('client', foreignClient, ''), false);
});

test('createSlidingRateLimiter enforces per-key window limits and bounds bucket map size', () => {
  const limiter = createSlidingRateLimiter({
    maxRequests: 2,
    windowMs: 60_000,
    maxBuckets: 10,
  });

  const t0 = 1_700_000_000_000;
  assert.equal(limiter.check('uid:u1', t0).allowed, true);
  assert.equal(limiter.check('uid:u1', t0 + 1000).allowed, true);
  const blocked = limiter.check('uid:u1', t0 + 2000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterMs > 0);

  // Different user remains unaffected
  assert.equal(limiter.check('uid:u2', t0 + 2000).allowed, true);

  // Window slides forward cleanly
  assert.equal(limiter.check('uid:u1', t0 + 60_001).allowed, true);

  // Filling past maxBuckets stays bounded without throwing
  for (let i = 0; i < 20; i++) {
    assert.equal(limiter.check(`uid:extra-${i}`, t0 + 70_000).allowed, true);
  }
});
