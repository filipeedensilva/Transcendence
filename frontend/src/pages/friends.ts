// src/pages/friends.ts
import { button, iconButton, input } from '@/ui/form'
import {
  getFriendRequests,
  getMyFriends,
  declineFriendRequest,
  acceptFriendRequest,
  deleteFriendship,
  getUsernamesList,
  sendFriendRequest,
} from '@/api'

import type { FriendRequest, Friends } from '@/domain/types'
import { messageKeyTranslator } from '@/i18n'
import { infoModal } from '@/pages/userModals';
import { dbgLog } from '@/domain/utils';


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

export type FriendsDeps = {
  getCurrentUserId: () => number
}

type FriendsState = {
  requests: { sent: FriendRequest[]; received: FriendRequest[] }
  friends: Friends[]
  sentToUsernames: Set<string>
  receivedFromUsernames: Set<string>
  friendUsernames: Set<string>
}

export function createFriendsSection(deps: FriendsDeps): HTMLElement {
  const friendsCard = Card()
  const friendsSec = Section(messageKeyTranslator('FRIENDS_TITLE'))

  // Tabs header
  const tabsNav = document.createElement('div')
  tabsNav.className = 'flex gap-2 border-b border-white/10 mb-3'
  const mkTabBtn = (label: string) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    b.className = 'px-3 py-1 text-sm rounded-t-md text-slate-300 hover:bg-white/5'
    return b
  }
  const friendsTabBtn = mkTabBtn(messageKeyTranslator('FRIENDS_TITLE'))
  const requestsTabBtn = mkTabBtn(messageKeyTranslator('FRIENDS_SECTION_REQUESTS'))
  const searchTabBtn = mkTabBtn(messageKeyTranslator('FRIENDS_SEARCH_TAB'))
  tabsNav.append(friendsTabBtn, requestsTabBtn, searchTabBtn)

  // Panels
  const panelsWrap = document.createElement('div')
  panelsWrap.className = 'mt-2'

  // Friends panel
  const friendsPanel = document.createElement('div')
  const friendsList = document.createElement('div')
  friendsList.className = 'space-y-2'
  friendsPanel.append(friendsList)

  // Requests panel
  const requestsPanel = document.createElement('div')
  const requestsGrid = document.createElement('div')
  requestsGrid.className = 'grid grid-cols-1 md:grid-cols-2 gap-4'
  const receivedCol = document.createElement('div')
  const receivedTitle = document.createElement('h3')
  receivedTitle.className = 'text-sm font-semibold'
  receivedTitle.textContent = messageKeyTranslator('FRIENDS_RECEIVED_TITLE')
  const receivedList = document.createElement('div')
  receivedList.className = 'space-y-2'
  receivedCol.append(receivedTitle, receivedList)
  const sentCol = document.createElement('div')
  const sentTitle = document.createElement('h3')
  sentTitle.className = 'text-sm font-semibold'
  sentTitle.textContent = messageKeyTranslator('FRIENDS_SENT_TITLE')
  const sentList = document.createElement('div')
  sentList.className = 'space-y-2'
  sentCol.append(sentTitle, sentList)
  requestsGrid.append(receivedCol, sentCol)
  requestsPanel.append(requestsGrid)

  // Search panel
  const searchPanel = document.createElement('div')
  const searchWrap = input({ id: 'friend-search', placeholder: messageKeyTranslator('FRIENDS_SEARCH_PLACEHOLDER') })
  const searchInput = searchWrap.querySelector('input') as HTMLInputElement
  const resultsList = document.createElement('div')
  resultsList.className = 'space-y-2 mt-2'
  searchPanel.append(searchWrap, resultsList)

  panelsWrap.append(friendsPanel, requestsPanel, searchPanel)
  friendsSec.append(tabsNav, panelsWrap)
  friendsCard.append(friendsSec)

  // Tab state/behavior
  type TabKey = 'friends' | 'requests' | 'search'
  let active: TabKey = 'friends'
  const setActive = (key: TabKey) => {
    active = key
    const hidden = 'hidden'
    friendsPanel.classList.toggle(hidden, key !== 'friends')
    requestsPanel.classList.toggle(hidden, key !== 'requests')
    searchPanel.classList.toggle(hidden, key !== 'search')

    const activate = (btn: HTMLButtonElement, on: boolean) => {
      btn.classList.toggle('bg-white/10', on)
      btn.classList.toggle('text-white', on)
    }
    activate(friendsTabBtn, key === 'friends')
    activate(requestsTabBtn, key === 'requests')
    activate(searchTabBtn, key === 'search')
    loadFriends()
  }
  friendsTabBtn.addEventListener('click', () => setActive('friends'))
  requestsTabBtn.addEventListener('click', () => setActive('requests'))
  searchTabBtn.addEventListener('click', () => setActive('search'))
  setActive('friends')

  const state: FriendsState = {
    requests: { sent: [], received: [] },
    friends: [],
    sentToUsernames: new Set<string>(),
    receivedFromUsernames: new Set<string>(),
    friendUsernames: new Set<string>(),
  }

  async function loadFriends() {
    receivedList.innerHTML = `<div class="text-slate-400">${messageKeyTranslator('FRIENDS_LOADING')}</div>`
    sentList.innerHTML = `<div class="text-slate-400">${messageKeyTranslator('FRIENDS_LOADING')}</div>`
    friendsList.innerHTML = `<div class="text-slate-400">${messageKeyTranslator('FRIENDS_LOADING')}</div>`

    try {
      const [reqRes, frRes] = await Promise.all([getFriendRequests(), getMyFriends()])
      if (!reqRes.ok || !frRes.ok) throw new Error('Failed to fetch friends data')
      const reqJson = await reqRes.json()
      const frJson = await frRes.json()
      const requests = reqJson.data as { sent: FriendRequest[]; received: FriendRequest[] }
      const friends = frJson.data as Friends[]

      state.requests = requests
      state.friends = friends
      state.sentToUsernames = new Set(requests.sent.map(r => r.receiver_username))
      state.receivedFromUsernames = new Set(requests.received.map(r => r.sender_username))

      // New API returns flattened friend entries
      state.friendUsernames = new Set(
        friends.map(f => f.friend_username)
      )

      renderReceivedRequests()
      renderSentRequests()
      renderFriendsList()
    } catch (err) {
      // console.error(err)
      receivedList.innerHTML = `<div class="text-slate-400">${messageKeyTranslator('FRIENDS_ERROR_REQUESTS')}</div>`
      sentList.innerHTML = `<div class="text-slate-400">${messageKeyTranslator('FRIENDS_ERROR_REQUESTS')}</div>`
      friendsList.innerHTML = `<div class="text-slate-400">${messageKeyTranslator('FRIENDS_ERROR_FRIENDS')}</div>`
    }
  }

  function renderReceivedRequests() {
    const { received } = state.requests
    receivedList.innerHTML = ''
    if (!received.length) {
      const empty = document.createElement('div')
      empty.className = 'text-slate-400 text-sm'
      empty.textContent = messageKeyTranslator('FRIENDS_EMPTY_RECEIVED')
      receivedList.appendChild(empty)
      return
    }
    received.forEach(r => {
      const row = document.createElement('div')
      row.className = 'flex items-center justify-between gap-3'
      const label = document.createElement('div')
      const fromText = r.sender_alias ? `${r.sender_username} (${r.sender_alias})` : r.sender_username
      label.textContent = fromText
      const actions = document.createElement('div')
      actions.className = 'flex gap-2'
      const acceptBtn = iconButton('✔', messageKeyTranslator('FRIENDS_ACCEPT'), { style: 'solid', width: 'sm', height: 'sm', fontSize: 'sm' })
      const declineBtn = iconButton('✕', messageKeyTranslator('FRIENDS_DECLINE'), { style: 'ghost', width: 'sm', height: 'sm', fontSize: 'sm' })
      acceptBtn.addEventListener('click', async () => {
        acceptBtn.disabled = true
        declineBtn.disabled = true
        try {
          const res = await acceptFriendRequest(r.request_id)
          if (!res.ok) throw new Error('Accept failed')
          await loadFriends()
        } catch (e) {
          // console.error(e)
          await infoModal({ title: messageKeyTranslator('NETWORK_ERROR'), tone: 'danger' });
          acceptBtn.disabled = false
          declineBtn.disabled = false
        }
      })
      declineBtn.addEventListener('click', async () => {
        acceptBtn.disabled = true
        declineBtn.disabled = true
        try {
          const res = await declineFriendRequest(r.request_id)
          if (!res.ok) throw new Error('Decline failed')
          await loadFriends()
        } catch (e) {
          // console.error(e)
          await infoModal({ title: messageKeyTranslator('NETWORK_ERROR'), tone: 'danger' });
          acceptBtn.disabled = false
          declineBtn.disabled = false
        }
      })
      actions.append(acceptBtn, declineBtn)
      row.append(label, actions)
      receivedList.appendChild(row)
    })
  }

  function renderSentRequests() {
    const { sent } = state.requests
    sentList.innerHTML = ''
    if (!sent.length) {
      const empty = document.createElement('div')
      empty.className = 'text-slate-400 text-sm'
      empty.textContent = messageKeyTranslator('FRIENDS_EMPTY_SENT')
      sentList.appendChild(empty)
      return
    }
    sent.forEach(r => {
      const row = document.createElement('div')
      row.className = 'flex items-center justify-between gap-3'
      const label = document.createElement('div')
      const toText = r.receiver_alias ? `${r.receiver_username} (${r.receiver_alias})` : r.receiver_username
      label.textContent = toText
      const actions = document.createElement('div')
      actions.className = 'flex gap-2'
      const cancelBtn = iconButton('✕', messageKeyTranslator('FRIENDS_CANCEL'), { style: 'ghost', width: 'sm', height: 'sm', fontSize: 'sm' })
      cancelBtn.addEventListener('click', async () => {
        cancelBtn.disabled = true
        try {
          const res = await declineFriendRequest(r.request_id)
          if (!res.ok) throw new Error('Cancel failed')
          await loadFriends()
        } catch (e) {
          // console.error(e)
          await infoModal({ title: messageKeyTranslator('NETWORK_ERROR'), tone: 'danger' });
          cancelBtn.disabled = false
        }
      })
      actions.append(cancelBtn)
      row.append(label, actions)
      sentList.appendChild(row)
    })
  }

  function renderFriendsList() {
    const friends = state.friends
    friendsList.innerHTML = ''
    if (!friends.length) {
      const empty = document.createElement('div')
      empty.className = 'text-slate-400 text-sm'
      empty.textContent = messageKeyTranslator('FRIENDS_EMPTY_FRIENDS')
      friendsList.appendChild(empty)
      return
    }
    friends.forEach(f => {
      const row = document.createElement('div')
      row.className = 'flex items-center justify-between gap-3'
      const label = document.createElement('div')
      const otherUsername = f.friend_username
      const otherAlias = f.friend_alias
      const otherUserId = f.friend_id

      // Status + name wrapper
      const nameWrap = document.createElement('div')
      nameWrap.className = 'flex items-center gap-2'

      // Online status dot
      const statusDot = document.createElement('span')
      statusDot.className = 'inline-block size-2 rounded-full'
      statusDot.title = f.online ? 'Online' : (f.lastSeen ? `Last seen: ${f.lastSeen}` : 'Offline')
      if (f.online) {
        statusDot.classList.add('bg-green-400')
      } else {
        statusDot.classList.add('bg-red-500')
      }

      // Name text
      const nameText = document.createElement('span')
      nameText.textContent = otherAlias ? `${otherUsername} (${otherAlias})` : otherUsername

      nameWrap.append(statusDot, nameText)
      label.appendChild(nameWrap)

      const actions = document.createElement('div')
      actions.className = 'flex gap-2'
      const removeBtn = iconButton('✕', messageKeyTranslator('FRIENDS_REMOVE'), { style: 'ghost', width: 'sm', height: 'sm', fontSize: 'sm' })
      removeBtn.addEventListener('click', async () => {
        removeBtn.disabled = true
        try {
          const res = await deleteFriendship(otherUserId)
          if (!res.ok) throw new Error('Remove failed')
          await loadFriends()
        } catch (e) {
          // console.error(e)
          await infoModal({ title: messageKeyTranslator('NETWORK_ERROR'), tone: 'danger' });
          removeBtn.disabled = false
        }
      })
      actions.append(removeBtn)
      row.append(label, actions)
      friendsList.appendChild(row)
    })
  }

  function setupAddFriend() {
    let timer: number | null = null
    const doSearch = async (q: string) => {
      const query = q.trim().toLowerCase()
      if (!query) {
        resultsList.innerHTML = ''
        return
      }
      resultsList.innerHTML = `<div class="text-slate-400">${messageKeyTranslator('FRIENDS_SEARCHING')}</div>`
      try {
        const res = await getUsernamesList(query)
        if (!res.ok) throw new Error('search failed')
        const json = await res.json()
        const usernames = (json.data as string[]) || []
        renderSearchResults(usernames)
      } catch (e) {
        // console.error(e)
        resultsList.innerHTML = `<div class="text-slate-400">${messageKeyTranslator('FRIENDS_SEARCH_ERROR')}</div>`
      }
    }

    searchInput.addEventListener('input', () => {
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => doSearch(searchInput.value), 250)
    })

    const clearSearch = () => {
      searchInput.value = ''
      resultsList.innerHTML = ''
    }
    document.addEventListener('mousedown', (e: MouseEvent) => {
      const t = e.target as Node
      if (searchWrap.contains(t) || resultsList.contains(t)) return
      clearSearch()
    })
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        clearSearch()
        searchInput.blur()
      }
    })
  }

  function renderSearchResults(usernames: string[]) {
    const meId = deps.getCurrentUserId()
    resultsList.innerHTML = ''
    if (!usernames.length) {
      const empty = document.createElement('div')
      empty.className = 'text-slate-400 text-sm'
      empty.textContent = messageKeyTranslator('FRIENDS_SEARCH_EMPTY')
      resultsList.appendChild(empty)
      return
    }
    usernames.forEach((u) => {
      const row = document.createElement('div')
      row.className = 'flex items-center gap-3'
      const label = document.createElement('div')
      label.textContent = u
      const addBtn = button(messageKeyTranslator('FRIENDS_SEND_REQUEST'), 'solid')
      addBtn.classList.add('text-xs','px-2','py-1','ml-auto')
      addBtn.classList.remove('w-full','px-4','py-2')

      const makeDisabled = (btn: HTMLButtonElement, text: string) => {
        btn.textContent = text
        btn.disabled = true
        btn.classList.remove('bg-brand','hover:bg-brand-600')
        btn.classList.add('bg-slate-600','text-slate-300','cursor-not-allowed','hover:bg-slate-600')
      }

      const isFriend = state.friendUsernames.has(u)
      const hasSent = state.sentToUsernames.has(u)
      const hasIncoming = state.receivedFromUsernames.has(u)

      if (isFriend) {
        makeDisabled(addBtn, messageKeyTranslator('FRIENDS_ALREADY_FRIENDS'))
      } else if (hasSent || hasIncoming) {
        makeDisabled(addBtn, messageKeyTranslator('FRIENDS_PENDING_REQUEST'))
      }
      addBtn.addEventListener('click', async () => {
        addBtn.disabled = true
        try {
          const res = await sendFriendRequest(u)
          if (!res.ok) {
            try {
              const j = await res.json()
              const code = j?.code || 'unknown'
              await infoModal({
                title: `${messageKeyTranslator('FRIENDS_SEND_FAILED')}: ${code}`,
                tone: 'danger',
              });
            } catch {
              await infoModal({ title: messageKeyTranslator('FRIENDS_SEND_FAILED'), tone: 'danger' });
            }
            addBtn.disabled = false
            return
          }
          makeDisabled(addBtn, messageKeyTranslator('FRIENDS_REQUEST_SENT'))
          await loadFriends()
        } catch (e) {
          // console.error(e)
          await infoModal({ title: messageKeyTranslator('NETWORK_ERROR'), tone: 'danger' });
          addBtn.disabled = false
        }
      })
      row.append(label, addBtn)
      resultsList.appendChild(row)
    })
  }

  // init
  void loadFriends()
  setupAddFriend()

  window.addEventListener('friendship-updated', loadFriends);

  // Expose a cleanup method to remove the event listener
  (friendsCard as any).cleanup = () => {
    window.removeEventListener('friendship-updated', loadFriends);
    // dbgLog("removed event listener")
  };

  return friendsCard
}
