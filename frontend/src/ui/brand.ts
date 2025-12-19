// src/ui/brand.ts
import { messageKeyTranslator } from '@/i18n';
import { confirmModal } from '@/pages/userModals';
import { closeSocket, playerLeftWithButton, isHost } from '@/pages/socket';
// Tip: lazy import navigate to avoid a circular main↔brand import
const goDashboard = async () => (await import('@/main')).navigate('dashboard');
const goGuestDashboard = async () => (await import('@/main')).navigate('guestDashboard');

export type BrandContext = 'dashboard' | 'user' | 'guestDashboard' | 'lobby' | 'game' | 'tournament' | 'localGame' | 'terms' | 'privacy';

export function BrandBox(opts: { subtitle?: string } = {}): HTMLElement {
  const box = document.createElement('header');
  box.className = 'card p-5 text-center';

  const title = document.createElement('h1');
  title.className = 'font-logo brand-text text-2xl md:text-3xl leading-tight mx-auto';
  title.textContent = 'Storage Room Showdown';
  box.appendChild(title);

  if (opts.subtitle) {
    const subTitle = document.createElement('p');
    subTitle.className = 'subtitle text-sm mt-1';
    subTitle.textContent = opts.subtitle;
    box.appendChild(subTitle);
  }

  return box;
}

export function wireBrandNavigation(el: HTMLElement, ctx: BrandContext, opts?: { tournamentStatus?: () => { finished: boolean; eliminated: boolean }}) {
  el.classList.add('cursor-pointer');
  el.setAttribute('tabindex', '0');
  el.setAttribute('role', 'button');

  const handler = async () => {
    switch (ctx) {
      case 'game': {
        const ok = await confirmModal({
          title: messageKeyTranslator('BRAND_LEAVE_GAME_TITLE'),
          body: messageKeyTranslator('BRAND_LEAVE_GAME_BODY'),
          confirmLabel: messageKeyTranslator('BRAND_LEAVE_GAME_CONFIRM'),
          cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
          tone: 'danger',
        });
        if (!ok) return;
        closeSocket();
        playerLeftWithButton();
        await goDashboard();
        return;
      }
	  case 'localGame': {
		const ok = await confirmModal({
          title: messageKeyTranslator('BRAND_LEAVE_LOCAL_TITLE'),
          body: messageKeyTranslator('BRAND_LEAVE_LOCAL_BODY'),
          confirmLabel: messageKeyTranslator('BRAND_LEAVE_LOCAL_CONFIRM'),
          cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
          tone: 'default',
      });
      if (!ok) return;
      await goGuestDashboard();
      return;
	  }
      case 'lobby': {
        const host = isHost();
        const ok = await confirmModal({
          title: host
            ? messageKeyTranslator('BRAND_LEAVE_LOBBY_TITLE_HOST')
            : messageKeyTranslator('BRAND_LEAVE_LOBBY_TITLE_GUEST'),
          body: host
            ? messageKeyTranslator('BRAND_LEAVE_LOBBY_BODY_HOST')
            : messageKeyTranslator('BRAND_LEAVE_LOBBY_BODY_GUEST'),
          confirmLabel: host
            ? messageKeyTranslator('BRAND_LEAVE_LOBBY_CONFIRM_HOST')
            : messageKeyTranslator('BRAND_LEAVE_LOBBY_CONFIRM_GUEST'),
          cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
          tone: host ? 'danger' : 'default',
        });
        if (!ok) return;
        closeSocket();
        playerLeftWithButton();
        await goDashboard();
        return;
      }
	  case 'tournament': {
        const { finished, eliminated } = opts?.tournamentStatus?.() ?? { finished: false, eliminated: false };
        const safeLeave = finished || eliminated; // no forfeit warning if true

        const ok = await confirmModal({
          title: safeLeave
            ? messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_DONE_TITLE')
            : messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_TITLE'),
          body: safeLeave
            ? messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_DONE_BODY')
            : messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_BODY'),
          confirmLabel: safeLeave
            ? messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_DONE_CONFIRM')
            : messageKeyTranslator('BRAND_LEAVE_TOUR_BRACKETS_CONFIRM'),
          cancelLabel: messageKeyTranslator('COMMON_CANCEL'),
          tone: safeLeave ? 'default' : 'danger',
        });
        if (!ok) return;
        closeSocket();
        playerLeftWithButton();
        await goDashboard();
        return;
      }
      default:
        await goDashboard();
    }
  };

  el.addEventListener('click', handler);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handler();
    }
  });
}
