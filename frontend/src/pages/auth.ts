import { input, checkbox, button, divider, subtleAction } from '@/ui/form'

export type View = 'login' | 'signup' | 'guest'

// Optional: read OAuth endpoints from env (or leave as '#')
const GOOGLE_OAUTH = import.meta.env.VITE_OAUTH_GOOGLE_URL ?? '#'
const FORTYTWO_OAUTH = import.meta.env.VITE_OAUTH_42_URL ?? '#'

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

export function LoginView(onNavigate: (v: View)=>void): HTMLElement {
  const card = AuthCard('Storage Room Showdown')

  // Email
  const emailLabel = document.createElement('label')
  emailLabel.className = 'text-sm opacity-80'
  emailLabel.textContent = 'Email Address'
  const email = input({ id: 'email', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })

  // Password
  const pwLabel = document.createElement('label')
  pwLabel.className = 'text-sm opacity-80'
  pwLabel.textContent = 'Password'
  const pw = input({ id: 'password', type: 'password', placeholder: '••••••••', autoComplete: 'current-password', withToggle: true })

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
  signIn.addEventListener('click', () => {
    // TODO: call API. For now, just simulate success and let main switch to dashboard later.
    console.log('Sign in clicked')
    alert('Pretend login — next: wire to backend')
  })

  const or = divider('or continue with')
  const oauthRow = document.createElement('div')
  oauthRow.className = 'grid grid-cols-2 gap-3'
  const g = button('Google', 'ghost');  g.addEventListener('click', () => location.href = GOOGLE_OAUTH)
  const f = button('42', 'ghost');      f.addEventListener('click', () => location.href = FORTYTWO_OAUTH)
  oauthRow.append(g, f)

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

  card.append(
    emailLabel, email,
    pwLabel, pw,
    row,
    signIn,
    or, oauthRow,
    footer, l1, l2
  )
  return card
}

export function SignupView(onNavigate: (v: View)=>void): HTMLElement {
  const card = AuthCard('Create Account')

  // --- Username (lowercase; allowed: a–z 0–9 . _ -) ---
  const usernameL = document.createElement('label')
  usernameL.className = 'text-sm opacity-80'
  usernameL.textContent = 'Username'

  const usernameWrap = input({ id: 'username', placeholder: 'your_username', autoComplete: 'username' })
  const usernameInput = usernameWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the field (kept hidden until needed)
  const usernameNotice = document.createElement('div')
  usernameNotice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  usernameNotice.setAttribute('role','alert')
  usernameNotice.setAttribute('aria-live','polite')
  usernameWrap.appendChild(usernameNotice)

  const usernameFilter = /[^a-z0-9._-]/g
  let unameComposing = false
  let unamePrev = usernameInput.value || ''
  let unameTimer: number | null = null
  const NOTICE_MS = 1500

  usernameInput.addEventListener('compositionstart', () => { unameComposing = true })
  usernameInput.addEventListener('input', () => {
    const raw = usernameInput.value
    const lower = raw.toLowerCase()
    const hadInvalid = /[^a-z0-9._-]/.test(lower)
    const filtered = lower.replace(/[^a-z0-9._-]/g, '')

    if (hadInvalid || usernameInput.value !== filtered) {
      // adjust caret only when we actually removed chars
      const start = usernameInput.selectionStart ?? raw.length
      const left = raw.slice(0, start).toLowerCase()
      const newCaret = left.replace(/[^a-z0-9._-]/g, '').length
      usernameInput.value = filtered
      usernameInput.setSelectionRange(newCaret, newCaret)
    }

    if (hadInvalid) {
      flash(usernameNotice, 'Allowed: a–z, 0–9, dot, underscore, hyphen')
    } else {
      usernameNotice.classList.add('hidden')
    }

    unamePrev = filtered
  })

  usernameInput.addEventListener('compositionend', () => {
    const raw = usernameInput.value
    const lower = raw.toLowerCase()
    const hadInvalid = /[^a-z0-9._-]/.test(lower)
    const filtered = lower.replace(/[^a-z0-9._-]/g, '')

    if (hadInvalid) {
      const start = usernameInput.selectionStart ?? lower.length
      const left = lower.slice(0, start)
      const caret = left.replace(/[^a-z0-9._-]/g, '').length
      usernameInput.value = filtered
      usernameInput.setSelectionRange(caret, caret)
      flash(usernameNotice, 'Allowed: a–z, 0–9, dot, underscore, hyphen')
    } else {
      usernameNotice.classList.add('hidden')
    }

    unamePrev = filtered
  })


  // --- Email ---
  const emailL = document.createElement('label')
  emailL.className = 'text-sm opacity-80'
  emailL.textContent = 'Email'
  const email = input({ id: 'email2', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })

  // --- Passwords ---
  const pw1L = document.createElement('label')
  pw1L.className = 'text-sm opacity-80'
  pw1L.textContent = 'Password'
  const pw1 = input({ id: 'pw1', type: 'password', placeholder: 'Create a password', autoComplete: 'new-password', withToggle: true })

  const pw2L = document.createElement('label')
  pw2L.className = 'text-sm opacity-80'
  pw2L.textContent = 'Re-type password'
  const pw2 = input({ id: 'pw2', type: 'password', placeholder: 'Re-type password', autoComplete: 'new-password', withToggle: true })

  // --- Submit ---
  const submit = button('Create account', 'solid')
  submit.addEventListener('click', () => {
    const name = (usernameWrap.querySelector('input') as HTMLInputElement).value.trim().toLowerCase()
    const emailVal = (card.querySelector('#email2') as HTMLInputElement)?.value?.trim() ?? ''
    const p1 = (card.querySelector('#pw1') as HTMLInputElement)?.value ?? ''
    const p2 = (card.querySelector('#pw2') as HTMLInputElement)?.value ?? ''

    if (!name) return alert('Choose a username')
    if (usernameFilter.test(name)) return alert('Username contains invalid characters. Allowed: a–z 0–9 . _ -')
    if (!emailVal) return alert('Enter an email address')
    if (!p1) return alert('Enter a password')
    if (p1 !== p2) return alert('Passwords do not match')
    if (p1.length < 6) return alert('Password must be at least 6 characters')

    // TODO: send to backend
    const payload = { username: name, email: emailVal, password: p1 }
    console.log('Signup payload', payload)
    alert(`Signing up as ${name} — next: send to backend`)
  })

  // --- Back link ---
  const back = document.createElement('div')
  back.className = 'text-center text-sm'
  const backLink = subtleAction('Back to sign in', () => onNavigate('login'))
  back.append(backLink)

  // --- Assemble ---
  card.append(
    usernameL, usernameWrap,           // notice is inside usernameWrap
    emailL, email,
    pw1L, pw1,
    pw2L, pw2,
    submit,
    back
  )
  return card
}


export function GuestView(onNavigate: (v: View)=>void): HTMLElement {
  const card = AuthCard('Play without account')

  const aliasL = document.createElement('label')
  aliasL.className = 'text-sm opacity-80'
  aliasL.textContent = 'Alias'

  const aliasWrap = input({ id: 'guest-alias', placeholder: 'Your alias' })
  const aliasInput = aliasWrap.querySelector('input') as HTMLInputElement

  // Inline notice under the field
  const aliasNotice = document.createElement('div')
  aliasNotice.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
  aliasNotice.setAttribute('role','alert')
  aliasNotice.setAttribute('aria-live','polite')
  aliasWrap.appendChild(aliasNotice)

  const spaceRegex = / /g
  let composing = false
  let prev = aliasInput.value || ''
  let timer: number | null = null

  aliasInput.addEventListener('compositionstart', () => { composing = true })
  // no-IME simple case: spaces are forbidden
  aliasInput.addEventListener('input', () => {
    const raw = aliasInput.value
    const hadInvalid = / /.test(raw)
    const filtered = raw.replace(/ /g, '')

    // keep caret consistent if we removed chars
    if (hadInvalid) {
      const start = aliasInput.selectionStart ?? raw.length
      const left = raw.slice(0, start)
      const newCaret = left.replace(/ /g, '').length
      aliasInput.value = filtered
      aliasInput.setSelectionRange(newCaret, newCaret)
      flash(aliasNotice, 'Spaces are not allowed')
    } else {
      aliasNotice.classList.add('hidden')
    }

    prev = filtered
  })

  // IME finalization path (if your users type with an IME)
  aliasInput.addEventListener('compositionend', () => {
    const raw = aliasInput.value
    const hadInvalid = / /.test(raw)
    const filtered = raw.replace(/ /g, '')
    if (hadInvalid) {
      const start = aliasInput.selectionStart ?? raw.length
      const left = raw.slice(0, start)
      const newCaret = left.replace(/ /g, '').length
      aliasInput.value = filtered
      aliasInput.setSelectionRange(newCaret, newCaret)
      flash(aliasNotice, 'Spaces are not allowed')
    } else {
      aliasNotice.classList.add('hidden')
    }
    prev = filtered
  })


  const start = button('Play', 'solid')
  start.addEventListener('click', () => {
    const val = aliasInput.value.trim()
    if (!val) return alert('Pick an alias to play')
    if (/\s/.test(val)) return alert('Alias cannot contain spaces')
    alert(`Guest: ${val} — next step: navigate to dashboard/game view (no URL change)`)
  })

  const back = document.createElement('div')
  back.className = 'text-center text-sm'
  const backLink = subtleAction('Back to sign in', () => onNavigate('login'))
  back.append(backLink)

  card.append(aliasL, aliasWrap, start, back)
  return card
}
