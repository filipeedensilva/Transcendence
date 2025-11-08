import { input, checkbox, button, divider, subtleAction } from '@/ui/form'

export type View = 'login' | 'signup' | 'guest'

// Optional: read OAuth endpoints from env (or leave as '#')
const GOOGLE_OAUTH = import.meta.env.VITE_OAUTH_GOOGLE_URL ?? '#'
const FORTYTWO_OAUTH = import.meta.env.VITE_OAUTH_42_URL ?? '#'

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
  const aliasL = document.createElement('label'); aliasL.className='text-sm opacity-80'; aliasL.textContent='Alias'
  const alias = input({ id: 'alias', placeholder: 'Your nickname', autoComplete: 'nickname' })
  const emailL = document.createElement('label'); emailL.className='text-sm opacity-80'; emailL.textContent='Email'
  const email = input({ id: 'email2', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })
  const pw1L = document.createElement('label'); pw1L.className='text-sm opacity-80'; pw1L.textContent='Password'
  const pw1 = input({ id: 'pw1', type: 'password', placeholder: 'Create a password', autoComplete: 'new-password', withToggle: true })
  const pw2L = document.createElement('label'); pw2L.className='text-sm opacity-80'; pw2L.textContent='Re-type password'
  const pw2 = input({ id: 'pw2', type: 'password', placeholder: 'Re-type password', autoComplete: 'new-password', withToggle: true })

  const submit = button('Create account', 'solid')
  submit.addEventListener('click', () => {
    // TODO: validate + call API
    alert('Pretend signup — next: wire to backend')
  })

  const back = document.createElement('div')
  back.className = 'text-center text-sm'
  const backLink = subtleAction('Back to sign in', () => onNavigate('login'))
  back.append(backLink)

  card.append(aliasL, alias, emailL, email, pw1L, pw1, pw2L, pw2, submit, back)
  return card
}

export function GuestView(onNavigate: (v: View)=>void): HTMLElement {
  const card = AuthCard('Play without account')
  const aliasL = document.createElement('label'); aliasL.className='text-sm opacity-80'; aliasL.textContent='Alias'
  const alias = input({ id: 'guest-alias', placeholder: 'Your nickname' })

  const start = button('Play', 'solid')
  start.addEventListener('click', () => {
    const val = (card.querySelector('#guest-alias') as HTMLInputElement)?.value?.trim()
    if (!val) return alert('Pick an alias to play')
    alert(`Guest: ${val} — next step: navigate to dashboard/game view (no URL change)`)
  })

  const back = document.createElement('div')
  back.className = 'text-center text-sm'
  const backLink = subtleAction('Back to sign in', () => onNavigate('login'))
  back.append(backLink)

  card.append(aliasL, alias, start, back)
  return card
}
