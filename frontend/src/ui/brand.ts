// src/ui/brand.ts
export function BrandBox(opts: { subtitle?: string } = {}): HTMLElement {
  const box = document.createElement('header')
  box.className = 'card p-5 flex items-center gap-4'

  // simple “pong ball” icon
  const icon = document.createElement('div')
  icon.className =
    'size-10 rounded-full border border-white/20 bg-white/10 shadow-inner ' +
    'ring-2 ring-white/10'
  icon.setAttribute('aria-hidden', 'true')

  const textWrap = document.createElement('div')

  const title = document.createElement('h1')
  title.className = 'font-logo brand-text text-2xl md:text-3xl leading-tight'
  title.textContent = 'Storage Room Showdown'

  textWrap.appendChild(title)

  if (opts.subtitle) {
    const sub = document.createElement('p')
    sub.className = 'subtitle text-sm mt-0.5'
    sub.textContent = opts.subtitle
    textWrap.appendChild(sub)
  }

  box.append(icon, textWrap)
  return box
}
