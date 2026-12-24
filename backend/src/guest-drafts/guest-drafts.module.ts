import { Module } from '@nestjs/common';
import { I18nModule } from '../common/i18n/i18n.module';
import { PlanLimitsModule } from '../common/plan-limits/plan-limits.module';
import { RecaptchaModule } from '../common/recaptcha/recaptcha.module';
import { GuestDraftsController } from './guest-drafts.controller';
import { PublicCsvParseController } from './public-csv-parse.controller';
import { MenusModule } from '../menus/menus.module';
import { GuestDraftsJob } from './guest-drafts.job';
import { GuestDraftsService } from './guest-drafts.service';

// PrismaService, PostgresService (DatabaseModule) y MinioService (MinioModule) son globales.
@Module({
  imports: [I18nModule, PlanLimitsModule, RecaptchaModule, MenusModule],
  controllers: [GuestDraftsController, PublicCsvParseController],
  providers: [GuestDraftsService, GuestDraftsJob],
  exports: [GuestDraftsService],
})
export class GuestDraftsModule {}
