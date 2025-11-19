// Centralized validation utilities for auth flows
import { MESSAGES } from './messages'

// Regex & constraints
export const USERNAME_REGEX = /^[a-z0-9._-]{3,20}$/
export const USERNAME_FILTER = /[^a-z0-9._-]/g
export const EMAIL_REGEX_STRICT = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const ALIAS_REGEX = /^[^\s]{1,20}$/
export const MIN_PASSWORD_LENGTH = 6

export function validateEmail(email: string): string | null {
  if (!email) return MESSAGES.EMAIL_REQUIRED
  if (!EMAIL_REGEX_STRICT.test(email)) return MESSAGES.EMAIL_INVALID
  return null
}

export function validateUsername(username: string): string | null {
  if (!username) return MESSAGES.USERNAME_REQUIRED
  if (username.length < 3) return MESSAGES.USERNAME_TOO_SHORT
  if (username.length > 20) return MESSAGES.USERNAME_TOO_LONG
  if (!USERNAME_REGEX.test(username)) return MESSAGES.USERNAME_INVALID_CHARS
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) return MESSAGES.PASSWORD_REQUIRED
  if (password.length < MIN_PASSWORD_LENGTH) return MESSAGES.PASSWORD_TOO_SHORT
  return null
}

export function validatePasswordMatch(p1: string, p2: string): string | null {
  if (p1 !== p2) return MESSAGES.PASSWORD_MISMATCH
  return null
}

export function validateAlias(alias: string): string | null {
  if (!alias) return MESSAGES.ALIAS_REQUIRED
  if (!ALIAS_REGEX.test(alias)) {
    if (/\s/.test(alias)) return MESSAGES.ALIAS_SPACES_FORBIDDEN
    return MESSAGES.ALIAS_REQUIRED
  }
  return null
}
