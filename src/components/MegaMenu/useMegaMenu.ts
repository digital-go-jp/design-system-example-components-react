import type { RefCallback } from 'react';
import { useCallback, useRef } from 'react';

function getButton(menu: HTMLElement): HTMLButtonElement | null {
  if (!menu.id) return null;
  return document.querySelector<HTMLButtonElement>(
    `button[popovertarget="${CSS.escape(menu.id)}"]:not([popovertargetaction="hide"])`,
  );
}

function positionMenu(menu: HTMLElement): void {
  const navigation = menu.closest('[data-js-mega-menu-navigation]');
  if (!navigation) {
    menu.removeAttribute('data-positioned');
    throw new Error('MegaMenu requires an ancestor element with [data-js-mega-menu-navigation].');
  }

  const firstItem = navigation.firstElementChild;
  if (!firstItem) {
    menu.removeAttribute('data-positioned');
    throw new Error('MegaMenu navigation element must have at least one child element.');
  }

  const rect = navigation.getBoundingClientRect();
  const root = document.documentElement;
  const viewportWidth = root.getBoundingClientRect().width;
  const margin = Number.parseFloat(getComputedStyle(root).fontSize);
  const width = Math.min(rect.width, Math.max(0, viewportWidth - margin * 2));
  const left = Math.max(
    margin,
    Math.min(firstItem.getBoundingClientRect().left, viewportWidth - width - margin),
  );
  menu.style.setProperty('--mega-menu-viewport-width', `${viewportWidth}px`);
  menu.style.setProperty('--mega-menu-top', `${rect.bottom}px`);
  menu.style.setProperty('--mega-menu-left', `${left}px`);
  menu.style.setProperty('--mega-menu-width', `${width}px`);
  menu.setAttribute('data-positioned', '');
}

function setUpMegaMenu(menu: HTMLDivElement): () => void {
  const tracking = {
    controller: null as AbortController | null,
    frame: null as number | null,
  };
  const stopTracking = () => {
    tracking.controller?.abort();
    tracking.controller = null;
    if (tracking.frame !== null) cancelAnimationFrame(tracking.frame);
    tracking.frame = null;
  };
  const schedulePosition = () => {
    if (!menu.matches(':popover-open') || tracking.frame !== null) return;
    tracking.frame = requestAnimationFrame(() => {
      tracking.frame = null;
      if (menu.isConnected && menu.matches(':popover-open')) positionMenu(menu);
    });
  };
  const update = () => {
    const open = menu.matches(':popover-open');
    getButton(menu)?.setAttribute('aria-expanded', String(open));
    stopTracking();
    if (!open) {
      menu.removeAttribute('data-positioned');
      return;
    }

    positionMenu(menu);
    tracking.controller = new AbortController();
    window.addEventListener('resize', schedulePosition, { signal: tracking.controller.signal });
    document.addEventListener('scroll', schedulePosition, {
      capture: true,
      passive: true,
      signal: tracking.controller.signal,
    });
  };

  menu.setAttribute('data-positioning-enabled', '');
  menu.addEventListener('toggle', update);
  update();
  return () => {
    menu.removeEventListener('toggle', update);
    stopTracking();
    getButton(menu)?.setAttribute('aria-expanded', 'false');
    menu.removeAttribute('data-positioned');
    menu.removeAttribute('data-positioning-enabled');
  };
}

export type UseMegaMenuReturn = {
  menuRef: RefCallback<HTMLDivElement>;
};

export function useMegaMenu(): UseMegaMenuReturn {
  const cleanupRef = useRef<(() => void) | null>(null);
  const menuRef = useCallback((menu: HTMLDivElement | null) => {
    cleanupRef.current?.();
    cleanupRef.current = menu ? setUpMegaMenu(menu) : null;
  }, []);

  return { menuRef };
}
