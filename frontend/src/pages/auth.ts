import { loginWithPassword, signupWithPassword, signupWithProvider, createGuest, getCurrentUser } from '../api'
import { input, checkbox, button, divider, subtleAction } from '@/ui/form'
import { messageKeyTranslator } from '@/i18n'
import { validateEmail, validateUsername, validatePassword, validatePasswordMatch, validateAlias, USERNAME_FILTER, EMAIL_REGEX_STRICT } from '@/domain/validation_utils'
import type { User } from '@/domain/types'
import { extractUser } from '@/domain/utils'
import { infoModal } from '@/pages/userModals';

export type View = 'login' | 'signup' | 'guest'

type NavigateFn = (view: View) => void
type AuthCallback = (user: User | null) => void

export interface AuthContext {
	onNavigate: NavigateFn
	onAuthenticated: AuthCallback
}

// TODO env logic
const GOOGLE_OAUTH: string = import.meta.env.VITE_OAUTH_GOOGLE_URL ?? '/auth/google'
const FORTYTWO_OAUTH: string = import.meta.env.VITE_OAUTH_42_URL ?? '/auth/42'

// Helpers for visibility (used for notices & validation feedback)
function show(el: HTMLElement) { el.classList.remove('hidden') }
function hide(el: HTMLElement) { el.classList.add('hidden') }

function createNotice(): HTMLElement {
	const noticeDiv = document.createElement('div')
	noticeDiv.className = 'mt-1 min-h-[1rem] text-xs text-red-500 hidden'
	noticeDiv.setAttribute('role', 'alert')
	noticeDiv.setAttribute('aria-live', 'polite')
	return noticeDiv
}

function flash(el: HTMLElement, msg: string, ms = 1500) {
	el.textContent = msg
	show(el)
	// Force display to ensure visibility in all build modes
	el.style.display = 'block'
	window.clearTimeout((el as any)._hideTimer)
	;(el as any)._hideTimer = window.setTimeout(() => {
		hide(el)
		el.style.display = 'none'
		el.textContent = ''
	}, ms)
}

function setRememberFlag(on: boolean) {
	localStorage.setItem('remember', on ? '1' : '0')
	if (!on) localStorage.removeItem('lastView') // reload should go to Login
}

export function prompt2FASetup(user: User): Promise<{ enabled: boolean }> {
	return new Promise((resolve) => {

		if (user.twoFAEnabled) {
			resolve({ enabled: true });
			return;
		}

		const overlay = document.createElement('div');
		overlay.className =
			'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4';

		const card = document.createElement('section');
		card.className =
			'card w-[min(92vw,420px)] p-6 space-y-5 text-center';
		card.setAttribute('role', 'dialog');
		card.setAttribute('aria-modal', 'true');

		const iconWrap = document.createElement('div');
		iconWrap.className =
			'mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-amber-500/15 text-2xl';
		iconWrap.textContent = '🛡️';

		const titleEl = document.createElement('h2');
		titleEl.className = 'text-xl font-semibold';
		titleEl.textContent = messageKeyTranslator('MODAL_2FA_SETUP_TITLE');

		const descEl = document.createElement('p');
		descEl.className = 'text-sm text-slate-300';
		descEl.textContent = messageKeyTranslator('MODAL_2FA_SETUP_DESC');

		const actionsRow = document.createElement('div');
		actionsRow.className = 'flex flex-col gap-3 sm:flex-row sm:justify-center';

		const enableBtn = button(messageKeyTranslator('MODAL_2FA_SETUP_ENABLE'), 'solid');
		enableBtn.classList.remove('w-full');
		enableBtn.classList.add('px-4', 'sm:w-auto');

		const skipBtn = button(messageKeyTranslator('MODAL_2FA_SETUP_SKIP'), 'ghost');
		skipBtn.classList.remove('w-full');
		skipBtn.classList.add('px-4', 'sm:w-auto');

		actionsRow.append(enableBtn, skipBtn);

		const qrContainer = document.createElement('div');
		qrContainer.className =
			'hidden space-y-4 pt-4 border-t border-slate-700/60 mt-2';

		const qrImg = document.createElement('img');
		qrImg.className =
			'mx-auto w-60 h-60 rounded-xl border border-slate-700/60 bg-slate-900/60 object-contain';

		const codeWrap = input({
			id: 'twofa-code',
			type: 'text',
			placeholder: messageKeyTranslator('MODAL_2FA_PLACEHOLDER'),
		});
		const codeInput = codeWrap.querySelector('input') as HTMLInputElement;
		codeInput.maxLength = 6;
		codeInput.classList.add('text-center', 'text-2xl', 'tracking-[0.4em]', 'font-mono');

		const verifyBtn = button(messageKeyTranslator('MODAL_2FA_SETUP_VERIFY_ACTIVATE'), 'solid');
		verifyBtn.classList.add('w-full');

		const hint = document.createElement('p');
		hint.className = 'text-xs text-slate-400';
		hint.textContent = messageKeyTranslator('MODAL_2FA_SETUP_HINT');

		qrContainer.append(qrImg, codeWrap, verifyBtn, hint);
		card.append(iconWrap, titleEl, descEl, actionsRow, qrContainer);
		overlay.append(card);
		document.body.appendChild(overlay);

		function closeModal() {
			overlay.remove();
		}

		skipBtn.addEventListener('click', () => {
			closeModal();
			resolve({ enabled: false });
		});

		enableBtn.addEventListener('click', async () => {
			enableBtn.disabled = true;
			enableBtn.textContent = messageKeyTranslator('MODAL_2FA_SETUP_GENERATING');

			try {
				const res = await fetch('/auth/2fa/enable', {
					method: 'POST',
					credentials: 'include',
				});

				const data = await res.json();
				if (!res.ok) throw data;

				qrImg.src = data.qrcode;
				qrContainer.classList.remove('hidden');
				enableBtn.remove();
				codeInput.focus();

			} catch {
				await infoModal({
					title: messageKeyTranslator('MODAL_2FA_SETUP_ENABLE_FAILED'),
					tone: 'danger',
				});
				closeModal();
				resolve({ enabled: false });
			}
		});

		verifyBtn.addEventListener('click', async () => {
			const token = codeInput.value.replace(/\D/g, '');

			if (token.length !== 6) {
				await infoModal({
					title: messageKeyTranslator('MODAL_2FA_INVALID_CODE'),
					tone: 'danger',
				});
				return;
			}

			verifyBtn.disabled = true;
			verifyBtn.textContent = messageKeyTranslator('MODAL_2FA_VERIFYING');

			try {
				const res = await fetch('/auth/2fa/verify', {
					method: 'POST',
					credentials: 'include',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ token }),
				});

				const data = await res.json();

				if (!res.ok) {
					await infoModal({
						title: data.message || messageKeyTranslator('MODAL_2FA_GENERIC_ERROR'),
						tone: 'danger',
					});

					verifyBtn.disabled = false;
					verifyBtn.textContent = messageKeyTranslator('MODAL_2FA_SETUP_VERIFY_ACTIVATE');
					return;
				}

				closeModal();
				resolve({ enabled: true });

			} catch {
				await infoModal({
					title: messageKeyTranslator('MODAL_2FA_NETWORK_ERROR'),
					tone: 'danger',
				});
				verifyBtn.disabled = false;
				verifyBtn.textContent = messageKeyTranslator('MODAL_2FA_SETUP_VERIFY_ACTIVATE');
			}
		});

		codeInput.addEventListener('keyup', (e) => {
			if (e.key === 'Enter') verifyBtn.click();
		});

		overlay.addEventListener('keydown', (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				closeModal();
				resolve({ enabled: false });
			}
		});
	});
}

export function show2FAModal({
	tempToken = null,
	onVerified = null,
	title = messageKeyTranslator('MODAL_2FA_TITLE'),
	description = messageKeyTranslator('MODAL_2FA_DESCRIPTION'),
} = {}) {

	// --- Overlay identical to prompt2FASetup ---
	const overlay = document.createElement('div');
	overlay.className =
		'modal-overlay fixed inset-0 z-50 flex items-center justify-center ' +
			'bg-slate-950/70 backdrop-blur-sm p-4';

	// --- Modal card (same as AuthCard) ---
	const card = document.createElement('section');
	card.className = 'card w-[min(92vw,420px)] p-6 space-y-5 text-center animate-scaleIn';
	card.setAttribute('role', 'dialog');
	card.setAttribute('aria-modal', 'true');

	const iconWrap = document.createElement('div');
	iconWrap.className =
		'mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl ' +
			'bg-amber-500/15 text-2xl';
	iconWrap.textContent = '🔐';

	const titleEl = document.createElement('h2');
	titleEl.className = 'text-xl font-semibold';
	titleEl.textContent = title;

	const descEl = document.createElement('p');
	descEl.className = 'text-sm text-slate-300';
	descEl.textContent = description;

	// Input
	const codeWrap = input({
		id: 'twofa-code',
		type: 'text',
		placeholder: messageKeyTranslator('MODAL_2FA_PLACEHOLDER'),
	});
	const codeInput = codeWrap.querySelector('input') as HTMLInputElement;
	codeInput.maxLength = 6;
	codeInput.classList.add(
		'text-center',
		'text-2xl',
		'tracking-[0.4em]',
		'font-mono'
	);

	// Verify button
	const verifyBtn = button(messageKeyTranslator('MODAL_2FA_VERIFY'), 'solid');
	verifyBtn.classList.add('w-full');

	// Cancel button
	const cancelBtn = button(messageKeyTranslator('MODAL_2FA_CANCEL'), 'ghost');
	cancelBtn.classList.add('w-full', 'mt-2');

	// Append to card
	card.append(iconWrap, titleEl, descEl, codeWrap, verifyBtn, cancelBtn);
	overlay.append(card);
	document.body.appendChild(overlay);

	// Helpers
	const close = () => overlay.remove();

	codeInput.focus();

	codeInput.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') verifyBtn.click();
	});

	cancelBtn.addEventListener('click', () => {
		close();
	});

	verifyBtn.addEventListener('click', async () => {
		const token = codeInput.value.replace(/\D/g, '');

		if (token.length !== 6) {
			await infoModal({ title: messageKeyTranslator('MODAL_2FA_INVALID_CODE'), tone: 'danger' });
			return;
		}

		verifyBtn.disabled = true;
		verifyBtn.textContent = messageKeyTranslator('MODAL_2FA_VERIFYING');

		const res = await fetch('/auth/2fa/verify', {
			method: 'POST',
			credentials: 'include',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				token,
				tempToken,
				action: !!onVerified
			}),
		});

		const data = await res.json();

		if (!res.ok) {
			verifyBtn.disabled = false;
			verifyBtn.textContent = messageKeyTranslator('MODAL_2FA_VERIFY');
			await infoModal({ title: messageKeyTranslator('MODAL_2FA_GENERIC_ERROR'), tone: 'danger' });
			return;
		}

		close();

		// Login flow
		if (!onVerified) {
			window.location.href = '/dashboard';
			return;
		}

		// Restricted actions flow (disable 2FA, delete account, etc.)
		onVerified(data.actionToken || null);
	});
}

export function AuthCard(title: string, subtitle?: string): HTMLElement {
	const card = document.createElement('section')
	// use the themed "card" utility from index.css
	card.className = 'mx-auto w-[min(92vw,420px)] card p-6 space-y-5'
	card.setAttribute('role', 'region')

	const h = document.createElement('h1')
	// logo font + gradient text; a bit bigger on md+
	h.className = 'text-center text-3xl md:text-4xl leading-tight font-logo brand-text'
	h.textContent = title
	card.append(h)

	if (subtitle) {
		const sub = document.createElement('p')
		sub.className = 'text-center subtitle text-sm'
		sub.textContent = subtitle
		card.append(sub)
	}

	return card
}

type LoginViewProps = {
	onNavigate: NavigateFn
	onAuthenticated: AuthCallback
}

export function LoginView({ onNavigate, onAuthenticated }: LoginViewProps): HTMLElement {
	const card = AuthCard(messageKeyTranslator('APP_TITLE'))
	const form = document.createElement('form')
	form.className = 'space-y-4'
	// Prevent navigation; we handle SPA submit
	form.addEventListener('submit', (e) => { e.preventDefault(); handleLogin() })

	// Email
	const emailLabel = document.createElement('label')
	emailLabel.className = 'text-sm opacity-80'
	emailLabel.textContent = messageKeyTranslator('AUTH_EMAIL_LABEL_LOGIN')
	const emailWrap = input({
		id: 'email',
		type: 'email',
		placeholder: messageKeyTranslator('AUTH_EMAIL_PLACEHOLDER'),
		autoComplete: 'email',
	})
	const emailInputElement = emailWrap.querySelector('input') as HTMLInputElement

	// Inline notice under the email field
	const emailNotice = createNotice()
	emailWrap.appendChild(emailNotice)

	// Password
	const pwLabel = document.createElement('label')
	pwLabel.className = 'text-sm opacity-80'
	pwLabel.textContent = messageKeyTranslator('AUTH_PASSWORD_LABEL')
	const passwordWrap = input({ id: 'password', type: 'password', placeholder: '••••••••', autoComplete: 'current-password', withToggle: true })

	// Inline notice under the password field
	const pwNotice = createNotice()
	passwordWrap.appendChild(pwNotice)

	const signIn = button(messageKeyTranslator('AUTH_SIGN_IN_BUTTON'), 'solid')
	signIn.type = 'submit'
	signIn.addEventListener('click', (e) => { e.preventDefault(); handleLogin() })

	const params = new URLSearchParams(location.search);

	const fromAuth = params.get("from");
	const tempToken = params.get("token");
	const requires2FA = params.get("2fa_required");
	// console.log("🔍 LoginView OAuth params:", { fromAuth, requires2FA, tempToken });

	if ((fromAuth === "google" || fromAuth === "42") && requires2FA === "1" && tempToken) {
		show2FAModal({ tempToken });
		history.replaceState({}, '', '/login'); // Clean URL
	}

	async function handleLogin() {
		const emailVal = emailInputElement?.value?.trim() ?? ''
		const pass = (passwordWrap.querySelector('input') as HTMLInputElement)?.value ?? ''

		const emailErr = validateEmail(emailVal)
		if (emailErr) { flash(emailNotice, emailErr); return }
		const pwErr = validatePassword(pass)
		if (pwErr) { flash(pwNotice, pwErr); return }

		signIn.disabled = true
		const originalText = signIn.textContent
		signIn.textContent = messageKeyTranslator('AUTH_SIGN_IN_WORKING')

		try {
			const res = await loginWithPassword(emailVal, pass)
			if (!res.ok) {
				let msg = messageKeyTranslator('LOGIN_FAILED')
				try {
					const body = await res.json()
					if (body && typeof body.message === 'string') msg = body.message
				} catch {/* ignore */}
				flash(pwNotice, msg)
				return
			}
			const body = await res.json();
			if (body.status === "2fa_required" && body.tempToken) {
				show2FAModal({ tempToken: body.tempToken });
				return ;
			}
			// Success path: backend returns { jwt }; use it to hydrate via /auth/me.
			const jwt: string | null = typeof body?.jwt === 'string' ? body.jwt : null;
			const meRes = await getCurrentUser(jwt || undefined)
			if (!meRes.ok) { flash(pwNotice, messageKeyTranslator('LOGIN_FAILED')); return }
			const meJson = await meRes.json()
			const user: User | null = (meJson?.user as User | undefined) ?? null
			if (!user) { flash(pwNotice, messageKeyTranslator('LOGIN_FAILED')); return }
			// onAuthenticated(user)
			if (user.twoFAEnabled) {
				show2FAModal({ tempToken: body.tempToken });
			}
			else
			onAuthenticated(user);
		} catch (err) {
			console.error(err)
			flash(pwNotice, messageKeyTranslator('NETWORK_ERROR'))
		} finally {
			signIn.disabled = false
			signIn.textContent = originalText
		}
	}

	// Form handles Enter implicitly

	const or = divider(messageKeyTranslator('AUTH_OAUTH_DIVIDER'))
	const oauthRow = document.createElement('div')
	oauthRow.className = 'grid grid-cols-2 gap-3'
	const googleBtn = button(messageKeyTranslator('AUTH_OAUTH_GOOGLE'), 'ghost');  googleBtn.addEventListener('click', () => location.href = GOOGLE_OAUTH)
	const fortyTwoBtn = button(messageKeyTranslator('AUTH_OAUTH_42'), 'ghost');    fortyTwoBtn.addEventListener('click', () => location.href = FORTYTWO_OAUTH)
	oauthRow.append(googleBtn, fortyTwoBtn)

	const footer = document.createElement('div')
	footer.className = 'text-center text-sm space-y-1'
	const line1 = document.createElement('div')
	line1.textContent = messageKeyTranslator('AUTH_NO_ACCOUNT_PROMPT') + ' '
	const signUp = subtleAction(messageKeyTranslator('AUTH_NO_ACCOUNT_ACTION'), () => onNavigate('signup'))
	line1.append(signUp)

	const line2 = document.createElement('div')
	line2.textContent = messageKeyTranslator('AUTH_NO_ACCOUNT_ALT_PROMPT') + ' '
	const play   = subtleAction(messageKeyTranslator('AUTH_GUEST_PLAY_BUTTON'), () => onNavigate('guest'))
	line2.append(play)

	form.append(emailLabel, emailWrap, pwLabel, passwordWrap, signIn)
	footer.append(line1, line2)
	card.append(form, or, oauthRow, footer)
	return card
}

type SignupViewProps = {
	onNavigate: NavigateFn
	onAuthenticated: AuthCallback
}

export function SignupView({ onNavigate, onAuthenticated }: SignupViewProps): HTMLElement {
	// Detect OAuth mode via query params (trust provider email if present)
	type OAuthParams = { provider: 'google' | '42'; email: string; name: string }

	const urlParams = new URLSearchParams(location.search)
	const urlParamsProvider = urlParams.get('provider')
	const urlParamsEmail = urlParams.get('email')
	const urlParamsName = urlParams.get('name')

	const fromUrl : OAuthParams | null = (urlParamsProvider === 'google' || urlParamsProvider === '42') && urlParamsEmail && urlParamsName
		? { provider: urlParamsProvider as OAuthParams['provider'], email: urlParamsEmail, name: urlParamsName }
		: null

	const fromState = (history.state?.oauthSignup as OAuthParams | undefined) ?? null

	const oauthParams: OAuthParams | null = fromUrl ?? fromState

	if (fromUrl) {
		history.replaceState({ ...(history.state || {}), oauthSignup: fromUrl }, '', location.pathname)
	}

	// console.log(oauthParams);
	const subtitle = oauthParams ? `Signing up with ${oauthParams.provider}` : undefined
	const card: HTMLElement = AuthCard('Create Account', subtitle)
	const formElement: HTMLFormElement = document.createElement('form')
	formElement.className = 'space-y-4'
	formElement.addEventListener('submit', (e) => { e.preventDefault(); submitButton.click() })

	// Username
	const usernameLabel: HTMLLabelElement = document.createElement('label')
	usernameLabel.className = 'text-sm opacity-80'
	usernameLabel.textContent = 'Username'
	const usernameInputWrapper: HTMLElement = input({ id: 'username', placeholder: 'your_username', autoComplete: 'username' })
	const usernameInputElement: HTMLInputElement = usernameInputWrapper.querySelector('input') as HTMLInputElement
	const usernameNoticeElement: HTMLElement = createNotice();
	usernameInputWrapper.appendChild(usernameNoticeElement)

	// Email
	const emailLabel: HTMLLabelElement = document.createElement('label')
	emailLabel.className = 'text-sm opacity-80'
	emailLabel.textContent = 'Email'
	const emailInputWrapper: HTMLElement = input({ id: 'email2', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })
	const emailInputElement: HTMLInputElement = emailInputWrapper.querySelector('input') as HTMLInputElement
	const emailNoticeElement: HTMLElement = createNotice();
	emailInputWrapper.appendChild(emailNoticeElement)

	// Password primary
	const passwordPrimaryLabel: HTMLLabelElement = document.createElement('label')
	passwordPrimaryLabel.className = 'text-sm opacity-80'
	passwordPrimaryLabel.textContent = 'Password'
	const passwordPrimaryInputWrapper: HTMLElement = input({ id: 'passwordPrimary', type: 'password', placeholder: 'Create a password', autoComplete: 'new-password', withToggle: true })
	const passwordPrimaryInputElement: HTMLInputElement = passwordPrimaryInputWrapper.querySelector('input') as HTMLInputElement
	const passwordPrimaryNoticeElement: HTMLElement = createNotice();
	passwordPrimaryInputWrapper.appendChild(passwordPrimaryNoticeElement)

	// Password confirm
	const passwordConfirmLabel: HTMLLabelElement = document.createElement('label')
	passwordConfirmLabel.className = 'text-sm opacity-80'
	passwordConfirmLabel.textContent = 'Re-type password'
	const passwordConfirmInputWrapper: HTMLElement = input({ id: 'passwordConfirm', type: 'password', placeholder: 'Re-type password', autoComplete: 'new-password', withToggle: true })
	const passwordConfirmInputElement: HTMLInputElement = passwordConfirmInputWrapper.querySelector('input') as HTMLInputElement
	const passwordConfirmNoticeElement: HTMLElement = createNotice();
	passwordConfirmInputWrapper.appendChild(passwordConfirmNoticeElement)

	// Form-level notice
	const formNoticeElement: HTMLElement = document.createElement('div')
	formNoticeElement.className = 'text-center text-sm text-red-500 hidden'
	formNoticeElement.setAttribute('role','alert')
	formNoticeElement.setAttribute('aria-live','polite')

	// Terms / Privacy agreement
	const agreeWrap = document.createElement('div')
	agreeWrap.className = 'flex items-start gap-2 pt-2'

	const agreeCheckbox = document.createElement('input')
	agreeCheckbox.type = 'checkbox'
	agreeCheckbox.id = 'agree'
	agreeCheckbox.className = 'mt-1 size-4 accent-amber-500'

	const agreeLabel = document.createElement('label')
	agreeLabel.htmlFor = 'agree'
	agreeLabel.className = 'text-xs text-slate-300 leading-5'

	agreeLabel.append(
		document.createTextNode('I agree to the '),
	)

	const termsLink = document.createElement('a')
	termsLink.href = '/terms'
	termsLink.className = 'underline underline-offset-2 hover:text-slate-100'
	termsLink.textContent = 'Terms of Service'

	agreeLabel.append(termsLink, document.createTextNode(' and the '))

	const privacyLink = document.createElement('a')
	privacyLink.href = '/privacy'
	privacyLink.className = 'underline underline-offset-2 hover:text-slate-100'
	privacyLink.textContent = 'Privacy Policy'

	agreeLabel.append(privacyLink)

	agreeWrap.append(agreeCheckbox, agreeLabel)

	const agreeNotice = document.createElement('div')
	agreeNotice.className = 'text-center text-xs text-red-500 hidden'
	agreeNotice.setAttribute('role', 'alert')

	// Helpers
	const usernameFilter: RegExp = USERNAME_FILTER
	const EMAIL_STRICT: RegExp = EMAIL_REGEX_STRICT
	const getNormalizedUsername = () => usernameInputElement.value.trim().toLowerCase()
	const getTrimmedEmail = () => emailInputElement.value.trim()

	function flashField(noticeEl: HTMLElement, message: string) {
		flash(noticeEl, message)
	}

	// Username live normalization
	usernameInputElement.addEventListener('input', () => {
		const raw = usernameInputElement.value
		const lower = raw.toLowerCase()
		const filtered = lower.replace(usernameFilter, '')
		if (raw !== filtered) {
			const caretStart = usernameInputElement.selectionStart ?? raw.length
			const left = raw.slice(0, caretStart).toLowerCase().replace(usernameFilter, '')
			usernameInputElement.value = filtered
			usernameInputElement.setSelectionRange(left.length, left.length)
			flashField(usernameNoticeElement, messageKeyTranslator('USERNAME_ALLOWED_HELP'))
		} else {
			hide(usernameNoticeElement)
		}
	})

	// Email validation (blur)
	if (!oauthParams) {
		emailInputElement.addEventListener('input', () => { hide(emailNoticeElement); emailNoticeElement.textContent = '' })
		emailInputElement.addEventListener('blur', () => {
			const emailVal = getTrimmedEmail()
			if (emailVal && !EMAIL_STRICT.test(emailVal)) {
				emailNoticeElement.textContent = messageKeyTranslator('EMAIL_INVALID')
				show(emailNoticeElement)
			} else {
				hide(emailNoticeElement)
				emailNoticeElement.textContent = ''
			}
		})
	}

	// OAuth mode: prefill and lock email, suggest username; disable password inputs
	if (oauthParams) {
		// Prefill email and lock;
		emailInputElement.value = oauthParams.email
		emailInputElement.readOnly = true
		emailInputElement.classList.add('opacity-70','cursor-not-allowed')
		// Prefill username suggestion (still editable; sanitize to our rules)
		const suggested = oauthParams.name.toLowerCase().replace(USERNAME_FILTER, '').slice(0,20)
		if (suggested) usernameInputElement.value = suggested
		// Disable password inputs visually and functionally
		passwordPrimaryLabel.classList.add('hidden')
		passwordPrimaryInputWrapper.classList.add('hidden')
		passwordConfirmLabel.classList.add('hidden')
		passwordConfirmInputWrapper.classList.add('hidden')
		passwordPrimaryInputElement.value = ''
		passwordConfirmInputElement.value = ''
		// passwordPrimaryInputElement.disabled = true
		// passwordConfirmInputElement.disabled = true
		// passwordPrimaryInputElement.classList.add('opacity-60','cursor-not-allowed')
		// passwordConfirmInputElement.classList.add('opacity-60','cursor-not-allowed')
	}

	const DRAFT_KEY = 'signupDraft_v1'

	type SignupDraft = {
		username: string
		email: string
		agree: boolean
	}

	function saveDraft() {
		const draft: SignupDraft = {
			username: usernameInputElement.value,
			email: emailInputElement.value,
			agree: agreeCheckbox.checked,
		}
		sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
	}

	function loadDraft(): SignupDraft | null {
		try {
			const raw = sessionStorage.getItem(DRAFT_KEY)
			return raw ? (JSON.parse(raw) as SignupDraft) : null
		} catch {
			return null
		}
	}

	function clearDraft() {
		sessionStorage.removeItem(DRAFT_KEY)
	}

	const onLegalNav = (e: MouseEvent) => {
		const a = (e.target as Element | null)?.closest?.('a[href^="/"]') as HTMLAnchorElement | null
		if (!a) return
		const href = a.getAttribute('href')
		if (href === '/terms' || href === '/privacy') {
			saveDraft()
			document.removeEventListener('click', onLegalNav, true)
		}
	}
	document.addEventListener('click', onLegalNav, true)

	// const LEGAL_LISTENER_FLAG = '__signupLegalListenerAttached__'
	//
	// if (!(window as any)[LEGAL_LISTENER_FLAG]) {
	// 	;(window as any)[LEGAL_LISTENER_FLAG] = true
	//
	// 	document.addEventListener('click', (e: MouseEvent) => {
	// 		// Only save draft if the current page is signup
	// 		if (location.pathname !== '/signup') return
	//
	// 		const a = (e.target as Element | null)?.closest?.('a[href^="/"]') as HTMLAnchorElement | null
	// 		if (!a) return
	//
	// 		const href = a.getAttribute('href')
	// 		if (href === '/terms' || href === '/privacy') {
	// 			// Save draft from the current inputs (look them up by id)
	// 			const username = (document.querySelector('#username') as HTMLInputElement | null)?.value ?? ''
	// 			const email = (document.querySelector('#email2') as HTMLInputElement | null)?.value ?? ''
	// 			const agree = (document.querySelector('#agree') as HTMLInputElement | null)?.checked ?? false
	//
	// 			sessionStorage.setItem('signupDraft_v1', JSON.stringify({ username, email, agree }))
	// 		}
	// 	}, true)
	// }
	//
	const draft = loadDraft()
	if (draft) {
		if (!usernameInputElement.value) usernameInputElement.value = draft.username ?? ''
		if (!oauthParams && !emailInputElement.value) emailInputElement.value = draft.email ?? ''
		agreeCheckbox.checked = !!draft.agree
	}

	// Submit
	const submitButton: HTMLButtonElement = button('Create account', 'solid') as HTMLButtonElement
	submitButton.type = 'submit'
	submitButton.addEventListener('click', async () => {
		const normalizedUsername = getNormalizedUsername()
		const emailVal = oauthParams ? oauthParams.email : getTrimmedEmail()
		const passwordPrimaryValue = passwordPrimaryInputElement.value
		const passwordConfirmValue = passwordConfirmInputElement.value

		// Username
		const usernameError = validateUsername(normalizedUsername)
		if (usernameError) { flashField(usernameNoticeElement, usernameError); return }

		// Email
		if (!oauthParams) {
			const emailError = validateEmail(emailVal)
			if (emailError) {
				emailInputElement.setCustomValidity('Enter a valid email address')
				emailInputElement.reportValidity()
				emailInputElement.setCustomValidity('')
				emailNoticeElement.textContent = emailError
				show(emailNoticeElement)
				return
			}
		}

		// Password
		if (!oauthParams) {
			const passwordError = validatePassword(passwordPrimaryValue)
			if (passwordError) { flashField(passwordPrimaryNoticeElement, passwordError); return }
			const passwordMatchError = validatePasswordMatch(passwordPrimaryValue, passwordConfirmValue)
			if (passwordMatchError) { flashField(passwordConfirmNoticeElement, messageKeyTranslator('PASSWORD_MISMATCH')); return }
		}

		hide(agreeNotice)
		agreeNotice.textContent = ''
		if (!agreeCheckbox.checked) {
			agreeNotice.textContent = 'You must agree to the Terms of Service and Privacy Policy.'
			show(agreeNotice)
			return
		}

		submitButton.disabled = true
		const originalText = submitButton.textContent
		submitButton.textContent = 'Creating account…'
		try {
			const response = oauthParams
				? await signupWithProvider(normalizedUsername, emailVal, oauthParams.provider)
				: await signupWithPassword(normalizedUsername, emailVal, passwordPrimaryValue)
			if (!response.ok) {
				let fallback = messageKeyTranslator('SIGNUP_FAILED')
				try {
					const body = await response.json()
					const code = body?.code as string | undefined
					const msg = typeof body?.message === 'string' ? body.message : fallback
					if (response.status === 409 && code === 'email') {
						flashField(emailNoticeElement, msg || messageKeyTranslator('EMAIL_EXISTS'))
						return
					}
					if (response.status === 409 && code === 'username') {
						show(usernameNoticeElement)
						flashField(usernameNoticeElement, msg || messageKeyTranslator('USERNAME_EXISTS'))
						return
					}
					if (response.status === 400 && code === 'loginType') { flash(formNoticeElement, msg, 2500); return }
					flash(formNoticeElement, msg, 2500)
					return
				} catch {
					flash(formNoticeElement, fallback, 2500)
					return
				}
			}
			// Success path: backend returns { jwt }; use it to hydrate via /auth/me.
			let jwt: string | null = null
			try {
				const body = await response.json()
				jwt = typeof body?.jwt === 'string' ? body.jwt : null
			} catch {/* ignore if no body */}
			const meRes = await getCurrentUser(jwt || undefined)
			if (!meRes.ok) { flash(formNoticeElement, messageKeyTranslator('SIGNUP_FAILED'), 2500); return }
			const meJson = await meRes.json()
			const user: User | null = (meJson?.user as User | undefined) ?? null
			if (!user) { flash(formNoticeElement, messageKeyTranslator('SIGNUP_FAILED'), 2500); return }
			if (oauthParams) {
				// Clear query params and do not remember last auth view
				history.replaceState({ ...(history.state || {}), oauthSignup: undefined }, '', location.pathname)
				localStorage.removeItem('lastView')
			}
			clearDraft()
			prompt2FASetup(user).then(() => {
				onAuthenticated(user);
			})
		} catch (err) {
			console.error(err)
			flash(formNoticeElement, messageKeyTranslator('NETWORK_ERROR'), 2500)
		} finally {
			submitButton.disabled = false
			submitButton.textContent = originalText
		}
	})

	// Pressing Enter in any signup input triggers Create account
	const signupInputs: HTMLInputElement[] = [
		usernameInputElement,
		emailInputElement,
		passwordPrimaryInputElement,
		passwordConfirmInputElement
	]
	signupInputs.forEach((input) => input.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') { e.preventDefault(); submitButton.click() }
	}))

	// Back link
	const backContainer: HTMLDivElement = document.createElement('div')
	backContainer.className = 'text-center text-sm'
	const backLinkElement: HTMLElement = subtleAction(
		messageKeyTranslator('AUTH_BACK_TO_SIGN_IN'),
		() => {
			clearDraft()
			history.replaceState({ ...(history.state || {}), oauthSignup: undefined }, '', location.pathname)
			onNavigate('login')
		}
	)
	backContainer.append(backLinkElement)

	// Assemble
	const fieldsColumn: HTMLDivElement = document.createElement('div')
	fieldsColumn.className = 'space-y-2'
	fieldsColumn.append(
		usernameLabel, usernameInputWrapper,
		formNoticeElement,
		emailLabel, emailInputWrapper,
		passwordPrimaryLabel, passwordPrimaryInputWrapper,
		passwordConfirmLabel, passwordConfirmInputWrapper,
		agreeWrap, agreeNotice
	)
	formElement.append(fieldsColumn, submitButton)
	card.append(formElement, backContainer)
	return card
}

type GuestViewProps = {
	onNavigate: NavigateFn
	onAuthenticated: AuthCallback
}

export function GuestView({ onNavigate, onAuthenticated }: GuestViewProps): HTMLElement {
	const card = AuthCard(messageKeyTranslator('AUTH_GUEST_TITLE'))

	const aliasL = document.createElement('label')
	aliasL.className = 'text-sm opacity-80'
	aliasL.textContent = messageKeyTranslator('AUTH_ALIAS_LABEL')
	const aliasWrap = input({
		id: 'guest-alias',
		placeholder: messageKeyTranslator('AUTH_ALIAS_PLACEHOLDER'),
	})
	const aliasInput = aliasWrap.querySelector('input') as HTMLInputElement

	// Inline notice under the alias field
	const aliasNotice = createNotice()
	aliasWrap.appendChild(aliasNotice)

	const spaceRegex = / /g
	let composing = false

	aliasInput.addEventListener('compositionstart', () => { composing = true })
	aliasInput.addEventListener('compositionend', () => { composing = false })

	// no-IME simple case: spaces are forbidden
	aliasInput.addEventListener('input', () => {
		if (composing) return
		const raw = aliasInput.value
		const hadInvalid = / /.test(raw)
		const filtered = raw.replace(spaceRegex, '')

		if (hadInvalid) {
			const start = aliasInput.selectionStart ?? raw.length
			const left = raw.slice(0, start)
			const newCaret = left.replace(spaceRegex, '').length
			aliasInput.value = filtered
			aliasInput.setSelectionRange(newCaret, newCaret)
			flash(aliasNotice, messageKeyTranslator('ALIAS_SPACES_NOT_ALLOWED'))
		} else {
			hide(aliasNotice)
		}
	})

	const start = button(messageKeyTranslator('AUTH_GUEST_PLAY_BUTTON'), 'solid')
	start.addEventListener('click', async () => {
		const val = aliasInput.value.trim()
		const aliasErr = validateAlias(val)
		if (aliasErr) { flash(aliasNotice, aliasErr); return }

		start.disabled = true
		const originalText = start.textContent
		start.textContent = messageKeyTranslator('AUTH_GUEST_JOINING')

		try {
			const alias = val || messageKeyTranslator('USER_DEFAULT_ALIAS')
			localStorage.setItem('guestAlias', alias)
			onAuthenticated(null)
		} catch (err) {
			console.error(err)
			flash(aliasNotice, messageKeyTranslator('NETWORK_ERROR'), 2500)
		} finally {
			start.disabled = false
			start.textContent = originalText
		}
	})



	const back = document.createElement('div')
	back.className = 'text-center text-sm'
	const backLink = subtleAction(messageKeyTranslator('AUTH_BACK_TO_SIGN_IN'), () => onNavigate('login'))
	back.append(backLink)

	card.append(aliasL, aliasWrap, start, back)
	return card
}

// View registry (simple state machine map)
export const authViews: Record<View, (context: AuthContext) => HTMLElement> = {
	login: (context) => LoginView(context),
	signup: (context) => SignupView(context),
	guest: (context) => GuestView(context),
}

export function renderAuthView(container: HTMLElement, view: View, context: AuthContext) {
	const fn = authViews[view]
	if (!fn) throw new Error(`Unknown auth view: ${view}`)
	container.innerHTML = ''
	container.append(fn(context))
}
