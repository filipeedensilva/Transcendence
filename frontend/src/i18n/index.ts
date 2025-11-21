import { en, type MessageKey, type Messages } from './en'
import { pt } from './pt'
import { fa } from './fa'

export type Locale = 'en' | 'pt' | 'fa'

const packs: Record<Locale, Messages> = {
  en,
  pt,
  fa,
}

function detectInitialLocale(): Locale {
  const stored = localStorage.getItem('locale') as Locale | null
  if (stored && packs[stored]) return stored

  const nav = navigator.language.toLowerCase()

  if (nav.startsWith('pt')) return 'pt'
  if (nav.startsWith('fa')) return 'fa'

  return 'en'
}

let currentLocale: Locale = detectInitialLocale()

function applyLocaleSideEffects(locale: Locale) {
  const dir = locale === 'fa' ? 'rtl' : 'ltr'
  document.documentElement.dir = dir

  // body might not exist *super* early, so guard just in case
  const body = document.body
  if (body) {
    body.classList.toggle('rtl', locale === 'fa')
  }
}

// ✅ Apply initial direction once, on module load
applyLocaleSideEffects(currentLocale)

export function getLocale(): Locale {
  return currentLocale
}

export function setLocale(locale: Locale) {
  if (!packs[locale]) return
  currentLocale = locale
  localStorage.setItem('locale', locale)
  applyLocaleSideEffects(locale)
}

export function messageKeyTranslator(key: MessageKey): string {
  const pack = packs[currentLocale] ?? packs.en
  return pack[key] ?? en[key] ?? key
}
