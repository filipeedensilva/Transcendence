import { button, iconButton, input } from '@/ui/form'
import { BrandBox } from '@/ui/brand'
import { Card, section, pill, segmented } from '@/ui/components'
import { messageKeyTranslator } from '@/i18n'


export type DashboardDeps = {
  username?: string
  avatarUrl?: string
  // later: inject real data fetchers
}

export function DashboardView(deps: DashboardDeps = {}): HTMLElement {
  const rootEl = document.createElement('div')
  rootEl.className = 'mx-auto w-[min(96vw,1100px)] space-y-6'

  const brandBox = BrandBox()
  rootEl.append(brandBox)

  // ---------- Top: user summary ----------
  const topCard = Card()
  topCard.classList.add('flex','items-center','gap-4')
  const avatarImg = document.createElement('img')
  avatarImg.className = 'size-16 rounded-full ring-2 ring-white/10 object-cover'
  avatarImg.src = deps.avatarUrl ?? 'https://api.dicebear.com/9.x/shapes/svg?seed=ft_user'
  avatarImg.alt = messageKeyTranslator('DASHBOARD_AVATAR_ALT')

  const infoEl = document.createElement('div')
  const usernameEl = document.createElement('div')
  usernameEl.className = 'text-xl font-semibold'
  usernameEl.textContent = deps.username ?? 'PlayerOne'
  infoEl.append(usernameEl)

    // LOGOUT BUTTON — redirects to login page after success
  const logoutBtn = document.createElement('button')
  logoutBtn.textContent = messageKeyTranslator('DASHBOARD_LOGOUT')
  logoutBtn.className =
    'ms-auto self-center px-4 py-2 text-sm font-medium rounded-lg ' +
    'bg-red-900/40 hover:bg-red-900/60 text-red-200 ' +
    'border border-red-800/60 transition-all'

  logoutBtn.title = messageKeyTranslator('DASHBOARD_LOGOUT_TOOLTIP')

  logoutBtn.addEventListener('click', async () => {
    if (!confirm(messageKeyTranslator('DASHBOARD_LOGOUT_CONFIRM'))) return

    try {
      const res = await fetch('/auth/logout', {
        method: 'POST',
        credentials: 'include'
      })

      if (res.ok) {
        // SUCCESS → redirect to login page
        window.location.href = '/login'   // ← change to your actual login route
        // or: window.location.href = '/'
        // or: window.location.replace('/login')
      } else {
        alert(messageKeyTranslator('DASHBOARD_LOGOUT_FAILED'))
        document.cookie = 'jwt=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Secure; HttpOnly; SameSite=Lax'
        window.location.href = '/login'
      }
    } catch (err) {
      // Network error? Force clear and redirect anyway
      document.cookie = 'jwt=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Secure; HttpOnly; SameSite=Lax'
      window.location.href = '/login'
    }
  })

  topCard.append(avatarImg, infoEl, logoutBtn);

  // ---------- Latest tournament ----------
  const tourCard = Card()
  const tourSection = section(messageKeyTranslator('DASHBOARD_LATEST_TOURNAMENT'))
  const tournamentsList = document.createElement('ul')
  tournamentsList.className = 'space-y-2 text-sm'
  ;[
    { pos: '🏆 1st', label: 'Autumn Cup', date: '2025-10-15', note: 'Final: 2-1' },
    { pos: 'SF',    label: 'Campus Open', date: '2025-09-30', note: 'Lost vs dan' },
  ].forEach((tournament) => {
    const li = document.createElement('li')
    li.className = 'flex items-center justify-between rounded-lg bg-slate-800/40 border border-slate-700/60 px-3 py-2'
    const left = document.createElement('div')
    left.innerHTML = `<span class="font-medium">${tournament.pos}</span> · ${tournament.label}`
    const right = document.createElement('div')
    right.className = 'text-slate-300'
    right.textContent = `${tournament.date}  •  ${tournament.note}`
    li.append(left, right)
    tournamentsList.appendChild(li)
  })
  tourSection.appendChild(tournamentsList)
  tourCard.appendChild(tourSection)

  // ---------- Match history ----------
  const historyCard = Card()
  const historySection = section(messageKeyTranslator('DASHBOARD_RECENT_MATCHES'))
  const matchesGrid = document.createElement('div')
  matchesGrid.className = 'grid grid-cols-3 gap-2 text-sm'
  ;[
    ['2025-10-28','vs. neo','W 11-8'],
    ['2025-10-26','vs. dan','L 9-11'],
    ['2025-10-25','vs. ray','W 11-7'],
  ].forEach(row => {
    row.forEach((cellText, cellIndex) => {
      const cellEl = document.createElement('div')
      cellEl.className = cellIndex===2 ? 'text-right' : ''
      cellEl.textContent = cellText
      matchesGrid.appendChild(cellEl)
    })
  })
  historySection.appendChild(matchesGrid)
  historyCard.appendChild(historySection)

  // ---------- Bottom action bar ----------
  const actionBar = Card()
  actionBar.classList.add('sticky','bottom-4','z-10')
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

  // readonly code box that expands
  const codeBox = input({ id:'lobby-code', placeholder: messageKeyTranslator('DASHBOARD_LOBBY_CODE_PLACEHOLDER') })
  codeBox.classList.add('flex-1') // grow to leave room for the whole code
  const codeInput = codeBox.querySelector('input') as HTMLInputElement
  codeInput.readOnly = true
  codeInput.classList.add('font-mono','tracking-widest','uppercase','text-lg')

  // small consistent icon buttons
  const genBtn  = iconButton('↺', messageKeyTranslator('DASHBOARD_GENERATE_CODE'), {width:'md'})
  const copyBtn = iconButton('⧉', messageKeyTranslator('DASHBOARD_COPY_CODE'), {width:'md'})
  const playBtn = iconButton('▶', messageKeyTranslator('DASHBOARD_START_LOBBY'), {width:'lg'})

  // helpers
  function setCode(code: string) { codeInput.value = code }
  function makeCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return Array.from({length: 6}, () => chars[Math.floor(Math.random()*chars.length)]).join('')
  }

  // wire up
  genBtn.addEventListener('click', () => setCode(makeCode()))
  copyBtn.addEventListener('click', async () => {
    const currentCode = codeInput.value.trim()
    if (!currentCode) return
    try { await navigator.clipboard.writeText(currentCode) } catch {}
  })
  playBtn.addEventListener('click', () => {
    const currentCode = codeInput.value.trim()
    if (!currentCode) return alert(messageKeyTranslator('DASHBOARD_ALERT_NEED_CODE'))
    alert(messageKeyTranslator('DASHBOARD_ALERT_GO_TO_LOBBY').replace('{code}', currentCode))
  })

  // optional: show a code immediately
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
    id:'join-code',
    placeholder: messageKeyTranslator('DASHBOARD_JOIN_CODE_PLACEHOLDER')
  })
  joinInputWrap.classList.add('flex-1') // grow
  const joinInput = joinInputWrap.querySelector('input') as HTMLInputElement
  joinInput.classList.add('font-mono','tracking-widest','uppercase','text-lg')
  joinInput.maxLength = 8

  const joinBtn = iconButton('▶', messageKeyTranslator('DASHBOARD_JOIN_LOBBY_BTN'), {width:'lg'})
  joinBtn.addEventListener('click', () => {
    const code = joinInput.value.trim().toUpperCase()
    if (!/^[A-Z0-9]{4,8}$/.test(code))
      return alert(messageKeyTranslator('DASHBOARD_JOIN_CODE_INVALID'))
    alert(messageKeyTranslator('DASHBOARD_ALERT_JOIN_LOBBY').replace('{code}', code)) // TODO: navigate('/lobby/'+code)
  })

  joinRow.append(joinInputWrap, joinBtn)
  joinWrap.append(joinTitle, joinRow)

  actionBarInner.append(startWrap, joinWrap)
  actionBar.appendChild(actionBarInner)


// ---------- Local play (single row, same style as Lobby) ----------
const localCard = Card()

const localTitle = document.createElement('div')
localTitle.className = 'text-sm uppercase tracking-wide text-slate-300'
localTitle.textContent = messageKeyTranslator('DASHBOARD_LOCAL_PLAY')

// Row: left = "Play to" segmented, middle = "Difficulty" segmented, right = ▶ button
const localRow = document.createElement('div')
localRow.className =
  'mt-2 flex items-center gap-3 flex-nowrap overflow-x-auto whitespace-nowrap'

// Selected values (same types as lobby)
let playTo: 5|7|10 = 7
let difficulty: 'easy'|'medium'|'hard' = 'medium'

// Left: Play to — segmented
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

// Middle: Difficulty — segmented
const diffCtl = segmented({
  label: messageKeyTranslator('DASHBOARD_DIFFICULTY'),
  values: [
    { value:'easy', text:messageKeyTranslator('DASHBOARD_DIFFICULTY_EASY') },
    { value:'medium', text: messageKeyTranslator('DASHBOARD_DIFFICULTY_MEDIUM') },
    { value:'hard', text: messageKeyTranslator('DASHBOARD_DIFFICULTY_HARD') },
  ],
  initial: difficulty,
  onChange: v => (difficulty = v),
})

// Right: ▶ Start button (same iconButton look as lobby)
const startLocal = iconButton('▶', messageKeyTranslator('DASHBOARD_LOCAL_START'), {width:'lg'})
startLocal.addEventListener('click', () => {
  // You can map difficulty to speed here if you like:
  // const speed = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 1.5 : 2
  alert(
    messageKeyTranslator('DASHBOARD_LOCAL_ALERT')
      .replace('{playTo}', String(playTo))
      .replace('{difficulty}', difficulty)
  )
  // TODO: navigate('/game/local?to=' + playTo + '&difficulty=' + difficulty)
})

const spacer = document.createElement('div')
spacer.className = 'grow'

// Assemble one-line layout
localRow.append(playToCtl, diffCtl, spacer, startLocal)
localCard.append(localTitle, localRow)



  // Layout grid
  const grid = document.createElement('div')
  grid.className = 'grid gap-6 md:grid-cols-2'
  grid.append(tourCard, historyCard)

  rootEl.append(topCard, grid, actionBar, localCard)
  // keep single brand at top (brandBox already appended)
  return rootEl
}
