import { button, iconButton } from '@/ui/form'
import { BrandBox , wireBrandNavigation} from '@/ui/brand'
import { Card, Section, segmented } from '@/ui/components'
import { messageKeyTranslator } from '@/i18n'
import { closeSocket, getLobbyPlayers, playerLeftWithButton, sendMessageToServer } from "@/pages/socket"; // Import the getter
import { confirmModal } from '@/pages/userModals'
import { dbgLog } from '@/domain/utils';

export type LobbyPlayer = {
  id: string
  name: string
  isHost?: boolean
  avatarUrl?: string
}

export type LobbyDeps = {
  code?: string
  meIsHost?: boolean
  players?: LobbyPlayer[]
  onStart?: (settings: { maxScore: 5 | 7 | 10, difficulty: 'easy' | 'medium' | 'hard' }) => void
  onLeave?: () => void
  onCopyCode?: (code: string) => void
}

function PlayerRow(player: LobbyPlayer): HTMLElement {
  const rowEl = document.createElement('div')
  rowEl.className = 'flex items-center gap-3 rounded-lg bg-slate-800/40 border border-slate-700/60 px-3 py-2'

  const avatarImg = document.createElement('img')
  avatarImg.className = 'size-9 rounded-full object-cover ring-1 ring-white/10'
  const fallback = 'https://api.dicebear.com/9.x/pixel-art/svg?seed=' + encodeURIComponent(player.id);
  avatarImg.src = player.avatarUrl ?? fallback;
  avatarImg.onerror = () => { avatarImg.src = fallback; };
  avatarImg.alt = `${player.name} avatar`

  const nameEl = document.createElement('div')
  nameEl.className = 'font-medium'
  nameEl.textContent = player.name

  const hostTag = player.isHost ? (() => {
    const tagEl = document.createElement('span')
    tagEl.className = 'ms-auto text-xs rounded-full px-2 py-0.5 bg-violet-500/15 text-violet-200 border border-violet-500/30'
    tagEl.textContent = messageKeyTranslator('LOBBY_HOST_TAG')
    return tagEl
  })() : document.createElement('span')

  rowEl.append(avatarImg, nameEl, hostTag)
  return rowEl
}

export function LobbyView(deps: LobbyDeps = {}): HTMLElement {

  const rootEl = document.createElement('div')
  rootEl.className = 'mx-auto w-[min(96vw,1100px)] space-y-6'

  const brand = BrandBox({ subtitle: deps.code ? `Lobby • ${deps.code}` : undefined });
  wireBrandNavigation(brand, 'lobby'); // shows host/guest modal, then closes socket and goes to dashboard
  rootEl.append(brand);

  // --- Header ---
  const headerCard = Card()
  headerCard.classList.add('flex', 'items-center', 'justify-between', 'gap-4')

  const headerLeft = document.createElement('div')
  const titleEl = document.createElement('div')
  titleEl.className = 'text-lg font-semibold'
  titleEl.textContent = messageKeyTranslator('LOBBY_TITLE')

  const subtitleEl = document.createElement('div')
  subtitleEl.className = 'text-slate-300 text-sm'
  subtitleEl.textContent = deps.code
    ? messageKeyTranslator('LOBBY_CODE_PREFIX').replace('{code}', deps.code)
    : messageKeyTranslator('LOBBY_NO_CODE')
  headerLeft.append(titleEl, subtitleEl)

  const actionGroup = document.createElement('div')
  actionGroup.className = 'flex items-center gap-2'
  const copyBtn = iconButton('⧉', messageKeyTranslator('LOBBY_COPY_CODE'), { width: 'lg' })
  copyBtn.addEventListener('click', async () => {
    const code = deps.code ?? ''
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      deps.onCopyCode?.(code)
    } catch { }
  })

  const leaveBtn = button(messageKeyTranslator('LOBBY_LEAVE'), 'ghost')
  leaveBtn.classList.add('border-red-500/50', 'text-red-300', 'hover:bg-red-500/10')
  leaveBtn.addEventListener('click', async () => {
    const confirmed = await confirmModal({
      title: deps.meIsHost
        ? messageKeyTranslator('LOBBY_ALERT_DESTROY')
        : messageKeyTranslator('LOBBY_ALERT_LEAVE'),
      confirmLabel: messageKeyTranslator('COMMON_CONFIRM'),
      cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
      tone: deps.meIsHost ? 'danger' : 'default',
    });

    if (!confirmed) return;

    playerLeftWithButton();
    closeSocket();
    deps.onLeave?.();
  });

  actionGroup.append(copyBtn, leaveBtn)
  headerCard.append(headerLeft, actionGroup)

  // --- Players list container ---
  const playersCard = Card()
  const playersSection = Section(messageKeyTranslator('LOBBY_PLAYERS'))
  const playersListEl = document.createElement('div')
  playersListEl.className = 'space-y-2'

  playersSection.appendChild(playersListEl)
  playersCard.appendChild(playersSection)

  // --- RENDER LOGIC ---

  const renderList = (list: {username: string; userId: number; alias?: string | null; isHost: boolean}[]) => {
    playersListEl.innerHTML = ''; // clear
    if (list.length === 0) {
        playersListEl.textContent = 'Waiting for players...';
        return;
    }
    list.forEach(p => {
		const displayName = p.alias ? `${p.alias} (${p.username})` : p.username;

        const uiPlayer: LobbyPlayer = {
          id: p.username,
          name: displayName,
          isHost: p.isHost,
          avatarUrl: `/api/users/${p.userId}/avatar`,
        }
        playersListEl.appendChild(PlayerRow(uiPlayer));
    })
  }

  // 2. Initial Render: Get players immediately from socket state
  renderList(getLobbyPlayers());

  // 3. Listen for future updates
  const onUpdate = (e: Event) => {
    const customEvent = e as CustomEvent;
    // dbgLog("Lobby UI received update:", customEvent.detail);
    renderList(customEvent.detail);
  }

  window.addEventListener('lobby-players-updated', onUpdate);

  // 4. Cleanup listener when this view is removed from DOM
  const cleanupInterval = setInterval(() => {
      if (!document.body.contains(rootEl)) {
          window.removeEventListener('lobby-players-updated', onUpdate);
          clearInterval(cleanupInterval);
      }
  }, 1000);


  // --- Settings ---
  const settingsCard = Card()
  const settingsRow = document.createElement('div')
  settingsRow.className = 'mt-2 flex items-center gap-3 flex-nowrap overflow-x-auto whitespace-nowrap'

  let maxScore: 5 | 7 | 10 = 7
  let difficulty: 'easy' | 'medium' | 'hard' = 'medium'

  const scoreControl = segmented({
    label: messageKeyTranslator('LOBBY_PLAY_TO'),
    values: [
      { value: 5, text: '5' },
      { value: 7, text: '7' },
      { value: 10, text: '10' },
    ],
    initial: maxScore,
    onChange: v => (maxScore = v),
  })

  const difficultyControl = segmented({
    label: messageKeyTranslator('LOBBY_DIFFICULTY'),
    values: [
      { value: 'easy', text: messageKeyTranslator('LOBBY_DIFF_EASY') },
      { value: 'medium', text: messageKeyTranslator('LOBBY_DIFF_MEDIUM') },
      { value: 'hard', text: messageKeyTranslator('LOBBY_DIFF_HARD') },
    ],
    initial: difficulty,
    onChange: v => (difficulty = v),
  })

  const spacer = document.createElement('div')
  spacer.className = 'grow'

  const startBtn = iconButton('▶', messageKeyTranslator('DASHBOARD_LOCAL_START'), { width: 'lg' })
  startBtn.addEventListener('click', () => {
    sendMessageToServer(JSON.stringify({tournament: true, maxScore, difficulty}));
  })

  settingsRow.append(scoreControl, difficultyControl, spacer, startBtn)
  settingsCard.appendChild(settingsRow)

  if (deps.meIsHost === true)
    rootEl.append(headerCard, playersCard, settingsCard)
  else
    rootEl.append(headerCard, playersCard)
  return rootEl
}
