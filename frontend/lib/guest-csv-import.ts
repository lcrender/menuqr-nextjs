import {
  buildGuestSeedPayload,
  createGuestDraft,
  fetchGuestDraft,
  patchGuestDraft,
  readGuestDraftSession,
  type GuestDraftPayload,
} from './guest-draft';
import {
  apiTemplateIdToCatalogSlug,
} from './template-selection-intent';
import { catalogSlugToPreviewTemplateId } from './menu-template-preview-route';

export const GUEST_CSV_DEFAULT_TEMPLATE_SLUG = 'classic';

export type PublicCsvPrice = { currency: string; label?: string; amount: number };

export type PublicCsvParseResult = {
  delimiter: ',' | ';';
  menuName: string;
  menuDescription: string;
  sections: Array<{
    name: string;
    items: Array<{
      name: string;
      description?: string;
      prices: PublicCsvPrice[];
      icons: string[];
      highlighted: boolean;
    }>;
  }>;
  sectionsCount: number;
  productsCount: number;
  warnings: string[];
};

function newId(prefix: string): string {
  return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

/** Convierte el resultado del parseo público al formato de menú del borrador de invitado. */
export function buildGuestMenuFromCsv(parsed: PublicCsvParseResult, fallbackMenuName: string) {
  return {
    id: newId('guest-menu'),
    name: parsed.menuName || fallbackMenuName,
    slug: 'carta',
    status: 'DRAFT',
    ...(parsed.menuDescription ? { description: parsed.menuDescription } : {}),
    sections: parsed.sections.map((section, sectionIndex) => ({
      id: newId('guest-section'),
      name: section.name,
      sort: sectionIndex,
      isActive: true,
      items: section.items.map((item, itemIndex) => ({
        id: newId('guest-item'),
        name: item.name,
        ...(item.description ? { description: item.description } : {}),
        prices: item.prices.map((p) => ({
          currency: p.currency,
          ...(p.label ? { label: p.label } : {}),
          amount: p.amount,
        })),
        icons: Array.isArray(item.icons) ? item.icons : [],
        photos: [],
        highlighted: item.highlighted === true,
        active: true,
        sort: itemIndex,
      })),
    })),
  };
}

/**
 * Guarda el menú importado en el borrador de invitado (el mismo que usa /probar-constructor).
 * Si ya hay un borrador de invitado vigente, conserva su plantilla y diseño y reemplaza los menús.
 * Si no, crea uno nuevo con la plantilla por defecto.
 * Devuelve el slug de /probar-constructor al que hay que navegar.
 */
export async function saveCsvIntoGuestDraft(
  parsed: PublicCsvParseResult,
  fallbackMenuName: string,
  options?: { getRecaptchaToken?: () => Promise<string | undefined> },
): Promise<{ templateSlug: string }> {
  const menu = buildGuestMenuFromCsv(parsed, fallbackMenuName);

  const existing = readGuestDraftSession();
  if (existing) {
    try {
      const draft = await fetchGuestDraft(existing.id, existing.token);
      const restaurant = (draft.payload?.restaurant || {}) as Record<string, unknown>;
      const payload: GuestDraftPayload = { restaurant, menus: [menu] };
      const templateId = String(restaurant.template || existing.templateId);
      await patchGuestDraft(existing.id, existing.token, payload, { replace: true, templateId });
      const slug = catalogSlugToPreviewTemplateId(apiTemplateIdToCatalogSlug(existing.templateId));
      return { templateSlug: slug || GUEST_CSV_DEFAULT_TEMPLATE_SLUG };
    } catch {
      /* borrador vencido o inaccesible: crear uno nuevo */
    }
  }

  const seed = buildGuestSeedPayload(GUEST_CSV_DEFAULT_TEMPLATE_SLUG);
  if (!seed) throw new Error('Plantilla no disponible para prueba.');
  const payload: GuestDraftPayload = {
    restaurant: seed.payload.restaurant,
    menus: [menu],
  };
  // El backend exige reCAPTCHA v3 (acción guest_draft_create) cuando tiene el secret configurado.
  const recaptchaToken = options?.getRecaptchaToken ? await options.getRecaptchaToken() : undefined;
  await createGuestDraft({
    templateId: seed.templateId,
    payload,
    ...(recaptchaToken ? { recaptchaToken } : {}),
  });
  return { templateSlug: GUEST_CSV_DEFAULT_TEMPLATE_SLUG };
}
