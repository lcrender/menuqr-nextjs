import { getPreviewData, getPreviewTemplateIds } from '../data/preview-data';
import { catalogSlugToPreviewTemplateId } from './menu-template-preview-route';
import { apiTemplateIdToCatalogSlug } from './template-selection-intent';

export type TemplateDemoAssets = {
  logoUrl: string | null;
  coverUrl: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  templateConfig: Record<string, unknown>;
};

/** Path normalizado para comparar URLs de media demo (ignora origin y query). */
export function mediaPathKey(url: string | null | undefined): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('blob:')) return trimmed;
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      return new URL(trimmed).pathname.replace(/\/+$/, '') || '/';
    }
  } catch {
    /* ignore */
  }
  const noQuery = trimmed.split('?')[0] || trimmed;
  return noQuery.replace(/\/+$/, '') || '/';
}

let demoMediaPathSet: Set<string> | null = null;

function collectDemoMediaPaths(): Set<string> {
  if (demoMediaPathSet) return demoMediaPathSet;
  const paths = new Set<string>();
  for (const previewId of getPreviewTemplateIds()) {
    const data = getPreviewData(previewId);
    if (!data?.restaurant) continue;
    const logo = mediaPathKey(data.restaurant.logoUrl);
    const cover = mediaPathKey(data.restaurant.coverUrl);
    if (logo) paths.add(logo);
    if (cover) paths.add(cover);
    const cfg = data.restaurant.templateConfig || {};
    for (const key of ['dayLogoUrl', 'nightLogoUrl', 'dayCoverImageUrl', 'nightCoverImageUrl'] as const) {
      const value = cfg[key];
      if (typeof value === 'string') {
        const path = mediaPathKey(value);
        if (path) paths.add(path);
      }
    }
  }
  demoMediaPathSet = paths;
  return paths;
}

/** True si la URL corresponde a un logo/portada de demo del catálogo. */
export function isTemplateDemoMediaUrl(url: string | null | undefined): boolean {
  const key = mediaPathKey(url);
  if (!key || key.startsWith('blob:')) return false;
  return collectDemoMediaPaths().has(key);
}

export function getTemplateDemoAssets(apiTemplateId: string): TemplateDemoAssets | null {
  const catalogSlug = apiTemplateIdToCatalogSlug(apiTemplateId);
  const previewSlug = catalogSlugToPreviewTemplateId(catalogSlug);
  const data = getPreviewData(previewSlug);
  if (!data?.restaurant) return null;
  const restaurant = data.restaurant;
  return {
    logoUrl: restaurant.logoUrl || null,
    coverUrl: restaurant.coverUrl || null,
    ...(restaurant.primaryColor !== undefined ? { primaryColor: restaurant.primaryColor } : {}),
    ...(restaurant.secondaryColor !== undefined ? { secondaryColor: restaurant.secondaryColor } : {}),
    templateConfig: { ...(restaurant.templateConfig || {}) },
  };
}
