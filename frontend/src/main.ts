import './index.css'
import { LoginView, SignupView, GuestView, View as AuthView } from '@/pages/auth'
import { DashboardView } from '@/pages/dashboard'
import { getCurrentUser } from '@/api'
import { UserPageView } from '@/pages/user'
import { GamePageView } from '@/pages/game'
import { LobbyView } from '@/pages/lobby'
import type { User } from '@/domain/types'
import { AppFooter } from '@/ui/app_footer'
import { show2FALoginModal } from '@/pages/auth'

if (window.location.pathname === "/auth/google/callback") {
  (async () => {
    try {
      const res = await fetch("/auth/google/callback", {
        credentials: "include"
      });

      const data = await res.json();

      // User has 2FA enabled → show OTP modal
      if (data.status === "2fa_required") {
        const { show2FALoginModal } = await import('@/pages/auth'); 
        return show2FALoginModal(data.tempToken);
      }

      // Normal login → redirect to dashboard
      if (data.status === "ok" || data.jwt) {
        window.location.href = "/dashboard";
        return;
      }

      alert("OAuth login failed.");
    } catch (err) {
      console.error(err);
      alert("OAuth login failed.");
    }
  })();

  // Prevent the SPA from booting under the modal
  throw new Error("OAuth callback handled");
}

function getCookie(name: string): string | null {
  const parts = document.cookie.split(";").map(c => c.trim());
  for (const part of parts) {
    if (part.startsWith(name + "=")) {
      return part.substring(name.length + 1);
    }
  }
  return null;
}

if (new URLSearchParams(location.search).get("from") === "google") {
  const tempToken = getCookie("temp2fa");
  if (tempToken) {
    show2FALoginModal(tempToken);
    document.cookie = "temp2fa=; Max-Age=0; path=/";
  }
}

let currentUser: User | null = null;

const root = document.getElementById('app') as HTMLDivElement

// ---------------- Router types ----------------
type AppView = 'login' | 'signup' | 'guest' | 'dashboard' | 'me' | 'game' | 'lobby'

const routes: Record<AppView, string> = {
  login: '/login',
  signup: '/signup',
  guest: '/guest',
  dashboard: '/dashboard',
  me: '/user',
  game: '/game',
  lobby: '/lobby'
}

/**
 * Removes the '/' in the end of a string, if it has one.
 * @param p - {string}
 * @returns string p without the ending '/'.
 */
function normPath(p: string): string {
  if (p.length > 1 && p.endsWith('/')) return p.slice(0, -1)
  return p
}


/**
 * Returns the path to a specific view of the app.
 * @param v - {AppView}
 * @returns string that holds the path to the view.
 */
function pathFor(v: AppView): string { return routes[v] }

/**
 * Finds the view corresponding to a specific path.
 * @param pathname - {string}
 * @returns AppView corresponding to the pathname string.
 */
export function viewFromPathname(pathname: string): AppView | null {
  const p = normPath(pathname)
  const match = (Object.entries(routes) as [AppView, string][])
    .find(([, path]) => path === p)
  return match?.[0] ?? null
}

// ---------------- “Remember last auth view” (auth-only) ----------------
function isAuthView(v: AppView): v is AuthView {
  return v === 'login' || v === 'signup' || v === 'guest'
}
function getRemember(): boolean {
  return localStorage.getItem('remember') === '1'
}
function setLastAuthView(v: AppView | null) {
  if (getRemember() && v && isAuthView(v)) localStorage.setItem('lastView', v)
  else localStorage.removeItem('lastView')
}
function getLastAuthView(): AuthView | null {
  const v = localStorage.getItem('lastView') as AuthView | null
  return v && ['login','signup','guest'].includes(v) ? v : null
}

// ---------------- Initial view ----------------
function initialView(): AppView {
  const urlView = viewFromPathname(location.pathname)
  if (urlView) return urlView

  // If root or unknown path → prefer remembered auth view, else login
  if (normPath(location.pathname) === '/' || !urlView) {
    const remembered = getRemember() ? getLastAuthView() : null
    return (remembered ?? 'login') as AppView
  }
  return 'login'
}

let current: AppView = initialView()

// ---------------- App shell ----------------
const container = document.createElement('div')
container.className = 'min-h-screen flex flex-col text-slate-100 font-sans'
root.replaceChildren(container)


// ---------------- Render ----------------
function render() {
  let el: HTMLElement

  switch (current) {
    case 'login':
      el = LoginView({
        onNavigate: (v: AuthView) => navigate(v),
        onAuthenticated: (user: User) => {
          // backend confirmed normal login
          currentUser = user
          navigate('dashboard')
        },
      })
      break

    case 'signup':
      el = SignupView({
        onNavigate: (v: AuthView) => navigate(v),
        onAuthenticated: (user: User) => {
          // backend confirmed signup and created a user
          currentUser = user
          navigate('dashboard')
        },
      })
      break

    case 'guest':
      el = GuestView({
        onNavigate: (v: AuthView) => navigate(v),
        onAuthenticated: (user: User) => {
          // ✅ this is the important part for us:
          // GuestView will call the backend to create a temp player
          // then call onAuthenticated(user) with that temp user.
          currentUser = user
          navigate('dashboard')
        },
      })
      break

    case 'dashboard':
      el = DashboardView({
        user: currentUser,
      })
      break

    case 'me':
      el = UserPageView({
        username: currentUser?.username,
      })
      break

    case 'lobby':
      el = LobbyView({
        code: sessionStorage.getItem('pendingLobbyCode') || undefined,
        meIsHost: true, // or false for joiner
        onStart: ({maxScore, difficulty}) => {
          console.log('START', {maxScore, difficulty})
          navigate('game')
        },
        onLeave: () => navigate('dashboard'),
      })
    break


    case 'game':
      el = GamePageView()
      break

    default:
      el = LoginView({
        onNavigate: (v: AuthView) => navigate(v),
        onAuthenticated: (user: User) => {
          currentUser = user
          navigate('dashboard')
        },
      })
  }

  // Main area: fills available space and centers the current page
  const main = document.createElement('main')
  main.className = 'flex-1 grid place-items-center w-full'
  main.appendChild(el)

  // Global footer with language switcher, stuck to bottom
  const footer = AppFooter({
    onLocaleChange: () => {
      // re-render current view in the new language
      render()
    },
  })

  container.replaceChildren(main, footer)
}


// ---------------- Navigation helpers ----------------
export function navigate(to: AppView) {
  if (to === current) return
  current = to
  setLastAuthView(to)
  history.pushState({ view: to }, '', pathFor(to))
  render()
}

// Seed initial history entry (normalize path to our route string)
// Preserve existing query string on first load if path already matches
const want = pathFor(current)
const here = normPath(location.pathname)
const targetUrl = here === want ? `${want}${location.search}` : want
history.replaceState({ view: current }, '', targetUrl)

// Back/forward
window.addEventListener('popstate', (e) => {
  const v = (e.state?.view as AppView | undefined) ?? viewFromPathname(location.pathname) ?? 'login'
  if (v !== current) {
    current = v
    render()
  }
})

// Intercept internal links: <a href="/dashboard">…
document.addEventListener('click', (e) => {
  const a = (e.target as Element | null)?.closest?.('a[href^="/"]') as HTMLAnchorElement | null
  if (!a) return
  const href = a.getAttribute('href')!
  // Only intercept if it matches one of our routes
  const v = viewFromPathname(href)
  if (!v) return
  e.preventDefault()
  navigate(v)
})

// Prevent accidental form navigations (since we’re SPA)
window.addEventListener('submit', (e) => e.preventDefault())

// First paint then attempt session hydration (handles direct /dashboard after OAuth redirect)
render()
hydrateSession()

async function hydrateSession() {
  if (currentUser) return
  // If we are on the login page and no jwt cookie, skip calling /auth/me (avoid expected 401 noise)
  const hasJwtCookie = document.cookie.split(';').some(c => c.trim().startsWith('jwt='))
  if ((current === 'login' || current === 'signup') && !hasJwtCookie) return
  try {
    const res = await getCurrentUser()
    if (!res.ok) {
      if (current !== 'login') navigate('login')
      return
    }
    const data = await res.json()
    const user: User | undefined = data?.user
    if (!user) {
      if (current !== 'login') navigate('login')
      return
    }
    currentUser = user
    render()
  } catch {
    if (current !== 'login') navigate('login')
  }
}
