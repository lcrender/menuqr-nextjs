import { useEffect, useLayoutEffect } from 'react';

/** Bump al cambiar estilos admin para evitar caché del navegador. */
export const ADMIN_CSS_VERSION = '20261030aa';

export const ADMIN_STYLESHEETS = [
  `/css/admin.css?v=${ADMIN_CSS_VERSION}`,
  '/css/print-menu.css',
  '/css/menu-schedule.css',
] as const;

/** useLayoutEffect en el cliente, useEffect en el servidor (sin aviso de Next). */
export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function findStylesheet(href: string): HTMLLinkElement | null {
  return document.querySelector<HTMLLinkElement>(`link[rel="stylesheet"][href="${href}"]`);
}

export function adminStylesheetsReady(): boolean {
  if (typeof document === 'undefined') return false;
  return ADMIN_STYLESHEETS.every((href) => Boolean(findStylesheet(href)?.sheet));
}

function whenStylesheetReady(link: HTMLLinkElement): Promise<void> {
  if (link.sheet) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => resolve();
    link.addEventListener('load', done, { once: true });
    link.addEventListener('error', done, { once: true });
    if (link.sheet) done();
  });
}

/** Inserta el CSS del panel si falta y resuelve cuando ya se puede pintar con diseño. */
export function ensureAdminStylesheets(): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();

  const waits = ADMIN_STYLESHEETS.map((href) => {
    let link = findStylesheet(href);
    if (!link) {
      link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }
    return whenStylesheetReady(link);
  });

  return Promise.all(waits).then(() => undefined);
}
