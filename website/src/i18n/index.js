import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import en from '../assets/lang/en.json';
import hi from '../assets/lang/hi.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
];

export const DEFAULT_LANGUAGE = 'en';
const STORAGE_KEY = 'careplus:lang';

/**
 * i18n bootstrap.
 *
 * - Translations are bundled (not fetched) so the app works offline inside the PWA shell.
 * - Detection order: explicit user choice (localStorage) → browser language → English.
 * - Missing keys gracefully fall back to English so an incomplete translation never blanks the UI.
 */
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
    },
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES.map((l) => l.code),
    interpolation: { escapeValue: false }, // React already escapes
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: STORAGE_KEY,
      caches: ['localStorage'],
    },
    returnNull: false,
  });

export const changeLanguage = (code) => {
  if (!SUPPORTED_LANGUAGES.some((l) => l.code === code)) return;
  i18n.changeLanguage(code);
};

export default i18n;
