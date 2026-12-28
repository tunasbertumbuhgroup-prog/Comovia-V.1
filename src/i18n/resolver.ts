export type BaseLanguageCode =
  | 'en'
  | 'id'
  | 'zh'
  | 'ar'
  | 'es'
  | 'fr'
  | 'ja'
  | 'de'
  | 'hi'
  | 'pt'
  | 'ko'
  | 'ru';

export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
  region: string;
  baseCode: BaseLanguageCode;
  isRegionalBridge: boolean;
  bridgeNote?: string;
}

export const RTL_LANGUAGES: ReadonlySet<BaseLanguageCode> = new Set(['ar']);

export const ANCHOR_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', region: 'Global', baseCode: 'en', isRegionalBridge: false },
  { code: 'id', label: 'Indonesian (Nusantara)', nativeLabel: 'Bahasa Indonesia', region: 'Southeast Asia', baseCode: 'id', isRegionalBridge: false },
  { code: 'zh', label: 'Chinese', nativeLabel: '中文', region: 'East Asia', baseCode: 'zh', isRegionalBridge: false },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', region: 'MENA', baseCode: 'ar', isRegionalBridge: false },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', region: 'Europe & Americas', baseCode: 'es', isRegionalBridge: false },
  { code: 'fr', label: 'French', nativeLabel: 'Français', region: 'Europe & Africa', baseCode: 'fr', isRegionalBridge: false },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', region: 'East Asia', baseCode: 'ja', isRegionalBridge: false },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', region: 'Europe', baseCode: 'de', isRegionalBridge: false },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', region: 'South Asia', baseCode: 'hi', isRegionalBridge: false },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português', region: 'Europe & Americas', baseCode: 'pt', isRegionalBridge: false },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어', region: 'East Asia', baseCode: 'ko', isRegionalBridge: false },
  { code: 'ru', label: 'Russian', nativeLabel: 'Русский', region: 'Eurasia', baseCode: 'ru', isRegionalBridge: false },
];

export const MOTHER_TONGUE_BRIDGES: LanguageOption[] = [
  // Nusantara & Malay sphere -> Bahasa Indonesia
  { code: 'ms', label: 'Malay', nativeLabel: 'Bahasa Melayu', region: 'Malaysia / Brunei / Singapore', baseCode: 'id', isRegionalBridge: true, bridgeNote: 'Melayu & serumpun ditampilkan dalam Bahasa Indonesia' },
  { code: 'jv', label: 'Javanese', nativeLabel: 'Basa Jawa', region: 'Java, Indonesia', baseCode: 'id', isRegionalBridge: true, bridgeNote: 'Basa Jawa & sekitar ditampilkan dalam Bahasa Indonesia' },
  { code: 'su', label: 'Sundanese', nativeLabel: 'Basa Sunda', region: 'West Java, Indonesia', baseCode: 'id', isRegionalBridge: true, bridgeNote: 'Basa Sunda ditampilkan dalam Bahasa Indonesia' },
  { code: 'ban', label: 'Balinese', nativeLabel: 'Basa Bali', region: 'Bali, Indonesia', baseCode: 'id', isRegionalBridge: true, bridgeNote: 'Basa Bali ditampilkan dalam Bahasa Indonesia' },
  { code: 'mad', label: 'Madurese', nativeLabel: 'Bhâsa Madhurâ', region: 'Madura & East Java', baseCode: 'id', isRegionalBridge: true, bridgeNote: 'Ditampilkan dalam Bahasa Indonesia' },
  { code: 'min', label: 'Minangkabau', nativeLabel: 'Baso Minang', region: 'Sumatra, Indonesia', baseCode: 'id', isRegionalBridge: true, bridgeNote: 'Ditampilkan dalam Bahasa Indonesia' },
  { code: 'bug', label: 'Bugis / Makassar', nativeLabel: 'Basa Ugi / Mangkasara', region: 'Sulawesi, Indonesia', baseCode: 'id', isRegionalBridge: true, bridgeNote: 'Ditampilkan dalam Bahasa Indonesia' },
  { code: 'btk', label: 'Batak / Aceh', nativeLabel: 'Hata Batak / Basa Acèh', region: 'North Sumatra & Aceh', baseCode: 'id', isRegionalBridge: true, bridgeNote: 'Ditampilkan dalam Bahasa Indonesia' },
  { code: 'tl', label: 'Tagalog / Filipino', nativeLabel: 'Filipino', region: 'Philippines', baseCode: 'en', isRegionalBridge: true, bridgeNote: 'Served in English for global trade clarity' },
  { code: 'th', label: 'Thai / Lao', nativeLabel: 'ภาษาไทย', region: 'Thailand / Laos', baseCode: 'en', isRegionalBridge: true, bridgeNote: 'Served in English for global trade clarity' },
  { code: 'vi', label: 'Vietnamese', nativeLabel: 'Tiếng Việt', region: 'Vietnam', baseCode: 'en', isRegionalBridge: true, bridgeNote: 'Served in English for global trade clarity' },
  // Chinese regional varieties -> 中文
  { code: 'yue', label: 'Cantonese', nativeLabel: '廣東話', region: 'Hong Kong / Guangdong', baseCode: 'zh', isRegionalBridge: true, bridgeNote: '已自动对应简体中文贸易界面' },
  { code: 'nan', label: 'Hokkien / Min Nan', nativeLabel: '閩南語', region: 'Fujian / Taiwan / SE Asia', baseCode: 'zh', isRegionalBridge: true, bridgeNote: '已自动对应简体中文贸易界面' },
  { code: 'hak', label: 'Hakka', nativeLabel: '客家話', region: 'Southern China / SE Asia', baseCode: 'zh', isRegionalBridge: true, bridgeNote: '已自动对应简体中文贸易界面' },
  // South Asian mother tongues -> हिन्दी / English bridge
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', region: 'Pakistan / India', baseCode: 'hi', isRegionalBridge: true, bridgeNote: 'Hindustani regional bridge → हिन्दी' },
  { code: 'pa', label: 'Punjabi / Gujarati / Marathi', nativeLabel: 'ਪੰਜਾਬੀ / मराठी', region: 'South Asia', baseCode: 'hi', isRegionalBridge: true, bridgeNote: 'South Asian trade bridge → हिन्दी' },
  { code: 'bn', label: 'Bengali / Tamil / Telugu', nativeLabel: 'বাংলা / தமிழ்', region: 'South Asia', baseCode: 'en', isRegionalBridge: true, bridgeNote: 'Served in English for export documentation' },
  // European / Regional varieties
  { code: 'nl', label: 'Dutch / Flemish', nativeLabel: 'Nederlands', region: 'Netherlands / Belgium', baseCode: 'en', isRegionalBridge: true, bridgeNote: 'Served in English for EU trade parity' },
  { code: 'it', label: 'Italian / Sicilian', nativeLabel: 'Italiano', region: 'Italy', baseCode: 'es', isRegionalBridge: true, bridgeNote: 'Romance regional bridge → Español' },
  { code: 'ca', label: 'Catalan / Galician', nativeLabel: 'Català', region: 'Iberia', baseCode: 'es', isRegionalBridge: true, bridgeNote: 'Iberian regional bridge → Español' },
  { code: 'de-ch', label: 'Swiss / Austrian German', nativeLabel: 'Schwiizerdütsch', region: 'DACH Region', baseCode: 'de', isRegionalBridge: true, bridgeNote: 'DACH bridge → Deutsch' },
  { code: 'fa', label: 'Persian / Kurdish / Pashto', nativeLabel: 'فارسی', region: 'West Asia', baseCode: 'ar', isRegionalBridge: true, bridgeNote: 'RTL regional bridge → العربية' },
  { code: 'uk', label: 'Ukrainian / Belarusian / Kazakh', nativeLabel: 'Українська', region: 'Eastern Europe / Central Asia', baseCode: 'ru', isRegionalBridge: true, bridgeNote: 'Eurasian regional bridge → Русский' },
  { code: 'sw', label: 'Swahili / Hausa / Yoruba', nativeLabel: 'Kiswahili', region: 'Africa', baseCode: 'en', isRegionalBridge: true, bridgeNote: 'Served in English for international trade' },
];

export const ALL_LANGUAGE_OPTIONS: LanguageOption[] = [
  ...ANCHOR_LANGUAGES,
  ...MOTHER_TONGUE_BRIDGES,
];

const EXACT_CODE_MAP = new Map<string, LanguageOption>(
  ALL_LANGUAGE_OPTIONS.map((item) => [item.code.toLowerCase(), item])
);

/**
 * Resolves any BCP-47 browser locale or world mother-tongue code into one of
 * the 12 anchor trade languages while preserving regional bridge metadata.
 */
export function resolveMotherTongue(rawCode: string): LanguageOption {
  const normalized = (rawCode || 'en').trim().toLowerCase();
  const exact = EXACT_CODE_MAP.get(normalized);
  if (exact) return exact;

  const prefix = normalized.split(/[-_]/)[0];
  const byPrefix = EXACT_CODE_MAP.get(prefix);
  if (byPrefix) return byPrefix;

  // Extended prefix heuristics for related regional languages
  if (['ind', 'msa', 'zsm', 'jav', 'sun', 'bjn', 'ace', 'sas', 'bew', 'mak'].includes(prefix)) {
    return {
      code: prefix,
      label: prefix === 'msa' || prefix === 'zsm' ? 'Malay' : prefix === 'jav' ? 'Javanese' : 'Nusantara Regional',
      nativeLabel: prefix === 'msa' || prefix === 'zsm' ? 'Bahasa Melayu' : prefix === 'jav' ? 'Basa Jawa' : 'Bahasa Daerah Nusantara',
      region: 'Southeast Asia / Nusantara',
      baseCode: 'id',
      isRegionalBridge: true,
      bridgeNote: 'Ditampilkan dalam Bahasa Indonesia untuk keseragaman perdagangan Nusantara',
    };
  }
  if (['cmn', 'wuu', 'zh-hans', 'zh-hant', 'zh-tw', 'zh-hk', 'zh-sg'].includes(normalized) || prefix === 'zh') {
    return EXACT_CODE_MAP.get('zh')!;
  }
  if (['arz', 'ary', 'apc', 'afb', 'ara'].includes(prefix)) {
    return EXACT_CODE_MAP.get('ar')!;
  }
  if (['gsw', 'bar', 'deu', 'ger'].includes(prefix)) {
    return EXACT_CODE_MAP.get('de')!;
  }
  if (['fra', 'fre', 'ht', 'oc'].includes(prefix)) {
    return EXACT_CODE_MAP.get('fr')!;
  }
  if (['gl', 'eu', 'spa'].includes(prefix)) {
    return EXACT_CODE_MAP.get('es')!;
  }
  if (['por', 'pt-br', 'pt-pt'].includes(normalized) || prefix === 'pt') {
    return EXACT_CODE_MAP.get('pt')!;
  }

  return EXACT_CODE_MAP.get('en')!;
}

export function isRtlLanguage(baseCode: BaseLanguageCode): boolean {
  return RTL_LANGUAGES.has(baseCode);
}
