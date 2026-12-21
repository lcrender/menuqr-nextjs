import type { NextRouter } from 'next/router';
import api from './axios';
import {
  consumeTemplateAfterAuth,
  getNavigationForConsumeResult,
  tenantPlanAllowsProTemplates,
} from './consume-template-after-auth';
import { buildIntentFromCatalogSlug, readTemplateIntent, saveTemplateIntent } from './template-selection-intent';
import { buildProTemplateUpgradeHref } from './subscription-checkout-url';

/** Destino de upgrade Pro (anual + moneda de la región de landing). */
export function getProTemplateUpgradeHref(): string {
  return buildProTemplateUpgradeHref();
}

/** @deprecated Usar getProTemplateUpgradeHref(). */
export const PRO_TEMPLATE_UPGRADE_HREF = '/admin/profile/subscription/checkout?plan=pro&billing=yearly';

const AUTH_STORAGE_KEYS = ['accessToken', 'refreshToken', 'user'] as const;

/** Borra toda la sesión guardada en el navegador (tokens + usuario). */
export function clearStoredAuthSession(): void {
  if (typeof window === 'undefined') return;
  for (const key of AUTH_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}

/**
 * Sesión local válida = accessToken + usuario guardado (JSON válido).
 * El panel /admin exige ambos; si solo queda el token (sesión a medias), /admin
 * manda a /login y la home volvería a mandar a /admin. En ese caso se limpia
 * la sesión incompleta y se considera no logueado.
 */
export function isAuthenticatedUser(): boolean {
  if (typeof window === 'undefined') return false;
  let token: string | null = null;
  let userData: string | null = null;
  try {
    token = localStorage.getItem('accessToken');
    userData = localStorage.getItem('user');
  } catch {
    return false;
  }
  if (!token && !userData) return false;
  if (token && userData) {
    try {
      const parsed = JSON.parse(userData) as unknown;
      if (parsed && typeof parsed === 'object') return true;
    } catch {
      /* usuario corrupto */
    }
  }
  clearStoredAuthSession();
  return false;
}

export function readStoredAuthUser(): { role?: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    return JSON.parse(raw) as { role?: string };
  } catch {
    return null;
  }
}

export async function navigateUseTemplateByCatalogSlug(
  router: NextRouter,
  catalogSlug: string,
): Promise<void> {
  const intent = buildIntentFromCatalogSlug(catalogSlug);
  if (!intent) return;
  saveTemplateIntent(intent);

  if (!isAuthenticatedUser()) {
    const qs = new URLSearchParams();
    qs.set('action', 'register');
    qs.set('template', intent.apiTemplateId);
    qs.set('plan', intent.requiredPlan);
    await router.push(`/login?${qs.toString()}`);
    return;
  }

  const user = readStoredAuthUser();
  const result = await consumeTemplateAfterAuth(api, {
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
  });
  await router.push(getNavigationForConsumeResult(result));
}

export async function navigateUpgradeToProForTemplate(
  router: NextRouter,
  catalogSlug: string,
): Promise<void> {
  const intent = buildIntentFromCatalogSlug(catalogSlug);
  if (intent) saveTemplateIntent(intent);
  await router.push(getProTemplateUpgradeHref());
}

function syncStoredUserPlan(plan: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return;
    const user = JSON.parse(raw) as { tenant?: { plan?: string } | null };
    if (user?.tenant) {
      user.tenant.plan = plan;
      localStorage.setItem('user', JSON.stringify(user));
    }
  } catch {
    /* ignore */
  }
}

async function waitForProPlanAccess(maxAttempts = 12, delayMs = 1500): Promise<string | null> {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const stats = await api.get('/restaurants/dashboard-stats');
      const plan = typeof stats.data?.plan === 'string' ? stats.data.plan : null;
      if (tenantPlanAllowsProTemplates(plan)) return plan;
    } catch {
      /* retry */
    }
    if (attempt < maxAttempts - 1) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  return null;
}

/** Tras confirmar pago Pro: si hay plantilla pendiente, deriva al selector de comercios. */
export async function tryContinueTemplateIntentAfterProUpgrade(router: NextRouter): Promise<boolean> {
  const intent = readTemplateIntent();
  if (!intent || intent.requiredPlan !== 'pro') return false;

  const plan = await waitForProPlanAccess();
  if (!plan) return false;

  syncStoredUserPlan(plan);

  const user = readStoredAuthUser();
  const result = await consumeTemplateAfterAuth(api, {
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
  });
  if (result.action === 'skipped') return false;

  await router.replace(getNavigationForConsumeResult(result));
  return true;
}
