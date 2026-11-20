import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { TrackingService } from './tracking.service';
import { RecordMenuViewDto } from './dto/record-menu-view.dto';

@Controller('tracking')
@UseGuards(JwtAuthGuard)
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post('menu-view')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  async recordMenuView(@Body() body: RecordMenuViewDto, @Req() req: any) {
    const forwarded = req.headers?.['x-forwarded-for'];
    const ip =
      (typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : '') ||
      req.ip ||
      req.socket?.remoteAddress ||
      '';
    await this.trackingService.recordAccess({
      menuId: body.menuId,
      restaurantId: body.restaurantId,
      deviceId: body.deviceId,
      qr: body.qr === true,
      qrCodeId: body.qrCodeId,
      ip,
      userAgent: typeof req.headers?.['user-agent'] === 'string' ? req.headers['user-agent'] : undefined,
      referer: typeof req.headers?.referer === 'string' ? req.headers.referer : undefined,
    });
  }

  @Get('dashboard-stats/:restaurantId')
  @Roles('SUPER_ADMIN')
  async getDashboardStats(@Param('restaurantId') restaurantId: string) {
    return this.trackingService.getDashboardStats(restaurantId);
  }
}
