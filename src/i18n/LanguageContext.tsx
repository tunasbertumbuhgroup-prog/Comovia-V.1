import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { isRtlLanguage, resolveMotherTongue, type LanguageOption } from './resolver';
import { TRANSLATIONS, type TranslationPack } from './translations';

interface LanguageContextValue {
  activeLanguage: LanguageOption;
  t: TranslationPack;
  isRtl: boolean;
  selectLanguage: (code: string) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = 'comovia_lang_code';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCode, setSelectedCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return saved;
      if (typeof navigator !== 'undefined' && navigator.language) {
        return resolveMotherTongue(navigator.language).code;
      }
    } catch {
      // Fallback to English
    }
    return 'en';
  });

  const activeLanguage = useMemo(() => resolveMotherTongue(selectedCode), [selectedCode]);
  const isRtl = useMemo(() => isRtlLanguage(activeLanguage.baseCode), [activeLanguage.baseCode]);
  const t = TRANSLATIONS[activeLanguage.baseCode];

  useEffect(() => {
    document.documentElement.lang = activeLanguage.baseCode;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEY, activeLanguage.code);
    } catch {
      // Ignore storage restrictions
    }
  }, [activeLanguage, isRtl]);

  const value = useMemo(
    () => ({
      activeLanguage,
      t,
      isRtl,
      selectLanguage: (code: string) => setSelectedCode(code),
    }),
    [activeLanguage, t, isRtl]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
