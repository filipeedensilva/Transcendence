import { iconButton } from '@/ui/form'
import { BrandBox } from '@/ui/brand'
import { segmented } from '@/ui/components'
import { messageKeyTranslator } from '@/i18n'

export type GuestDashboardDeps = {
  alias: string
  avatarUrl?: string
  onBackToLogin: () => void
  onLocalStart: (settings: { maxScore: number, difficulty: string }) => void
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

function Card(): HTMLElement {
  const c = document.createElement('div')
  c.className = 'card p-5'
  return c
}

export function GuestDashboardView(deps: GuestDashboardDeps): HTMLElement {
  if (!deps.alias || deps.alias.trim() === "") {
    deps.onBackToLogin();
    return document.createElement('div');
  }
  const alias = deps.alias

  const root = document.createElement('div')
  root.className = 'mx-auto w-[min(96vw,1100px)] space-y-6'

  const brandBox = BrandBox()
  root.append(brandBox)

  // ---------- Top: alias summary ----------
  const topCard = Card()
  topCard.classList.add('flex', 'items-center', 'gap-4')

  const avatarImg = document.createElement('img')
  avatarImg.className = 'size-16 rounded-full ring-2 ring-white/10 object-cover'
  avatarImg.src =
    deps.avatarUrl ??
    'https://api.dicebear.com/9.x/pixel-art/svg?seed=ft_guest'
  avatarImg.alt = messageKeyTranslator('DASHBOARD_AVATAR_ALT')

  const info = document.createElement('div')
  const title = document.createElement('div')
  title.className = 'text-xl font-semibold'
  title.textContent = alias
  const subtitle = document.createElement('div')
  subtitle.className = 'text-sm text-slate-400'
  subtitle.textContent = messageKeyTranslator('AUTH_GUEST_TITLE')
  info.append(title, subtitle)

  const backBtn = document.createElement('button')
  backBtn.textContent = messageKeyTranslator('AUTH_BACK_TO_SIGN_IN')
  backBtn.className =
    'ms-auto self-center px-4 py-2 text-sm font-medium rounded-lg ' +
    'bg-red-900/40 hover:bg-red-900/60 text-red-200 ' +
    'border border-red-800/60 transition-all'
  backBtn.addEventListener('click', deps.onBackToLogin)

  topCard.append(avatarImg, info, backBtn)

  // ---------- Local play ----------
  const localCard = Card()

  const localTitle = document.createElement('div')
  localTitle.className =
    'text-sm uppercase tracking-wide text-slate-300'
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
    onChange: (v) => (localGameMaxScore = v),
  })

  const diffCtl = segmented({
    label: messageKeyTranslator('DASHBOARD_DIFFICULTY'),
    values: [
      {
        value: 'easy',
        text: messageKeyTranslator('DASHBOARD_DIFFICULTY_EASY'),
      },
      {
        value: 'medium',
        text: messageKeyTranslator('DASHBOARD_DIFFICULTY_MEDIUM'),
      },
      {
        value: 'hard',
        text: messageKeyTranslator('DASHBOARD_DIFFICULTY_HARD'),
      },
    ],
    initial: localGameDifficulty,
    onChange: (v) => (localGameDifficulty = v),
  })

  const startLocal = iconButton(
    '▶',
    messageKeyTranslator('DASHBOARD_LOCAL_START'),
    { width: 'lg' },
  )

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

  root.append(topCard, localCard)
  return root
}
