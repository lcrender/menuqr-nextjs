import * as menuQrDinamicoEs from './menu-qr-dinamico-content';
import * as menuQrDinamicoEn from './menu-qr-dinamico-content.en';
import * as menuConAlergenosEs from './menu-con-alergenos-content';
import * as menuConAlergenosEn from './menu-con-alergenos-content.en';
import * as menuMultidiomaEs from './menu-multidioma-content';
import * as menuMultidiomaEn from './menu-multidioma-content.en';
import * as programarMenusEs from './programar-menus-content';
import * as programarMenusEn from './programar-menus-content.en';
import * as imprimirMenuEs from './imprimir-menu-content';
import * as imprimirMenuEn from './imprimir-menu-content.en';
import * as gestionarProductosEs from './gestionar-productos-content';
import * as gestionarProductosEn from './gestionar-productos-content.en';
import * as constructorVisualEs from './constructor-visual-content';
import * as constructorVisualEn from './constructor-visual-content.en';
import * as menuDesdeFotoEs from './menu-desde-foto-content';
import * as menuDesdeFotoEn from './menu-desde-foto-content.en';
import * as importarMenuCsvEs from './importar-menu-csv-content';
import * as importarMenuCsvEn from './importar-menu-csv-content.en';

export type FuncionesUiLocale = 'es' | 'en';

export function getMenuQrDinamicoContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? menuQrDinamicoEn : menuQrDinamicoEs;
}

export function getMenuConAlergenosContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? menuConAlergenosEn : menuConAlergenosEs;
}

export function getMenuMultidiomaContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? menuMultidiomaEn : menuMultidiomaEs;
}

export function getProgramarMenusContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? programarMenusEn : programarMenusEs;
}

export function getImprimirMenuContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? imprimirMenuEn : imprimirMenuEs;
}

export function getGestionarProductosContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? gestionarProductosEn : gestionarProductosEs;
}

export function getConstructorVisualContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? constructorVisualEn : constructorVisualEs;
}

export function getMenuDesdeFotoContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? menuDesdeFotoEn : menuDesdeFotoEs;
}

export function getImportarMenuCsvContent(locale: FuncionesUiLocale) {
  return locale === 'en' ? importarMenuCsvEn : importarMenuCsvEs;
}
