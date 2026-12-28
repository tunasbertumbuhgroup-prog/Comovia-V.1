export type ConnectionStatus =
  | 'idle'
  | 'checking'
  | 'connected'
  | 'offline'
  | 'reconnecting'
  | 'authentication_required'
  | 'permission_error'
  | 'unavailable';

export interface ConnectionHealthState {
  status: ConnectionStatus;
  attempts: number;
  lastCheckedAt: number | null;
  lastErrorCode: string | null;
  lastErrorMessage: string | null;
  backendReachable: boolean;
}

export interface ErrorClassification {
  status: ConnectionStatus;
  retryable: boolean;
  code: string;
  message: string;
  backendReachable: boolean;
}

const NON_RETRYABLE_CODES = new Set([
  'invalid-argument',
  'failed-precondition',
  'not-found',
  'already-exists',
  'out-of-range',
  'unimplemented',
  'data-loss',
]);

const TRANSIENT_CODES = new Set([
  'unavailable',
  'deadline-exceeded',
  'resource-exhausted',
  'aborted',
  'internal',
  'unknown',
]);

function extractErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const raw = String((err as { code?: unknown }).code ?? '').toLowerCase();
    return raw.startsWith('firestore/') ? raw.slice('firestore/'.length) : raw;
  }
  return '';
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err ?? 'Unknown error');
}

export function classifyFirestoreError(err: unknown): ErrorClassification {
  const code = extractErrorCode(err);
  const message = extractErrorMessage(err);
  const lowerMsg = message.toLowerCase();

  if (code === 'permission-denied' || lowerMsg.includes('missing or insufficient permissions')) {
    return {
      status: 'permission_error',
      retryable: false,
      code: code || 'permission-denied',
      message,
      backendReachable: true,
    };
  }

  if (code === 'unauthenticated' || lowerMsg.includes('unauthenticated')) {
    return {
      status: 'authentication_required',
      retryable: false,
      code: code || 'unauthenticated',
      message,
      backendReachable: true,
    };
  }

  if (NON_RETRYABLE_CODES.has(code)) {
    return {
      status: 'unavailable',
      retryable: false,
      code,
      message,
      backendReachable: true,
    };
  }

  if (
    TRANSIENT_CODES.has(code) ||
    lowerMsg.includes('the client is offline') ||
    lowerMsg.includes('network') ||
    lowerMsg.includes('timeout') ||
    lowerMsg.includes('could not reach cloud firestore')
  ) {
    return {
      status: 'unavailable',
      retryable: true,
      code: code || 'unavailable',
      message,
      backendReachable: false,
    };
  }

  return {
    status: 'unavailable',
    retryable: false,
    code: code || 'unknown-error',
    message,
    backendReachable: false,
  };
}

export function computeBackoffMs(
  attempt: number,
  baseMs = 600,
  maxMs = 4000,
  jitterRatio = 0.25,
  rand: () => number = Math.random
): number {
  const exp = Math.min(maxMs, baseMs * Math.pow(2, Math.max(0, attempt - 1)));
  const jitter = exp * jitterRatio * Math.max(0, Math.min(1, rand()));
  return Math.round(exp + jitter);
}

export interface ConnectionCheckerDeps {
  probe: () => Promise<unknown>;
  isOnline?: () => boolean;
  timeoutMs?: number;
  maxAttempts?: number;
  baseBackoffMs?: number;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  rand?: () => number;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createConnectionChecker(deps: ConnectionCheckerDeps) {
  const timeoutMs = deps.timeoutMs ?? 8500;
  const maxAttempts = Math.min(3, Math.max(1, deps.maxAttempts ?? 3));
  const baseBackoffMs = deps.baseBackoffMs ?? 600;
  const isOnline = deps.isOnline ?? (() => (typeof navigator !== 'undefined' ? navigator.onLine !== false : true));
  const sleep = deps.sleep ?? defaultSleep;
  const now = deps.now ?? Date.now;
  const rand = deps.rand ?? Math.random;

  let state: ConnectionHealthState = {
    status: 'idle',
    attempts: 0,
    lastCheckedAt: null,
    lastErrorCode: null,
    lastErrorMessage: null,
    backendReachable: false,
  };

  let inFlight: Promise<ConnectionHealthState> | null = null;
  // Prevents piling up unresolved underlying SDK reads when an earlier SDK call timed out.
  let underlyingProbePending = false;
  let runGeneration = 0;
  const listeners = new Set<(next: ConnectionHealthState) => void>();

  const updateState = (partial: Partial<ConnectionHealthState>) => {
    state = { ...state, ...partial };
    listeners.forEach((cb) => cb(state));
  };

  const runProbeWithTimeout = async (generation: number): Promise<void> => {
    if (underlyingProbePending) {
      throw Object.assign(new Error('Previous Firestore probe is still settling'), { code: 'unavailable' });
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    let settledOrTimedOut = false;
    underlyingProbePending = true;

    const rawProbe = deps
      .probe()
      .then(
        (res) => {
          underlyingProbePending = false;
          if (settledOrTimedOut || generation !== runGeneration) {
            return;
          }
          return res;
        },
        (err) => {
          underlyingProbePending = false;
          if (settledOrTimedOut || generation !== runGeneration) {
            // Swallow late rejection from timed-out attempt safely.
            return Promise.reject(Object.assign(new Error('stale-probe-ignored'), { __stale: true }));
          }
          throw err;
        }
      );

    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        settledOrTimedOut = true;
        reject(Object.assign(new Error(`Firestore health check timed out after ${timeoutMs}ms`), { code: 'deadline-exceeded' }));
      }, timeoutMs);
    });

    try {
      await Promise.race([rawProbe, timeoutPromise]);
    } finally {
      settledOrTimedOut = true;
      if (timer !== null) clearTimeout(timer);
    }
  };

  const check = (): Promise<ConnectionHealthState> => {
    if (inFlight) return inFlight;

    if (!isOnline()) {
      updateState({
        status: 'offline',
        lastCheckedAt: now(),
        lastErrorCode: 'client-offline',
        lastErrorMessage: 'Browser reports navigator.onLine === false',
        backendReachable: false,
      });
      return Promise.resolve(state);
    }

    const generation = ++runGeneration;

    inFlight = (async () => {
      updateState({ status: 'checking', attempts: 0 });

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        if (!isOnline()) {
          updateState({
            status: 'offline',
            attempts: attempt - 1,
            lastCheckedAt: now(),
            lastErrorCode: 'client-offline',
            lastErrorMessage: 'Browser went offline during connection check',
            backendReachable: false,
          });
          return state;
        }

        try {
          await runProbeWithTimeout(generation);
          if (generation !== runGeneration) return state;

          updateState({
            status: 'connected',
            attempts: attempt,
            lastCheckedAt: now(),
            lastErrorCode: null,
            lastErrorMessage: null,
            backendReachable: true,
          });
          return state;
        } catch (err) {
          if (generation !== runGeneration) return state;
          const classified = classifyFirestoreError(err);

          if (!classified.retryable || attempt >= maxAttempts) {
            const finalStatus: ConnectionStatus = !isOnline() ? 'offline' : classified.status;
            updateState({
              status: finalStatus,
              attempts: attempt,
              lastCheckedAt: now(),
              lastErrorCode: classified.code,
              lastErrorMessage: classified.message,
              backendReachable: classified.backendReachable,
            });
            return state;
          }

          updateState({
            status: 'reconnecting',
            attempts: attempt,
            lastCheckedAt: now(),
            lastErrorCode: classified.code,
            lastErrorMessage: classified.message,
            backendReachable: false,
          });

          const delay = computeBackoffMs(attempt, baseBackoffMs, 4000, 0.25, rand);
          await sleep(delay);
        }
      }

      return state;
    })().finally(() => {
      inFlight = null;
    });

    return inFlight;
  };

  const markOffline = () => {
    runGeneration++;
    updateState({
      status: 'offline',
      lastCheckedAt: now(),
      lastErrorCode: 'client-offline',
      lastErrorMessage: 'Browser offline event detected',
      backendReachable: false,
    });
  };

  return {
    check,
    markOffline,
    getState: (): ConnectionHealthState => state,
    subscribe: (listener: (next: ConnectionHealthState) => void): (() => void) => {
      listeners.add(listener);
      listener(state);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
