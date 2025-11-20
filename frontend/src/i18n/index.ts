// src/i18n/index.ts
import { en, type MessageKey, type Messages } from './en';
import { pt } from './pt';

export type Locale = 'en' | 'pt';

const packs: Record<Locale, Messages> = {
  en,
  pt,
};

function detectInitialLocale(): Locale {
  const stored = window.localStorage.getItem('locale') as Locale | null;
  if (stored && packs[stored]) return stored;

  const nav = window.navigator.language.toLowerCase();
  if (nav.startsWith('pt')) return 'pt';
  return 'en';
}

let currentLocale: Locale = detectInitialLocale();

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale) {
  if (!packs[locale]) return;
  currentLocale = locale;
  window.localStorage.setItem('locale', locale);
}

export function messageKeyTranslator(key: MessageKey): string {
  const pack = packs[currentLocale] ?? packs.en;
  return pack[key] ?? en[key] ?? key;
}
