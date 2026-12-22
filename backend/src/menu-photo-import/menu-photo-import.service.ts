import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PostgresService } from '../common/database/postgres.service';
import { PlanLimitsService } from '../common/plan-limits/plan-limits.service';
import {
  MenusCsvImportService,
  StructuredMenuImportRow,
} from '../menus/menus-csv-import.service';
import { MenusService } from '../menus/menus.service';
import { ImportMenuFromPhotoDto } from './dto/import-menu-from-photo.dto';
import { OpenAiMenuVisionService } from './openai-menu-vision.service';

export type MenuPhotoImportActor = {
  id: string;
  role: string;
  tenantId?: string | null;
};

export type MenuPhotoImportQuotaDto = {
  plan: string;
  limit: number;
  used: number;
  remaining: number;
  period: 'total' | 'monthly' | 'unlimited';
  unlimited: boolean;
};

@Injectable()
export class MenuPhotoImportService {
  constructor(
    private readonly postgres: PostgresService,
    private readonly planLimits: PlanLimitsService,
    private readonly vision: OpenAiMenuVisionService,
    private readonly menusCsvImport: MenusCsvImportService,
    private readonly menus: MenusService,
  ) {}

  private getCurrentYearMonth(): string {
    const now = new Date();
    const y = now.getUTCFullYear();
    const m = String(now.getUTCMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  private async getTenantPlan(tenantId: string): Promise<string> {
    const rows = await this.postgres.queryRaw<{ plan: string }>(
      `SELECT plan FROM tenants WHERE id = $1 AND deleted_at IS NULL LIMIT 1`,
      [tenantId],
    );
    return rows[0]?.plan || 'free';
  }

  async getQuotaForActor(actor: MenuPhotoImportActor): Promise<MenuPhotoImportQuotaDto> {
    if (actor.role === 'SUPER_ADMIN') {
      return {
        plan: 'super_admin',
        limit: -1,
        used: 0,
        remaining: -1,
        period: 'unlimited',
        unlimited: true,
      };
    }

    const tenantId = actor.tenantId;
    if (!tenantId) {
      throw new ForbiddenException('Tu usuario no tiene una cuenta asociada.');
    }

    const rawPlan = await this.getTenantPlan(tenantId);
    const effective = await this.planLimits.getEffectiveRow(rawPlan);
    const limit = effective.menuPhotoImportLimit;

    if (limit === -1) {
      return {
        plan: effective.key,
        limit: -1,
        used: 0,
        remaining: -1,
        period: 'unlimited',
        unlimited: true,
      };
    }

    const period: 'total' | 'monthly' = effective.key === 'free' ? 'total' : 'monthly';
    let used = 0;
    if (period === 'total') {
      const rows = await this.postgres.queryRaw<{ c: number }>(
        `SELECT COUNT(*)::int AS c FROM menu_photo_import_usage WHERE tenant_id = $1`,
        [tenantId],
      );
      used = Number(rows[0]?.c || 0);
    } else {
      const ym = this.getCurrentYearMonth();
      const rows = await this.postgres.queryRaw<{ c: number }>(
        `SELECT COUNT(*)::int AS c FROM menu_photo_import_usage WHERE tenant_id = $1 AND year_month = $2`,
        [tenantId, ym],
      );
      used = Number(rows[0]?.c || 0);
    }

    const safeLimit = Math.max(0, limit);
    return {
      plan: effective.key,
      limit: safeLimit,
      used,
      remaining: Math.max(0, safeLimit - used),
      period,
      unlimited: false,
    };
  }

  private async assertCanPreview(actor: MenuPhotoImportActor): Promise<MenuPhotoImportQuotaDto> {
    const quota = await this.getQuotaForActor(actor);
    if (quota.unlimited) return quota;

    if (quota.limit <= 0) {
      throw new ForbiddenException(
        'La creación de menú desde foto con IA no está habilitada en tu plan actual. Actualizá a Starter o Pro para usarla.',
      );
    }

    if (quota.used >= quota.limit) {
      if (quota.period === 'total') {
        throw new ForbiddenException(
          `Ya usaste tu cupo gratuito de creación de menú desde foto con IA (${quota.used}/${quota.limit}). Actualizá tu plan a Starter o Pro para seguir creando menús desde fotos.`,
        );
      }
      throw new ForbiddenException(
        `Alcanzaste el límite mensual de creación de menú desde foto con IA de tu plan (${quota.used}/${quota.limit} este mes). Podés actualizar tu plan o esperar al próximo mes.`,
      );
    }

    return quota;
  }

  private async recordPreviewUsage(
    actor: MenuPhotoImportActor,
    photoCount: number,
    model?: string | null,
  ): Promise<void> {
    if (actor.role === 'SUPER_ADMIN' || !actor.tenantId) return;
    await this.postgres.executeRaw(
      `INSERT INTO menu_photo_import_usage (id, tenant_id, user_id, year_month, photo_count, model, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [
        randomUUID(),
        actor.tenantId,
        actor.id,
        this.getCurrentYearMonth(),
        Math.max(1, photoCount),
        model || null,
      ],
    );
  }

  async previewFromImages(
    files: Express.Multer.File[],
    currency: string,
    actor: MenuPhotoImportActor,
    model?: string | null,
  ) {
    await this.assertCanPreview(actor);

    const effectiveModel = actor.role === 'SUPER_ADMIN' ? model : undefined;

    const preview = await this.vision.analyzeMenuImages(
      files.map((f) => ({
        buffer: f.buffer,
        mimetype: f.mimetype,
        originalname: f.originalname,
      })),
      currency,
      effectiveModel,
    );

    await this.recordPreviewUsage(actor, files.length, effectiveModel || 'default');
    const quota = await this.getQuotaForActor(actor);

    return {
      ...preview,
      quota,
    };
  }

  async importFromPreview(dto: ImportMenuFromPhotoDto, actor: MenuPhotoImportActor) {
    const isSuperAdmin = actor.role === 'SUPER_ADMIN';
    const effectiveTenantId = isSuperAdmin
      ? (dto.tenantId || actor.tenantId || '').trim()
      : (actor.tenantId || '').trim();

    if (!effectiveTenantId) {
      throw new ForbiddenException('No se pudo determinar la cuenta destino.');
    }

    const owned = await this.postgres.queryRaw<{ id: string }>(
      `SELECT id FROM restaurants WHERE id = $1 AND tenant_id = $2 AND deleted_at IS NULL LIMIT 1`,
      [dto.restaurantId, effectiveTenantId],
    );
    if (!owned.length) {
      throw new ForbiddenException('El comercio seleccionado no pertenece a tu cuenta.');
    }

    const currency = dto.currency.trim().toUpperCase();
    if (!currency) {
      throw new BadRequestException('currency es requerido');
    }
    if (!dto.preview?.sections?.length) {
      throw new BadRequestException('El preview no tiene secciones');
    }

    const rows: StructuredMenuImportRow[] = [];
    for (const section of dto.preview.sections) {
      const sectionName = section.name.trim();
      if (!sectionName) continue;
      for (const item of section.items) {
        const name = item.name.trim();
        if (!name) continue;
        const prices = (item.prices || []).filter((p) => Number(p.amount) > 0);
        if (!prices.length) {
          throw new BadRequestException(`Producto "${name}" necesita al menos un precio > 0`);
        }
        const row: StructuredMenuImportRow = {
          nombre_seccion: sectionName,
          nombre_producto: name,
          descripcion_producto: (item.description || '').trim() || undefined,
        };
        prices.slice(0, 5).forEach((p, idx) => {
          const i = idx + 1;
          (row as any)[`moneda_${i}`] = (p.currency || currency).trim().toUpperCase() || currency;
          (row as any)[`precio_${i}`] = String(p.amount);
          const label = (p.label || '').trim();
          if (label) (row as any)[`etiqueta_${i}`] = label;
        });
        rows.push(row);
      }
    }

    if (!rows.length) {
      throw new BadRequestException('No hay productos válidos en el preview');
    }

    const result = await this.menusCsvImport.importStructuredMenu(
      effectiveTenantId,
      dto.restaurantId,
      {
        menuName: dto.menuName,
        menuDescription: dto.menuDescription,
      },
      rows,
      Array.isArray(dto.preview.warnings) ? dto.preview.warnings : [],
    );

    // Publicar para que la carta pública muestre los productos al instante
    try {
      await this.menus.publish(result.menuId, effectiveTenantId);
    } catch {
      result.warnings.push(
        'El menú se creó pero no se pudo publicar automáticamente. Publicálo desde Menús.',
      );
    }

    return result;
  }
}
