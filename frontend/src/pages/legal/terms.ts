import { BrandBox, wireBrandNavigation } from "@/ui/brand"
import { loadLegal } from "./privacy"
import { User } from "@/domain/types"

export function TermsView(user: User | null): HTMLElement {
  const brandBox = BrandBox()
  wireBrandNavigation(brandBox, 'terms')
  brandBox.style.marginBottom = '1.5rem'

  const wrap = document.createElement('div')
  wrap.className = 'card w-[min(92vw,900px)] p-6 space-y-4 overflow-auto max-h-[75vh]'

  const title = document.createElement('h1')
  title.className = 'text-xl font-semibold'
  title.textContent = 'Terms of Service'

  const termsContent = document.createElement('pre')
  termsContent.className = 'whitespace-pre-wrap text-sm text-slate-200 leading-6'
  termsContent.textContent = 'Loading...'

  wrap.append(title, termsContent)

  loadLegal('terms').then((txt) => { termsContent.textContent = txt }).catch(() => {
    termsContent.textContent = 'Failed to load document'
  })

  const page = document.createElement('div')
  if (user) {
    page.append(brandBox)
  }
  page.append(wrap)

  return page
}
