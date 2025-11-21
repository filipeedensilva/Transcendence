import { getLocale, setLocale, type Locale } from '@/i18n'
import { navigate, viewFromPathname } from '@/main'

// ---------------- Input ----------------

export function input(opts: {
  id: string
  type?: string
  placeholder?: string
  autoComplete?: string
  withToggle?: boolean // show “eye” button for password
}): HTMLElement {
  const wrapper = document.createElement('div')
  wrapper.className = 'relative'

  const isPassword = (opts.type ?? '') === 'password'
  const hasToggle = !!opts.withToggle && isPassword

  // Detect RTL from <html dir="..."> (set by i18n.setLocale)
  const isRtl = document.documentElement.dir === 'rtl'

  const inputEl = document.createElement('input')
  inputEl.id = opts.id
  inputEl.type = opts.type ?? 'text'
  inputEl.placeholder = opts.placeholder ?? ''
  if (opts.autoComplete) inputEl.setAttribute('autocomplete', opts.autoComplete)

  // Base classes without fixed horizontal padding
  const baseInputClasses =
    'w-full rounded-xl bg-slate-800/60 border border-slate-700/60 ' +
    'py-2 text-slate-100 placeholder:text-slate-400 ' +
    'focus:outline-none focus:ring-2 focus:ring-brand '

  // Add padding depending on whether we show an eye icon + direction
  const paddingClass = hasToggle
    ? (isRtl ? 'pl-9 pr-3' : 'pr-9 pl-3') // extra space where the eye sits
    : 'px-3'

  inputEl.className = baseInputClasses + paddingClass

  wrapper.appendChild(inputEl)

  if (hasToggle) {
    const toggleBtn = document.createElement('button')
    toggleBtn.type = 'button'
    toggleBtn.setAttribute('aria-label', 'Toggle password visibility')
    toggleBtn.className =
      'absolute inset-y-0 my-auto rounded-md px-2 text-slate-300 hover:text-white ' +
      (isRtl ? 'left-2' : 'right-2')

    // Start in "password hidden" state → eye-off icon
    const setEyeOff = () => {
      toggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
             viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17.94 17.94A10.94 10.94 0 0112 20c-7 0-11-8-11-8
                   a21.78 21.78 0 015.23-7.11"></path>
          <path d="M9.9 4.24A11.05 11.05 0 0112 4c7 0 11 8 11 8
                   a21.78 21.78 0 01-2.26 3.95"></path>
          <line x1="1" y1="1" x2="23" y2="23"></line>
        </svg>
      `
    }

    const setEyeOn = () => {
      toggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
             viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
      `
    }

    // Initial icon
    setEyeOff()

    toggleBtn.addEventListener('click', () => {
      const wasText = inputEl.type === 'text'
      inputEl.type = wasText ? 'password' : 'text'
      if (wasText) setEyeOff()
      else setEyeOn()
    })

    wrapper.appendChild(toggleBtn)
  }

  return wrapper
}

// ---------------- Checkbox ----------------

export function checkbox(id: string, label: string): HTMLElement {
  const labelWrapper = document.createElement('label')
  labelWrapper.className = 'flex items-center gap-2 select-none text-sm'

  const checkboxEl = document.createElement('input')
  checkboxEl.type = 'checkbox'
  checkboxEl.id = id
  checkboxEl.className = 'size-4 accent-brand'

  const labelSpan = document.createElement('span')
  labelSpan.textContent = label

  labelWrapper.append(checkboxEl, labelSpan)
  return labelWrapper
}

// ---------------- Buttons ----------------

export function button(text: string, style: 'solid' | 'ghost' = 'solid'): HTMLButtonElement {
  const btnEl = document.createElement('button')
  btnEl.type = 'button'
  btnEl.textContent = text
  btnEl.className =
    style === 'solid'
      ? 'w-full rounded-xl bg-brand hover:bg-brand-600 px-4 py-2 font-medium transition'
      : 'w-full rounded-xl border border-slate-700/70 px-4 py-2 hover:bg-slate-800/60'
  return btnEl
}

export function iconButton(
  icon: string,
  aria: string,
  opts: {
    style?: 'solid' | 'ghost'
    width?: 'sm' | 'md' | 'lg' | number // button width (px if number)
    height?: 'sm' | 'md' | 'lg' | number // button height (px if number)
    fontSize?: 'sm' | 'md' | 'lg' | number // icon/text size (px if number)
  } = {},
): HTMLButtonElement {
  const {
    style = 'solid',
    width = 'md',
    height = 'md',
    fontSize = 'md',
  } = opts

  const buttonEl = document.createElement('button')
  buttonEl.type = 'button'
  buttonEl.setAttribute('aria-label', aria)

  // Base visuals
  const baseClasses =
    'inline-grid place-items-center rounded-lg transition leading-none ' +
    (style === 'solid'
      ? 'bg-brand hover:bg-brand-600'
      : 'border border-slate-700/70 hover:bg-slate-800/60')

  const presetToClass = (size: 'sm' | 'md' | 'lg', axis: 'w' | 'h') =>
    size === 'sm'
      ? axis === 'w'
        ? 'w-8'
        : 'h-8'
      : size === 'md'
      ? axis === 'w'
        ? 'w-9'
        : 'h-9'
      : axis === 'w'
      ? 'w-[72px]'
      : 'h-[72px]'

  let widthClass = ''
  let heightClass = ''

  if (typeof width === 'number') buttonEl.style.width = `${width}px`
  else widthClass = presetToClass(width, 'w')

  if (typeof height === 'number') buttonEl.style.height = `${height}px`
  else heightClass = presetToClass(height, 'h')

  let fontClass = ''
  if (typeof fontSize === 'number') {
    buttonEl.style.fontSize = `${fontSize}px`
    buttonEl.style.lineHeight = '1'
  } else {
    fontClass =
      fontSize === 'sm' ? 'text-sm' :
      fontSize === 'md' ? 'text-base' :
      'text-3xl'
  }

  buttonEl.className = `${baseClasses} ${widthClass} ${heightClass} ${fontClass}`.trim()
  buttonEl.textContent = icon
  return buttonEl
}

export function dangerButton(text: string): HTMLButtonElement {
  const dangerBtn = document.createElement('button')
  dangerBtn.type = 'button'
  dangerBtn.textContent = text
  dangerBtn.className =
    'rounded-xl px-4 py-2 font-medium transition bg-red-600 hover:bg-red-500 text-white'
  return dangerBtn
}

// ---------------- Divider ----------------

export function divider(text: string): HTMLElement {
  const dividerEl = document.createElement('div')
  dividerEl.className = 'flex items-center gap-4 text-sm text-slate-400'
  dividerEl.innerHTML =
    `<span class="grow h-px bg-slate-700/60"></span>${text}` +
    `<span class="grow h-px bg-slate-700/60"></span>`
  return dividerEl
}

// ---------------- Subtle action link ----------------

export function subtleAction(text: string, onClick: () => void): HTMLButtonElement {
  const actionButton = document.createElement('button')
  actionButton.type = 'button'
  actionButton.className =
    'text-sm text-slate-300 hover:text-white underline underline-offset-4'
  actionButton.textContent = text
  actionButton.addEventListener('click', (e) => {
    e.stopPropagation()
    onClick()
  })
  return actionButton
}

// ---------------- (Optional) Language switcher ----------------
// You might not be using this anymore since you have AppFooter, but
// if it’s still used somewhere, we extend it to support Farsi as well.

export function LanguageSwitcher(): HTMLElement {
  const select = document.createElement('select')
  select.className = 'text-xs bg-slate-800 border border-slate-600 rounded px-2 py-1'

  const options: { value: Locale; label: string }[] = [
    { value: 'en', label: 'EN' },
    { value: 'pt', label: 'PT' },
    { value: 'fa', label: 'FA' },
  ]

  for (const opt of options) {
    const o = document.createElement('option')
    o.value = opt.value
    o.textContent = opt.label
    if (opt.value === getLocale()) o.selected = true
    select.appendChild(o)
  }

  select.addEventListener('change', (e) => {
    const value = (e.target as HTMLSelectElement).value as Locale
    setLocale(value)

    // simplest way to refresh UI: re-navigate to current route
    const v = viewFromPathname(window.location.pathname)
    if (v) navigate(v)
  })

  return select
}
