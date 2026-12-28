import type { RfqRecord } from '../types/domain';

const DB_NAME = 'comovia_offline_db';
const DB_VERSION = 1;
const STORE_KV = 'kv_store';
const STORE_OUTBOX = 'rfq_outbox';

export interface RfqDraft {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  country: string;
  commodityId: string;
  quantityMt: string;
  incoterm: 'EXW' | 'FOB' | 'CIF';
  destinationPort: string;
  targetDelivery: string;
  notes: string;
  savedAt: string;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
      if (!db.objectStoreNames.contains(STORE_OUTBOX)) {
        db.createObjectStore(STORE_OUTBOX, { keyPath: 'recordId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function idbGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openDb();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`comovia_${key}`);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
}

export async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      const req = tx.objectStore(STORE_KV).put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem(`comovia_${key}`, JSON.stringify(value));
    } catch {
      // Ignore quota errors on restricted devices
    }
  }
}

export async function queueOfflineRfq(rfq: RfqRecord): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_OUTBOX, 'readwrite');
      tx.objectStore(STORE_OUTBOX).put(rfq);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = (await idbGet<RfqRecord[]>('rfq_outbox_fallback')) ?? [];
    await idbSet('rfq_outbox_fallback', [...existing, rfq]);
  }
}

export async function getOfflineRfqOutbox(): Promise<RfqRecord[]> {
  try {
    const db = await openDb();
    return await new Promise<RfqRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_OUTBOX, 'readonly');
      const req = tx.objectStore(STORE_OUTBOX).getAll();
      req.onsuccess = () => resolve((req.result as RfqRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return (await idbGet<RfqRecord[]>('rfq_outbox_fallback')) ?? [];
  }
}

export async function clearOfflineRfqOutbox(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_OUTBOX, 'readwrite');
      tx.objectStore(STORE_OUTBOX).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    await idbSet('rfq_outbox_fallback', []);
  }
}
