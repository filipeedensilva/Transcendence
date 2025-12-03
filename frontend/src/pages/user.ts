// src/pages/user.ts
import { input, button, iconButton } from '@/ui/form'
import { BrandBox } from '@/ui/brand'
import { getMyFullProfile, updateMyAlias } from '@/api'
import { messageKeyTranslator } from '@/i18n'
import { User } from '@/domain/types'
import { createFriendsSection } from '@/pages/friends'

export type UserDeps = {
  user: User | null
  avatarUrl?: string
  // later: inject fetchers e.g. loadHistory(): Promise<HistoryItem[]>
}

function Card(): HTMLElement {
  const c = document.createElement('div')
  c.className = 'card p-6'
  return c
}

function Section(title: string): HTMLElement {
  const s = document.createElement('section')
  s.className = 'space-y-3'
  const h = document.createElement('h2')
  h.className = 'text-lg font-semibold'
  h.textContent = title
  s.appendChild(h)
  return s
}

export function UserPageView(deps: UserDeps): HTMLElement {
  const root = document.createElement('div')
  root.className = 'mx-auto w-[min(96vw,1000px)] space-y-8'

  const brand = BrandBox()

  // ---------------- Avatar + Alias (editable) ----------------
  const profileCard = Card()
  const top = document.createElement('div')
  top.className = 'flex flex-col sm:flex-row items-center gap-6'

  // Avatar with overlay camera icon
  const avatarWrap = document.createElement('div')
  avatarWrap.className = 'relative'
  const img = document.createElement('img')
  img.className = 'size-40 rounded-2xl object-cover ring-2 ring-white/10'
  img.src = deps.avatarUrl ?? ''
  img.alt = messageKeyTranslator('USER_AVATAR_ALT')

  const cam = iconButton('📷', messageKeyTranslator('USER_AVATAR_CHANGE'), {
    style: 'ghost',
    width: 'md',
    height: 'md',
  })
  cam.classList.add('absolute', 'right-2', 'bottom-2', 'shadow')
  cam.addEventListener('click', () => {
    alert(messageKeyTranslator('USER_AVATAR_CHANGE_TODO'))
  })
  avatarWrap.append(img, cam)

  // Alias + username
  const aliasWrap = document.createElement('div')
  aliasWrap.className = 'grow space-y-2 text-center sm:text-left'
  const aliasRow = document.createElement('div')
  aliasRow.className = 'flex items-center justify-center sm:justify-start gap-2'

  const aliasText = document.createElement('div')
  aliasText.className = 'text-2xl font-bold break-all'
  aliasText.textContent = deps.user?.username ?? 'PlayerOne'
  const editAliasBtn = iconButton('✎', messageKeyTranslator('USER_ALIAS_EDIT_BUTTON'), {
    style: 'ghost',
    width: 'sm',
    height: 'sm',
  })

  aliasRow.append(aliasText, editAliasBtn)

  // We'll fill this from /users/me/full
  let currentUsername: string = deps.user?.username ?? 'PlayerOne';
  let currentAlias: string | null = deps.user?.alias ?? null;
  let currentUserId: number = deps.user?.user_id ?? -1;

  function applyAliasDisplay() {
    aliasText.textContent = currentAlias
      ? `${currentUsername} (${currentAlias})`
      : currentUsername
  }

  // Modal to change alias
  function openAliasModal() {
    const overlay = document.createElement('div')
    overlay.className =
      'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4'

    const card = document.createElement('div')
    card.className = 'card p-6 max-w-md w-full space-y-4'

    const title = document.createElement('h2')
    title.className = 'text-xl font-semibold'
    title.textContent = messageKeyTranslator('USER_ALIAS_MODAL_TITLE')

    const desc = document.createElement('p')
    desc.className = 'text-sm text-slate-300'
    desc.textContent = messageKeyTranslator('USER_ALIAS_MODAL_DESC')

    const aliasInputWrap = input({
      id: 'alias-modal-input',
      placeholder: messageKeyTranslator('USER_ALIAS_MODAL_PLACEHOLDER'),
    })
    const aliasInputEl = aliasInputWrap.querySelector('input') as HTMLInputElement
    aliasInputEl.value = currentAlias ?? ''

    const buttonsRow = document.createElement('div')
    buttonsRow.className = 'flex justify-end gap-2 mt-2'

    const cancelBtn = button(messageKeyTranslator('USER_ALIAS_MODAL_CANCEL'), 'ghost')
    const saveBtn = button(messageKeyTranslator('USER_ALIAS_MODAL_SAVE'), 'solid')

    cancelBtn.addEventListener('click', () => overlay.remove())

    saveBtn.addEventListener('click', async () => {
      const raw = aliasInputEl.value.trim()
      const aliasToSend = raw // empty string = clear alias

      saveBtn.disabled = true
      try {
        const res = await updateMyAlias(aliasToSend)
        if (!res.ok) {
          console.error('Alias update failed with status', res.status)
          throw new Error('Alias update failed')
        }

        // ✅ Update local state immediately
        currentAlias = aliasToSend === '' ? null : aliasToSend
        applyAliasDisplay()

        // (Optional) if you ever want to fully sync from backend:
        // const json = await res.json()
        // const profile = json.data as { user: { username: string; alias?: string[] } }
        // currentUsername = profile.user.username
        // const aliases = (profile.user.alias ?? []) as string[]
        // currentAlias = aliases[0] ?? null
        // applyAliasDisplay()

        overlay.remove()
      } catch (err) {
        console.error('Alias save error:', err)
        alert(messageKeyTranslator('USER_ALIAS_MODAL_ERROR'))
        saveBtn.disabled = false
      }
    })

    buttonsRow.append(cancelBtn, saveBtn)
    card.append(title, desc, aliasInputWrap, buttonsRow)
    overlay.append(card)

    // Click outside to close
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove()
    })

    document.body.appendChild(overlay)
    aliasInputEl.focus()
  }

  editAliasBtn.addEventListener('click', () => openAliasModal())

  // Actions: change password + delete account (still mock)
  const actions = document.createElement('div')
  actions.className = 'flex flex-wrap gap-3 pt-2'
  const changePwBtn = button(messageKeyTranslator('USER_PW_SECTION_TITLE'), 'solid')
  const deleteBtn   = button(messageKeyTranslator('USER_DELETE_SECTION_TITLE'), 'ghost')
  deleteBtn.classList.add('border-red-500/50', 'text-red-300', 'hover:bg-red-500/10')

  actions.append(changePwBtn, deleteBtn)

  aliasWrap.append(aliasRow, actions)

  top.append(avatarWrap, aliasWrap)
  profileCard.append(top)

  // ---------------- Change Password (expandable, still mock) ----------------
  const pwCard = Card()
  pwCard.className += ' hidden'
  const pwSec = Section(messageKeyTranslator('USER_PW_SECTION_TITLE'))
  const form = document.createElement('div')
  form.className = 'grid gap-3 max-w-md'

  const cur = input({
    id: 'pw-cur',
    type: 'password',
    placeholder: messageKeyTranslator('USER_PASSWORD_CURRENT_PLACEHOLDER'),
    withToggle: true,
  })
  const n1  = input({
    id: 'pw-new',
    type: 'password',
    placeholder: messageKeyTranslator('USER_PASSWORD_NEW_PLACEHOLDER'),
    withToggle: true,
  })
  const n2  = input({
    id: 'pw-new2',
    type: 'password',
    placeholder: messageKeyTranslator('USER_PASSWORD_NEW_REPEAT_PLACEHOLDER'),
    withToggle: true,
  })
  const submit = button(messageKeyTranslator('USER_PASSWORD_UPDATE_BUTTON'))

  submit.addEventListener('click', () => {
    const curV = (cur.querySelector('input') as HTMLInputElement).value
    const a = (n1.querySelector('input') as HTMLInputElement).value
    const b = (n2.querySelector('input') as HTMLInputElement).value
    if (!a || a !== b) {
      alert(messageKeyTranslator('USER_PASSWORD_MISMATCH_ERROR'))
      return
    }
        // TODO: real backend call
    ;(cur.querySelector('input') as HTMLInputElement).value = ''
    ;(n1.querySelector('input') as HTMLInputElement).value = ''
    ;(n2.querySelector('input') as HTMLInputElement).value = ''
  })

  form.append(cur, n1, n2, submit)
  pwSec.append(form)
  pwCard.append(pwSec)

  changePwBtn.addEventListener('click', () => {
    pwCard.classList.toggle('hidden')
  })

  // ---------------- Delete account (confirm, still mock) ----------------
  const delCard = Card()
  delCard.className += ' hidden'
  const delSec = Section(messageKeyTranslator('USER_DELETE_SECTION_TITLE'))
  const warn = document.createElement('p')
  warn.className = 'text-red-300/90'
  warn.textContent = messageKeyTranslator('USER_DELETE_WARN_TEXT')
  const confirmRow = document.createElement('div')
  confirmRow.className = 'flex items-center gap-2'
  const confirmInputWrap = input({
    id: 'confirm',
    placeholder: messageKeyTranslator('USER_DELETE_CONFIRM_PLACEHOLDER'),
  })
  const confirmInput = confirmInputWrap.querySelector('input') as HTMLInputElement
  const confirmBtn = button(messageKeyTranslator('USER_DELETE_ACCOUNT'), 'solid')
  confirmBtn.classList.add('bg-red-600', 'hover:bg-red-500')

  confirmBtn.addEventListener('click', () => {
    if (confirmInput.value.trim() !== 'DELETE') {
      alert(messageKeyTranslator('USER_DELETE_CONFIRM_ALERT'))
      return
    }
    // TODO: real backend DELETE
    alert(messageKeyTranslator('USER_DELETE_REQUESTED_MOCK'))
  })
  confirmRow.append(confirmInputWrap, confirmBtn)
  delSec.append(warn, confirmRow)
  delCard.append(delSec)

  deleteBtn.addEventListener('click', () => {
    delCard.classList.toggle('hidden')
  })

  // ------------------ Friends (separate module) ------------------
  const friendsCard = createFriendsSection({ getCurrentUserId: () => currentUserId })

  // ---------------- Full history (REAL, from backend) ----------------
  const histCard = Card()
  const histSec = Section(messageKeyTranslator('USER_HISTORY_TITLE'))

  const table = document.createElement('div')
  table.className = 'grid grid-cols-4 gap-2 text-sm'

  const loadingRow = document.createElement('div')
  loadingRow.className = 'col-span-4 text-slate-400 text-sm'
  loadingRow.textContent = messageKeyTranslator('USER_HISTORY_LOADING')
  table.appendChild(loadingRow)

  histSec.append(table)
  histCard.append(histSec)

  void loadHistory()

  async function loadHistory() {
    try {
      const res = await getMyFullProfile()
      if (!res.ok) throw new Error('Failed to fetch full profile')
      const json = await res.json()
      const profile = json.data as {
        user: User,
        tournaments: { tournament_id: number; name: string; created_at: string }[],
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

      // Hydrate alias/username from backend (JWT in /auth/me may be stale)
      currentUsername = profile.user.username
      currentUserId = profile.user.user_id
      // Some typings allow undefined; normalize to null when empty
      currentAlias = (profile.user as any).alias ? (profile.user as any).alias : null
      applyAliasDisplay()

      const matches = profile.matches

      table.innerHTML = ''

      if (!matches.length) {
        const empty = document.createElement('div')
        empty.className = 'col-span-4 text-slate-400 text-sm'
        empty.textContent = messageKeyTranslator('USER_HISTORY_EMPTY')
        table.appendChild(empty)
        return
      }

      const header = [
        messageKeyTranslator('USER_HISTORY_COL_DATE'),
        messageKeyTranslator('USER_HISTORY_COL_TOURNAMENT'),
        messageKeyTranslator('USER_HISTORY_COL_OPPONENT'),
        messageKeyTranslator('USER_HISTORY_COL_RESULT'),
      ]
      header.forEach((label, idx) => {
        const h = document.createElement('div')
        h.textContent = label
        h.className = 'font-semibold'
        if (idx === 3) h.classList.add('text-right')
        table.appendChild(h)
      })

      matches.forEach((m) => {
        const dateCell = document.createElement('div')
        dateCell.textContent = m.date.slice(0, 10)

        const tourCell = document.createElement('div')
        tourCell.textContent = m.tournament_name || '—'

        const oppCell = document.createElement('div')
        const oppLabel = m.opponent_alias
          ? `${m.opponent_username} (${m.opponent_alias})`
          : m.opponent_username
        oppCell.textContent = oppLabel

        const resultCell = document.createElement('div')
        resultCell.className = 'text-right'
        resultCell.textContent = `${m.result} ${m.score_for}-${m.score_against}`

        table.append(dateCell, tourCell, oppCell, resultCell)
      })
    } catch (err) {
      console.error(err)
      table.innerHTML = ''
      const errRow = document.createElement('div')
      errRow.className = 'col-span-4 text-slate-400 text-sm'
      errRow.textContent = messageKeyTranslator('USER_HISTORY_ERROR')
      table.appendChild(errRow)
    }
  }

  // ---------------- Assemble ----------------
  root.append(brand, profileCard, pwCard, delCard, friendsCard, histCard)
  return root
}


