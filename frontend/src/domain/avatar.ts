import { getMyAvatar } from '@/api'
import { DEFAULT_AVATAR } from '@/domain/types'

// Load the current user's avatar into an <img>. Falls back to default if missing.
export async function loadMyAvatarInto(img: HTMLImageElement): Promise<void> {
	try {
		const blob = await getMyAvatar()
		if (!blob || blob.size === 0) {
			img.src = DEFAULT_AVATAR
			return
		}
		const url = URL.createObjectURL(blob)
		img.onload = () => URL.revokeObjectURL(url)
		img.onerror = () => { img.src = DEFAULT_AVATAR }
		img.src = url
	} catch {
		img.src = DEFAULT_AVATAR
	}
}
