/** IDs de plantilla aceptados por la API pública de borradores de invitado. */
export const GUEST_DRAFT_TEMPLATE_IDS = [
  'classic',
  'minimalist',
  'foodie',
  'burgers',
  'italianFood',
  'gourmet',
  'proMobile',
  'nightClub',
  'smartFood',
  'beachBar',
  'solNoche',
] as const;

export type GuestDraftTemplateId = (typeof GUEST_DRAFT_TEMPLATE_IDS)[number];

/** Plantillas que requieren plan Pro (fallback si no se puede consultar PlanLimitsService). */
export const GUEST_DRAFT_PRO_TEMPLATE_IDS: readonly string[] = ['gourmet', 'proMobile', 'beachBar', 'solNoche'];

export const GUEST_DRAFT_TOKEN_HEADER = 'x-guest-draft-token';

/** Vigencia del borrador de invitado (ms). */
export const GUEST_DRAFT_TTL_MS = 2 * 24 * 60 * 60 * 1000;

/** Tope total de medios subidos por borrador. */
export const GUEST_DRAFT_MAX_MEDIA_BYTES = 15 * 1024 * 1024;

/** Tope por archivo individual. */
export const GUEST_DRAFT_MAX_FILE_BYTES = 5 * 1024 * 1024;

/** Tope del payload JSON serializado. */
export const GUEST_DRAFT_MAX_PAYLOAD_BYTES = 512 * 1024;
