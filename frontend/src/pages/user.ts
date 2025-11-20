// src/pages/user.ts
import { input, button, iconButton } from '@/ui/form'
import { BrandBox } from '@/ui/brand'
import { messageKeyTranslator } from '@/i18n'

export type UserDeps = {
  username?: string
  avatarUrl?: string
  // later: inject fetchers e.g. loadHistory(): Promise<HistoryItem[]>
}

type HistoryItem = {
  date: string
  type: 'match' | 'tournament'
  opponentOrName: string  // opponent for matches; name for tournaments
  result: string          // e.g., "W 11-8" or "🏆 1st" etc.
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

export function UserPageView(deps: UserDeps = {}): HTMLElement {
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
  img.src = deps.avatarUrl ?? '' // TODO: load from backend
  img.alt = messageKeyTranslator('USER_AVATAR_ALT')
  // Overlay icon (click to "change")
  const cam = iconButton('📷', messageKeyTranslator('USER_CHANGE_AVATAR_ARIA'), {
    style: 'ghost',
    width: 'md',
    height: 'md',
  })
  cam.classList.add('absolute', 'right-2', 'bottom-2', 'shadow')
  cam.addEventListener('click', () => {
    // TODO: open file picker & upload to backend
    alert(messageKeyTranslator('USER_CHANGE_AVATAR_ALERT'))
  })
  avatarWrap.append(img, cam)

  // Alias (inline edit)
  const aliasWrap = document.createElement('div')
  aliasWrap.className = 'grow space-y-2 text-center sm:text-left'
  const aliasRow = document.createElement('div')
  aliasRow.className = 'flex items-center justify-center sm:justify-start gap-2'

  const aliasText = document.createElement('div')
  aliasText.className = 'text-2xl font-bold break-all'
  aliasText.textContent = deps.username ?? messageKeyTranslator('USER_DEFAULT_ALIAS') // TODO: from backend

  const editAliasBtn = iconButton('✎', messageKeyTranslator('USER_ALIAS_EDIT_TOOLTIP'), {
    style: 'ghost',
    width: 'sm',
    height: 'sm',
  })
  editAliasBtn.addEventListener('click', () => startAliasEdit())

  aliasRow.append(aliasText, editAliasBtn)

  // Inline edit state
  let aliasEditing = false
  function startAliasEdit() {
    if (aliasEditing) return
    aliasEditing = true
    const editor = document.createElement('div')
    editor.className = 'flex items-center gap-2 max-w-md'
    const aliasInputWrap = input({
      id: 'alias-edit',
      placeholder: messageKeyTranslator('USER_ALIAS_PLACEHOLDER_NEW'),
    })
    const aliasInput = aliasInputWrap.querySelector('input') as HTMLInputElement
    aliasInput.value = aliasText.textContent ?? ''
    const save = button(messageKeyTranslator('USER_ALIAS_SAVE'))
    const cancel = button(messageKeyTranslator('USER_ALIAS_CANCEL'), 'ghost')

    save.addEventListener('click', () => {
      const val = aliasInput.value.trim()
      if (!val) return alert(messageKeyTranslator('USER_ALIAS_EMPTY_ERROR'))
      // TODO: call backend to update alias
      aliasText.textContent = val
      exitEdit()
    })
    cancel.addEventListener('click', () => exitEdit())

    function exitEdit() {
      aliasEditing = false
      editor.replaceWith(aliasRow)
    }

    aliasRow.replaceWith(editor)
    editor.append(aliasInputWrap, save, cancel)
    aliasInput.focus()
  }

  // Actions: change password + delete account
  const actions = document.createElement('div')
  actions.className = 'flex flex-wrap gap-3 pt-2'
  const changePwBtn = button(messageKeyTranslator('USER_CHANGE_PASSWORD_BUTTON'))
  const deleteBtn = button(messageKeyTranslator('USER_DELETE_MY_ACCOUNT_BUTTON'), 'ghost')
  deleteBtn.classList.add('border-red-500/50', 'text-red-300', 'hover:bg-red-500/10')

  actions.append(changePwBtn, deleteBtn)

  aliasWrap.append(aliasRow, actions)

  top.append(avatarWrap, aliasWrap)
  profileCard.append(top)

  // ---------------- Change Password (expandable) ----------------
  const pwCard = Card()
  pwCard.className += ' hidden' // collapsed by default
  const pwSec = Section(messageKeyTranslator('USER_PW_SECTION_TITLE'))
  const form = document.createElement('div')
  form.className = 'grid gap-3 max-w-md'

  const cur = input({
    id: 'pw-cur',
    type: 'password',
    placeholder: messageKeyTranslator('USER_PASSWORD_CURRENT_PLACEHOLDER'),
    withToggle: true,
  })
  const n1 = input({
    id: 'pw-new',
    type: 'password',
    placeholder: messageKeyTranslator('USER_PASSWORD_NEW_PLACEHOLDER'),
    withToggle: true,
  })
  const n2 = input({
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
    if (!a || a !== b) return alert(messageKeyTranslator('USER_PASSWORD_MISMATCH_ERROR'))
    // TODO: call backend
    // await fetch('/api/user/password', { method:'POST', body: JSON.stringify({ current: curV, next: a }) })
    alert(messageKeyTranslator('USER_PASSWORD_UPDATED_MOCK'))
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

  // ---------------- Delete account (confirm) ----------------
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
  const confirmBtn = button(messageKeyTranslator('USER_DELETE_CONFIRM_BUTTON'))
  confirmBtn.classList.add('bg-red-600', 'hover:bg-red-500')

  confirmBtn.addEventListener('click', () => {
    if (confirmInput.value.trim() !== 'DELETE')
      return alert(messageKeyTranslator('USER_DELETE_CONFIRM_ERROR'))
    // TODO: call backend DELETE /api/user
    alert(messageKeyTranslator('USER_DELETE_REQUESTED_MOCK'))
  })
  confirmRow.append(confirmInputWrap, confirmBtn)
  delSec.append(warn, confirmRow)
  delCard.append(delSec)

  deleteBtn.addEventListener('click', () => {
    delCard.classList.toggle('hidden')
  })

  // ---------------- Full history (from backend) ----------------
  const histCard = Card()
  const histSec = Section(messageKeyTranslator('USER_HISTORY_SECTION_TITLE'))

  // TODO: fetch from backend
  const mock: HistoryItem[] = [
    { date: '2025-10-28', type: 'match',      opponentOrName: 'neo',         result: 'W 11-8' },
    { date: '2025-10-26', type: 'match',      opponentOrName: 'dan',         result: 'L  9-11' },
    { date: '2025-10-25', type: 'match',      opponentOrName: 'ray',         result: 'W 11-7' },
    { date: '2025-10-15', type: 'tournament', opponentOrName: 'Autumn Cup',  result: '🏆 1st'  },
    { date: '2025-09-30', type: 'tournament', opponentOrName: 'Campus Open', result: 'SF'      },
  ]

  const table = document.createElement('div')
  table.className = 'grid grid-cols-4 gap-2 text-sm'
  ;[
    [
      messageKeyTranslator('USER_HISTORY_HEADER_DATE'),
      messageKeyTranslator('USER_HISTORY_HEADER_TYPE'),
      messageKeyTranslator('USER_HISTORY_HEADER_OPP_OR_TOURNAMENT'),
      messageKeyTranslator('USER_HISTORY_HEADER_RESULT'),
    ],
    ...mock.map(r => [
      r.date,
      r.type === 'match'
        ? messageKeyTranslator('USER_HISTORY_TYPE_MATCH')
        : messageKeyTranslator('USER_HISTORY_TYPE_TOURNAMENT'),
      r.opponentOrName,
      r.result,
    ]),
  ].forEach((row, i) => {
    row.forEach((cell, j) => {
      const c = document.createElement('div')
      c.textContent = cell
      if (i === 0) c.className = 'font-semibold'
      if (j === 3) c.classList.add('text-right')
      table.appendChild(c)
    })
  })

  histSec.append(table)
  histCard.append(histSec)

  // ---------------- Assemble ----------------
  root.append(brand, profileCard, pwCard, delCard, histCard)
  return root
}
