import './index.css'
import { LoginView, SignupView, GuestView, View as AuthView } from '@/pages/auth'
import { DashboardView } from '@/pages/dashboard'
import { getCurrentUser } from '@/api'
import { UserPageView } from '@/pages/user'
import { GamePageView } from '@/pages/game'
import { LocalGamePageView } from './pages/localGame'
import { LobbyView } from '@/pages/lobby'
import { GuestDashboardView } from '@/pages/guestDashboard'
import type { User } from '@/domain/types'
import { AppFooter } from '@/ui/app_footer'
import { TermsView } from '@/pages/legal/terms'
import { PrivacyView } from '@/pages/legal/privacy'
import { closeSocket, isSocketOpen, isHost, playerLeftWithButton, notHost } from './pages/socket'
import { messageKeyTranslator } from './i18n'
import { startUserPresence, stopUserPresence } from '@/presenceClient'
import { TournamentView } from './pages/tournamentBrackets'
import { confirmModal, infoModal } from '@/pages/userModals';
import { getTournamentStatus } from '@/pages/tournamentBrackets'; // or expose one
import { dbgLog } from './domain/utils'

export let maxScore = 0;
export let difficulty = 0;

let currentUser: User | null = null;
let params: URLSearchParams;
let codeFromUrl: string | null;

const root = document.getElementById('app') as HTMLDivElement

// ---------------- Router types ----------------
type AppView = 'login' | 'signup' | 'guest' | 'dashboard' | 'guestDashboard' | 'me' | 'game' | 'lobby' | 'tournamentBrackets' | 'localGame' | 'terms' | 'privacy'

const routes: Record<AppView, string> = {
  login: '/login',
  signup: '/signup',
  guest: '/guest',
  dashboard: '/dashboard',
  guestDashboard: '/guestDashboard',
  me: '/user',
  game: '/game',
  lobby: '/lobby',
  tournamentBrackets: '/tournamentBrackets',
  localGame: '/localGame',
	terms: '/terms',
	privacy: '/privacy'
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
  return v && ['login', 'signup', 'guest'].includes(v) ? v : null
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

// ---------------- Clear Draft ----------------
const SIGNUP_DRAFT_KEY = 'signupDraft_v1'

function clearDraft() {
  sessionStorage.removeItem(SIGNUP_DRAFT_KEY)
}

// ---------------- Save Draft ----------------
function saveDraft() {
	if (current !== 'signup') return

	const username = (document.querySelector('#username') as HTMLInputElement | null)?.value ?? ''
	const email = (document.querySelector('#email2') as HTMLInputElement | null)?.value ?? ''
	const agree = (document.querySelector('#agree') as HTMLInputElement | null)?.checked ?? false

	sessionStorage.setItem(SIGNUP_DRAFT_KEY, JSON.stringify({ username, email, agree }))
}

// ---------------- Render ----------------
function render() {
  let el: HTMLElement

  switch (current) {
    case 'login':
      el = LoginView({
        onNavigate: (v: AuthView) => navigate(v),
        onAuthenticated: (user: User | null) => {
          // backend confirmed normal login
          if (!user) { navigate('login'); return }
          currentUser = user
          // Start presence WS after login
          startUserPresence()
          navigate('dashboard')
        },
      })
      break

    case 'signup':
      el = SignupView({
        onNavigate: (v: AuthView) => navigate(v),
        onAuthenticated: (user: User | null) => {
          // backend confirmed signup and created a user
          if (!user) { navigate('login'); return }
          currentUser = user
          // Start presence WS after signup
          startUserPresence()
          navigate('dashboard')
        },
      })
      break

    case 'guest':
      currentUser = null
      el = GuestView({
        onNavigate: (v: AuthView) => navigate(v),
        onAuthenticated: (user: User | null) => {
          currentUser = user ?? null
          navigate('guestDashboard')
        },
      })
      break


    case 'guestDashboard': {
      const guestAlias = localStorage.getItem('guestAlias')?.trim()

      // If there is no guest alias, user didn't go through the guest flow
      if (!guestAlias) {
        navigate('login')
        return
      }

      el = GuestDashboardView({
        alias: guestAlias,
        onBackToLogin: () => {
          currentUser = null
          // optional: clear alias if you don't want it remembered
          // localStorage.removeItem('guestAlias')
          navigate('login')
        }, onLocalStart: ({ maxScore, difficulty }) => {
          const settings = { maxScore, difficulty };
          sessionStorage.setItem('localGameSettings', JSON.stringify(settings));
          navigate('localGame');
        }
      })
      break
    }

    case 'dashboard':
      el = DashboardView({
        user: currentUser,
        onCreateLobby: (lobbyCode) => {
          dbgLog('Entered Lobby ', lobbyCode)
          sessionStorage.setItem('lobbyCode', lobbyCode);
          navigate('lobby')
        },
        onLocalStart: ({ maxScore, difficulty }) => {
          const settings = { maxScore, difficulty };
          sessionStorage.setItem('localGameSettings', JSON.stringify(settings));
          navigate('localGame');
        }
      })
      break

    case 'me':
      el = UserPageView({
        user: currentUser
      })
      break

    case 'lobby':
      if (!isSocketOpen()) {
        navigate('dashboard');
        return;
      }
      params = new URLSearchParams(window.location.search)
      codeFromUrl = params.get('code')
      el = LobbyView({
        code: sessionStorage.getItem('lobbyCode') || undefined,
        meIsHost: isHost(), // or false for joiner
        onStart: ({ maxScore, difficulty }) => {
          dbgLog('START', { maxScore, difficulty })
          navigate('game', `code=${codeFromUrl}`)
        },
        onLeave: () => {
          navigate('dashboard');
        }

      })
      break

    case 'tournamentBrackets':
      // No socket check here because the page creates its own listener,
      // but ideally socket should be open from Dashboard.
      el = TournamentView()
      break


    case 'game':
      if (!isSocketOpen()) {
        history.replaceState({ view: 'dashboard' }, '', '/dashboard');
        current = 'dashboard';
        render();
        return;
      }
      params = new URLSearchParams(window.location.search)
      codeFromUrl = params.get('code')
      el = GamePageView({
        user: currentUser,
        lobbyId: sessionStorage.getItem('lobbyCode') || undefined
      })
      break

    case 'localGame':
      params = new URLSearchParams(window.location.search)
      codeFromUrl = params.get('code')
      el = LocalGamePageView({
      })
      break

		case 'terms':
			el = TermsView(currentUser)
			break

		case 'privacy':
			el = PrivacyView(currentUser)
			break

    default:
      el = LoginView({
        onNavigate: (v: AuthView) => navigate(v),
        onAuthenticated: (user: User | null) => {
          if (!user) { navigate('login'); return }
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
			saveDraft()
      render()
    },
  })

  container.replaceChildren(main, footer)
}


// ---------------- Navigation helpers ----------------
const sensitiveViews = new Set<AppView>(['lobby', 'game', 'localGame', 'tournamentBrackets']);

export function navigate(to: AppView, queryParams?: string, opts?: { replace?: boolean }) {
  if (to === current && !queryParams) return;

	if (current === 'signup' && (to === 'terms' || to === 'privacy')) saveDraft();
	if (to === 'login') clearDraft();

  const leaveSensitive = sensitiveViews.has(current) && current !== to;
  const replace = opts?.replace ?? leaveSensitive;

  current = to;
  setLastAuthView(to);

  let url = pathFor(to);
  if (queryParams) url += `?${queryParams}`;

	const nextState = { ...(history.state || {}), view: to }

  if (replace) history.replaceState(nextState, '', url);
  else history.pushState(nextState, '', url);

  render();
  hydrateSession();
}



// export function navigate(to: AppView, queryParams?: string) {
//   if (to === current && !queryParams) return
//   current = to
//   setLastAuthView(to)
//   let url = pathFor(to)
//   if (queryParams) {
//     url += '?' + queryParams
//   }
//   history.pushState({ view: to }, '', url)
//   render()
//   // Re-check session on each navigation
//   hydrateSession()
// }

// Seed initial history entry (normalize path to our route string)
// Preserve existing query string on first load if path already matches
const want = pathFor(current)
const here = normPath(location.pathname)
const targetUrl = here === want ? `${want}${location.search}` : want
history.replaceState({ ...(history.state || {}), view: current }, '', targetUrl)

type BeforeLeaveResult = 'allow' | 'block';
type BeforeLeaveFn = (next: AppView) => Promise<BeforeLeaveResult>;

const beforeLeave: Partial<Record<AppView, BeforeLeaveFn>> = {
  dashboard: async (next) => {
    if (next !== 'login') return 'allow';
    const ok = await confirmModal({
      title: messageKeyTranslator('DASHBOARD_LOGOUT_CONFIRM'),
      confirmLabel: messageKeyTranslator('COMMON_CONFIRM'),
      cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
    });
    if (ok) {
      currentUser = null;
      try { await fetch('/auth/logout', { method: 'POST', credentials: 'include' }); } catch { }
    }
    return ok ? 'allow' : 'block';
  },

  lobby: async () => {
    const host = isHost();
    const ok = await confirmModal({
      title: host ? messageKeyTranslator('BRAND_LEAVE_LOBBY_TITLE_HOST') : messageKeyTranslator('BRAND_LEAVE_LOBBY_TITLE_GUEST'),
      body: host ? messageKeyTranslator('BRAND_LEAVE_LOBBY_BODY_HOST') : messageKeyTranslator('BRAND_LEAVE_LOBBY_BODY_GUEST'),
      confirmLabel: host ? messageKeyTranslator('BRAND_LEAVE_LOBBY_CONFIRM_HOST') : messageKeyTranslator('BRAND_LEAVE_LOBBY_CONFIRM_GUEST'),
      cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
      tone: host ? 'danger' : 'default',
    });
    if (ok) { closeSocket(); playerLeftWithButton(); }
    return ok ? 'allow' : 'block';
  },

  game: async () => {
    const ok = await confirmModal({
      title: messageKeyTranslator('BRAND_LEAVE_GAME_TITLE'),
      body: messageKeyTranslator('BRAND_LEAVE_GAME_BODY'),
      confirmLabel: messageKeyTranslator('BRAND_LEAVE_GAME_CONFIRM'),
      cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
      tone: 'danger',
    });
    if (ok) { closeSocket(); playerLeftWithButton(); }
    return ok ? 'allow' : 'block';
  },

  localGame: async () => {
    const ok = await confirmModal({
      title: messageKeyTranslator('BRAND_LEAVE_LOCAL_TITLE'),
      body: messageKeyTranslator('BRAND_LEAVE_LOCAL_BODY'),
      confirmLabel: messageKeyTranslator('BRAND_LEAVE_LOCAL_CONFIRM'),
      cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
      tone: 'default',
    });
    return ok ? 'allow' : 'block';
  },

  tournamentBrackets: async () => {
    const { finished, eliminated } = getTournamentStatus?.() ?? { finished: false, eliminated: false };
    const safe = finished || eliminated;
    const ok = await confirmModal({
      title: safe ? messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_DONE_TITLE') : messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_TITLE'),
      body: safe ? messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_DONE_BODY') : messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_BODY'),
      confirmLabel: safe ? messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_DONE_CONFIRM') : messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_CONFIRM'),
      cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
      tone: safe ? 'default' : 'danger',
    });
    if (ok) { closeSocket(); playerLeftWithButton(); }
    return ok ? 'allow' : 'block';
  },
};


// Back/forward
window.addEventListener('popstate', async (e) => { // Mark as async to allow fetch
  const next = (e.state?.view as AppView | undefined) ?? viewFromPathname(location.pathname) ?? 'login'
	if (next === 'login') clearDraft()

  if (next === current) return

  if (!sensitiveViews.has(current) && sensitiveViews.has(next)) {
    history.go(-1);
    return;
  }

  const guard = beforeLeave[current]
  if (guard) {
    const res = await guard(next)
    if (res === 'block') {
      history.pushState({ view: current }, '', pathFor(current))
      return
    }
  }

  current = next
  render()
  hydrateSession()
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

if (location.pathname === '/login') clearDraft()

// First paint then attempt session hydration (handles direct /dashboard after OAuth redirect)
render()
await hydrateSession()

function isProtectedView(v: AppView): boolean {
  return !['login', 'signup', 'guest', 'guestDashboard', 'localGame', 'terms', 'privacy'].includes(v);
}

async function hydrateSession() {
  // Do not override the anonymous guest flow with a remembered JWT session
  if (current === 'guest' || current === 'guestDashboard') return
  if (currentUser) {
    if (current === 'login' || current === 'signup') {
      navigate('dashboard')
    }
    return;
  }
  try {
    const res = await getCurrentUser()
    if (!res.ok) {
      if (isProtectedView(current)) {
        stopUserPresence();
        navigate('login');
      }
      // dbgLog('[hydrateSession] exit:getCurrentUser-not-ok', { status: res.status, current });
      return
    }
    const data = await res.json()
    const user: User | undefined = data?.user
    if (!user) {
      stopUserPresence();
      if (current !== 'login') navigate('login')
      // dbgLog('[hydrateSession] exit:no-user-in-response', { current });
      return
    }
    currentUser = user
    // Ensure presence is running for an existing session
    startUserPresence()
    if (current === 'login' || current === 'signup') {
      navigate('dashboard')
      return
    }
    render()
  } catch {
    if (current !== 'login') navigate('login')
    // dbgLog('[hydrateSession] exit:error-caught', { current })
  }
}

// async function refreshUser() {
//   try {
//     const res = await getCurrentUser();
//     if (!res.ok) return null;
//     const data = await res.json();
//     currentUser = data.user;
//     return currentUser;
//   } catch {
//     return null;
//   }
// }

window.addEventListener('lobby-closed', async () => {
  await infoModal({ title: messageKeyTranslator('LOBBY_WAS_CLOSED') });
  if (current !== 'dashboard') {
    navigate('dashboard');
  }
});

window.addEventListener('connection-lost', async () => {
  await infoModal({ title: messageKeyTranslator('PLAYER_GOT_DISCONNECTED') });
  if (current !== 'dashboard') {
    navigate('dashboard');
  }
});

window.addEventListener('starting-matches', () => {
  navigate('game');
});

window.addEventListener('go-to-brackets', (e) => {
  notHost();
  navigate('tournamentBrackets');
});

window.addEventListener('go-to-brackets-host', (e) => {
  isHost();
  navigate('tournamentBrackets');
});

window.addEventListener('go-to-brackets-other-disconnected', async () => {
  await infoModal({ title: messageKeyTranslator('ALERT_OTHER_DISCONNECTED_WON_AUTOMATICALLY') });
  notHost();
  navigate('tournamentBrackets');
});



window.addEventListener('tournament-update', (e) => {
  const data = (e as CustomEvent).detail;
  const infoEvent = new CustomEvent('tournament-info', {
    detail: data
  });
  if (current === 'tournamentBrackets')
    window.dispatchEvent(infoEvent);
});

window.addEventListener('beforeunload', () => {
  stopUserPresence();
});


window.addEventListener('local-game-end', () => {
  if (currentUser) {
    navigate('dashboard');
  } else {
    navigate('guestDashboard');
  }
});
