import { idbGet, idbSet } from './offlineDb';
import {
  PARTNER_HUB_TEST_FIXTURES,
  type PartnerHubStateSnapshot,
} from '../utils/partnerHub/partnerHubSeed';

const PARTNER_HUB_IDB_KEY = 'partner_hub_mfs_v1';
const WIZARD_DRAFT_STORAGE_KEY = 'comovia_partner_wizard_draft_v1';

export async function loadPartnerHubState(): Promise<PartnerHubStateSnapshot> {
  try {
    const saved = await idbGet<PartnerHubStateSnapshot>(PARTNER_HUB_IDB_KEY);
    if (saved && Array.isArray(saved.organizations) && saved.organizations.length > 0) {
      return saved;
    }
  } catch {
    // Fall back to MFS test fixtures cleanly
  }
  return PARTNER_HUB_TEST_FIXTURES;
}

export async function savePartnerHubState(snapshot: PartnerHubStateSnapshot): Promise<void> {
  try {
    await idbSet<PartnerHubStateSnapshot>(PARTNER_HUB_IDB_KEY, snapshot);
  } catch {
    // Ignore storage quota restrictions silently
  }
}

export function loadSavedOnboardingDraft<T>(): { draft: T | null; savedAt: string | null } {
  try {
    const raw = localStorage.getItem(WIZARD_DRAFT_STORAGE_KEY);
    if (!raw) return { draft: null, savedAt: null };
    const parsed = JSON.parse(raw) as { draft: T; savedAt: string };
    return { draft: parsed.draft ?? null, savedAt: parsed.savedAt ?? null };
  } catch {
    return { draft: null, savedAt: null };
  }
}

export function saveOnboardingDraft<T>(draft: T): string {
  const savedAt = new Date().toISOString();
  try {
    localStorage.setItem(WIZARD_DRAFT_STORAGE_KEY, JSON.stringify({ draft, savedAt }));
  } catch {
    // Ignore storage restrictions
  }
  return savedAt;
}

export function clearOnboardingDraft(): void {
  try {
    localStorage.removeItem(WIZARD_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}
