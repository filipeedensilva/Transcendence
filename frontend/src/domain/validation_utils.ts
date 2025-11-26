// Centralized validation utilities for auth flows
import { messageKeyTranslator } from '@/i18n'
import { MESSAGES } from './messages'


// Regex & constraints
const USERNAME_REGEX: RegExp = /^[a-z0-9._-]{3,20}$/
export const USERNAME_FILTER: RegExp = /[^a-z0-9._-]/g
export const EMAIL_REGEX_STRICT: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const ALIAS_REGEX: RegExp = /^[^\s]{1,20}$/
const PASSWORD_REGEX: RegExp = /^[\x20-\x7E]+$/
const MIN_PASSWORD_LENGTH: number = 8
const MAX_PASSWORD_LENGTH: number = 72

export function validateEmail(email: string): string | null {
  if (!email) return messageKeyTranslator('EMAIL_REQUIRED')
  if (!EMAIL_REGEX_STRICT.test(email)) return messageKeyTranslator('EMAIL_INVALID')
  return null
}

export function validateUsername(username: string): string | null {
  if (!username) return messageKeyTranslator('USERNAME_REQUIRED')
  if (username.length < 3) return messageKeyTranslator('USERNAME_TOO_SHORT')
  if (username.length > 20) return messageKeyTranslator('USERNAME_TOO_LONG')
  if (!USERNAME_REGEX.test(username)) return messageKeyTranslator('USERNAME_INVALID_CHARS')
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) return messageKeyTranslator('PASSWORD_REQUIRED')
  if (password.length < MIN_PASSWORD_LENGTH) return messageKeyTranslator('PASSWORD_TOO_SHORT')
  if (password.length > MAX_PASSWORD_LENGTH) return messageKeyTranslator('PASSWORD_TOO_BIG')
  if (!PASSWORD_REGEX.test(password)) return messageKeyTranslator('PASSWORD_INVALID')
  if (!password) return messageKeyTranslator('PASSWORD_REQUIRED')
  if (password.length < MIN_PASSWORD_LENGTH) return messageKeyTranslator('PASSWORD_TOO_SHORT')
  return null
}

export function validatePasswordMatch(p1: string, p2: string): string | null {
  if (p1 !== p2) return messageKeyTranslator('PASSWORD_MISMATCH')
  return null
}

export function validateAlias(alias: string): string | null {
  if (!alias) return messageKeyTranslator('ALIAS_REQUIRED')
  if (!ALIAS_REGEX.test(alias)) {
    if (/\s/.test(alias)) return messageKeyTranslator('ALIAS_SPACES_FORBIDDEN')
    return messageKeyTranslator('ALIAS_REQUIRED')
  }
  return null
}
