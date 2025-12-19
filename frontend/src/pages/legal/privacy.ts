import { getLocale } from '@/i18n'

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

export function PrivacyView(): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'card w-[min(92vw,900px)] p-6 space-y-4 overflow-auto max-h-[75vh]'

  const h = document.createElement('h1')
  h.className = 'text-xl font-semibold'
  h.textContent = 'Privacy Policy'

  const p = document.createElement('pre')
  p.className = 'whitespace-pre-wrap text-sm text-slate-200 leading-6'
  p.textContent = 'Loading...'

  wrap.append(h, p)

	loadLegal('privacy').then((txt) => { p.textContent = txt }).catch(() => {
		p.textContent = 'Failed to load document'
	})

  return wrap
}
