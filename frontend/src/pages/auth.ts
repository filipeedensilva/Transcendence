import { loginWithPassword, signupWithPassword, createGuest } from '../api'
import { input, checkbox, button, divider, subtleAction } from '@/ui/form'

export type View = 'login' | 'signup' | 'guest'

type NavigateFn = (view: View) => void
type AuthCallback = (user: unknown) => void

// Optional: read OAuth endpoints from env (or leave as '#')
const GOOGLE_OAUTH: string = import.meta.env.VITE_OAUTH_GOOGLE_URL ?? '/auth/google'
const FORTYTWO_OAUTH: string = import.meta.env.VITE_OAUTH_42_URL ?? '/auth/42'

function show(el: HTMLElement) { el.classList.remove('hidden') }

function hide(el: HTMLElement) { el.classList.add('hidden') }

function flash(el: HTMLElement, msg: string, ms = 1500) {
  el.textContent = msg
  el.classList.remove('hidden')
  // Also force display for safety (Tailwind v4 is fine, but this guarantees it):
  el.style.display = 'block'
  // simple timer hide
  window.clearTimeout((el as any)._hideTimer)
  ;(el as any)._hideTimer = window.setTimeout(() => {
    el.classList.add('hidden')
    el.style.display = 'none'
    el.textContent = ''
  }, ms)
}

function setRememberFlag(on: boolean) {
  localStorage.setItem('remember', on ? '1' : '0')
  if (!on) localStorage.removeItem('lastView') // reload should go to Login
}

export function AuthCard(title: string, subtitle?: string): HTMLElement {
  const card = document.createElement('section')
  // use the themed "card" utility from index.css
  card.className = 'mx-auto w-[min(92vw,420px)] card p-6 space-y-5'
  card.setAttribute('role', 'region')

  const h = document.createElement('h1')
  // logo font + gradient text; a bit bigger on md+
  h.className = 'text-center text-3xl md:text-4xl leading-tight font-logo brand-text'
  h.textContent = title
  card.append(h)

  if (subtitle) {
    const sub = document.createElement('p')
    sub.className = 'text-center subtitle text-sm'
    sub.textContent = subtitle
    card.append(sub)
  }

  return card
}

type LoginViewProps = {
  onNavigate: NavigateFn
  onAuthenticated: AuthCallback
}

export function LoginView({ onNavigate, onAuthenticated }: LoginViewProps): HTMLElement {
  const card = AuthCard('Storage Room Showdown')
  const form = document.createElement('form')
  form.className = 'space-y-4'
  // Prevent navigation; we handle SPA submit
  form.addEventListener('submit', (e) => { e.preventDefault(); handleLogin() })

  // Email
  const emailLabel = document.createElement('label')
  emailLabel.className = 'text-sm opacity-80'
  emailLabel.textContent = 'Email Address'
  const emailWrap = input({ id: 'email', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })
  const emailInputElement = emailWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the email field
  const emailNotice = document.createElement('div')
  emailNotice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  emailNotice.setAttribute('role','alert')
  emailNotice.setAttribute('aria-live','polite')
  emailWrap.appendChild(emailNotice)

  // Password
  const pwLabel = document.createElement('label')
  pwLabel.className = 'text-sm opacity-80'
  pwLabel.textContent = 'Password'
  const passwordWrap = input({ id: 'password', type: 'password', placeholder: '••••••••', autoComplete: 'current-password', withToggle: true })

  // Inline notice under the password field
  const pwNotice = document.createElement('div')
  pwNotice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  pwNotice.setAttribute('role','alert')
  pwNotice.setAttribute('aria-live','polite')
  passwordWrap.appendChild(pwNotice)

  const row = document.createElement('div')
  row.className = 'flex items-center justify-between'
  const rem = checkbox('remember', 'Remember me');
  const remInput = rem.querySelector('input') as HTMLInputElement;

  remInput.checked = localStorage.getItem('remember') === '1';

  remInput.addEventListener('change', () => {
    setRememberFlag(remInput.checked);
  });

  const forgot = subtleAction('Forgot password?', () => alert('Forgot password: TBD'))
  forgot.addEventListener('click', (e) => { e.preventDefault(); alert('Forgot password: TBD') })
  row.append(rem, forgot)

  const signIn = button('Sign In', 'solid')
  signIn.type = 'submit'
  signIn.addEventListener('click', (e) => { e.preventDefault(); handleLogin() })

  async function handleLogin() {
    const emailVal = emailInputElement?.value?.trim() ?? ''
    const pass = (passwordWrap.querySelector('input') as HTMLInputElement)?.value ?? ''

    // per-field validation -> flash under related input
    if (!emailVal) { flash(emailNotice, 'Enter your email address'); return }
    if (!emailInputElement.checkValidity()) { flash(emailNotice, 'Enter a valid email address'); return }
    if (!pass) { flash(pwNotice, 'Enter your password'); return }

    signIn.disabled = true
    const originalText = signIn.textContent
    signIn.textContent = 'Signing in…'

    try {
      const res = await loginWithPassword(emailVal, pass)
      if (!res.ok) {
        let msg = 'Login failed.'
        try {
          const body = await res.json()
          if (body && typeof body.message === 'string') msg = body.message
        } catch {/* ignore */}
        flash(pwNotice, msg)
        return
      }
      const data = await res.json()
      const user = data.user ?? data
      onAuthenticated(user)
    } catch (err) {
      console.error(err)
      flash(pwNotice, 'Network error. Is the backend running?')
    } finally {
      signIn.disabled = false
      signIn.textContent = originalText
    }
  }

  // Form handles Enter implicitly

  const or = divider('or continue with')
  const oauthRow = document.createElement('div')
  oauthRow.className = 'grid grid-cols-2 gap-3'
  const googleBtn = button('Google', 'ghost');  googleBtn.addEventListener('click', () => location.href = GOOGLE_OAUTH)
  const fortyTwoBtn = button('42', 'ghost');    fortyTwoBtn.addEventListener('click', () => location.href = FORTYTWO_OAUTH)
  oauthRow.append(googleBtn, fortyTwoBtn)

  const footer = document.createElement('div')
  footer.className = 'text-center text-sm space-y-1'
  const l1 = document.createElement('div')
  l1.innerHTML = `Don't have an account? `
  const signUp = subtleAction('Sign up', () => onNavigate('signup'))
  l1.append(signUp)

  const l2 = document.createElement('div')
  l2.innerHTML = `Don’t want an account? `
  const play   = subtleAction('Play',    () => onNavigate('guest'))
  l2.append(play)

  form.append(emailLabel, emailWrap, pwLabel, passwordWrap, row, signIn)
  footer.append(l1, l2)
  card.append(form, or, oauthRow, footer)
  return card
}


type SignupViewProps = {
  onNavigate: NavigateFn
  onAuthenticated: AuthCallback
}

export function SignupView({ onNavigate, onAuthenticated }: SignupViewProps): HTMLElement {
  const card = AuthCard('Create Account')
  const form = document.createElement('form')
  form.className = 'space-y-4'
  form.addEventListener('submit', (e) => { e.preventDefault(); submit.click() })

  // --- Username (lowercase; allowed: a–z 0–9 . _ -) ---
  const usernameL = document.createElement('label')
  usernameL.className = 'text-sm opacity-80'
  usernameL.textContent = 'Username'

  const usernameWrap = input({ id: 'username', placeholder: 'your_username', autoComplete: 'username' })
  const usernameInput = usernameWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the username field
  const usernameNotice = document.createElement('div')
  usernameNotice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  usernameNotice.setAttribute('role','alert')
  usernameNotice.setAttribute('aria-live','polite')
  usernameWrap.appendChild(usernameNotice)

  // --- Email ---
  const emailL = document.createElement('label')
  emailL.className = 'text-sm opacity-80'
  emailL.textContent = 'Email'
  const emailWrap = input({ id: 'email2', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })
  const emailInput = emailWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the email field
  const emailNotice = document.createElement('div')
  emailNotice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  emailNotice.setAttribute('role','alert')
  emailNotice.setAttribute('aria-live','polite')
  emailWrap.appendChild(emailNotice)

  // --- Passwords ---
  const pw1L = document.createElement('label')
  pw1L.className = 'text-sm opacity-80'
  pw1L.textContent = 'Password'
  const pw1 = input({ id: 'pw1', type: 'password', placeholder: 'Create a password', autoComplete: 'new-password', withToggle: true })

  // Inline notice under pw1
  const pw1Notice = document.createElement('div')
  pw1Notice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  pw1Notice.setAttribute('role','alert')
  pw1Notice.setAttribute('aria-live','polite')
  pw1.appendChild(pw1Notice)

  const pw2L = document.createElement('label')
  pw2L.className = 'text-sm opacity-80'
  pw2L.textContent = 'Re-type password'
  const pw2 = input({ id: 'pw2', type: 'password', placeholder: 'Re-type password', autoComplete: 'new-password', withToggle: true })

  // Inline notice under pw2
  const pw2Notice = document.createElement('div')
  pw2Notice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  pw2Notice.setAttribute('role','alert')
  pw2Notice.setAttribute('aria-live','polite')
  pw2.appendChild(pw2Notice)

  // --- Form-level notice (keeps used for success / global messages) ---
  const formNotice = document.createElement('div')
  formNotice.className = 'text-center text-sm text-red-500 hidden'
  formNotice.setAttribute('role','alert')
  formNotice.setAttribute('aria-live','polite')

  const usernameFilter = /[^a-z0-9._-]/g
  const EMAIL_STRICT = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

  // username live normalization (keeps using usernameNotice)
  usernameInput.addEventListener('compositionstart', () => { /* noop - composition handled implicitly */ })
  usernameInput.addEventListener('input', () => {
    const raw = usernameInput.value
    const lower = raw.toLowerCase()
    const hadInvalid = /[^a-z0-9._-]/.test(lower)
    const filtered = lower.replace(usernameFilter, '')

    if (hadInvalid || usernameInput.value !== filtered) {
      const start = usernameInput.selectionStart ?? raw.length
      const left = raw.slice(0, start).toLowerCase()
      const newCaret = left.replace(usernameFilter, '').length
      usernameInput.value = filtered
      usernameInput.setSelectionRange(newCaret, newCaret)
    }

    if (hadInvalid) {
      flash(usernameNotice, 'Allowed: a–z, 0–9, dot, underscore, hyphen')
    } else {
      usernameNotice.classList.add('hidden')
    }
  })

  usernameInput.addEventListener('compositionend', () => {
    const raw = usernameInput.value
    const lower = raw.toLowerCase()
    const hadInvalid = /[^a-z0-9._-]/.test(lower)
    const filtered = lower.replace(usernameFilter, '')

    if (hadInvalid) {
      const start = usernameInput.selectionStart ?? lower.length
      const left = lower.slice(0, start)
      const caret = left.replace(usernameFilter, '').length
      usernameInput.value = filtered
      usernameInput.setSelectionRange(caret, caret)
      flash(usernameNotice, 'Allowed: a–z, 0–9, dot, underscore, hyphen')
    } else {
      usernameNotice.classList.add('hidden')
    }
  })

  // Email validation UX: no message while typing; show on blur if invalid
  emailInput.addEventListener('input', () => {
    // Hide any prior notice while user is typing
    emailNotice.classList.add('hidden')
    emailNotice.textContent = ''
  })
  emailInput.addEventListener('blur', () => {
    const trimmedEmail = emailInput.value.trim()
    if (trimmedEmail && !EMAIL_STRICT.test(trimmedEmail)) {
      emailNotice.textContent = 'Enter a valid email address'
      emailNotice.classList.remove('hidden')
    } else {
      emailNotice.classList.add('hidden')
      emailNotice.textContent = ''
    }
  })

  // --- Submit ---
  const submit = button('Create account', 'solid')
  submit.type = 'submit'
  submit.addEventListener('click', async () => {
    const username = (usernameWrap.querySelector('input') as HTMLInputElement).value.trim().toLowerCase()
    const emailVal = emailInput?.value?.trim() ?? ''
    const p1 = (pw1.querySelector('input') as HTMLInputElement)?.value ?? ''
    const p2 = (pw2.querySelector('input') as HTMLInputElement)?.value ?? ''

    // per-field validation -> flash under the related input
    if (!username) { flash(usernameNotice, 'Choose a username'); return }
    if (username.length < 3) { flash(usernameNotice, 'Username must be at least 3 characters'); return }
    if (username.length > 20) { flash(usernameNotice, 'Username must be at most 20 characters'); return }
    if (usernameFilter.test(username)) { flash(usernameNotice, 'Username contains invalid characters. Allowed: a–z 0–9 . _ -'); return }
    if (!emailVal) { flash(emailNotice, 'Enter an email address'); return }
    if (!EMAIL_STRICT.test(emailVal)) {
      // Use native tooltip and our inline message; then clear custom validity
      emailInput.setCustomValidity('Enter a valid email address')
      emailInput.reportValidity()
      emailInput.setCustomValidity('')
      emailNotice.textContent = 'Enter a valid email address'
      emailNotice.classList.remove('hidden')
      return
    }
    if (!p1) { flash(pw1Notice, 'Enter a password'); return }
    if (p1 !== p2) { flash(pw2Notice, 'Passwords do not match'); return }
    if (p1.length < 6) { flash(pw1Notice, 'Password must be at least 6 characters'); return }

    submit.disabled = true
    const originalText = submit.textContent
    submit.textContent = 'Creating account…'

    try {
      const res = await signupWithPassword(username, emailVal, p1)

      if (!res.ok) {
        let fallback = 'Signup failed.'
        try {
          const body = await res.json()
          const code = body?.code as string | undefined
          const msg = typeof body?.message === 'string' ? body.message : fallback
          if (res.status === 409 && code === 'email') { flash(emailNotice, msg || 'Email already exists'); return }
          if (res.status === 409 && code === 'username') { flash(usernameNotice, msg || 'Username already exists'); return }
          flash(formNotice, msg, 2500)
          return
        } catch {
          flash(formNotice, fallback, 2500)
          return
        }
      }

      const data = await res.json()
      const user = data.user ?? data

      // ✅ tell main.ts that signup succeeded, treat as logged in
      onAuthenticated(user)
    } catch (err) {
      console.error(err)
      flash(formNotice, 'Network error. Is the backend running?', 2500)
    } finally {
      submit.disabled = false
      submit.textContent = originalText
    }
  })

  // Pressing Enter in any signup input triggers Create account
  const pw1Input = pw1.querySelector('input') as HTMLInputElement
  const pw2Input = pw2.querySelector('input') as HTMLInputElement
  const signupInputs: HTMLInputElement[] = [usernameInput, emailInput, pw1Input, pw2Input]
  signupInputs.forEach((input) => input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submit.click() }
  }))

  // --- Back link ---
  const back = document.createElement('div')
  back.className = 'text-center text-sm'
  const backLink = subtleAction('Back to sign in', () => onNavigate('login'))
  back.append(backLink)

  // --- Assemble ---
  const fieldsColumn = document.createElement('div')
  fieldsColumn.className = 'space-y-2'
  fieldsColumn.append(
    usernameL, usernameWrap, // usernameNotice is inside usernameWrap
    formNotice,
    emailL, emailWrap,       // emailNotice is inside emailWrap
    pw1L, pw1,               // pw1Notice inside pw1
    pw2L, pw2,               // pw2Notice inside pw2
  )
  form.append(fieldsColumn, submit)
  card.append(form, back)
  return card
}

type GuestViewProps = {
  onNavigate: (v: View) => void
  onAuthenticated: (user: any) => void
}

export function GuestView({ onNavigate, onAuthenticated }: GuestViewProps): HTMLElement {
  const card = AuthCard('Play without account')

  const aliasL = document.createElement('label')
  aliasL.className = 'text-sm opacity-80'
  aliasL.textContent = 'Alias'

  const aliasWrap = input({ id: 'guest-alias', placeholder: 'Your alias' })
  const aliasInput = aliasWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the alias field
  const aliasNotice = document.createElement('div')
  aliasNotice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  aliasNotice.setAttribute('role','alert')
  aliasNotice.setAttribute('aria-live','polite')
  aliasWrap.appendChild(aliasNotice)

  const spaceRegex = / /g
  let composing = false

  aliasInput.addEventListener('compositionstart', () => { composing = true })
  aliasInput.addEventListener('compositionend', () => { composing = false })

  // no-IME simple case: spaces are forbidden
  aliasInput.addEventListener('input', () => {
    if (composing) return
    const raw = aliasInput.value
    const hadInvalid = / /.test(raw)
    const filtered = raw.replace(spaceRegex, '')

    if (hadInvalid) {
      const start = aliasInput.selectionStart ?? raw.length
      const left = raw.slice(0, start)
      const newCaret = left.replace(spaceRegex, '').length
      aliasInput.value = filtered
      aliasInput.setSelectionRange(newCaret, newCaret)
      flash(aliasNotice, 'Spaces are not allowed')
    } else {
      aliasNotice.classList.add('hidden')
    }
  })

  const start = button('Play', 'solid')
  start.addEventListener('click', async () => {
    const val = aliasInput.value.trim()
    if (!val) { flash(aliasNotice, 'Pick an alias to play'); return }
    if (/\s/.test(val)) { flash(aliasNotice, 'Alias cannot contain spaces'); return }

    start.disabled = true
    const originalText = start.textContent
    start.textContent = 'Joining…'

    try {
      const res = await createGuest(val)

      if (!res.ok) {
        let msg = 'Could not create guest.'
        try {
          const body = await res.json()
          if (body && typeof body.message === 'string') {
            msg = body.message
          }
        } catch {
          // ignore JSON parse error
        }
        flash(aliasNotice, msg, 2500)
        return
      }

      const data = await res.json()
      const user = data.user ?? data

      // ✅ Tell main.ts: guest session is ready, treat as logged-in user
      onAuthenticated(user)
    } catch (err) {
      console.error(err)
      flash(aliasNotice, 'Network error. Is the backend running?', 2500)
    } finally {
      start.disabled = false
      start.textContent = originalText
    }
  })

  const back = document.createElement('div')
  back.className = 'text-center text-sm'
  const backLink = subtleAction('Back to sign in', () => onNavigate('login'))
  back.append(backLink)

  card.append(aliasL, aliasWrap, start, back)
  return card
}
