import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { CINEMATIC_SCENE_STOPS } from '../components/story/webild/CinematicAssetConfig';
import { isValidFirestoreSafeUrl } from '../utils/partnerHub/documentAccess';

export interface SiteHeroOverrides {
  eyebrow?: string;
  headline?: string;
  subheadline?: string;
  ctaStory?: string;
  ctaEcosystem?: string;
  ctaConversation?: string;
  originCaption?: string;
}

export interface SiteConfigData {
  hero: SiteHeroOverrides;
  cinemaImages: Record<string, string>;
  brandAccentHex: string;
  defaultPublicTheme: 'dark' | 'light';
  autoLazyScrollEnabled: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

const STORAGE_KEY = 'comovia_site_config_v1';

export const DEFAULT_CINEMA_IMAGES: Record<string, string> = CINEMATIC_SCENE_STOPS.reduce(
  (acc, stop) => {
    acc[stop.id] = stop.imageUrl;
    return acc;
  },
  {} as Record<string, string>
);

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  hero: {},
  cinemaImages: { ...DEFAULT_CINEMA_IMAGES },
  brandAccentHex: '#7A1F33',
  defaultPublicTheme: 'dark',
  autoLazyScrollEnabled: true,
};

function sanitizeSiteConfig(raw: Partial<SiteConfigData> | null | undefined): SiteConfigData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SITE_CONFIG, cinemaImages: { ...DEFAULT_CINEMA_IMAGES } };
  }
  const safeImages: Record<string, string> = { ...DEFAULT_CINEMA_IMAGES };
  if (raw.cinemaImages && typeof raw.cinemaImages === 'object') {
    for (const [key, val] of Object.entries(raw.cinemaImages)) {
      if (typeof val === 'string' && val.trim() && isValidFirestoreSafeUrl(val)) {
        safeImages[key] = val.trim();
      }
    }
  }
  const heroInput = raw.hero && typeof raw.hero === 'object' ? raw.hero : {};
  const hero: SiteHeroOverrides = {};
  const heroKeys: Array<keyof SiteHeroOverrides> = [
    'eyebrow',
    'headline',
    'subheadline',
    'ctaStory',
    'ctaEcosystem',
    'ctaConversation',
    'originCaption',
  ];
  for (const k of heroKeys) {
    const v = heroInput[k];
    if (typeof v === 'string' && v.trim()) {
      hero[k] = v.trim().slice(0, k === 'subheadline' ? 500 : 180);
    }
  }
  const hex =
    typeof raw.brandAccentHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.brandAccentHex)
      ? raw.brandAccentHex
      : DEFAULT_SITE_CONFIG.brandAccentHex;

  return {
    hero,
    cinemaImages: safeImages,
    brandAccentHex: hex,
    defaultPublicTheme: raw.defaultPublicTheme === 'light' ? 'light' : 'dark',
    autoLazyScrollEnabled:
      typeof raw.autoLazyScrollEnabled === 'boolean' ? raw.autoLazyScrollEnabled : true,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
    updatedBy: typeof raw.updatedBy === 'string' ? raw.updatedBy : undefined,
  };
}

interface SiteConfigContextValue {
  config: SiteConfigData;
  syncStatus: 'local' | 'synced' | 'syncing' | 'error';
  saveConfig: (next: SiteConfigData) => Promise<{ ok: boolean; syncedToCloud: boolean; message: string }>;
  resetConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  config: DEFAULT_SITE_CONFIG,
  syncStatus: 'local',
  saveConfig: async () => ({ ok: true, syncedToCloud: false, message: 'Saved locally' }),
  resetConfig: async () => {},
});

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<SiteConfigData>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) return sanitizeSiteConfig(JSON.parse(cached) as Partial<SiteConfigData>);
    } catch {
      // ignore corrupted local cache
    }
    return DEFAULT_SITE_CONFIG;
  });
  const [syncStatus, setSyncStatus] = useState<'local' | 'synced' | 'syncing' | 'error'>('local');

  // Read public siteConfig document from Firestore on startup with graceful offline fallback
  useEffect(() => {
    let active = true;
    const loadPublicConfig = async () => {
      try {
        const ref = doc(db, 'siteConfig', 'public');
        const snap = await Promise.race([
          getDoc(ref),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), 3500)
          ),
        ]);
        if (active && snap.exists()) {
          const remote = sanitizeSiteConfig(snap.data() as Partial<SiteConfigData>);
          setConfig(remote);
          setSyncStatus('synced');
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
          } catch {
            // ignore storage quota errors
          }
        }
      } catch {
        // Offline or rule not yet deployed — stay seamlessly on local cache/defaults
      }
    };
    void loadPublicConfig();
    return () => {
      active = false;
    };
  }, []);

  const saveConfig = useCallback(async (next: SiteConfigData) => {
    const clean = sanitizeSiteConfig({
      ...next,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.currentUser?.email || 'local-admin',
    });
    setConfig(clean);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }

    if (!auth.currentUser) {
      setSyncStatus('local');
      return {
        ok: true,
        syncedToCloud: false,
        message: 'Disimpan secara lokal. Masuk sebagai Admin terverifikasi untuk sinkronisasi cloud.',
      };
    }

    setSyncStatus('syncing');
    try {
      await setDoc(doc(db, 'siteConfig', 'public'), {
        hero: clean.hero,
        cinemaImages: clean.cinemaImages,
        brandAccentHex: clean.brandAccentHex,
        defaultPublicTheme: clean.defaultPublicTheme,
        autoLazyScrollEnabled: clean.autoLazyScrollEnabled,
        updatedAt: serverTimestamp(),
        updatedBy: auth.currentUser.email || auth.currentUser.uid,
      });
      setSyncStatus('synced');
      return {
        ok: true,
        syncedToCloud: true,
        message: 'Perubahan website disimpan dan disinkronkan ke cloud.',
      };
    } catch {
      setSyncStatus('local');
      return {
        ok: true,
        syncedToCloud: false,
        message:
          'Disimpan di perangkat ini (sinkronisasi cloud menunggu izin admin/koneksi Firestore).',
      };
    }
  }, []);

  const resetConfig = useCallback(async () => {
    await saveConfig({
      ...DEFAULT_SITE_CONFIG,
      cinemaImages: { ...DEFAULT_CINEMA_IMAGES },
    });
  }, [saveConfig]);

  const value = useMemo(
    () => ({ config, syncStatus, saveConfig, resetConfig }),
    [config, syncStatus, saveConfig, resetConfig]
  );

  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
};

export function useSiteConfig(): SiteConfigContextValue {
  return useContext(SiteConfigContext);
}
