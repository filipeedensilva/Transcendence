// src/ui/brand.ts
export function BrandBox(opts: { subtitle?: string } = {}): HTMLElement {
  const box = document.createElement('header')
  // centered, no icon, same “card” styling
  box.className = 'card p-5 text-center'

  const title = document.createElement('h1')
  title.className = 'font-logo brand-text text-2xl md:text-3xl leading-tight mx-auto'
  title.textContent = 'Storage Room Showdown'

  box.appendChild(title)

  if (opts.subtitle) {
    const subTitle = document.createElement('p')
    subTitle.className = 'subtitle text-sm mt-1'
    subTitle.textContent = opts.subtitle
    box.appendChild(subTitle)
  }

  return box
}
