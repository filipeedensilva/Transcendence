// src/pages/dashboard.ts
import { button, iconButton, input } from '@/ui/form'
import { BrandBox } from '@/ui/brand'

export type DashboardDeps = {
  username?: string
  avatarUrl?: string
  // later: inject real data fetchers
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


export function DashboardView(deps: DashboardDeps = {}): HTMLElement {
  const root = document.createElement('div')
  root.className = 'mx-auto w-[min(96vw,1100px)] space-y-6'

  const brand = BrandBox()
  root.append(brand)

  // ---------- Top: user summary ----------
  const top = Card()
  top.classList.add('flex','items-center','gap-4')
  const img = document.createElement('img')
  img.className = 'size-16 rounded-full ring-2 ring-white/10 object-cover'
  img.src = deps.avatarUrl ?? 'https://api.dicebear.com/9.x/shapes/svg?seed=ft_user'
  img.alt = 'Avatar'

  const info = document.createElement('div')
  const name = document.createElement('div')
  name.className = 'text-xl font-semibold'
  name.textContent = deps.username ?? 'PlayerOne'
  const chips = document.createElement('div')
  chips.className = 'flex gap-2 mt-1'
  chips.append(pill('ELO 1240'), pill('W 18'), pill('L 7'))
  info.append(name, chips)

	// LOGOUT BUTTON — redirects to login page after success
  const logoutBtn = document.createElement('button')
  logoutBtn.textContent = 'Logout'
  logoutBtn.className = 'absolute top-4 right-4 px-4 py-2 text-sm font-medium rounded-lg bg-red-900/40 hover:bg-red-900/60 text-red-200 border border-red-800/60 transition-all'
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

  top.append(img, info, logoutBtn);

  // ---------- Latest tournament ----------
  const tour = Card()
  const tourSec = section('Latest tournament')
  const list = document.createElement('ul')
  list.className = 'space-y-2 text-sm'
  ;[
    { pos: '🏆 1st', label: 'Autumn Cup', date: '2025-10-15', note: 'Final: 2-1' },
    { pos: 'SF',    label: 'Campus Open', date: '2025-09-30', note: 'Lost vs dan' },
  ].forEach((r) => {
    const li = document.createElement('li')
    li.className = 'flex items-center justify-between rounded-lg bg-slate-800/40 border border-slate-700/60 px-3 py-2'
    const left = document.createElement('div')
    left.innerHTML = `<span class="font-medium">${r.pos}</span> · ${r.label}`
    const right = document.createElement('div')
    right.className = 'text-slate-300'
    right.textContent = `${r.date}  •  ${r.note}`
    li.append(left, right)
    list.appendChild(li)
  })
  tourSec.appendChild(list)
  tour.appendChild(tourSec)

  // ---------- Match history ----------
  const hist = Card()
  const histSec = section('Recent matches')
  const table = document.createElement('div')
  table.className = 'grid grid-cols-3 gap-2 text-sm'
  ;[
    ['2025-10-28','vs. neo','W 11-8'],
    ['2025-10-26','vs. dan','L 9-11'],
    ['2025-10-25','vs. ray','W 11-7'],
  ].forEach(r => {
    r.forEach((cell, i) => {
      const c = document.createElement('div')
      c.className = i===2 ? 'text-right' : ''
      c.textContent = cell
      table.appendChild(c)
    })
  })
  histSec.appendChild(table)
  hist.appendChild(histSec)

  // ---------- Bottom action bar ----------
  const bar = Card()
  bar.classList.add('sticky','bottom-4','z-10')
  const barInner = document.createElement('div')
  barInner.className = 'flex flex-col gap-4 md:flex-row md:items-center md:justify-between'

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
  const codeEl = codeBox.querySelector('input') as HTMLInputElement
  codeEl.readOnly = true
  codeEl.classList.add('font-mono','tracking-widest','uppercase','text-lg')

  // small consistent icon buttons
  const genBtn  = iconButton('↺', 'Generate new code', {fontSize: 'md'})
  const copyBtn = iconButton('⧉', 'Copy code', {fontSize: 'md'})
  const playBtn = iconButton('▶', 'Start lobby', {width: 'lg'})

  // helpers
  function setCode(v: string) { codeEl.value = v }
  function makeCode(): string {
    const s = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return Array.from({length: 6}, () => s[Math.floor(Math.random()*s.length)]).join('')
  }

  // wire up
  genBtn.addEventListener('click', () => setCode(makeCode()))
  copyBtn.addEventListener('click', async () => {
    const v = codeEl.value.trim()
    if (!v) return
    try { await navigator.clipboard.writeText(v) } catch {}
  })
  playBtn.addEventListener('click', () => {
    const v = codeEl.value.trim()
    if (!v) return alert('Generate a lobby code first')
    alert(`Go to lobby ${v}`) // TODO: navigate('/lobby/'+v)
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
  const joinInput = input({ id: 'join-code', placeholder: 'Enter code' })
  joinInput.classList.add('flex-1') // grow
  const joinEl = joinInput.querySelector('input') as HTMLInputElement
  joinEl.classList.add('font-mono','tracking-widest','uppercase','text-lg')
  joinEl.maxLength = 8

  const joinBtn = iconButton('▶', 'Join lobby', {width: 'lg'})
  joinBtn.addEventListener('click', () => {
    const code = joinEl.value.trim().toUpperCase()
    if (!/^[A-Z0-9]{4,8}$/.test(code)) return alert('Enter a valid code (4–8 chars)')
    alert(`Join lobby ${code}`) // TODO: navigate('/lobby/'+code)
  })

  joinRow.append(joinInput, joinBtn)
  joinWrap.append(joinTitle, joinRow)

  barInner.append(startWrap, joinWrap)
  bar.appendChild(barInner)

  // Layout grid
  const grid = document.createElement('div')
  grid.className = 'grid gap-6 md:grid-cols-2'
  grid.append(tour, hist)

  root.append(top, grid, bar)
  root.append(brand, top, grid, bar)
  return root
}
