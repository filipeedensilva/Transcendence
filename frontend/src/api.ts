const API_BASE: string = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:443'

export async function loginWithPassword(email: string, password: string) {
  return fetch(API_BASE + '/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
}

export async function signupWithPassword(username: string, email: string, password: string) {

  return fetch(API_BASE + '/auth/passwordSignup', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  })
}

export async function createGuest(alias: string) {
  return fetch(API_BASE + '/auth/guest', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ alias }),
  })
}
