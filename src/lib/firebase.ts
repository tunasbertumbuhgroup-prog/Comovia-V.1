import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  createConnectionChecker,
  type ConnectionHealthState,
  type ConnectionStatus,
} from './connectionHealth';

export type { ConnectionHealthState, ConnectionStatus };

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Pass explicit firestoreDatabaseId (never rely on "(default)").
// Use public FirestoreSettings API only; Firebase SDK 13.5.1 / @firebase/firestore 4.21.0
// already enables experimentalAutoDetectLongPolling by default.
const PROVISIONED_DB_ID = 'ai-studio-comoviaglobaltra-8417c66a-69a2-498d-9cff-bbfc9cdc0b27';
const configWithDb = firebaseConfig as typeof firebaseConfig & { firestoreDatabaseId?: string };
const targetDatabaseId = configWithDb.firestoreDatabaseId || PROVISIONED_DB_ID;

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
      },
      targetDatabaseId
    );
  } catch {
    return getFirestore(app, targetDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);

export const FIREBASE_CONSTRAINTS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  emailMaxLength: 254,
  displayNameMaxLength: 120,
  noteTitleMaxLength: 140,
  noteContentMaxLength: 4000,
  noteCategories: ['general', 'buyer', 'supplier', 'shipment'] as const,
} as const;

export type NoteCategory = (typeof FIREBASE_CONSTRAINTS.noteCategories)[number];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection health monitor:
// - Limits UI/caller wait to 8.5s via Promise.race (note: Web SDK getDocFromServer has no native AbortSignal).
// - Ignores stale responses safely and blocks overlapping probes.
// - Retries only transient/network failures up to 3 attempts; never retries permission-denied or auth errors.
const connectionChecker = createConnectionChecker({
  probe: () => getDocFromServer(doc(db, 'test', 'connection')),
  timeoutMs: 12000,
  maxAttempts: 2,
  baseBackoffMs: 800,
});

export function getConnectionHealth(): ConnectionHealthState {
  return connectionChecker.getState();
}

export function subscribeConnectionHealth(
  listener: (state: ConnectionHealthState) => void
): () => void {
  return connectionChecker.subscribe(listener);
}

let initialCheckTriggered = false;

export async function testConnection(options?: { force?: boolean }): Promise<ConnectionHealthState> {
  if (typeof window === 'undefined') return connectionChecker.getState();
  if (!options?.force && initialCheckTriggered) {
    return connectionChecker.getState();
  }
  initialCheckTriggered = true;
  const state = await connectionChecker.check();
  if (state.status === 'unavailable' && state.lastErrorMessage?.includes('the client is offline')) {
    console.warn('Firestore connection check unavailable while offline:', state.lastErrorMessage);
  }
  return state;
}

function scheduleConnectionCheck() {
  const run = () => {
    void testConnection();
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 2500 });
  } else {
    window.setTimeout(run, 1200);
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    void testConnection({ force: true });
  });
  window.addEventListener('offline', () => {
    connectionChecker.markOffline();
  });

  if (document.readyState === 'complete') {
    scheduleConnectionCheck();
  } else {
    window.addEventListener('load', scheduleConnectionCheck, { once: true });
  }
}
