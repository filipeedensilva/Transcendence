export function Card(): HTMLElement {
  const cardEl = document.createElement('div')
  cardEl.className = 'card p-5'
  return cardEl
}

export function Section(title: string): HTMLElement {
  const sectionEl = document.createElement('section')
  sectionEl.className = 'space-y-3'
  const headingEl = document.createElement('h2')
  headingEl.className = 'text-lg font-semibold'
  headingEl.textContent = title
  sectionEl.appendChild(headingEl)
  return sectionEl
}
// keep lowercase alias because some files use `section(...)`
export const section = Section

export function pill(text: string): HTMLElement {
  const pillEl = document.createElement('span')
  pillEl.className = 'rounded-full bg-slate-800/60 border border-slate-700/60 px-3 py-1 text-sm'
  pillEl.textContent = text
  return pillEl
}

// A tiny segmented control (one row)
export function segmented<T extends string|number>(opts: {
  label: string
  values: { value: T; text: string }[]
  initial: T
  onChange: (v: T) => void
}): HTMLElement {
  const container = document.createElement('div')
  container.className = 'flex items-center gap-3'

  const labelEl = document.createElement('div')
  labelEl.className = 'text-sm uppercase tracking-wide text-slate-300'
  labelEl.textContent = opts.label

  const buttonGroup = document.createElement('div')
  buttonGroup.className =
    'inline-flex rounded-lg border border-slate-700/70 overflow-hidden bg-slate-900/50'

  let selectedValue = opts.initial
  function renderButtons() {
    buttonGroup.replaceChildren()
    for (const option of opts.values) {
      const btn = document.createElement('button')
      btn.type = 'button'
      const isActive = option.value === selectedValue
      btn.className = [
        'px-3 py-1.5 text-sm',
        isActive ? 'bg-brand text-white' : 'text-slate-200 hover:bg-slate-800/60'
      ].join(' ')
      btn.textContent = option.text
      btn.addEventListener('click', () => {
        if (selectedValue === option.value) return
        selectedValue = option.value
        opts.onChange(selectedValue)
        renderButtons()
      })
      buttonGroup.appendChild(btn)
    }
  }
  renderButtons()

  container.append(labelEl, buttonGroup)
  return container
}
