import { updateMyAlias, uploadAvatar, deleteMyAvatar } from "@/api"
import { loadMyAvatarInto } from "@/domain/avatar"
import { DEFAULT_AVATAR } from "@/domain/types"
import { messageKeyTranslator } from "@/i18n"
import { button, iconButton, input } from "@/ui/form"

// Modal to change avatar
export const openAvatarModal = (userPageImage: HTMLImageElement): void => {
	const overlay = document.createElement('div')
	overlay.className =
		'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4'

	const card = document.createElement('div')
	card.className = 'card p-6 max-w-md w-full space-y-4 relative'

	// Title
	const title = document.createElement('h2')
	title.className = 'text-xl font-semibold'
	title.textContent = messageKeyTranslator('USER_AVATAR_MODAL_TITLE')

	// Close (×) button in top-right
	const closeBtn = iconButton('✕', messageKeyTranslator('USER_AVATAR_MODAL_CLOSE'), {
		style: 'ghost',
		width: 'sm',
		height: 'sm',
	})
	closeBtn.classList.add('absolute', 'right-3', 'top-3')

	// Description
	const desc = document.createElement('p')
	desc.className = 'text-sm text-slate-300'
	desc.textContent = messageKeyTranslator('USER_AVATAR_MODAL_DESC')

	// URL input + choose-file button row
	const avatarInputWrap = input({
		id: 'avatar-modal-input',
		placeholder: messageKeyTranslator('USER_AVATAR_MODAL_PLACEHOLDER'),
	})

	const urlInputEl = avatarInputWrap.querySelector('input') as HTMLInputElement
	urlInputEl.readOnly = true;
	urlInputEl.classList.add('pointer-events-none', 'cursor-default');
	// Make the text input take remaining space
	(avatarInputWrap as HTMLElement).classList.add('flex-1')
	urlInputEl.classList.add('w-full')

	const inputRow = document.createElement('div')
	inputRow.className = 'flex items-center gap-2'

	const chooseFileBtn = button(messageKeyTranslator('USER_AVATAR_MODAL_CHOOSE_FILE'), 'ghost')
	// Make the button small and prevent stretching
	chooseFileBtn.className = 'px-3 py-2 whitespace-nowrap flex-shrink-0'
	chooseFileBtn.classList.add('rounded-lg', 'border', 'border-slate-600', 'hover:border-slate-500')
	const hiddenFileInput = document.createElement('input')
	hiddenFileInput.type = 'file'
	hiddenFileInput.accept = 'image/*'
	hiddenFileInput.style.display = 'none'

	let selectedFile: File | null = null
	// Inline preview inside the modal
	const previewImg = document.createElement('img')
	previewImg.className = 'hidden mt-2 h-32 w-32 object-cover rounded-lg ring-1 ring-white/10 mx-auto'
	chooseFileBtn.addEventListener('click', () => hiddenFileInput.click())
	hiddenFileInput.addEventListener('change', () => {
		selectedFile = hiddenFileInput.files?.[0] ?? null
		if (selectedFile) {
			// Reset description to original on file selection
			desc.textContent = messageKeyTranslator('USER_AVATAR_MODAL_DESC')
			desc.className = 'text-sm text-slate-300'

			urlInputEl.value = selectedFile.name
			// optimistic preview inside modal
			const previewUrl = URL.createObjectURL(selectedFile)
			previewImg.src = previewUrl
			previewImg.classList.remove('hidden')
			setTimeout(() => URL.revokeObjectURL(previewUrl), 10_000)
		}
	})
	inputRow.append(avatarInputWrap, chooseFileBtn)

	const buttonsRow = document.createElement('div')
	buttonsRow.className = 'flex justify-end gap-2 mt-2'

	const removeBtn = button(messageKeyTranslator('USER_AVATAR_MODAL_REMOVE'), 'solid')
	removeBtn.classList.add('bg-red-600', 'hover:bg-red-500')
	const uploadBtn = button(messageKeyTranslator('USER_AVATAR_MODAL_UPLOAD'), 'solid')

	removeBtn.addEventListener('click', async () => {
		try {
			const res = await deleteMyAvatar()
			if (!res.ok) {
				const errJson = await res.json().catch(() => null)
				// console.error(messageKeyTranslator('USER_AVATAR_MODAL_DELETE_ERROR'), res.status, errJson)
			}
			// Reset to default locally regardless (backend may have had no file)
			userPageImage.src = DEFAULT_AVATAR
			document.removeEventListener('keydown', onKeyDown)
			overlay.remove()
		} catch (e) {
			// console.error(messageKeyTranslator('USER_AVATAR_MODAL_DELETE_ERROR'), e)
			userPageImage.src = DEFAULT_AVATAR
			document.removeEventListener('keydown', onKeyDown)
			overlay.remove()
		}
	})
	uploadBtn.addEventListener('click', async () => {
		if (!selectedFile) {
			// Show error message instead of alert
			desc.textContent = messageKeyTranslator('USER_AVATAR_MODAL_NO_FILE')
			desc.className = 'text-sm text-red-400'
			return
		}

		try {
			const res = await uploadAvatar(selectedFile)
			if (!res.ok) {
				if (res.status === 413) {
					desc.textContent = messageKeyTranslator('USER_AVATAR_MODAL_ERROR_TOO_BIG')
					desc.className = 'text-sm text-red-400'
					return
				}
				const errJson = await res.json().catch(() => null)
				const fallback = messageKeyTranslator('USER_AVATAR_MODAL_ERROR')
				const msg = res.status === 413
					? messageKeyTranslator('USER_AVATAR_MODAL_ERROR_TOO_BIG')
					: fallback
				desc.textContent = msg
				desc.className = 'text-sm text-red-400'
				return
			}
			// Refresh avatar in page after successful upload
			await loadMyAvatarInto(userPageImage)
			document.removeEventListener('keydown', onKeyDown)
			overlay.remove()
		} catch (e) {
			// console.error('Upload error', e)
			desc.textContent = messageKeyTranslator('USER_AVATAR_MODAL_ERROR')
			desc.className = 'text-sm text-red-400'
		}
	})

	buttonsRow.append(removeBtn, uploadBtn)
	// Place preview between description and input row
	card.append(title, desc, previewImg, inputRow, buttonsRow, closeBtn)
	overlay.append(card)

	// Click outside to close
	overlay.addEventListener('click', (e) => {
		if (e.target === overlay) {
			document.removeEventListener('keydown', onKeyDown)
			overlay.remove()
		}
	})
	// ESC to close
	function onKeyDown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			document.removeEventListener('keydown', onKeyDown)
			overlay.remove()
		}
	}

	document.addEventListener('keydown', onKeyDown)
	closeBtn.addEventListener('click', () => {
		document.removeEventListener('keydown', onKeyDown)
		overlay.remove()
	})

	document.body.appendChild(overlay)
}

// Modal to change alias
export const openAliasModal = (
	currentAlias: string | null,
	onAliasSaved: (newAlias: string | null) => void,
): void => {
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
				// console.error('Alias update failed with status', res.status)
				throw new Error('Alias update failed')
			}

			// ✅ Update local state via callback
			const newAlias = aliasToSend === '' ? null : aliasToSend
			onAliasSaved(newAlias)

			overlay.remove()
		} catch (err) {
			// console.error('Alias save error:', err)
			await infoModal({title: messageKeyTranslator('USER_ALIAS_MODAL_ERROR'), tone: 'danger' });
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

type ConfirmTone = 'default' | 'danger';

export type ConfirmModalOpts = {
  title: string;
  body?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
};

export function confirmModal(opts: ConfirmModalOpts): Promise<boolean> {
  const {
    title,
    body = '',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    tone = 'default',
  } = opts;

  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className =
      'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4';

    const card = document.createElement('div');
    card.className = 'card p-6 max-w-md w-full space-y-4 relative';

    const titleEl = document.createElement('h2');
    titleEl.className = 'text-xl font-semibold';
    titleEl.textContent = title;

    const bodyEl = document.createElement('p');
    bodyEl.className = 'text-sm text-slate-300';
    bodyEl.textContent = body;

    const buttons = document.createElement('div');
    buttons.className = 'flex justify-end gap-2 mt-2';

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = cancelLabel;
    cancelBtn.className =
      'px-4 py-2 text-sm font-medium rounded-lg border border-slate-600 hover:border-slate-500';

    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = confirmLabel;
    confirmBtn.className =
      'px-4 py-2 text-sm font-medium rounded-lg text-white transition-all ' +
      (tone === 'danger'
        ? 'bg-red-700 hover:bg-red-600 border border-red-500/60'
        : 'bg-brand hover:bg-brand-600 border border-brand/60');

    buttons.append(cancelBtn, confirmBtn);
    card.append(titleEl, bodyEl, buttons);
    overlay.append(card);
    document.body.append(overlay);

    const close = (value: boolean) => {
      cleanup();
      resolve(value);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(false);
      if (e.key === 'Enter') close(true);
    };

    const cleanup = () => {
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
    };

    cancelBtn.addEventListener('click', () => close(false));
    confirmBtn.addEventListener('click', () => close(true));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close(false);
    });
    document.addEventListener('keydown', onKeyDown);

    // Optional: focus the confirm button for quick Enter
    confirmBtn.focus();
  });
}

type InfoTone = 'default' | 'danger';

export type InfoModalOpts = {
  title: string;
  body?: string;
  buttonLabel?: string;
  tone?: InfoTone;
};

export function infoModal(opts: InfoModalOpts): Promise<void> {
  const {
    title,
    body = '',
    buttonLabel = 'OK',
    tone = 'default',
  } = opts;

  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className =
      'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4';

    const card = document.createElement('div');
    card.className = 'card p-6 max-w-md w-full space-y-4 relative';

    const titleEl = document.createElement('h2');
    titleEl.className = 'text-xl font-semibold';
    titleEl.textContent = title;

    const bodyEl = document.createElement('p');
    bodyEl.className = 'text-sm text-slate-300';
    bodyEl.textContent = body;

    const buttonRow = document.createElement('div');
    buttonRow.className = 'flex justify-end gap-2 mt-2';

    const okBtn = document.createElement('button');
    okBtn.textContent = buttonLabel;
    okBtn.className =
      'px-4 py-2 text-sm font-medium rounded-lg text-white transition-all ' +
      (tone === 'danger'
        ? 'bg-red-700 hover:bg-red-600 border border-red-500/60'
        : 'bg-brand hover:bg-brand-600 border border-brand/60');

    buttonRow.append(okBtn);
    card.append(titleEl, bodyEl, buttonRow);
    overlay.append(card);
    document.body.append(overlay);

    const close = () => {
      cleanup();
      resolve();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') close();
    };

    const cleanup = () => {
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
    };

    okBtn.addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', onKeyDown);

    okBtn.focus();
  });
}
