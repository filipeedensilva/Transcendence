import { loadLegal } from "./privacy"

export function TermsView(): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'card w-[min(92vw,900px)] p-6 space-y-4 overflow-auto max-h-[75vh]'

  const h = document.createElement('h1')
  h.className = 'text-xl font-semibold'
  h.textContent = 'Terms of Service'

  const p = document.createElement('pre')
  p.className = 'whitespace-pre-wrap text-sm text-slate-200 leading-6'
  p.textContent = 'Loading...'

  wrap.append(h, p)

	loadLegal('terms').then((txt) => { p.textContent = txt }).catch(() => {
		p.textContent = 'Failed to load document'
	})

  return wrap
}
