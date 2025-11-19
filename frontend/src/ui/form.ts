export function input(opts: {
  id: string; type?: string; placeholder?: string; autoComplete?: string;
  withToggle?: boolean;                 // show “eye” button for password
}): HTMLElement {
  const w = document.createElement('div')
  w.className = 'relative'

  const el = document.createElement('input')
  el.id = opts.id
  el.type = opts.type ?? 'text'
  el.placeholder = opts.placeholder ?? ''
  if (opts.autoComplete) el.autocomplete = opts.autoComplete
  el.className =
    'w-full rounded-xl bg-slate-800/60 border border-slate-700/60 ' +
    'px-3 py-2 text-slate-100 placeholder:text-slate-400 ' +
    'focus:outline-none focus:ring-2 focus:ring-brand'

  w.appendChild(el)

  if (opts.withToggle && (opts.type ?? '') === 'password') {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.setAttribute('aria-label', 'Toggle password visibility')
    btn.className =
      'absolute inset-y-0 right-2 my-auto rounded-md px-2 text-slate-300 hover:text-white'
    btn.textContent = '👁'
    btn.addEventListener('click', () => {
      el.type = el.type === 'password' ? 'text' : 'password'
    })
    w.appendChild(btn)
  }

  return w
}

export function checkbox(id: string, label: string): HTMLElement {
  const w = document.createElement('label')
  w.className = 'flex items-center gap-2 select-none text-sm'
  const cb = document.createElement('input')
  cb.type = 'checkbox'
  cb.id = id
  cb.className = 'size-4 accent-brand'
  const span = document.createElement('span')
  span.textContent = label
  w.append(cb, span)
  return w
}

export function button(text: string, style: 'solid'|'ghost'='solid'): HTMLButtonElement {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = text
  b.className = style === 'solid'
    ? 'w-full rounded-xl bg-brand hover:bg-brand-600 px-4 py-2 font-medium transition'
    : 'w-full rounded-xl border border-slate-700/70 px-4 py-2 hover:bg-slate-800/60'
  return b
}

export function iconButton(
  icon: string,
  aria: string,
  opts: {
    style?: 'solid'|'ghost'
    width?:  'sm'|'md'|'lg'|number   // button width (px if number)
    height?: 'sm'|'md'|'lg'|number   // button height (px if number)
    fontSize?: 'sm'|'md'|'lg'|number // icon/text size (px if number)
  } = {}
): HTMLButtonElement {
  const {
    style = 'solid',
    width = 'md',
    height = 'md',
    fontSize = 'md',
  } = opts

  const b = document.createElement('button')
  b.type = 'button'
  b.setAttribute('aria-label', aria)

  // Base visuals
  const base =
    'inline-grid place-items-center rounded-lg transition leading-none ' +
    (style === 'solid'
      ? 'bg-brand hover:bg-brand-600'
      : 'border border-slate-700/70 hover:bg-slate-800/60')

  // Map presets → Tailwind sizes (approx px: sm~32, md~36, lg~72)
  const presetToClass = (v: 'sm'|'md'|'lg', axis: 'w'|'h') =>
    v === 'sm' ? `${axis}-8`
    : v === 'md' ? `${axis}-9`
    :             `${axis}-[72px]`

  // Apply width/height (Tailwind class for presets, inline px for numbers)
  let wClass = '', hClass = ''
  if (typeof width === 'number')  b.style.width  = `${width}px`
  else                            wClass = presetToClass(width, 'w')

  if (typeof height === 'number') b.style.height = `${height}px`
  else                            hClass = presetToClass(height, 'h')

  // Font size
  let fClass = ''
  if (typeof fontSize === 'number') {
    b.style.fontSize = `${fontSize}px`
    b.style.lineHeight = '1'
  } else {
    fClass = fontSize === 'sm' ? 'text-sm'
          : fontSize === 'md' ? 'text-base'
          :                     'text-3xl'
  }

  b.className = `${base} ${wClass} ${hClass} ${fClass}`.trim()
  b.textContent = icon
  return b
}

export function dangerButton(text: string): HTMLButtonElement {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = text
  b.className = 'rounded-xl px-4 py-2 font-medium transition bg-red-600 hover:bg-red-500 text-white'
  return b
}

export function divider(text: string): HTMLElement {
  const row = document.createElement('div')
  row.className = 'flex items-center gap-4 text-sm text-slate-400'
  row.innerHTML = `<span class="grow h-px bg-slate-700/60"></span>${text}<span class="grow h-px bg-slate-700/60"></span>`
  return row
}

export function subtleAction(text: string, onClick: () => void): HTMLButtonElement {
  const actionButton = document.createElement('button')
  actionButton.type = 'button'
  actionButton.className = 'text-sm text-slate-300 hover:text-white underline underline-offset-4'
  actionButton.textContent = text
  actionButton.addEventListener('click', (e) => { e.stopPropagation(); onClick() })
  return actionButton
}
