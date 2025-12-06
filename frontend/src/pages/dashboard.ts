import { iconButton, input } from '@/ui/form'
import { BrandBox } from '@/ui/brand'
import type { User } from '@/domain/types'
import { segmented } from '@/ui/components'
import { messageKeyTranslator } from '@/i18n'
import { maybePrompt2FASetup } from '@/pages/auth'
import { createSocket, activeLobby, becomeHost, notHost } from "@/pages/socket";
import { getMyFullProfile } from '@/api'
import { show2FAModal } from '@/pages/auth'

export type DashboardDeps = {
  user: User | null
  avatarUrl?: string
  onUserChanged?: () => void | Promise<void>
  onCreateLobby: (lobbyCode: string) => void
}

export function meIsHost(isHost: boolean){
}

function section(title: string): HTMLElement {
  const s = document.createElement('section')
  s.className = 'space-y-3'
  const h = document.createElement('h2')
  h.className = 'text-lg font-semibold'
  h.textContent = title
  s.appendChild(h)
  return s
}

function pill(text: string): HTMLElement {
  const el = document.createElement('span')
  el.className = 'rounded-full bg-slate-800/60 border border-slate-700/60 px-3 py-1 text-sm'
  el.textContent = text
  return el
}

function Card(): HTMLElement {
  const c = document.createElement('div')
  c.className = 'card p-5'
  return c
}

export function DashboardView(deps: DashboardDeps): HTMLElement {
  const root = document.createElement('div')
  root.className = 'mx-auto w-[min(96vw,1100px)] space-y-6'

  const brandBox = BrandBox()
  root.append(brandBox)

  // ---------- Top: user summary ----------
  const topCard = Card()
  topCard.classList.add('flex', 'items-center', 'gap-4')
  const avatarImg = document.createElement('img')
  avatarImg.className = 'size-16 rounded-full ring-2 ring-white/10 object-cover'
  avatarImg.src = deps.avatarUrl ?? 'https://api.dicebear.com/9.x/shapes/svg?seed=ft_user'
  avatarImg.alt = messageKeyTranslator('DASHBOARD_AVATAR_ALT')

  const info = document.createElement('div')

  // Make username clickable → /user (handled by SPA router in main.ts)
  const nameLink = document.createElement('a')
  nameLink.href = '/user'
  nameLink.className = 'text-xl font-semibold hover:underline cursor-pointer'
  nameLink.textContent = deps.user ? deps.user.username : 'PlayerOne'

  const chips = document.createElement('div')
  chips.className = 'flex gap-2 mt-1'

  // Chips start as placeholders; we fill them from /users/me/full
  const winChip   = pill('W —')
  const loseChip   = pill('L —')
  chips.append(winChip, loseChip)

  info.append(nameLink, chips)

  // LOGOUT BUTTON — redirects to login page after success
  const logoutBtn = document.createElement('button')
  logoutBtn.textContent = messageKeyTranslator('DASHBOARD_LOGOUT')
  logoutBtn.className =
    'ms-auto self-center px-4 py-2 text-sm font-medium rounded-lg ' +
    'bg-red-900/40 hover:bg-red-900/60 text-red-200 ' +
    'border border-red-800/60 transition-all'
  logoutBtn.title = messageKeyTranslator('DASHBOARD_LOGOUT_TOOLTIP')

  if (!deps.user) {
    logoutBtn.disabled = true
    logoutBtn.classList.add('opacity-60','cursor-not-allowed')
  } else {
    logoutBtn.disabled = false
    logoutBtn.classList.remove('opacity-60','cursor-not-allowed')
    logoutBtn.addEventListener('click', async () => {
      if (!confirm(messageKeyTranslator('DASHBOARD_LOGOUT_CONFIRM'))) return
      try {
        const res = await fetch('/auth/logout', {
          method: 'POST',
          credentials: 'include'
        })
        if (res.ok) {
          window.location.href = '/login'
        } else {
          alert(messageKeyTranslator('DASHBOARD_LOGOUT_FAILED'))
          window.location.href = '/login'
        }
      } catch {
        window.location.href = '/login'
			}
		})
	}

	// ----- 2FA BUTTON -----
	const twofaBtn = document.createElement('button');
	twofaBtn.className = 'self-center px-4 py-2 text-sm font-medium rounded-lg border transition-all';

	// If user has 2FA enabled → show Disable
	if (deps.user?.twoFAEnabled) {
		twofaBtn.textContent = 'Disable 2FA';
		twofaBtn.classList.add(
			'bg-red-900/40',
			'hover:bg-red-900/60',
			'text-red-200',
			'border-red-800/60'
		);

		twofaBtn.addEventListener('click', async () => {
			// 1. Ask for confirmation first
			if (!confirm("To disable 2FA, you must verify your 6-digit code. Continue?")) return;
			// 2. Launch the 2FA modal in action mode
			show2FAModal({
				tempToken: null,          // disable mode is NOT login → tempToken = null
				title: "Confirm 2FA Disable",
				description: "Enter the 6-digit code from your authenticator app to disable 2FA.",
				// 3. When the user verifies the OTP, backend returns an actionToken
				onVerified: async (actionToken) => {
					if (!actionToken) {
						alert("Could not verify action token.");
						return;
					}

					// 4. Send request with X-Action-Token header
					const res = await fetch("/auth/2fa/disable", {
						method: "POST",
						credentials: "include",
						headers: {
							"X-Action-Token": actionToken,
						},
					});

					const data = await res.json();
					if (!res.ok) {
						alert(data.message || "Failed to disable 2FA");
						return;
					}

					alert("Two-factor authentication disabled.");

					// 5. Refresh UI
					await deps.onUserChanged?.();
				}
			});
		});
	} else {
		// If user does NOT have 2FA enabled → show Enable
		twofaBtn.textContent = 'Enable 2FA';
		twofaBtn.classList.add(
			'bg-amber-500/20',
			'hover:bg-amber-500/40',
			'text-amber-300',
			'border-amber-500/40'
		);
		// Reuse the same modal as signup
		twofaBtn.addEventListener('click', () => {
			maybePrompt2FASetup(deps.user!, async () => {
				// 🔥 Refresh user when 2FA is enabled
				await deps.onUserChanged?.();
			});
		});
	}

	const rightButtons = document.createElement('div');
	rightButtons.className = 'ms-auto flex items-center gap-3';

	rightButtons.append(twofaBtn, logoutBtn);

	topCard.append(avatarImg, info, rightButtons);

  // ---------- Latest tournament ----------
  const tourCard = Card()
  const tourSection = section(messageKeyTranslator('DASHBOARD_LATEST_TOURNAMENT'))
  const tournamentsList = document.createElement('ul')
  tournamentsList.className = 'space-y-2 text-sm'

  // Loading placeholder; we'll replace this after the API call
  const tourLoading = document.createElement('li')
  tourLoading.className = 'text-slate-400 text-sm'
  tourLoading.textContent = messageKeyTranslator('DASHBOARD_LOADING_GENERIC')
  tournamentsList.appendChild(tourLoading)

  tourSection.appendChild(tournamentsList)
  tourCard.appendChild(tourSection)

  // ---------- Match history (recent) ----------
  const historyCard = Card()
  const historySection = section(messageKeyTranslator('DASHBOARD_RECENT_MATCHES'))
  const matchesGrid = document.createElement('div')
  matchesGrid.className = 'grid grid-cols-3 gap-2 text-sm'

  const historyLoading = document.createElement('div')
  historyLoading.className = 'col-span-3 text-slate-400 text-sm'
  historyLoading.textContent = 'Loading…'
  matchesGrid.appendChild(historyLoading)

  historySection.appendChild(matchesGrid)
  historyCard.appendChild(historySection)

  // ---------- Bottom action bar ----------
  const actionBar = Card()
  actionBar.classList.add('sticky', 'bottom-4', 'z-10')
  const actionBarInner = document.createElement('div')
  actionBarInner.className = 'flex flex-col gap-4 md:flex-row md:items-center md:justify-between'

  // Start Lobby
  const startWrap = document.createElement('div')
  startWrap.className = 'flex-1 space-y-2'
  const startTitle = document.createElement('div')
  startTitle.className = 'text-sm uppercase tracking-wide text-slate-300'
  startTitle.textContent = messageKeyTranslator('DASHBOARD_CREATE_LOBBY')
  const startRow = document.createElement('div')
  startRow.className = 'flex gap-2 items-center'

  const codeBox = input({ id:'lobby-code', placeholder: messageKeyTranslator('DASHBOARD_LOBBY_CODE_PLACEHOLDER') })
  codeBox.classList.add('flex-1')
  const codeInput = codeBox.querySelector('input') as HTMLInputElement
  codeInput.readOnly = true
  codeInput.classList.add('font-mono', 'tracking-widest', 'uppercase', 'text-lg')

  const genBtn  = iconButton('↺', messageKeyTranslator('DASHBOARD_GENERATE_CODE'), {width:'md'})
  const copyBtn = iconButton('⧉', messageKeyTranslator('DASHBOARD_COPY_CODE'), {width:'md'})
  const playBtn = iconButton('▶', messageKeyTranslator('DASHBOARD_START_LOBBY'), {width:'lg'})

  function setCode(code: string) { codeInput.value = code }
  function makeCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  }

  genBtn.addEventListener('click', () => setCode(makeCode()))
  copyBtn.addEventListener('click', async () => {
    const currentCode = codeInput.value.trim()
    if (!currentCode) return
    try { await navigator.clipboard.writeText(currentCode) } catch { }
  })
  playBtn.addEventListener('click', async () => {
    const currentCode = codeInput.value.trim()
    if (!currentCode) return alert(messageKeyTranslator('DASHBOARD_ALERT_NEED_CODE'))
    const lobbyCreated = await createSocket(currentCode, deps.user?.username, true);
    if (lobbyCreated) {
      becomeHost();
      activeLobby();
      deps.onCreateLobby(currentCode)
    }
    else
      return alert(messageKeyTranslator('LOBBY_ALREADY_CREATED'))
  })

  setCode(makeCode())

  startRow.append(codeBox, genBtn, copyBtn, playBtn)
  startWrap.append(startTitle, startRow)

  // Join Lobby
  const joinWrap = document.createElement('div')
  joinWrap.className = 'flex-1 space-y-2'
  const joinTitle = document.createElement('div')
  joinTitle.className = 'text-sm uppercase tracking-wide text-slate-300'
  joinTitle.textContent = messageKeyTranslator('DASHBOARD_JOIN_LOBBY')
  const joinRow = document.createElement('div')
  joinRow.className = 'flex gap-2 items-center'
  const joinInputWrap = input({
    id: 'join-code',
    placeholder: messageKeyTranslator('DASHBOARD_JOIN_CODE_PLACEHOLDER')
  })
  joinInputWrap.classList.add('flex-1')
  const joinInput = joinInputWrap.querySelector('input') as HTMLInputElement
  joinInput.classList.add('font-mono', 'tracking-widest', 'uppercase', 'text-lg')
  joinInput.maxLength = 8

  const joinBtn = iconButton('▶', messageKeyTranslator('DASHBOARD_JOIN_LOBBY_BTN'), { width: 'lg' })
  joinBtn.addEventListener('click', async () => {
    const code = joinInput.value.trim().toUpperCase()
    if (!/^[A-Z0-9]{4,8}$/.test(code))
      return alert(messageKeyTranslator('DASHBOARD_JOIN_CODE_INVALID'))
    if (!code) return alert(messageKeyTranslator('DASHBOARD_ALERT_NEED_CODE'))
    const lobbyCreated = await createSocket(code, deps.user?.username, false);
    if (lobbyCreated) {
      notHost();
      activeLobby();
      deps.onCreateLobby(code)
    }
    else
      return alert(messageKeyTranslator('LOBBY_DOESNT_EXIST'))
  })

  joinRow.append(joinInputWrap, joinBtn)
  joinWrap.append(joinTitle, joinRow)

  actionBarInner.append(startWrap, joinWrap)
  actionBar.appendChild(actionBarInner)

  // ---------- Local play ----------
  const localCard = Card()

  const localTitle = document.createElement('div')
  localTitle.className = 'text-sm uppercase tracking-wide text-slate-300'
  localTitle.textContent = messageKeyTranslator('DASHBOARD_LOCAL_PLAY')

  const localRow = document.createElement('div')
  localRow.className =
    'mt-2 flex items-center gap-3 flex-nowrap overflow-x-auto whitespace-nowrap'

  let playTo: 5|7|10 = 7
  let difficulty: 'easy'|'medium'|'hard' = 'medium'

  const playToCtl = segmented({
    label: messageKeyTranslator('DASHBOARD_PLAY_TO'),
    values: [
      { value: 5,  text: '5'  },
      { value: 7,  text: '7'  },
      { value: 10, text: '10' },
    ],
    initial: playTo,
    onChange: v => (playTo = v),
  })

  const diffCtl = segmented({
    label: messageKeyTranslator('DASHBOARD_DIFFICULTY'),
    values: [
      { value:'easy',   text: messageKeyTranslator('DASHBOARD_DIFFICULTY_EASY') },
      { value:'medium', text: messageKeyTranslator('DASHBOARD_DIFFICULTY_MEDIUM') },
      { value:'hard',   text: messageKeyTranslator('DASHBOARD_DIFFICULTY_HARD') },
    ],
    initial: difficulty,
    onChange: v => (difficulty = v),
  })

  const startLocal = iconButton('▶', messageKeyTranslator('DASHBOARD_LOCAL_START'), {width:'lg'})
  startLocal.addEventListener('click', () => {
    alert(
      messageKeyTranslator('DASHBOARD_LOCAL_ALERT')
        .replace('{playTo}', String(playTo))
        .replace('{difficulty}', difficulty)
    )
  })

  const spacer = document.createElement('div')
  spacer.className = 'grow'

  localRow.append(playToCtl, diffCtl, spacer, startLocal)
  localCard.append(localTitle, localRow)

  // Layout grid
  const grid = document.createElement('div')
  grid.className = 'grid gap-6 md:grid-cols-2'
  grid.append(tourCard, historyCard)

  root.append(topCard, grid, actionBar, localCard)

  // ---------- Async summary from /users/me/full ----------
  if (deps.user) {
    void loadSummary()
  }

  async function loadSummary() {
    try {
      const res = await getMyFullProfile()
      if (!res.ok) throw new Error(`Profile fetch failed: ${res.status}`)
      const json = await res.json()
      const profile = json.data as {
        user: any
        tournaments: {
          tournament_id: number
          name: string
          created_at: string
          position?: string | null
        }[]
        matches: {
          match_id: number
          tournament_id: number
          tournament_name: string | null
          date: string
          opponent_username: string
		      opponent_alias?: string | null
          result: 'W' | 'L'
          score_for: number
          score_against: number
        }[]
      }

      const matches = profile.matches ?? []

      // --- Update chips ---
      const wins   = matches.filter(m => m.result === 'W').length
      const losses = matches.filter(m => m.result === 'L').length

      winChip.textContent   = messageKeyTranslator('DASHBOARD_CHIP_W').replace('{count}', String(wins))
      loseChip.textContent   = messageKeyTranslator('DASHBOARD_CHIP_L').replace('{count}', String(losses))

      // --- Latest tournaments (up to 2) ---
      tournamentsList.innerHTML = ''
      const tournaments = profile.tournaments ?? []
      if (!tournaments.length) {
        const lasttour = document.createElement('lasttour')
        lasttour.className = 'text-slate-400 text-sm'
        lasttour.textContent = messageKeyTranslator('DASHBOARD_TOURNAMENTS_EMPTY')
        tournamentsList.appendChild(lasttour)
      } else {
        tournaments.slice(0, 2).forEach((t) => {
          const lasttour = document.createElement('lasttour')
          lasttour.className =
            'flex items-center justify-between rounded-lg bg-slate-800/40 ' +
            'border border-slate-700/60 px-3 py-2'

          const left = document.createElement('div')
          left.innerHTML = `<span class="font-medium">${t.name}</span>`

          const right = document.createElement('div')
          right.className = 'text-slate-300 text-xs'
          right.textContent = t.created_at.slice(0, 10)

          lasttour.append(left, right)
          tournamentsList.appendChild(lasttour)
        })
      }

      // --- Recent matches (up to 3) ---
      matchesGrid.innerHTML = ''
      if (!matches.length) {
        const empty = document.createElement('div')
        empty.className = 'col-span-3 text-slate-400 text-sm'
        empty.textContent = 'No matches yet.'
        matchesGrid.appendChild(empty)
      } else {
          matches.slice(0, 3).forEach((m) => {
          const dateCell = document.createElement('div')
          dateCell.textContent = m.date.slice(0, 10)

          const oppCell = document.createElement('div')
          const oppLabel = m.opponent_alias
            ? `${m.opponent_username} (${m.opponent_alias})`
            : m.opponent_username
          oppCell.textContent = messageKeyTranslator('DASHBOARD_MATCH_VS_PREFIX')
            .replace('{opponent}', oppLabel)

          const resCell = document.createElement('div')
          resCell.className = 'text-right'
          resCell.textContent = `${m.result} ${m.score_for}-${m.score_against}`

          matchesGrid.append(dateCell, oppCell, resCell)
        })
      }
    } catch (err) {
      console.error('Dashboard summary load failed:', err)
      // Keep the UI simple; we just replace loading with a soft error.
      tournamentsList.innerHTML = ''
      const tErr = document.createElement('li')
      tErr.className = 'text-slate-400 text-sm'
      tErr.textContent = 'Failed to load tournaments.'
      tournamentsList.appendChild(tErr)

      matchesGrid.innerHTML = ''
      const mErr = document.createElement('div')
      mErr.className = 'col-span-3 text-slate-400 text-sm'
      mErr.textContent = 'Failed to load matches.'
      matchesGrid.appendChild(mErr)
    }
  }

  return root
}
