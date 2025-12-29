import type { User } from '@/domain/types'

// Accepts common API envelopes and returns the user payload
export function extractUser(json: any): User | null {
  const userData = json?.data ?? json?.user ?? null
  if (userData) {
    return userData as User
  }
  return null
}

// export const dbgLog = (...args: any[]) => { console.log('[frontend]', ...args); }
