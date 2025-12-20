// src/ui/app_footer.ts
import { messageKeyTranslator, getLocale, setLocale, type Locale } from '@/i18n';
import type { MessageKey } from '@/i18n/en';

type FooterOpts = {
  onLocaleChange: () => void;
};

export function AppFooter(opts: FooterOpts): HTMLElement {
  const footer = document.createElement('footer');
  footer.className = 'w-full px-4 py-2 text-[11px] text-slate-400 flex justify-end items-center gap-2';

	const left = document.createElement('div');
  left.className = 'flex-1';

	const center = document.createElement('div');
	center.className = 'flex-1 flex justify-center items-center gap-4';

	const terms = document.createElement('a');
	terms.href = '/terms'
	terms.className = 'hover:text-slate-200 underline underline-offset-2'
  terms.textContent = messageKeyTranslator('TERMS_OF_SERVICE')

	const privacy = document.createElement('a')
	privacy.href = '/privacy'
	privacy.className = 'hover:text-slate-200 underline underline-offset-2'
	privacy.textContent = messageKeyTranslator('PRIVACY_POLICY')

  center.append(terms, privacy);
	
	const right = document.createElement('div');
  right.className = 'flex-1 flex justify-end items-center gap-2';

  const label = document.createElement('span');
  label.textContent = messageKeyTranslator('LANGUAGE_LABEL');

  const select = document.createElement('select');
  select.className = 'bg-slate-900 border border-slate-700 rounded px-2 py-1';

  const options: { value: Locale; labelKey: MessageKey }[] = [
    { value: 'en', labelKey: 'LANGUAGE_EN' },
    { value: 'pt', labelKey: 'LANGUAGE_PT' },
		{ value: 'fa', labelKey: 'LANGUAGE_FA' },
  ];

  for (const { value, labelKey } of options) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = messageKeyTranslator(labelKey);
    select.appendChild(option);
  }

  // Set current locale
  select.value = getLocale();

  select.addEventListener('change', (e) => {
    const value = (e.target as HTMLSelectElement).value as Locale;
    setLocale(value);
    // Ask main.ts to re-render current view in the new language
    opts.onLocaleChange();
  });

	right.append(label, select);

  footer.append(left, center, right);
  return footer;
}
