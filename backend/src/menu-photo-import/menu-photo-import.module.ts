import { Module } from '@nestjs/common';
import { DatabaseModule } from '../common/database/database.module';
import { PlanLimitsModule } from '../common/plan-limits/plan-limits.module';
import { MenusModule } from '../menus/menus.module';
import { MenuPhotoImportController } from './menu-photo-import.controller';
import { MenuPhotoImportService } from './menu-photo-import.service';
import { OpenAiMenuVisionService } from './openai-menu-vision.service';

@Module({
  imports: [DatabaseModule, PlanLimitsModule, MenusModule],
  controllers: [MenuPhotoImportController],
  providers: [MenuPhotoImportService, OpenAiMenuVisionService],
})
export class MenuPhotoImportModule {}
