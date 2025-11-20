import { button, iconButton, input } from '@/ui/form'
import { BrandBox } from '@/ui/brand'
import { Card, section, pill, segmented } from '@/ui/components'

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
  avatarImg.alt = 'Avatar'

  const infoEl = document.createElement('div')
  const usernameEl = document.createElement('div')
  usernameEl.className = 'text-xl font-semibold'
  usernameEl.textContent = deps.username ?? 'PlayerOne'
  infoEl.append(usernameEl)

    // LOGOUT BUTTON — redirects to login page after success
  const logoutBtn = document.createElement('button')
  logoutBtn.textContent = 'Logout'
  logoutBtn.className =
    'ml-auto self-center px-4 py-2 text-sm font-medium rounded-lg ' +
    'bg-red-900/40 hover:bg-red-900/60 text-red-200 ' +
    'border border-red-800/60 transition-all'
  logoutBtn.title = 'Log out and return to login'


  logoutBtn.addEventListener('click', async () => {
    if (!confirm('Log out and return to login?')) return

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
        alert('Logout failed — but clearing cookie anyway')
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
  const tourSection = section('Latest tournament')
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
  const historySection = section('Recent matches')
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
  startTitle.textContent = 'Create a lobby'
  const startRow = document.createElement('div')
  startRow.className = 'flex gap-2 items-center'

  // readonly code box that expands
  const codeBox = input({ id: 'lobby-code', placeholder: 'Lobby code' })
  codeBox.classList.add('flex-1') // grow to leave room for the whole code
  const codeInput = codeBox.querySelector('input') as HTMLInputElement
  codeInput.readOnly = true
  codeInput.classList.add('font-mono','tracking-widest','uppercase','text-lg')

  // small consistent icon buttons
  const genBtn  = iconButton('↺', 'Generate new code', {width: 'md', fontSize: 'md'})
  const copyBtn = iconButton('⧉', 'Copy code', {width: 'md', fontSize: 'md'})
  const playBtn = iconButton('▶', 'Start lobby', {width: 'lg'})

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
    if (!currentCode) return alert('Generate a lobby code first')
    alert(`Go to lobby ${currentCode}`) // TODO: navigate('/lobby/'+v)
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
  joinTitle.textContent = 'Join a lobby'
  const joinRow = document.createElement('div')
  joinRow.className = 'flex gap-2 items-center'
  const joinInputWrap = input({ id: 'join-code', placeholder: 'Enter code' })
  joinInputWrap.classList.add('flex-1') // grow
  const joinInput = joinInputWrap.querySelector('input') as HTMLInputElement
  joinInput.classList.add('font-mono','tracking-widest','uppercase','text-lg')
  joinInput.maxLength = 8

  const joinBtn = iconButton('▶', 'Join lobby', {width: 'lg'})
  joinBtn.addEventListener('click', () => {
    const code = joinInput.value.trim().toUpperCase()
    if (!/^[A-Z0-9]{4,8}$/.test(code)) return alert('Enter a valid code (4–8 chars)')
    alert(`Join lobby ${code}`) // TODO: navigate('/lobby/'+code)
  })

  joinRow.append(joinInputWrap, joinBtn)
  joinWrap.append(joinTitle, joinRow)

  actionBarInner.append(startWrap, joinWrap)
  actionBar.appendChild(actionBarInner)


// ---------- Local play (single row, same style as Lobby) ----------
const localCard = Card()

const localTitle = document.createElement('div')
localTitle.className = 'text-sm uppercase tracking-wide text-slate-300'
localTitle.textContent = 'Local play'

// Row: left = "Play to" segmented, middle = "Difficulty" segmented, right = ▶ button
const localRow = document.createElement('div')
localRow.className =
  'mt-2 flex items-center gap-3 flex-nowrap overflow-x-auto whitespace-nowrap'

// Selected values (same types as lobby)
let playTo: 5|7|10 = 7
let difficulty: 'easy'|'medium'|'hard' = 'medium'

// Left: Play to — segmented
const playToCtl = segmented({
  label: 'Play to',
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
  label: 'Difficulty',
  values: [
    { value: 'easy',   text: 'Easy'   },
    { value: 'medium', text: 'Medium' },
    { value: 'hard',   text: 'Hard'   },
  ],
  initial: difficulty,
  onChange: v => (difficulty = v),
})

// Right: ▶ Start button (same iconButton look as lobby)
const startLocal = iconButton('▶', 'Start local match', { width: 'lg' })
startLocal.addEventListener('click', () => {
  // You can map difficulty to speed here if you like:
  // const speed = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 1.5 : 2
  alert(`Start local match → to ${playTo}, difficulty ${difficulty}`)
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
