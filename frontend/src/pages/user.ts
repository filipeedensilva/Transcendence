// src/pages/user.ts
import { input, button, iconButton } from '@/ui/form'
import { BrandBox, wireBrandNavigation } from '@/ui/brand'
import { getMyFullProfile, updateMyUsername, updateMyPassword } from '@/api'
import { messageKeyTranslator } from '@/i18n'
import { User } from '@/domain/types'
import { createFriendsSection } from '@/pages/friends'
import { prompt2FASetup } from '@/pages/auth'
import { show2FAModal } from '@/pages/auth'
import { openAliasModal, openAvatarModal, infoModal, confirmModal } from './userModals'
import { loadMyAvatarInto } from '@/domain/avatar'
import { dbgLog } from '@/domain/utils'

let activeModal: HTMLElement | null = null;

export type UserDeps = {
  user: User | null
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

function openModal(
	titleText: string,
	bodyElements: HTMLElement[],
	footerElements?: HTMLElement[],
) {

	if (activeModal) activeModal.remove();

	const overlay = document.createElement('div')
	overlay.className =
		'modal-overlay fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4'

	const card = document.createElement('div')
	card.className = 'card p-6 max-w-lg w-full space-y-6'

	const title = document.createElement('h2')
	title.className = 'text-xl font-semibold'
	title.textContent = titleText

	const body = document.createElement('div')
	body.className = 'space-y-6'
	bodyElements.forEach((el) => body.append(el))

	const footer = document.createElement('div')
	footer.className = 'flex justify-end gap-3'
	if (footerElements) footerElements.forEach((el) => footer.append(el))

	card.append(title, body, footer)
	overlay.append(card)

	overlay.addEventListener('click', (e) => {
		if (e.target === overlay) overlay.remove()
	})

	document.body.appendChild(overlay)

	activeModal = overlay;
	return overlay
}

function closeModal() {
  if (!activeModal) return;
  activeModal.remove();
  activeModal = null;
}

function handleEsc(e: KeyboardEvent) {
	if (e.key !== 'Escape') return;

	const overlays = Array.from(document.querySelectorAll('.modal-overlay'));
	if (overlays.length === 0) return;

	const top = overlays[overlays.length - 1];
	top.remove();
}

document.addEventListener('keydown', handleEsc)

export function UserPageView(deps: UserDeps): HTMLElement {
  const root = document.createElement('div')
  root.className = 'mx-auto w-[min(96vw,1000px)] space-y-8'

  const brand = BrandBox();
  wireBrandNavigation(brand, 'user'); // default path → dashboard

  // ---------------- Avatar + Alias (editable) ----------------
  const profileCard = Card()
  const top = document.createElement('div')
  top.className = 'flex flex-col sm:flex-row items-center gap-6'

  // Avatar with overlay camera icon
  const avatarWrap = document.createElement('div')
  avatarWrap.className = 'relative'
  const userPageImage = document.createElement('img')
  userPageImage.className = 'size-40 rounded-2xl object-cover ring-2 ring-white/10'
  // Load avatar via reusable helper; show default if missing
  void loadMyAvatarInto(userPageImage)
  userPageImage.alt = messageKeyTranslator('USER_AVATAR_ALT')

  const cam = iconButton('📷', messageKeyTranslator('USER_AVATAR_CHANGE'), {
    style: 'ghost',
    width: 'md',
    height: 'md',
  })
  cam.classList.add('absolute', 'right-2', 'bottom-2', 'shadow')
  avatarWrap.append(userPageImage, cam)

  cam.addEventListener('click', () => {
    openAvatarModal(userPageImage)
  })

  // Alias + username
  const aliasWrap = document.createElement('div')
  aliasWrap.className = 'grow space-y-2 text-center sm:text-left'
  const aliasRow = document.createElement('div')
  aliasRow.className = 'flex items-center justify-center sm:justify-start gap-2'

  const aliasText = document.createElement('div')
  aliasText.className = 'text-2xl font-bold break-all'
  aliasText.textContent = deps.user
    ? (deps.user.alias ? `${deps.user.alias} (${deps.user.username})` : deps.user.username)
    : 'PlayerOne'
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
  let currentTwoFAEnabled: boolean = deps.user?.twoFAEnabled ?? false;
  let currentLoginType = deps.user?.loginType ?? 'password';

  function applyAliasDisplay() {
	aliasText.textContent = currentAlias
	  ? `${currentAlias} (${currentUsername})`
	  : currentUsername

  }

  editAliasBtn.addEventListener('click', () =>
    openAliasModal(currentAlias, (newAlias) => {
      currentAlias = newAlias
      applyAliasDisplay()
    })
  )

	// Put code here
	const openSettingsBtn = button(
		messageKeyTranslator('USER_SETTINGS_TITLE'),
		'solid'
	)

	openSettingsBtn.classList.add('flex-1')

	openSettingsBtn.addEventListener('click', () => {
		// ======== Change Username Inputs =========
		const usernameSec = Section(messageKeyTranslator('USER_USERNAME_SECTION_TITLE'))
		usernameSec.classList.add('space-y-3')

		const usernameInputWrap = input({
			id: 'username-modal-input',
			placeholder: currentUsername,
		})
		const usernameInput = usernameInputWrap.querySelector('input') as HTMLInputElement

		const usernameError = document.createElement('p');
		usernameError.className = 'text-red-400 text-sm hidden';

		const usernameSaveBtn = button(
			messageKeyTranslator('USER_USERNAME_UPDATE_BUTTON'),
			'solid'
		)

		usernameSaveBtn.addEventListener('click', async () => {
			usernameError.textContent = '';
			usernameError.classList.add('hidden');
			const newName = usernameInput.value.trim()
			if (!newName) {
				usernameError.textContent = messageKeyTranslator('USER_USERNAME_EMPTY_ERROR')
				usernameError.classList.remove('hidden');
				return ;
			}

			usernameSaveBtn.disabled = true
			try {
				const res = await updateMyUsername(newName)
				if (!res.ok) {
					const errJson = await res.json();
					if (errJson.message && errJson.message === 'Username already exists') {
						throw new Error('usernameExists');
					} else {
						throw new Error('username update failed')
					}
				}

				currentUsername = newName
				await refreshUser();
				closeModal()
			} catch (err: any) {
				// console.error(err)
				if (err.message && err.message === 'usernameExists') {
					usernameError.textContent = messageKeyTranslator('USER_USERNAME_UPDATE_INCORRECT')
					usernameError.classList.remove('hidden');
				} else {
					usernameError.textContent = messageKeyTranslator('USER_USERNAME_UPDATE_ERROR')
					usernameError.classList.remove('hidden');
				}
			} finally {
				usernameSaveBtn.disabled = false
			}
		})

		usernameSec.append(usernameInputWrap, usernameError, usernameSaveBtn)

		const sections: HTMLElement[] = [usernameSec];
		// ======== Change Password Inputs =========
		if (currentLoginType === 'password') {
			const pwSec = Section(messageKeyTranslator('USER_PW_SECTION_TITLE'))
			pwSec.classList.add('space-y-3')

			const currentPass = input({
				id: 'pw-cur',
				type: 'password',
				placeholder: messageKeyTranslator('USER_PASSWORD_CURRENT_PLACEHOLDER'),
				withToggle: true,
			})
			const currentPassError = document.createElement('p');
			currentPassError.className = 'text-red-400 text-sm hidden';

			const newPass = input({
				id: 'pw-new',
				type: 'password',
				placeholder: messageKeyTranslator('USER_PASSWORD_NEW_PLACEHOLDER'),
				withToggle: true,
			})
			const newPassError = document.createElement('p');
			newPassError.className = 'text-red-400 text-sm hidden';

			const newPass2 = input({
				id: 'pw-new2',
				type: 'password',
				placeholder: messageKeyTranslator('USER_PASSWORD_NEW_REPEAT_PLACEHOLDER'),
				withToggle: true,
			})
			const newPass2Error = document.createElement('p');
			newPass2Error.className = 'text-red-400 text-sm hidden';

			const currentPassEl = currentPass.querySelector('input') as HTMLInputElement
			const newPassEl = newPass.querySelector('input') as HTMLInputElement
			const newPass2El = newPass2.querySelector('input') as HTMLInputElement

			const pwSaveBtn = button(
				messageKeyTranslator('USER_PASSWORD_UPDATE_BUTTON'),
				'solid'
			)

			async function submitPasswordUpdate(actionToken: string | null) {
				pwSaveBtn.disabled = true;

				try {
					const res = await updateMyPassword(
						currentPassEl.value,
						newPassEl.value,
						actionToken ?? undefined
					);

					if (!res.ok) {
						const errJson = await res.json();
						if (errJson.message && errJson.message === 'Password is incorrect') {
							throw new Error('incorrectPassword');
						} else {
							throw new Error('password update failed');
						}
					}

					await infoModal({ title: messageKeyTranslator('USER_PASSWORD_UPDATED') });

					currentPassEl.value = '';
					newPassEl.value = '';
					newPass2El.value = '';
					closeModal();
				} catch (err: any) {
					// console.error(err);
					if (err.message && err.message === 'incorrectPassword') {
						currentPassError.textContent = messageKeyTranslator('USER_PASSWORD_UPDATE_INCORRECT')
						currentPassError.classList.remove('hidden')
					} else {
						currentPassError.textContent = messageKeyTranslator('USER_PASSWORD_UPDATE_ERROR')
						currentPassError.classList.remove('hidden')
					}
				} finally {
					pwSaveBtn.disabled = false;
				}
			}

			pwSaveBtn.addEventListener('click', async () => {
				[currentPassError, newPassError, newPass2Error].forEach(err => {
					err.textContent = '';
					err.classList.add('hidden');
				});
				if (!newPassEl.value || newPassEl.value !== newPass2El.value) {
					newPass2Error.textContent = messageKeyTranslator('USER_PASSWORD_MISMATCH_ERROR')
					newPass2Error.classList.remove('hidden')
					return ;
				}

				if (newPassEl.value.length < 8) {
					newPassError.textContent = messageKeyTranslator('USER_PASSWORD_TOO_SHORT')
					newPassError.classList.remove('hidden')
					return ;
				}

				if (currentTwoFAEnabled) {
					show2FAModal({
						title: messageKeyTranslator('USER_2FA_REQUIRED'),
						description: messageKeyTranslator('USER_2FA_PASSWORD_ACTION'),

						onVerified: async (actionToken: string) => {
							await submitPasswordUpdate(actionToken);
						}
					});

					return;
				}

				await submitPasswordUpdate(null);

			})

			pwSec.append(currentPass, currentPassError, newPass, newPassError, newPass2, newPass2Error, pwSaveBtn)
			sections.push(pwSec);
		}

		// ======== Open Combined Modal =========
		openModal(
			messageKeyTranslator('USER_SETTINGS_TITLE'),
			sections,
			[
				(() => {
					const cancel = button(messageKeyTranslator('COMMON_CLOSE'), 'ghost')
					cancel.addEventListener('click', closeModal)
					return cancel
				})()
			]
		)
	})


  // Actions: change password + 2FA
	const actions = document.createElement('div');
	actions.className = 'flex items-center gap-3 pt-2 w-full';

	// ----- 2FA BUTTON -----
	let twofaBtn = document.createElement('button');
	update2FAButton(deps.user?.twoFAEnabled ?? false);

	twofaBtn.classList.add('flex-1')

	function update2FAButton(isEnabled: boolean) {
		const newBtn = document.createElement('button');
		newBtn.className = 'flex-1 self-center px-4 py-2 text-sm font-medium rounded-lg border transition-all text-center';

		if (isEnabled) {
			newBtn.textContent = messageKeyTranslator('USER_2FA_DISABLE_BUTTON');
			newBtn.classList.add(
				'bg-red-900/40',
				'hover:bg-red-900/60',
				'text-red-200',
				'border-red-800/60'
			);
			newBtn.addEventListener('click', async () => {
				const ok = await confirmModal({
					title: messageKeyTranslator("USER_2FA_DISABLE_CONFIRM"),
					confirmLabel: messageKeyTranslator('COMMON_CONFIRM'),
					cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
					tone: 'danger',
				});
				if (!ok) return;

				show2FAModal({
					tempToken: null,
					title: messageKeyTranslator("USER_2FA_DISABLE_MODAL_TITLE"),
					description: messageKeyTranslator("USER_2FA_DISABLE_MODAL_DESC"),
					onVerified: async (actionToken: string) => {
						const res = await fetch("/auth/2fa/disable", {
							method: "POST",
							credentials: "include",
							headers: { "X-Action-Token": actionToken }
						});
						if (!res.ok) {
							await infoModal({title: messageKeyTranslator('USER_2FA_DISABLE_FAILED'), tone: 'danger'});
							return;
						}
						await refreshUser();
					}
				});
			});
		} else {
			newBtn.textContent = messageKeyTranslator('USER_2FA_ENABLE_BUTTON');
			newBtn.classList.add(
				'bg-green-600/30',
				'hover:bg-green-600/50',
				'text-green-300',
				'border-green-600/40'
			);

			newBtn.addEventListener('click', async () => {
				const result = await prompt2FASetup(deps.user!);
				if (result.enabled) {
					await refreshUser();
				}
			});
		}

		twofaBtn.replaceWith(newBtn);
		twofaBtn = newBtn;
	}

	async function refreshUser() {
		try {
			const res = await getMyFullProfile();
			if (!res.ok) return;

			const json = await res.json();
			const updatedUser = json.data.user;

			currentUsername = updatedUser.username;
			currentAlias = updatedUser.alias ?? null;
			currentTwoFAEnabled = updatedUser.twoFAEnabled;

			applyAliasDisplay();

			const usernameInfoEl = document.querySelector('#ui-info-username');
			if (usernameInfoEl) {
				usernameInfoEl.innerHTML =
					`<strong>${messageKeyTranslator('USER_INFO_ID')}:</strong> ${updatedUser.username}`;
			}

			const twoFAInfoEl = document.querySelector('#ui-info-2fa');
			if (twoFAInfoEl) {
				twoFAInfoEl.innerHTML =
					`<strong>${messageKeyTranslator('USER_INFO_2FA')}:</strong> ` +
						(updatedUser.twoFAEnabled
							? messageKeyTranslator('USER_2FA_STATUS_ENABLED')
							: messageKeyTranslator('USER_2FA_STATUS_DISABLED'));
			}

			update2FAButton(updatedUser.twoFAEnabled);

		} catch (err) {
			// console.error("refreshUser failed:", err);
		}
	}

	actions.append(twofaBtn, openSettingsBtn)

  aliasWrap.append(aliasRow, actions)

  top.append(avatarWrap, aliasWrap)
  profileCard.append(top)

	// ---------------- Additional info ----------------
	const infoCard = Card()
	const infoSec = Section(messageKeyTranslator('USER_INFO_SECTION_TITLE'))

	const infoList = document.createElement('ul')
	infoList.className = 'space-y-1 text-sm text-slate-300'

	function addInfo(label: string, value: string, id: string) {
		const li = document.createElement('li')
		li.innerHTML = `<strong>${label}:</strong> ${value}`
		li.id = id
		infoList.append(li)
	}

	addInfo(messageKeyTranslator('USER_INFO_EMAIL'), deps.user?.email ?? '—', 'ui-info-email')
	addInfo(messageKeyTranslator('USER_INFO_ID'), deps.user?.username ?? '—', 'ui-info-username')
	addInfo(messageKeyTranslator('USER_INFO_CREATED'), deps.user?.created_at ?? '—', 'ui-info-created')
	addInfo(messageKeyTranslator('USER_INFO_2FA'), deps.user?.twoFAEnabled ? messageKeyTranslator('USER_2FA_STATUS_ENABLED') : messageKeyTranslator('USER_2FA_STATUS_DISABLED'), 'ui-info-2fa')

	infoSec.append(infoList)
	infoCard.append(infoSec)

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

      // Reload avatar now that we confirmed identity
      void loadMyAvatarInto(userPageImage)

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
		oppCell.textContent = m.opponent_username
        const resultCell = document.createElement('div')
        resultCell.className = 'text-right'
        resultCell.textContent = `${m.result} ${m.score_for}-${m.score_against}`

        table.append(dateCell, tourCell, oppCell, resultCell)
      })
    } catch (err) {
      // console.error(err)
      table.innerHTML = ''
      const errRow = document.createElement('div')
      errRow.className = 'col-span-4 text-slate-400 text-sm'
      errRow.textContent = messageKeyTranslator('USER_HISTORY_ERROR')
      table.appendChild(errRow)
    }
  }

  // ---------------- Assemble ----------------
	root.append(brand, profileCard, infoCard, friendsCard, histCard)

	void refreshUser()

  return root
}
