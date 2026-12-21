import axios from 'axios';
import { getPreviewData, type PreviewMenu, type PreviewRestaurant } from '../data/preview-data';
import { getApiBaseUrl } from './config';
import {
  catalogSlugToPreviewTemplateId,
  normalizePreviewTemplateSlug,
} from './menu-template-preview-route';
import { catalogSlugToApiTemplateId } from './template-selection-intent';

export const GUEST_DRAFT_STORAGE_KEY = 'menuqr:guestDraft';
export const GUEST_DRAFT_TOKEN_HEADER = 'X-Guest-Draft-Token';

export type GuestDraftSession = {
  id: string;
  token: string;
  templateId: string;
  expiresAt: string;
};

export type GuestDraftPayload = {
  restaurant: Record<string, unknown>;
  menus: Array<Record<string, unknown>>;
};

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Resuelve slug de catálogo o preview → id API (`beachBar`, …). */
export function resolveGuestApiTemplateId(templateSlug: string): string | null {
  const preview = normalizePreviewTemplateSlug(templateSlug);
  if (!preview) {
    const asCatalog = catalogSlugToApiTemplateId(templateSlug);
    return asCatalog || null;
  }
  return catalogSlugToApiTemplateId(preview);
}

function mapPreviewRestaurant(restaurant: PreviewRestaurant, apiTemplateId: string) {
  return {
    id: restaurant.id || newId('guest-rest'),
    name: restaurant.name,
    slug: restaurant.slug || 'guest-trial',
    description: restaurant.description || '',
    address: restaurant.address || '',
    phone: restaurant.phone || '',
    whatsapp: restaurant.whatsapp || '',
    email: restaurant.email || '',
    website: restaurant.website || '',
    logoUrl: restaurant.logoUrl || null,
    coverUrl: restaurant.coverUrl || null,
    template: apiTemplateId,
    primaryColor: restaurant.primaryColor || '#007bff',
    secondaryColor: restaurant.secondaryColor || '#0056b3',
    templateConfig: restaurant.templateConfig || {},
  };
}

function mapPreviewMenu(menu: PreviewMenu) {
  return {
    id: menu.id || newId('guest-menu'),
    name: menu.name,
    slug: menu.slug || 'carta',
    status: 'DRAFT',
    sections: (menu.sections || []).map((section, sectionIndex) => ({
      id: section.id || newId('guest-section'),
      name: section.name,
      sort: sectionIndex,
      isActive: true,
      items: (section.items || []).map((item, itemIndex) => ({
        id: item.id || newId('guest-item'),
        name: item.name,
        ...(item.description ? { description: item.description } : {}),
        prices: Array.isArray(item.prices) ? item.prices : [],
        icons: Array.isArray(item.icons) ? item.icons : [],
        photos: Array.isArray(item.photos) ? item.photos : [],
        highlighted: item.highlighted === true,
        active: true,
        sort: itemIndex,
      })),
    })),
  };
}

/** Seed desde preview-data para el template elegido. */
export function buildGuestSeedPayload(templateSlug: string): {
  templateId: string;
  payload: GuestDraftPayload;
} | null {
  const previewSlug =
    normalizePreviewTemplateSlug(templateSlug) ||
    catalogSlugToPreviewTemplateId(templateSlug);
  const apiTemplateId = resolveGuestApiTemplateId(templateSlug);
  if (!previewSlug || !apiTemplateId) return null;
  const preview = getPreviewData(previewSlug);
  if (!preview) return null;
  return {
    templateId: apiTemplateId,
    payload: {
      restaurant: mapPreviewRestaurant(preview.restaurant, apiTemplateId),
      menus: [mapPreviewMenu(preview.menu)],
    },
  };
}

export function readGuestDraftSession(): GuestDraftSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(GUEST_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GuestDraftSession;
    if (!parsed?.id || !parsed?.token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveGuestDraftSession(session: GuestDraftSession): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GUEST_DRAFT_STORAGE_KEY, JSON.stringify(session));
}

export function clearGuestDraftSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(GUEST_DRAFT_STORAGE_KEY);
}

function guestClient(token?: string) {
  const headers: Record<string, string> = {};
  if (token) headers[GUEST_DRAFT_TOKEN_HEADER] = token;
  return axios.create({
    baseURL: getApiBaseUrl(),
    headers,
  });
}

export async function createGuestDraft(args: {
  templateId: string;
  payload: GuestDraftPayload;
  recaptchaToken?: string;
}): Promise<GuestDraftSession & { payload: GuestDraftPayload; expiresAt: string }> {
  const client = guestClient();
  const res = await client.post('/guest-drafts', {
    templateId: args.templateId,
    payload: args.payload,
    ...(args.recaptchaToken ? { recaptchaToken: args.recaptchaToken } : {}),
  });
  const data = res.data as {
    id: string;
    token: string;
    templateId: string;
    expiresAt: string;
    payload: GuestDraftPayload;
  };
  const session: GuestDraftSession = {
    id: data.id,
    token: data.token,
    templateId: data.templateId,
    expiresAt: data.expiresAt,
  };
  saveGuestDraftSession(session);
  return { ...session, payload: data.payload, expiresAt: data.expiresAt };
}

export async function fetchGuestDraft(id: string, token: string) {
  const client = guestClient(token);
  const res = await client.get(`/guest-drafts/${encodeURIComponent(id)}`);
  return res.data as {
    id: string;
    templateId: string;
    expiresAt: string;
    payload: GuestDraftPayload;
  };
}

export async function patchGuestDraft(
  id: string,
  token: string,
  payload: GuestDraftPayload,
  opts?: { replace?: boolean; templateId?: string },
) {
  const client = guestClient(token);
  const res = await client.patch(`/guest-drafts/${encodeURIComponent(id)}`, {
    payload,
    replace: opts?.replace ?? true,
    ...(opts?.templateId ? { templateId: opts.templateId } : {}),
  });
  return res.data;
}

export async function uploadGuestDraftMedia(id: string, token: string, file: File): Promise<string> {
  const client = guestClient(token);
  const form = new FormData();
  form.append('file', file);
  const res = await client.post(`/guest-drafts/${encodeURIComponent(id)}/media`, form);
  const url = res.data?.url;
  if (typeof url !== 'string' || !url) {
    throw new Error('No se pudo subir la imagen del borrador.');
  }
  return url;
}

export function buildRegisterHrefForGuestDraft(session: GuestDraftSession): string {
  const qs = new URLSearchParams();
  qs.set('action', 'register');
  qs.set('guestDraftId', session.id);
  qs.set('guestDraftToken', session.token);
  qs.set('template', session.templateId);
  return `/login?${qs.toString()}`;
}

/** Ruta relativa de la vista previa guest (para QR en el teléfono). */
export function buildGuestPreviewPath(session: Pick<GuestDraftSession, 'id' | 'token'>): string {
  const qs = new URLSearchParams();
  qs.set('t', session.token);
  return `/probar-vista/${encodeURIComponent(session.id)}?${qs.toString()}`;
}

export function buildGuestPreviewAbsoluteUrl(
  session: Pick<GuestDraftSession, 'id' | 'token'>,
  origin?: string,
): string {
  const path = buildGuestPreviewPath(session);
  const base = (origin || '').replace(/\/$/, '');
  return base ? `${base}${path}` : path;
}

/** Banner post-adopción: plantilla Pro en cuenta Free. */
export const GUEST_PRO_TEMPLATE_BANNER_KEY = 'menuqr:guestProTemplateBanner';

export type GuestProTemplateBanner = {
  restaurantId: string;
  templateId: string;
};

export function setGuestProTemplateBanner(banner: GuestProTemplateBanner): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(GUEST_PRO_TEMPLATE_BANNER_KEY, JSON.stringify(banner));
  } catch {
    /* ignore */
  }
}

export function takeGuestProTemplateBanner(): GuestProTemplateBanner | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(GUEST_PRO_TEMPLATE_BANNER_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(GUEST_PRO_TEMPLATE_BANNER_KEY);
    const parsed = JSON.parse(raw) as Partial<GuestProTemplateBanner>;
    if (typeof parsed.restaurantId === 'string' && typeof parsed.templateId === 'string') {
      return { restaurantId: parsed.restaurantId, templateId: parsed.templateId };
    }
    return null;
  } catch {
    return null;
  }
}
