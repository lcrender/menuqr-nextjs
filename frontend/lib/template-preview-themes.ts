/**
 * Registro de plantillas con más de un tema para la vista previa del constructor visual.
 * Para sumar otra plantilla multitema alcanza con agregar una entrada acá:
 * el editor lee el registro y muestra el selector externo al costado de la vista previa.
 *
 * applyToPreviewConfig devuelve una COPIA del templateConfig solo para la vista previa;
 * nunca modifica el borrador ni lo que se guarda/publica.
 */
import { resolveSolNocheIsDark } from './sol-noche-template';

export type TemplatePreviewThemeIcon = 'sun' | 'moon' | 'swatch';

export type TemplatePreviewTheme = {
  id: string;
  labelEs: string;
  labelEn: string;
  icon: TemplatePreviewThemeIcon;
  /** Color de muestra opcional para el botón. */
  swatch?: string;
};

export type TemplatePreviewThemeDefinition = {
  themes: TemplatePreviewTheme[];
  applyToPreviewConfig: (
    templateConfig: Record<string, unknown>,
    themeId: string,
  ) => Record<string, unknown>;
  /** Tema que se ve hoy en la vista previa según la configuración (para marcar el activo). */
  resolveCurrentTheme: (
    templateConfig: Record<string, unknown>,
    restaurantTimezone?: string,
  ) => string;
};

const REGISTRY: Record<string, TemplatePreviewThemeDefinition> = {
  solNoche: {
    themes: [
      { id: 'light', labelEs: 'Claro', labelEn: 'Light', icon: 'sun', swatch: '#f8fafc' },
      { id: 'dark', labelEs: 'Oscuro', labelEn: 'Dark', icon: 'moon', swatch: '#0f172a' },
    ],
    applyToPreviewConfig: (templateConfig, themeId) => ({
      ...templateConfig,
      // Solo vista previa: fuerza el modo y desactiva el cambio por horario únicamente en esta copia.
      autoDayNightSwitch: false,
      colorMode: themeId === 'dark' ? 'dark' : 'light',
    }),
    resolveCurrentTheme: (templateConfig, restaurantTimezone) => {
      const args: { templateConfig: Record<string, unknown>; restaurantTimezone?: string } = {
        templateConfig,
      };
      if (restaurantTimezone) args.restaurantTimezone = restaurantTimezone;
      return resolveSolNocheIsDark(args) ? 'dark' : 'light';
    },
  },
};

/** Definición multitema de la plantilla, o null si tiene un solo tema. */
export function getTemplatePreviewThemeDefinition(
  templateId: string | null | undefined,
): TemplatePreviewThemeDefinition | null {
  if (!templateId) return null;
  const def = REGISTRY[templateId];
  return def && def.themes.length > 1 ? def : null;
}

/** Temas de vista previa de la plantilla (vacío si no es multitema). */
export function getTemplatePreviewThemes(
  templateId: string | null | undefined,
): TemplatePreviewTheme[] {
  return getTemplatePreviewThemeDefinition(templateId)?.themes ?? [];
}
