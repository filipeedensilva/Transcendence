import { User } from '@/domain/types'
import { getLocale } from '@/i18n'
import { BrandBox, wireBrandNavigation } from '@/ui/brand'

export async function loadLegal(document: 'privacy' | 'terms'): Promise<string> {
  const loc = getLocale()
  const tryPaths = [
    `/legal/${document}.${loc}.txt`,
    `/legal/${document}.en.txt`,
  ]

  for (const path of tryPaths) {
    const res = await fetch(path)
    if (res.ok) return await res.text()
  }
  return 'Document not available.'
}


export function PrivacyView(user: User | null): HTMLElement {
  const brandBox = BrandBox()
  wireBrandNavigation(brandBox, 'privacy')
  brandBox.style.marginBottom = '1.5rem'

  const wrap = document.createElement('div')
  wrap.className = 'card w-[min(92vw,900px)] p-6 space-y-4 overflow-auto max-h-[75vh]'

  const title = document.createElement('h1')
  title.className = 'text-xl font-semibold'
  title.textContent = 'Privacy Policy'

  const privacyContent = document.createElement('pre')
  privacyContent.className = 'whitespace-pre-wrap text-sm text-slate-200 leading-6'
  privacyContent.textContent = 'Loading...'

  wrap.append(title, privacyContent)

  loadLegal('privacy').then((txt) => { privacyContent.textContent = txt }).catch(() => {
    privacyContent.textContent = 'Failed to load document'
  })

  const page = document.createElement('div')
  if (user) {
    page.append(brandBox)
  }
  page.append(wrap)

  return page
}
