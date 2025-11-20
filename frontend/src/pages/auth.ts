import { loginWithPassword, signupWithPassword, createGuest } from '../api'
import { input, checkbox, button, divider, subtleAction } from '@/ui/form'
import { messageKeyTranslator } from '@/i18n'
import { validateEmail, validateUsername, validatePassword, validatePasswordMatch, validateAlias, USERNAME_FILTER, EMAIL_REGEX_STRICT } from '@/domain/validation_utils'
import type { User } from '@/domain/types'
import { extractUser } from '@/domain/utils'

export type View = 'login' | 'signup' | 'guest'

type NavigateFn = (view: View) => void
type AuthCallback = (user: User) => void

export interface AuthContext {
  onNavigate: NavigateFn
  onAuthenticated: AuthCallback
}

// TODO env logic
const GOOGLE_OAUTH: string = import.meta.env.VITE_OAUTH_GOOGLE_URL ?? '/auth/google'
const FORTYTWO_OAUTH: string = import.meta.env.VITE_OAUTH_42_URL ?? '/auth/42'

// Helpers for visibility (used for notices & validation feedback)
function show(el: HTMLElement) { el.classList.remove('hidden') }
function hide(el: HTMLElement) { el.classList.add('hidden') }

function createNotice(): HTMLElement {
  const el = document.createElement('div')
  el.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  el.setAttribute('role', 'alert')
  el.setAttribute('aria-live', 'polite')
  return el
}

function flash(el: HTMLElement, msg: string, ms = 1500) {
  el.textContent = msg
  show(el)
  // Force display to ensure visibility in all build modes
  el.style.display = 'block'
  window.clearTimeout((el as any)._hideTimer)
  ;(el as any)._hideTimer = window.setTimeout(() => {
    hide(el)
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
  const card = AuthCard(messageKeyTranslator('APP_TITLE'))
  const form = document.createElement('form')
  form.className = 'space-y-4'
  // Prevent navigation; we handle SPA submit
  form.addEventListener('submit', (e) => { e.preventDefault(); handleLogin() })

  // Email
  const emailLabel = document.createElement('label')
  emailLabel.className = 'text-sm opacity-80'
  emailLabel.textContent = messageKeyTranslator('AUTH_EMAIL_LABEL_LOGIN')
  const emailWrap = input({
    id: 'email',
    type: 'email',
    placeholder: messageKeyTranslator('AUTH_EMAIL_PLACEHOLDER'),
    autoComplete: 'email',
  })
  const emailInputElement = emailWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the email field
  const emailNotice = createNotice()
  emailWrap.appendChild(emailNotice)

  // Password
  const pwLabel = document.createElement('label')
  pwLabel.className = 'text-sm opacity-80'
  pwLabel.textContent = messageKeyTranslator('AUTH_PASSWORD_LABEL')
  const passwordWrap = input({ id: 'password', type: 'password', placeholder: '••••••••', autoComplete: 'current-password', withToggle: true })

  // Inline notice under the password field
  const pwNotice = createNotice()
  passwordWrap.appendChild(pwNotice)

  const row = document.createElement('div')
  row.className = 'flex items-center justify-between'
  const rem = checkbox('remember', messageKeyTranslator('AUTH_REMEMBER_ME'));
  const remInput = rem.querySelector('input') as HTMLInputElement;

  remInput.checked = localStorage.getItem('remember') === '1';

  remInput.addEventListener('change', () => {
    setRememberFlag(remInput.checked);
  });

  const formNotice = createNotice()
  formNotice.className = 'text-center text-xs text-red-500 min-h-[1rem] hidden'
  const forgot = subtleAction(messageKeyTranslator('AUTH_FORGOT_PASSWORD_LINK'), () => {
    flash(formNotice, messageKeyTranslator('FORGOT_PASSWORD_PLACEHOLDER'), 2500)
  })
  forgot.addEventListener('click', (e) => { e.preventDefault(); flash(formNotice, messageKeyTranslator('FORGOT_PASSWORD_PLACEHOLDER'), 2500) })
  row.append(rem, forgot)

  const signIn = button(messageKeyTranslator('AUTH_SIGN_IN_BUTTON'), 'solid')
  signIn.type = 'submit'
  signIn.addEventListener('click', (e) => { e.preventDefault(); handleLogin() })

  async function handleLogin() {
    const emailVal = emailInputElement?.value?.trim() ?? ''
    const pass = (passwordWrap.querySelector('input') as HTMLInputElement)?.value ?? ''

    const emailErr = validateEmail(emailVal)
    if (emailErr) { flash(emailNotice, emailErr); return }
    const pwErr = validatePassword(pass)
    if (pwErr) { flash(pwNotice, pwErr); return }

    signIn.disabled = true
    const originalText = signIn.textContent
    signIn.textContent = messageKeyTranslator('AUTH_SIGN_IN_WORKING')

    try {
      const res = await loginWithPassword(emailVal, pass)
      if (!res.ok) {
        let msg = messageKeyTranslator('LOGIN_FAILED')
        try {
          const body = await res.json()
          if (body && typeof body.message === 'string') msg = body.message
        } catch {/* ignore */}
        flash(pwNotice, msg)
        return
      }
      const data = await res.json()
      const user: User | null = extractUser(data);
      console.log(data);
      console.log(user);
      if (!user) { flash(pwNotice, messageKeyTranslator('LOGIN_FAILED')); return }
      onAuthenticated(user)
    } catch (err) {
      console.error(err)
      flash(pwNotice, messageKeyTranslator('NETWORK_ERROR'))
    } finally {
      signIn.disabled = false
      signIn.textContent = originalText
    }
  }

  // Form handles Enter implicitly

  const or = divider(messageKeyTranslator('AUTH_OAUTH_DIVIDER'))
  const oauthRow = document.createElement('div')
  oauthRow.className = 'grid grid-cols-2 gap-3'
  const googleBtn = button(messageKeyTranslator('AUTH_OAUTH_GOOGLE'), 'ghost');  googleBtn.addEventListener('click', () => location.href = GOOGLE_OAUTH)
  const fortyTwoBtn = button(messageKeyTranslator('AUTH_OAUTH_42'), 'ghost');    fortyTwoBtn.addEventListener('click', () => location.href = FORTYTWO_OAUTH)
  oauthRow.append(googleBtn, fortyTwoBtn)

  const footer = document.createElement('div')
  footer.className = 'text-center text-sm space-y-1'
  const line1 = document.createElement('div')
  line1.textContent = messageKeyTranslator('AUTH_NO_ACCOUNT_PROMPT') + ' '
  const signUp = subtleAction(messageKeyTranslator('AUTH_NO_ACCOUNT_ACTION'), () => onNavigate('signup'))
  line1.append(signUp)

  const line2 = document.createElement('div')
  line2.textContent = messageKeyTranslator('AUTH_NO_ACCOUNT_ALT_PROMPT') + ' '
  const play   = subtleAction(messageKeyTranslator('AUTH_GUEST_PLAY_BUTTON'), () => onNavigate('guest'))
  line2.append(play)

  form.append(emailLabel, emailWrap, pwLabel, passwordWrap, row, formNotice, signIn)
  footer.append(line1, line2)
  card.append(form, or, oauthRow, footer)
  return card
}


type SignupViewProps = {
  onNavigate: NavigateFn
  onAuthenticated: AuthCallback
}

export function SignupView({ onNavigate, onAuthenticated }: SignupViewProps): HTMLElement {
  const card = AuthCard(messageKeyTranslator('AUTH_SIGNUP_TITLE'))
  const form = document.createElement('form')
  form.className = 'space-y-4'
  form.addEventListener('submit', (e) => { e.preventDefault(); submit.click() })

  // --- Username (lowercase; allowed: a–z 0–9 . _ -) ---
  const usernameL = document.createElement('label')
  usernameL.className = 'text-sm opacity-80'
  usernameL.textContent = messageKeyTranslator('AUTH_USERNAME_LABEL')
  const usernameWrap = input({
    id: 'username',
    placeholder: messageKeyTranslator('AUTH_USERNAME_PLACEHOLDER'),
    autoComplete: 'username',
  })
  const usernameInput = usernameWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the username field
  const usernameNotice = createNotice()
  usernameWrap.appendChild(usernameNotice)

  // --- Email ---
  const emailL = document.createElement('label')
  emailL.className = 'text-sm opacity-80'
  emailL.textContent = messageKeyTranslator('AUTH_EMAIL_LABEL_SIGNUP')

  const emailWrap = input({
    id: 'email2',
    type: 'email',
    placeholder: messageKeyTranslator('AUTH_EMAIL_PLACEHOLDER'),
    autoComplete: 'email',
  })
  const emailInput = emailWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the email field
  const emailNotice = createNotice()
  emailWrap.appendChild(emailNotice)

  // --- Passwords ---
  const pw1L = document.createElement('label')
  pw1L.className = 'text-sm opacity-80'
  pw1L.textContent = messageKeyTranslator('AUTH_PW1_LABEL')
  const pw1 = input({
    id: 'pw1',
    type: 'password',
    placeholder: messageKeyTranslator('AUTH_PW1_PLACEHOLDER'),
    autoComplete: 'new-password',
    withToggle: true,
  })
  // Inline notice under pw1
  const pw1Notice = createNotice()
  pw1.appendChild(pw1Notice)

  const pw2L = document.createElement('label')
  pw2L.className = 'text-sm opacity-80'
  pw2L.textContent = messageKeyTranslator('AUTH_PW2_LABEL')
  const pw2 = input({
    id: 'pw2',
    type: 'password',
    placeholder: messageKeyTranslator('AUTH_PW2_PLACEHOLDER'),
    autoComplete: 'new-password',
    withToggle: true,
  })

  // Inline notice under pw2
  const pw2Notice = createNotice()
  pw2.appendChild(pw2Notice)

  // --- Form-level notice (keeps used for success / global messages) ---
  const formNotice = document.createElement('div')
  formNotice.className = 'text-center text-sm text-red-500 hidden'
  formNotice.setAttribute('role','alert')
  formNotice.setAttribute('aria-live','polite')

  const usernameFilter = USERNAME_FILTER
  const EMAIL_STRICT = EMAIL_REGEX_STRICT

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
      flash(usernameNotice, messageKeyTranslator('USERNAME_ALLOWED_HELP'))
    } else {
      hide(usernameNotice)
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
      flash(usernameNotice, messageKeyTranslator('USERNAME_ALLOWED_HELP'))
    } else {
      hide(usernameNotice)
    }
  })

  // Email validation UX: no message while typing; show on blur if invalid
  emailInput.addEventListener('input', () => {
    // Hide any prior notice while user is typing
    hide(emailNotice)
    emailNotice.textContent = ''
  })
  emailInput.addEventListener('blur', () => {
    const trimmedEmail = emailInput.value.trim()
    if (trimmedEmail && !EMAIL_STRICT.test(trimmedEmail)) {
      emailNotice.textContent = messageKeyTranslator('EMAIL_INVALID')
      show(emailNotice)
    } else {
      hide(emailNotice)
      emailNotice.textContent = ''
    }
  })

  // --- Submit ---
  const submit = button(messageKeyTranslator('AUTH_SIGNUP_SUBMIT_BUTTON'), 'solid')
  submit.type = 'submit'
  submit.addEventListener('click', async () => {
    const username = (usernameWrap.querySelector('input') as HTMLInputElement).value.trim().toLowerCase()
    const emailVal = emailInput?.value?.trim() ?? ''
    const p1 = (pw1.querySelector('input') as HTMLInputElement)?.value ?? ''
    const p2 = (pw2.querySelector('input') as HTMLInputElement)?.value ?? ''

    // per-field validation -> flash under the related input
    const userErr = validateUsername(username)
    if (userErr) { flash(usernameNotice, userErr); return }
    const emailErr = validateEmail(emailVal)
    if (emailErr) {
      // Use native tooltip and our inline message; then clear custom validity
      emailInput.setCustomValidity('Enter a valid email address')
      emailInput.reportValidity()
      emailInput.setCustomValidity('')
      emailNotice.textContent = emailErr
      show(emailNotice)
      return
    }
    const pwErr = validatePassword(p1)
    if (pwErr) { flash(pw1Notice, pwErr); return }
    const matchErr = validatePasswordMatch(p1, p2)
    if (matchErr) { flash(pw2Notice, matchErr); return }

    submit.disabled = true
    const originalText = submit.textContent
    submit.textContent = messageKeyTranslator('AUTH_SIGNUP_WORKING')

    try {
      const res = await signupWithPassword(username, emailVal, p1)

      if (!res.ok) {
        let fallback = messageKeyTranslator('SIGNUP_FAILED')
        try {
          const body = await res.json()
          const code = body?.code as string | undefined
          const msg = typeof body?.message === 'string' ? body.message : fallback
          if (res.status === 409 && code === 'email') { flash(emailNotice, msg || messageKeyTranslator('EMAIL_EXISTS')); return }
          if (res.status === 409 && code === 'username') { flash(usernameNotice, msg || messageKeyTranslator('USERNAME_EXISTS')); return }
          flash(formNotice, msg, 2500)
          return
        } catch {
          flash(formNotice, fallback, 2500)
          return
        }
      }

      const data = await res.json();
      const user: User | null = extractUser(data);
      console.log(data);
      console.log(user);
      if (!user) { flash(formNotice, messageKeyTranslator('SIGNUP_FAILED'), 2500); return }
      // ✅ tell main.ts that signup succeeded, treat as logged in
      onAuthenticated(user)
    } catch (err) {
      console.error(err)
      flash(formNotice, messageKeyTranslator('NETWORK_ERROR'), 2500)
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
  const backLink = subtleAction(messageKeyTranslator('AUTH_BACK_TO_SIGN_IN'), () => onNavigate('login'))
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
  onNavigate: NavigateFn
  onAuthenticated: AuthCallback
}

export function GuestView({ onNavigate, onAuthenticated }: GuestViewProps): HTMLElement {
  const card = AuthCard(messageKeyTranslator('AUTH_GUEST_TITLE'))

  const aliasL = document.createElement('label')
  aliasL.className = 'text-sm opacity-80'
  aliasL.textContent = messageKeyTranslator('AUTH_ALIAS_LABEL')
  const aliasWrap = input({
  id: 'guest-alias',
  placeholder: messageKeyTranslator('AUTH_ALIAS_PLACEHOLDER'),
  })
  const aliasInput = aliasWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the alias field
  const aliasNotice = createNotice()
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
      flash(aliasNotice, messageKeyTranslator('ALIAS_SPACES_NOT_ALLOWED'))
    } else {
      hide(aliasNotice)
    }
  })

  const start = button(messageKeyTranslator('AUTH_GUEST_PLAY_BUTTON'), 'solid')
  start.addEventListener('click', async () => {
    const val = aliasInput.value.trim()
    const aliasErr = validateAlias(val)
    if (aliasErr) { flash(aliasNotice, aliasErr); return }

    start.disabled = true
    const originalText = start.textContent
    start.textContent = messageKeyTranslator('AUTH_GUEST_JOINING')

    try {
      const res = await createGuest(val)

      if (!res.ok) {
        let msg = messageKeyTranslator('GUEST_FAILED')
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
      const user: User | null = extractUser(data);
      console.log(data);
      console.log(user);
      if (!user) { flash(aliasNotice, messageKeyTranslator('GUEST_FAILED'), 2500); return }

      // ✅ Tell main.ts: guest session is ready, treat as logged-in user
      onAuthenticated(user)
    } catch (err) {
      console.error(err)
      flash(aliasNotice, messageKeyTranslator('NETWORK_ERROR'), 2500)
    } finally {
      start.disabled = false
      start.textContent = originalText
    }
  })

  const back = document.createElement('div')
  back.className = 'text-center text-sm'
  const backLink = subtleAction(messageKeyTranslator('AUTH_BACK_TO_SIGN_IN'), () => onNavigate('login'))
  back.append(backLink)

  card.append(aliasL, aliasWrap, start, back)
  return card
}

// View registry (simple state machine map)
export const authViews: Record<View, (context: AuthContext) => HTMLElement> = {
  login: (context) => LoginView(context),
  signup: (context) => SignupView(context),
  guest: (context) => GuestView(context),
}

export function renderAuthView(container: HTMLElement, view: View, context: AuthContext) {
  const fn = authViews[view]
  if (!fn) throw new Error(`Unknown auth view: ${view}`)
  container.innerHTML = ''
  container.append(fn(context))
}
