import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { createHash } from 'crypto';
import { randomUUID } from 'crypto';
import { PostgresService } from '../common/database/postgres.service';

const DEVICE_ID = /^[A-Za-z0-9-]{8,80}$/;
const DEDUPE_WINDOW = '8 seconds';
const RATE_LIMIT_PER_MINUTE = 300;

export type RecordAccessInput = {
  menuId?: string;
  restaurantId?: string;
  deviceId: string;
  qr?: boolean;
  qrCodeId?: string;
  ip?: string;
  userAgent?: string;
  referer?: string;
};

@Injectable()
export class TrackingService {
  private readonly logger = new Logger(TrackingService.name);

  constructor(private readonly postgres: PostgresService) {}

  /**
   * Un acceso por apertura. El mismo dispositivo no suma un duplicado técnico
   * de unos segundos; dos dispositivos distintos sí, aunque compartan IP.
   */
  async recordAccess(input: RecordAccessInput): Promise<void> {
    const deviceId = input.deviceId?.trim() ?? '';
    if (!DEVICE_ID.test(deviceId)) {
      throw new BadRequestException('Identificador de dispositivo inválido');
    }
    if (!input.menuId && !input.restaurantId) {
      throw new BadRequestException('Falta el comercio o el menú');
    }

    try {
      const target = await this.resolveTarget(input.menuId, input.restaurantId);
      if (!target) return;

      const ipHash = this.hashIp(input.ip);
      if (ipHash && (await this.isRateLimited(ipHash))) return;

      const duplicate = await this.postgres.queryRaw<{ id: string }>(
        `SELECT id FROM menu_views
         WHERE device_id = $1
           AND menu_id IS NOT DISTINCT FROM $2::text
           AND restaurant_id IS NOT DISTINCT FROM $3::text
           AND viewed_at > NOW() - INTERVAL '${DEDUPE_WINDOW}'
         LIMIT 1`,
        [deviceId, target.menuId, target.restaurantId],
      );
      if (duplicate.length > 0) return;

      await this.postgres.executeRaw(
        `INSERT INTO menu_views (
           id, menu_id, restaurant_id, tenant_id, device_id, ip_address, user_agent, referer, viewed_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
        [
          randomUUID(),
          target.menuId,
          target.restaurantId,
          target.tenantId,
          deviceId,
          ipHash,
          this.clip(input.userAgent, 400),
          this.clip(input.referer, 500),
        ],
      );

      if (input.qr && target.menuId) {
        await this.recordQrScan({
          deviceId,
          menuId: target.menuId,
          restaurantId: target.restaurantId,
          tenantId: target.tenantId,
          qrCodeId: input.qrCodeId,
          ipHash,
          userAgent: this.clip(input.userAgent, 400),
        });
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      if (this.isMissingTrackingTable(error)) {
        this.logger.warn('Tablas de accesos no disponibles; se omite el registro');
        return;
      }
      this.logger.error('No se pudo registrar el acceso', error instanceof Error ? error.stack : error);
    }
  }

  /**
   * Devuelve vistas de menú y escaneos QR por comercio.
   * Si las tablas menu_views/qr_scans no existen, devuelve { menuViews: 0, qrScans: 0 }.
   */
  async getDashboardStats(restaurantId: string): Promise<{ menuViews: number; qrScans: number }> {
    try {
      const [viewsResult, scansResult] = await Promise.all([
        this.postgres.queryRaw<{ count: string }>(
          `SELECT COUNT(*)::text as count FROM menu_views WHERE restaurant_id = $1`,
          [restaurantId],
        ),
        this.postgres.queryRaw<{ count: string }>(
          `SELECT COUNT(*)::text as count FROM qr_scans WHERE restaurant_id = $1`,
          [restaurantId],
        ),
      ]);
      const menuViews = parseInt(viewsResult[0]?.count ?? '0', 10);
      const qrScans = parseInt(scansResult[0]?.count ?? '0', 10);
      return { menuViews, qrScans };
    } catch {
      return { menuViews: 0, qrScans: 0 };
    }
  }

  private async resolveTarget(
    menuId?: string,
    restaurantId?: string,
  ): Promise<{ menuId: string | null; restaurantId: string | null; tenantId: string } | null> {
    if (menuId) {
      const menus = await this.postgres.queryRaw<{
        id: string;
        restaurantId: string | null;
        tenantId: string;
      }>(
        `SELECT id, restaurant_id AS "restaurantId", tenant_id AS "tenantId"
         FROM menus
         WHERE id = $1 AND deleted_at IS NULL
         LIMIT 1`,
        [menuId],
      );
      const menu = menus[0];
      if (!menu) return null;

      let resolvedRestaurantId = menu.restaurantId;
      if (!resolvedRestaurantId && restaurantId) {
        const restaurants = await this.postgres.queryRaw<{ id: string }>(
          `SELECT id FROM restaurants
           WHERE id = $1 AND tenant_id = $2 AND deleted_at IS NULL
           LIMIT 1`,
          [restaurantId, menu.tenantId],
        );
        resolvedRestaurantId = restaurants[0]?.id ?? null;
      }

      return {
        menuId: menu.id,
        restaurantId: resolvedRestaurantId,
        tenantId: menu.tenantId,
      };
    }

    const restaurants = await this.postgres.queryRaw<{ id: string; tenantId: string }>(
      `SELECT id, tenant_id AS "tenantId"
       FROM restaurants
       WHERE id = $1 AND deleted_at IS NULL
       LIMIT 1`,
      [restaurantId],
    );
    const restaurant = restaurants[0];
    if (!restaurant) return null;
    return { menuId: null, restaurantId: restaurant.id, tenantId: restaurant.tenantId };
  }

  private async recordQrScan(input: {
    deviceId: string;
    menuId: string;
    restaurantId: string | null;
    tenantId: string;
    qrCodeId?: string;
    ipHash: string | null;
    userAgent: string | null;
  }): Promise<void> {
    const duplicate = await this.postgres.queryRaw<{ id: string }>(
      `SELECT id FROM qr_scans
       WHERE device_id = $1
         AND menu_id = $2
         AND scanned_at > NOW() - INTERVAL '${DEDUPE_WINDOW}'
       LIMIT 1`,
      [input.deviceId, input.menuId],
    );
    if (duplicate.length > 0) return;

    let qrCodeId: string | null = null;
    if (input.qrCodeId && /^[A-Za-z0-9_-]{8,64}$/.test(input.qrCodeId)) {
      const codes = await this.postgres.queryRaw<{ id: string }>(
        `SELECT id FROM qr_codes WHERE id = $1 AND menu_id = $2 LIMIT 1`,
        [input.qrCodeId, input.menuId],
      );
      qrCodeId = codes[0]?.id ?? null;
    }

    await this.postgres.executeRaw(
      `INSERT INTO qr_scans (
         id, qr_code_id, menu_id, restaurant_id, tenant_id, device_id, ip_address, user_agent, scanned_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
      [
        randomUUID(),
        qrCodeId,
        input.menuId,
        input.restaurantId,
        input.tenantId,
        input.deviceId,
        input.ipHash,
        input.userAgent,
      ],
    );
  }

  private async isRateLimited(ipHash: string): Promise<boolean> {
    const rows = await this.postgres.queryRaw<{ n: number }>(
      `SELECT COUNT(*)::int AS n
       FROM menu_views
       WHERE ip_address = $1
         AND viewed_at > NOW() - INTERVAL '1 minute'`,
      [ipHash],
    );
    return (rows[0]?.n ?? 0) >= RATE_LIMIT_PER_MINUTE;
  }

  private hashIp(ip?: string): string | null {
    const value = ip?.trim();
    if (!value) return null;
    return createHash('sha256').update(value).digest('hex').slice(0, 32);
  }

  private clip(value: string | undefined, max: number): string | null {
    const text = value?.trim();
    if (!text) return null;
    return text.slice(0, max);
  }

  private isMissingTrackingTable(error: unknown): boolean {
    const code = (error as { code?: string })?.code;
    return code === '42P01' || code === '42703';
  }
}
