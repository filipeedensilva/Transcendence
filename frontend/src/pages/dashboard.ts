import { iconButton, input } from '@/ui/form'
import { BrandBox } from '@/ui/brand'
import { type User } from '@/domain/types'
import { segmented } from '@/ui/components'
import { messageKeyTranslator } from '@/i18n'
import { createSocket, activeLobby, becomeHost, notHost } from "@/pages/socket";
import { getMyFullProfile } from '@/api'
import { loadMyAvatarInto } from '@/domain/avatar'
import { stopUserPresence } from '@/presenceClient'
import { confirmModal, infoModal } from '@/pages/userModals'
import { dbgLog } from '@/domain/utils'


export type DashboardDeps = {
  user: User | null
  avatarUrl?: string
  onCreateLobby: (lobbyCode: string) => void
  onLocalStart: (settings: { maxScore: number, difficulty: string }) => void
}

export function meIsHost(isHost: boolean) {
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
  // Reusable loader: uses /users/me/avatar via api.ts and falls back to default
  void loadMyAvatarInto(avatarImg)
  avatarImg.alt = messageKeyTranslator('DASHBOARD_AVATAR_ALT')

  const info = document.createElement('div')

  // Make username clickable → /user (handled by SPA router in main.ts)
  const nameLink = document.createElement('a')
  nameLink.href = '/user'
  nameLink.className = 'text-xl font-semibold hover:underline cursor-pointer'
  nameLink.textContent = deps.user
  ? (deps.user.alias ? `${deps.user.alias} (${deps.user.username})` : deps.user.username)
  : 'PlayerOne'


  const chips = document.createElement('div')
  chips.className = 'flex gap-2 mt-1'

  // Chips start as placeholders; we fill them from /users/me/full
  const winChip = pill('W —')
  const loseChip = pill('L —')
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
    logoutBtn.classList.add('opacity-60', 'cursor-not-allowed')
  } else {
    logoutBtn.disabled = false
    logoutBtn.classList.remove('opacity-60', 'cursor-not-allowed')
    logoutBtn.addEventListener('click', async () => {
      const ok = await confirmModal({
        title: messageKeyTranslator('DASHBOARD_LOGOUT_CONFIRM'),
        confirmLabel: messageKeyTranslator('COMMON_CONFIRM'),
        cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
        tone: 'danger',
      })
      if (!ok) return
      try {
        const res = await fetch('/auth/logout', {
          method: 'POST',
          credentials: 'include'
        })
        if (res.ok) {
          // Close presence websocket before leaving
          stopUserPresence()
          window.location.href = '/login'
        } else {
          await infoModal({title: messageKeyTranslator('DASHBOARD_LOGOUT_FAILED'), tone: 'danger',})
          // Ensure presence socket closes even on failure
          stopUserPresence()
          window.location.href = '/login'
        }
      } catch {
        // Network error; still close presence socket before redirect
        stopUserPresence()
        window.location.href = '/login'
      }
    })
  }

  topCard.append(avatarImg, info, logoutBtn);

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
  historyLoading.textContent = messageKeyTranslator('USER_HISTORY_LOADING')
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

  const codeBox = input({ id: 'lobby-code', placeholder: messageKeyTranslator('DASHBOARD_LOBBY_CODE_PLACEHOLDER') })
  codeBox.classList.add('flex-1')
  const codeInput = codeBox.querySelector('input') as HTMLInputElement
  codeInput.readOnly = true
  codeInput.classList.add('font-mono', 'tracking-widest', 'uppercase', 'text-lg')

  const genBtn = iconButton('↺', messageKeyTranslator('DASHBOARD_GENERATE_CODE'), { width: 'md' })
  const copyBtn = iconButton('⧉', messageKeyTranslator('DASHBOARD_COPY_CODE'), { width: 'md' })
  const playBtn = iconButton('▶', messageKeyTranslator('DASHBOARD_START_LOBBY'), { width: 'lg' })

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
    if (!currentCode) {
      await infoModal({ title: messageKeyTranslator('DASHBOARD_ALERT_NEED_CODE'), tone: 'danger' })
      return
    }
    const lobbyCreated = await createSocket(currentCode, deps.user?.username, deps.user?.user_id, true);
    if (lobbyCreated === 'Successful') {
      becomeHost();
      activeLobby();
      deps.onCreateLobby(currentCode)
    } else if (lobbyCreated === 'Player already playing') {
      await infoModal({ title: messageKeyTranslator('USER_ALREADY_IN_LOBBY'), tone: 'danger' })
      return
    }
    else {
      await infoModal({ title: messageKeyTranslator('LOBBY_ALREADY_CREATED'), tone: 'danger' })
      return
    }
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
    if (!/^[A-Z0-9]{4,8}$/.test(code)) {
      await infoModal({ title: messageKeyTranslator('DASHBOARD_JOIN_CODE_INVALID'), tone: 'danger' })
      return
    }
    if (!code) {
      await infoModal({ title: messageKeyTranslator('DASHBOARD_ALERT_NEED_CODE'), tone: 'danger' })
      return
    }
    const lobbyCreated = await createSocket(code, deps.user?.username, deps.user?.user_id, false);
    // dbgLog("Lobby created: ", lobbyCreated);
    if (lobbyCreated === 'Successful') {
      notHost();
      activeLobby();
      deps.onCreateLobby(code)
    }
    else if (lobbyCreated === 'Already in tournament') {
      await infoModal({ title: messageKeyTranslator('LOBBY_ALERT_ALREADY_IN_TOURNAMENT'), tone: 'danger' })
      return;
    } else if (lobbyCreated === 'Non existent') {
      await infoModal({ title: messageKeyTranslator('LOBBY_DOESNT_EXIST'), tone: 'danger' })
      return
    } else if (lobbyCreated === 'Player already playing') {
      await infoModal({ title: messageKeyTranslator('USER_ALREADY_IN_LOBBY'), tone: 'danger' })
      return
    }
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

  let localGameMaxScore: 5 | 7 | 10 = 7
  let localGameDifficulty: 'easy' | 'medium' | 'hard' = 'medium'

  const localGameMaxScoreCtl = segmented({
    label: messageKeyTranslator('DASHBOARD_PLAY_TO'),
    values: [
      { value: 5, text: '5' },
      { value: 7, text: '7' },
      { value: 10, text: '10' },
    ],
    initial: localGameMaxScore,
    onChange: v => (localGameMaxScore = v),
  })

  const diffCtl = segmented({
    label: messageKeyTranslator('DASHBOARD_DIFFICULTY'),
    values: [
      { value: 'easy', text: messageKeyTranslator('DASHBOARD_DIFFICULTY_EASY') },
      { value: 'medium', text: messageKeyTranslator('DASHBOARD_DIFFICULTY_MEDIUM') },
      { value: 'hard', text: messageKeyTranslator('DASHBOARD_DIFFICULTY_HARD') },
    ],
    initial: localGameDifficulty,
    onChange: v => (localGameDifficulty = v),
  })

  const startLocal = iconButton('▶', messageKeyTranslator('DASHBOARD_LOCAL_START'), { width: 'lg' })
  startLocal.addEventListener('click', () => {
    deps.onLocalStart({
      maxScore: localGameMaxScore,
      difficulty: localGameDifficulty
    });
  })

  const spacer = document.createElement('div')
  spacer.className = 'grow'

  localRow.append(localGameMaxScoreCtl, diffCtl, spacer, startLocal)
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
        user: User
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
      deps.user = profile.user
      // Update alias
      nameLink.textContent = deps.user.alias
      ? `${deps.user.alias} (${deps.user.username})` : deps.user.username

      const matches = profile.matches ?? []

      // --- Update chips ---
      const wins = matches.filter(m => m.result === 'W').length
      const losses = matches.filter(m => m.result === 'L').length

      winChip.textContent = messageKeyTranslator('DASHBOARD_CHIP_W').replace('{count}', String(wins))
      loseChip.textContent = messageKeyTranslator('DASHBOARD_CHIP_L').replace('{count}', String(losses))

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
		  const oppLabel = m.opponent_username
		  oppCell.textContent = messageKeyTranslator('DASHBOARD_MATCH_VS_PREFIX')
		    .replace('{opponent}', oppLabel)

          const resCell = document.createElement('div')
          resCell.className = 'text-right'
          resCell.textContent = `${m.result} ${m.score_for}-${m.score_against}`

          matchesGrid.append(dateCell, oppCell, resCell)
        })
      }
    } catch (err) {
      // console.error('Dashboard summary load failed:', err)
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
