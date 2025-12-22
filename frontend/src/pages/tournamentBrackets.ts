import { BrandBox, wireBrandNavigation } from '@/ui/brand'
import { iconButton } from '@/ui/form'
import { navigate } from '@/main'
import { Card } from '@/ui/components'
import { messageKeyTranslator } from '@/i18n'
import { isHost, sendMessageToServer, tournamentRunning } from './socket'
import { getCurrentUser } from '@/api'

// Types matching the JSON sent by backend
type TournamentUpdateDetail = {
  tournament: {
    tournament_id: number
    name: string
    size: number
    rounds: number
  }
  matches: {
    match_id: number
    round: number
    player1_id: number
    player2_id: number
    winner_id: number | null
    score_p1: number | null
    score_p2: number | null
    win_reason?: 'normal' | 'disconnect'
  }[]
  players: {
    user_id: number
    username: string
    alias?: string
  }[]
}

let hostStartBtn: HTMLButtonElement | null = null;
let tournamentFinished = false;
let userEliminated = false;
let myUserId: number | null = null;

export function getTournamentStatus() {
  return { finished: tournamentFinished, eliminated: userEliminated };
}

export function TournamentView(): HTMLElement {
  const root = document.createElement('div')
  root.className = 'mx-auto w-[min(98vw,1200px)] flex flex-col items-center gap-6 pb-10';

  (async () => {
    try {
      const res = await getCurrentUser();
      if (res.ok) {
        const data = await res.json();
        myUserId = data?.user?.user_id ?? null;
      }
    } catch {
      myUserId = null;
    }
  })();
  // --- Header ---

  let code = sessionStorage.getItem('lobbyCode');
  const header = BrandBox({ subtitle: code ? `Lobby • ${code}` : undefined });
  wireBrandNavigation(header, 'tournament', {
    tournamentStatus: () => ({ finished: tournamentFinished, eliminated: userEliminated }),
  });
  root.append(header);

  if (isHost() && !tournamentRunning()) {
    const startBtn = document.createElement('button')
    hostStartBtn = startBtn;
    // Styling: Brand color, rounded, shadow, hover effect
    startBtn.className = 'mt-2 px-8 py-3 rounded-xl bg-brand hover:bg-brand-600 text-white font-bold text-lg shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all active:scale-95'
    startBtn.textContent = 'Start Next Match ▶'

    startBtn.onclick = () => {
      // Lock the button
      startBtn.disabled = true
      startBtn.classList.add('opacity-50', 'cursor-not-allowed')

      startBtn.textContent = messageKeyTranslator('STARTING')
      sendMessageToServer(JSON.stringify({ matchesStarted: true }))
    }

    root.appendChild(startBtn)
  }

  // --- Main Container ---
  const container = document.createElement('div')
  container.className = 'w-full flex justify-center min-h-[50vh] items-center'

  // Initial waiting state
  const waitingMsg = document.createElement('div')
  waitingMsg.className = 'text-slate-400 animate-pulse'
  waitingMsg.textContent = 'Waiting for tournament data...'
  container.appendChild(waitingMsg)

  root.appendChild(container)

  // --- Helper to process data (from storage or event) ---
  const processTournamentUpdate = (detail: TournamentUpdateDetail) => {
    const totalRounds = Math.log2(detail.tournament.size);
    const finalMatch = detail.matches.find(m => m.round === totalRounds);
    tournamentFinished = !!finalMatch?.winner_id;

    if (myUserId) {
      const stillPlaying = detail.matches.some(
        m => m.winner_id === null && (m.player1_id === myUserId || m.player2_id === myUserId)
      );
      userEliminated = !stillPlaying;
    } else {
      userEliminated = false;
    }

    const round1Matches = detail.matches.filter(m => m.round === 1);
    const roundOneFinished = round1Matches.length > 0 && round1Matches.every(m => m.winner_id);

    // Remove the "Starting..." button if the tournament is over OR if the first round is done.
    // This covers edge cases where the tournament continues but the initial matches are resolved.
    if ((tournamentFinished || roundOneFinished) && hostStartBtn) {
      hostStartBtn.remove();
      hostStartBtn = null;
    }

    renderBracket(container, detail);
  };

  // 1. Check for existing data in sessionStorage (Fixes race condition & refresh)
  const savedData = sessionStorage.getItem('tournamentData');
  if (savedData) {
    try {
      const parsed = JSON.parse(savedData);
      processTournamentUpdate(parsed);
    } catch (e) {
      // console.error("Failed to parse saved tournament data", e);
    }
  }

  // 2. Listen for real-time updates
  const onUpdate = (e: Event) => {
    const detail = (e as CustomEvent).detail as TournamentUpdateDetail;
    processTournamentUpdate(detail);
  };


  // Listen for socket updates
  window.addEventListener('tournament-info', onUpdate)

  const onCountdown = (e: Event) => {
    const seconds = (e as CustomEvent).detail;
    runCountdown(seconds, () => { });
  }

  window.addEventListener('match-countdown', onCountdown)

  // Cleanup when view is removed
  const cleanupObserver = new MutationObserver(() => {
    if (!document.body.contains(root)) {
      window.removeEventListener('tournament-info', onUpdate)
      window.removeEventListener('match-countdown', onCountdown) // Remove this too
      cleanupObserver.disconnect()
    }
  })
  cleanupObserver.observe(document.body, { childList: true, subtree: true })

  return root
}

function renderBracket(container: HTMLElement, data: TournamentUpdateDetail) {
  container.innerHTML = '' // Clear loading/previous state

  const bracketWrapper = document.createElement('div')
  bracketWrapper.className = 'flex flex-row gap-12 overflow-x-auto p-8 items-stretch'

  const totalRounds = Math.log2(data.tournament.size)
  const playersMap = new Map(
    data.players.map(p => [
      p.user_id,
      p.alias ? `${p.alias} (${p.username})` : p.username,
    ])
  )


  // Generate columns for each round
  for (let r = 1; r <= totalRounds; r++) {
    const roundCol = document.createElement('div')
    roundCol.className = 'flex flex-col justify-around min-w-[220px] relative'

    // Round Title
    const title = document.createElement('h3')
    title.className = 'absolute -top-8 w-full text-center text-xs uppercase tracking-widest text-brand/80 font-bold'
    title.textContent = getRoundName(r, totalRounds)
    roundCol.appendChild(title)

    // Calculate slots for this round (e.g., Size 4 -> R1: 2 matches, R2: 1 match)
    const matchCount = data.tournament.size / Math.pow(2, r)

    // Find existing matches for this round from the DB data
    const roundMatches = data.matches
      .filter(m => m.round === r)
      .sort((a, b) => a.match_id - b.match_id)

    // Render slots (fill with match data if exists, otherwise empty TBD box)
    for (let i = 0; i < matchCount; i++) {
      const matchData = roundMatches[i]
      const card = MatchCard(matchData, playersMap)

      // Connectors (Visual lines between rounds)
      if (r < totalRounds) {
        card.classList.add('relative')
        // We can add CSS pseudo-elements for connectors here or via a class
        // For simplicity, we just render the cards nicely aligned via flex-col justify-around
      }

      roundCol.appendChild(card)
    }

    bracketWrapper.appendChild(roundCol)
  }

  // Champion Column (Optional)
  const finalMatch = data.matches.find(m => m.round === totalRounds)
  if (finalMatch?.winner_id) {
    const winnerName = playersMap.get(finalMatch.winner_id) ?? 'Unknown'
    const champCol = document.createElement('div')
    champCol.className = 'flex flex-col justify-center pl-8'
    champCol.appendChild(ChampionCard(winnerName))
    bracketWrapper.appendChild(champCol)
  }

  container.appendChild(bracketWrapper)
}

function MatchCard(match: TournamentUpdateDetail['matches'][0] | undefined, players: Map<number, string>): HTMLElement {

  const wrapper = document.createElement('div')
  wrapper.className = 'flex flex-col items-center relative'

  const el = Card()

  el.className = 'card p-3 w-56 bg-slate-800/80 border-slate-700/60 backdrop-blur-md shadow-lg flex flex-col gap-2 relative group z-10'

  if (!match) {
    el.innerHTML = `
      <div class="h-6 bg-slate-700/30 rounded w-full animate-pulse"></div>
      <div class="h-6 bg-slate-700/30 rounded w-full animate-pulse"></div>
    `
    el.classList.add('opacity-50')
    wrapper.appendChild(el)
    return wrapper
  }


  const p1Name = players.get(match.player1_id) ?? 'Waiting...'
  const p2Name = players.get(match.player2_id) ?? 'Waiting...'

  const p1Win = match.winner_id === match.player1_id
  const p2Win = match.winner_id === match.player2_id

  const p1Class = p1Win ? 'text-brand font-bold' : 'text-slate-200'
  const p2Class = p2Win ? 'text-brand font-bold' : 'text-slate-200'

  el.innerHTML = `
    <div class="flex justify-between items-center border-b border-white/5 pb-1">
      <span class="truncate text-sm ${p1Class}">${p1Name}</span>
      <span class="font-mono text-xs text-slate-400">${match.score_p1 ?? 0}</span>
    </div>
    <div class="flex justify-between items-center pt-1">
      <span class="truncate text-sm ${p2Class}">${p2Name}</span>
      <span class="font-mono text-xs text-slate-400">${match.score_p2 ?? 0}</span>
    </div>
  `

  wrapper.appendChild(el)


  if (match.winner_id && match.win_reason === 'disconnect') {
    const loserId = match.winner_id === match.player1_id ? match.player2_id : match.player1_id;
    const loserName = players.get(loserId)?.split(' ')[0] ?? 'Player';

    const warning = document.createElement('div');
    warning.className = 'mt-1 mb-3 text-[10px] text-red-400 bg-black/80 rounded px-2 py-0.5 border border-red-500/30 shadow-sm animate-in fade-in slide-in-from-top-1 duration-300';
    warning.textContent = `⚠ ${loserName} ${messageKeyTranslator('OTHER_DISCONNECTED_BRACKETS_WARNING')}`;

    wrapper.appendChild(warning);

    el.classList.add('border-red-500/40');
  }

  if (!match.winner_id) {
    const badge = document.createElement('div')
    badge.className = 'absolute -top-2 -right-2 size-3 bg-red-500 rounded-full animate-ping'
    el.appendChild(badge)
    const solidBadge = document.createElement('div')
    solidBadge.className = 'absolute -top-2 -right-2 size-3 bg-red-500 rounded-full'
    el.appendChild(solidBadge)
  }

  return wrapper
}

function ChampionCard(name: string): HTMLElement {
  const el = document.createElement('div')
  el.className = 'flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-b from-brand/20 to-brand/5 border border-brand/30 text-center animate-in zoom-in duration-500'
  el.innerHTML = `
    <div class="text-xs uppercase tracking-widest text-brand">Champion</div>
    <div class="text-2xl font-logo text-white drop-shadow-md">👑 ${name}</div>
  `
  return el
}

function getRoundName(r: number, total: number): string {
  if (r === total) return messageKeyTranslator('FINALS')
  if (r === total - 1) return messageKeyTranslator('SEMI_FINALS')
  return `Round ${r}`
}

// --- Countdown Helper ---

function createCountdownCard(initialValue: number): HTMLElement & { update: (n: number) => void } {
  const card = document.createElement('div')

  // Updated CSS: Centered at the bottom, slightly larger shadow for visibility
  card.className =
    'fixed bottom-20 left-1/2 -translate-x-1/2 z-50 ' +   // Position: Bottom Center
    'card p-8 w-72 bg-slate-900/95 backdrop-blur-md border border-brand/60 ' +
    'shadow-[0_0_40px_rgba(245,158,11,0.3)] ' +           // Stronger glow
    'flex flex-col items-center gap-4 animate-pulse rounded-2xl'

  const label = document.createElement('div')
  label.className = 'text-sm uppercase tracking-[0.2em] text-brand font-bold'
  label.textContent = 'Match starting in'

  const number = document.createElement('div')
  number.className = 'text-8xl font-logo text-white drop-shadow-2xl leading-none'
  number.textContent = String(initialValue)

  card.append(label, number)

    // Attach helper method
    ; (card as any).update = (n: number) => {
      number.textContent = String(n)
    }

  // Cast to unknown first to satisfy TypeScript constraints
  return card as unknown as HTMLElement & { update: (n: number) => void }
}

function runCountdown(seconds: number, onComplete: () => void) {
  const countdownEl = createCountdownCard(seconds)
  document.body.appendChild(countdownEl)

  let remaining = seconds

  const intervalId = setInterval(() => {
    remaining--
    if (remaining > 0) {
      countdownEl.update(remaining)
    } else {
      clearInterval(intervalId)
      countdownEl.remove()
      onComplete()
    }
  }, 1000)

  window.addEventListener('starting-matches', () => {
    clearInterval(intervalId);
    countdownEl.remove();
  }, { once: true });
}