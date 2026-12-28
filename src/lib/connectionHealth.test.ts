import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyFirestoreError,
  computeBackoffMs,
  createConnectionChecker,
} from './connectionHealth';

describe('connectionHealth', () => {
  it('classifies permanent auth/permission errors without retrying', async () => {
    const perm = classifyFirestoreError({ code: 'permission-denied', message: 'Missing or insufficient permissions.' });
    assert.equal(perm.status, 'permission_error');
    assert.equal(perm.retryable, false);
    assert.equal(perm.backendReachable, true);

    const unauth = classifyFirestoreError({ code: 'unauthenticated', message: 'Auth required' });
    assert.equal(unauth.status, 'authentication_required');
    assert.equal(unauth.retryable, false);

    let probeCalls = 0;
    const checker = createConnectionChecker({
      probe: async () => {
        probeCalls++;
        throw Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
      },
      sleep: async () => {},
    });

    const result = await checker.check();
    assert.equal(probeCalls, 1);
    assert.equal(result.status, 'permission_error');
    assert.equal(result.attempts, 1);
    assert.equal(result.backendReachable, true);
  });

  it('retries transient unavailable errors up to 3 bounded attempts with backoff and succeeds', async () => {
    let calls = 0;
    const sleeps: number[] = [];
    const checker = createConnectionChecker({
      probe: async () => {
        calls++;
        if (calls < 3) {
          throw Object.assign(new Error('Failed to get document because the client is offline.'), {
            code: 'unavailable',
          });
        }
        return { exists: false };
      },
      sleep: async (ms) => {
        sleeps.push(ms);
      },
      rand: () => 0.5,
      baseBackoffMs: 100,
    });

    const result = await checker.check();
    assert.equal(calls, 3);
    assert.equal(sleeps.length, 2);
    assert.equal(sleeps[0], 113);
    assert.equal(sleeps[1], 225);
    assert.equal(result.status, 'connected');
    assert.equal(result.attempts, 3);
  });

  it('prevents overlapping concurrent checks', async () => {
    let calls = 0;
    let release!: () => void;
    const gate = new Promise<void>((r) => {
      release = r;
    });

    const checker = createConnectionChecker({
      probe: async () => {
        calls++;
        await gate;
      },
    });

    const p1 = checker.check();
    const p2 = checker.check();
    release();
    const [r1, r2] = await Promise.all([p1, p2]);
    assert.equal(calls, 1);
    assert.equal(r1.status, 'connected');
    assert.equal(r2.status, 'connected');
  });

  it('ignores stale resolution after timeout and does not flip status to connected', async () => {
    let resolveSlow!: () => void;
    const checker = createConnectionChecker({
      probe: () =>
        new Promise<void>((r) => {
          resolveSlow = r;
        }),
      timeoutMs: 25,
      maxAttempts: 1,
      sleep: async () => {},
    });

    const res = await checker.check();
    assert.equal(res.status, 'unavailable');
    assert.equal(res.lastErrorCode, 'deadline-exceeded');

    // Late resolution of underlying SDK promise must not falsely overwrite status to connected
    resolveSlow();
    await new Promise((r) => setTimeout(r, 15));
    assert.equal(checker.getState().status, 'unavailable');
  });

  it('handles offline browser hint cleanly without burning probes', async () => {
    let calls = 0;
    let online = false;
    const checker = createConnectionChecker({
      probe: async () => {
        calls++;
      },
      isOnline: () => online,
    });

    const offlineState = await checker.check();
    assert.equal(calls, 0);
    assert.equal(offlineState.status, 'offline');

    online = true;
    const onlineState = await checker.check();
    assert.equal(calls, 1);
    assert.equal(onlineState.status, 'connected');
  });

  it('computes bounded exponential backoff with jitter', () => {
    assert.equal(computeBackoffMs(1, 500, 3000, 0.2, () => 0), 500);
    assert.equal(computeBackoffMs(2, 500, 3000, 0.2, () => 1), 1200);
    assert.equal(computeBackoffMs(5, 500, 3000, 0.2, () => 0.5), 3300);
  });
});
