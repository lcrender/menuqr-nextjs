import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { parse } from 'csv-parse/sync';
import { PostgresService } from '../common/database/postgres.service';
import { MenusService } from './menus.service';
import { MenuSectionsService } from '../menu-sections/menu-sections.service';
import { MenuItemsService } from '../menu-items/menu-items.service';
import { PlanLimitsService } from '../common/plan-limits/plan-limits.service';

function normHeader(k: string): string {
  return String(k || '')
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_');
}

export type CsvDelimiter = ',' | ';';

/**
 * Detecta el separador del CSV mirando solo la primera línea con contenido (la cabecera),
 * ignorando un BOM UTF-8 inicial y los separadores que estén dentro de campos entre comillas.
 * Devuelve ';' solo si en la cabecera hay más ';' que ',' fuera de comillas (export de Excel
 * en configuración regional española/argentina); en cualquier otro caso, ','.
 */
export function detectCsvDelimiter(buffer: Buffer | string): CsvDelimiter {
  let text = typeof buffer === 'string' ? buffer : buffer.toString('utf8');
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  let header = '';
  for (const line of text.split(/\r\n|\n|\r/)) {
    if (line.trim() !== '') {
      header = line;
      break;
    }
  }
  let inQuotes = false;
  let commas = 0;
  let semicolons = 0;
  for (let i = 0; i < header.length; i++) {
    const ch = header[i];
    if (ch === '"') {
      if (inQuotes && header[i + 1] === '"') {
        i++;
        continue;
      }
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes) continue;
    if (ch === ',') commas++;
    else if (ch === ';') semicolons++;
  }
  return semicolons > commas ? ';' : ',';
}

/**
 * Nombres de alérgenos/iconos en inglés → código del sistema.
 * Claves normalizadas: minúsculas y separadores (espacio, _ o -) convertidos a '-'.
 * 'celiac'/'coeliac' solo se resuelven si el icono 'celiaco' está activo (compatibilidad).
 */
const ALLERGEN_EN_ALIASES: Record<string, string> = {
  spicy: 'picante',
  vegan: 'vegano',
  vegetarian: 'vegetariano',
  'gluten-free': 'sin-gluten',
  'lactose-free': 'sin-lactosa',
  'dairy-free': 'sin-lactosa',
  celiac: 'celiaco',
  coeliac: 'celiaco',
};

function trimCell(v: unknown): string {
  return String(v ?? '').trim();
}

const HEADER_SYNONYMS: Record<string, string> = {
  nombre_restaurante: 'nombre_restaurante',
  restaurante: 'nombre_restaurante',
  nombre_menu: 'nombre_menu',
  menu: 'nombre_menu',
  descripcion_menu: 'descripcion_menu',
  descripcion_del_menu: 'descripcion_menu',
  nombre_seccion: 'nombre_seccion',
  seccion: 'nombre_seccion',
  orden_seccion: 'orden_seccion',
  orden_de_seccion: 'orden_seccion',
  nombre_producto: 'nombre_producto',
  producto: 'nombre_producto',
  descripcion_producto: 'descripcion_producto',
  destacado: 'destacado',
  alergenos: 'alergenos',
  alergeno: 'alergenos',
  moneda_1: 'moneda_1',
  etiqueta_1: 'etiqueta_1',
  precio_1: 'precio_1',
  moneda_2: 'moneda_2',
  etiqueta_2: 'etiqueta_2',
  precio_2: 'precio_2',
  moneda_3: 'moneda_3',
  etiqueta_3: 'etiqueta_3',
  precio_3: 'precio_3',
  moneda_4: 'moneda_4',
  etiqueta_4: 'etiqueta_4',
  precio_4: 'precio_4',
  moneda_5: 'moneda_5',
  etiqueta_5: 'etiqueta_5',
  precio_5: 'precio_5',
  // Encabezados en inglés (plantilla EN menu-import-sample.csv)
  restaurant_name: 'nombre_restaurante',
  restaurant: 'nombre_restaurante',
  menu_name: 'nombre_menu',
  menu_description: 'descripcion_menu',
  section_name: 'nombre_seccion',
  section: 'nombre_seccion',
  category: 'nombre_seccion',
  category_name: 'nombre_seccion',
  section_order: 'orden_seccion',
  product_name: 'nombre_producto',
  product: 'nombre_producto',
  item_name: 'nombre_producto',
  item: 'nombre_producto',
  product_description: 'descripcion_producto',
  item_description: 'descripcion_producto',
  description: 'descripcion_producto',
  featured: 'destacado',
  highlighted: 'destacado',
  allergens: 'alergenos',
  allergen: 'alergenos',
  icons: 'alergenos',
  tags: 'alergenos',
  currency_1: 'moneda_1',
  label_1: 'etiqueta_1',
  price_label_1: 'etiqueta_1',
  price_1: 'precio_1',
  currency_2: 'moneda_2',
  label_2: 'etiqueta_2',
  price_label_2: 'etiqueta_2',
  price_2: 'precio_2',
  currency_3: 'moneda_3',
  label_3: 'etiqueta_3',
  price_label_3: 'etiqueta_3',
  price_3: 'precio_3',
  currency_4: 'moneda_4',
  label_4: 'etiqueta_4',
  price_label_4: 'etiqueta_4',
  price_4: 'precio_4',
  currency_5: 'moneda_5',
  label_5: 'etiqueta_5',
  price_label_5: 'etiqueta_5',
  price_5: 'precio_5',
};

function canonRow(raw: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    const nk = normHeader(k);
    const key = HEADER_SYNONYMS[nk] ?? nk;
    out[key] = trimCell(v);
  }
  return out;
}

function parseDestacado(v: string): boolean {
  const t = v.toLowerCase();
  return t === 'si' || t === 'sí' || t === 'yes' || t === 'true' || t === '1' || t === 's';
}

function parseAmount(raw: string): number {
  const t = raw.replace(/\s/g, '').replace(',', '.');
  const n = Number(t);
  if (!Number.isFinite(n) || n <= 0) {
    throw new BadRequestException(`Precio inválido (debe ser > 0): "${raw}"`);
  }
  return n;
}

/** Fila interna compartida por CSV e import desde foto. */
export type StructuredMenuImportRow = {
  nombre_seccion: string;
  nombre_producto: string;
  descripcion_producto?: string;
  destacado?: string;
  alergenos?: string;
  moneda_1?: string;
  etiqueta_1?: string;
  precio_1?: string;
  moneda_2?: string;
  etiqueta_2?: string;
  precio_2?: string;
  moneda_3?: string;
  etiqueta_3?: string;
  precio_3?: string;
  moneda_4?: string;
  etiqueta_4?: string;
  precio_4?: string;
  moneda_5?: string;
  etiqueta_5?: string;
  precio_5?: string;
};

export type StructuredMenuImportResult = {
  menuId: string;
  sectionsCreated: number;
  productsCreated: number;
  warnings: string[];
};

export type PublicCsvParseResult = {
  delimiter: CsvDelimiter;
  menuName: string;
  menuDescription: string;
  sections: Array<{
    name: string;
    items: Array<{
      name: string;
      description?: string;
      prices: Array<{ currency: string; label?: string; amount: number }>;
      icons: string[];
      highlighted: boolean;
    }>;
  }>;
  sectionsCount: number;
  productsCount: number;
  warnings: string[];
};

@Injectable()
export class MenusCsvImportService {
  private readonly logger = new Logger(MenusCsvImportService.name);

  constructor(
    private readonly postgres: PostgresService,
    private readonly menus: MenusService,
    private readonly menuSections: MenuSectionsService,
    private readonly menuItems: MenuItemsService,
    private readonly planLimits: PlanLimitsService,
  ) {}

  private async loadIconCodesLowerMap(): Promise<Map<string, string>> {
    const rows = await this.postgres.queryRaw<{ code: string }>(
      `SELECT code FROM icons WHERE is_active = true`,
    );
    const m = new Map<string, string>();
    for (const r of rows) {
      m.set(r.code.toLowerCase(), r.code);
    }
    return m;
  }

  private resolveAlergenos(raw: string, iconByLower: Map<string, string>, warnings: string[]): string[] {
    if (!raw) return [];
    const parts = raw.split(/[,;|]/).map((p) => p.trim()).filter(Boolean);
    const codes: string[] = [];
    for (const p of parts) {
      const lower = p.toLowerCase();
      let canon = iconByLower.get(lower);
      if (!canon) {
        // Alias en inglés: espacios, guiones bajos y guiones se tratan igual ("gluten free" = "gluten-free").
        const aliasKey = lower.replace(/[\s_-]+/g, '-');
        const alias = ALLERGEN_EN_ALIASES[aliasKey];
        if (alias) canon = iconByLower.get(alias);
      }
      if (canon) {
        codes.push(canon);
      } else {
        warnings.push(
          `Alérgeno/icono desconocido ignorado: "${p}". Usá el código exacto del sistema (mayúsculas o minúsculas).`,
        );
      }
    }
    return Array.from(new Set(codes));
  }

  private buildPrices(row: StructuredMenuImportRow): Array<{ currency: string; label?: string; amount: number }> {
    const prices: Array<{ currency: string; label?: string; amount: number }> = [];
    for (let i = 1; i <= 5; i++) {
      const cur = row[`moneda_${i}` as keyof StructuredMenuImportRow] as string | undefined;
      const label = row[`etiqueta_${i}` as keyof StructuredMenuImportRow] as string | undefined;
      const priceStr = row[`precio_${i}` as keyof StructuredMenuImportRow] as string | undefined;
      if (!priceStr) continue;
      if (!cur) {
        throw new BadRequestException(`Si completás precio_${i}, debés indicar moneda_${i}`);
      }
      prices.push({
        currency: cur.toUpperCase(),
        label: label || undefined,
        amount: parseAmount(priceStr),
      });
    }
    return prices;
  }

  private async rollbackMenuImport(menuId: string, tenantId: string) {
    await this.postgres.executeRaw(
      `UPDATE menu_items SET deleted_at = NOW(), updated_at = NOW()
       WHERE menu_id = $1 AND tenant_id = $2 AND deleted_at IS NULL`,
      [menuId, tenantId],
    );
    await this.postgres.executeRaw(
      `UPDATE menu_sections SET deleted_at = NOW(), updated_at = NOW()
       WHERE menu_id = $1 AND tenant_id = $2 AND deleted_at IS NULL`,
      [menuId, tenantId],
    );
    await this.postgres.executeRaw(
      `UPDATE menus SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND tenant_id = $2`,
      [menuId, tenantId],
    );
  }

  /**
   * Crea menú + secciones + productos desde filas ya normalizadas.
   * Usado por CSV e import desde foto.
   */
  async importStructuredMenu(
    tenantId: string,
    targetRestaurantId: string,
    menuMeta: { menuName: string; menuDescription?: string },
    rows: StructuredMenuImportRow[],
    extraWarnings: string[] = [],
  ): Promise<StructuredMenuImportResult> {
    const warnings = [...extraWarnings];
    if (!rows.length) {
      throw new BadRequestException('No hay productos para importar');
    }

    const restaurant = await this.postgres.queryRaw<{ id: string; name: string }>(
      `SELECT id, name FROM restaurants WHERE id = $1 AND tenant_id = $2 AND deleted_at IS NULL LIMIT 1`,
      [targetRestaurantId, tenantId],
    );
    if (!restaurant[0]) {
      throw new BadRequestException('Comercio no encontrado o no pertenece a la cuenta indicada');
    }

    const menuName = menuMeta.menuName.trim();
    if (!menuName) {
      throw new BadRequestException('El nombre del menú es obligatorio');
    }
    const menuDescription = (menuMeta.menuDescription ?? '').trim();

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]!;
      if (!String(row.nombre_seccion || '').trim()) {
        throw new BadRequestException(`Fila ${i + 1}: falta nombre de sección`);
      }
      if (!String(row.nombre_producto || '').trim()) {
        throw new BadRequestException(`Fila ${i + 1}: falta nombre de producto`);
      }
    }

    const planRow = await this.postgres.queryRaw<{ plan: string }>(
      `SELECT plan FROM tenants WHERE id = $1 AND deleted_at IS NULL LIMIT 1`,
      [tenantId],
    );
    const plan = planRow[0]?.plan || 'free';
    const menuLimit = await this.planLimits.getMenuLimit(plan);
    const productLimit = await this.planLimits.getProductLimit(plan);
    const allowHighlight = await this.planLimits.allowsProductHighlight(plan);

    const menuCount = await this.postgres.queryRaw<{ c: string }>(
      `SELECT COUNT(*)::text as c FROM menus WHERE tenant_id = $1 AND deleted_at IS NULL`,
      [tenantId],
    );
    const currentMenus = parseInt(menuCount[0]?.c || '0', 10);
    if (menuLimit !== -1 && currentMenus >= menuLimit) {
      throw new BadRequestException(
        `Límite de menús alcanzado (${menuLimit}). No se puede importar un menú nuevo.`,
      );
    }

    const productCount = await this.postgres.queryRaw<{ c: string }>(
      `SELECT COUNT(*)::text as c FROM menu_items WHERE tenant_id = $1 AND deleted_at IS NULL`,
      [tenantId],
    );
    const currentProducts = parseInt(productCount[0]?.c || '0', 10);
    if (productLimit !== -1 && currentProducts + rows.length > productLimit) {
      throw new BadRequestException(
        `Este import agregaría ${rows.length} productos y superaría el límite del plan (${productLimit}). Actualmente hay ${currentProducts}.`,
      );
    }

    const iconByLower = await this.loadIconCodesLowerMap();

    const normalizeSectionName = (raw: string) => String(raw ?? '').trim();
    const sectionNamesInOrder: string[] = [];
    const sectionSortByName = new Map<string, number>();
    for (const row of rows) {
      const name = normalizeSectionName(row.nombre_seccion);
      if (!sectionSortByName.has(name)) {
        sectionSortByName.set(name, sectionNamesInOrder.length + 1);
        sectionNamesInOrder.push(name);
      }
    }

    let menuId: string | null = null;
    try {
      const created = await this.menus.create(tenantId, {
        restaurantId: targetRestaurantId,
        name: menuName,
        description: menuDescription || undefined,
      });
      menuId = created.id;

      const sectionIdByName = new Map<string, string>();
      for (const name of sectionNamesInOrder) {
        const sort = sectionSortByName.get(name)!;
        const sec = await this.menuSections.create(tenantId, {
          menuId: menuId!,
          name,
          sort,
          isActive: true,
        });
        sectionIdByName.set(name, sec.id);
      }

      let productsCreated = 0;
      for (const row of rows) {
        const secName = normalizeSectionName(row.nombre_seccion);
        const sectionId = sectionIdByName.get(secName);
        if (!sectionId) {
          throw new BadRequestException(`Sección no resuelta: "${secName}"`);
        }

        const prices = this.buildPrices(row);
        if (prices.length === 0) {
          throw new BadRequestException(
            `Producto "${row.nombre_producto}": agregá al menos moneda_1 y precio_1 (> 0).`,
          );
        }

        const iconCodes = this.resolveAlergenos(row.alergenos || '', iconByLower, warnings);
        let highlighted = parseDestacado(row.destacado || '');
        if (highlighted && !allowHighlight) {
          warnings.push(
            `Producto "${row.nombre_producto}": destacado desactivado (el plan no permite destacados).`,
          );
          highlighted = false;
        }

        await this.menuItems.create(tenantId, {
          menuId: menuId!,
          sectionId,
          name: row.nombre_producto.trim(),
          description: (row.descripcion_producto || '').trim() || undefined,
          active: true,
          prices,
          iconCodes: iconCodes.length ? iconCodes : undefined,
          highlighted,
        });
        productsCreated += 1;
      }

      return {
        menuId: menuId!,
        sectionsCreated: sectionNamesInOrder.length,
        productsCreated,
        warnings,
      };
    } catch (e) {
      this.logger.warn(`Import estructurado falló, rollback menú ${menuId}: ${e}`);
      if (menuId) {
        try {
          await this.rollbackMenuImport(menuId, tenantId);
        } catch (rollbackErr) {
          this.logger.error(`Rollback import falló: ${rollbackErr}`);
        }
      }
      throw e;
    }
  }

  async importFromCsvBuffer(
    tenantId: string,
    targetRestaurantId: string,
    buffer: Buffer,
    menuFromForm?: { menuName: string; menuDescription?: string },
  ): Promise<StructuredMenuImportResult> {
    let records: Record<string, unknown>[];
    try {
      records = parse(buffer, {
        delimiter: detectCsvDelimiter(buffer),
        columns: true,
        skip_empty_lines: true,
        trim: true,
        bom: true,
        relax_column_count: true,
      }) as Record<string, unknown>[];
    } catch (e: any) {
      throw new BadRequestException(`CSV inválido: ${e?.message || e}`);
    }
    if (!records.length) {
      throw new BadRequestException('El CSV no tiene filas de datos');
    }

    const restaurant = await this.postgres.queryRaw<{ id: string; name: string }>(
      `SELECT id, name FROM restaurants WHERE id = $1 AND tenant_id = $2 AND deleted_at IS NULL LIMIT 1`,
      [targetRestaurantId, tenantId],
    );
    if (!restaurant[0]) {
      throw new BadRequestException('Comercio no encontrado o no pertenece a tu cuenta');
    }
    const targetNameNorm = restaurant[0].name.trim().toLowerCase();

    const rows = records.map((r) => canonRow(r));

    const formMenuName = menuFromForm?.menuName?.trim();
    const useFormMenu = Boolean(formMenuName);

    const requiredCols = useFormMenu
      ? (['nombre_seccion', 'nombre_producto'] as const)
      : (['nombre_restaurante', 'nombre_menu', 'nombre_seccion', 'nombre_producto'] as const);

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]!;
      for (const k of requiredCols) {
        if (!row[k]) {
          throw new BadRequestException(`Fila ${i + 2}: falta la columna "${k}"`);
        }
      }
    }

    let menuName: string;
    let menuDescription: string;

    if (useFormMenu) {
      menuName = formMenuName!;
      menuDescription = (menuFromForm!.menuDescription ?? '').trim();
      for (const row of rows) {
        if (row.nombre_restaurante?.trim()) {
          if (row.nombre_restaurante.trim().toLowerCase() !== targetNameNorm) {
            throw new BadRequestException(
              `nombre_restaurante "${row.nombre_restaurante}" no coincide con el comercio destino "${restaurant[0].name}". Quitá esa columna del CSV o elegí el comercio correcto en la pantalla de importación.`,
            );
          }
        }
      }
    } else {
      const menuNames = new Set(rows.map((r) => r.nombre_menu));
      if (menuNames.size !== 1) {
        throw new BadRequestException(
          'El CSV debe definir un solo menú: todas las filas deben repetir el mismo "nombre_menu", o enviá menuName en el formulario de importación.',
        );
      }
      menuName = [...menuNames][0]!;
      menuDescription = rows[0]!.descripcion_menu || '';

      for (const row of rows) {
        if (row.nombre_menu !== menuName) {
          throw new BadRequestException('Todas las filas deben tener el mismo nombre_menu');
        }
        if (row.nombre_restaurante.trim().toLowerCase() !== targetNameNorm) {
          throw new BadRequestException(
            `nombre_restaurante "${row.nombre_restaurante}" no coincide con el comercio destino "${restaurant[0].name}"`,
          );
        }
      }
    }

    return this.importStructuredMenu(
      tenantId,
      targetRestaurantId,
      { menuName, menuDescription },
      rows as StructuredMenuImportRow[],
    );
  }
  /**
   * Parseo público de solo lectura (sin login y sin escribir en la base).
   * Usa el mismo parser, la misma detección de separador (, o ;) y la misma
   * resolución de alérgenos que la importación autenticada.
   */
  async parseCsvBufferPublic(
    buffer: Buffer,
    menuFromForm?: { menuName?: string; menuDescription?: string },
  ): Promise<PublicCsvParseResult> {
    let records: Record<string, unknown>[];
    try {
      records = parse(buffer, {
        delimiter: detectCsvDelimiter(buffer),
        columns: true,
        skip_empty_lines: true,
        trim: true,
        bom: true,
        relax_column_count: true,
      }) as Record<string, unknown>[];
    } catch (e: any) {
      throw new BadRequestException(`CSV inválido: ${e?.message || e}`);
    }
    if (!records.length) {
      throw new BadRequestException('El CSV no tiene filas de datos');
    }

    const rows = records.map((r) => canonRow(r));
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]!;
      for (const k of ['nombre_seccion', 'nombre_producto'] as const) {
        if (!row[k]) {
          throw new BadRequestException(`Fila ${i + 2}: falta la columna "${k}"`);
        }
      }
    }

    const warnings: string[] = [];
    const formName = (menuFromForm?.menuName || '').trim();
    const csvNames = Array.from(new Set(rows.map((r) => (r.nombre_menu || '').trim()).filter(Boolean)));
    const menuName = formName || csvNames[0] || '';
    const menuDescription =
      (menuFromForm?.menuDescription || '').trim() || (rows[0]!.descripcion_menu || '').trim();

    const iconByLower = await this.loadIconCodesLowerMap();
    const sections: PublicCsvParseResult['sections'] = [];
    const sectionIndex = new Map<string, number>();

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]! as StructuredMenuImportRow;
      let prices: Array<{ currency: string; label?: string; amount: number }>;
      try {
        prices = this.buildPrices(row);
      } catch (e: any) {
        throw new BadRequestException(`Fila ${i + 2}: ${e?.message || e}`);
      }
      if (prices.length === 0) {
        throw new BadRequestException(
          `Fila ${i + 2}: el producto "${row.nombre_producto}" necesita al menos moneda_1 y precio_1 (> 0).`,
        );
      }
      const rowWarnings: string[] = [];
      const icons = this.resolveAlergenos(row.alergenos || '', iconByLower, rowWarnings);
      for (const w of rowWarnings) warnings.push(`Fila ${i + 2}: ${w}`);

      const sectionName = String(row.nombre_seccion || '').trim();
      if (!sectionIndex.has(sectionName)) {
        sectionIndex.set(sectionName, sections.length);
        sections.push({ name: sectionName, items: [] });
      }
      const description = (row.descripcion_producto || '').trim();
      sections[sectionIndex.get(sectionName)!]!.items.push({
        name: row.nombre_producto.trim(),
        ...(description ? { description } : {}),
        prices,
        icons,
        highlighted: parseDestacado(row.destacado || ''),
      });
    }

    return {
      delimiter: detectCsvDelimiter(buffer),
      menuName,
      menuDescription,
      sections,
      sectionsCount: sections.length,
      productsCount: rows.length,
      warnings,
    };
  }
}
