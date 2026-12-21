import {
  BadRequestException,
  GoneException,
  Injectable,
  Logger,
  NotFoundException,
  PayloadTooLargeException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../common/database/prisma.service';
import { PostgresService } from '../common/database/postgres.service';
import { MinioService } from '../common/minio/minio.service';
import { I18nService } from '../common/i18n/i18n.service';
import { PlanLimitsService } from '../common/plan-limits/plan-limits.service';
import {
  contentLocaleFromCountryOrAddress,
  normalizeMenuContentLocale,
} from '../common/i18n/country-content-locale';
import {
  GUEST_DRAFT_MAX_FILE_BYTES,
  GUEST_DRAFT_MAX_MEDIA_BYTES,
  GUEST_DRAFT_MAX_PAYLOAD_BYTES,
  GUEST_DRAFT_PRO_TEMPLATE_IDS,
  GUEST_DRAFT_TEMPLATE_IDS,
  GUEST_DRAFT_TTL_MS,
} from './guest-drafts.constants';

type GuestDraftRow = {
  id: string;
  tokenHash: string;
  templateId: string;
  payload: Prisma.JsonValue;
  expiresAt: Date;
  adoptedAt: Date | null;
  adoptedUserId: string | null;
  mediaBytes: number;
  createdAt: Date;
  updatedAt: Date;
};

export type GuestDraftPublicView = {
  id: string;
  templateId: string;
  payload: Prisma.JsonValue;
  expiresAt: Date;
  mediaBytes: number;
  createdAt: Date;
  updatedAt: Date;
};

export type GuestDraftAdoptResult = {
  restaurantId: string;
  templateId: string;
  requiresProUpgrade: boolean;
};

type TxClient = {
  queryRaw: <R = any>(text: string, params?: any[]) => Promise<R[]>;
  executeRaw: (text: string, params?: any[]) => Promise<void>;
};

const MAX_SECTIONS = 50;
const MAX_ITEMS_PER_SECTION = 200;
const MAX_PRICES_PER_ITEM = 10;
const MAX_PHOTOS_PER_ITEM = 6;

const IMAGE_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

@Injectable()
export class GuestDraftsService {
  private readonly logger = new Logger(GuestDraftsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly postgres: PostgresService,
    private readonly minio: MinioService,
    private readonly i18n: I18nService,
    private readonly planLimits: PlanLimitsService,
  ) {}

  // ========================================
  // Helpers de token
  // ========================================

  static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
  }

  private static safeEqualHex(a: string, b: string): boolean {
    const ba = Buffer.from(a || '', 'utf8');
    const bb = Buffer.from(b || '', 'utf8');
    if (ba.length !== bb.length) return false;
    return crypto.timingSafeEqual(ba, bb);
  }

  private assertTemplateId(templateId: string): void {
    if (!(GUEST_DRAFT_TEMPLATE_IDS as readonly string[]).includes(templateId)) {
      throw new BadRequestException('templateId inválido');
    }
  }

  private assertPayloadSize(payload: unknown): void {
    const size = Buffer.byteLength(JSON.stringify(payload ?? {}), 'utf8');
    if (size > GUEST_DRAFT_MAX_PAYLOAD_BYTES) {
      throw new PayloadTooLargeException(
        `El borrador es demasiado grande (máx. ${Math.round(GUEST_DRAFT_MAX_PAYLOAD_BYTES / 1024)} KB).`,
      );
    }
  }

  private toPublicView(d: GuestDraftRow): GuestDraftPublicView {
    return {
      id: d.id,
      templateId: d.templateId,
      payload: d.payload,
      expiresAt: d.expiresAt,
      mediaBytes: d.mediaBytes,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    };
  }

  /**
   * Carga el borrador y valida token (plano o ya hasheado), vigencia y que no esté adoptado.
   * Se responde 404 tanto si no existe como si el token no coincide para no filtrar ids válidos.
   */
  private async loadAuthorized(
    id: string,
    credential: { plainToken?: string; tokenHash?: string },
  ): Promise<GuestDraftRow> {
    const hash = credential.tokenHash ?? (credential.plainToken ? GuestDraftsService.hashToken(credential.plainToken) : '');
    if (!id || !hash) {
      throw new UnauthorizedException('Falta el token del borrador');
    }
    const draft = (await this.prisma.guestDraft.findUnique({ where: { id } })) as GuestDraftRow | null;
    if (!draft || !GuestDraftsService.safeEqualHex(draft.tokenHash, hash)) {
      throw new NotFoundException('Borrador no encontrado');
    }
    if (draft.adoptedAt) {
      throw new GoneException('Este borrador ya fue asociado a una cuenta');
    }
    if (draft.expiresAt.getTime() <= Date.now()) {
      throw new GoneException('El borrador expiró');
    }
    return draft;
  }

  /** Valida id + token plano (usado por el registro). Lanza excepción si es inválido. */
  async assertValidDraft(id: string, plainToken: string): Promise<GuestDraftPublicView> {
    const draft = await this.loadAuthorized(id, { plainToken });
    return this.toPublicView(draft);
  }

  // ========================================
  // CRUD público
  // ========================================

  async create(templateId: string, payload: Record<string, any>) {
    this.assertTemplateId(templateId);
    this.assertPayloadSize(payload);

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + GUEST_DRAFT_TTL_MS);

    const draft = await this.prisma.guestDraft.create({
      data: {
        tokenHash: GuestDraftsService.hashToken(token),
        templateId,
        payload: payload as Prisma.InputJsonValue,
        expiresAt,
      },
    });

    return {
      id: draft.id,
      token, // solo se devuelve una vez
      expiresAt: draft.expiresAt,
      templateId: draft.templateId,
      payload: draft.payload,
    };
  }

  async get(id: string, plainToken: string | undefined): Promise<GuestDraftPublicView> {
    const draft = await this.loadAuthorized(id, { plainToken });
    return this.toPublicView(draft);
  }

  async update(
    id: string,
    plainToken: string | undefined,
    data: { payload: Record<string, any>; replace?: boolean; templateId?: string },
  ): Promise<GuestDraftPublicView> {
    const draft = await this.loadAuthorized(id, { plainToken });

    if (data.templateId !== undefined) this.assertTemplateId(data.templateId);

    const current =
      draft.payload && typeof draft.payload === 'object' && !Array.isArray(draft.payload)
        ? (draft.payload as Record<string, any>)
        : {};
    const next = data.replace === true ? data.payload : { ...current, ...data.payload };
    this.assertPayloadSize(next);

    // updateMany con adoptedAt null evita pisar un borrador adoptado entre la carga y el guardado.
    const res = await this.prisma.guestDraft.updateMany({
      where: { id, adoptedAt: null, expiresAt: { gt: new Date() } },
      data: {
        payload: next as Prisma.InputJsonValue,
        ...(data.templateId ? { templateId: data.templateId } : {}),
        updatedAt: new Date(),
      },
    });
    if (res.count === 0) {
      throw new GoneException('El borrador ya no está disponible');
    }
    const fresh = (await this.prisma.guestDraft.findUnique({ where: { id } })) as GuestDraftRow;
    return this.toPublicView(fresh);
  }

  async uploadMedia(
    id: string,
    plainToken: string | undefined,
    file: Express.Multer.File | undefined,
  ): Promise<{ url: string }> {
    const draft = await this.loadAuthorized(id, { plainToken });

    if (!file || !file.buffer?.length) {
      throw new BadRequestException('Falta el archivo (campo "file")');
    }
    const size = file.size ?? file.buffer.length;
    if (size > GUEST_DRAFT_MAX_FILE_BYTES) {
      throw new PayloadTooLargeException(
        `La imagen supera el máximo de ${Math.round(GUEST_DRAFT_MAX_FILE_BYTES / (1024 * 1024))} MB.`,
      );
    }
    const ext = this.detectImageExtension(file);
    if (!ext) {
      throw new BadRequestException('Formato de imagen no permitido (JPG, PNG, WebP o GIF).');
    }

    // Reserva atómica de cuota para evitar superar el tope con subidas concurrentes.
    const reserved = await this.prisma.guestDraft.updateMany({
      where: {
        id,
        adoptedAt: null,
        expiresAt: { gt: new Date() },
        mediaBytes: { lte: GUEST_DRAFT_MAX_MEDIA_BYTES - size },
      },
      data: { mediaBytes: { increment: size } },
    });
    if (reserved.count === 0) {
      throw new PayloadTooLargeException(
        `Superaste el límite de ${Math.round(GUEST_DRAFT_MAX_MEDIA_BYTES / (1024 * 1024))} MB de imágenes para este borrador.`,
      );
    }

    try {
      const uploaded = await this.minio.uploadBuffer(file.buffer, {
        folder: `guest/${draft.id}`,
        filename: `${crypto.randomBytes(6).toString('hex')}${ext}`,
        contentType: this.mimeFromExtension(ext),
      });
      return { url: uploaded.url };
    } catch (err) {
      // Revertir la reserva si falló la subida.
      await this.prisma.guestDraft
        .updateMany({ where: { id }, data: { mediaBytes: { decrement: size } } })
        .catch(() => undefined);
      this.logger.error(`Error subiendo media de borrador ${id}: ${err}`);
      throw new BadRequestException('No se pudo subir la imagen. Intentá nuevamente.');
    }
  }

  private mimeFromExtension(ext: string): string {
    switch (ext) {
      case '.png':
        return 'image/png';
      case '.webp':
        return 'image/webp';
      case '.gif':
        return 'image/gif';
      default:
        return 'image/jpeg';
    }
  }

  /** Verifica mimetype declarado y firma (magic bytes). Devuelve extensión segura o null. */
  private detectImageExtension(file: Express.Multer.File): string | null {
    const declared = IMAGE_MIME_TO_EXT[(file.mimetype || '').toLowerCase()];
    if (!declared) return null;
    const b = file.buffer;
    if (b.length < 12) return null;
    const isJpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    const isGif = b.slice(0, 4).toString('ascii') === 'GIF8';
    const isWebp = b.slice(0, 4).toString('ascii') === 'RIFF' && b.slice(8, 12).toString('ascii') === 'WEBP';
    if (isJpeg) return '.jpg';
    if (isPng) return '.png';
    if (isGif) return '.gif';
    if (isWebp) return '.webp';
    return null;
  }

  // ========================================
  // Adopción
  // ========================================

  /** Adopta con el token en claro (API pública del servicio). */
  async adoptForUser(
    userId: string,
    tenantId: string,
    draftId: string,
    plainToken: string,
  ): Promise<GuestDraftAdoptResult> {
    const draft = await this.loadAuthorized(draftId, { plainToken });
    return this.adopt(userId, tenantId, draft);
  }

  /**
   * Adopta usando el hash guardado en `users.pending_guest_draft_token_hash`
   * (flujo registro → verificación de email, donde ya no existe el token en claro).
   */
  async adoptPendingForUser(
    userId: string,
    tenantId: string,
    draftId: string,
    tokenHash: string,
  ): Promise<GuestDraftAdoptResult> {
    const draft = await this.loadAuthorized(draftId, { tokenHash });
    return this.adopt(userId, tenantId, draft);
  }

  private async adopt(userId: string, tenantId: string, draft: GuestDraftRow): Promise<GuestDraftAdoptResult> {
    if (!userId || !tenantId) {
      throw new BadRequestException('Usuario o tenant inválido para adoptar el borrador');
    }
    this.assertTemplateId(draft.templateId);

    const payload = this.asObject(draft.payload);
    const restaurantIn = this.asObject(payload.restaurant);
    const menusIn = Array.isArray(payload.menus) ? payload.menus : [];
    const menuIn = this.asObject(menusIn[0]);

    const tenantRows = await this.postgres.queryRaw<{ plan: string | null }>(
      `SELECT plan FROM tenants WHERE id = $1 AND deleted_at IS NULL LIMIT 1`,
      [tenantId],
    );
    if (!tenantRows[0]) {
      throw new NotFoundException('Tenant no encontrado');
    }
    const plan = tenantRows[0].plan || 'free';
    let productLimit = -1;
    try {
      productLimit = await this.planLimits.getProductLimit(plan);
    } catch {
      productLimit = -1;
    }

    const restaurantId = this.newId();
    const menuId = this.newId();
    const sourceLocale = this.resolveSourceLocale(restaurantIn, payload);

    const translationJobs: Array<{ type: string; id: string; fields: Record<string, string> }> = [];

    await this.postgres.withTransaction(async (tx) => {
      // 1) Reclamar el borrador de forma atómica (evita doble adopción concurrente).
      const claimed = await tx.queryRaw<{ id: string }>(
        `UPDATE guest_drafts
         SET adopted_at = (NOW() AT TIME ZONE 'UTC'),
             adopted_user_id = $2,
             updated_at = (NOW() AT TIME ZONE 'UTC')
         WHERE id = $1 AND adopted_at IS NULL
         RETURNING id`,
        [draft.id, userId],
      );
      if (!claimed[0]) {
        throw new GoneException('Este borrador ya fue asociado a una cuenta');
      }

      // 2) Comercio (sin validar plantilla Pro contra el plan: se permite guardar y luego pedir upgrade).
      const name = this.str(restaurantIn.name, 120) || 'Mi comercio';
      const slug = await this.allocateUniqueSlug(tx, name);
      const description = this.str(restaurantIn.description, 2000) || null;
      const address = this.buildAddress(restaurantIn);
      const phone = this.buildPhone(restaurantIn);
      const templateConfig = this.buildTemplateConfig(payload, restaurantIn, plan);
      const additionalCurrencies = Array.isArray(restaurantIn.additionalCurrencies)
        ? restaurantIn.additionalCurrencies
            .map((c: unknown) => this.str(c, 8).toUpperCase())
            .filter(Boolean)
            .slice(0, 10)
        : [];

      await tx.executeRaw(
        `INSERT INTO restaurants (
          id, tenant_id, name, slug, description, timezone, template,
          address, phone, email, website, is_active,
          default_currency, additional_currencies, primary_color, secondary_color,
          template_config, logo_url, cover_url,
          created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, true,
          $12, $13::jsonb, $14, $15,
          $16::jsonb, $17, $18,
          NOW(), NOW()
        )`,
        [
          restaurantId,
          tenantId,
          name,
          slug,
          description,
          this.str(restaurantIn.timezone, 64) || 'UTC',
          draft.templateId,
          address,
          phone,
          this.str(restaurantIn.email, 200) || null,
          this.safeWebsite(restaurantIn.website),
          (this.str(restaurantIn.defaultCurrency, 8) || 'USD').toUpperCase(),
          JSON.stringify(additionalCurrencies),
          this.safeColor(restaurantIn.primaryColor, '#007bff'),
          this.safeColor(restaurantIn.secondaryColor, '#0056b3'),
          JSON.stringify(templateConfig),
          this.safeUrl(restaurantIn.logoUrl),
          this.safeUrl(restaurantIn.coverUrl),
        ],
      );
      translationJobs.push({
        type: 'restaurant',
        id: restaurantId,
        fields: description ? { name, description } : { name },
      });

      // 3) Menú
      const menuName = this.str(menuIn.name, 120) || 'Carta';
      const menuDescription = this.str(menuIn.description, 2000) || null;
      const menuSlug = this.generateSlug(menuName) || 'carta';
      const sortRows = await tx.queryRaw<{ max_sort: number }>(
        `SELECT COALESCE(MAX(sort), -1) AS max_sort FROM menus WHERE tenant_id = $1 AND deleted_at IS NULL`,
        [tenantId],
      );
      const menuSort = Number(sortRows[0]?.max_sort ?? -1) + 1;

      await tx.executeRaw(
        `INSERT INTO menus (
          id, tenant_id, restaurant_id, name, slug, description,
          status, sort, is_active, source_locale, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, 'DRAFT', $7, true, $8, NOW(), NOW())`,
        [menuId, tenantId, restaurantId, menuName, menuSlug, menuDescription, menuSort, sourceLocale],
      );
      translationJobs.push({
        type: 'menu',
        id: menuId,
        fields: menuDescription ? { name: menuName, description: menuDescription } : { name: menuName },
      });

      // 4) Secciones + productos
      const sectionsIn: any[] = Array.isArray(menuIn.sections) ? menuIn.sections.slice(0, MAX_SECTIONS) : [];

      // Resolver iconos en una sola consulta
      const allIconCodes = new Set<string>();
      for (const s of sectionsIn) {
        const items = Array.isArray(this.asObject(s).items) ? this.asObject(s).items : [];
        for (const it of items.slice(0, MAX_ITEMS_PER_SECTION)) {
          for (const code of this.iconCodesOf(this.asObject(it))) allIconCodes.add(code);
        }
      }
      const iconIdByCode = new Map<string, string>();
      if (allIconCodes.size > 0) {
        const iconRows = await tx.queryRaw<{ id: string; code: string }>(
          `SELECT id, code FROM icons WHERE code = ANY($1::text[]) AND is_active = true`,
          [Array.from(allIconCodes)],
        );
        for (const r of iconRows) iconIdByCode.set(r.code, r.id);
      }

      let activeItemsCount = 0;
      let sectionSort = 0;

      for (const sRaw of sectionsIn) {
        const s = this.asObject(sRaw);
        const sectionName = this.str(s.name, 120) || 'Sección';
        const sectionId = this.newId();
        const explicitSort = this.int(s.sort);
        await tx.executeRaw(
          `INSERT INTO menu_sections (id, tenant_id, menu_id, name, sort, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
          [
            sectionId,
            tenantId,
            menuId,
            sectionName,
            explicitSort ?? sectionSort,
            this.bool(s.active ?? s.isActive, true),
          ],
        );
        sectionSort++;
        translationJobs.push({ type: 'menu_section', id: sectionId, fields: { name: sectionName } });

        const itemsIn: any[] = Array.isArray(s.items) ? s.items.slice(0, MAX_ITEMS_PER_SECTION) : [];
        let itemSort = 0;
        for (const iRaw of itemsIn) {
          const it = this.asObject(iRaw);
          const itemName = this.str(it.name, 160);
          if (!itemName) continue;
          const itemDescription = this.str(it.description, 2000) || null;
          const itemId = this.newId();

          let active = this.bool(it.active, true);
          if (active) {
            // No superar el límite de productos activos del plan: el excedente queda inactivo.
            if (productLimit !== -1 && activeItemsCount >= productLimit) active = false;
            else activeItemsCount++;
          }

          await tx.executeRaw(
            `INSERT INTO menu_items (
              id, tenant_id, menu_id, section_id, name, description, sort, active, extra,
              created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, NOW(), NOW())`,
            [
              itemId,
              tenantId,
              menuId,
              sectionId,
              itemName,
              itemDescription,
              this.int(it.sort) ?? itemSort,
              active,
              JSON.stringify({ highlighted: it.highlighted === true }),
            ],
          );
          itemSort++;
          translationJobs.push({
            type: 'menu_item',
            id: itemId,
            fields: itemDescription ? { name: itemName, description: itemDescription } : { name: itemName },
          });

          await this.insertItemPrices(tx, tenantId, itemId, it, restaurantIn);
          await this.insertItemIcons(tx, itemId, this.iconCodesOf(it), iconIdByCode);
          await this.insertItemPhotos(tx, tenantId, itemId, it);
        }
      }
    });

    // Traducciones base (best-effort, fuera de la transacción: I18nService usa su propia conexión).
    for (const job of translationJobs) {
      try {
        const sourceForJob = sourceLocale;
        await this.i18n.saveTranslations(tenantId, job.type, job.id, job.fields, sourceForJob, {
          sourceLocale: sourceForJob,
        });
      } catch (e) {
        this.logger.warn(`No se pudo guardar traducción base ${job.type}:${job.id}: ${e}`);
      }
    }

    const requiresProUpgrade = await this.templateRequiresPro(plan, draft.templateId);
    this.logger.log(
      `Borrador ${draft.id} adoptado por usuario ${userId}: restaurante ${restaurantId}, plantilla ${draft.templateId}, requiresProUpgrade=${requiresProUpgrade}`,
    );

    return { restaurantId, templateId: draft.templateId, requiresProUpgrade };
  }

  private async templateRequiresPro(plan: string, templateId: string): Promise<boolean> {
    try {
      const row = await this.planLimits.getEffectiveRow(plan);
      return !this.planLimits.allowedTemplateIds(row).has(templateId);
    } catch (e) {
      this.logger.warn(`No se pudo consultar plan para plantilla ${templateId}: ${e}`);
      const p = (plan || 'free').toLowerCase();
      const isPaidPro = p === 'pro' || p === 'pro_team' || p === 'proteam' || p === 'premium';
      return !isPaidPro && GUEST_DRAFT_PRO_TEMPLATE_IDS.includes(templateId);
    }
  }

  private async insertItemPrices(
    tx: TxClient,
    tenantId: string,
    itemId: string,
    item: Record<string, any>,
    restaurantIn: Record<string, any>,
  ): Promise<void> {
    const defaultCurrency = (this.str(restaurantIn.defaultCurrency, 8) || 'USD').toUpperCase();
    let pricesIn: any[] = Array.isArray(item.prices) ? item.prices : [];
    if (pricesIn.length === 0 && item.price !== undefined && item.price !== null && item.price !== '') {
      pricesIn = [{ amount: item.price, currency: item.currency }];
    }
    const seen = new Set<string>();
    for (const pRaw of pricesIn.slice(0, MAX_PRICES_PER_ITEM)) {
      const p = this.asObject(pRaw);
      const amount = this.amount(p.amount ?? p.value ?? p.price);
      if (amount === null) continue;
      const currency = (this.str(p.currency, 8) || defaultCurrency).toUpperCase();
      const label = this.str(p.label, 60) || null;
      const key = `${currency}|${label ?? ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      await tx.executeRaw(
        `INSERT INTO item_prices (id, tenant_id, item_id, currency, label, amount, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
        [this.newId(), tenantId, itemId, currency, label, amount],
      );
    }
  }

  private async insertItemIcons(
    tx: TxClient,
    itemId: string,
    codes: string[],
    iconIdByCode: Map<string, string>,
  ): Promise<void> {
    for (const code of codes) {
      const iconId = iconIdByCode.get(code);
      if (!iconId) continue;
      await tx.executeRaw(
        `INSERT INTO item_icons (id, item_id, icon_id, created_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (item_id, icon_id) DO NOTHING`,
        [this.newId(), itemId, iconId],
      );
    }
  }

  private async insertItemPhotos(
    tx: TxClient,
    tenantId: string,
    itemId: string,
    item: Record<string, any>,
  ): Promise<void> {
    const rawPhotos: any[] = Array.isArray(item.photos) ? item.photos : [];
    const urls: string[] = [];
    for (const p of rawPhotos) {
      const candidate = typeof p === 'string' ? p : this.asObject(p).url;
      const url = this.safeUrl(candidate);
      if (url && !urls.includes(url)) urls.push(url);
      if (urls.length >= MAX_PHOTOS_PER_ITEM) break;
    }
    for (const url of urls) {
      const filename = this.filenameFromUrl(url);
      await tx.executeRaw(
        `INSERT INTO media_assets (
          id, tenant_id, item_id, url, kind, filename, mime_type, size, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, 'image', $5, $6, 0, NOW(), NOW())`,
        [this.newId(), tenantId, itemId, url, filename, this.mimeFromExtension(this.extOf(filename))],
      );
    }
  }

  // ========================================
  // Purga (usado por el job)
  // ========================================

  /** Elimina borradores vencidos no adoptados y sus objetos en MinIO. Devuelve cuántos se purgaron. */
  async purgeExpired(batchSize = 200): Promise<number> {
    const expired = await this.prisma.guestDraft.findMany({
      where: { expiresAt: { lt: new Date() }, adoptedAt: null },
      select: { id: true },
      take: batchSize,
    });
    let purged = 0;
    for (const { id } of expired) {
      try {
        await this.deleteMediaFolder(id);
        await this.prisma.guestDraft.deleteMany({ where: { id, adoptedAt: null } });
        purged++;
      } catch (e) {
        // Si falla MinIO se conserva la fila para reintentar en la próxima corrida.
        this.logger.warn(`No se pudo purgar borrador ${id}: ${e}`);
      }
    }
    return purged;
  }

  private async deleteMediaFolder(draftId: string): Promise<void> {
    const prefix = `guest/${draftId}/`;
    const keys: string[] = [];
    for await (const key of this.minio.listAllObjects(prefix)) keys.push(key);
    for (const key of keys) {
      await this.minio.deleteFile(key);
    }
  }

  // ========================================
  // Utilidades de normalización del payload
  // ========================================

  private newId(): string {
    return `clx${Date.now()}${crypto.randomBytes(6).toString('hex')}`;
  }

  private asObject(v: unknown): Record<string, any> {
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : {};
  }

  private str(v: unknown, max: number): string {
    if (typeof v !== 'string' && typeof v !== 'number') return '';
    return String(v).trim().slice(0, max);
  }

  private int(v: unknown): number | null {
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
    return Number.isFinite(n) ? Math.trunc(n) : null;
  }

  private bool(v: unknown, fallback: boolean): boolean {
    if (v === undefined || v === null) return fallback;
    if (typeof v === 'boolean') return v;
    if (v === 'true' || v === 1 || v === '1') return true;
    if (v === 'false' || v === 0 || v === '0') return false;
    return fallback;
  }

  private amount(v: unknown): number | null {
    const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(',', '.')) : NaN;
    if (!Number.isFinite(n) || n < 0 || n > 99999999.99) return null;
    return Math.round(n * 100) / 100;
  }

  private iconCodesOf(item: Record<string, any>): string[] {
    const raw = Array.isArray(item.icons) ? item.icons : Array.isArray(item.iconCodes) ? item.iconCodes : [];
    const out: string[] = [];
    for (const c of raw) {
      const code = typeof c === 'string' ? c : this.asObject(c).code;
      const s = this.str(code, 64);
      if (s && !out.includes(s)) out.push(s);
    }
    return out.slice(0, 20);
  }

  private safeUrl(v: unknown): string | null {
    const s = this.str(v, 2048);
    if (!s) return null;
    try {
      const u = new URL(s);
      return u.protocol === 'http:' || u.protocol === 'https:' ? s : null;
    } catch {
      return null;
    }
  }

  private safeWebsite(v: unknown): string | null {
    return this.safeUrl(v);
  }

  private safeColor(v: unknown, fallback: string): string {
    const s = this.str(v, 32);
    return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
  }

  private filenameFromUrl(url: string): string {
    try {
      const last = new URL(url).pathname.split('/').filter(Boolean).pop() || 'image';
      return decodeURIComponent(last).slice(0, 200);
    } catch {
      return 'image';
    }
  }

  private extOf(filename: string): string {
    const m = /\.[a-zA-Z0-9]+$/.exec(filename);
    return m ? m[0].toLowerCase() : '.jpg';
  }

  private buildAddress(r: Record<string, any>): string | null {
    const direct = this.str(r.address, 300);
    if (direct) return direct;
    const parts = [r.street, r.city, r.state, r.postalCode, r.country].map((p) => this.str(p, 100)).filter(Boolean);
    return parts.length ? parts.join(', ') : null;
  }

  private buildPhone(r: Record<string, any>): string | null {
    const phone = this.str(r.phone, 60);
    const whatsapp = this.str(r.whatsapp, 60);
    if (phone && whatsapp) return `${phone} | WhatsApp: ${whatsapp}`;
    if (whatsapp) return `WhatsApp: ${whatsapp}`;
    return phone || null;
  }

  private buildTemplateConfig(
    payload: Record<string, any>,
    restaurantIn: Record<string, any>,
    plan: string,
  ): Record<string, unknown> {
    const merged: Record<string, unknown> = {
      ...this.asObject(payload.templateConfig),
      ...this.asObject(restaurantIn.templateConfig),
    };
    // Igual que RestaurantsService.update: flags de traducción solo en planes Pro+.
    const p = (plan || 'free').toLowerCase().replace(/\s+/g, '_');
    const allowsTranslationFlags = p === 'pro' || p === 'pro_team' || p === 'proteam' || p === 'premium';
    if (!allowsTranslationFlags) delete merged.showTranslationFlags;
    return merged;
  }

  private resolveSourceLocale(restaurantIn: Record<string, any>, payload: Record<string, any>): string {
    const fromAddress = contentLocaleFromCountryOrAddress({
      country: this.str(restaurantIn.country, 100) || null,
      address: this.buildAddress(restaurantIn),
    });
    const fromPayload = normalizeMenuContentLocale(this.str(payload.sourceLocale ?? restaurantIn.sourceLocale, 16));
    return fromAddress || fromPayload || 'es-ES';
  }

  private generateSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private async allocateUniqueSlug(tx: TxClient, name: string): Promise<string> {
    const base = this.generateSlug(name) || 'comercio';
    let slug = base;
    let counter = 1;
    // Slug público único entre comercios no eliminados.
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const rows = await tx.queryRaw<{ one: number }>(
        `SELECT 1 AS one FROM restaurants WHERE slug = $1 AND deleted_at IS NULL LIMIT 1`,
        [slug],
      );
      if (rows.length === 0) return slug;
      slug = `${base}-${counter++}`;
    }
  }
}
