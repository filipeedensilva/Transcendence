const API_BASE: string = import.meta.env.VITE_API_BASE_URL ?? '/api'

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

export async function signupWithProvider(username: string, email: string, provider: 'google' | '42') {
  return fetch(API_BASE + '/auth/oauthSignup', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, provider })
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

export async function getCurrentUser(jwt?: string) {
  const headers: Record<string,string> = {}
  if (jwt) headers['Authorization'] = `Bearer ${jwt}`
  return fetch(API_BASE + '/auth/me', {
    method: 'GET',
    credentials: 'include',
    headers
  })
}

export async function getMyFullProfile() {
  return fetch(API_BASE + '/users/me/full', {
    method: 'GET',
    credentials: 'include',
  })
}

export async function updateMyAlias(alias: string) {
  return fetch(API_BASE + '/users/me/alias', {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ alias }),
  })
}

export async function updateMyUsername(newUsername: string) {
	return fetch(API_BASE + '/users/me/username', {
		method: 'PATCH',
		headers: { 'Content-Type': 'application/json' },
		credentials: 'include',
		body: JSON.stringify({ username: newUsername }),
	});
}

export async function updateMyPassword(oldPassword: string, newPassword: string, actionToken?: string) {
	return fetch(API_BASE + '/users/me/password', {
		method: 'PATCH',
		headers: {
			'Content-Type': 'application/json',
			...(actionToken ? { "X-Action-Token": actionToken } : {}),
		},
		credentials: 'include',
		body: JSON.stringify({ oldPassword, newPassword }),
	});
}
