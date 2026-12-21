import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { GuestDraftsService } from './guest-drafts.service';

@Injectable()
export class GuestDraftsJob {
  private readonly logger = new Logger(GuestDraftsJob.name);
  private running = false;

  constructor(private readonly guestDrafts: GuestDraftsService) {}

  /** Cada hora: borra borradores vencidos no adoptados y sus imágenes en MinIO (guest/{id}/). */
  @Cron(CronExpression.EVERY_HOUR)
  async purgeExpiredDrafts() {
    if (this.running) return;
    this.running = true;
    try {
      let total = 0;
      // Procesar por lotes hasta vaciar (con tope de seguridad).
      for (let i = 0; i < 20; i++) {
        const n = await this.guestDrafts.purgeExpired(200);
        total += n;
        if (n < 200) break;
      }
      if (total > 0) this.logger.log(`Borradores de invitado purgados: ${total}`);
    } catch (e) {
      this.logger.error(`Error purgando borradores de invitado: ${e}`);
    } finally {
      this.running = false;
    }
  }
}
